import { createContext, useContext } from 'react'
import type { GameData } from '../lib/gameApi.ts'
import type { CharacterStats } from '../lib/stats.ts'
import type { DailyLogInput, Habit, Quest, QuestInput } from '../lib/types.ts'

export type GameContextValue = {
  game: GameData | null
  stats: CharacterStats | null
  loading: boolean
  pending: boolean
  error: string | null
  reload: () => Promise<boolean>
  addHabit: (name: string, xp: number) => Promise<boolean>
  setHabitActive: (habitId: string, active: boolean) => Promise<boolean>
  deleteHabit: (habitId: string) => Promise<boolean>
  setHabitDone: (habit: Habit, logDate: string, done: boolean) => Promise<boolean>
  saveDailyLog: (input: DailyLogInput) => Promise<boolean>
  setWorkoutDone: (exerciseId: string, logDate: string, done: boolean) => Promise<boolean>
  addQuest: (input: QuestInput) => Promise<boolean>
  setQuestProgress: (quest: Quest, value: number) => Promise<boolean>
  deleteQuest: (questId: string) => Promise<boolean>
}

export const GameContext = createContext<GameContextValue | null>(null)

export function useGame(): GameContextValue {
  const value = useContext(GameContext)
  if (!value) throw new Error('useGame precisa ficar dentro de GameProvider.')
  return value
}
