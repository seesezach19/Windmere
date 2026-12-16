import * as T from 'three'
import {bench,m,group,half,tau,pi,cos,sin,seed} from '../../keep/studio.js'
import {drive} from '../../keep/drive.js'
import {manor} from '../../keep/manor.js'
import {chamber} from '../../keep/chamber.js'
import {sunsetPorch} from '../../keep/porch.js'
import {lookoutFace} from '../../keep/lookout-face.js'
import {heritage} from '../../keep/heritage.js'
import {foredeck} from '../../keep/foredeck.js'
import {orchard} from '../../keep/orchard.js'
import {mill} from '../../keep/mill.js'
import {shoulders} from '../../keep/shoulders.js'
import {carve,opening} from '../../keep/apertures.js'
import {decorate,shrub,teal,leaded} from './objects.js'

// Build a disposable lower house. Never clip the live scene or its shared meshes.
export function foundation(){
  const base=new T.Group(),shell=group(base,'Lower house')
  shell.scale.setScalar(2)
  drive(base,2)
  manor(group(shell,'Existing manor'))
  heritage(shell)(0)
  lookoutFace(shell)(0)
  chamber(shell)(0)
  shoulders(shell)
  foredeck(shell)(0)
  sunsetPorch(shell)
  orchard(shell)(0)
  for(const name of ['Astronomical lantern','High watch','Cartographer','East bell','Chamber spire'])shell.getObjectByName(name)?.removeFromParent()
  const lake=shell.getObjectByName('Lake clock')
  lake.position.z+=1.35
  carve(shell,[opening(-50,50,13.83,100,-50,50)])
  mill(shell)(.08)
  const b=bench(group(base,'Clock bay & cornice'))
  b.box(m.stone,3.56,24.04,-9.28,6.7,7.6,2.8)
  b.box(m.brass,3.56,27.86,-9.28,7,.25,3.05)
  b.box(m.oak,0,27.84,0,20.3,.82,14.8)
  b.box(m.gold,0,28.22,0,20.6,.15,15.1)
  for(const [x,z] of [[-2.64,6.086]]){
    b.drum(m.blue,x,28,z,3.42,.7,3.31)
    b.drum(m.brass,x,28.36,z,3.35,.15)
  }
  b.end()
  return base
}

const russet=m.ochre.clone();russet.color.setHex(0xad4628)
const indigo=m.blue.clone();indigo.color.setHex(0x21365d)
const wine=m.oak.clone();wine.color.setHex(0x803436)
const shade=m.slate.clone();shade.color.setHex(0x372838)
const stone=m.ash.clone();stone.color.setHex(0xe1c9a4)
const timber=['owl','bell','attic','vault','salon','lab']
const at=(r,k)=>r.points.map(([x,z])=>[r.x+(x-r.x)*k,r.z+(z-r.z)*k])
function plate(b,r,y,depth,mat,scale=1){
  b.solid(mat,at(r,scale),depth,0,y,0,[half,0,0])
}
function mould(b,r,y,mat,rad,k=1){
  const a=at(r,k)
  a.forEach(([x,z],i)=>{
    const [u,v]=a[(i+1)%a.length]
    b.rod(mat,[x,y,z],[u,y,v],rad,rad,8)
  })
}
function rail(b,len,base=0,side=1){
  for(const h of [.12,1.04,1.13])b.box(h===1.04?m.ebony:m.gold,0,base+h,0,len+.05,.08,.105)
  const n=Math.ceil(len/.58)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*len
    b.drum(m.brass,x,base+.55,0,.043,.94,.034,6)
    b.ball(m.gold,x,base+.58,0,.089,.135,.085,6)
    if(i<n&&n>2)b.rod(m.brass,[x,base+.21,0],[x+len/n,base+1,0],.02)
  }
}
function wall(b,s,h,rng){
  const {r,len,dx,dz,mx,mz,hole,shared}=s
  // Recess each lining toward its own room so the paired reveals never coincide.
  const inset=shared||hole?.046:0
  b.local(mx-inset*dz,0,mz+inset*dx,Math.atan2(-dz,dx))
  const wood=timber.includes(r.id),frame=wood?m.ebony:r.id==='walk'?teal:stone
  const trim=wood?m.oak:m.brass
  if(r.open){
    if(!hole&&!shared)rail(b,len)
    return
  }
  if(hole){
    for(const k of [-1,1]){
      b.box(m.oak,k*(len/2-.042),1.55,0,.092,3.1,.36)
      b.box(m.gold,k*(len/2-.09),1.55,0,.03,3.1,.37)
    }
    b.box(frame,0,(h+3.1)/2,0,len,h-3.1,.22)
    b.box(trim,0,3.1,0,len+.1,.19,.34)
    return
  }
  // Split sightlines with opaque dadoes and narrow mullions, leave real views above them.
  if(shared||len<1.1||r.id==='passage'){
    b.box(frame,0,h/2,0,len,h,.21)
    for(const y of [.23,1.04,h-.36])b.box(trim,0,y,0,len,.105,.27)
    return
  }
  const gallery=r.id==='walk',high=r.obs||r.id==='sky',count=Math.max(1,Math.round(len/(gallery?1.95:r.tower?2.8:2.18))),pitch=len/count
  const sill=gallery?.37:r.id==='helm'?.62:.92,top=h-(gallery?.24:high?.48:.72)
  const pier=gallery?.125:wood?.2:r.tower?.51:.32
  b.box(frame,0,sill/2,0,len,sill,.24)
  b.box(frame,0,top+(h-top)/2,0,len,h-top,.24)
  for(const y of [.16,sill,h-.33])b.box(trim,0,y,0,len+.04,.115,.33)
  for(let j=0;j<=count;j++){
    const x=-len/2+j*pitch
    b.box(frame,x,h/2,0,pier,h,.32)
    for(const y of [sill+.2,top-.58])b.box(m.gold,x,y,0,pier+.085,.121,.408)
    if(j===count)break
    const u=x+pitch/2,w=pitch-pier*.97,rise=Math.min(w*.66,.97)
    const arch=Array.from({length:9},(_,i)=>[u+w/2*cos(pi*i/8),top-rise+rise*sin(pi*i/8)])
    b.solid(trim,[[u+w/2,top+.05],...arch,[u-w/2,top+.05]],.21,0,0,-.105)
    b.line(m.gold,arch.map(([a,y])=>[a,y,-.141]),.052,10)
    b.box(m.brass,u,(sill+top)/2,0,.066,top-sill,.125)
    b.box(m.brass,u,top-rise,0,w,.085,.16)
    b.box(leaded,u,(sill+top)/2,-.012,w,top-sill,.03)
    if(r.tower&&!high){
      for(const k of [-1,1]){
        b.box(m.oak,u+k*w/2,(top+sill)/2,-.14,.101,top-sill,.088)
        b.rod(m.brass,[u+k*w*.47,top-rise-.52,-.09],[u,top-rise+.13,-.09],.045)
      }
    }
    if(wood||gallery){
      b.rod(m.gold,[u-w*.47,top-rise,0],[u,top-.19,0],.039)
      b.rod(m.gold,[u+w*.47,top-rise,0],[u,top-.19,0],.039)
    }
    if(len>1.8&&rng()<.37){
      b.box(m.ebony,u,sill-.12,-.34,w,.32,.44)
      b.box(m.gold,u,sill+.03,-.34,w+.05,.047,.47)
      shrub(b,rng,u,sill+.12,-.37,w*.46,.24,.24,10)
    }
  }
}
function cap(b,r,y,rise,style){
  const material=style==='red'?russet:style==='glass'?teal:indigo
  const count=Math.ceil(rise/.48),dome=style==='dome'||style==='glass'
  const point=(t,i)=>{
    const [x,z]=r.points[i]
    const k=(r.id==='bath'||r.id==='attic'||r.id==='entry'||r.id==='map'?.978:1.085)*(dome?cos(half*t):Math.pow(1-t,1.34))+.008
    const lean=style==='red'?-1.7*t**3:0
    return [r.x+(x-r.x)*k+lean,y+rise*(dome?sin(half*t):t),r.z+(z-r.z)*k]
  }
  // Individually stepped roof courses on the actual floor polygon.
  for(let j=0;j<count;j++){
    const t=j/count,t1=(j+1)/count
    const mat=j===0?m.brass:material
    const a=r.points.map((_,i)=>point(t,i)),d=r.points.map((_,i)=>point(t1,i))
    for(let i=0;i<a.length;i++){
      const k=(i+1)%a.length
      const v=[a[i],d[i],d[k],a[k]]
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3))
      geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,1,0],2))
      geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();b.put(mat,geo)
      b.rod(j===0?m.gold:shade,a[i],a[k],.052)
      b.rod(m.gold,a[i],d[i],.067)
    }
  }
  const [x,v,z]=point(1,0)
  b.drum(m.gold,x,v+.34,z,.14,1.57,.027,9)
  b.ball(m.gold,x,v+.22,z,.25,.29,.25,10)
  if(style==='spire'){
    b.rod(m.brass,[x-1.35,v+.93,z],[x+1.32,v+1.29,z],.068)
    b.rod(m.gold,[x+1.06,v+1.25,z],[x+1.79,v+1.36,z],.246,.006)
    b.ring(m.gold,x,v+1.56,z,.327,.067)
  }
}
function crossing(b,plan){
  const {L,R,mid,depth}=plan
  const span=R-L
  for(const sign of [-1,1]){
    const z=sign*(depth/2-.12)
    const pts=(rad,y)=>Array.from({length:31},(_,i)=>[mid-rad*cos(pi*i/30),y+4.91*sin(pi*i/30),z])
    const curve=pts(span/2,39.04)
    b.line(m.oak,curve,.34,44)
    b.line(m.gold,pts(span/2-.04,38.79),.091,44)
    b.line(m.brass,pts(span/2+.1,39.39),.139,44)
    for(let j=1;j<30;j+=2){
      const [x,y]=curve[j]
      b.rod(m.brass,[x,y,z],[x,44.53,z],.067)
      b.ball(m.gold,x,y+.24,z,.13)
    }
    b.drum(m.brass,mid,43.28,z,.064,1.04)
    b.ball(m.gold,mid,42.73,z,.25,.42,.25)
    b.rod(m.gold,[mid,42.4,z],[mid,41.87,z],.13,.009)
  }
}

function pier(b,x,z,u,y,t){
  const points=[[x,t,z*.69],[x+(u-x)*.24,y-1.95,z*.98],[u,y-.4,z]]
  b.line(m.ebony,points,.39)
  b.line(m.brass,points.map(([a,h,d])=>[a,h-.26,d]),.12)
}
function cascade(b,rng,x,y,z,width,drape){
  b.box(m.ebony,x,y-.11,z,width,.34,.47)
  b.box(m.gold,x,y+.055,z,width+.08,.06,.51)
  for(let i=0;i<width*3;i++){
    const u=x+width*(rng()-.5)
    const length=drape*(.14+.86*rng()),sign=Math.sign(z)
    b.line(teal,[[u,y+.25,z],[u+.2,y,z+sign*.27],[u-.15,y-length,z+sign*.38]],.038,7)
    for(let k=0;k<length*3;k++){
      shrub(b,rng,u+.08*cos(k),y-.28*k,z+sign*.41,.26,.29,.19,5)
    }
  }
  shrub(b,rng,x,y+.15,z,width*.5,.39,.32,Math.ceil(width*8))
}
function supports(b,p){
  const rng=seed(641)
  for(const side of [-1,1]){
    // Cantilever around the glasshouse. Leave the glazed dome untouched below.
    const z=side*4.64
    const rib=[[9.25,17,z],[10.43,21.2,z],[13.2,23.64,z*.91],[p.fore+2.24,24.65,z*.61]]
    b.line(m.ebony,rib,.52)
    b.line(m.gold,rib.map(([x,y,z])=>[x+.31,y-.28,z]),.134)
    b.rod(m.copper,[9,22,z],[p.fore+1.6,25.74,z*.54],.25)
    b.rod(m.oak,[p.fore-1.84,24.7,z*.73],[9.05,20.5,z],.44)
    for(let n=0;n<3;n++){
      const x=p.fore-2+n*1.97
      b.line(m.oak,[[x,24.92,side*2.8],[x,26.45,side*3.58],[x,28.28,side*3.99]],.24)
    }
    const capZ=p.depth*.5*side
    cascade(b,rng,p.L+1.41,49.28,capZ+side*.23,2.48,2.62)
    cascade(b,rng,p.R-1.12,49.28,capZ+side*.23,1.94,1.92)
    cascade(b,rng,p.fore-2.07,34.29,4.21*side,2.25,3.67)
    cascade(b,rng,p.aft-9.72,34.46,7.48*side,4.46,3.2)
    cascade(b,rng,p.aft+1.4,40.46,4.24*side,2.74,2.49)
  }
  for(const k of [-1,1]){
    const z=3.05*k
    // Place the knees outboard of the inhabited rooms.
    if(p.index===0)pier(b,p.fore+4.28,k*3.39,p.fore+9.45,34.48,28.32)
    pier(b,p.aft-10.5,-3.5+k*1.55,p.aft-15.7,34.48,28.29)
    const a=p.aft-8
    for(const u of [-2.8,0,2.8]){
      b.line(m.oak,[[a+u,29.1,3.69*k],[a+u,32.13,4.56*k],[a+u,34.27,6.72*k]],.237)
      b.line(m.gold,[[a+u+.19,29.1,3.69*k],[a+u+.19,32.13,4.56*k],[a+u+.19,34.27,6.72*k]],.063)
    }
  }
  for(const x of [p.aft,p.fore]){
    b.drum(stone,x,26.56,0,3.58,3.96,4.15,12)
    for(const y of [24.86,25.3,27.44,27.86])b.drum(y<25?m.ash:m.brass,x,y,0,3.96,.21,4.06,12)
  }
  for(const r of p.floors[0].rooms){
    if(r.id==='bath'&&r.z<0)for(const k of [-1,1])pier(b,p.fore-2,k*3,p.fore+2,28.5,25.6)
    if(r.id==='lab'||r.id==='bath'||r.id==='salon'||r.id==='terrace'){
      b.drum(m.oak,r.x,27.92,r.z,2.58,.85,3.61,10)
      b.drum(m.brass,r.x,27.33,r.z,1.92,.43,2.75,10)
      for(const k of [-1,1]){
        if(r.z< -4)b.line(m.oak,[[p.fore+k*2,22,-2.7],[p.fore+k*2,26,-5],[p.fore+k*2,28,-10]],.29)
        else pier(b,Math.sign(r.x)*9,k*2.75,r.x+Math.sign(r.x)*2,28.5,24.3)
      }
    }
  }
  // Slender flues sit outside the two aft rooms.
  for(const [x,z,y,r] of [[p.aft-5.1,-7.4,47,.39],[p.aft-6.6,-7.52,45.7,.58],[p.aft-9.1,-7.4,44,.29]]){
    b.drum(m.copper,x,(34.5+y)/2,z,r,y-34.5,r*.88,12)
    for(const off of [.1,.45,2.1,3.9])b.drum(m.gold,x,y-off,z,r+.14,.166,r+.14,16)
    b.drum(shade,x,y+.13,z,r,.14)
  }
  // Paired brass galleries cast a scalloped shadow under the lantern.
  for(const r of p.floors[3].rooms.filter(r=>r.open)){
    const x=p.index===1?p.aft:p.index===2?p.fore+7.75:p.fore
    for(const k of [-1,0,1]){
      const u=r.id==='arc'?r.x:r.x+k*3
      const z=r.id==='arc'?k*2.98:r.z
      b.line(m.oak,[[x+(u-x)*.65,42.44,z*.65],[x+(u-x)*.78,43.79,z*.78],[u,44.61,z]],.186)
      b.ball(m.gold,u,44.35,z,.194)
    }
  }
  crossing(b,p)
}

export function model(plan){
  const root=new T.Group(), rng=seed(203)
  const frame=group(root,'Ribs and supports'),br=bench(frame)
  supports(br,plan);br.end()
  const decks=plan.floors.map(floor=>{
    const {y,i,h}=floor,g=group(root,'Floor '+i,0,y,0)
    const full=group(g,'Walls'),low=group(g,'Cut walls'),roof=group(g,'Roof'),objects=group(g,'Furniture'),base=group(g,'Floorboards')
    const floorB=bench(base),finish=bench(full),sawn=bench(low),top=bench(roof),props=bench(objects)
    for(const r of floor.rooms){
      plate(floorB,r,-.011,.25,r.id==='bath'?m.ash:m.oak)
      plate(floorB,r,-.245,.113,m.ebony,1.022)
      mould(floorB,r,-.12,m.brass,.082,1.012)
      mould(floorB,r,.012,m.gold,.025,.936)
      if(!r.open){
        plate(top,r,h-.19,.16,m.ebony)
        if(r.id==='walk'){
          for(let j=0;j<=6;j++){
            const x=r.x0+.16+j*(r.w-.32)/6
            for(const s of [-1,1]){
              const arr=[[x,2.41,s*(r.d/2-.16)],[x,3.18,s*(r.d/2-.47)],[x,h-.48,s*.71],[x,h-.38,0]]
              top.line(teal,arr,.096);top.line(m.gold,arr.map(([u,y,z])=>[u,y-.09,z]),.036)
            }
            if(j%2){
              top.drum(m.brass,x,3.61,0,.046,.78)
              top.drum(m.brass,x,3.39,0,.38,.14,.22,8)
              top.drum(m.lamp,x,3.142,0,.202,.42,.28,8)
              top.drum(m.gold,x,2.92,0,.068,.12,.247,8)
            }
          }
        }
        if(!r.stair&&r.id!=='walk'&&r.id!=='passage'){
          const u=r.x,v=r.z
          top.drum(m.brass,u,h-.84,v,.039,.99)
          top.ring(m.brass,u,h-1.26,v,.65,.056,[half,0,0])
          for(let j=0;j<6;j++){
            const a=u+cos(tau*j/6)*.65,b=v+sin(tau*j/6)*.65
            top.rod(m.gold,[u,h-.72,v],[a,h-1.26,b],.023)
            top.drum(m.lamp,a,h-1.14,b,.089,.22,.067,8)
          }
        }
        mould(top,r,h-.11,m.gold,.109,1.026)
        mould(top,r,h-.29,m.oak,.18,1.019)
      }
      if(i===0){
        if(r.id==='map'&&plan.index!==1)cap(top,r,h-.06,2.84,'dome')
        if(r.id==='bath'&&plan.index!==1)cap(top,r,h-.09,2.8,'glass')
        if(r.id==='entry'&&plan.index!==1)cap(top,r,h-.19,1.41,'red')
      }
      if(r.id==='attic')cap(top,r,h-.17,3.52,'red')
      if(r.id==='helm'&&!plan.index)cap(top,r,h-.24,1.55,'dome')
      if(i===2&&['owl','bell'].includes(r.id))cap(top,r,h-.2,r.id==='owl'?5.23:4.08,'red')
      if(i===3&&(r.obs||r.id==='sky'))cap(top,r,h-.17,3.26,'dome')
      if(i===4&&r.tower)cap(top,r,h-.25,plan.index===2&&r.id==='fore'?3.71:4.42,plan.index===2&&r.id==='fore'?'glass':'spire')
    }
    for(const s of floor.walls){
      wall(finish,s,h-.2,rng)
      if(!s.hole){
        sawn.local(s.mx-s.dz*.032,0,s.mz+s.dx*.032,Math.atan2(-s.dz,s.dx))
        sawn.box(s.r.open?m.brass:m.cream,0,.33,0,s.len,.68,.22)
        sawn.box(m.ebony,0,.706,0,s.len,.089,.245)
      }
    }
    for(const f of floor.fittings)decorate(props,f,floor,plan,rng)
    for(const q of [floorB,finish,sawn,top,props])q.end()
    return {g,full,low,roof,objects,base}
  })
  function show(mode,level){
    const cut=mode==='floor'
    frame.visible=!cut
    for(const [i,d] of decks.entries()){
      d.g.visible=cut?i===level:true
      d.full.visible=!cut;d.roof.visible=!cut;d.low.visible=cut
      d.objects.visible=true
    }
  }
  return {root,show}
}

