import * as T from 'three'
import {
  box,
  ball,
  group,
  wood,
  cyl,
  walnut,
  oak,
  ivory,
  ink,
  brass,
  dark,
  shade,
  plane,
  target,
  furnishing,
  room,
} from './model'
import { poster, photo } from './art'
import { frame, plant, legs, books, stack } from './furniture'
import { interior } from './environment'

const sofa = furnishing('sofa', '雙人沙發')
sofa.scale.set(1, 1, 1.15)
const moss = 0x547969,
  sage = 0x86a68a
shade(sofa, 0, 0.032, 0, 0.92, 1.89, 0.61)
legs(sofa, 0.235, 0.73, 0.22, 0.081)
box(sofa, wood(walnut), 0, 0.2, 0, 0.71, 0.118, 1.68, 0.036)
box(sofa, moss, -0.271, 0.568, 0, 0.176, 0.731, 1.69, 0.079)
for (const s of [-1, 1]) {
  box(sofa, moss, 0.036, 0.427, s * 0.785, 0.655, 0.38, 0.155, 0.069)
  box(sofa, sage, 0.084, 0.351, s * 0.353, 0.557, 0.204, 0.694, 0.081)
  box(
    sofa,
    0x749a83,
    -0.131,
    0.646,
    s * 0.348,
    0.185,
    0.542,
    0.691,
    0.079,
  ).rotation.z = 0.157
  const cushion = box(
    sofa,
    s === 1 ? 0xe8a14e : ivory,
    0.052,
    0.627,
    s * 0.515,
    0.177,
    0.36,
    0.39,
    0.079,
  )
  cushion.rotation.set(s * 0.11, s * 0.33, 0.238)
  ball(sofa, 0xc27a44, 0.134, 0.627, s * 0.49, 0.011, 0.021, 0.021)
}
const tea = furnishing('tea', '圓角茶几')
tea.scale.set(1.35, 1, 1.16)
shade(tea, 0, 0.03, 0, 0.91, 0.74)
legs(tea, 0.312, 0.226, 0.401, 0.052)
box(tea, wood(walnut), 0, 0.189, 0, 0.673, 0.04, 0.494, 0.016)
box(tea, wood(0xd89953), 0, 0.43, 0, 0.8, 0.077, 0.62, 0.036)
stack(tea, -0.12, 0.469, 0.107, 1)
for (let x of [-0.06, 0.15]) {
  cyl(tea, ivory, x, 0.489, -0.119, 0.081, 0.037, 0.052)
  cyl(tea, 0x9d603b, x, 0.507, -0.119, 0.071, 0.007)
}
const unit = furnishing('media', '電視矮櫃')
unit.scale.set(1.09, 1, 1)
unit.rotation.y = -Math.PI / 2
shade(unit, 0, 0.006, 0, 1.98, 0.55)
legs(unit, 0.78, 0.117, 0.18, 0.059)
box(unit, wood(walnut), 0, 0.3, 0, 1.776, 0.377, 0.32, 0.022)
box(unit, wood(oak), 0, 0.505, 0, 1.83, 0.058, 0.38, 0.014)
for (let x of [-0.59, 0, 0.59]) {
  box(unit, wood(0xbc7846), x, 0.296, 0.163, 0.561, 0.312, 0.028, 0.012)
  box(unit, brass, x, 0.327, 0.19, 0.143, 0.022, 0.028, 0.009)
}
const tv = group(unit, '鐵道電視', 0, 0.535, 0)
box(tv, ink, 0, 0.486, 0, 1.36, 0.805, 0.073, 0.034)
for (let x of [-0.439, 0.439])
  box(tv, ink, x, 0.064, 0, 0.06, 0.118, 0.198, 0.017)
export const screen = new T.MeshBasicMaterial({ color: 0x222c30, map: photo })
export const tvPlane = plane(tv, screen, 0, 0.493, 0.038, 1.303, 0.737)
tvPlane.castShadow = false
target('tv', tv, 0, 0.48, 0.06)
export function television(on) {
  screen.color.set(on ? 0xffffff : 0x1c2226)
  screen.map = on ? photo : null
  screen.needsUpdate = true
}
const memories = furnishing('memory', '回憶展示櫃')
memories.scale.set(1.44, 1, 1)
shade(memories, 0, 0.007, 0, 1.79, 0.58)
box(memories, wood(dark), 0, 0.406, -0.146, 1.58, 0.625, 0.065)
for (let x of [-0.764, 0, 0.764])
  box(memories, wood(walnut), x, 0.406, 0, 0.046, 0.683, 0.338)
for (let y of [0.116, 0.412, 0.741])
  box(memories, wood(oak), 0, y, 0, 1.61, 0.06, 0.388, 0.011)
stack(memories, -0.39, 0.146, 0, 3)
box(memories, 0xbf9c69, 0.39, 0.263, 0, 0.58, 0.22, 0.288, 0.012)
box(memories, brass, 0.39, 0.269, 0.15, 0.124, 0.047, 0.012)
const row = group(memories, '鐵道雜誌', -0.69, 0.442, 0)
row.scale.y = 0.636
books(row, 0, 0, 0, 7)
stack(memories, 0.383, 0.442, 0, 3)
plant(memories, -0.604, 0.771, 0, 0.362)
frame(memories, -0.183, 0.943, 0, 0.444, 0.342, photo, -0.18)
const shoe = furnishing('shoe', '百葉鞋櫃')
shoe.scale.set(1.17, 1, 1)
shoe.rotation.y = -Math.PI / 2
shade(shoe, 0, 0.017, 0, 1.25, 0.51)
box(shoe, wood(walnut), 0, 0.49, 0, 1.014, 0.916, 0.331, 0.024)
for (let x of [-0.245, 0.245]) {
  box(shoe, wood(oak), x, 0.522, 0.169, 0.477, 0.77, 0.024, 0.006)
  for (let i = 0; i < 11; i++)
    box(
      shoe,
      wood(0xdf9b5d),
      x,
      0.208 + i * 0.063,
      0.184,
      0.394,
      0.036,
      0.018,
      0.006,
    ).rotation.x = -0.5
}
box(shoe, wood(oak), 0, 0.974, 0, 1.071, 0.061, 0.37, 0.013)
plant(shoe, -0.317, 1.005, 0, 0.492)
cyl(shoe, ivory, 0.122, 1.033, 0, 0.103, 0.042, 0.072)
const mat = group(room, '迎賓地墊', 3.96, 0.02, 4.74)
box(mat, 0x945638, 0, 0, 0, 0.953, 0.013, 0.557)
for (let z of [-0.192, 0.192])
  box(mat, 0xf3d297, 0, 0.008, z, 0.953, 0.006, 0.028)
const washer = furnishing('washer', '陽台洗衣機')
box(washer, 0xf4efda, 0, 0.506, 0, 0.693, 1, 0.67, 0.04)
box(washer, 0xd5d7cd, 0, 0.87, 0.338, 0.661, 0.17, 0.019, 0.007)
box(washer, ink, 0.187, 0.881, 0.352, 0.178, 0.081, 0.019)
for (let [z, r, color] of [
  [0.345, 0.26, ink],
  [0.366, 0.221, 0x98afb6],
  [0.383, 0.192, 0x384952],
]) {
  cyl(washer, color, 0, 0.447, z, r, 0.039).rotation.x = Math.PI / 2
}
cyl(washer, ivory, -0.209, 0.877, 0.372, 0.056, 0.056).rotation.x = Math.PI / 2
for (const [x, z, k] of [
  [-0.41, -4.79, 0.951],
  [0.014, -4.648, 0.643],
  [-0.422, -4.333, 0.474],
])
  plant(room, x, 0.004, z, k)

// Wall decorations and ceiling fixtures are hidden with the roof.
frame(interior, -1.68, 1.65, 2.22, 0.681, 0.909, poster, Math.PI / 2)
frame(interior, -0.922, 1.72, -1.75, 1.084, 0.725, photo, Math.PI / 2)
for (const [x, z] of [
  [0.86, 2.57],
  [1.8, 2.57],
]) {
  cyl(interior, dark, x, 2.524, z, 0.012, 0.36)
  cyl(interior, 0x306052, x, 2.281, z, 0.056, 0.172, 0.192)
  cyl(
    interior,
    new T.MeshBasicMaterial({ color: 0xffefbd }),
    x,
    2.196,
    z,
    0.184,
    0.015,
  )
}
for (const [x, z] of [
  [1.31, -1.68],
  [-2.28, -2.31],
  [-3.29, 3.44],
  [3.99, 3.48],
]) {
  cyl(interior, wood(oak), x, 2.694, z, 0.232, 0.052)
  cyl(
    interior,
    new T.MeshBasicMaterial({ color: 0xffedbe }),
    x,
    2.647,
    z,
    0.212,
    0.053,
  )
}
