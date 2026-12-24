import { useEffect, useRef, useState, type CSSProperties } from "react"

type Stick = "up" | "falling" | "caught" | "missed"
type Speed = "warmup" | "real"

const COUNT = 8
const sticks = Array.from({ length: COUNT }, (_, i) => i)
/** Milliseconds from release to floor. A real 2 m drop takes about 640 ms. */
const fallTime: Record<Speed, number> = { warmup: 1300, real: 640 }
const speeds: [Speed, string][] = [["warmup", "Warm-up"], ["real", "Real speed"]]

/** How far down the stage the pipe is above each stick, in percent. It droops at both ends. */
const pipeAt = (i: number) => 9 + 9 * ((i - (COUNT - 1) / 2) / (COUNT / 2)) ** 2
const FLOOR = 93
const STICK = 19
const SERVO = 5

const pipe = sticks.map((i) => `${((i + 0.5) / COUNT) * 100},${pipeAt(i)}`)
const pipePath = `M0,${pipeAt(-0.5)} L${pipe.join(" L")} L100,${pipeAt(COUNT - 0.5)}`

const fresh = () => sticks.map((): Stick => "up")
const average = (times: number[]) => Math.round(times.reduce((a, b) => a + b, 0) / times.length)

/** A playable version of the drop-catch game: sticks fall one at a time, in a random order. */
export function ReactionGame() {
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready")
  const [speed, setSpeed] = useState<Speed>("warmup")
  const [state, setState] = useState<Stick[]>(fresh)
  const [times, setTimes] = useState<number[]>([])
  const [message, setMessage] = useState("")
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  // Timing lives outside React so that catching a stick never waits for a render.
  const run = useRef({ on: false, state: fresh(), times: [] as number[], falling: -1, since: 0, timer: 0, frame: 0, fall: 1300 })

  const halt = () => {
    const r = run.current
    r.on = false
    r.falling = -1
    clearTimeout(r.timer)
    cancelAnimationFrame(r.frame)
  }

  const next = () => {
    const r = run.current
    const waiting = sticks.filter((i) => r.state[i] === "up")
    if (!waiting.length) {
      halt()
      setPhase("done")
      const caught = r.times.length
      setMessage(
        caught
          ? `You caught ${caught} of ${COUNT}. Average reaction: ${average(r.times)} ms.`
          : `None of the ${COUNT} this time. Try watching the whole pipe instead of one stick.`,
      )
      return
    }
    r.timer = window.setTimeout(() => {
      const i = waiting[Math.floor(Math.random() * waiting.length)]
      r.frame = requestAnimationFrame((now) => {
        r.falling = i
        r.since = now
        settle(i, "falling")
        fall(now)
      })
    }, 650 + Math.random() * 1350)
  }

  const settle = (i: number, to: Stick) => {
    const r = run.current
    r.state = r.state.map((s, n) => (n === i ? to : s))
    setState(r.state)
  }

  const fall = (now: number) => {
    const r = run.current
    const i = r.falling
    if (i < 0) return
    const t = Math.min(1, (now - r.since) / r.fall)
    const bar = bars.current[i]
    if (bar) bar.style.top = `${pipeAt(i) + SERVO + (FLOOR - STICK - SERVO - pipeAt(i)) * t * t}%`
    if (t < 1) {
      r.frame = requestAnimationFrame(fall)
      return
    }
    r.falling = -1
    settle(i, "missed")
    setMessage("Missed")
    next()
  }

  const grab = (i: number, at: number) => {
    const r = run.current
    if (!r.on) return
    if (r.falling === i) {
      cancelAnimationFrame(r.frame)
      const ms = Math.max(1, Math.round(at - r.since))
      r.falling = -1
      r.times = [...r.times, ms]
      setTimes(r.times)
      settle(i, "caught")
      setMessage(`${ms} ms`)
      next()
    } else if (r.state[i] === "up") {
      // Guessing costs you the stick, otherwise tapping everything would win.
      const bar = bars.current[i]
      if (bar) bar.style.top = `${FLOOR - STICK}%`
      settle(i, "missed")
      setMessage("Too early")
      if (r.falling < 0) {
        clearTimeout(r.timer)
        cancelAnimationFrame(r.frame)
        next()
      }
    }
  }

  const reset = () => {
    halt()
    const r = run.current
    r.state = fresh()
    r.times = []
    setState(r.state)
    setTimes([])
    setMessage("")
    bars.current.forEach((b, i) => b && (b.style.top = `${pipeAt(i) + SERVO}%`))
  }

  const start = () => {
    reset()
    run.current.on = true
    run.current.fall = fallTime[speed]
    setPhase("playing")
    setMessage("Watch the sticks…")
    next()
  }

  useEffect(() => {
    if (phase !== "playing") return
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !(n >= 1 && n <= COUNT)) return
      e.preventDefault()
      grab(n - 1, e.timeStamp)
    }
    // The browser stops animating hidden pages, so a round can't carry on fairly.
    const hidden = () => {
      if (!document.hidden) return
      reset()
      setPhase("ready")
    }
    addEventListener("keydown", key)
    document.addEventListener("visibilitychange", hidden)
    return () => {
      removeEventListener("keydown", key)
      document.removeEventListener("visibilitychange", hidden)
    }
  }, [phase])

  useEffect(() => halt, [])

  const playing = phase === "playing"
  return (
    <div className="mat-panel game">
      <div className={`game-stage${playing ? " is-playing" : ""}`}>
        <div className="game-stand" aria-hidden="true" />
        <svg className="game-pipe" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={pipePath} />
          <path d={pipePath} />
        </svg>
        <div className="game-lanes" role="group" aria-label="Sticks">
          {sticks.map((i) => (
            <button
              key={i}
              type="button"
              className={`game-lane is-${state[i]}`}
              disabled={!playing}
              aria-label={`Catch stick ${i + 1}`}
              onPointerDown={(e) => e.button === 0 && grab(i, e.timeStamp)}
              onKeyDown={(e) => {
                if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return
                e.preventDefault()
                grab(i, e.timeStamp)
              }}
            >
              <span className="game-servo" style={{ top: `${pipeAt(i)}%` } as CSSProperties} />
              <span ref={(el) => { bars.current[i] = el }} className="game-stick" style={{ top: `${pipeAt(i) + SERVO}%`, height: `${STICK}%` }} />
              <span className="game-number">{i + 1}</span>
            </button>
          ))}
        </div>
        {!playing && (
          <div className="game-cover">
            {phase === "done" && <p className="game-result">{message}</p>}
            <button type="button" className="button" onClick={start}>{phase === "done" ? "Play again" : "Start"}</button>
          </div>
        )}
      </div>
      <div className="game-bar">
        <div className="choices" role="group" aria-label="Speed">
          {speeds.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={speed === id} disabled={playing} onClick={() => setSpeed(id)}>{name}</button>
          ))}
        </div>
        <p className="game-score">Caught <strong>{times.length}</strong> of {COUNT}</p>
        <p className={phase === "done" ? "sr-only" : "game-message"} role="status">{message}</p>
      </div>
      <p className="note game-help">
        Tap a stick's lane as it falls, or press its number key. Tap too early and you lose that stick. Real speed is a 2 m drop.
      </p>
    </div>
  )
}
