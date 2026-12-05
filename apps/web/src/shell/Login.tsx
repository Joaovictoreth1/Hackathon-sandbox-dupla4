import { ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { loginDesign } from '../../../../packages/core-design-system/tokens';
import type { Mode } from '../core/contracts';
import { Alert, Brand, Button, Input } from '../core/design-system/ui';
import { ApiError } from '../core/network/client';
import { isValidCpf, maskCpf } from './cpf';
import { PartnerMarks } from './PartnerMarks';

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
    const validCpf = isValidCpf(cpf);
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
    <main className="mx-auto grid min-h-dvh max-w-[96rem] items-stretch gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="senior-night relative isolate flex min-h-40 flex-col justify-between overflow-hidden rounded-[2rem_2rem_2rem_0.8rem] p-5 sm:p-8 lg:sticky lg:top-6 lg:min-h-[calc(100dvh-3rem)] lg:self-start lg:p-12">
        <div className="senior-orbit pointer-events-none absolute -top-8 -right-11 -z-10 size-44 opacity-65 lg:top-auto lg:-right-8 lg:bottom-[13%] lg:size-[clamp(15rem,29vw,30rem)]" aria-hidden="true" />
        <Brand />
        <div className="mt-5 lg:my-auto lg:max-w-[28rem] lg:py-10">
          <p className="mb-4 hidden items-center gap-2 text-xs font-extrabold tracking-[0.19em] text-accent uppercase lg:flex"><Sparkles size={15} aria-hidden="true" /> Seu dinheiro, seu ritmo</p>
          <p className="max-w-[250px] font-display text-3xl leading-[0.96] font-bold tracking-[-0.065em] sm:max-w-none lg:text-[clamp(4rem,6.5vw,7rem)]">Menos ruído.<br />Mais clareza.</p>
          <p className="mt-6 hidden max-w-56 text-sm leading-relaxed text-accent lg:block">Sua conta, seus cartões e o que importa, no mesmo lugar.</p>
        </div>
        <div className="hidden lg:block"><PartnerMarks /></div>
      </div>
      <div className="screen-reveal mx-auto flex w-full max-w-lg min-w-0 flex-col justify-center px-1 py-3 sm:px-5 lg:py-12">
        <div className="bubble senior-panel border border-line bg-surface p-5 sm:p-8">
          <p className="mb-3 text-xs font-extrabold tracking-[0.15em] text-brand uppercase">{mode === 'api' ? 'Acesso ao Senior Bank' : 'Conheça o Senior Bank'}</p>
          <h1 className="font-display text-[clamp(2.4rem,6vw,3.8rem)] leading-[0.95] font-bold tracking-[-0.07em]">{loginDesign.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{loginDesign.subtitle}</p>
          <div className="mt-6 space-y-4">
            {notice ? <Alert message={notice} /> : null}
            {mode === 'api' ? (
              <form onSubmit={(event) => void submit(event)} className="space-y-4" noValidate>
                {error ? <Alert message={error} compact /> : null}
                <div>
                  <Input id="cpf" label={loginDesign.cpf} value={cpf} onChange={(event) => { setCpf(maskCpf(event.target.value)); setCpfError(false); setError(''); }}
                    aria-invalid={cpfError} aria-describedby={cpfError ? 'cpf-error' : undefined}
                    placeholder={loginDesign.cpfPlaceholder} inputMode="numeric" autoComplete="username" maxLength={14} disabled={busy} />
                  {cpfError ? <p id="cpf-error" role="alert" className="mt-2 text-sm font-bold text-danger">{loginDesign.invalidCpf}</p> : null}
                </div>
                <Input id="senha" label={loginDesign.password} value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  placeholder={loginDesign.password} type={visible ? 'text' : 'password'} autoComplete="current-password" disabled={busy}>
                  <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute inset-y-0 right-1 grid w-11 place-items-center rounded-xl text-muted hover:text-brand">
                    {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                  </button>
                </Input>
                <button type="button" aria-expanded={helpVisible} onClick={() => setHelpVisible((value) => !value)} className="min-h-11 text-sm font-bold text-brand underline-offset-4 hover:underline">{loginDesign.forgot}</button>
                <div className="grid gap-2">
                  <Button type="submit" busy={busy}>{loginDesign.submit}<ArrowRight size={17} aria-hidden="true" /></Button>
                  <Button kind="secondary" aria-expanded={helpVisible} onClick={() => setHelpVisible((value) => !value)}>{loginDesign.help}</Button>
                </div>
              </form>
            ) : (
              <>
                <p className="bubble bg-mint p-4 text-sm leading-relaxed text-positive">Explore o Senior Bank com dados fictícios. Não é preciso informar CPF nem senha.</p>
                <Button className="w-full" onClick={onDemo}>Entrar na demonstração</Button>
              </>
            )}
            {canUseApi ? (
              <button type="button" disabled={busy} onClick={onModeChange} className="min-h-11 w-full rounded-full border border-line px-3 text-sm font-extrabold text-brand transition hover:bg-soft">
                {mode === 'demo' ? 'Usar API real' : 'Experimentar modo demonstração'}
              </button>
            ) : null}
          </div>
        </div>
        {mode === 'api' ? (
          <p className="bubble mt-4 flex items-start gap-3 bg-mint p-4 text-xs leading-relaxed font-semibold text-positive" role="status">
            <ShieldCheck size={20} aria-hidden="true" className="shrink-0" />
            {helpVisible ? 'Para recuperar sua senha, acesse o Portal do Cartão Credsystem.' : loginDesign.security}
          </p>
        ) : null}
        <div className="senior-night mt-4 rounded-2xl p-3 lg:hidden"><PartnerMarks /></div>
      </div>
    </main>
  );
}
