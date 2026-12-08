import { useState } from 'react'
import { Button, Field } from '../components/ui.tsx'
import { useGame } from '../context/game.ts'
import { errorText, formatInt, formatQty, parseBoundedNumber } from '../lib/format.ts'
import type { Quest } from '../lib/types.ts'

export function ObjetivosPage() {
  const { game, pending, addQuest, setQuestProgress, deleteQuest } = useGame()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [target, setTarget] = useState('')
  const [unit, setUnit] = useState('')
  const [xp, setXp] = useState('50')
  const [titleReward, setTitleReward] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  if (!game) return null

  const active = game.quests.filter((quest) => quest.status === 'active')
  const completed = game.quests.filter((quest) => quest.status === 'completed')

  async function onCreate() {
    setFormError(null)
    try {
      const questTitle = title.trim()
      if (questTitle.length < 2) throw new Error('A meta precisa de um nome com pelo menos 2 letras.')
      const targetValue = parseBoundedNumber(target, 'Alvo', 0.01, 1_000_000, { required: true })
      const xpReward = parseBoundedNumber(xp, 'XP', 0, 5000, { integer: true, required: true })
      if (targetValue === null || xpReward === null) return
      const reward = titleReward.trim()
      if (reward.length > 40) throw new Error('O título pode ter no máximo 40 letras.')
      const ok = await addQuest({
        title: questTitle,
        description: description.trim(),
        targetValue,
        unit: unit.trim().slice(0, 24),
        xpReward,
        titleReward: reward || null,
      })
      if (ok) {
        setTitle('')
        setDescription('')
        setTarget('')
        setUnit('')
        setXp('50')
        setTitleReward('')
      }
    } catch (err) {
      setFormError(errorText(err, 'Não foi possível criar a meta.'))
    }
  }

  async function updateProgress(quest: Quest, raw: string) {
    try {
      const value = parseBoundedNumber(raw, 'Progresso', 0, 1_000_000, { required: true })
      if (value === null) return
      const ok = await setQuestProgress(quest, value)
      if (ok) {
        setDrafts((current) => {
          const next = { ...current }
          delete next[quest.id]
          return next
        })
      }
    } catch (err) {
      setFormError(errorText(err, 'Não foi possível atualizar a meta.'))
    }
  }

  return (
    <div className="space-y-4">
      <section className="system-frame p-4">
        <p className="font-mono text-[10px] tracking-[0.28em] text-gold">OBJETIVOS</p>
        <h1 className="mt-2 font-display text-2xl">Metas longas</h1>
        <p className="mt-2 text-sm text-muted">
          Ao chegar no alvo, a meta concede XP. Se houver um título, ele passa a aparecer na janela
          de status.
        </p>
      </section>

      {active.length === 0 && (
        <section className="system-frame p-4">
          <p className="text-sm text-muted">Nenhuma meta em curso.</p>
        </section>
      )}

      {active.map((quest) => {
        const ratio = Math.min(100, (quest.currentValue / quest.targetValue) * 100)
        const draft = drafts[quest.id] ?? String(quest.currentValue)
        return (
          <section key={quest.id} className="system-frame contract p-4">
            <h2 className="font-display text-xl">{quest.title}</h2>
            {quest.description && <p className="mt-1 text-sm text-muted">{quest.description}</p>}
            <p className="mt-2 font-mono text-sm text-cyan">
              {formatQty(quest.currentValue)} / {formatQty(quest.targetValue)}
              {quest.unit ? ` ${quest.unit}` : ''} · +{formatInt(quest.xpReward)} XP
              {quest.titleReward ? ` · título ${quest.titleReward}` : ''}
            </p>
            <div className="stat-track mt-3">
              <div className="h-full bg-gradient-to-r from-gold-dim to-cyan" style={{ width: `${ratio}%` }} />
            </div>
            <div className="mt-3 flex gap-2">
              <input
                className="field-input"
                inputMode="decimal"
                value={draft}
                onChange={(event) =>
                  setDrafts((current) => ({ ...current, [quest.id]: event.target.value }))
                }
              />
              <Button tone="ghost" disabled={pending} onClick={() => void updateProgress(quest, draft)}>
                Atualizar
              </Button>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                tone="ghost"
                className="px-3 py-1"
                disabled={pending}
                onClick={() => {
                  setDrafts((current) => {
                    const next = { ...current }
                    delete next[quest.id]
                    return next
                  })
                  void setQuestProgress(quest, quest.currentValue + 1)
                }}
              >
                +1
              </Button>
              <Button
                tone="danger"
                className="px-3 py-1"
                disabled={pending}
                onClick={() => {
                  if (window.confirm('Excluir esta meta?')) void deleteQuest(quest.id)
                }}
              >
                Excluir
              </Button>
            </div>
          </section>
        )
      })}

      {completed.length > 0 && (
        <section className="system-frame p-4">
          <h2 className="font-mono text-[10px] tracking-[0.22em] text-gold">CONCLUÍDAS</h2>
          <ul className="mt-3 space-y-3">
            {completed.map((quest) => (
              <li key={quest.id} className="contract-done border border-gold/40 p-3">
                <p>{quest.title}</p>
                <p className="mt-1 font-mono text-xs text-cyan">
                  +{formatInt(quest.xpReward)} XP
                  {quest.titleReward ? ` · ${quest.titleReward}` : ''}
                </p>
                <Button
                  tone="danger"
                  className="mt-3 px-3 py-1"
                  disabled={pending}
                  onClick={() => {
                    if (
                      window.confirm(
                        'Excluir esta meta concluída? O XP dela sai do total.',
                      )
                    ) {
                      void deleteQuest(quest.id)
                    }
                  }}
                >
                  Excluir
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="system-frame space-y-3 p-4">
        <h2 className="font-display text-xl">Nova meta</h2>
        <Field label="Nome">
          <input className="field-input" maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Descrição">
          <textarea
            className="field-input min-h-20"
            maxLength={400}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Alvo">
            <input className="field-input" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} />
          </Field>
          <Field label="Unidade">
            <input
              className="field-input"
              maxLength={24}
              value={unit}
              placeholder="livros"
              onChange={(event) => setUnit(event.target.value)}
            />
          </Field>
        </div>
        <Field label="XP da conclusão">
          <input className="field-input" inputMode="numeric" value={xp} onChange={(event) => setXp(event.target.value)} />
        </Field>
        <Field label="Título concedido">
          <input
            className="field-input"
            maxLength={40}
            value={titleReward}
            placeholder="Leitor das crônicas"
            onChange={(event) => setTitleReward(event.target.value)}
          />
        </Field>
        {formError && <p className="text-sm text-rose-300">{formError}</p>}
        <Button disabled={pending} onClick={() => void onCreate()}>
          Criar meta
        </Button>
      </section>
    </div>
  )
}
