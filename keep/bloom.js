import * as T from 'three'
import {bench,group,seed,pi,tau,half,sin,cos,m,vec} from './studio.js'
import {mainY,greenX} from './plan.js'
import {walnut,mahogany,swatch} from './timber.js'
import {wood} from './finishes.js'
import {blade,veining} from './botany.js'
import {bright,foil,mist,flat,thread,spark,finish,fabric,wine} from './enamel.js'

export const petalSilk=swatch('Cherry • petal silk',128,128,(u,v,rng)=>{
  const ray=.5+.5*cos(12*pi*u+.7*sin(4*v+7*u))
  const fibre=132+122*Math.sqrt(v)+16*ray+10*(rng()-.5)
  return [fibre+23,fibre-39*(1-v),fibre]
})
const petals=[0xffcab9,0xdb726e,0xbf6170,0xffefde,0xf49f92,0xedb3a5].map((color,i)=>
  finish('Blossom '+(i+1),color,.01,.57,{emissive:color,emissiveIntensity:.065,map:petalSilk,
    emissiveMap:petalSilk,side:T.DoubleSide}))
const moss=finish('Moss cushion',0x8da32c,0,.83,{map:m.ashlar.map})
const leaf=finish('Hoya vine',0xffffff,0,.49,{map:veining,vertexColors:true,side:T.DoubleSide})
const floorboards=[0x965534,0x904f30,0x8a4e2d].map((c,i)=>finish('Glasshouse oak '+(i+1),c,.043,.53,wood))

// Five cupped petals share a star-shaped base. The lobes roll upward at
// their edges and dip at the tips, leaving a notch in the cherry blossom.
function corolla(){
  const p=[],uv=[],idx=[]
  for(let i=0;i<5;i++){
    const a=tau*i/5,k=p.length/3
    for(const [r,s,h,v] of [[0,0,0,0],[.55,-.36,.27,.46],[.55,.36,.27,.46],
      [.943,-.261,.36,1],[.874,0,.261,.922],[.943,.261,.36,1]]){
      p.push(r*sin(a)+s*cos(a),h,r*cos(a)-s*sin(a))
      uv.push(.5+s*1.32,v*.978)
    }
    idx.push(k,k+1,k+2,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function shoots(){
  const data={p:[],c:[],uv:[],idx:[]}
  return {
    sprout:(...args)=>blade(data,...args),
    finish(b){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(data.c,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
      g.setIndex(data.idx)
      g.computeVertexNormals()
      b.put(leaf,g)
    }
  }
}
function cherry(parent,rand){
  const tree=group(parent,'The tree that lost the ground',.54,.901,-.04,-half)
  const b=bench(tree)
  const flower=corolla(),tips=shoots()
  b.ball(walnut,0,0,0,.137,.081,.111,14)
  for(let j=0;j<47;j++){
    const a=j*2.4,l=.079+rand()*.163
    const root=t=>[(.115-.079*t)*sin(a+.382*t)+.011*sin(13*t+a),.032-t*l,(.104-.062*t)*cos(a+t*.47)]
    const points=[0,.21,.52,.78,1].map(root)
    b.line(j%9?mahogany:foil,points,.002+.005*rand(),10,4)
    b.ball(moss,.106*sin(a),.032+rand()*.029,.075*cos(a),.021+rand()*.027,.024,.026)
    if(j%3===0)spark(b,j%2?bright:mist,...root(1),.006)
  }
  const trunk=[[0,0,0],[-.055,.106,-.033],[.079,.203,.021],[.093,.245,.014],[-.048,.362,0],[-.056,.406,-.003],[.019,.462,0]]
  for(let i=0;i<12;i++){
    const a=i*tau/12,r=.01+rand()*.022
    b.line(i===3?foil:i%2?walnut:mahogany,trunk.map(([x,y,z],j)=>{
      const f=(1-j/8)*r
      return [x+sin(a+1.173*j)*f,y,z+cos(a+1.173*j)*f]
    }),i===3?.002:.009+rand()*.009,27,5)
  }
  function cloud(x,y,z,r,p){
    for(let j=0;j<58;j++){
      const a=j*2.39,l=r*Math.sqrt(rand())
      const xx=x+l*sin(a),yy=y+.021*rand()+.49*(r-l),zz=z+l*cos(a)*.68
      const s=.017+.021*rand(),f=rand()<.68?p:Math.floor(rand()*6)
      const tilt=.964+.614*cos(a),roll=-.78*sin(a)
      b.put(petals[f],flower,xx,yy,zz,[tilt,a,roll,'XZY'],vec(s,s,s))
      if(j%3===0){
        const axis=vec(0,.29*s,0).applyEuler(new T.Euler(tilt,a,roll,'XZY'))
        spark(b,j%9?foil:bright,xx+axis.x,yy+axis.y,zz+axis.z,s*.161)
      }
      if(j%7===0){
        b.rod(walnut,[x,y-.013,z],[xx,yy,zz],.003,.001,4)
        tips.sprout(xx,yy,zz,a,.043,.023*cos(a),.016,j%2?0xa9b14b:0x719442,'apple')
        tips.sprout(xx,yy,zz,a+1.04,.034,-.026,.011,0x497338,'apple')
      }
    }
  }
  for(const [i,x,y,z,r,p] of [[1,-.282,.228,0,.113,4],[2,.332,.196,.022,.105,1],
    [2,.188,.252,-.091,.144,4],[2,-.181,.303,.076,.168,2],[4,.233,.347,.003,.138,0],
    [4,-.042,.358,-.102,.156,5],[5,-.11,.403,.049,.095,4],[5,.043,.458,.018,.143,0]]){
    const [u,v,w]=trunk[i]
    const branch=[[u,v,w],[u*.63+x*.37,.55*v+.45*y-.026,w],[x*.72,y-.054,z-.028],[x,y+.021,z]]
    b.line(mahogany,branch,.012,11)
    for(const s of [-1,1])b.line(walnut,[branch[1],branch[2],[x+s*.061,y+.021,z+.019]],.006,8,5)
    cloud(x,y,z,r,p)
  }
  tips.finish(b)
  b.end()
  return tree
}
export function gardenMagic(parent){
  const garden=group(parent,'A garden of remedies',greenX,mainY,0)
  const b=bench(garden),rand=seed(3311724912),grain=seed(205)
  // Stagger long oak boards inside the circular sill. The joinery shader
  // samples a different stretch of the same grain on every cut.
  for(let j=-13;j<=13;j++){
    const z=j*.151,edge=Math.sqrt(2.092**2-z*z)
    for(let x=-edge;x<edge;){
      const next=x+(x===-edge?.46+grain()*.55:.98+grain()*.41)
      const end=next>edge-.291?edge:next
      b.box(floorboards[Math.floor(grain()*3)],(x+end)/2,-.011,z,end-x-.0025,.032,.1485)
      x=end
    }
  }
  for(const radius of [2.024,2.047])b.ring(m.brass,0,.005,0,radius,.004,flat,96,5)
  b.local(.544,0,-.04,-half)
  fabric(b,.461,.461,.288,.158,.299,wine)
  b.box(wine,.461,.455,0,.161,.009,.562)
  b.local()
  for(let i=0;i<14;i++){
    const a=1.49+.394*i
    if(sin(a)<-.72||sin(a)>.865)continue
    const x=2.077*sin(a),z=2.077*cos(a)
    for(let j=0;j<7;j++){
      const u=x+.06*rand(),v=z+.105*rand(),h=.067+.161*rand(),r=.026+.048*rand()
      b.drum(m.sail,u,h/2,v,r*.32,h,r*.185,8)
      b.ball(j%3?m.ash:m.copper,u,h,v,r,.49*r,r,9)
      b.ring(j%3?m.oak:m.ash,u,h-.012,v,.79*r,.0026,flat,12)
    }
  }
  // Paired waxy leaves and little umbels of star flowers trace the upper glazing.
  const wax=shoots(),star=corolla()
  for(let j=0;j<29;j++){
    const a=-1.054+.174*j
    if(sin(a)>.93)continue
    const r=1.871+.212*rand(),l=.873+rand()*1.179
    const vine=t=>[r*sin(a+.047*sin(13*t+j)),2.984-l*t,r*cos(a+.047*sin(13*t+j))]
    thread(b,moss,vine,.007,23)
    const count=Math.round(13*l)
    for(let i=0;i<count;i++){
      const t=i/count,[x,y,z]=vine(t)
      const size=(.108+.04*sin(7.6*i+j))*(1-.53*t)
      for(const s of [-1,1]){
        const angle=a+pi+s*(1.133+.37*cos(i*3+j))
        wax.sprout(x,y,z,angle,size,-size*(.39+.48*sin(i)),size*.347,
          [0x2e6946,0x4a8a41,0x215436,0x728f2d][(i+j)%4],'apple')
      }
      if(i%9===4&&j%3!==1){
        const base=[x-.066*sin(a),y-.046,z-.066*cos(a)]
        b.rod(moss,[x,y,z],base,.003,.001,4)
        for(let k=0;k<8;k++){
          const q=2.39996*k,w=.052*Math.sqrt(k/8)
          b.put(petals[k%2?3:0],star,base[0]+w*sin(q),base[1]-.021+.277*w,
            base[2]+w*cos(q),[2.42+.64*cos(q),q,.72*sin(q)],vec(.022,.022,.022))
        }
      }
    }
  }
  wax.finish(b)
  b.end()
  const tree=cherry(garden,rand)
  return t=>{
    tree.position.y=.813+.009*sin(t*2)
    tree.rotation.y=-half+.043*sin(t)
  }
}
