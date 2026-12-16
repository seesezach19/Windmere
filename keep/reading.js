import {foil,bright,spark,velvet,fabric,frieze,star} from './enamel.js'
import * as T from 'three'
import {bench,seed,group,m,sin,cos,tau,half,pi} from './studio.js'
import {walnut,mahogany,leather,parchment} from './timber.js'
import {upperY} from './plan.js'
import {deskBooks,folio} from './library.js'

const stone=[0x736052,0x877567,0x796252,0x634f40,0x978271].map((color,i)=>
  new T.MeshStandardMaterial({name:'Weathered pier '+i,color,map:m.ashlar.map,roughness:.84}))
const iron=new T.MeshStandardMaterial({name:'Blackened bronze',color:0x40332c,roughness:.47,metalness:.57})
const bronze=new T.MeshStandardMaterial({name:'Burnished foliate carving',color:0xba8a52,roughness:.41,metalness:.48})
const aged=new T.MeshStandardMaterial({name:'Stained hide',color:0x6d2630,map:leather.map,roughness:.49})
const flat=[half,0,0]
const sides=[-1,1]
const table=[1.927,1.299,.559,1.137,0],side=[2.236,-.987,.938,.816,-.046]
const chairs=sides.flatMap(s=>sides.map(j=>[table[0]+s*.37,table[1]+j*.269,.265,.302,-s*half+j*.083]))
const piers=[[2.891,2.393,.42,.409,0],[.383,-1.004,.648,.396,0],[2.909,-1.003,.333,.348,0]]
export const readingFootprints=[table,...chairs,side,[1.794,-1.01,.284,.456,0],...piers]

function pier(b,[x,z,w,d],rng){
  // Scuffed edges and uneven courses show at the near side of the doorway.
  b.local(x,0,z)
  const y=[0,.134,.172,.221,.424,.703,.868,1.119,1.225,1.263,1.314,1.34,1.401,1.423]
  const lip=[.057,.082,.022,0,0,0,0,0,.022,.061,.047,.092,.111]
  for(let i=0;i<y.length-1;i++){
    const l=lip[i]
    b.box(stone[(i*3)%5],0,(y[i]+y[i+1])/2,0,w+l,y[i+1]-y[i]-.001,d+l,[0,.014*(rng()-.5),0])
  }
  b.box(stone[3],0,.742,0,w-.011,1.445,d-.013)
  for(let j=0;j<4;j++){
    b.local(x,0,z,half*j)
    const depth=(j%2?w:d)*.5
    if(x<1){
      const u=(j%2?d:w)*.5
      for(const [h,dh,out] of [[.161,.038,.041],[.217,.019,.028],[.449,.024,.036],
        [.457,.008,.043],[.885,.039,.016],[1.104,.053,.055],[1.151,.024,.071]]){
        b.box(stone[2],0,h,depth+out*.5,u*2+2*out,dh,out,[0,0,.003])
      }
      for(const s of sides){
        for(let k=0;k<18;k++){
          const h=.243+k*.051
          b.box(stone[k%3],s*(u-.024),h,depth-.011,.061,.064,.039,[0,.34*s,.162*sin(k*2)])
        }
      }
      for(let i=1;i<y.length-1;i++){
        const mid=(y[i]+y[i+1])*.5
        const l=lip[i],k=depth+l/2+.005
        const a=(j%2?d:w)*.5+l*.5
        const cap=y[i+1]-y[i]
        b.box(stone[(i+j*3)%5],0,mid,k,a*1.999,cap-.009,.019,[0,.025*(rng()-.5),.016*(rng()-.5)])
        if(i===4||i===6)for(let n=0;n<7;n++){
          const u=(n-3)*a*.267
          b.box(stone[(n+1)%4],u,mid,k+.012,.052,.051,.021,[0,0,pi/4])
          b.ball(stone[1],u,mid,k+.025,.016,.016,.009,6)
        }
      }
      continue
    }
    for(const s of sides){
      for(const h of [.254,1.216])b.box(stone[1],s*.158,h,depth,.061,.041,.057)
      b.drum(stone[2],s*.159,.735,depth,.024,.934,.02,8)
      b.line(iron,[[0,1.116,depth],[s*.067,1.084,depth+.016],[s*.127,1.005,depth],[s*.12,.927,depth]],.01,9)
    }
    for(let i=0;i<5;i++)b.box(stone[2],(i-2)*.071,1.286,depth+.03,.034,.039,.011,[0,0,pi/4])
    b.box(iron,0,.932,depth,.119,.21,.046,[0,0,.116])
    b.ring(bronze,0,1.02,depth+.026,.041,.008,undefined,16)
    b.ball(iron,0,.904,depth+.041,.032,.044,.028)
    b.ring(iron,0,.83,depth+.064,.044,.009,[.14,0,0],16)
  }
}

function highBack(b,[x,z,,,yaw]){
  b.local(x,0,z,yaw)
  b.box(walnut,0,.209,.008,.306,.049,.304)
  b.ball(aged,0,.239,.014,.154,.026,.151,14)
  b.box(walnut,0,.254,-.142,.313,.028,.031)
  for(const s of sides){
    const u=.133*s
    for(const t of sides){
      const v=t*.12
      b.drum(walnut,u,.118,v,.012,.193,.024,7)
      for(const h of [.032,.159,.183])b.drum(h===.159?bronze:mahogany,u,h,v,.024,.018,.024,8)
      b.ball(walnut,u,.024,v,.022,.021,.022,6)
      b.rod(walnut,[u,.093,v],[-u,.093,v],.01)
    }
    b.rod(walnut,[u,.079,.123],[u,.079,-.121],.009)
    b.rod(walnut,[u,.204,-.121],[u,.649,-.171],.019,.018,8)
    b.ball(bronze,u,.671,-.17,.024,.039,.024)
    b.drum(bronze,u,.646,-.168,.021,.015,.02,8)
    b.box(walnut,s*.064,.402,-.145,.027,.291,.02,[-.11,0,0])
    b.box(bronze,.153*s,.227,.008,.003,.005,.299)
    for(let j=-4;j<=4;j++)b.ball(bronze,.154*s,.219,.008+j*.03,.004,.004,.004,5)
  }
  b.box(walnut,0,.409,-.145,.067,.273,.021,[-.11,0,0])
  b.box(mahogany,0,.572,-.159,.265,.112,.035,[-.11,0,0])
  b.box(walnut,0,.567,-.16,.232,.082,.045,[-.11,0,0])
  b.box(mahogany,0,.571,-.161,.204,.061,.052,[-.11,0,0])
  b.ball(walnut,0,.623,-.167,.111,.045,.023)
  b.ring(bronze,0,.585,-.192,.032,.004,undefined,13)
  star(b,bronze,0,.585,-.198,.029,6)
}

function trestle(b,[x,z,w,d,a]){
  b.local(x,0,z,a)
  for(const s of sides){
    const u=d*.359*s
    b.box(walnut,0,.052,u,w*.834,.058,.112)
    b.box(mahogany,0,.086,u,w*.79,.018,.102)
    b.solid(walnut,[[-.239,.071],[-.165,.133],[-.104,.156],[-.078,.248],[-.252,.365],
      [.252,.365],[.078,.248],[.104,.156],[.165,.133],[.239,.071]],.08,0,0,u-.04)
    b.box(walnut,0,.34,u,w*.917,.056,.122)
    for(const t of sides){
      b.ball(walnut,w*.335*t,.029,u,.05,.03,.048,8)
      const scroll=[[.205,.34],[.106,.297],[.076,.172],[.17,.118],[.182,.154],[.154,.162],[.145,.143]]
      b.line(foil,scroll.map(([q,h])=>[q*t,h,u+s*.042]),.014,14,6)
    }
    b.box(walnut,s*w*.418,.354,0,.038,.066,d*.887)
  }
  for(const s of sides){
    frieze(b,0,.343,s*(d*.359+.063),w*.904,.048,7)
    const end=s*(d*.359+.051)
    b.drum(mahogany,0,.238,end,.071,.018,.071,24,flat)
    b.ring(foil,0,.238,end+s*.011,.072,.005)
    star(b,foil,0,.238,end+s*.014,.062)
  }
  b.box(walnut,0,.134,0,.067,.049,d*.91)
  for(const [v,h,p,f] of [[.372,.026,.046,walnut],[.39,.011,.015,foil],[.404,.018,.034,walnut],[.425,.031,0,mahogany]]){
    b.box(f,0,v,0,w-p,h,d-p)
  }
  for(let i=-2;i<=2;i++)b.box(i%2?walnut:mahogany,i*.194*w,.442,0,.193*w,.006,d-.024)
}
function vessels(b){
  b.drum(iron,0,.466,.352,.065,.034,.052,9)
  b.ball(iron,0,.529,.352,.064,.073,.064,12)
  b.drum(bronze,0,.581,.352,.041,.037,.025,8)
  b.ball(iron,0,.612,.352,.028,.024,.028)
  b.ring(iron,.072,.551,.352,.04,.008,undefined,14)
  b.line(iron,[[-.031,.504,.352],[-.078,.524,.352],[-.108,.581,.352]],.014,9)
  for(const s of sides){
    b.drum(bronze,s*.145,.452,.32,.057,.011,.063,12)
    b.drum(aged,s*.145,.486,.32,.028,.061,.045,12)
    b.ring(bronze,s*.145,.517,.32,.044,.004,flat,14)
    b.ring(iron,s*.188,.497,.32,.019,.005,undefined,12)
  }
}

export function readingRoom(parent){
  const b=bench(group(parent,'Reading tables and vaulted doorway',0,upperY,0))
  const rng=seed(8746)
  for(const p of piers)pier(b,p,rng)
  // The second free pier carries the three springing ribs above the ink table.
  // Its broad capital is visible when approaching from the platform.
  b.local(2.909,0,-1.003)
  for(const h of [1.222,1.306]){
    b.box(stone[3],0,h,0,.425,.024,.442)
    b.box(bronze,0,h+.015,0,.423,.005,.438)
  }
  const cluster=group(parent,'Common reading table',table[0],upperY,table[1])
  cluster.scale.set(.808,.912,.91)
  const set=bench(cluster)
  for(const [x,z,w,d,a] of chairs)highBack(set,[(x-table[0])/.808,(z-table[1])/.91,w,d,a])
  trestle(set,[0,0,.691,1.246,0])
  vessels(set)
  deskBooks(set,-.154,.448,.058,2,rng)
  deskBooks(set,.149,.448,.18,3,rng)
  set.local(.001,0,-.226,.076)
  folio(set)
  set.local(-.11,0,-.502,-.138)
  deskBooks(set,0,.448,0,1,rng)
  set.end()
  trestle(b,side)
  deskBooks(b,-.171,.447,.264,3,rng)
  // Brass oil lamp and a travelling ink stand on the nearer desk.
  const turn=(x,z,shape,f)=>b.put(f,new T.LatheGeometry(shape.map(p=>new T.Vector2(...p)),16),x,.447,z)
  turn(-.136,.018,[[.068,0],[.069,.014],[.062,.022],[.041,.026],[.027,.061],[.064,.09],
    [.046,.123],[.029,.127],[.026,.191],[.074,.232],[.078,.241],[.018,.246]],iron)
  for(const [y,r] of [[.465,.065],[.528,.061],[.587,.03],[.687,.079]])b.ring(bronze,-.136,y,.018,r,.0036,flat,20)
  b.ring(iron,-.068,.566,.018,.039,.008,undefined,19)
  b.drum(parchment,-.136,.737,.018,.029,.09,.027,14)
  b.ball(m.lamp,-.136,.812,.018,.012,.029,.012,6)
  b.ring(bronze,-.137,.66,.021,.08,.006,flat,18)
  b.line(iron,[[-.39,.507,.06],[-.369,.636,.043],[-.389,.706,.097],[-.396,.729,.111]],.004,9)
  for(const s of sides){
    for(let i=0;i<12;i++){
      const t=i/11
      b.rod(aged,[-.387+.014*cos(t*pi),.61+t*.12,.046+t*.066],
        [-.387+.014*cos(t*pi)+s*.019*sin(pi*t),.626+t*.12,.049+t*.066],.005,.001,5)
    }
  }
  b.box(walnut,-.347,.478,.067,.158,.058,.091)
  for(const x of [-.395,-.305]){
    b.drum(iron,x,.524,.067,.032,.048,.033,8)
    b.drum(bronze,x,.553,.067,.036,.014,.039,8)
    b.ball(iron,x,.568,.067,.012)
  }
  deskBooks(b,-.282,.447,-.235,3,rng)
  // A brass sandglass, held by three turned spindles.
  const glass=new T.MeshStandardMaterial({name:'Sandglass',color:0xf5d295,roughness:.085,transparent:true,opacity:.24,depthWrite:false})
  turn(-.411,.235,[[.034,.021],[.046,.043],[.003,.072],[.001,.141],[.008,.149],[.033,.184],[.001,.184]],bright)
  for(let i=0;i<28;i++)spark(b,bright,-.411+.008*sin(i*2),.512+.005*i,.235+.008*cos(i*2),.0018)
  b.box(velvet,-.165,.447,-.069,.163,.004,.682)
  fabric(b,-.165,.449,-.411,.163,.317,velvet)
  for(const s of sides)b.box(foil,-.165+s*.074,.449,-.069,.003,.002,.681)
  for(const h of [.456,.713]){
    b.drum(walnut,-.411,h,.235,.077,.019,.077,24)
    b.drum(bronze,-.411,h,.235,.078,.012,.078,24)
    for(const s of sides)b.ring(foil,-.411,h+s*.008,.235,.077,.002,flat,24,4)
  }
  for(let i=0;i<3;i++){
    const x=-.411+.062*sin(i*tau/3),z=.235+.062*cos(i*tau/3)
    b.drum(bronze,x,.58,z,.005,.25,.005,6)
    for(const y of [.481,.692]){
      b.ball(iron,x,y,z,.012,.016,.012,6)
      b.ring(foil,x,y,z,.012,.002,flat,9,4)
    }
  }
  turn(-.411,.235,[[.035,.02],[.05,.04],[.046,.081],[.008,.131],[.008,.146],
    [.046,.192],[.05,.229],[.033,.256]],glass)
  deskBooks(b,.233,.447,.244,4,rng)
  for(const s of sides){
    b.rod(walnut,[-.483,.065,.167*s],[-.482,.209,.165*s],.029,.021,8)
    b.ball(mahogany,-.483,.046,.167*s,.032,.041,.032)
    b.drum(bronze,-.483,.181,.165*s,.03,.008,.024,9)
  }
  for(const s of sides)b.box(walnut,-.452,.151,.128*s,.047,.218,.051)
  b.box(walnut,-.454,.23,0,.218,.044,.328)
  b.ball(leather,-.461,.261,0,.129,.041,.174,12)
  b.local(side[0]+.205,0,side[1]-.159,.017)
  folio(b)
  b.end()
}
