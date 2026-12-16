import * as T from 'three'
import {massif,uplands,elderwood,brook,brookEdge,erode} from './landforms.js'
import {rootShade} from './root-shade.js'
import {meadowField} from './meadow-light.js'
import {footpaths} from './doorsteps.js'
import {localLight} from './relight.js'
import {makePath,outlines,grade,landmarks,ease as smooth} from './circuit.js'
import {geology,stoneTexture} from './geology.js'
const {min,max,abs,floor,hypot,sin}=Math
function mix(a,b,t){return a+(b-a)*t}
function sample(x,z,n){
  let h=Math.imul(((x%n)+n)%n,1597334677)^Math.imul(((z%n)+n)%n,3812015801)
  h=Math.imul(h^(h>>>15),2246822519)
  return ((h^(h>>>13))>>>0)/4294967296
}
function noise(x,z,n){
  const i=floor(x),j=floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j)
  return mix(mix(sample(i,j,n),sample(i+1,j,n),u),mix(sample(i,j+1,n),sample(i+1,j+1,n),u),v)
}

// Seamless turbulence, fine mottling and high-frequency glints. One texture
// services the grass, the eroded limestone faces and the moving water.
export function grain(){
  const n=512,rgba=new Uint8Array(4*n*n)
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n
    let f=0
    for(let t=0;t<6;t++){
      const scale=8<<t
      f+=(noise(u*scale,v*scale,scale)-.5)*(.54**t)
    }
    rgba[k++]=Math.max(0,Math.min(255,128+f*171))
    rgba[k++]=noise(57+u*48,v*48,48)*255
    rgba[k++]=sample(i,j,n)*255
    rgba[k++]=255
  }
  const map=new T.DataTexture(rgba,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}


// The old high-water mark nearly touched the road at Garden Overlook.
// Carry its apron out into the lake. Leave the plunge pool open to the
// west of the limestone spur and two sheltered coves below the high road.
const northBank=[
  [8,-230],[13,-216],[17,-203],[23,-188],[34,-179],[45,-184],
  [54,-200],[67,-210],[83,-215],[98,-211],[112,-213],[123,-224],
  [131,-229],[148,-229],[163,-237],[179,-234],[194,-225],[206,-223],
  [224,-214],[238,-213],[247,-206],[253,-189],[265,-178],[269,-161],
  [283,-149],[296,-144],[302,-132],[298,-117],[284,-108],[281,-98]
]

// Euclidean approximation with sub-grid interpolation. Both the surface
// shader and the mesh use the same surveyed coastline, including the outlet.
const size=513
export function coastline(){
  const n=size,wet=new Uint8Array(n*n),d=new Float32Array(n*n).fill(999)
  const lake=[...outlines.lake.slice(0,108),...northBank,...outlines.lake.slice(178)]
  for(let j=0;j<n;j++){
    const z=2*j-512,edges=[]
    for(const ring of [lake,outlines.westIslet]){
      let [a,b]=ring.at(-1)
      for(const [x,y] of ring){
        if((y>z)!==(b>z))edges.push(a+(x-a)*(z-b)/(y-b))
        a=x;b=y
      }
    }
    edges.sort((a,b)=>a-b)
    for(let i=0;i<edges.length;i+=2)
      wet.fill(1,j*n+Math.ceil(edges[i]/2)+256,j*n+Math.ceil(edges[i+1]/2)+256)
  }
  const outlet=outlines.outlet
  for(let i=1;i<outlet.length;i++){
    const [a,b]=outlet[i-1],[x,y]=outlet[i],length=hypot(x-a,y-b)
    for(let t=0;t<length;t++){
      const u=256+Math.round((a+(x-a)*t/length)/2),v=256+Math.round((b+(y-b)*t/length)/2)
      const r=i>2?9:13
      for(let j=-r;j<=r;j++){
        const w=floor(Math.sqrt(r*r-j*j))
        wet.fill(1,n*(v+j)+u-w,n*(v+j)+u+w+1)
      }
    }
  }
  for(let k=n+1;k<n*n-n-1;k++){
    if(wet[k]!==wet[k-1])d[k]=d[k-1]=1
    if(wet[k]!==wet[k-n])d[k]=d[k-n]=1
  }
  for(const sign of [1,-1])for(let i=n+1;i<n*n-n-1;i++){
    const k=sign===1?i:n*n-1-i,p=k-sign*n
    d[k]=min(d[k],d[k-sign]+2,d[p]+2,d[p-1]+2.828,d[p+1]+2.828)
  }
  for(let k=0;k<n*n;k++){
    if(wet[k])d[k]*=-1
    // Both the water shader and terrain use these southern gravel bars.
    const x=2*(k%n)-512,z=2*floor(k/n)-512
    if(z<=132||x<=-262||x>=205||abs(d[k])>=55)continue
    const beach=smooth(132,215,z)*smooth(-262,-166,x)*smooth(205,133,x)
    const tongue=22*smooth(43,0,abs(x+58-.44*(z-214)))-13*smooth(35,0,abs(x-52))
    const sand=22*(field(x+122,z,37)-.5)+6*(field(x,z,12)-.5)
    d[k]+=beach*smooth(55,12,abs(d[k]))*(tongue+sand)
  }
  // Filter the two-metre survey steps before cutting scallops into the
  // new shore. Depth, foam, tree roots and ground all see the same cut.
  const raw=d.slice()
  for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
    const k=j*n+i,x=2*i-512,z=2*j-512
    if(x<2||x>368||z> -52||abs(raw[k])>56)continue
    const average=(4*raw[k]+2*(raw[k-1]+raw[k+1]+raw[k-n]+raw[k+n])
      +raw[k-n-1]+raw[k-n+1]+raw[k+n-1]+raw[k+n+1])/16
    const amount=smooth(2,26,x)*smooth(-52,-105,z)*smooth(56,12,abs(raw[k]))
    const scallop=8*(field(x,z,15)-.5)+2.3*(field(x,z,6)-.5)
    d[k]=mix(raw[k],average+scallop,amount)
  }
  const shore=(x,z)=>{
    if(max(abs(x),abs(z))>=510)return 100
    const u=x*.5+256,v=z*.5+256,i=floor(u),j=floor(v),k=j*n+i
    return mix(mix(d[k],d[k+1],u-i),mix(d[k+n],d[k+n+1],u-i),v-j)
  }
  const map=new T.DataTexture(Uint8Array.from(d,v=>min(255,max(0,127-v*1.5))),n,n,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return {shore,map}
}
export function field(x,z,w){return noise(x/w+12.961,z/w+39.114,1024)}
// One survey for the elevated bed over the road, the mountain stream
// above it and the banks where the two pieces of ground overlap.
export const course=z=>landmarks.waterfallBase.x-25*smooth(0,150,-244-z)
  +9*Math.sin((z+245)*.053)*smooth(-254,-298,z)+69*smooth(-380,-553,z)
export const bank=z=>22.1-14*smooth(-252,-355,z)+1.77*Math.sin((z+244)*.147)
  +13*smooth(-439,-484,z)*smooth(-533,-489,z)
export const level=z=>136+.095*min(171,max(0,-244-z))+.022*max(0,-415-z)
export const riverEdge=(x,z)=>abs(x-course(z))-bank(z)

// Look along the line from Spillway Bridge through the lowest section
// of the island. The heel of the old slide sits just beyond that point.
// A hanging shelf on the west, a deep cleft, then a long eastern flank.
const breaks=[[66,177],[92,143],[119,129],[134,119],[146,80],[158,55],
  [170,50],[185,68],[199,103],[218,117],[245,137],[276,182]]
export function fracture(x){
  let i=1
  while(i<breaks.length-1&&breaks[i][0]<x)i++
  const [u,h]=breaks[i-1],[v,k]=breaks[i]
  const y=mix(h,k,(x-u)/(v-u))+3.4*sin(x*.22)+1.6*sin(x*.52)
  const t=342+.27*(y-50)+.081*(x-162)+2*sin(x*.14)
  return {t,y}
}

// Carry the two buttresses out to the snowy ranges. The low saddle along
// the line of the arch keeps the view up the pass open from lake level.
function headlands(x,z,y,d){
  const t=-z
  if(t<=281||t>=790||abs(x)>=646||d<=25)return y
  const rise=smooth(25,76,d)*smooth(281,352,t)*smooth(790,615,t)*smooth(646,464,abs(x))
  const warp=48*(field(x,z,98)-.5)+15*(field(x,z,31)-.5)
  const relief=77*(field(z,x,69)-.5)+32*(field(x,z,28)-.5)+10*(field(x,z,11)-.5)
  const crest=(offset,w)=>smooth(w,0,abs(offset+warp))
  const west=crest(x+246+.49*(t-330)+21*Math.sin(t*.023),146)
  const east=crest(t-354-.45*x+21*Math.sin(x*.022),151)*smooth(-140,-51,x)
  const divide=crest(x+91+.1*(t-369),102)*smooth(303,384,t)
  const saddle=smooth(13,78,abs(x-(z-420)*.203))
  const ridge=max(west,east,divide)*saddle
  let h=max(y, ridge*(184+relief+35*smooth(375,630,t)))
  if(abs(x)<198&&t<685){
    const edge=riverEdge(x,z)
    const bed=level(z)-1.25+smooth(0,19,edge)*(19+.34*relief)
    const spring=47*smooth(527,570,t)
    // Water emerges from beneath a folded spur, widens into a tarn and
    // then funnels into the hanging valley above the tunnel.
    const blend=smooth(132,43,edge)*smooth(685,567,t)
    h=mix(h,bed+spring+smooth(12,51,edge)*max(0,h-bed-spring),blend)
  }
  // A lower saddle behind the span exposes the next two ridges. The
  // long western shoulder dies into a grass bank above the turning lane.
  const gap=smooth(154,37,abs(x-(z-420)*.203-12))*smooth(740,515,t)*smooth(296,359,t)
  const floor=25+13*field(x,z,52)+.058*max(0,t-381)
  h=mix(h,min(h,floor+.18*max(0,h-floor)),gap*smooth(10,66,riverEdge(x,z)))
  const shoulder=smooth(-172,-257,x)*smooth(-387,-271,x)*smooth(290,328,t)*smooth(420,319,t)
  h=mix(h,58+68*smooth(312,360,t)+.15*max(0,h-90)+.29*relief,shoulder*.93)
  const height=mix(y,h,rise)
  if(x<24||x>288||t>490)return height
  // Two leaning spurs break the regular grade behind the east opening.
  // Leave a hanging gully between them with gentler slopes at its foot.
  const apron=smooth(24,84,x)*smooth(288,201,x)*smooth(490,389,t)*smooth(281,316,t)
  const along=x+.54*(t-345)+.38*warp
  const spur=(centre,w)=>smooth(w,0,abs(along-centre))
  const backbone=spur(82,43)+.9*spur(157,47)+.72*spur(215,31)
  const chute=spur(122,25)+.64*spur(187,21)
  const ledge=smooth(27,57,d)*smooth(145,86,d)
  const notch=chute*smooth(23,83,d)*smooth(176,92,d)
  const fold=field(x+.3*t,z,15)-.5
  const shelf=height+apron*(ledge*(43*backbone+28*fold+relief*.24)-notch*48)
  const band=shelf+.29*relief+8*fold
  const step=Math.sin(band*.22+.018*x)
  const flank=max(min(y,height),shelf+apron*ledge*(4.4*step+1.62*Math.sin(band*.44)))
  if(x<=68||x>=272||t>446||t<309)return flank
  const edge=fracture(x),depth=t-edge.t
  const pocket=smooth(68,102,x)*smooth(272,217,x)*smooth(23,56,d)
    *smooth(-31,-5,depth)*smooth(70,18,depth)
  // A steep broken lip gives way to an inset bench before the ridge
  // rises again. Both roots and rock anchors sample the eroded result.
  const face=edge.y+min(0,depth)*2.52+max(0,depth)*.38+7*fold+.065*relief
  return mix(flank,max(27,face),pocket)
}
// A narrow valley behind the arch leaves a sightline to the distant peaks.
export function pass(x,z){
  const width=abs(x-(z-420)*.203)
  return smooth(310,460,-z)*(1-smooth(815,1240,-z))*(1-smooth(94,206,width))
}
function saddleHeight(x,z,r,height){
  if(z>=-310)return height
  const notch=pass(x,z)
  // Keep the opening through the limestone aligned with the distant
  // saddle. Reinforce its banks where the western spur dips away.
  const shoulder=smooth(114,218,abs(x-(z-420)*.203))*smooth(350,585,-z)*smooth(1120,900,-z)*smooth(516,729,r)
  return 28+(1-.91*notch)*(max(height,123*shoulder)-28)
}
export function basin(){
  const path=makePath(),{shore,map}=coastline()
  function shape(x,z){
    const r=hypot(x,z)
    if(r>729)return {y:headlands(x,z,saddleHeight(x,z,r,massif(x,z,r,field)),245),d:245,q:100,s:0,side:1}
    const {s,d,side}=path(x,z),q=shore(x,z)
    let y=grade(s)
    const spill=s>292&&s<410
    if(q<=0)y=max(-20,q*.75)
    else if(d>23||spill){
      const rough=field(x,z,29)*.7+field(x,z,9)*.23+field(x,z,3)*.07
      if(side<0){
        // Let some stretches run out in a low shingle fan and others
        // break into terraces. Fade the shelves into the bridge abutments.
        const margin=smooth(22,46,d)*smooth(0,13,q)
        const t=q/(q+max(0,d-23)),hill=smooth(0,1,t)
        const shelf=smooth(26,54,d)*smooth(0,12,q)
        const fan=smooth(.26,.78,field(x-z*.51,z,56))
        y=hill*y+margin*(rough*16-4)+shelf*((fan-.46)*14+4*sin(.067*x+.115*z+4*rough))
        y=max(.085*q,y)+elderwood(x,z,d,q,field)
        // A rounded shoulder, inclined rock faces and a shallow gravel
        // foot. Slant the gullies across the bank, fading their relief to
        // zero at both the carriage lane and the surveyed waterline.
        const east=smooth(420,488,s)*smooth(1208,1166,s)
        if(east>0){
          const strike=x+.64*z+.31*q
          const ribs=field(strike,z-.33*x,19)-.5
          const chute=smooth(.56,.91,field(strike,q*.31,12))
          const slope=mix(hill,t*(2-t),.18+.26*fan)
          const relief=(13*ribs+4*(rough-.5)-6*chute)*smooth(23,37,d)*smooth(0,14,q)
          const foot=mix(.16,.51,fan)*q
          const rise=mix(foot,max(.13*q,grade(s)*slope+relief),smooth(0,11,q))
          y=mix(y,rise,east)
        }
        // Steeper headlands either side of two low, gently shelving beaches.
        if(z>146&&d>34&&q<39){
          const bay=smooth(146,207,z)*smooth(34,53,d)*smooth(39,12,q)
          const apron=smooth(57,17,abs(x+46))+smooth(48,14,abs(x-71))
          y=mix(y,.115*q+.55*rough,bay*apron)
        }
        // Soft shingle at Heron Cove rises into an uneven wooded knoll.
        if(x<-220&&x>-292&&z>40&&z<71){
          const crest=6.17+2.86*rough+1.34*field(x,z,17)
          y=crest*(.8*smooth(0,13.5,q)+.2*smooth(0,7,q))
        }
      }else{
        y=saddleHeight(x,z,r,uplands(x,z,d,y,r,field))
      }
      if(spill||side>0)y*=smooth(0,16,q)
    }
    if(side>0&&z< -281){
      y=headlands(x,z,y,d)
      if(z< -328&&z> -545&&abs(x)<90)return {s,d,side,q:min(q,riverEdge(x,z)),y}
    }
    if(x< -127&&x> -402&&z< -134&&z> -392&&d>24&&q>0){
      const blend=smooth(24,53,d)*smooth(0,14,q)*smooth(-127,-204,x)*smooth(-402,-324,x)
      const toe=smooth(-389,-328,z)*smooth(-237,-314,z)
      const grass=smooth(-134,-190,z)*smooth(-249,-195,z)
      const rolls=field(x,z,29)*.72+field(z,x,12)*.28
      y+=blend*(toe*(41*rolls-11)+grass*(18*rolls-3))
      // The approach rises gently to meet the western beds. Steepen
      // the ridge behind the outcrops instead of across the meadow.
      const foot=smooth(-225,-273,z)*smooth(-344,-312,z)*smooth(-156,-202,x)*smooth(-346,-262,x)
      const apron=grade(s)+(d-23)*(.35+.32*rolls)+4*(field(x,z,11)-.5)
      y=mix(y,apron,.97*foot*smooth(24,36,d))
    }
    const edge=brookEdge(x,z)
    if(edge<19&&q>0){
      const h=brook(x).y
      const bank=h-1.35+smooth(-2.9,4.7,edge)*(4.5+1.48*field(x,z,5))
      const cut=smooth(-287,-278,x)*smooth(19,3,edge)*smooth(0,9,q)
      y=mix(y,bank,cut)
      return {s,d,side,q:min(q,edge),y}
    }
    return {s,d,side,q,y}
  }
  // Sample each point once, erode the connected grid, then use those same
  // triangles for the forest floor, rock anchors and camera clearance.
  const w=801,xyz=new Float32Array(w*w*3),attr=new Float32Array(xyz.length)
  const axis=new Float64Array(w),split=new Uint8Array(w*w),bankCells=[]
  const bend=.065
  for(let i=0;i<w;i++){
    const v=i-400
    axis[i]=2*v+Math.sign(v)*max(0,abs(v)-256)**2*bend
  }
  for(let j=0,k=0;j<w;j++)for(let i=0;i<w;i++,k+=3){
    const x=axis[i],z=axis[j],{y,d,q,s,side}=shape(x,z)
    xyz[k]=x;xyz[k+1]=y;xyz[k+2]=z
    attr[k]=d;attr[k+1]=q;attr[k+2]=s
    if(side<0&&s>420&&s<1208&&d>23&&q>0)bankCells.push(k)
  }
  erode(xyz,attr,w)
  // At the tighter bends the nearest road station can jump from one
  // shoulder to the next. Round those creases in survey space before
  // placing trees or embedding the outcrops. Pin the road and waterline.
  const wash=new Float32Array(bankCells.length)
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<bankCells.length;i++){
      const k=bankCells[i],h=k+1,row=3*w
      const cross=xyz[h+3]+xyz[h-3]+xyz[h+row]+xyz[h-row]
      const diag=xyz[h+row+3]+xyz[h+row-3]+xyz[h-row+3]+xyz[h-row-3]
      const weight=smooth(23,30,attr[k])*smooth(0,5,attr[k+1])
      wash[i]=mix(xyz[h],(4*xyz[h]+2*cross+diag)/16,weight)
    }
    for(let i=0;i<bankCells.length;i++)xyz[bankCells[i]+1]=wash[i]
  }
  for(let k=0;k<split.length-w-1;k++){
    const i=k*3+1
    if(attr[i-1]>160&&abs(xyz[i]-xyz[i+3*(w+1)])<abs(xyz[i+3]-xyz[i+3*w]))split[k]=1
  }
  function cell(v){
    const k=abs(v)<=512?v/2:Math.sign(v)*(256+(Math.sqrt(1+bend*(abs(v)-512))-1)/bend)
    return max(0,min(w-2,400+floor(k)))
  }
  function sample(x,z){
    const remote=x*x+z*z>729*729
    const {s,d,side}=remote?{s:0,d:245,side:1}:path(x,z)
    const q=remote?100:min(shore(x,z),z< -328&&z> -545&&abs(x)<90?riverEdge(x,z):brookEdge(x,z))
    if(d<=21&&q>0&&(s<=292||s>=410))return {s,d,side,q,y:grade(s)}
    const i=cell(x),j=cell(z),k=j*w+i,a=3*k+1
    const u=min(1,max(0,(x-axis[i])/(axis[i+1]-axis[i])))
    const v=min(1,max(0,(z-axis[j])/(axis[j+1]-axis[j])))
    const tl=xyz[a],tr=xyz[a+3],bl=xyz[a+3*w],br=xyz[a+3*w+3]
    const y=split[k]?
      (u<v?(1-v)*tl+(v-u)*bl+u*br:(1-u)*tl+(u-v)*tr+v*br):
      (u+v<1?(1-u-v)*tl+u*tr+v*bl:(u+v-1)*br+(1-v)*tr+(1-u)*bl)
    return {s,d,side,q,y}
  }
  return {sample,shore,map,path,grid:{w,xyz,attr,split}}
}

// Grid spacing grows from 2 m beside the road to 21 m at the outer ridges.
export function groundGeometry(land){
  const {w,xyz,attr,split}=land.grid,n=w*w,ix=[]
  const meadow=new Uint8Array(n*2),basalt=new Uint8Array(n)
  for(let k=0;k<n;k++){
    const x=xyz[k*3],z=xyz[k*3+2],d=attr[k*3],q=attr[k*3+1],s=attr[k*3+2]
    // Feather the mineral seam into its matrix on both sides of each rib.
    // This uses the surveyed fracture, so scree runs downhill from the lip.
    if(x>74&&x<269&&z< -312&&z> -423){
      const edge=fracture(x)
      const offset=z+edge.t+3.3*field(x,z,8)
      const slope=smooth(74,122,x)*smooth(260,214,x)*smooth(25,44,d)
      basalt[k]=255*slope*smooth(-27,-5,offset)*smooth(29,8,offset)
    }
    // Continue the flower colonies from flora.js into the distant sward
    // when the individual blooms shrink away. Keep the shoe tracks bare.
    if(q>.4&&d>3&&d<52&&(s<290||s>421)){
      meadow[2*k]=255*(.83*field(x+525,z-71,24)+.085)
      meadow[2*k+1]=255*smooth(.25,.78,field(x,z,7))*smooth(2,5,abs(d-13.8))*smooth(52,31,d)
    }
  }
  const g=new T.BufferGeometry()
  g.userData.gridWidth=w
  g.setAttribute('position',new T.BufferAttribute(xyz,3))
  g.setAttribute('survey',new T.BufferAttribute(attr,3))
  g.setAttribute('meadow',new T.BufferAttribute(meadow,2,true))
  g.setAttribute('basalt',new T.BufferAttribute(basalt,1,true))
  // Concave gullies gather snow and receive less light from the sky. Bake a
  // single byte per point using slopes across two scales in survey metres.
  const shelter=new Uint8Array(n)
  for(let j=6;j<w-6;j++)for(let i=6;i<w-6;i++){
    const k=i+j*w,l=k*3
    const blend=smooth(508,712,hypot(xyz[l],xyz[l+2]))
    if(!blend)continue
    let cavity=0
    for(const stride of [6,18]){
      const dx=xyz[l+stride]-xyz[l-stride],dz=xyz[l+2+w*stride]-xyz[l+2-w*stride]
      cavity+=(xyz[l+1+stride]+xyz[l+1-stride]-2*xyz[l+1])/dx
      cavity+=(xyz[l+1+stride*w]+xyz[l+1-stride*w]-2*xyz[l+1])/dz
    }
    shelter[k]=255*blend*smooth(-.31,1.52,cavity)
  }
  g.setAttribute('shelter',new T.BufferAttribute(shelter,1,true))
  // Independent patches reuse the same vertex buffers for frustum culling.
  for(let j=0;j<w-1;j+=100)for(let i=0;i<w-1;i+=100){
    const start=ix.length
    for(let v=j;v<j+100;v++)for(let u=i;u<i+100;u++){
      const k=v*w+u
      if(xyz[k*3+1]<-4 && xyz[(k+1)*3+1]<-4 && xyz[(k+w)*3+1]<-4 && xyz[(k+w+1)*3+1]<-4)continue
      // Use the more level diagonal to preserve the crest through a saddle.
      if(split[k])
        ix.push(k,k+w,k+w+1,k,k+w+1,k+1)
      else ix.push(k,k+w,k+1,k+w,k+w+1,k+1)
    }
    g.addGroup(start,ix.length-start)
  }
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

// Project the same moving field onto the ridges, water and suspended mist.
// Air space uses survey metres, independently of the yaw of the chassis.
export const cloudField=`
  uniform vec4 weather;
  uniform float sunbreak,mistBank;
  vec2 driftUV(vec2 p){
    return (p-weather.w*vec2(3.68,1.472))*.00057;
  }
`

export const air=`
  uniform bool mirrorPass;
  uniform sampler2D grain;
  uniform vec3 sunDir,tonality,horizonLight,upperAir;
  uniform float daylight,twilight;
  ${cloudField}
  ${rootShade}
  ${localLight}
  float cloudShade(vec3 p){
    vec2 slope=sunDir.xz/max(.31,sunDir.y);
    vec2 uv=driftUV(p.xz+(330.-p.y)*slope);
    float overhead=cloudTransmission(uv,slope,daylight,twilight);
    float field=texture2D(grain,uv).r*.83+.17*texture2D(grain,uv*3.21+.09).r;
    float shade=smoothstep(.395,.785,field+.205*weather.z);
    float opening=(1.-shade)*(.44+.56*overhead);
    float beams=daylight*sunbreak;
    float direct=1.065-.4*shade-(1.-overhead)*(.13+.142*daylight)*(1.-.54*shade);
    return direct+beams*(.47*opening*opening-.106);
  }
  vec3 haze(vec3 col,float d,float y){
    float range=max(0.,d-72.);
    float bank=exp(-abs(y-22.)*.032);
    float layer=exp(-abs(y-88.)*.009);
    float density=.00035+.00054*mistBank+.00146*weather.y-.00016*sunbreak;
    float veil=range*density*(.22+.51*layer+.41*bank)+range*range*mix(.00000054,.00000032,smoothstep(140.,390.,y));
    float mist=clamp(.11+.37*bank+.33*layer+.28*weather.y,0.,1.);
    vec3 airColour=mix(upperAir,horizonLight,mist);
    return mix(col,airColour,min(.966,1.-exp(-veil)));
  }
  vec3 aerial(vec3 col,float d,float y){
    return haze(col*tonality,d,y);
  }
`
export function terrain(world,land,shared,sun,shadow={value:null}){
  const mat=new T.ShaderMaterial({
    uniforms:{...shared,limestone:{value:stoneTexture()},lightMatrix:{value:sun.shadow.matrix},depths:shadow},
    vertexShader:`
      attribute vec3 survey;
      attribute float basalt;
      attribute float shelter;
      attribute vec2 meadow;
      varying vec2 colony;
      uniform mat4 lightMatrix;
      varying vec3 point,N,road,shadowCoord,toEye;
      varying float dst,hollow;
      void main(){
        point=position;N=normal;road=vec3(survey.xy,basalt);hollow=shelter;colony=meadow;
        vec4 p=modelMatrix*vec4(position,1.);
        toEye=(cameraPosition-p.xyz)*mat3(modelMatrix);
        shadowCoord=(lightMatrix*p).xyz;
        dst=distance(p.xyz,cameraPosition);
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
      }`,
    fragmentShader:air+geology+meadowField+footpaths+`
      #include <packing>
      uniform sampler2D depths;
      uniform sampler2D groundGrass,groundForest,groundTrail,riverBed;
      varying vec2 colony;
      varying vec3 point,N,road,shadowCoord,toEye;
      varying float dst,hollow;
      void main(){
        if(mirrorPass&&point.y<0.)discard;
        vec3 n=normalize(N);
        vec3 facet=normalize(cross(dFdx(point),dFdy(point)));
        vec2 p=point.xz+point.y*vec2(.62,-.44);
        vec3 broad=texture2D(grain,p*.0031).rgb;
        vec3 f=texture2D(grain,p*.031).rgb;
        vec3 g=texture2D(grain,p*.24).rgb;
        vec3 fine=texture2D(grain,p*1.22).rgb;
        float hill=smoothstep(36.,142.,road.x);
        float detail=1.-smoothstep(116.,442.,dst);
        float slope=n.y+.24*(f.r-.5)+.18*(g.r-.5);
        float vein=smoothstep(.34,.63,f.g*.37+.53*f.r+.27*g.r);
        vec3 stone=mix(vec3(.121,.107,.132),vec3(.64,.53,.407),.17+.44*vein+.28*broad.r);
        stone=mix(stone,vec3(.116,.169,.201)+.171*broad.r,.76*hill);
        float alpine=smoothstep(530.,784.,length(point.xz))*smoothstep(93.,195.,point.y);
        float field=smoothstep(.44,.81,slope)*(1.-smoothstep(154.,223.,point.y));
        float seam=smoothstep(.08,.87,road.z*(.38+.65*f.r+.31*g.r+.23*broad.g));
        stone=mix(stone,vec3(.086,.104,.146)*(.56+.58*vein+.31*g.g),seam);
        field*=1.-.64*seam;
        float shingle=shoreline(road.y,f.r);
        float beach=smoothstep(143.,216.,point.z)*(1.-smoothstep(1.48,3.85,point.y+f.g-.5))
          *smoothstep(.71,.97,n.y)*(1.-smoothstep(6.,21.,road.y+6.*(broad.r-.5)));
        shingle=max(shingle,beach);
        float exposed=max(1.-field,shingle);
        vec3 eye=normalize(toEye);
        float facing=max(0.,dot(eye,n)),opening=.55;
        vec2 fragments=vec2(.55,.53);
        if(exposed>.01){
          vec3 q=point;
          q.y+=.116*q.x-.084*q.z+18.*(broad.r-.5)+2.*f.r;
          q.y*=1.59;
          float face=1.-smoothstep(197.,830.,dst);
          vec2 joints=layeredRelief(q,n,.00845,(.15+.57*face)*exposed,dst);
          fragments=mix(fragments,joints,.25+.75*face);
          float iron=.5+.5*sin(q.y*.116+f.r);
          opening=mix(opening,fragments.x,exposed);
          stone*=mix(vec3(.796,.869,.984),vec3(1.08,1.02,.912),iron)*calcite(fragments,facing);
          if(!mirrorPass&&detail>.01){
            vec3 grains=stoneScan(point*.127,n,false,.65*detail*exposed);
            stone*=mix(vec3(1.),grains,.55*detail);
          }
        }
        vec3 grass=mix(vec3(.084,.174,.038),vec3(.272,.391,.085),smoothstep(.23,.91,broad.r*.52+f.r*.44+.14*g.g));
        grass=mix(grass,vec3(.032,.108,.057)*(.54+broad.r*1.19),hill);
        // Even after the individual blades fade into the mip chain,
        // wind rows still carry alternating silver and green up the bank.
        float wave=windRow(point.xz,weather.w);
        float glint=wave*(.58+.42*g.r)*weather.x;
        grass*=.92+.37*glint;
        grass+=vec3(.144,.126,.034)*glint*(1.-hill);
        vec2 soilUV=point.xz+.38*f.r+.84*broad.g;
        if(!mirrorPass&&detail>.01&&field>.01){
          // Grass in sunlit gaps, a warm carpet of leaf litter beneath
          // the canopy. Root height excludes shadows from floating trees.
          vec4 root=texture2D(rootContact,.5+point.xz/1536.);
          float under=root.g*(1.-smoothstep(1.,7.,abs(root.b*255.-point.y)));
          float litter=smoothstep(.23,.79,under+.46*hill+.58*f.g-.2*g.r);
          vec3 blades=texture2D(groundGrass,soilUV*.182).rgb/vec3(.32,.237,.106);
          vec3 leaves=texture2D(groundForest,soilUV.yx*.281).rgb;
          vec3 floorCol=mix(grass*clamp(blades,.27,2.),leaves*vec3(.52,.72,.62),litter);
          grass=mix(grass,floorCol,detail*.78);
        }
        if(colony.y>0.){
          vec3 petals=mix(vec3(.338,.128,.51),vec3(.84,.629,.167),smoothstep(.31,.46,colony.x));
          petals=mix(petals,vec3(.711,.671,.59),smoothstep(.48,.58,colony.x));
          petals=mix(petals,vec3(.434,.152,.507),smoothstep(.61,.74,colony.x));
          float heads=smoothstep(.41,.83,.34*f.r+.32*g.g+.34*g.r)*colony.y;
          grass=mix(grass,petals,heads*(.05+.37*smoothstep(115.,195.,dst)));
        }
        vec3 c=mix(stone,grass,field);
        c=mix(c,stone*vec3(.75,1.,1.),shingle);
        c*=.7+.42*vein+.22*g.g;
        c*=1.-.28*hill*(1.-smoothstep(.24,.58,broad.r));
        float track=max(trackWear(road.x+.43*(fine.g-.5),f.r,g.r),laneWear(point.xz,f.r,g.r));
        vec3 gravel=vec3(.414,.325,.207)*(.79+.42*f.r);
        if(!mirrorPass&&detail>.01){
          if(track>.01){
            vec3 trail=texture2D(groundTrail,soilUV*.22).rgb;
            gravel=mix(gravel,trail*vec3(1.41,1.36,1.28),detail*.88);
          }
          if(shingle>.01){
            vec3 cobbles=texture2D(riverBed,soilUV*.37).rgb;
            c=mix(c,cobbles*vec3(1.56,1.64,1.93),detail*shingle*.74);
          }
        }
        c=mix(c,gravel*vec3(1.3,1.39,1.51),beach*.72);
        c=mix(c,gravel,track);
        // At the water's edge the same stone breaks down into scree. Read a
        // single overhead projection on flatter ground in the near field.
        float grit=max(track,shingle)*(1.-smoothstep(70.,168.,dst));
        if(grit>.01&&!mirrorPass){
          vec4 pebbles=texture2D(limestone,point.xz*.416+f.r*.095);
          n=normalize(n+grit*vec3(pebbles.r-.5,0.,pebbles.g-.5));
          opening=mix(opening,pebbles.b,grit);
          c*=mix(vec3(1.),calcite(pebbles.ba,facing),grit);
        }
        c*=1.+.29*(broad.r-.5)+.218*(f.r-.5)+.19*(g.g-.5)+.16*(fine.r-.5)+.181*(fine.b-.5);
        // Use the continuous alpine blend throughout. An early branch
        // across a fragment quad leaves a dotted seam on the east cliffs.
        {
          // Project onto the same radial folds as the high terrain. Wind
          // deposits long tongues of snow below the lee side of the crest.
          vec3 base=normalize(N);
          float grade=mix(base.y,facet.y,.17);
          float debris=fragments.y-.53;
          float radius=max(1.,length(point.xz));
          vec2 chute=point.xz*((950.+.24*(radius-950.)+.29*point.y)/radius);
          vec2 chip=texture2D(grain,(chute+7.*(broad.rg-.5))*.0082).rg;
          float grainCut=dot(chip-.5,vec2(.33,.12))+.19*(f.r-.5)+.28*debris;
          float lee=dot(base.xz,vec2(-.64,.77));
          float high=smoothstep(290.,529.,point.y);
          float drift=point.y+64.*hollow+19.*lee+94.*(grade-.73)+146.*grainCut;
          float shelf=grade+.25*hollow+.21*high+.043*lee+grainCut;
          float snow=smoothstep(257.,295.,drift)*smoothstep(.54,.75,shelf);
          float sunlit=smoothstep(.06,.62,dot(base,sunDir)-.19*hollow);

          // Tilted blue slate on the headwall gives way to warm fans of
          // loose stone below the gullies. Keep the distant planes quiet.
          float fold=point.y+.23*point.x-.17*point.z+14.*sin(dot(point.xz,vec2(.021,.012)));
          float band=.5+.5*sin(.073*fold+5.*grainCut);
          float scree=smoothstep(.52,.86,grade+.26*hollow+.38*grainCut)
            *(1.-smoothstep(211.,340.,point.y));
          vec3 shale=mix(vec3(.064,.107,.169),vec3(.236,.286,.364),.17+.47*band+.32*sunlit);
          shale=mix(shale,vec3(.354,.337,.305),scree*.73);
          shale*=mix(vec3(1.),calcite(fragments,facing),.46)*(.91+.41*grainCut);

          // Exposed blue ice and transverse crevasses at the glacier lip.
          // The unbroken upper snowfields pick up amber light on one face.
          float tongue=smoothstep(.29,.95,hollow)*(1.-smoothstep(277.,401.,point.y));
          float shear=.047*point.y+.009*radius+1.2*grainCut+.84*broad.r+.31*chip.r;
          float crack=1.-smoothstep(.02,.13,abs(fract(shear)-.5));
          float split=smoothstep(.18,.69,.64*chip.r+.36*broad.g);
          float crevasse=tongue*split*mix(crack,.15,smoothstep(.11,.38,fwidth(shear)));
          vec3 ice=mix(vec3(.77,1.03,1.36),vec3(1.43,1.37,1.23),sunlit);
          ice=mix(ice,vec3(.32,.715,.945),.49*tongue+.31*crevasse);
          ice*=1.+.13*grainCut-.22*crevasse;
          vec3 glacier=mix(shale,ice,snow)*(1.-.27*hollow);
          c=mix(c,glacier,alpine);
          n=normalize(mix(n,mix(base,facet,.51-.36*snow),alpine*.78));
        }
        float light=cavitySun(clamp(dot(n,sunDir),0.,1.),opening);
        vec3 sc=shadowCoord;
        if(!mirrorPass&&all(lessThan(abs(sc-.5),vec3(.499)))){
          float sh=0.;
          for(int j=0;j<4;j++){
            vec2 off=vec2(float(j/2),mod(float(j),2.))-.5;
            sh+=step(unpackRGBAToDepth(texture2D(depths,sc.xy+.00057*off)),sc.z-.00056);
          }
          light*=1.-.247*sh;
        }
        vec3 surface=normalize(N);
        float shadow=cloudShade(point)*ridgeSun(point,surface);
        c*=localFill(point,surface)+light*shadow*vec3(1.36,1.22,1.);
        float wet=weather.y*max(track,exposed)*(.56+.54*f.r);
        c=wetStone(c,n,eye,max(wet,shingle),light*shadow);
        gl_FragColor=vec4(aerial(c*treeLight(point),dst,point.y),1.);
      }`
  })
  const g=groundGeometry(land)
  for(const {start,count} of g.groups){
    if(!count)continue
    const tile=new T.BufferGeometry(),box=new T.Box3(),p=new T.Vector3()
    for(const [name,a] of Object.entries(g.attributes))tile.setAttribute(name,a)
    tile.setIndex(g.index)
    tile.setDrawRange(start,count)
    for(let i=start;i<start+count;i++)box.expandByPoint(p.fromBufferAttribute(g.attributes.position,g.index.array[i]))
    tile.boundingSphere=box.getBoundingSphere(new T.Sphere())
    const mesh=new T.Mesh(tile,mat)
    mesh.onBeforeRender=()=>{shadow.value=sun.shadow.map?.texture??null}
    mesh.name='Alpine watershed'
    world.add(mesh)
  }
  return g
}
