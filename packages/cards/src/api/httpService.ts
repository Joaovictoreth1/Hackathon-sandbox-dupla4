import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { BankCard, CardInvoice, CardMovement } from '../types';
import type { CardsService } from './service';

function mapMovementType(raw: unknown): CardMovement['tipo'] {
  if (raw === 'ENTRADA' || raw === 'credito') return 'credito';
  if (raw === 'SAIDA' || raw === 'debito') return 'debito';
  return 'debito';
}

function mapMovement(payload: unknown, index: number, prefix: string): CardMovement | null {
  const dto = readRecord(payload);
  const descricao = readText(dto.nomeEstabelecimento) ?? readText(dto.descricao);
  const valor = readNumber(dto.valor);
  const data = readText(dto.data);
  if (!descricao && valor === null) return null;

  return {
    id: readText(dto.id) ?? `${prefix}-${index}`,
    descricao: descricao ?? 'Movimentação',
    valor,
    data,
    tipo: mapMovementType(dto.tipo),
    parcelas: readNumber(dto.parcelas) ?? undefined,
    ...(Object.prototype.hasOwnProperty.call(dto, 'categoria')
      ? { categoria: readText(dto.categoria) }
      : {}),
  };
}

function mapInvoice(payload: unknown): CardInvoice | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  if (!id) return null;

  const rawItems = Array.isArray(dto.itens) ? dto.itens : [];
  const itens = rawItems
    .map((item, idx) => mapMovement(item, idx, id))
    .filter((item): item is CardMovement => item !== null);
  return {
    id,
    mes: readText(dto.mes) ?? (readNumber(dto.mes) !== null ? String(dto.mes) : null),
    data: readText(dto.data),
    valor: readNumber(dto.valor),
    itens,
  };
}

function extractCurrentInvoice(rawFatura: unknown, cardId: string): {
  total: number | null;
  mes: string | null;
  gastos: CardMovement[];
} {
  if (typeof rawFatura === 'number' && Number.isFinite(rawFatura)) {
    return { total: rawFatura, mes: null, gastos: [] };
  }
  const faturaDto = readRecord(rawFatura);
  const rawGastos = Array.isArray(faturaDto.gastos) ? faturaDto.gastos : [];
  const gastos = rawGastos
    .map((item, idx) => mapMovement(item, idx, `${cardId}-gasto`))
    .filter((item): item is CardMovement => item !== null);

  const explicitTotal = readNumber(faturaDto.valor);
  const computedTotal =
    gastos.length > 0
      ? gastos.reduce((sum, item) => sum + (item.valor ?? 0), 0)
      : null;

  return {
    total: explicitTotal ?? computedTotal,
    mes: readText(faturaDto.mes) ?? (readNumber(faturaDto.mes) !== null ? String(faturaDto.mes) : null),
    gastos,
  };
}

function mapCard(
  summaryPayload: unknown,
  detailPayload?: unknown,
  invoicesPayload?: unknown,
): BankCard | null {
  const summary = readRecord(summaryPayload);
  const detail = readRecord(detailPayload);
  const id = readText(detail.id) ?? readText(summary.id);
  if (!id) return null;

  const bin = readText(summary.bin) ?? readText(detail.bin) ?? '000000';
  const final = readText(detail.final) ?? readText(summary.final) ?? bin.slice(-4);
  const nomeCartao =
    readText(detail.nomeCartao) ?? readText(summary.nome) ?? readText(detail.bandeira) ?? 'Cartão';
  const nomeParceiro = readText(detail.nomeParceiro) ?? nomeCartao;
  const tipo = readText(summary.tipo) ?? readText(detail.tipo) ?? 'Titular';
  const invoice = extractCurrentInvoice(detail.faturaAtual ?? summary.faturaAtual, id);
  const faturasAnteriores = mapList(
    invoicesPayload ?? detail.faturasAnteriores,
    mapInvoice,
  );

  return {
    id,
    nomeTitular: readText(detail.nomeTitular) ?? nomeParceiro,
    nomeCartao,
    nomeParceiro,
    bin,
    final,
    tipo,
    bandeira: readText(detail.bandeira) ?? nomeCartao,
    validade: readText(detail.validade) ?? readText(summary.validade),
    status: readText(detail.status) ?? readText(summary.status),
    limiteTotal: readNumber(detail.limiteTotal) ?? readNumber(summary.limiteTotal),
    limiteDisponivel: readNumber(detail.limiteDisponivel) ?? readNumber(summary.limiteDisponivel),
    vencimento: readText(detail.vencimento) ?? readText(summary.vencimento),
    melhorDiaCompra: readNumber(detail.melhorDiaCompra),
    faturaAtual: invoice.total,
    faturaAtualMes: invoice.mes,
    faturasAnteriores,
    gastosAtuais: invoice.gastos,
    titularidade: readText(detail.titularidade) ?? readText(summary.titularidade) ?? tipo,
  };
}

export function createHttpCardsService(http: HttpClient): CardsService {
  const movementsCache = new Map<string, CardMovement[]>();

  const getCards = async () => {
    const rawList = await http.get<unknown>('/cartoes');
    const items = Array.isArray(rawList) ? rawList : [];
    const cards = await Promise.all(
      items.map(async (item) => {
        const summary = readRecord(item);
        const id = readText(summary.id);
        if (!id) return null;

        const [detail, invoices] = await Promise.all([
          http.get<unknown>(`/cartoes/${encodeURIComponent(id)}`).catch(() => undefined),
          http
            .get<unknown>(`/cartoes/${encodeURIComponent(id)}/faturas-anteriores`)
            .catch(() => undefined),
        ]);
        const mapped = mapCard(summary, detail, invoices);
        if (mapped) {
          movementsCache.set(mapped.id, mapped.gastosAtuais);
        }
        return mapped;
      }),
    );
    return cards.filter((card): card is BankCard => card !== null);
  };

  return {
    getCards,
    getMovements: async (cardId) => {
      const cached = movementsCache.get(cardId);
      if (cached) return cached;
      const detail = await http.get<unknown>(`/cartoes/${encodeURIComponent(cardId)}`);
      const detailRecord = readRecord(detail);
      const invoice = extractCurrentInvoice(detailRecord.faturaAtual, cardId);
      movementsCache.set(cardId, invoice.gastos);
      return invoice.gastos;
    },
    getHomeSummary: async () => {
      const [first] = await getCards();
      return {
        final: first?.final ?? '—',
        faturaAtual: first?.faturaAtual ?? null,
        limiteDisponivel: first?.limiteDisponivel ?? null,
      };
    },
  };
}
