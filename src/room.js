import * as T from 'three'
import {group, workshop, pi, seed, V} from './craft.js'
import {makeFabric} from './drapery.js'
import {balcony} from './balcony.js'
import {lanterns} from './lanterns.js'
import {block,extrude,projectStone,stonework} from './masonry.js'

export function makeRoom(root,kit,masonry=stonework()){
  const rnd=seed(101)
  const oak=kit.wood(0x75503b), upright=kit.wood(0x694632,'y')
  const mahogany=kit.wood(0x41291e), caramel=kit.wood(0x9d714a)
  const gold=kit.metal(0xc1965a), bronze=kit.metal(0x735340)
  const masonryA=kit.stone(0x8d8070),masonryB=kit.stone(0xa29582)
  const lead=kit.metal(0x393231)
  const panel=kit.wood(0x493831,'y')
  const w=workshop(root)
  const {box,rod,ball}=w
  const boards=[0x906345,0x866149,0x6e503e,0x735039,0x7e573d,0x976b4b].map(c=>kit.wood(c,'z'))
  box(mahogany,0,4.408,0,9.42,.12,8.4)
  box(mahogany,0,-.22,0,9.42,.27,8.2)
  for(let i=0;i<32;i++){
    const x=(i-15.5)*9/32
    let z=-4
    while(z<3.999){
      const len=Math.min(4-z,z===-4?.62+rnd()*2.48:2.27+rnd()*1.25)
      box(boards[Math.floor(rnd()*boards.length)],x,-.05,z+len/2,9/32-.002,.1,len-.003,.006)
      if(len>.21)for(const dx of [-.091,.091])for(const dz of [.045,len-.045]){
        rod(bronze,[x+dx,-.004,z+dz],[x+dx,.0005,z+dz],.008,.008,6)
      }
      z+=len
    }
    box(i%3?oak:upright,x,4.31,0,.279,.12,8.4,.006)
  }
  block(w,masonry,-4.62,2.14,0,.24,4.32,8.1)
  // The rear gallery begins between the settee and the east shelves.
  block(w,masonry,-1.54,2.14,4.12,6.34,4.32,.24)
  block(w,masonry,3.96,2.14,4.12,1.5,4.32,.24)
  block(w,masonry,2.42,3.704,4.12,1.58,1.192,.24)
  for(let i=0;i<5;i++){
    const z=i*1.96-3.92
    box(mahogany,0,4.12,z,9.15,.27,.32,.033)
    box(oak,0,3.973,z,9.15,.084,.265,.018)
    box(gold,0,3.928,z,8.95,.015,.18)
    for(const side of [-1,1]){
      if(side===-1&&i===1)continue // chimney fills this corner
      for(let s=0;s<3;s++){
        box(s===1?gold:oak,side*(4.31-s*.052),3.87-s*.096,z,.63-.18*s,.11,.38,.025)
      }
      const pt=[[4.43,2.984],[4.31,3.39],[4.01,3.708],[3.48,3.88],[2.91,3.977]].map(([x,y])=>[side*x,y,z])
      w.pipe(mahogany,pt,.132)
      w.pipe(caramel,pt.map(([x,y,z])=>[x,y-.105,z]),.039)
      w.pipe(gold,pt.map(([x,y,z])=>[x,y-.135,z]),.012)
      for(const f of [-1,1]){
        w.pipe(oak,pt.map(([x,y,z])=>[x,y+.006,z+f*.118]),.041)
        for(const [x,y] of pt.slice(1,-1))ball(bronze,x,y,z+f*.161,.024,.024,.009,8)
      }
    }
  }
  // Recessed timber coffers with chamfered rails, bosses and corner leaves.
  const rails=[-4.41,-2.32,0,2.32,4.41]
  for(const x of rails){
    box(mahogany,x,4.1,0,.21,.29,8.1,.018)
    box(oak,x,3.97,0,.238,.06,8.1,.009)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=(rails[i]+rails[i+1])/2,z=1.96*(j-1.5),b=rails[i+1]-rails[i]
    for(const side of [-1,1]){
      for(const [k,m,y] of [[.149,oak,4.155],[.211,caramel,4.204]]){
        box(m,x+side*(b*.5-k),y,z,.097,.104,1.965-2*k,.011)
        box(m,x,y,z+side*(.98-k),b-2*k+.08,.104,.096,.011)
      }
      for(const sign of [-1,1]){
        const u=x+side*(b/2-.412),v=z+sign*.562
        box(mahogany,u,4.208,v,.517,.079,.067,.009,[0,side*sign*pi/4,0])
        ball(bronze,u,4.17,v,.046,.032,.046,7)
      }
    }
    box(mahogany,x,4.208,z,.342,.087,.342,.014,[0,pi/4,0])
    w.ring(oak,x,4.162,z,.132,.023,[pi/2,0,0])
    ball(bronze,x,4.145,z,.073,.058,.073,9)
  }
  // Dado panels and layered cornices continue around the room.
  for(const [x,z,angle,width] of [[0,4,pi,9],[-4.5,0,pi/2,8],[4.5,0,-pi/2,8]]){
    const side=group(root,x,0,z)
    side.rotation.y=angle
    const f=workshop(side)
    const high=x===4.5?.65:1.04
    function dado(m,y,offset,h,d,r){
      if(z===4&&y<3){
        f.box(m,1.435,y,offset,6.13,h,d,r)
        f.box(m,-3.855,y,offset,1.29,h,d,r)
      }else f.box(m,0,y,offset,width,h,d,r)
    }
    dado(panel,high/2,.023,high,.05)
    for(let i=-width;i<=width;i++)if(z!==4||i< -6.42||i> -3.26)
      f.box(upright,i*.5,high/2,.062,.042,high,.04,.007)
    for(const [y,thick,deep,m] of [[.07,.14,.148,mahogany],[.154,.036,.133,oak],[high,.115,.15,oak],[high-.07,.016,.12,gold],[3.87,.18,.16,mahogany],[3.77,.04,.18,caramel],[3.728,.024,.112,gold]]){
      dado(m,y,deep*.5,thick,deep,.009)
    }
    f.finish()
  }
  for(const x of [-4.39,4.39])for(const z of [-3.85,3.85])box(upright,x,2,z,.27,4,.29,.03)
  w.finish()
  const cloth=makeFabric()
  const windows=[]
  const glass=new T.MeshStandardMaterial({color:0x8d9e9b,roughness:.17,metalness:.36,transparent:true,opacity:.135,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.3})
  const amber=new T.MeshStandardMaterial({color:0x773920,emissive:0xa85622,emissiveIntensity:.29,roughness:.19,metalness:.21,transparent:true,opacity:.74,depthWrite:false,side:T.DoubleSide})

  function arcade(parent,width,bays){
    const frame=workshop(parent)
    const {box,rod,ball,ring,pipe}=frame
    let edge=-width/2
    const plaster=(from,to)=>block(frame,masonry,(from+to)/2,2.125,-.12,to-from,4.25,.24)
    for(const {x,r,sill,curtains,door} of bays){
      const spring=door?2.53:2.427, rise=Math.min(1.22,r*1.28)
      plaster(edge,x-r)
      edge=x+r
      if(sill)block(frame,masonry,x,sill/2,-.12,r*2,sill,.24)
      // Pointed archivolts and cusped tracery over the moving casements.
      const profile=(a,k=0,z=0)=>[x+Math.cos(a)*(r+k),spring+Math.sin(a)*(rise+k)*(1-.31*Math.abs(Math.cos(a))),z]
      const path=new T.Shape()
      path.moveTo(x-r,4.25)
      for(let i=0;i<=48;i++){
        const [xx,yy]=profile(pi-i*pi/48)
        path.lineTo(xx,yy)
      }
      path.lineTo(x+r,4.25)
      path.closePath()
      frame.place(masonry,projectStone(new T.ExtrudeGeometry(path,{bevelEnabled:false,depth:.24})),0,0,-.24)
      const pane=new T.Shape()
      pane.moveTo(x+r,spring)
      for(let j=0;j<=48;j++)pane.lineTo(...profile(pi*j/48).slice(0,2))
      frame.place(glass,new T.ShapeGeometry(pane),0,0,-.116)
      const cuts=24
      for(let j=0;j<cuts;j++){
        const a=pi*(j+.014)/cuts,b=pi*(j+.984)/cuts
        const outer=.19+rnd()*.022
        const points=[profile(a),profile(a,outer),profile(b,outer),profile(b)].map(v=>v.slice(0,2))
        frame.place(j%3?masonryA:masonryB,extrude(points,.19,.005),0,0,-.062+rnd()*.022)
      }
      for(const [m,k,z,t] of [[oak,.035,-.142,.117],[mahogany,.011,.111,.066],[masonryA,.184,.099,.031],[gold,-.049,.108,.012],[caramel,.075,.131,.021]]){
        pipe(m,Array.from({length:25},(_,i)=>profile(i*pi/24,k,z)),t,40)
      }
      const eyeY=spring+rise*.643, eyeR=Math.min(.317,r*.242)
      ring(mahogany,x,eyeY,-.058,eyeR,.035)
      ring(bronze,x,eyeY,-.04,eyeR*.889,.012)
      for(let k=0;k<4;k++){
        const a=pi*k/2
        ring(lead,x+eyeR*.483*Math.sin(a),eyeY+eyeR*.483*Math.cos(a),-.064,eyeR*.392,.014)
      }
      frame.place(amber,new T.CircleGeometry(eyeR*.33,16),x,eyeY,-.052)
      for(const s of [-1,1]){
        const p=(u,v)=>[x+r*u*s,spring+rise*v,-.046]
        pipe(mahogany,[p(.947,.003),p(.859,.175),p(.655,.321),p(.492,.57),p(.34,.322),p(.125,.156),p(0,0)],.032,22)
        pipe(bronze,[p(.97,.018),p(.82,.252),p(.609,.433),p(.48,.646),p(.318,.4),p(.136,.219),p(.006,.08)],.012,20)
        pipe(lead,[p(.83,0),p(.78,.095),p(.653,.112),p(.583,.221),p(.5,.328),p(.42,.205),p(.363,.122),p(.23,.088),p(.183,0)],.015,18)
      }
      rod(mahogany,[x,spring,-.053],[x,eyeY-eyeR,-.053],.036)
      for(const sign of [-1,1]){
        const col=x+sign*(r+.049)
        box(masonryA,col,spring*.5,-.094,.17,spring,.395,.022)
        rod(upright,[col,.14,.097],[col,spring,.097],.071,.071,10)
        box(gold,col-sign*.052,spring*.5,.111,.018,spring,.018,.005)
        for(const [y,d,h,m] of [[.16,.278,.32,oak],[.335,.27,.052,gold],[spring-.13,.22,.19,caramel],[spring-.03,.295,.072,mahogany],[spring+.03,.274,.035,gold]]){
          box(m,col,y,-.084,d,h,.455,.012)
        }
        for(const y of [.16,spring-.13])ball(gold,col,y,.149,.048,.048,.021)
      }
      box(oak,x,spring,-.10,r*2,.082,.23,.013)
      box(gold,x,spring-.036,.019,r*2,.018,.024)
      if(sill){
        box(mahogany,x,sill-.126,.001,2*r+.12,.177,.38,.026)
        box(caramel,x,sill-.04,.025,2*r+.32,.107,.56,.019)
        box(gold,x,sill-.098,.223,2*r+.15,.014,.025)
        for(let i=0;i<2*r/.31;i++){
          box(masonryA,x-r+i*.31,sill*.36,.03,.031,sill*.72,.054,.006)
        }
      } else {
        box(bronze,x,.015,-.052,2*r,.034,.32,.012)
      }
      const win={open:door?1:0,target:door?1:0,panes:[],pos:parent.localToWorld(V(x,1.45,.08)),r,front:parent.rotation.y===0}
      if(!door){
        windows.push(win)
        for(const sign of [-1,1]){
          const pivot=group(parent,x+sign*(r-.033),sill,-.193)
          const p=workshop(pivot)
          const l=r-.036,h=spring-sill-.048,mid=-sign*l*.5
          p.box(glass,mid,h/2,0,l-.061,h-.06,.009)
          for(const y of [.038,h-.033])p.box(oak,mid,y,0,l,.07,.086,.008)
          for(const u of [.028,l-.026])p.box(upright,-sign*u,h/2,0,.05,h,.087,.008)
          if(r>1) p.box(bronze,mid,h/2,0,.027,h,.035)
          p.box(bronze,mid,h*.62,0,l,.027,.034)
          // Individual diamond cames stay attached to each swinging leaf.
          const span=l-.052,height=h-.074,n=l>1?4:2
          const dx=span/n,dy=height/4
          for(let row=0;row<4;row++)for(let col=0;col<n;col++){
            const cx=mid-span*.5+(col+.5)*dx,cy=.038+(row+.5)*dy
            for(const a of [-1,1])for(const b of [-1,1]){
              p.rod(lead,[cx+a*dx*.5,cy,.007],[cx,cy+b*dy*.5,.007],.005,.005,4)
            }
          }
          const latch=-sign*(l-.07)
          p.box(gold,latch,h*.42,.059,.052,.24,.032,.01)
          p.rod(gold,[latch,h*.42,.062],[latch,h*.42,.128],.022)
          p.rod(gold,[latch,h*.42,.125],[latch+sign*.115,h*.42-.018,.125],.019,.034)
          for(const y of [.24,h-.24])p.rod(bronze,[0,y-.08,-.05],[0,y+.08,-.05],.026)
          p.finish()
          win.panes.push({pivot,sign})
        }
      }
      if(curtains){
        const top=3.75
        rod(gold,[x-r-.28,top+.035,.33],[x+r+.28,top+.035,.33],.025)
        for(const sign of [-1,1]){
          ball(gold,x+sign*(r+.28),top+.035,.33,.083,.058,.058)
          const edge=x+sign*(r+.064)
          cloth.hang(parent,frame,edge,-sign,.97,.068,top,win,gold)
          cloth.hang(parent,frame,edge,-sign,.56,sill+.035,top-.04,win,gold,true)
        }
      }
    }
    plaster(edge,width/2)
    frame.finish()
  }
  arcade(group(root,0,0,-4),9.4,[
    {x:-2.22,r:1.725,sill:.66,curtains:true},
    {x:1.21,r:1.205,sill:0,door:true},
    {x:3.46,r:.692,sill:.66}
  ])
  const right=group(root,4.5,0,0)
  right.rotation.y=-pi/2
  arcade(right,8.12,[{x:-1.875,r:1.465,sill:.77,curtains:true}])
  const deck=balcony(root,kit)
  const lights=lanterns(root,kit)
  return {windows,colliders:deck.colliders,
    update(t,dt,distance){
      for(const win of windows){
        win.open=T.MathUtils.damp(win.open,win.target,4,dt)
        for(const {pivot,sign} of win.panes)pivot.rotation.y=-sign*win.open*(win.front?1.07:1.29)
      }
      cloth.update(t)
      lights(t,distance)
      deck.update(t)
    }
  }
}
