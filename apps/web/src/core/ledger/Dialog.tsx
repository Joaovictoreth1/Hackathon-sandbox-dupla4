import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { money } from '../design-system/format';
import { Button, Card, Input } from '../design-system/ui';
import { useSimulatedLedger } from './context';
import type { SimulatedDraft, SimulatedFlow, SimulatedOperation, SimulatedReceipt } from './context';

type Stage = 'form' | 'review' | 'receipt';

function parseMoneyCents(value: string) {
  const input = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(input)) {
    throw new Error('Informe um valor válido em reais.');
  }
  const [integer, fraction = ''] = input.replace(/\./g, '').split(',');
  const cents = Number(integer) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0) throw new Error('Informe um valor maior que zero.');
  return cents;
}

function normalizePixKey(value: string) {
  const key = value.trim().toLowerCase();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key) && key.length <= 77;
  const phone = /^\+55[1-9]\d9\d{8}$/.test(key);
  const cpf = /^\d{11}$/.test(key) || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(key);
  const random = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(key);
  if (!email && !phone && !cpf && !random) throw new Error('Informe uma chave PIX válida.');
  return key;
}

function operationDraft(
  flow: SimulatedFlow,
  redeem: boolean,
  form: { amount: string; boleto: string; key: string; name: string; agency: string; account: string },
  balanceCents: number | null,
  investedCents: number,
): SimulatedDraft {
  if (balanceCents === null) throw new Error('O saldo da conta ainda não foi carregado.');
  const cents = parseMoneyCents(form.amount);
  if (flow === 'help' || flow === 'invoice-plan') throw new Error('Esta opção não movimenta saldo.');
  const kind: SimulatedOperation = flow === 'invest' ? redeem ? 'redeem' : 'invest' : flow;
  let detail: string;

  if (kind === 'pay') {
    if (!/^[0-9 .-]+$/.test(form.boleto)) throw new Error('Informe uma linha digitável ou código de barras.');
    const digits = form.boleto.replace(/\D/g, '');
    if (digits.length !== 44 && digits.length !== 47) throw new Error('O boleto deve conter 44 ou 47 dígitos.');
    detail = `Boleto simulado · final ${digits.slice(-4)}`;
  } else if (kind === 'pix') {
    detail = `PIX para ${normalizePixKey(form.key)}`;
  } else if (kind === 'transfer') {
    if (form.name.trim().length < 3 || form.name.trim().length > 80
      || !/^\d{4}$/.test(form.agency) || !/^\d{2,12}-?\d$/.test(form.account)) {
      throw new Error('Informe nome, agência com 4 dígitos e conta com dígito.');
    }
    detail = `Transferência para ${form.name.trim()}`;
  } else if (kind === 'redeem') {
    if (cents > investedCents) throw new Error('Saldo investido insuficiente.');
    detail = 'Resgate de investimento simulado';
  } else {
    detail = 'Investimento simulado';
  }

  if (kind !== 'redeem' && cents > balanceCents) throw new Error('Saldo disponível insuficiente.');
  return { kind, cents, detail };
}

function flowTitle(flow: SimulatedFlow) {
  return {
    pay: 'Pagar boleto', pix: 'Enviar PIX', transfer: 'Transferir', invest: 'Investir',
    help: 'Ajuda', 'invoice-plan': 'Parcelar fatura',
  }[flow];
}

export function SimulatedLedgerDialog({ flow }: { flow: SimulatedFlow }) {
  const ledger = useSimulatedLedger();
  const [stage, setStage] = useState<Stage>('form');
  const [amount, setAmount] = useState('');
  const [boleto, setBoleto] = useState('');
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [agency, setAgency] = useState('');
  const [account, setAccount] = useState('');
  const [redeem, setRedeem] = useState(false);
  const [draft, setDraft] = useState<SimulatedDraft | null>(null);
  const [receipt, setReceipt] = useState<SimulatedReceipt | null>(null);
  const [error, setError] = useState('');

  if (!ledger) return null;
  const { balanceCents, investedCents, apply, closeFlow } = ledger;
  const close = closeFlow;
  const balance = balanceCents;

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      const nextDraft = operationDraft(flow, redeem, { amount, boleto, key, name, agency, account }, balance, investedCents);
      setDraft(nextDraft);
      setStage('review');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Confira os dados da operação.');
    }
  }

  function confirm() {
    if (!draft) return;
    setError('');
    try {
      setReceipt(apply(draft));
      setStage('receipt');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a simulação.');
    }
  }

  function closeAfterReceipt() {
    setStage('form');
    setReceipt(null);
    close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') close();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-canvas/90 p-4" onKeyDown={handleKeyDown}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="simulated-dialog-title"
        className="bubble senior-panel my-auto w-full max-w-lg border border-line bg-surface p-5 shadow-xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold tracking-[1.2px] text-muted uppercase">Operação simulada</p>
            <h2 id="simulated-dialog-title" className="font-display text-2xl font-bold tracking-[-0.03em]">{flowTitle(flow)}</h2>
          </div>
          <Button kind="secondary" aria-label="Fechar" className="min-h-10 px-3" onClick={close}>Fechar</Button>
        </div>
        {flow === 'help' || flow === 'invoice-plan' ? (
          <>
            <Card className="mb-4">
              {flow === 'help' ? (
                <>
                  <p>Estas operações são simuladas apenas nesta sessão. Nenhum dinheiro real é movimentado e nenhuma transação financeira é enviada à API.</p>
                  <p className="mt-3 text-sm text-muted">Os comprovantes e lançamentos locais desaparecem ao encerrar a sessão.</p>
                </>
              ) : (
                <>
                  <p>O parcelamento é apenas uma simulação local. Consulte a fatura em Meus Cartões para revisar os valores disponíveis.</p>
                  <p className="mt-3 text-sm text-muted">Nenhuma alteração será enviada à API.</p>
                </>
              )}
            </Card>
            <Button onClick={close}>Entendi</Button>
          </>
        ) : stage === 'form' ? (
          <form onSubmit={review} className="space-y-4">
            <p className="text-sm text-muted">Saldo simulado disponível: {balance === null ? 'carregando…' : ledger.valuesVisible ? money(balance / 100) : 'R$ ••••'}</p>
            {flow === 'pay' ? (
              <Input label="Linha digitável ou código de barras" id="simulated-boleto" value={boleto}
                onChange={(event) => setBoleto(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={64} />
            ) : null}
            {flow === 'pix' ? (
              <Input label="Chave PIX" id="simulated-pix-key" value={key}
                onChange={(event) => setKey(event.target.value)} autoCapitalize="none" autoComplete="off" maxLength={77} />
            ) : null}
            {flow === 'transfer' ? (
              <>
                <Input label="Nome do destinatário" id="simulated-transfer-name" value={name}
                  onChange={(event) => setName(event.target.value)} autoComplete="off" maxLength={80} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Agência" id="simulated-transfer-agency" value={agency}
                    onChange={(event) => setAgency(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={4} />
                  <Input label="Conta com dígito" id="simulated-transfer-account" value={account}
                    onChange={(event) => setAccount(event.target.value)} inputMode="numeric" autoComplete="off" maxLength={14} />
                </div>
              </>
            ) : null}
            {flow === 'invest' && ledger.investedCents > 0 ? (
              <Button kind="secondary" onClick={() => setRedeem((current) => !current)}>
                {redeem ? 'Mudar para investir' : 'Mudar para resgatar'}
              </Button>
            ) : null}
            <Input label={`Valor ${redeem ? 'do resgate' : 'da operação'} (R$)`} id="simulated-operation-amount"
              value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" autoComplete="off" maxLength={12} />
            {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
            <Button type="submit">Revisar operação</Button>
          </form>
        ) : stage === 'review' && draft ? (
          <div className="space-y-4">
            <Card>
              <p className="mb-2 text-xs font-semibold tracking-[1.2px] text-muted uppercase">Revise os dados</p>
              <p className="font-semibold">{draft.detail}</p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums">{money(draft.cents / 100)}</p>
            </Card>
            {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
            <Button onClick={confirm}>Confirmar simulação</Button>
            <Button kind="secondary" onClick={() => { setError(''); setStage('form'); }}>Editar dados</Button>
          </div>
        ) : receipt ? (
          <div data-testid="simulated-receipt" role="status" className="space-y-4">
            <Card className="border border-primary">
              <p className="mb-2 text-xs font-semibold tracking-[1.2px] text-muted uppercase">Comprovante de simulação</p>
              <p className="font-semibold">{receipt.detail}</p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums">{money(receipt.cents / 100)}</p>
              <p className="mt-3 text-sm text-muted">Saldo simulado restante: {ledger.valuesVisible ? money(balanceCents! / 100) : 'R$ ••••'}</p>
              <p className="mt-1 text-xs text-muted">Referência: {receipt.id}</p>
            </Card>
            <Button onClick={closeAfterReceipt}>Concluir</Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
