import {seed,tau} from './studio.js'
import {field,course,bank,level,riverEdge} from './shore.js'
import {ease,landmarks} from './circuit.js'
import {garland} from './garlands.js'

const {sin,cos,abs,max,min}=Math
const mix=(a,b,t)=>a+(b-a)*t
const bend=(x,e)=>Math.sign(x)*Math.pow(abs(x),e)

// Two independent splines let the span sag and the opening wander. The
// survey runs west under the shelf, turns, then crosses the arch diagonally.
// Rows give outer and inner (x, y, z) and half the depth of the rock.
const span=[
  [-351,-18,-399, -239,-18,-344,45],
  [-325, 62,-377, -248, 24,-339,40],
  [-298, 99,-360, -246, 53,-333,38],
  [-262,120,-346, -234, 78,-325,39],
  [-245,141,-332, -216,100,-312,37],
  [-218,148,-320, -195,116,-301,34],
  [-194,152,-301, -173,125,-287,31],
  [-174,143,-288, -151,126,-273,28],
  [-147,148,-265, -129,117,-260,29],
  [-129,151,-250, -110,101,-242,30],
  [ -85,149,-226,  -99, 79,-228,31],
  [ -62,140,-213, -102, 57,-218,30],
  [ -51, 86,-204, -107, 34,-210,28],
  [ -37, 49,-198, -113, 18,-205,29],
  [ -18,-17,-191, -116,-19,-199,33]
]
function profile(t){
  const q=t*(span.length-1),i=min(span.length-2,Math.floor(q)),u=q-i
  const a=span[max(i-1,0)],b=span[i],c=span[i+1],d=span[min(i+2,span.length-1)]
  return b.map((p,k)=>{
    const m=.5*(c[k]-a[k]),n=.5*(d[k]-p),h=c[k]-p
    return p+u*(m+u*(3*h-2*m-n+u*(m+n-2*h)))
  })
}

// Bedding is continuous between the main mass and its broken-off blocks.
// Two scales of erosion carve the softer beds back into the cliff.
export function wear(x,y,z){
  const a=x+.23*z+.37*y
  const h=y-.65*x+.115*z+2.2*sin(.037*x-.013*z)+.75*sin(a*.108)
  const folds=field(a*.66,h,14)-.5
  const joint=field(a,h*.24,7)-.5
  const bed=field(a*.36,h,3.2)-.5
  const fine=field(x+.31*y,z-.8*y,2)-.5
  const groove=1-ease(.005,.132,abs(sin(h*.176+folds*.76)))
  return [5.2*folds+3.3*joint+1.88*bed+.82*fine-2.12*groove,1+.11*bed+.17*joint-.15*groove]
}
function spanPoint(u,v){
  const [ox,oy,oz,ix,iy,iz,r]=profile(u)
  const a=v*tau
  const q=bend(cos(a),.51),w=bend(sin(a),.56)
  const x=mix(ix,ox,.5+.5*q)-.46*r*w
  const y=mix(iy,oy,.5+.5*q)
  // Flare the rear of the arch into the two ridge shoulders, with a
  // scalloped saddle above the pass. Keep the lower arch profile intact.
  const flare=ease(0,-1,w)*ease(99,141,y)*ease(-260,-180,x)*ease(-86,-132,x)
  const z=mix(iz,oz,.5+.5*q)+r*w-flare*(33+6*sin(.084*x)+3*sin(.23*x))
  const [depth,tone]=wear(x,y,z)
  const d=depth+1.84*sin(59*u+cos(a*3)+.021*y)+1.17*sin(87*u+a*2)
  const len=max(24,Math.hypot(ox-ix,oy-iy,oz-iz))
  return [x+d*((ox-ix)/len*q-.46*w),y+d*(oy-iy)/len*q,z+d*((oz-iz)/len*q+w),
    tone*(.9+.18*ease(-1,.47,q))]
}

// A block is cut along a vein between two survey points. Its chipped
// cross section lives in the plane perpendicular to the vein. Plane
// lengths vary independently, so neighbouring pieces can share a fault.
export function ledgestone(surface,cliff,rng,{waveWorn=false,distant=false}={}){
  const outline=[[-.88,-.73],[-.5,-1],[.68,-.93],[1,-.61],[.95,.46],[.66,.93],
    [.12,1],[-.63,.97],[-1,.62],[-1,-.26]]
  return function slab(start,end,width,depth,twist=0,shade=1){
    const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z
    const run=Math.hypot(dx,dy),length=Math.hypot(run,dz)
    const ux=dx/run,uy=dy/run,uz=dz/length,f=run/length
    const c=cos(twist),s=sin(twist)
    const seedA=rng()*tau,seedB=tau*rng()
    const stock=outline.map(([a,b])=>[a*(.86+.27*rng()),b*(.86+.26*rng())])
    const n=distant?1:length>46?4:length>(waveWorn?11:19)?2:1
    const rows=distant?7:length>46?22:length>19?12:waveWorn?9:6
    const relief=min(1,width*.086)
    const tip=.54+.35*rng(),toe=.57+.42*rng()
    const cut1=.15*sin(seedB),cut2=.16*cos(seedA)
    surface(stock.length*n,rows,cliff,(u,v,i,j)=>{
      const k=Math.floor(i/n),t=i/n-k
      const p=stock[k%stock.length],q=stock[(k+1)%stock.length]
      const a=mix(p[0],q[0],t),b=mix(p[1],q[1],t)
      // The surf wears through the projecting corners first. Round the
      // ends of low reefs while retaining their long, tilted fractures.
      const along=waveWorn?v:j===0?0:j===rows?1:j===1?.028:j===rows-1?.968:mix(.085,.9,(j-2)/(rows-4))
      const r=j===0||j===rows?0:waveWorn?(4*v*(1-v))**.38:j===1||j===rows-1?.85:1
      const taper=mix(toe,tip,along)+.17*sin(Math.PI*along)
      const shear=along+.052*r*((1-along)*b+along*a)+
        (.5-along)*r*(a*cut1+b*cut2)+.023*sin(3*along+seedB)
      const d=r*(a*width*taper+.08*width*sin(along*6+seedB))
      const e=r*b*depth*(taper+.09*sin(along*7+seedA))
      const A=c*d-s*e,B=s*d+c*e
      const px=x+dx*shear-uy*A-ux*uz*B
      const py=y+dy*shear+ux*A-uy*uz*B
      const pz=z+dz*shear+f*B
      const [chip,tone]=wear(px,py,pz)
      const erode=r*chip*relief*.61
      return [px-erode*uy*a,py+erode*ux*a,pz+erode*b,tone*(.91+.08*a)]
    },shade,true)
  }
}

export function stoneBridge({surface,tree,land,finish,cliff,ivy,turf}){
  const rng=seed(734672),slab=ledgestone(surface,cliff,seed(57991))
  const {x:fallX,z:fallZ}=landmarks.waterfallBase
  const sections=248,rings=104
  function plant(x,y,z,h,kind){
    if(y<134&&z>fallZ-8&&z<fallZ+38&&abs(x-fallX)<25+h*.58)return
    if(land.path(x,z).d>26+h*.28||y>85)tree(x,y-.74,z,h,kind)
  }
  function trailing(x,y,z,length,r,paint=ivy){
    const a=rng()*tau
    garland(surface,paint,a,v=>[x+v*.85*sin(7*v+a),y-v*length,
      z+v*.67*cos(4*v+a)+6.2*ease(0,.39,v),max(0,1-v**1.52)*r])
  }
  surface(sections,rings,cliff,spanPoint)
  // The western layers rise out of woodland, crest on the left and
  // step into a saddle. Short beds break off along the roof of the bore.
  for(const piece of [
    [[-374,2,-349],[-259,88,-319],28,39,.23],
    [[-347,28,-324],[-231,91,-307],18,25,-.3],
    [[-333,49,-328],[-219,130,-303],16,30,.18],
    [[-328,12,-289],[-252,62,-301],20,21,-.24],
    [[-301,78,-319],[-198,154,-281],12,19,.26],
    [[-273,83,-303],[-206,138,-265],9,15,-.2],
    [[-261,105,-293],[-192,154,-277],9,16,.31],
    [[-251,97,-284],[-194,133,-262],6,9,.05],
    [[-244,93,-290],[-203,112,-274],7,15,-.35],
    [[-216,115,-280],[-172,135,-246],8,13,-.31],
    [[-188,132,-264],[-148,151,-242],9,16,.18],
    [[-196,125,-263],[-155,134,-245],5,13,.13],
    [[-180,135,-257],[-121,147,-237],11,13,-.28],
    [[-165,123,-244],[-112,150,-217],10,13,.44],
    [[-151,124,-252],[-108,136,-214],8,11,-.33],
    [[-134,116,-225],[-93,143,-209],13,14,.23],
    [[-120,98,-221],[-82,131,-202],11,13,-.17],
    // Long plane of the near pier and its detached outer blade.
    [[-94,-12,-183],[-69,125,-226],25,23,.11],
    [[-62,-17,-209],[-66,114,-237],22,20,-.5],
    [[-118,-9,-171],[-76,105,-202],14,13,.16],
    [[-121,-11,-151],[-68,119,-200],10,13,.43],
    [[-112,-7,-163],[-69,83,-181],9,12,-.3],
    [[-96,0,-156],[-55,62,-195],12,12,.3],
    [[-88,13,-154],[-60,55,-180],9,12,.45],
    [[-93,-12,-146],[-61,31,-176],13,19,.05],
    [[-67,-11,-167],[-54,32,-186],10,15,-.31],
    [[-119,31,-205],[-97,83,-223],7,11,.18],
    [[-114,24,-231],[-98,97,-246],8,11,.22],
    [[-109,36,-239],[-100,110,-236],6,7,.18],
    // The far bank behind the pass has the same dip and joint spacing.
    [[-298,21,-387],[-222,111,-347],21,31,.27],
    [[-259,40,-352],[-204,142,-341],17,23,-.14],
    [[-248,67,-348],[-186,133,-322],13,15,.24],
    [[-200,121,-328],[-140,144,-315],14,16,.28]
  ])slab(...piece)

  // Short splits follow only selected faces. Leave whole planes bare.
  for(const [x,y,z,sx,sy,sz,spread] of [
    [-284,70,-294,42,25,6,15],[-238,109,-278,34,25,9,15],
    [-198,128,-258,33,12,13,8],[-140,122,-228,39,23,13,8],
    [-111,17,-162,30,52,-14,17],[-102,39,-168,37,46,-19,13],
    [-84,26,-155,25,22,-18,14],[-112,58,-196,38,48,-9,14]
  ]){
    for(let i=0;i<6;i++){
      const r=.18+.56*rng(),t=rng()*(1-r)
      const a=x+t*sx,b=y+t*sy+(rng()-.5)*spread,c=z+t*sz
      slab([a,b,c],[a+sx*r,b+sy*r,c+sz*r],2+rng()*3,3+rng()*6,.72*rng()-.36,.82+rng()*.23)
    }
  }

  // Pick plan positions for small groves, then resolve their roots to
  // the uppermost triangle after all overlapping blocks have been built.
  function grove(x,z,r,count,height){
    for(let i=0;i<count;i++){
      const a=rng()*tau,dist=Math.sqrt(rng())*r
      tree(x+dist*cos(a),null,z+dist*sin(a)*.72,height*(.46+.65*rng()),rng()<.55?1:0)
    }
  }
  for(const group of [[-249,-301,31,22,21],[-294,-306,40,24,17],[-263,-308,23,12,17],[-313,-306,28,12,20],
    [-209,-302,15,6,12],[-157,-269,12,5,13],[-111,-234,23,34,20],[-182,-290,27,14,16],
    [-77,-226,18,12,14],[-79,-156,7,2,6],[-57,-174,5,2,6]])grove(...group)
  for(let i=0;i<80;i++){
    const u=Math.round((.15+.67*rng())*sections)/sections,v=Math.round((rng()-.5)*.26*rings)/rings
    const [x,y,z]=spanPoint(u,v)
    if(u>.53&&u<.74||u<.28||rng()<.21)plant(x,y-.46,z,5+12*rng(),rng()<.58?1:0)
  }
  // A single uninterrupted cliff folds over the road to form the grotto.
  // Each pair gives depth and elevation in a cross section looking west.
  // The crest curves around a shallow riverbed, meeting Veil Falls at 136 m.
  const shelf=[
    [-426,-16],[-423,71],[-407,133],[-393,149],[-371,146],[-342,143],
    [-314,141],[-287,139],[-263,136],[-248,135.36],[-240,134.8],
    [-238,130],[-240,121],[-244,111],[-249,105],[-263,101],[-284,98],
    [-304,94],[-319,89],[-329,78],[-335,64],[-339,29],[-336,-16]
  ]
  function ledge(u,v){
    const t=v*(shelf.length-1),j=min(shelf.length-2,Math.floor(t))
    const x=-146+220*u,z=mix(shelf[j][0],shelf[j+1][0],t-j)
    const y=mix(shelf[j][1],shelf[j+1][1],t-j)
    // Blend each shoulder back into the high ridge. Keep the eastern
    // fan open at ground level and extend the western lip into the span.
    const end=1-ease(-146,-101,x)*ease(74,29,x)
    const inlet=380+14*sin(.066*x)+23*(field(x,z,39)-.5)
    const dz=z-end*max(0,z+inlet)*.96
    const water=riverEdge(x,dz)
    const rim=ease(1,20,water)
    const top=ease(2,3.5,t)*ease(12,9.75,t)
    const [d,k]=wear(x,y,dz),h=field(x,dz,31)-.5
    const slope=ease(20,58,water)*(8*sin(.068*x+.053*dz)+18*(field(x,dz,53)-.34))
    const bed=level(dz)-.68+rim*(11.1+12*h+2.6*sin(.097*x)+d+slope)
    const yy=mix(y+4.8*h+d*.82,bed,top)
    const face=ease(7,10,t)*ease(18,12,t)
    const rough=1-(1-rim)*max(top,face*.76)
    const bevel=ease(-88,-137,x)*ease(82,143,y)*end
    return [
      x+rough*(d*.42+end*(9*sin(.076*dz)+17*h)+bevel*22),
      mix(yy,-11,ease(.74,1,end)),
      dz+rough*(d*1.3+face*(5*sin(x*.053)+3*cos(x*.105))),
      k*(.56+.51*ease(18,12,t))
    ]
  }
  surface(114,66,cliff,ledge)
  surface(16,151,9,(u,v)=>{
    const lane=2*u-1
    const z=mix(fallZ-5.5+1.26*cos(lane*13)+.64*sin(lane*29),-550,v)
    const margin=mix(-.86,8.5,ease(-241,-259,z))
    const halfWidth=bank(z)+margin+1.24*sin(.13*z+lane)
    return [course(z)+lane*halfWidth,level(z)+.065*cos(u*31+v*107)+.038*sin(190*v),z]
  })

  // Shoulder strata wrap behind the water, stepping back at the lip
  // before returning to support the high banks of the tributary.
  for(const piece of [
    [[-93,108,-269],[-66,151,-252],16,19,.37],
    [[-79,87,-236],[-53,142,-251],13,16,.31],
    [[-70,97,-218],[-48,133,-238],11,14,.24],
    [[-69,125,-288],[-84,155,-316],23,31,.05],
    [[-86,124,-298],[-95,161,-342],18,24,-.14],
    [[-71,119,-309],[-80,162,-388],14,31,.12],
    [[7,100,-243],[42,150,-272],21,24,.14],
    [[7,113,-237],[39,140,-255],9,17,.44],
    [[19,100,-260],[63,135,-312],20,23,-.32],
    [[12,117,-284],[18,153,-343],23,34,.32],
    [[27,119,-312],[40,152,-387],20,32,-.32],
    [[23,91,-308],[77,128,-340],14,27,.15],
    [[-47,-9,-213],[-36,64,-232],13,13,.33],
    [[-44,24,-220],[-37,62,-228],6,10,.14],
    [[-26,-9,-221],[-12,48,-234],14,8,-.5],
    [[-14,-12,-221],[1,44,-230],14,8,.3],
    [[13,-6,-219],[15,42,-221],9,11,.02],
    [[25,-6,-189],[42,21,-214],14,15,.32],
    [[12,-8,-182],[29,13,-193],9,13,-.27],
    [[-53,-10,-175],[-39,38,-210],11,14,.25]
  ])slab(...piece)
  for(const sign of [-1,1])for(let i=0;i<74;i++){
    const z=-247-rng()*149
    const x=course(z)+sign*(bank(z)+9+34*rng())
    const y=level(z)+3+field(x,z,28)*16
    if(riverEdge(x,z)<8)continue
    if(i%3===0)slab([x-9,y-22,z+4],[x+4,y+3,z-6],4+6*rng(),6+rng()*7,.36)
    plant(x,y,z,6+14*rng(),rng()<.69?1:0)
  }
  for(const group of [[-64,-251,17,8,15],[26,-264,19,10,14],
    [47,-293,19,11,13],[25,-200,11,5,11],[-58,-184,8,3,7]])grove(...group)
  for(let i=0;i<6;i++){
    const x=-34+i*7.15
    slab([x-3,116,fallZ-7],[x,131.6+rng()*3.1,fallZ-3],2+rng()*2,4,.23)
  }
  // Fractured bedding at the exposed face. Both the rock and its soil
  // apron sample the same ledge. Pinch the ends back into the parent and
  // let the leading edge break across the grain in two or three planes.
  const cuts=seed(94511)
  function bench(x,y,z,w,reach,rise,dip,twist,soil){
    const a=cuts(),b=cuts(),c=cuts()
    const back=reach*.97
    const map=(u,t)=>{
      const s=2*u-1,px=x+s*w
      const step=max(0,.33-s)*(.18+b*.21)+max(0,s-.41)*(.85+a*.62)
      const bow=step+.14*abs(s+.2)+.082*abs(sin(8*s+a*6))
      const pz=z+t*reach-back*bow+twist*s
      const [cut,shade]=wear(px,y,pz)
      const py=y+dip*s+t*(-.18*reach)+.85*cut+.18*sin(u*14+c*8)-.24*rise*bow
      return [px,py,pz,shade]
    }
    const layers=[[-1.8,0],[.31,0],[.74,.075],[.78,.19],[.66,.38],[.79,.44],[.67,.73],[.47,.93],[-.14,1],[-2.1,1]]
    surface(24,layers.length-1,cliff,(u,v,i,j)=>{
      const [t,h]=layers[j], [px,py,pz,shade]=map(u,t)
      const e=sin(u*Math.PI)
      const offset=field(px,py-h*rise,4)-.5
      return [px+rise*h*(.29+.14*b),py-rise*h+offset*.76,
        pz-(1-e)**3*back*1.23+offset*1.92,shade*(.76+.23*(1-h)+.12*offset)]
    },.83+.16*a)
    if(!soil)return
    surface(24,10,turf,(u,v)=>{
      const t=-1.44+v*(2.01+.13*sin(11*u))
      const [px,py,pz]=map(u,t)
      const edge=min(min(u,1-u)*7,min(1-v,v)*6)
      return [px,py+1.24*min(1,edge)-.77-(1-sin(Math.PI*u))**2*rise*.56,
        pz-(1-sin(Math.PI*u))**3*back*1.23,.73+.23*sin(Math.PI*v)]
    })
  }
  for(const p of [
    [-83,59,-157,22,11,12,8,-5,true],
    [-77,52,-152,16,10,13,9,-6,false],
    [-71,45,-151,13,11,11,4,-9,false],
    [-86,31,-141,21,15,17,12,-7,true],
    [-62,26,-166,15,16,15,6,-4,true],
    [-105,17,-139,15,12,15,8,6,false],
    [-95,9,-136,24,13,14,7,-4,true],
    [-67,86,-189,13,11,14,4,-10,true],
    [-117,26,-156,11,10,12,5,5,true],
    [-98,72,-171,14,8,14,12,-5,false],
    [-65,102,-192,14,9,13,10,-9,true],
    [-104,103,-195,13,11,17,12,-5,false],
    [-119,133,-214,28,14,14,9,9,false],
    [-134,149,-229,28,12,11,7,7,true],
    [-160,147,-243,19,12,12,3,9,true],
    [-183,128,-253,27,12,11,12,11,false],
    [-204,123,-271,21,15,17,13,8,true],
    [-255,94,-285,28,13,13,12,5,true],
    [-288,68,-288,24,13,11,10,5,true],
    [-274,41,-286,33,11,11,7,-7,true],
    [-242,69,-300,22,12,10,6,-4,true],
    [-220,47,-301,23,13,18,-7,1,true],
    [-227,34,-285,19,9,12,-7,-8,true],
    [-292,51,-284,19,10,9,10,-6,true],
    [28,139,-245,23,12,16,4,-11,true],
    [-55,135,-231,12,9,13,-6,-9,true]
  ])bench(...p)

  // Seen from behind the falls as well as across the water. These beds
  // need a closed back, unlike the shelves cut into the face of the arch.
  // Fan the outer seams into the gravel and bury the heel of each slab.
  const spur=ledgestone(surface,cliff,seed(51748))
  for(const piece of [
    [[17,-8,-193],[24,36,-216],10,14,.34],
    [[27,-7,-201],[30,29,-220],11,12,-.17],
    [[34,-6,-206],[29,19,-228],7,9,.35],
    [[41,-5,-201],[39,15,-222],8,9,.24],
    [[45,-6,-193],[33,14,-212],7,8,-.35],
    [[36,-4,-182],[32,9,-197],5,7,.12],
    [[26,-4,-178],[29,7,-190],5,6,.41],
    [[14,-5,-187],[23,12,-203],5,7,.21]
  ])spur(...piece)

  // The escarpment returns into the riverbank above the bypass.
  for(const p of [
    [[-118,-6,-151],[-103,52,-183],9,18,.21,.9],
    [[-122,-8,-157],[-92,74,-193],11,12,-.22,.97],
    [[-128,-6,-163],[-115,27,-181],9,11,.46,.83],
    [[-113,7,-150],[-73,105,-182],7,10,.42,.87],
    [[-100,27,-155],[-66,97,-189],5,8,-.36,1],
    [[-97,57,-162],[-75,88,-173],3,6,.16,.76],
    [[-113,29,-152],[-94,52,-160],4,4,-.23,.98],
    [[-99,17,-137],[-78,39,-151],4,9,.25,.98],
    [[-119,8,-168],[-89,102,-207],6,10,.26,.94],
    [[-257,17,-291],[-226,61,-320],23,19,.03,.9],
    [[-236,31,-300],[-211,65,-318],12,15,-.3,.84],
    [[-260,20,-280],[-230,51,-285],7,12,-.2,.86],
    [[-295,19,-285],[-221,47,-300],8,10,.2,.97],
    [[-320,28,-281],[-280,59,-308],12,15,.09,.96],
    [[-335,33,-310],[-264,108,-315],15,15,.37,.95]
  ])slab(...p)
  // These beds lean back into the far wall of the vaulted passage.
  // Narrow ribs catch the light from the opposite opening.
  for(const p of [
    [[-162,21,-348],[-126,112,-367],9,12,.18],
    [[-164,25,-342],[-144,73,-339],6,10,.47],
    [[-155,28,-338],[-113,127,-344],12,14,-.24],
    [[-148,18,-333],[-109,91,-327],8,10,.09],
    [[-141,37,-339],[-127,86,-337],7,10,.11],
    [[-130,29,-332],[-115,78,-334],10,12,-.3],
    [[-142,39,-335],[-104,120,-327],5,8,-.2]
  ])slab(...p)
  // Weathered outcrops under the valley wall beyond the east mouth.
  // Follow the actual ground elevation so these meet the watershed.
  // Sloping ribs return into the flank of the valley, leaving a notch
  // between them for the gully that descends opposite the shore.
  const flank=ledgestone(surface,cliff,seed(6643))
  for(const piece of [
    [[42,7,-303],[75,111,-338],12,13,.31],
    [[56,14,-306],[79,76,-329],9,11,.54],
    [[52,14,-301],[66,40,-313],5,7,.3],
    [[72,21,-312],[99,119,-345],12,12,-.19],
    [[78,12,-308],[93,61,-327],7,8,.18],
    [[88,18,-319],[107,82,-344],7,11,.38],
    [[100,12,-322],[113,46,-335],8,9,.31],
    [[119,12,-332],[155,101,-365],11,14,.27],
    [[132,12,-332],[155,70,-350],10,11,.35],
    [[150,17,-335],[171,55,-350],7,9,.51],
    [[182,12,-342],[219,99,-384],13,13,-.11]
  ])flank(...piece)
  const ridge=seed(721809)
  for(const [x,z,reach] of [[67,-372,38],[88,-348,32],[139,-383,24],[161,-384,28],[205,-408,30]]){
    for(let i=0;i<5;i++){
      const px=x+(ridge()-.5)*29,pz=z+ridge()*21
      const {y,d}=land.sample(px,pz)
      if(d<65||riverEdge(px,pz)<34)continue
      const l=reach*(.51+.48*ridge())
      const fx=px-l*.56,fz=pz+16,base=land.sample(fx,fz)
      if(base.d<49)continue
      slab([fx,base.y-21,fz],[px+.4*l,y+l*.42,pz-6],
        7+ridge()*9,8+8*ridge(),ridge()-.52,.72+.2*ridge())
      grove(px,pz,9,5,16)
    }
  }
  for(let i=0;i<380;i++){
    const x=53+ridge()*178,z=-310-ridge()*100
    const {d,y}=land.sample(x,z)
    if(d<29||y>159||y<27||field(x,z,24)<.45||riverEdge(x,z)<24)continue
    const rise=land.sample(x+2,z).y-y,fall=land.sample(x,z+2).y-y
    if(Math.hypot(rise,fall)<2.65)tree(x,y-.27,z,5+ridge()*14,ridge()<.82?1:0)
  }
  // Small firs take root at the sheltered edge of the grass apron.
  for(const [cx,cz] of [[-279,-277],[-207,-296],[-186,-316],[-318,-257]]){
    for(let i=0;i<10;i++){
      const x=cx+(ridge()-.5)*21,z=cz+ridge()*11
      if(land.path(x,z).d>31)tree(x,null,z,3+ridge()*11,1)
    }
  }
  // Loose chips from the same beds collect beneath the west spring
  // and grade into fragments at the margin of the meadow.
  for(let i=0;i<210;i++){
    const x=-327+121*rng(),z=-306+42*rng()+.24*(x+262)
    const {d,y}=land.sample(x,z)
    const r=.62+5*rng()**3
    if(d<25+2*r||y<1)continue
    slab([x-r,y-.74*r,z],[x+r*(rng()-.17),y+.22*r,z+r*(rng()-.5)],.83*r,1.26*r,rng()-.5)
  }
  // Strands drape from two seams at the edge of the hanging valley.
  for(const [x,y,z] of [[-147,140,-224],[-145,140,-224],[-203,119,-263],[-82,58,-154],[23,135,-240]]){
    for(let j=0;j<6;j++)trailing(x+6*rng()-3,y-2*rng(),z,6+rng()*18,.42+1.22*rng())
  }
  // Shallow wave-cut platforms emerge from the base of the buttress.
  // A few beds project further out as low broken reefs. The common dip
  // keeps their tops aligned despite the different footprint and height.
  const tidal=seed(6193)
  const reef=ledgestone(surface,cliff,seed(39121),{waveWorn:true})
  for(const [x,z,width,rise] of [
    [-114,-177,13,8],[-97,-166,14,5],[-83,-153,11,7],[-69,-152,9,5],
    [-58,-164,15,12],[-48,-182,9,6],[22,-184,14,5],[31,-192,10,7]
  ]){
    for(let i=0;i<11;i++){
      const scale=i===0?1:.17+.61*tidal()
      const r=scale*width,dx=i?(tidal()-.5)*2.7*width:0
      const dz=i?(.2+tidal()*1.57)*width:0
      const h=rise*scale*(1-.43*dz/width)+tidal()*.94
      const t=tidal()*tau,skew=(tidal()-.5)*.67
      if(land.path(x+dx,z+dz).d<25+2*r)continue
      const px=x+dx,pz=z+dz
      const run=r*(.51+.27*sin(t))
      reef([px-run,-.48*r,pz+.36*r],[px+run,h*.72,pz-.42*r],
        .48*r,.79*r,skew+.26,.81+.25*tidal())
    }
  }
  finish('The Stone Arch and the ledge above Veil Falls')
}
