let context, master, filter, noiseGain, current
function note(hz, duration, vol) {
  const osc = context.createOscillator(),
    env = context.createGain(),
    now = context.currentTime
  osc.frequency.value = hz
  env.gain.setValueAtTime(0, now)
  env.gain.linearRampToValueAtTime(vol, now + 0.04)
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(env).connect(master)
  osc.start()
  osc.stop(now + duration)
}
function init() {
  context = new AudioContext()
  master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)
  const noise = context.createBufferSource(),
    buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  noise.buffer = buffer
  noise.loop = true
  filter = context.createBiquadFilter()
  noiseGain = context.createGain()
  noise.connect(filter).connect(noiseGain).connect(master)
  noise.start()
  let step = 0
  setInterval(() => {
    if (current.radio)
      note(
        [
          330, 392, 494, 440, 392, 294, 330, 262, 294, 330, 392, 494, 587, 494,
          392, 294,
        ][step % 16],
        0.86,
        0.11,
      )
    if (!current.rain && step % 12 < 2)
      note((current.night ? 3800 : 1850) + (step % 2) * 280, 0.15, 0.036)
    step++
  }, 440)
}
export function sound(state, muted) {
  current = state
  if (!context && muted) return
  if (!context) init()
  if (!muted) context.resume()
  master.gain.setTargetAtTime(
    muted ? 0 : state.volume / 100,
    context.currentTime,
    0.045,
  )
  filter.frequency.value = state.rain
    ? state.night
      ? 2600
      : 4400
    : state.night
      ? 330
      : 720
  noiseGain.gain.value = state.rain ? 0.22 : 0.056
}
