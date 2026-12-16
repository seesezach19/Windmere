import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { elevation } from './meadow.js';

// The engine follows the ground's odometer. +X is forward, -Z is the veranda.
const stride = 6, stance = 0.68, thigh = 3.27, shin = 6.02;
const upperPin = 0.7, lowerPin = 1.43;
const tau = Math.PI * 2;
const iron = 0x393e42, enamel = 0x38514d, coal = 0x212225, copper = 0x955738,
  bronze = 0x805439, brass = 0xbd8748, gold = 0xe5b167, steel = 0x848b89;
const V = T.Vector3;
const axle = [0, 0, -Math.PI / 2];

// Bake each rigid body once. The vertex colors let a whole assembly, including
// all its fasteners and pipework, share a single weathered metal draw call.
function foundry() {
  let parts = [];
  function part(g, tint, center, rotation) {
    if (rotation) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    g.translate(...center);
    const c = new T.Color(tint);
    const patina = new T.Color(0x365b50);
    const alloy = tint === brass || tint === bronze || tint === copper;
    const v = g.attributes.position;
    const shade = new T.Color();
    const color = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < v.count; i++) {
      const x=v.getX(i), y=v.getY(i), z=v.getZ(i);
      const blotch = Math.cos(8*x + 3*z + Math.sin(y*14)) * Math.sin(y*9 + z*11 - x);
      const edge = Math.sin(x*38 + z*21 - y*7);
      shade.copy(c).multiplyScalar(.92 + .18*blotch + .081*edge);
      if (alloy) shade.lerp(patina, .64*Math.max(0,blotch-.15));
      shade.toArray(color, i*3);
    }
    g.setAttribute('color', new T.BufferAttribute(color, 3));
    parts.push(g);
  }
  const box = (tint, center, size, rotation) => part(new T.BoxGeometry(...size), tint, center, rotation);
  const drum = (tint, center, radius, height, rotation, segments = 20, top = radius) =>
    part(new T.CylinderGeometry(top, radius, height, segments), tint, center, rotation);
  const dome = (tint, center, size) =>
    part(new T.SphereGeometry(1, 20, 12).scale(...size), tint, center);
  const pipe = (tint, radius, path) =>
    part(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p => new V(...p))), path.length * 3, radius, 8), tint, [0, 0, 0]);
  const face = [Math.PI / 2, 0, 0];
  function finish() {
    const geo = mergeGeometries(parts);
    geo.computeBoundingSphere();
    parts = [];
    return geo;
  }

  // A riveted girder chassis with two long copper pressure vessels.
  box(coal, [0, -0.88, 0], [8.44, 1.12, 8.52]);
  for (const s of [-1, 1]) {
    box(iron, [0, -1.06, s * 4.45], [8.86, 0.6, 0.42]);
    drum(copper, [0, -1.42, s * 5.12], 0.54, 7.8, axle, 28);
    // Recessed furnace grille, two cast inspection ports and swept pipes.
    box(iron,[0,-1.372,s*5.51],[1.73,1.26,.461]);
    drum(coal,[0,-1.289,s*5.581],.863,.361,face,24);
    for (const [r,depth,color] of [[.804,5.767,bronze],[.751,5.786,brass],[.678,5.806,iron]]) {
      part(new T.TorusGeometry(r,.044,5,32),color,[0,-1.289,s*depth]);
    }
    for(let j=-4;j<=4;j++) {
      const u=.144*j, h=Math.sqrt(.68*.68-u*u);
      box(iron,[u,-1.289,s*5.869],[.061,2*h,.065]);
      box(bronze,[u,-1.289,s*5.906],[.022,2*h,.016]);
    }
    box(iron,[0,-1.289,s*5.897],[1.413,.076,.062]);
    drum(brass,[0,-1.289,s*5.934],.152,.097,face,8);
    for (const side of [-1,1]) {
      const x=1.936*side;
      drum(coal,[x,-1.414,s*5.601],.391,.309,face);
      part(new T.TorusGeometry(.31,.056,6,20),bronze,[x,-1.414,s*5.776]);
      part(new T.TorusGeometry(.259,.026,5,20),gold,[x,-1.414,s*5.786]);
      for (let i=0;i<4;i++) {
        box(iron,[x,-1.414,s*5.813],[.582,.026,.048],[0,0,i*Math.PI/4]);
      }
      pipe(copper,.079,[[.58*side,-1.752,s*5.573],[1.12*side,-2.122,s*5.553],
        [1.639*side,-2.167,s*5.494],[2.268*side,-1.584,s*5.517]]);
      pipe(iron,.075,[[.488*side,-.771,s*5.57],[.991*side,-.912,s*5.613],
        [1.396*side,-1.244,s*5.537],[1.715*side,-1.334,s*5.462]]);
      for(let i=0;i<6;i++){
        const a=(i+.5)*Math.PI/6;
        drum(brass,[side*.807*Math.sin(a),-1.289+.807*Math.cos(a),s*5.817],.041,.042,face,6);
      }
    }
    for (let i = -3; i <= 3; i++) {
      drum(iron, [i, -1.42, s * 5.12], 0.59, 0.14, axle);
      drum(brass, [i, -1.42, s * 5.12], 0.60, 0.062, axle);
    }
    for (const k of [-1, 1]) {
      const x = k * 3.45;
      box(iron, [x, -1.39, s * 4.7], [1.14, 0.77, 3.3]);
      box(bronze, [x, -1.66, s * 4.7], [1.21, 0.11, 3.36]);
      dome(coal, [x, -1.47, s * 6.23], [0.81, 0.77, 0.72]);
      for (const h of [-1, 1]) {
        pipe(copper, 0.082, [[x + h * 0.5, -1.22, s * 4.4], [x + h * 0.62, -0.88, s * 5.6],
          [x + h * 0.62, -0.91, s * 6.2], [x + h * 0.5, -1.19, s * 6.48]]);
      }
    }
  }
  const chassis = finish();
  for (const s of [-1,1]){
    drum(brass,[0,-1.289,s*5.789],.674,.012,face,32);
    for (const x of [-1.936,1.936]) drum(brass,[x,-1.414,s*5.765],.261,.009,face);
  }
  const embers=finish();

  // Local +Y runs down a link, +X is the pin axis. Two thick enameled
  // cheeks and a curved brass oil line frame the copper high-pressure side.
  drum(iron, [0, thigh / 2, 0], 0.36, 2.7);
  drum(copper, [0, 1.48, 0], 0.38, 1.48);
  for (const y of [0.7, 0.91, 2.16, 2.38]) {
    drum(bronze, [0, y, 0], 0.405, 0.104);
    drum(gold, [0, y, 0], 0.417, 0.038);
  }
  drum(iron, [0, 0, 0], 0.65, 1.52, axle, 28);
  drum(iron, [0, thigh, 0], 0.64, 1.12, axle, 36);
  for (const k of [-1, 1]) {
    drum(brass, [0.76 * k, 0, 0], 0.53, 0.11, axle, 24);
    drum(iron, [0.83 * k, 0, 0], 0.38, 0.12, axle, 12);
    drum(copper, [0.89 * k, 0, 0], 0.225, 0.13, axle, 8);
    const x = k * 0.46;
    box(enamel, [x, 1.57, 0], [0.22, 3.2, 0.58]);
    for (const h of [-1, 1]) {
      box(bronze, [x, 1.57, h * 0.276], [0.265, 2.93, 0.067]);
    }
    for (let i = 0; i < 6; i++) {
      drum(brass, [k * 0.57, 0.69 + i * 0.38, 0], 0.047, 0.056, axle, 6);
    }
    pipe(brass, 0.052, [[k * 0.33, 0.23, 0.46], [k * 0.32, 0.65, 0.56],
      [k * 0.33, 1.02, 0.44], [k * 0.33, 2.19, 0.44], [k * 0.32, 2.6, 0.58],
      [k * 0.32, thigh, 0.54]]);
    for (const y of [1.15, 1.92]) {
      box(iron, [k * 0.33, y, 0.386], [0.13, 0.21, 0.15]);
      drum(bronze, [k * 0.33, y, 0.44], 0.079, 0.105, null, 8);
    }
    drum(copper, [k * 0.37, thigh, 0], 0.657, 0.19, axle, 36);
    drum(gold, [k * 0.37, thigh, 0], 0.671, 0.045, axle, 36);
    drum(coal, [k * 0.57, thigh, 0], 0.587, 0.1, axle, 32);
  }
  // Steam relief valve at the crown.
  for (const [z, r, d, tint] of [[0.63, 0.194, 0.106, bronze], [0.72, 0.104, 0.19, copper],
    [0.82, 0.14, 0.09, brass], [0.866, 0.094, 0.008, coal]]) {
    drum(tint, [0, thigh, z], r, d, [Math.PI / 2, 0, 0], 12);
  }
  const upper = finish();

  // Exposed double-sided reduction wheel. The small air gap between rim and
  // hub is real, so the shadow of each spoke travels over the backing plate.
  for (const k of [-1, 1]) {
    const x = 0.681 * k;
    const profile = [[0.405, -0.06], [0.55, -0.06], [0.57, -0.04], [0.57, 0.04],
      [0.55, 0.06], [0.405, 0.06], [0.405, -0.06]];
    part(new T.LatheGeometry(profile.map(p => new T.Vector2(...p)), 36), brass, [x, 0, 0], axle);
    for (let i = 0; i < 24; i++) {
      const a = i * tau / 24, c = Math.cos(a), s = Math.sin(a);
      box(bronze, [x, c * 0.595, s * 0.595], [0.105, 0.089, 0.076], [a, 0, 0]);
      if (i % 3 === 0) {
        box(copper, [x, c * 0.32, s * 0.32], [0.08, 0.25, 0.069], [a, 0, 0]);
        drum(iron, [k * 0.743, c * 0.474, s * 0.474], 0.033, 0.041, axle, 6);
      }
    }
    drum(bronze, [x, 0, 0], 0.253, 0.149, axle, 24);
    drum(gold, [x + 0.072 * k, 0, 0], 0.217, 0.05, axle);
    drum(iron, [x + 0.115 * k, 0, 0], 0.15, 0.116, axle, 6);
    drum(brass, [x + 0.181 * k, 0, 0], 0.082, 0.025, axle, 12);
  }
  const gear = finish();

  // The long, fluted lower limb narrows to a polished ankle shaft.
  drum(iron, [0, 1.97, 0], 0.417, 3.52, null, 20, 0.29);
  drum(steel, [0, 4.39, 0], 0.218, 2.36);
  drum(enamel, [0, 4.87, 0], 0.303, 0.94);
  drum(copper, [0, 5.48, 0], 0.289, 0.46, null, 20, 0.36);
  for (const [y, r] of [[0.72, 0.47], [0.95, 0.451], [2.25, 0.39], [3.63, 0.36],
    [4.47, 0.352], [5.28, 0.36], [5.56, 0.39]]) {
    drum(bronze, [0, y, 0], r, 0.145);
    drum(brass, [0, y, 0], r + 0.009, 0.056);
  }
  for (const k of [-1, 1]) {
    pipe(copper, 0.067, [[k * 0.42, 0.34, -0.14], [k * 0.38, 0.92, -0.32],
      [k * 0.33, 2.16, -0.28], [k * 0.27, 3.42, -0.276], [k * 0.18, 3.61, -0.09]]);
    box(enamel, [k * 0.319, 1.86, 0], [0.105, 3.4, 0.33], [0, 0, k * 0.048]);
    drum(iron, [k * 0.42, lowerPin, 0], 0.199, 0.25, axle);
    drum(brass, [k * 0.56, lowerPin, 0], 0.109, 0.09, axle, 8);
  }
  dome(coal, [0, shin, 0], [0.461, 0.447, 0.461]);
  // Forged lancets and tapering brass ribs on each greave.
  for(const s of [-1,1]){
    const x=s*.404;
    box(iron,[x,2.643,0],[.086,1.769,.216],[0,0,s*.043]);
    for(const k of [-1,1]){
      pipe(bronze,.026,[[x+s*.063,1.697,0],[x+s*.052,2.021,.182*k],
        [x+s*.031,2.541,.159*k],[x+s*.011,3.164,.122*k],[x-s*.024,3.519,0]]);
    }
    box(brass,[x+s*.049,2.433,0],[.044,.754,.038],[0,0,s*.055]);
    box(gold,[x+s*.079,2.119,0],[.043,.132,.132],[Math.PI/4,0,0]);
    box(brass,[x+s*.044,2.929,0],[.043,.068,.068],[Math.PI/4,0,0]);
  }
  const lower = finish();

  // Twin piston sleeves articulate independently of the thigh. Their polished
  // rods slide inside the sleeves, keeping both attachment pins seated.
  for (const k of [-1, 1]) {
    const x = k * 0.439;
    drum(iron, [x, 0, 0], 0.163, 0.271, axle, 16);
    drum(brass, [k * 0.594, 0, 0], 0.079, 0.046, axle, 6);
    drum(copper, [x, 0.647, 0], 0.134, 1.103, null, 14);
    for (const y of [0.19, 0.34, 1.12, 1.22]) {
      drum(y === 1.22 ? iron : brass, [x, y, 0], 0.151, 0.069, null, 14);
    }
  }
  const sleeve = finish();
  for (const k of [-1, 1]) {
    drum(steel, [k * 0.439, -0.69, 0], 0.084, 1.38, null, 14);
    drum(brass, [k * 0.439, -0.237, 0], 0.122, 0.15, null, 12);
  }
  const rods = finish();

  // Rocker shoes. Origin is the center of the ankle ball.
  function shoe(tint, y, rx, rz, h, bevel) {
    part(new T.CylinderGeometry(bevel, 1, h, 12).scale(rx, 1, rz), tint, [0.09, y, 0]);
  }
  shoe(coal, -0.545, 1.01, 0.772, 0.16, 1);
  shoe(iron, -0.406, 1.048, 0.796, 0.173, 0.981);
  shoe(brass, -0.321, 1.018, 0.786, 0.056, 0.947);
  shoe(enamel, -0.23, 0.929, 0.704, 0.143, 0.666);
  drum(bronze, [0, -0.14, 0], 0.518, 0.193);
  drum(gold, [0, -0.047, 0], 0.53, 0.04);
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12;
    drum(bronze, [0.09 + 0.807 * Math.cos(a), -0.231, 0.607 * Math.sin(a)], 0.064, 0.093, null, 6);
  }
  const foot = finish();
  return { chassis, embers, upper, gear, lower, sleeve, rods, foot };
}

// Pools one short-lived cloud per valve and foot. Each wisp expands in view
// space, drifting away from its release point independently of the joint.
function vapor(scene) {
  const count = 4 * 2 * 12;
  const geo = new T.PlaneGeometry(1, 1);
  const alpha = new T.InstancedBufferAttribute(new Float32Array(count), 1);
  geo.setAttribute('fade', alpha);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float fade;
      varying vec2 pos;
      varying float opacity;
      varying vec3 hue;
      void main(){
        vec4 center=modelViewMatrix*instanceMatrix[3];
        center.xy+=position.xy*instanceMatrix[0].x;
        gl_Position=projectionMatrix*center;
        pos=position.xy*2.;
        opacity=fade;
        hue=instanceColor;
      }`,
    fragmentShader: `
      varying vec2 pos;
      varying float opacity;
      varying vec3 hue;
      void main(){
        vec2 p=pos + .08*sin(pos.yx*7.+1.)+.045*sin(pos*13.);
        float a=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(hue,opacity*a*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mist = new T.InstancedMesh(geo, mat, count);
  mist.frustumCulled = false;
  mist.name = 'Steam and ground mist';
  const steam = new T.Color(1.35, 1.27, 1.08), dust = new T.Color(0.8, 0.58, 0.26);
  const m = new T.Matrix4();
  const clouds = Array.from({length: 8}, () => ({ point: new V(), time: -10, distance: 0 }));
  for (let i = 0; i < count; i++) mist.setColorAt(i, i < count / 2 ? steam : dust);
  scene.add(mist);
  function release(index, point, time, distance) {
    const c = clouds[index];
    c.point.copy(point);
    c.time = time;
    c.distance = distance;
  }
  function update(time, distance) {
    let used = false;
    for (let j = 0; j < clouds.length; j++) {
      const c = clouds[j], air = j < 4;
      for (let i = 0; i < 12; i++) {
        const n = j * 12 + i;
        const t = (time - c.time - i * (air ? 0.021 : 0.003)) / (air ? 1.12 : 0.63);
        if (t <= 0 || t >= 1) {
          alpha.setX(n, 0);
          mist.setMatrixAt(n, m.makeScale(0, 0, 0));
          continue;
        }
        used = true;
        const r = air ? t * 0.37 : 0.7 + 0.87 * t;
        const a = i * 2.4 + j;
        const size = air ? 0.19 + t * 1.14 : 0.43 + t * 0.8;
        m.makeScale(size, size, size);
        m.setPosition(c.point.x - (distance - c.distance) * (air ? 0.45 : 1) + r * Math.cos(a),
          c.point.y + (air ? 1.36 * t - 0.48 * t * t : -0.39 + 0.36 * t),
          c.point.z + r * Math.sin(a));
        mist.setMatrixAt(n, m);
        alpha.setX(n, (air ? 0.19 : 0.24) * (1 - t) * Math.min(1, t * 12));
      }
    }
    mist.visible = used;
    mist.instanceMatrix.needsUpdate = alpha.needsUpdate = true;
  }
  return { release, update };
}

export function createMechanics(scene, kit) {
  const parts = foundry();
  const metal = kit.metal(0xffffff).clone();
  metal.vertexColors = true;
  metal.metalness = 0.47;
  metal.roughness = 0.459;
  metal.bumpScale = .014;
  const engine = new T.Group();
  engine.name = 'Walking engine';
  scene.add(engine);
  const clouds = vapor(engine);
  function mount(key) {
    const mesh = new T.Mesh(parts[key], metal);
    mesh.name = key;
    mesh.castShadow = mesh.receiveShadow = true;
    engine.add(mesh);
    return mesh;
  }
  mount('chassis');
  const ember = new T.MeshBasicMaterial({ color: new T.Color(3.5,.801,.088) });
  const fire = new T.Mesh(parts.embers,ember);
  fire.name = 'Furnace embers';
  engine.add(fire);
  const legs = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const index = legs.length;
      legs.push({
        index, side, hip: new V(end * 3.45, -1.47, side * 6.75), out: new V(0, 0, side),
        offset: (end < 0 ? 0.5 : 0) + (side > 0 ? 0.25 : 0), previous: null,
        upper: mount('upper'), gear: mount('gear'), lower: mount('lower'),
        sleeve: mount('sleeve'), rods: mount('rods'), foot: mount('foot')
      });
    }
  }

  const line = new V(), bend = new V(), pivot = new V(), knee = new V();
  const y = new V(), z = new V(), basis = new T.Matrix4();
  const pinA = new V(), pinB = new V(), valve = new V();
  const normal = new V(), up = new V(0, 1, 0);
  function place(mesh, start, end) {
    y.subVectors(end, start).normalize();
    z.crossVectors(pivot, y);
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(pivot, y, z));
    mesh.position.copy(start);
  }
  function update(time, distance) {
    ember.color.setRGB(3.28+.49*Math.sin(5*time)+.16*Math.sin(12*time),.83+.093*Math.sin(9*time),.089);
    for (const l of legs) {
      const phase = T.MathUtils.euclideanModulo(distance / stride - l.offset, 1);
      // Stance tracks the ground exactly. The return adds one full stride
      // with zero relative velocity and acceleration at lift and touchdown.
      const t = Math.max(0, (phase - stance) / (1 - stance));
      const swing = t * t * t * (10 + t * (6 * t - 15));
      const lift = 16 * t * t * (1 - t) * (1 - t);
      // Sample the meadow in its own coordinates. Tilt the shoe about its
      // sole so the ankle, not the contact patch, follows the local slope.
      const sx = l.hip.x + stride * (0.5 * stance - phase + swing);
      const sz = l.side * (8.45 + 0.136 * lift), wx = sx + distance;
      normal.set(elevation(wx - 0.5, sz) - elevation(wx + 0.5, sz), 1,
        elevation(wx, sz - 0.5) - elevation(wx, sz + 0.5)).normalize();
      l.foot.quaternion.setFromUnitVectors(up, normal);
      l.foot.rotateZ(0.208 * Math.sin(tau * t) * lift);
      const ankle = l.foot.position;
      ankle.set(sx, elevation(wx, sz) + lift * 0.62, sz).addScaledVector(normal, 0.625);

      // Intersect two spheres centered on hip and ankle. Project the outward
      // direction onto that circle to select a continuous, outward-facing knee.
      line.subVectors(ankle, l.hip);
      const d = line.length();
      line.multiplyScalar(1 / d);
      bend.copy(l.out).addScaledVector(line, -l.out.dot(line)).normalize();
      const q = (thigh * thigh - shin * shin + d * d) / (2 * d);
      const height = Math.sqrt(Math.max(0, thigh * thigh - q * q));
      pivot.crossVectors(line, l.out).normalize();
      knee.copy(l.hip).addScaledVector(line, q).addScaledVector(bend, height);
      place(l.upper, l.hip, knee);
      valve.copy(knee).addScaledVector(z, 0.861);
      place(l.lower, knee, ankle);
      l.gear.position.copy(knee);
      l.gear.quaternion.copy(l.upper.quaternion);
      l.gear.rotateX(3.5 * Math.acos(q / thigh));
      pinA.lerpVectors(l.hip, knee, upperPin / thigh);
      pinB.lerpVectors(knee, ankle, lowerPin / shin);
      place(l.sleeve, pinA, pinB);
      l.rods.position.copy(pinB);
      l.rods.quaternion.copy(l.sleeve.quaternion);

      if (l.previous !== null && phase < l.previous) {
        clouds.release(l.index, valve, time, distance);
        clouds.release(l.index + 4, ankle, time, distance);
      }
      l.previous = phase;
    }
    clouds.update(time, distance);
  }
  update(0, 0);
  return { update };
}
