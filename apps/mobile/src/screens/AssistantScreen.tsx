import {
  Button, formatCurrency, interpretMessage, ScreenHeader, Text, useTheme, useValueVisibility,
} from '@dupla4/core';
import type { AssistantAction, AssistantReply, LedgerSnapshot, Receipt } from '@dupla4/core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import type { ListRenderItem } from 'react-native';
import {
  FlatList, Pressable, ScrollView, StyleSheet, TextInput, View,
} from 'react-native';
import type { RootStackParamList } from '../../App';
import { LoginKeyboardAvoidingView } from './LoginKeyboardAvoidingView';
import { useLedgerRepository } from './LedgerProvider';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestions?: string[];
  action?: AssistantAction;
};

const emptySnapshot: LedgerSnapshot = {
  balance: 0,
  invested: 0,
  due: 0,
  card: { number: '', blocked: 0 },
  keys: [],
  favorites: [],
  movements: [],
  receipts: [],
};

const greeting: Message = {
  id: 'welcome',
  role: 'assistant',
  text: 'Olá! Sou a Senior IA, sua assistente local. Funcionamos offline e nenhuma operação é concluída sem sua confirmação.',
  suggestions: [
    'Qual meu saldo?',
    'Quanto devo na fatura?',
    'Pix de R$ 10 para jorge@example.com',
    'Bloquear meu cartão',
  ],
};

function createMessage(role: Message['role'], text: string, extras: Partial<Message> = {}): Message {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, text, ...extras };
}

function receiptText(action: AssistantAction, receipt: Receipt, snapshot: LedgerSnapshot) {
  const amount = formatCurrency(receipt.cents / 100);
  const balance = formatCurrency(snapshot.balance / 100);
  if (action.type === 'card-block') return `Pronto! Cartão ${action.block ? 'bloqueado' : 'desbloqueado'}.`;
  if (action.type !== 'command') return 'Pronto! Abri a operação solicitada.';
  switch (action.command.kind) {
    case 'pix': return `Pronto! PIX de ${amount} enviado para ${receipt.detail}. Saldo: ${balance}.`;
    case 'pay': return `Pronto! Boleto de ${amount} pago. Saldo: ${balance}.`;
    case 'transfer': return `Pronto! Transferência de ${amount} concluída. Saldo: ${balance}.`;
    case 'invest': return `Pronto! Aplicação de ${amount} registrada. Saldo: ${balance}.`;
    case 'redeem': return `Pronto! Resgate de ${amount} concluído. Saldo: ${balance}.`;
    case 'invoice-pay': return `Pronto! Pagamento de fatura de ${amount} realizado. Saldo: ${balance}.`;
    case 'deposit': return `Pronto! Saldo simulado atualizado para ${balance}.`;
  }
}

function confirmationText(action: AssistantAction) {
  if (action.type === 'card-block') return `Deseja ${action.block ? 'bloquear' : 'desbloquear'} seu cartão local?`;
  if (action.type === 'open') return `Deseja abrir ${action.shortcut === 'invoice-plan' ? 'o parcelamento da fatura' : 'o formulário local'}?`;
  return action.summary;
}

export function AssistantScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Assistant'>) {
  const ledger = useLedgerRepository();
  const { visible: valuesVisible } = useValueVisibility();
  const { colors } = useTheme();
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [pending, setPending] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const listRef = useRef<FlatList<Message>>(null);

  function addMessage(message: Message) {
    setMessages((current) => [...current, message]);
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  }

  function sendMessage(value = input) {
    const text = value.trim();
    if (!text) return;
    addMessage(createMessage('user', text));
    setInput('');

    if (!ledger?.snapshot) {
      const readOnly = interpretMessage(text, emptySnapshot);
      const normalized = text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const canExplain = /\b(oi|ola|bom dia|boa tarde|boa noite|e ai)\b|\bo que voce faz\b|\bcomo voce funciona\b/.test(normalized);
      const response = canExplain || readOnly.text.startsWith('Não entendi.')
        ? readOnly.text
        : 'A carteira local ainda não está disponível. Posso explicar minhas funções, mas não consigo consultar seus dados agora.';
      addMessage(createMessage('assistant', response, { suggestions: readOnly.suggestions }));
      return;
    }

    const interpreted = interpretMessage(text, ledger.snapshot);
    const revealsAmount = /\bR\$\s?[\d•]/.test(interpreted.text) || interpreted.action?.type === 'command';
    const reply: AssistantReply = !valuesVisible && revealsAmount
      ? { ...interpreted, text: 'Seus valores estão ocultos. Toque no olho para exibir.', action: undefined }
      : interpreted;
    if (!ledger.repository && reply.action) {
      addMessage(createMessage('assistant', 'Sem acesso à carteira local, posso responder consultas, mas operações não ficam disponíveis.', {
        suggestions: reply.suggestions,
      }));
      return;
    }
    const message = createMessage('assistant', reply.text, { suggestions: reply.suggestions, action: reply.action });
    addMessage(message);
    if (reply.action) setPending(message.id);
  }

  async function confirmAction(message: Message) {
    if (!message.action || busyRef.current) return;
    if (message.action.type === 'open') {
      setPending(null);
      navigation.navigate('Operation', { shortcut: message.action.shortcut });
      addMessage(createMessage('assistant', message.action.shortcut === 'invoice-plan'
        ? 'Abri as opções da fatura simulada.'
        : 'Abri o formulário da sua carteira local.'));
      return;
    }
    if (!ledger?.repository) {
      setPending(null);
      addMessage(createMessage('assistant', 'A carteira local não está disponível. Nenhuma operação foi executada.'));
      return;
    }

    busyRef.current = true;
    setBusy(true);
    try {
      if (message.action.type === 'command') {
        const receipt = await ledger.repository.execute(message.action.command, `${Date.now()}-${Math.random().toString(36).slice(2)}`);
        await ledger.refresh();
        const snapshot = await ledger.repository.snapshot();
        addMessage(createMessage('assistant', receiptText(message.action, receipt, snapshot)));
      } else {
        await ledger.repository.setCardBlocked(message.action.block);
        await ledger.refresh();
        addMessage(createMessage('assistant', `Pronto! Cartão ${message.action.block ? 'bloqueado' : 'desbloqueado'}.`));
      }
      setPending(null);
    } catch (cause) {
      setPending(null);
      addMessage(createMessage('assistant', cause instanceof Error ? cause.message : 'Não foi possível concluir a operação local.'));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const renderMessage: ListRenderItem<Message> = ({ item }) => {
    const user = item.role === 'user';
    return (
      <View style={[styles.messageRow, user && styles.userRow]}>
        <View style={[
          styles.bubble,
          { backgroundColor: user ? colors.primary : colors.surface, borderColor: user ? colors.primary : colors.border },
          user && styles.userBubble,
        ]}>
          <Text style={{ color: user ? colors.onPrimary : colors.text }}>
            {!valuesVisible && !user
              && (item.action?.type === 'command' || /\bR\$\s?[\d•]/.test(item.text))
              ? 'Seus valores estão ocultos. Toque no olho para exibir.'
              : item.text}
          </Text>
          {item.action && pending === item.id && (valuesVisible || item.action.type !== 'command') ? (
            <View style={styles.confirmation}>
              <Text variant="caption" style={{ color: user ? colors.onPrimary : colors.textSecondary }}>
                {confirmationText(item.action)}
              </Text>
              <View style={styles.confirmationButtons}>
                <Button title="Confirmar" disabled={busy} onPress={() => void confirmAction(item)} />
                <Button title="Cancelar" disabled={busy} variant="outline" onPress={() => {
                  setPending(null);
                  addMessage(createMessage('assistant', 'Tudo bem. Nenhuma ação foi executada.'));
                }} />
              </View>
            </View>
          ) : null}
        </View>
        {item.suggestions?.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestions}>
            {item.suggestions.map((suggestion) => (
              <Pressable
                key={suggestion}
                accessibilityRole="button"
                onPress={() => sendMessage(suggestion)}
                style={[styles.suggestion, { borderColor: colors.border, backgroundColor: colors.primarySoft }]}
              >
                <Text variant="caption" style={{ color: colors.text }}>{suggestion}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
    );
  };

  return (
    <LoginKeyboardAvoidingView>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Senior IA" onBack={navigation.goBack} />
      <Text variant="caption" style={[styles.subtitle, { color: colors.textSecondary }]}>
        assistente local · funciona offline
      </Text>
      <FlatList
        ref={listRef}
        style={styles.list}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />
      <View style={[styles.composer, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <TextInput
          accessibilityLabel="Mensagem para Senior IA"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => sendMessage()}
          placeholder="Escreva sua mensagem"
          placeholderTextColor={colors.textSecondary}
          returnKeyType="send"
          style={[styles.input, { color: colors.text }]}
        />
        <Button title="Enviar" accessibilityLabel="Enviar mensagem" onPress={() => sendMessage()} disabled={busy} />
      </View>
      </View>
    </LoginKeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  subtitle: { marginTop: -4, marginBottom: 12, textAlign: 'center', textTransform: 'lowercase' },
  messageList: { flexGrow: 1, gap: 14, paddingVertical: 8 },
  list: { flex: 1 },
  messageRow: { alignItems: 'flex-start', gap: 8 },
  userRow: { alignItems: 'flex-end' },
  bubble: { maxWidth: '90%', borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  userBubble: { borderBottomRightRadius: 5 },
  confirmation: { gap: 8 },
  confirmationButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestions: { gap: 8, paddingRight: 12 },
  suggestion: { maxWidth: 260, borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 16, padding: 6 },
  input: { minHeight: 44, flex: 1, paddingHorizontal: 12, fontFamily: 'Manrope_400Regular', fontSize: 15 },
});
