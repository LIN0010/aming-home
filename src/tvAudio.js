// Metres. Hold the chosen level within arm's reach, then roll off smoothly.
export function tvLevel(base, distance) {
  return Math.round(base / Math.max(1, distance / 1.6))
}

// A user-selected file can keep its soundtrack when its picture is hidden.
// Web Audio gain also works on devices that ignore HTMLMediaElement.volume.
export function localPlayer(file, display, events) {
  const video = document.createElement('video')
  video.controls = video.playsInline = true
  const url = URL.createObjectURL(file)
  video.src = url
  display.append(video)
  let context, gain
  if (window.AudioContext) {
    context = new AudioContext()
    gain = context.createGain()
    context
      .createMediaElementSource(video)
      .connect(gain)
      .connect(context.destination)
  }
  const player = {
    playVideo() {
      context?.resume().catch(() => {})
      video.play().catch(() => events.onAutoplayBlocked())
    },
    pauseVideo: () => video.pause(),
    unMute: () => {
      video.muted = false
    },
    setVolume(value) {
      if (gain)
        gain.gain.setTargetAtTime(value / 100, context.currentTime, 0.08)
      else video.volume = value / 100
    },
    destroy() {
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
      context?.close()
    },
  }
  video.onplay = () => events.onStateChange({ data: 1 })
  video.onpause = () => events.onStateChange({ data: 2 })
  video.onerror = () => events.onError({})
  return player
}
