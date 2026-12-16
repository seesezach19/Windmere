import * as T from 'three'
import {bench,grid,m,group,seed,tau,pi,half,sin,cos,vec} from './studio.js'
import {climbers} from './climbers.js'
import {swatch,walnut,mahogany} from './timber.js'
import {appleDeck,appleBed,crutch} from './apple-deck.js'
import {upperY} from './plan.js'
import {fillPot,fillBox} from './loam.js'

const deckX=-2.61,deckZ=-5.884,deckTop=.442

// The last tree brought back from the floating orchard. It sets fruit
// and blossom on the same branch, even in winter.
const green=m.oak.clone(),red=m.oak.clone(),apple=m.pearl.clone()
green.name='Boathouse green'
green.color.setHex(0x267572)
red.name='Venetian red'
red.color.setHex(0xb33d2b)
apple.name='Cider apples'
apple.color.setHex(0xff4121)
apple.roughness=.46
green.side=red.side=T.DoubleSide
const ring=[half,0,0],hinge=[0,half,0]
const bark=new T.MeshStandardMaterial({name:'Storm-split bark',roughness:.97,
  map:swatch('Lichen and cork',256,384,(x,y,rng)=>{
    const u=x*tau,v=y*tau,streak=sin(7*u+3*v)+.66*cos(4*u-7*v)
    const wave=u+.064*sin(u+v)+.026*sin(4*u-2*v)+.008*streak
    const seam=sin(13*wave+1.43*sin(5*wave-v)+.32*cos(7*wave-8*v))
    const scar=Math.max(0,seam)**6
    const lichen=Math.max(0,(sin(3*u+sin(3*v))+cos(9*u-3*v)+sin(13*u+11*v))*.6-.72)
    const ash=95-58*scar+9*streak+13*sin(33*wave+v)+14*sin(43*wave-v)+29*(rng()-.5)
    return [ash+13+25*lichen,ash-26+67*lichen,ash-44+35*lichen]
  })})
bark.bumpMap=bark.map
bark.bumpScale=.012

// The davits are bolted to the two longest beams under the soil bed.
// Attach both rope bridles to the same pivot so their ends never slip.
const blocks=[-.99,.99],slingZ=-.78,slingY=-.31
function skiff(parent){
  const cradle=group(parent,'The Sunday skiff',0,slingY,slingZ)
  const b=bench(cradle)
  // Loft seven overlapping strakes around a curved keel, with a longer
  // sweep and greater sheer forward. The keel is also the first seam.
  const shell=(s,t,d,lip=0)=>{
    const end=Math.abs(s)**2.6
    const w=(1-s*s)*(.563-.035*s)
    return [s*(1.32+.46*t),-1.86+.58*t+end*(.18+.063*s+.049*t),
      d*(.009+w*(Math.sin(t*1.44)**.75+lip))]
  }
  for(const d of [-1,1]){
    for(let k=0;k<7;k++){
      b.put(k<4?red:green,grid(24,2,(u,v)=>shell(2*u-1,(k+v+(k===6?0:.17*v))/7,d,(1-v)*.041)))
      const rail=Array.from({length:21},(_,j)=>shell(j*.1-1,k/7,d,.038))
      b.line(k===4?m.pearl:m.ebony,rail,k===4?.019:.009,24,4)
    }
    for(const [t,r,mat] of [[1,.033,m.oak],[.937,.012,m.gold]]){
      b.line(mat,Array.from({length:21},(_,i)=>shell(i*.1-1,t,d,.024)),r,28,6)
    }
    for(let j=-4;j<=4;j++){
      b.line(m.oak,Array.from({length:8},(_,i)=>shell(j*.19,i/7,d,-.016)),.021,9,5)
      for(const k of [1,3,5,6])b.ball(m.brass,...shell(j*.19,k/7,d,.049),.014)
    }
    b.line(m.oak,[shell(d,0,0),shell(d,.6,0),shell(d,1,0),shell(d,1.12,0)],.045,8,7)
    b.ball(m.brass,...shell(d,1.12,0),.051)
    // The stems of the oars rest on the edge of the middle thwart.
    const z=d*.113
    b.rod(m.oak,[-.88,-1.29,z],[.653,-1.385,z],.023,.029,8)
    b.rod(m.pearl,[.536,-1.378,z],[.677,-1.385,z],.031,.032,8)
    b.solid(m.ash,[[-.84,.012],[-1.075,.067],[-1.25,.063],[-1.28,0],
      [-1.25,-.057],[-1.06,-.054],[-.84,-.014]],.03,0,-1.244,z,[-half,0,-.06])
    b.ring(m.brass,.295,-1.245,d*.553,.051,.013,hinge,12)
  }
  b.line(m.ebony,Array.from({length:17},(_,i)=>shell(i*.125-1,0,0)),.038,22)
  for(const x of [-.885,0,.885]){
    b.box(m.oak,x,x?-1.345:-1.39,0,.23,.041,x?.74:1.048)
    b.box(m.brass,x,x?-1.367:-1.412,0,.24,.018,x?.745:1.054)
  }
  for(let i=0;i<4;i++)b.ring(m.ash,.873,-1.314+i*.018,0,.095,.011,ring,16)
  // Oil lamp at the prow and a line of cork floats hooked over the side.
  b.rod(m.brass,[1.63,-1.095,0],[1.63,-.769,0],.027)
  b.drum(m.lamp,1.63,-.735,0,.066,.143,.08,6)
  b.drum(m.copper,1.63,-.636,0,.108,.065,.031,6)
  b.ring(m.gold,1.63,-.808,0,.08,.013,ring,10)
  const net=Array.from({length:10},(_,i)=>[.122*i-.538,-1.265-.206*sin(i*pi/9),-.565])
  b.line(m.ash,net,.012,16)
  for(const point of net.slice(1,-1))b.ball(m.copper,...point,.036,.052,.036,6)
  for(const x of blocks){
    b.rod(m.ash,[x,0,0],[x,-.612,0],.014)
    b.ring(m.brass,x,-.594,0,.061,.016,undefined,12)
    for(const d of [-1,1]){
      const edge=shell(x/1.78,1,d)
      b.rod(m.ash,[x,-.617,0],edge,.016)
      b.ring(m.brass,...edge,.046,.013,hinge,12)
    }
  }
  b.end()
  return cradle
}

function terrace(b,plants,rng){
  // There is a notch in the landing where the old standard still flies.
  const cut=appleDeck.map(([x,z])=>[x-deckX,deckZ-z])
  for(const [y,h,f] of [[.055,.126,m.ebony],[.181,.068,m.brass],[.249,.177,m.ebony]]){
    b.solid(f,cut,h,0,y,0,[-half,0,0])
  }
  // Lay the port-side deck boards right up to the threshold. The brass
  // handrail stops at the masonry, leaving a clear path around the tree.
  const [[left,step],[notch],[,wall],[right],[,corner],[,bow]]=cut
  const taper=z=>Math.max(0,z-corner)*.478/(bow-corner)
  for(const [lo,hi,edge,n] of [[wall,step,notch,6],[step,bow,left,15]]){
    for(let j=0;j<n;j++){
      const u=lo+(hi-lo)*j/n+.0015,v=lo+(hi-lo)*(j+1)/n-.0015
      b.solid(j%5===2?walnut:mahogany,[[edge+taper(u),u],[right-taper(u),u],
        [right-taper(v),v],[edge+taper(v),v]],.016,0,.426,0,[-half,0,0])
    }
  }
  for(let i=0;i<cut.length;i++){
    const [x,z]=cut[i],[u,v]=cut[(i+1)%cut.length]
    if(i===2)continue
    b.rod(green,[x,.938,-z],[u,.938,-v],.047,.047,8)
    b.rod(m.brass,[x,.971,-z],[u,.971,-v],.021)
    b.rod(m.brass,[x,.396,-z],[u,.396,-v],.024)
    b.rod(green,[x,.498,-z],[u,.498,-v],.026)
    const n=Math.ceil(Math.hypot(x-u,z-v)*5)
    for(let j=0;j<n;j++){
      const t=j/n
      const p=x+(u-x)*t,q=-z+(z-v)*t
      b.rod(m.steel,[p,.059,q],[p,.939,q],j?.021:.039,j?.013:.034,6)
      b.ball(m.brass,p,.717,q,.036,.049,.036,6)
      b.ball(m.brass,p,.18,q,.048)
      if(j===0)b.ball(m.gold,p,.988,q,.054)
      if(j%3||i<4)continue
      const len=.37+rng()*.612
      const trail=k=>[p+.089*sin(7*k),.487-len*k,q-.116-.04*sin(3*k)]
      b.line(m.oak,[[p,.39,q+.1],trail(0),trail(.3),trail(.74),trail(1)],.008,10,4)
      for(let k=0;k<16;k++)plants.leaf(...trail(k/16),2.4*k,.129,-.135,.056,k%3?0x769633:0x366839,'ivy')
    }
  }
  for(const x of blocks){
    const end=[x,-.036,slingZ]
    b.box(m.oak,x,-.041,.39,.176,.205,3.712)
    b.box(m.steel,x,-.149,.39,.184,.045,3.712)
    b.box(m.oak,x,-.906,2.116,.199,1.91,.297)
    b.box(m.brass,x,-1.779,2.116,.263,.204,.332)
    b.rod(m.oak,[x,-1.68,2.01],[x,-.11,.275],.125,.097,8)
    for(const s of [-1,1]){
      b.line(m.steel,[[x+s*.09,-1.755,2],[x+s*.09,-.864,1.607],
        [x+s*.09,-.375,.891],[x+s*.09,-.185,-.51]],.041,15)
      b.ring(m.brass,x+s*.097,-.557,1.579,.324,.022,hinge,20)
      b.box(m.steel,x+s*.085,-.161,slingZ,.042,.348,.192)
    }
    b.rod(m.brass,end,[x,slingY,slingZ],.049)
    b.drum(m.brass,x,slingY,slingZ,.097,.155,.097,14,hinge)
    for(const d of [-1,1])b.ball(m.gold,x+d*.095,slingY,slingZ,.032)
  }
  // A coopered root tub, held together by iron hoops, and a strip of
  // meadow daisies planted in front of it.
  const cx=appleBed.x-deckX,cz=appleBed.z-deckZ
  b.box(green,0,.508,-1.418,3.131,.156,.228)
  fillBox(b,3.104,.208,(u,v)=>[(u-.5)*3.104,.588,-1.418+(v-.5)*.208])
  b.box(m.brass,0,.559,-1.303,3.137,.019,.013)
  b.drum(m.ebony,cx,.609,cz,.715,.448,.837,22)
  fillPot(b,cx,.869,cz,.855)
  for(let i=0;i<22;i++){
    const a=tau*i/22
    b.local(cx+.8*sin(a),.636,cz+.8*cos(a),a)
    b.box(m.oak,0,0,0,.22,.512,.076,[.226,0,0])
  }
  b.local()
  for(const [y,r] of [[.509,.831],[.774,.896]]){
    b.ring(m.steel,cx,y,cz,r,.038,ring,22)
    b.ring(m.brass,cx,y+.013,cz,r+.031,.013,ring,22)
  }
  for(let j=0;j<81;j++){
    const a=j*2.39996,x=j<47?-1.512+3.024*rng():cx+.73*sin(a)
    const z=j<47?-1.506+rng()*.175:cz+.73*cos(a),y=j<47?.591:.876
    for(let i=0;i<6;i++){
      plants.leaf(x,y,z,a+i*2.4,.086+.177*rng(),rng()*.283-.05,.054,
        [0x5c8234,0x87ae32,0x467543,0xa2b64a][i%4])
    }
    if(j%3===1)continue
    const h=.193+.215*rng()
    b.rod(m.oak,[x,y,z],[x,y+h,z],.005,.005,4)
    for(let i=0;i<6;i++)plants.petal(x,y+h,z,a+i*1.0472,.074,.033,.033+.045*sin(i),j%3?0xffe6b1:0xf49532)
    b.ball(m.gold,x,y+h+.022,z,.032,.021,.032,5)
  }
}

// Train the crown horizontally beneath the salon. Shift only the growth
// points so a blossom, leaf or fruit keeps its own full proportions.
function trained([x,y,z]){
  const rise=Math.max(0,y-2.28)
  return [x-.078*rise,y-.778*rise,z+.219*rise*(1+.25*sin(x*3.6))]
}

// Build tapered, fluted boughs. The frame follows the bend of the wood
// through both forks so the grain runs from the root to the twig.
function limb(b,points,radii){
  const curve=new T.CatmullRomCurve3(points.map(p=>vec(...trained(p))))
  const n=(points.length-1)*5,frames=curve.computeFrenetFrames(n,false)
  const knots=curve.getLengths(points.length-1),length=knots.at(-1)
  const path=curve.getSpacedPoints(n)
  const shape=grid(radii[0]>.13?18:8,n,(u,t)=>{
    const k=Math.round(n*t),a=tau*u
    let j=1
    while(j<points.length-1&&knots[j]<length*t)j++
    const r=T.MathUtils.lerp(radii[j-1],radii[j],(length*t-knots[j-1])/(knots[j]-knots[j-1]))
    const d=r*(1+.137*sin(5*a+8*t)+.073*cos(3*a-11*t)+.046*cos(7*a+13*t))
    return path[k].clone().addScaledVector(frames.normals[k],cos(a)*d)
      .addScaledVector(frames.binormals[k],sin(a)*d).toArray()
  })
  b.put(bark,shape,0,0,0,undefined,vec(1,1,1),[radii[0]>.25?2:1,length/1.24])
}

function appleTree(b,plants,rng){
  const root=[.23,.793,.57],knee=[.34,1.76,-.027],fork=[-.514,2.718,-.382]
  const bend=[-.944,3.151,-.118],crown=[-1.705,4.561,-.329]
  limb(b,[root,[.098,1.237,.289],knee,[.224,2.174,-.231],fork,bend,
    [-1.089,3.965,-.226],crown,[-1.642,5.079,-.515],[-2.265,5.613,-.76]],
    [.506,.32,.289,.31,.253,.208,.182,.15,.087,.018])
  for(let j=0;j<9;j++){
    const a=tau*j/9
    limb(b,[[.154,1.372,.306],[.19+.284*sin(a),1.003,.42+.282*cos(a)],
      [.23+.56*sin(a+.245),.913,.57+.561*cos(a+.245)],
      [.23+.669*sin(a+.32),.838,.57+.663*cos(a+.32)]],[.111,.154,.08,.012])
  }
  const lower=[-1.916,2.615,-.955],outer=[-2.537,3.667,.407],fore=[.743,3.279,-.774]
  limb(b,[fork,[-.998,2.577,-.852],lower,[-2.54,2.412,-.832],[-3.128,2.546,-.569]],
    [.181,.146,.108,.067,.016])
  limb(b,[bend,[-1.5,3.526,.462],outer,[-3.175,4.001,.091],[-3.805,4.005,.245]],
    [.168,.14,.093,.063,.021])
  limb(b,[knee,[.841,2.348,-.616],fore,[1.056,3.938,-.599]],
    [.182,.122,.092,.012])
  limb(b,[bend,[-.576,3.418,-.799],[-.216,4.083,-.973],[.597,4.59,-.67]],
    [.127,.105,.06,.016])
  limb(b,[crown,[-2.442,4.57,-.847],[-2.854,4.736,-.797],[-3.47,4.863,-1.04]],
    [.117,.088,.043,.012])
  limb(b,[fork,[-.377,3.034,-.21],[-.486,3.316,.07],[-.311,3.669,.103]],
    [.129,.09,.064,.014])
  limb(b,[[-.998,2.577,-.852],[-1.116,2.953,-.949],[-1.489,3.151,-.866]],
    [.074,.061,.014])
  // A split ash crutch props up the fruit-laden branch over the davit.
  const foot=[crutch[0]-deckX,.41,crutch[1]-deckZ],split=[-1.77,2.245,-.853]
  b.rod(m.ash,foot,split,.056,.043)
  for(const d of [-1,1])b.rod(m.ash,split,trained([-1.922,2.658,-.928+d*.211]),.046,.031)
  for(let j=0;j<4;j++)b.ring(m.brass,-1.77,.027*j+2.196,-.848,.058,.012,ring,9)

  // Each crown is a fan of shoots, graded from shaded blue-green leaves
  // underneath to sunlit ochre at the tips. Fold the blades in silhouette.
  const palette=[0x214c37,0x396137,0x578834,0x779b35,0x9fb637,0xbccc58]
  function spray(from,[x,y,z],radius){
    const mid=[(x+from[0])*.5-.056,(y+from[1])*.5-.124,(z+from[2])*.5+.016]
    b.line(m.ebony,[from,mid,[x,y,z]],.028,6,5)
    for(let j=0;j<14;j++){
      const a=j*2.39996,r=radius*Math.sqrt((j+.5)/14)
      const dx=r*sin(a),dz=r*.716*cos(a),dy=.381*radius-.374*r+.366*rng()-.142
      const at=t=>[x+dx*t+.052*sin(a)*sin(t*pi),y+(dy+.087)*t*t,z+dz*t+.042*sin(t*pi)]
      b.line(bark,[0,.4,.7,1].map(at),.011,5,4)
      for(let i=0;i<23;i++){
        const l=.126+rng()*.199,t=(i+rng())/23
        const tilt=l*(rng()*1.15-.44-.18*t)
        const shade=Math.min(5,Math.floor(.43+1.47*t+2.35*(dy+.26)+1.77*rng()))
        plants.leaf(...at(t),a+2.451*i,l,tilt,l*(.287+.047*cos(i)),palette[shade],i%3?'small':'apple')
      }
      const [u,v,w]=at(.94)
      if(rng()<.53){
        const drop=.23+rng()*.21
        b.rod(m.ebony,[u,v,w],[u,v-drop,w],.009,.005,4)
        const f=.064+rng()*.052
        b.ball(rng()<.09?m.lamp:apple,u,v-drop,w,f,f*1.02,f,7)
      }
      if(j%3===1){
        for(let i=0;i<4;i++){
          const a=i*2.39996,p=u+.11*sin(a),q=w+.111*cos(a),h=v+.043*i-.033
          b.rod(bark,[u,v,w],[p,h,q],.004,.002,3)
          for(let k=0;k<5;k++)plants.petal(p,h,q,a+tau*k/5,.078,.043,.038+.07*sin(k),i%3?0xffe5dc:0xffaeaa)
        }
      }
    }
  }
  for(const [from,center,r] of [
    [[-.311,3.669,.103],[-.195,3.689,.173],.474],
    [[-1.489,3.151,-.866],[-1.621,3.173,-.841],.41],
    [lower,[-2.44,2.99,-1.01],.65],[[-3.128,2.546,-.569],[-3.394,2.657,-.592],.69],
    [outer,[-2.926,3.463,.921],.79],[outer,[-2.038,3.915,.537],.825],
    [[-3.805,4.005,.245],[-3.952,4.031,.156],.866],
    [fore,[1.068,3.309,-.891],.58],[fore,[.356,3.583,-.116],.648],
    [[1.056,3.938,-.599],[1.013,4.191,-.409],.54],
    [[.597,4.59,-.67],[.65,4.739,-.588],.659],
    [[-.216,4.083,-.973],[-.466,4.336,-1.067],.682],
    [crown,[-1.4,4.949,.373],.897],[crown,[-2.198,4.79,-.725],.743],
    [[-3.47,4.863,-1.04],[-3.58,5.095,-.957],.726],
    [[-2.265,5.613,-.76],[-2.884,5.769,-.756],.836],
    [[-2.265,5.613,-.76],[-1.755,5.943,-.603],.864],
    [[-1.642,5.079,-.515],[-.999,5.317,-.779],.807]
  ])spray(trained(from),trained(center),r)
}

export function orchard(shell,planting){
  const garden=group(shell,planting?'Skiff terrace':'The last apple tree',deckX,upperY-deckTop,deckZ)
  const b=bench(garden),plants=climbers(),rng=seed(7171)
  terrace(b,plants,rng)
  if(planting){
    garden.position.y-=.36
    planting(garden,appleBed.x-deckX,appleBed.z-deckZ)
  }else appleTree(b,plants,rng)
  plants.end(b)
  b.end()
  const boat=skiff(garden)
  return phase=>{
    boat.rotation.x=.046*sin(6*phase-1.15)+.034*cos(2*phase)
  }
}
