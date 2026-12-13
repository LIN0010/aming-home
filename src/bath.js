import {
  box,
  ball,
  group,
  wood,
  cyl,
  walnut,
  oak,
  brass,
  shade,
  line,
  furnishing,
  room,
} from './model'
import { plant } from './furniture'
import { interior } from './environment'
const porcelain = 0xfffbed,
  nickel = 0x8b9897
const bath = furnishing('bath', '浴缸')
bath.rotation.y = Math.PI / 2
shade(bath, 0, 0.018, 0, 1.97, 0.876)
box(bath, 0xc1d7d4, 0, 0.274, 0, 1.839, 0.508, 0.774, 0.101)
for (let s of [-1, 1]) {
  box(bath, porcelain, s * 0.86, 0.54, 0, 0.18, 0.156, 0.8, 0.068)
  box(bath, porcelain, 0, 0.54, s * 0.338, 1.758, 0.156, 0.124, 0.058)
}
box(bath, 0x76bfca, 0, 0.496, 0, 1.589, 0.072, 0.586, 0.029)
for (let x of [0.438, 0.701]) cyl(bath, brass, x, 0.641, -0.335, 0.041, 0.059)
line(
  bath,
  nickel,
  [
    [0.56, 0.596, -0.326],
    [0.56, 0.792, -0.326],
    [0.56, 0.786, -0.16],
    [0.56, 0.733, -0.153],
  ],
  0.019,
)
const shower = group(room, '淋浴花灑', -1.11, 0, 4.46)
shower.rotation.y = Math.PI
cyl(shower, nickel, 0, 1.453, 0, 0.019, 1.16)
line(
  shower,
  nickel,
  [
    [0, 1.99, 0],
    [0, 2.082, 0],
    [0.279, 2.082, 0],
    [0.289, 1.995, 0],
  ],
  0.02,
)
cyl(shower, nickel, 0.289, 1.984, 0, 0.128, 0.036)
box(shower, nickel, 0, 0.887, 0, 0.07, 0.074, 0.324, 0.024)
for (let x = 0; x < 9; x++)
  box(
    shower,
    wood(oak),
    0.118 + x * 0.086,
    0.036,
    0,
    0.077,
    0.041,
    0.704,
    0.011,
  )
const sink = furnishing('sink', '洗手台')
sink.rotation.y = Math.PI
box(sink, wood(walnut), 0, 0.432, 0, 0.74, 0.796, 0.583, 0.028)
for (let s of [-1, 1]) {
  box(sink, wood(oak), s * 0.178, 0.461, -0.299, 0.344, 0.651, 0.023, 0.012)
  ball(sink, brass, s * 0.044, 0.591, -0.322, 0.023, 0.023, 0.023)
}
box(sink, porcelain, 0, 0.859, 0, 0.791, 0.112, 0.67, 0.046)
cyl(sink, porcelain, 0, 0.982, -0.044, 0.225, 0.142, 0.166)
cyl(sink, 0xcfdfdb, 0, 1.055, -0.044, 0.194, 0.008)
line(
  sink,
  nickel,
  [
    [0, 0.912, 0.231],
    [0, 1.181, 0.231],
    [0, 1.19, 0.079],
    [0, 1.133, 0.078],
  ],
  0.016,
)
plant(sink, 0.269, 0.919, 0.141, 0.291)
for (let [z, r, color] of [
  [1.695, 0.381, brass],
  [1.731, 0.343, 0xadd2d1],
])
  cyl(interior, color, sink.position.x, 1.614, z, r, 0.042).rotation.x = Math.PI / 2
const wc = furnishing('wc', '馬桶')
wc.rotation.y = sink.rotation.y
shade(wc, 0, 0.018, 0, 0.68, 0.855)
box(wc, porcelain, 0, 0.503, 0.219, 0.489, 0.847, 0.23, 0.069)
cyl(wc, nickel, 0, 0.93, 0.227, 0.039, 0.012)
ball(wc, porcelain, 0, 0.299, -0.071, 0.223, 0.202, 0.298)
cyl(wc, porcelain, 0, 0.179, -0.037, 0.156, 0.31, 0.182)
box(wc, porcelain, 0, 0.473, -0.115, 0.462, 0.083, 0.509, 0.041)
box(wc, 0xbed2c9, 0, 0.518, -0.115, 0.456, 0.036, 0.506, 0.018)
