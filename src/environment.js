import * as T from 'three'
import {
  room,
  group,
  box,
  wood,
  plane,
  mat,
  cyl,
  ball,
  walnut,
  oak,
  dark,
  brass,
  ivory,
  shade,
  mesh,
  rand,
  canvas,
} from './model'
import { landscape, poster } from './art'
export const interior = group(new T.Group(), '第一人稱牆面')
const shell = group(room, '木構房間'),
  wall = 0xffedcc
box(shell, wood(walnut), 0, -0.195, 0, 5.98, 0.31, 4.78, 0.07)
box(shell, wood(0xd89757), 0, -0.09, 0, 6, 0.09, 4.8, 0.025)
box(shell, wood(dark), 0, -0.04, 0, 5.76, 0.06, 4.55)
for (let i = 0; i < 18; i++) {
  let z = -2.125 + i * 0.25,
    x = -2.85
  while (x < 2.84) {
    let l = Math.min(2.85 - x, 1.3 + rand() * 1.9)
    if (2.85 - x - l < 0.35) l = 2.85 - x
    box(
      shell,
      wood([0xdf9959, 0xeeb16d, 0xd99456, 0xe9a460][i % 4]),
      x + l / 2,
      -0.035,
      z,
      l - 0.003,
      0.07,
      0.249,
      0.006,
    )
    x += l
  }
}
function buildWall(p, name, x, z, rotation, width, window = false) {
  let g = group(p, name, x, 0, z)
  g.rotation.y = rotation
  const panel = (x, y, w, h) => box(g, wall, x, y, -0.075, w, h, 0.15)
  if (window) {
    panel(-1.84, 1.5, 2.02, 3)
    panel(2.14, 1.5, 1.42, 3)
    panel(0.3, 0.51, 2.26, 1.02)
    panel(0.3, 2.79, 2.26, 0.42)
  } else panel(0, 1.5, width, 3)
  box(g, wood(oak), 0, 3, -0.06, width + 0.12, 0.1, 0.21, 0.02)
  for (let i = 0; i < 22; i++)
    box(
      g,
      wood(i % 2 ? 0xbf8353 : 0xb87b4d),
      ((i - 10.5) * width) / 22,
      0.4,
      0.016,
      width / 22 - 0.005,
      0.8,
      0.04,
      0.006,
    )
  for (let y of [0.075, 0.8])
    box(g, wood(walnut), 0, y, 0.05, width, 0.104, 0.1, 0.015)
  for (let s of [-1, 1])
    box(
      g,
      wood(0x96542c),
      s * (width / 2 + 0.035),
      1.5,
      -0.04,
      0.17,
      3.08,
      0.19,
      0.016,
    )
  shade(g, 0, 0.003, 0.085, width * 0.84, 0.22, 0.46)
  return g
}
buildWall(shell, '窗牆', 0, -2.25, 0, 5.7, true)
buildWall(shell, '照片牆', -2.85, 0, Math.PI / 2, 4.5)
const front = buildWall(interior, '房門牆', 0, 2.25, Math.PI, 5.7)
const right = buildWall(interior, '側牆', 2.85, 0, -Math.PI / 2, 4.5)
box(interior, wall, 0, 3.09, 0, 6, 0.18, 4.8)
box(front, wood(dark), -0.1, 1.13, 0.099, 1.14, 2.26, 0.1)
box(front, wood(oak), -0.1, 1.08, 0.15, 0.98, 2.16, 0.06)
for (let y of [0.56, 1.57])
  box(front, wood(walnut), -0.1, y, 0.19, 0.76, 0.83, 0.055, 0.03)
ball(front, brass, 0.27, 1, 0.245, 0.057, 0.057, 0.057)
box(right, wood(walnut), 0, 1.68, 0.05, 1.06, 1.42, 0.08)
plane(right, mat(0xffffff, poster), 0, 1.68, 0.095, 0.97, 1.33)
// Soft window reflections on the boards and the woven rug.
const sunlight = canvas(512, 512, (c) => {
  c.filter = 'blur(10px)'
  c.transform(1, 0, -0.36, 1, 164, 0)
  for (const x of [48, 195])
    for (const [y, h] of [
      [54, 227],
      [309, 85],
    ]) {
      c.fillStyle = '#ffda7c'
      c.fillRect(x, y, 125, h)
    }
})
const glow = new T.MeshBasicMaterial({
  map: sunlight,
  transparent: true,
  opacity: 0.17,
  depthWrite: false,
  blending: T.AdditiveBlending,
})
export const patch = plane(shell, glow, 0.19, 0.029, 0.436, 3.74, 3.34)
patch.rotation.x = -Math.PI / 2
const win = group(shell, '鐵道風景窗', 0.3, 1.8, -2.25)
for (let s of [-1, 1]) {
  box(win, wood(walnut), s * 1.13, 0, 0.01, 0.115, 1.68, 0.18, 0.015)
  box(win, wood(oak), 0, s * 0.78, 0.01, 2.37, 0.114, 0.18, 0.012)
}
box(win, wood(oak), 0, -0.81, 0.13, 2.54, 0.085, 0.37, 0.02)
box(win, wood(walnut), 0, 0, 0.02, 0.056, 1.54, 0.076, 0.006)
box(win, wood(walnut), 0, 0.32, 0.01, 2.2, 0.043, 0.08)
const view = canvas(1200, 620),
  ctx = view.image.getContext('2d')
const scenery = plane(
  win,
  new T.MeshBasicMaterial({ map: view }),
  0,
  0,
  -0.04,
  2.31,
  1.62,
)
scenery.castShadow = false
const rod = cyl(win, dark, 0, 0.935, 0.19, 0.025, 3.05)
rod.rotation.z = Math.PI / 2
for (let s of [-1, 1]) {
  ball(win, brass, s * 1.54, 0.935, 0.19, 0.058, 0.058, 0.058)
  const curtain = group(win, '束帶窗簾', 1.16 * s, 0, 0.255)
  const geo = new T.PlaneGeometry(1, 1, 60, 30),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = 0.5 - pos.getY(i),
      fold = Math.cos(u * 26)
    const tie = Math.exp(-((v - 0.64) ** 2) / 0.04)
    pos.setXYZ(
      i,
      u * (0.59 - 0.39 * tie - v * 0.09) + s * (tie * 0.095 - 0.08),
      0.9 - 1.83 * v + 0.025 * fold * v,
      0.12 * v ** 5 + 0.067 * fold * (1 - 0.59 * tie) + 0.04 * Math.sin(v * 6),
    )
  }
  geo.computeVertexNormals()
  const fabric = mat(0xe5b268)
  fabric.side = T.DoubleSide
  mesh(curtain, geo, fabric, 0, 0, 0)
  ball(curtain, 0x99512b, s * 0.02, -0.27, 0, 0.128, 0.047, 0.084)
  for (let i = -2; i < 3; i++)
    cyl(curtain, brass, i * 0.124 - s * 0.08, 0.912, 0, 0.017, 0.075)
}
let bg,
  last = -1
export function sky(state) {
  bg = landscape(state.night, state.rain)
  last = -1
}
export function animateSky(time, rain) {
  const t = time % 23,
    passing = t > 13 && t < 21
  const frame = passing || rain ? Math.floor(time * 20) : 0
  if (frame === last) return false
  last = frame
  ctx.drawImage(bg.image, 0, 0)
  if (passing) {
    for (let i = 0; i < 4; i++) {
      const x = (t - 13) * 465 - 590 - i * 588
      ctx.fillStyle = '#302c29'
      ctx.fillRect(x + 45, 470, 485, 46)
      ctx.fillStyle = '#fcdfaa'
      ctx.fillRect(x, 324, 580, 164)
      ctx.fillStyle = '#b7462b'
      ctx.fillRect(x, 424, 580, 58)
      ctx.fillRect(x, 407, 580, 8)
      ctx.fillStyle = '#434748'
      ctx.fillRect(x, 319, 580, 12)
      for (let j = 0; j < 10; j++) {
        ctx.fillStyle = '#374251'
        ctx.fillRect(x + 13 + j * 56, 348, 45, 47)
        ctx.fillStyle = '#ffc772'
        ctx.fillRect(x + 15 + j * 56, 350, 41, 36)
      }
    }
  }
  if (rain)
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = '#d6edff91'
      ctx.fillRect((i * 1777) % 1200, (i * 361 + time * 750) % 620, 2, 22)
    }
  view.needsUpdate = true
  return true
}
