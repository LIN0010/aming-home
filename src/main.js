import { railway } from './railway'
import { fixed, doors, spawn, elevation } from './plan'
import { joinery, updateDoors, currentDoors } from './doors'
import { television } from './living'
import './stairs'
import './kitchen'
import './bath'
import { advance, safeSwing } from './navigation'
import * as T from 'three'
import { room, batch, targets, shade } from './model'
import {
  interior,
  north,
  south,
  east,
  west,
  partitions,
  cutaway,
  patch,
  sky,
  animateSky,
} from './environment'
import { seatedFigure } from './pose'
import { light, bulb, dial, seat } from './furniture'
import { state, bind, interact, labels } from './interactions'

const canvas = document.querySelector('#world')
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate = false
const scene = new T.Scene()
const figure = seatedFigure(seat)
scene.add(
  railway,
  room,
  interior,
  figure,
  joinery,
  north,
  south,
  east,
  west,
  partitions,
)
for (const root of [north, south, east, west, partitions]) {
  batch(root)
  root.traverse((o) => (o.castShadow = false))
}
updateDoors(state, null, 0)
batch(room)
batch(interior)
interior.traverse((o) => (o.castShadow = false))
shade(scene, 0, -0.36, 0, 10.52, 11.35, 0.31, 0.26)
shade(scene, 0, -0.354, 0, 10.11, 10.92, 0.24, 0.12)
const sun = new T.DirectionalLight(0xffebc0, 2)
sun.position.set(6, 11, 5)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, {
  near: 0.1,
  far: 20,
  left: -7.92,
  right: 7.92,
  top: 7.92,
  bottom: -7.92,
})
sun.shadow.normalBias = 0.014
sun.shadow.bias = -0.00015
sun.shadow.radius = 4
const hemi = new T.HemisphereLight(0xfff4e2, 0xf4c89d, 1.8)
const bounce = new T.PointLight(0xffdf9e, 3, 5)
bounce.position.set(0.95, 2.33, -3.42)
const domestic = new T.PointLight(0xffcd88, 2, 5)
domestic.position.set(0.63, 2.41, 1.6)
scene.add(domestic)
scene.add(sun, hemi, bounce)
const model = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 60),
  eyes = new T.PerspectiveCamera(77, 1, 0.035, 35)
let dirty = true,
  camera = model,
  az,
  el,
  zoom,
  yaw,
  pitch
function resize() {
  dirty = true
  const w = innerWidth,
    h = innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(w, h)
  eyes.aspect = w / h
  eyes.fov = w < h ? 88 : 77
  eyes.updateProjectionMatrix()
  const span = Math.max((14.75 * h) / w, 13.28 / (1 - Math.min(0.29, 121 / h)))
  model.top = span * 0.5
  model.bottom = -model.top
  model.right = ((span * w) / h) * 0.5
  model.left = -model.right
  model.setViewOffset(w, h, 0, h < 520 ? 18 : 24, w, h)
  model.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()
function reset() {
  dirty = true
  az = 0.29
  el = 0.902
  zoom = 1
  yaw = 0.52
  pitch = -0.231
  eyes.position.set(spawn.x, 1.514, spawn.z)
}
reset()
function lighting() {
  dirty = true
  if (figure.visible !== !!state.pose) renderer.shadowMap.needsUpdate = true
  figure.visible = !!state.pose
  patch.visible = !state.night && !state.rain
  const { rain, night, lamp, radio } = state
  television(state.tv)
  domestic.intensity = night ? 3.85 : 1.57
  scene.background =
    camera === eyes
      ? new T.Color(night ? 0x1d2643 : rain ? 0xb4c1c3 : 0xb3dbe9)
      : null
  hemi.color.set(night ? 0x9ca9ff : rain ? 0xdbe6fa : 0xfff8ed)
  hemi.groundColor.set(night ? 0xdb94a5 : 0xffd1ad)
  hemi.intensity = night ? 0.68 : rain ? 1.35 : 1.66
  sun.color.set(night ? 0xabbcff : rain ? 0xdfecff : 0xffebcf)
  sun.intensity = night ? 0.43 : rain ? 0.86 : 1.97
  bounce.color.set(night ? 0x818cff : rain ? 0xc1dfff : 0xffdf9e)
  bounce.intensity = night ? 1.4 : rain ? 2 : 3.4
  light.intensity = lamp ? (night ? 2.3 : 1.45) : 0
  bulb.emissive.set(lamp ? 0xff9f32 : 0)
  dial.emissive.set(radio ? 0xff5300 : 0)
  const key = String(night) + rain
  if (scene.name !== key) {
    sky(state)
    scene.name = key
  }
  document.body.classList.toggle('night', night)
}
function mode(walk) {
  camera = walk ? eyes : model
  document.body.classList.toggle('inside', walk)
  document.querySelector('#mini').classList.toggle('active', !walk)
  document.querySelector('#walk').classList.toggle('active', walk)
  railway.visible = walk
  joinery.scale.y = walk ? 1 : 0.425
  lighting()
  renderer.shadowMap.needsUpdate = true
  reset()
}
mode(false)
bind(
  mode,
  reset,
  lighting,
  (id) => camera === model || safeSwing(id, eyes.position),
)
const pointers = new Map(),
  keys = new Set()
const dialog = document.querySelector('dialog')
let pinch = 0,
  moved = false
const distance = () => {
  const [a, b] = [...pointers.values()]
  return Math.hypot(a.x - b.x, a.y - b.y)
}
const clamp = T.MathUtils.clamp
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  moved = pointers.size > 1
  if (moved) pinch = distance()
}
canvas.onpointermove = (e) => {
  const prev = pointers.get(e.pointerId)
  if (!prev) return
  let x = e.clientX,
    y = e.clientY,
    dx = x - prev.x,
    dy = y - prev.y
  if (!moved && Math.hypot(dx, dy) < 4) return
  dirty = true
  moved = true
  pointers.set(e.pointerId, { x, y })
  if (camera === model) {
    if (pointers.size > 1) {
      let d = distance()
      zoom = clamp((zoom * d) / Math.max(1, pinch), 0.57, 2.52)
      pinch = d
    } else {
      az -= dx * 0.007
      el = clamp(el + dy * 0.006, 0.1, 1.46)
    }
  } else {
    yaw -= dx * 0.005
    pitch = clamp(pitch - dy * 0.005, -1.43, 1.43)
  }
}
const ray = new T.Raycaster()
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId)
  if (moved) return
  ray.setFromCamera(
    new T.Vector2(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    ),
    camera,
  )
  let hits = []
  for (const [id, { o, button }] of Object.entries(targets)) {
    if (button.hidden) continue
    let hit = ray.intersectObject(o, true)[0]
    if (hit) hits.push([hit.distance, id])
  }
  if (hits.length) interact(hits.sort((a, b) => a[0] - b[0])[0][1])
}
canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
canvas.onwheel = (e) => {
  dirty = true
  if (camera === model)
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.57, 2.52)
}
const stick = document.querySelector('#stick'),
  axis = new T.Vector2()
let finger
stick.onpointerdown = (e) => {
  finger = e.pointerId
  stick.setPointerCapture(finger)
  stick.onpointermove(e)
}
stick.onpointermove = (e) => {
  if (e.pointerId !== finger) return
  move()
  const b = stick.getBoundingClientRect()
  axis
    .set(
      (e.clientX - b.x - b.width / 2) / 31,
      (e.clientY - b.y - b.height / 2) / 31,
    )
    .clampLength(0, 1)
  stick.firstChild.style.transform =
    'translate(' + axis.x * 29 + 'px,' + axis.y * 29 + 'px)'
}
stick.onlostpointercapture = () => {
  move()
  finger = null
  axis.set(0, 0)
  stick.firstChild.style.transform = ''
}
window.onkeydown = (e) => {
  move()
  if (
    e.code === 'KeyE' &&
    !e.repeat &&
    !dialog.open &&
    camera === eyes &&
    nearby
  )
    interact(nearby)
  keys.add(e.code)
}
window.onkeyup = (e) => {
  move()
  keys.delete(e.code)
}
window.onblur = () => keys.clear()
let lastInput = performance.now()
function move() {
  const now = performance.now(),
    seconds = Math.min(1.5, (now - lastInput) / 1000)
  lastInput = now
  if (camera !== eyes || dialog.open) return
  const side = axis.x + keys.has('KeyD') - keys.has('KeyA')
  const forward = keys.has('KeyW') - keys.has('KeyS') - axis.y
  if (
    advance(eyes.position, fixed, yaw, side, forward, seconds, currentDoors())
  ) {
    eyes.position.y = 1.514 + elevation(eyes.position.x, eyes.position.z)
    dirty = true
  }
}
let nearby
const point = new T.Vector3()
for (let [id, t] of Object.entries(targets)) {
  const b = (t.button = document.createElement('button'))
  b.className = doors[id] ? 'marker door' : 'marker'
  const label = doors[id]?.name ?? labels[id]
  b.innerHTML = '<span>' + label + '</span>'
  b.setAttribute('aria-label', label)
  b.onclick = () => interact(id)
  document.querySelector('#markers').append(b)
  t.anchor.getWorldPosition((t.position = new T.Vector3()))
}
const doorAction = document.querySelector('#doorAction')
doorAction.onclick = () => {
  if (nearby) interact(nearby)
}
function renderMarkers() {
  nearby = null
  let best = 1.14
  for (const [id, { button, position, anchor }] of Object.entries(targets)) {
    anchor.getWorldPosition(position)
    const distance = position.distanceTo(eyes.position)
    if (camera === eyes && doors[id]) {
      const door = doors[id]
      const dx =
        door.x + (door.vertical ? 0 : door.length / 2) - eyes.position.x
      const dz =
        door.z + (door.vertical ? door.length / 2 : 0) - eyes.position.z
      const range = Math.hypot(dx, dz)
      // Opposite doors share the corridor. Prefer the one in view.
      const facing = dx * Math.sin(yaw) + dz * Math.cos(yaw) <= 0.1
      const insideBath = eyes.position.x < -1 && eyes.position.z > 1.6
      if (
        (id !== 'shower' || insideBath) &&
        facing &&
        range < best &&
        eyes.position.y < 1.8 &&
        !(eyes.position.x > 3.6 && eyes.position.z < 0)
      ) {
        best = range
        nearby = id
      }
    }
    point.copy(position).project(camera)
    let hide =
      point.z > 1 ||
      point.z < -1 ||
      Math.abs(point.x) > 0.96 ||
      Math.abs(point.y) > 0.95
    if (camera === model && id === 'photo' && !west.visible) hide = true
    if (camera === eyes) {
      if (distance > (doors[id] ? 2.6 : 3.5)) hide = true
      const p = eyes.position
      const inBedroom = p.x < -1 && p.z < 0
      const inBath = p.x < -1 && p.z > 1.6
      if (
        id !== 'bedroom' &&
        inBedroom !== ['lamp', 'diary', 'photo', 'ticket'].includes(id)
      )
        hide = true
      if (id !== 'bathroom' && inBath !== (id === 'shower')) hide = true
      if (!hide && !doors[id]) {
        ray.set(p, position.clone().sub(p).normalize())
        if (ray.intersectObject(joinery, true)[0]?.distance < distance - 0.03)
          hide = true
      }
      if ((p.x > 3.6 && p.z < 0) || (p.z < -4 && p.x > -1 && id !== 'balcony'))
        hide = true
    }
    button.hidden = hide
    if (!hide)
      button.style.transform =
        'translate(' +
        ((point.x + 1) * innerWidth) / 2 +
        'px,' +
        ((1 - point.y) * innerHeight) / 2 +
        'px)'
  }
  doorAction.hidden = !nearby
  if (nearby)
    doorAction.textContent =
      (state.doors[nearby] ? '關閉' : '打開') + doors[nearby].name
}

let last = 0
function frame(now) {
  const walk = camera === eyes
  if (
    updateDoors(
      state,
      walk ? eyes.position : null,
      Math.min(0.25, (now - last) / 1000),
    )
  ) {
    renderer.shadowMap.needsUpdate = true
    dirty = true
  }
  last = now
  if (camera === model) {
    model.position.setFromSphericalCoords(14, Math.PI / 2 - el, az)
    model.position.y += 1.15
    model.position.z += 0.29
    model.lookAt(0, 1.15, 0.29)
    model.zoom = zoom
    model.updateProjectionMatrix()
  } else {
    move()
    eyes.rotation.set(pitch, yaw, 0, 'YXZ')
  }

  if (!animateSky(now / 1000, state.rain) && !dirty) return
  dirty = false
  cutaway(walk, az, el)
  renderer.render(scene, camera)
  renderMarkers()
}
frame(0)
document.querySelector('#loading').hidden = true
renderer.setAnimationLoop(frame)
canvas.addEventListener('webglcontextlost', () => {
  const layer = document.querySelector('#loading')
  layer.hidden = false
  layer.innerHTML =
    '畫面中斷，請重新載入。<button onclick="location.reload()">重新載入</button>'
})
