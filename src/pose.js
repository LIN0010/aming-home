import * as T from 'three'
import { group, ball, cyl, box, wood, oak } from './model'

// Neutral jointed reference figure. Replace the group once character art is approved.
export function seatedFigure(chair) {
  const body = group(new T.Group(), '坐姿比例木偶')
  body.position.copy(chair.position)
  body.rotation.copy(chair.rotation)
  body.scale.copy(chair.scale)
  const maple = wood(0xe5af72),
    joint = wood(oak)
  function limb(start, end, r) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end)
    const axis = b.clone().sub(a),
      center = a.lerp(b, 0.5)
    const part = cyl(
      body,
      maple,
      ...center.toArray(),
      r * 0.81,
      axis.length(),
      r,
    )
    part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
    ball(body, joint, ...end, r * 0.86, r * 0.86, r * 0.86)
  }
  ball(body, maple, 0, 0.674, 0, 0.158, 0.104, 0.127)
  limb([0, 0.694, 0], [0, 0.885, -0.015], 0.099)
  ball(body, maple, 0, 0.982, -0.034, 0.182, 0.183, 0.118).rotation.x = -0.15
  cyl(body, joint, 0, 1.17, -0.058, 0.055, 0.126)
  ball(body, maple, 0, 1.342, -0.082, 0.12, 0.157, 0.13).rotation.x = -0.2
  for (const s of [-1, 1]) {
    const knee = [s * 0.116, 0.617, -0.35],
      elbow = [s * 0.196, 0.839, -0.069]
    limb([s * 0.083, 0.671, 0], knee, 0.082)
    limb(knee, [s * 0.124, 0.111, -0.315], 0.061)
    box(body, maple, s * 0.124, 0.06, -0.382, 0.122, 0.114, 0.238, 0.044)
    ball(body, joint, s * 0.18, 1.055, -0.034, 0.062, 0.062, 0.062)
    limb([s * 0.18, 1.055, -0.034], elbow, 0.054)
    limb(elbow, [s * 0.129, 0.741, -0.26], 0.045)
    ball(body, maple, s * 0.116, 0.72, -0.305, 0.042, 0.031, 0.067)
  }
  return body
}
