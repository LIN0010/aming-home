import { loadAPI, videoId, playerError } from './youtube'
import { projection, clearView } from './tvProjection'
import { localPlayer, tvLevel } from './tvAudio'
import { tvPlane } from './living'

const $ = (id) => document.getElementById(id)
const dialog = $('tvDialog'),
  display = $('display'),
  bar = $('broadcast')
const link = $('videoLink'),
  play = $('playTV'),
  volume = $('tvVolume')
const storageKey = 'aming-home-youtube'
const watchURL = (id) => 'https://www.youtube.com/watch?v=' + id
let recent = ''
try {
  recent = localStorage.getItem(storageKey) || ''
} catch {}

export function setupTV({
  faceTV,
  onSofa,
  sit,
  power,
  release,
  redraw,
  obstacles,
}) {
  let session,
    player,
    ready,
    playing,
    timer,
    expanded = false
  let distance = 0,
    lastLevel
  const centre = tvPlane.position.clone()
  function applyLevel() {
    if (!ready) return
    const level = tvLevel(Number(volume.value), distance)
    if (level !== lastLevel) player.setVolume(level)
    lastLevel = level
  }
  function setExpanded(value) {
    if (!value && expanded && session) faceTV()
    expanded = value
    release()
    bar.classList.toggle('expanded', value)
    $('tvSize').textContent = value ? '返回房間視野' : '放大觀看'
    $('tvSize').setAttribute('aria-pressed', String(value))
    redraw()
  }
  $('tvSize').onclick = () => setExpanded(!expanded)
  function notice(text, error = false) {
    $('tvMessage').textContent = text
    $('tvNotice').hidden = !text
    $('externalTV').hidden = !error
  }
  function playback(active) {
    playing = active
    play.textContent = active ? '暫停' : '播放'
  }
  function pause() {
    if (session) session.resume = false
    if (ready) player.pauseVideo()
    playback(false)
  }
  function destroy() {
    clearTimeout(timer)
    session = null
    setExpanded(false)
    $('tvSize').disabled = true
    // An iframe can disappear during network failure or page teardown.
    try {
      if (ready) player.pauseVideo()
      player?.destroy()
    } catch {
      // Removing the iframe also stops media when postMessage fails.
    }
    player = null
    ready = false
    lastLevel = undefined
    display.replaceChildren()
    display.hidden = true
    play.disabled = volume.disabled = true
    playback(false)
  }
  function off() {
    if (bar.hidden) return
    destroy()
    bar.hidden = true
    power(false)
    redraw()
  }
  function open() {
    release()
    pause()
    link.value = recent
    $('invalidLink').textContent = ''
    $('watch').textContent =
      onSofa() || !bar.hidden ? '載入影片' : '坐上沙發觀看'
    dialog.showModal()
    link.select()
  }
  function start(id, file) {
    destroy()
    const current = (session = { id, local: !!file })
    bar.hidden = false
    display.hidden = true
    faceTV()
    power(true)
    if (id) $('externalTV').href = watchURL(id)
    notice(file ? '' : '正在連線至 YouTube…')
    function fail(code) {
      if (session !== current) return
      destroy()
      notice(
        file ? '無法播放此檔案，請更換影片格式。' : playerError(code),
        !file,
      )
      redraw()
    }
    const events = {
      onReady() {
        if (session !== current) return
        clearTimeout(timer)
        ready = true
        $('tvSize').disabled = false
        play.disabled = volume.disabled = false
        applyLevel()
        if (document.hidden || document.querySelector('dialog[open]')) pause()
        else if (current.local || !display.hidden) player.playVideo()
        else current.resume = true
      },
      onStateChange(e) {
        if (session !== current) return
        if (
          e.data === 1 &&
          (document.hidden || document.querySelector('dialog[open]'))
        )
          return pause()
        if (!current.local && display.hidden && e.data === 1) {
          player.pauseVideo()
          return
        }
        playback(e.data === 1 || e.data === 3)
      },
      onAutoplayBlocked() {
        if (session === current) {
          playback(false)
          play.textContent = '點此播放'
        }
      },
      onError(e) {
        fail(e.data)
      },
    }
    if (file) {
      notice('')
      distance = 0
      player = localPlayer(file, display, events)
      events.onReady()
      redraw()
      return
    }
    // Never start a YouTube stream during a camera transition.
    current.mount = () => {
      loadAPI()
        .then((YT) => {
          if (session !== current) return
          if (current.shown) notice('')
          display.hidden = !current.shown
          const mount = document.createElement('div')
          display.append(mount)
          timer = setTimeout(() => fail(), 16000)
          player = new YT.Player(mount, {
            width: '100%',
            height: '100%',
            videoId: id,
            playerVars: {
              controls: 1,
              playsinline: 1,
              origin: location.origin,
            },
            events,
          })
          player.getIframe().title = 'YouTube 客廳電視'
        })
        .catch(() => fail())
    }
    redraw()
  }
  $('tune').onsubmit = (e) => {
    e.preventDefault()
    const id = videoId(link.value.trim())
    if (!id) {
      $('invalidLink').textContent = '無法辨識影片，請貼上完整的 YouTube 連結。'
      return
    }
    recent = link.value.trim()
    try {
      localStorage.setItem(storageKey, recent)
    } catch {}
    dialog.close()
    if (bar.hidden && !onSofa()) sit()
    start(id)
  }
  $('pickVideo').onclick = () => $('videoFile').click()
  $('videoFile').onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    dialog.close()
    if (bar.hidden && !onSofa()) sit()
    start(null, file)
  }
  $('cancelTV').onclick = () => dialog.close()
  $('remote').onclick = $('retune').onclick = open
  $('powerOff').onclick = off
  play.onclick = () => {
    if (!ready) return
    if (session && !session.local && display.hidden) {
      session.resume = true
      faceTV()
      redraw()
    } else if (playing) pause()
    else player.playVideo()
  }
  volume.oninput = () => {
    if (!ready) return
    if (Number(volume.value)) player.unMute()
    lastLevel = undefined
    applyLevel()
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('pagehide', off)
  new MutationObserver(() => {
    if (document.querySelector('dialog[open]')) pause()
  }).observe(document.querySelector('dialog'), {
    attributes: true,
    attributeFilter: ['open'],
  })

  // Door motion and player movement can change the sightline. Looking around
  // changes the projection, but does not require a new furniture raycast.
  let lastEye, visible
  function render(camera, moving, doorsMoved) {
    if (doorsMoved) lastEye = null
    $('remote').hidden = !onSofa() || moving || !bar.hidden
    if (!session || (moving && session.mount)) return
    distance = camera.position.distanceTo(tvPlane.getWorldPosition(centre))
    applyLevel()
    // Move only the CSS box. Never detach/reparent an iframe during playback.
    const fit =
      !expanded && projection(camera, tvPlane, innerWidth, innerHeight)
    if (fit && !lastEye?.equals(camera.position)) {
      visible = clearView(camera.position, tvPlane, obstacles)
      lastEye = camera.position.clone()
    }
    const inline = fit && visible
    // Never mount a hidden or undersized YouTube iframe. Expansion is opt-in.
    if (
      !expanded &&
      !inline &&
      !session.local &&
      (session.shown !== false || session.hadFit !== !!fit)
    ) {
      session.hadFit = !!fit
      notice(
        !fit
          ? '電視未完整入鏡或小於 200 × 200。請轉向電視、調整視窗或選擇放大觀看。'
          : '電視被遮擋，請調整座位或選擇放大觀看。',
      )
      $('tvSize').disabled = false
    } else if ((expanded || inline) && !session.shown && !session.local) {
      notice(session.mount ? '正在連線至 YouTube…' : '')
    }
    const shown = !!(expanded || inline)
    const mode = expanded ? 'cinema' : 'screen'
    if (display.className !== mode) display.className = mode
    display.style.width = inline ? fit.width + 'px' : ''
    display.style.height = inline ? fit.height + 'px' : ''
    display.style.transform = inline ? fit.transform : ''
    if (shown !== session.shown) {
      session.shown = shown
      if (!shown && !session.local && ready) {
        session.resume = playing
        player.pauseVideo()
        playback(false)
      }
      display.hidden = !shown
      if (
        shown &&
        session.resume &&
        ready &&
        !document.hidden &&
        !document.querySelector('dialog[open]')
      ) {
        session.resume = false
        player.playVideo()
      }
    }
    if (session.mount && shown) {
      session.mount()
      session.mount = null
    }
  }
  return {
    open,
    off,
    render,
    get active() {
      return !bar.hidden
    },
    roomView: () => setExpanded(false),
    get expanded() {
      return expanded
    },
  }
}
