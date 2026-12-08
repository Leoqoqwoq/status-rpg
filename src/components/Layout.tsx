import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth.ts'
import { useGame } from '../context/game.ts'
import { formatInt } from '../lib/format.ts'
import { BootScreen } from './BootScreen.tsx'
import { Button } from './ui.tsx'

const nav = [
  { to: '/', label: 'Status', end: true, icon: 'status' },
  { to: '/dia', label: 'Dia', end: false, icon: 'dia' },
  { to: '/treino', label: 'Treino', end: false, icon: 'treino' },
  { to: '/cronicas', label: 'Crônicas', end: false, icon: 'cronicas' },
  { to: '/objetivos', label: 'Metas', end: false, icon: 'metas' },
] as const

function DockIcon({ name }: { name: (typeof nav)[number]['icon'] }) {
  const common = { width: 18, height: 18, viewBox: '0 0 18 18', fill: 'none', 'aria-hidden': true }
  if (name === 'status') {
    return (
      <svg {...common}>
        <path d="M9 1.5 15.5 5.2v7.6L9 16.5 2.5 12.8V5.2L9 1.5Z" stroke="currentColor" strokeWidth="1.2" />
        <path d="M9 5.2v7.6" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }
  if (name === 'dia') {
    return (
      <svg {...common}>
        <rect x="3" y="3.5" width="12" height="11" stroke="currentColor" strokeWidth="1.2" />
        <path d="M3 7h12M6.5 2.5v2M11.5 2.5v2" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }
  if (name === 'treino') {
    return (
      <svg {...common}>
        <circle cx="9" cy="4" r="1.6" stroke="currentColor" strokeWidth="1.2" />
        <path d="M9 6v4.2M6.2 8.2 9 10.2l2.8-2M7 14.5l2-4.3 2 4.3" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }
  if (name === 'cronicas') {
    return (
      <svg {...common}>
        <path d="M2.5 13.5 6.2 8l3 3.2 2.2-4.2 4.1 6.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M4 14.5V3.5h7.2L14 6.3v8.2H4Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M11.2 3.5V6.3H14" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function RankSeal({ level, rank }: { level: number; rank: string }) {
  const seen = useRef<number | null>(null)
  const [seal, setSeal] = useState<{ level: number; rank: string } | null>(null)

  useEffect(() => {
    if (seen.current === null) {
      seen.current = level
      return
    }
    if (level > seen.current) {
      setSeal({ level, rank })
      seen.current = level
      const timer = window.setTimeout(() => setSeal(null), 2200)
      return () => window.clearTimeout(timer)
    }
    seen.current = level
  }, [level, rank])

  if (!seal) return null
  return (
    <div className="rank-seal" role="status">
      <p>Nível {seal.level}</p>
      <span>{seal.rank}</span>
    </div>
  )
}

export function Layout() {
  const { signOut } = useAuth()
  const gameState = useGame()
  const profile = gameState.game?.profile
  const stats = gameState.stats
  const location = useLocation()
  const onStatus = location.pathname === '/'
  const wide = onStatus || location.pathname.startsWith('/treino')
  const [pulse, setPulse] = useState(false)
  const xpSeen = useRef<number | null>(null)

  useEffect(() => {
    if (!stats) return
    if (xpSeen.current === null) {
      xpSeen.current = stats.totalXp
      return
    }
    if (stats.totalXp !== xpSeen.current) {
      xpSeen.current = stats.totalXp
      setPulse(true)
      const timer = window.setTimeout(() => setPulse(false), 700)
      return () => window.clearTimeout(timer)
    }
  }, [stats])

  if (gameState.loading && !gameState.game) {
    return <BootScreen label="Sincronizando status…" />
  }

  if (!profile || !stats) {
    return (
      <div className="mx-auto flex min-h-svh w-full max-w-lg items-center px-4">
        <section className="system-frame w-full p-5">
          <p className="text-sm text-rose-200">{gameState.error ?? 'Não foi possível abrir o status.'}</p>
          <Button className="mt-4" onClick={() => void gameState.reload()}>
            Tentar de novo
          </Button>
        </section>
      </div>
    )
  }

  const ratio = stats.xpForNext === 0 ? 0 : (stats.xpIntoLevel / stats.xpForNext) * 100

  return (
    <div className={`app-shell mx-auto flex min-h-svh w-full flex-col pb-24 ${wide ? 'max-w-6xl px-3 pt-3' : 'max-w-lg px-4 pt-3'}`}>
      <header className="hud">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate font-display text-sm tracking-[0.18em]">{profile.displayName}</p>
          <p className="shrink-0 font-mono text-xs text-cyan">Lv {stats.level}</p>
        </div>
        <div className={`stat-track mt-2 ${pulse ? 'xp-pulse' : ''}`}>
          <div className="xp-fill h-full" style={{ width: `${ratio}%` }} />
        </div>
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-muted">
          <span>
            {formatInt(stats.xpIntoLevel)} / {formatInt(stats.xpForNext)} XP
          </span>
          <button type="button" className="uppercase tracking-[0.16em]" onClick={() => void signOut()}>
            Sair
          </button>
        </div>
      </header>

      {gameState.pending && <p className="mb-3 font-mono text-xs tracking-[0.14em] text-cyan">Sincronizando…</p>}
      {gameState.error && <p className="mb-3 text-sm text-rose-300">{gameState.error}</p>}

      <main className="stage flex-1">
        <Outlet />
      </main>

      <RankSeal level={stats.level} rank={stats.rank} />

      <nav className="dock" aria-label="Seções">
        <div className={`mx-auto grid grid-cols-5 ${wide ? 'max-w-6xl' : 'max-w-lg'}`}>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `dock-link ${isActive ? 'is-active' : ''}`}
            >
              <DockIcon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
