import test from 'node:test'
import assert from 'node:assert/strict'
import { videoId, playerError } from '../src/youtube.js'
import { clearView, projection } from '../src/tvProjection.js'
import { poses } from '../src/rest.js'
import {
  Mesh,
  PlaneGeometry,
  PerspectiveCamera,
  Vector3,
  Matrix4,
  BoxGeometry,
} from 'three'

test('parse only supported YouTube URLs, preserving the video ID alone', () => {
  const id = 'ab-Cd_12345'
  for (const value of [
    'youtu.be/' + id + '?t=12',
    'https://www.youtube.com/watch?list=x&v=' + id,
    'https://m.youtube.com/shorts/' + id + '?si=test',
  ])
    assert.equal(videoId(value), id)
  for (const value of [
    'abc',
    'https://youtube.com.example/watch?v=' + id,
    'https://youtube.com@evil.com/watch?v=' + id,
    'javascript:alert(1)',
    'https://youtu.be/ab',
    'https://youtube.com/watch?v=' + id + '!',
  ])
    assert.equal(videoId(value), null)
})
test('video availability, forbidden embedding and referrer errors are distinct', () => {
  assert.equal(playerError(101), playerError(150))
  assert.match(playerError(100), /私人/)
  assert.match(playerError(153), /來源/)
  assert.match(playerError(), /網路/)
})
for (const pose of [poses.sofaLeft, poses.sofaRight])
  test(
    pose.name +
      ' perspective maps all four iframe corners; blocked or undersized views detach',
    () => {
      const screen = new Mesh(new PlaneGeometry(1.303, 0.737))
      screen.position.set(3.192, 1.028, -1.54)
      screen.rotation.y = -Math.PI / 2
      screen.scale.x = 1.09
      screen.updateMatrixWorld()
      const camera = new PerspectiveCamera(77, 1130 / 764, 0.035, 35)
      camera.position.set(pose.x, pose.y, pose.z)
      camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      assert.equal(projection(camera, screen, 1130, 764), null)
      camera.zoom = 2.4
      camera.updateProjectionMatrix()
      const { width, height, transform } = projection(camera, screen, 1130, 764)
      const css = new Matrix4().fromArray(
        transform.slice(9, -1).split(',').map(Number),
      )
      for (const u of [0, 1])
        for (const v of [0, 1]) {
          const actual = new Vector3(width * u, height * v, 0).applyMatrix4(css)
          const point = screen
            .localToWorld(new Vector3((u - 0.5) * 1.303, (0.5 - v) * 0.737, 0))
            .project(camera)
          assert.ok(
            Math.hypot(
              actual.x - (point.x + 1) * 565,
              actual.y - (1 - point.y) * 382,
            ) < 0.001,
          )
        }
      const blocker = new Mesh(new BoxGeometry(0.5, 1, 2))
      blocker.position.set(1.6, 1, -1.5)
      blocker.updateMatrixWorld()
      assert.ok(!clearView(camera.position, screen, [blocker]))
      blocker.position.y = -0.2
      blocker.updateMatrixWorld()
      assert.ok(clearView(camera.position, screen, [blocker]))
      camera.rotation.y += 1.2
      camera.updateMatrixWorld()
      assert.equal(projection(camera, screen, 1130, 764), null)
    },
  )
