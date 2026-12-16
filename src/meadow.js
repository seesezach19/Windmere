import * as T from 'three'
import { riverMirror } from './riverMirror.js'
import { pastureAtlas, makeLandmarks, woodedSlopes } from './meadow-art.js'

const tau = Math.PI * 2
const floor = -6.5, water = floor - .16, width = 24
const { sin, cos, abs, max, min } = Math
const clamp = x => max(0, min(1, x))
const lerp = (a,b,t) => a+(b-a)*t
function ramp(a,b,x) {
  const u = clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
function hash(i,j) {
  let h = Math.imul(i, 0x9e3779b1) ^ Math.imul(j, 0x8f1634bd)
  h = Math.imul(h ^ h >>> 16, 0x21f0aaad)
  h = Math.imul(h ^ h >>> 15, 0x735a2d97)
  return ((h ^ h >>> 15) >>> 0) / 4294967296
}
export function rng(seed) {
  let index = 1
  return () => hash(seed, index++)
}
function noise(x,y) {
  const i = Math.floor(x), j = Math.floor(y)
  const u = ramp(i,i+1,x), v = ramp(j,j+1,y)
  return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)
}

function grid(verts, colors, nx, nz) {
  const geom = new T.BufferGeometry()
  const indices = []
  for (let i=0;i<nx-1;i++) for (let j=0;j<nz-1;j++) {
    const a = i*nz+j, b = a+nz
    indices.push(a, a+1, b, b, a+1, b+1)
  }
  geom.setIndex(indices)
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.computeVertexNormals()
  return geom
}

// A succession of mountain cirques. Radial folds narrow towards each summit.
function mountains(scene,canopy) {
  const group = new T.Group()
  const mat = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide, fog:false, toneMapped:false})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.forest={value:canopy}
    shader.vertexShader='varying vec3 peakPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npeakPos=position;')
    shader.fragmentShader='varying vec3 peakPos; uniform sampler2D forest;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       vec3 p=peakPos;
       float radius=length(p.xz);
       float a=atan(p.x,-p.z)/6.2831853;
       vec2 bark=vec2(16.*a,-(radius*.32+p.y)/105.);
       float cluster=texture2D(forest,bark).r;
       float leaves=texture2D(forest,bark*2.+.33).r;
       float rock=texture2D(forest,vec2(29.*a+p.y*.006,radius*.003-p.y*.004)).r;
       float g=.55*sin(p.y*.81+.55*p.x+sin(.31*p.z+.11*p.y)+sin(.23*p.x+.4*p.z));
       vec3 N=normalize(cross(dFdx(p),dFdy(p)));
       float sunlit=dot(N,normalize(vec3(-.52,.25,-.78)));
       float cliff=smoothstep(83.,132.,p.y+rock*24.+g*7.-N.y*17.);
       float trees=.48+.68*cluster+.33*leaves;
       float granite=.78+.35*rock+.07*g;
       float slope=mix(trees,granite,cliff)+.12*sunlit;
       diffuseColor.rgb*=mix(1.,slope,smoothstep(7.,39.,p.y));
       diffuseColor.rgb+=vec3(.054,.039,.026)*cliff*smoothstep(.38,.85,sunlit)*rock;
       // Match the valley haze at the tree line, letting peaks rise into clearer air.
       float veil=mix(.86,.27,smoothstep(15.,97.,p.y));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.163,.197,.254),veil);`)
  }
  const sun = new T.Vector3(-.5,.25,-.78).normalize()
  const c = new T.Color()
  const haze = new T.Color(0x697380)
  for (const [layer,radius,peak,shade,bright] of [
    [0,374,183,0x465368,0x9e8e82],
    [1,282,115,0x283645,0x655f52],
    [2,201,76,0x172530,0x46473a]
  ]) {
    const v=[], cols=[], summits=[]
    const steps = layer===0 ? 1280 : 880, rows = 28
    for (let i=0;i<=steps;i++) {
      const angle = i/steps*tau
      const dx = sin(angle), dz = -cos(angle)
      const u = dx*4+23*layer, w = dz*4-12*layer
      for (let j=0;j<rows;j++) {
        const t=j/(rows-1)
        // Let each spur bend into the valley, breaking up parallel folds.
        const bend=(1-t)*(.56+.83*noise(u+t,w-t))
        const x=u+dz*bend,y=w-dx*bend
        const ridge=.24+.52*noise(x,y)+.22*noise(x*2.4+t,y*2.4-t)
        const fold=noise(x*6+3.4*t,y*6-2.4*t)-.5
        const rock=noise(21*x+t*9,21*y-t*6)
        const d=radius*(.53+t*.47+.06*noise(u*2,w*2)+fold*.021)
        const granite=layer===0?1:.46
        const h=peak*(ridge+fold*.092+granite*((rock-.52)*.049+.024*noise(58*x+t*3,58*y-t*4)))*t**1.15
        v.push(dx*d,floor-5+h,dz*d)
        cols.push(0,0,0)
        summits.push([h/peak,rock])
      }
    }
    const geom = grid(v,cols,steps+1,rows)
    const n = new T.Vector3(), dark = new T.Color(shade), lit = new T.Color(bright)
    for(let k=0;k<summits.length;k++) {
      const [h,rock] = summits[k]
      n.fromBufferAttribute(geom.attributes.normal,k)
      if(n.y<0) n.negate()
      const solar = clamp(n.dot(sun)*.59+.09)
      c.copy(dark).lerp(lit,solar).multiplyScalar(.9+.16*rock)
      c.lerp(haze,.12+.11*(2-layer)+(1-ramp(.03,.79,h))*(.66-layer*.026))
      geom.attributes.color.setXYZ(k,c.r,c.g,c.b)
    }
    const ridgeMesh=new T.Mesh(geom,mat)
    ridgeMesh.layers.enable(1)
    group.add(ridgeMesh)
  }
  scene.add(group)
  return group
}

function river(x) {
  return -30 + 6*sin(x*.068+.3) + 3.2*sin(x*.121+.55) + 1.4*sin(x*.036)
}
function half(x) {
  return 1.86+1.43*noise(.072*x,8)+.51*noise(.47*x,10)+.32*noise(1.3*x,1)
}
function bank(x,z) {
  return abs(z-river(x))-half(x)
}
export function elevation(x,z,edge=bank(x,z)) {
  const d = abs(z)
  const hills = ramp(37,113,d)
  const rolling = .42*sin(x*.167+z*.123) + .22*cos(z*.27-x*.124)
  const ground = .45*rolling + ramp(3,24,d)*(.87+rolling + .45*sin(x*.063+z*.083))
     + hills*(7+36*noise(.012*x,.011*z)+7*noise(.037*x,.043*z))
     + ramp(46,86,d)*4.7*sin(x*.057-z*.065+noise(x*.036,z*.017)*2)
  return lerp(water-.14,floor+ground,ramp(-.62,3.8,edge))
}

const darkGrass = new T.Color(0x3d4030)
const moss = new T.Color(0x978144)
const straw = new T.Color(0xd5a561)
const soil = new T.Color(0x605547)
const forestFloor = new T.Color(0x37342a)
function meadowColor(c,x,z,edge) {
  const v = .5*noise(x*.08,z*.105)+.31*noise(.33*x,.38*z)+.19*noise(x*.98,z*1.12)
  c.copy(darkGrass).lerp(moss,ramp(.14,.63,v))
    .lerp(straw,ramp(.52,.92,v))
    .lerp(forestFloor,ramp(34,75,abs(z))*.89)
    .lerp(soil,1-ramp(.14,1.07,edge))
  return c
}

function makeGround(scene, time, distance, mirror,canopy) {
  // Break up the pasture at both blade and cloud scale.
  const random = rng(30)
  const samples = new Uint8Array(512*512*4)
  for(let k=0;k<samples.length;k+=4) {
    const value = 110+random()*145
    samples.set([value,value,value,255],k)
  }
  // Tileable, fine, directional strokes continue the growth into the distance.
  for(let k=0;k<28700;k++) {
    const x = random()*512, z = random()*512
    const len = 2+random()*12, slope = random()*.93+.49*cos(.062*x-.086*z)
    const tint = 110+random()*118
    for(let i=0;i<len;i++) {
      const j = 4*((Math.floor(x+slope*i)&511)+512*(Math.floor(z+i)&511))
      const v = min(255,tint+i*3)
      samples[j] = v
      samples[j+1] = v
      samples[j+2] = v*.88
    }
  }
  const detail = new T.DataTexture(samples,512,512)
  detail.minFilter = T.LinearMipmapLinearFilter
  detail.magFilter = T.LinearFilter
  detail.wrapS = detail.wrapT = T.RepeatWrapping
  detail.generateMipmaps = true
  detail.needsUpdate = true
  const grass = new T.MeshLambertMaterial({vertexColors:true,map:detail})
  grass.onBeforeCompile = shader => {
    shader.uniforms.clock = time
    shader.uniforms.forest={value:canopy}
    shader.fragmentShader = 'uniform float clock; uniform sampler2D forest;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       float cloud = sin(1.25*vMapUv.x+clock*.19)+sin(1.7*vMapUv.y+clock*.21)+cos(vMapUv.x*.8+vMapUv.y);
       float blade = texture2D(map, vMapUv*.31+vec2(.1,.8)).r;
       float sweep = smoothstep(.63,.84,blade+sin(vMapUv.x*8.+vMapUv.y*5.-clock*1.6)*.055);
       float clump = texture2D(forest,vMapUv*.21).r;
       float edge=smoothstep(1.,3.,abs(vMapUv.y));
       float thatch=texture2D(forest,vMapUv*.6).r;
       diffuseColor.rgb *= (.59+.46*clump+.27*thatch+.13*sweep-.31*smoothstep(.72,2.64,cloud))*(.8+.2*edge);`
    )
  }
  const stream = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  stream.onBeforeCompile = shader => {
    shader.uniforms.clock = time
    shader.uniforms.travel = distance
    Object.assign(shader.uniforms,mirror.uniforms)
    shader.uniforms.grain = {value:detail}
    shader.vertexShader = 'varying vec3 riverPos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nriverPos = (modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader = 'varying vec3 riverPos; uniform float clock,travel; uniform sampler2D grain,lake; uniform mat4 projectLake; uniform float amount;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       vec2 p = riverPos.xz+vec2(mod(travel, 4096.),0.);
       float t = clock * .014;
       vec2 ripple = vec2(texture2D(grain,p*vec2(.0078125,.03125)+vec2(-t,.24*t)).r,
                          texture2D(grain,p*vec2(.00390625,.015625)+vec2(.4*t,.32*t)).r)-.71;
       vec3 N = normalize(vec3(.37*ripple.x,1.,.53*ripple.y+.14*ripple.x));
       vec3 V = normalize(cameraPosition-riverPos);
       vec3 reflected = reflect(-V,N);
       vec3 sunRay = normalize(vec3(-.5,.25,-.78));
       float sunDot = max(0.,dot(reflected,sunRay));
       float fresnel = .095+.82*pow(clamp(1.-dot(N,V),0.,1.),3.4);
       float treeLine = .11+.08*sin(p.x*.96)+.27*ripple.x;
       vec3 light = mix(vec3(.034,.041,.042),vec3(.27,.22,.177),smoothstep(treeLine-.04,treeLine+.12,reflected.y));
       vec4 reflectedPos = projectLake * vec4(riverPos,1.);
       vec2 uv = .5 + .5*reflectedPos.xy / max(.01,reflectedPos.w);
       float edge = min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
       vec3 reflection=texture2D(lake,uv+vec2(ripple.x*.041,ripple.y*.10)).rgb;
       light=mix(light,reflection,amount*smoothstep(.0,.07,edge));
       diffuseColor.rgb=mix(diffuseColor.rgb*(1.+ripple.y),light,min(.85,fresnel+.28*amount));
       diffuseColor.rgb += vec3(1.,.52,.23)*(.69*pow(sunDot,550.)+.16*pow(sunDot,47.));`)
  }
  const c = new T.Color(), deepWater = new T.Color(0x242521)
  const normal = new T.Vector3()
  function strip(index) {
    const x0 = width*index
    const verts = [], colors = [], uvs = [], waterVerts=[], waterColors=[]
    let rows
    for(let i=0;i<=20;i++) {
      const x = x0+width*i/20, center = river(x), span = half(x)
      const zs = [-220,-197,-178,-162,-148,-136,-126,-117,-109,-102,-96,-90,-85,-80,-75,-70,-65,-61,-57,-54,-51,-49,-47]
      // Every cross-section contains an exact channel bottom, bank and floodplain.
      for(let j=1;j<16;j++) zs.push(lerp(-47,center-span-1,j/16))
      zs.push(center-span-1,center-span-.48,center-span,center,center+span,center+span+.48,center+span+1)
      for(let j=1;j<23;j++) zs.push(lerp(center+span+1,2,j/23))
      for(let j=2;j<=42;j+=2) zs.push(j)
      for(let j=45;j<114;j+=4) zs.push(j)
      zs.push(119,127,136,148,162,178,197,220)
      rows = zs.length
      for (const z of zs) {
        const edge = abs(center-z)-span
        verts.push(x-x0,elevation(x,z,edge),z)
        uvs.push(x/17,z/17)
        meadowColor(c,x,z,edge)
        colors.push(c.r,c.g,c.b)
      }
      for(const q of [-1,-.49,-.15,.15,.49,1]) {
        waterVerts.push(x-x0,water,center+q*(span+1.68))
        c.set(0x344447).lerp(deepWater,ramp(.09,.68,abs(q)))
        waterColors.push(c.r,c.g,c.b)
      }
    }
    const terrain = grid(verts,colors,21,rows)
    // Both sides of a strip boundary share a central-difference normal.
    for(const side of [0,20]) for(let j=0;j<rows;j++){
      const i=side*rows+j, x=x0+verts[i*3], z=verts[i*3+2]
      normal.set(elevation(x-.5,z)-elevation(x+.5,z),1,elevation(x,z-.5)-elevation(x,z+.5)).normalize()
      terrain.attributes.normal.setXYZ(i,normal.x,normal.y,normal.z)
    }
    terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    const ground = new T.Mesh(terrain,grass)
    ground.receiveShadow = true
    ground.layers.enable(1)
    ground.add(new T.Mesh(grid(waterVerts,waterColors,21,6),stream))
    scene.add(ground)
    return ground
  }
  return strip
}

function pasture(scene, time) {
  const material = new T.ShaderMaterial({
    uniforms:{clock:time, atlas:{value:pastureAtlas(rng(444))}, ...T.UniformsUtils.clone(T.UniformsLib.fog)},
    fog:true, toneMapped:false,
    vertexShader:`
      #include <fog_pars_vertex>
      uniform float clock;
      attribute vec4 root;
      attribute vec3 tint;
      varying vec3 color;
      varying vec2 st;
      void main(){
        vec3 base=(modelMatrix*vec4(root.xyz,1.)).xyz;
        float d = length(base.xz);
        float farFade=1.-smoothstep(37.,58.,d);
        float height = root.w*farFade;
        vec3 right = vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
        float breeze = sin(root.x*.77+root.z*.46-clock*2.3) + .4*sin(root.z*2.+clock*4.3);
        float lean = (.12+.18*breeze)*uv.y*uv.y;
        vec3 up = vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        up = mix(vec3(0.,1.,0.),up,.4*(1.-up.y));
        vec3 tip = base + height*(vec3(lean,0.,0.)+up*uv.y+right*(uv.x-.5));
        vec4 mvPosition = viewMatrix*vec4(tip,1.);
        gl_Position = projectionMatrix*mvPosition;
        float tile = tint.z;
        st=(vec2(mod(tile,4.),floor(tile*.25))+vec2(uv.x,1.-uv.y))*.25;
        color = vec3(tint.x,tint.y,1.)*(.68+.29*uv.y+.055*breeze);
        if(tile<4.) color *= mix(vec3(.12,.11,.15),vec3(.46,.42,.41),uv.y);
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform sampler2D atlas;
      varying vec2 st;
      varying vec3 color;
      void main(){
        vec4 tex = texture2D(atlas,st);
        if(tex.a<.265) discard;
        gl_FragColor=vec4(tex.rgb*color*inversesqrt(max(.69,tex.a)),1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  const quad = new T.PlaneGeometry(1,1)
  return index => {
    const rand = rng(index+2281), roots=[], tints=[]
    for (let i=0;i<11400;i++) {
      const dx = rand()*width, x = index*width+dx
      let z = (rand()-.5)*110
      if(i>6000) z*=.46
      if(i>9800) z=-5-rand()*21
      const edge = bank(x,z)
      if(edge<.51) continue
      const y = elevation(x,z,edge)
      const wild = noise(x*.21,z*.21)
      const clump = noise(x*.47,z*.52)
      const flowers = rand() < .004 + .094 * ramp(.58,.89,wild) * (.26+clump)
      const variant = noise(.15*x,.18*z+23) + .32*(rand()-.5)
      let tile = Math.floor(rand()*4)
      if(flowers) {
        const species = variant<.30 ? 3 : variant<.46 ? 2 : variant<.68 ? 0 : 1
        tile = 4+species*3+Math.floor(rand()*3)
      }
      const h = flowers ? .63+rand()*.39 : .36+rand()*.61
      const hue = .6+.52*noise(x*.08,z*.105)
      roots.push(dx,y-.11,z,h*(.72+.54*clump))
      tints.push(flowers ? .49 : hue,flowers ? .43 : hue*.78+.23,tile)
    }
    const g = new T.InstancedBufferGeometry()
    g.index=quad.index
    g.attributes.position=quad.attributes.position
    g.attributes.uv=quad.attributes.uv
    g.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(roots),4))
    g.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(tints),3))
    g.instanceCount=roots.length/4
    const mesh = new T.Mesh(g,material)
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
}

// Chunks move in local space. Their seeds and edges are anchored to world X.
function belt(radius, build, dispose, phase=0) {
  const chunks = new Map()
  return travel => {
    const midpoint = Math.floor(travel/width+phase)
    for(const [key,chunk] of chunks) if(abs(midpoint-key)>radius) {
      chunk.removeFromParent()
      if(dispose) chunk.traverse(item=>item.geometry?.dispose())
      chunks.delete(key)
    }
    for(let i=midpoint-radius;i<=midpoint+radius;i++) {
      if(!chunks.has(i)) chunks.set(i,build(i))
      const chunk=chunks.get(i)
      chunk.position.x=width*i-travel
      if(chunk.isMesh && chunk.geometry.isInstancedBufferGeometry)
        chunk.visible=abs(chunk.position.x+width/2)<58+width/2
    }
  }
}

export function createMeadow(scene) {
  const time = {value:0}, distance={value:0}
  const canopy=woodedSlopes(rng(361))
  const hills = mountains(scene,canopy)
  const mirror=riverMirror(water)
  const land = belt(9,makeGround(scene,time,distance,mirror,canopy),true)
  // Scatter expensive rebuilds across separate sections of the stride.
  const grasses = belt(3,pasture(scene,time),true,1/3)
  const landmarks = makeLandmarks(scene,{width,rng,elevation,bank,river,half,time,noise})
  const houses = belt(8, landmarks.strip, false,2/3)
  function update(seconds, travel) {
    time.value=seconds
    distance.value=travel
    hills.position.x=-sin(travel/125)*6
    land(travel)
    grasses(travel)
    houses(travel)
    landmarks.update(seconds,travel)
  }
  update(0,0)
  return {update,reflect:mirror.update}
}
