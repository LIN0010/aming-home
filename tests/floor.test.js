import test from 'node:test'
import assert from 'node:assert/strict'
import {
  walls,
  doors,
  doorIds,
  spawn,
  fixed,
  panel,
  furniture,
  rectangle,
  stairs,
  elevation,
} from '../src/plan.js'
import { free, advance, doorPanels, safeSwing } from '../src/navigation.js'
import { restore, saveKey } from '../src/save.js'

function trip(positions, open = {}) {
  const player = { ...spawn }
  const panels = doorPanels(open)
  assert.ok(free(player.x, player.z, fixed, panels))
  for (const [x, z] of positions) {
    const dx = x - player.x,
      dz = z - player.z
    const length = Math.hypot(dx, dz)
    advance(player, fixed, 0, dx / length, -dz / length, length / 1.73, panels)
    assert.ok(
      Math.hypot(player.x - x, player.z - z) < 1e-5,
      JSON.stringify({ player, x, z }),
    )
  }
  return player
}
test('walk from entry into living room, kitchen, bedroom, dry zone, wet zone and balcony', () => {
  const hall = [
    [3.97, 1.19],
    [2.46, 1.19],
    [2.46, 0.8],
    [-1.735, 0.8],
  ]
  trip([
    ...hall,
    [-4.14, 0.8],
    [-0.45, 0.8],
    [-0.45, 3.12],
    [0.12, 3.12],
    [0.12, 3.77],
    [3.97, 3.77],
  ])
  trip(
    [
      ...hall,
      [-1.735, -1.225],
      [-2.36, -1.225],
      [-2.36, -3.09],
      [-3.53, -3.09],
    ],
    { bedroom: 1 },
  )
  const dry = [...hall, [-1.735, 2.68]]
  trip([...dry, [-2.91, 2.68], [-4.22, 2.68]], { bathroom: 1 })
  trip([...dry, [-1.735, 4.46], [-3.56, 4.46], [-3.56, 3.5],
    [-1.735, 3.5], [-1.735, 0.8]], { bathroom: 1, shower: 1 })
  trip(
    [
      [3.97, 1.19],
      [2.46, 1.19],
      [2.46, -4.6],
      [0.92, -4.6],
    ],
    { balcony: 1 },
  )
})
test('V6 corridor, bedroom footprint and bedside aisle', () => {
  assert.ok(
    Math.abs(
      rectangle(walls.bathNorth)[2] - rectangle(walls.bedroomSouth)[3] - 1.5,
    ) < 1e-6,
  )
  assert.equal(rectangle(walls.bedroomEast)[2], -5.2)
  assert.deepEqual(furniture.bed.slice(2), [1.6, 2.1])
  assert.ok(Math.abs(rectangle(furniture.bed)[3] - rectangle(walls.bedroomSouth)[2]) < 1e-6)
  assert.ok(
    rectangle(furniture.luggage)[0] - rectangle(furniture.bed)[1] > 0.85,
  )
  for (const key of ['desk', 'bed', 'chair', 'luggage', 'shelf']) {
    const [x, z] = furniture[key]
    assert.equal(free(x, z), false, key)
  }
})
test('four closed leaves block the passage, open leaves keep their own collision', () => {
  for (const id of doorIds.filter((id) => id !== 'fridgeDoor')) {
    const { x, z, length, vertical } = doors[id]
    const p = {
      x: x + (vertical ? 0 : length / 2),
      z: z + (vertical ? length / 2 : 0),
    }
    assert.equal(free(p.x, p.z, fixed, doorPanels({})), false, id)
    assert.equal(free(p.x, p.z, fixed, doorPanels({ [id]: 1 })), true, id)
    assert.equal(safeSwing(id, p), false, id)
    const leaf = panel(id, 1)
    assert.equal(
      free(
        leaf.x + 0.3 * Math.cos(leaf.angle),
        leaf.z - 0.3 * Math.sin(leaf.angle),
        [],
        [leaf],
      ),
      false,
    )
  }
  assert.equal(safeSwing('bedroom', { x: -1.73, z: -0.5 }), false)
})
test('no intersecting furniture footprints or door sweeps through furniture', () => {
  const entries = Object.entries(furniture)
  for (const [i, [name, rect]] of entries.entries()) {
    const [l, h, a, b] = rectangle(rect)
    for (const [other, r] of entries.slice(i + 1)) {
      const [j, k, c, d] = rectangle(r)
      assert.ok(l >= k || h <= j || a >= d || b <= c, name + ' ' + other)
    }
    for (const id of doorIds)
      for (let t = 0; t <= 48; t++) {
        const { x, z, angle, length } = panel(id, t / 48)
        for (let u = 0; u <= length; u += 0.02) {
          const px = x + u * Math.cos(angle),
            pz = z - u * Math.sin(angle)
          assert.ok(
            px < l - 0.03 || px > h + 0.03 || pz < a - 0.03 || pz > b + 0.03,
            name + ' ' + id,
          )
        }
      }
  }
})
test('stair climb and descent, rails, balcony isolation, flat landing', () => {
  const path = [[4.05, spawn.z]]
  for (let i = 0; i <= stairs.count; i++) {
    const z = stairs.foot - (i * (stairs.foot - stairs.landing)) / stairs.count
    path.push([4.05, z])
    assert.ok(Math.abs(elevation(4.05, z) - i * 0.17) < 1e-6)
  }
  path.push([4.05, -3.55])
  const top = trip(path)
  assert.equal(elevation(3.81, -4.68), 0)
  assert.equal(elevation(top.x, top.z), stairs.rise)
  for (const [x, z] of [
    [-1, 0],
    [1, 0],
    [0, 1],
  ]) {
    const p = { ...top }
    advance(p, fixed, 0, x, z, 3, doorPanels({ balcony: 1 }))
    assert.ok(p.x > 3.77 && p.x < 4.63 && p.z > -3.8 && p.z < -3.11)
  }
  const end = trip([...path, ...path.slice(0, -1).reverse()])
  assert.equal(elevation(end.x, end.z), 0)
})
test('legacy saves are imported without obsolete coordinates or invalid IDs', () => {
  const old = {
    lamp: false,
    radio: true,
    rain: true,
    night: true,
    seen: ['photo', 'ticket', 'photo', 'bad'],
    x: -3,
    y: 4,
    z: 1.6,
    page: 2,
  }
  const state = restore({
    getItem: (key) => (key === saveKey ? null : JSON.stringify(old)),
  })
  assert.deepEqual(state.seen, ['photo', 'ticket'])
  assert.ok(
    state.night && state.radio && !state.lamp && state.rain && state.page === 2,
  )
  assert.ok(
    !('x' in state) && free(spawn.x, spawn.z, fixed, doorPanels(state.doors)),
  )
  assert.equal(restore({ getItem: () => '{' }).page, 0)
})

test('V8 aligned entrances, dry aisle and wet clearance', () => {
  const { bedroom, bathroom, shower } = doors
  assert.equal(bathroom.x, bedroom.x)
  assert.equal(bathroom.length, bedroom.length)
  assert.ok(shower.x <= bathroom.x && shower.x + shower.length >= bathroom.x + bathroom.length)
  assert.deepEqual(furniture.bath.slice(2), [0.8, 1.9])
  const glass = rectangle(walls.showerGlass)
  assert.ok(glass[2] - rectangle(furniture.sink)[3] > 0.6)
  assert.equal(furniture.wc[1], furniture.sink[1])
  assert.ok(glass[2] - rectangle(furniture.wc)[3] > 0.6)
  assert.ok(rectangle(furniture.bath)[2] - glass[3] > 0.08)
  for (const id of ['sink', 'wc', 'bath']) {
    const [x, z] = furniture[id]
    assert.equal(free(x, z), false)
  }
  for (const x of [-2.01, -1.755, -1.5])
    trip([[3.97, 1.19], [2.46, 1.19], [2.46, 0.8], [x, 0.8], [x, 4.46]], { bathroom: 1, shower: 1 })
})

test('fridge opens toward the island with space to stand and a moving collision', () => {
  const [back, front] = rectangle(furniture.fridge)
  assert.ok(Math.abs(back - rectangle(walls.bathEast)[1] - 0.03) < 1e-6)
  const gap = rectangle(furniture.counter)[2] - rectangle(furniture.fridge)[3]
  assert.ok(Math.abs(gap - 0.25) < 1e-6)
  const id = 'fridgeDoor'
  const closed = panel(id, 0)
  const open = panel(id, 1)
  assert.ok(closed.x - 0.097 / 2 > front)
  assert.equal(closed.angle, -Math.PI / 2)
  assert.equal(open.angle, 0)
  assert.equal(free(-0.02, 3.9, fixed, [closed]), false)
  assert.equal(free(-0.02, 3.9, fixed, [open]), true)
  assert.equal(free(0.35, open.z, fixed, [open]), false)
  assert.equal(safeSwing(id, { x: 0.19, z: 3.9 }), false)
  assert.equal(safeSwing(id, { x: 0.8, z: 3.83 }), true)
  // Bound the entire sweep including the handle and the door corners.
  const reach = Math.hypot(closed.length, closed.clearance)
  assert.ok(closed.z - closed.clearance > rectangle(furniture.island)[3])
  assert.ok(closed.z + reach < rectangle(furniture.counter)[2])
  assert.ok(closed.x + reach < 0.8 - 0.176)
  assert.ok(closed.x - closed.clearance > rectangle(walls.bathEast)[1])
  for (let degree = 0; degree <= 90; degree++) {
    const leaf = panel(id, degree / 90)
    assert.ok(free(0.8, 3.83, fixed, [leaf]))
    const tipX = leaf.x + leaf.length * Math.cos(leaf.angle)
    const tipZ = leaf.z - leaf.length * Math.sin(leaf.angle)
    assert.equal(free(tipX, tipZ, [], [leaf]), false)
  }
  // Walk up to the open shelves, then back out through the kitchen aisle.
  trip([[3.97, 3.83], [0.8, 3.83], [0.08, 3.83], [3.97, 3.83]], { fridgeDoor: 1 })
  for (const fridgeDoor of [0, 1])
    trip([[3.97, 3.83], [0.8, 3.83]], { fridgeDoor })
})

test('aquarium stops the player while both corridor doors can move', () => {
  assert.equal(free(-4.32, 0.8), false)
  for (let i = 0; i <= 100; i++) {
    const panels = doorPanels({ bedroom: i / 100, bathroom: i / 100 })
    for (let x = -4.14; x < 0; x += 0.04)
      assert.ok(free(x, 0.8, fixed, panels))
  }
})
