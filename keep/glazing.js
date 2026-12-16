import * as T from 'three'
import {bench,group,grid,m,half,pi,sin,cos,seed} from './studio.js'

// Each bay faces local +Z. The hall side of the reveal is z=0,
// the exterior face is z=depth. Only one sheet of glass spans the opening.
const clear=new T.MeshStandardMaterial({
  name:'Pale blown glass',color:0x95cadd,roughness:.13,metalness:.09,
  transparent:true,opacity:.126,depthWrite:false,side:T.DoubleSide
})
const cobalt=new T.MeshStandardMaterial({
  name:'Cobalt petals',color:0x203b83,roughness:.23,metalness:.21,
  emissive:0x15379d,emissiveIntensity:.56
})
const sides=[-1,1]
const deck=7.045

// Pointed arch with a vertical tangent where the carved springer meets the jamb.
function lancet(b,depth,x,r,bottom,top,apex,rise,door=false){
  const spring=apex-rise
  const arch=(s,t,z,offset=0)=>[
    x+s*(r+offset)*(1-t*t),
    spring+(rise+offset)*t*(1.42-.42*t),z
  ]
  const arc=(s,z,offset)=>[0,.18,.36,.54,.72,.88,1].map(t=>arch(s,t,z,offset))
  const archTop=[[x-r,top],[x+r,top]]
  for(const s of [1,-1])for(let i=0;i<12;i++){
    archTop.push(arch(s,s>0?i/12:1-i/12,0).slice(0,2))
  }
  b.solid(m.oak,archTop,depth+.032,0,0,-.016)

  // Matching mouldings on the two faces, and a smaller fillet in the reveal.
  for(const s of sides){
    for(const face of sides){
      const z=face<0?-.026:depth+.026
      b.line(m.ebony,arc(s,z,.022),.044,14,7)
      b.line(m.gold,arc(s,z+face*.038,.018),.012,14)
      b.line(m.brass,arc(s,z+face*.017,.082),.011,14)
      b.box(m.ebony,x+s*(r+.022),(bottom+spring)/2,z,.088,spring-bottom,.088)
      b.box(m.gold,x+s*(r+.018),(bottom+spring)/2,z+face*.044,.018,spring-bottom,.016)
      b.box(m.brass,x+s*(r+.029),spring,z,.123,.064,.156)
      b.box(m.gold,x+s*(r+.029),spring+.027,z,.129,.018,.164)
      b.box(m.brass,x+s*(r+.029),bottom+.087,z,.118,.17,.146)
      b.box(m.gold,x+s*(r+.029),bottom+.169,z,.12,.023,.152)
    }
    b.line(m.brass,arc(s,.34*depth,0),.014,14)
    b.box(m.brass,x+s*r,(bottom+spring)/2,.34*depth,.022,spring-bottom,.027)
  }
  for(const face of sides){
    const z=face<0?-.052:depth+.052
    b.box(m.gold,x,apex+.049,z,.093,.093,.046,[0,0,pi/4])
    b.box(m.blue,x,apex+.049,z+face*.021,.064,.064,.02,[0,0,pi/4])
    b.ball(m.light,x,apex+.049,z+face*.031,.023,.029,.014,7)
  }
  if(door)return

  const pane=depth*.75
  b.put(clear,grid(1,1,(u,v)=>[x+(2*u-1)*r,bottom+(top-bottom)*v,pane]))
  // Cobalt edging and a gilt border leave eye-level sightlines clear.
  for(const s of sides){
    const w=r*.087
    b.box(cobalt,x+s*(r-w*.57),(bottom+spring)/2,pane,w+.014,spring-bottom,.014)
    b.box(m.gold,x+s*(r-w),(bottom+spring)/2,pane,.015,spring-bottom,.031)
    b.line(cobalt,arc(s,pane,-w*.5),w*.55,14,6)
    b.line(m.gold,arc(s,pane,-w),.011,14)
  }
  // Small hanging rose in the crown. The bronze branches follow the same
  // spring line on both the large clock windows and the narrow sidelights.
  const cy=spring+.235*rise,rad=r*.267
  b.ring(m.brass,x,cy,pane,rad,.019,undefined,24)
  b.ring(m.gold,x,cy,pane,rad*.91,.009,undefined,24)
  b.drum(cobalt,x,cy,pane,rad*.89,.015,rad*.89,24,[half,0,0])
  for(let i=0;i<6;i++){
    const a=i*pi/3
    b.ball(i%2?m.lamp:m.jewel,x+sin(a)*rad*.51,cy+cos(a)*rad*.51,pane,
      rad*.135,rad*.301,.013,6,[0,0,-a])
  }
  b.ball(m.light,x,cy,pane,rad*.159,rad*.159,.018,8)
  b.rod(m.gold,[x,cy+rad,pane],[x,apex-.02,pane],.01)
  for(const s of sides){
    const at=(u,v)=>[x+s*u*r,spring+v*rise,pane]
    b.line(m.brass,[at(.925,-.41),at(.761,-.158),at(.569,.067),
      at(.387,.144),[x+s*rad,cy,pane]],.014,10)
    b.line(m.gold,[at(.574,.067),at(.488,.273),at(.523,.505),at(.589,.636)],.011,9)
    b.ball(m.lamp,...at(.56,.061),r*.061,r*.106,.023,7)
  }
  b.box(m.brass,x,bottom+.129,pane,2*r,.032,.041)
  b.box(m.gold,x,bottom+.152,pane,2*r,.011,.045)
}

function jamb(b,x,width,base,top,depth){
  b.box(m.oak,x,(base+top)/2,depth/2,width,top-base,depth+.041)
  for(const face of sides){
    const z=face<0?-.027:depth+.027
    b.box(m.oak,x,(base+top)/2,z,width+.063,top-base,.081)
    b.box(m.brass,x,(base+top)/2,z+face*.045,.018,top-base,.018)
    b.box(m.chalk,x,base+.068,z,width+.069,.129,.143)
    b.box(m.brass,x,base+.135,z,width+.079,.033,.152)
  }
}

function sill(b,x,width,y,depth){
  b.box(m.ash,x,y-.048,depth/2,width,.096,depth+.159)
  b.box(m.chalk,x,y-.022,depth/2,width+.046,.043,depth+.233)
  b.box(m.brass,x,y-.051,depth/2,width+.021,.015,depth+.204)
}

// Level with the hall and the actual deck outside the opening.
function threshold(b,width,run,y){
  b.box(m.ash,0,y-.0593,run/2,width,.12,run)
  for(const s of sides){
    const inset=width*.5-.118
    b.box(m.brass,s*inset,y+.0005,run/2,.027,.003,run)
    b.box(m.gold,s*(inset-.033),y+.0005,run/2,.009,.003,run)
    b.box(m.brass,0,y+.0005,run/2+s*(run/2-.105),2*inset-.082,.003,.023)
    const n=Math.ceil((run-.219)/.15)
    for(let j=0;j<n;j++){
      b.box(m.blue,s*(inset-.084),y+.0005,.11+(run-.22)*(j+.5)/n,.046,.003,.046,[0,pi/4,0])
    }
  }
}

function casement(b,base,top,door,inset=0){
  const depth=4.837-4.28-inset
  for(const s of sides)jamb(b,s*.582,.102,base,top,depth)
  if(door)threshold(b,1.062,.72,base)
  else sill(b,0,1.357,base+.073,depth)
  lancet(b,depth,0,.531,base+(door?0:.073),top,top-.149,door?.563:.703,door)
  b.box(m.ash,0,top-.015,depth/2,1.36,.076,depth+.161)
  b.box(m.gold,0,top-.048,depth/2,1.31,.017,depth+.175)
}

// The eastern library is lit by cross windows set deep into the masonry.
// The jamb stones and the two swept springing arcs meet at one keystone.
function libraryWindow(b,key){
  const random=seed(key),depth=.557,base=10.22,top=12.18
  const sill=base+.091,spring=11.393,r=.546,rise=.616,pane=.138
  const span=Math.acos(.141/(r+.141))
  const arc=(s,t,offset=0)=>[
    s*((r+.141+offset)*cos(t*span)-.141*(1+offset/(r+.141))),
    spring+(rise+offset)*sin(t*span)/sin(span)
  ]
  const backing=[[-.624,top+.014],[.624,top+.014],[.624,spring]]
  for(let i=0;i<=32;i++)backing.push(arc(i<=16?1:-1,1-Math.abs(i-16)/16,.052))
  backing.push([-.624,spring])
  b.solid(m.stone,backing,depth+.013)
  function block(outline,projection=.047){
    const face=projection+.011*random()
    const stone=new T.ExtrudeGeometry(new T.Shape(outline.map(p=>new T.Vector2(...p))),{
      depth:depth+2*face,bevelEnabled:true,bevelSegments:1,bevelThickness:.009,
      bevelSize:.005+.004*random()
    })
    const shade=new T.Color([0xddcdb4,0xd1bea3,0xbaa998,0xb5a691,0xc8bfab][Math.floor(random()*5)])
    const color=[]
    for(let i=0;i<stone.attributes.position.count;i++){
      const k=(.93+.091*random())*(Math.abs(stone.attributes.normal.getZ(i))>.97?1:.88)
      color.push(shade.r*k,shade.g*k,shade.b*k)
    }
    stone.setAttribute('color',new T.Float32BufferAttribute(color,3))
    b.put(m.ashlar,stone,0,0,-face)
  }
  for(const s of sides){
    b.box(m.stone,s*(r+.068),(sill+spring)/2,depth/2,.082,spring-sill,depth+.019)
    let y=sill
    for(let j=0;j<5;j++){
      const upper=j===4?spring:sill+(j+1)*(spring-sill)/5+.044*(random()-.5)
      const out=.655+.033*random()
      block([[s*r,y+.011],[s*out,y+.011],[s*out,upper-.012],[s*r,upper-.012]])
      y=upper
    }
    b.box(m.ash,s*.596,spring-.018,depth/2,.213,.056,depth+.157)
    b.box(m.stone,s*.602,spring-.051,depth/2,.178,.021,depth+.131)
    for(let j=0;j<5;j++){
      const a=j*.18+.011,c=a+.164
      block([arc(s,a),arc(s,(a+c)/2),arc(s,c),arc(s,c,.158),
        arc(s,(a+c)/2,.158),arc(s,a,.158)])
    }
    for(const z of [-.048,depth+.048]){
      b.line(m.ash,Array.from({length:15},(_,i)=>[...arc(s,i/14,.023),z]),.019,17,6)
      b.box(m.ash,s*(r+.02),(sill+spring)/2,z,.033,spring-sill,.045)
    }
    // Deep, dark oak frame with the iron glazing bead on both faces.
    b.box(m.ebony,s*(r-.016),(sill+spring)/2,pane,.044,spring-sill,.078)
    for(const [offset,f,z,w] of [[-.014,m.ebony,pane,.029],[-.035,m.steel,pane-.019,.011]]){
      b.line(f,Array.from({length:15},(_,i)=>[...arc(s,i/14,offset),z]),w,18,7)
    }
  }
  block([arc(-1,.914),arc(-1,1),arc(1,.914),arc(1,.914,.178),arc(-1,.914,.178)],.084)
  block([[-.713,base+.013],[.713,base+.013],[.692,sill-.008],[-.692,sill-.008]],.108)
  b.box(m.stone,0,base+.009,depth/2,1.365,.039,depth+.147)
  const cross=spring-.116
  b.box(m.ebony,0,sill+.014,pane,2*r,.039,.076)
  b.box(m.ebony,0,cross,pane,2*r,.044,.063)
  b.box(m.ebony,0,(sill+spring+rise)/2,pane,.046,spring+rise-sill,.069)
  for(const s of sides){
    b.box(m.steel,0,cross,pane+s*.032,2*r,.013,.006)
    b.box(m.steel,0,(sill+spring+rise)/2,pane+s*.036,.012,spring+rise-sill,.006)
    for(const upper of [false,true]){
      b.put(clear,grid(16,1,(u,v)=>{
        const [x,y]=arc(s,s===1?1-u:u)
        return [x,upper?cross+(y-cross)*v:sill+(cross-sill)*v,pane]
      }))
    }
  }
}

function clockBay(b,front,drop){
  const depth=(front?4.145:4.055)-3.12,top=9.94
  for(const s of sides){
    jamb(b,s*1.493,.154,deck,top,depth)
    jamb(b,s*.743,.126,deck,top,depth)
    const x=s*1.111
    b.box(m.ash,x,deck+.108,depth/2,.61,.216,depth)
    sill(b,x,.682,deck+.242,depth)
    lancet(b,depth,x,.305,deck+.242,top,9.701-drop,.573)
  }
  if(front){
    threshold(b,1.36,1.08,deck)
  }else{
    b.box(m.ash,0,deck+.108,depth/2,1.36,.216,depth)
    sill(b,0,1.401,deck+.242,depth)
  }
  lancet(b,depth,0,.68,deck+(front?0:.242),top,9.795-drop,.852,front)
}

export function glazing(parent,clockBayDrop=0,landingInset=0){
  const windows=group(parent,'Hall lancets and balcony arch')
  const b=bench(windows)
  for(const s of sides){
    for(const z of [-2.28,0,2.28]){
      // Recess the whole reveal behind the stair well. The glass,
      // archivolt and sill still meet the original exterior stonework.
      const inset=s>0&&z<0?landingInset:0
      b.local(s*(4.28+inset),0,z,s*half)
      const lowerDoor=z===0,upperDoor=z===0&&s<0
      casement(b,lowerDoor?deck:7.36,9.48,lowerDoor,inset)
      if(inset)b.local(s*4.28,0,z,s*half)
      if(s>0)libraryWindow(b,Math.round(7130+z*100))
      else casement(b,upperDoor?10.045:10.22,12.18,upperDoor)
    }
    b.local(1.78,0,s*3.12,s>0?0:pi)
    clockBay(b,s>0,s>0?clockBayDrop:0)
  }
  b.end()
  for(const part of windows.children){
    if(part.material===clear)part.castShadow=part.receiveShadow=false
  }
  return windows
}
