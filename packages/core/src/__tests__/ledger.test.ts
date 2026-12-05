/// <reference types="node" />

import { installmentAmounts, normalizePixKey, parseMoney, readBoleto } from '../ledger';
import { formatDateLong } from '../formatters';
import { authenticateLocalProfile, createLocalProfile, migrateLedger, openLedger, readLocalProfile } from '../ledgerRepository';
import type { LedgerDatabase } from '../ledgerRepository';

const sqlite = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');
const crypto = process.getBuiltinModule('node:crypto') as typeof import('node:crypto');
const hash = async (value: string) => crypto.createHash('sha256').update(value).digest('hex');
const passwords = {
  legacyDigest: hash,
  derive: async (password: string, salt: string) => crypto.pbkdf2Sync(password, salt, 2, 32, 'sha256').toString('hex'),
};
const barcode = '00195000000000015001234567890123456789012345';

function inMemoryDatabase() {
  const database = new sqlite.DatabaseSync(':memory:');
  const db: LedgerDatabase = {
    execAsync: async (sql) => { database.exec(sql); },
    runAsync: async (sql, ...params) => database.prepare(sql).run(...params),
    getFirstAsync: async <T,>(sql: string, ...params: (string | number)[]) => database.prepare(sql).get(...params) as T ?? null,
    getAllAsync: async <T,>(sql: string, ...params: (string | number)[]) => database.prepare(sql).all(...params) as T[],
    withExclusiveTransactionAsync: async (action) => {
      database.exec('BEGIN IMMEDIATE');
      try {
        await action(db);
        database.exec('COMMIT');
      } catch (cause) {
        database.exec('ROLLBACK');
        throw cause;
      }
    },
  };
  return { db, close: () => database.close() };
}

it('validates Brazilian values, Pix key formats and boleto check digits', () => {
  expect(parseMoney('1.234,56')).toBe(123456);
  expect(parseMoney('10.50')).toBe(0);
  expect(parseMoney('7,5')).toBe(750);
  expect(normalizePixKey('529.982.247-25')).toBe('52998224725');
  expect(normalizePixKey('+5511998765432')).toBe('+5511998765432');
  expect(normalizePixKey(' TESTE@EXAMPLE.COM ')).toBe('teste@example.com');
  expect(() => normalizePixKey('111.111.111-11')).toThrow();
  expect(readBoleto(barcode)).toEqual({ barcode, cents: 1500 });
  expect(() => readBoleto(barcode.slice(0, -1) + '6')).toThrow();
  expect(installmentAmounts(100, 3)).toEqual([34, 33, 33]);
});

it('links the demo wallet to its profile, preserves leading zeroes and rejects duplicate CPFs', async () => {
  const { db, close } = inMemoryDatabase();
  try {
    await migrateLedger(db);
    await openLedger(db, 'demo');
    const demo = await authenticateLocalProfile(db, '000.000.000-00', '123456', passwords);
    expect(demo).toMatchObject({ id: '1', name: 'Bruno' });
    expect(await authenticateLocalProfile(db, '000.000.000-00', 'errada', passwords)).toBeNull();
    expect(await db.getFirstAsync('SELECT perfil_id FROM accounts WHERE owner = ?', 'demo')).toEqual({ perfil_id: 1 });
    const cpf = '01234567890';
    const insert = 'INSERT INTO perfil(nome, cpf, senha_hash, senha_salt) VALUES (?, ?, ?, ?)';
    await db.runAsync(insert, 'Pessoa Teste', cpf, await hash('salt:teste'), 'salt');
    expect(await db.getFirstAsync('SELECT cpf, typeof(cpf) AS tipo FROM perfil WHERE cpf = ?', cpf))
      .toEqual({ cpf, tipo: 'text' });
    expect(await authenticateLocalProfile(db, '012.345.678-90', 'errada', passwords)).toBeNull();
    expect(await db.getFirstAsync('SELECT senha_hash FROM perfil WHERE cpf = ?', cpf)).toEqual({ senha_hash: await hash('salt:teste') });
    expect(await authenticateLocalProfile(db, '012.345.678-90', 'teste', passwords)).toMatchObject({ name: 'Pessoa Teste' });
    expect(await db.getFirstAsync('SELECT senha_hash FROM perfil WHERE cpf = ?', cpf))
      .toEqual({ senha_hash: 'pbkdf2-sha256-v1:' + await passwords.derive('teste', 'salt') });
    expect(await authenticateLocalProfile(db, '012.345.678-90', 'teste', {
      ...passwords, legacyDigest: jest.fn().mockRejectedValue(new Error('legacy digest called')),
    })).toMatchObject({ name: 'Pessoa Teste' });
    await expect(db.runAsync(insert, 'Duplicado', cpf, 'hash', 'salt')).rejects.toThrow('UNIQUE');
  } finally {
    close();
  }
});

it('validates sign-up, salts credentials and starts an isolated local wallet', async () => {
  const { db, close } = inMemoryDatabase();
  const signup = { name: 'Pessoa Local', cpf: '529.982.247-25', password: 'teste123', confirmation: 'teste123' };
  try {
    await migrateLedger(db);
    await expect(createLocalProfile(db, { ...signup, cpf: '111.111.111-11' }, 'salt', passwords)).rejects.toThrow('CPF inválido');
    await expect(createLocalProfile(db, { ...signup, password: '12345' }, 'salt', passwords)).rejects.toThrow('6 a 128');
    await expect(createLocalProfile(db, { ...signup, confirmation: 'outra' }, 'salt', passwords)).rejects.toThrow('não coincidem');
    const profile = await createLocalProfile(db, signup, 'salt-novo', passwords);
    expect(await readLocalProfile(db, profile.id)).toEqual(profile);
    expect(await authenticateLocalProfile(db, '52998224725', signup.password, passwords)).toEqual(profile);
    expect(await authenticateLocalProfile(db, '52998224725', 'errada', passwords)).toBeNull();
    expect(await authenticateLocalProfile(db, '99999999999', 'errada', passwords)).toBeUndefined();
    expect(await db.getFirstAsync('SELECT senha_hash, senha_salt FROM perfil WHERE id = ?', profile.id))
      .toEqual({ senha_hash: 'pbkdf2-sha256-v1:' + await passwords.derive('teste123', 'salt-novo'), senha_salt: 'salt-novo' });
    await expect(createLocalProfile(db, { ...signup, cpf: '52998224725' }, 'outro-salt', passwords)).rejects.toThrow('Já existe');
    const wallet = await openLedger(db, `profile:${profile.id}`);
    expect(await wallet.snapshot()).toMatchObject({
      balance: 10_000, due: 3_250, favorites: [], receipts: [], card: { blocked: 0, number: expect.stringMatching(/^0000 /) },
    });
    await wallet.execute({ kind: 'invoice-pay', cents: 3_250 }, 'first-payment');
    expect(await wallet.snapshot()).toMatchObject({ balance: 6_750, due: 0 });
  } finally {
    close();
  }
});

it('persists receipts and balances per owner, and refuses duplicate or overdraft debits', async () => {
  const { db, close } = inMemoryDatabase();
  try {
    await migrateLedger(db);
    const repo = await openLedger(db, 'demo');
    const tx = { kind: 'pay' as const, destination: barcode, cents: 1500 };
    expect(await repo.execute(tx, 'a')).toMatchObject({ id: 'a', cents: 1500 });
    expect(await repo.execute(tx, 'a')).toMatchObject({ id: 'a' });
    await expect(repo.execute(tx, 'b')).rejects.toThrow('já foi pago');
    await expect(repo.execute({ kind: 'pix', destination: 'teste@example.com', cents: 50_000 }, 'b'))
      .rejects.toThrow('Saldo disponível insuficiente');
    await expect(repo.execute({ kind: 'transfer', name: 'João', agency: '100', account: '123-4', cents: 10 }, 'c'))
      .rejects.toThrow('agência');
    await repo.execute({ kind: 'transfer', name: 'João', agency: '0001', account: '123-4', cents: 500 }, 'c');
    await migrateLedger(db);
    const reopened = await openLedger(db, 'demo');
    expect(await reopened.snapshot()).toMatchObject({
      balance: 41000, receipts: [{ id: 'c' }, { id: 'a' }], movements: [{ valor: 5 }, { valor: 15 }],
    });
    expect(await (await openLedger(db, 'api:other')).snapshot()).toMatchObject({ balance: 43000, receipts: [] });
  } finally {
    close();
  }
});

it('tops up an existing simulated wallet and settles its full invoice in multiple payments', async () => {
  const { db, close } = inMemoryDatabase();
  try {
    await migrateLedger(db);
    const repo = await openLedger(db, 'api:customer');
    await repo.execute({ kind: 'deposit', cents: 100_000 }, 'deposit');
    await repo.execute({ kind: 'deposit', cents: 100_000 }, 'deposit');
    expect(await repo.snapshot()).toMatchObject({ balance: 143_000, movements: [{ tipo: 'credito', valor: 1000 }] });
    await repo.execute({ kind: 'invoice-pay', cents: 100_000 }, 'part-1');
    await repo.execute({ kind: 'deposit', cents: 20_000 }, 'deposit-2');
    await repo.execute({ kind: 'invoice-pay', cents: 54_032 }, 'part-2');
    expect(await repo.snapshot()).toMatchObject({ balance: 8_968, due: 0 });
  } finally {
    close();
  }
});

it('keeps the receipt timestamp so the statement groups it by the device-local day', async () => {
  const { db, close } = inMemoryDatabase();
  try {
    await migrateLedger(db);
    const repo = await openLedger(db, 'demo');
    const date = '2026-04-01T01:30:00.000Z';
    await db.runAsync('INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?)', 'demo', 'late', 'invoice-pay', 'Fatura', 100, date);
    const { movements } = await repo.snapshot();
    expect(movements[0].data).toBe(date);
    expect(formatDateLong(movements[0].data)).toBe(formatDateLong(date));
  } finally {
    close();
  }
});

it('updates the invoice, investments, favorites, keys and virtual card without resetting the wallet', async () => {
  const { db, close } = inMemoryDatabase();
  try {
    await migrateLedger(db);
    const repo = await openLedger(db, 'demo');
    await repo.execute({ kind: 'invoice-pay', cents: 2000 }, 'invoice');
    await repo.execute({ kind: 'invest', cents: 900 }, 'invest');
    await expect(repo.execute({ kind: 'redeem', cents: 1000 }, 'redeem')).rejects.toThrow('Saldo investido insuficiente');
    await repo.execute({ kind: 'redeem', cents: 400 }, 'redeem');
    await repo.execute({ kind: 'pix', destination: 'amigo@example.com', cents: 500, favorite: true }, 'pix');
    await repo.registerKey('TESTE@example.com');
    await expect(repo.registerKey('teste@example.com')).rejects.toThrow('já está cadastrada');
    await repo.setCardBlocked(true);
    const reopened = await openLedger(db, 'demo');
    expect(await reopened.snapshot()).toMatchObject({
      due: 152032, invested: 500, balance: 40000, keys: ['teste@example.com'],
      favorites: ['amigo@example.com', 'jorge@example.com'], card: { blocked: 1 },
    });
    await reopened.removeKey('teste@example.com');
    await reopened.replaceCard();
    expect(await reopened.snapshot()).toMatchObject({ keys: [], card: { blocked: 0, number: expect.stringMatching(/^0000 /) } });
  } finally {
    close();
  }
});
