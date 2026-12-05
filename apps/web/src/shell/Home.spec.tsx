// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { demoBanking, demoSession } from '../core/network/demo';
import { Home } from './Home';

it('oculta e restaura os valores de conta e cartão com um toque', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);

  try {
    await act(async () => root.render(<MemoryRouter><Home session={demoSession} service={demoBanking} onError={vi.fn()} /></MemoryRouter>));
    const toggle = host.querySelector('button');
    const balance = host.querySelector('a[href="/conta"].account-tile');
    const invoice = host.querySelector('a[href="/cartoes"].account-tile');
    expect(balance?.textContent).toContain('1.500,00');
    expect(invoice?.textContent).toContain('259,90');
    await act(async () => toggle?.click());
    expect(balance?.textContent).toContain('•••••');
    expect(invoice?.textContent).not.toContain('259,90');
    await act(async () => toggle?.click());
    expect(balance?.textContent).toContain('1.500,00');
    expect(invoice?.textContent).toContain('259,90');
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
