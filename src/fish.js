import template from './fish.html?raw'
export const profiles = [
  { name: '之之', color: '#52eaff' },
  { name: '小西', color: '#ff91ed' },
]
const key = 'aming-starlight-v1'
function fresh() {
  return { food: 0, fat: 0, pets: 0, mood: '悠閒', last: 0 }
}
export const care = { light: true, fish: [fresh(), fresh()] }
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (typeof saved?.light === 'boolean') care.light = saved.light
  care.fish.forEach((_, i) => {
    const f = saved?.fish?.[i]
    if (
      f &&
      [f.food, f.pets, f.last].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) &&
      typeof f.mood === 'string'
    )
      care.fish[i] = {
        ...f,
        fat: Number.isInteger(f.fat) ? Math.max(0, Math.min(12, f.fat)) : 0,
      }
  })
} catch {}
const growth = (i) => Math.min(100, care.fish[i].food * 5)
export const size = (i) => 0.88 + growth(i) * 0.005
export const display = document.createElement('dialog')
display.id = 'starlight'
const host = document.createElement('div')
display.append(host)
document.body.append(display)
const root = host.attachShadow({ mode: 'open' })
root.innerHTML = template
const $ = (id) => root.getElementById(id)
const canvas = $('tank'),
  ctx = canvas.getContext('2d')
ctx.scale(2, 2)
const W = 360,
  H = 382
const random = (a, b) => a + Math.random() * (b - a)
const fish = profiles.map((p, i) => ({
  x: i ? 248 : 110,
  y: i ? 225 : 140,
  dir: i ? -1 : 1,
  tx: 180,
  ty: 150,
  petUntil: 0,
  lastEat: 0,
  next: 2,
}))
const food = [],
  hearts = []
const bubbles = Array.from({ length: 16 }, () => ({
  x: random(14, 346),
  y: random(25, 360),
  r: random(1, 4),
  speed: random(12, 30),
}))
let time = 0,
  messageUntil = 0,
  selected = 0,
  night = false
function say(s, duration = 3) {
  $('message').textContent = '「' + s + '」'
  messageUntil = time + duration
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(care))
  } catch {
    say('無法儲存進度')
  }
}
function feed(x = random(45, 315)) {
  if (food.length >= 18) {
    say('等等！飼料已經下成雨了！')
    return
  }
  food.push({ x: Math.max(22, Math.min(338, x)), y: 25, speed: random(24, 41) })
  say('飯飯！！', 1.5)
}
function touch(i) {
  selected = i
  const f = fish[i],
    data = care.fish[i]
  data.pets++
  data.last = Date.now()
  f.petUntil = time + 2
  for (let j = 0; j < 6; j++)
    hearts.push({
      x: f.x + random(-30, 30),
      y: f.y - 15,
      life: random(1, 2),
      dx: random(-13, 13),
    })
  say(
    profiles[i].name +
      '：' +
      (i ? ['星螢，摸摸！', '再摸一下嘛～'] : ['♡ 咕嚕咕嚕 ♡', '手手暖暖的。'])[
        Math.floor(random(0, 2))
      ],
  )
  data.mood = '幸福'
  save()
}
$('feed').onclick = () => feed()
$('pet').onclick = () => touch(selected)
$('light').onclick = () => {
  care.light = !care.light
  save()
}
$('returnHome').onclick = () => display.close()
profiles.forEach((p, i) => {
  $('fish' + i).style.color = p.color
  $('fish' + i).onclick = () => {
    selected = i
    say(i ? '一起去探險吧！' : '我在這裡陪妳～')
  }
})
const choice = $('choice')
function ask(prompt, options) {
  choice.hidden = false
  const text = document.createElement('p')
  text.textContent = prompt
  choice.replaceChildren(text)
  for (const [label, action] of [...options, ['取消', () => {}]]) {
    const b = document.createElement('button')
    b.textContent = label
    b.onclick = () => {
      choice.hidden = true
      action()
    }
    choice.append(b)
  }
}
$('reset').onclick = () =>
  ask(
    '想重養誰？',
    ['之之', '小西', '全部'].map((name, i) => [
      name,
      () =>
        ask('確定清除' + name + '的養成紀錄？', [
          [
            '確認重養',
            () => {
              food.length = hearts.length = 0
              fish.forEach((f, j) => {
                if (i === 2 || i === j) {
                  care.fish[j] = fresh()
                  f.petUntil = 0
                  f.lastEat = time
                }
              })
              selected = i % 2
              save()
              say('咕嚕……今天有好吃的嗎？', 5)
            },
          ],
        ]),
    ]),
  )
canvas.addEventListener('pointerdown', (e) => {
  const box = canvas.getBoundingClientRect()
  const x = ((e.clientX - box.left) * W) / box.width,
    y = ((e.clientY - box.top) * H) / box.height
  let hit = -1,
    nearest = Infinity
  fish.forEach((f, i) => {
    const fat = fullness(i),
      d = Math.hypot(x - f.x, y - f.y)
    if (
      Math.abs(x - f.x) < 45 + fat * 4 &&
      Math.abs(y - f.y) < 22 + fat * 3 &&
      d < nearest
    ) {
      hit = i
      nearest = d
    }
  })
  if (hit >= 0) touch(hit)
  else feed(x)
})
function glyph(text, x, y, color, size = 14, glow = 0) {
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = glow
  ctx.font = 'bold ' + size + 'px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
  ctx.shadowBlur = 0
}
const sand = Array.from({ length: 95 }, () => ({
  x: random(4, 356),
  y: random(347, 379),
  s: Math.random() > 0.7 ? '°' : '·',
}))
const stars = Array.from({ length: 30 }, () => ({
  x: random(10, 350),
  y: random(35, 340),
  phase: random(0, 6),
}))
function drawWater() {
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#123b56')
  bg.addColorStop(0.45, '#0a243e')
  bg.addColorStop(1, '#06172c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#67dfff06'
    ctx.beginPath()
    ctx.moveTo(60 + i * 130, 25)
    ctx.lineTo(120 + i * 130, 25)
    ctx.lineTo(25 + i * 130, 330)
    ctx.lineTo(-50 + i * 130, 330)
    ctx.fill()
  }
  stars.forEach((s) => {
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(time + s.phase)
    glyph('·', s.x, s.y, '#91dcfa', 12)
  })
  ctx.globalAlpha = 1
  for (let x = 0; x < 370; x += 9)
    glyph('~', x, 22 + Math.sin(x * 0.045 + time * 2) * 2, '#66cfdf', 15, 3)
  sand.forEach((s) => glyph(s.s, s.x, s.y, '#597d97', 13))
  for (const [x, n] of [
    [19, 5],
    [36, 3],
    [67, 2],
    [291, 3],
    [320, 6],
    [339, 4],
  ]) {
    for (let i = 0; i < n; i++) {
      const sway = Math.sin(time * 1.7 + i * 0.55 + x) * i * 1.3
      glyph(
        i % 2 ? '(' : ')',
        x + sway,
        348 - i * 11,
        i % 2 ? '#30c6b0' : '#42e2c2',
        16,
        4,
      )
    }
  }
  glyph('✧', 89, 350, '#f3bc89', 17, 4)
  glyph('@', 262, 351, '#b991cc', 16, 3)
  if (!care.light) {
    ctx.fillStyle = '#020918aa'
    ctx.fillRect(0, 0, W, H)
  }
}
// The original temporary plumpness can subside, earned growth never does.
function fullness(i) {
  return Math.max(care.fish[i].fat, growth(i) * 0.06)
}
function drawFish(f, i) {
  const fat = fullness(i)
  ctx.save()
  ctx.translate(f.x, f.y + Math.sin(time * 3) * 2)
  ctx.scale(-f.dir, 1)
  const happy = time < f.petUntil
  const radius = 15 + fat * 2.9
  const length = 26 + fat * 3.3
  const color = profiles[i].color
  const eye = happy ? '^' : fat >= 10 ? '−' : 'o'
  const tail = Math.sin(time * (food.length ? 14 : night ? 3 : 7)) * 4
  glyph('<', -length - 8, 0, color, 22, 8)
  glyph(eye, -length + 5, -2, color, 19, 8)
  const rings = 3 + Math.floor(fat / 2)
  for (let j = 0; j < rings; j++) {
    const ratio = (j + 0.5) / rings
    const x = -length + 16 + ratio * (length * 2 - 17)
    const height = radius * (0.65 + 0.4 * Math.sin(ratio * Math.PI))
    ctx.save()
    ctx.translate(x, Math.sin(time * 4 + j * 0.65) * 1.2)
    ctx.scale(1, height / 15)
    glyph(')', 0, 0, color, 25, 7)
    ctx.restore()
  }
  glyph('>', length + 5, tail * 0.45, color, 21, 7)
  glyph('<', length + 17, tail, color, 23, 7)
  if (fat >= 6) glyph('⌣', -length + 7, 9, '#ff9cc1', 11, 4)
  ctx.restore()
}
function eat(i, target) {
  food.splice(food.indexOf(target), 1)
  const f = fish[i],
    data = care.fish[i]
  data.food++
  data.fat = Math.min(12, data.fat + 1)
  f.lastEat = time
  data.last = Date.now()
  selected = i
  data.mood = data.fat >= 9 ? '好撐' : '滿足'
  save()
  if (data.fat >= 12) {
    say('我已經是河豚了！嗝！')
    for (let j = 0; j < 9; j++)
      bubbles.push({
        x: f.x + random(-32, 32),
        y: f.y,
        r: random(2, 6),
        speed: random(35, 65),
      })
    if (bubbles.length > 40) bubbles.splice(0, bubbles.length - 40)
  } else if (data.fat >= 8) say('妳是想把我養成鮪魚嗎？')
  else if (data.fat >= 5) say('我的括號好像變多了……')
  else say(i ? '搶到了！再來！' : '好吃！再一顆！', 2)
}
function moveFish(f, i, dt) {
  const other = fish[1 - i],
    data = care.fish[i],
    fat = fullness(i)
  const margin = 54 + fat * 3.3
  const distance = (p) => Math.hypot(p.x - f.x, p.y - f.y)
  const target = food.reduce(
    (best, p) => (!best || distance(p) < distance(best) ? p : best),
    null,
  )
  if (time >= f.next) {
    const rest = night && Math.random() < 0.6
    const follow = Math.random() < (i ? 0.55 : 0.28)
    f.tx = rest ? 105 + i * 102 : follow ? other.x : random(margin, W - margin)
    f.ty = rest ? 268 : follow ? other.y : random(84, 292)
    f.next = time + (rest ? 10 : random(3, 6))
  }
  let tx = target ? target.x : f.tx,
    ty = target ? target.y : f.ty
  if (!target && distance(other) < 100 + fat * 4) {
    ty = other.y + (f.y < other.y ? -85 : 85)
    tx += f.x < other.x ? -50 : 50
  }
  tx = Math.max(margin, Math.min(W - margin, tx))
  ty = Math.max(45 + fat * 2.5, Math.min(327 - fat * 2.5, ty))
  const dx = tx - f.x,
    dy = ty - f.y,
    dist = Math.hypot(dx, dy)
  if (Math.abs(dx) > 4) f.dir = Math.sign(dx)
  const speed =
    ((target ? 112 : night ? 12 : 32) * (i ? 1.24 : 1)) / (1 + fat * 0.065)
  if (dist > 1) {
    const step = Math.min(dist, speed * dt)
    f.x += (dx / dist) * step
    f.y += (dy / dist) * step
  }
  if (target && dist < 7) eat(i, target)
  if (data.fat > 0 && time - f.lastEat > 12) {
    data.fat--
    f.lastEat = time
    save()
  }
  data.mood =
    time < f.petUntil
      ? '幸福'
      : food.length
        ? '興奮'
        : fat >= 9
          ? '好撐'
          : time - f.lastEat < 3 && data.food
            ? '滿足'
            : night
              ? '睏睏'
              : i
                ? '好奇'
                : '悠哉'
}
function status() {
  const fat = fullness(selected),
    data = care.fish[selected]
  const set = (id, text) => {
    if ($(id).textContent !== text) $(id).textContent = text
  }
  set(
    'size',
    '體型　' +
      (fat >= 12
        ? '河豚模式'
        : fat >= 8
          ? '超級胖'
          : fat >= 5
            ? '圓滾滾'
            : fat >= 2
              ? '微胖'
              : '小魚苗'),
  )
  set('count', '已吃 ' + data.food + ' 顆')
  set('mood', '心情　' + data.mood)
  set('light', care.light ? '☀ 燈亮' : '☾ 燈暗')
  profiles.forEach((p, i) => {
    const id = 'fish' + i
    set(id, p.name + ' ' + growth(i) + '% ♡' + care.fish[i].pets)
    if ($(id).getAttribute('aria-pressed') !== String(i === selected))
      $(id).setAttribute('aria-pressed', i === selected)
  })
  if (time > messageUntil)
    say(
      fat >= 9
        ? '我需要游泳減肥了……'
        : fat >= 4
          ? '吃飽了，陪我玩嘛。'
          : night
            ? '一起靠著水草睡吧…'
            : selected
              ? '水草後面有什麼呀？'
              : '咕嚕咕嚕……',
    )
}
display.onclose = () => {
  food.length = hearts.length = 0
  choice.hidden = true
  save()
}
export function observe(dark) {
  night = dark
  display.showModal()
  say(night ? '噓……水草睡著了。' : '咕嚕……今天有好吃的嗎？', 5)
  swim(0)
}
export function swim(dt) {
  if (!choice.hidden) return
  time += dt
  drawWater()
  for (const b of bubbles) {
    b.y -= b.speed * dt
    if (b.y < 25) {
      b.y = 350
      b.x = random(12, 348)
    }
    ctx.strokeStyle = '#54c8ff88'
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.arc(
      b.x + Math.sin(time * 1.5 + b.y * 0.03) * 4,
      b.y,
      b.r,
      0,
      Math.PI * 2,
    )
    ctx.stroke()
  }
  food.forEach((p) => {
    p.y = Math.min(325, p.y + p.speed * dt)
    glyph('✦', p.x, p.y, '#ffcc76', 12, 6)
  })
  fish.forEach((f, i) => moveFish(f, i, dt))
  fish.forEach(drawFish)
  for (let i = hearts.length - 1; i >= 0; i--) {
    const h = hearts[i]
    h.life -= dt
    h.y -= 31 * dt
    h.x += h.dx * dt
    if (h.life <= 0) {
      hearts.splice(i, 1)
      continue
    }
    ctx.globalAlpha = Math.min(1, h.life)
    glyph('♡', h.x, h.y, '#ff9fbe', 18, 6)
  }
  ctx.globalAlpha = 1
  status()
}
