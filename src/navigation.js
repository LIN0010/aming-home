import { fixed, panel, doorIds, stairs } from './plan.js'
const radius = 0.176
export function touches(p, leaf) {
  const { x, z, length, angle } = leaf
  const dx = p.x - x,
    dz = p.z - z
  const along = dx * Math.cos(angle) - dz * Math.sin(angle)
  const across = dx * Math.sin(angle) + dz * Math.cos(angle)
  return (
    Math.hypot(across, Math.max(0, -along, along - length)) < radius + 0.033
  )
}
// Reject the whole motion if it would sweep through the player.
export function safeSwing(id, player) {
  for (let i = 0; i <= 48; i++)
    if (touches(player, panel(id, i / 48))) return false
  return true
}
export function free(x, z, solids = fixed, panels = []) {
  if (Math.abs(x) > 4 - radius || z > 4 - radius || z < -5.2 + radius)
    return false
  if (z < -4 + radius && x < -0.8 + radius) return false
  // The platform and balcony are on opposite sides of the north wall.
  if (x >= stairs.left && z >= -4 && z < -4 + radius + 0.04) return false
  for (const [l, h, a, b] of solids) {
    const dx = Math.max(l - x, 0, x - h),
      dz = Math.max(a - z, 0, z - b)
    if (dx * dx + dz * dz < radius * radius) return false
  }
  return !panels.some((leaf) => touches({ x, z }, leaf))
}
export function doorPanels(amounts) {
  return doorIds.map((id) => panel(id, amounts[id] || 0))
}
export function advance(p, solids, yaw, side, forward, seconds, panels = []) {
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
    if (free(p.x + dx, p.z, solids, panels)) p.x += dx
    if (free(p.x, p.z + dz, solids, panels)) p.z += dz
  }
  return x !== p.x || z !== p.z
}
