import test from 'node:test'
import assert from 'node:assert/strict'
import { advance } from '../src/navigation.js'
test('slow frames cannot tunnel through the desk or chair', () => {
  const p = { x: 1.147, z: 1.74 }
  const solids = [
    [-0.919, 1.635, -2.1435, -1.1785],
    [-0.001, 0.715, -1.036, -0.34],
  ]
  advance(p, solids, 0.225, 0, 1, 2)
  assert.ok(p.z > -0.17 && p.z < -0.1)
  assert.ok(p.x > 0.35 && p.x < 0.4)
  const q = { x: 1, z: 1.74 }
  advance(q, solids, 0, 0, 1, 5)
  assert.ok(q.z >= -1.001 && q.z < -0.95)
})
test('slide along furniture without crossing walls', () => {
  const p = { x: 0, z: 0 }
  advance(p, [[0.5, 1, -2, 2]], 0, 1, 1, 1)
  assert.ok(p.x > 0.27 && p.x < 0.325 && p.z < -1)
  for (const side of [-1, 1])
    for (const forward of [-1, 1]) {
      advance(p, [], 0, side, forward, 10)
      assert.ok(
        Math.abs(p.x) <= 3.8241 &&
          p.z <= 3.8241 &&
          p.z >= (p.x < -0.624 ? -3.8241 : -5.0241),
      )
    }
})
test('yaw and diagonal speed', () => {
  const p = { x: 0, z: 0 }
  advance(p, [], Math.PI / 2, 1, 1, 1)
  assert.ok(p.x < 0 && p.z < 0)
  assert.ok(Math.abs(Math.hypot(p.x, p.z) - 1.73) < 1e-6)
})
