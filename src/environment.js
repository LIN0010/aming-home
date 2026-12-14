import { passTrain } from './railway'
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
import { landscape } from './art'
import { walls, stairs } from './plan.js'
export const interior = group(new T.Group(), '室內天花與遠景')
export const north = group(new T.Group(), '北側窗牆')
export const east = group(new T.Group(), '樓梯外牆')
export const south = group(new T.Group(), '大門外牆')
export const west = group(new T.Group(), '相片外牆')
export const partitions = group(new T.Group(), '室內隔間')
const shell = group(room, '一樓基座')
const wall = 0xffedcc
box(shell, wood(walnut), 0, -0.205, 0, 9.92, 0.34, 10.72, 0.065)
box(shell, wood(0xd89757), 0, -0.09, 0, 9.95, 0.09, 10.75, 0.022)
box(shell, wood(0x854629), 0, -0.044, 0, 9.82, 0.059, 10.62)
for (let i = 0; i < 40; i++) {
  const z = -5.07 + i * 0.26
  for (let x = -4.8; x < 4.799; ) {
    let l = Math.min(4.8 - x, 1.45 + rand() * 2)
    if (4.8 - x - l < 0.43) l = 4.8 - x
    box(
      shell,
      wood([0xdf9959, 0xeeb16d, 0xd99456, 0xe9a460][i % 4]),
      x + l / 2,
      -0.035,
      z,
      l - 0.004,
      0.07,
      0.259,
      0.005,
    )
    x += l
  }
}
function tile(name, x, z, w, d, color, n, m, y) {
  const g = group(shell, name, x, y, z)
  box(g, 0xfff4d9, 0, -0.015, 0, w, 0.025, d)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      box(
        g,
        color,
        ((i + 0.5) * w) / n - w / 2,
        -0.01,
        ((j + 0.5) * d) / m - d / 2,
        w / n - 0.009,
        0.02,
        d / m - 0.009,
      )
    }
}
tile('玄關石磚', 3.84, 3.0, 1.92, 4.4, 0xccaf91, 4, 8, 0.011)
tile('浴室乾區', -2.9, 2.33, 3.8, 1.46, 0xc6d7cf, 10, 4, 0.014)
tile('浴室濕區', -2.9, 4.13, 3.8, 2.14, 0x79aaa8, 10, 6, 0.014)

tile('陽台磚', 1.9, -4.6, 5.8, 1.2, 0xc29167, 14, 3, 0.011)
function railing(x, z, width, angle) {
  const rail = group(shell, '陽台欄杆', x, 0, z)
  rail.rotation.y = angle
  for (let y of [0.11, 1.03])
    box(rail, wood(walnut), 0, y, 0, width + 0.06, 0.086, 0.089, 0.015)
  const n = Math.ceil(width / 0.15)
  for (let i = 0; i <= n; i++)
    box(
      rail,
      0x455554,
      (i * width) / n - width / 2,
      0.54,
      0,
      i % 4 ? 0.024 : 0.054,
      1,
      0.043,
    )
}
railing(1.9, -5.17, 5.8, 0)
for (let x of [4.8]) railing(x, -4.6, 1.2, Math.PI / 2)
const H = stairs.rise
function panel(g, x, z, w, d, h = H, y = 0, tint = wall) {
  box(g, tint, x, y + h / 2, z, w, h, d)
}
function outside(parent, name, x, z, angle, width, holes = []) {
  const g = group(parent, name, x, 0, z)
  g.rotation.y = angle
  const trim = group(shell, '外牆踢腳', x, 0, z)
  trim.rotation.y = angle
  let start = -width / 2
  for (const [a, b, sill, top] of [...holes, [width / 2, width / 2, 0, 0]]) {
    if (a > start) {
      panel(g, (start + a) / 2, -0.065, a - start, 0.13)
      box(
        trim,
        wood(walnut),
        (start + a) / 2,
        0.075,
        -0.042,
        a - start,
        0.15,
        0.155,
        0.008,
      )
      box(
        g,
        wood(oak),
        (start + a) / 2,
        H,
        -0.062,
        a - start,
        0.104,
        0.174,
        0.012,
      )
    }
    if (b > a) {
      if (sill) panel(g, (a + b) / 2, -0.065, b - a, 0.13, sill)
      const header =
        name === '陽台牆' ? group(interior, '陽台過梁', x, 0, z) : g
      panel(header, (a + b) / 2, -0.065, b - a, 0.13, H - top, top)
      box(header, wood(oak), (a + b) / 2, H, -0.062, b - a, 0.104, 0.174, 0.012)
      for (const k of [a, b])
        box(header, wood(walnut), k, top / 2, -0.02, 0.07, top, 0.15, 0.01)
      box(
        header,
        wood(oak),
        (a + b) / 2,
        top,
        -0.02,
        b - a + 0.1,
        0.08,
        0.17,
        0.01,
      )
    }
    start = b
  }
  for (const sign of [-1, 1])
    box(
      g,
      wood(walnut),
      sign * (width / 2 + 0.024),
      H / 2,
      -0.054,
      0.117,
      H,
      0.14,
      0.01,
    )
  return g
}
outside(north, '臥室窗牆', -2.9, -5.2, 0, 3.8, [[-1.42, 0.64, 1.02, 2.36]])
outside(north, '陽台牆', 1.9, -4, 0, 5.8, [[-1.8, 0.78, 0, 2.31]])
for (const x of [3.51, 4.39])
  box(shell, wood(oak), x, 0.184, 5.19, 0.09, 0.37, 0.142, 0.009)
box(shell, brass, 3.95, 0.014, 5.2, 0.787, 0.028, 0.155)
const facade = outside(south, '玄關', 0, 5.2, Math.PI, 9.6, [
  [-4.39, -3.51, 0, 2.17],
  [-1.23, 0.4, 1.19, 2.14],
])
export const westWall = outside(west, '西牆', -4.8, 0, Math.PI / 2, 10.4)
const side = outside(east, '樓梯採光', 4.8, 0.6, -Math.PI / 2, 9.2, [
  [1.39, 3.25, 1.43, 2.54],
])
for (const [base, w] of [
  [facade, 9.6],
  [group(north, '床頭飾板', -2.9, 0, -5.2), 3.8],
]) {
  for (let i = 0; i < Math.round(w / 0.2); i++)
    box(
      base,
      wood(i % 2 ? 0xb87b4d : 0xc48a5c),
      -w / 2 + 0.1 + i * 0.2,
      0.46,
      0.005,
      0.197,
      0.78,
      0.027,
      0.004,
    )
  box(base, wood(walnut), 0, 0.842, 0.014, w, 0.053, 0.048, 0.008)
}
const entrance = group(facade, '玄關大門', -3.95, 0, 0)
box(entrance, wood(walnut), 0, 1.07, 0.044, 0.84, 2.14, 0.068, 0.012)
for (let y of [0.62, 1.57])
  box(entrance, wood(oak), 0, y, 0.091, 0.674, 0.79, 0.038, 0.028)
box(entrance, brass, 0.315, 1.06, 0.119, 0.064, 0.224, 0.035, 0.014)
ball(entrance, brass, 0.31, 1.05, 0.171, 0.057, 0.055, 0.054)
box(interior, wall, -2.9, H + 0.07, 0, 3.8, 0.14, 10.4)
box(interior, wall, 1.3, H + 0.07, 0.6, 4.6, 0.14, 9.2)
box(interior, wall, 4.2, H + 0.07, 3, 1.2, 0.14, 4.4)
for (const id of [
  'bedroomEast',
  'bedroomSouth',
  'bedroomJamb',
  'bathNorth',
  'bathEast',
  'bathJamb',
]) {
  const [x, z, w, d] = walls[id],
    wet = id.startsWith('bath')
  panel(partitions, x, z, w, d, H, 0, wet ? 0xe4e8ce : wall)
  for (const y of [0.08, H])
    box(partitions, wood(walnut), x, y, z, w + 0.025, 0.105, d + 0.025, 0.007)
}
for (const [x, z, w, d] of [
  [-1.755, 0, 0.95, 0.1],
  [-1.755, 1.6, 0.95, 0.1],
]) {
  panel(partitions, x, z, w, d, H - 2.13, 2.13)
  box(partitions, wood(oak), x, 2.14, z, w + 0.04, 0.084, d + 0.048)
}
for (const z of [0, 1.6])
  for (const x of [-2.255, -1.255])
    box(partitions, wood(oak), x, 1.066, z, 0.05, 2.13, 0.15)

// Keep the entrance clear and wrap the tile band around the wet area.
for (let j = 0; j < 7; j++) {
  const color = j === 4 ? 0x528e88 : 0xa1c6bb
  const y = 0.169 + j * 0.3
  for (let i = 0; i < 7; i++)
    box(partitions, color, -4.59 + i * 0.33, y, 1.656, 0.325, 0.295, 0.028)
  for (let i = 0; i < 12; i++)
    box(west, color, -4.792, y, 1.81 + i * 0.29, 0.025, 0.295, 0.285)
  for (let i = 0; i < 6; i++)
    box(partitions, color, -1.058, y, 3.34 + i * 0.33, 0.025, 0.295, 0.325)
  for (let i = 0; i < 11; i++)
    box(south, color, -4.63 + i * 0.338, y, 5.155, 0.333, 0.295, 0.025)
}
export function cutaway(walk, az, el) {
  const overhead = el > 1.22
  north.visible = walk || (!overhead && Math.cos(az) > 0.04)
  south.visible = walk || (!overhead && Math.cos(az) < -0.04)
  east.visible = walk || (!overhead && Math.sin(az) < -0.17)
  west.visible = walk || (!overhead && Math.sin(az) > -0.17)
  partitions.scale.y = walk ? 1 : 0.15
  interior.visible = walk
}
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
export const patch = plane(shell, glow, 1.19, 0.029, -2.13, 3.74, 3.34)
patch.rotation.x = -Math.PI / 2
const win = group(north, '鐵道風景窗', -3.29, 1.69, -5.2)
win.scale.set(0.912, 0.86, 0.87)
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
const outsideView = new T.MeshBasicMaterial({ map: view, side: T.DoubleSide })
for (const [g, x, y, w, h] of [
  [facade, -0.415, 1.665, 1.63, 0.95],
  [side, 2.32, 1.985, 1.86, 1.11],
]) {
  plane(g, outsideView, x, y, -0.055, w, h).castShadow = false
  box(g, wood(oak), x, y, 0, 0.05, h, 0.1)
  box(g, wood(oak), x, y - h / 2, 0, w + 0.07, 0.07, 0.15)
}
const horizon = outsideView.clone()
const panorama = mesh(
  interior,
  new T.CylinderGeometry(18, 18, 14, 96, 1, true),
  horizon,
  0,
  2.98,
  0,
)
const uv = panorama.geometry.attributes.uv
for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 - uv.getX(i) * 4)
view.wrapS = T.RepeatWrapping
panorama.castShadow = false
const ground = box(interior, 0x63784e, 0, -1.7, 0, 40, 0.12, 40)
ground.castShadow = false
let night = false,
  bg,
  last = -1
export function sky(state) {
  night = state.night
  bg?.dispose()
  bg = landscape(state.night, state.rain)
  bg.wrapS = T.RepeatWrapping
  horizon.map = bg
  outsideView.map = bg
  last = -1
}
export function animateSky(time, rain) {
  const t = time % 23,
    passing = t > 13 && t < 21
  const frame = passing || rain ? Math.floor(time * 20) : 0
  if (frame === last) return false
  last = frame
  passTrain(t, night)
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
