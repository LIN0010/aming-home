// Metres, origin at centre of indoor footprint. North (the railway) is -Z.
export const spawn = { x: 3.23, z: 3.32 }
export const stairs = {
  left: 2.86,
  right: 4,
  foot: 0.08,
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
  desk: [-2.87, -3.615, 1.94, 0.66],
  bed: [-3.15, -2.065, 1.28, 2.0],
  chair: [-2.12, -2.96, 0.52, 0.52],
  shelf: [-1.09, -2.96, 0.4, 1.53],
  memory: [0.19, -3.09, 1.61, 0.39],
  sofa: [0.23, -1.81, 0.74, 1.74],
  tea: [1.39, -1.76, 0.8, 0.62],
  media: [2.55, -1.89, 0.38, 1.83],
  island: [1.12, 1.69, 1.8, 1],
  seatA: [0.69, 0.875, 0.44, 0.44],
  seatB: [1.54, 0.875, 0.44, 0.44],
  counter: [0.815, 3.61, 2.77, 0.66],
  fridge: [-0.9, 3.51, 0.62, 0.78],
  shoe: [3.755, 2.56, 0.37, 1.08],
  bath: [-2.81, 0.56, 1.9, 0.8],
  sink: [-3.44, 3.56, 0.79, 0.67],
  wc: [-2.22, 3.55, 0.57, 0.73],
  washer: [3.23, -4.69, 0.72, 0.72],
  pots: [-0.25, -4.69, 0.8, 0.69],
}
export const walls = {
  bedroomEast: [-0.8, -2.4, 0.1, 3.2],
  bedroomSouth: [-2.925, -0.8, 2.15, 0.1],
  bedroomJamb: [-0.9, -0.8, 0.2, 0.1],
  bathNorth: [-2.8, -0.11, 2.4, 0.1],
  bathEast: [-1.6, 1.04, 0.1, 2.4],
  bathJamb: [-1.6, 3.54, 0.1, 0.92],
  stairsSide: [stairs.left, -1.96, 0.1, 4.08],
  northWest: [-1.91, -4, 4.18, 0.1],
  northEast: [3.4, -4, 1.2, 0.1],
  balconyGlass: [0.835, -4, 1.31, 0.04],
  showerGlass: [-3.245, 2, 1.51, 0.04],
}
export const doors = {
  bedroom: { name: '臥室門', x: -1.85, z: -0.8, length: 0.85, hinged: true },
  bathroom: {
    name: '浴室拉門',
    x: -1.5,
    z: 2.24,
    length: 0.84,
    vertical: true,
  },
  shower: { name: '濕區玻璃門', x: -2.49, z: 2.09, length: 0.84 },
  balcony: { name: '陽台拉門', x: 1.49, z: -3.91, length: 1.31 },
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
