import * as T from 'three'
import { group, painted, seed, V } from './craft.js'
import { curve, extrude, projectStone, stonework } from './masonry.js'
import { wildwall } from './wildwall.js'

const { sin, cos, PI } = Math, tau = 2 * PI
const brass = 0xb38e54, bright = 0xe8bd70, bronze = 0x70513b, copper = 0x855b41
const verdigris = 0x40605a, iron = 0x283133, oak = 0x44362d, ebony = 0x271e1a
const lime = 0x958d7e, ash = 0xc2b398, shadow = 0x443f38
const radial = (angle, r, y) => [r * sin(angle), y, r * cos(angle)]

// Each material gets one indexed draw, regardless of the number of masonry
// courses, individual shingles, mouldings, or lights in the leaded glass.
function mason(parent, materials) {
  const batches = new Map()
  const transform = new T.Matrix4(), p = new T.Vector3(), n = new T.Vector3()
  let clip = false
  function frame(x = 0, y = 0, z = 0, yaw = 0, trim = false) {
    transform.makeRotationY(yaw).setPosition(x, y, z)
    clip = trim
  }
  function add(key, geometry, color, center = [0, 0, 0], rot) {
    if (rot?.isQuaternion) geometry.applyQuaternion(rot)
    else if (rot) geometry.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    geometry.translate(...center)
    if (!batches.has(key)) batches.set(key, { pos: [], normal: [], uv: [], colors: [], ids: [] })
    const b = batches.get(key), base = b.pos.length / 3
    const a = geometry.attributes, tint = new T.Color(color)
    const hidden = clip ? new Set() : null
    for (let i = 0; i < a.position.count; i++) {
      p.fromBufferAttribute(a.position, i).applyMatrix4(transform)
      n.fromBufferAttribute(a.normal, i).transformDirection(transform)
      // The corbelled oriel overlaps the solid part of the round library.
      // Discard buried faces before they can poke through its interior wall.
      if (clip && p.y < 10.38 && (clip === 'west' ? -p.x : .8660254 * p.x - .5 * p.z) < 4.31) hidden.add(i)
      b.pos.push(p.x, p.y, p.z)
      b.normal.push(n.x, n.y, n.z)
      b.uv.push(a.uv?.getX(i) ?? 0, a.uv?.getY(i) ?? 0)
      b.colors.push(tint.r, tint.g, tint.b)
    }
    const tri = geometry.index?.array
    for (let i = 0; i < (tri?.length ?? a.position.count); i += 3) {
      const l = tri?.[i] ?? i, m = tri?.[i + 1] ?? i + 1, r = tri?.[i + 2] ?? i + 2
      if (clip && (hidden.has(l) || hidden.has(m) || hidden.has(r))) continue
      b.ids.push(base + l, base + m, base + r)
    }
  }
  function box(k, c, center, size, rot) { add(k, new T.BoxGeometry(...size), c, center, rot) }
  function ball(k, c, center, r, h = r, segments = 10) {
    add(k, new T.SphereGeometry(1, segments, Math.ceil(segments * .65)).scale(r, h, r), c, center)
  }
  function rod(k, c, a, b, r, top = r, segments = 10) {
    const dir = V(...b).sub(V(...a))
    const g = new T.CylinderGeometry(top, r, dir.length(), segments)
    add(k, g, c, V(...a).lerp(V(...b), .5).toArray(), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()))
  }
  function lathe(k, c, profile, count = 32) {
    add(k, new T.LatheGeometry(profile.map(pt => new T.Vector2(...pt)), count), c)
  }
  function ring(k, c, center, r, thickness, rot, count = 22) {
    add(k, new T.TorusGeometry(r, thickness, 5, count), c, center, rot)
  }
  function finish() {
    for (const [key, b] of batches) {
      const g = new T.BufferGeometry()
      for (const [name, data, size] of [['position', b.pos, 3], ['normal', b.normal, 3],
        ['uv', b.uv, 2], ['color', b.colors, 3]]) {
        g.setAttribute(name, new T.Float32BufferAttribute(data, size))
      }
      g.setIndex(b.ids)
      const mesh = new T.Mesh(g, materials[key])
      mesh.castShadow = mesh.receiveShadow = key !== 'glass'
      mesh.name = 'Spire ' + key
      parent.add(mesh)
    }
  }
  return { frame, add, box, ball, rod, lathe, ring, finish }
}

function glass() {
  const map = painted(192, 384, (c, w, h) => {
    const rand = seed(147)
    const glow = c.createRadialGradient(w * .44, h * .35, 8, w * .49, h * .44, 240)
    glow.addColorStop(0, '#fff3b0')
    glow.addColorStop(.55, '#ffba57')
    glow.addColorStop(1, '#b84618')
    c.fillStyle = glow
    c.fillRect(0, 0, w, h)
    for (let j = -1; j < 12; j++) for (let i = -1; i < 5; i++) {
      const x = i * 48 + (j & 1) * 24, y = j * 36
      c.beginPath()
      c.moveTo(x, y - 36)
      c.lineTo(x + 24, y)
      c.lineTo(x, y + 36)
      c.lineTo(x - 24, y)
      c.closePath()
      c.fillStyle = rand() > .5 ? '#b6411444' : '#fff9cc3f'
      c.fill()
      c.strokeStyle = '#40291d'
      c.lineWidth = 4
      c.stroke()
      c.fillStyle = '#ffd56d'
      c.fillRect(x - 2, y - 38, 4, 4)
    }
    const shade = c.createLinearGradient(0, 0, w, 0)
    shade.addColorStop(0, '#571f13c6')
    shade.addColorStop(.19, '#76451e00')
    shade.addColorStop(.81, '#76451e00')
    shade.addColorStop(1, '#571f13c6')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
  })
  return new T.MeshBasicMaterial({ map, vertexColors: true, color: new T.Color(1.72, 1.08, .76) })
}

// A flared bell transitioning into a long taper. The leading tower leans
// slightly away from the wind. Heights are sampled by slope distance so the
// visible slate courses remain uniform all the way down to the swept eaves.
function cone(x, y, z, radius, height, side = false) {
  const R = u => radius * (.02 + .98 * (.645 * (1 - u) + .154 * (1 - u) ** 2 + .201 * (1 - u) ** 7))
  const X = u => x + (side ? .063 : -.429) * u ** 2 + .037 * sin(u * tau) * u
  const Z = u => z - (side ? .164 : .192) * u * u
  const Y = u => y + height * u
  return { X, Y, Z, R, radius, height, side }
}

function slateRoof(parent, b, material, roof, rand) {
  const { X, Y, Z, R, radius, height, side } = roof
  const colors = [0x313741, 0x282b2e, 0x343e49, 0x55595c, 0x434852, 0x313f47, 0x393947, 0x3d4553]
  const points = [], uv = [], tint = [], index = []
  const c = new T.Color()
  function vertex(u, a, lift, shade, s, t) {
    const r = R(u) + lift * .71
    points.push(X(u) + sin(a) * r, Y(u) + lift * .66, Z(u) + cos(a) * r)
    uv.push(s, t)
    tint.push(c.r * shade, c.g * shade, c.b * shade)
  }
  const lookup = [0]
  let length = 0
  for (let i = 1; i <= 160; i++) {
    length += Math.hypot(R(i / 160) - R((i - 1) / 160), height / 160)
    lookup.push(length)
  }
  const rows = Math.ceil(length / (side ? .181 : .265))
  function slope(row) {
    const d = row / rows * length
    let k = 1
    while (k < 160 && lookup[k] < d) k++
    return (k - 1 + (d - lookup[k - 1]) / (lookup[k] - lookup[k - 1])) / 160
  }
  // Continuous dark underlay behind the tiny joints between slates.
  const sides = side ? 36 : 88
  c.set(0x14181d)
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= sides; j++) {
    const k = points.length / 3, l = k + sides + 1
    vertex(slope(i), j * tau / sides, i ? -.019 : -.006, 1, j / sides, i / rows)
    if (j < sides && i < rows) index.push(k, k + 1, l, l, k + 1, l + 1)
  }
  for (let i = 0; i < rows; i++) {
    const r = R(slope(i - i % 2))
    const count = Math.max(14, Math.round(tau * r / (side ? .246 : .362)))
    const step = tau / count, offset = step * (i % 2 * .5 + rand() * .05)
    for (let j = 0; j < count; j++) {
      const a = j * step + offset
      const base = slope(i + (i ? rand() * .143 - .068 : 0))
      const cut = slope(i + .109), top = slope(i + 1.077)
      const lift = (side ? .037 : .054) * (.81 + rand() * .36)
      const shade = .84 + rand() * .29
      const k = points.length / 3, s = rand(), t = rand()
      const moss = i < rows * .34 && sin(a * 7 + i * .18) + cos(a * 4 - i * .13) > 1.28
      c.set(moss && rand() > .42 ? 0x454d33 : colors[Math.floor(rand() * colors.length)]).multiplyScalar(shade)
      // Each lower edge is bevelled, with two clipped corners, a bright worn
      // lip and a deep underside. Upper courses tuck over the dark heads.
      vertex(base, a + step * .087, lift, 1.56, s, t)
      vertex(base, a + step * .919, lift, 1.56, s + .31, t)
      vertex(cut, a + step * .988, lift * .83, 1.03, s + .34, t + .025)
      vertex(cut, a + step * .012, lift * .83, 1.03, s - .03, t + .025)
      vertex(top, a + step * .99, .006, .38, s + .34, t + .26)
      vertex(top, a + step * .01, .006, .38, s - .03, t + .26)
      vertex(base, a + step * .087, -.005, .27, s, t - .045)
      vertex(base, a + step * .919, -.005, .27, s + .31, t - .045)
      index.push(k, k+1, k+2, k, k+2, k+3, k+3, k+2, k+4, k+3, k+4, k+5,
        k+6, k+7, k+1, k+6, k+1, k, k+6, k, k+3, k+1, k+7, k+2)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  const slate = new T.Mesh(g, material)
  slate.name = side ? 'Oriel slates' : 'Great roof slates'
  slate.castShadow = slate.receiveShadow = true
  parent.add(slate)
  b.frame(X(0), Y(0), Z(0))
  const d = side ? .72 : 1
  const inner = radius - (side ? .48 : .69)
  b.lathe('wood', oak, [[inner, -.085*d], [radius-.09, -.085*d], [radius-.032, -.022], [radius-.032, .04], [inner, .15]], sides)
  b.lathe('metal', verdigris, [[radius-.09, -.078*d], [radius+.014, -.043*d], [radius+.044, .006], [radius+.034, .032], [radius-.04, .026]], sides)
  b.lathe('metal', brass, [[radius+.026, -.032*d], [radius+.042, -.014*d], [radius+.042, -.002]], sides)
  const studs = side ? 20 : 48
  for (let i = 0; i < studs; i++) {
    const a = i * tau / studs
    b.box('wood', ebony, radial(a, radius - .192, -.073 * d), [.104*d, .094*d, .263*d], [0, a, 0])
    b.box('metal', brass, radial(a, radius - .061, -.073 * d), [.075*d, .071*d, .032], [0, a, 0])
  }
}

function lancetWindow(b, r, spring, arch, dormer = false) {
  const border = (offset, includeSides = true) => {
    const line = curve(r + offset, arch + 1.3 * offset, 12).map(([x, y]) => [x, y + spring])
    return includeSides ? [[-r - offset, 0], ...line, [r + offset, 0]] : line
  }
  function band(k, c, u, v, start, end, archOnly = false) {
    const points = [...border(u, !archOnly), ...border(v, !archOnly).reverse()]
    b.add(k, extrude(points, end - start), c, [0, 0, start])
  }
  if (dormer) {
    const depth = 1.74
    // A steep arched hood is bedded into the slope behind each gable.
    b.add('blocks', projectStone(extrude(border(.185), depth)), 0xffffff, [0, 0, -depth])
    band('wood', ebony, .175, .215, -depth, .081, true)
    band('stone', 0x384958, .214, .264, -depth, .11, true)
    band('stone', shadow, .197, .267, .101, .137, true)
    band('stone', ash, .224, .239, .134, .148, true)
    const peak = spring + arch + .315
    for (const z of [-.283, -.694, -1.105, -1.516]) band('metal', iron, .259, .283, z, z+.035, true)
    b.rod('metal', verdigris, [0, peak+.042, -depth], [0, peak+.042, .137], .046, .046, 8)
    b.rod('metal', bronze, [0, peak - .023, .06], [0, peak + .227, .06], .04, .009)
    b.ball('metal', bright, [0, peak + .105, .06], .062)
    b.box('stone', lime, [0, -.062, -.41], [2 * r + .445, .121, 1.13])
    b.box('metal', bronze, [0, -.016, .121], [2 * r + .473, .038, .079])
    for (const k of [-1,1]) {
      b.box('stone', shadow, [k * (r + .164), spring * .5, -.023], [.138, spring, .324])
      b.box('stone', ash, [k * (r + .164), spring - .051, .022], [.169, .092, .294])
    }
  }
  band('stone', shadow, -.012, .142, -.198, .017)
  band('stone', lime, .046, .132, .014, .083)
  band('stone', ash, .049, .077, .08, .109)
  band('wood', ebony, -.015, .051, .013, .064)
  band('metal', brass, .004, .019, .061, .072)
  const pane = new T.ShapeGeometry(new T.Shape(border(0).map(([x, y]) => new T.Vector2(x, y))))
  const { position, uv } = pane.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, .5 + .5 * position.getX(i) / r, position.getY(i) / (spring + arch))
  }
  b.add('glass', pane, 0xffffff, [0, 0, .035])
  b.box('wood', ebony, [0, spring * .51, .047], [.035, 1.02 * spring, .04])
  b.box('wood', ebony, [0, spring, .054], [2 * r, .034, .042])
  b.box('metal', bronze, [0, .014, .057], [2 * r + .135, .049, .04])
  b.box('stone', ash, [0, -.037, .007], [2 * r + .342, .084, .306])
  for (const s of [-1, 1]) {
    b.box('stone', ash, [s * (r + .088), spring, .064], [.115, .082, .146])
    b.box('metal', bronze, [s * (r + .088), spring - .036, .071], [.124, .021, .151])
  }
  b.box('stone', ash, [0, spring + arch + .089, .068], [.119, .184, .113])
  b.ball('metal', brass, [0, spring + arch + .089, .126], .037)
}

function oriel(b, roof, herbs) {
  const x = roof.X(0), z = roof.Z(0)
  b.frame(x, 0, z, 0, true)
  // Only the outside part of this shaft exists below the main cornice.
  const shaft = new T.CylinderGeometry(.925, .925, 7.47, 32, 1, true)
  const uv = shaft.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 2.14)
  b.add('blocks', shaft, 0xffffff, [0, 9.31, 0])
  b.lathe('stone', lime, [[.137, 4.42], [.306, 4.54], [.367, 4.81], [.49, 5.07],
    [.69, 5.26], [.791, 5.34], [.84, 5.5], [.929, 5.595]])
  b.ball('stone', shadow, [0, 4.452, 0], .203, .059)
  b.lathe('metal', bronze, [[.349, 4.65], [.408, 4.827], [.464, 4.878], [.451, 4.92], [.394, 4.94]])
  b.lathe('metal', brass, [[.455, 4.868], [.469, 4.878], [.461, 4.907]])
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12
    b.rod('stone', ash, radial(a, .397, 4.9), radial(a, .821, 5.39), .053, .091, 6)
    b.box('stone', lime, radial(a, .891, 12.716), [.16, .546, .219], [0, a, 0])
    b.box('wood', oak, radial(a, 1.006, 12.89), [.114, .133, .382], [.343, a, 0, 'YXZ'])
  }
  for (const y of [5.41, 8.115, 10.57, 12.819]) {
    b.lathe('stone', lime, [[.853, y], [.978, y+.041], [.999, y+.152], [.926, y+.211], [.897, y+.211]])
    b.lathe('metal', bronze, [[.958, y+.052], [1.012, y+.068], [1.012, y+.105], [.989, y+.118]])
    b.lathe('stone', ash, [[.986, y+.118], [1.017, y+.127], [1.017, y+.179], [.957, y+.195]])
  }
  b.lathe('wood', oak, [[.91, 12.92], [1.077, 13.006], [1.12, 13.09], [.89, 13.18]])
  // Ivy on the damp wall and a few escaped runners near the stone band.
  herbs.frame(x,0,z,0,.96)
  for(const [a,y,h,n] of [[.58,10.61,2.9,4],[1.99,10.68,3.59,6],[1.75,8.22,2.59,5],
    [3.32,10.73,3.28,4],[3.014,8.21,1.68,3],[3.31,12.93,2.75,4],[1.67,12.95,2.3,3]]) {
    herbs.ivy(a,y,.035,h,n,.51,.27)
    herbs.moss(a,y,.082,1.25)
  }
  for (const [base, angles, r, spring] of [
    [6.032, [1.11, 2.57], .219, .938],
    [8.7, [1.11, 2.57], .226, .877],
    [11.09, [1.06, 2.63, 4.2, 5.77], .299, .879]
  ]) {
    for (const a of angles) {
      b.frame(x + .917 * sin(a), base, z + .917 * cos(a), a, true)
      lancetWindow(b, r, spring, 1.57 * r)
    }
  }
}

// A low watchtower on a stepped stone corbel above the hearth flue. Its
// shaft is cut back into the solid western bay, clear of the casements.
function watchtower(b, roof, herbs) {
  const x=roof.X(0), z=roof.Z(0)
  b.frame(x,0,z,0,'west')
  const wall=new T.CylinderGeometry(.817,.824,4.927,28,1,true)
  const uv=wall.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.52,uv.getY(i)*1.41)
  b.add('blocks',wall,0xffffff,[0,8.69,0])
  b.lathe('stone',lime,[[0,5.488],[.203,5.495],[.323,5.736],[.563,5.961],[.721,6.047],[.831,6.251]])
  b.rod('stone',shadow,[.618,5.207,0],[.282,6.378,0],.166,.431,10)
  b.box('stone',lime,[.565,5.693,0],[.312,.216,.621])
  for (const y of [6.081,8.613,10.924]) {
    b.lathe('stone',shadow,[[.721,y],[.892,y+.08],[.902,y+.191],[.812,y+.237]])
    b.lathe('stone',ash,[[.873,y+.117],[.937,y+.145],[.934,y+.19],[.866,y+.21]])
  }
  b.lathe('wood',ebony,[[.813,11.097],[1.007,11.16],[.844,11.219]])
  for(let i=0;i<9;i++){
    const a=i*tau/9
    b.rod('stone',lime,radial(a,.224,5.566),radial(a,.779,6.102),.033,.068,6)
  }
  for(const [y,angles] of [[6.634,[-.658,-2.071]],[9.002,[-.621,-1.892,-3.064]]]){
    for(const a of angles){
      b.frame(x+.81*sin(a),y,z+.81*cos(a),a,'west')
      lancetWindow(b,.213,.918,.363)
    }
  }
  herbs.frame(x,0,z,0,.829)
  herbs.ivy(-1.02,10.922,.044,3.621,5,.394)
  herbs.ivy(-2.105,8.83,.024,3.094,6,.621,.54)
  herbs.moss(-1.41,8.81,.108,2.471)
}

function chimney(b) {
  b.frame()
  const start = [-2.02, 12.09, -.392], elbow = [-3.48, 13.74, -.595]
  const p = f => V(...start).lerp(V(...elbow), f).toArray()
  b.rod('metal', copper, start, elbow, .283, .315, 24)
  for (const u of [.202, .323, .882]) {
    b.rod('metal', bronze, p(u-.04), p(u+.04), .351, .351, 24)
    b.rod('metal', brass, p(u-.016), p(u+.016), .365, .365, 24)
  }
  b.frame(elbow[0], elbow[1], elbow[2])
  b.ball('metal', bronze, [0, 0, 0], .353, .357, 18)
  b.lathe('metal', copper, [[.321, -.04], [.321, .16], [.274, .275], [.25, 1.61], [.293, 1.742]])
  for (const y of [.093, .284, 1.509]) {
    b.lathe('metal', bronze, [[.282, y], [.335, y+.013], [.335, y+.11], [.266, y+.124]], 24)
    b.lathe('metal', brass, [[.34, y+.021], [.34, y+.041]], 24)
  }
  b.lathe('metal', iron, [[.342, 1.6], [.282, 1.726], [.282, 1.933], [.363, 1.962]], 24)
  for (let i = 0; i < 10; i++) {
    const a = i * tau / 10
    b.rod('metal', brass, radial(a, .32, 1.646), radial(a, .34, 1.958), .022, .03, 6)
  }
  b.lathe('metal', verdigris, [[0, 1.91], [.456, 1.91], [.491, 1.954], [.459, 1.992],
    [.299, 2.047], [.116, 2.249], [.011, 2.365]], 24)
  b.lathe('metal', bright, [[.474, 1.934], [.496, 1.948], [.491, 1.978], [.435, 1.983]], 24)
  b.ball('metal', brass, [0, 2.296, 0], .1, .119)
  b.rod('metal', bronze, [0, 2.33, 0], [0, 2.62, 0], .046, .005)
  return [elbow[0], elbow[1] + 1.8, elbow[2]]
}

function star(b, center, radius) {
  const points = Array.from({length: 16}, (_, i) => {
    const r = radius * (i % 2 ? .286 : i % 4 ? .623 : 1)
    return [r * sin(i * PI / 8), r * cos(i * PI / 8)]
  })
  b.add('metal', extrude(points, .039), bright, center)
}

function finial(b, roof) {
  const s = roof.side ? .59 : 1
  b.frame(roof.X(1), roof.Y(1), roof.Z(1))
  const band = (tint, profile) => b.lathe('metal', tint, profile.map(([x, y]) => [x * s, y * s]), 24)
  band(verdigris, [[0, -.336], [.283, -.336], [.237, -.268], [.16, -.036], [.104, .126]])
  band(brass, [[.265, -.349], [.297, -.326], [.285, -.285], [.237, -.279]])
  band(bronze, [[.096, -.061], [.198, .018], [.194, .058], [.083, .113], [.054, .334]])
  b.ball('metal', brass, [0, .262 * s, 0], .206 * s, .216 * s, 18)
  b.ring('metal', bronze, [0, .262 * s, 0], .201 * s, .018 * s, [PI / 2, 0, 0])
  b.rod('metal', bronze, [0, .321 * s, 0], [0, 1.314 * s, 0], .071 * s, .01 * s)
  for (const y of [.48, .55, .948]) b.ball('metal', bright, [0, y * s, 0], .089 * s, .055 * s)
}

function windVane(root, materials, roof) {
  const vane = group(root, roof.X(1), roof.Y(1), roof.Z(1))
  const b = mason(vane, materials)
  b.rod('metal', brass, [-.824, .746, 0], [.809, .746, 0], .027)
  const arrow = [[-.566, -.138], [-.904, 0], [-.566, .138], [-.65, 0]]
  b.add('metal', extrude(arrow, .04), bright, [0, .746, -.02])
  for (let i = 0; i < 3; i++) {
    for (const k of [-1, 1]) {
      b.rod('metal', brass, [.459 + i * .116, .746, 0], [.619 + i * .116, .746 + k * .132, 0], .024)
    }
  }
  // The moon encloses a free star. Both silhouettes are cut through, so the
  // sky can be seen through the weather vane from either side of the tower.
  const crescent = []
  for (let i = 0; i <= 30; i++) {
    const a = .358 * PI + 1.284 * PI * i / 30
    crescent.push([.298 * cos(a), .298 * sin(a)])
  }
  for (let i = 0; i <= 26; i++) {
    const a = 1.474 * PI - .948 * PI * i / 26
    crescent.push([.174 + .267 * cos(a), .267 * sin(a)])
  }
  b.add('metal', extrude(crescent, .052), bright, [0, 1.27, -.026], [0, 0, .32])
  star(b, [.142, 1.306, -.019], .171)
  b.finish()
  return t => { vane.rotation.y = -.483 + .21 * sin(t * .784) + .037 * sin(t * 2.16) }
}

function plume(parent, source) {
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { clock: { value: 0 } },
    vertexShader: `
      uniform float clock;
      varying vec2 q;
      varying float fade;
      void main() {
        float id = float(gl_InstanceID);
        float age = fract(clock * .276 + id / 26.);
        float wave = id * 2.399 + clock * .84;
        float radius = .22 + 1.69 * age;
        vec3 drift = vec3(-.31 - 4.74 * age * age - age * .55,
          2.09 * age + .28 * age * sin(wave), .31 * age * cos(wave));
        vec4 pt = modelViewMatrix * vec4(drift, 1.);
        pt.xy += position.xy * radius;
        q = uv * 2. - 1.;
        fade = .106 * smoothstep(0., .11, age) * (1. - smoothstep(.18, .99, age));
        gl_Position = projectionMatrix * pt;
      }`,
    fragmentShader: `
      varying vec2 q;
      varying float fade;
      void main() {
        vec2 p = q + .08 * sin(q.yx * 6.) + .046 * sin(q * 14.);
        float density = max(0., 1. - dot(p,p));
        gl_FragColor = vec4(vec3(.43,.396,.366), fade * density * density);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const smoke = new T.InstancedMesh(new T.PlaneGeometry(), mat, 26)
  smoke.position.set(...source)
  smoke.boundingSphere = new T.Sphere(V(-2.7, 1, 0), 4.35)
  parent.add(smoke)
  return t => { mat.uniforms.clock.value = t }
}

export function spires(parent, kit, stone = stonework()) {
  const rand = seed(391)
  const root = group(parent)
  root.name = 'The high roofs'
  const materials = {
    blocks: stone.clone(), stone: kit.stone(0xffffff).clone(), wood: kit.wood(0xffffff).clone(),
    metal: kit.metal(0xffffff).clone(), glass: glass()
  }
  for (const m of Object.values(materials)) m.vertexColors = true
  materials.metal.metalness = .487
  materials.metal.roughness = .474
  const slate = materials.stone.clone()
  slate.bumpScale = .036
  slate.roughness = .76
  slate.side = T.DoubleSide
  const b = mason(root, materials)
  const herbs = wildwall(root,455)
  const main = cone(0, 10.357, 0, 5.167, 7.752)
  const side = cone(4.26, 13.096, -2.46, 1.211, 3.413, true)
  const west = cone(-5.131, 11.199, -.312, 1.097, 3.025, true)
  for (const roof of [main, side, west]) {
    slateRoof(root, b, slate, roof, rand)
    finial(b, roof)
  }
  oriel(b, side, herbs)
  watchtower(b, west, herbs)
  for (const a of [2.847, 1.054, 5.707]) {
    const u = .247
    const r = main.R(u) + .203
    b.frame(main.X(u) + r * sin(a), main.Y(u), main.Z(u) + r * cos(a), a)
    lancetWindow(b, .334, .688, .573, true)
    herbs.frame(main.X(u)+r*sin(a),main.Y(u),main.Z(u)+r*cos(a),a)
    herbs.moss(-.171,.021,.181,.876)
    herbs.ivy(-.469,.301,.136,.535,3,.24,.23)
  }
  herbs.frame(0,0,0,0,5.15)
  for(let i=0;i<23;i++)herbs.moss(i*1.43,10.365,-.016,.41+1.184*rand())
  herbs.finish()
  const drift = plume(root, chimney(b))
  b.finish()
  const swing = windVane(root, materials, main)
  function update(t) {
    drift(t)
    swing(t)
  }
  update(0)
  return update
}
