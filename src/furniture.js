import { west, north, westWall } from './environment'
import * as T from 'three'
import {
  room,
  place,
  group,
  box,
  wood,
  plane,
  mat,
  cyl,
  ball,
  line,
  walnut,
  oak,
  dark,
  brass,
  ivory,
  ink,
  shade,
  mesh,
  rand,
  canvas,
  furnishing,
  target,
} from './model'
import { photo, poster, rug, landscape } from './art'
const green = 0x41655a,
  rust = 0xb44d29
function legs(g, w, d, h, r) {
  for (let x of [-w, w])
    for (let z of [-d, d]) {
      box(g, wood(walnut), x, h / 2, z, r, h, r, 0.012)
      shade(g, x, 0.005, z, r * 1.9, r * 1.9)
    }
}
function plant(p, x, y, z, size) {
  const g = group(p, '盆栽', x, y, z)
  g.scale.setScalar(size)
  shade(g, 0, 0.005, 0, 0.46, 0.46)
  cyl(g, 0xbb5c31, 0, 0.18, 0, 0.22, 0.36, 0.155)
  cyl(g, 0xd07745, 0, 0.337, 0, 0.24, 0.092)
  cyl(g, dark, 0, 0.39, 0, 0.205, 0.017)
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4,
      r = 0.08 + 0.27 * rand(),
      h = 0.95 - r * 1.6 + rand() * 0.31
    const leaf = group(g, '葉片')
    leaf.rotation.y = a
    line(
      leaf,
      green,
      [
        [0, 0.37, 0],
        [r * 0.5, h * 0.7 + 0.15, 0],
        [r, h, 0],
      ],
      0.01,
    )
    ball(
      leaf,
      [0x538147, 0x779645, 0x375a34][i % 3],
      r,
      h,
      0,
      0.074,
      0.206,
      0.035,
    ).rotation.z = r * 3 - 1.58
  }
}
const colors = [0x9e4228, 0x3c5554, 0xe7b86a, 0x7f8d6c, 0x3f4c61, 0xf3d297]
function books(g, x, y, z, count) {
  for (let i = 0; i < count; i++) {
    const w = 0.05 + 0.045 * rand(),
      h = 0.24 + 0.145 * rand()
    box(
      g,
      colors[Math.floor(rand() * 6)],
      x + w / 2,
      y + h / 2,
      z,
      w,
      h,
      0.215,
      0.008,
    )
    for (let k of [0.05, h - 0.033])
      box(g, brass, x + w / 2, y + k, z + 0.108, w * 0.84, 0.012, 0.003)
    x += w + 0.005
  }
}
function stack(g, x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const b = group(g, '書本', x, y + i * 0.063, z)
    b.rotation.y = rand() * 0.5 - 0.25
    box(b, colors[(i + 1) % 6], 0, 0.03, 0, 0.32, 0.061, 0.226, 0.007)
    box(b, ivory, 0, 0.031, 0.012, 0.31, 0.042, 0.207)
  }
}
const shelf = furnishing('shelf', '藏書架')
shelf.rotation.y = -Math.PI / 2
shelf.scale.set(1.29, 0.95, 0.77)

shade(shelf, 0, 0.004, 0, 1.59, 0.78)
for (let x of [-0.664, 0.664])
  box(shelf, wood(walnut), x, 1.038, 0, 0.076, 2.076, 0.496, 0.012)
box(shelf, wood(dark), 0, 1.038, -0.235, 1.32, 2.076, 0.044)
for (let i = 0; i <= 4; i++) {
  let y = 0.106 + i * 0.49
  box(shelf, wood(oak), 0, y, 0, i === 4 ? 1.48 : 1.38, 0.075, 0.538, 0.009)
  if (i === 4) break
  if (i === 0)
    for (let s of [-1, 1]) {
      box(shelf, wood(oak), s * 0.31, 0.35, 0.216, 0.61, 0.408, 0.063, 0.018)
      ball(shelf, brass, s * 0.156, 0.36, 0.263, 0.032, 0.032, 0.032)
    }
  else {
    books(shelf, i === 2 ? -0.02 : -0.608, y + 0.038, 0.08, 7)
    if (i === 2) stack(shelf, -0.316, y + 0.038, 0.058, 4)
    else if (i === 3) plant(shelf, 0.364, y + 0.038, 0.046, 0.356)
    else {
      box(shelf, 0xc29360, 0.338, y + 0.18, 0.02, 0.456, 0.29, 0.36, 0.02)
      box(shelf, ivory, 0.338, y + 0.18, 0.203, 0.19, 0.07, 0.01)
    }
  }
}
plant(shelf, -0.42, 2.104, 0, 0.678)
stack(shelf, 0.32, 2.104, 0, 3)
const bed = furnishing('bed', '雙人床')
bed.rotation.y = Math.PI
bed.scale.set(1.6 / 1.57, 0.93, 2.1 / 2.562)

shade(bed, 0, 0.004, 0, 1.71, 2.83, 0.74)
legs(bed, 0.64, 1.115, 0.3, 0.136)
box(bed, wood(oak), 0, 0.292, 0, 1.474, 0.23, 2.446, 0.044)
box(bed, wood(walnut), 0, 0.62, -1.207, 1.52, 0.964, 0.11, 0.05)
box(bed, wood(oak), 0, 1.11, -1.204, 1.57, 0.078, 0.153, 0.03)
box(bed, ivory, 0, 0.5, 0, 1.436, 0.258, 2.369, 0.118)
for (let s of [-1, 1]) {
  let o = box(
    bed,
    s === 1 ? ivory : 0xf0c584,
    s * 0.306,
    0.766,
    -0.87,
    0.668,
    0.27,
    0.445,
    0.129,
  )
  o.rotation.x = 0.37
  o.rotation.y = s * 0.143
}
const quilt = canvas(512, 512, (c) => {
  c.fillStyle = '#749783'
  c.fillRect(0, 0, 512, 512)
  for (let x = 0; x < 512; x += 64) {
    let grad = c.createLinearGradient(x, 0, x + 64, 0)
    grad.addColorStop(0, '#1c392738')
    grad.addColorStop(0.08, '#ffffcf22')
    grad.addColorStop(0.85, '#ffffcf00')
    grad.addColorStop(1, '#1c392738')
    c.fillStyle = grad
    c.fillRect(x, 0, 64, 512)
    c.fillStyle = '#efd6a266'
    for (let y = 0; y < 512; y += 8) c.fillRect(x + 3, y, 1.8, 5)
  }
})
box(bed, mat(0xffffff, quilt), 0, 0.607, 0.296, 1.51, 0.321, 1.78, 0.126)
box(bed, 0xaec2a1, 0, 0.75, -0.48, 1.521, 0.14, 0.286, 0.064)
const plaid = canvas(512, 256, (c) => {
  c.fillStyle = '#c96936'
  c.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 512; i += 64) {
    for (let [l, w, col] of [
      [0, 20, '#79361f77'],
      [7, 4, '#ffdf9b'],
      [29, 6, '#fff0be99'],
      [51, 2, '#ffe89f'],
    ]) {
      c.fillStyle = col
      c.fillRect(i + l, 0, w, 256)
      c.fillRect(0, i + l, 512, w)
    }
  }
})
box(bed, mat(0xffffff, plaid), 0, 0.684, 0.79, 1.55, 0.211, 0.577, 0.056)
for (let i = -11; i <= 11; i++)
  box(bed, ivory, i * 0.064, 0.776, 1.106, 0.019, 0.018, 0.087, 0.007)
box(bed, wood(walnut), 0, 0.393, 1.2, 1.526, 0.429, 0.135, 0.034)
box(bed, wood(oak), 0, 0.617, 1.2, 1.558, 0.069, 0.16, 0.024)
const carpet = group(room, '織毯', 1.2, 0, -1.49)
carpet.scale.set(1.31, 0.96, 1.2)
box(carpet, 0x83421d, 0, 0.012, 0, 2.64, 0.021, 2.125, 0.01)
plane(carpet, mat(0xffffff, rug), 0, 0.024, 0, 2.634, 2.12).rotation.x =
  -Math.PI / 2
for (let i = -22; i <= 22; i++)
  for (let s of [-1, 1])
    box(carpet, ivory, i * 0.056, 0.012, s * 1.09, 0.029, 0.014, 0.073)
const frameDepth = 0.053
function frame(p, x, y, z, w, h, pic, angle = 0) {
  const g = group(p, '相框', x, y, z)
  g.rotation.y = angle
  box(g, wood(dark), 0, 0, 0, w, h, frameDepth, 0.013)
  box(g, ivory, 0, 0, 0.028, w - 0.074, h - 0.074, 0.011)
  plane(g, mat(0xffffff, pic), 0, 0, 0.036, w - 0.147, h - 0.147)
  return g
}
// West wall local +Z faces the bedroom. Its finished face is at local Z=0.
frame(westWall, 3.68, 1.75, frameDepth / 2, 0.866, 1.147, poster).name = '尋軌掛畫'
const photos = group(west, '沿線照片', -4.76, 1.77, -1.69)
photos.scale.setScalar(0.77)
photos.rotation.y = Math.PI / 2
line(
  photos,
  dark,
  [
    [-0.987, 0.35, 0],
    [0, 0.156, 0.03],
    [0.987, 0.35, 0],
  ],
  0.008,
)
for (let i = -1; i <= 1; i++) {
  let f = group(photos, '拍立得', i * 0.59, i * i * 0.077 - 0.071, 0.052)
  f.rotation.z = [-0.12, 0.09, -0.141][i + 1]
  box(f, ivory, 0, 0, 0, 0.484, 0.47, 0.017)
  plane(
    f,
    mat(0xffffff, i === 0 ? photo : landscape(i === 1, false)),
    0,
    0.029,
    0.012,
    0.428,
    0.344,
  )
  box(f, wood(oak), 0, 0.238, 0.019, 0.052, 0.13, 0.034, 0.009)
}
target('photo', photos, 0, 0.019, 0.067)
const clock = group(north, '車站掛鐘', -0.28, 1.99, -3.876)
clock.rotation.x = Math.PI / 2
cyl(clock, dark, 0, 0, 0, 0.327, 0.104)
cyl(clock, brass, 0, 0.056, 0, 0.302, 0.016)
cyl(clock, ivory, 0, 0.066, 0, 0.272, 0.012)
for (let i = 0; i < 12; i++) {
  const a = (i * Math.PI) / 6
  box(
    clock,
    dark,
    0.23 * Math.sin(a),
    0.076,
    0.23 * Math.cos(a),
    0.017,
    0.01,
    0.051,
  ).rotation.y = a
}
for (let a of [-2.21, 2.08])
  box(
    clock,
    ink,
    0.087 * Math.sin(a),
    0.089,
    0.087 * Math.cos(a),
    0.025,
    0.015,
    0.19,
  ).rotation.y = a
ball(clock, rust, 0, 0.11, 0, 0.027, 0.02, 0.027)
const desk = furnishing('desk', '寫字桌')
desk.scale.set(2.4 / 2.584, 0.91, 0.68 / 0.988)

shade(desk, 0, 0.004, 0, 2.652, 1.245, 0.4)
legs(desk, 1.14, 0.349, 0.802, 0.108)
box(desk, wood(walnut), 0, 0.681, 0, 2.426, 0.217, 0.837, 0.017)
box(desk, wood(0xcf894c), 0, 0.828, 0, 2.584, 0.104, 0.988, 0.027)
for (let x of [-0.783, 0, 0.783]) {
  box(desk, wood(oak), x, 0.676, 0.422, 0.75, 0.181, 0.047, 0.016)
  ball(desk, brass, x, 0.677, 0.466, 0.039, 0.031, 0.028)
}
export const seat = furnishing('chair', '椅子')
seat.scale.setScalar(0.86)
seat.rotation.y = -0.07

legs(seat, 0.211, 0.217, 0.472, 0.059)
box(seat, wood(oak), 0, 0.467, 0, 0.593, 0.089, 0.551, 0.025)
box(seat, green, 0, 0.537, 0, 0.554, 0.093, 0.533, 0.044)
for (let x of [-0.232, 0.232])
  box(seat, wood(walnut), x, 0.766, 0.24, 0.065, 0.64, 0.068, 0.014)
box(seat, wood(oak), 0, 0.99, 0.246, 0.598, 0.183, 0.089, 0.035)
shade(seat, 0, 0.028, 0, 0.73, 0.724, 0.32)
const lamp = group(desk, '黃銅檯燈', -0.921, 0.88, -0.106)
shade(lamp, 0, 0.002, 0, 0.385, 0.381)
cyl(lamp, dark, 0, 0.024, 0, 0.162, 0.047, 0.181)
cyl(lamp, brass, 0, 0.054, 0, 0.116, 0.033, 0.15)
cyl(lamp, brass, 0, 0.304, 0, 0.022, 0.508)
export const bulb = mat(0xffbc5a)
cyl(lamp, bulb, 0, 0.556, 0, 0.126, 0.246, 0.24)
cyl(lamp, brass, 0, 0.43, 0, 0.242, 0.019)
ball(lamp, brass, 0, 0.708, 0, 0.034, 0.046, 0.034)
export const light = place(
  lamp,
  new T.PointLight(0xffac48, 1, 2.46),
  0,
  0.37,
  0.06,
)
target('lamp', lamp, 0, 0.61, 0)
// A cup of tea and a letter tucked behind the diary
const mug = group(desk, '陶杯', -0.637, 0.882, 0.175)
shade(mug, 0, 0.002, 0, 0.186, 0.186)
cyl(mug, ivory, 0, 0.076, 0, 0.079, 0.148, 0.065)
cyl(mug, walnut, 0, 0.152, 0, 0.066, 0.004)
line(
  mug,
  ivory,
  [
    [-0.069, 0.124, 0],
    [-0.128, 0.102, 0],
    [-0.116, 0.055, 0],
    [-0.064, 0.041, 0],
  ],
  0.012,
)
const letter = group(desk, '家書', -0.047, 0.886, -0.127)
letter.rotation.y = -0.27
box(letter, ivory, 0, 0, 0, 0.29, 0.009, 0.156)
box(letter, green, 0.107, 0.006, -0.048, 0.041, 0.006, 0.046)
for (let i = 0; i < 3; i++)
  box(letter, dark, -0.021, 0.006, i * 0.021, 0.13, 0.005, 0.006)
const radio = group(room, '木殼收音機', 1.07, 0.771, -3.15)
radio.scale.setScalar(0.8)
shade(radio, 0, 0.004, 0, 0.654, 0.37)
box(radio, wood(walnut), 0, 0.185, 0, 0.638, 0.37, 0.291, 0.041)
box(radio, 0xd5a460, 0, 0.188, 0.146, 0.583, 0.294, 0.019, 0.009)
for (let i = 0; i < 9; i++)
  box(radio, dark, -0.116, 0.071 + i * 0.029, 0.16, 0.286, 0.013, 0.012, 0.005)
box(radio, ink, 0.16, 0.253, 0.159, 0.196, 0.073, 0.017)
export const dial = mat(0xffbe53)
for (let i = 0; i < 9; i++)
  box(radio, dial, 0.083 + i * 0.019, 0.255, 0.171, 0.006, 0.022, 0.004)
for (let x of [0.107, 0.214])
  cyl(radio, dark, x, 0.119, 0.182, 0.045, 0.048).rotation.x = Math.PI / 2
line(
  radio,
  dark,
  [
    [-0.2, 0.37, 0],
    [-0.15, 0.425, 0],
    [0.15, 0.425, 0],
    [0.2, 0.37, 0],
  ],
  0.014,
)
target('radio', radio, 0, 0.298, 0.126)
stack(desk, -0.561, 0.88, -0.234, 2)
const journal = group(desk, '阿明的日記', 0.246, 0.88, 0.218)
journal.rotation.y = 0.144
shade(journal, 0, 0.004, 0, 0.603, 0.398)
box(journal, 0x743a21, 0, 0.012, 0, 0.552, 0.026, 0.356, 0.017)
for (let s of [-1, 1]) {
  box(journal, ivory, s * 0.131, 0.046, 0, 0.259, 0.063, 0.33, 0.015)
  for (let i = 0; i < 8; i++)
    box(
      journal,
      0x93633b,
      s * 0.124,
      0.078,
      -0.108 + 0.03 * i,
      0.156 + rand() * 0.044,
      0.002,
      0.005,
    )
}
box(journal, rust, 0, 0.08, 0.087, 0.017, 0.006, 0.272)
target('diary', journal, 0, 0.116, 0)
cyl(desk, green, 0.885, 0.986, 0.216, 0.086, 0.208, 0.074)
cyl(desk, dark, 0.885, 1.092, 0.216, 0.075, 0.01)
for (let i = 0; i < 5; i++)
  cyl(
    desk,
    colors[i],
    0.87 + i * 0.018,
    1.147,
    0.208,
    0.009,
    0.258,
  ).rotation.z = (2 - i) * 0.182
plant(desk, 0.875, 0.882, -0.291, 0.33)
const luggage = furnishing('luggage', '皮革旅行箱')
luggage.scale.setScalar(0.73)
luggage.rotation.y = -Math.PI / 2

shade(luggage, 0, 0.004, 0, 1.27, 0.9, 0.63)
box(luggage, 0x8d4020, 0, 0.247, 0, 1.078, 0.49, 0.663, 0.068)
box(luggage, 0xad5a2d, 0, 0.418, 0, 1.09, 0.185, 0.688, 0.05)
for (let x of [-0.348, 0.348]) {
  box(luggage, dark, x, 0.278, 0, 0.077, 0.483, 0.694, 0.015)
  box(luggage, brass, x, 0.336, 0.35, 0.093, 0.106, 0.025, 0.011)
}
line(
  luggage,
  dark,
  [
    [-0.137, 0.241, 0.34],
    [-0.108, 0.24, 0.407],
    [0.108, 0.24, 0.407],
    [0.137, 0.24, 0.34],
  ],
  0.024,
)
const camera = group(luggage, '底片相機', -0.145, 0.516, -0.042)
camera.rotation.y = 0.51
box(camera, ink, 0, 0.124, 0, 0.341, 0.24, 0.173, 0.021)
box(camera, ivory, 0, 0.221, 0, 0.343, 0.064, 0.176, 0.01)
box(camera, ink, 0, 0.26, 0, 0.139, 0.058, 0.131, 0.013)
for (let [z, r, col] of [
  [0.117, 0.095, dark],
  [0.162, 0.081, ivory],
  [0.18, 0.064, ink],
])
  cyl(camera, col, 0, 0.117, z, r, 0.038).rotation.x = Math.PI / 2
const ticket = group(luggage, '硬式車票', 0.208, 0.524, 0.118)
ticket.rotation.y = -0.396
box(ticket, 0xffd18a, 0, 0, 0, 0.302, 0.012, 0.144)
for (let x of [-0.114, 0.086])
  box(ticket, rust, x, 0.007, 0, 0.009, 0.003, 0.144)
for (let z of [-0.039, 0, 0.031])
  box(ticket, walnut, 0, 0.007, z, 0.117, 0.003, 0.011)
target('ticket', ticket, 0, 0.042, 0)

export { plant, legs, books, stack, frame }
