export const profiles = [
  { name: '之之', color: '#52eaff' },
  { name: '小西', color: '#ff91ed' },
]
const key = 'aming-starlight-v1'
function fresh() {
  return { food: 0, pets: 0, mood: '悠閒', last: 0 }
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
      care.fish[i] = f
  })
} catch {}
const growth = (i) => Math.min(100, care.fish[i].food * 5)
export const size = (i) => 0.88 + growth(i) * 0.005
export const display = document.createElement('dialog')
display.id = 'starlight'
display.innerHTML = `
<div class="ocean">
<div class="mast"><strong>✧ 星螢的魚缸 <small>STARLIGHT AQUARIUM</small></strong><button id="returnHome">返回小窩 ↗</button></div>
<div class="reef">
<div class="tide"></div>
<div class="garden"></div>
${profiles.map((p) => `<button class="pet" style="color:${p.color}" aria-label="${p.name}"><b>&gt;&lt;(((°&gt;</b><small>${p.name}</small></button>`).join('')}
</div>
<div class="fishinfo"></div>
<div class="actions"><button class="feed">✦ 餵食</button><button class="petting">♡ 摸摸</button><button class="light"></button><button class="reset">重養</button></div>
<div class="choice" hidden></div>
</div>`
document.body.append(display)
const get = (s) => display.querySelector(s),
  reef = get('.reef'),
  info = get('.fishinfo'),
  choice = get('.choice')
const pellets = []
let selected = 0,
  night = false,
  clock = 0,
  until = 0
function status(message) {
  const f = care.fish[selected],
    p = profiles[selected]
  info.style.color = p.color
  info.textContent =
    p.name +
    ' · ' +
    f.mood +
    '　成長 ' +
    growth(selected) +
    '%　飼料 ' +
    f.food +
    '　摸摸 ' +
    f.pets +
    '　「' +
    (message ||
      (night ? '晚安呀…' : selected ? '去探險吧！' : '陪我慢慢游～')) +
    '」'
  get('.light').textContent = care.light ? '☀ 燈亮' : '☾ 燈暗'
  display.classList.toggle('dim', !care.light)
  pets.forEach(({ el }, i) => el.setAttribute('aria-pressed', i === selected))
}
function save(message) {
  status(message)
  try {
    localStorage.setItem(key, JSON.stringify(care))
  } catch {
    info.textContent += '（無法儲存）'
  }
}
function symbol(text, parent = reef) {
  const el = document.createElement('i')
  el.textContent = text
  parent.append(el)
  return el
}
get('.tide').textContent = '﹏'.repeat(180)
for (let i = 0; i < 19; i++) {
  const plant = symbol(
    [
      '  )\n (\n  )\n (',
      ' .*\n/|\\\n |',
      ' .•°\n◢██◣',
      '  (\n   )\n  (\n   )\n  (',
    ][i % 4],
    get('.garden'),
  )
  plant.style.left = i * 5.5 + '%'
  plant.style.color = ['#45dbac', '#80d5a8', '#436494', '#299e91'][i % 4]
  plant.style.animationDelay = -i * 0.53 + 's'
}
for (let j = 0; j < 32; j++) {
  const b = symbol(j % 3 ? '◦' : '○')
  b.className = 'air'
  b.style.left = ((j * 37) % 100) + '%'
  b.style.animationDelay = -j * 1.71 + 's'
}
const pets = profiles.map((p, i) => {
  const el = display.querySelectorAll('.pet')[i]
  el.onclick = (e) => {
    e.stopPropagation()
    touch(i)
  }
  return {
    el,
    x: i ? 0.69 : 0.3,
    y: i ? 0.58 : 0.35,
    tx: 0.5,
    ty: 0.5,
    next: 0,
  }
})
function touch(i) {
  selected = i
  const f = care.fish[i]
  f.pets++
  f.last = Date.now()
  f.mood = i ? '興奮' : '幸福'
  const heart = symbol('♥', pets[i].el)
  heart.className = 'love'
  heart.onanimationend = () => heart.remove()
  save(i ? '嘿嘿！再一下！' : '好舒服呀～')
}
function feed(x, y) {
  if (pellets.length >= 24) return
  const el = symbol('✦')
  el.className = 'crumb'
  pellets.push({
    el,
    x: Math.max(0.14, Math.min(0.86, x)),
    y: Math.max(0.18, Math.min(0.72, y)),
  })
}
reef.onclick = (e) => {
  const r = reef.getBoundingClientRect()
  feed((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
}
get('.feed').onclick = () => feed(0.2 + Math.random() * 0.6, 0.06)
get('.petting').onclick = () => touch(selected)
get('.light').onclick = () => {
  care.light = !care.light
  save()
}
function clearFood() {
  for (const f of pellets) f.el.remove()
  pellets.length = 0
}
function ask(prompt, options) {
  choice.hidden = false
  choice.textContent = prompt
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
get('.reset').onclick = () =>
  ask(
    '想重養誰？',
    ['之之', '小西', '全部'].map((name, i) => [
      name,
      () =>
        ask('確定清除' + name + '的養成紀錄？', [
          [
            '確認重養',
            () => {
              clearFood()
              care.fish = care.fish.map((f, j) =>
                i === 2 || i === j ? fresh() : f,
              )
              selected = i % 2
              save()
            },
          ],
        ]),
    ]),
  )
get('#returnHome').onclick = () => display.close()
display.onclose = () => {
  clearFood()
  choice.hidden = true
  display.querySelectorAll('.love').forEach((h) => h.remove())
}
export function observe(dark) {
  night = dark
  display.showModal()
  status()
  swim(0)
}
export function swim(dt) {
  if (!choice.hidden) return
  clock += dt
  const w = reef.clientWidth,
    h = reef.clientHeight
  const distance = (a, b) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h)
  for (const f of pellets) {
    f.y = Math.min(0.74, f.y + dt * 0.055)
    f.el.style.left = f.x * 100 + '%'
    f.el.style.top = f.y * 100 + '%'
  }
  pets.forEach((p, i) => {
    const other = pets[1 - i]
    if (clock > p.next) {
      const rest = night && Math.random() < 0.6
      if (clock > until && Math.random() < 0.35) until = clock + 4
      p.tx = rest
        ? i
          ? 0.77
          : 0.23
        : clock < until
          ? 0.5 + 0.18 * Math.sin(clock * 0.5) + (i ? 0.13 : -0.13)
          : Math.random() * 0.72 + 0.14
      p.ty = rest ? 0.72 : clock < until ? 0.48 : 0.2 + Math.random() * 0.52
      if (!rest && clock >= until && Math.random() < (i ? 0.52 : 0.22)) {
        p.tx = other.x
        p.ty = other.y
      }
      p.next = clock + (rest ? 9 : 2 + Math.random() * 2)
    }
    const food = pellets.reduce(
      (best, f) => (!best || distance(p, f) < distance(p, best) ? f : best),
      null,
    )
    const goal = food || { x: p.tx, y: p.ty }
    const d = distance(p, goal)
    const rate = Math.min(
      1,
      (dt * (i ? 94 : 72) * (food ? 2 : night ? 0.3 : 1)) / Math.max(1, d),
    )
    if (Math.abs(goal.x - p.x) * w > 3)
      p.el.firstChild.style.transform =
        'scaleX(' + (goal.x > p.x ? 1 : -1) + ')'
    p.x += (goal.x - p.x) * rate
    p.y += (goal.y - p.y) * rate
    if (!food && distance(p, other) < Math.min(164, w * 0.35))
      p.y = Math.max(0.2, Math.min(0.76, p.y + (i ? 1 : -1) * dt * 0.62))
    if (food && distance(p, food) < 17) {
      pellets.splice(pellets.indexOf(food), 1)
      food.el.remove()
      const f = care.fish[i]
      f.food++
      f.last = Date.now()
      f.mood = '滿足'
      selected = i
      save(i ? '搶到了！' : '謝謝招待～')
    }
    p.el.style.left = p.x * 100 + '%'
    p.el.style.top = p.y * 100 + '%'
    p.el.style.fontSize = Math.min(28, w / 23, h / 10) * size(i) + 'px'
  })
}
