import { ledgerLabels, normalizePixKey, validateCommand } from './ledger';
import type { LedgerCommand, LedgerSnapshot, Receipt } from './ledger';
import { isValidCpf } from './formatters';

type Param = string | number;
interface Connection {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: Param[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, ...params: Param[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...params: Param[]): Promise<T[]>;
}
export interface LedgerDatabase extends Connection {
  withExclusiveTransactionAsync(task: (connection: Connection) => Promise<void>): Promise<void>;
}

const starterInvoice = 3_250;
const migrations = [
  `CREATE TABLE accounts (owner TEXT PRIMARY KEY, balance INTEGER NOT NULL CHECK(balance >= 0),
      invested INTEGER NOT NULL CHECK(invested >= 0));
    CREATE TABLE transactions (owner TEXT NOT NULL, id TEXT NOT NULL, kind TEXT NOT NULL,
      detail TEXT NOT NULL, cents INTEGER NOT NULL CHECK(cents > 0), date TEXT NOT NULL,
      PRIMARY KEY(owner, id));
    CREATE UNIQUE INDEX paid_boleto ON transactions(owner, detail) WHERE kind = 'pay';
    CREATE TABLE cards (owner TEXT PRIMARY KEY, number TEXT NOT NULL,
      blocked INTEGER NOT NULL CHECK(blocked IN (0, 1)));
    CREATE TABLE pix_keys (owner TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY(owner, key));
    CREATE TABLE contacts (owner TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY(owner, key));
    CREATE TABLE invoices (owner TEXT PRIMARY KEY, due INTEGER NOT NULL CHECK(due >= 0));`,
  `CREATE TABLE perfil (
      id INTEGER PRIMARY KEY, nome TEXT NOT NULL,
      cpf TEXT NOT NULL UNIQUE CHECK(length(cpf) = 11 AND cpf NOT GLOB '*[^0-9]*'),
      senha_hash TEXT NOT NULL, senha_salt TEXT NOT NULL
    );
    ALTER TABLE accounts ADD COLUMN perfil_id INTEGER REFERENCES perfil(id);
    INSERT INTO perfil(nome, cpf, senha_hash, senha_salt)
      VALUES ('Bruno', '00000000000',
        '87ae1c9322796f142501506131ede4a44be5db48a56aae2aa264afdd84825616',
        '99f6ce803f3aca46f3550877aa35577d');
    UPDATE accounts SET perfil_id = (SELECT id FROM perfil WHERE cpf = '00000000000') WHERE owner = 'demo';`,
  `UPDATE invoices SET due = ${starterInvoice} WHERE due = 0 AND owner LIKE 'profile:%'
     AND NOT EXISTS (SELECT 1 FROM transactions WHERE transactions.owner = invoices.owner AND kind = 'invoice-pay');`,
];

export const DEMO_CPF = '00000000000';
export const DEMO_PROFILE_ID = '1';
export type ProfileCredentials = { name: string; cpf: string; password: string; confirmation: string };
type ProfilePasswordDerivation = {
  derive: (password: string, salt: string) => Promise<string>;
  legacyDigest: (value: string) => Promise<string>;
};
const passwordHashPrefix = 'pbkdf2-sha256-v1:';

export function validateProfile({ name, cpf, password, confirmation }: ProfileCredentials) {
  if (name.trim().length < 2 || name.trim().length > 50) throw new Error('Informe um nome entre 2 e 50 caracteres.');
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(cpf) || !isValidCpf(cpf)) throw new Error('CPF inválido.');
  if (password.length < 6 || password.length > 128 || !password.trim()) throw new Error('A senha deve ter de 6 a 128 caracteres.');
  if (password !== confirmation) throw new Error('As senhas não coincidem.');
  return { name: name.trim(), cpf: cpf.replace(/\D/g, '') };
}

export async function readLocalProfile(db: LedgerDatabase, id: string) {
  const profile = await db.getFirstAsync<{ id: number; nome: string }>('SELECT id, nome FROM perfil WHERE id = ?', id);
  return profile ? { id: String(profile.id), name: profile.nome } : null;
}

export async function authenticateLocalProfile(
  db: LedgerDatabase,
  input: string,
  password: string,
  { derive, legacyDigest }: ProfilePasswordDerivation,
) {
  if (!/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(input)) return undefined;
  const cpf = input.replace(/\D/g, '');
  const profile = await db.getFirstAsync<{ id: number; nome: string; senha_hash: string; senha_salt: string }>(
    'SELECT id, nome, senha_hash, senha_salt FROM perfil WHERE cpf = ?', cpf,
  );
  if (!profile) return undefined;
  const { senha_hash: storedHash, senha_salt: salt } = profile;
  if (storedHash.startsWith(passwordHashPrefix)) {
    if (passwordHashPrefix + await derive(password, salt) !== storedHash) return null;
  } else {
    if (await legacyDigest(`${salt}:${password}`) !== storedHash) return null;
    const upgradedHash = passwordHashPrefix + await derive(password, salt);
    await db.runAsync('UPDATE perfil SET senha_hash = ? WHERE id = ? AND senha_hash = ?', upgradedHash, profile.id, storedHash);
  }
  return { id: String(profile.id), name: profile.nome };
}

const newVirtualNumber = () => {
  const random = () => String(Math.floor(Math.random() * 10_000)).padStart(4, '0');
  return `0000 ${random()} ${random()} ${random()}`;
};

async function seedWallet(tx: Connection, owner: string, profileId: number | null, sample: boolean) {
  if (profileId === null) {
    await tx.runAsync('INSERT OR IGNORE INTO accounts(owner, balance, invested) VALUES (?, ?, 0)', owner, sample ? 43_000 : 0);
  } else {
    await tx.runAsync('INSERT OR IGNORE INTO accounts(owner, balance, invested, perfil_id) VALUES (?, ?, 0, ?)', owner, sample ? 43_000 : 10_000, profileId);
  }
  await tx.runAsync('INSERT OR IGNORE INTO invoices VALUES (?, ?)', owner, sample ? 154_032 : starterInvoice);
  await tx.runAsync('INSERT OR IGNORE INTO cards VALUES (?, ?, 0)', owner, newVirtualNumber());
  if (sample) await tx.runAsync('INSERT OR IGNORE INTO contacts VALUES (?, ?)', owner, 'jorge@example.com');
}

export async function createLocalProfile(
  db: LedgerDatabase,
  input: ProfileCredentials,
  salt: string,
  { derive }: ProfilePasswordDerivation,
) {
  const { name, cpf } = validateProfile(input);
  const hash = passwordHashPrefix + await derive(input.password, salt);
  let id = 0;
  await db.withExclusiveTransactionAsync(async (tx) => {
    if (await tx.getFirstAsync('SELECT 1 FROM perfil WHERE cpf = ?', cpf)) throw new Error('Já existe uma conta local com este CPF.');
    await tx.runAsync('INSERT INTO perfil(nome, cpf, senha_hash, senha_salt) VALUES (?, ?, ?, ?)', name, cpf, hash, salt);
    const profile = await tx.getFirstAsync<{ id: number }>('SELECT id FROM perfil WHERE cpf = ?', cpf);
    if (!profile) throw new Error('Não foi possível criar a conta local.');
    id = profile.id;
    await seedWallet(tx, `profile:${id}`, id, false);
  });
  return { id: String(id), name };
}

export async function migrateLedger(db: LedgerDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  await db.withExclusiveTransactionAsync(async (tx) => {
    const { user_version = 0 } = (await tx.getFirstAsync<{ user_version: number }>('PRAGMA user_version')) ?? {};
    if (user_version > migrations.length) throw new Error('Banco local criado por uma versão mais nova do aplicativo.');
    for (let i = user_version; i < migrations.length; i += 1) {
      await tx.execAsync(migrations[i]);
      await tx.execAsync(`PRAGMA user_version = ${i + 1}`);
    }
  });
}

export async function openLedger(db: LedgerDatabase, owner: string) {
  if (!owner.startsWith('profile:')) await db.withExclusiveTransactionAsync(
    (tx) => seedWallet(tx, owner, owner === 'demo' ? Number(DEMO_PROFILE_ID) : null, true),
  );

  async function balances(tx: Connection) {
    const result = await tx.getFirstAsync<Pick<LedgerSnapshot, 'balance' | 'invested' | 'due'>>(
      'SELECT balance, invested, due FROM accounts JOIN invoices USING(owner) WHERE owner = ?', owner,
    );
    if (!result) throw new Error('Carteira local indisponível.');
    return result;
  }

  async function snapshot(): Promise<LedgerSnapshot> {
    const balance = await balances(db);
    const card = await db.getFirstAsync<LedgerSnapshot['card']>('SELECT number, blocked FROM cards WHERE owner = ?', owner);
    const keys = await db.getAllAsync<{ key: string }>('SELECT key FROM pix_keys WHERE owner = ? ORDER BY key', owner);
    const favorites = await db.getAllAsync<{ key: string }>('SELECT key FROM contacts WHERE owner = ? ORDER BY key', owner);
    const receipts = await db.getAllAsync<Receipt>('SELECT id, kind, detail, cents, date FROM transactions WHERE owner = ? ORDER BY date DESC, rowid DESC', owner);
    if (!card) throw new Error('Cartão local indisponível.');
    return {
      ...balance, card, keys: keys.map(({ key }) => key), favorites: favorites.map(({ key }) => key), receipts,
      movements: receipts.map(({ id, kind, detail, cents, date }) => ({
        id: `local-${id}`, data: date, tipo: kind === 'redeem' || kind === 'deposit' ? 'credito' : 'debito',
        categoria: 'Simulação local', descricao: kind === 'pay' ? ledgerLabels.pay : detail, valor: cents / 100,
      })),
    };
  }

  async function execute(command: LedgerCommand, id: string) {
    let receipt: Receipt | undefined;
    await db.withExclusiveTransactionAsync(async (tx) => {
      const previous = await tx.getFirstAsync<Receipt>('SELECT id, kind, detail, cents, date FROM transactions WHERE owner = ? AND id = ?', owner, id);
      if (previous) { receipt = previous; return; }
      const detail = validateCommand(command, await balances(tx));
      const { kind, cents } = command;
      if (kind === 'pay' && await tx.getFirstAsync(
        'SELECT 1 FROM transactions WHERE owner = ? AND kind = ? AND detail = ?', owner, kind, detail,
      )) throw new Error('Este boleto já foi pago nesta carteira.');
      const savings = kind === 'invest' ? cents : kind === 'redeem' ? -cents : 0;
      await tx.runAsync('UPDATE accounts SET balance = balance + ?, invested = invested + ? WHERE owner = ?',
        kind === 'redeem' || kind === 'deposit' ? cents : -cents, savings, owner);
      if (kind === 'invoice-pay') await tx.runAsync('UPDATE invoices SET due = due - ? WHERE owner = ?', cents, owner);
      if (kind === 'pix' && command.favorite) await tx.runAsync('INSERT OR IGNORE INTO contacts VALUES (?, ?)', owner, detail);
      const date = new Date().toISOString();
      await tx.runAsync('INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?)', owner, id, kind, detail, cents, date);
      receipt = { id, kind, detail, cents, date };
    });
    if (!receipt) throw new Error('Não foi possível concluir a operação local.');
    return receipt;
  }

  async function registerKey(input: string) {
    const key = normalizePixKey(input);
    await db.withExclusiveTransactionAsync(async (tx) => {
      if (await tx.getFirstAsync('SELECT 1 FROM pix_keys WHERE owner = ? AND key = ?', owner, key)) {
        throw new Error('Esta chave já está cadastrada.');
      }
      await tx.runAsync('INSERT INTO pix_keys VALUES (?, ?)', owner, key);
    });
  }

  return {
    snapshot, execute, registerKey,
    removeKey: (key: string) => db.runAsync('DELETE FROM pix_keys WHERE owner = ? AND key = ?', owner, key),
    setCardBlocked: (blocked: boolean) => db.runAsync('UPDATE cards SET blocked = ? WHERE owner = ?', Number(blocked), owner),
    replaceCard: () => db.runAsync('UPDATE cards SET number = ?, blocked = 0 WHERE owner = ?', newVirtualNumber(), owner),
  };
}

export type LedgerRepository = Awaited<ReturnType<typeof openLedger>>;
