import test from 'node:test'
import assert from 'node:assert/strict'
import {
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
    [3.23, 0.35],
    [-0.76, 0.35],
  ]
  trip([...hall, [-0.76, 1.15], [-0.76, 2.69], [1.36, 2.69]])
  trip([
    [3.23, 0.35],
    [1.15, 0.35],
    [1.15, -0.945],
  ])
  trip(
    [...hall, [-0.76, -0.421], [-1.43, -0.421], [-1.43, -1.91], [-2.09, -1.91]],
    { bedroom: 1 },
  )
  const dry = [
    [3.23, 2.63],
    [-2.71, 2.63],
  ]
  trip(dry, { bathroom: 1 })
  trip([...dry, [-2.105, 2.63], [-2.105, 1.439], [-3.38, 1.439]], {
    bathroom: 1,
    shower: 1,
  })
  trip(
    [
      [3.23, 0.35],
      [2.056, 0.35],
      [2.056, -4.64],
      [0.66, -4.64],
    ],
    { balcony: 1 },
  )
})
test('four closed leaves block the passage, open leaves keep their own collision', () => {
  for (const id of doorIds) {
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
  assert.equal(safeSwing('bedroom', { x: -1.41, z: -1.22 }), false)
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
  const path = [[3.32, spawn.z]]
  for (let i = 0; i <= stairs.count; i++) {
    const z = stairs.foot - i * 0.2
    path.push([3.32, z])
    assert.ok(Math.abs(elevation(3.32, z) - i * 0.17) < 1e-6)
  }
  path.push([3.32, -3.55])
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
    assert.ok(p.x > 3 && p.x < 3.84 && p.z > -3.8 && p.z < -3.11)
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
