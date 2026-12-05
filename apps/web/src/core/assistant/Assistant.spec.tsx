// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { demoBanking, demoSession } from '../network/demo';
import { SimulatedLedgerProvider } from '../ledger/Provider';
import { SeniorAssistantProvider } from './Provider';
import { Home } from '../../shell/Home';

it('answers saldo and reduces the session balance after a confirmed PIX', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  try {
    await act(async () => root.render(
      <MemoryRouter>
        <SimulatedLedgerProvider>
          <SeniorAssistantProvider>
            <Home session={demoSession} service={demoBanking} onError={vi.fn()} />
          </SeniorAssistantProvider>
        </SimulatedLedgerProvider>
      </MemoryRouter>,
    ));
    const findButton = (name: string) => {
      const button = Array.from(host.querySelectorAll('button')).find((item) => item.getAttribute('aria-label') === name
        || item.textContent?.includes(name));
      if (!button) throw new Error(`Button not found: ${name}`);
      return button;
    };
    await act(async () => findButton('Senior IA').click());
    const setInput = async (value: string) => {
      const input = host.querySelector('#senior-assistant-message');
      if (!(input instanceof HTMLInputElement)) throw new Error('Assistant input not found');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      await act(async () => {
        setter?.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };
    await setInput('qual meu saldo?');
    await act(async () => findButton('Enviar mensagem').click());
    expect(host.textContent).toContain('R$ 1.500,00');

    await setInput('pix de 10 reais para jorge@example.com');
    await act(async () => findButton('Enviar mensagem').click());
    expect(host.textContent).toContain('Deseja confirmar?');
    await act(async () => findButton('Confirmar ação').click());

    expect(host.querySelector('[data-testid="simulated-receipt"]')).toBeNull();
    expect(host.querySelector('.account-tile')?.textContent).toContain('1.490,00');
    expect(host.textContent).toContain('Pronto! PIX de');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

it('hides monetary answers when the privacy toggle is off', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    await act(async () => root.render(
      <MemoryRouter>
        <SimulatedLedgerProvider>
          <SeniorAssistantProvider>
            <Home session={demoSession} service={demoBanking} onError={vi.fn()} />
          </SeniorAssistantProvider>
        </SimulatedLedgerProvider>
      </MemoryRouter>,
    ));
    const button = (name: string) => {
      const element = Array.from(host.querySelectorAll('button')).find((item) => item.textContent?.includes(name));
      if (!element) throw new Error(`Button not found: ${name}`);
      return element;
    };
    await act(async () => button('Ocultar valores').click());
    await act(async () => button('Senior IA').click());
    const input = host.querySelector('#senior-assistant-message');
    if (!(input instanceof HTMLInputElement)) throw new Error('Assistant input not found');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    await act(async () => {
      setter?.call(input, 'qual meu saldo?');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => button('Enviar').click());

    expect(host.textContent).toContain('Seus valores estão ocultos. Toque no olho para exibir.');
    expect(host.textContent).not.toContain('R$ 1.500,00');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
