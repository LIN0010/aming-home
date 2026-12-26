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
export const walls = {
  bedroomEast: [-1, -2.6, 0.1, 5.2],
  bedroomSouth: [-3.515, 0, 2.57, 0.1],
  bedroomJamb: [-1.14, 0, 0.28, 0.1],
  bathNorth: [-3.515, 1.6, 2.57, 0.1],
  bathEast: [-1, 3.4, 0.1, 3.6],
  bathJamb: [-1.14, 1.6, 0.28, 0.1],
  stairsSide: [stairs.left, -1.6, 0.1, 4.8],
  northWest: [-0.45, -4, 1.1, 0.1],
  northEast: [3.74, -4, 2.12, 0.1],
  balconyGlass: [0.745, -4, 1.29, 0.04],
  showerGlass: [-3.575, 3.06, 2.45, 0.052],
}
// Back faces the bathroom partition, leaving 3 cm for the baseboard.
const fridgeBack = walls.bathEast[0] + walls.bathEast[2] / 2 + 0.03
const fridgeDepth = 0.66
const fridgeWidth = 0.611
const counter = [0.87, 4.64, 3.49, 0.69]
// Facing the fridge, right is north (-Z). Leave 25 cm from the counter.
const fridgeZ = rectangle(counter)[2] - 0.25 - fridgeWidth / 2
export const furniture = {
  aquarium: [-4.56, 0.8, 0.4, 1],
  desk: [-3.24, -4.745, 2.4, 0.68],
  bed: [-3.61, -1.1, 1.6, 2.1],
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
  counter,
  fridge: [fridgeBack + fridgeDepth / 2, fridgeZ, fridgeDepth, fridgeWidth],
  shoe: [4.49, 3.25, 0.45, 1.26],
  bath: [-4.28, 4.125, 0.8, 1.9],
  sink: [-2.91, 2.05, 0.84, 0.7],
  wc: [-4.22, 2.05, 0.52, 0.74],
  washer: [3.77, -4.68, 0.8, 0.84],
  pots: [-0.36, -4.63, 1.34, 1.04],
}
export const doors = {
  fridgeDoor: {
    name: '冰箱門',
    x: fridgeBack + fridgeDepth + 0.052,
    z: furniture.fridge[1] - fridgeWidth / 2,
    length: fridgeWidth,
    hinged: true,
    vertical: true,
    clearance: 0.088, // includes the protruding handle
  },
  bedroom: { name: '臥室門', x: -2.23, z: 0, length: 0.95, hinged: true },
  bathroom: {
    name: '浴室拉門',
    x: -2.23,
    z: 1.49,
    length: 0.95,
  },
  shower: { name: '濕區玻璃門', x: -2.35, z: 3.14, length: 1.3 },
  balcony: { name: '陽台拉門', x: 1.39, z: -3.91, length: 1.29 },
}
export const doorIds = Object.keys(doors)
export function panel(id, t) {
  const { x, z, length, hinged, vertical, clearance } = doors[id]
  const angle = (((hinged ? t : 0) - (vertical ? 1 : 0)) * Math.PI) / 2
  const shift = hinged ? 0 : -length * t
  return {
    x: x + Math.cos(angle) * shift,
    z: z - Math.sin(angle) * shift,
    angle,
    length,
    clearance,
  }
}
export function rectangle([x, z, w, d]) {
  return [x - w / 2, x + w / 2, z - d / 2, z + d / 2]
}
export const fixed = Object.values({ ...walls, ...furniture }).map(rectangle)
