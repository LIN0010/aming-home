import { frameSofaTV } from './tvProjection'
import { aquarium, display, observe } from './aquarium'
import { swim } from './fish'
import { railway } from './railway'
import { fixed, doors, spawn, elevation } from './plan'
import { joinery, fridgeDoor, updateDoors, currentDoors } from './doors'
import { setupTV } from './tv'
import './living'
import './stairs'
import './kitchen'
import './bath'
import { advance, safeSwing } from './navigation'
import * as T from 'three'
import { room, batch, targets, shade, furnishings } from './model'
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
import { poses, transition, landing, nearbyPose } from './rest'
import { state, bind, interact, labels, toast } from './interactions'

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
  fridgeDoor,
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
const updateTank = aquarium(scene)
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
let resting, motion, offer, tvControl
const pointers = new Map(),
  keys = new Set()
const stick = document.querySelector('#stick'),
  axis = new T.Vector2()
let finger
function releaseControls() {
  keys.clear()
  pointers.clear()
  finger = null
  axis.set(0, 0)
  stick.firstChild.style.transform = ''
}
function clearPose() {
  resting = motion = offer = null
  document.body.classList.remove('resting')
  releaseControls()
}
function reset() {
  tvControl?.off()
  clearPose()
  dirty = true
  az = 0.29
  el = 0.902
  zoom = 1
  yaw = 0.52
  pitch = -0.231
  eyes.position.set(spawn.x, 1.514, spawn.z)
}
function lighting() {
  dirty = true
  const showFigure = !!state.pose && resting !== poses.chair
  if (figure.visible !== showFigure) renderer.shadowMap.needsUpdate = true
  figure.visible = showFigure
  patch.visible = !state.night && !state.rain
  const { rain, night, lamp, radio } = state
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
  reset()
  lighting()
  renderer.shadowMap.needsUpdate = true
}
const switchView = bind(
  mode,
  () => {
    reset()
    lighting()
  },
  lighting,
  (id) => camera === model || safeSwing(id, eyes.position),
)

const dialog = document.querySelector('dialog')
const tvDialog = document.querySelector('#tvDialog')
tvControl = setupTV({
  obstacles: [partitions, joinery, ...Object.values(furnishings)],
  faceTV: () => {
    if (resting?.item === 'sofa' && !motion) {
      yaw = resting.yaw
      pitch = resting.pitch
    }
  },
  onSofa: () => (resting?.item === 'sofa' ? resting : null),
  sit: () => {
    if (resting) switchView(true)
    enterPose(poses.sofaLeft)
  },
  power: (on) => {
    if (state.tv !== on) interact('tv')
  },
  redraw: () => {
    dirty = true
  },
  release: releaseControls,
})
function activate(id) {
  if (id === 'aquarium') {
    releaseControls()
    observe(state.night)
    return
  }
  if (id === 'tv') {
    if (!motion) tvControl.open()
  } else interact(id)
}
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
    if (motion || tvControl.expanded) return
    yaw -= dx * 0.005
    pitch = clamp(
      pitch - dy * 0.005,
      resting?.min ?? -1.43,
      resting?.max ?? 1.43,
    )
    if (resting)
      yaw = clamp(yaw, resting.yaw - resting.limit, resting.yaw + resting.limit)
  }
}
const ray = new T.Raycaster()
canvas.onpointerup = (e) => {
  if (!pointers.delete(e.pointerId) || moved || motion) return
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
  if (camera === model) {
    const items = [...new Set(Object.values(poses).map((p) => p.item))]
    for (const item of items) {
      const hit = ray
        .intersectObject(furnishings[item], true)
        .find((h) => !h.object.material.transparent)
      if (!hit) continue
      const pose =
        item === 'sofa'
          ? hit.point.z < furnishings.sofa.position.z
            ? poses.sofaLeft
            : poses.sofaRight
          : poses[item]
      hits.push([hit.distance, pose])
    }
  }
  const chosen = hits.sort((a, b) => a[0] - b[0])[0]?.[1]
  if (typeof chosen === 'string') activate(chosen)
  else if (chosen) enterPose(chosen)
}
canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
canvas.onwheel = (e) => {
  dirty = true
  if (camera === model)
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.57, 2.52)
}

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
  if (display.open || tvDialog.open || dialog.open) return
  if (tvControl.expanded) {
    if (e.code === 'Escape') tvControl.roomView()
    return
  }
  move()
  if (e.code === 'KeyE' && !e.repeat && !dialog.open && camera === eyes)
    useAction()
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
  if (
    camera !== eyes ||
    display.open ||
    dialog.open ||
    tvDialog.open ||
    resting ||
    tvControl.expanded
  )
    return
  const side = axis.x + keys.has('KeyD') - keys.has('KeyA')
  const forward = keys.has('KeyW') - keys.has('KeyS') - axis.y
  if (
    advance(eyes.position, fixed, yaw, side, forward, seconds, currentDoors())
  ) {
    eyes.position.y = 1.514 + elevation(eyes.position.x, eyes.position.z)
    dirty = true
  }
}
function startMotion(to, leaving) {
  doorAction.hidden = true
  releaseControls()
  const { x, y, z } = eyes.position
  motion = {
    from: { x, y, z, yaw, pitch },
    to,
    leaving,
    start: performance.now(),
  }
  dirty = true
}
function enterPose(pose) {
  if (resting) return
  if (camera === model) {
    const start = landing(pose, currentDoors())
    if (!start) return
    switchView(true)
    eyes.position.set(start.x, start.y, start.z)
    yaw = start.yaw
    pitch = start.pitch
  }
  resting = pose
  document.body.classList.add('resting')
  lighting()
  startMotion(pose, false)
}
function useAction() {
  if (motion) return
  if (resting) {
    const end = landing(resting, currentDoors())
    if (!end) return toast('請先讓出起身空間，或按 ↺ 回玄關')
    if (tvControl.active && resting.item === 'sofa') {
      // Stand facing the same direction, without losing the current broadcast.
      end.yaw = yaw
      end.pitch = pitch
      tvControl.roomView()
    }
    startMotion(end, true)
  } else if (nearby) activate(nearby)
  else if (offer && offer === nearbyPose(eyes.position, yaw, currentDoors()))
    enterPose(offer)
}
function animateRest(now) {
  if (!motion) return
  const t = clamp((now - motion.start) / 650, 0, 1)
  const view = transition(motion.from, motion.to, t)
  eyes.position.set(view.x, view.y, view.z)
  yaw = view.yaw
  pitch = view.pitch
  dirty = true
  if (t < 1) return
  // Normalize after taking the shortest turn across the +/- pi boundary.
  yaw = motion.to.yaw
  if (motion.leaving) {
    clearPose()
    lighting()
  }
  motion = null
}

let nearby
const point = new T.Vector3()
for (let [id, t] of Object.entries(targets)) {
  const b = (t.button = document.createElement('button'))
  b.className = doors[id] ? 'marker door' : 'marker'
  const label = id === 'aquarium' ? '觀察魚缸' : (doors[id]?.name ?? labels[id])
  b.innerHTML = '<span>' + label + '</span>'
  b.setAttribute('aria-label', label)
  b.onclick = () => activate(id)
  document.querySelector('#markers').append(b)
  t.anchor.getWorldPosition((t.position = new T.Vector3()))
}
const doorAction = document.querySelector('#doorAction')
doorAction.onclick = useAction
// Complete a tap on release, without waiting for a synthetic mouse click.
doorAction.addEventListener(
  'touchend',
  (event) => {
    if (!event.cancelable || event.changedTouches.length !== 1) return
    event.preventDefault()
    const { clientX, clientY } = event.changedTouches[0]
    if (document.elementFromPoint(clientX, clientY) === doorAction) useAction()
  },
  { passive: false },
)
const restMarkers = Object.values(poses).map((pose) => {
  const button = document.createElement('button')
  button.className = 'marker rest'
  button.setAttribute('aria-label', pose.name + '・' + pose.action)
  button.innerHTML = '<span>' + pose.name + '・' + pose.action + '</span>'
  button.onclick = () => enterPose(pose)
  document.querySelector('#markers').append(button)
  return { button, pose }
})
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
        (id !== 'fridgeDoor' || eyes.position.x > door.x) &&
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
      if (id === 'fridgeDoor' && (p.x <= doors.fridgeDoor.x || p.z < 3.1))
        hide = true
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
    if (id === 'tv' && tvControl.active) hide = true
    if (id === 'aquarium' && camera === eyes && distance < 1.65 && !hide)
      nearby = id
    button.hidden = hide
    if (!hide)
      button.style.transform =
        'translate(' +
        ((point.x + 1) * innerWidth) / 2 +
        'px,' +
        ((1 - point.y) * innerHeight) / 2 +
        'px)'
  }
  for (const { button, pose } of restMarkers) {
    point.set(...pose.marker).project(camera)
    button.hidden =
      camera !== model || Math.abs(point.x) > 1 || Math.abs(point.y) > 1
    if (!button.hidden)
      button.style.transform =
        'translate(' +
        ((point.x + 1) * innerWidth) / 2 +
        'px,' +
        ((1 - point.y) * innerHeight) / 2 +
        'px)'
  }
  offer =
    camera === eyes && !resting && !nearby
      ? nearbyPose(eyes.position, yaw, currentDoors())
      : null
  doorAction.hidden = !!motion || !(resting || offer || nearby)
  if (doorAction.hidden) return
  let label
  if (resting) label = resting.leave
  else if (offer)
    label = offer.action === '坐下' ? '坐下 · ' + offer.name : offer.action
  else if (nearby === 'aquarium') label = '觀察魚缸'
  else label = (state.doors[nearby] ? '關閉' : '打開') + doors[nearby].name
  if (doorAction.textContent !== label) doorAction.textContent = label
}

let last = 0
let lastTank = -100
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
  if (display.open) {
    last = now
    swim(dt)
    dirty = true
    return
  }
  const walk = camera === eyes
  const doorsMoved = updateDoors(
    state,
    walk ? eyes.position : null,
    Math.min(0.25, (now - last) / 1000),
  )
  if (doorsMoved) {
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
    animateRest(now)
    frameSofaTV(
      eyes,
      innerWidth,
      innerHeight,
      tvControl.active && resting?.item === 'sofa' && !motion,
    )
    eyes.rotation.set(pitch, yaw, 0, 'YXZ')
  }

  if (
    dirty ||
    ((!walk || !targets.aquarium.button.hidden) &&
      now - lastTank >= (walk ? 42 : 100))
  ) {
    updateTank(
      Math.min(0.2, (now - lastTank) / 1000),
      state.night,
      walk ? eyes.position : null,
    )
    lastTank = now
    dirty = true
  }
  if (!animateSky(now / 1000, state.rain) && !dirty) return
  dirty = false
  cutaway(walk, az, el)
  renderer.render(scene, camera)
  renderMarkers()
  tvControl.render(camera, !!motion, doorsMoved)
}
frame(0)
document.querySelector('#loading').hidden = true
renderer.setAnimationLoop(frame)
canvas.addEventListener('webglcontextlost', () => {
  tvControl.off()
  const layer = document.querySelector('#loading')
  layer.hidden = false
  layer.innerHTML =
    '畫面中斷，請重新載入。<button onclick="location.reload()">重新載入</button>'
})
