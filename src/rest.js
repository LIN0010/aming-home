import { furniture, rectangle, walls, fixed } from './plan.js'
import { free } from './navigation.js'

// Eye, exit and miniature marker offsets are in metres from the furniture centre.
// Yaw zero looks north. Positive pitch looks up.
function place(item, name, eye, yaw, pitch, exits, markerY, options = {}) {
  const [x, z] = furniture[item]
  const [dx, height, dz] = eye
  return {
    item,
    name,
    x: x + dx,
    y: height,
    z: z + dz,
    yaw,
    pitch,
    exits: exits.map(([a, b]) => [x + a, z + b]),
    marker: [x, markerY, z + (item === 'sofa' ? dz : 0)],
    action: '坐下',
    leave: '起身',
    limit: 1.52,
    min: -1.15,
    max: 1,
    obstacles: Object.entries({ ...walls, ...furniture })
      .filter(([key]) => key !== item)
      .map(([, bounds]) => rectangle(bounds)),
    ...options,
  }
}
function sofa(side) {
  const z = side * 0.4
  const [tvX, tvZ] = furniture.media
  const [x, centre] = furniture.sofa
  return place(
    'sofa',
    side < 0 ? '沙發左席' : '沙發右席',
    [0.12, 1.14, z],
    Math.atan2(x + 0.12 - tvX, centre + z - tvZ),
    -0.08,
    [
      [0.71, z],
      [0.7, z * 1.6],
    ],
    0.58,
  )
}
function stool(item, name, side) {
  return place(
    item,
    name,
    [0, 1.31, 0.02],
    Math.PI,
    -0.34,
    [
      [0, -0.62],
      [side * 0.55, -0.22],
    ],
    0.62,
  )
}
export const poses = {
  chair: place(
    'chair',
    '書桌椅',
    [0, 1.2, -0.04],
    0.22,
    -0.29,
    [
      [0, 0.62],
      [-0.62, 0],
    ],
    0.51,
  ),
  seatA: stool('seatA', '中島西側椅', -1),
  seatB: stool('seatB', '中島東側椅', 1),
  sofaLeft: sofa(-1),
  sofaRight: sofa(1),
  bed: place(
    'bed',
    '床',
    [0.29, 0.974, 0.685],
    0,
    0.24,
    [
      [1.14, 0],
      [1.15, -0.5],
    ],
    0.75,
    { action: '躺下', limit: 1.22, min: -0.45, max: 1.46 },
  ),
  bath: place(
    'bath',
    '浴缸',
    [0, 0.83, 0.605],
    -0.16,
    -0.14,
    [
      [0.81, 0.14],
      [0.8, -0.38],
    ],
    0.55,
    {
      action: '進入浴缸',
      leave: '離開浴缸',
      limit: 1.25,
      min: -0.88,
      max: 1.19,
    },
  ),
}

export function landing(pose, panels) {
  for (const [x, z] of pose.exits) {
    if (free(x, z, fixed, panels))
      return {
        x,
        y: 1.514,
        z,
        yaw: Math.atan2(x - pose.x, z - pose.z),
        pitch: -0.36,
      }
  }
}

// Check a player-width approach, excluding only the destination furniture.
export function nearbyPose(p, yaw, panels) {
  let best = Infinity,
    result
  for (const pose of Object.values(poses)) {
    const [l, r, a, b] = rectangle(furniture[pose.item])
    if (
      Math.hypot(Math.max(l - p.x, 0, p.x - r), Math.max(a - p.z, 0, p.z - b)) >
      0.68
    )
      continue
    const dx = pose.x - p.x,
      dz = pose.z - p.z
    const distance = Math.hypot(dx, dz)
    const score =
      distance + (0.32 * (dx * Math.sin(yaw) + dz * Math.cos(yaw))) / distance
    if (score >= best) continue
    const steps = Math.ceil(distance / 0.045)
    let clear = true
    for (let i = 1; i <= steps; i++) {
      if (
        !free(
          p.x + (dx * i) / steps,
          p.z + (dz * i) / steps,
          pose.obstacles,
          panels,
        )
      ) {
        clear = false
        break
      }
    }
    if (clear) {
      best = score
      result = pose
    }
  }
  return result
}

export function transition(from, to, t) {
  const ease = t * t * (3 - 2 * t)
  const mix = (a, b) => a + (b - a) * ease
  const delta = to.yaw - from.yaw
  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    z: mix(from.z, to.z),
    yaw: from.yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * ease,
    pitch: mix(from.pitch, to.pitch),
  }
}
