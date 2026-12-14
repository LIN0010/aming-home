import { labels, restore, saveKey } from './save'
import { doors } from './plan'
export { labels }
import {
  createIcons,
  Sun,
  Moon,
  CloudSun,
  CloudRain,
  CloudMoon,
  VolumeX,
  Volume2,
  CircleHelp,
  Box,
  Footprints,
  RotateCcw,
  BookOpen,
  X,
  Mouse,
  Move,
} from 'lucide'
import { photo } from './art'
import { sound } from './sound'
const icons = {
  Sun,
  Moon,
  CloudSun,
  CloudRain,
  CloudMoon,
  VolumeX,
  Volume2,
  CircleHelp,
  Box,
  Footprints,
  RotateCcw,
  BookOpen,
  X,
  Mouse,
  Move,
}
const $ = (q) => document.querySelector(q)
const icon = (name) => '<i data-lucide="' + name + '"></i>'
export const state = restore({ getItem: (key) => localStorage.getItem(key) })
let canToggle
let timer,
  lighting,
  muted = true
export function toast(message) {
  clearTimeout(timer)
  $('#toast').textContent = message
  $('#toast').classList.add('show')
  timer = setTimeout(() => $('#toast').classList.remove('show'), 2100)
}
function update() {
  $('#day').innerHTML =
    icon(state.night ? 'moon' : 'sun') + (state.night ? '夜晚' : '白天')
  $('#rain').innerHTML =
    icon(state.rain ? 'cloud-rain' : state.night ? 'cloud-moon' : 'cloud-sun') +
    (state.rain ? '雨天' : '晴天')
  $('#day').title = state.night ? '切換白天' : '切換夜晚'
  $('#rain').title = state.rain ? '切換晴天' : '切換雨天'
  $('#count').textContent =
    state.seen.length + ' / ' + Object.keys(labels).length
  $('#audio').innerHTML = $('#mute').innerHTML = icon(
    muted || !state.volume ? 'volume-x' : 'volume-2',
  )
  $('#mute').ariaLabel = muted ? '開啟聲音' : '靜音'
  $('#volume').value = state.volume
  createIcons({ icons })
  lighting()
  try {
    localStorage.setItem(saveKey, JSON.stringify(state))
  } catch {
    toast('此瀏覽器無法保存進度')
  }
  try {
    sound(state, muted)
  } catch {
    toast('此瀏覽器無法播放聲音')
  }
}
function show(content) {
  $('article').innerHTML = content
  $('dialog').showModal()
}
const pages = [
  [
    '六月十二日　晴',
    '從小站帶回來的車票，還夾在行李箱的皮帶下。\n\n我把桌子搬到窗前。現在只要抬起頭，就能看見南下的列車。',
  ],
  [
    '六月十四日　雨',
    '雨打在屋簷上，收音機裡的歌斷斷續續。\n\n五點十七分，一列橘色的火車慢慢開過。車窗裡有人朝這邊揮了揮手。',
  ],
  [
    '六月十五日　晴',
    '照片洗出來了。那天光線正好，遠山像一層一層摺起的信紙。\n\n下一站，就沿著海岸走吧。',
  ],
]
export function interact(id) {
  if (doors[id]) {
    if (!canToggle(id)) {
      toast('請稍微退後，讓出門片空間')
      return
    }
    state.doors[id] = !state.doors[id]
    toast(doors[id].name + (state.doors[id] ? '已開啟' : '已關閉'))
    update()
    return
  }
  if (!state.seen.includes(id)) state.seen.push(id)
  if (id === 'lamp' || id === 'radio' || id === 'tv') {
    state[id] = !state[id]
    if (id === 'radio' && state.radio) muted = false
    if (id !== 'tv') toast(labels[id] + (state[id] ? '已開啟' : '已關閉'))
  }
  if (id === 'photo')
    show(
      '<h2>窗邊的鐵道</h2><img alt="夕陽下的橘色列車" src="' +
        photo.image.toDataURL() +
        '"><p>六月十二日・阿明攝於回家的路上</p>',
    )
  if (id === 'ticket')
    show(
      '<h2>收藏的車票</h2><div class="ticket">臺灣鐵路　｜　普通車<strong>瑞芳　→　菁桐</strong>民國 75 年 6 月 12 日<br>單程　●　限當日有效<br>№ 061217</div>',
    )
  if (id === 'diary') {
    const i = state.page
    show(
      '<h2>阿明的日記</h2>' +
        pages[i][0] +
        '<p class="paper">' +
        pages[i][1] +
        '</p><nav><button id="prev" ' +
        (!i ? 'disabled' : '') +
        '>← 上一頁</button>' +
        (i + 1) +
        ' / 3<button id="next" ' +
        (i === 2 ? 'disabled' : '') +
        '>下一頁 →</button></nav>',
    )
    $('#prev').onclick = () => {
      state.page--
      interact(id)
    }
    $('#next').onclick = () => {
      state.page++
      interact(id)
    }
  }
  update()
}
export function bind(mode, reset, apply, allow) {
  canToggle = allow
  lighting = apply
  function switchView(walk) {
    mode(walk)
    $('#hint').innerHTML = walk
      ? icon('move') + 'WASD 移動　拖曳環視'
      : icon('mouse') + '拖曳旋轉　·　滾輪縮放'
    createIcons({ icons })
  }
  switchView(false)
  $('#mini').onclick = () => switchView(false)
  $('#walk').onclick = () => switchView(true)
  $('#reset').onclick = reset
  $('#rain').onclick = () => {
    state.rain = !state.rain
    update()
  }
  $('#day').onclick = () => {
    state.night = !state.night
    update()
  }
  $('#audio').onclick = () => {
    $('#sound').hidden = !$('#sound').hidden
    if (!$('#sound').hidden && muted) {
      muted = false
      update()
    }
  }
  $('#mute').onclick = () => {
    muted = !muted
    if (!muted && !state.volume) state.volume = 42
    update()
  }
  $('#volume').oninput = (e) => {
    state.volume = Number(e.target.value)
    muted = false
    update()
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#sound,#audio')) $('#sound').hidden = true
  })
  $('#help').onclick = () => {
    show(
      '<h2>探索小窩</h2><p>微縮視角　拖曳旋轉，滾輪或雙指縮放。按下 ↺ 可回到預設視角。</p><p>第一人稱　用 WASD 或左下搖桿移動，拖曳畫面環視。</p><p>微縮時點家具或金點即可坐下、躺下或進入浴缸。走近時按 E 或點提示，拖曳環顧，再按 E 或點起身離開。</p><p>從玄關直走可上下樓梯，往左走向客廳與廚房。點菱形門標開門，或靠近門口按 E。點電視或沙發上的遙控器，貼上 YouTube 連結觀看。離電視越遠，聲音越小。黑屏時本機影片可續聽，YouTube 會暫停，可按「放大觀看」續播。白點也可操作收音機與臥室物品。</p><p>右上角可切換日夜、晴雨。點喇叭開啟環境音，面板內可靜音與調整音量。</p><button id="pose" class="action">' +
        (state.pose ? '隱藏' : '顯示') +
        '坐姿木偶</button>',
    )
    $('#pose').onclick = () => {
      state.pose = !state.pose
      update()
      $('dialog').close()
    }
  }
  $('#log').onclick = () =>
    show(
      '<h2>探索紀錄</h2>' +
        Object.entries(labels)
          .map(
            ([id, label]) =>
              '<p>' +
              (state.seen.includes(id) ? '✓　' : '○　') +
              label +
              '</p>',
          )
          .join(''),
    )
  $('#close').onclick = () => $('dialog').close()
  $('dialog').onclick = (e) => {
    if (e.target === $('dialog')) $('dialog').close()
  }
  update()
  return switchView
}
