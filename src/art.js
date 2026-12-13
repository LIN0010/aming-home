import { canvas, rand } from './model.js'
export function landscape(
  night = false,
  rain = false,
  train = 0,
  print = false,
) {
  return canvas(1200, 620, (c, w, h) => {
    const rect = (x, y, w, h, col) => {
      c.fillStyle = col
      c.fillRect(x, y, w, h)
    }
    const circle = (x, y, r, col) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(x, y, r, 0, 7)
      c.fill()
    }
    const path = (pts, col, l) => {
      c.beginPath()
      for (let [x, y] of pts) c.lineTo(x, y)
      c.strokeStyle = col
      c.lineWidth = l
      c.stroke()
    }
    const sky = c.createLinearGradient(0, 0, 0, 440)
    sky.addColorStop(0, night ? '#172445' : rain ? '#778998' : '#78c7df')
    sky.addColorStop(1, night ? '#956f81' : rain ? '#d7dcdc' : '#fff4c9')
    rect(0, 0, w, h, sky)
    if (night)
      for (let i = 0; i < 120; i++)
        circle(rand() * w, rand() * 300, rand() * 2, '#fff3c3')
    circle(790, 145, night ? 44 : 65, print ? '#ef894b' : '#fff7cf')
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 7; j++)
        circle(
          ((i * 391) % 1200) + 24 * j,
          80 + ((i * 71) % 180),
          15 + Math.sin(j * 0.54) * 24,
          night ? '#434962' : rain ? '#a7b2bb' : '#fff9df',
        )
    for (let i = 0; i < 3; i++) {
      const color = (
        night
          ? ['#494460', '#353958', '#1f2c42']
          : ['#91b4b1', '#588c89', '#377670']
      )[i]
      for (let x = 0; x < w; x++) {
        let y =
          245 +
          i * 76 +
          Math.sin(x * 0.01 + i * 3) * 51 +
          Math.cos(x * 0.019) * 12 +
          Math.sin(x * 0.045) * 4
        rect(x, y, 1, 400, color)
        if (i === 2 && x % 8 === 0) circle(x, y, rand() * 12 + 6, color)
      }
    }
    for (let i = 0; i < 15; i++) {
      let x = i * 86 - 20,
        y = 395 + 17 * Math.sin(i * 3.7)
      rect(x, y, 74, 48, night ? '#494956' : '#f5d7a6')
      path(
        [
          [x - 6, y],
          [x + 14, y - 14],
          [x + 62, y - 14],
          [x + 80, y],
        ],
        i % 2 ? '#8c5141' : '#525969',
        13,
      )
      for (let k = 0; k < 3; k++)
        rect(x + 7 + k * 22, y + 12, 14, 20, night ? '#ffd573' : '#56747a')
    }
    rect(0, 440, w, 180, night ? '#263638' : '#a4b95f')
    for (let i = 0; i < 1900; i++)
      rect(
        rand() * w,
        440 + rand() * 180,
        rand() * 14,
        5,
        i % 2 ? '#fff28a50' : '#28684066',
      )
    for (let x of [154, 971]) {
      rect(x, 131, 10, 365, '#454749')
      rect(x - 43, 155, 96, 7, '#454749')
      for (let k of [-35, 35]) {
        rect(x + k, 140, 7, 22, '#373737')
        for (let a of [x - 817 + k, x + k]) {
          c.beginPath()
          c.moveTo(a, 140)
          c.quadraticCurveTo(a + 407, 265, a + 817, 140)
          c.lineWidth = 2
          c.stroke()
        }
      }
    }
    rect(0, 498, w, 66, '#75695b')
    for (let i = 0; i < 1200; i += 47)
      path(
        [
          [i, 494],
          [i - 32, 570],
        ],
        '#483f34',
        16,
      )
    for (let y of [500, 547]) {
      rect(0, y, w, 12, '#382d27')
      rect(0, y, w, 4, '#e9cf9d')
    }
    if (train)
      for (let k = 0; k < 4; k++) {
        let x = train - 591 * k
        for (let j of [62, 118, 457, 517]) circle(x + j, 497, 26, '#35302c')
        rect(x, 329, 578, 156, '#fff1c9')
        rect(x, 322, 578, 14, '#5a5756')
        rect(x, 421, 578, 59, '#cd502c')
        rect(x, 407, 578, 7, '#c34121')
        for (let j = 0; j < 10; j++)
          rect(x + 14 + j * 56, 353, 42, 42, night ? '#ffd581' : '#374d51')
        rect(x + 525, 430, 53, 12, '#ffe694')
      }
    if (rain) {
      rect(0, 0, w, h, '#34475c55')
      for (let i = 0; i < 400; i++) {
        let x = rand() * w,
          y = rand() * h
        path(
          [
            [x, y],
            [x - 6, y + 22],
          ],
          '#ffffff66',
          2,
        )
      }
    }
  })
}
export const photo = landscape(false, false, 862, true)
export const poster = canvas(540, 760, (c) => {
  c.fillStyle = '#f5dfb3'
  c.fillRect(0, 0, 540, 760)
  c.drawImage(photo.image, 330, 0, 600, 620, 23, 22, 494, 534)
  c.fillStyle = '#284544'
  c.textAlign = 'center'
  c.font = 'bold 76px serif'
  c.fillText('尋　軌', 270, 658)
  c.font = 'bold 22px serif'
  c.fillText('F O R M O S A    •    1 9 8 6', 270, 718)
})
export const rug = canvas(768, 620, (c, w, h) => {
  const diamond = (x, y, r, col) => {
    c.save()
    c.translate(x, y)
    c.rotate(Math.PI / 4)
    c.fillStyle = col
    c.fillRect(-r, -r, r * 2, r * 2)
    c.restore()
  }
  const cream = '#f3d6a3',
    red = '#b44d2b',
    blue = '#27484a'
  for (let [k, col] of [
    [0, cream],
    [9, red],
    [18, cream],
    [23, blue],
    [63, cream],
    [68, red],
    [77, cream],
    [82, red],
  ]) {
    c.fillStyle = col
    c.fillRect(k, k, w - 2 * k, h - 2 * k)
  }
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 18; j++)
      if (!i || !j || i === 21 || j === 17)
        diamond(
          43 + i * 32.45,
          43 + j * 31.4,
          8,
          (i + j) % 2 ? cream : '#db8b46',
        )
  for (let i = -2; i <= 2; i++)
    for (let j = -1; j <= 1; j++) {
      const x = 384 + i * 123,
        y = 310 + j * 145
      for (let [r, col] of [
        [43, cream],
        [37, i % 2 ? blue : '#d0803b'],
        [25, red],
        [15, cream],
        [7, blue],
      ])
        diamond(x, y, r, col)
      for (let a of [-1, 1])
        for (let b of [-1, 1]) diamond(x + a * 48, y + b * 52, 7, cream)
    }
  for (let i = 0; i < 90000; i++) {
    c.fillStyle = i % 2 ? '#41140025' : '#ffe7b63f'
    c.fillRect(rand() * w, rand() * h, 2, 3)
  }
})
