import { interpretMessage } from './assistant';
import type { LedgerSnapshot } from './ledger';

const snapshot: LedgerSnapshot = {
  balance: 200_000,
  invested: 5_000,
  due: 154_032,
  card: { number: '0000 1234 5678 9012', blocked: 0 },
  keys: [],
  favorites: [],
  movements: [
    { id: '1', data: '2026-01-03', descricao: 'Mercado', valor: 25, tipo: 'debito' },
    { id: '2', data: '2026-01-02', descricao: 'PIX recebido', valor: 40, tipo: 'credito' },
    { id: '3', data: '2026-01-01', descricao: 'Café', valor: 12, tipo: 'debito' },
    { id: '4', data: '2025-12-31', descricao: 'Farmácia', valor: 8, tipo: 'debito' },
  ],
  receipts: [],
};

it('responde o saldo em reais', () => {
  expect(interpretMessage('qual meu saldo?', snapshot).text).toContain('R$ 2.000,00');
});

it('responde o valor da fatura', () => {
  expect(interpretMessage('quanto devo na fatura?', snapshot).text).toContain('R$ 1.540,32');
});

it('normaliza acentos e maiúsculas', () => {
  expect(interpretMessage('QUAL É O MEU SALDO', snapshot).text).toContain('R$ 2.000,00');
});

it('prepara um PIX válido com e-mail e valor', () => {
  const reply = interpretMessage('Pix de R$ 10 para jorge@example.com', snapshot);

  expect(reply.action).toMatchObject({
    type: 'command',
    command: { kind: 'pix', destination: 'jorge@example.com', cents: 1_000 },
  });
});

it('pede a chave quando ela falta no PIX', () => {
  const reply = interpretMessage('pix de R$ 10', snapshot);

  expect(reply.action).toBeUndefined();
  expect(reply.text).toContain('chave PIX');
});

it('retorna a mensagem do normalizador para chave PIX inválida', () => {
  const reply = interpretMessage('pix de R$ 10 para chave-invalida', snapshot);

  expect(reply.action).toBeUndefined();
  expect(reply.text).toContain('Informe um CPF válido, e-mail');
});

it('recusa um PIX acima do saldo sem ação', () => {
  const reply = interpretMessage('pix de R$ 501 para jorge@example.com', { ...snapshot, balance: 50_000 });

  expect(reply.action).toBeUndefined();
  expect(reply.text).toContain('Saldo disponível insuficiente');
});

it('abre o fluxo de boleto sem linha digitável', () => {
  expect(interpretMessage('quero pagar boleto', snapshot).action).toEqual({ type: 'open', shortcut: 'pay' });
});

it('prepara um investimento com valor', () => {
  expect(interpretMessage('investir 10 reais', snapshot).action).toMatchObject({
    type: 'command',
    command: { kind: 'invest', cents: 1_000 },
  });
});

it('paga a fatura pelo saldo devido quando não há valor informado', () => {
  expect(interpretMessage('pagar fatura', snapshot).action).toMatchObject({
    type: 'command',
    command: { kind: 'invoice-pay', cents: snapshot.due },
  });
});

it('prepara o bloqueio do cartão para confirmação', () => {
  expect(interpretMessage('bloquear meu cartão', snapshot).action).toEqual({ type: 'card-block', block: true });
});

it('retorna sugestões no fallback', () => {
  const reply = interpretMessage('qual é a previsão do tempo?', snapshot);

  expect(reply.text).toContain('Não entendi');
  expect(reply.suggestions).toContain('Qual meu saldo?');
});

it('abre transferência e parcelamento como formulários', () => {
  expect(interpretMessage('transferir', snapshot).action).toEqual({ type: 'open', shortcut: 'transfer' });
  expect(interpretMessage('parcelar fatura', snapshot).action).toEqual({ type: 'open', shortcut: 'invoice-plan' });
});

it('recusa resgate acima do valor investido', () => {
  const reply = interpretMessage('resgatar R$ 60', snapshot);

  expect(reply.action).toBeUndefined();
  expect(reply.text).toContain('Saldo investido insuficiente');
});
