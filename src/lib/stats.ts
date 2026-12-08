import { addDays } from './dates.ts'
import { formatDecimal, formatInt } from './format.ts'
import type { DailyLog, Habit, HabitLog, Profile, Quest, WorkoutLog } from './types.ts'

export const DAILY_LOG_XP = 15
export const ATTRIBUTE_WINDOW_DAYS = 7
export const FOR_WEEKLY_TARGET = 300
export const INT_WEEKLY_TARGET = 7 * 60

export type AttributeCode = 'FOR' | 'INT' | 'VIT' | 'DIS'

export type Attribute = {
  code: AttributeCode
  name: string
  value: number
  hint: string
}

export type CharacterStats = {
  totalXp: number
  level: number
  xpIntoLevel: number
  xpForNext: number
  rank: string
  title: string
  attributes: Attribute[]
}

export function xpForNextLevel(level: number): number {
  return 50 + level * 25
}

export function progressFromXp(totalXp: number): {
  level: number
  xpIntoLevel: number
  xpForNext: number
} {
  let level = 1
  let remaining = Math.max(0, Math.floor(totalXp))
  for (let guard = 0; guard < 500; guard += 1) {
    const cost = xpForNextLevel(level)
    if (remaining < cost) {
      return { level, xpIntoLevel: remaining, xpForNext: cost }
    }
    remaining -= cost
    level += 1
  }
  const cost = xpForNextLevel(level)
  return { level, xpIntoLevel: Math.min(remaining, cost), xpForNext: cost }
}

export function rankForLevel(level: number): string {
  if (level <= 4) return 'Aprendiz'
  if (level <= 9) return 'Aventureiro'
  if (level <= 19) return 'Veterano'
  if (level <= 29) return 'Elite'
  return 'Herói'
}

export function totalXpFromActivity(
  habitLogs: HabitLog[],
  dailyLogs: DailyLog[],
  quests: Quest[],
  workoutLogs: WorkoutLog[] = [],
): number {
  const fromHabits = habitLogs.reduce((sum, log) => sum + log.xpAwarded, 0)
  const fromDays = dailyLogs.reduce((sum, log) => sum + (log.xpGranted ? DAILY_LOG_XP : 0), 0)
  const fromQuests = quests.reduce(
    (sum, quest) => sum + (quest.status === 'completed' ? quest.xpReward : 0),
    0,
  )
  const fromWorkouts = workoutLogs.reduce((sum, log) => sum + log.xpAwarded, 0)
  return fromHabits + fromDays + fromQuests + fromWorkouts
}

function cap(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, value))
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function inWindow(logDate: string, today: string): boolean {
  const start = addDays(today, -(ATTRIBUTE_WINDOW_DAYS - 1))
  return logDate >= start && logDate <= today
}

export function computeCharacter(input: {
  profile: Profile
  habits: Habit[]
  habitLogs: HabitLog[]
  dailyLogs: DailyLog[]
  quests: Quest[]
  workoutLogs: WorkoutLog[]
  today: string
}): CharacterStats {
  const { profile, habits, habitLogs, dailyLogs, quests, workoutLogs, today } = input
  const totalXp = totalXpFromActivity(habitLogs, dailyLogs, quests, workoutLogs)
  const progress = progressFromXp(totalXp)
  const recentLogs = dailyLogs.filter((log) => inWindow(log.logDate, today))
  const activeHabits = habits.filter((habit) => habit.active)
  const activeIds = new Set(activeHabits.map((habit) => habit.id))
  const completed = habitLogs.filter(
    (log) => inWindow(log.logDate, today) && activeIds.has(log.habitId),
  ).length
  const expected = activeHabits.length * ATTRIBUTE_WINDOW_DAYS
  const workout = recentLogs.reduce((sum, log) => sum + (log.workoutMinutes ?? 0), 0)
  const trainingLoad = workoutLogs
    .filter((log) => inWindow(log.logDate, today))
    .reduce((sum, log) => sum + log.load, 0)
  const training = workout + trainingLoad
  const study = recentLogs.reduce((sum, log) => sum + (log.studyMinutes ?? 0), 0)
  const sleepValues = recentLogs.flatMap((log) => (log.sleepHours === null ? [] : [log.sleepHours]))
  const moodValues = recentLogs.flatMap((log) => (log.mood === null ? [] : [log.mood]))
  const sleepAvg = average(sleepValues)
  const moodAvg = average(moodValues)
  const sleepScore = sleepAvg === null ? null : cap((sleepAvg / 8) * 100)
  const moodScore = moodAvg === null ? null : cap((moodAvg / 5) * 100)
  const vitalityScores = [sleepScore, moodScore].filter((score): score is number => score !== null)
  const vitality =
    vitalityScores.length === 0
      ? 0
      : cap(vitalityScores.reduce((sum, score) => sum + score, 0) / vitalityScores.length)
  const vitalityHint =
    vitalityScores.length === 0
      ? 'Sem sono nem humor nos últimos 7 dias'
      : [
          sleepAvg === null ? null : `sono ${formatDecimal(sleepAvg, 1)} h`,
          moodAvg === null ? null : `humor ${formatDecimal(moodAvg, 1)}`,
        ]
          .filter((part): part is string => part !== null)
          .join(' · ')

  return {
    totalXp,
    level: progress.level,
    xpIntoLevel: progress.xpIntoLevel,
    xpForNext: progress.xpForNext,
    rank: rankForLevel(progress.level),
    title: profile.equippedTitle || 'Sem título',
    attributes: [
      {
        code: 'FOR',
        name: 'Força',
        value: Math.round(cap((training / FOR_WEEKLY_TARGET) * 100)),
        hint: `${formatInt(workout)} min + ${formatInt(trainingLoad)} carga / ${formatInt(FOR_WEEKLY_TARGET)}`,
      },
      {
        code: 'INT',
        name: 'Intelecto',
        value: Math.round(cap((study / INT_WEEKLY_TARGET) * 100)),
        hint: `${formatInt(study)} / ${formatInt(INT_WEEKLY_TARGET)} min de estudo`,
      },
      {
        code: 'VIT',
        name: 'Vitalidade',
        value: Math.round(vitality),
        hint: vitalityHint,
      },
      {
        code: 'DIS',
        name: 'Disciplina',
        value: expected === 0 ? 0 : Math.round(cap((completed / expected) * 100)),
        hint:
          expected === 0
            ? 'Nenhum hábito ativo'
            : `${formatInt(completed)} / ${formatInt(expected)} missões`,
      },
    ],
  }
}
