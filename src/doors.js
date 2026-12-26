import * as T from 'three'
import { box, ball, group, wood, brass, walnut, oak, target } from './model'
import { doorIds, doors, panel, walls } from './plan'
import { touches } from './navigation'

export const joinery = new T.Group()
// Appliance doors keep their full height in the miniature cutaway.
export const fridgeDoor = new T.Group()
fridgeDoor.name = doors.fridgeDoor.name
const panes = { fridgeDoor },
  amount = {}
const glass = new T.MeshPhongMaterial({
  color: 0x9de4ef,
  transparent: true,
  opacity: 0.25,
  depthWrite: false,
  shininess: 80,
})
function framed(g, width, h, kind) {
  const woodDoor = kind === 'bedroom',
    frosted = kind === 'bathroom'
  const trim = wood(woodDoor ? walnut : oak)
  box(
    g,
    woodDoor ? wood(0xae6c3e) : frosted ? 0xc8e0cf : glass,
    width / 2,
    h / 2,
    0,
    width - 0.036,
    h - 0.05,
    0.025,
  )
  for (const x of [0.021, width - 0.021])
    box(g, trim, x, h / 2, 0, 0.042, h, 0.052, 0.005)
  for (const y of [0.044, h - 0.044])
    box(g, trim, width / 2, y, 0, width, 0.083, 0.05)
  if (woodDoor) {
    for (const s of [-1, 1]) {
      for (const y of [0.55, 1.56])
        box(
          g,
          wood(oak),
          width / 2,
          y,
          s * 0.018,
          width - 0.19,
          0.82,
          0.017,
          0.009,
        )
      ball(g, brass, width - 0.115, 1, s * 0.053, 0.042, 0.042, 0.04)
    }
  } else {
    for (const y of frosted ? [0.5, 1, 1.5] : [0.78])
      box(g, trim, width / 2, y, 0, width, 0.027, 0.047)
    if (kind)
      for (const s of [-1, 1])
        box(g, brass, width - 0.087, 1, s * 0.023, 0.026, 0.29, 0.019, 0.007)
  }
}
for (const id of doorIds) {
  if (id === 'fridgeDoor') continue
  const g = (panes[id] = group(joinery, doors[id].name))
  const w = doors[id].length
  framed(g, w, id === 'balcony' ? 2.29 : id === 'shower' ? 1.99 : 2.115, id)
  target(id, g, w - 0.13, 1.11, 0)
}
for (const id of ['balconyGlass', 'showerGlass']) {
  const [x, z, w] = walls[id]
  framed(
    group(joinery, '固定玻璃', x - w / 2, 0, z),
    w,
    id === 'balconyGlass' ? 2.29 : 1.99,
  )
}
export function updateDoors(state, player, dt) {
  let changed = false
  for (const id of doorIds) {
    const goal = Number(!!state.doors[id])
    const old = amount[id] ?? goal
    let t = old
    const end =
      old + Math.sign(goal - old) * Math.min(Math.abs(goal - old), dt * 3.1)
    while (Math.abs(end - t) > 1e-6) {
      const next = t + Math.sign(end - t) * Math.min(0.025, Math.abs(end - t))
      if (player && touches(player, panel(id, next))) break
      t = next
    }
    const leaf = panel(id, t)
    if (amount[id] !== t) changed = true
    amount[id] = t
    const g = panes[id]
    g.position.set(leaf.x, 0, leaf.z)
    g.rotation.y = leaf.angle
  }
  return changed
}
export function currentDoors() {
  return doorIds.map((id) => panel(id, amount[id] ?? 0))
}
