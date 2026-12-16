import * as T from 'three'
import {painted, seed, pi} from './craft.js'

// A repeating, hand-laid bond. Both the color and relief maps use the same
// irregular mortar joints, chipped corners, lichen and mineral streaks.
export function stonework(){
  const rnd=seed(521)
  const map=painted(1024,1024,(c,w,h)=>{
    c.fillStyle='#393837'
    c.fillRect(0,0,w,h)
    for(let i=0;i<10;i++){
      let x=-Math.floor(rnd()*200)
      const widths=[]
      let left=w
      while(left>335){
        const span=133+Math.floor(129*rnd())
        widths.push(span)
        left-=span
      }
      if(left>242)widths.push(left*.46,left*.54)
      else widths.push(left)
      for(const width of widths){
        const y=h*i/10,b=h/10
        const value=Math.floor(124+rnd()*37)
        const warm=Math.floor(rnd()*19-6)
        const color=l=>'rgb('+(value+l+warm)+','+(value+l)+','+(value+l-6-warm)+')'
        const path=[[2,9],[6+rnd()*18,3],[.43*width,1+rnd()*3],[width-10,3],[width-3,8+rnd()*9],[width-2,b-13],[width-10,b-3],[width*.54,b-1-rnd()*3],[11,b-3],[3,b-11]]
        for(const offset of [x,x+w]){
          if(offset>=w)continue
          c.save()
          c.translate(offset,y)
          c.beginPath()
          for(const [u,v] of path)c.lineTo(u,v)
          c.closePath()
          const g=c.createLinearGradient(0,0,0,b)
          for(const [v,l] of [[0,47],[.12,15],[.4,1],[.89,-9],[1,-38]])g.addColorStop(v,color(l))
          c.fillStyle=g
          c.fill()
          c.clip()
          c.lineWidth=7
          c.strokeStyle='#2018094b'
          c.stroke()
          c.translate(3,3)
          c.strokeStyle='#efeacf48'
          c.lineWidth=2
          c.stroke()
          if(rnd()<.44){
            let u=width*rnd(),v=0
            c.beginPath()
            c.moveTo(u,v)
            for(let i=0;i<11;i++){
              u+=rnd()*13-6.5
              v+=rnd()*11
              c.lineTo(u,v)
            }
            c.strokeStyle='#17171860'
            c.lineWidth=1.18
            c.stroke()
          }
          c.restore()
        }
        x+=width
      }
    }
    // Speckled silver lichen and oxidised pits, in uneven colonies.
    for(let i=0;i<610;i++){
      const x=w*rnd(),y=h*rnd(),b=rnd()*31+3
      c.fillStyle=['#17161753','#f7e2bf54','#9990516e','#514c263f'][i%4]
      c.beginPath()
      for(let j=0;j<68;j++){
        const a=rnd()*pi*2,t=b*rnd(),r=.25+rnd()**3*2.48
        const u=x+t*Math.cos(a),v=y+t*Math.sin(a)
        c.moveTo(u+r,v)
        c.arc(u,v,r,0,pi*2)
      }
      c.fill()
    }
    const img=c.getImageData(0,0,w,h),pix=img.data
    for(let size=128;size>=1;size/=2){
      const n=w/size
      const noise=Float32Array.from({length:n*n},()=>rnd()-.5)
      const amplitude=size===1?52:size<8?31:42
      for(let y=0;y<h;y++){
        const a=Math.floor(y/size)*n,b=(a+n)%(n*n),v=y%size/size
        for(let x=0;x<w;x++){
          const j=Math.floor(x/size),k=(j+1)%n,u=x%size/size
          const f=((noise[a+j]*(1-u)+noise[a+k]*u)*(1-v)+(noise[b+j]*(1-u)+noise[b+k]*u)*v)*amplitude
          const p=(y*w+x)*4
          pix[p]+=f
          pix[p+1]+=f
          pix[p+2]+=f
        }
      }
    }
    c.putImageData(img,0,0)
  })
  return new T.MeshStandardMaterial({color:0xd2cfc9,map,bumpMap:map,bumpScale:.067,roughness:.98})
}

export function projectStone(geo,x=0,y=0,z=0,scale=3.5){
  const {position:p,uv,normal:n}=geo.attributes
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+x,v=p.getY(i)+y,w=p.getZ(i)+z
    uv.setXY(i,(Math.abs(n.getX(i))>.6?w:u)/scale,(Math.abs(n.getY(i))>.6?w:v)/scale)
  }
  return geo
}

export function block(w,m,x,y,z,a,b,d,phase=0){
  return w.place(m,projectStone(new T.BoxGeometry(a,b,d),x+phase,y,z),x,y,z)
}

export function extrude(outline,depth,bevel=0){
  const path=new T.Shape()
  path.moveTo(...outline[0])
  for(let i=1;i<outline.length;i++)path.lineTo(...outline[i])
  path.closePath()
  return new T.ExtrudeGeometry(path,{depth,bevelEnabled:bevel>0,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel})
}

// Twin circular arcs meet at the crown. t runs from the left spring to the right.
export function lancet(t,r,h){
  const offset=(h*h-r*r)/(2*r)
  const a=(1-Math.abs(2*t-1))*Math.atan2(h,offset)
  return [Math.sign(t-.5)*((offset+r)*Math.cos(a)-offset),(offset+r)*Math.sin(a)]
}
export function curve(r,h,n=32){
  return Array.from({length:n+1},(_,i)=>lancet(i/n,r,h))
}

export function archWall(w,m,span,top,r,spring,h,depth,phase=0){
  const pts=[[-span,top],[-span,spring],...curve(r,h).map(([x,y])=>[x,y+spring]),[span,spring],[span,top]]
  w.place(m,projectStone(extrude(pts,depth),phase),0,0,-depth)
  for(const sign of [-1,1]){
    block(w,m,sign*(span+r)*.5,spring/2,-depth/2,span-r,spring,depth,phase)
  }
}

export function dressing(w,stone,trim,r,spring,h,z,t=.164){
  function point(a,k){
    const [x,y]=lancet(a,r+k,h+k*1.15)
    return [x,spring+y]
  }
  for(let i=0;i<14;i++){
    const a=(i+.018)/14,b=(i+.982)/14
    const k=t*(i===6||i===7?1.10:1)
    const pts=[point(a,0),point(a,k),point(b,k),point(b,0)]
    w.place(i%3?stone:trim,extrude(pts,.143,.004),0,0,z-.07)
  }
  for(const d of [-1,1]){
    const x=d*(r+t*.5)
    w.rod(stone,[x,0,z],[x,spring,z],t*.53,t*.53,10)
    for(const [y,a,b] of [[.16,1.45,.32],[.342,1.35,.054],[spring-.098,1.16,.173],[spring-.021,1.58,.072],[spring+.041,1.3,.051]]){
      w.box(trim,x,y,z,a*t,b,a*t,.009)
    }
    w.rod(trim,[d*r,0,z],[d*r,spring,z],.035)
  }
  for(const k of [0,t]){
    const points=Array.from({length:25},(_,i)=>[...point(i/24,k),z])
    w.pipe(trim,points,k?.025:.035,28)
  }
}

export function haloTexture(){
  return painted(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    for(const [offset,a] of [[0,.72],[.1,.42],[.34,.125],[.75,.024],[1,0]])g.addColorStop(offset,'rgba(255,157,50,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,96,96)
  })
}
