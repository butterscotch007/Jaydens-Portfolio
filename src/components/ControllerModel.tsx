import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { Picture } from "@/components/Picture"
import { parts, type PartId } from "@/controller/parts"
import type { Colour, View, Viewer } from "@/controller/viewer"

const views: [View, string][] = [["together", "Together"], ["apart", "Taken apart"], ["inside", "Look inside"]]
const colours: [Colour, string][] = [["red", "Red"], ["white", "White"]]
const arrows: Record<string, [number, number]> = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }

/** The drone controller as a 3D model you can turn, take apart and fly. */
export function ControllerModel() {
  const stage = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer>(null)
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const [view, setView] = useState<View>("together")
  const [colour, setColour] = useState<Colour>("red")
  const [part, setPart] = useState<PartId | null>(null)

  // The 3D code is large, so it is only fetched as the model comes into view.
  useEffect(() => {
    const host = stage.current!
    let gone = false
    const seen = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      try {
        const { Viewer } = await import("@/controller/viewer")
        if (gone) return
        const v = await Viewer.create(host)
        if (gone) return v.dispose()
        v.onPick = setPart
        viewer.current = v
        setState("ready")
      } catch (error) {
        console.error(error)
        if (!gone) setState("failed")
      }
    }, { rootMargin: "400px" })
    seen.observe(host)
    return () => {
      gone = true
      seen.disconnect()
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [])

  useEffect(() => viewer.current?.setView(view), [view, state])
  useEffect(() => viewer.current?.setColour(colour), [colour, state])
  useEffect(() => viewer.current?.select(part), [part, state])

  if (state === "failed")
    return (
      <figure className="mat-panel">
        <Picture id="btc-04" alt="Inside the controller, with its boards, battery and gimbals wired together" />
        <figcaption>The 3D model couldn't load in this browser, so here is a photo of the inside instead.</figcaption>
      </figure>
    )

  const turn = (e: KeyboardEvent) => {
    const by = arrows[e.key]
    if (!by || e.target !== e.currentTarget) return
    e.preventDefault()
    viewer.current?.turn(...by)
  }
  const shown = parts.find((p) => p.id === part)

  return (
    <>
    <div className="mat-panel model" aria-busy={state === "loading"}>
      <div className="model-main">
        <div
          ref={stage}
          className="model-stage"
          role="group"
          tabIndex={0}
          aria-label="3D model of the drone controller. Use the arrow keys to turn it."
          onKeyDown={turn}
        >
          {state === "loading" && <p className="model-loading">Loading the 3D model…</p>}
        </div>
        <div className="model-controls">
          <div className="choices" role="group" aria-label="View">
            {views.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => { setPart(null); setView(id) }}>{name}</button>
            ))}
          </div>
          <div className="choices" role="group" aria-label="Case colour">
            {colours.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={colour === id} onClick={() => setColour(id)}>
                <span className={`swatch swatch-${id}`} aria-hidden="true" />{name}
              </button>
            ))}
          </div>
          <div className="choices" role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" onClick={() => viewer.current?.zoomBy(1.25)}>−</button>
            <button type="button" aria-label="Zoom in" onClick={() => viewer.current?.zoomBy(0.8)}>+</button>
          </div>
        </div>
      </div>
      <div className="model-parts">
        <h3>What's inside</h3>
        <ul>
          {parts.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={part === p.id} onClick={() => setPart(part === p.id ? null : p.id)}>{p.name}</button>
            </li>
          ))}
        </ul>
        <p className="model-about" aria-live="polite">
          {shown ? shown.text : "Drag to turn the controller. Drag a stick to move it. Pick a part to see it on its own."}
        </p>
      </div>
    </div>
    <p className="model-note">The case is my own CAD. The electronics are simplified models, placed to match the real build.</p>
    </>
  )
}
