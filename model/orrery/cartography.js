import * as T from 'three'
import {seed,sin,cos,pi,tau} from '../../keep/studio.js'
import {frame,landmarks,lap,outlines,stops} from '../../keep/circuit.js'

// A small printmaking surface in UV coordinates. Paint once in both the
// browser and the offline exporter. No DOM, external fonts or image loads.
function plate(w,h,name){
  const pixels=new Uint8ClampedArray(w*h*4)
  const rand=seed(27813)
  function dab(x,y,r,c,a=1){
    for(let v=Math.max(0,Math.floor(y-r));v<=Math.min(y+r+1,h-1);v++){
      for(let u=Math.max(0,Math.floor(x-r));u<=Math.min(x+r+1,w-1);u++){
        const p=(v*w+u)*4,t=a*Math.min(1,r+.56-Math.sqrt((x-u)**2+(y-v)**2))
        if(t<=0)continue
        for(let i=0;i<3;i++)pixels[p+i]+=t*(c[i]-pixels[p+i])
      }
    }
  }
  function stroke(x,y,X,Y,r,c,a=1){
    const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1
    for(let i=0;i<=n;i++)dab(x+(X-x)*i/n,y+(Y-y)*i/n,r,c,a)
  }
  function path(points,r,c,a){
    for(let j=1;j<points.length;j++)stroke(...points[j-1],...points[j],r,c,a)
  }
  function ring(x,y,r,b,c){
    for(let t=0;t<tau;t+=.88/r)dab(x+r*cos(t),y+r*sin(t),b,c)
  }
  function fill(points,c){
    const rows=points.map(p=>p[1])
    for(let j=Math.max(0,Math.ceil(Math.min(...rows)));j<=Math.min(Math.max(...rows),h-1);j++){
      const hits=[]
      let [x,y]=points.at(-1)
      for(const [X,Y] of points){
        if((j<y)!==(j<Y))hits.push(x+(j-y)*(X-x)/(Y-y))
        x=X;y=Y
      }
      hits.sort((a,b)=>a-b)
      for(let k=0;k<hits.length;k+=2){
        for(let i=Math.max(0,Math.ceil(hits[k]));i<hits[k+1]&&i<w;i++){
          const p=(j*w+i)*4
          pixels[p]=c[0];pixels[p+1]=c[1];pixels[p+2]=c[2]
        }
      }
    }
  }
  function finish(){
    // Paper tooth and an uneven ink wash. Slightly darken the edges where
    // the gilt moulding casts its shadow.
    for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
      const edge=Math.min(x,y,w-1-x,h-1-y)
      const fleck=(rand()-.5)*21+3*sin(.09*y+.047*x)+4*cos(.043*y-.02*x)+2*sin(1.53*y)-Math.max(0,38-edge)*.73
      for(let i=0;i<3;i++)pixels[k+i]+=fleck
      pixels[k+3]=255
    }
    const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
    Object.assign(map,{name,colorSpace:T.SRGBColorSpace,generateMipmaps:true,anisotropy:8,
      minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
    map.needsUpdate=true
    return new T.MeshStandardMaterial({name,map,roughness:.79})
  }
  return {rand,dab,stroke,path,fill,ring,finish,pixels}
}

const umber=[90,48,30],paper=[248,223,162],ochre=[211,142,60],wine=[151,48,27],spruce=[38,79,66]
function tree(p,x,y,h,c){
  p.stroke(x,y,x,y+h,.43+h*.015,c)
  for(let j=1;j<=8;j++){
    const v=h*j/10,w=(.34-.026*j)*h*(.63+.55*p.rand())
    p.fill([[x-w,y+v],[x,y+v+.28*h],[x+w,y+v],[x,y+v+.054*h]],c)
  }
}
function lakeChart(){
  const w=1152,h=640,p=plate(w,h,'Windmere • the circuit in eight stages')
  const {dab,path,stroke,fill,ring,rand}=p
  const project=([x,z])=>[567+x*1.043,333-z*.771]
  const at=({x,z})=>project([x,z])
  fill([[0,0],[w,0],[w,h],[0,h]],[227,190,124])
  // Engraved mountain chains with filled shadow slopes and hatched ridges.
  for(let j=0;j<153;j++){
    const a=(j+rand())*tau/153,r=1+.31*rand(),s=18+rand()*63
    const x=564+444*cos(a)*r,y=291+270*sin(a)*r-.19*s
    const peak=x+(.5-rand())*s*.44,Y=y+s
    dab(x,y,s*.69,[178,126,56],.24)
    const ridge=[[x-.81*s,y],[x-.39*s,y+.53*s],[x-.32*s,y+.5*s],[peak,Y],[x+.77*s,y]]
    fill(ridge,paper)
    fill([[peak,Y],[x+.77*s,y],[x+.08*s,y+.14*s],[x+.15*s,y+.38*s],[peak-.07*s,y+.6*s]],[165,112,66])
    path(ridge,.88,umber)
    for(let k=0;k<12;k++){
      const v=.14+rand()*.71
      stroke(peak+v*(x+.77*s-peak),Y-v*s,peak+v*(x+.67*s-peak)-s*.13,Y-v*s-5,.44,umber,.76)
    }
  }
  for(let j=0;j<92;j++){
    const a=tau*rand(),x=574+446*cos(a),y=309+252*sin(a)
    for(let i=0;i<12;i++)tree(p,x+rand()*89-45,y+rand()*51-28,7+rand()*26,i%3?spruce:[104,112,73])
  }
  const water=[31,97,110],tide=[68,143,144],coast=outlines.lake.map(project)
  coast.push(coast[0])
  fill(coast,water)
  for(const [r,c] of [[22,[36,111,122]],[12,tide],[5,[119,172,158]],[2,paper],[.88,umber]])path(coast,r,c)
  for(let i=0;i<1850;i++){
    const x=Math.floor(rand()*w),y=Math.floor(rand()*h)
    if(p.pixels[(y*w+x)*4]!==water[0])continue
    stroke(x-4,y,x+rand()*12,y,.55,paper,.38)
  }
  for(const loop of [outlines.westIslet,outlines.floatingGarden]){
    const contour=loop.map(project)
    fill(contour,[143,149,76]);path(contour,2,paper);path(contour,.8,umber)
  }
  // A gold circuit, with separate marks at the same eight stops as the walk.
  const road=Array.from({length:501},(_,i)=>at(frame(i*lap.distance/500)))
  for(const [width,c] of [[4.7,paper],[3.1,wine],[1.3,ochre]])path(road,width,c)
  for(const s of stops){
    const [x,y]=at(s)
    dab(x,y,9.6,umber);dab(x,y,8,paper);dab(x,y,5.7,wine);dab(x,y,2,ochre)
  }
  const [u,v]=at(landmarks.islandCenter)
  for(let j=-3;j<=3;j++){
    const x=u+8*j,y=v+6,H=j%2===0?23:13
    stroke(x,y,x,y+H,3.7,paper)
    fill([[x-6,y+H],[x,y+H+12],[x+6,y+H]],wine)
    stroke(x-1,y+7,x-1,y+10,1.3,umber)
  }
  for(const [x,y,s] of [[505,328,1],[549,340,.61],[638,239,.56]]){
    fill([[x-27*s,y],[x+26*s,y],[x+16*s,y-8*s],[x-16*s,y-8*s]],umber)
    stroke(x,y,x,y+49*s,1,ochre)
    fill([[x-3,y+42*s],[x-25*s,y+7*s],[x-3,y+6*s]],paper)
    fill([[x+3,y+35*s],[x+21*s,y+7*s],[x+3,y+6*s]],paper)
    fill([[x,y+49*s],[x+21*s,y+45*s],[x,y+40*s]],wine)
  }
  for(const [x,y,R] of [[115,486,74],[1003,147,58]]){
    for(let j=0;j<16;j++){
      const a=tau*j/16
      stroke(x,y,x+w*cos(a),y+w*sin(a),.46,umber,.41)
    }
    dab(x,y,R+7,paper)
    for(const [r,d,c] of [[1.1,1,umber],[1,4,umber],[.97,1,ochre],[.85,1,wine],[.68,1,umber]])ring(x,y,R*r,d,c)
    for(let j=0;j<64;j++){
      const a=tau*j/64
      stroke(x+R*.86*cos(a),y+R*.86*sin(a),x+R*.957*cos(a),y+R*.957*sin(a),j%4?.5:1.8,umber)
    }
    for(let i=15;i>=0;i--){
      const a=i*tau/16,corner=[x+cos(a)*R*(i%2?.55:i%4?.81:1.22),y+sin(a)*R*(i%2?.55:i%4?.81:1.22)]
      for(const s of [-1,1])fill([[x,y],corner,[x+.213*R*cos(a+.51*s),y+.213*R*sin(a+.51*s)]],s===1?ochre:i%4?spruce:wine)
    }
    dab(x,y,10,umber);dab(x,y,7,ochre)
  }
  for(const inset of [9,16,28]){
    const r=w-inset,t=h-inset
    path([[inset,inset],[r,inset],[r,t],[inset,t],[inset,inset]],inset===16?5:1.5,umber)
  }
  for(const x of [16,w-16])for(const y of [16,h-16]){
    dab(x,y,15,umber);dab(x,y,11,ochre);dab(x,y,7,wine);dab(x,y,3,paper)
  }
  return p.finish()
}

// Twilight over the western pass. Hatching follows the slope on each
// flank. The gap between the two ridges lines up with the library door.
function pass(){
  const w=1536,h=432,p=plate(w,h,'Evening in the Western Pass')
  const {pixels,rand,dab,stroke,ring}=p
  const sunX=1118,sunY=238,gold=[255,208,114],light=[255,234,172]
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    const d=(x-sunX)/539,t=Math.max(0,1-Math.abs(y-159)/267)**2/(1+d*d)
    pixels[i]=19+228*t;pixels[i+1]=42+110*t;pixels[i+2]=73+42*t
  }
  for(let j=0;j<230;j++)dab(rand()*w,201+rand()*232,.25+rand()**3*2,light)
  for(let j=0;j<52;j++){
    const a=j*tau/52,r=j%2?82:j%4?101:126
    stroke(sunX+67*cos(a),sunY+67*sin(a),sunX+r*cos(a),sunY+r*sin(a),1.06,gold)
  }
  ring(sunX,sunY,59,1.55,gold);ring(sunX,sunY,105,.73,gold)
  dab(sunX,sunY,53,gold);dab(sunX,sunY,49,light)
  for(let j=0;j<46;j++){
    const x=rand()*w,y=123+rand()*231
    for(let k=0;k<4;k++){
      const end=rand()*98+17
      stroke(x-end,y+k*3,x+51*rand(),y+k*3,.94,gold,.54)
    }
  }
  // Receding layers of overlapping crags. Break up their silhouettes and
  // lay gold along only the crest and the sunward shoulder.
  const layers=[[152,113,104],[96,92,104],[41,77,88],[23,60,66],[10,38,51]]
  for(const [n,c] of layers.entries()){
    const ridge=new Float32Array(w)
    for(let x=0;x<w;x++){
      let fold=0
      for(let k=1;k<=64;k*=2)fold+=Math.asin(.999*sin(x*k*.019+n*1.9+k*.23))/(k**.82)
      const y=156-n*36+(43-4*n)*fold+(85-12*n)*Math.min(1,(x-sunX)**2/49000)+36*cos(.011*x+1.7*n)
      ridge[x]=Math.min(h-1,Math.max(0,y))
      const facing=x>sunX?-1:1
      const cut=(x>1?ridge[x-2]-y:0)*facing
      const bank=cut>0?1+rand()*5:0
      stroke(x,0,x,ridge[x],.7,c)
      if(bank&&n<4){
        for(let j=0;j<bank;j++)dab(x,y-j,1,gold,.49)
        if(rand()<.21)stroke(x,y,x-18*facing,y-rand()*72,.61,paper,.49)
      }
    }
    for(let x=1;x<w;x++)stroke(x-1,ridge[x-1],x,ridge[x],.87,gold,.89)
    if(n>=3)for(let i=0;i<270;i++){
      const x=Math.floor(rand()*w)
      tree(p,x,ridge[x]-7,(n===3?35:81)*(.13+rand()**3),c)
    }
  }
  for(const [x,y,r] of [[805,331,19],[877,353,13],[916,333,9],[778,296,11],[838,313,7]]){
    for(const s of [-1,1])p.path([[x,y],[x+s*r*.48,y+r*.4],[x+s*r,y+r*.29]],1.6,light)
  }
  return p.finish()
}

export const atlas=lakeChart(),panorama=pass()
