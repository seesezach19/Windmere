import {levitatingGem} from './levitating-gem.js'
import {flask} from './tinctures.js'
import {m,bench,group,pi,half,tau,sin,cos,seed} from './studio.js'
import {flat,finish,bright,ember,ice,mist,iris,silver,foil,teal,wine,peacock,night,nebula,sun,spark,star,armillary,fabric,dial} from './enamel.js'
import {walnut,mahogany,leather,parchment} from './timber.js'
import {reliefAtlas} from './chart-relief.js'

const sides=[-1,1]
const moss=finish('Relief • wooded headlands',0x518250,.08,.71)
const juniper=finish('Juniper',0x1e6345,.03,.62)
const sprout=finish('Lime shoots',0x89ad43,.04,.59)
const fruit=finish('Citrus',0xff9524,.05,.48)
const glass=finish('Fine blown glass',0xa9f8eb,.4,.13,{transparent:true,opacity:.22,depthWrite:false})
function table(b,w,d,h,cloth){
  for(const a of sides)for(const c of sides){
    const x=a*(w/2-.085),z=c*(d/2-.08)
    b.drum(walnut,x,h*.45,z,.032,h*.86,.062,8)
    for(const y of [.07,h-.115])b.drum(m.brass,x,y,z,.053,.028,.055,8)
    b.ball(walnut,x,.033,z,.053,.032,.052)
  }
  b.box(walnut,0,h-.074,0,w-.081,.116,d-.081)
  b.box(m.brass,0,h-.046,0,w,.024,d)
  b.box(mahogany,0,h-.018,0,w+.025,.036,d+.025)
  if(cloth)b.box(cloth,0,h+.003,0,w-.04,.006,d-.04)
  for(const s of sides){
    b.box(m.gold,0,h-.102,s*(d/2-.04),w-.132,.009,.009)
    for(let j=-1;j<=1;j++)b.ball(foil,j*w*.247,h-.071,s*(d/2-.032),.017)
  }
}
function shelf(b,w,n,rng,books){
  const h=n*.222
  b.box(walnut,0,h/2,-.094,w,h,.048)
  for(const s of sides)b.box(mahogany,s*(w*.5-.021),h/2,0,.047,h,.23)
  for(let j=0;j<=n;j++){
    const y=j*.222+.021
    b.box(walnut,0,y,0,w+.02,.039,.247)
    b.box(foil,0,y+.003,.124,w,.006,.006)
    if(j===n)break
    let x=-w/2+.056
    while(x<w/2-.131){
      const i=Math.floor(rng()*5),t=.086+rng()*.082
      if(books){
        const d=.028+.045*rng()
        b.box([leather,teal,night,mahogany,m.ink][i],x+d/2,y+.02+t/2,.031,d,t,.147)
        for(const v of [.21,.79])b.box(m.gold,x+d/2,y+.02+t*v,.106,d,.007,.004)
        x+=d+.004
      }else{
        flask(b,i,x+.038,y+.02,.037,t*.25)
        x+=.126
      }
    }
  }
}
function chart(b,w,d){
  b.box(parchment,0,.006,0,w,.011,d)
  for(const s of sides)b.rod(parchment,[s*w/2,.021,-d*.52],[s*w/2,.021,d*.52],.022)
  for(const r of [.127,.27,.374])b.ring(m.ink,0,.013,0,r*d,.002,flat,24,4)
  for(let j=0;j<8;j++){
    const a=j*pi/4
    b.box(m.copper,.2*d*sin(a),.014,.2*d*cos(a),.004,.002,.4*d,[0,a,0])
  }
}

export function livingMap(root,hangings=true){
  const b=bench(root)
  table(b,1.849,1.361,.418,teal)
  for(const s of sides){
    b.box(foil,s*.891,.431,0,.019,.009,1.298)
    b.box(foil,0,.431,s*.641,1.769,.009,.019)
  }
  for(const s of sides){
    b.local(s*1.48,0,s*1.792,s>0?pi:0)
    table(b,.814,.4,.487)
    chartOnDesk(b)
    if(s>0)armillary(b,.232,.647,0,.14)
    else for(let i=0;i<5;i++)b.rod(parchment,[.18+i*.034,.51,-.152],[.18+i*.034,.51,.167],.019)
    if(!hangings)continue
    b.local(0,0,s*2.046,s>0?pi:0)
    fabric(b,1.24,2.202,0,.604,1.57,peacock,s>0?'sun':'moon')
    b.drum(walnut,-1.241,1.446,0,.453,.081,.45,32,flat)
    b.drum(nebula,-1.241,1.446,.046,.414,.022,.413,32,flat)
    dial(b,-1.241,1.446,.062,.429)
    for(let j=0;j<8;j++){
      const a=tau*j/8
      b.rod(j%2===0?foil:bright,[-1.241,1.446,.065],[-1.241+.354*cos(a),1.446+.354*sin(a),.066],.017,.001)
      spark(b,bright,-1.241+.246*cos(a+.32),1.446+.246*sin(a+.32),.071,.014)
    }
    b.ball(foil,-1.241,1.446,.082,.053)
  }
  b.end()
  return reliefAtlas(root)
}
function chartOnDesk(b){
  b.box(parchment,-.118,.49,.01,.377,.01,.272,[0,.081,0])
  b.ring(m.ink,-.123,.496,.01,.097,.003,flat)
  for(let i=0;i<6;i++)b.box(m.ink,-.123,.496,.01,.197,.002,.002,[0,i*pi/6,0])
}

function still(root){
  const b=bench(root),rng=seed(3118)
  table(b,1.737,.927,.44,night)
  // A copper alembic, water-cooled worm and receiver.
  for(const x of [-.576,.622]){
    b.drum(walnut,x,.485,.023,.17,.069,.185,18)
    b.drum(foil,x,.524,.023,.187,.014,.187,18)
    b.ring(ember,x,.536,.023,.13,.009,flat)
  }
  b.ball(m.copper,-.576,.696,.023,.198,.184,.198,18)
  b.drum(m.brass,-.576,.918,.023,.111,.211,.053,16)
  b.drum(foil,-.576,.851,.023,.117,.025,.12,16)
  b.ring(m.gold,-.576,.69,.023,.198,.014,flat)
  b.drum(m.brass,-.576,1.081,.023,.063,.163,.05,16)
  b.line(m.copper,[[-.576,1.12,.023],[-.537,1.37,-.053],[-.161,1.432,-.123],[.319,1.365,-.11],[.513,1.24,.02]],.027,28)
  const coil=Array.from({length:75},(_,j)=>{
    const a=j/74*8*pi
    return [.622-.109*cos(a),1.24-j*.384/74,.02+.114*sin(a)]
  })
  b.line(foil,[...coil,[.622,.801,.02],[.622,.763,.02]],.016,114,6)
  b.ball(glass,.622,.655,.023,.134,.131,.134,16)
  b.ball(mist,.622,.609,.023,.115,.072,.114,14)
  b.drum(glass,.622,.767,.023,.053,.098,.047,12)
  b.ring(m.gold,.622,.811,.023,.049,.01,flat)
  b.drum(m.brass,0,.483,.07,.214,.074,.17,20)
  b.drum(teal,0,.53,.07,.17,.041,.197,20)
  for(const r of [.084,.146,.189])b.ring(m.gold,0,.552,.07,r,.003,flat,48)
  b.ring(ice,0,.553,.07,.16,.004,flat,48)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    b.box(foil,.122*sin(a),.553,.07+.122*cos(a),.005,.004,i%3?.021:.041,[0,a,0])
  }
  for(const a of [-.53,.53]){
    b.ring(foil,0,.882,.07,.291,.008,[a,a,0],64)
    b.ring(m.gold,0,.882,.07,.301,.002,[a,a,0],64)
  }
  for(let i=0;i<7;i++)flask(b,i%5,-.52+.172*i,.447,.337,.03+.037*rng())
  for(const [x,z] of [[-1.48,-1.8],[1.45,-1.81],[1.46,1.84]]){
    b.local(x,0,z,z>0?pi:0)
    table(b,1.01,.398,.451)
    b.local(x,.452,z,z>0?pi:0)
    shelf(b,.96,z>0?3:5,rng,x<0)
  }
  b.end()
  return levitatingGem(root)
}
function wheelhouse(root){
  const g=group(root,'Shipwright’s binnacle',1.067,0,0,-half),b=bench(g)
  table(b,1.476,.456,.476,teal)
  b.box(walnut,0,.556,-.117,1.44,.184,.163)
  b.box(foil,0,.656,-.118,1.45,.019,.178)
  for(let i=-3;i<=3;i++){
    b.drum(i%2?m.pearl:m.blue,i*.196,.556,-.031,.078,.029,.078,20,flat)
    b.ring(m.gold,i*.196,.556,-.01,.077,.008,undefined,18)
    b.box(i%2?m.ink:bright,i*.196,.556,-.009,.007,.106,.009,[0,0,.64*i])
  }
  b.drum(walnut,0,.779,-.145,.124,.291,.084,12)
  b.rod(m.brass,[0,.811,-.144],[0,.811,.174],.057)
  for(const s of sides){
    b.local(s*1.42,0,-.273)
    table(b,.68,.58,.48,m.blue)
    b.drum(m.brass,0,.536,0,.174,.08,.151,16)
    b.drum(foil,0,.593,0,.169,.041,.194,20)
    if(s>0){
      b.drum(m.blue,0,.617,0,.183,.021,.183,32)
      for(let i=0;i<32;i++){
        const a=i*pi/16
        b.box(i%4===0?bright:foil,.151*sin(a),.631,.151*cos(a),.007,.007,i%4===0?.057:.018,[0,a,0])
      }
      b.ball(glass,0,.625,0,.175,.121,.175,16)
    }else armillary(b,0,.828,0,.216)
    for(let i=-1;i<=1;i++){
      const x=s*(.482+.083*i)
      b.local()
      b.rod(m.brass,[x,.476,.063],[x,.681,.063+.077*i],.013)
      b.ball(i===1?wine:m.ink,x,.681,.063+.077*i,.029)
    }
  }
  b.end()
  const hand=group(g,'True north',1.42,.65,-.273),needle=bench(hand)
  for(const s of sides)needle.rod(s>0?wine:silver,[0,0,0],[0,0,s*.136],.03,.001,5)
  needle.end()
  const wheel=group(g,'Lake helm',0,.811,.192),w=bench(wheel)
  for(const r of [.21,.243])w.ring(walnut,0,0,0,r,.024)
  w.ring(m.gold,0,0,.019,.227,.008)
  for(let j=0;j<10;j++){
    const a=j*tau/10,u=sin(a),v=cos(a)
    w.rod(m.brass,[0,0,0],[.317*u,.317*v,0],.014)
    w.ball(mahogany,.319*u,.319*v,0,.022,.054,.022,8,[0,0,-a])
    w.ball(foil,.365*u,.365*v,0,.017)
    w.ball(foil,.226*u,.226*v,.026,.011)
  }
  w.drum(m.gold,0,0,.009,.074,.055,.077,16,flat)
  w.drum(m.blue,0,0,.041,.062,.021,.063,16,flat)
  star(w,bright,0,0,.061,.048)
  w.end()
  const desk=bench(group(root,'Helm log',-1.4,0,1.73,pi))
  table(desk,1.14,.437,.472,leather)
  desk.local(0,.479,0,.147)
  chart(desk,.67,.321)
  desk.end()
  return (phase,path)=>{
    hand.rotation.y=half-(path?.angle??phase)
    wheel.rotation.z=.163*sin(2*phase)+.084*sin(path?.angle??0)
  }
}

function roofGarden(root){
  const b=bench(root),rng=seed(522)
  const lake=finish('Deep turquoise cloisonné',0x24799d,.28,.14,{emissive:0x094159})
  for(const [r,y,h,f,t] of [[.57,.054,.088,m.ash,.57],[.567,.125,.089,m.chalk,.498],
    [.491,.201,.091,teal,.551],[.565,.26,.043,foil,.551],[.49,.261,.032,lake,.484],
    [.155,.372,.218,m.chalk,.064],[.073,.525,.101,m.ash,.273],[.279,.594,.045,foil,.266],[.241,.613,.022,lake,.235]])
    b.drum(f,0,y,0,r,h,t,32)
  b.ball(sun,0,.794,0,.091,.091,.091,16)
  b.ring(m.gold,0,.794,0,.151,.009,[.371,.531,.47])
  const spangles=group(root,'Spring • falling beads'),drops=bench(spangles)
  for(let i=0;i<9;i++){
    const a=tau*i/9,x=sin(a),z=cos(a)
    const arc=t=>[x*(.219+.192*t),.617+.103*t-.45*t*t,z*(.219+.192*t)]
    b.line(lake,[0,.33,.71,1].map(arc),.012,12)
    b.ball(ice,.414*x,.282,.414*z,.024,.009,.024)
    for(let j=0;j<4;j++)drops.ball(mist,...arc((j+.52)/4),.013,.016,.013,5)
  }
  drops.end()
  for(const s of sides){
    b.local(-1.61*s,0,1.44*s,s===1?pi:0)
    table(b,.887,.461,.21)
    b.box(peacock,0,.249,0,.831,.081,.411)
    b.box(walnut,0,.422,-.205,.897,.376,.047)
    b.box(teal,0,.43,-.165,.854,.31,.057)
    for(let j=-2;j<=2;j++)b.ball(foil,j*.145,.428,-.126,.015)
    b.local(s*1.55,0,1.47*s)
    b.drum(m.chalk,0,.183,0,.205,.32,.295,12)
    b.drum(foil,0,.332,0,.314,.053,.311,12)
    b.drum(walnut,0,.364,0,.275,.021,.273,12)
    b.line(walnut,[[0,.328,0],[.043,.612,-.02],[-.032,.911,.059],[0,1.303,0]],.049,13)
    for(let j=0;j<14;j++){
      const a=j*2.4,u=.253*sin(a),v=.243*cos(a),y=1.051+.663*rng()
      b.rod(mahogany,[0,.748,0],[u,y,v],.021,.008)
      if(j%2===0)b.ball(fruit,u,y-.114,v,.062)
      for(let k=0;k<14;k++){
        const f=k%4===0?sprout:k%3===0?moss:juniper
        b.ball(f,u+.263*(rng()-.5),y+.235*(rng()-.5),v+.249*(rng()-.5),.101,.029,.061,5,[.36,a+k,rng()-.4])
      }
    }
    for(let j=0;j<22;j++){
      const a=j*2.4,u=.228*sin(a),v=.228*cos(a)
      b.ball(sprout,u,.427,v,.111,.025,.053,5,[-.3,a,.38])
      b.ball(j%3===0?iris:wine,u,.48+rng()*.045,v,.038,.047,.045,6)
    }
  }
  b.end()
  return phase=>{spangles.position.y=.012*sin(phase*14)}
}
function attic(root){
  const doors=group(root,'Sliding archive',1.63,0,0),rng=seed(998)
  for(const s of sides){
    const door=group(doors,'Sliding shelf',0,0,s*.345,half)
    door.userData.side=s
    const d=bench(door)
    shelf(d,.658,8,rng,true)
    d.box(mahogany,0,.949,-.128,.676,1.901,.096)
    d.box(m.gold,0,1.807,0,.679,.041,.279)
    d.ball(m.brass,s*.258,.707,.137,.028,.038,.022)
    d.end()
  }
  const b=bench(root)
  b.local(-1.03,0,-.05,half)
  table(b,2.165,.59,.444,leather)
  b.local(-1.192,.451,-.05,half)
  shelf(b,1.967,2,rng,true)
  b.local(-.893,.454,-.293,half)
  chart(b,.551,.256)
  b.local(.42,0,1.6,pi)
  table(b,1.286,.56,.489)
  b.local(.42,.494,1.67,pi)
  shelf(b,1.217,5,rng,true)
  b.local(-.05,0,-1.53)
  b.box(mahogany,0,.227,0,.873,.385,.498)
  b.drum(walnut,0,.4,0,.245,.88,.245,14,[0,0,half])
  for(const s of sides)b.ring(m.brass,s*.33,.397,0,.247,.013,[0,half,0],16)
  b.box(m.gold,0,.351,.258,.086,.107,.016)
  b.local(-1.03,0,-.05,half)
  for(const s of sides){
    b.drum(m.gold,s*.848,.506,.125,.082,.096,.049,12)
    b.ball(ember,s*.848,.649,.125,.067,.117,.067)
    b.drum(m.brass,s*.848,.764,.125,.085,.06,.014,10)
  }
  b.end()
  const craft=group(root,'Unfinished airship',-.908,1.448,-.111,half)
  const ship=bench(craft)
  ship.ball(parchment,0,0,0,.628,.251,.254,20)
  for(let j=-3;j<=3;j++){
    const x=j*.146,r=.255*Math.sqrt(1-(x/.629)**2)
    ship.ring(j%2===0?m.gold:wine,x,0,0,r,.016,[0,half,0],24)
  }
  for(const s of sides){
    ship.ball(wine,-.513,s*.13,0,.184,.174,.029,8)
    for(const a of sides)
      ship.rod(walnut,[s*.362,0,.211*a],[s*.163,-.377,.085*a],.008)
  }
  ship.ball(mahogany,0,-.403,0,.264,.089,.138,12)
  ship.box(m.brass,0,-.344,0,.442,.062,.186)
  for(let i=-2;i<=2;i++)ship.ball(ember,i*.077,-.379,.126-i*i*.005,.02)
  ship.end()
  return phase=>{
    craft.position.y=1.456+.043*sin(phase*2)
    craft.rotation.z=.09*cos(phase)
  }
}
const makers={maproom:livingMap,bridge:wheelhouse,alchemy:still,attic,clouds:roofGarden}
export function instruments(id,root){return makers[id](root)}

