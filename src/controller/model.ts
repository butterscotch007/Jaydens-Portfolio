/**
 * The controller in 3D. Units are millimetres in the case's own CAD coordinates:
 * x runs left to right, y towards the USB ports, z up through the sticks.
 * The case comes from the STEP files; everything else is modelled here from photos.
 */
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"
import type { PartId } from "./parts"

type V3 = [number, number, number]
type Look = Partial<Pick<THREE.MeshStandardMaterialParameters, "roughness" | "metalness" | "map" | "transparent" | "opacity" | "side">>

/** A part that moves, fades and highlights as one piece. */
export class Part {
  group = new THREE.Group()
  materials = new Map<string, THREE.MeshStandardMaterial>()
  id: PartId | null
  /** Where it goes when the controller is taken apart. */
  away: V3

  constructor(id: PartId | null, away: V3) {
    this.id = id
    this.away = away
    this.group.userData.part = id
  }

  mat(color: string, look: Look = {}) {
    const key = color + (look.map?.uuid ?? "") + (look.metalness ?? "") + (look.roughness ?? "") + (look.opacity ?? "")
    let m = this.materials.get(key)
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...look })
      m.userData.opacity = m.opacity
      this.materials.set(key, m)
    }
    return m
  }

  add(geometry: THREE.BufferGeometry, material: THREE.Material, at: V3 = [0, 0, 0], parent: THREE.Object3D = this.group) {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...at)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  box(size: V3, at: V3, material: THREE.Material, round = 0, parent?: THREE.Object3D) {
    const g = round ? new RoundedBoxGeometry(...size, 3, round) : new THREE.BoxGeometry(...size)
    return this.add(g, material, at, parent)
  }

  /** Cylinder along any axis. Pass two radii for a cone. */
  rod(axis: "x" | "y" | "z", r: number | [number, number], length: number, at: V3, material: THREE.Material, parent?: THREE.Object3D, sides = 32) {
    const [r0, r1] = Array.isArray(r) ? r : [r, r]
    return this.add(turn(new THREE.CylinderGeometry(r1, r0, length, sides), axis), material, at, parent)
  }
}

/** Points a shape built along three's default y axis along another one. */
function turn<T extends THREE.BufferGeometry>(g: T, axis: "x" | "y" | "z") {
  if (axis === "x") g.rotateZ(-Math.PI / 2)
  if (axis === "z") g.rotateX(Math.PI / 2)
  return g
}

function extrude(shape: THREE.Shape, depth: number, bevel = 0) {
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel, curveSegments: 40, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2,
  }).translate(0, 0, bevel)
}

const circle = (x: number, y: number, r: number) => new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true)

function rect(w: number, h: number, r = 0) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** Draws a board's printing. Sizes are in millimetres. */
function print(w: number, h: number, background: string, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas"), scale = 24
  canvas.width = w * scale
  canvas.height = h * scale
  const c = canvas.getContext("2d")!
  c.scale(scale, scale)
  c.fillStyle = background
  c.fillRect(0, 0, w, h)
  c.textAlign = "center"
  c.textBaseline = "middle"
  draw(c)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const font = (size: number, weight = 600) => `${weight} ${size}px "Mona Sans Variable", sans-serif`

const steel = { metalness: 0.95, roughness: 0.28 }
const gold = { metalness: 0.9, roughness: 0.35 }

/** USB-C socket with its mouth facing +y. */
function usbC(p: Part, x: number, mouth: number, z: number) {
  const shell = rect(8.9, 3.2, 1.5)
  shell.holes.push(rect(8.3, 2.6, 1.25))
  const g = extrude(shell, 7.3).rotateX(Math.PI / 2)
  p.add(g, p.mat("#d5d8d8", steel), [x, mouth, z])
  p.box([8.4, 0.6, 2.7], [x, mouth - 6.6, z], p.mat("#1b1d1d"))
  p.box([6.7, 5, 0.7], [x, mouth - 4, z], p.mat("#1b1d1d"))
}

/** Rows of plated holes on both faces of a board. */
function pads(p: Part, at: [number, number][], z: number, thickness: number, r = 0.85) {
  const mesh = new THREE.InstancedMesh(turn(new THREE.CylinderGeometry(r, r, thickness + 0.12, 14), "z"), p.mat("#d9b45a", gold), at.length)
  const holes = new THREE.InstancedMesh(turn(new THREE.CylinderGeometry(r * 0.55, r * 0.55, thickness + 0.18, 12), "z"), p.mat("#0d0f0f"), at.length)
  at.forEach(([x, y], i) => {
    const m = new THREE.Matrix4().makeTranslation(x, y, z)
    mesh.setMatrixAt(i, m)
    holes.setMatrixAt(i, m)
  })
  p.group.add(mesh, holes)
}

/** Small ceramic parts: grey or tan body with tinned ends. */
function chips(p: Part, list: [number, number, number?][], z: number) {
  for (const [x, y, turned] of list) {
    const size = (l: number): V3 => (turned ? [0.9, l, 0.75] : [l, 0.9, 0.75])
    p.box(size(1.9), [x, y, z], p.mat("#c9ccca", steel))
    p.box(size(1.1).map((v, i) => (i === (turned ? 1 : 0) ? v : v + 0.06)) as V3, [x, y, z], p.mat("#8d7a63"))
  }
}

function gullwing(p: Part, w: number, l: number, h: number, at: V3, pins: number, axis: "x" | "y") {
  p.box([w, l, h], at, p.mat("#17191a", { roughness: 0.5 }), 0.15)
  for (let i = 0; i < pins; i++)
    for (const side of [-1, 1]) {
      const along = (i - (pins - 1) / 2) * 1.1
      const out = side * ((axis === "x" ? w : l) / 2 + 0.45)
      const pos: V3 = axis === "x" ? [at[0] + out, at[1] + along, at[2] + h / 2 - 0.2] : [at[0] + along, at[1] + out, at[2] + h / 2 - 0.2]
      p.box(axis === "x" ? [1, 0.45, 0.25] : [0.45, 1, 0.25], pos, p.mat("#c9ccca", steel))
    }
}

const GIMBAL_X = 44
const PIVOT = 16.5

export type Stick = { x: number; y: number; tx: number; ty: number; springY: boolean; yoke: THREE.Group; arm: THREE.Group }

function gimbal(p: Part, side: -1 | 1): Stick {
  const g = new THREE.Group()
  g.position.set(side * GIMBAL_X, 0, 0)
  p.group.add(g)
  const black = p.mat("#1d1f20", { roughness: 0.5 })
  const satin = p.mat("#292c2d", { roughness: 0.38 })

  // Faceplate that fills the hole in the case, with its square window.
  const face = new THREE.Shape().absarc(0, 0, 18.7, 0, Math.PI * 2, false)
  face.holes.push(rect(27, 20, 0.8))
  p.add(extrude(face, 5, 0.5), black, [0, 0, 25.6], g)

  // Flange under the case with four mounting holes.
  const flange = rect(41, 48, 4)
  flange.holes.push(rect(30, 24, 1))
  for (const x of [-17.5, 17.5]) for (const y of [-21, 21]) flange.holes.push(circle(x, y, 1.3))
  p.add(extrude(flange, 2), black, [0, 0, 25.4], g)
  for (const x of [-17.5, 17.5]) for (const y of [-21, 21]) {
    p.rod("z", 2.2, 1.1, [x, y, 30.5], black, g, 20)
    p.rod("z", 1.1, 9, [x, y, 26], black, g, 12)
    p.box([2.4, 0.5, 0.1], [x, y, 31.06], p.mat("#060707"), 0, g)
    p.box([0.5, 2.4, 0.1], [x, y, 31.06], p.mat("#060707"), 0, g)
  }

  // Body: an open frame around the moving parts.
  const frame = rect(36, 36, 3)
  frame.holes.push(rect(30, 30, 2))
  p.add(extrude(frame, 19, 0.4), black, [0, 0, 6.4], g)
  const back = rect(35, 35, 3)
  back.holes.push(rect(24, 21, 5))
  p.add(extrude(back, 2), satin, [0, 0, 4.8], g)
  for (const x of [-14.6, 14.6]) for (const y of [-14.6, 14.6]) {
    p.rod("z", 2.7, 1.4, [x, y, 4.2], p.mat("#c9ccca", steel), g, 20)
    p.box([3.4, 0.6, 0.2], [x, y, 3.5], p.mat("#3a3d3d"), 0, g)
    p.box([0.6, 3.4, 0.2], [x, y, 3.5], p.mat("#3a3d3d"), 0, g)
  }

  // One potentiometer per axis.
  const teal = p.mat("#1d8a7c")
  p.box([4, 10, 10], [side * 20, 0, PIVOT - 1], teal, 0.4, g)
  p.rod("x", 3.4, 1.2, [side * 22.4, 0, PIVOT - 1], p.mat("#c9ccca", steel), g)
  for (const y of [-2.5, 0, 2.5]) p.box([0.5, 0.9, 5], [side * 21.4, y, 8], p.mat("#d9b45a", gold), 0, g)
  p.box([10, 4, 10], [0, -19, PIVOT - 1.5], teal, 0.4, g)
  p.rod("y", 3.4, 1.2, [0, -21.4, PIVOT - 1.5], p.mat("#c9ccca", steel), g)
  // Spring strip that self-centres the axis.
  p.box([3.5, 30, 0.6], [-side * 9, 0, 4.2], p.mat("#c9ccca", steel), 0, g)

  // The outer drum tips forward and back, the inner one left and right.
  const yoke = new THREE.Group()
  yoke.position.z = PIVOT
  g.add(yoke)
  const R = 11.6
  for (const x of [-10.2, 10.2]) p.rod("x", R, 6, [x, 0, 0], satin, yoke, 48)
  p.rod("x", 2, 34, [0, 0, 0], black, yoke, 16)
  const slot = 0.62 // half-width of the opening, in radians
  const shell: THREE.BufferGeometry[] = []
  for (const start of [slot, -slot - 1.35]) {
    // Measured from +z around the x axis.
    const ring = new THREE.Shape()
    ring.absarc(0, 0, R, start, start + 1.35, false)
    ring.absarc(0, 0, R - 2, start + 1.35, start, true)
    shell.push(new THREE.ExtrudeGeometry(ring, { depth: 14.6, bevelEnabled: false, curveSegments: 20 }).toNonIndexed())
  }
  const arcs = mergeGeometries(shell)!
  // Shape x becomes z, and the extrusion runs along x.
  arcs.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)).setPosition(7.3, 0, 0))
  p.add(arcs, satin, [0, 0, 0], yoke)

  const arm = new THREE.Group()
  yoke.add(arm)
  p.rod("y", 9.2, 10.5, [0, 0, 0], black, arm, 48)
  p.rod("z", [2.9, 1.7], 16, [0, 0, 14], black, arm, 24)
  p.rod("z", 1.5, 6, [0, 0, 23], black, arm, 16)
  const knob = p.mat("#d9dddd", { metalness: 0.92, roughness: 0.25 })
  const ridges = new THREE.Shape()
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2, r = i % 2 ? 3.35 : 3.7
    if (i) ridges.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    else ridges.moveTo(r, 0)
  }
  for (const z of [22.5, 25.3, 28.1]) p.add(extrude(ridges, 2.3), knob, [0, 0, z], arm)
  p.rod("z", 3.1, 9.5, [0, 0, 27], knob, arm)
  const crown = new THREE.Shape()
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2, r = 3.05 + 0.6 * Math.cos(a * 10)
    if (i) crown.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    else crown.moveTo(r, 0)
  }
  p.add(extrude(crown, 1.6), knob, [0, 0, 31.2], arm)

  // The left stick is the throttle: it stays where you leave it.
  const throttle = side < 0
  return { x: 0, y: throttle ? -0.85 : 0, tx: 0, ty: throttle ? -0.85 : 0, springY: !throttle, yoke, arm }
}

function esp32() {
  const p = new Part("esp32", [0, 0, 16])
  const pcb = p.mat("#15181a", { roughness: 0.45 })
  p.box([28, 57, 1.6], [0, 8.6, 25.7], pcb)
  const holes: [number, number][] = []
  for (let i = 0; i < 22; i++) for (const x of [-12.7, 12.7]) holes.push([x, -18 + i * 2.54])
  pads(p, holes, 25.7, 1.6)

  // Radio module, metal lid facing the bottom of the case.
  p.box([18, 25.5, 0.9], [0, -13.4, 24.4], p.mat("#101314"))
  p.box([15.8, 17.6, 2.3], [0, -10.4, 22.9], p.mat("#c9cccb", steel), 0.3)
  const lid = print(15.8, 17.6, "#c4c8c7", (c) => {
    c.fillStyle = "#34393a"
    c.font = font(1.7, 700)
    c.fillText("ESP32-S3", 7.9, 6.6)
    c.font = font(1.3)
    c.fillText("N16R8", 7.9, 8.9)
    c.fillText("Wi-Fi + Bluetooth", 7.9, 11.2)
  })
  label(p, lid, 15.2, 17, [0, -10.4, 21.73], "#ffffff", { metalness: 0.7, roughness: 0.38 })
  const antenna = p.mat("#c79c4b", gold)
  for (let i = 0; i < 7; i++) p.box([0.6, 4, 0.12], [-6 + i * 2, -22.8, 23.9], antenna)
  for (let i = 0; i < 6; i++) p.box([2.6, 0.6, 0.12], [-5 + i * 2, i % 2 ? -21.1 : -24.5, 23.9], antenna)

  usbC(p, -6.4, 38, 23.3)
  usbC(p, 6.4, 38, 23.3)
  gullwing(p, 4.4, 4.4, 1.2, [-3.5, 17, 24.2], 3, "x")
  gullwing(p, 3.6, 6.4, 1.6, [5.5, 9, 24.1], 2, "x")
  for (const x of [-7.5, 7.5]) {
    p.box([3.8, 3.8, 1.6], [x, 25, 24.1], p.mat("#c9ccca", steel), 0.2)
    p.rod("z", 1.1, 0.9, [x, 25, 23], p.mat("#17191a"), undefined, 20)
  }
  p.box([3, 3, 1], [0, 5.5, 24.4], p.mat("#e9eeec", { roughness: 0.3 }), 0.2)
  chips(p, [[-7, 12, 1], [-9, 12, 1], [0, 12], [0, 21.5], [-8, 6], [-8, 8], [9, 14.5, 1], [2.5, 25, 1], [-2.5, 25, 1]], 24.5)
  return p
}

/** Flat printed label on the underside of something. */
function label(p: Part, map: THREE.Texture, w: number, h: number, at: V3, color = "#ffffff", look: Look = {}) {
  // Turned to face down, still reading upright with the USB end at the top.
  const m = p.add(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), p.mat(color, { map, ...look }), at)
  m.castShadow = false
  return m
}

function charger() {
  const p = new Part("charger", [0, 0, -6])
  const black = p.mat("#1a1c1d", { roughness: 0.65 })
  // Printed bracket that clamps the boards, screwed down beside the gimbals.
  p.box([27, 27, 1.6], [0, 21, 20.3], black, 0.5)
  p.box([53, 7.5, 2], [0, 21, 20.3], black, 0.6)
  for (const x of [-26.5, 26.5]) {
    p.rod("z", 4.2, 2, [x, 21, 20.3], black)
    p.rod("z", 2.2, 1.2, [x, 21, 18.8], p.mat("#2b2e2f"), undefined, 20)
  }

  p.box([17.4, 28, 1.4], [0, 20.5, 18.7], p.mat("#1267a8", { roughness: 0.4 }))
  const silk = print(17.4, 28, "#1267a8", (c) => {
    c.strokeStyle = c.fillStyle = "#eaf4fa"
    c.lineWidth = 0.18
    c.font = font(1.25, 700)
    c.fillText("OUT-", 2.6, 24.3)
    c.fillText("B-", 6.7, 24.3)
    c.fillText("B+", 10.7, 24.3)
    c.fillText("OUT+", 14.8, 24.3)
    c.font = font(1.5, 700)
    c.save()
    c.translate(16.3, 13)
    c.rotate(Math.PI / 2)
    c.fillText("4056 charger", 0, 0)
    c.restore()
    c.strokeRect(5, 9.3, 7.4, 5.6)
    c.strokeRect(3.3, 16.7, 6.6, 4.6)
  })
  label(p, silk, 17.4, 28, [0, 20.5, 17.98], "#ffffff", { roughness: 0.4 })
  usbC(p, 0, 37.6, 16.3)
  gullwing(p, 5, 3.9, 1.4, [0, 22.3, 17.2], 4, "y")
  gullwing(p, 4.4, 3, 1, [2.1, 15.5, 17.4], 4, "y")
  gullwing(p, 1.7, 2.9, 1.1, [-3.7, 15.5, 17.4], 3, "x")
  chips(p, [[6.2, 24, 1], [6.2, 20, 1], [-5.6, 24, 1], [-5.6, 20, 1], [-6, 28], [6, 28]], 17.6)
  p.box([1.6, 0.9, 0.7], [-6.6, 31, 17.6], p.mat("#d9443a"))
  p.box([1.6, 0.9, 0.7], [-6.6, 32.8, 17.6], p.mat("#4aa3e0"))
  pads(p, [[-7, 8], [-2, 8], [2, 8], [7, 8], [-7.2, 33], [7.2, 33]], 18.7, 1.4, 0.95)
  return p
}

function battery() {
  const p = new Part("battery", [0, 0, -14])
  const [x, y, z] = [26.5, -45, 18.1]
  const wrap = p.mat("#1573d1", { roughness: 0.35 })
  p.rod("x", 9.2, 63.6, [x, y, z], wrap, undefined, 64)
  for (const s of [-1, 1]) {
    p.add(new THREE.TorusGeometry(8.5, 0.7, 12, 64).rotateY(Math.PI / 2), wrap, [x + s * 31.8, y, z])
    p.rod("x", 8.3, 0.4, [x + s * 32, y, z], p.mat("#c9ccca", steel), undefined, 48)
  }
  p.rod("x", 3.1, 1.6, [x + 33, y, z], p.mat("#c9ccca", steel))
  p.rod("x", 5.6, 0.5, [x + 32.2, y, z], p.mat("#e9eeec"))
  // Contacts at both ends of the printed cradle.
  p.box([0.5, 9, 10], [61.8, y, z], p.mat("#d5d8d8", steel))
  p.box([0.5, 9, 10], [-8.8, y, z], p.mat("#d5d8d8", steel))
  const spring = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * Math.PI * 8
    return new THREE.Vector3(-8.5 + (i / 48) * 2.8, y + Math.cos(a) * 3, z + Math.sin(a) * 3)
  }))
  p.add(new THREE.TubeGeometry(spring, 120, 0.4, 8), p.mat("#c9ccca", steel))
  const text = print(40, 7, "#1573d1", (c) => {
    c.fillStyle = "#eaf4fa"
    c.font = font(4, 700)
    c.fillText("18650  Li-ion", 20, 3.6)
  })
  // Curved label facing the bottom of the case.
  const curve = 7 / 9.24
  const geo = new THREE.CylinderGeometry(9.24, 9.24, 40, 24, 1, true, -curve / 2, curve)
  // Cylinder's label faces +z with its text along +x; turn it over to face down.
  geo.rotateZ(Math.PI / 2)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i))
  geo.rotateY(Math.PI)
  p.add(geo, p.mat("#ffffff", { map: text, roughness: 0.35 }), [x, y, z])
  return p
}

function regulator() {
  const p = new Part("regulator", [0, 0, -8])
  // Stands on its long edge between the right-hand gimbal and the toggles.
  const g = new THREE.Group()
  g.position.set(-50, -31.5, 17)
  g.rotation.x = -Math.PI / 2
  p.group.add(g)
  p.box([32, 17, 1.4], [0, 0, 0], p.mat("#14508f", { roughness: 0.4 }), 0, g)
  const silk = print(32, 17, "#14508f", (c) => {
    c.fillStyle = "#eaf4fa"
    c.font = font(1.8, 700)
    // The board stands upside down, so its printing is turned to stay readable.
    c.translate(32, 17)
    c.rotate(Math.PI)
    c.fillText("IN-", 2.6, 5)
    c.fillText("IN+", 2.6, 12)
    c.fillText("GND", 29.2, 5)
    c.fillText("3V3", 29.2, 12)
  })
  const top = p.add(new THREE.PlaneGeometry(32, 17), p.mat("#ffffff", { map: silk, roughness: 0.4 }), [0, 0, 0.73], g)
  top.castShadow = false
  p.box([9.6, 9.6, 4.4], [-1, 0, 3], p.mat("#55595a", { roughness: 0.45, metalness: 0.3 }), 0.9, g)
  p.box([4, 5, 1.5], [7.6, 1, 1.5], p.mat("#17191a", { roughness: 0.5 }), 0.15, g)
  for (const y of [-0.6, 0.8, 2.2]) for (const x of [5.1, 10.1]) p.box([1, 0.45, 0.3], [x, y, 0.95], p.mat("#c9ccca", steel), 0, g)
  const cap = p.mat("#b59a76"), end = p.mat("#c9ccca", steel)
  for (const [x, y] of [[-9, 4], [-9, 0], [-9, -4], [7.6, -5], [10.6, -5.8]] as const) {
    p.box([2.8, 2, 1.5], [x, y, 1.5], end, 0, g)
    p.box([1.8, 2.05, 1.55], [x, y, 1.5], cap, 0, g)
  }
  for (const x of [-13.4, 13.4]) for (const y of [-6, 1]) p.rod("z", 1.1, 1.6, [x, y, 0], p.mat("#d9b45a", gold), g, 16)
  return p
}

function keys() {
  const p = new Part("keys", [0, 30, 95])
  const pink = p.mat("#e58fcb", { roughness: 0.45 }), lilac = p.mat("#f2c6e6", { roughness: 0.4 })
  // Keycap: four-sided taper, wide at the case and narrow at the fingertip.
  const cap = new THREE.CylinderGeometry(12.2 / Math.SQRT2, 18 / Math.SQRT2, 9, 4, 1).rotateY(Math.PI / 4).toNonIndexed()
  cap.computeVertexNormals()
  for (const x of [-59.67, 57.97]) {
    const z = 10.5
    p.box([13.8, 6.5, 13.8], [x, 36.8, z], pink, 0.6)
    p.box([15.6, 1.2, 15.6], [x, 40.6, z], pink, 0.4)
    const upper = new THREE.CylinderGeometry(10.6 / Math.SQRT2, 14 / Math.SQRT2, 5.4, 4, 1).rotateY(Math.PI / 4).toNonIndexed()
    upper.computeVertexNormals()
    p.add(upper, lilac, [x, 43.8, z])
    p.box([4.1, 5, 1.3], [x, 48, z], pink)
    p.box([1.3, 5, 4.1], [x, 48, z], pink)
    p.rod("y", 2, 3, [x, 32.4, z], pink)
    for (const dx of [-3.8, 2.5]) p.box([1.2, 3.6, 0.4], [x + dx, 32, z - 4], p.mat("#d9b45a", gold))
    p.add(cap, p.mat("#eef0ee", { roughness: 0.35, transparent: true, opacity: 0.88 }), [x, 52, z])
  }
  return p
}

function toggles() {
  const p = new Part("toggles", [0, -26, 95])
  const metal = p.mat("#c9ccca", steel)
  for (const [x, w, rows, up] of [[-22.27, 7.9, [0], 1], [-40.27, 11.4, [-2.4, 2.4], -1]] as const) {
    const z = 15.43
    p.box([w, 10, 13], [x, -46.4, z], p.mat(rows.length > 1 ? "#1668b8" : "#21a5cf", { roughness: 0.4 }), 0.4)
    p.box([w + 0.2, 0.7, 13.2], [x, -51.2, z], metal)
    p.rod("y", 2.75, 7, [x, -54.6, z], metal)
    p.rod("y", 4.4, 1.6, [x, -57.8, z], metal, undefined, 6)
    for (const dx of rows) for (const dz of [-4.7, 0, 4.7]) p.box([2, 4, 0.7], [x + dx, -39.8, z + dz], metal)
    const lever = new THREE.Group()
    lever.position.set(x, -57.5, z)
    lever.rotation.x = up * 0.2
    p.group.add(lever)
    p.rod("y", [1.5, 1], 11, [0, -5.5, 0], metal, lever, 20)
    p.add(new THREE.SphereGeometry(1.5, 20, 14), metal, [0, -11, 0], lever)
  }
  return p
}

function screws() {
  const p = new Part("case", [0, 0, 120])
  const metal = p.mat("#d5d8d8", steel)
  for (const x of [-73.5, 73.5]) for (const y of [-49.5, 32.5]) {
    p.rod("z", [3, 2.6], 2, [x, y, 28], metal, undefined, 28)
    p.rod("z", 1.5, 38, [x, y, 8], metal, undefined, 16)
    p.box([3.2, 0.6, 0.2], [x, y, 29], p.mat("#3a3d3d"))
    p.box([0.6, 3.2, 0.2], [x, y, 29], p.mat("#3a3d3d"))
  }
  return p
}

/** Hand-routed to follow the inside photo. Only shown while the controller is together. */
function wires() {
  const p = new Part(null, [0, 0, 0])
  const run = (color: string, points: V3[], r = 0.65) => {
    const curve = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)), false, "centripetal")
    p.add(new THREE.TubeGeometry(curve, 72, r, 8), p.mat(color, { roughness: 0.45 }))
  }
  const red = "#d8301f", black = "#1c1e1f", yellow = "#e8b90c", white = "#e8ebe9", orange = "#ee6a17"
  // Cell to charger, charger to regulator by way of a toggle.
  run(red, [[62, -42, 12], [55, -30, 3], [30, -26, 2], [8, -14, 9], [2, 0, 12], [-2, 8, 17.4]], 0.9)
  run(black, [[-9, -42, 12], [-8, -32, 8], [2, -20, 10], [5, -4, 12], [2, 8, 17.4]], 0.9)
  run(red, [[-7, 8, 17.4], [-10, -2, 11], [-17, -20, 6], [-20, -34, 9], [-22, -39, 10.7]])
  run(orange, [[-22, -39, 15.4], [-25, -30, 8], [-30, -28, 9], [-36.6, -31, 16]])
  run(black, [[7, 8, 17.4], [0, 0, 10], [-18, -14, 4], [-32, -26, 6], [-36.6, -31, 23]])
  run(orange, [[-63.4, -31, 16], [-68, -24, 10], [-58, -27, 5], [-34, -27, 4], [-18, -18, 14], [-12.7, -10.4, 24.6]])
  // Gimbal signals to the ESP32-S3's two rows of pins.
  run(yellow, [[66, -2.5, 6], [70, -10, 3], [52, -20, 1.5], [28, -18, 5], [16, -8, 16], [12.7, -2.8, 24.6]])
  run(red, [[66, 0, 6], [58, 7, 1.5], [44, 3, 1], [27, -12, 6], [17, -14, 17], [12.7, -12.9, 24.6]])
  run(white, [[44, -21, 11], [38, -8, 1], [46, 8, 0], [36, 9, 1], [24, -10, 7], [12.7, -7.9, 24.6]])
  run(yellow, [[-66, -2.5, 6], [-60, 10, 1.5], [-42, 14, 2], [-24, 9, 9], [-16, 4, 18], [-12.7, 2.3, 24.6]])
  run(red, [[-66, 0, 6], [-55, 4, 1], [-38, 9, 0.5], [-24, 1, 7], [-16, -4, 18], [-12.7, -5.3, 24.6]])
  run(white, [[-44, -21, 11], [-46, -4, 1], [-36, 14, 2], [-24, 13, 9], [-16, 9, 18], [-12.7, 7.4, 24.6]])
  // Shoulder buttons.
  run(black, [[60.5, 30, 6.5], [58, 23, 4], [40, 29, 9], [24, 33, 11], [16, 20, 17], [12.7, 15, 24.6]])
  run(black, [[54.2, 30, 6.5], [50, 25, 6], [36, 27, 8], [22, 24, 12], [16, 14, 18], [12.7, 9.9, 24.6]])
  run(black, [[-57.2, 30, 6.5], [-56, 23, 4], [-40, 29, 9], [-24, 33, 11], [-16, 20, 17], [-12.7, 15, 24.6]])
  run(black, [[-63.5, 30, 6.5], [-64, 23, 3], [-44, 25, 6], [-24, 26, 11], [-16, 17, 18], [-12.7, 12.5, 24.6]])
  // Toggle signals.
  run(black, [[-42.7, -38, 15.4], [-38, -34, 6], [-26, -24, 4], [-17, -10, 15], [-12.7, 0, 24.6]])
  return p
}

export function buildController(caseModel: THREE.Object3D) {
  const shell = (name: string, away: V3) => {
    const p = new Part("case", away)
    const m = caseModel.getObjectByName(name) as THREE.Mesh
    m.material = p.mat("#ffffff", { roughness: 0.55 })
    m.castShadow = m.receiveShadow = true
    p.group.add(m)
    return p
  }
  const top = shell("top", [0, 0, 95])
  const bottom = shell("bottom", [0, 0, -46])
  const gimbals = new Part("gimbals", [0, 0, 40])
  const sticks = [gimbal(gimbals, -1), gimbal(gimbals, 1)]
  const loom = wires()
  const all = [top, bottom, gimbals, esp32(), charger(), battery(), regulator(), keys(), toggles(), screws(), loom]
  return { all, top, bottom, gimbals, sticks, loom }
}
