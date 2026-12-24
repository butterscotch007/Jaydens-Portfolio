import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Picture } from "./Picture"

/** Slides between the Altium render and the real, powered-up board. */
export function BoardCompare({ eager }: { eager?: boolean }) {
  const [split, setSplit] = useState(50)
  const frame = useRef(0)

  useEffect(() => {
    if (!eager || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start - 350) / 1500))
      setSplit(100 - 50 * (1 - (1 - t) ** 4))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [eager])

  return (
    <figure className="compare" style={{ "--split": `${split}%` } as CSSProperties}>
      <div className="compare-stage">
        <Picture id="bspd-built" alt="The finished green board with its indicator LEDs lit" eager={eager} />
        <Picture id="bspd-render" alt="Altium render of the same board" eager={eager} className="compare-top" />
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(split)}
          aria-label="Compare the Altium render with the finished board"
          aria-valuetext={`${Math.round(split)}% render`}
          onPointerDown={() => cancelAnimationFrame(frame.current)}
          onChange={(e) => {
            cancelAnimationFrame(frame.current)
            setSplit(Number(e.target.value))
          }}
        />
        <span className="compare-handle" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
          </svg>
        </span>
      </div>
      <div className="compare-labels" aria-hidden="true">
        <span>Altium render</span>
        <span>Powered up on the bench</span>
      </div>
    </figure>
  )
}
