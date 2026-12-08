import { useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useGame } from '../context/game.ts'
import { formatShortDate } from '../lib/dates.ts'
import { formatDecimal, formatInt } from '../lib/format.ts'
import type { DailyLog } from '../lib/types.ts'

const metrics = [
  { id: 'weight', label: 'Peso', unit: 'kg', digits: 1, pick: (log: DailyLog) => log.weightKg },
  { id: 'study', label: 'Estudo', unit: 'min', digits: 0, pick: (log: DailyLog) => log.studyMinutes },
  { id: 'sleep', label: 'Sono', unit: 'h', digits: 1, pick: (log: DailyLog) => log.sleepHours },
  {
    id: 'workout',
    label: 'Treino',
    unit: 'min',
    digits: 0,
    pick: (log: DailyLog) => log.workoutMinutes,
  },
  { id: 'mood', label: 'Humor', unit: '', digits: 0, pick: (log: DailyLog) => log.mood },
] as const

type MetricId = (typeof metrics)[number]['id']

export function CronicasPage() {
  const { game } = useGame()
  const [metricId, setMetricId] = useState<MetricId>('weight')
  if (!game) return null

  const metric = metrics.find((item) => item.id === metricId) ?? metrics[0]
  const points = game.dailyLogs
    .flatMap((log) => {
      const value = metric.pick(log)
      if (value === null) return []
      return [{ date: log.logDate, label: formatShortDate(log.logDate), value }]
    })
    .slice(-60)

  return (
    <div className="space-y-4">
      <section className="system-frame p-4">
        <p className="font-mono text-[10px] tracking-[0.28em] text-gold">CRÔNICAS</p>
        <h1 className="mt-2 font-display text-2xl">Histórico</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {metrics.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`px-3 py-1 font-mono text-[11px] uppercase tracking-wide ring-1 ${
                item.id === metric.id ? 'bg-gold text-ink ring-gold' : 'text-parchment ring-gold/30'
              }`}
              onClick={() => setMetricId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="system-frame p-4">
        {points.length === 0 ? (
          <p className="text-sm text-muted">Nenhum registro de {metric.label.toLowerCase()} ainda.</p>
        ) : (
          <>
            <p className="mb-3 font-mono text-xs text-muted">
              {points.length} ponto{points.length === 1 ? '' : 's'} recente{points.length === 1 ? '' : 's'}
            </p>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart key={metric.id} data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(228,197,106,0.15)" vertical={false} />
                  <XAxis dataKey="label" stroke="#a39884" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#a39884"
                    fontSize={11}
                    width={36}
                    tickLine={false}
                    domain={metric.id === 'mood' ? [1, 5] : ['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#10141f',
                      border: '1px solid rgba(228,197,106,0.45)',
                      borderRadius: 0,
                    }}
                    labelStyle={{ color: '#e4c56a' }}
                    formatter={(value) => {
                      const number = typeof value === 'number' ? value : Number(value)
                      const rendered =
                        metric.digits === 0 ? formatInt(number) : formatDecimal(number, metric.digits)
                      return [metric.unit ? `${rendered} ${metric.unit}` : rendered, metric.label]
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#8fdfff"
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#e4c56a', strokeWidth: 0 }}
                    isAnimationActive
                    animationDuration={900}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 space-y-2">
              {[...points].reverse().slice(0, 8).map((point) => (
                <li key={point.date} className="flex justify-between font-mono text-sm">
                  <span className="text-muted">{point.label}</span>
                  <span className="text-cyan">
                    {metric.digits === 0
                      ? formatInt(point.value)
                      : formatDecimal(point.value, metric.digits)}
                    {metric.unit ? ` ${metric.unit}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
