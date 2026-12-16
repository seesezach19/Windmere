import {bench,group,grid,m,sin,cos,half,pi} from './studio.js'

// Outboard half-shells between the pressure drums and the stone sill.
// Leave both axles clear so the existing leg links retain their full travel.
export function shoulders(shell){
  const b=bench(group(shell,'Enamel saddles'))
  for(const side of [-1,1]){
    b.local(0,0,0,side<0?pi:0)
    // The metal rises at the ends to meet each of the two drum housings.
    const point=(s,t,d=0)=>{
      const bow=1-s*s
      const y=5.49+.096*bow+.29*s*s+(1.13-.52*bow)*t
      return [s*3.91,y,3.64+.39*sin(t*pi*.849)+.227*bow+d]
    }
    b.put(m.blue,grid(60,10,point))
    for(const t of [0,.115,.887,1]){
      const rim=Array.from({length:29},(_,i)=>point(i/14-1,t,.012))
      b.line(t===0||t===1?m.brass:m.gold,rim,t===0||t===1?.053:.016,46,6)
    }
    for(let k=-11;k<=11;k++){
      const s=k/11
      for(const t of [.223,.789])b.ball(m.gold,...point(s,t,.035),.032,.032,.022,6)
      if(k%3===0)b.line(m.copper,[0,.3,.6,1].map(t=>point(s,t,.011)),.033,9)
    }
    // Swept laminations carry the brass rims up and over the shoulders.
    for(const sign of [-1,1]){
      const arch=(t,k,z)=>{
        const a=-.394+1.697*t
        const r=1.017+.286*k
        return [sign*(3.78-r*cos(a)),4.77+r*sin(a),z]
      }
      const arc=(k,z)=>Array.from({length:17},(_,j)=>arch(j/16,k,z))
      for(const k of [0,1])b.line(m.brass,arc(k,3.928),.052,24,8)
      b.put(m.blue,grid(18,4,(u,v)=>arch(sign>0?u:1-u,v,3.91)))
      b.put(m.steel,grid(18,2,(u,v)=>arch(sign>0?u:1-u,0,3.49+.419*v)))
      for(let i=0;i<11;i++)b.ball(m.gold,...arch(i/10,.53,3.921),.045,.045,.031,7)
      const x=sign*3.537
      for(const s of [-1,1]){
        const p=x+.086*s
        const line=[[x-sign*.397+.102*s,5.65,3.974],[p,5.969,4.123],
          [p,6.395,4.151],[p+.108*sign,6.798,4.087],[p+.18*sign,6.981,3.711]]
        b.line(s===1?m.copper:m.brass,line,.074,18,9)
      }
      for(let j=0;j<3;j++){
        b.box(j===1?m.blue:m.brass,x,6.201+.128*j,4.133,.397,j===1?.156:.094,.225)
      }
      b.drum(m.gold,x,6.332,4.251,.093,.056,.084,8,[half,0,0])
      b.ball(m.jewel,x,6.332,4.29,.051,.051,.034)
      for(let j=0;j<3;j++){
        const path=[0,.2,.44,.684,.875,1].map(t=>[
          sign*(.241+2.652*t),4.425-.161*j-.46*sin(pi*t)+.121*t,
          3.263+.2*t+.35*sin(pi*t)+.11*j])
        b.line(j===0?m.brass:m.copper,path,.063,18,8)
      }
    }
    // A lapis keel around the upper rim of the hanging engine room.
    b.line(m.brass,[[-3.21,4.613,3.47],[-2.27,3.864,3.42],[0,3.755,3.31],
      [2.27,3.864,3.42],[3.21,4.613,3.47]],.083,32,8)
  }
  b.end()
}
