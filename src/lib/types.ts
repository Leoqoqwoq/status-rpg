export type AppUser = {
  id: string
  email: string | null
  displayName: string | null
}

export type Profile = {
  id: string
  displayName: string
  equippedTitle: string
  createdAt: string
}

export type Habit = {
  id: string
  name: string
  xp: number
  active: boolean
  sortOrder: number
}

export type HabitLog = {
  id: string
  habitId: string
  logDate: string
  xpAwarded: number
}

export type DailyLog = {
  id: string
  logDate: string
  weightKg: number | null
  studyMinutes: number | null
  sleepHours: number | null
  workoutMinutes: number | null
  mood: number | null
  note: string
  xpGranted: boolean
}

export type WorkoutDifficulty = 'facil' | 'medio' | 'dificil'

export type WorkoutLog = {
  id: string
  exerciseId: string
  logDate: string
  difficulty: WorkoutDifficulty
  xpAwarded: number
  load: number
}

export type QuestStatus = 'active' | 'completed'

export type Quest = {
  id: string
  title: string
  description: string
  targetValue: number
  currentValue: number
  unit: string
  xpReward: number
  titleReward: string | null
  status: QuestStatus
  completedAt: string | null
}

export type DailyLogInput = {
  logDate: string
  weightKg: number | null
  studyMinutes: number | null
  sleepHours: number | null
  workoutMinutes: number | null
  mood: number | null
  note: string
}

export type QuestInput = {
  title: string
  description: string
  targetValue: number
  unit: string
  xpReward: number
  titleReward: string | null
}
