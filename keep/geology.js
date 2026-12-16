import {DataTexture,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from 'three'

// A tiling relief map for the basin. Construction happens once, before the
// first frame. RG store surface gradients, B stores ambient light in cracks
// and A carries the inclusions and colour of individual stone fragments.
let limestone
export function stoneTexture(){
  if(limestone)return limestone
  const {floor,min,max,sqrt,abs}=Math
  const size=512,mask=size-1
  const surface=new Float32Array(size*size),texels=new Uint8ClampedArray(4*size*size)
  const lattice=new Float32Array(size*size)
  let key=13284378
  for(let i=0;i<lattice.length;i++){
    key=(Math.imul(key,1664525)+1013904223)>>>0
    lattice[i]=key/4294967296-.5
  }
  function sample(u,v,n){
    const x=u*n,y=v*n,i=floor(x),j=floor(y),k=n-1
    const dx=x-i,dy=y-j,a=dx*dx*(3-2*dx),b=dy*dy*(3-2*dy)
    const l=i&k,r=(i+1)&k,t=(j&k)*size,w=((j+1)&k)*size
    return (lattice[t+l]*(1-a)+lattice[t+r]*a)*(1-b)+(lattice[w+l]*(1-a)+lattice[w+r]*a)*b
  }
  let inclusion=0
  // Warped cellular boundaries produce broken rather than continuous seams.
  function joints(u,v,columns,rows){
    const x=u*columns,y=v*rows,i=floor(x),j=floor(y)
    let near=8,next=8
    for(let r=j-1;r<=j+1;r++)for(let c=i-1;c<=i+1;c++){
      const k=(c&(columns-1))+(r&(rows-1))*size
      const a=x-c-.5-.84*lattice[k],b=y-r-.5-.94*lattice[k+104]
      const d=a*a+b*b
      if(d<near){
        next=near;near=d;inclusion=lattice[k+256]
      }else if(d<next)next=d
    }
    return sqrt(next)-sqrt(near)
  }
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
    const u=i/size,v=j/size
    const fold=sample(u,v,4),ridge=sample(u,v,16),speck=sample(u,v,64)
    const grain=sample(u,v,128)+.61*sample(u,v,256)+.28*lattice[k]
    const x=u+.048*fold+.009*speck+.013*sample(u,v,32)+grain*.002
    const y=v+.021*sample(v,u,8)+.006*sample(v,u,32)+.004*speck+.0018*grain
    const edge=joints(x,y,8,8),base=inclusion
    const chip=joints(x-y*.24+v*.24+.024*ridge,y,16,32)
    const seam=max(0,1-edge*5.5),pits=max(0,1-chip*6)
    const vein=1-abs(sample(x,y,32)*2)
    const bed=sample(x,y,8)+.48*ridge
    const cut=seam*seam*(.72+.49*ridge)+pits*(.29+.22*fold)
    const grainY=sample(x,y*4,16)
    surface[k]=bed*2.9+base*.69+inclusion*.37-cut*2.22+grain*.29+vein*.59+grainY*.59
    texels[4*k+2]=145-141*cut+grain*33+18*grainY+26*vein
    texels[4*k+3]=116+69*bed+66*base+48*inclusion+23*vein+35*grain+19*grainY
  }
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k++){
    const l=surface[j*size+((i-1)&mask)],r=surface[j*size+((i+1)&mask)]
    const u=surface[((j-1)&mask)*size+i],d=surface[((j+1)&mask)*size+i]
    const dx=l-r,dy=u-d,s=121/sqrt(.74+dx*dx+dy*dy)
    texels[4*k]=128+dx*s
    texels[4*k+1]=128+dy*s
  }
  limestone=new DataTexture(new Uint8Array(texels.buffer),size,size)
  limestone.name='Lake limestone • bedding, joints and grain'
  limestone.wrapS=limestone.wrapT=RepeatWrapping
  limestone.generateMipmaps=true
  limestone.minFilter=LinearMipmapLinearFilter
  limestone.magFilter=LinearFilter
  limestone.needsUpdate=true
  return limestone
}

// Use the same grain in survey coordinates across intersecting pieces. The
// sampled gradients represent slopes on the three mapping planes. Projecting
// them back onto the tangent plane keeps the light coherent at sharp turns.
export const geology=`
  uniform sampler2D limestone;
  uniform sampler2D rockPale,rockPaleN,rockDark,rockDarkN;
  // Keep the bridge and distant flagstones in staggered courses. Fade the
  // mortar as its width falls below a pixel.
  float roadBond(vec2 p){
    vec2 footprint=max(fwidth(p),vec2(.01));
    p.x+=.5*mod(floor(p.y),2.);
    vec2 joints=abs(fract(p+.5)-.5);
    vec2 grout=1.-smoothstep(vec2(.017),.043+.45*footprint,joints);
    float seam=max(grout.x,grout.y)*(1.-smoothstep(.19,.74,max(footprint.x,footprint.y)));
    vec2 tile=floor(p);
    float tone=fract(sin(dot(mod(tile,61.),vec2(1.186,3.633)))*297.12);
    return .923+.155*tone-.32*seam;
  }
  vec3 stoneWeights(vec3 n){
    vec3 w=n*n;
    w*=w;
    return w/max(.0001,w.x+w.y+w.z);
  }
  vec3 projectedRelief(vec3 n,vec3 w,vec2 side,vec2 top,vec2 front,float strength){
    vec3 g=vec3(front,0.)*w.z+vec3(0.,side.yx)*w.x+vec3(top.x,0.,top.y)*w.y;
    return normalize(n+strength*(g-dot(g,n)*n));
  }
  // Both scans are in linear light here. Remove their average colour so
  // the same chips can weather ivory flagstones and a warm chalk cliff.
  vec3 chalkGrain(vec3 scan){
    vec3 tint=scan/vec3(.247,.138,.067);
    return clamp(.25*tint+.75*dot(tint,vec3(.55,.31,.14)),.14,2.6);
  }
  vec3 scanPlanes(vec3 p,inout vec3 n,sampler2D colour,sampler2D normals,float strength){
    vec3 w=stoneWeights(n);
    vec2 side=p.zy+vec2(.31,.21),top=p.xz+vec2(.08,.54),front=p.xy;
    vec3 tint=texture2D(colour,side).rgb*w.x+texture2D(colour,top).rgb*w.y+
      texture2D(colour,front).rgb*w.z;
    n=projectedRelief(n,w,texture2D(normals,side).rg-.5,texture2D(normals,top).rg-.5,
      texture2D(normals,front).rg-.5,strength*2.);
    return tint;
  }
  vec3 stoneScan(vec3 p,inout vec3 n,bool basalt,float strength){
    if(basalt){
      vec3 tint=scanPlanes(p,n,rockDark,rockDarkN,strength);
      return clamp(tint/vec3(.062,.053,.040),.18,2.45);
    }
    return chalkGrain(scanPlanes(p,n,rockPale,rockPaleN,strength));
  }
  vec2 rockRelief(vec3 p,inout vec3 n,float scale,float strength){
    vec3 q=p*scale;
    vec4 side=texture2D(limestone,q.zy+vec2(.21,.43));
    vec4 top=texture2D(limestone,q.xz+vec2(.4,.63));
    vec4 front=texture2D(limestone,q.xy);
    vec3 w=stoneWeights(n);
    n=projectedRelief(n,w,side.rg-.5,top.rg-.5,front.rg-.5,strength);
    return front.ba*w.z+side.ba*w.x+top.ba*w.y;
  }

  // Keep the large bedding angle when adding finer fractures. Rotate the
  // detail normal from the original tangent plane onto the coarse one.
  vec2 layeredRelief(vec3 p,inout vec3 n,float scale,float strength,float distanceToRock){
    vec3 base=n;
    vec2 stone=rockRelief(p,n,scale,strength);
    float weight=1.-smoothstep(72.,336.,distanceToRock);
    if(weight>.005&&!mirrorPass){
      vec3 detail=base;
      vec2 chips=rockRelief(p+vec3(17.,-29.,9.),detail,scale*4.71,strength*.56*weight);
      vec3 v=cross(base,n);
      n=normalize(detail+cross(v,detail)+cross(v,cross(v,detail))/(1.+dot(base,n)));
      stone.x*=mix(1.,.69+.57*chips.x,weight);
      stone.y+=.22*(chips.y-.5)*weight;
    }
    return stone;
  }
  // Exposure and mineral variation stay visible as the normal field
  // averages away into the mip chain.
  // At grazing angles a raised lip occludes the dark seam behind it. In
  // raking light the same lip screens direct sunlight from the recess.
  float cavitySun(float sun,float occlusion){
    float opening=smoothstep(.13,.58,occlusion);
    return sun*mix(.29,1.,smoothstep(.08,.92,.57*sun+opening));
  }
  vec3 calcite(vec2 rock,float facing){
    float cavity=mix(1.,clamp(rock.x*1.87,.24,1.19),.38+.62*facing);
    return mix(vec3(.53,.614,.748),vec3(1.51,1.39,1.21),rock.y)*cavity;
  }
  vec3 velvetMoss(vec3 leaf,float facing,float top,float back){
    float tips=1.-clamp(facing,0.,1.);
    // Deep green cavities viewed head-on, golden tuft tips at silhouettes.
    return leaf*(.78+.21*top)+tips*tips*(.52+.62*back)*(.19+.81*top)*vec3(.214,.274,.063);
  }
  vec3 wetStone(vec3 col,vec3 n,vec3 eye,float wet,float light){
    if(wet<.001)return col;
    float sheen=max(dot(n,normalize(eye+sunDir)),0.);
    float sky=1.-clamp(dot(n,eye),0.,1.);
    return col*(1.-.27*wet)+wet*(vec3(.08,.112,.151)*sky*sky*max(.0,n.y+.25)
      +vec3(.76,.83,.92)*light*pow(sheen,34.));
  }
`
