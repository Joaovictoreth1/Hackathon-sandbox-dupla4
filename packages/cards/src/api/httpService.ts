import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { BankCard, CardInvoice, CardMovement } from '../types';
import type { CardsService } from './service';

const MONTH_NAMES: Record<string, string> = {
  '1': 'Janeiro',
  '2': 'Fevereiro',
  '3': 'Março',
  '4': 'Abril',
  '5': 'Maio',
  '6': 'Junho',
  '7': 'Julho',
  '8': 'Agosto',
  '9': 'Setembro',
  '10': 'Outubro',
  '11': 'Novembro',
  '12': 'Dezembro',
};

function formatMonthLabel(mes: string | null): string | null {
  if (!mes) return null;
  return MONTH_NAMES[mes] ?? `Mês ${mes}`;
}

function mapTipo(value: unknown): 'credito' | 'debito' | null {
  if (value === 'ENTRADA' || value === 'credito') return 'credito';
  if (value === 'SAIDA' || value === 'debito') return 'debito';
  return null;
}

function mapMovement(payload: unknown, index = 0): CardMovement | null {
  const dto = readRecord(payload);
  const descricao = readText(dto.nomeEstabelecimento) ?? readText(dto.descricao);
  const valor = readNumber(dto.valor);
  const data = readText(dto.data);
  const id = readText(dto.id) ?? (descricao || data ? `mov-${index}-${descricao ?? ''}-${data ?? ''}` : null);
  if (!id) return null;
  return {
    id,
    descricao: descricao ?? 'Movimentação',
    valor,
    data,
    tipo: mapTipo(dto.tipo),
    parcelas: readNumber(dto.parcelas) ?? undefined,
  };
}

function mapInvoice(payload: unknown): CardInvoice | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  if (!id) return null;
  const mes = readText(dto.mes);
  const rawItens = Array.isArray(dto.itens) ? dto.itens : [];
  const itens = rawItens
    .map((item, idx) => mapMovement(item, idx))
    .filter((item): item is CardMovement => item !== null);
  return {
    id,
    mes: formatMonthLabel(mes),
    data: readText(dto.data),
    valor: readNumber(dto.valor),
    itens,
  };
}

function extractGastos(detail: Record<string, unknown>): CardMovement[] {
  const fatura = readRecord(detail.faturaAtual);
  const gastos = Array.isArray(fatura.gastos) ? fatura.gastos : [];
  return gastos
    .map((item, idx) => mapMovement(item, idx))
    .filter((item): item is CardMovement => item !== null);
}

function computeFaturaAtual(detail: Record<string, unknown>, gastos: CardMovement[]): number | null {
  const direct = readNumber(detail.faturaAtual);
  if (direct !== null) return direct;
  if (gastos.length === 0) return null;
  const numericValues = gastos.map((g) => g.valor).filter((v): v is number => v !== null);
  if (numericValues.length === 0) return null;
  return numericValues.reduce((acc, value) => acc + value, 0);
}

export function createHttpCardsService(http: HttpClient): CardsService {
  const detailCache = new Map<string, CardMovement[]>();

  return {
    getCards: async () => {
      const rawList = await http.get<unknown>('/cartoes');
      const items = Array.isArray(rawList) ? rawList : rawList ? [rawList] : [];
      const cards: BankCard[] = [];

      for (const item of items) {
        const summary = readRecord(item);
        const id = readText(summary.id);
        if (!id) continue;

        const [detailRaw, invoicesRaw] = await Promise.all([
          http.get<unknown>(`/cartoes/${encodeURIComponent(id)}`).catch(() => null),
          http.get<unknown>(`/cartoes/${encodeURIComponent(id)}/faturas-anteriores`).catch(() => []),
        ]);

        const detail = readRecord(detailRaw);
        const gastos = extractGastos(detail);
        detailCache.set(id, gastos);

        const bin = readText(summary.bin) ?? readText(detail.bin);
        const finalDigits = readText(detail.final) ?? readText(summary.final) ?? (bin ? bin.slice(-4) : '—');
        const nomeCartao = readText(detail.nomeCartao) ?? readText(summary.nome) ?? 'Cartão';
        const nomeParceiro = readText(detail.nomeParceiro) ?? nomeCartao;
        const faturaObj = readRecord(detail.faturaAtual);

        cards.push({
          id,
          nomeTitular: readText(detail.nomeTitular) ?? nomeParceiro,
          nomeParceiro,
          final: finalDigits,
          bandeira: nomeCartao,
          tipo: readText(summary.tipo) ?? readText(detail.tipo) ?? 'Titular',
          limiteTotal: readNumber(detail.limiteTotal),
          limiteDisponivel: readNumber(detail.limiteDisponivel),
          vencimento: readText(detail.vencimento),
          melhorDiaCompra: readNumber(detail.melhorDiaCompra),
          faturaAtual: computeFaturaAtual(detail, gastos),
          faturaAtualMes: formatMonthLabel(readText(faturaObj.mes)),
          faturasAnteriores: mapList(invoicesRaw, mapInvoice),
        });
      }

      return cards;
    },
    getMovements: async (cardId) => {
      const cached = detailCache.get(cardId);
      if (cached) return cached;
      const detailRaw = await http.get<unknown>(`/cartoes/${encodeURIComponent(cardId)}`);
      const gastos = extractGastos(readRecord(detailRaw));
      detailCache.set(cardId, gastos);
      return gastos;
    },
  };
}
