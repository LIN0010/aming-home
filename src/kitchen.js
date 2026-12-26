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
  line,
  furnishing,
  room,
  target,
} from './model'
import { legs, plant } from './furniture'
import { doors, furniture } from './plan'
import { fridgeDoor } from './doors'
import { south } from './environment'
const enamel = 0x719085,
  stone = 0xffeacd,
  steel = 0x95a7a3
const island = furnishing('island', '中島餐桌')
shade(island, 0, 0.005, 0, 2.01, 1.13)
box(island, wood(dark), 0, 0.107, 0.064, 1.509, 0.18, 0.656)
box(island, wood(oak), 0, 0.49, 0.095, 1.595, 0.717, 0.698, 0.019)
for (let x of [-0.515, 0, 0.515])
  for (let y of [0.344, 0.683]) {
    box(island, wood(0xcb8651), x, y, 0.447, 0.501, 0.321, 0.035, 0.013)
    box(island, brass, x, y + 0.067, 0.479, 0.136, 0.021, 0.027, 0.008)
  }
box(island, stone, 0, 0.881, 0, 2, 0.097, 1, 0.033)
for (let [n, x] of [
  ['seatA', -0.47],
  ['seatB', 0.47],
]) {
  const stool = furnishing(n, '中島木椅')
  legs(stool, 0.15, 0.15, 0.534, 0.046)
  for (let s of [-1, 1]) {
    box(stool, wood(oak), 0, 0.236, s * 0.15, 0.32, 0.029, 0.029)
    box(stool, wood(walnut), s * 0.15, 0.174, 0, 0.028, 0.028, 0.32)
    box(stool, wood(walnut), s * 0.148, 0.693, -0.174, 0.041, 0.349, 0.048)
  }
  box(stool, wood(oak), 0, 0.828, -0.174, 0.409, 0.126, 0.058, 0.021)
  box(stool, wood(oak), 0, 0.526, 0, 0.44, 0.061, 0.422, 0.026)
  box(stool, enamel, 0, 0.581, 0, 0.41, 0.07, 0.397, 0.034)
  box(island, enamel, x, 0.934, -0.176, 0.542, 0.009, 0.397, 0.004)
  for (const [r, h, color] of [
    [0.148, 0.948, ivory],
    [0.123, 0.956, 0xccaa72],
    [0.117, 0.96, ivory],
  ])
    cyl(island, color, x, h, -0.186, r, 0.008)
  for (let a of [0.18, 0.209])
    box(island, dark, x + a, 0.95, -0.169, 0.01, 0.01, 0.271)
}
cyl(island, 0x43645a, 0, 0.995, 0.227, 0.174, 0.131, 0.076)
for (let i = 0; i < 6; i++)
  ball(
    island,
    i % 2 ? 0xe49428 : 0xad4022,
    Math.cos(i * 1.25) * 0.103,
    i === 5 ? 1.149 : 1.084,
    0.227 + Math.sin(i * 1.25) * 0.092,
    0.066,
    0.066,
    0.066,
  )
const counter = furnishing('counter', '流理台與瓦斯爐')
counter.scale.set(1.256, 1, 1)
shade(counter, 0, 0.006, 0, 2.8, 0.737)
box(counter, wood(dark), 0, 0.427, 0, 2.72, 0.818, 0.589, 0.012)
for (let i = 0; i < 5; i++) {
  const x = (i - 2) * 0.54
  box(counter, enamel, x, 0.462, -0.296, 0.528, 0.71, 0.04, 0.014)
  box(counter, brass, x, 0.708, -0.33, 0.16, 0.023, 0.026, 0.007)
}
box(counter, stone, 0, 0.891, 0, 2.77, 0.112, 0.66, 0.021)
box(counter, steel, -0.453, 0.951, 0, 0.804, 0.012, 0.47, 0.006)
box(counter, 0x52676d, -0.453, 0.96, -0.016, 0.716, 0.008, 0.367)
line(
  counter,
  steel,
  [
    [-0.45, 0.952, 0.237],
    [-0.45, 1.27, 0.227],
    [-0.45, 1.282, 0.029],
    [-0.45, 1.199, 0.016],
  ],
  0.019,
)
box(counter, ink, 0.755, 0.966, 0, 0.939, 0.039, 0.503, 0.018)
for (let x of [0.522, 0.982]) {
  cyl(counter, steel, x, 0.996, 0, 0.162, 0.024)
  cyl(counter, ink, x, 1.018, 0, 0.123, 0.032)
  ball(counter, brass, x, 0.985, -0.207, 0.031, 0.018, 0.029)
}
cyl(counter, 0xb74025, 0.982, 1.119, 0, 0.148, 0.173, 0.121)
cyl(counter, ivory, 0.982, 1.212, 0, 0.158, 0.035)
ball(counter, dark, 0.982, 1.248, 0, 0.034, 0.03, 0.034)
for (const s of [-1, 1])
  box(counter, walnut, 0.982 + s * 0.169, 1.157, 0, 0.083, 0.034, 0.044, 0.01)
plant(counter, 0.092, 0.949, 0.147, 0.384)
const hood = group(south, '抽油煙機', 1.82, 1.81, 4.91)
box(hood, steel, 0, 0.437, 0.074, 0.421, 0.838, 0.29, 0.017)
box(hood, 0x414747, 0, 0, 0, 0.941, 0.133, 0.488, 0.029)
const fridge = furnishing('fridge', '復古冰箱')
// Local -Z is the front. The rotating panel uses the same closed orientation.
fridge.rotation.y = -Math.PI / 2
const [, , depth, width] = furniture.fridge
const body = 0xb3cbbb
shade(fridge, 0, 0.005, 0, 0.75, 0.863)
box(fridge, body, 0, 0.898, 0.3, width, 1.757, 0.06, 0.022)
for (const side of [-1, 1]) {
  box(
    fridge,
    body,
    side * (width / 2 - 0.024),
    0.898,
    0,
    0.048,
    1.757,
    depth,
    0.021,
  )
  box(fridge, body, 0, 0.898 + side * 0.845, 0, width, 0.067, depth, 0.025)
}
for (const y of [0.38, 0.75, 1.14, 1.44])
  box(fridge, 0xe4f1d7, 0, y, -0.02, 0.52, 0.024, 0.57, 0.009)
for (const x of [-0.14, 0, 0.14]) {
  cyl(fridge, 0xfff8e1, x, 0.886, -0.14, 0.052, 0.248)
  cyl(fridge, enamel, x, 1.022, -0.14, 0.039, 0.024)
  ball(fridge, 0xe99e37, x, 0.457, -0.19, 0.064, 0.065, 0.064)
}
const centre = doors.fridgeDoor.length / 2
for (const [y, h] of [
  [0.59, 1.08],
  [1.451, 0.59],
])
  box(fridgeDoor, 0xe4f1d7, centre, y, 0, width, h, 0.097, 0.037)
const handle = centre + 0.214
for (const y of [0.897, 1.342])
  box(fridgeDoor, 0x707d7a, handle, y, -0.065, 0.031, 0.244, 0.041, 0.014)
box(
  fridgeDoor,
  ivory,
  centre - 0.077,
  1.443,
  -0.059,
  0.194,
  0.173,
  0.009,
).rotation.z = 0.174
ball(fridgeDoor, 0xbb5140, centre - 0.069, 1.513, -0.071, 0.024, 0.024, 0.012)
target('fridgeDoor', fridgeDoor, handle, 0.897, -0.087)
