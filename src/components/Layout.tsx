import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth.ts'
import { useGame } from '../context/game.ts'
import { BootScreen } from './BootScreen.tsx'
import { Button } from './ui.tsx'

const nav = [
  { to: '/', label: 'Status', end: true },
  { to: '/missoes', label: 'Missões', end: false },
  { to: '/treino', label: 'Treino', end: false },
  { to: '/registro', label: 'Registro', end: false },
  { to: '/cronicas', label: 'Crônicas', end: false },
  { to: '/objetivos', label: 'Objetivos', end: false },
]

export function Layout() {
  const { signOut } = useAuth()
  const gameState = useGame()
  const profile = gameState.game?.profile
  const stats = gameState.stats
  const onStatus = useLocation().pathname === '/'

  if (gameState.loading && !gameState.game) {
    return <BootScreen label="Sincronizando status…" />
  }

  if (!profile || !stats) {
    return (
      <div className="mx-auto flex min-h-svh w-full max-w-lg items-center px-4">
        <section className="system-frame w-full p-5">
          <p className="text-sm text-rose-200">
            {gameState.error ?? 'Não foi possível abrir o status.'}
          </p>
          <Button className="mt-4" onClick={() => void gameState.reload()}>
            Tentar de novo
          </Button>
        </section>
      </div>
    )
  }

  return (
    <div
      className={`mx-auto flex min-h-svh w-full flex-col pb-24 ${
        onStatus ? 'hall-shell max-w-6xl px-3 pt-4' : 'max-w-lg px-4 pt-5'
      }`}
    >
      {onStatus ? (
        <header className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center">
          <span />
          <p className="font-display text-sm tracking-[0.42em] text-gold">STATUS</p>
          <button
            type="button"
            className="justify-self-end font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
            onClick={() => void signOut()}
          >
            Sair
          </button>
        </header>
      ) : (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.32em] text-gold">SISTEMA</p>
            <p className="font-display text-xl leading-tight">{profile.displayName}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-cyan">Lv {stats.level}</p>
            <button
              type="button"
              className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
              onClick={() => void signOut()}
            >
              Sair
            </button>
          </div>
        </header>
      )}

      {gameState.pending && (
        <p className="mb-3 font-mono text-xs tracking-[0.14em] text-cyan">Sincronizando…</p>
      )}
      {gameState.error && <p className="mb-3 text-sm text-rose-300">{gameState.error}</p>}

      <main className="flex-1">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t border-gold/30 bg-ink/95 backdrop-blur">
        <div
          className={`mx-auto grid grid-cols-6 pb-[max(0.35rem,env(safe-area-inset-bottom))] ${
            onStatus ? 'max-w-6xl' : 'max-w-lg'
          }`}
        >
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-0.5 py-3 text-center font-mono text-[10px] uppercase leading-tight tracking-tight ${
                  isActive ? 'text-gold' : 'text-muted'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
