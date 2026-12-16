import {bench,grid,m,sin,cos,pi,seed,group} from './studio.js'

// Embroider a branching oak directly onto the curved surface in cloth coordinates.
function oak(b,mat,at){
  const rng=seed(531)
  function ribbon(x,y,u,v,r,s){
    const a=Math.atan2(v-y,u-x)
    b.put(mat,grid(1,3,(f,t)=>{
      const d=(f*2-1)*(r+(s-r)*t)
      return at(x+(u-x)*t-d*sin(a),y+(v-y)*t+d*cos(a))
    }))
  }
  function sprig(x,y,len,a,n){
    const u=x+len*sin(a),v=y+len*cos(a)
    ribbon(x,y,u,v,.009+n*n*.004,.007+(n-1)**2*.004)
    if(n===0){
      for(let i=-1;i<=1;i++){
        const ang=a+i*1.06
        b.put(mat,grid(1,4,(f,t)=>{
          const d=.04*(2*f-1)*(.02+.98*sin(pi*t)),l=.143*t
          return at(u+l*sin(ang)+d*cos(ang),v+l*cos(ang)-d*sin(ang))
        }))
      }
    }else{
      sprig(u,v,len*(.66+.23*rng()),a*.86-.59+rng()*.225,n-1)
      sprig(u,v,len*(.67+.17*rng()),a*.86+.56-rng()*.21,n-1)
    }
  }
  ribbon(0,-.79,0,-.06,.069,.082)
  sprig(0,-.21,.356,0,4)
  for(const d of [-1,1]){
    sprig(0,-.33,.38,d*.94,3)
    sprig(0,-.12,.285,d*.58,3)
    for(let i=1;i<=4;i++){
      const x=d*i*.12
      ribbon(0,-.47-i*.07,x*.55,-.74,.052,.032)
      ribbon(x*.55,-.74,x,-.766-i*.027,.034,.006)
    }
  }
}
function seam(b,f,at,r=.017,n=15){
  b.line(f,Array.from({length:n+1},(_,i)=>at(i/n)),r,n,5)
}
export function banner(parent,x,y,z,a=0,size=1){
  const g=group(parent,'Royal standard',x,y,z,a)
  g.scale.setScalar(size)
  // Let the cloth swing on its rings while the brass yard stays in the wall.
  const fabric=bench(group(g,'Rowan pennon',0,0,.24))
  const at=(u,v,d=0)=>[(2*u-1)*.767+.084*sin(6*v)*(1-v),
    4.96*(v-1)+Math.abs(u-.5)*1.44*(1-v)**11,
    -.05+.073*cos(18*u+2*v)+.062*sin(9*u-3*v)+.3*(1-v)**2+d]
  fabric.put(m.cloth,grid(28,32,at))
  for(const u of [.016,.062,.938,.984])seam(fabric,m.gold,v=>at(u,v,.008),u<.03||u>.97?.023:.01)
  for(const v of [.008,.03,.974])seam(fabric,m.thread,u=>at(u,v,.008),.019,32)
  oak(fabric,m.thread,(x,y)=>at(.5+x*.396,.6+y*.158,.023))
  fabric.end()
  const b=bench(g)
  b.rod(m.brass,[-1,0,.24],[1,0,.24],.052)
  for(const d of [-1,1]){
    b.ball(m.gold,1.01*d,0,.24,.096)
    b.rod(m.gold,[.865*d,-.17,-.28],[.865*d,0,.24],.045)
  }
  for(let i=0;i<=4;i++)b.ring(m.gold,(i-2)*.334,-.023,.24,.095,.02,[0,pi/2,0],10)
  b.end()
}
