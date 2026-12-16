import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group, painted, pi, seed, workshop, V} from './craft.js'

const tau=2*pi, half=pi/2
const {sin,cos}=Math

// An engraved sky chart spread across two leaves of aged vellum.
function manuscript(rng){
  const ink='#49291c', red='#943821'
  return painted(1536,1024,c=>{
    function line(points,width=2,color=ink){
      c.beginPath()
      for(const p of points)c.lineTo(...p)
      c.lineWidth=width
      c.strokeStyle=color
      c.stroke()
    }
    function circle(x,y,r,width=2,color=ink,fill){
      c.beginPath()
      c.arc(x,y,r,0,tau)
      if(fill){ c.fillStyle=fill;c.fill() }
      c.lineWidth=width
      c.strokeStyle=color
      c.stroke()
    }
    function text(str,x,y,size,color=ink){
      c.font='italic '+size+'px Georgia, serif'
      c.fillStyle=color
      c.textAlign='center'
      c.fillText(str,x,y)
    }
    function notes(x,y,w,lines){
      c.save()
      c.font='italic 22px Georgia, serif'
      c.textAlign='left'
      lines.forEach((words,i)=>{
        const v=y+25*i
        line([[x,v+3],[x+w,v+3]],1,'#80401f66')
        c.fillStyle=i?ink:red
        c.fillText(words,x+rng()*2,v+rng(),w)
      })
      c.restore()
    }
    for(let page=0;page<2;page++){
      c.save()
      c.translate(page*768,0)
      const tone=c.createRadialGradient(373,450,70,386,494,630)
      tone.addColorStop(0,'#ffedbf')
      tone.addColorStop(.76,'#f4d395')
      tone.addColorStop(1,'#b47941')
      c.fillStyle=tone
      c.fillRect(0,0,768,1024)
      for(let i=0;i<4900;i++){
        c.fillStyle=i%3?'#77381921':'#fff5d697'
        c.fillRect(rng()*766,rng()*1022,1+rng()*3,1)
      }
      for(const m of [38,45,66]){
        c.lineWidth=m===45?3:1.5
        c.strokeStyle=m===45?ink:red
        c.strokeRect(m,m,768-m*2,1024-m*2)
      }
      for(const u of [55,713])for(const v of [56,968]){
        circle(u,v,21,3,red,'#f2cc83')
        circle(u,v,14)
        circle(u,v,6,4,red)
      }
      text(page?'The planetary hours':'A measure of the turning sky',384,122,39,red)
      line([[93,145],[674,145]])
      if(!page){
        c.save()
        c.translate(384,462)
        for(const r of [181,216,231,259,272,278])circle(0,0,r,r===272?4:2)
        for(let i=0;i<180;i++){
          line([[0,-271],[0,i%5?-263:-247]],i%5?1:2.6)
          if(!(i%15))text(String(i*2),0,-235,20)
          c.rotate(tau/180)
        }
        for(let i=0;i<6;i++){
          c.rotate(pi/6)
          line([[0,214],[0,-214]],1.2)
          circle(0,-107,107,2.5,i%2?red:ink)
        }
        for(let i=0;i<8;i++){
          c.rotate(pi/4)
          line([[-13,-44],[0,-177],[13,-44]],3)
          line([[0,-41],[0,-174]],2,red)
        }
        circle(0,0,44,3,red,'#e1ad55')
        circle(0,0,34)
        circle(0,0,23,2,ink,'#a86c34')
        c.restore()
        for(const s of [-1,1])for(const t of [-1,1]){
          const u=384+s*246,v=465+t*247
          for(const r of [15,31,47])circle(u,v,r,1.5)
          line([[u-54,v-34],[u+54,v+34]])
          circle(u+27,v+17,8,2,ink,'#ce8333')
        }
        notes(91,807,583,[
          'On the evening of the first frost, a pale star appeared',
          'above the eastern mill. I set the little dial to its height',
          'and marked the hour on the brass rim. For seven miles',
          'it kept pace with the tower. Only when we crossed the',
          'river did it leave us, slipping below the low hills as',
          'quietly as a fish beneath the ice.'
        ])
      }else{
        notes(92,188,586,[
          'At the first bell, turn the outer ring a quarter to the east.',
          'Let the needle come to rest between the two smaller stars.',
          'The blue sphere will follow on its own, though in a strong',
          'west wind I have known it to linger until dawn.'
        ])
        for(let i=0;i<3;i++){
          c.save()
          c.translate(192+i*192,406)
          for(const r of [35,48,73,82])circle(0,0,r,1.7)
          for(let j=0;j<12;j++){
            c.rotate(tau/12)
            line([[0,80],[0,49]],1.5)
          }
          c.rotate(i*1.82)
          line([[-48,-39],[35,57],[53,-30],[-48,-39]],3,red)
          circle(0,0,17,2,ink,'#f0be64')
          c.restore()
        }
        line([[92,526],[672,526]])
        notes(92,569,259,[
          'A table for clear nights',
          'in the lower valley.',
          'To each number add',
          'the strokes of the bell',
          'since sundown, then',
          'read across to the sign',
          'engraved beneath the',
          'silver pointer.'
        ])
        for(let j=0;j<7;j++){
          line([[387+j*47,556],[387+j*47,784]],1.5)
          line([[387,556+j*38],[669,556+j*38]],1.5)
          for(let k=0;j<6&&k<6;k++)text(String(1+(j+9)*(k+2)%37),411+j*47,581+k*38,23,k?ink:red)
        }
        notes(92,836,586,[
          'A note in the margin, in my grandfather’s hand.',
          '“Should the old globe ever fall quite still, carry it out',
          'to the roof garden and leave it among the rosemary.',
          'A little starlight will do more for the instrument than',
          'all the fine oil in the world.”'
        ])
      }
      const crease=c.createLinearGradient(0,0,768,0)
      crease.addColorStop(0,page?'#55220ed9':'#8c4a1855')
      crease.addColorStop(.17,'#8c4a1800')
      crease.addColorStop(.83,'#8c4a1800')
      crease.addColorStop(1,page?'#8c4a1855':'#55220ed9')
      c.fillStyle=crease
      c.fillRect(0,0,768,1024)
      c.restore()
    }
  })
}

function tooling(rng){
  return painted(1024,768,(c,w,h)=>{
    c.fillStyle='#78422b'
    c.fillRect(0,0,w,h)
    for(let j=0;j<9000;j++){
      c.fillStyle=j%2?'#ed9d5861':'#2e190b78'
      c.fillRect(w*rng(),h*rng(),1+rng()*3,1)
    }
    c.strokeStyle='#f6c972'
    for(const k of [12,18,67,74]){
      c.lineWidth=k%2?4:2
      c.strokeRect(k,k,w-k*2,h-k*2)
    }
    // Small astronomical and alchemical marks stamped into the leather.
    for(let i=0;i<4;i++){
      c.save()
      c.translate(w/2,h/2)
      c.rotate(i*half)
      const n=i%2?14:20
      c.translate(0,-(i%2?w:h)/2+43)
      for(let j=0;j<=n;j++){
        c.save()
        c.translate((j-n*.5)*(i%2?48:46),0)
        c.rotate(j%3===1 ? .3 : 0)
        c.lineWidth=2.8
        c.beginPath()
        c.arc(0,-4,7,0,tau)
        c.moveTo(0,-14); c.lineTo(0,15)
        c.moveTo(-8,9); c.lineTo(8,9)
        if(j%2){
          c.moveTo(-10,1);c.lineTo(0,-14);c.lineTo(10,1)
        }else if(j%3)c.arc(0,-8,13,pi,0)
        c.stroke()
        c.restore()
      }
      c.restore()
    }
  })
}

export function scrivener(parent,kit){
  const rng=seed(17231)
  const walnut=0x85492a, dark=0x562813, edge=0xb36b39
  const gold=0xffc264, aged=0xb57532, ivory=0xffdea3
  const claret=0x702824, spruce=0x224743, navy=0x23334c
  const tinted=m=>Object.assign(m.clone(),{vertexColors:true})
  const wood=tinted(kit.wood(0xffffff))
  const metal=tinted(kit.metal(0xffffff))
  const matte=tinted(kit.stone(0xffffff))
  const gleam=new T.MeshStandardMaterial({vertexColors:true,roughness:.17,metalness:.26})
  const light=new T.MeshBasicMaterial({vertexColors:true})
  const glass=new T.MeshStandardMaterial({
    color:0xfff6cd,roughness:.09,metalness:.22,envMapIntensity:1.9,transparent:true,opacity:.32,depthWrite:false
  })
  const mat=new T.MeshStandardMaterial({map:tooling(rng),roughness:.68})
  const paper=manuscript(rng)
  const spread=new T.MeshStandardMaterial({
    map:paper,emissiveMap:paper,emissive:0xffd299,emissiveIntensity:.125,roughness:.94
  })
  const batch=workshop(parent)
  let frame=new T.Matrix4()
  function local(x,y,z,yaw,fn,pitch=0){
    const prev=frame
    frame=frame.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
      .multiply(new T.Matrix4().makeRotationX(pitch))
    fn()
    frame=prev
  }
  // Tint per vertex to share each material across books, woodwork and tools.
  function add(m,color,g,x=0,y=0,z=0,rot){
    if(rot)g.applyQuaternion(rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot)))
    g.translate(x,y,z).applyMatrix4(frame)
    if(m.vertexColors){
      const c=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
      g.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
    batch.place(m,g,0,0,0)
  }
  function box(m,c,x,y,z,w,h,d,rot){
    add(m,c,new T.BoxGeometry(w,h,d),x,y,z,rot)
  }
  function ball(m,c,x,y,z,w,h=w,d=w,n=9,rot){
    add(m,c,new T.SphereGeometry(1,n,Math.ceil(n*.62)).scale(w,h,d),x,y,z,rot)
  }
  function rod(m,c,a,b,r,t=r,n=10){
    const dir=V(...b).sub(V(...a)),length=dir.length()
    const mid=V(...a).addScaledVector(dir,.5)
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())
    add(m,c,new T.CylinderGeometry(t,r,length,n),...mid.toArray(),q)
  }
  function lathe(m,c,profile,n=16){
    add(m,c,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n))
  }
  function ring(m,c,x,y,z,r,t,rot,n=24){
    add(m,c,new T.TorusGeometry(r,t,5,n),x,y,z,rot)
  }
  function curl(m,c,points,r,n){
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
    add(m,c,new T.TubeGeometry(path,n,r,5))
  }
  function horizontal(m,x,y,z,w,d){
    add(m,null,new T.PlaneGeometry(w,d),x,y,z,[-half,0,0])
  }
  const flat=[half,0,0]

  // Paired pedestals with deep raised panels, fluted rails and relief foliage.
  for(const s of [-1,1])local(s*.773,0,0,0,()=>{
    box(wood,dark,0,.384,0,.446,.676,.755)
    for(const [y,h,w,d,c] of [[.036,.072,.532,.867,dark],[.089,.034,.516,.832,walnut],
      [.113,.015,.484,.806,edge],[.136,.036,.469,.792,walnut],[.671,.061,.476,.793,walnut]]){
      add(wood,c,new RoundedBoxGeometry(w,h,d,1,.006),0,y,0)
    }
    for(const [y,h,w,c,z] of [[.352,.389,.359,walnut,.379],[.352,.341,.32,dark,.389],
      [.352,.313,.291,edge,.398],[.352,.291,.27,walnut,.403],[.604,.115,.366,walnut,.393],
      [.604,.085,.326,dark,.406],[.604,.074,.314,walnut,.416]]){
      add(wood,c,new RoundedBoxGeometry(w,h,.022,1,.007),0,y,z)
    }
    for(const k of [-1,1]){
      const x=k*.204
      box(wood,walnut,x,.404,.386,.05,.531,.049)
      for(const i of [-1,0,1])box(wood,edge,x+i*.013,.4,.414,.006,.456,.009)
      for(const y of [.159,.653])box(wood,dark,x,y,.396,.064,.036,.065)
      for(const y of [.178,.634])box(metal,aged,x,y,.397,.059,.005,.069)
      box(wood,walnut,k*.224,.404,0,.017,.48,.666)
      box(wood,dark,k*.231,.404,0,.011,.427,.607)
      box(wood,walnut,k*.238,.404,0,.009,.405,.579)
    }
    local(0,.353,.422,0,()=>{
      box(metal,aged,0,0,0,.084,.084,.007,[0,0,pi/4])
      for(const side of [-1,1]){
        ball(metal,gold,0,side*.06,.002,.012,.049,.009)
        for(const dir of [-1,1]){
          curl(metal,gold,[[0,side*.067,0],[dir*.029,side*.051,0],[dir*.052,side*.019,0],
            [dir*.072,side*.025,0],[dir*.066,side*.038,0],[dir*.056,side*.034,0]],.0045,11)
        }
      }
      ring(metal,gold,0,0,.01,.024,.004,undefined,14)
      ball(gleam,spruce,0,0,.011,.021,.021,.008)
    })
    rod(metal,aged,[0,.604,.424],[0,.604,.447],.029,.017)
    ball(metal,gold,0,.604,.45,.021,.021,.021)
    const bracket=new T.Shape()
    bracket.moveTo(0,0);bracket.lineTo(.296,0)
    bracket.bezierCurveTo(.273,-.039,.192,-.047,.126,-.048)
    bracket.bezierCurveTo(.06,-.061,.063,-.142,0,-.166)
    bracket.closePath()
    add(wood,walnut,new T.ExtrudeGeometry(bracket,{depth:.057,curveSegments:8,bevelEnabled:false}),
      -s*.218,.686,.329,s===1?[0,pi,0]:undefined)
  })
  box(wood,dark,0,.678,0,1.973,.062,.803)
  box(wood,edge,0,.702,0,2.032,.027,.839)
  box(wood,dark,0,.737,0,2.07,.051,.892)
  box(metal,aged,0,.758,0,2.098,.005,.917)
  add(wood,walnut,new RoundedBoxGeometry(2.12,.04,.95,2,.009),0,.78,0)
  for(const s of [-1,1]){
    box(metal,aged,0,.8,.439*s,2.051,.002,.004)
    box(metal,aged,s*1.023,.8,0,.004,.002,.879)
    box(wood,edge,0,.781,s*.475,2.111,.006,.004)
  }
  horizontal(mat,-.033,.802,.097,.924,.681)

  // Open folio. Raised leaves curl into the gutter, with cut page edges
  // following the same arc. Thin bands catch the light along the fore-edge.
  local(-.033,.814,.106,-.023,()=>{
    box(matte,claret,0,.012,0,.69,.023,.496)
    rod(matte,claret,[0,.022,-.249],[0,.022,.249],.027)
    for(const s of [-1,1]){
      box(metal,gold,s*.319,.021,.243,.056,.012,.015)
      box(metal,gold,s*.34,.021,.218,.015,.012,.055)
      for(const z of [-.24,-.181,.181,.24]){
        rod(metal,aged,[0,.023,z-.004],[0,.023,z+.004],.029)
      }
    }
    const top=(x,z)=>.052+.056*(1-Math.exp(-18*Math.abs(x)))-.103*Math.abs(x)
      -.01*z+.0025*sin(23*x+5*z)
    const leaf=new T.PlaneGeometry(.66,.466,54,12)
    const p=leaf.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=-p.getY(i)
      p.setXYZ(i,x,top(x,z),z)
    }
    leaf.computeVertexNormals()
    add(spread,null,leaf)
    for(const face of [-1,1])for(const axis of [0,1]){
      for(let strip=0;strip<3;strip++){
        const edge=new T.PlaneGeometry(1,1,axis?26:6,2)
        const v=edge.attributes.position
        const forward=face*(axis?1:-1)
        for(let i=0;i<v.count;i++){
          const t=forward*v.getX(i)
          const x=axis?t*.66:face*.33,z=axis?face*.233:t*.466
          const f=(strip+.5+v.getY(i))/3
          v.setXYZ(i,x,.023+(top(x,z)-.023)*f,z)
        }
        edge.computeVertexNormals()
        add(matte,strip===1?0xeabb79:ivory,edge)
      }
    }
    box(matte,claret,.009,.043,.275,.023,.005,.085)
    ball(metal,gold,.009,.043,.312,.013,.005,.013,7)
  },.044)

  // Morocco bindings in slightly untidy stacks.
  function volume(x,y,z,a,width,depth,h,c){
    local(x,y,z,a,()=>{
      box(matte,ivory,0,h/2,0,width-.024,h-.014,depth-.022)
      for(const yy of [.005,h-.005])box(matte,c,0,yy,0,width,.01,depth)
      box(matte,c,0,h*.5,depth*.49,width,h,.016)
      for(const d of [-1,1]){
        box(metal,aged,d*(width/2-.022),h+.0005,0,.002,.0015,depth-.044)
        box(metal,aged,0,h+.0005,d*(depth/2-.022),width-.044,.0015,.002)
        for(const v of [.304,.398])box(metal,gold,d*v*width,h*.5,depth*.49,.008,h+.002,.022)
        for(const u of [-1,1])box(metal,gold,d*(width/2-.014),h,d*(depth/2-.014),.024,.003,.024)
      }
      box(matte,dark,0,h/2,depth*.49+.009,width*.41,h*.61,.004)
      for(let j=-4;j<=4;j++)box(metal,gold,width*j*.037,h/2,depth*.49+.012,.005,h*(.18+.19*rng()),.002)
      box(metal,aged,0,h+.001,0,.061,.002,.061,[0,.785,0])
      box(matte,c,0,h+.003,0,.053,.002,.053,[0,.785,0])
      ring(metal,gold,0,h+.006,0,.019,.0025,flat,12)
    })
  }
  for(const rear of [true,false]){
    let y=.801
    const n=rear?5:2
    for(let i=0;i<n;i++){
      const h=.048+rng()*.038
      volume(.783+.022*sin(i*7),y,rear?-.246:.228,
        (rng()-.5)*.39,.388-.024*i,.284-.008*i,h,
        (rear?[spruce,claret,navy,walnut,spruce]:[navy,claret])[i])
      y+=h+.003
    }
  }

  // Decanters of coloured tincture with blown glass rims and stoppered necks.
  function flask(x,z,r,h,c){
    local(x,.801,z,0,()=>{
      const profile=[[0,0],[.61,0],[.87,.09],[1,.24],[.967,.38],[.81,.49],[.357,.624]]
      const vessel=profile.concat([[.304,.7],[.304,.862],[.392,.87],[.392,.915],[.27,.915],[.27,.793]])
      lathe(glass,null,vessel.map(([u,v])=>[u*r,v*h]),20)
      lathe(gleam,c,profile.slice(0,5).map(([u,v])=>[r*u*.938,.007+h*v]).concat([[0,.007+h*.38]]))
      lathe(metal,gold,[[.317*r,h*.699],[.319*r,h*.735],[.357*r,h*.742],[.357*r,h*.769]])
      rod(matte,edge,[0,h*.877,0],[0,h,0],.256*r,.315*r)
      ball(metal,aged,0,.553*h,.611*r,.014,.016,.005,8,[.62,0,0])
      ring(metal,aged,0,.006,0,.691*r,.003,flat,16)
    })
  }
  flask(.007,-.311,.086,.294,0x45864f)
  flask(.198,-.333,.082,.379,0x74395d)
  flask(.349,-.258,.055,.187,0xb47c25)
  flask(.489,-.367,.069,.266,0x297577)

  // A striped barn owl quill in a bronze-footed inkwell.
  local(.469,.803,.039,0,()=>{
    lathe(metal,aged,[[0,0],[.066,0],[.072,.009],[.057,.026],[0,.032]])
    lathe(gleam,0x2b2332,[[.061,.017],[.063,.062],[.052,.082],[.031,.086],[.031,.103],[0,.103]])
    ring(metal,gold,0,.104,0,.033,.006,flat)
    const quill=t=>[.147*t-.099*t*t,.089+.428*t,.109*t-.228*t*t]
    curl(metal,gold,Array.from({length:11},(_,i)=>quill(i/10)),.0028,16)
    const feather=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79})
    for(let j=0;j<74;j++)for(const s of [-1,1]){
      const geometry=new T.PlaneGeometry(1,1,2,1)
      const q=geometry.attributes.position,t=j/74
      const width=(.013+.043*sin(pi*t)**.7)*(1-t**5)*(rng()*.154+.85)*(j%17===0 ? .54 : 1)
      for(let i=0;i<q.count;i++){
        const [x,y,z]=quill(.15+.842*t+.017*q.getY(i))
        const k=q.getX(i)+.5
        q.setXYZ(i,x+width*k*s,y+width*k*(.89-.106*s),z-.011*k)
      }
      geometry.computeVertexNormals()
      add(feather,j%14<3?0x996647:s<0?0xefce95:0xffe9bc,geometry)
    }
  })
  for(let i=0;i<3;i++){
    const x=-.784+(i===2 ? .039 : 0),z=[.197,.291,.242][i]
    local(x,.846+(i===2 ? .08 : 0),z,i===2?-.117:.047,()=>{
      rod(matte,ivory,[-.179,0,0],[.179,0,0],.045,.045,17)
      for(const sign of [-1,1]){
        const end=.179*sign
        rod(matte,edge,[end,0,0],[end+sign*.002,0,0],.034)
        rod(matte,ivory,[end,0,0],[end+sign*.003,0,0],.029)
        rod(matte,dark,[end,0,0],[end+sign*.004,0,0],.018)
      }
      rod(matte,claret,[-.018,0,0],[.018,0,0],.047)
      ball(matte,0xa93625,0,.036,.033,.024,.009,.023,8,[.76,0,0])
    })
  }

  // Candles share a single animated emissive finish. Halos are additive sprites.
  const halo=painted(128,128,c=>{
    const glow=c.createRadialGradient(64,64,1,64,64,64)
    for(const [r,a] of [[0,.81],[.21,.34],[.59,.071],[1,0]])glow.addColorStop(r,'rgba(255,255,255,'+a+')')
    c.fillStyle=glow
    c.fillRect(0,0,128,128)
  })
  function glow(x,y,z,size,color){
    const sprite=new T.Sprite(new T.SpriteMaterial({
      map:halo,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending
    }))
    sprite.position.set(x,y,z)
    sprite.scale.setScalar(size)
    parent.add(sprite)
    return sprite
  }
  const flames=[]
  function candle(x,z,height,stand){
    local(x,.803,z,0,()=>{
      lathe(metal,aged,[[0,0],[.068,0],[.073,.011],[.041,.023],[.023,.033],[.016,stand*.58],
        [.029,stand*.72],[.017,stand*.88],[.058,stand-.012],[.061,stand],[0,stand]])
      for(const [y,r] of [[.012,.066],[stand,.061]])ring(metal,gold,0,y,0,r,.004,flat,16)
      rod(matte,ivory,[0,stand,0],[0,height,0],.035,.032,14)
      for(let i=0;i<8;i++){
        const a=tau*i/8,r=.005+rng()*.004,len=.012+rng()*.035
        ball(matte,ivory,.03*sin(a),height-len,.03*cos(a),r,len,r,6)
      }
      rod(matte,dark,[0,height,0],[0,height+.015,0],.003)
      ball(light,new T.Color(6,2.1,.32),0,height+.034,0,.012,.033,.012,8,[0,0,-.094])
      ball(light,new T.Color(6,4,1.6),0,height+.024,.009,.008,.016,.009,7)
    })
    flames.push(glow(x,height+.844,z,.43,0xff9f46))
  }
  candle(-.385,-.34,.459,.225)
  candle(-.199,-.32,.331,.118)
  candle(-.303,-.185,.201,.064)

  // The brass dividers are open to the radius of the outer dial.
  local(.492,.808,.202,.027,()=>{
    for(const s of [-1,1]){
      rod(metal,aged,[s*.004,0,0],[s*.026,0,.131],.009,.005,6)
      rod(metal,gold,[s*.026,0,.131],[s*.032,0,.187],.005,.0008,6)
    }
    rod(metal,gold,[0,-.006,0],[0,.011,0],.016)
    rod(metal,aged,[0,.011,0],[0,.015,0],.008)
    rod(metal,gold,[-.021,.005,.071],[.021,.005,.071],.003)
  })

  // Tabletop planetarium. The horizontal graduated rim and its carved yoke
  // remain still while a brass cage turns around an inclined polar axis.
  const X=-.754, Y=1.289, Z=-.143
  local(X,.801,Z,0,()=>{
    lathe(wood,walnut,[[0,.002],[.176,.002],[.178,.034],[.162,.054],[.162,.067],[.146,.081],[0,.081]],28)
    ring(metal,gold,0,.034,0,.176,.005,flat,31)
    ring(metal,gold,0,.068,0,.163,.004,flat,31)
    lathe(metal,aged,[[.139,.082],[.139,.099],[.081,.12],[.042,.138],[.037,.191],
      [.054,.226],[.052,.239],[0,.24]],20)
    ring(metal,gold,0,.14,0,.047,.008,flat)
    for(const s of [-1,1]){
      curl(metal,aged,[[s*.026,.102,0],[s*.157,.158,0],[s*.234,.313,0],[s*.251,.488,0]],.012,24)
      curl(metal,gold,[[s*.072,.124,0],[s*.184,.126,0],[s*.204,.174,0],[s*.19,.203,0],
        [s*.166,.197,0],[s*.182,.177,0]],.0056,19)
      ball(metal,gold,s*.251,.488,0,.022,.022,.022,10)
      rod(metal,aged,[s*.251,.488,0],[s*.218,.488,0],.013)
    }
    ring(metal,aged,0,.488,0,.25,.009,undefined,52)
    ring(metal,gold,0,.488,0,.234,.003,undefined,52)
    ring(metal,gold,0,.488,0,.249,.006,flat,52)
    for(let i=0;i<96;i++){
      const a=tau*i/96
      const at=(r,z)=>[r*sin(a),.488+r*cos(a),z]
      rod(metal,gold,at(.246,.003),at(i%4 ? .236 : .226,.003),i%4 ? .0015 : .0024,undefined,5)
      if(!(i%8))ball(gleam,0x49a7ae,...at(.25,.009),.009,.009,.006,6)
    }
    ball(metal,gold,0,.748,0,.021,.027,.021)
    ring(metal,gold,0,.791,0,.026,.0048)
    ball(gleam,0x51adbf,0,.791,0,.014,.014,.014)
  })
  batch.finish()

  const pivot=group(parent,X,Y,Z)
  pivot.rotation.z=-.382
  const wheel=group(pivot)
  const clockwork=workshop(wheel)
  const alloy=kit.metal(0xffda86)
  const skyBlue=new T.MeshBasicMaterial({color:new T.Color(.081,.427,1.42)})
  const starshine=new T.MeshBasicMaterial({color:new T.Color(1.26,2.84,4.5)})
  const orbit=(r,thickness,tilt,m)=>{
    clockwork.place(m,new T.TorusGeometry(r,thickness,6,49),0,0,0,tilt)
  }
  orbit(.208,.005,[0,0,0],alloy)
  orbit(.204,.004,[0,half,0],alloy)
  orbit(.208,.004,[half,0,0],alloy)
  orbit(.185,.002,[1.21,0,0],skyBlue)
  orbit(.171,.0018,[-.56,.834,.179],skyBlue)
  orbit(.126,.002,[.475,-.633,.191],alloy)
  clockwork.rod(alloy,[0,-.216,0],[0,.216,0],.0035)
  for(const v of [-1,1]){
    clockwork.ball(alloy,0,v*.206,0,.016,.016,.016,9)
    clockwork.ball(skyBlue,.126*v,0,0,.015,.015,.015,10)
  }
  const stars=[]
  // Faint chains of stars follow a spherical cap without passing through
  // the miniature planets. Each asterism is a separate open line.
  for(let i=0;i<8;i++){
    let last
    for(let j=0;j<6;j++){
      const a=tau*i/8+j*.154,b=.37+1.95*rng()*.3+.26*j
      const p=[.194*sin(a)*sin(b),.194*cos(b),.194*cos(a)*sin(b)]
      const r=j%3 ? .0037 : .0061
      clockwork.ball(starshine,...p,r,r,r,5)
      if(last)stars.push(...last,...p)
      last=p
    }
  }
  clockwork.finish()
  const chart=new T.BufferGeometry()
  chart.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  wheel.add(new T.LineSegments(chart,new T.LineBasicMaterial({
    color:0x79bfff,transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending
  })))

  const core=group(parent,X,Y,Z)
  const solar=workshop(core)
  const sea=new T.MeshStandardMaterial({
    color:0x183162,emissive:0x2758b4,emissiveIntensity:.89,metalness:.4,roughness:.16
  })
  solar.ball(sea,0,0,0,.081,.081,.081,28)
  for(const a of [0,pi/3,-pi/3]){
    solar.place(skyBlue,new T.TorusGeometry(.082,.0018,4,28),0,0,0,[0,a,0])
    solar.place(starshine,new T.TorusGeometry(.083*cos(a),.0014,4,27),0,.083*sin(a),0,flat)
  }
  solar.rod(alloy,[0,0,0],[.145,0,0],.0021)
  solar.ball(alloy,.145,0,0,.018,.018,.018,11)
  solar.place(starshine,new T.TorusGeometry(.028,.0018,4,14),.145,0,0,[.69,.14,.08])
  solar.finish()
  const aura=glow(X,Y,Z,.61,0x4abaff)

  // A swan of blue stars hovers just above the brass instrument.
  const swan=group(parent,X,Y+.539,Z)
  const nodes=[[-.303,.092,.015],[-.239,.02,.004],[-.114,.043,-.052],
    [0,0,0],[.145,.008,-.047],[.213,-.042,-.088],[.318,-.006,-.11],
    [-.012,-.098,.022],[-.078,-.217,.041],[.052,.123,-.013]]
  const paths=[0,1,1,2,2,3,3,4,4,5,5,6,9,3,3,7,7,8]
  const threads=new T.BufferGeometry().setFromPoints(paths.map(i=>V(...nodes[i])))
  const silk=new T.LineBasicMaterial({color:0x70bbff,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  swan.add(new T.LineSegments(threads,silk))
  const gems=workshop(swan)
  for(const [i,node] of nodes.entries()){
    const r=i===3?.008:i%3?.0042:.006
    gems.ball(starshine,...node,r,1.36*r,r,6)
  }
  gems.finish()
  const dazzle=new T.BufferGeometry().setFromPoints(nodes.map(p=>V(...p)))
  const halos=new T.PointsMaterial({map:aura.material.map,size:.111,color:0x559eff,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  swan.add(new T.Points(dazzle,halos))
  return t=>{
    swan.rotation.set(.31*sin(t*.34),-.52+.42*sin(t*.31),.28+.19*cos(t*.43))
    swan.position.y=Y+.556+.033*cos(t*.81)
    silk.opacity=.35+.13*sin(t*.72)
    halos.opacity=.78+.17*cos(t*2.07)
    wheel.rotation.y=t*.156
    core.rotation.set(.26,t*.452,-.47,'ZXY')
    sea.emissiveIntensity=.89+.17*sin(1.21*t)
    aura.material.opacity=.57+.1*sin(t*1.21)
    flames.forEach((flame,i)=>{
      flame.material.opacity=.71+.062*cos(9*t+4*i)+.051*sin(17*t+8*i)
    })
  }
}
