import { loadAPI, videoId, playerError } from './youtube'
import { projection, clearView } from './tvProjection'
import { tvPlane } from './living'
import { furnishings } from './model'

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

export function setupTV({ onSofa, sit, power, release, redraw }) {
  let session, player, ready, playing, timer, clear, seat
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
    $('watch').textContent = onSofa() ? '載入影片' : '坐上沙發觀看'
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
    if (!onSofa()) sit()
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

  function render(camera, moving) {
    $('remote').hidden = !onSofa() || moving || !bar.hidden
    if (!session || moving) {
      seat = null
      return
    }
    if (seat !== onSofa()) {
      seat = onSofa()
      const obstacles = Object.entries(furnishings)
        .filter(([key]) => key !== 'media' && key !== 'sofa')
        .map(([, obj]) => obj)
      clear = clearView(camera.position, tvPlane, obstacles)
    }
    const fit = clear && projection(camera, tvPlane, innerWidth, innerHeight)
    display.classList.toggle('floating', !fit)
    display.style.width = fit ? fit.width + 'px' : ''
    display.style.height = fit ? fit.height + 'px' : ''
    display.style.transform = fit ? fit.transform : ''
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
    get zoom() {
      return session && innerWidth > 650 && innerHeight >= 610
        ? Math.max(1, Math.min(2.6, 1850 / innerHeight))
        : 1
    },
  }
}
