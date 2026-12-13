import * as T from 'three'
import {
  box,
  ball,
  group,
  wood,
  cyl,
  ivory,
  ink,
  brass,
  batch,
  rand,
  mat,
} from './model'
export const railway = new T.Group()
const track = group(railway, '北側鐵道', 0, -1.59, -8.76)
box(track, 0x93836f, 0, 0.043, 0, 33, 0.15, 3.46)
for (let i = -25; i <= 25; i++)
  box(track, wood(0x613c2b), i * 0.65, 0.16, 0, 0.22, 0.099, 2.33)
for (const z of [-0.534, 0.534]) {
  box(track, ink, 0, 0.275, z, 33, 0.146, 0.105)
  box(track, 0xc7c4b3, 0, 0.359, z, 33, 0.026, 0.126)
}
for (let x = -16; x < 16; x += 0.48) {
  for (const side of [-1, 1]) {
    const size = side < 0 ? 0.64 + rand() * 0.78 : rand() * 0.34 + 0.14
    ball(
      track,
      [0x466c43, 0x5b843e, 0x94ab54][Math.floor(rand() * 3)],
      x,
      0.04,
      side * (2.15 + rand() * 0.56),
      0.56,
      size,
      0.54,
    )
  }
}
for (let x of [-10, -4, 4, 12]) {
  cyl(track, 0x4f534c, x, 2.66, -1.89, 0.068, 5.31, 0.106)
  box(track, 0x51443a, x, 4.79, -1.02, 0.14, 0.128, 2.45)
  for (let z of [-2.01, -1.54]) cyl(track, ivory, x, 4.935, z, 0.065, 0.216)
}
for (let z of [-2.01, -1.54]) box(track, ink, 0, 5.022, z, 32, 0.021, 0.021)
batch(track)
const train = group(railway, '橘色區間車', 0, -1.23, -8.76)
const windows = mat(0x345967)
for (let i = 0; i < 3; i++) {
  const car = group(train, '客車', -i * 9.12, 0, 0)
  box(car, ink, 0, 0.451, 0, 8.8, 0.36, 1.52, 0.11)
  box(car, 0xc04b29, 0, 1.13, 0, 8.95, 1.245, 2.18, 0.078)
  box(car, ivory, 0, 2.237, 0, 8.95, 1.207, 2.186, 0.084)
  box(car, 0x545755, 0, 2.863, 0, 8.986, 0.242, 2.25, 0.113)
  box(car, ivory, 0, 1.51, 0, 8.958, 0.094, 2.192)
  for (let j = -4; j <= 4; j++)
    box(car, windows, j * 0.956, 2.219, 0, 0.789, 0.748, 2.202, 0.082)
  for (let x of [-3.552, -2.599, 2.599, 3.552])
    cyl(car, ink, x, 0.314, 0, 0.316, 1.27).rotation.x = Math.PI / 2
  for (let s of [-1, 1]) {
    box(car, windows, 4.476, 2.19, s * 0.509, 0.036, 0.794, 0.798, 0.017)
    ball(car, brass, 4.481, 1.247, s * 0.744, 0.06, 0.109, 0.109)
  }
}
batch(train)
railway.traverse((o) => (o.castShadow = false))
export function passTrain(t, night) {
  train.visible = t >= 13 && t <= 21
  train.position.x = -21 + 8.2 * (t - 13)
  windows.emissive.set(night ? 0xffb341 : 0x120f09)
}
