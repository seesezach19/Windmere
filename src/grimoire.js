import * as T from 'three'
import { group, painted, seed, workshop } from './craft.js'

const { sin, cos, PI } = Math, tau = PI * 2
const cream = '#ffedb3', vermilion = '#a2291a', gold = '#efb647', ink = '#412319'
const night = '#142e48', teal = '#255454', umber = '#854f24'

// Six individual illuminations share one atlas. Each row is one open spread.
function illuminations() {
  const random = seed(824)
  return painted(960, 1920, c => {
    function outline(fill, edge, width = 1.5) {
      if (fill) { c.fillStyle = fill; c.fill() }
      if (edge) { c.lineWidth = width; c.strokeStyle = edge; c.stroke() }
    }
    function circle(x, y, r, fill, edge, width) {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      outline(fill, edge, width)
    }
    function line(vertices, color, width = 1.5, fill) {
      c.beginPath()
      c.moveTo(...vertices[0])
      for (const point of vertices.slice(1)) c.lineTo(...point)
      outline(fill, color, width)
    }
    function radial(count, radius, fn, phase = 0) {
      for (let i = 0; i < count; i++) {
        c.save()
        c.rotate(phase + i * tau / count)
        c.translate(0, -radius)
        fn(i)
        c.restore()
      }
    }
    function star(x, y, radius, color, points = 4, ratio = .25) {
      const path = []
      for (let i = 0; i <= 2 * points; i++) {
        const r = radius * (i % 2 ? ratio : 1)
        path.push([x + sin(i * PI / points) * r, y - cos(i * PI / points) * r])
      }
      line(path, null, 0, color)
    }
    function stars(r, count) {
      for (let i = 0; i < count; i++) {
        const a = random() * tau, d = r * Math.sqrt(random())
        star(cos(a) * d, sin(a) * d, 1 + 5 * random(), i % 3 ? cream : gold)
      }
    }
    // Nib strokes, ascenders, rubrics and ornamental drop capitals.
    function writing(x, y, w, lines, letter) {
      if (letter) {
        c.fillStyle = night
        c.fillRect(x, y, 63, 65)
        c.strokeStyle = gold
        c.lineWidth = 3
        c.strokeRect(x + 3, y + 3, 57, 59)
        c.font = 'bold italic 54px Georgia,serif'
        c.fillStyle = gold
        c.fillText(letter, x + 8, y + 50)
        star(x + 53, y + 12, 6, cream)
      }
      for (let i = 0; i < lines; i++) {
        const end = x + w - random() * (i === lines - 1 ? w * .38 : 10)
        const base = y + i * 22 + 16
        const color = i === 0 ? vermilion : ink
        let k = x + (letter && i < 3 ? 72 : 0)
        line([[k, base + 2], [x + w, base + 2]], '#9d603252', .9)
        while (k < end - 6) {
          const b = base + random() * 2, h = random() < .18 ? 16 : 9 + random() * 2
          const drop = random() < .1 ? 6 : 0
          line([[k, b - h + 2], [k + 3, b - h], [k + 4, b - h + 2], [k + 2, b + drop],
            [k + 5, b + drop + 1], [k + 8, b - 2]], color, 2.2)
          if (random() < .24) circle(k + 5, b - h - 3, 1.5, color)
          if (random() < .21) line([[k, b - 4], [k + 8, b - 10]], color, 1.6)
          k += random() < .17 ? 14 : 6 + random() * 2.4
        }
      }
    }
    function cartouche(text, y) {
      c.save()
      c.translate(240, y)
      c.font = 'bold 23px Georgia, serif'
      c.textAlign = 'center'
      c.fillStyle = vermilion
      c.fillText(text, 0, 7)
      for (const side of [-1, 1]) {
        line([[side * 161, 0], [side * 115, 0]], umber, 2)
        star(side * 149, 0, 12, vermilion)
        star(side * 149, 0, 6, gold)
      }
      c.restore()
    }
    function dial(radius) {
      circle(0, 0, radius, vermilion, ink, 2)
      circle(0, 0, radius - 5, gold, cream, 2)
      circle(0, 0, radius - 22, night, ink, 3)
      circle(0, 0, radius - 27, null, gold, 1.5)
      radial(120, radius - 6, i => {
        line([[0, 0], [0, i % 5 ? 5 : 12]], ink, i % 5 ? 1 : 2)
      })
      radial(12, radius - 15, () => circle(0, 0, 3.7, vermilion, ink, 1), PI / 12)
    }
    function sun() {
      dial(169)
      stars(141, 132)
      radial(16, 0, () => {
        line([[-11, -58], [0, -142], [11, -58]], gold, 1, gold)
        line([[0, -58], [0, -137], [10, -58]], null, 0, '#c05723')
        c.rotate(PI / 16)
        c.beginPath()
        c.moveTo(-9, -64)
        c.bezierCurveTo(-25, -79, 11, -91, -1, -113)
        c.bezierCurveTo(19, -88, -7, -82, 9, -64)
        outline(cream, gold)
      })
      circle(0, 0, 70, gold, vermilion, 4)
      circle(0, 0, 63, null, cream, 2)
      for (const d of [-1, 1]) {
        c.save()
        c.scale(d, 1)
        c.beginPath()
        c.moveTo(12, -12)
        c.quadraticCurveTo(28, -23, 46, -15)
        c.moveTo(14, -7)
        c.quadraticCurveTo(31, 6, 42, -9)
        outline(null, ink, 3)
        circle(36, 9, 8, '#d9632f')
        c.restore()
      }
      line([[0, -7], [-5, 13], [4, 12]], ink, 2)
      c.beginPath()
      c.moveTo(-19, 23)
      c.quadraticCurveTo(0, 38, 19, 23)
      outline(null, ink, 3)
      star(0, -36, 16, vermilion)
    }
    function moon() {
      dial(166)
      stars(137, 118)
      radial(8, 112, i => {
        circle(0, 0, 16, cream, gold, 2)
        if (i !== 4) circle(i < 4 ? i * 6 : (i - 8) * 6, 0, 15, night)
      })
      circle(0, 0, 87, null, gold, 2)
      circle(0, 0, 74, gold, cream, 3)
      circle(22, -16, 63, night)
      star(28, -21, 41, cream, 8)
      star(28, -21, 13, gold, 8)
      for (let i = 0; i < 8; i++) {
        circle(-52 + random() * 14, -22 + i * 8, random() * 4, '#c18431')
      }
    }
    function flower() {
      c.beginPath()
      c.moveTo(14, 141)
      c.bezierCurveTo(-97, 97, 62, -49, -5, -111)
      outline(null, teal, 6)
      for (const dir of [-1, 1]) for (let i = 0; i < 4; i++) {
        c.save()
        c.translate(-14 + i * 10, 102 - i * 51)
        c.scale(dir, 1)
        c.rotate(.14 - i * .16)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(52, -81, 126, -34)
        c.quadraticCurveTo(51, 24, 0, 0)
        outline(i % 2 ? teal : '#627843', ink, 2)
        line([[0, 0], [59, -26], [109, -32]], gold, 1.8)
        for (let n = 1; n < 5; n++) line([[n * 15, -n * 6], [n * 16 + 6, -n * 6 - 13]], cream, 1)
        c.restore()
      }
      for (const [x, y, r] of [[-5, -97, 1], [-103, -25, .57], [112, 32, .47]]) {
        c.save()
        c.translate(x, y)
        c.scale(r, r)
        radial(8, 36, () => {
          c.beginPath()
          c.ellipse(0, 0, 21, 33, 0, 0, tau)
          outline(vermilion, ink, 2)
          line([[0, 9], [-4, -21]], gold)
        })
        circle(0, 0, 28, gold, ink, 3)
        radial(12, 18, () => circle(0, 0, 3, umber))
        c.restore()
      }
    }
    function astrolabe() {
      dial(166)
      stars(136, 180)
      for (const r of [49, 89, 128]) circle(0, 0, r, null, gold, 1.3)
      radial(8, 0, i => {
        const h = i % 2 ? 88 : 128
        line([[-16, 0], [0, -h], [16, 0]], umber, 1, cream)
        line([[0, 0], [0, -h], [16, 0]], null, 0, vermilion)
      })
      circle(0, 0, 23, gold, cream, 2)
      star(0, 0, 17, night, 8)
    }
    function solomon() {
      circle(0, 0, 162, null, vermilion, 4)
      circle(0, 0, 153, null, ink, 2)
      radial(6, 62, () => circle(0, 0, 62, null, umber, 3))
      radial(2, 0, () => line([[0, -152], [-132, 76], [132, 76], [0, -152]], night, 4))
      radial(6, 140, i => {
        circle(0, 0, 19, i % 2 ? vermilion : teal, ink, 2)
        star(0, 0, 13, gold, 5, .45)
      })
      circle(0, 0, 57, night, gold, 6)
      star(0, 0, 51, cream, 12, .5)
      circle(0, 0, 22, vermilion, gold, 3)
    }
    function butterflies() {
      for (const d of [-1, 1]) {
        c.save()
        c.scale(d, 1)
        for (const h of [1, -1]) {
          c.save()
          c.scale(h > 0 ? .8 : 1, h)
          c.beginPath()
          c.moveTo(0, 0)
          c.bezierCurveTo(35, 31, 119, 177, 161, 106)
          c.bezierCurveTo(176, 38, 96, -9, 0, 0)
          outline(h > 0 ? teal : night, ink, 4)
          for (let j = 1; j < 7; j++) line([[6, 6], [116 + j * 7, 22 + j * 15]], gold, 2)
          for (const [x, y, r] of [[100, 58, 31], [142, 93, 11]]) {
            circle(x, y, r, vermilion, gold, 4)
            circle(x, y, r * .51, night, cream, 2)
          }
          c.restore()
        }
        c.beginPath()
        c.moveTo(0, -51)
        c.quadraticCurveTo(20, -112, 65, -129)
        outline(null, ink, 3)
        circle(65, -129, 6, gold, ink)
        c.restore()
      }
      c.beginPath()
      c.ellipse(0, 3, 11, 85, 0, 0, tau)
      outline(ink, umber, 3)
      for (let i = 0; i < 7; i++) line([[-9, i * 15 - 48], [9, i * 15 - 48]], gold, 2)
    }
    for (let i = 0; i < 6; i++) {
      c.save()
      c.translate(i % 2 * 480, Math.floor(i / 2) * 640)
      const paper = c.createRadialGradient(251, 305, 34, 240, 320, 410)
      paper.addColorStop(0, '#fff0bb')
      paper.addColorStop(.81, '#f5d391')
      paper.addColorStop(1, '#b17849')
      c.fillStyle = paper
      c.fillRect(0, 0, 480, 640)
      for (let j = 0; j < 2600; j++) {
        c.fillStyle = j % 2 ? '#80431824' : '#fff0cd80'
        c.fillRect(random() * 478, random() * 638, random() * 2, 1)
      }
      for (const [margin, width, color] of [[17, 2, ink], [23, 4, vermilion], [34, 2, umber]]) {
        c.lineWidth = width
        c.strokeStyle = color
        c.strokeRect(margin, margin, 480 - margin * 2, 640 - margin * 2)
      }
      for (const x of [27, 453]) {
        for (let j = 0; j < 19; j++) circle(x, 68 + 28 * j, 3.7, j % 2 ? gold : teal)
        for (const y of [28, 612]) {
          circle(x, y, 17, night, gold, 3)
          star(x, y, 14, cream, 8)
        }
      }
      cartouche(['S O L', 'L U N A', 'F L O R A', 'A E T H E R', 'S T E L L A', 'A N I M A'][i], 66)
      c.save()
      c.translate(240, 264)
      const illustrations = [sun, moon, flower, solomon, astrolabe, butterflies]
      illustrations[i]()
      c.restore()
      writing(54, 453, 372, 6, 'SLFASA'[i])
      for (let j = 0; j < 5; j++) star(183 + j * 28, 593, j === 2 ? 10 : 4, vermilion)
      const seam = c.createLinearGradient(0, 0, 480, 0)
      seam.addColorStop(0, i % 2 ? '#411702c9' : '#7339124a')
      seam.addColorStop(.12, '#934f1900')
      seam.addColorStop(.88, '#934f1900')
      seam.addColorStop(1, i % 2 ? '#7339124a' : '#411702c9')
      c.fillStyle = seam
      c.fillRect(0, 0, 480, 640)
      c.restore()
    }
  })
}

const width = .388, depth = .523
const crown = (u, v) => .064 * (1 - Math.exp(-6 * u)) + .035 * u +
  .013 * sin(PI * u) + .003 * u * sin(tau * u + v * 7)

function binding(book, kit) {
  const w = workshop(book)
  const metal = kit.metal(0xf8bd59)
  const leather = kit.stone(0x812136).clone()
  leather.roughness = .56
  leather.bumpScale = .002
  const cabochon = new T.MeshStandardMaterial({ color: 0x158d82, metalness: .26, roughness: .13 })
  const random = seed(365)
  const pages = new T.MeshStandardMaterial({
    roughness: .69, side: T.DoubleSide,
    map: painted(256, 128, c => {
      const g = c.createLinearGradient(0, 0, 0, 128)
      g.addColorStop(0, '#c5914a')
      g.addColorStop(.16, '#f3d28a')
      g.addColorStop(1, '#c18b47')
      c.fillStyle = g
      c.fillRect(0, 0, 256, 128)
      for (let i = 1; i < 128; i += 2) {
        c.fillStyle = random() < .4 ? '#fff2bd86' : '#71331594'
        c.fillRect(0, i, 256, 1)
      }
    })
  })
  // Two curved page blocks. Their upper contours follow the exact same
  // function as the manuscript leaves, including the uneven fore-edges.
  for (const s of [-1, 1]) {
    for (const face of [-1, 0, 1]) {
      const edge = new T.PlaneGeometry(1, 1, 32, 8), p = edge.attributes.position
      for (let i = 0; i < p.count; i++) {
        const f = p.getX(i) + .5, k = p.getY(i) + .5
        const u = face ? f : 1, v = face ? (face + 1) / 2 : f
        const bevel = .003 * sin(PI * k) - .00065 * sin(PI * k * 7)
        const x = s * u * (width - bevel)
        p.setXYZ(i, x, T.MathUtils.lerp(-.054 + .078 * u, crown(u, v), k), (v - .5) * (depth + bevel))
      }
      edge.computeVertexNormals()
      w.place(pages, edge, 0, 0, 0)
    }
    const angle = s * .201
    const local = (x, y, z) => [s * x * cos(angle) - y * sin(angle),
      -.068 + s * x * sin(angle) + y * cos(angle), z]
    const board = (m, x, y, z, a, b, d, r = 0) =>
      w.box(m, ...local(x, y, z), a, b, d, r, [0, 0, angle])
    board(leather, .209, 0, 0, .418, .031, .566, .006)
    board(metal, .413, .002, 0, .011, .008, .559)
    for (const end of [-1, 1]) {
      board(metal, .211, .003, end * .282, .4, .006, .004)
      board(metal, .388, 0, end * .277, .067, .036, .018, .004)
      board(metal, .412, 0, end * .252, .017, .036, .058, .004)
      for (const x of [.364, .386, .408]) w.ball(metal, ...local(x, 0, end * .286), .004, .005, .003, 6)
      // Tooled corner panels continue onto the underside of both boards.
      for (const spacing of [.017, .026]) {
        board(metal, .21, -.016, end * (.281 - spacing), .37, .002, .002)
        board(metal, .416 - spacing, -.016, 0, .002, .002, .53 - spacing * 2)
      }
      for (const [a, b] of [[.325, .24], [.37, .2], [.365, .235]]) {
        w.place(metal, new T.TorusGeometry(.02, .002, 4, 12), ...local(a, -.018, end * b), [-PI / 2, angle, 0])
      }
      w.ball(cabochon, ...local(.365, -.019, end * .235), .013, .007, .013)
    }
    // Brass hasp and a polished enamel inset.
    board(metal, .402, -.003, 0, .066, .04, .067, .008)
    board(leather, .349, -.018, 0, .105, .011, .045)
    w.ball(metal, ...local(.317, -.025, 0), .03, .009, .03)
    w.ball(cabochon, ...local(.317, -.031, 0), .021, .008, .021)
    w.rod(metal, local(.431, -.001, -.042), local(.431, -.001, .042), .012)
    if (s > 0) w.ring(metal, ...local(.444, -.026, 0), .026, .004, [0, PI / 2, 0])
  }
  w.rod(leather, [0, -.049, -.281], [0, -.049, .281], .048, .048, 24)
  for (const z of [-.272, -.202, -.083, .083, .202, .272]) {
    w.rod(metal, [0, -.049, z - .005], [0, -.049, z + .005], .052, .052, 24)
  }
  w.ring(metal, 0, -.049, .282, .033, .004)
  w.ball(cabochon, 0, -.049, .284, .021, .021, .007)
  w.finish()
}

function manuscript(book) {
  const atlas = illuminations()
  const paper = new T.MeshStandardMaterial({
    map: atlas, roughness: .88, emissiveMap: atlas, emissive: 0xffc27a, emissiveIntensity: .23
  })
  const verso = paper.clone()
  verso.side = T.BackSide
  const cols = 28, rows = 8
  const grid = () => new T.PlaneGeometry(1, 1, cols, rows)
  function sheet(g, material, side) {
    const mesh = new T.Mesh(g, material)
    mesh.receiveShadow = true
    mesh.scale.x = side
    book.add(mesh)
    return mesh
  }
  const left = sheet(grid(), paper, -1), right = sheet(grid(), paper, 1)
  const turning = sheet(grid(), paper, 1)
  const back = sheet(grid(), verso, 1)
  // Recto and verso share the deforming leaf but have independent UVs.
  const pos = turning.geometry.attributes.position
  back.geometry.setAttribute('position', pos)
  back.geometry.setAttribute('normal', turning.geometry.attributes.normal)
  turning.castShadow = true
  for (const page of [turning, back]) page.geometry.boundingSphere = new T.Sphere(new T.Vector3(), .56)
  for (const page of [left, right]) {
    const p = page.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = (i % (cols + 1)) / cols, v = Math.floor(i / (cols + 1)) / rows
      p.setXYZ(i, u * width, crown(u, v), depth * (v - .5))
    }
    page.geometry.computeVertexNormals()
  }
  function print(page, index) {
    if (page.userData.folio === index) return
    page.userData.folio = index
    const uv = page.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const u = (i % (cols + 1)) / cols, v = Math.floor(i / (cols + 1)) / rows
      uv.setXY(i, (index % 2 + .004 + .992 * (index % 2 ? u : 1 - u)) / 2,
        1 - (Math.floor(index / 2) + .004 + .992 * v) / 3)
    }
    uv.needsUpdate = true
  }
  // Integrate the angle of each strip along the paper. Keeping its arc
  // length fixed lets the leading corner peel away without stretching.
  function turn(f) {
    const wave = sin(PI * f)
    for (let j = 0; j <= rows; j++) {
      const v = j / rows
      let x = 0, y = .0014
      for (let i = 0; i <= cols; i++) {
        const u = i / cols
        if (i) {
          const dy = crown(u, v) - crown(u - 1 / cols, v), dx = width / cols
          const a = Math.atan2(dy, dx)
          const bend = f + wave * (.21 * (.47 - u) + .085 * (v - .5))
          const angle = T.MathUtils.lerp(a, PI - a, bend)
          x += Math.hypot(dx, dy) * cos(angle)
          y += Math.hypot(dx, dy) * sin(angle)
        }
        pos.setXYZ(j * (cols + 1) + i, x, y, depth * (v - .5))
      }
    }
    pos.needsUpdate = true
    turning.geometry.computeVertexNormals()
  }
  return t => {
    const period = 12.7, phase = t % period, spread = Math.floor(t / period) % 3
    const next = (spread + 1) % 3
    const active = phase > period - 2.08
    paper.emissiveIntensity = verso.emissiveIntensity = .225 + .044 * sin(t * 1.67)
    print(left, spread * 2)
    print(right, (active ? next : spread) * 2 + 1)
    turning.visible = back.visible = active
    if (active) {
      print(turning, spread * 2 + 1)
      print(back, next * 2)
      turn(.5 + .5 * cos(PI * (period - phase) / 2.08))
    }
  }
}

function ribbons(book) {
  const g = new T.PlaneGeometry(1, 1, 8, 20)
  const p = g.attributes.position
  const colors = [], uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i)
    const color = new T.Color(u === .125 || u === .875 ? 0xffc563 : 0xffffff)
    colors.push(color.r, color.g, color.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const meshes = []
  for (const s of [-1, 1]) {
    const geo = g.clone()
    const pigment = new T.Color(s < 0 ? 0xbf1d25 : 0x227571)
    for (let i = 0; i < p.count; i++) if (colors[3 * i + 1] === 1) {
      geo.attributes.color.setXYZ(i, pigment.r, pigment.g, pigment.b)
    }
    const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .53 })
    const mesh = new T.Mesh(geo, material)
    book.add(mesh)
    meshes.push({ s, geo })
  }
  return t => {
    for (const {s, geo} of meshes) {
      const q = geo.attributes.position
      for (let i = 0; i < q.count; i++) {
        const u = uv.getX(i) - .5, v = 1 - uv.getY(i)
        const tip = v > .99 ? .016 * (1 - Math.abs(u) * 2) : 0
        const fall = Math.max(0, v - .36)
        q.setXYZ(i, s * (.031 + .041 * fall) + .032 * u + .018 * fall * sin(3 * v + t * 1.65),
          -.017 + .153 * Math.min(v, .32) - (s > 0 ? .31 : .244) * fall + tip,
          .209 + .174 * v - .13 * fall * fall + fall * (.023 * sin(7 * v + t * 2) + .029 * u))
      }
      q.needsUpdate = true
      geo.computeVertexNormals()
    }
  }
}

function sparks(book) {
  const sparkle = painted(96, 96, c => {
    const g = c.createRadialGradient(48, 48, 1, 48, 48, 47)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(.28, '#ffda624a')
    g.addColorStop(1, '#ff970000')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
    c.fillStyle = 'white'
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 5 : 40
      c.lineTo(48 + sin(i * PI / 4) * r, 48 + cos(i * PI / 4) * r)
    }
    c.fill()
  })
  const material = new T.MeshBasicMaterial({
    map: sparkle, color: new T.Color(4.4, 2.2, .56), transparent: true, depthWrite: false,
    blending: T.AdditiveBlending, side: T.DoubleSide
  })
  material.forceSinglePass = true
  const motes = new T.InstancedMesh(new T.PlaneGeometry(), material, 11)
  motes.boundingSphere = new T.Sphere(new T.Vector3(), 1)
  const m = new T.Object3D()
  book.add(motes)
  return t => {
    for (let i = 0; i < motes.count; i++) {
      const age = (i * .618 + t * .26) % 1, a = t * .21 + 3.81 * i
      const size = (.065 + .025 * sin(3 * i)) * sin(PI * age) ** 2 * (.64 + .36 * sin(4 * t + i))
      m.position.set(.38 * cos(a), .108 + age * .315, .214 * sin(a))
      m.rotation.set(-.88, 0, .21 * sin(a))
      m.scale.set(size * .8, size, 1)
      m.updateMatrix()
      motes.setMatrixAt(i, m.matrix)
    }
    motes.instanceMatrix.needsUpdate = true
  }
}

export function grimoire(root, kit) {
  const book = group(root, -1.127, 1.22, -.591)
  book.name = 'The wandering almanac'
  binding(book, kit)
  const read = manuscript(book), drift = ribbons(book), shimmer = sparks(book)
  function update(t) {
    book.position.y = 1.22 + .039 * sin(t * 1.38)
    book.rotation.set(.61 + .037 * cos(t * 1.21), .823 + .079 * sin(.63 * t),
      .027 * sin(.91 * t), 'YXZ')
    read(t)
    drift(t)
    shimmer(t)
  }
  update(0)
  return update
}
