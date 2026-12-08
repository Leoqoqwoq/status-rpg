import { useState } from 'react'
import { Button, Field } from '../components/ui.tsx'
import { useGame } from '../context/game.ts'
import { formatLongDate, todayISO } from '../lib/dates.ts'
import { errorText, formatInt, parseBoundedNumber } from '../lib/format.ts'

export function MissoesPage() {
  const { game, pending, setHabitDone, addHabit, setHabitActive, deleteHabit } = useGame()
  const [date, setDate] = useState(todayISO)
  const [name, setName] = useState('')
  const [xp, setXp] = useState('20')
  const [formError, setFormError] = useState<string | null>(null)
  if (!game) return null

  const today = todayISO()
  const active = game.habits.filter((habit) => habit.active)
  const archived = game.habits.filter((habit) => !habit.active)
  const dayXp = game.habitLogs
    .filter((log) => log.logDate === date)
    .reduce((sum, log) => sum + log.xpAwarded, 0)

  const doneIds = new Set(
    game.habitLogs.filter((log) => log.logDate === date).map((log) => log.habitId),
  )

  async function onAdd() {
    setFormError(null)
    try {
      const habitName = name.trim()
      if (habitName.length < 2) throw new Error('Dê um nome com pelo menos 2 letras.')
      const reward = parseBoundedNumber(xp, 'XP', 1, 500, { integer: true, required: true })
      if (reward === null) return
      const ok = await addHabit(habitName, reward)
      if (ok) {
        setName('')
        setXp('20')
      }
    } catch (err) {
      setFormError(errorText(err, 'Não foi possível criar a missão.'))
    }
  }

  return (
    <div className="space-y-4">
      <section className="system-frame p-4">
        <p className="font-mono text-[10px] tracking-[0.28em] text-gold">MISSÕES DO DIA</p>
        <h1 className="mt-2 font-display text-2xl">{formatLongDate(date)}</h1>
        <Field label="Dia">
          <input
            className="field-input mt-2"
            type="date"
            max={today}
            value={date}
            onChange={(event) => {
              const next = event.target.value
              setDate(!next || next > today ? today : next)
            }}
          />
        </Field>
        <p className="mt-3 font-mono text-xs text-cyan">XP das missões: {formatInt(dayXp)}</p>
      </section>

      <section className="system-frame p-4">
        {active.length === 0 && (
          <p className="text-sm text-muted">Nenhuma missão ativa. Crie uma abaixo.</p>
        )}
        <ul className="space-y-3">
          {active.map((habit) => (
            <li
              key={habit.id}
              className={`mission-row border border-cyan/20 p-3 ${doneIds.has(habit.id) ? 'is-done' : ''}`}
            >
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5"
                  checked={doneIds.has(habit.id)}
                  disabled={pending}
                  onChange={(event) => void setHabitDone(habit, date, event.target.checked)}
                />
                <span>
                  <span className="mission-name block">{habit.name}</span>
                  <span className="font-mono text-xs text-cyan">+{formatInt(habit.xp)} XP</span>
                </span>
              </label>
              <div className="mt-3 flex gap-2">
                <Button
                  tone="ghost"
                  className="px-3 py-1"
                  disabled={pending}
                  onClick={() => void setHabitActive(habit.id, false)}
                >
                  Arquivar
                </Button>
                <Button
                  tone="danger"
                  className="px-3 py-1"
                  disabled={pending}
                  onClick={() => {
                    if (
                      window.confirm(
                        'Excluir esta missão? O XP dos dias já marcados sai do total.',
                      )
                    ) {
                      void deleteHabit(habit.id)
                    }
                  }}
                >
                  Excluir
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {archived.length > 0 && (
        <section className="system-frame p-4">
          <h2 className="font-mono text-[10px] tracking-[0.22em] text-gold">ARQUIVADAS</h2>
          <ul className="mt-3 space-y-2">
            {archived.map((habit) => (
              <li key={habit.id} className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">{habit.name}</span>
                <Button
                  tone="ghost"
                  className="px-3 py-1"
                  disabled={pending}
                  onClick={() => void setHabitActive(habit.id, true)}
                >
                  Reativar
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="system-frame space-y-3 p-4">
        <h2 className="font-display text-xl">Nova missão</h2>
        <Field label="Nome">
          <input
            className="field-input"
            value={name}
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="XP">
          <input
            className="field-input"
            inputMode="numeric"
            value={xp}
            onChange={(event) => setXp(event.target.value)}
          />
        </Field>
        {formError && <p className="text-sm text-rose-300">{formError}</p>}
        <Button disabled={pending} onClick={() => void onAdd()}>
          Adicionar
        </Button>
      </section>
    </div>
  )
}
