import { useState, type FormEvent } from 'react'
import { Button, Field } from '../components/ui.tsx'
import { useGame } from '../context/game.ts'
import { formatLongDate, todayISO } from '../lib/dates.ts'
import { errorText, parseBoundedNumber } from '../lib/format.ts'
import { DAILY_LOG_XP } from '../lib/stats.ts'
import type { DailyLog } from '../lib/types.ts'

const moods = [
  { value: '1', label: '1 — Abalado' },
  { value: '2', label: '2 — Instável' },
  { value: '3', label: '3 — Estável' },
  { value: '4', label: '4 — Firme' },
  { value: '5', label: '5 — Inabalável' },
]

function fieldText(value: number | null | undefined): string {
  return value == null ? '' : String(value)
}

function RegistroForm({
  date,
  onDate,
  existing,
}: {
  date: string
  onDate: (date: string) => void
  existing: DailyLog | null
}) {
  const { pending, saveDailyLog } = useGame()
  const [weight, setWeight] = useState(fieldText(existing?.weightKg))
  const [study, setStudy] = useState(fieldText(existing?.studyMinutes))
  const [sleep, setSleep] = useState(fieldText(existing?.sleepHours))
  const [workout, setWorkout] = useState(fieldText(existing?.workoutMinutes))
  const [mood, setMood] = useState(existing?.mood ? String(existing.mood) : '')
  const [note, setNote] = useState(existing?.note ?? '')
  const [formError, setFormError] = useState<string | null>(null)
  const today = todayISO()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    try {
      const weightKg = parseBoundedNumber(weight, 'Peso', 1, 500)
      const studyMinutes = parseBoundedNumber(study, 'Estudo', 0, 1440, { integer: true })
      const sleepHours = parseBoundedNumber(sleep, 'Sono', 0, 24)
      const workoutMinutes = parseBoundedNumber(workout, 'Treino', 0, 1440, { integer: true })
      const moodValue = mood ? Number(mood) : null
      if (
        weightKg === null &&
        studyMinutes === null &&
        sleepHours === null &&
        workoutMinutes === null &&
        moodValue === null
      ) {
        throw new Error('Preencha ao menos um número. A nota sozinha não registra o dia.')
      }
      await saveDailyLog({
        logDate: date,
        weightKg,
        studyMinutes,
        sleepHours,
        workoutMinutes,
        mood: moodValue,
        note,
      })
    } catch (err) {
      setFormError(errorText(err, 'Não foi possível registrar o dia.'))
    }
  }

  return (
    <form className="system-frame space-y-4 p-4" onSubmit={(event) => void onSubmit(event)}>
      <div>
        <p className="font-mono text-[10px] tracking-[0.28em] text-gold">REGISTRO DO DIA</p>
        <h1 className="mt-2 font-display text-2xl">{formatLongDate(date)}</h1>
        <p className="mt-2 text-sm text-muted">
          {existing?.xpGranted
            ? `Este dia já concedeu ${DAILY_LOG_XP} XP. Atualizar os números não dá XP de novo.`
            : `O primeiro envio deste dia concede ${DAILY_LOG_XP} XP.`}
        </p>
      </div>

      <Field label="Dia">
        <input
          className="field-input"
          type="date"
          max={today}
          value={date}
          onChange={(event) => {
            const next = event.target.value
            onDate(!next || next > today ? today : next)
          }}
        />
      </Field>
      <Field label="Peso (kg)">
        <input
          className="field-input"
          inputMode="decimal"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          placeholder="70,5"
        />
      </Field>
      <Field label="Estudo (minutos)">
        <input
          className="field-input"
          inputMode="numeric"
          value={study}
          onChange={(event) => setStudy(event.target.value)}
        />
      </Field>
      <Field label="Sono (horas)">
        <input
          className="field-input"
          inputMode="decimal"
          value={sleep}
          onChange={(event) => setSleep(event.target.value)}
          placeholder="7,5"
        />
      </Field>
      <Field label="Treino (minutos)">
        <input
          className="field-input"
          inputMode="numeric"
          value={workout}
          onChange={(event) => setWorkout(event.target.value)}
        />
      </Field>
      <Field label="Humor">
        <select className="field-input" value={mood} onChange={(event) => setMood(event.target.value)}>
          <option value="">Não informar</option>
          {moods.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Nota">
        <textarea
          className="field-input min-h-20"
          maxLength={280}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Field>

      {formError && <p className="text-sm text-rose-300">{formError}</p>}
      <Button type="submit" disabled={pending}>
        {existing ? 'Atualizar dia' : 'Registrar dia'}
      </Button>
    </form>
  )
}

export function RegistroPage() {
  const { game } = useGame()
  const [date, setDate] = useState(todayISO)
  if (!game) return null

  const existing = game.dailyLogs.find((log) => log.logDate === date) ?? null
  return <RegistroForm key={date} date={date} onDate={setDate} existing={existing} />
}
