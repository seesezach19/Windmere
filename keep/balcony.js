import * as T from 'three'
import {marble as ivory} from './finishes.js'
import {climbers} from './climbers.js'
import {fillBox} from './loam.js'
import {bench,group,m,seed,sin,cos,tau,pi,half} from './studio.js'

const X=4.15,Z=3.02
const horizontal=[-half,0,0]
const angle=t=>(t-.5)*pi
const normal=a=>Math.atan2(Z*sin(a),X*cos(a))
function edge(a,y,inset=0){
  const t=normal(a)
  return [X*sin(a)-inset*sin(t),y,Z*cos(a)-inset*cos(t)]
}

export function balcony(parent){
  const terrace=group(parent,'The overlook • hanging garden',1.44,0,4.96)
  const b=bench(terrace),r=seed(4936)
  const marble=new T.MeshStandardMaterial({name:'Rose ivory marble',color:0xf9e2bf,roughness:.39,...ivory})
  const slate=new T.MeshStandardMaterial({name:'Blue-grey porphyry',color:0x263953,roughness:.45,...ivory})
  const arc=(y,inset)=>Array.from({length:73},(_,i)=>edge(angle(i/72),y,inset))
  function course(material,y,height,inset){
    b.solid(material,arc(0,inset).map(([x,,z])=>[x,-z]),height,0,y,0,horizontal)
  }
  function border(material,y,height,inside,outside,from=0,to=1,count=72){
    const points=[]
    for(let i=0;i<=count;i++){
      const a=angle(from+(to-from)*i/count)
      const [x,,z]=edge(a,0,outside)
      points.push([x,-z])
    }
    for(let i=count;i>=0;i--){
      const a=angle(from+(to-from)*i/count)
      const [x,,z]=edge(a,0,inside)
      points.push([x,-z])
    }
    b.solid(material,points,height,0,y,0,horizontal)
  }

  // Corbelled apron, brass drip edge and a swept stone cornice.
  course(m.stone,-.527,.115,.214)
  course(m.brass,-.412,.047,.174)
  course(m.ash,-.365,.196,.099)
  course(m.chalk,-.169,.101,.018)
  course(m.gold,-.068,.033,0)
  course(slate,-.035,.021,.004)
  for(let j=1;j<12;j++){
    const a=angle(j/12)
    const [x,,z]=edge(a,0,.276)
    b.local(x,0,z,normal(a))
    b.box(m.ash,0,-.581,0,.292,.302,.286)
    b.box(m.brass,0,-.733,0,.318,.071,.313)
    b.ball(m.chalk,0,-.795,0,.133,.167,.133,8)
    b.rod(m.copper,[0,-.502,-.012],[0,-.907,-.426],.071,.041)
  }
  b.local()

  // Flush fan of limestone, framed by two inlaid lapis and brass bands.
  course(marble,-.014,.01,.781)
  for(const [inside,outside,f] of [[.781,.746,m.gold],[.746,.69,slate],[.69,.671,m.gold],
    [.671,.471,m.blue],[.471,.445,m.gold],[.445,.389,slate],[.389,.368,m.gold]]){
    border(f,-.014,.011,inside,outside)
  }
  for(let i=0;i<36;i++){
    border(i%3===0?m.chalk:m.ash,-.014,.014,.368,.006,(i+.009)/36,(i+.991)/36,2)
    const a=angle((i+.5)/36)
    b.box(i%3===0?m.pearl:m.gold,...edge(a,-.002,.572),.082,.004,.082,[0,normal(a)+pi/4,0])
    if(i%3===0)continue
    b.box(m.brass,...edge(angle(i/36),-.002,.572),.025,.004,.128,[0,normal(angle(i/36)),0])
  }
  // A sixteen-point wind rose sits wholly beneath the walking plane.
  const center=1.286
  for(const [rad,y,f] of [[.884,-.003,slate],[.854,-.0025,m.brass],[.832,-.002,m.chalk],
    [.763,-.0015,m.gold],[.74,-.001,m.blue]]){
    b.drum(f,0,y-.007,center,rad,.014,rad,64)
  }
  for(let i=0;i<16;i++){
    const a=tau*i/16
    const ray=(radius,d=0)=>[radius*sin(a+d),-center-radius*cos(a+d)]
    for(const s of [-1,1]){
      b.solid(s===1?m.gold:m.pearl,[ray(.135),ray(.239,.178*s),ray(i%2?.504:.717)],.005,0,-.005,0,horizontal)
    }
  }
  b.drum(m.brass,0,-.005,center,.132,.01,.132,24)

  // The true ellipse normal keeps every turned baluster on the curved sill.
  for(const [mat,y,h,w] of [[m.ash,0,.106,.285],[m.brass,.106,.024,.293],
    [m.chalk,.13,.052,.319],[m.ash,.934,.066,.249],[m.chalk,1,.081,.282],[m.brass,1.081,.027,.294]]){
    border(mat,y,h,.145+w/2,.145-w/2)
  }
  b.line(m.gold,arc(1.122,.145),.047,72,9)
  b.line(m.gold,arc(.965,.273),.012,72,5)
  const spindle=new T.LatheGeometry([
    [.082,0],[.082,.059],[.061,.081],[.086,.146],[.097,.201],[.074,.279],
    [.041,.36],[.034,.482],[.053,.594],[.077,.659],[.067,.71],[.09,.757]
  ].map(([x,y])=>new T.Vector2(x,y)),10)
  for(let i=0;i<=30;i++){
    const a=angle(.028+.944*i/30)
    const [x,,z]=edge(a,0,.145)
    b.local(x,0,z,normal(a))
    if(i%6){
      b.put(i%3===0?marble:m.chalk,spindle,0,.18,0)
      for(const [height,radius] of [[.278,.079],[.793,.068]])
        b.drum(m.brass,0,height,0,radius,.028,radius,10)
      continue
    }
    b.box(m.ash,0,.626,0,.316,1.07,.311)
    for(const [y,h,w,f] of [[.195,.123,.393,m.chalk],[.277,.047,.353,m.brass],[.979,.067,.366,m.brass],
      [1.103,.142,.415,m.chalk],[1.193,.041,.391,m.gold]]){
      b.box(f,0,y,0,w,h,w)
    }
    for(const side of [-1,1]){
      b.box(m.gold,0,.627,side*.163,.217,.217,.023,[0,0,pi/4])
      b.box(m.blue,0,.627,side*.177,.172,.172,.026,[0,0,pi/4])
      b.ball(m.pearl,0,.627,side*.197,.064,.064,.033,8)
    }
    b.drum(m.brass,0,1.249,0,.125,.091,.076,10)
    b.ball(m.gold,0,1.36,0,.096,.121,.096,10)
  }
  b.local()

  const garden=climbers()
  const moss=[0x265441,0x79a345,0x49772b,0xaabb42,0x638722]
  const blooms=[0xee5f75,0xffaf80,0xffda85,0xfff0da,0xe74571]
  const lilacs=[0xe6cbff,0xbe98ff,0x9751cd,0x6a36ab]
  const pick=arr=>arr[Math.floor(r()*arr.length)]
  // Window boxes sit on the outer faces only. Each cascade is shorter near
  // the wall returns, leaving the opening and interior rail free of foliage.
  for(let j=0;j<5;j++){
    const t=.028+.944*(j+.5)/5,span=.064
    border(m.copper,.42,.246,-.003,-.236,t-span,t+span,12)
    border(m.gold,.64,.059,.007,-.258,t-span,t+span,12)
    border(m.brass,.393,.059,-.008,-.23,t-span,t+span,12)
    fillBox(b,1.39,.213,(u,v)=>edge(angle(t+span*(u*2-1)*.979),.701,-.021-.213*v))
    for(const q of [-1,0,1]){
      const a=angle(t+span*.84*q)
      b.line(m.brass,[edge(a,.187,.054),edge(a,.257,-.113),edge(a,.415,-.193)],.03,6,5)
    }
    for(let k=0;k<16;k++){
      const a=angle(t+span*((k+.5)/8-1))
      const y=.711+r()*.105
      const colour=blooms[(j+(k>10?1:0))%blooms.length]
      const lavender=(k+2*j)%7<3
      for(let n=0;n<3;n++){
        const height=.19+.27*r()+.12*sin(k*.54+j),angle=a+(r()-.5)*.078
        const stem=t=>edge(angle+.019*t,y-.1+t*height,-.132+.066*sin(3*t+k))
        b.rod(m.oak,stem(0),stem(.5),.009,.006,5)
        b.rod(m.oak,stem(.5),stem(1),.006,.004,5)
        for(let i=0;i<7;i++){
          const angle=k*1.113+n*2.67+i*2.39996
          const l=(.073+r()*.116)*(1-.045*i)
          garden.leaf(...stem(.06+i*.128),angle,l,.117*r()-.025,l*.32,pick(moss),i===6?'rose':undefined)
        }
        if(n===0||r()<.32){
          garden.rose(...stem(1),tau*r(),.058+r()*.055,r()<.21?pick(blooms):colour)
        }else if(n===1&&k%3!==1){
          // Speckled spires of purple sage stand above each drift of roses.
          const tip=stem(1),rise=.106+.127*r()
          const at=t=>[tip[0]+.032*t*sin(k),tip[1]+rise*t,tip[2]+.032*t*cos(k)]
          b.rod(m.oak,tip,at(1),.003,.0013,4)
          for(let q=0;q<19;q++){
            const f=q/19,s=.043-.022*f
            garden.petal(...at(f),q*2.4,s,s*.48,s*.83,lilacs[Math.floor(3*(1-f))])
          }
        }
      }
      const drop=.245+r()**2*1.19
      const trail=u=>edge(a+sin(5*u+k)*.018,y-drop*u,-.254-.074*sin(u*3.14)-.035*cos(6*u+k))
      b.line(m.oak,Array.from({length:8},(_,i)=>trail(i/7)),.004,9,3)
      if(lavender){
        garden.raceme(trail,k,Math.round(17+drop*25),lilacs)
      }else for(let n=0;n<21;n++){
        const f=n/21,l=(.115+.067*r())*(1-.53*f)
        garden.leaf(...trail(f),a+(n%2?1:-1)*(1.24+.28*sin(n)),l,-l*(.41+.65*f),
          l*.535,pick(moss),'ivy')
      }
    }
  }
  garden.end(b)
  b.end()
  return terrace
}
