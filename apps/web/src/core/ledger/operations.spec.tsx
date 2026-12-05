// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { demoBanking, demoSession } from '../network/demo';
import { SimulatedLedgerProvider } from './Provider';
import { Home } from '../../shell/Home';

async function renderHome() {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => {
    root.render(
      <MemoryRouter>
        <SimulatedLedgerProvider>
          <Home session={demoSession} service={demoBanking} onError={vi.fn()} />
        </SimulatedLedgerProvider>
      </MemoryRouter>,
    );
  });
  return {
    host,
    async close() {
      await act(async () => root.unmount());
      host.remove();
      vi.unstubAllGlobals();
    },
  };
}

function findButton(host: HTMLElement, label: string) {
  const button = Array.from(host.querySelectorAll('button')).find((item) => item.textContent?.includes(label));
  if (!button) throw new Error(`Button not found: ${label}`);
  return button;
}

async function setInput(host: HTMLElement, id: string, value: string) {
  const input = host.querySelector(`#${id}`);
  if (!(input instanceof HTMLInputElement)) throw new Error(`Input not found: ${id}`);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  await act(async () => {
    setter?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

it('reduces the simulated balance and shows a receipt after a PIX', async () => {
  const { host, close } = await renderHome();

  try {
    await act(async () => findButton(host, 'PIX').click());
    await setInput(host, 'simulated-pix-key', 'jorge@example.com');
    await setInput(host, 'simulated-operation-amount', '10,00');
    await act(async () => findButton(host, 'Revisar operação').click());
    expect(host.textContent).toContain('Revise os dados');
    await act(async () => findButton(host, 'Confirmar simulação').click());

    expect(host.querySelector('[data-testid="simulated-receipt"]')?.textContent).toContain('PIX para jorge@example.com');
    expect(host.querySelector('.account-tile')?.textContent).toContain('1.490,00');
  } finally {
    await close();
  }
});

it('rejects a PIX that exceeds the simulated balance', async () => {
  const { host, close } = await renderHome();

  try {
    await act(async () => findButton(host, 'PIX').click());
    await setInput(host, 'simulated-pix-key', 'jorge@example.com');
    await setInput(host, 'simulated-operation-amount', '1.500,01');
    await act(async () => findButton(host, 'Revisar operação').click());

    expect(host.querySelector('[role="alert"]')?.textContent).toBe('Saldo disponível insuficiente.');
    expect(host.querySelector('[data-testid="simulated-receipt"]')).toBeNull();
    expect(host.querySelector('.account-tile')?.textContent).toContain('1.500,00');
  } finally {
    await close();
  }
});
