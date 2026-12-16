import {bench,m,group,pi,tau} from './studio.js'
import {watchStair} from './high-plan.js'
import {spiral} from './plan.js'
import {arc,flight,endGuard,lamp,runner} from './stairtower.js'

// Library entrance faces into the cabin. Both upper landings open onto
// the lake side. All angles and heights are shared with walkHeight.
export function libraryStair(parent){
  const {x,z,levels,angles}=watchStair
  const b=bench(group(parent,'Library stair',x,0,z))
  const [lo,,top]=levels,h=spiral.half
  b.drum(m.ebony,0,(lo+top)/2+.34,0,.18,top-lo+.788,.168,16)
  b.ball(m.jewel,0,top+.751,0,.146,.221,.146,12)
  b.drum(m.oak,0,lo-.154,0,1.13,.12,1.174,40)
  b.drum(m.blue,0,top+1.83,0,1.2,.147,1.15,40)
  b.box(m.oak,0,lo-.051,1.218,1.274,.099,.489)
  b.box(runner,0,lo-.002,1.219,.931,.009,.434)
  for(const y of levels.slice(1)){
    b.box(m.oak,0,y-.053,-1.19,1.148,.102,.421)
    b.box(runner,0,y,-1.219,.937,.009,.354)
  }
  for(let j=0;j<levels.length;j++){
    const y=levels[j],a=angles[j],ceiling=levels[j+1]??top+1.804
    const u=a-h,v=a+h
    // Reveal the full width of each opening between the circular drum and
    // the flat gallery wall. The library has a deeper masonry threshold.
    const side=j===0?1:-1,reach=j===0?1.455:1.203
    for(const s of [-1,1]){
      b.box(m.ebony,s*.628,y+.799,side*(reach+.81)/2,.109,1.656,reach-.81)
      b.box(m.brass,s*.569,y+.804,side*1.023,.016,1.602,.052)
      for(const t of [.122,1.44])b.box(m.gold,s*.621,y+t,side*(reach+.81)/2,.134,.036,reach-.81)
    }
    b.box(m.ebony,0,y+1.62,side*(reach+.82)/2,1.328,.108,reach-.82)
    b.box(m.gold,0,y+1.558,side*1.02,1.201,.018,.041)
    arc(b,m.oak,u,v,y-.132,y-.007,.151,1.182,16)
    arc(b,runner,u,v,y-.008,y,.23,1.182,16)
    for(const r of [.36,.888])arc(b,m.gold,u,v,y,y+.002,r,r+.012,16)
    for(const edge of [u,v])for(const r of [.27,.985]){
      const post=[Math.sin(edge)*r,y+.253,Math.cos(edge)*r]
      b.drum(m.oak,...post,.034,.538,.038,8)
      b.ball(m.gold,post[0],y+.557,post[2],.044,.07,.044,8)
    }
    if(j===0||y===top)endGuard(b,y,j===0?u:v)
    b.drum(m.brass,0,y+.206,0,.195,.498,.201,16)
    // Paneled lining covers the sawn edges of the tower and roof beams.
    const span=tau-2*h
    arc(b,m.oak,v,v+span,y-.055,ceiling-.055,1.064,1.172,40)
    for(const dh of [.15,1.451,1.596])
      arc(b,m.brass,v,v+span,y+dh,y+dh+.037,1.047,1.181,40)
    for(let i=0;i<=12;i++){
      const t=v+i*span/12
      b.drum(m.gold,1.063*Math.sin(t),(y+ceiling)/2-.055,1.063*Math.cos(t),.027,ceiling-y,.025,7)
    }
    if(ceiling-y>1.844)arc(b,m.oak,u,v,y+1.596,ceiling-.055,1.064,1.172,10)
    for(let k=0;k<2;k++)arc(b,m.brass,k*pi,(k+1)*pi,ceiling-.092,ceiling-.015,1.028,1.18,24)
    if(y!==top){
      const sweep=angles[j+1]-a-2*h
      flight(b,y,ceiling,v,sweep,j===0?52:34)
      for(let t=.1;t<.95;t+=.22)lamp(b,v+t*sweep,.984,y+t*(ceiling-y)+.945,true)
    }
    lamp(b,v,1.04,y+.932,true)
  }
  b.end()
}
