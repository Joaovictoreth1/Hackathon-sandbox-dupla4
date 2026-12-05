import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { loginDesign } from '../../../../packages/core-design-system/tokens';
import type { Mode } from '../core/contracts';
import { Alert, Button, Input } from '../core/design-system/ui';
import { ApiError } from '../core/network/client';
import { cpfDigits, maskCpf } from './cpf';

interface LoginProps {
  mode: Mode;
  canUseApi: boolean;
  notice: string;
  onLogin: (cpf: string, password: string) => Promise<void>;
  onDemo: () => void;
  onModeChange: () => void;
}

export function Login({ mode, canUseApi, notice, onLogin, onDemo, onModeChange }: LoginProps) {
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [cpfError, setCpfError] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    const validCpf = cpfDigits(cpf).length === 11;
    setCpfError(!validCpf);
    if (!validCpf) return;
    if (!password) return setError('Informe sua senha.');
    setError('');
    setBusy(true);
    try {
      await onLogin(cpf, password);
    } catch (error) {
      setError(error instanceof ApiError && error.status === 401
        ? loginDesign.invalidCredentials
        : error instanceof Error ? error.message : 'Não foi possível acessar sua conta.');
    } finally {
      setPassword('');
      setBusy(false);
    }
  }

  return (
    <main className="screen-reveal mx-auto flex min-h-dvh max-w-lg flex-col px-6">
      <div className="my-auto flex min-w-0 items-center justify-center py-10">
        <div className="w-full max-w-md">
          <h1 className="text-[42px] leading-[1.2] font-bold">{loginDesign.title}</h1>
          <p className="mt-1 leading-6">{loginDesign.subtitle}</p>
          <div className="mt-6 space-y-4">
            {notice ? <Alert message={notice} /> : null}
            {mode === 'api' ? (
              <form onSubmit={(event) => void submit(event)} className="space-y-6" noValidate>
                <div>
                  <Input id="cpf" label={loginDesign.cpf} value={cpf} onChange={(event) => { setCpf(maskCpf(event.target.value)); setCpfError(false); setError(''); }}
                    aria-invalid={cpfError} aria-describedby={cpfError ? 'cpf-error' : undefined}
                    placeholder={loginDesign.cpfPlaceholder} inputMode="numeric" autoComplete="username" maxLength={14} disabled={busy} />
                  {cpfError ? <p id="cpf-error" role="alert" className="mt-2 text-sm font-semibold text-[var(--figma-error)]">{loginDesign.invalidCpf}</p> : null}
                </div>
                <Input id="senha" label={loginDesign.password} value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  placeholder={loginDesign.password} type={visible ? 'text' : 'password'} autoComplete="current-password" disabled={busy}>
                  <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute inset-y-0 right-1 grid w-11 place-items-center rounded-xl text-muted">
                    {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                  </button>
                </Input>
                <button type="button" onClick={() => setHelpVisible((value) => !value)} className="min-h-11 text-base font-semibold text-[var(--figma-link)]">{loginDesign.forgot}</button>
                {error ? <Alert message={error} /> : null}
                <div className="grid gap-2">
                  <Button type="submit" busy={busy}>{loginDesign.submit}</Button>
                  <Button kind="secondary" aria-expanded={helpVisible} onClick={() => setHelpVisible((value) => !value)}>{loginDesign.help}</Button>
                </div>
              </form>
            ) : (
              <>
                <p className="text-sm text-muted">O modo demonstração não solicita CPF ou senha e não realiza operações financeiras.</p>
                <Button className="w-full" onClick={onDemo}>Entrar na demonstração</Button>
              </>
            )}
            {canUseApi ? (
              <button type="button" disabled={busy} onClick={onModeChange} className="min-h-11 w-full rounded-lg text-sm font-semibold text-brand underline-offset-4 hover:underline">
                {mode === 'demo' ? 'Usar API real' : 'Experimentar modo demonstração'}
              </button>
            ) : null}
          </div>
          {mode === 'api' ? <p className="mt-6 flex items-start gap-2 rounded-sm bg-[var(--figma-infoBackground)] p-2 text-[var(--figma-infoText)]" role="status">
            <ShieldCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            {helpVisible ? 'Para recuperar sua senha, acesse o Portal do Cartão Credsystem.' : loginDesign.security}
          </p> : null}
        </div>
      </div>
    </main>
  );
}
