import { StatusWindow } from '../components/StatusWindow.tsx'
import { useGame } from '../context/game.ts'
import { todayISO } from '../lib/dates.ts'

export function StatusPage() {
  const { game, stats } = useGame()
  if (!game || !stats) return null

  const today = todayISO()
  const active = game.habits.filter((habit) => habit.active)
  const done = active.filter((habit) =>
    game.habitLogs.some((log) => log.habitId === habit.id && log.logDate === today),
  ).length
  const logged = game.dailyLogs.some((log) => log.logDate === today)
  const trainingXp = game.workoutLogs
    .filter((log) => log.logDate === today)
    .reduce((sum, log) => sum + log.xpAwarded, 0)

  const featured =
    game.quests
      .filter((quest) => quest.status === 'active')
      .sort((a, b) => b.currentValue / b.targetValue - a.currentValue / a.targetValue)[0] ?? null

  return (
    <StatusWindow
      profile={game.profile}
      stats={stats}
      done={done}
      missionCount={active.length}
      logged={logged}
      trainingXp={trainingXp}
      featured={featured}
    />
  )
}
