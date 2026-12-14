import { Matrix4, Vector3, Raycaster } from 'three'

// Check the physical sightline once per stationary seat. Camera turns do not
// affect the segment from the player's eye to a point on the TV.
export function clearView(eye, screen, obstacles) {
  const ray = new Raycaster()
  const { width, height } = screen.geometry.parameters
  for (const u of [-0.5, 0, 0.5])
    for (const v of [-0.5, 0, 0.5]) {
      const delta = screen
        .localToWorld(new Vector3(u * width, v * height, 0))
        .sub(eye)
      ray.far = delta.length() - 0.01
      ray.set(eye, delta.normalize())
      if (
        ray
          .intersectObjects(obstacles, true)
          .some((h) => !h.object.material.transparent)
      )
        return false
    }
  return true
}

// Convert iframe pixels into the TV plane, then clip space and CSS pixels.
// Preserve homogeneous W so the browser maps pointer events in perspective.
export function projection(camera, screen, w, h) {
  const { width, height } = screen.geometry.parameters
  const clip = new Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(screen.matrixWorld)
  const pixel = new Matrix4().set(
    w / 2,
    0,
    0,
    w / 2,
    0,
    -h / 2,
    0,
    h / 2,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
  )
  const matrix = pixel.multiply(clip)
  const corners = []
  for (const x of [-width / 2, width / 2])
    for (const y of [-height / 2, height / 2]) {
      const p = new Vector3(x, y, 0)
      if (p.clone().applyMatrix4(clip).z > 1) return null
      p.applyMatrix4(matrix)
      if (p.x < 12 || p.x > w - 12 || p.y < 100 || p.y > h - 195) return null
      corners.push(p)
    }
  const [a, b, c, d] = corners
  const frameWidth = Math.round((c.x - a.x + d.x - b.x) / 2)
  const frameHeight = Math.round((a.y - b.y + c.y - d.y) / 2)
  if (Math.min(a.y - b.y, c.y - d.y) < 200 || frameWidth < 356) return null
  matrix
    .multiply(new Matrix4().makeTranslation(-width / 2, height / 2, 0))
    .multiply(
      new Matrix4().makeScale(width / frameWidth, -height / frameHeight, 1),
    )
  matrix.multiplyScalar(1 / matrix.elements[15])
  // Keep the CSS transform invertible for native iframe hit testing.
  matrix.elements[10] = 1
  return {
    width: frameWidth,
    height: frameHeight,
    transform: 'matrix3d(' + matrix.elements.join(',') + ')',
  }
}
