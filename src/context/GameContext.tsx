import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from './auth.ts'
import { GameContext, type GameContextValue } from './game.ts'
import {
  addHabit as apiAddHabit,
  addQuest as apiAddQuest,
  deleteHabit as apiDeleteHabit,
  deleteQuest as apiDeleteQuest,
  loadGame,
  saveDailyLog as apiSaveDailyLog,
  setWorkoutDone as apiSetWorkoutDone,
  setHabitActive as apiSetHabitActive,
  setHabitDone as apiSetHabitDone,
  setQuestProgress as apiSetQuestProgress,
  type GameData,
} from '../lib/gameApi.ts'
import { errorText } from '../lib/format.ts'
import { computeCharacter } from '../lib/stats.ts'
import { todayISO } from '../lib/dates.ts'
import type { DailyLogInput, Habit, Quest, QuestInput } from '../lib/types.ts'

export function GameProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const user = session?.user ?? null
  const [game, setGame] = useState<GameData | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const stats = useMemo(
    () => (game ? computeCharacter({ ...game, today: todayISO() }) : null),
    [game],
  )

  const reload = useCallback(async () => {
    if (!user) return false
    setError(null)
    try {
      setGame(await loadGame(user))
      return true
    } catch (err) {
      setError(errorText(err, 'Não foi possível carregar o status.'))
      return false
    }
  }, [user])

  const run = useCallback(
    async (action: () => Promise<void>) => {
      if (!user) return false
      setPending(true)
      setError(null)
      try {
        await action()
        setGame(await loadGame(user))
        return true
      } catch (err) {
        setError(errorText(err, 'Não foi possível sincronizar.'))
        return false
      } finally {
        setPending(false)
      }
    },
    [user],
  )

  useEffect(() => {
    if (!user) return
    let active = true
    loadGame(user)
      .then((data) => {
        if (!active) return
        setGame(data)
        setError(null)
      })
      .catch((err: unknown) => {
        if (active) setError(errorText(err, 'Não foi possível carregar o status.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const addHabit = useCallback(
    (name: string, xp: number) =>
      run(async () => {
        if (!user) return
        const sortOrder = (game?.habits ?? []).reduce(
          (max, habit) => Math.max(max, habit.sortOrder),
          -1,
        )
        await apiAddHabit(user.id, name, xp, sortOrder + 1)
      }),
    [game?.habits, run, user],
  )

  const setHabitActive = useCallback(
    (habitId: string, active: boolean) =>
      run(async () => {
        if (!user) return
        await apiSetHabitActive(user.id, habitId, active)
      }),
    [run, user],
  )

  const deleteHabit = useCallback(
    (habitId: string) =>
      run(async () => {
        if (!user) return
        await apiDeleteHabit(user.id, habitId)
      }),
    [run, user],
  )

  const setHabitDone = useCallback(
    (habit: Habit, logDate: string, done: boolean) =>
      run(async () => {
        if (!user) return
        await apiSetHabitDone(user.id, habit, logDate, done)
      }),
    [run, user],
  )

  const setWorkoutDone = useCallback(
    (exerciseId: string, logDate: string, done: boolean) =>
      run(async () => {
        if (!user) return
        await apiSetWorkoutDone(user.id, exerciseId, logDate, done)
      }),
    [run, user],
  )

  const saveDailyLog = useCallback(
    (input: DailyLogInput) =>
      run(async () => {
        if (!user) return
        await apiSaveDailyLog(user.id, input)
      }),
    [run, user],
  )

  const addQuest = useCallback(
    (input: QuestInput) =>
      run(async () => {
        if (!user) return
        await apiAddQuest(user.id, input)
      }),
    [run, user],
  )

  const setQuestProgress = useCallback(
    (quest: Quest, value: number) =>
      run(async () => {
        if (!user) return
        await apiSetQuestProgress(user.id, quest, value)
      }),
    [run, user],
  )

  const deleteQuest = useCallback(
    (questId: string) =>
      run(async () => {
        if (!user) return
        await apiDeleteQuest(user.id, questId)
      }),
    [run, user],
  )

  const value = useMemo<GameContextValue>(
    () => ({
      game,
      stats,
      loading,
      pending,
      error,
      reload,
      addHabit,
      setHabitActive,
      deleteHabit,
      setHabitDone,
      setWorkoutDone,
      saveDailyLog,
      addQuest,
      setQuestProgress,
      deleteQuest,
    }),
    [
      game,
      stats,
      loading,
      pending,
      error,
      reload,
      addHabit,
      setHabitActive,
      deleteHabit,
      setHabitDone,
      setWorkoutDone,
      saveDailyLog,
      addQuest,
      setQuestProgress,
      deleteQuest,
    ],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
