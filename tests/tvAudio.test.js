import test from 'node:test'
import assert from 'node:assert/strict'
import { tvLevel } from '../src/tvAudio.js'

test('TV volume never exceeds the chosen level and falls with distance', () => {
  for (const base of [0, 1, 55, 100]) {
    let previous = base
    for (let i = 0; i <= 140; i++) {
      const level = tvLevel(base, i / 10)
      assert.ok(Number.isInteger(level) && level >= 0 && level <= previous)
      previous = level
    }
    assert.equal(tvLevel(base, 1.6), base)
    assert.equal(tvLevel(base, 3.2), Math.round(base / 2))
    assert.equal(tvLevel(base, 6.4), Math.round(base / 4))
  }
})
