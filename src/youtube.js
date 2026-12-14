export function videoId(value) {
  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : 'https://' + value,
    )
    if (url.username || url.password || url.port) return null
    const path = url.pathname.replace(/\/$/, '')
    let id
    if (url.hostname === 'youtu.be') id = path.slice(1)
    else if (
      ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
    ) {
      if (path === '/watch') id = url.searchParams.get('v')
      else if (path.startsWith('/shorts/')) id = path.slice(8)
    }
    return /^[\w-]{11}$/.test(id ?? '') ? id : null
  } catch {
    return null
  }
}

export function playerError(code) {
  switch (code) {
    case 2:
      return '影片 ID 無效，請檢查連結。'
    case 5:
      return '瀏覽器無法播放此影片。'
    case 100:
      return '找不到影片，可能已移除或設為私人。'
    case 101:
    case 150:
      return '影片擁有者不允許嵌入播放。'
    case 153:
      return 'YouTube 無法辨識網站來源，請從正式網站開啟。'
    default:
      return '無法載入 YouTube，請檢查網路或瀏覽器限制。'
  }
}

let pending
export function loadAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (pending) return pending
  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = setTimeout(fail, 13000)
    function fail() {
      clearTimeout(timer)
      script.remove()
      pending = null
      reject(new Error('YouTube API unavailable'))
    }
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer)
      resolve(window.YT)
    }
    script.onerror = fail
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
  })
  return pending
}
