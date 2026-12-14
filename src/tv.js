import { loadAPI, videoId, playerError } from './youtube'
import { projection, clearView } from './tvProjection'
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

export function setupTV({ onSofa, sit, power, release, redraw, obstacles }) {
  let session,
    player,
    ready,
    playing,
    timer,
    expanded = false
  function setExpanded(value) {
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
  function start(id) {
    destroy()
    const current = (session = { id })
    bar.hidden = false
    display.hidden = true
    power(true)
    $('externalTV').href = watchURL(id)
    notice('正在連線至 YouTube…')
    function fail(code) {
      if (session !== current) return
      destroy()
      notice(playerError(code), true)
      redraw()
    }
    const events = {
      onReady(e) {
        if (session !== current) return
        clearTimeout(timer)
        ready = true
        $('tvSize').disabled = false
        play.disabled = volume.disabled = false
        e.target.setVolume(Number(volume.value))
        if (document.hidden || document.querySelector('dialog[open]')) pause()
        else e.target.playVideo()
      },
      onStateChange(e) {
        if (session !== current) return
        if (
          e.data === 1 &&
          (document.hidden || document.querySelector('dialog[open]'))
        )
          return pause()
        playback(e.data === 1 || e.data === 3)
        if (ready) volume.value = e.target.getVolume()
      },
      onAutoplayBlocked() {
        if (session === current) playback(false)
      },
      onError(e) {
        fail(e.data)
      },
    }
    // Never start an audio stream during a camera transition.
    current.mount = () => {
      loadAPI()
        .then((YT) => {
          if (session !== current) return
          notice('')
          display.hidden = false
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
  $('cancelTV').onclick = () => dialog.close()
  $('remote').onclick = $('retune').onclick = open
  $('powerOff').onclick = off
  play.onclick = () => {
    if (!ready) return
    if (playing) pause()
    else player.playVideo()
  }
  volume.oninput = () => {
    if (!ready) return
    if (Number(volume.value)) player.unMute()
    player.setVolume(Number(volume.value))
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
    // Move only the CSS box. Never detach/reparent an iframe during playback.
    const fit =
      !expanded && projection(camera, tvPlane, innerWidth, innerHeight)
    if (fit && !lastEye?.equals(camera.position)) {
      visible = clearView(camera.position, tvPlane, obstacles)
      lastEye = camera.position.clone()
    }
    const inline = fit && visible
    const mode = expanded ? 'cinema' : inline ? 'screen' : 'dock'
    if (display.className !== mode) display.className = mode
    display.style.width = inline ? fit.width + 'px' : ''
    display.style.height = inline ? fit.height + 'px' : ''
    display.style.transform = inline ? fit.transform : ''
    if (session.mount) {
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
