import { mapList, readNumber, readRecord, readText } from '@dupla4/core';
import type { HttpClient } from '@dupla4/core';
import type { BankCard, CardInvoice, CardMovement } from '../types';
import type { CardsService } from './service';

function mapInvoice(payload: unknown): CardInvoice | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id ? { id, data: readText(dto.data), valor: readNumber(dto.valor) } : null;
}

function mapCard(payload: unknown): BankCard | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id ? {
    id,
    nomeTitular: readText(dto.nomeTitular) ?? '—',
    final: readText(dto.final) ?? '—',
    bandeira: readText(dto.bandeira) ?? 'Cartão',
    limiteTotal: readNumber(dto.limiteTotal),
    limiteDisponivel: readNumber(dto.limiteDisponivel),
    vencimento: readText(dto.vencimento),
    faturaAtual: readNumber(dto.faturaAtual),
    faturasAnteriores: mapList(dto.faturasAnteriores, mapInvoice),
  } : null;
}

function mapMovement(payload: unknown): CardMovement | null {
  const dto = readRecord(payload);
  const id = readText(dto.id);
  return id ? {
    id,
    descricao: readText(dto.descricao) ?? 'Movimentação',
    valor: readNumber(dto.valor),
    data: readText(dto.data),
    parcelas: readNumber(dto.parcelas) ?? undefined,
  } : null;
}

export function createHttpCardsService(http: HttpClient): CardsService {
  return {
    getCards: async () => mapList(await http.get<unknown>('/cards'), mapCard),
    getMovements: async (cardId) => mapList(
      await http.get<unknown>(`/cards/${encodeURIComponent(cardId)}/movements`),
      mapMovement,
    ),
  };
}
