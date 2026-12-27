import { Matrix4, Vector3, Raycaster } from 'three'

// Test the sightline in world space, including wall partitions and moving doors.
export function clearView(eye, screen, obstacles) {
  const ray = new Raycaster()
  const { width, height } = screen.geometry.parameters
  for (const u of [-0.5, 0, 0.5])
    for (const v of [-0.5, 0, 0.5]) {
      const delta = screen
        .localToWorld(new Vector3(u * width, v * height, 0))
        .sub(eye)
      ray.far = delta.length() - 0.003
      ray.set(eye, delta.normalize())
      if (
        ray
          .intersectObjects(obstacles, true)
          .some((h) => h.object !== screen && !h.object.material.transparent)
      )
        return false
    }
  return true
}

// Reserve the actual HUD bands rather than stacking portrait controls
// below a landscape viewport. Keep the unmodified FOV outside TV sessions.
function bands(w, h) {
  if (h <= 600 && w > h) return [76, 70]
  if (w <= 650 && h <= 680) return [82, 214]
  return [94, w <= 650 ? 284 : 228]
}

export function frameSofaTV(camera, w, h, watching) {
  if (!watching) {
    if (camera.zoom !== 1 || camera.view?.enabled) {
      camera.zoom = 1
      camera.clearViewOffset()
    }
    return
  }
  const [top, bottom] = bands(w, h)
  // The far edge is at most 3.23 m away from either seat. A focal
  // length of 590 CSS px gives a little over 200 px on the 1.12 m panel.
  camera.zoom = Math.max(1, (1180 * Math.tan((camera.fov * Math.PI) / 360)) / h)
  camera.setViewOffset(w, h, 0, (bottom - top) / 2, w, h)
}

// Convert iframe pixels into the TV plane, then clip space and CSS pixels.
// Preserve homogeneous W so the browser maps pointer events in perspective.
export function projection(camera, screen, w, h) {
  const { width, height } = screen.geometry.parameters
  const normal = new Vector3(0, 0, 1).transformDirection(screen.matrixWorld)
  const toEye = camera.position
    .clone()
    .sub(new Vector3().setFromMatrixPosition(screen.matrixWorld))
  if (toEye.dot(normal) <= camera.near) return null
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
  const [top, bottom] = bands(w, h)
  for (const x of [-width / 2, width / 2])
    for (const y of [-height / 2, height / 2]) {
      const p = new Vector3(x, y, 0)
      if (Math.abs(p.clone().applyMatrix4(clip).z) > 1) return null
      p.applyMatrix4(matrix)
      if (p.x < 12 || p.x > w - 12 || p.y < top || p.y > h - bottom) return null
      corners.push(p)
    }
  const [a, b, c, d] = corners
  const frameWidth = Math.round((c.x - a.x + d.x - b.x) / 2)
  const frameHeight = Math.round((a.y - b.y + c.y - d.y) / 2)
  // YouTube requires a visible viewport of at least 200 × 200 pixels.
  // Check the foreshortened edges as well as the iframe's own layout size.
  if (Math.min(a.y - b.y, c.y - d.y, c.x - a.x, d.x - b.x) < 200) return null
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
