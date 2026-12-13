import {
  room,
  box,
  group,
  wood,
  walnut,
  oak,
  dark,
  brass,
  shade,
} from './model'
import { stairs } from './plan'
const { left, right, foot, landing, rise, count } = stairs
const width = right - left,
  run = (foot - landing) / count,
  step = rise / count
const flight = group(room, '玄關直梯', (left + right) / 2, 0, 0)
for (let i = 0; i < count; i++) {
  const z = foot - (i + 0.5) * run,
    h = step * (i + 1)
  box(flight, wood(0xb57b4e), 0, (h - 0.045) / 2, z, width, h - 0.045, run)
  box(
    flight,
    wood(0xe2a468),
    0,
    h - 0.023,
    z + 0.008,
    width,
    0.046,
    run + 0.016,
    0.009,
  )
  box(
    flight,
    wood(walnut),
    0,
    h - 0.032,
    z + run / 2 + 0.013,
    width,
    0.038,
    0.02,
    0.005,
  )
}
const len = 4 + landing
box(flight, wood(oak), 0, rise / 2, -4 + len / 2, width, rise, len)
for (let i = 0; i < 4; i++)
  box(
    flight,
    wood(0xe2a468),
    0,
    rise - 0.015,
    -4 + ((i + 0.5) * len) / 4,
    width,
    0.032,
    len / 4 - 0.003,
  )
for (const x of [-width / 2 + 0.026, width / 2 - 0.026]) {
  for (let i = 0; i <= count; i++) {
    const h = i * step,
      z = foot - i * run
    box(flight, wood(walnut), x, h + 0.49, z, 0.05, 1.03, 0.05, 0.006)
    if (i % 4 === 0) box(flight, brass, x, h + 0.9, z, 0.065, 0.061, 0.065)
  }
  const hand = box(
    flight,
    wood(dark),
    x,
    rise / 2 + 1.018,
    (foot + landing) / 2,
    0.082,
    0.086,
    Math.hypot(rise, foot - landing) + 0.058,
    0.022,
  )
  hand.rotation.x = Math.atan2(rise, foot - landing)
  for (let i = 1; i <= 5; i++)
    box(
      flight,
      wood(walnut),
      x,
      rise + 0.49,
      landing - (i * (len - 0.04)) / 5,
      0.051,
      1.02,
      0.051,
    )
  box(
    flight,
    wood(dark),
    x,
    rise + 1.018,
    -4 + len / 2,
    0.082,
    0.086,
    len,
    0.012,
  )
}
for (let i = 1; i < 7; i++)
  box(
    flight,
    wood(walnut),
    width * (i / 7 - 0.5),
    rise + 0.49,
    -3.96,
    0.048,
    1.03,
    0.048,
  )
box(flight, wood(dark), 0, rise + 1.018, -3.96, width, 0.086, 0.082, 0.014)
shade(flight, 0, 0.005, -1.93, 1.24, 4.16)
