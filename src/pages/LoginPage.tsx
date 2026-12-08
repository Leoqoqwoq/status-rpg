import { useState, type FormEvent } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { authErrorMessage } from '../lib/format.ts'
import { clearPendingName, rememberPendingName } from '../lib/gameApi.ts'
import { auth } from '../lib/firebase.ts'
import { Button, Field } from '../components/ui.tsx'

export function LoginPage() {
  const [mode, setMode] = useState<'entrar' | 'criar'>('entrar')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!auth) return
    setPending(true)
    setError(null)
    try {
      if (mode === 'criar') {
        const name = displayName.trim()
        if (name.length < 2) throw new Error('O nome precisa ter pelo menos 2 letras.')
        rememberPendingName(name)
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
        await updateProfile(credential.user, { displayName: name.slice(0, 40) })
      } else {
        clearPendingName()
        await signInWithEmailAndPassword(auth, email.trim(), password)
      }
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-lg items-center px-4 py-8">
      <section className="system-frame w-full p-5">
        <p className="font-mono text-[10px] tracking-[0.32em] text-gold">STATUS DO SISTEMA</p>
        <h1 className="mt-2 font-display text-3xl">
          {mode === 'entrar' ? 'Abrir janela' : 'Novo aventureiro'}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Hábitos, registros e metas atualizam o nível. Os atributos saem dos últimos 7 dias.
        </p>

        <form className="mt-5 space-y-4" onSubmit={(event) => void onSubmit(event)}>
          {mode === 'criar' && (
            <Field label="Nome">
              <input
                className="field-input"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={40}
                required
                autoComplete="nickname"
              />
            </Field>
          )}
          <Field label="E-mail">
            <input
              className="field-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </Field>
          <Field label="Senha">
            <input
              className="field-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
              autoComplete={mode === 'criar' ? 'new-password' : 'current-password'}
            />
          </Field>

          {error && <p className="text-sm text-rose-300">{error}</p>}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Aguarde' : mode === 'entrar' ? 'Entrar' : 'Criar conta'}
          </Button>
        </form>

        <button
          type="button"
          className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-gold"
          onClick={() => {
            setMode((current) => (current === 'entrar' ? 'criar' : 'entrar'))
            setError(null)
          }}
        >
          {mode === 'entrar' ? 'Ainda não tenho conta' : 'Já tenho conta'}
        </button>
      </section>
    </div>
  )
}
