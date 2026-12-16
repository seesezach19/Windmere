import * as T from 'three'
import {bench,group,half,pi,cos,sin} from '../../keep/studio.js'
import {flat} from '../../keep/enamel.js'
import {decks,bowX,bowZ,bowR,bowD,east,stops} from './layout.js'
import {c,k,r,porch,loft,cuts} from '../orrery/plan.js'
import {seq} from '../orrery/craft.js'

// A model made from the walking surfaces themselves. Hide the lower decks
// below the hall to leave a clean view of the two different climbs.
export function upperPlan(scene,camera,jump){
  const root=group(scene,'Upper floor study'),b=bench(root)
  const paint=color=>new T.MeshStandardMaterial({color,roughness:.78})
  const rim=paint(0xe0ac5a),main=paint(0x556680),rose=paint(0x924244)
  const teal=paint(0x337279),orchard=paint(0x547456),landing=paint(0xb2844f)
  const stripe=new T.MeshBasicMaterial({color:0xffd388})
  function polygon(outline,y,f){
    b.solid(f,outline,.32,0,y,0,flat)
    for(const [i,[x,z]] of outline.entries()){
      const [u,v]=outline[(i+1)%outline.length]
      b.rod(rim,[x,y,z],[u,y,v],.046,.046,6)
    }
  }
  const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
  for(const s of decks){
    const {x0,x1,z0,z1,h,top,x,z,n,w,dx,dz,len}=s
    if(h<0)continue
    if(len){
      const rise=(top-h)/n,run=len/n,a=Math.atan2(-dx,-dz)
      b.local(x,h,z,a)
      for(let i=0;i<n;i++){
        b.box(landing,0,rise*(i+1)-.13,-run*(i+.5),w,.26,run)
        b.box(stripe,0,rise*(i+1),-run*i,w,.03,.037)
      }
      for(const j of [-1,1])b.rod(rim,[j*w/2,0,0],[j*w/2,top-h,-len],.097)
      b.local()
      continue
    }
    let outline=rect(x0,x1,z0,z1)
    if(s.outline)outline=s.outline
    else if(s.customFloor)outline=[[x0,-14],...seq(9,t=>[bowX-bowR*cos(pi*t),bowZ-bowD*sin(pi*t)]),[x1,-14]]
    if(s.name==='Sunset Porch'){
      const u=1.44*porch.sx,v=1.44*porch.sz
      outline=[[x0,z0+v],[x0+u,z0],[x1,z0],[x1,z1],[x0+u,z1],[x0,z1-v]]
    }
    if(s.name==='Astrological Hall'){
      const [a,X,z,Z]=cuts[0],[A,,B]=cuts[1]
      for(const part of [rect(x0,A,z0,z1),rect(A,X,z0,B),rect(A,a,z,z1),rect(a,X,Z,z1),rect(X,x1,z0,z1)])polygon(part,0,main)
      continue
    }
    polygon(outline,h,h<=loft?main:s.name==='Cloud Garden'?orchard:
      s.name==='Glass Promenade'||s.name==='North Gallery'||s.name==='Stillroom Landing'?landing:x1<=-6?rose:teal)
  }
  b.end()
  root.visible=false
  // Keep labels in screen space and omit overlaps when the drawing turns.
  const tags=[
    [28,'Opera foyer',-12.5,c,-18.6],[32,'Glassworks',15.5,23.88,-15.4],
    [34,'Lantern room',21,18.09,-18],[13,'Alchemy',16.5,east.c,-9],
    [8,'Glass bridge',1.99,k+1.62,2.1],[9,'Orchard',6.87,east.r,1.3],
    [6,'Music hall',-13.45,c,-5.27],[10,'Observatory',19,east.k,4.5],
    [5,'North gallery',-1.24,c,-12.49],[0,'Hall',1.3,0,2.5],
    [7,'Owlery',-23,stops[7][3],2],[14,'Baths',28,east.c,-10],
    [12,'Helm',27,east.e,2],[3,'Library',-11.45,0,1.47],
    [15,'Rose gallery',-13,k,7.4],[26,'Sleeping loft',16,loft,4.3]
  ].map(([i,name,x,h,z])=>{
    const tag=document.createElement('button')
    tag.className='pin'
    tag.textContent=name
    const level=document.createElement('span')
    level.textContent=(h?' +':' ')+Number(h.toFixed(2))+' m'
    tag.append(level)
    tag.onclick=()=>jump(i)
    document.querySelector('#labels').append(tag)
    return {tag,p:new T.Vector3(x,h+.49,z)}
  })
  const v=new T.Vector3()
  function position(){
    const taken=[],W=innerWidth,H=innerHeight,small=W<760
    camera.updateMatrixWorld()
    for(const {tag,p} of tags){
      v.copy(p).project(camera)
      const x=Math.round(W*(.5+v.x*.5)),y=Math.round(H*(.5-v.y*.5))
      const dx=small?94:137,dy=small?27:36
      tag.hidden=x<dx/2||x>W-dx/2||y<(small?121:82)||y>H-80||
        taken.some(([u,w])=>Math.abs(x-u)<dx&&Math.abs(y-w)<dy)
      if(!tag.hidden){
        tag.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
        taken.push([x,y])
      }
    }
  }
  return {root,position}
}
