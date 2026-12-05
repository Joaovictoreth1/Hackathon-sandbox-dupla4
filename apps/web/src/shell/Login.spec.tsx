// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError } from '../core/network/client';
import { Login } from './Login';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

async function fillLogin(cpf: string, onLogin: (cpf: string, password: string) => Promise<void>) {
  await act(async () => root.render(
    <Login mode="api" canUseApi notice="" onLogin={onLogin} onDemo={vi.fn()} onModeChange={vi.fn()} />,
  ));
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  await act(async () => {
    for (const [id, value] of [['cpf', cpf], ['senha', 'test-password']]) {
      const input = host.querySelector<HTMLInputElement>(`#${id}`)!;
      setValue.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await act(async () => host.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
}

it.each(['000.000.000-00', '529.982.247-24'])('recusa o CPF %s antes da autenticação', async (cpf) => {
  const onLogin = vi.fn();
  await fillLogin(cpf, onLogin);

  expect(host.querySelector('#cpf-error')?.textContent).toBe('CPF inválido');
  expect(onLogin).not.toHaveBeenCalled();
});

it('exibe o banner de credenciais inválidas antes do campo CPF', async () => {
  const onLogin = vi.fn().mockRejectedValue(new ApiError(401, 'Unauthorized'));
  await fillLogin('52998224725', onLogin);

  expect(onLogin).toHaveBeenCalledWith('529.982.247-25', 'test-password');
  const alert = host.querySelector('[role="alert"]')!;
  const cpf = host.querySelector('#cpf')!;
  expect(alert.textContent).toBe('CPF ou Senha invávlidos');
  expect(alert.compareDocumentPosition(cpf) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it('mantém a entrada na demonstração separada do formulário de credenciais', async () => {
  const onDemo = vi.fn();
  const onLogin = vi.fn();
  const onModeChange = vi.fn();
  await act(async () => root.render(
    <Login mode="demo" canUseApi notice="" onLogin={onLogin} onDemo={onDemo} onModeChange={onModeChange} />,
  ));
  expect(host.querySelector('form')).toBeNull();
  const buttons = [...host.querySelectorAll('button')];
  buttons.find((button) => button.textContent === 'Entrar na demonstração')?.click();
  buttons.find((button) => button.textContent === 'Usar API real')?.click();
  expect(onDemo).toHaveBeenCalledOnce();
  expect(onModeChange).toHaveBeenCalledOnce();
  expect(onLogin).not.toHaveBeenCalled();
});
