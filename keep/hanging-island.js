import {seed,tau} from './studio.js'
import {landmarks,outlines,ease} from './circuit.js'
import {garland} from './garlands.js'
import {mantle,rimRow,buttresses} from './basalt.js'

const {PI,sin,cos,abs,min,max,hypot,floor}=Math
const {x:cx,z:cz}=landmarks.islandCenter
const shore=outlines.floatingGarden
const height=148
const mix=(a,b,t)=>a+(b-a)*t

// Smooth the map's closed survey line. The two springs carve separate
// breaches through the turf rather than pouring out of a solid cliff.
function point(u){
  const l=shore.length,s=u*l,i=floor(s),t=s-i
  const a=shore[(i+l-1)%l],b=shore[i%l],c=shore[(i+1)%l],d=shore[(i+2)%l]
  return [0,1].map(k=>b[k]+t*.5*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+
    t*(3*(b[k]-c[k])+d[k]-a[k]))))
}
function rim(u){
  const a=tau*u
  const [x,z]=point(u)
  const dx=x-cx,dz=z-cz
  const l=hypot(dx,dz)
  const nx=dx/l,nz=dz/l
  let w=1.9*sin(11*a+cos(4*a))+1.4*cos(16*a)+.72*sin(31*a)
  let y=height+2.8+2.62*cos(3*a)+1.56*sin(8*a)+.83*cos(13*a)
  let south=z+w*nz,cut=0
  if(dz>21)for(const fall of landmarks.twinFalls){
    const d=abs(fall.x-x)
    south=mix(south,fall.z-5.7,1-ease(5,23,d))
    cut=max(cut,1-ease(4.7,10,d))
  }
  y=mix(y,147.34,cut)
  // Soil collects in the fissures above the shelf. The east wall
  // remains exposed, including its reflection in the lake.
  const soil=(1-ease(.32,.55,nx))*(1-cut)*(.51+.28*cos(a*8)+.21*cos(a*13-.4))
  return {a,x:x+w*nx*(1-cut),z:south,y,nx,nz,cut,soil}
}

export function channel(fall,z){
  const left=fall.x<cx
  const p=ease(cz+9,fall.z-11,z)
  const x=mix(cx+(left?-17:6),fall.x,p)+(left?-2.5:4)*sin(tau*p)
  return [x,150.4-2.09*p,4.28+1.42*sin(PI*p)]
}

function springs({surface,cliff}){
  const gravel=seed(345971)
  for(const fall of landmarks.twinFalls){
    // The channel starts inside the stepped plinth. Each river overlaps
    // its falling sheet by four metres and bows down to meet the lip.
    surface(10,31,9,(u,v)=>{
      const z=mix(cz+10,fall.z-4.88,v)
      const [x,y,w]=channel(fall,z)
      const dx=(2*u-1)*w
      // Signed cross-stream coordinate advects ripples through the bends.
      return [x+dx,y+.067*sin(2*dx+z)-.56*ease(.94,1,v),z,dx/w]
    })
    // Clusters of stream-worn cobbles interrupt the smooth turf banks.
    // Bury the lower part of each stone in the channel along its edge.
    for(const side of [-1,1])for(let i=0;i<8;i++){
      const z0=mix(cz+30,fall.z-6.8,(i+gravel())/8)
      const scale=.42+gravel()*.78
      for(let j=0;j<6;j++){
        const z=z0+(gravel()-.5)*2.7
        const [centre,y,w]=channel(fall,z)
        const r=scale*(j?.18+gravel()*.46:1)
        const a=gravel()*tau,x=centre+side*(w-.54+.67*sin(a))
        surface(7,4,cliff,(u,v)=>{
          const t=tau*u+a,d=r*sin(PI*v)*(.9+.12*sin(t*3)+.15*cos(5*t+v))
          const h=r*(.76*cos(v*PI)+.12*cos(t)*sin(v*PI))
          return [x+d*cos(t)+.17*h,y+.05+h,z+1.19*d*sin(t),1.06-.46*v]
        },.85+gravel()*.43)
      }
    }
  }
}

// Thin climbing stems share their trajectory with the thicker garlands.
// Cross-sections stay perpendicular to the general direction of each stem.
function tendril(surface,paint,start,end,sag,bulge,radius,phase){
  const [x,y,z]=start,[dx,dy,dz]=end.map((v,i)=>v-start[i])
  const h=hypot(dx,dz),tx=dx/h,tz=dz/h
  surface(6,20,paint,(u,v)=>{
    const a=u*tau,sw=sin(PI*v)
    const r=radius*(1-.73*v)
    const d=r*cos(a)+sw*(bulge+1.9*cos(v*11+phase))
    const k=r*sin(a)
    const b=sw*1.4*cos(v*16+phase)
    const slope=Math.atan2(dy-sag*PI*cos(v*PI),h)
    return [x+v*dx-d*tz+tx*(b-k*sin(slope)),y+dy*v-sag*sw+k*cos(slope),
      z+v*dz+d*tx+tz*(b-k*sin(slope)),.77+.22*cos(v*7+phase),.58*sw]
  })
}

function gardens({surface,tree,ivy,brass,turf}){
  const violet=8,rng=seed(4257)
  // Drapes grow in drifts, leaving parts of the cliff bare. The longest
  // roots form catenaries between two shelves on the same rock.
  for(let i=0;i<86;i++){
    const u=(i+rng()*.66)/86
    const {x,y,z,a,nx,nz,cut,soil:thick}=rim(u)
    if(cut>.08||thick<.14)continue
    const length=13+rng()**2*34+17*thick
    const start=[x-nx*1.4,y-.7,z-nz*1.4]
    if(i%3===0){
      const end=rim((u+.035+.054*rng())%1)
      if(end.cut<.12&&end.soil>.14){
        const b=[end.x-end.nx,end.y-1,end.z-end.nz]
        for(let k=0;k<2;k++){
          tendril(surface,k?ivy:brass,start,b,length+3*k,1.7+k*2,k?.27:.54,rng()*6)
        }
      }
    }
    if(rng()>.29+thick)continue
    const reach=1.09+thick*.94
    if(thick>.48){
      const bottom=mantle(rim(u),14+floor(4*rng()))
      tendril(surface,brass,start,[bottom[0]-nx,bottom[1]+.5,bottom[2]-nz],
        8,3,.68,rng()*6)
    }
    for(let j=0;j<2+floor(thick*5);j++){
      const f=rng()*tau,r=reach*(.57+rng()),across=(rng()-.5)*6
      const flower=j>0&&(cos(a*12+.5)>-.29||nz>.45&&cos(a*17)>-.42)
      const len=length*(.49+(flower?.42:.63)*rng())
      garland(surface,flower?violet:ivy,f,v=>{
        const stretch=sin(PI*v)
        const spread=.19+.81*ease(.09,.27,v)
        const width=r*(.45+sin(PI*Math.pow(v,.67)))*(1-v**1.6)*(.91+.15*cos(53*v+f))*spread
        const drift=across+stretch*(1.23*cos(v*7+f)+.48)
        const out=-2.3+7.4*ease(0,.2,v)+1.2*stretch
        return [x+nx*out-nz*drift,y-.54+2.39*sin(min(1,5*v)*PI)-v*len,
          z+nz*out+nx*drift,width]
      })
    }
  }
  // Two ancient cherries hold the skyline open above the cloister.
  for(const [x,z,h,kind] of [[-56,1,48,4],[58,-1,38,4],[-68,-12,21,5],[42,-22,16,5]]){
    tree(cx+x,height+1,cz+z,h,kind)
  }
  // Preserve the established planting even when a vine is moved.
  const plant=seed(1746293425)
  for(let i=0;i<66;i++){
    const r=rim((i+plant())/66)
    if(r.cut>.1)continue
    const p=.83+.154*plant(),b=.89+plant()*2.7
    const x=mix(cx,r.x,p),z=mix(cz,r.z,p)
    const y=mix(height+1,r.y,ease(.4,1,p))-.95
    if(i%4===0)tree(x,y,z,5+plant()*10,plant()<.72?6:5)
    surface(8,5,turf,(u,v)=>{
      const a=tau*u,w=b*sin(v*PI)*(1+.14*sin(3*a+5*v))
      return [x+w*cos(a),y+b*cos(v*PI)*.58,z+w*sin(a),.94+.18*cos(3*a+v)]
    })
  }
}

function sanctuary({surface,drum,ivory,gold,slate,lamp}){
  const y=height+5
  // A crescent of roofless pointed arches encloses the moon well.
  for(let i=0;i<8;i++)drum(cx,cz,height-1+i*.75,height-.25+i*.75,29-i*.76,28.84-i*.76,
    i===5?gold:i%2?ivory:slate,44)
  // Alternating dark and light radial stones form the old meridian rose.
  for(let i=0;i<32;i++){
    const angle=i*tau/32
    surface(4,1,i%2?4:slate,(u,v)=>{
      const a=angle+.19635*u,r=7.2+15.86*v
      return [cx+r*cos(a),y+.043,cz+r*sin(a),i%2?.41:.66]
    })
    for(const side of [-1,1])surface(2,1,side<0?ivory:gold,(u,v)=>{
      const r=8.4+v*(i%4===0?12.2:i%2?4.6:8.3),a=angle+side*u*.085*(1-v)
      return [cx+r*cos(a),y+.102,cz+r*sin(a),.88]
    })
  }
  for(const r of [9.29,20.81,21.33,23.11])surface(80,1,gold,(u,v)=>{
    const d=r+.19*v
    return [cx+d*sin(tau*u),y+.14,cz+d*cos(tau*u)]
  })
  const span=PI*.208
  const pillar=a=>[cx+21*sin(a),cz-21*cos(a)]
  for(let j=-4;j<=4;j++){
    const a=j*span,[x,z]=pillar(a)
    const pier=(lo,hi,r,w,paint)=>drum(x,z,y+lo,y+hi,r,w,paint,8)
    pier(0,1.13,2.62,2.37,ivory)
    pier(.27,.54,2.63,2.59,slate)
    pier(1.09,1.27,2.43,2.27,gold)
    pier(1.13,3.6,2.02,1.63,ivory)
    pier(3.6,4.1,1.89,1.89,gold)
    pier(4.1,23,1.26,.99,ivory)
    for(let k=0;k<8;k++){
      const theta=tau*k/8
      drum(x+1.13*cos(theta),z+1.13*sin(theta),y+4.1,y+21,.212,.124,k%2?gold:ivory,6)
      // Flared leaves at the spring of the vault, with a raised midrib.
      surface(4,5,k%2?gold:slate,(u,v)=>{
        const side=u*2-1,b=theta+.375*side*sin(PI*v)
        const r=1.17+v*v*.99+.38*(1-abs(side))*sin(v*PI)
        return [x+r*cos(b),y+19.77+3.49*v,z+r*sin(b)]
      })
    }
    for(const t of [5.1,6.1,18.7,19.2])pier(t,t+.16,1.41,1.41,gold)
    pier(21,21.62,1.39,1.39,gold)
    pier(21.62,23.3,1.07,1.87,ivory)
    pier(23.3,24,1.87,1.87,gold)
    pier(24,32,1.5,1.15,ivory)
    pier(30.8,31.9,1.34,1.75,slate)
    pier(32,32.56,1.5,1.5,gold)
    pier(32.56,35,1.04,.8,lamp)
    pier(35,39,1.3,0,gold)
    for(let k=0;k<4;k++){
      const b=a+k*PI*.5
      drum(x+cos(b),z+sin(b),y+32.48,y+35.17,.22,.13,gold,5)
    }
    // Climbing ivy has taken over the old outer columns.
    if(j%3!==0)for(let k=0;k<2;k++)surface(6,38,7,(u,v)=>{
      const phase=v*13+3.14*k+a
      const r=(.27+.22*cos(v*29+u*17+a))*(1-.54*v)
      return [x+1.48*cos(phase)+r*cos(u*tau),y+v*(j%2?22:14),z+1.48*sin(phase)+r*sin(u*tau),1,.055*v]
    })
    if(j%3!==0)for(let k=0;k<52;k++){
      const v=k/52,phase=v*13+(k%2)*PI+a,w=.49+.27*cos(k*15)
      surface(2,3,7,(u,t)=>{
        const b=phase+(k%4<2?1:-1)*t*w*.92+(u-.5)*w*sin(PI*t)
        const r=1.53+.62*t+.21*sin(t*PI)*(1-abs(2*u-1))
        return [x+r*cos(b),y+v*(j%2?22:14)+.13-w*t,z+r*sin(b),.68+.45*t,.09*t]
      })
    }
    if(j===4)break
    const [ex,ez]=pillar(a+span)
    const dx=ex-x,dz=ez-z,d=hypot(dx,dz)
    for(const side of [-1,1]){
      // Horizontal tangent at the keystone is deliberately broken at
      // the apex by the two distinct vault centres.
      surface(10,8,ivory,(u,v)=>{
        const t=u*1.164,b=v*tau
        const r=d*.828+1.14*cos(b)
        const h=d*.828-r*cos(t),s=side<0?h/d:1-h/d
        return [x+s*dx-1.13*dz/d*sin(b),y+22+r*sin(t),z+s*dz+1.13*dx/d*sin(b)]
      })
      // Gilt bead follows the extrados, with a second slender pointed
      // arch inside. Keep the view through to the mountains open.
      for(const inner of [false,true])surface(13,5,gold,(u,v)=>{
        const t=u*1.164,b=v*tau
        const r=d*.828+(inner?-1.38:1.07)+.155*cos(b)
        const h=d*.828-r*cos(t),s=side<0?h/d:1-h/d
        const offset=.155*sin(b)+(inner?0:.43)
        return [x+s*dx-dz/d*offset,y+22+r*sin(t),z+s*dz+dx/d*offset]
      },.88)
    }
    const mx=(x+ex)/2,mz=(z+ez)/2
    // A pierced quatrefoil around each pendant.
    surface(48,5,gold,(u,v)=>{
      const b=u*tau,r=1.7+.37*cos(4*b)+.123*cos(tau*v)
      const along=r*sin(b),off=.123*sin(tau*v)
      return [mx+(along*dx-off*dz)/d,y+29.28+r*cos(b),mz+(along*dz+off*dx)/d]
    })
    drum(mx,mz,y+31.5,y+33.7,1.21,.86,gold,6)
    drum(mx,mz,y+29.4,y+31.5,.13,.13,gold,4)
    drum(mx,mz,y+28.2,y+29.4,.02,.7,lamp,6)
    drum(mx,mz,y+29.4,y+30.2,.7,0,lamp,6)
  }
  for(const [lo,hi,r,w,paint] of [[0,2,9,8,ivory],[2,4,7,7,gold],[4,7,6,3.2,ivory],
    [7,23,2.7,1.53,ivory],[23,27,1.56,5,gold],[27,28,5,5,ivory],[28,30,5,1,gold]]){
    drum(cx,cz,y+lo,y+hi,r,w,paint,16)
  }
  for(const [h,r] of [[23.2,2.3],[26,5.06],[26.8,5.49],[28.2,5.11]]){
    drum(cx,cz,y+h,y+h+.31,r,r,gold,44)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12
    drum(cx+4.52*cos(a),cz+4.52*sin(a),y+27.6,y+29,.24,.087,lamp,7)
    surface(6,11,i%2?slate:gold,(u,v)=>{
      const b=u*tau
      const r=2.84-1.11*v+1.3*sin(PI*v)**4+.19*cos(b)
      const theta=a+.123*sin(b)
      return [cx+r*cos(theta),y+6.3+17.1*v,cz+r*sin(theta)]
    })
  }
  // A wafer-thin gilt edge drawn to a point at either horn. The plane
  // faces the eastern approach and remains legible across the lake.
  const bearing=.32
  const moon=(x,h,z)=>[cx+x*cos(bearing)+z*sin(bearing),y+44+h,cz-x*sin(bearing)+z*cos(bearing)]
  surface(56,12,gold,(u,v)=>{
    const a=(.132+u*1.736)*PI-.33,w=sin(PI*u)**1.46
    const r=15+w*(2.85*cos(v*tau)-1.77)
    return moon(r*cos(a),r*sin(a),2.32*w*sin(v*tau))
  },1.21)
  // An armillary frame around the suspended light. Its edge turns
  // in front of the disc from the garden path.
  for(const tilt of [-.93,.52])surface(52,6,gold,(u,v)=>{
    const r=3.81+.139*cos(v*tau),s=r*cos(u*tau),t=.139*sin(v*tau)
    return moon(3.3+s*cos(tilt)-t*sin(tilt),r*sin(u*tau),s*sin(tilt)+t*cos(tilt))
  })
  surface(20,12,lamp,(u,v)=>moon(3.3+2.04*cos(tau*u)*sin(PI*v),2.04*cos(PI*v),2.04*sin(u*tau)*sin(PI*v)))
}

export function hangingIsland(parts){
  const {surface,cliff,turf,finish}=parts
  const n=shore.length*4
  const rimline=Array.from({length:n+1},(_,i)=>rim(i/n))
  surface(n,rimRow,cliff,(u,v,i,j)=>mantle(rimline[i],j))
  // The lawn folds over the edge into lobes of moss.
  function lawn(u,v,i){
    const {a,x,y,z,nx,nz,cut}=rimline[i]
    const p=1-v
    const m=ease(.38,1,p)
    let h=height+1.45+m*(y-height-1.45)+sin(p*PI)*m*(2.2*sin(4*a)+.76*cos(11*a))
    const px=mix(cx,x,p)+nx*m*.5,pz=mix(cz,z,p)+nz*m*.5
    if(pz>cz+8)for(const fall of landmarks.twinFalls){
      const [stream,water,w]=channel(fall,pz)
      const d=abs(px-stream)
      const bank=water-1.15+1.79*ease(w-2,w+.85,d)
      h=mix(bank,h,ease(w+1.2,w+5.21,d))
    }
    return [px,h,pz,.99+.17*cos(a*13)-.23*cut]
  }
  surface(n,18,turf,lawn)
  surface(n,4,turf,(u,v,i)=>{
    // The channels raise their banks above the original survey. Join
    // the moss skirt to the final bank vertex to keep the surface closed.
    if(v===0)return lawn(u,0,i)
    const r=rimline[i],{a,nx,nz,soil}=r
    const t=v*(.15+.46*soil+.09*sin(31*a))
    const [x,y,z]=mantle(r,rimRow-1)
    const w=.5+sin(PI*v)*(.74+1.37*soil)-2.5*v**3
    return [mix(r.x,x,t)+nx*w,mix(r.y,y,t),mix(r.z,z,t)+nz*w,1.06-.54*v]
  })
  // The meadow pass sows these actual turf triangles, including hummocks.
  buttresses(parts)
  springs(parts)
  gardens(parts)
  sanctuary(parts)
  finish('The Hanging Gardens • temple of the crescent')
}
