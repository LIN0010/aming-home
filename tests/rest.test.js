import test from 'node:test'
import assert from 'node:assert/strict'
import { landing, nearbyPose, poses, transition } from '../src/rest.js'
import { furniture, fixed, panel } from '../src/plan.js'
import { doorPanels, free } from '../src/navigation.js'

test('each cushion and fixture has distinct, repeatable exits throughout door travel', () => {
  assert.equal(Object.keys(poses).length, 7)
  for (const pose of Object.values(poses)) {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20
      const panels = doorPanels({
        bedroom: t,
        bathroom: t,
        shower: t,
        balcony: t,
      })
      for (const [x, z] of pose.exits)
        assert.ok(free(x, z, fixed, panels), pose.name)
      const standing = landing(pose, panels)
      assert.equal(nearbyPose(standing, standing.yaw, panels), pose, pose.name)
      assert.equal(transition(standing, pose, 1).y, pose.y)
      assert.equal(transition(pose, standing, 1).y, 1.514)
    }
  }
})

test('landing skips obstructed candidates, including a sliding panel', () => {
  const pose = {
    ...poses.chair,
    exits: [[-3.61, -1.1], [-1.75, 1.49], ...poses.chair.exits],
  }
  const closed = [panel('bathroom', 0)]
  assert.deepEqual(landing(pose, closed), landing(poses.chair, closed))
  assert.equal(landing(pose, [panel('bathroom', 1)]).z, 1.49)
  assert.equal(
    landing({ ...pose, exits: pose.exits.slice(0, 2) }, closed),
    undefined,
  )
})

test('no reclining through the glass, hallway wall or island', () => {
  for (const [x, z] of [
    [-4.28, 2.75],
    [-3.62, 0.29],
    [0.86, 3.31],
  ])
    assert.equal(nearbyPose({ x, z }, 0, doorPanels({})), undefined)
})

test('eye levels and directions follow furniture, including both TV sightlines', () => {
  const [tx, tz] = furniture.media
  for (const pose of [poses.sofaLeft, poses.sofaRight]) {
    assert.ok(
      Math.abs(
        pose.z -
          ((tx - pose.x) * Math.cos(pose.yaw)) / -Math.sin(pose.yaw) -
          tz,
      ) < 1e-6,
    )
  }
  assert.ok(poses.bath.y > 0.532 && poses.bath.y < 1)
  assert.ok(
    poses.bed.z > furniture.bed[1] && poses.bed.y > 0.9 && poses.bed.y < 1.1,
  )
  assert.ok(poses.seatA.y > poses.chair.y && poses.seatB.y === poses.seatA.y)
  const a = { ...poses.chair, yaw: 3.13 },
    b = { ...poses.chair, yaw: -3.13 }
  assert.ok(Math.abs(transition(a, b, 0.5).yaw - Math.PI) < 1e-6)
})
