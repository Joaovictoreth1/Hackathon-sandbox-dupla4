import { ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Mode } from '../core/contracts';
import { Alert, Brand, Button, Input } from '../core/design-system/ui';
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
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (cpfDigits(cpf).length !== 11) return setError('CPF inválido');
    if (!password) return setError('Informe sua senha.');
    setError('');
    setBusy(true);
    try {
      await onLogin(cpf, password);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'CPF ou senha inválidos.');
    } finally {
      setPassword('');
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-dvh max-w-[90rem] gap-0 p-4 md:grid-cols-[1fr_0.9fr] md:gap-10 md:p-6 lg:gap-16">
      <aside className="login-art relative isolate hidden min-h-[36rem] overflow-hidden rounded-[2rem] p-10 text-surface md:flex md:flex-col lg:p-14">
        <div className="login-lines pointer-events-none absolute inset-0 -z-10" />
        <Brand inverse />
        <div className="my-auto max-w-lg py-16">
          <span className="mb-6 grid size-16 place-items-center rounded-2xl border border-white/25 bg-white/10 text-accent"><Wallet size={32} aria-hidden="true" /></span>
          <p className="text-xs font-bold tracking-[0.24em] text-accent uppercase">Seu banco digital</p>
          <h2 className="mt-5 text-5xl font-extrabold leading-[1.06] tracking-tight lg:text-6xl">Sua vida financeira em um só lugar.</h2>
          <p className="mt-5 max-w-sm text-lg text-white/80">Acompanhe sua conta, seus cartões e suas faturas de onde estiver.</p>
        </div>
        <p className="flex items-center gap-2 text-sm text-white/80"><ShieldCheck size={19} className="text-accent" aria-hidden="true" /> Acesso protegido</p>
      </aside>
      <div className="flex min-w-0 items-center justify-center px-1 py-8 sm:px-6 md:px-2">
        <div className="w-full max-w-md">
          <div className="mb-10 md:hidden"><Brand /></div>
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-brand uppercase">Portal do Cartão</p>
          <h1 className="text-4xl font-extrabold tracking-tight">Bem-vindo!</h1>
          <p className="mt-2 text-muted">{mode === 'demo' ? 'Conheça o Digital Banking com dados simulados.' : 'Acesse sua conta para continuar.'}</p>
          <div className="mt-5 rounded-xl bg-info-soft p-4 text-sm font-medium text-info">
            Seus dados estão protegidos com criptografia e segurança avançada.
          </div>
          <div className="mt-5 space-y-4 rounded-panel border border-line bg-surface p-5 shadow-panel sm:p-7">
            {notice ? <Alert message={notice} /> : null}
            {mode === 'api' ? (
              <form onSubmit={(event) => void submit(event)} className="space-y-4" noValidate>
                <Input id="cpf" label="CPF" value={cpf} onChange={(event) => setCpf(maskCpf(event.target.value))}
                  placeholder="000.000.000-00" inputMode="numeric" autoComplete="username" maxLength={14} disabled={busy} />
                <Input id="senha" label="Senha" value={password} onChange={(event) => setPassword(event.target.value)}
                  placeholder="Senha" type={visible ? 'text' : 'password'} autoComplete="current-password" disabled={busy}>
                  <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute inset-y-0 right-1 grid w-11 place-items-center rounded-xl text-muted">
                    {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                  </button>
                </Input>
                {error ? <Alert message={error} /> : null}
                <Button type="submit" busy={busy} className="w-full">Entrar <ArrowRight size={18} aria-hidden="true" /></Button>
              </form>
            ) : (
              <>
                <p className="text-sm text-muted">O modo demonstração não solicita CPF ou senha e não realiza operações financeiras.</p>
                <Button className="w-full" onClick={onDemo}>Entrar na demonstração <ArrowRight size={18} aria-hidden="true" /></Button>
              </>
            )}
            {canUseApi ? (
              <button type="button" disabled={busy} onClick={onModeChange} className="min-h-11 w-full rounded-lg text-sm font-semibold text-brand underline-offset-4 hover:underline">
                {mode === 'demo' ? 'Usar API real' : 'Experimentar modo demonstração'}
              </button>
            ) : null}
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted"><LockKeyhole size={15} aria-hidden="true" /> {mode === 'demo' ? 'Nenhum dado real é enviado' : 'Sessão protegida neste navegador'}</p>
        </div>
      </div>
    </main>
  );
}
