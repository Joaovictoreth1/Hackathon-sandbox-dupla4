// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { demoBanking } from '../core/network/demo';
import { ModuleSlot } from './ModuleSlot';

it('mostra o fallback para uma importação rejeitada e tenta novamente sem desmontar o shell', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const load = vi.fn()
    .mockRejectedValueOnce(new Error('chunk'))
    .mockResolvedValueOnce({ default: () => <p>Módulo pronto</p> });

  try {
    await act(async () => root.render(<><span>Shell disponível</span><ModuleSlot load={load} service={demoBanking} onError={vi.fn()} /></>));
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Módulo indisponível');
    expect(host.textContent).toContain('Shell disponível');
    await act(async () => host.querySelector('button')?.click());
    expect(host.textContent).toContain('Módulo pronto');
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  } finally {
    await act(async () => root.unmount());
    host.remove();
    consoleError.mockRestore();
    vi.unstubAllGlobals();
  }
});
