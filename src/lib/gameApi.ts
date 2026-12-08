import { FirebaseError } from 'firebase/app'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore'
import { DIFFICULTY_SCORE, exerciseById, isDifficulty } from './exercises.ts'
import { db } from './firebase.ts'
import type {
  AppUser,
  DailyLog,
  DailyLogInput,
  Habit,
  HabitLog,
  Profile,
  Quest,
  QuestInput,
  QuestStatus,
  WorkoutLog,
} from './types.ts'

export type GameData = {
  profile: Profile
  habits: Habit[]
  habitLogs: HabitLog[]
  dailyLogs: DailyLog[]
  quests: Quest[]
  workoutLogs: WorkoutLog[]
}

const STARTER_HABITS = [
  { name: 'Treinar', xp: 20 },
  { name: 'Estudar', xp: 20 },
  { name: 'Dormir no horário', xp: 20 },
  { name: 'Ler', xp: 20 },
]

const loads = new Map<string, Promise<GameData>>()

function database() {
  if (!db) throw new Error('Firebase não está configurado.')
  return db
}

function raise(error: unknown): never {
  if (error instanceof FirebaseError) {
    if (error.code === 'permission-denied') {
      throw new Error('O Firestore recusou o acesso. Publique as regras de firestore.rules.')
    }
    if (error.code === 'unavailable' || error.code === 'failed-precondition') {
      throw new Error('Não foi possível falar com o Firestore. Confira se o banco foi criado.')
    }
    throw new Error(error.message)
  }
  if (error instanceof Error) throw error
  throw new Error('Não foi possível sincronizar com o Firebase.')
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function requiredNum(value: unknown): number {
  return num(value) ?? 0
}

const PENDING_NAME_KEY = 'status-rpg-pending-name'

export function rememberPendingName(name: string) {
  sessionStorage.setItem(PENDING_NAME_KEY, name.trim().slice(0, 40))
}

export function clearPendingName() {
  sessionStorage.removeItem(PENDING_NAME_KEY)
}

function pendingName(): string | null {
  const value = sessionStorage.getItem(PENDING_NAME_KEY)?.trim()
  return value ? value.slice(0, 40) : null
}

function displayNameFrom(user: AppUser): string {
  const pending = pendingName()
  if (pending) return pending
  if (user.displayName?.trim()) return user.displayName.trim().slice(0, 40)
  const fromEmail = user.email?.split('@')[0]?.trim()
  return fromEmail || 'Aventureiro'
}

function mapProfile(id: string, data: DocumentData): Profile {
  return {
    id,
    displayName: text(data.displayName) || 'Aventureiro',
    equippedTitle: text(data.equippedTitle) || 'Sem título',
    createdAt: text(data.createdAt),
  }
}

function mapHabit(id: string, data: DocumentData): Habit {
  return {
    id,
    name: text(data.name),
    xp: requiredNum(data.xp),
    active: data.active !== false,
    sortOrder: requiredNum(data.sortOrder),
  }
}

function mapHabitLog(id: string, data: DocumentData): HabitLog {
  return {
    id,
    habitId: text(data.habitId),
    logDate: text(data.logDate),
    xpAwarded: requiredNum(data.xpAwarded),
  }
}

function mapDailyLog(id: string, data: DocumentData): DailyLog {
  return {
    id,
    logDate: text(data.logDate) || id,
    weightKg: num(data.weightKg),
    studyMinutes: num(data.studyMinutes),
    sleepHours: num(data.sleepHours),
    workoutMinutes: num(data.workoutMinutes),
    mood: num(data.mood),
    note: text(data.note),
    xpGranted: data.xpGranted === true,
  }
}

function mapWorkoutLog(id: string, data: DocumentData): WorkoutLog | null {
  const difficulty = text(data.difficulty)
  if (!isDifficulty(difficulty)) return null
  return {
    id,
    exerciseId: text(data.exerciseId),
    logDate: text(data.logDate),
    difficulty,
    xpAwarded: requiredNum(data.xpAwarded),
    load: requiredNum(data.load),
  }
}

function mapQuest(id: string, data: DocumentData): Quest {
  const reward = text(data.titleReward).trim()
  const status: QuestStatus = data.status === 'completed' ? 'completed' : 'active'
  return {
    id,
    title: text(data.title),
    description: text(data.description),
    targetValue: requiredNum(data.targetValue),
    currentValue: requiredNum(data.currentValue),
    unit: text(data.unit),
    xpReward: requiredNum(data.xpReward),
    titleReward: reward || null,
    status,
    completedAt: text(data.completedAt) || null,
  }
}

async function ensureProfile(user: AppUser): Promise<{ profile: Profile; justCreated: boolean }> {
  const ref = doc(database(), 'users', user.id)
  const existing = await getDoc(ref)
  if (existing.exists()) {
    clearPendingName()
    return { profile: mapProfile(user.id, existing.data()), justCreated: false }
  }

  const createdAt = new Date().toISOString()
  const displayName = displayNameFrom(user)
  await setDoc(ref, {
    displayName,
    equippedTitle: 'Sem título',
    createdAt,
  })
  clearPendingName()
  return {
    profile: {
      id: user.id,
      displayName,
      equippedTitle: 'Sem título',
      createdAt,
    },
    justCreated: true,
  }
}

async function fetchHabits(userId: string): Promise<Habit[]> {
  const snap = await getDocs(collection(database(), 'users', userId, 'habits'))
  return snap.docs
    .map((item) => mapHabit(item.id, item.data()))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'pt-BR'))
}

async function seedHabits(userId: string): Promise<void> {
  const batch = writeBatch(database())
  const now = new Date().toISOString()
  STARTER_HABITS.forEach((habit, index) => {
    const ref = doc(collection(database(), 'users', userId, 'habits'))
    batch.set(ref, {
      name: habit.name,
      xp: habit.xp,
      active: true,
      sortOrder: index,
      createdAt: now,
    })
  })
  await batch.commit()
}

async function fetchGame(user: AppUser): Promise<GameData> {
  try {
    const { profile, justCreated } = await ensureProfile(user)
    let habits = await fetchHabits(user.id)
    if (justCreated && habits.length === 0) {
      await seedHabits(user.id)
      habits = await fetchHabits(user.id)
    }

    const [habitLogsSnap, dailyLogsSnap, questsSnap, workoutLogsSnap] = await Promise.all([
      getDocs(collection(database(), 'users', user.id, 'habitLogs')),
      getDocs(collection(database(), 'users', user.id, 'dailyLogs')),
      getDocs(collection(database(), 'users', user.id, 'quests')),
      getDocs(collection(database(), 'users', user.id, 'workoutLogs')).catch((error: unknown) => {
        if (error instanceof FirebaseError && error.code === 'permission-denied') return null
        throw error
      }),
    ])

    return {
      profile,
      habits,
      habitLogs: habitLogsSnap.docs.map((item) => mapHabitLog(item.id, item.data())),
      dailyLogs: dailyLogsSnap.docs
        .map((item) => mapDailyLog(item.id, item.data()))
        .sort((a, b) => a.logDate.localeCompare(b.logDate)),
      quests: questsSnap.docs
        .map((item) => ({
          quest: mapQuest(item.id, item.data()),
          createdAt: text(item.data().createdAt),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((item) => item.quest),
      workoutLogs: (workoutLogsSnap?.docs ?? []).flatMap((item) => {
        const log = mapWorkoutLog(item.id, item.data())
        return log ? [log] : []
      }),
    }
  } catch (error) {
    raise(error)
  }
}

export function loadGame(user: AppUser): Promise<GameData> {
  const existing = loads.get(user.id)
  if (existing) return existing
  const promise = fetchGame(user).finally(() => {
    if (loads.get(user.id) === promise) loads.delete(user.id)
  })
  loads.set(user.id, promise)
  return promise
}

export async function addHabit(
  userId: string,
  name: string,
  xp: number,
  sortOrder: number,
): Promise<void> {
  try {
    const ref = doc(collection(database(), 'users', userId, 'habits'))
    await setDoc(ref, {
      name: name.trim(),
      xp,
      active: true,
      sortOrder,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    raise(error)
  }
}

export async function setHabitActive(userId: string, habitId: string, active: boolean): Promise<void> {
  try {
    await updateDoc(doc(database(), 'users', userId, 'habits', habitId), { active })
  } catch (error) {
    raise(error)
  }
}

export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  try {
    const logs = await getDocs(collection(database(), 'users', userId, 'habitLogs'))
    const batch = writeBatch(database())
    batch.delete(doc(database(), 'users', userId, 'habits', habitId))
    logs.docs
      .filter((item) => item.data().habitId === habitId)
      .forEach((item) => batch.delete(item.ref))
    await batch.commit()
  } catch (error) {
    raise(error)
  }
}

export async function setHabitDone(
  userId: string,
  habit: Habit,
  logDate: string,
  done: boolean,
): Promise<void> {
  const ref = doc(database(), 'users', userId, 'habitLogs', `${habit.id}_${logDate}`)
  try {
    if (!done) {
      await deleteDoc(ref)
      return
    }
    const existing = await getDoc(ref)
    if (existing.exists()) return
    await setDoc(ref, {
      habitId: habit.id,
      logDate,
      xpAwarded: habit.xp,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    raise(error)
  }
}

export async function setWorkoutDone(
  userId: string,
  exerciseId: string,
  logDate: string,
  done: boolean,
): Promise<void> {
  const exercise = exerciseById(exerciseId)
  if (!exercise) throw new Error('Exercício desconhecido.')
  const ref = doc(database(), 'users', userId, 'workoutLogs', `${exercise.id}_${logDate}`)
  try {
    if (!done) {
      await deleteDoc(ref)
      return
    }
    const existing = await getDoc(ref)
    if (existing.exists()) return
    const score = DIFFICULTY_SCORE[exercise.difficulty]
    await setDoc(ref, {
      exerciseId: exercise.id,
      logDate,
      difficulty: exercise.difficulty,
      xpAwarded: score.xp,
      load: score.load,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    raise(error)
  }
}

export async function saveDailyLog(userId: string, input: DailyLogInput): Promise<void> {
  try {
    await setDoc(doc(database(), 'users', userId, 'dailyLogs', input.logDate), {
      logDate: input.logDate,
      weightKg: input.weightKg,
      studyMinutes: input.studyMinutes,
      sleepHours: input.sleepHours,
      workoutMinutes: input.workoutMinutes,
      mood: input.mood,
      note: input.note.trim(),
      xpGranted: true,
    })
  } catch (error) {
    raise(error)
  }
}

export async function addQuest(userId: string, input: QuestInput): Promise<void> {
  try {
    const ref = doc(collection(database(), 'users', userId, 'quests'))
    await setDoc(ref, {
      title: input.title.trim(),
      description: input.description.trim(),
      targetValue: input.targetValue,
      currentValue: 0,
      unit: input.unit.trim(),
      xpReward: input.xpReward,
      titleReward: input.titleReward,
      status: 'active',
      completedAt: null,
      createdAt: new Date().toISOString(),
    })
  } catch (error) {
    raise(error)
  }
}

export async function setQuestProgress(userId: string, quest: Quest, value: number): Promise<void> {
  if (quest.status === 'completed') throw new Error('Essa meta já foi concluída.')
  const current = Math.max(0, value)
  const completed = current >= quest.targetValue
  try {
    await updateDoc(doc(database(), 'users', userId, 'quests', quest.id), {
      currentValue: current,
      status: completed ? 'completed' : 'active',
      completedAt: completed ? new Date().toISOString() : null,
    })
    if (completed && quest.titleReward) {
      await updateDoc(doc(database(), 'users', userId), { equippedTitle: quest.titleReward })
    }
  } catch (error) {
    raise(error)
  }
}

export async function deleteQuest(userId: string, questId: string): Promise<void> {
  try {
    await deleteDoc(doc(database(), 'users', userId, 'quests', questId))
  } catch (error) {
    raise(error)
  }
}
