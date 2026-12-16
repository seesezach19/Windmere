import * as T from 'three'

// Physical swatches for the joinery, paving and fittings. The same height
// field controls small changes in both the polish and the surface normal.
const tau=Math.PI*2,{sin,cos,abs,exp,floor}=Math
let state=529773
const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const points=Float32Array.from({length:65536},()=>random()-.5)
function noise(u,v,n,m=n){
  const x=u*n,y=v*m,i=floor(x),j=floor(y)
  let a=x-i,b=y-j
  a*=a*(3-2*a)
  b*=b*(3-2*b)
  const l=i&(n-1),r=(i+1)&(n-1),bot=(j&(m-1))*256,top=((j+1)&(m-1))*256
  return ((1-a)*points[bot+l]+a*points[bot+r])*(1-b)+((1-a)*points[top+l]+a*points[top+r])*b
}

export function material(name,size,span,depth,paint){
  const count=size*size
  const pigment=new Uint8ClampedArray(count*4),slope=new Uint8ClampedArray(count*4)
  const finish=new Uint8ClampedArray(count*4),relief=new Float32Array(count)
  function tile(label,bytes,srgb=false){
    const t=new T.DataTexture(new Uint8Array(bytes.buffer),size,size)
    Object.assign(t,{name:name+' • '+label,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
      magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8})
    if(srgb)t.colorSpace=T.SRGBColorSpace
    t.needsUpdate=true
    return t
  }
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const [r,g,b,h,roughness,metal=255]=paint(x/size,y/size,random()-.5)
    pigment.set([r,g,b,255],4*i)
    relief[i]=h
    finish.set([255,roughness,metal,255],4*i)
  }
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const dx=(relief[x?i-1:i+size-1]-relief[x<size-1?i+1:i-size+1])*depth
    const dy=(relief[y?i-size:i+count-size]-relief[y<size-1?i+size:i-count+size])*depth
    const k=127.5/Math.sqrt(1+dx*dx+dy*dy)
    slope.set([127.5+dx*k,127.5+dy*k,127.5+k,255],4*i)
  }
  const map=tile('pigment',pigment,true),mask=tile('polish',finish)
  // Place adjacent cuts on different parts of the texture, in model units.
  map.userData.span=span
  return {map,normalMap:tile('relief',slope),metalnessMap:mask,roughnessMap:mask}
}

export const wood=material('Quarter-sawn timber',768,[.94,2.31],.114,(x,y,fleck)=>{
  const taper=noise(x,y,4,2),drift=noise(x,y,16,4)
  // Grain bends around the small pin knot. Keep its reach well inside
  // the tile, with the almond-shaped heart following the local grain.
  const dx=x-.326-.052*drift,dy=(y-.613)*2.17
  const radius=dx*dx+dy*dy
  const eye=exp(-1920*radius),curl=exp(-143*radius)
  const u=x+.044*taper+.009*drift+.0016*noise(x,y,32,8)+1.98*dx*curl
  const ring=tau*(u*29+1.95*noise(u,y,8,2)+.034*noise(u,y,128,16))
  const bands=.5+.5*sin(ring)
  const grain=noise(u,y,128,8)+.81*noise(u,y,256,32)
  const pores=Math.max(0,noise(u,y,256,64)-.235)*3
  const ray=exp(-abs(noise(x,y,32,128))*36)*Math.max(0,drift)*21
  const check=exp(-abs(noise(u,y,64,4))*110)*Math.max(0,grain+drift-.23)
  const v=224+27*taper+26*grain+11*bands-28*bands**6-43*pores+ray+12*fleck-65*eye-53*check
  return [v+6,v,v-7+6*grain,grain*.65+bands*.16-pores-.71*check-.78*eye,210-38*grain+42*pores+31*eye]
})

export const marble=material('Honed ivory',512,[1.44,1.44],.058,(x,y,fleck)=>{
  const drift=noise(x,y,4)+.32*noise(x,y,8)+.1*noise(x,y,32)
  const layers=noise(x+.57*drift,y+.39*drift,4,8)
  const dust=noise(x,y,128)+.57*noise(x,y,256)
  const fissure=abs(layers+.034*noise(x,y,64)+.005*dust)
  const seam=exp(-fissure*130)+.36*exp(-fissure*32)
  const v=239+drift*23+layers*14-21*seam+7*dust+fleck*6
  return [v+3,v,v-4+4*seam,dust*.26-seam*.38,202+32*seam+20*drift+8*dust]
})

export const limestone=material('Dressed limestone',512,[1.6,1.6],.146,(x,y,fleck)=>{
  const cloud=noise(x,y,4)+.39*noise(x,y,16)
  const bedding=noise(x,y+.043*cloud,16,64)+.5*noise(x,y,64,128)
  const sand=noise(x,y,128)+.45*noise(x,y,256)
  const holes=Math.max(0,sand+.18*bedding-.354)*3.8
  const vein=exp(-abs(noise(x+.18*cloud,y-.074*cloud,4,8)+.046*bedding)*77)
  const v=230+26*cloud+18*bedding+11*sand-49*holes+fleck*14+14*vein
  return [v+8*cloud,v,v-11*cloud,bedding*.64+sand*.43+fleck*.155-holes-.19*vein,233+12*sand+25*holes-34*vein]
})

export const bronze=material('Planished alloy',384,[.58,.58],.105,(x,y,fleck)=>{
  const marks=noise(x,y,32)+.63*noise(x,y,64)+.4*noise(x,y,128)
  const patina=Math.min(1,Math.max(0,noise(x,y,8)+.39*marks+.14*noise(x,y,16,4)-.134)*2.18)
  const brush=noise(x,y,16,256)
  const nicks=Math.max(0,brush+.15*fleck-.32)*5
  const hammer=Math.min(.21,abs(noise(x+.022*marks,y,16)))*3.1
  const v=236+24*marks+11*brush+8*fleck-41*nicks-12*hammer
  return [v-134*patina,v-26*patina,v+9*patina,marks+.14*brush-.41*nicks-.38*hammer-.35*patina,
    188+28*marks+16*brush+76*patina+40*nicks,255-193*patina]
})

export const woven=material('Figured silk',384,[.52,.64],.061,(x,y,fleck)=>{
  const warp=cos(tau*96*x),weft=cos(tau*96*y)
  const damask=cos(tau*4*x)+cos(tau*4*y)+.24*sin(tau*8*x)*sin(tau*8*y)
  const motif=exp(-14*abs(abs(damask)-.66))+.36*exp(-7*abs(damask))
  const thread=(warp+weft)*.47+.42*sin(tau*(48*x+48*y))
  const v=230+thread*12+15*motif+14*fleck+10*noise(x,y,16)
  return [v+3*motif,v,v-4*motif,thread+.41*motif,231-26*motif+11*thread]
})

// Repairs bloom through old lime plaster. Mineral pigment survives best
// inside the hollows in the render and fades across the exposed surface.
export const plaster=material('Lime and ochre',512,[2.36,2.36],.187,(x,y,grain)=>{
  const bed=noise(x,y,4)+.6*noise(x,y,8)+.4*noise(x,y,32)
  const grit=noise(x,y,128)+.55*noise(x,y,256)+.16*grain
  const patch=Math.min(1,Math.max(0,(bed+.12*grit-.324)*19))
  const c=221+bed*44+grit*21-37*patch
  return [c+6,c+patch*14,c-7+patch*30,.21*grit+bed-.57*patch,235+grit*18]
})
