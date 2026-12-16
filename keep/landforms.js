import {ease} from './circuit.js'

const {abs,sin,max,min,floor,sqrt}=Math

// Each point specifies east, south, summit elevation and the distance
// down to the foot of the ridge. Sister spurs share the main watershed.
const divides=[
  // North. Two arms frame the low pass through the arch.
  [[-1520,-850,245,435],[-1094,-1040,413,398],[-875,-949,293,367],[-700,-1147,480,442],[-542,-1030,357,375],[-466,-888,212,244],[-414,-690,170,170]],
  [[-700,-1147,480,442],[-654,-735,246,225],[-525,-590,160,165],[-491,-437,108,109]],
  [[-1011,-1080,393,311],[-912,-759,209,307],[-673,-534,90,207]],
  [[-805,-1436,368,483],[-470,-1432,318,395],[-277,-1240,421,305],[-180,-1282,309,302],[72,-1574,397,477]],
  [[-76,-735,175,214],[88,-937,335,343],[238,-1070,397,459],[350,-1058,319,415],[493,-1220,545,501],[682,-1162,434,405],[876,-1343,486,436],[1410,-1390,290,560]],
  [[493,-1220,545,501],[465,-969,372,308],[298,-780,254,246],[324,-543,145,183]],
  [[879,-1340,479,389],[778,-824,260,356],[493,-614,162,235]],
  // East. A split high peak with a broad glacial bowl on its south face.
  [[1030,-1050,249,462],[920,-720,405,330],[988,-571,289,309],[1130,-412,386,444],[1056,-192,563,482],[1100,-83,411,431],[997,31,453,390],[845,204,205,228]],
  [[1056,-192,563,482],[806,-265,277,265],[597,-405,177,222],[428,-342,126,160]],
  [[998,29,446,352],[816,-39,299,229],[699,63,186,220],[573,69,129,148]],
  [[1571,-86,318,488],[1516,249,459,541],[1181,456,367,466],[1010,504,231,294],[845,543,277,324],[630,548,125,225]],
  // A low valley carries the lake outlet southeast, between high side walls.
  [[1306,1196,375,587],[1055,1106,283,401],[849,899,419,472],[776,729,312,390],[579,701,294,402],[366,899,231,269],[230,843,140,228]],
  [[777,730,312,360],[651,506,173,217],[555,416,156,172],[411,346,103,145]],
  // South. Broad foothills below a long sweep of snow.
  [[991,1487,355,612],[590,1440,424,527],[209,1240,289,422],[-35,1327,402,510],[-252,1248,315,469],[-480,1377,466,543],[-718,1220,267,387],[-1020,1399,330,501]],
  [[-35,1327,402,510],[-177,962,262,337],[-281,843,210,275],[-160,695,116,176]],
  [[-462,1378,453,501],[-622,986,221,384],[-577,702,156,296],[-348,573,92,206]],
  // West. The low shoulders step toward the old forest below the cirque.
  [[-1351,1196,385,531],[-1214,919,328,377],[-1067,815,469,408],[-931,585,277,292],[-966,398,349,371],[-822,276,218,339],[-868,148,167,279]],
  [[-1067,815,469,408],[-737,744,210,311],[-662,525,126,206]],
  [[-1492,536,266,475],[-1384,69,397,490],[-1196,-150,514,455],[-1085,-376,341,345],[-1181,-643,419,377],[-1417,-736,326,501]],
  [[-1196,-150,514,455],[-956,-95,321,384],[-748,-213,226,271],[-650,-413,138,187]],
  [[-1100,-385,341,334],[-859,-482,249,252],[-829,-622,203,166]],
  [[-650,423,177,239],[-570,286,154,197],[-682,133,112,207],[-636,-39,165,232],[-550,-191,109,175]]
]

// Short, steep divides above the old glacial shoulders. The crests fork
// towards the lake, enclosing broad snow combes between narrower ribs.
const crests=[
  // A slanted slab west of the pass. The eastern lip breaks off in steps.
  [[-1022,-1080,415,348],[-865,-1103,376,307],[-793,-1178,514,304],
   [-684,-1143,566,292],[-663,-1081,472,293],[-592,-1020,456,268],[-527,-995,319,233]],
  [[-793,-1178,514,304],[-769,-971,368,229],[-838,-905,265,179]],
  [[-684,-1143,566,292],[-633,-939,343,224],[-660,-831,290,208]],
  // A high horn above the falls, joined to the long north-eastern arête.
  [[175,-1066,356,272],[306,-1112,463,308],[389,-1187,442,330],
   [453,-1190,610,349],[526,-1241,553,335],[638,-1124,479,278],
   [713,-1215,420,264],[802,-1338,529,346],[1024,-1273,392,344]],
  [[453,-1190,610,349],[425,-1104,498,277],[384,-956,407,249],[245,-850,291,212]],
  [[638,-1124,479,278],[583,-973,379,225],[600,-870,334,201],[470,-738,219,191]],
  // The eastern skyline. A tilted crown, a notch, and a smaller blade
  // above the outlet. The two outer spurs bound the hanging ice field.
  [[977,-597,322,303],[939,-452,444,275],[1021,-365,408,243],
   [1098,-310,521,325],[1062,-192,649,367],[1040,-157,633,332],
   [1092,-104,471,259],[1034,-58,447,232],[998,38,536,277],
   [1057,70,489,283],[976,134,331,220]],
  [[1098,-310,521,325],[914,-331,441,223],[803,-440,260,182]],
  [[1062,-192,649,367],[968,-212,492,240],[879,-150,394,219],[795,-179,246,173]],
  [[998,38,536,277],[914,26,413,208],[829,86,309,166],[721,83,190,145]],
  // Lower, longer snowfields to the south. Leave the outlet valley open.
  [[1293,1177,365,402],[1014,1064,394,337],[856,904,534,292],
   [832,840,444,261],[761,801,429,258],[607,737,315,311]],
  [[714,1341,377,341],[545,1436,478,370],[381,1297,420,315],[218,1230,307,328],
   [38,1280,398,295],[-64,1352,542,385],[-113,1286,502,325],[-215,1220,349,312]],
  [[-64,1352,542,385],[-115,1130,361,293],[-72,925,216,200]],
  // The western cirque has a broken rim above its wooded headland.
  [[-1265,916,321,289],[-1127,879,532,295],[-1048,818,554,320],
   [-1040,727,437,288],[-985,697,466,235],[-917,596,313,236]],
  [[-1384,133,349,355],[-1317,-6,469,284],[-1259,-74,432,260],
   [-1188,-140,596,341],[-1140,-256,499,266],[-1090,-373,355,245],
   [-1180,-556,422,288],[-1140,-651,512,317],[-1310,-751,366,285]],
  [[-1188,-140,596,341],[-1037,-89,450,242],[-920,-150,338,235],[-779,-161,199,187]]
]

// Spatial bins keep each vertex's work local even on the far slopes.
const bins=new Map(),cell=v=>floor(v/192)
for(const chain of [...divides,...crests])for(let i=1;i<chain.length;i++){
  const [x,z,h,w]=chain[i-1],[u,v,top,span]=chain[i]
  const reach=max(w,span),dx=u-x,dz=v-z
  const seg={x,z,h,w,dx,dz,dh:top-h,dw:span-w,inv:1/(dx*dx+dz*dz),crest:crests.includes(chain)}
  for(let a=cell(min(x,u)-reach);a<=cell(max(x,u)+reach);a++)
    for(let b=cell(min(z,v)-reach);b<=cell(max(z,v)+reach);b++){
      const key=a+b*64
      if(!bins.has(key))bins.set(key,[])
      bins.get(key).push(seg)
    }
}
const empty=[]
function spine(x,z,r){
  let y=0,top=0
  for(const s of bins.get(cell(x)+cell(z)*64)??empty){
    const a=x-s.x,b=z-s.z,t=min(1,max(0,(a*s.dx+b*s.dz)*s.inv))
    const u=a-s.dx*t,v=b-s.dz*t,w=s.w+t*s.dw
    if(u*u+v*v>=w*w)continue
    const fall=sqrt(u*u+v*v)/w
    const height=(s.h+t*s.dh)*(1-fall)
    if(s.crest)top=max(top,height*(1-.16*fall))
    else y=max(y,height*(.99-.24*fall))
  }
  return y+ease(735,905,r)*max(0,top-y)
}

export function massif(x,z,r,field){
  const a=x+79*(field(x+352,z,203)-.5)+25*(field(z,x,66)-.5)
  const b=z+82*(field(z-103,x,221)-.5)+22*(field(x,z,54)-.5)
  const u=.86*a+.51*b,v=.86*b-.51*a
  const ridge=(x,z,w)=>1-abs(2*field(x,z,w)-1)
  const h=spine(a,b,r),high=ease(90,330,h)
  const rib=ridge(u,v*.58,84)
  const split=ridge(.7*a-.7*b,b*.46,43)
  const notch=ridge(u+67,v*1.56,192)
  const cut=field(u+.32*v,v*.77,24)-.5
  // Long inclined strata interrupted by cross-cut ravines. Small crests
  // run down the shoulder of each range and finish on the gentler apron.
  const tread=(.23*a-.31*b+h+.54*cut)/52
  const layer=tread-floor(tread)
  const bench=ease(.06,.23,layer)*(1-ease(.24,1,layer))
  const rock=(rib*rib-.24)*29+17*(split-.5)-25*notch**5+13*cut+bench*7
  const foot=28+55*field(a-340,b,187)+39*field(a,b,97)+.51*rock
  // Stretch the upper gullies downhill towards the lake. The folds
  // converge up the face while the channels open out into scree fans.
  let relief=rock
  if(h>155&&r>735){
    const stretch=(950+.24*(r-950)+.29*h)/r
    const gullies=ridge(a*stretch,b*stretch,62)
    const flute=ridge(u*stretch,v*stretch,29)
    const fluting=41*(gullies*gullies-.32)+14*(flute-.5)
    relief+=ease(735,920,r)*ease(155,319,h)*(fluting-.38*rock)
  }
  const peaks=.9*h+(.62+.46*high)*relief+10*high
  const d=abs(peaks-foot)
  const land=max(peaks,foot)+max(0,39-d)**2/156
  // A river leaves the hanging valley through the eastern divide.
  const gap=ease(710,945,r)*ease(135,23,abs(z-.39*x-32))
  return max(18,land*(1-.58*gap))
}

// East-facing cut through the tilted beds. Each bay has different depths,
// a talus apron, and a tilted cap broken by diagonal chutes.
function escarpment(x,z,d,field){
  const strike=z+.27*(x-510)+13*(field(z,x,51)-.5)+4*(field(x,z,17)-.5)
  const gully=(center,width)=>ease(width,0,abs(strike-center))
  const cleft=gully(-206,33)+gully(-102,27)+gully(-47,19)+gully(63,44)+gully(151,20)
  const finger=gully(-257,72)+gully(-155,43)+gully(-5,53)+gully(123,62)
  const run=field(x,z,26)-.5,wash=field(x,z,9)-.5
  const foot=484+29*sin(.017*z)+49*cleft-22*finger+21*run+6*wash
  const front=x-foot
  const ledge=ease(-29,32,front)*36+ease(-3,14,front)*47+
    42*ease(29,47,front+strike*.09)+26*ease(54,69,front+run*33)
  const crown=ledge*(.64+.32*finger-.24*cleft)+16*run+6*wash
  const hinterland=ease(746,549,x)*ease(265,125,z)*ease(-499,-289,z)
  return max(0,crown)*hinterland*ease(68,130,d)
}

// Slopes outside the walk. Preserve a low foreground in front of the
// tracking camera. The ridges meet the road obliquely at different heights.
export function uplands(x,z,d,y,r,field){
  const knoll=field(x+.42*z,z-.26*x,87)
  const fold=field(x,z,44),rib=field(x+z*.69,z,17)
  const scatter=field(x,z,6)-.5
  const rough=14*(fold-.39)+5*(rib-.45)+2*scatter
  const south=ease(163,348,z)
  const swale=.56+.44*sin(.032*x+.013*z+2.8*fold)
  const bank=23+15*field(x,z,59)+7*(rib-.4)
  const turf=ease(bank,95+22*south,d)
  let slope=y+turf*(rough+8*swale-1.2)+ease(65,199,d)*(knoll*39+fold*22+9*swale)
  slope+=ease(24,49,d)*(1.85*(rib-.5)+1.44*scatter)
  if(x>366&&z<265)slope+=escarpment(x,z,d,field)*ease(366,455,x)
  if(x< -355){
    const split=z-.58*(x+480)+14*(fold-.5)
    const spur=abs(split+92+17*sin(.027*x))
    const flank=118*ease(133,3,spur)+64*ease(118,0,abs(split-143))
    const shelf=ease(87+17*knoll,145+28*knoll,d)*ease(702,486,-x)
    const wall=ease(-239,-178,z)*ease(32,-56,z)
    const ribEdge=wall*ease(28,83,d+11*fold+5*rib)*ease(174,92,d)
    slope+=shelf*(flank+19*fold+12*rib)+ribEdge*(38+28*knoll+16*fold+8*rib)
  }
  if(z>347){
    const lowland=ease(347,532,z)*ease(755,595,z)
    slope+=lowland*(55*swale+21*fold-9)
  }
  if(r<=456)return slope
  const blend=ease(456,729,r)
  const distant=massif(x,z,r,field)
  // Keep the outcrop where an authored cliff joins the mountain apron.
  return slope+(distant-slope)*blend+max(0,slope-distant)*blend*(1-blend)*.86
}

// The wooded divide at Elderwood runs down the middle of the western
// headland. It disappears into the cove well before the islet.
export function elderwood(x,z,d,q,field){
  if(z>14||z< -215||x< -374||x> -159)return 0
  const fold=field(x,z,33)-.5,chip=field(x,z,11)-.5
  const axis=-280-.42*(z+110)+10*sin(.052*z)+9*fold
  const across=x-axis+6*chip
  const saddle=abs(z+77+.45*across)
  const head=ease(-215,-155,z)*ease(14,-46,z)
  const ridge=(89+21*sin(z*.041)+25*fold+8*chip-22*ease(17,0,saddle))
  const cap=ease(-58,1,across)*ease(78,6,across)
  const apron=ease(-6,29,across)*ease(96,71,across)
  const shelf=z+.31*across+6*fold
  const chute=ease(2,18,abs(shelf+82))*ease(0,21,abs(shelf+33))
  return head*ease(0,19,q)*ease(25,52,d)*(ridge*cap+23*ease(92,2,abs(across))
    +apron*(21*chute-13+4*chip+6*sin(.22*across+fold)))
}

// The water, banks and planting exclusions follow a single stream profile.
export function brook(x){
  const z=-58+7.4*sin((x+250)*.073)+2.6*sin(x*.158)
  const y=.045*(-151-x)+6*ease(-211,-230,x)+13*ease(-236,-251,x)
    +20*ease(-249,-262,x)+19*ease(-264,-276,x)+6*ease(-270,-288,x)
  const width=4.6+.94*sin(.13*x)+1.92*ease(-220,-189,x)
  return {z,y,width}
}
export function brookEdge(x,z){
  if(x< -287||x> -142||z< -88||z> -28)return Infinity
  const channel=brook(x)
  return abs(z-channel.z)-channel.width
}

// Runoff on the final survey grid. Accumulate drainage in downhill order,
// then spread stream incision across nearby samples. The route, the shore
// and the measured bed above Veil Falls are excluded from erosion.
export function erode(xyz,survey,w){
  const size=w*w,links=new Int32Array(size),head=new Int32Array(4096)
  const flow=new Float32Array(size),cut=new Float32Array(size)
  // Quantise to 20 cm bands. Cells drain only to a strictly lower band.
  const bucket=k=>min(4095,max(0,floor(xyz[k*3+1]*5)))
  for(let j=1;j<w-1;j++)for(let i=1;i<w-1;i++){
    const k=i+j*w,h=bucket(k)
    if(h<6||survey[k*3]<31)continue
    links[k]=head[h];head[h]=k
    flow[k]=1
  }
  const offsets=[-1,1,-w,w,-w-1,-w+1,w-1,w+1]
  for(let h=head.length-1;h>0;h--)for(let k=head[h];k;k=links[k]){
    let low=k,slope=0
    const distX=xyz[(k+1)*3]-xyz[k*3],distZ=xyz[(k+w)*3+2]-xyz[k*3+2]
    const diagonal=sqrt(distX*distX+distZ*distZ)
    for(let j=0;j<8;j++){
      const i=k+offsets[j],drop=h-bucket(i)
      const steep=drop/(j<2?distX:j<4?distZ:diagonal)
      if(steep>slope){slope=steep;low=i}
    }
    const depth=Math.log2(1+flow[k])
    const pitch=slope/5
    if(low!==k)flow[low]+=flow[k]
    // A stream scours steep slopes and leaves a sediment fan on flatter land.
    cut[k]=min(14,depth)*(1.13*ease(.06,.73,pitch)-.22)
  }
  const wash=new Float32Array(size)
  for(let k=w+1;k<size-w-1;k++)wash[k]=(cut[k-1]+2*cut[k]+cut[k+1])*.25
  for(let k=w+1;k<size-w-1;k++){
    const i=k*3,x=xyz[i],z=xyz[i+2]
    const scale=ease(37,149,survey[i])*ease(3,23,survey[i+1])
    if(!scale||z< -255&&z> -598&&abs(x)<110||brookEdge(x,z)<7)continue
    const incision=.29*cut[k]+.1775*(wash[k-w]+2*wash[k]+wash[k+w])
    xyz[i+1]-=scale*incision*(.51+1.42*ease(90,320,xyz[i+1]))
  }
  // A few thermal weathering passes transfer material between adjacent
  // vertices only where an exposed crest exceeds the limiting slope.
  for(let step=0;step<4;step++){
    wash.fill(0)
    for(let k=w+1;k<size-w-1;k++){
      const i=3*k
      if(survey[i]<169||abs(xyz[i])<676&&abs(xyz[i+2])<676||k%w===w-1)continue
      for(let side=0;side<2;side++){
        const j=side?k+w:k+1
        const axis=side?2:0
        const excess=abs(xyz[i+1]-xyz[j*3+1])-1.08*(xyz[3*j+axis]-xyz[i+axis])
        if(excess<=0)continue
        const shift=excess*(xyz[i+1]>xyz[j*3+1]?.19:-.19)
        wash[k]-=shift;wash[j]+=shift
      }
    }
    for(let k=0;k<size;k++)xyz[k*3+1]+=wash[k]
  }
}
