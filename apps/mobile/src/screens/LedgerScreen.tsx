import {
  AmountText, Button, Card, ErrorState, FeedbackBanner, formatDate,
  installmentAmounts, ledgerLabels, LoadingState, parseMoney, pressShortcut, readBoleto, Screen,
  ScreenHeader, Text, TextInput, useAmountFormatter, useValueVisibility, validateCommand,
} from '@dupla4/core';
import type { LedgerCommand, LedgerRepository, LedgerShortcut, LedgerSnapshot, Receipt } from '@dupla4/core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { setStringAsync } from 'expo-clipboard';
import { useRef, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import type { RootStackParamList } from '../../App';
import { useLedgerRepository } from './LedgerProvider';

type ActionProps = {
  snapshot: LedgerSnapshot;
  repository: LedgerRepository;
  refresh: () => Promise<void>;
};

export function LedgerScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Operation'>) {
  const { shortcut } = route.params;
  const ledger = useLedgerRepository();
  const open = (next: LedgerShortcut) => pressShortcut(ledgerLabels[next], () => navigation.push('Operation', { shortcut: next }));

  return (
    <Screen scroll>
      <ScreenHeader title={ledgerLabels[shortcut]} onBack={navigation.goBack} />
      <FeedbackBanner tone="info" message="Simulação local. Nenhum dinheiro real é movimentado." />
      {ledger?.error ? <ErrorState message={ledger.error} onRetry={ledger.retry} />
        : !ledger?.repository || !ledger.snapshot ? <LoadingState label="Abrindo carteira local..." />
        : <Action key={shortcut} shortcut={shortcut} open={open} repository={ledger.repository}
            snapshot={ledger.snapshot} refresh={ledger.refresh} onDone={navigation.goBack} />}
    </Screen>
  );
}

function Action({ shortcut, open, onDone, ...props }: ActionProps & {
  shortcut: LedgerShortcut;
  open: (shortcut: LedgerShortcut) => void;
  onDone: () => void;
}) {
  const { snapshot } = props;
  switch (shortcut) {
    case 'pix-keys': return <PixKeys {...props} />;
    case 'digital-card':
    case 'manage-card': return <VirtualCard {...props} />;
    case 'invoice': return (
      <>
        <Card>
          <Text>Saldo restante da fatura simulada</Text>
          <AmountText variant="h2" value={snapshot.due / 100} />
        </Card>
        <Button title="Pagar fatura" disabled={!snapshot.due} onPress={() => open('invoice-pay')} />
        <Button title="Simular parcelamento" disabled={snapshot.due < 2} variant="outline" onPress={() => open('invoice-plan')} />
        <Button title={ledgerLabels.deposit} variant="outline" onPress={() => open('deposit')} />
        <Text variant="h3">Pagamentos da fatura</Text>
        {snapshot.receipts.filter(({ kind }) => kind === 'invoice-pay').map((receipt) => (
          <Card key={receipt.id}>
            <Text>{formatDate(receipt.date)}</Text>
            <AmountText value={receipt.cents / 100} />
          </Card>
        ))}
        {!snapshot.receipts.some(({ kind }) => kind === 'invoice-pay') && <Text>Nenhum pagamento local registrado.</Text>}
      </>
    );
    case 'invoice-plan': return <InvoicePlan due={snapshot.due} />;
    case 'help': return (
      <Card>
        <Text variant="h3">Como funciona a carteira local?</Text>
        <Text>Use dados fictícios para praticar pagamentos, PIX, transferências e investimentos. As simulações ficam neste aparelho, não são enviadas ao banco e não substituem o atendimento oficial.</Text>
        <Text>Consulte os pagamentos simulados em Minha Fatura ou os lançamentos em Minha Conta.</Text>
      </Card>
    );
    default: return <MoneyFlow {...props} shortcut={shortcut} open={open} onDone={onDone} />;
  }
}

function InvoicePlan({ due }: { due: number }) {
  const [count, setCount] = useState(0);
  const formatAmount = useAmountFormatter();
  return (
    <>
      <Text>Compare opções sem juros para a fatura simulada. Nenhum parcelamento será contratado.</Text>
      <AmountText variant="h2" value={due / 100} />
      {[2, 3, 6, 12].filter((n) => n <= due).map((n) => (
        <Button key={n} title={`Simular ${n} parcelas`} variant={count === n ? 'primary' : 'outline'} onPress={() => setCount(n)} />
      ))}
      {count ? (
        <Card>
          <Text variant="h3">Resultado da simulação</Text>
          {installmentAmounts(due, count).map((cents, i) => (
            <Text key={i}>{`Parcela ${i + 1}: ${formatAmount(cents / 100)}`}</Text>
          ))}
        </Card>
      ) : null}
    </>
  );
}

function useMutation(refresh: () => Promise<void>) {
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const run = async (action: () => Promise<void>, message: string, refreshAfter = true) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await action();
      setStatus(message);
      if (refreshAfter) await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a operação local.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };
  return { busy, error, status, run };
}

function PixKeys({ snapshot, repository, refresh }: ActionProps) {
  const [input, setInput] = useState('');
  const { busy, error, status, run } = useMutation(refresh);
  return (
    <>
      <Text>Informe um CPF, e-mail, celular com +55 ou chave aleatória fictícia.</Text>
      <TextInput label="Nova chave" accessibilityLabel="Nova chave" value={input} onChangeText={setInput} autoCapitalize="none" />
      <Button title="Cadastrar chave" disabled={busy} onPress={() => Alert.alert('Cadastrar chave simulada?', input.trim(), [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cadastrar', onPress: () => void run(async () => { await repository.registerKey(input); setInput(''); }, 'Chave cadastrada nesta carteira.') },
      ])} />
      {error ? <FeedbackBanner tone="error" message={error} /> : null}
      {status ? <Text accessibilityLiveRegion="polite">{status}</Text> : null}
      {snapshot.keys.map((key) => (
        <Card key={key}>
          <Text selectable>{key}</Text>
          <Button title="Excluir chave" disabled={busy} variant="outline" onPress={() => Alert.alert('Excluir chave simulada?', key, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Excluir', style: 'destructive', onPress: () => void run(async () => { await repository.removeKey(key); }, 'Chave excluída.') },
          ])} />
        </Card>
      ))}
      {!snapshot.keys.length ? <Text>Nenhuma chave cadastrada.</Text> : null}
    </>
  );
}

function VirtualCard({ snapshot, repository, refresh }: ActionProps) {
  const [revealed, setRevealed] = useState(false);
  const { busy, status, error, run } = useMutation(refresh);
  const { card } = snapshot;
  const blocked = Boolean(card.blocked);
  const confirm = (title: string, message: string, action: () => void) => Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar', onPress: action },
  ]);
  return (
    <>
      <Card>
        <Text variant="h3">Cartão virtual de demonstração</Text>
        <Text variant="h2">{revealed && !blocked ? card.number : `•••• •••• •••• ${card.number.slice(-4)}`}</Text>
        <Text>{blocked ? 'Bloqueado' : 'Ativo'}</Text>
      </Card>
      <Button title={revealed ? 'Ocultar número' : 'Revelar número'} disabled={busy || blocked}
        onPress={() => revealed ? setRevealed(false) : confirm('Revelar número?', 'Este número é fictício e não funciona para compras.', () => setRevealed(true))} />
      {revealed && !blocked ? <Button title="Copiar número" disabled={busy} variant="outline" onPress={() => void run(async () => {
        if (!(await setStringAsync(card.number))) throw new Error('Não foi possível copiar o número.');
      }, 'Número fictício copiado.', false)} /> : null}
      <Button title={blocked ? 'Desbloquear cartão' : 'Bloquear cartão'} disabled={busy} variant="outline" onPress={() => confirm(
        blocked ? 'Desbloquear cartão?' : 'Bloquear cartão?', 'A alteração afeta apenas o cartão local.', () => {
          setRevealed(false);
          void run(async () => { await repository.setCardBlocked(!blocked); }, blocked ? 'Cartão desbloqueado.' : 'Cartão bloqueado.');
        },
      )} />
      <Button title="Gerar novo cartão virtual" disabled={busy} variant="outline" onPress={() => confirm(
        'Gerar novo cartão?', 'O número fictício anterior será substituído.', () => {
          setRevealed(false);
          void run(async () => { await repository.replaceCard(); }, 'Novo cartão virtual gerado.');
        },
      )} />
      {status ? <Text accessibilityLiveRegion="polite">{status}</Text> : null}
      {error ? <FeedbackBanner tone="error" message={error} /> : null}
    </>
  );
}

type MoneyShortcut = 'pay' | 'pix' | 'transfer' | 'invest' | 'invoice-pay' | 'deposit';

function MoneyFlow({ shortcut, snapshot, repository, refresh, open, onDone }: ActionProps & {
  shortcut: MoneyShortcut;
  open: (shortcut: LedgerShortcut) => void;
  onDone: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [destination, setDestination] = useState('');
  const [name, setName] = useState('');
  const [agency, setAgency] = useState('');
  const [account, setAccount] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [redeem, setRedeem] = useState(false);
  const [validation, setValidation] = useState('');
  const [confirmation, setConfirmation] = useState<{ command: LedgerCommand; detail: string; id: string }>();
  const [receipt, setReceipt] = useState<Receipt>();
  const { busy, error, run } = useMutation(refresh);
  const formatAmount = useAmountFormatter();
  const { visible } = useValueVisibility();
  function review() {
    const cents = parseMoney(amount);
    const command: LedgerCommand = shortcut === 'pay' ? { kind: 'pay', destination, cents }
      : shortcut === 'pix' ? { kind: 'pix', destination, cents, favorite }
      : shortcut === 'transfer' ? { kind: 'transfer', name, agency, account, cents }
      : { kind: redeem ? 'redeem' : shortcut, cents };
    try {
      const detail = validateCommand(command, snapshot);
      setValidation('');
      Keyboard.dismiss();
      setConfirmation({ command, detail, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
    } catch (cause) {
      setValidation(cause instanceof Error ? cause.message : 'Confira os dados da operação.');
    }
  }

  function updateBoleto(value: string) {
    setDestination(value);
    try {
      const { cents } = readBoleto(value);
      if (cents > 0) setAmount((cents / 100).toFixed(2).replace('.', ','));
    } catch {
      // The form validates the complete code before presenting confirmation.
    }
  }

  if (receipt) return (
    <>
      <Card>
        <Text variant="h2">Comprovante de simulação</Text>
        <Text>{receipt.detail}</Text>
        <AmountText value={receipt.cents / 100} variant="h2" />
        <Text>{formatDate(receipt.date)}</Text>
        <Text selectable>Referência: {receipt.id}</Text>
      </Card>
      {error ? <FeedbackBanner tone="error" message={error} /> : null}
      <Button title="Concluir" onPress={onDone} />
    </>
  );
  if (confirmation) return (
    <>
      <Card>
        <Text variant="h2">Revise a operação</Text>
        <Text>{confirmation.detail}</Text>
        <AmountText value={confirmation.command.cents / 100} variant="h2" />
      </Card>
      {error ? <FeedbackBanner tone="error" message={error} /> : null}
      <Button title="Confirmar simulação" loading={busy} disabled={busy} onPress={() => void run(async () => {
        const result = await repository.execute(confirmation.command, confirmation.id);
        setReceipt(result);
        pressShortcut('Comprovante de simulação', () => undefined);
      }, 'Operação registrada.')} />
      <Button title="Editar dados" variant="outline" disabled={busy} onPress={() => setConfirmation(undefined)} />
    </>
  );
  return (
    <>
      <Card>
        <Text>Saldo da carteira local</Text>
        <AmountText value={snapshot.balance / 100} variant="h2" />
        {shortcut === 'invest' ? <Text>Aplicado em CDB simulado: {formatAmount(snapshot.invested / 100)}. Sem rendimentos reais.</Text> : null}
        {shortcut === 'invoice-pay' ? <Text>Restante da fatura simulada: {formatAmount(snapshot.due / 100)}. Você pode fazer um pagamento parcial.</Text> : null}
      </Card>
      {shortcut === 'invoice-pay' ? <Button title={ledgerLabels.deposit} variant="outline" onPress={() => open('deposit')} /> : null}
      {shortcut === 'pay' ? <TextInput label="Código do boleto" accessibilityLabel="Código do boleto" value={destination} onChangeText={updateBoleto} keyboardType="number-pad" maxLength={64} /> : null}
      {shortcut === 'pix' ? (
        <>
          <TextInput label="Chave PIX" accessibilityLabel="Chave PIX" value={destination} onChangeText={setDestination} autoCapitalize="none" maxLength={77} />
          {snapshot.favorites.map((key) => <Button key={key} title={`Usar ${key}`} variant="outline" onPress={() => setDestination(key)} />)}
          <Button title={favorite ? 'Remover seleção de favorito' : 'Salvar como favorito ao enviar'} variant="outline" onPress={() => setFavorite(!favorite)} />
          <Button title="Minhas chaves PIX" variant="outline" onPress={() => open('pix-keys')} />
        </>
      ) : null}
      {shortcut === 'transfer' ? (
        <>
          <TextInput label="Nome do destinatário" accessibilityLabel="Nome do destinatário" value={name} onChangeText={setName} maxLength={80} />
          <TextInput label="Agência" accessibilityLabel="Agência" value={agency} onChangeText={setAgency} keyboardType="number-pad" maxLength={4} />
          <TextInput label="Conta com dígito" accessibilityLabel="Conta com dígito" value={account} onChangeText={setAccount} keyboardType="number-pad" maxLength={14} />
        </>
      ) : null}
      {shortcut === 'invest' ? <Button title={redeem ? 'Mudar para aplicação' : 'Mudar para resgate'} variant="outline" onPress={() => setRedeem(!redeem)} /> : null}
      <TextInput label={redeem ? 'Valor do resgate (R$)' : 'Valor (R$)'} accessibilityLabel="Valor em reais" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" secureTextEntry={!visible} maxLength={12} />
      {validation ? <FeedbackBanner tone="error" message={validation} /> : null}
      <Button title="Revisar operação" onPress={review} />
    </>
  );
}
