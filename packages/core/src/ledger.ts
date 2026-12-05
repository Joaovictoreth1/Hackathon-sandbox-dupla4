import { isValidCpf } from './formatters';
import type { TransactionListItem } from './ui';

export type LedgerShortcut = 'pay' | 'pix' | 'digital-card' | 'transfer' | 'invest' | 'invoice' | 'manage-card' | 'help' | 'invoice-pay' | 'invoice-plan' | 'pix-keys' | 'deposit';
export type MoneyKind = 'pay' | 'pix' | 'transfer' | 'invest' | 'redeem' | 'invoice-pay' | 'deposit';
export type LedgerCommand =
  | { kind: 'pay'; destination: string; cents: number }
  | { kind: 'pix'; destination: string; cents: number; favorite?: boolean }
  | { kind: 'transfer'; name: string; agency: string; account: string; cents: number }
  | { kind: 'invest' | 'redeem' | 'invoice-pay' | 'deposit'; cents: number };
export type Receipt = { id: string; kind: MoneyKind; detail: string; cents: number; date: string };
export type LedgerSnapshot = {
  balance: number;
  invested: number;
  due: number;
  card: { number: string; blocked: number };
  keys: string[];
  favorites: string[];
  movements: TransactionListItem[];
  receipts: Receipt[];
};

export const ledgerLabels: Record<LedgerShortcut, string> = {
  pay: 'Pagar boleto', pix: 'PIX', transfer: 'Transferir', 'digital-card': 'Cartão Digital',
  'manage-card': 'Gestão do Cartão', invest: 'Investir', invoice: 'Minha Fatura', help: 'Ajuda',
  'invoice-pay': 'Pagar fatura', 'invoice-plan': 'Parcelar fatura', 'pix-keys': 'Minhas chaves PIX',
  deposit: 'Adicionar saldo simulado',
};

export function parseMoney(value: string) {
  const input = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(input)) return 0;
  const [integer, fraction = ''] = input.replace(/\./g, '').split(',');
  const cents = Number(integer) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : 0;
}

export function normalizePixKey(value: string) {
  const key = value.trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key) && key.length <= 77) return key;
  if (/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(key)) return key;
  if (/^\+55[1-9]\d9\d{8}$/.test(key)) return key;
  if (/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/.test(key) && isValidCpf(key)) return key.replace(/\D/g, '');
  throw new Error('Informe um CPF válido, e-mail, celular no formato +55DDD9XXXXXXXX ou chave aleatória.');
}

function mod10(value: string) {
  const sum = [...value].reverse().reduce((n, digit, i) => {
    const product = Number(digit) * (i % 2 === 0 ? 2 : 1);
    return n + (product > 9 ? product - 9 : product);
  }, 0);
  return (10 - sum % 10) % 10;
}

export function readBoleto(value: string) {
  if (!/^[0-9 .-]+$/.test(value)) throw new Error('Informe um boleto bancário válido.');
  const digits = value.replace(/\D/g, '');
  let barcode = digits;
  if (digits.length === 47) {
    const fields = [digits.slice(0, 10), digits.slice(10, 21), digits.slice(21, 32)];
    if (fields.some((field) => mod10(field.slice(0, -1)) !== Number(field.slice(-1)))) {
      throw new Error('A linha digitável contém dígitos verificadores incorretos.');
    }
    barcode = digits.slice(0, 4) + digits.slice(32) + fields.map((field, i) => field.slice(i === 0 ? 4 : 0, -1)).join('');
  }
  if (barcode.length !== 44 || barcode[3] !== '9') {
    throw new Error('Use uma linha digitável de 47 dígitos ou um código de barras bancário de 44 dígitos.');
  }
  const data = barcode.slice(0, 4) + barcode.slice(5);
  const sum = [...data].reverse().reduce((n, digit, i) => n + Number(digit) * (2 + i % 8), 0);
  const check = 11 - sum % 11;
  if (Number(barcode[4]) !== (check > 9 ? 1 : check)) throw new Error('O código de barras do boleto é inválido.');
  return { barcode, cents: Number(barcode.slice(9, 19)) };
}

export function validateCommand(command: LedgerCommand, state: Pick<LedgerSnapshot, 'balance' | 'due' | 'invested'>) {
  const { cents, kind } = command;
  if (!Number.isSafeInteger(cents) || cents <= 0 || (kind !== 'invoice-pay' && cents > 100_000)) {
    throw new Error('Informe um valor de R$ 0,01 a R$ 1.000,00 por operação simulada.');
  }
  let detail: string = ledgerLabels[kind === 'redeem' ? 'invest' : kind];
  if (kind === 'pay') {
    const boleto = readBoleto(command.destination);
    if (boleto.cents !== 0 && boleto.cents !== cents) throw new Error('O valor deve ser igual ao valor do boleto.');
    detail = boleto.barcode;
  } else if (kind === 'pix') {
    detail = normalizePixKey(command.destination);
  } else if (kind === 'transfer') {
    const { name, agency, account } = command;
    if (!/^\d{4}$/.test(agency) || !/^\d{2,12}-?\d$/.test(account) || name.trim().length < 3 || name.length > 80) {
      throw new Error('Informe nome, agência com 4 dígitos e conta com dígito.');
    }
    detail = `${name.trim()} · Ag. ${agency} · Conta ${account}`;
  } else if (kind === 'invoice-pay' && cents > state.due) {
    throw new Error('O valor não pode exceder o saldo da fatura.');
  } else if (kind === 'redeem') {
    detail = 'Resgate de investimento';
    if (cents > state.invested) throw new Error('Saldo investido insuficiente.');
  }
  if (kind !== 'redeem' && kind !== 'deposit' && cents > state.balance) throw new Error('Saldo disponível insuficiente.');
  return detail;
}

export function installmentAmounts(cents: number, count: number) {
  const base = Math.floor(cents / count);
  const extra = cents % count;
  return Array.from({ length: count }, (_, i) => base + Number(i < extra));
}
