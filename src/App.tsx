import { useState } from 'react'
import { Home } from './Home'
import { Quiz } from './quiz/Quiz'
import type { GoalId } from './quiz/data'

interface Run { mode: 'cards' | 'goal'; goal: GoalId | null; n: number }

export default function App() {
  const [run, setRun] = useState<Run | null>(null)
  if (run) return <Quiz key={run.n} mode={run.mode} goal={run.goal} onExit={() => setRun(null)} />
  return <Home start={(mode, goal) => setRun({ mode, goal, n: Date.now() })} />
}
