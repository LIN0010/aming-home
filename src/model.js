import { furniture } from './plan.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const room = new T.Group(),
  targets = {}
export const walnut = 0x7e472a,
  oak = 0xba7643,
  dark = 0x502e20,
  brass = 0xdfa94f,
  ivory = 0xffedcd,
  ink = 0x293539
let seed = 901
export function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint?.(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function mat(color, map) {
  return new T.MeshStandardMaterial({ color, map: map || null, roughness: 0.8 })
}
const grain = canvas(512, 256, (c, w, h) => {
  c.fillStyle = 'white'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 600; i++) {
    c.strokeStyle = 'rgba(85,32,2,' + rand() * 0.19 + ')'
    c.lineWidth = rand() ** 4 * 7 + 0.4
    let x = rand() * 750 - 240,
      y = rand() * h
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(
      x + 80,
      y + rand() * 12 - 6,
      x + 180,
      y - 4,
      x + rand() * 410,
      y,
    )
    c.stroke()
  }
})
const materials = new Map()
export function wood(color = oak) {
  if (!materials.has(-color)) materials.set(-color, mat(color, grain))
  return materials.get(-color)
}
export function place(p, o, x, y, z) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export function group(p, name, x = 0, y = 0, z = 0) {
  const g = place(p, new T.Group(), x, y, z)
  g.name = name
  return g
}
export function mesh(p, geo, m, x, y, z) {
  if (!m.isMaterial) {
    if (!materials.has(m)) materials.set(m, mat(m))
    m = materials.get(m)
  }
  const o = place(p, new T.Mesh(geo, m), x, y, z)
  o.castShadow = o.receiveShadow = !m.transparent
  return o
}
export const box = (p, m, x, y, z, w, h, d, r = 0) =>
  mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  )
export const ball = (p, m, x, y, z, w, h, d) => {
  let o = mesh(p, new T.SphereGeometry(1, 18, 12), m, x, y, z)
  o.scale.set(w, h, d)
  return o
}
export const cyl = (p, m, x, y, z, r, h, b = r, n = 32) =>
  mesh(p, new T.CylinderGeometry(r, b, h, n), m, x, y, z)
export const plane = (p, m, x, y, z, w, h) =>
  mesh(p, new T.PlaneGeometry(w, h), m, x, y, z)
export function line(p, m, points, r) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
      18,
      r,
      8,
    ),
    m,
    0,
    0,
    0,
  )
}
export const furnishings = {}
export function furnishing(id, name) {
  const [x, z] = furniture[id]
  const model = group(room, name, x, 0, z)
  furnishings[id] = model
  return model
}
export function target(id, o, x, y, z) {
  targets[id] = { o, anchor: place(o, new T.Object3D(), x, y, z) }
}
const shadowMaps = new Map()
export function shade(p, x, y, z, w, d, opacity = 0.5, blur = 0.16) {
  const texture =
    shadowMaps.get(blur) ??
    canvas(128, 128, (c) => {
      // Smooth edges that reach zero before the edge of the plane.
      const image = c.createImageData(128, 128)
      for (let i = 0; i < 128 * 128; i++) {
        const falloff = (u) => Math.max(0, Math.abs(u - 63.5) - 32)
        const distance = Math.hypot(falloff(i % 128), falloff(i >> 7))
        const a =
          Math.exp(-((distance / (9 + blur * 44)) ** 2)) *
          Math.min(1, (32 - distance) / 9)
        image.data.set([55, 22, 4, 255 * a], i * 4)
      }
      c.putImageData(image, 0, 0)
    })
  shadowMaps.set(blur, texture)
  const m = new T.MeshBasicMaterial({
    map: texture,
    depthWrite: false,
    transparent: true,
    opacity,
  })
  const o = plane(p, m, x, y, z, w * 1.52, d * 1.52)
  o.rotation.x = -Math.PI / 2
  return o
}
// Bake the stationary meshes once, retaining the named source groups for picking.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const groups = new Map(),
    inv = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.isMeshBasicMaterial ||
      o.userData.dynamic
    )
      return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    if (!groups.has(o.material)) groups.set(o.material, [])
    groups.get(o.material).push(g)
    o.visible = false
  })
  for (const [m, geos] of groups) mesh(root, mergeGeometries(geos), m, 0, 0, 0)
}
