import * as T from 'three'
import {bench,group,m,seed,grid,tau,half,sin,cos} from '../../keep/studio.js'
import {blade,veining} from '../../keep/botany.js'
import {swatch} from '../../keep/timber.js'
import {peacock} from '../../keep/enamel.js'
import {bowX} from '../collected/layout.js'
import {dining,c} from './plan.js'

// The kitchen and its balcony occupy the same deck. All the measurements
// below are in metres above its floor, even though the old hull is scaled.
const flat=[half,0,0]
const twine=m.oak.clone()
twine.name='Spun flax'
twine.color.setHex(0xeec487)
twine.roughness=.91

function garni(b,rng){
  // Hang the rack along the far edge of the bread board. A removable
  // brass pin slides out of each hanger to lower the rail for loading.
  const z=2.56,y=3.17
  for(const x of [-6.82,-4.19]){
    b.drum(m.brass,x,5.26,z,.11,.15,.15,10)
    b.drum(m.oak,x,4.26,z,.026,1.98,.031,8)
    for(const h of [5.19,3.35])b.drum(m.brass,x,h,z,.055,.12,.039,10)
    b.ring(m.brass,x,y+.047,z,.075,.016,[0,half,0],18)
    b.ball(m.brass,x,3.295,z,.039)
  }
  b.rod(m.brass,[-6.95,y,z],[-4.06,y,z],.029,.029,12)
  for(const x of [-6.95,-4.06])b.ball(m.brass,x,y,z,.055)
  const herbs={p:[],c:[],uv:[],idx:[]}
  const sage=[0x739354,0x516440,0x8f9e58,0x97984a,0x5b7537]
  const lilac=[0x7b4899,0xba91e5,0xae6ebf,0x6c458b]
  const bunches=[[-6.57,.36,0],[-6.11,.26,1],[-5.71,.45,2],[-5.23,.28,0],[-4.68,.39,1],[-4.39,.18,2]]
  for(const [x,drop,type] of bunches){
    const h=y-drop
    b.ring(m.brass,x,y-.015,z,.047,.008,[0,half,0],10)
    for(const side of [-1,1])b.rod(twine,[x,y-.056,z],[x+side*.027,h,z],.005)
    for(let i=0;i<4;i++)b.ring(twine,x,h+.009*i,z,.037,.006,flat,10,4)
    const L=.36+.22*rng()
    for(let j=0;j<(type===2?7:13);j++){
      const a=j*2.399+x,rad=.038+.089*rng(),length=L*(.58+rng()*.47)
      const stem=t=>[x+sin(a)*(.019+t*rad),h-t*length,z+cos(a)*(.019+t*rad)]
      const tip=type===2?.36+.38*rng():1
      b.rod(twine,stem(-.21),stem(tip),.005,.003,4)
      if(type===2){
        // Each garlic bulb gathers a few individual cloves inside its skin.
        const [u,v,w]=stem(tip)
        for(let k=0;k<5;k++){
          const r=tau*k/5
          b.ball(twine,u+.022*cos(r),v,w+.022*sin(r),.032,.052,.032,6)
        }
        b.drum(twine,u,v+.048,w,.022,.064,.007,6)
        b.ball(m.oak,u,v-.048,w,.017,.007,.017,6)
        continue
      }
      for(let k=0;k<6;k++){
        const at=stem(.16+k*(type?.105:.163))
        blade(herbs,...at,a+2.4*k,.052+.056*rng(),-.094*rng()-.046,type?.011:.029,
          sage[(j+k)%5],type?'ribbon':'laurel')
      }
      if(type)for(let k=0;k<10;k++){
        const t=.755+k*.028,[u,v,w]=stem(t)
        blade(herbs,u,v,w,a+k*2.4,.029,-.047,.014,lilac[(j+k)%4],'apple')
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,values,size] of [['position',herbs.p,3],['color',herbs.c,3],['uv',herbs.uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,size))
  g.setIndex(herbs.idx)
  g.computeVertexNormals()
  const foliage=m.leaves.clone()
  foliage.name='Lavender and dried sage'
  foliage.map=veining
  b.put(foliage,g)
}

// Four strips cut from the same bolt. The two indigo towels have a woven
// star border. Checks, stripes and ticking distinguish the other pieces.
function linens(){
  return swatch('Washday embroidery',1024,384,(s,t,rng)=>{
    const id=Math.floor(s*4),u=s*4-id
    const end=Math.min(t,1-t),side=Math.min(u,1-u)
    const dye=[[25,70,98],[165,48,44],[50,102,107],[190,122,45]][id]
    const milk=[250,234,198],honey=[248,183,70]
    const repeat=(u*8)%1-.5,diamond=Math.abs(repeat)+Math.abs(t-.88)*12
    let k=id===0?.98:id===1?.14:.025
    if(id===1)k+=.417*(cos(44*u)>0)+.417*(cos(62*t)>0)
    if(id===2)k=cos(t*29)>.05?.94:.09
    if(id===3)k=cos(u*tau*8)>.88?.7:0
    if(id!==2&&(side<.047||end<.056||Math.abs(end-.079)<.008||Math.abs(end-.164)<.006))k=id===0?.01:.98
    const star=id===0&&diamond<.295
    const weave=7*sin(tau*92*u)+7*sin(tau*142*t)+23*(rng()-.5)
    return dye.map((v,i)=>(star?honey[i]:milk[i]+k*(v-milk[i]))+weave)
  })
}

function laundry(root,b,tick){
  // Clamp a pair of masts onto the first and third balustrade piers.
  const x=-14.564,start=-7.004,width=(9.144-start)/3
  const line=t=>[x,3.65-.243*4*t*(1-t),start+width*t]
  for(const t of [0,1]){
    const [X,h,z]=line(t)
    b.drum(m.oak,X,2.54,z,.049,2.44,.033,10)
    for(const y of [1.49,1.61,3.52,3.74])b.drum(m.brass,X,y,z,.062,.074,.059,10)
    b.ball(m.brass,X,h+.171,z,.052,.091,.052)
    b.rod(m.brass,[X,1.94,z],[X,1.08,z+(t?-1:1)*.39],.026)
    for(let j=0;j<4;j++)b.ring(twine,X,h+(j-1.5)*.021,z,.042,.011,flat,12,5)
  }
  b.line(twine,Array.from({length:17},(_,i)=>line(i/16)),.011,36,6)
  const sheets=group(root,'Fresh linens'),wash=bench(sheets)
  const cloth=new T.MeshStandardMaterial({name:'Flapping handwoven laundry',map:linens(),
    side:T.DoubleSide,roughness:.97})
  const pieces=[[.31,.59,.92,3],[1.054,1.02,1.27,0],[2.35,.18,.6,2],
    [2.782,.18,.57,2],[3.24,.797,1.06,1],[4.27,.74,.92,0]]
  for(const [left,w,length,id] of pieces){
    const sock=id===2
    for(const u of (sock?[.5]:[.063,.937])){
      const [X,h,z]=line((left+w*u)/width)
      for(const side of [-1,1])b.box(twine,X+side*.017,h+.016,z,.015,.117,.025,[.04,0,-side*.073])
      b.rod(m.brass,[X-.029,h+.013,z],[X+.029,h+.013,z],.009)
    }
    const panel=grid(sock?7:19,9,(u,v)=>{
      const [X,h,z]=line((left+w*u)/width)
      const toe=sock?T.MathUtils.smoothstep(v,.59,.87)*(1-.11*(1-u))*.153:0
      const lip=.036*cos(tau*u)*v*v-.023*v*sin(half*2*u)
      return [X-v*(.058*cos(21*u+left-v*4)+.023*sin(36*u+left+v)),
        h-v*length+lip+(sock?toe*u*.304:0),z+toe]
    })
    const uv=panel.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setX(i,(id+.011+.978*uv.getX(i))*.25)
    wash.put(cloth,panel)
  }
  wash.end()
  const g=sheets.children[0].geometry,{position,uv}=g.attributes
  const flatWash=position.array.slice()
  position.setUsage(T.DynamicDrawUsage)
  g.attributes.normal.setUsage(T.DynamicDrawUsage)
  g.computeBoundingSphere()
  g.boundingSphere.radius+=.54
  // The top selvage is fixed to the bowed line. A gust travels along the
  // rack, curling the bottom corner after the centre has lifted.
  tick.push(t=>{
    for(let i=0;i<position.count;i++){
      const v=uv.getY(i),z=flatWash[3*i+2]
      const puff=sin(2.76*t-2.34*z-1.38*v)
      const lift=v*(.21+.117*puff+.053*sin(1.35*t+z)-.068*v*cos(5.7*t-z*3.45-3*v))
      position.setXYZ(i,flatWash[3*i]-lift,flatWash[3*i+1]+lift*lift*.48,z+.031*v*puff)
    }
    position.needsUpdate=true
    g.computeVertexNormals()
  })
}

// The broom keeps to the narrow strip behind the walk boundary. It lifts
// on the return stroke, just long enough for the wind to undo its work.
function sweeping(root,tick,rng){
  const z=8.82
  const broom=group(root,'The punctual broom',-12.04,0,z)
  const a=bench(broom)
  a.line(m.oak,[[0,.24,0],[.006,.71,0],[.043,1.16,.011],[.014,1.65,0]],.026,14,10)
  for(let j=0;j<84;j++){
    const u=rng()-.5,v=rng()-.5
    const strand=j%6===0?m.oak:twine
    const binding=[u*.092,.424,v*.082]
    const knee=[u*.148,.215,v*.117]
    a.rod(strand,binding,knee,.009,.012,5)
    a.rod(strand,knee,[u*.325,.023*rng(),v*.149],.012,.008,5)
  }
  for(let j=0;j<5;j++)a.ring(m.brass,0,.338+j*.022,0,.062-j*.002,.009,flat,16,5)
  for(const h of [.46,1.43,1.616])a.drum(m.brass,h>1?.02:0,h,0,.039,.039,.032,10)
  a.ring(m.brass,.014,1.713,0,.071,.011,null,18)
  a.ball(m.jewel,.014,1.713,0,.034,.069,.034)
  a.end()
  const petals=[0xdb666a,0xf28c82,0xffc695,0xb580bc,0xaba24c]
  const drift=group(root,'Petals by the railing'),pile=bench(drift),loose=[]
  for(let j=0;j<51;j++){
    const u=rng()-.5,v=rng()-.5
    const x=j<10?-12.704+.027*u:-12.84+u*(j<43?.34:1.07)
    const h=.005+.031*Math.max(0,1-6*Math.hypot(x+12.84,v*.22))*rng()
    const petal=grid(3,4,(s,t)=>[(s-.5)*(.014+.033*sin(t*2.63)),
      .009*t*t+.019*(s-.5)**2,t*.056-.016*(s-.5)**2])
    const tint=new T.Color(petals[j%petals.length])
    const colors=[]
    const count=petal.attributes.position.count
    for(let i=0;i<count;i++){
      const value=.52+.64*petal.attributes.uv.getY(i)
      colors.push(tint.r*value,tint.g*value,tint.b*value)
    }
    petal.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    pile.put(m.leaves,petal,x,h,z+v*.19,[0,tau*rng(),0])
    if(j<10)loose.push({first:j*count,count,travel:.087+j*.086,lift:.026+.096*rng()})
  }
  pile.end()
  const g=drift.children[0].geometry,p=g.attributes.position,rest=p.array.slice()
  p.setUsage(T.DynamicDrawUsage)
  g.computeBoundingSphere()
  g.boundingSphere.radius+=1
  tick.push(t=>{
    const phase=2.72*t,angle=.133+.131*cos(phase)
    const stroke=.5+.5*cos(phase),gust=Math.max(0,-sin(phase))
    broom.position.x=-12.53+.98*stroke
    broom.rotation.z=angle
    broom.position.y=.155*sin(angle)+.071*gust
    for(const {first,count,travel,lift} of loose){
      const dx=gust?travel*stroke:Math.min(travel,.98*stroke)
      for(let i=first;i<first+count;i++)p.setXYZ(i,rest[i*3]+dx,rest[i*3+1]+lift*gust,rest[i*3+2])
    }
    p.needsUpdate=true
  })
}

// During the interval. The shawl follows the curved back, seat and apron
// of the third cushion from the middle, inside the banquette's footprint.
function interval(shell){
  const b=bench(group(shell,'Household'))
  const pitch=.826
  b.local(bowX+3*pitch,c,-14.23,Math.PI)
  const drape=new T.CatmullRomCurve3([
    [1.261,.111],[1.28,.178],[1.178,.258],[.982,.315],[.802,.349],
    [.672,.357],[.621,.428],[.615,.585],[.579,.769],[.537,.874],
    [.431,.923],[.163,.943]
  ].map(([y,z])=>new T.Vector3(0,y,z)))
  function fold(u,v){
    const {y,z}=drape.getPointAt(v),normal=drape.getTangentAt(v)
    const hem=T.MathUtils.smoothstep(v,.68,1)
    const x=(u-.5)*(.443+.126*v)+.073*sin(v*6)-.048
    const pleat=(.013+.006*hem)*(.95+sin(24*u+v*3)+.25*sin(57*u-v*4))
    const fall=.047*sin(7*u)*hem
    return [x,y+normal.z*pleat+fall,z-normal.y*pleat]
  }
  b.put(peacock,grid(44,42,fold))
  const braid=(t,n=32)=>b.line(m.brass,Array.from({length:n+1},(_,i)=>t(i/n)),.004,n+6)
  for(const side of [.036,.964])braid(t=>fold(side,t),48)
  for(const h of [.904,.966,.991])braid(t=>fold(t,h),44)
  braid(t=>fold(t,.936+.024*cos(8*tau*t)),80)
  for(let j=0;j<18;j++){
    const p=fold((j+.5)/18,1),[x,y,z]=p
    b.rod(m.brass,p,[x,y-.034,z],.003)
    b.rod(m.brass,[x,y-.031,z],[x+.007*sin(j),y-.079,z+.006],.005,.013,6)
  }

  // A foil-stamped playbill and a folded pair of opera glasses.
  b.local(bowX+2*pitch,c,-14.759,Math.PI+.14)
  b.box(m.sail,0,.617,0,.234,.016,.311)
  for(const s of [-1,1]){
    b.box(m.brass,s*.106,.626,0,.003,.002,.292)
    b.box(m.brass,0,.626,s*.144,.213,.002,.003)
    b.line(m.brass,[[0,.626,-.029],[s*.033,.626,-.042],
      [s*.026,.626,-.088],[s*.044,.626,-.11]],.003,13)
    b.box(m.brass,0,.626,-.082+s*.033,.065,.002,.003)
    const x=s*.047,y=.661
    b.rod(m.night,[x,y,.001],[x,y,.117],.021,.034,14)
    for(const [z,r] of [[.001,.025],[.023,.027],[.101,.036],[.116,.036]])
      b.rod(m.brass,[x,y,z-.004],[x,y,z+.004],r,r,14)
    b.ball(m.night,x,y,.122,.029,.029,.006,12)
  }
  for(let j=-2;j<=2;j++)b.box(m.brass,.009*j,.626,-.07,.001,.002,.062)
  for(const z of [.033,.087])b.rod(m.brass,[-.046,.661,z],[.046,.661,z],.008)
  b.rod(m.brass,[0,.661,.019],[0,.661,.087],.011)
  b.end()
}

export function habits(shell,tick){
  const root=group(shell,'Small rituals',0,dining)
  const b=bench(root),rng=seed(308)
  garni(b,rng)
  laundry(root,b,tick)
  sweeping(root,tick,rng)
  b.end()
  interval(shell)
}
