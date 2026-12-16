import * as T from 'three'

// Survey coordinates, metres. X and Z form a layer, Y indexes the layers.
// Leave air below the suspended gardens and through the stone bridge.
const width=160,layers=40,cell=8,plane=width*width,count=plane*layers
const water=1,stone=2,grass=3
function volume(data,name){
  const tex=new T.Data3DTexture(data,width,width,data.length/(4*plane))
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.name=name
  tex.needsUpdate=true
  return tex
}

// Terrain already uses all 16 fragment samplers. Store the transmission at
// the base of the cumulus in one extra slice of the bounce volume. Wrap a
// border around the 128² tile for linear filtering across the wind seam.
function cloudFootprint(bounce,banks){
  if(!banks){
    bounce.fill(255,4*count)
    return
  }
  const {width:n,data}=banks.image
  const border=(width-n)/2
  for(let z=0;z<width;z++)for(let x=0;x<width;x++){
    const a=((x+n-border)%n+n*((z+n-border)%n))*4
    const b=(count+z*width+x)*4
    bounce[b]=data[a+1]
    bounce[b+1]=data[a+2]
    bounce[b+2]=data[a+3]
  }
}

// Rasterise the sampled land and the enclosing shells of cliffs into cells.
// The denser survey mesh resolves the waterline. The ground fills downward,
// while an overhang only blocks the cells the stone actually crosses.
export function bakeValley(ground,rocks,banks){
  const cells=new Uint8Array(count)
  function stamp(g,terrain){
    const {position,normal,style}=g.attributes
    for(let i=0;i<position.count;i++){
      const x=Math.floor(position.getX(i)/cell)+width/2
      const z=Math.floor(position.getZ(i)/cell)+width/2
      const h=position.getY(i)
      if(x<0||z<0||x>=width||z>=width||h>=cell*layers)continue
      const column=x+z*width
      if(h<0){
        if(terrain&&!cells[column])cells[column]=water
        continue
      }
      const p=column+Math.floor(h/cell)*plane
      if(terrain){
        cells[p]=normal.getY(i)>.73&&h>1.1&&h<163?grass:stone
        for(let k=p-plane;k>=0&&cells[k]!==stone;k-=plane)cells[k]=stone
      }else{
        const s=style.getX(i)
        if(s>5)continue
        cells[p]=s===4?grass:stone
      }
    }
  }
  stamp(ground,true)
  for(const g of rocks)stamp(g,false)
  // Transport sky visibility from the top down along four inclined paths,
  // blending in the vertical path to soften the cell boundaries. The four
  // lobes are kept separate for the shaded side of a ridge.
  const sky=new Uint8Array(count*4),bounce=new Uint8Array((count+plane)*4)
  cloudFootprint(bounce,banks)
  const strides=[1,-1,width,-width]
  sky.fill(255,(count-plane)*4)
  for(let i=count-plane-1;i>=0;i--){
    const top=i+plane,x=i%width,z=Math.floor(i/width)%width
    const upright=cells[top]?0:.33
    for(let j=0;j<4;j++){
      const next=top+strides[j]
      const edge=j===0?x===width-1:j===1?x===0:j===2?z===width-1:z===0
      const side=edge?255:cells[next]?0:sky[next*4+j]
      sky[i*4+j]=Math.round(.67*side+upright*sky[top*4+j])
    }
  }
  // Four downward rays gather the first visible material. Store energy
  // weights for water, rock and foliage separately so all three can respond
  // to the selected light and storm cover without rebuilding the volume.
  const power=new Uint8Array(count)
  for(let j=0;j<4;j++){
    const step=strides[j]
    for(let i=0;i<count;i++){
      const x=i%width,z=Math.floor(i/width)%width
      if(i>=plane&&(j===0?x===width-1:j===1?x===0:j===2?z===width-1:z===0)){
        bounce[i*4+3]=0
        continue
      }
      const q=i<plane?i:i-plane+step
      const type=cells[q]
      if(type){
        const k=q*4
        const energy=18+.044*(sky[k]+sky[k+1]+sky[k+2]+sky[k+3])
        power[i]=Math.round(energy)
        bounce[i*4+type-1]+=power[i]
        bounce[i*4+3]=type
      }else{
        const from=bounce[q*4+3]
        bounce[i*4+3]=from
        power[i]=Math.floor(.80*power[q])
        if(from)bounce[i*4+from-1]+=power[i]
      }
    }
  }
  // The fourth byte was scratch space during propagation. Count nearby
  // walls in it. Flat, unobstructed ground stays at zero, and two meeting
  // walls or a low soffit attenuate the indirect light at their junction.
  for(let i=0;i<count;i++){
    if(cells[i]){
      bounce[4*i+3]=0
      continue
    }
    const x=i%width,z=Math.floor(i/width)%width
    let cover=0
    if(x>0&&cells[i-1])cover++
    if(x<width-1&&cells[i+1])cover++
    if(z>0&&cells[i-width])cover++
    if(z<width-1&&cells[i+width])cover++
    if(cells[i+plane])cover+=2
    bounce[4*i+3]=Math.min(255,64*cover)
  }
  return {sky:volume(sky,'Valley • directional sky'),bounce:volume(bounce,'Valley • material bounce'),
    sample:houseProbe(cells,sky,bounce)}
}

// The house has its own moving shadow camera. Sample a few points across
// its envelope to soften the key light under the arch without a GPU readback.
function houseProbe(cells,sky,bounce){
  const light={sun:1,sky:1,ground:new T.Color()}
  const previous=new T.Vector3()
  let last
  function visibility(x,y,z,dir){
    let transmission=1
    for(let d=1;d<128;d+=.75){
      const a=x+d*dir.x,b=y+d*dir.y,c=z+d*dir.z
      if(a<0||a>=width-1||c<0||c>=width-1||b>=layers-1)break
      const i=Math.floor(a)+Math.floor(c)*width+Math.floor(b)*plane
      const u=a%1,v=c%1,w=b%1
      let cover=0
      for(let j=0;j<2;j++)for(let k=0;k<2;k++){
        const p=i+j*plane+k*width
        cover+=(j?w:1-w)*(k?v:1-v)*((cells[p]?1-u:0)+(cells[p+1]?u:0))
      }
      // The nearest march step can miss the centre of a one-cell roof by
      // 0.375 cells. Full coverage at 0.625 keeps solid roofs opaque.
      transmission*=1-Math.min(1,cover/.625)
      if(transmission<.015)return 0
    }
    return transmission
  }
  return (station,dir)=>{
    if(last===station.s&&previous.equals(dir))return light
    last=station.s
    previous.copy(dir)
    let sun=0,ambient=0,blue=0,green=0,gold=0
    for(const side of [-12,0,12])for(const height of [12,27,42]){
      const x=(station.x+side*station.h)/cell+width/2-.5
      const z=(station.z+side*station.c)/cell+width/2-.5
      const y=(station.y+height)/cell-.5
      sun+=visibility(x,y,z,dir)
      const i=Math.floor(x)+Math.floor(z)*width+Math.floor(y)*plane
      for(let j=0;j<8;j++){
        const a=j&1,b=j>>1&1,c=j>>2
        const k=(i+a+b*width+c*plane)*4
        const w=(a?x%1:1-x%1)*(b?z%1:1-z%1)*(c?y%1:1-y%1)/(9*255)
        ambient+=(sky[k]+sky[k+1]+sky[k+2]+sky[k+3])*.25*w
        blue+=bounce[k]*w
        gold+=bounce[k+1]*w
        green+=bounce[k+2]*w
      }
    }
    light.sun=sun/9
    light.sky=ambient
    light.ground.setRGB(.45+.72*gold+.24*green,.31+.34*gold+.62*green+.51*blue,.25+.12*gold+.76*blue+.09*green)
    return light
  }
}

// A single orthographic depth pass covers the whole loop. The terrain
// buffers are shared with the main view. Only changing the light rebuilds it.
export function valleyLighting(renderer,shared,mobile){
  const res=Math.min(renderer.capabilities.maxTextureSize,mobile?2048:4096)
  const depth=new T.DepthTexture(res,res,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const target=new T.WebGLRenderTarget(res,res,{depthTexture:depth,format:T.RedFormat})
  const centre=new T.Vector3(0,86,0),dir=new T.Vector3(),extent=805
  const lens=new T.OrthographicCamera(-extent,extent,extent,-extent,1,3960)
  const transform=new T.Matrix4(),clip=new T.Matrix4().makeScale(.5,.5,.5).setPosition(.5,.5,.5)
  const shapes=new T.Scene(),mat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  Object.assign(shared,{
    ridgeDepth:{value:depth},ridgeTransform:{value:transform},ridgeStep:{value:1/res},
    skyField:{value:null},bounceField:{value:null}
  })
  function prepare(ground,rocks,banks){
    for(const g of [ground,...rocks])shapes.add(new T.Mesh(g,mat))
    const {sky,bounce,sample}=bakeValley(ground,rocks,banks)
    shared.skyField.value=sky
    shared.bounceField.value=bounce
    return sample
  }
  function update(){
    if(dir.distanceToSquared(shared.sunDir.value)<1e-10)return
    dir.copy(shared.sunDir.value)
    lens.position.copy(centre).addScaledVector(dir,1980)
    lens.lookAt(centre)
    lens.updateMatrixWorld()
    transform.multiplyMatrices(clip,lens.projectionMatrix).multiply(lens.matrixWorldInverse)
    const previous=renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try{renderer.render(shapes,lens)}finally{renderer.setRenderTarget(previous)}
  }
  return {prepare,update}
}

export const ridgeShadow=`
  uniform highp sampler2DShadow ridgeDepth;
  uniform mat4 ridgeTransform;
  uniform float ridgeStep;
  float sunPath(vec3 site){
    vec3 q=(ridgeTransform*vec4(site,1.)).xyz;
    float edge=max(abs(q.x-.5),abs(q.y-.5));
    if(edge>=.5)return 1.;
    return mix(texture(ridgeDepth,q),1.,smoothstep(.44,.5,edge));
  }
`

// Project to the centre of the first layer in clouds.js. The lower storm
// deck uses its own altitude, so parallax stays correct at a low sun angle.
export const cloudLightPath=`
  uniform highp sampler3D bounceField;
  float cloudTransmission(vec2 deck,vec2 slope,float day,float dusk){
    vec2 uv=fract(deck+(235.-330.+.5/(.00057*128.))*.00057*slope);
    vec3 light=textureLod(bounceField,vec3((uv*128.+16.)/160.,40.5/41.),0.).rgb;
    return day<.1?light.b:(dusk>.5?light.g:light.r);
  }
`

export const localLight=ridgeShadow+cloudLightPath+`
  uniform highp sampler3D skyField;
  float ridgeSun(vec3 site,vec3 n){
    // Lift the receiver along the unperturbed normal by about one texel.
    vec3 q=(ridgeTransform*vec4(site+n*(ridgeStep*1770.),1.)).xyz;
    float edge=max(abs(q.x-.5),abs(q.y-.5));
    if(edge>=.5)return 1.;
    q.z-=.000095;
    vec3 d=vec3(.72,.31,0.)*ridgeStep;
    float v=texture(ridgeDepth,q+d)+texture(ridgeDepth,q-d);
    d=vec3(-d.y,d.x,0.);
    v+=texture(ridgeDepth,q+d)+texture(ridgeDepth,q-d);
    return mix(.25*v,1.,smoothstep(.44,.5,edge));
  }
  vec3 localFill(vec3 site,vec3 n){
    vec3 uv=(site+n*5.6).xzy/vec3(1280.,1280.,320.)+vec3(.5,.5,0.);
    vec4 lobes=texture(skyField,uv);
    vec4 bounce=texture(bounceField,vec3(uv.xy,min(39.5,uv.z*40.)/41.));
    float outer=smoothstep(.424,.499,max(abs(uv.x-.5),abs(uv.y-.5)));
    vec4 facing=vec4(n.x,-n.x,n.z,-n.z);
    float openSky=mix(dot(lobes,.25+.20*facing),1.,outer);
    float up=clamp(.5+.5*n.y,0.,1.);
    vec3 cool=mix(vec3(.106,.158,.245),vec3(.273,.357,.498),up);
    cool+=twilight*vec3(.009,.063,.176)+(1.-daylight)*vec3(.068,.081,.114);
    vec3 warm=vec3(.329,.233,.145)*bounce.g;
    vec3 leaf=vec3(.153,.231,.073)*bounce.b;
    vec3 lake=vec3(.063,.321,.38)*bounce.r;
    float covered=clamp(.83*weather.y+.22*weather.z,0.,1.);
    float cavity=(1.-outer)*smoothstep(.26,.85,bounce.a);
    float back=max(0.,-dot(n,sunDir));
    vec3 indirect=(lake+warm+leaf)*(1.-outer)*(1.-.86*up)*(.91+.42*back);
    return (cool*(.26+.74*openSky)*mix(1.,1.18,covered)
      +indirect*(.46+.71*daylight)*(1.-.52*covered))*(1.-.29*cavity);
  }
`
