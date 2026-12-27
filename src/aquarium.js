import * as T from 'three'
import {
  box,
  ball,
  group,
  line,
  wood,
  brass,
  target,
  batch,
  mat,
} from './model'
import { furniture } from './plan'
import { profiles, size, care, display, observe } from './fish'

export { display, observe }
export function aquarium(scene) {
  const [x, z] = furniture.aquarium
  const tank = group(scene, '星螢的魚缸', x, 0, z)
  tank.rotation.y = Math.PI / 2
  target('aquarium', tank, 0, 1.31, 0.19)
  const base = group(tank, '水景')
  box(base, wood(0x835034), 0, 0.38, 0, 0.98, 0.7, 0.38, 0.015)
  for (const s of [-1, 1]) {
    box(base, wood(), s * 0.24, 0.38, 0.185, 0.467, 0.63, 0.03, 0.012)
    ball(base, brass, s * 0.043, 0.56, 0.204, 0.014, 0.014, 0.012)
    box(base, wood(), 0, 0.375 + s * 0.35, 0, 1, 0.05, 0.4, 0.012)
  }
  const glass = (color, opacity) =>
    new T.MeshStandardMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      roughness: 0.12,
    })
  box(base, glass(0x5ae5eb, 0.16), 0, 1, 0, 1, 0.5, 0.4)
  box(base, glass(0x189cca, 0.17), 0, 0.98, 0, 0.99, 0.45, 0.39)
  box(base, 0x194c59, 0, 1, -0.195, 0.99, 0.48, 0.008)
  for (const s of [-1, 1]) {
    box(base, 0x86bfc1, s * 0.495, 1, 0.196, 0.007, 0.495, 0.007)
    box(base, 0x334446, 0, 1.241, s * 0.187, 1, 0.018, 0.026, 0.004)
    box(base, 0x334446, s * 0.49, 1.241, 0, 0.02, 0.018, 0.38, 0.004)
  }
  box(base, 0xd6b686, 0, 0.79, 0, 0.99, 0.058, 0.39)
  for (let i = 0; i < 85; i++)
    ball(
      base,
      [0xecc498, 0xaf8968, 0xf8deb3][i % 3],
      0.47 * Math.sin(i * 51),
      0.818,
      0.16 * Math.cos(i * 33),
      0.015,
      0.009,
      0.013,
    )
  for (let i = 0; i < 12; i++) {
    let a = 0.38 * Math.sin(i * 2)
    ball(
      base,
      i % 2 ? 0x647785 : 0x465258,
      a,
      0.84,
      -0.105 + 0.03 * Math.sin(i),
      0.072,
      0.035 + i * 0.003,
      0.052,
    )
    for (let j = -2; j <= 2; j++) {
      const h = 0.05 + 0.065 * (1 + Math.cos(i + j))
      ball(
        base,
        [0x28a881, 0x71be69, 0x378858][i % 3],
        a + j * 0.022,
        0.85 + h * 0.48,
        -0.145,
        0.014,
        h * 0.52,
        0.012,
      ).rotation.z = -j * 0.24
    }
  }
  line(
    base,
    0x70432e,
    [
      [-0.38, 0.84, 0],
      [-0.22, 0.91, -0.06],
      [-0.08, 0.89, -0.11],
      [0.12, 1, -0.14],
    ],
    0.026,
  )
  line(
    base,
    0x70432e,
    [
      [-0.2, 0.9, -0.08],
      [-0.16, 0.96, -0.12],
      [-0.18, 1.06, -0.145],
    ],
    0.013,
  )
  batch(base)
  const lamp = new T.PointLight(0x88faff, 1, 1.7, 1.5)
  tank.add(lamp)
  lamp.position.set(0, 1.17, 0.09)
  const strip = box(tank, mat(0x668899), 0, 1.225, -0.168, 0.92, 0.012, 0.025)
  const ripple = glass(0xbaffff, 0.42)
  const waves = Array.from({ length: 5 }, (_, i) =>
    line(
      tank,
      ripple,
      Array.from({ length: 22 }, (_, k) => [
        k * 0.044 - 0.46,
        1.205 + 0.004 * Math.sin(k + i),
        i * 0.07 - 0.14,
      ]),
      0.003,
    ),
  )
  const bubbles = Array.from({ length: 18 }, (_, i) =>
    ball(tank, ripple, i % 2 ? 0.38 : -0.39, 1, 0.1, 0.006, 0.007, 0.006),
  )
  const pair = profiles.map(({ name, color }, i) => {
    const body = group(tank, name)
    const skin = mat(color)
    skin.emissive.set(color).multiplyScalar(0.22)
    ball(body, skin, 0, 0, 0, 0.058, 0.035, 0.021)
    ball(body, 0xffecd4, 0.009, -0.014, 0, 0.042, 0.023, 0.019)
    const tail = group(body, '尾', -0.044)
    for (const s of [-1, 1]) {
      ball(tail, skin, -0.021, s * 0.012, 0, 0.032, 0.013, 0.006).rotation.z =
        -s * 0.58
      ball(body, 0xffffff, 0.033, 0.008, s * 0.016, 0.009, 0.009, 0.006)
      ball(body, 0x132444, 0.035, 0.009, s * 0.021, 0.005, 0.005, 0.003)
      ball(
        body,
        skin,
        -0.014,
        -0.007,
        s * 0.02,
        0.019,
        0.009,
        0.006,
      ).rotation.z = 0.45
    }
    ball(body, skin, -0.014, 0.03, 0, 0.025, 0.013, 0.005)
    body.position.set(i ? 0.26 : -0.25, 1, 0.055)
    return { body, tail, goal: new T.Vector3(), next: 0 }
  })
  let time = 0
  return (dt, night, player) => {
    time += dt
    const on = care.light
    lamp.intensity = on ? (night ? 0.86 : 0.44) + 0.07 * Math.sin(time * 3) : 0
    strip.material.emissive.set(on ? 0xbaffff : 0)
    ripple.emissive.set(on ? 0x65babb : 0)
    waves.forEach((w, i) => (w.position.x = 0.025 * Math.sin(time * 2 + i)))
    bubbles.forEach((b, i) => {
      b.position.y = 0.83 + ((time * 0.073 + i * 0.113) % 0.37)
      b.position.z = 0.11 + 0.018 * Math.sin(i + time * 4)
    })
    pair.forEach(({ body, tail, goal, next }, i) => {
      const p = body.position,
        other = pair[1 - i].body.position
      const speed = (night ? 0.33 : 1) * (i ? 0.16 : 0.1)
      if (time >= next) {
        const rest = night && Math.random() < 0.6
        const social = Math.random() < (i ? 0.56 : 0.28)
        const near = !i && player?.distanceTo(tank.position) < 2.6
        goal.set(
          rest
            ? i
              ? 0.32
              : -0.32
            : social
              ? other.x
              : Math.random() * 0.67 - 0.335,
          rest ? 0.963 : 0.965 + Math.random() * 0.14,
          near ? 0.09 : i ? 0.015 : 0.08,
        )
        pair[i].next = time + (rest ? 9 : 2 + Math.random() * 3)
      }
      // Confine paths to the open water in front of wood and leaves.
      const direction = goal.clone().sub(p)
      if (p.distanceTo(other) < 0.14)
        direction.addScaledVector(p.clone().sub(other), 3)
      const step = Math.min(speed * dt, direction.length())
      direction.normalize()
      if (step > 0.00001) {
        const angle = Math.atan2(-direction.z, direction.x) - body.rotation.y
        body.rotation.y +=
          Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 5)
        p.addScaledVector(direction, step)
        p.set(
          T.MathUtils.clamp(p.x, -0.34, 0.34),
          T.MathUtils.clamp(p.y, 0.962, 1.11),
          T.MathUtils.clamp(p.z, 0.015, 0.09),
        )
      }
      body.scale.setScalar(size(i))
      tail.rotation.y = 0.52 * Math.sin(time * speed * 95 + i)
    })
  }
}
