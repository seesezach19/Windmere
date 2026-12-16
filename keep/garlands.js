// The stone arch and floating island share the same climbing plants. Each
// strand and its pendant blossoms are geometry in the cliff's existing batch.
// The fifth value in a surface sample is the vertex's wind response.
export function garland(surface,paint,phase,spine){
  const {sin,cos,max,min,PI}=Math
  const bloom=paint===8,turn=2*PI
  const rows=15,axis=Array.from({length:rows+1},(_,i)=>spine(i/rows))
  surface(4,rows,7,(u,v,i,j)=>{
    const [x,y,z,r]=axis[j],a=u*turn
    const width=r*(.235+.06*cos(3*a+phase-v*12)+.07*sin(v*21+phase))
    return [x+width*cos(a),y,z+width*sin(a),.67+.19*cos(a+phase)-.28*v,v*v]
  })
  // Wisteria racemes hang below the leaves. Each spray opens out at
  // the top, then tapers into a loose tip. Its attachment point follows
  // exactly the same wind displacement as the supporting stem.
  for(let k=1;k<rows;k++)for(let l=0;l<3;l++){
    const [x,y,z,r]=axis[k],t=k/rows
    const a=phase+k*2.4+l*2.09,c=cos(a),s=sin(a)
    const size=r*(.77+.26*cos(k*4.36+phase+5*l))
    const flutter=v=>min(1,t*t+v*max(.04,t*.16))
    if(bloom&&k>2&&(l!==0||k>8)){
      const reach=size*(.78+.31*cos(2.48*k+phase))
      const fall=size*(2.12+.87*cos(a))
      for(const side of [-1,1])surface(3,2,paint,(u,v)=>{
        const angle=turn*u+a+.72*v+side,fold=cos(2*angle)
        const width=size*(.025+.39*sin(PI*v))*(1+.18*fold)
        const w=width*sin(angle)+size*.31*side*min(1,v*2)
        const d=reach*(1.+.26*side)*min(1,v*2)+width*cos(angle)
        const drop=v*fall*(.89+.24*side)+.24*width*fold
        return [x+c*d+s*w,y-drop,z+s*d-c*w,
          .59+.38*v+.2*fold+.22*sin(a+side),flutter(v)]
      })
    }else{
      surface(2,3,7,(u,v)=>{
        const blade=.031+sin(Math.pow(v,.76)*PI),fold=1-Math.abs(2*u-1)
        const width=blade*size*.54,w=width*(2*u-1)+.18*v*v*size*cos(a*3)
        const d=size*(1.28*v+.16*fold*blade)
        const drop=size*(v*(1.24+.52*sin(a))-.54*blade)+.48*width*fold+.36*w*cos(a)
        return [x+c*d+s*w,y-drop,z+s*d-c*w,
          .31+.67*v+.42*fold+.16*sin(a),flutter(v)]
      })
    }
  }
}
