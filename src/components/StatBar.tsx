import type { Attribute, AttributeCode } from '../lib/stats.ts'

const bars: Record<AttributeCode, string> = {
  FOR: 'bg-gradient-to-r from-rose-800 to-gold',
  INT: 'bg-gradient-to-r from-sky-800 to-cyan',
  VIT: 'bg-gradient-to-r from-emerald-800 to-lime-300',
  DIS: 'bg-gradient-to-r from-violet-800 to-fuchsia-300',
}

export function StatBar({ attribute }: { attribute: Attribute }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="w-9 font-mono text-sm text-cyan">{attribute.code}</span>
          <span className="text-sm">{attribute.name}</span>
        </div>
        <span className="font-mono text-xl leading-none text-gold">{attribute.value}</span>
      </div>
      <div className="stat-track mt-1">
        <div className={`stat-fill h-full ${bars[attribute.code]}`} style={{ width: `${attribute.value}%` }} />
      </div>
      <p className="mt-1 text-xs text-muted">{attribute.hint}</p>
    </li>
  )
}
