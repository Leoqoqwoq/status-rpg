import { useState } from 'react'
import { MuscleMap } from '../components/MuscleMap.tsx'
import { Button } from '../components/ui.tsx'
import { useGame } from '../context/game.ts'
import { todayISO } from '../lib/dates.ts'
import {
  DIFFICULTY_SCORE,
  EXERCISES,
  MUSCLES,
  muscleById,
  type BodySide,
  type Difficulty,
} from '../lib/exercises.ts'
import { formatInt } from '../lib/format.ts'

const badge: Record<Difficulty, string> = {
  facil: 'border-cyan/40 text-cyan',
  medio: 'border-gold/50 text-gold',
  dificil: 'border-rose-300/50 text-rose-200',
}

export function TreinoPage() {
  const { game, pending, setWorkoutDone } = useGame()
  const [side, setSide] = useState<BodySide>('frente')
  const [muscleId, setMuscleId] = useState('peito')
  const [query, setQuery] = useState('')
  if (!game) return null

  const today = todayISO()
  const logsToday = game.workoutLogs.filter((log) => log.logDate === today)
  const doneIds = new Set(logsToday.map((log) => log.exerciseId))
  const dayXp = logsToday.reduce((sum, log) => sum + log.xpAwarded, 0)
  const dayLoad = logsToday.reduce((sum, log) => sum + log.load, 0)
  const needle = query.trim().toLocaleLowerCase('pt-BR')
  const listed = needle
    ? EXERCISES.filter((exercise) => exercise.name.toLocaleLowerCase('pt-BR').includes(needle))
    : EXERCISES.filter((exercise) => exercise.muscleId === muscleId)
  const muscle = muscleById(muscleId)

  return (
    <div className="space-y-4">
      <section className="system-frame p-4">
        <p className="font-mono text-[10px] tracking-[0.28em] text-gold">BIBLIOTECA</p>
        <h1 className="mt-2 font-display text-2xl">Treino</h1>
        <p className="mt-2 text-sm text-muted">
          Toque um músculo no personagem, escolha o exercício e conclua. Quanto mais difícil, mais XP
          e mais carga na Força.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(Object.keys(DIFFICULTY_SCORE) as Difficulty[]).map((key) => {
            const score = DIFFICULTY_SCORE[key]
            return (
              <p key={key} className={`border px-1 py-2 text-center font-mono text-[10px] ${badge[key]}`}>
                {score.label}
                <span className="mt-1 block text-parchment">+{score.xp} XP</span>
              </p>
            )
          })}
        </div>
        <p className="mt-3 font-mono text-xs text-cyan">
          Hoje {formatInt(dayXp)} XP · carga {formatInt(dayLoad)}
        </p>
      </section>

      <section className="system-frame p-4">
        <div className="grid grid-cols-2 gap-2">
          {(['frente', 'costas'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setSide(value)
                const first = MUSCLES.find((item) => item.sides.includes(value))
                if (first && !muscle?.sides.includes(value)) setMuscleId(first.id)
              }}
              className={`py-2 font-mono text-[10px] uppercase tracking-[0.16em] ${
                side === value ? 'bg-gold text-ink' : 'text-gold ring-1 ring-gold/40'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <MuscleMap
            side={side}
            selected={needle ? '' : muscleId}
            onSelect={(id) => {
              setMuscleId(id)
              setQuery('')
            }}
          />
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="font-display text-xl">{needle ? 'Busca' : (muscle?.name ?? 'Exercícios')}</h2>
          <input
            className="field-input mt-2"
            value={query}
            placeholder="Buscar exercício"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {listed.length === 0 && <p className="text-sm text-muted">Nenhum exercício com esse nome.</p>}
        {listed.map((exercise, index) => {
          const score = DIFFICULTY_SCORE[exercise.difficulty]
          const done = doneIds.has(exercise.id)
          const group = muscleById(exercise.muscleId)
          return (
            <article key={exercise.id} className={`system-frame p-3 ${done ? 'module-done' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg leading-tight">{exercise.name}</h3>
                <span className={`shrink-0 border px-1.5 py-1 font-mono text-[10px] uppercase ${badge[exercise.difficulty]}`}>
                  {score.label}
                </span>
              </div>
              {needle && group && (
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{group.name}</p>
              )}
              {exercise.video && (
                <figure className="visor mt-3">
                  <video
                    className="aspect-video w-full bg-black object-contain"
                    src={exercise.video.src}
                    muted
                    loop
                    playsInline
                    autoPlay={index === 0}
                    controls
                    preload={index === 0 ? 'metadata' : 'none'}
                  />
                  <figcaption className="mt-1 font-mono text-[10px] text-muted">
                    <a
                      className="text-cyan"
                      href={exercise.video.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {exercise.video.author}
                    </a>
                    {' · '}
                    {exercise.video.credit}
                  </figcaption>
                </figure>
              )}
              <p className="mt-2 text-sm text-muted">{exercise.cue}</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="font-mono text-xs text-gold">
                  +{score.xp} XP · {score.load} carga
                </p>
                <Button
                  tone={done ? 'ghost' : 'gold'}
                  disabled={pending}
                  onClick={() => void setWorkoutDone(exercise.id, today, !done)}
                >
                  {done ? 'Desfazer' : 'Concluir'}
                </Button>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
