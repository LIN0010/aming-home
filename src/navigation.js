// Coordinates are metres. Collide independently on each axis to slide along furniture.
const radius = 0.178
function free(x, z, solids) {
  if (Math.abs(x) > 2.85 - radius || Math.abs(z) > 2.25 - radius) return false
  return solids.every(([l, h, a, b]) => {
    const dx = Math.max(l - x, 0, x - h),
      dz = Math.max(a - z, 0, z - b)
    return dx * dx + dz * dz >= radius * radius
  })
}
export function advance(p, solids, yaw, side, forward, seconds) {
  const length = Math.hypot(side, forward)
  if (!length) return false
  const distance = (1.73 * seconds) / Math.max(1, length)
  // Split long frames so a slow device cannot step through an obstacle.
  const steps = Math.max(1, Math.ceil((distance * length) / 0.045))
  const dx =
    ((side * Math.cos(yaw) - forward * Math.sin(yaw)) * distance) / steps
  const dz =
    ((-side * Math.sin(yaw) - forward * Math.cos(yaw)) * distance) / steps
  const { x, z } = p
  for (let i = 0; i < steps; i++) {
    if (free(p.x + dx, p.z, solids)) p.x += dx
    if (free(p.x, p.z + dz, solids)) p.z += dz
  }
  return x !== p.x || z !== p.z
}
