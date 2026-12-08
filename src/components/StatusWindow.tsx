import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatInt, formatQty } from '../lib/format.ts'
import type { CharacterStats } from '../lib/stats.ts'
import type { Profile, Quest } from '../lib/types.ts'
import { CharacterTurntable } from './CharacterTurntable.tsx'
import { StatBar } from './StatBar.tsx'

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="rpg-panel">
      <span className="character-corner character-corner-tl" />
      <span className="character-corner character-corner-tr" />
      <span className="character-corner character-corner-bl" />
      <span className="character-corner character-corner-br" />
      <p className="rpg-panel-title">
        <span />
        {title}
        <span />
      </p>
      {children}
    </aside>
  )
}

export function StatusWindow({
  profile,
  stats,
  done,
  missionCount,
  logged,
  trainingXp,
  featured,
}: {
  profile: Profile
  stats: CharacterStats
  done: number
  missionCount: number
  logged: boolean
  trainingXp: number
  featured: Quest | null
}) {
  const ratio = stats.xpForNext === 0 ? 0 : (stats.xpIntoLevel / stats.xpForNext) * 100

  return (
    <section className="hall">
      <Panel title="Personagem">
        <p className="font-mono text-[10px] tracking-[0.22em] text-gold">NÍVEL</p>
        <p className="font-display text-4xl leading-none text-gold">{stats.level}</p>
        <p className="mt-2 font-mono text-xs tracking-[0.16em] text-parchment">{stats.rank}</p>
        <p className="mt-1 text-sm text-cyan">{stats.title}</p>

        <div className="mt-4 flex items-baseline justify-between gap-3 font-mono text-xs">
          <span className="tracking-[0.18em] text-muted">EXP</span>
          <span className="text-gold">
            {formatInt(stats.xpIntoLevel)} / {formatInt(stats.xpForNext)}
          </span>
        </div>
        <div className="stat-track mt-2">
          <div className="h-full bg-gradient-to-r from-gold-dim to-gold" style={{ width: `${ratio}%` }} />
        </div>
        <p className="mt-1 text-right font-mono text-[10px] text-muted">
          Total {formatInt(stats.totalXp)} XP
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link to="/missoes" className="rpg-chip">
            <span>Hoje</span>
            <strong>
              {done}/{missionCount}
            </strong>
          </Link>
          <Link to="/registro" className="rpg-chip">
            <span>Registro</span>
            <strong>{logged ? 'Enviado' : 'Pendente'}</strong>
          </Link>
          <Link to="/treino" className="rpg-chip col-span-2">
            <span>Treino</span>
            <strong>{formatInt(trainingXp)} XP</strong>
          </Link>
        </div>

        {featured && (
          <Link to="/objetivos" className="rpg-chip mt-2 block">
            <span>Objetivo</span>
            <strong className="block truncate">{featured.title}</strong>
            <span className="mt-1 block font-mono text-[10px] text-muted">
              {formatQty(featured.currentValue)} / {formatQty(featured.targetValue)}
              {featured.unit ? ` ${featured.unit}` : ''}
            </span>
          </Link>
        )}
      </Panel>

      <figure className="hall-figure">
        <CharacterTurntable />
        <figcaption className="hall-nameplate">
          <p>{profile.displayName}</p>
          <span>
            Lv {stats.level} · {stats.rank}
          </span>
        </figcaption>
      </figure>

      <Panel title="Atributos">
        <ul className="space-y-3">
          {stats.attributes.map((attribute) => (
            <StatBar key={attribute.code} attribute={attribute} />
          ))}
        </ul>
        <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-wide text-muted">
          Últimos 7 dias, a partir do que você registrou.
        </p>
      </Panel>
    </section>
  )
}
