// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { demoBanking } from '../../core/network/demo';
import CardPage from './CardPage';

it('exibe os três meses das faturas anteriores no modo demonstração', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  try {
    await act(async () => root.render(<CardPage service={demoBanking} onError={vi.fn()} />));

    const invoices = host.querySelector('#faturas + ul');
    expect(invoices?.textContent).not.toContain('—');
    for (const month of ['Agosto', 'Outubro', 'Novembro']) {
      expect(invoices?.textContent).toContain(month);
    }
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

async function withCardStatus(status: string | undefined, inspectBadge: (badge: Element | null) => void) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const [card] = await demoBanking.getCards();
  const service = {
    ...demoBanking,
    getCards: async () => [{ ...card, status: status as string | null }],
  };

  try {
    await act(async () => root.render(<CardPage service={service} onError={vi.fn()} />));
    inspectBadge(host.querySelector('[data-testid="card-status"]'));
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
}

it('normaliza apenas um status ativo exato e usa o estilo lime', async () => {
  await withCardStatus('ATIVO', (badge) => {
    expect(badge?.textContent).toBe('Ativo');
    expect(badge?.classList.contains('bg-primary')).toBe(true);
    expect(badge?.classList.contains('text-on-primary')).toBe(true);
  });
});

it('preserva Inativo como status congelado, sem tratá-lo como ativo', async () => {
  await withCardStatus('Inativo', (badge) => {
    expect(badge?.textContent).toBe('Inativo');
    expect(badge?.classList.contains('bg-frozen')).toBe(true);
    expect(badge?.classList.contains('text-ink')).toBe(true);
    expect(badge?.classList.contains('bg-primary')).toBe(false);
  });
});

it('não renderiza badge quando o status está ausente ou vazio', async () => {
  for (const status of [undefined, '']) {
    await withCardStatus(status, (badge) => expect(badge).toBeNull());
  }
});
