// Metres, origin at centre of indoor footprint. North (the railway) is -Z.
export const spawn = { x: 3.97, z: 4.55 }
export const stairs = {
  left: 3.6,
  right: 4.8,
  foot: 0.8,
  landing: -3.12,
  rise: 2.72,
  count: 16,
}
export function elevation(x, z) {
  const { left, foot, landing, rise } = stairs
  return x < left || z < -4
    ? 0
    : rise * Math.max(0, Math.min(1, (foot - z) / (foot - landing)))
}
// Each footprint is [centre X, centre Z, width, depth] in world space.
export const furniture = {
  desk: [-3.24, -4.745, 2.4, 0.68],
  bed: [-3.61, -1.66, 1.6, 2.1],
  chair: [-2.68, -3.72, 0.56, 0.56],
  shelf: [-1.39, -3.38, 0.47, 1.92],
  luggage: [-1.595, -1.85, 0.66, 0.8],
  memory: [0.48, -3.15, 2.32, 0.4],
  sofa: [0, -1.5, 0.77, 2.02],
  tea: [1.57, -1.48, 1.08, 0.73],
  media: [3.23, -1.54, 0.42, 2],
  island: [1.33, 2.57, 2, 1],
  seatA: [0.86, 1.71, 0.44, 0.44],
  seatB: [1.8, 1.71, 0.44, 0.44],
  counter: [0.87, 4.64, 3.49, 0.69],
  fridge: [-0.6, 3.855, 0.64, 0.84],
  shoe: [4.49, 3.25, 0.45, 1.26],
  bath: [-3.48, 2.23, 2.08, 0.8],
  sink: [-4.16, 4.756, 0.81, 0.7],
  wc: [-2.46, 4.75, 0.57, 0.73],
  washer: [3.77, -4.68, 0.8, 0.84],
  pots: [-0.36, -4.63, 1.34, 1.04],
}
export const walls = {
  bedroomEast: [-1, -2.6, 0.1, 5.2],
  bedroomSouth: [-3.515, 0, 2.57, 0.1],
  bedroomJamb: [-1.14, 0, 0.28, 0.1],
  bathNorth: [-3.275, 1.6, 3.05, 0.1],
  bathEast: [-1.75, 2.69, 0.1, 2.18],
  bathJamb: [-1.75, 4.91, 0.1, 0.58],
  stairsSide: [stairs.left, -1.6, 0.1, 4.8],
  northWest: [-0.45, -4, 1.1, 0.1],
  northEast: [3.74, -4, 2.12, 0.1],
  balconyGlass: [0.745, -4, 1.29, 0.04],
  showerGlass: [-3.74, 3.53, 2.12, 0.04],
}
export const doors = {
  bedroom: { name: '臥室門', x: -2.23, z: 0, length: 0.95, hinged: true },
  bathroom: {
    name: '浴室拉門',
    x: -1.65,
    z: 3.78,
    length: 0.84,
    vertical: true,
  },
  shower: { name: '濕區玻璃門', x: -2.68, z: 3.62, length: 0.88 },
  balcony: { name: '陽台拉門', x: 1.39, z: -3.91, length: 1.29 },
}
export const doorIds = Object.keys(doors)
export function panel(id, t) {
  const { x, z, length, hinged, vertical } = doors[id]
  const angle = hinged ? (t * Math.PI) / 2 : vertical ? -Math.PI / 2 : 0
  const shift = hinged ? 0 : -length * t
  return {
    x: x + Math.cos(angle) * shift,
    z: z - Math.sin(angle) * shift,
    angle,
    length,
  }
}
export function rectangle([x, z, w, d]) {
  return [x - w / 2, x + w / 2, z - d / 2, z + d / 2]
}
export const fixed = Object.values({ ...walls, ...furniture }).map(rectangle)
