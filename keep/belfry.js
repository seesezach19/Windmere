import * as T from 'three'
import {bench,group,m,half,pi,tau,sin,cos,seed} from './studio.js'
import {flat,finish,foil,teal,star,bright,ice} from './enamel.js'
import {mahogany,walnut,parchment,swatch} from './timber.js'

const {abs,atan2,round,floor,hypot}=Math
const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
const ink=[27,21,29],sides=[-1,1],hub=1.428

// The numerals, tiny divisions and fired colour are all one pane. Use
// the same glass on either side so the chapter ring reads from outside.
function glass(){
  const face=swatch('Fired ultramarine and honey glass',768,768,(u,v,random)=>{
    const x=2*u-1,y=2*v-1,r=hypot(x,y),a=atan2(x,y)*12/tau
    const i=round(a),t=a-i,k=abs(t)
    const fleck=19*(random()-.5)+6*sin(88*x+7*sin(y*26))+6*sin(117*y+3*cos(x*43))
    if(r>.722){
      if(r>.981||abs(r-.91)<.006||abs(r-.75)<.004)return ink
      if(r>.909&&r<.974&&abs(5*a-round(5*a))<(k<.04?.1:.046))return ink
      if(r>.765&&r<.894){
        const word=hours[(12+i)%12],h=(r-.765)/.129
        const letter=t*5.2+word.length/2,j=floor(letter)
        if(j>=0&&j<word.length){
          const dx=abs(letter-j-.5)
          if(word[j]==='I'?dx<.125||h<.066||h>.93:
            abs(dx-.389*(word[j]==='V'?h:abs(2*h-1)))<.104)return ink
        }
      }
      const glow=fleck-31*k-262*(r-.836)**2
      return [256+glow,219+glow,151+glow]
    }
    const petal=.44+.25*cos(t*tau),lace=.53+.14*cos(t*tau*2)
    if(abs(r-petal)<.011||abs(r-lace)<.005||k<.009||abs(r-.374)<.006)return ink
    const f=28*cos(t*tau)+fleck+39*sin(9*r),dust=random()>.998?136:0
    if(r<.32+.095*cos(a*tau))return [253+f,155+f,41+f]
    if(r<petal)return [43+f,159+f,193+f]
    return [24+.35*f+dust,65+.61*f+dust,118+f+dust]
  })
  return finish('The sunrise dial',0x83643c,.12,.35,{map:face,emissive:0xfff6e4,emissiveMap:face,emissiveIntensity:1.36})
}

function rose(b){
  const pane=glass(),circle=new T.CircleGeometry(1.148,80)
  b.drum(m.steel,0,hub,0,1.209,.101,1.209,72,flat)
  for(const s of sides){
    b.put(pane,circle,0,hub,s*.055,s<0?[0,pi,0]:undefined)
    for(const [r,t,d] of [[1.194,.048,.051],[1.129,.021,.073],[.831,.016,.071]]){
      b.ring(foil,0,hub,s*d,r,t,undefined,64,5)
    }
    for(let i=0;i<12;i++){
      const a=i*pi/6+pi/12
      b.box(teal,1.193*sin(a),hub+1.193*cos(a),s*.099,.073,.073,.022,[0,0,pi/4-a])
      star(b,foil,.612*sin(a),hub+.612*cos(a),s*.07,.049,4)
    }
  }
  // A thick floating bronze sun stands proud of the leadwork.
  star(b,foil,0,hub,.082,.409,12)
  b.drum(teal,0,hub,.108,.169,.044,.157,32,flat)
  b.ring(foil,0,hub,.132,.151,.017,undefined,32,5)
  for(const side of sides){
    const x=side*1.57
    b.box(walnut,x,1.27,0,.13,2.54,.137)
    b.box(foil,x,1.27,.075,.017,2.52,.016)
    for(const y of [.416,1.43,2.17])b.box(m.brass,x,y,0,.192,.081,.199)
    for(const h of [-1,1]){
      b.line(m.steel,[[x,hub,0],[1.467*side,hub+.567*h,0],[1.12*side,hub+.791*h,0],
        [.861*side,hub+.832*h,0]],.041,13,6)
      b.ring(foil,1.345*side,hub+.241*h,0,.134,.016,undefined,18,5)
    }
    // Diaper glazing at either side of the clock leaves the view open.
    for(let j=0;j<3;j++){
      const y=.437+j*.557
      for(const s of sides)b.rod(m.steel,[side*1.623,y+(s+1)*.279,0],[side*1.853,y+(1-s)*.279,0],.013,.013,5)
      b.box(foil,1.738*side,y+.278,0,.064,.064,.055,[0,0,pi/4])
    }
  }
}

function hand(root,name,length,z){
  const arm=group(root,name,0,hub,z),b=bench(arm)
  b.solid(m.steel,[[0,length],[-.065,length-.134],[-.023,length-.142],[-.044,.038],[-.024,-.227],
    [.024,-.227],[.044,.038],[.023,length-.142],[.065,length-.134]],.022)
  b.box(foil,0,length*.39,.026,.014,length*.93,.011)
  b.ring(foil,0,-.195,.018,.061,.014,undefined,14,5)
  b.box(foil,0,length-.1,.027,.036,.036,.013,[0,0,pi/4])
  b.end()
  return arm
}

// Pitch radii use a common tooth spacing. A rim with a single open bore
// keeps the root of each tooth continuous at close range.
function gear(b,n,r,metal){
  const pitch=tau/n,tooth=2*r/n,rim=new T.Shape(),bore=new T.Path()
  for(let i=0;i<n;i++){
    for(const j of [-.35,-.15,.15,.35]){
      const a=pitch*(i+j),d=r+(abs(j)<.2?.85:-1.05)*tooth
      if(!i&&j===-.35)rim.moveTo(d*cos(a),d*sin(a))
      else rim.lineTo(d*cos(a),d*sin(a))
    }
  }
  rim.closePath()
  const R=r-tooth*2.22,h=tooth*1.28
  bore.absarc(0,0,R,0,tau,true)
  rim.holes.push(bore)
  b.put(metal,new T.ExtrudeGeometry(rim,{depth:h*2,bevelEnabled:false,curveSegments:14}),0,0,-h)
  b.ring(foil,0,0,h,R+tooth*.47,tooth*.184,undefined,n,4)
  for(let i=0;i<6;i++){
    const a=tau*i/6,at=(k,z)=>[k*sin(a),k*cos(a),z]
    b.rod(metal,[0,0,0],at(R+.012,0),h*.85,h*.55,6)
    b.rod(foil,at(.026,h*.8),at(R,h*.45),h*.193,h*.127,4)
  }
  b.drum(metal,0,0,0,h*2.33,h*3.17,h*2.19,12,flat)
  b.drum(foil,0,0,h*1.86,h*1.62,h*.71,h*1.62,8,flat)
}

function train(root,b){
  // Each pinion begins in the gap directly opposite its driving tooth.
  let x=-1.098,y=.986,rotation=0
  const wheels=[]
  const slopes=[-.968,.253,-.191,.84,1.272]
  for(let i=0;i<=slopes.length;i++){
    const n=i%2?18:36,r=n*.01177,z=.862
    const wheel=group(root,'Belfry wheel '+(i+1),x,y,z)
    const q=bench(wheel)
    gear(q,n,r,i%2?m.copper:m.brass)
    q.end()
    wheels.push({wheel,rotation,ratio:i%2?-2:1})
    b.rod(m.steel,[x,y,.25],[x,y,z+.092],.023,.023,10)
    b.drum(teal,x,y,z+.093,.031,.021,.026,8,flat)
    b.box(m.steel,x,y*.5,.294,.061,y,.083)
    b.box(foil,x,y*.5,.343,.013,y,.013)
    if(i===slopes.length)break
    const a=slopes[i],next=i%2?36:18
    rotation=a+pi+(n*(a-rotation)-pi)/next
    x+=.01177*(n+next)*cos(a)
    y+=.01177*(n+next)*sin(a)
  }
  return wheels
}

// Hollow bronze casting, turned back inside the flared sound bow.
function casting(b,x,y,z,k,n){
  const outline=[[.08,-.118],[.173,-.134],[.212,-.21],[.23,-.358],[.264,-.468],
    [.349,-.585],[.356,-.607],[.318,-.62],[.252,-.518],[.199,-.384],[.165,-.211],[0,-.192]]
  b.put(m.brass,new T.LatheGeometry(outline.reverse().map(([r,h])=>new T.Vector2(r*k,h*k)),n),x,y,z)
  for(const [r,h,t] of [[.213,-.22,.012],[.273,-.48,.012],[.352,-.59,.017]]){
    b.ring(foil,x,y+h*k,z,r*k,t*k,flat,n,5)
  }
  b.drum(teal,x,y-.093*k,z,.093*k,.13*k,.066*k,10)
}

function hourBell(root,b){
  const x=-.767,y=2.396,z=1.124
  const pivot=group(root,'The hour bell',x,y,z),bell=bench(pivot)
  b.box(walnut,0,2.545,z,2.89,.122,.162)
  b.box(foil,0,2.533,z+.083,2.89,.018,.013)
  b.box(m.steel,x,y+.067,z-.106,.145,.203,.135)
  b.rod(foil,[x,y,.655],[x,y,z+.139],.032,.032,10)
  bell.box(mahogany,0,0,0,.538,.113,.152)
  for(const s of sides)bell.box(foil,s*.199,0,0,.038,.13,.17)
  casting(bell,0,0,0,1,36)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    bell.local(.236*sin(a),-.346,.236*cos(a),a)
    star(bell,foil,0,0,0,.064,4)
  }
  bell.end()
  const tongue=group(pivot,'Swinging clapper',0,-.185,0),clapper=bench(tongue)
  clapper.drum(m.steel,0,-.242,0,.024,.495,.02,10)
  clapper.ball(m.copper,0,-.457,0,.073,.098,.073,12)
  clapper.drum(foil,0,-.552,0,.036,.075,.019,10)
  clapper.end()
  return {pivot,tongue}
}

function winding(root,b,wheels,pivot){
  // The driving belt lies just behind the bell. Its two straight runs
  // are tangent to matching brass drums on the hub and the yoke.
  const lo=wheels[0].wheel.position,hi=pivot.position,d=.691
  const angle=atan2(hi.y-lo.y,hi.x-lo.x)+half
  for(const p of [lo,hi]){
    b.drum(m.steel,p.x,p.y,d,.12,.041,.12,22,flat)
    b.ring(foil,p.x,p.y,d+.022,.119,.009,undefined,24,4)
  }
  for(const s of sides){
    const point=p=>[p.x+.12*s*cos(angle),p.y+.12*s*sin(angle),d]
    b.rod(walnut,point(lo),point(hi),.015,.015,5)
  }
  const {x,y}=wheels.at(-1).wheel.position
  const top=2.314,z=1.258
  b.box(m.steel,x,top+.081,1.125,.156,.19,.139)
  b.rod(m.brass,[x,y,.919],[x,y,1.154],.034,.034,9)
  b.rod(m.brass,[x,top,1.073],[x,top,1.294],.029,.029,9)
  for(const h of [top,y]){
    b.drum(teal,x,h,1.147,.116,.068,.116,18,flat)
    b.ring(foil,x,h,1.184,.117,.015,undefined,20,5)
  }
  b.ring(m.brass,x,top,z,.176,.022,undefined,24,5)
  for(const s of sides)b.rod(m.steel,[x+.118*s,top,1.145],[x+.118*s,y,1.145],.013,.013,6)
  return sides.map(s=>{
    const u=x+s*.176,length=1.361+s*.293
    const cable=group(root,'Weight cable',u,top,z),thread=bench(cable)
    thread.drum(m.steel,0,-.5,0,.009,1,.009,6)
    thread.end()
    const drop=group(root,'Fluted striking weight',u,top-length,z),w=bench(drop)
    w.drum(m.brass,0,-.125,0,.074,.248,.074,12)
    for(const h of [0,-.245])w.drum(foil,0,h,0,.082,.034,.082,12)
    for(let j=0;j<8;j++)w.drum(foil,.074*cos(j*pi/4),-.123,.074*sin(j*pi/4),.006,.222,.006,4)
    w.ball(foil,0,-.258,0,.071,.064,.071,8)
    w.end()
    return phase=>{
      cable.scale.y=length+s*.138*sin(phase)
      drop.position.y=top-cable.scale.y
    }
  })
}

function regulator(root,b){
  const z=1.342
  b.rod(m.steel,[0,hub,.117],[0,hub,z+.066],.049,.049,14)
  b.rod(m.brass,[0,hub,z-.128],[0,2.564,z-.128],.042,.048,10)
  b.drum(foil,0,hub,z+.067,.102,.046,.083,12,flat)
  b.ball(ice,0,hub,z+.094,.044,.044,.026)
  const arm=group(root,'Compensated gridiron pendulum',0,hub,z),p=bench(arm)
  for(let i=-2;i<=2;i++)p.drum(i%2?m.steel:foil,i*.022,-.545,0,.0076,1.084,.0076,6)
  for(const y of [-.146,-.72,-.881])p.box(foil,0,y,0,.14,.031,.049)
  p.ball(foil,0,-1.037,0,.196,.196,.068,18)
  p.drum(teal,0,-1.037,.054,.142,.038,.137,28,flat)
  star(p,foil,0,-1.037,.078,.124,8)
  p.ball(ice,0,-1.037,.092,.036,.036,.021)
  p.drum(foil,0,-1.218,0,.022,.054,.021,8)
  p.end()
  return arm
}

function cabinet(b,x,z,w,angle){
  b.local(x,0,z,angle)
  b.box(walnut,0,.295,0,w-.042,.482,.536)
  for(const y of [.05,.563]){
    b.box(mahogany,0,y,0,w,.069,.596)
    b.box(foil,0,y+.027,0,w+.012,.009,.607)
  }
  for(const s of sides){
    b.box(m.brass,s*(w/2-.043),.303,.267,.026,.453,.026)
    for(let j=0;j<3;j++){
      const u=s*(w-.127)*.25,y=.171+.137*j
      b.box(mahogany,u,y,.272,w*.5-.079,.121,.036)
      b.box(teal,u,y,.295,.136,.061,.011)
      b.ball(foil,u,y,.324,.032,.026,.027,6)
    }
  }
}
function workshop(root){
  const b=bench(group(root,'Bellfounder’s cabinet and escapement desk'))
  cabinet(b,.36,-1.56,1.366,0)
  // A scale of six little handbells, each with its own scarlet striker.
  for(const s of sides){
    b.drum(m.brass,s*.609,.962,-.104,.042,.748,.028,8)
    b.ball(bright,s*.609,1.368,-.104,.054,.092,.054)
  }
  b.box(walnut,0,1.269,-.104,1.284,.068,.093)
  b.box(foil,0,1.269,-.053,1.306,.014,.014)
  for(let j=0;j<6;j++){
    const x=-.469+j*.192,k=.294-j*.021
    b.drum(foil,x,1.163,-.104,.009,.178,.009,6)
    casting(b,x,1.087,-.104,k,12)
    b.ball(m.copper,x,1.087-.649*k,-.104,.018,.029,.018,6)
    b.box(j%2?teal:parchment,x,.631,.111,.168,.058,.275,[-.13,0,0])
    b.box(m.gold,x,.674,.096,.062,.012,.024)
  }
  cabinet(b,.54,1.58,1.213,pi)
  b.box(teal,0,.604,.031,.792,.009,.426)
  const rand=seed(8322)
  for(const s of sides){
    b.box(parchment,s*.101,.618,.044,.203,.018,.266,[0,0,.064*s])
    for(let j=0;j<9;j++){
      const length=.089+rand()*.068
      b.box(walnut,s*.106,.629,.139-.021*j,length,.002,.003,[0,0,.064*s])
    }
  }
  for(const [x,z,r] of [[-.391,.162,.065],[-.29,.054,.056],[-.368,-.012,.033],[-.253,-.064,.027]]){
    b.ring(foil,x,.62,z,r,.007,flat,14,4)
    for(let j=0;j<3;j++)b.rod(m.brass,[x,.62,z],[x+r*sin(j*tau/3),.62,z+r*cos(j*tau/3)],.006,.006,4)
  }
  b.drum(m.brass,.458,.619,-.089,.105,.044,.079,16)
  b.line(foil,[[.458,.63,-.089],[.512,.845,-.106],[.404,1.014,-.086],[.309,.949,-.052]],.013,15)
  b.drum(teal,.309,.902,-.052,.117,.109,.037,20)
  b.ring(foil,.309,.847,-.052,.117,.007,flat,20,5)
  b.ball(bright,.309,.853,-.052,.048,.062,.048)
  b.ring(m.brass,.347,.626,.144,.066,.008,flat,20,5)
  b.rod(walnut,[.407,.628,.167],[.556,.628,.224],.013,.022,8)
  b.end()
}

export function belfry(root){
  // Work in elevation, looking west. Positive depth faces the garden.
  const frame=group(root,'Belfry • rose window',-2.348,0,0,half)
  const dial=bench(frame),hands=[]
  rose(dial)
  for(const s of sides){
    const face=group(frame,'Chapter ring',0,0,0,s<0?pi:0)
    hands.push([hand(face,'Hours',.681,.157),hand(face,'Minutes',.965,.193)])
    dial.drum(foil,0,hub,s*.232,.073,.043,.073,16,flat)
  }
  dial.end()
  const mount=group(root,'The striking train',-2.348,0,0,half)
  const b=bench(mount)
  b.box(walnut,0,.083,.966,3.132,.124,1.16)
  b.box(m.brass,0,.14,.966,3.146,.031,1.168)
  b.box(teal,0,.083,1.547,3.115,.047,.016)
  for(const s of sides){
    const x=s*1.449
    b.box(walnut,x,1.335,1.124,.119,2.43,.122)
    b.box(foil,x,1.335,1.191,.023,2.43,.019)
    for(const y of [.225,.374,1.597,2.29,2.47])b.box(m.brass,x,y,1.124,.157,.059,.153)
    b.box(walnut,x,2.586,.563,.104,.101,1.174)
    b.line(foil,[[x,2.113,1.124],[x*.956,2.366,1.124],[x*.814,2.476,1.124]],.022,9)
  }
  const wheels=train(mount,b),pendulum=regulator(mount,b)
  const {pivot,tongue}=hourBell(mount,b)
  const weights=winding(mount,b,wheels,pivot)
  b.end()
  workshop(root)
  function pose(phase,path,seconds){
    // The hands keep time with the manor's sun clock. In an exported
    // phase-only loop the minute stays fixed while the escapement cycles.
    const minutes=604+(seconds??0)/60
    for(const [h,m] of hands){
      h.rotation.z=-tau*minutes/720
      m.rotation.z=-tau*minutes/60
    }
    const beat=6*phase
    pendulum.rotation.z=.282*sin(beat)
    const travel=phase-sin(beat*2)*.069
    for(const {wheel,rotation,ratio} of wheels)wheel.rotation.z=rotation+ratio*travel
    for(const weight of weights)weight(phase)
    const peal=.06+.39*(.5+.5*cos(phase))**4
    pivot.rotation.z=peal*sin(beat)
    tongue.rotation.z=-peal*.9*sin(beat+.986)
  }
  pose(0)
  return pose
}
