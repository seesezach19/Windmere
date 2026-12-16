import * as T from 'three'
import {bench,group,m,seed,sin,cos,tau,half,pi} from './studio.js'
import {masonry} from './courses.js'
import {walnut,mahogany} from './timber.js'
import {banner} from './rigging.js'
import {wood} from './finishes.js'
import {wicket} from './apple-deck.js'

// All dimensions are measured from the inner faces of the actual hull.
const X=4.36,Z=3.2,partition=-.42
const flat=[half,0,0]
const oak=[0x956443,0x85543a,0x9a684c,0x87553d,0x92603d].map(color=>
  new T.MeshStandardMaterial({name:'Waxed oak',color,...wood,roughness:.42}))

function parquet(b,y,random){
  b.local(0,y,0)
  b.box(walnut,0,-.021,0,X*2,.018,Z*2)
  // Staggered boards in the main hall, basket weave in the library.
  for(const [lo,hi] of [[-X,partition],[partition,X]]){
    const width=hi-lo,mid=(lo+hi)/2
    if(y>10&&lo===partition){
      // Alternating parquet staves in a traditional basket weave.
      for(let i=0;i<9;i++)for(let j=0;j<12;j++)for(let l=0;l<4;l++){
        const turn=(i+j)%2
        const dx=width/9,dz=2*Z/12,f=(l+.5)/4
        b.box(oak[Math.floor(random()*oak.length)],lo+dx*(i+(turn?.5:f)),-.008,-Z+dz*(j+(turn?f:.5)),
          (turn?dz:dx)*.25-.0014,.016,(turn?dx:dz)-.002,[0,turn*half,0])
      }
      continue
    }
    const n=Math.round(width/.149)
    for(let i=0;i<n;i++){
      let z=-Z
      while(z<Z){
        let end=z+(z===-Z?.44:1.04)+1.1*random()
        if(end>Z-.41)end=Z
        const timber=oak[Math.floor(random()*oak.length)]
        b.box(timber,lo+(i+.5)*width/n,-.008,(z+end)/2,width/n-.002,.016,end-z-.003)
        z=end
      }
    }
    for(const s of [-1,1]){
      for(const [off,d,mat] of [[.304,.07,m.ebony],[.358,.022,m.brass],[.432,.009,m.gold]]){
        b.box(mat,mid,.0004,s*(Z-off),width-2*off+d,.002,d)
        b.box(mat,mid+s*(width/2-off),.0004,0,d,.002,2*(Z-off)-d)
      }
      for(const j of [-1,1]){
        const x=mid+s*(width/2-.43),z=j*(Z-.43)
        b.box(m.brass,x,.001,z,.124,.002,.124,[0,pi/4,0])
        b.box(m.blue,x,.002,z,.084,.002,.084,[0,pi/4,0])
      }
    }
    // Leave a continuous parquet aisle between the two carpet borders.
    if(y<10&&lo===partition)continue
    const radius=width*.172
    b.drum(m.ebony,mid,-.001,0,radius,.005,radius,48)
    b.drum(m.blue,mid,0,0,radius*.78,.004,radius*.78,48)
    for(const r of [.79,.928,.98])b.ring(m.gold,mid,-.004,0,r*radius,.008,flat,48,4)
    // Fit each brass and gold point to its own sixteenth of the dial.
    const halfBase=.148*Math.tan(pi/16)
    for(let j=0;j<16;j++){
      const angle=j*tau/16
      b.local(mid,y,0,angle)
      b.box(j%2?m.brass:m.pearl,0,.002,radius*.86,.045,.002,.045,[0,pi/4,0])
      for(const d of [-1,1]){
        b.solid(d===1?m.gold:m.brass,[[0,0],[d*halfBase,-.148],[0,-radius*(j%2?.426:.714)]],
          .004,0,0,0,[-half,0,0])
      }
    }
    b.local(0,y,0)
    b.drum(m.pearl,mid,.003,0,.094,.005,.094,16)
  }
}

// Curved spandrels join the square opening to a pointed arch. The mouldings
// project into the rooms, leaving the full span clear below the spring line.
function arch(b,r,top,spring,depth,lintel){
  for(const s of [-1,1]){
    const curve=[]
    for(let i=0;i<=12;i++){
      const t=i/12
      curve.push([s*r*(1-t*t),spring+(top-spring)*t*(1.38-.38*t)])
    }
    b.solid(m.ash,[...curve,[0,lintel],[s*r,lintel]],depth,0,0,-depth/2)
    for(const d of [-1,1]){
      const z=d*(depth/2+.013)
      b.line(m.chalk,curve.map(([u,v])=>[u+s*.039,v+.034,z]),.051,12,6)
      b.line(m.brass,curve.map(([u,v])=>[u+s*.008,v+.012,z+.037*d]),.018,12)
      b.drum(m.ash,s*(r+.058),spring/2,z,.059,spring,.055,9)
      b.drum(m.gold,s*(r+.047),spring/2,z+.048*d,.013,spring,.011,6)
      for(const [h,w,t,f] of [[.076,.164,.152,m.chalk],[.175,.163,.038,m.brass],
        [spring-.101,.148,.123,m.chalk],[spring-.016,.165,.036,m.gold]]){
        b.box(f,s*(r+.057),h,z,w,t,.115)
      }
      if(s===1){
        b.box(m.brass,0,top+.032,z,.119,.119,.124,[0,0,pi/4])
        b.ball(m.jewel,0,top+.032,z+.064*d,.033,.039,.012)
      }
    }
  }
}

function arcade(b,y,ceiling){
  const h=ceiling-y
  // Looking east along local +Z, the local horizontal axis runs toward -Z.
  b.local(partition,y,0,half)
  for(const [a,c] of [[-Z,-1.05],[1.05,1.44],[2.56,Z]]){
    const x=-(a+c)/2,w=c-a
    b.box(m.stone,x,h/2,0,w,h,.139)
    for(const d of [-1,1]){
      b.box(m.ash,x,h/2,d*.073,w-.012,h,.023)
      b.box(walnut,x,.093,d*.088,w,.186,.035)
      b.box(m.brass,x,.18,d*.109,w,.022,.021)
      if(w>1){
        for(let j=-3;j<=3;j++){
          b.box(mahogany,x+j*.232,.64,d*.092,.218,.916,.024)
          b.box(walnut,x+j*.232,.62,d*.108,.159,.715,.021)
          b.box(mahogany,x+j*.232,.62,d*.122,.129,.684,.012)
        }
        b.box(walnut,x,1.105,d*.088,1.725,.085,.106)
        b.box(m.gold,x,1.118,d*.146,1.704,.013,.012)
        b.ring(m.brass,x,1.687,d*.088,.31,.033,undefined,24,5)
        for(let i=0;i<8;i++){
          const a=i*pi/4
          b.box(m.blue,x+.169*sin(a),1.687+.169*cos(a),d*.104,.073,.207,.029,[0,0,-a])
        }
        b.ball(m.gold,x,1.687,d*.115,.107,.107,.051,10)
      }
    }
  }
  arch(b,1.05,2.12,1.438,.168,h)
  b.local(partition,y,2,half)
  arch(b,.56,1.86,1.286,.168,h)
  b.local(partition,y,0,half)
  b.box(walnut,0,h-.091,0,Z*2,.182,.273)
  b.box(m.gold,0,h-.154,0,Z*2,.019,.29)
}

function sconce(b){
  b.box(m.brass,0,0,.119,.162,.38,.041)
  b.box(walnut,0,0,.147,.147,.364,.021)
  b.drum(m.light,0,.01,.204,.054,.19,.054,12)
  for(const d of [-1,1]){
    b.box(m.brass,0,d*.177,.145,.1,.1,.023,[0,0,pi/4])
    b.ball(m.gold,0,d*.182,.16,.015,.015,.01)
    b.drum(m.gold,0,.01+d*.098,.204,.064,.018,.064,12)
    b.drum(m.brass,0,.01+d*.134,.204,d>0?.061:.016,.06,d>0?.016:.061,12)
    b.ball(m.gold,0,.01+d*.172,.204,.014,.029,.014)
    b.ring(m.brass,0,.01+d*.071,.204,.056,.004,flat,12,4)
    b.line(m.brass,[[0,d*.129,.16],[0,d*.133,.183],[0,d*.122,.205]],.012,5)
    for(const s of [-1,1]){
      b.drum(m.brass,d*.047,.01,.204+s*.027,.006,.195,.006,6)
      b.line(m.brass,[[d*.047,.01+s*.028,.231],[d*.025,.01+s*.065,.255],[0,.01+s*.078,.26]],.0038,6,4)
    }
  }
}

function clockwork(b){
  // The shallow inner dial leaves the full walkway clear.
  b.drum(m.ebony,0,0,.097,.994,.065,.969,48,flat)
  b.drum(m.blue,0,0,.133,.891,.014,.914,48,flat)
  for(const [r,d,z,f] of [[.974,.038,.132,m.brass],[.892,.018,.142,m.gold],
    [.727,.021,.145,m.gold],[.706,.018,.151,m.brass],[.237,.021,.164,m.gold]]){
    b.ring(f,0,0,z,r,d,undefined,44,5)
  }
  for(let i=0;i<48;i++){
    const a=i*tau/48
    const p=(r,z,t=0)=>[r*sin(a+t),r*cos(a+t),z]
    b.box(i%4?m.brass:m.light,...p(.807,.15),i%4?.024:.062,i%4?.061:.121,.023,[0,0,-a])
    if(i%2)continue
    b.rod(i%4?m.brass:m.gold,p(.208,.159),p(i%4?.433:.653,.176),.053,.005,6)
    if(i%4)continue
    b.line(m.gold,[p(.317,.15),p(.571,.155,.182),p(.704,.15,.262)],.012,6,5)
    b.ball(m.pearl,...p(.59,.165,.2618),.039,.039,.017,6)
  }
  b.ball(m.lamp,0,0,.15,.21,.21,.052,14)
  b.ball(m.gold,0,0,.198,.043,.043,.027)
}

function walls(b,root,colours,y,cap,upper){
  let key=upper?842:508
  // Every segment ends at a jamb. The wall itself is open behind the glazing.
  function stone(span,bottom,top){
    b.box(m.stone,0,(bottom+top)/2,.025,span,top-bottom,.078)
    masonry(b,span-.019,bottom+.027,top-.027,.063,key++)
    if(bottom===y){
      b.box(walnut,0,y+.076,.093,span,.151,.07)
      b.box(m.brass,0,y+.153,.117,span,.024,.049)
    }
  }
  for(const d of [-1,1]){
    const side=(u,h=0)=>b.local(d*X,h,u,-d*half)
    for(const [l,r] of [[-Z,-2.89],[-1.67,-.61],[.61,1.67],[2.89,Z]]){
      side((l+r)/2)
      stone(r-l,y,cap)
    }
    for(const u of [-2.28,0,2.28]){
      side(u)
      if(u!==0||upper&&d===1)stone(1.22,y,upper?10.22:7.36)
      stone(1.22,upper?12.18:9.48,cap)
    }
    for(const z of [-1.14,1.14]){
      side(z)
      b.box(walnut,0,(y+cap)/2,.112,.303,cap-y,.072)
      for(const s of [-1,1]){
        b.drum(m.oak,s*.137,(y+cap)/2,.14,.045,cap-y,.042,9)
        b.drum(m.gold,s*.139,(y+cap)/2,.177,.011,cap-y,.009,5)
      }
      for(const [h,w,t,f] of [[y+.128,.39,.25,m.ash],[y+.262,.418,.039,m.gold],
        [cap-.25,.353,.129,m.ash],[cap-.173,.419,.035,m.brass]]){
        b.box(f,0,h,.109,w,t,f===m.gold ? .19 : .177)
      }
      side(z,y+1.285)
      sconce(b)
    }
    const end=(x,h=0)=>b.local(x,h,d*Z,d>0?pi:0)
    if(upper&&d<0){
      const {x,r,rise}=wicket
      for(const [l,h] of [[-X,x-r],[x+r,X]]){
        end((l+h)/2)
        stone(h-l,y,cap)
      }
      end(x);stone(2*r,y+rise,cap)
      b.local(x,y,-3.454)
      arch(b,r,1.784,1.241,.848,rise)
      for(const side of [-1,1])b.box(walnut,side*(r+.038),.629,0,.081,1.259,.824)
      // The sill laps the deck and parquet, just proud of both surfaces.
      b.box(walnut,0,-.041,0,2*r,.09,.886)
      for(const dz of [-.322,0,.322])b.box(m.brass,0,.005,dz,2*r,.004,.022)
      end(3.04,11.363);clockwork(b)
    }else if(upper){
      end(0);stone(2*X,y,cap)
    }else{
      end((.25-X)/2);stone(X+.25,y,cap)
      end((3.31+X)/2);stone(X-3.31,y,cap)
      end(1.78)
      b.box(walnut,0,(9.94+cap)/2,.046,3.06,cap-9.94,.117)
    }
    if(d>0)continue
    const center=-3.139
    const standard=colours.clone()
    standard.position.set(center,cap-.375,d*(Z-.136))
    standard.rotation.y=d>0?pi:0
    standard.scale.set(.838,upper?.348:.414,.118)
    root.add(standard)
    for(const s of [-1,1]){
      // Move the aft light from the spiral's outer rail to the landing.
      end(s>0?(upper?-1.97:-1.13):center+s*.895,y+1.278)
      sconce(b)
    }
  }
}

function ceiling(b,cap,upper){
  b.local(0,cap,0)
  b.box(walnut,0,.02,0,X*2,.04,Z*2)
  // Short hammer braces spring from solid piers between the windows.
  for(const z of [-1.14,1.14]){
    b.box(mahogany,0,-.073,z,2*X,.156,.172)
    b.box(m.brass,0,-.158,z,2*X,.018,.112)
    for(const d of [-1,1]){
      if(!upper&&d<0&&z<0)continue // The spiral rises through this bay.
      const rib=[[d*4.227,-.854,z],[d*4.13,-.556,z],[d*3.931,-.34,z],[d*3.487,-.122,z]]
      b.line(m.ebony,rib,.089,12,7)
      b.line(m.gold,rib.map(([x,y,z])=>[x-d*.062,y-.06,z]),.016,11)
    }
  }
  const xs=[-4.28,-2.38,partition,1.98,4.28]
  for(const x of xs){
    // The lower end stops at the clock bay rather than crossing the opening.
    const depth=upper||x<.25||x>3.31?6.385:6.139
    b.box(mahogany,x,-.053,0,.126,.113,depth)
    b.box(m.brass,x,-.111,0,.052,.015,depth)
  }
  for(let i=0;i<xs.length-1;i++){
    const width=xs[i+1]-xs[i]-.234,mid=(xs[i]+xs[i+1])/2
    for(const z of [-2.092,0,2.092]){
      const depth=z===0?1.962:1.587
      b.box(mahogany,mid,-.005,z,width,.027,depth)
      b.box(walnut,mid,-.016,z,width-.104,.024,depth-.104)
      b.box(m.blue,mid,-.028,z,width-.202,.016,depth-.202)
      for(const d of [-1,1]){
        b.box(m.brass,mid,-.036,z+d*(depth/2-.122),width-.234,.013,.018)
        b.box(m.brass,mid+d*(width/2-.122),-.036,z,.018,.013,depth-.24)
      }
      b.box(m.brass,mid,-.04,z,.185,.021,.185,[0,pi/4,0])
      b.ball(m.gold,mid,-.061,z,.055,.043,.055)
    }
  }
}

function chandelier(b,x,y,cap){
  const z=x<0?.19:0
  b.local(x,y,z)
  const h=cap-y
  b.drum(m.brass,0,h/2,0,.022,h,.026,8)
  b.drum(m.ebony,0,h-.142,0,.084,.12,.216,16)
  b.ring(m.gold,0,h-.122,0,.168,.016,flat,20)
  for(const [dy,r,t,f] of [[.014,.554,.049,m.brass],[.059,.569,.016,m.gold],
    [-.029,.558,.014,m.gold],[-.097,.372,.016,m.brass]]){
    b.ring(f,0,dy,0,r,t,flat,32,5)
  }
  b.ball(m.lamp,0,.012,0,.129,.142,.129,12)
  b.drum(m.gold,0,-.136,0,.082,.064,.124,12)
  b.drum(m.jewel,0,-.191,0,.014,.066,.064,7)
  for(let i=0;i<10;i++){
    b.local(x,y,z,i*tau/10)
    if(i%2===0){
      b.rod(m.brass,[0,h-.167,0],[0,.036,.556],.016,.013)
      b.line(m.gold,[[0,-.08,.076],[0,-.126,.231],[0,-.089,.394],[0,.016,.557]],.019,9)
    }
    b.drum(m.gold,0,.082,.552,.042,.069,.069,9)
    b.drum(m.pearl,0,.171,.552,.033,.134,.03,8)
    b.ball(m.light,0,.274,.552,.024,.057,.024,6)
    b.ball(i%2?m.gold:m.jewel,0,-.078,.552,.027,.046,.027,6)
  }
}

export function hallInterior(parent){
  const root=group(parent,'Clock hall and upper arcade')
  const b=bench(root),random=seed(321)
  const colours=new T.Group()
  colours.name='Hall colours'
  banner(colours,0,0,0)
  for(const [y,cap,upper] of [[7.045,9.948,false],[10.045,12.535,true]]){
    parquet(b,y,random)
    walls(b,root,colours,y,cap,upper)
    arcade(b,y,cap)
    ceiling(b,cap,upper)
    for(const x of upper?[-2.38]:[-2.38,1.98])chandelier(b,x,upper?11.97:9.03,cap)
  }
  b.end()
  return root
}
