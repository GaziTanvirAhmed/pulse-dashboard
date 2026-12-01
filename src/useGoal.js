import { useState } from 'react'

export const DEFAULT_GOAL = 150_000
const KEY = 'pulse-goal'

// The monthly goal, remembered in this browser.
export default function useGoal() {
  const [goal, setGoalState] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(KEY))
      if (saved > 0) return saved
    } catch { /* storage unavailable */ }
    return DEFAULT_GOAL
  })

  const setGoal = (value) => {
    setGoalState(value)
    try { localStorage.setItem(KEY, String(value)) } catch { /* ignore */ }
  }

  return [goal, setGoal]
}
