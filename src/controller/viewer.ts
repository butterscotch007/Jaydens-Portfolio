import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import caseUrl from "@/models/controller-case.glb?url"
import { buildController, type Stick } from "./model"
import type { PartId } from "./parts"

export type View = "together" | "apart" | "inside"
export type Colour = "red" | "white"

const colours: Record<Colour, string> = { red: "#d1201b", white: "#eceeed" }

/** Camera direction, what it looks at and how much has to fit in frame. */
const views: Record<View, { from: number[]; at: number[]; radius: number }> = {
  together: { from: [-0.5, -1, 0.95], at: [0, -18, 4], radius: 97 },
  apart: { from: [-0.75, -1, 0.5], at: [0, -14, 35], radius: 160 },
  inside: { from: [0, 0.16, -1], at: [0, -8, 14], radius: 92 },
}
const partFrom: Record<PartId, number[]> = {
  case: [-0.5, -1, 0.75],
  gimbals: [-0.45, -1, 1],
  esp32: [0.05, 0.4, -1],
  charger: [0.05, 0.4, -1],
  battery: [0.05, 0.45, -1],
  regulator: [0.4, 1, 0.35],
  keys: [-0.5, 1, 0.6],
  toggles: [-0.6, -1, 0.5],
}

const MAX_TILT = 0.42
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const mix = THREE.MathUtils.lerp

export class Viewer {
  onPick: (id: PartId | null) => void = () => {}

  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 10, 3000)
  private controls: OrbitControls
  private light = new THREE.DirectionalLight("#ffffff", 2.1)
  private model: ReturnType<typeof buildController>
  private grips: { mesh: THREE.Mesh; stick: Stick }[] = []
  private canvas: HTMLCanvasElement
  private observer: ResizeObserver
  private stop = new AbortController()
  private still = matchMedia("(prefers-reduced-motion: reduce)")

  private view: View = "together"
  private selected: PartId | null = null
  private zoom = 1
  private frame = 0
  private last = 0
  private held: { stick: Stick; id: number; x: number; y: number; sx: number; sy: number } | null = null
  private flight: { t: number; from: THREE.Spherical; to: THREE.Spherical; a: THREE.Vector3; b: THREE.Vector3 } | null = null

  static async create(host: HTMLElement) {
    const [gltf] = await Promise.all([
      new GLTFLoader().loadAsync(caseUrl),
      document.fonts.load('600 16px "Mona Sans Variable"').catch(() => null),
    ])
    return new Viewer(host, gltf.scene)
  }

  private constructor(host: HTMLElement, caseModel: THREE.Object3D) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.canvas = this.renderer.domElement
    host.append(this.canvas)

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = 0.75
    pmrem.dispose()

    this.model = buildController(caseModel)
    for (const p of this.model.all) this.scene.add(p.group)
    for (const stick of this.model.sticks) {
      // Bigger than the real knob, so it is easy to grab with a finger.
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(8.5, 12, 8), new THREE.MeshBasicMaterial({ visible: false }))
      mesh.position.z = 26
      stick.arm.add(mesh)
      this.grips.push({ mesh, stick })
    }

    const shadow = this.light.shadow
    shadow.mapSize.set(2048, 2048)
    shadow.camera.left = shadow.camera.bottom = -140
    shadow.camera.right = shadow.camera.top = 140
    shadow.camera.near = 50
    shadow.camera.far = 900
    shadow.normalBias = 0.4
    shadow.radius = 3
    this.scene.add(this.light, this.light.target)

    this.camera.up.set(0, 0, 1)
    const on = { signal: this.stop.signal }
    // Registered before the orbit controls so a stick can claim the pointer first.
    this.canvas.addEventListener("pointerdown", this.grab, on)
    this.canvas.addEventListener("pointermove", this.pull, on)
    for (const type of ["pointerup", "pointercancel"] as const) this.canvas.addEventListener(type, this.release, on)
    this.canvas.addEventListener("touchstart", (e) => this.held && e.preventDefault(), { ...on, passive: false })

    this.controls = new OrbitControls(this.camera, this.canvas)
    this.controls.enableZoom = this.controls.enablePan = false
    this.controls.enableDamping = !this.still.matches
    this.controls.minPolarAngle = 0.05
    this.controls.maxPolarAngle = Math.PI - 0.05
    this.controls.addEventListener("start", () => { this.flight = null; this.wake() })
    this.controls.addEventListener("change", () => this.wake())
    // Leaves vertical swipes to the page, so phones can scroll past the model.
    this.canvas.style.touchAction = "pan-y"

    this.observer = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = host
      if (!w || !h) return
      this.renderer.setSize(w, h)
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      this.fly(true)
    })
    this.observer.observe(host)
    this.setColour("red")
    this.step(1, true)
  }

  setColour(colour: Colour) {
    for (const p of [this.model.top, this.model.bottom]) for (const m of p.materials.values()) m.color.set(colours[colour])
    this.wake()
  }

  setView(view: View) {
    this.view = view
    this.zoom = 1
    this.fly()
  }

  select(id: PartId | null) {
    if (id === this.selected) return
    this.selected = id
    this.zoom = 1
    this.fly()
  }

  zoomBy(factor: number) {
    this.zoom = THREE.MathUtils.clamp(this.zoom * factor, 0.35, 1.6)
    const offset = this.camera.position.clone().sub(this.controls.target)
    const to = this.orbit(offset)
    to.radius = this.distance()
    this.start(to, this.controls.target.clone())
  }

  turn(dx: number, dy: number) {
    const to = this.orbit(this.camera.position.clone().sub(this.controls.target))
    to.theta += dx
    to.phi = THREE.MathUtils.clamp(to.phi + dy, 0.05, Math.PI - 0.05)
    this.place(to, this.controls.target)
    this.flight = null
    this.wake()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.frame = -1
    this.stop.abort()
    this.observer.disconnect()
    this.controls.dispose()
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
    for (const p of this.model.all) for (const m of p.materials.values()) { m.map?.dispose(); m.dispose() }
    this.scene.environment?.dispose()
    this.renderer.dispose()
    this.canvas.remove()
  }

  // Camera

  /** Spherical coordinates with z up. */
  private orbit(v: THREE.Vector3) {
    return new THREE.Spherical().setFromCartesianCoords(v.x, v.z, -v.y)
  }

  private place(s: THREE.Spherical, target: THREE.Vector3) {
    const v = new THREE.Vector3().setFromSpherical(s)
    this.controls.target.copy(target)
    this.camera.position.set(target.x + v.x, target.y - v.z, target.z + v.y)
    this.camera.lookAt(target)
  }

  /** What the camera should frame: the chosen part where it will come to rest, or everything. */
  private subject() {
    const id = this.selected
    if (!id || id === "case") return { at: new THREE.Vector3(...views[this.view].at), radius: views[this.view].radius }
    const p = this.model.all.find((p) => p.id === id)!
    const box = new THREE.Box3()
    p.group.updateMatrixWorld(true)
    p.group.traverse((o) => { if (o instanceof THREE.Mesh && o.material.visible) box.expandByObject(o) })
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    const at = sphere.center.sub(p.group.position).add(this.home(p))
    return { at, radius: sphere.radius * 1.12 }
  }

  private distance() {
    const v = THREE.MathUtils.degToRad(this.camera.fov / 2)
    const h = Math.atan(Math.tan(v) * this.camera.aspect)
    // The controller is wide and flat, so a tall frame is limited by width and a wide one by height.
    return (this.subject().radius / Math.sin(Math.min(h, v * 1.18))) * this.zoom
  }

  private fly(now = false) {
    const from = this.selected && !(this.selected === "case" && this.view !== "together") ? partFrom[this.selected] : views[this.view].from
    const to = this.orbit(new THREE.Vector3(...from))
    to.radius = this.distance()
    this.start(to, this.subject().at, now)
  }

  private start(to: THREE.Spherical, b: THREE.Vector3, now = false) {
    const from = this.orbit(this.camera.position.clone().sub(this.controls.target))
    to.theta = from.theta + (THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI)
    this.flight = { t: now || this.still.matches ? 1 : 0, from, to, a: this.controls.target.clone(), b }
    this.wake()
  }

  // Sticks and picking

  private ray(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect()
    const ray = new THREE.Raycaster()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera)
    return ray
  }

  private gripAt(e: PointerEvent) {
    const above = this.camera.position.z > this.model.gimbals.group.position.z + 30
    if (!above || (this.selected && this.selected !== "gimbals")) return
    const hit = this.ray(e).intersectObjects(this.grips.map((g) => g.mesh))[0]
    return hit && this.grips.find((g) => g.mesh === hit.object)?.stick
  }

  private partAt(e: PointerEvent) {
    const solid = this.model.all.filter((p) => p.id && p.group.visible && this.goal(p) > 0.5)
    const hit = this.ray(e).intersectObjects(solid.map((p) => p.group)).find((h) => !this.grips.some((g) => g.mesh === h.object))
    return (hit && solid.find((p) => p.group.getObjectById(hit.object.id))?.id) ?? null
  }

  private press = { x: 0, y: 0, moved: true }

  private grab = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return
    this.press = { x: e.clientX, y: e.clientY, moved: false }
    const stick = this.gripAt(e)
    if (!stick) return
    e.stopImmediatePropagation()
    this.canvas.setPointerCapture(e.pointerId)
    this.held = { stick, id: e.pointerId, x: e.clientX, y: e.clientY, sx: stick.tx, sy: stick.ty }
    this.canvas.style.cursor = "grabbing"
  }

  private pull = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > 5) this.press.moved = true
    const h = this.held
    if (!h) {
      if (e.pointerType === "mouse" && !e.buttons) this.canvas.style.cursor = this.gripAt(e) ? "grab" : this.partAt(e) ? "pointer" : "move"
      return
    }
    if (e.pointerId !== h.id) return
    // Follow the pointer as seen on screen, whichever way the controller is facing.
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0)
    const forward = new THREE.Vector3(-right.y, right.x, 0)
    const dx = (e.clientX - h.x) / 45, dy = (h.y - e.clientY) / 45
    h.stick.tx = THREE.MathUtils.clamp(h.sx + right.x * dx + forward.x * dy, -1, 1)
    h.stick.ty = THREE.MathUtils.clamp(h.sy + right.y * dx + forward.y * dy, -1, 1)
    this.wake()
  }

  private release = (e: PointerEvent) => {
    const h = this.held
    if (h && e.pointerId === h.id) {
      h.stick.tx = 0
      if (h.stick.springY) h.stick.ty = 0
      this.held = null
      this.canvas.style.cursor = ""
      this.wake()
    } else if (e.type === "pointerup" && e.isPrimary && !this.press.moved) this.onPick(this.partAt(e))
    this.press.moved = true
  }

  // Animation

  private home(p: { away: number[]; id: PartId | null }) {
    if (p === this.model.bottom && this.view === "inside") return new THREE.Vector3(0, 0, -120)
    return this.view === "apart" ? new THREE.Vector3(...p.away) : new THREE.Vector3()
  }

  private goal(p: { id: PartId | null }) {
    if (p === this.model.loom && this.view === "apart") return 0
    if (p === this.model.bottom && this.view === "inside") return 0
    if (this.selected && p.id !== this.selected) return 0.045
    return 1
  }

  private wake() {
    if (this.frame) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (this.step(dt, this.still.matches) && !this.frame) this.frame = requestAnimationFrame(this.tick)
  }

  /** Moves everything one step closer to where it belongs. Returns true while anything is still moving. */
  private step(dt: number, snap: boolean) {
    let moving = false
    const toward = (rate: number) => (snap ? 1 : 1 - Math.exp(-rate * dt))

    for (const p of this.model.all) {
      const home = this.home(p), pos = p.group.position
      pos.lerp(home, toward(6))
      if (pos.distanceTo(home) > 0.05) moving = true
      else pos.copy(home)

      const goal = this.goal(p)
      const was = (p.group.userData.fade as number | undefined) ?? 1
      let fade = mix(was, goal, toward(p === this.model.loom ? 14 : 8))
      if (Math.abs(fade - goal) > 0.004) moving = true
      else fade = goal
      if (fade !== was || snap) {
        p.group.userData.fade = fade
        p.group.visible = fade > 0.01
        for (const m of p.materials.values()) {
          m.opacity = m.userData.opacity * fade
          if (m.transparent !== m.opacity < 1) {
            m.transparent = !m.transparent
            m.needsUpdate = true
          }
          m.depthWrite = fade > 0.6
        }
        p.group.traverse((o) => { o.castShadow = fade > 0.6 })
      }
    }

    for (const s of this.model.sticks) {
      const k = toward(this.held?.stick === s ? 30 : 13)
      s.x = mix(s.x, s.tx, k)
      s.y = mix(s.y, s.ty, k)
      if (Math.hypot(s.x - s.tx, s.y - s.ty) > 0.002) moving = true
      s.yoke.rotation.x = -s.y * MAX_TILT
      s.arm.rotation.y = s.x * MAX_TILT
    }

    const f = this.flight
    if (f) {
      f.t = Math.min(1, f.t + dt / 0.9)
      const k = ease(f.t)
      const s = new THREE.Spherical(mix(f.from.radius, f.to.radius, k), mix(f.from.phi, f.to.phi, k), mix(f.from.theta, f.to.theta, k))
      this.place(s, new THREE.Vector3().lerpVectors(f.a, f.b, k))
      if (f.t < 1) moving = true
      else this.flight = null
    } else if (this.controls.update()) moving = true

    // The key light rides over the camera's left shoulder, so every side is well lit.
    this.camera.updateMatrixWorld()
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0)
    const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1)
    const out = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 2)
    this.light.target.position.copy(this.controls.target)
    this.light.position.copy(this.controls.target).addScaledVector(out, 330).addScaledVector(up, 170).addScaledVector(right, -130)
    this.light.target.updateMatrixWorld()

    this.renderer.render(this.scene, this.camera)
    return moving
  }
}
