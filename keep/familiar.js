import * as T from 'three'
import {bench,grid,group,seed,vec,sin,cos,pi,tau} from './studio.js'
import {groom} from './groom.js'
import {material} from './finishes.js'

const {abs,max}=Math,{smoothstep}=T.MathUtils
const sides=[-1,1]
const copper=new T.Color(0xd99256),rust=new T.Color(0x8c411d),cream=new T.Color(0xffe6c8)
const soot=new T.MeshStandardMaterial({name:'Sepia',color:0x331724,roughness:.88})
const whisker=new T.MeshStandardMaterial({name:'Whiskers',color:0xffeed6,roughness:.84})
const rose=new T.MeshStandardMaterial({name:'Velvet nose',color:0xc26457,roughness:.87})
const eyePaint=new T.MeshBasicMaterial({name:'Jade eyes',vertexColors:true})

// Several lengths of softly bent fibres, combed along V and repeating in
// both directions. The larger markings are independent of this fine grain.
const fibres=material('Combed marmalade fur',512,null,.115,(u,v,fleck)=>{
  const x=tau*u,y=tau*v
  const strand=x+.029*cos(y+2*x)+.011*sin(4*y+3*x)+.007*cos(7*y+12*x)
  const fine=sin(101*strand+2*cos(5*y+7*x))+sin(69*strand+sin(3*y+4*x))
  const middle=cos(39*strand+sin(3*y+2*x))+sin(24*strand+cos(2*y+4*x))
  const guard=sin(183*strand+sin(7*y+3*x)*2+sin(23*x+9*y))
  const light=212+14*fine+11*middle+17*guard+9*cos(13*x+sin(2*y))+42*fleck
  return [light+6,light,light-5,.47*fine+.15*middle+.22*guard+.17*fleck,231-7*fine]
})
const coat=new T.MeshStandardMaterial({name:'Marmalade tabby',...fibres,vertexColors:true,
  side:T.DoubleSide,roughness:.96})
const colour=(stripe,white=0)=>copper.clone().lerp(rust,stripe).lerp(cream,white)

const brush=(b,rng)=>groom(b,rng,coat,cream)

// Ellipsoid section, from front to back, with an underside seam.
const arc=v=>pi*(.002+.996*v)
function nap(parent,rng){
  const ribs=group(parent,'A slow purr')
  const b=bench(ribs),fur=brush(b,rng)
  // The spine rolls from the raised haunch around to the forequarters.
  // Pinch the belly against the cushion, blending the flank into the back.
  fur(66,58,(u,v)=>{
    const a=(u-.5)*tau,t=arc(v),r=sin(t)**.81
    const flank=r*sin(a),lift=r*cos(a)
    // Curl back beneath the cheek. Keep the low belly full beside the
    // tail, but leave the ear a pocket even at the top of a breath.
    const front=cos(t),curl=smoothstep(front,0,1)
    const y=.081+.104*lift+.012*r-.034*max(0,flank)*v-.028*curl
    return [-.042+(.073-.067*curl)*front**2+.107*flank,y,
      .019+.137*front-.064*smoothstep(front,-.35,.76)*smoothstep(y,.024,.116)]
  },(u,v,x,y,z)=>{
    const a=tau*(u-.5)
    const stripe=cos(40*v+1.24*cos(3*a+2*v)+.51*cos(8*a+4*v)+.22*sin(11*a-42*v))
    const band=.58+.36*sin(6*a+17*v)**2
    return colour(band*smoothstep(stripe,.12,.92)+.13*abs(sin(a)),
      .12+.28*smoothstep(z,.086,.161)+.082*cos(8*a+9*v))
  },4700,.011,2.31)
  fur(36,30,(u,v)=>{
    const a=(u-.5)*tau,t=arc(v),r=sin(t)
    return [.052+.088*r*sin(a),.085+.081*r*cos(a),-.024+.094*cos(t)]
  },(u,v)=>colour(smoothstep(cos(27*v+sin(15*u)),.22,.98)*.64,.14),1280,.01,1.41)
  // The ruff tucks the lower jaw into the chest, above the wrists.
  fur(32,24,(u,v)=>{
    const a=(u-.5)*tau,t=arc(v),r=sin(t)
    return [.039+.077*r*sin(a),.066+.059*r*cos(a),.04+.062*cos(t)]
  },(u,v,x,y,z)=>colour(.13,smoothstep(z,.039,.135)),720,.012)
  b.end()
  return ribs
}

function pawsAndTail(parent,rng){
  const b=bench(parent),fur=brush(b,rng)
  // Two forelegs, cuffs and individually rounded toes resting on the welt.
  for(const s of sides){
    const x=.043+.03*s,z=.144-.012*s
    fur(18,18,(u,v)=>{
      const a=(u-.5)*tau,t=arc(v)
      return [x+.019*v+.028*sin(t)*sin(a),.031+.028*sin(t)*cos(a)+.042*v,z-.071+.088*cos(t)]
    },(u,v)=>colour(.71*smoothstep(cos(20*v),.12,1),1-smoothstep(v,.26,.34)),130,.006)
    fur(20,16,(u,v)=>{
      const a=(u-.5)*tau,t=arc(v),r=sin(t)**.79
      return [x+.031*r*sin(a),.024+.023*r*cos(a),z+.034*cos(t)]
    },()=>colour(.17,.62),170,.006)
    for(let i=-1;i<=1;i++){
      fur(12,9,(u,v)=>{
        const a=(u-.5)*tau,t=arc(v)
        return [x+.017*i+.013*sin(t)*sin(a),.019+.016*sin(t)*cos(a),z+.02-.002*i*i+.017*cos(t)]
      },()=>colour(.12,.74),38,.004)
    }
  }
  const curl=new T.CatmullRomCurve3([
    [.032,.09,-.06],[-.074,.077,-.077],[-.138,.057,-.015],[-.127,.036,.104],
    [-.088,.028,.14],[-.064,.027,.163],[-.019,.025,.171]
  ].map(p=>vec(...p)))
  const frames=curl.computeFrenetFrames(52,false)
  fur(19,52,(u,v)=>{
    const i=Math.round(v*52),a=tau*u,w=(.031-.009*v)*Math.sqrt(1-.999*smoothstep(v,.926,1)**2)
    return curl.getPointAt(v).addScaledVector(frames.normals[i],w*cos(a))
      .addScaledVector(frames.binormals[i],w*sin(a)).toArray()
  },(u,v)=>colour(.86*smoothstep(cos(44*v+.45*sin(2*tau*u)),.02,.7),.08+.42*smoothstep(v,.54,1)*(1-smoothstep(cos(44*v),-.37,.4))),2080,.009,1.63)
  b.end()
}

function ear(parent,side,rng){
  const pinna=group(parent,'Listening ear',side*.046,.031,-.012)
  const b=bench(pinna),fur=brush(b,rng)
  // Fold the ear around a hollow, with a russet edge and a soft pink inside.
  const lining=new T.Color(0xe78b78)
  fur(30,18,(u,v)=>{
    const a=u*tau,w=(1-.999*v)**.643,c=cos(a),s=-sin(a)
    return [side*.029*v+.037*c*w,.057*v-.003*c*side,
      .017*w*s+.027*w*c*c-.01*v]
  },(u,v)=>-sin(tau*u)>.58&&v<.815&&v>.146?
    lining.clone().multiplyScalar(.27+.62*v):colour(.38*smoothstep(v,.63,.95),.16),475,.0085)
  for(let j=0;j<13;j++){
    const t=rng(),x=side*(.011+.013*t)
    b.rod(whisker,[x,.011,.016],[x-side*(.01+.01*rng()),.024+.016*rng(),.017],.00063,.00008,3)
  }
  b.end()
  return pinna
}

function iris(head,side){
  const eye=group(head,'Jade eye',side*.031,.007,.0625)
  eye.rotation.set(-.11,side*.36,side*.19)
  const b=bench(eye)
  const colours=[],amber=new T.Color(0xc49651),green=new T.Color(0x8aa770)
  const lid=new T.Color(0x341b19),black=new T.Color(0x161114)
  const g=grid(44,21,(u,v)=>{
    const x=(u*2-1)*.999,h=Math.pow(1-x*x,.77),y=h*(2*v-1)
    const r=Math.hypot(x,y*.67),a=Math.atan2(y,x)
    const tint=green.clone().lerp(amber,.4+.25*sin(a*41)+.16*sin(a*73))
      .multiplyScalar(.39-.32*y+.093*cos(40*r))
      .lerp(black,1-smoothstep(Math.hypot(x*2.55,y*.84),.78,.84))
      .lerp(lid,max(smoothstep(Math.abs(v-.5),.39,.47),smoothstep(abs(x),.73,1)))
    tint.toArray(colours,colours.length)
    return [.0165*x,.0094*y,.003+.0048*(1-r*r)]
  })
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  b.put(eyePaint,g)
  b.ball(whisker,-.003,.003,.008,.00185,.00142,.00079,8)
  b.end()
  return eye
}

function face(parent,rng){
  const head=group(parent,'Marmalade',.05,.114,.137)
  const b=bench(head),fur=brush(b,rng)
  // Broader jowls taper into a rounded forehead. The tabby M, temples and
  // white blaze live on this same curved surface, beneath the guard hairs.
  fur(72,56,(u,v)=>{
    const a=(u-.5)*tau,t=arc(v),r=sin(t)
    const x=.078*r*sin(a)*(1-.041*cos(a)),y=.066*r*cos(a)
    const snout=Math.exp(-((x/.023)**2+((y+.011)/.023)**2))
    return [x,y,.07*cos(t)+.013*snout*smoothstep(cos(t),.4,.81)]
  },(u,v,x,y,z)=>{
    const mark=abs(x)+.002*cos(106*y)+.0015*sin(247*y+132*x)
    const brow=max(smoothstep(cos(317*mark+.98*cos(y*89)+y*42),.02,.98)*smoothstep(y,.009,.039),
      smoothstep(cos(225*y+73*z),.06,.84)*smoothstep(abs(x),.036,.069))
    const white=max(1-smoothstep(y,-.049,-.022),
      (1-smoothstep(abs(x),.003,.023))*(1-smoothstep(y,-.016,.031))*smoothstep(z,.041,.06))
    return colour(.83*brow,.12+.61*white+.29*Math.exp(-(((abs(x)-.031)/.023)**2+((y-.009)/.018)**2)))
  },3880,.0064,1.83)
  b.ball(whisker,0,-.039,.057,.021,.013,.017,14)
  for(const s of sides){
    fur(22,16,(u,v)=>{
      const a=(u-.5)*tau,t=arc(v),r=sin(t)
      return [.014*s+.023*r*sin(a),-.026+.015*r*cos(a),.063+.019*cos(t)]
    },(u,v)=>colour(.09,.71+.27*v),260,.004)
    b.line(soot,[[.016*s,.007,.069],[.03*s,.006,.065],[.044*s,.01,.058],[.05*s,.013,.052]],.00115,10,5)
    b.line(soot,[[0,-.021,.082],[0,-.033,.078],[.012*s,-.038,.075]],.00073,9,5)
    for(let k=0;k<7;k++){
      const y=-.018-.0026*k,x=.021+.003*(k%3)
      b.ball(soot,s*x,y,.0805,.00077,.00072,.00063,6)
      b.line(whisker,[[s*x,y,.08],[s*.049,y+.005,.091],[s*.081,y+.008-.003*k,.09],
        [s*(.103+.026*rng()),y+.013-.007*k,.076+.027*rng()]],.00028,11,3)
    }
    for(let k=0;k<3;k++)b.rod(whisker,[s*(.025+.006*k),.033,.056],[s*(.045+.011*k),.068-.006*k,.068],.00043,.00005,4)
  }
  b.put(rose,grid(22,12,(u,v)=>{
    const a=u*tau,w=.0115*Math.pow(1-.998*v,.61)
    return [w*cos(a),-.01-.014*v,.082+w*.41*sin(a)+.003*v]
  }))
  b.ball(rose,0,-.011,.082,.011,.004,.005,13)
  for(const s of sides)b.ball(soot,s*.0064,-.014,.0857,.0024,.0014,.00081,8,[0,0,s*.47])
  b.end()
  const ears=sides.map(s=>ear(head,s,rng)),eyes=sides.map(s=>iris(head,s))
  return {head,ears,eyes}
}

export function familiar(parent){
  const cat=group(parent,'The owner of the armchair',-3.71,.313,1.092,2.068)
  const rng=seed(80485)
  const ribs=nap(cat,rng)
  pawsAndTail(cat,rng)
  const {head,ears,eyes}=face(cat,rng)
  return t=>{
    const breath=sin(4*t+.17*sin(t))
    const awake=smoothstep(cos(t-.19),.51,.95)
    const blink=1-smoothstep(cos(3*t-1.94),.989,.999)
    ribs.scale.y=1+.016*breath
    head.position.y=.114+.03*awake+.0013*breath
    head.position.z=.137-.008*awake
    head.rotation.set(.115-.412*awake+.009*breath,-.18+.092*sin(t)*awake,-.072+.034*cos(t),'YXZ')
    for(let i=0;i<2;i++){
      const twitch=smoothstep(cos(2*t+i*3-.64),.965,.999)
      ears[i].rotation.z=sides[i]*(-.084-.116*twitch)
      ears[i].rotation.y=sides[i]*(.076+.174*twitch+.032*sin(t+2*i))
      eyes[i].scale.y=.008+.992*awake*blink
      eyes[i].position.z=.051+.0115*smoothstep(awake*blink,.034,.31)
    }
  }
}
