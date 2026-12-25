import { useEffect, useState } from 'react'
import { stepsOf, type Practice } from '../../core/yoga/session'
import { beep, keepScreenOn, unlockSound } from '../../platform/web/device'

/** Time to get into place before each hold. */
const READY_SEC = 5

export interface Timer {
  item: number
  step: number
  phase: 'ready' | 'hold'
  endsAt: number
  /** Milliseconds left, while paused. */
  pausedMs?: number
}

/** Counts through every hold and side of the unticked poses, ticking each one as it ends. */
export function useGuidedTimer(practice: Practice | undefined, markDone: (item: number) => void) {
  const [timer, setTimer] = useState<Timer>()
  const [now, setNow] = useState(Date.now)
  const running = timer !== undefined && timer.pausedMs === undefined

  const ready = (item: number, step: number): Timer => ({ item, step, phase: 'ready', endsAt: Date.now() + READY_SEC * 1000 })
  const nextUndone = (after: number) => {
    const open = practice?.items.map((it, i) => ({ done: it.done, i })).filter((x) => !x.done && x.i !== after) ?? []
    return (open.find((x) => x.i > after) ?? open[0])?.i
  }
  const advance = () => {
    if (!timer || !practice) return
    const current = practice.items[timer.item]
    if (current && timer.step + 1 < stepsOf(current).length) return setTimer(ready(timer.item, timer.step + 1))
    markDone(timer.item)
    const next = nextUndone(timer.item)
    setTimer(next === undefined ? undefined : ready(next, 0))
  }

  useEffect(() => {
    if (!running) return
    const release = keepScreenOn()
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => {
      clearInterval(id)
      release()
    }
  }, [running])

  useEffect(() => {
    if (!timer || timer.pausedMs !== undefined || now < timer.endsAt || !practice) return
    const item = practice.items[timer.item]
    beep()
    if (timer.phase === 'ready' && item) setTimer({ ...timer, phase: 'hold', endsAt: Date.now() + item.holdSec * 1000 })
    else advance()
  })

  const left = timer ? (timer.pausedMs ?? Math.max(0, timer.endsAt - now)) / 1000 : 0

  return {
    timer,
    left,
    start(item?: number) {
      unlockSound()
      setNow(Date.now())
      const first = item ?? practice?.items.findIndex((i) => !i.done) ?? -1
      if (first >= 0) setTimer(ready(first, 0))
    },
    pause: () => timer && setTimer({ ...timer, pausedMs: Math.max(0, timer.endsAt - Date.now()) }),
    resume() {
      if (timer?.pausedMs === undefined) return
      unlockSound()
      setNow(Date.now())
      setTimer({ ...timer, pausedMs: undefined, endsAt: Date.now() + timer.pausedMs })
    },
    skip: advance,
    stop: () => setTimer(undefined),
  }
}
