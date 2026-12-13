import { doorIds } from './plan.js'
export const labels = {
  lamp: '檯燈',
  radio: '收音機',
  diary: '日記',
  photo: '照片',
  ticket: '車票',
  tv: '電視',
}
export const saveKey = 'aming-home-v2'
export function restore(storage) {
  const state = {
    rain: false,
    night: false,
    lamp: true,
    radio: false,
    tv: false,
    pose: false,
    volume: 42,
    page: 0,
    seen: [],
    doors: {},
  }
  try {
    const data = JSON.parse(
      storage.getItem(saveKey) ?? storage.getItem('aming-room-v1'),
    )
    if (!data) return state
    for (const key of ['night', 'rain', 'lamp', 'radio', 'tv', 'pose'])
      if (typeof data[key] === 'boolean') state[key] = data[key]
    if (Number.isFinite(data.volume))
      state.volume = Math.min(100, Math.max(0, data.volume))
    if (Number.isInteger(data.page) && data.page >= 0 && data.page < 3)
      state.page = data.page
    if (Array.isArray(data.seen))
      state.seen = [
        ...new Set(data.seen.filter((id) => Object.hasOwn(labels, id))),
      ]
    for (const id of doorIds) state.doors[id] = data.doors?.[id] === true
  } catch {
    /* Ignore malformed or unavailable storage. Never import coordinates. */
  }
  return state
}
