import { painted } from './craft.js'

const tau = Math.PI * 2
function oval(c, x, y, r, s, color, rotation = 0) {
  c.beginPath()
  c.fillStyle = color
  c.ellipse(x, y, r, s, rotation, 0, tau)
  c.fill()
}
function patina(c, w, h, random, strength) {
  const img = c.getImageData(0, 0, w, h)
  const p = img.data
  for (let y = 0, i = 0; y < h; y++) {
    const line = .98 + random() * .05
    for (let x = 0; x < w; x++, i += 4) {
      const n = line + strength * (random() - .58) + ((x & 1) - .5) * .075
      p[i] *= n
      p[i+1] *= n
      p[i+2] *= n
    }
  }
  c.putImageData(img, 0, 0)
}

// A damask lattice underlaid by alternating warp and weft.
export function damask(random) {
  return painted(512,512,(c,w,h)=>{
    c.fillStyle='#f3f3f1'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#cdccc6'
    c.lineWidth=3
    for(let y=0;y<=8;y++) for(let x=0;x<=8;x++){
      if((x+y)%2)continue
      c.save()
      c.translate(x*64,y*64)
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2)
        c.beginPath()
        c.moveTo(0,58)
        c.quadraticCurveTo(19,19,58,0)
        c.stroke()
        oval(c,0,22,5,16,'#dadad6')
        oval(c,12,12,3,7,'#d2d1c9',-.78)
        oval(c,0,49,3,3,'#c8c8c4')
      }
      oval(c,0,0,6,6,'#c6c6be')
      c.restore()
    }
    patina(c,w,h,random,.32)
  })
}

export function leafVeins(random){
  return painted(256,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#f7eece')
    g.addColorStop(.48,'#b6c5a4')
    g.addColorStop(.53,'#e6f2bc')
    g.addColorStop(1,'#c7dba7')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    c.fillStyle='#fff6be'
    c.fillRect(0,h/2-1.6,w,3.2)
    c.lineWidth=1.7
    c.strokeStyle='#f4f4bf8e'
    for(const s of [-1,1])for(let x=12;x<w;x+=28){
      c.beginPath()
      c.moveTo(x,64)
      c.quadraticCurveTo(x+33,64+s*19,x+54,64+s*62)
      c.stroke()
    }
    patina(c,w,h,random,.19)
  })
}

// All bound volumes use a single atlas, including the foil titles and ribs.
export function spines(random,covers) {
  const titles=['The Orchard','Celestial Tides','Winds & Weather','Sun Almanac','Lost Valleys',
    'Earth & Sky','Field Notes','Natural History','The Wanderer','Star Atlas',
    'Botanica','Book of Hours','The Glasshouse','Chronicles','Night Birds',
    'Engine Works','The Old Ways','Gears & Springs','The Meridian','Letters']
  return painted(128*covers.length,1024,(c,w,h)=>{
    for(let i=0;i<titles.length;i++){
      const col=i%covers.length
      c.save()
      c.translate(col*128,Math.floor(i/covers.length)*512)
      c.fillStyle='#'+covers[col].toString(16).padStart(6,'0')
      c.fillRect(0,0,128,512)
      const grade=c.createLinearGradient(0,0,128,0)
      for(const [u,v] of [[0,'#0b0201aa'],[.23,'#fbc08017'],[.65,'#fbe6bf27'],[1,'#0903009e']])grade.addColorStop(u,v)
      c.fillStyle=grade
      c.fillRect(0,0,128,512)
      c.strokeStyle=i%3?'#d1a46e':'#b1895b'
      c.lineWidth=3
      const off=i%2 ? 61 : 47
      c.strokeRect(13,off+8,102,512-(off+8)*2)
      c.lineWidth=1.5
      c.strokeRect(19,off+14,90,512-(off+14)*2)
      for(const y of [22,off,512-off,490]){
        c.fillStyle='#200d0877'
        c.fillRect(3,y-3,122,12)
        c.fillStyle='#cea167'
        c.fillRect(3,y-3,122,5)
      }
      c.translate(64,256)
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillStyle='#efd499'
      c.font='bold 29px Georgia, serif'
      c.fillText(['I','II','III','IV','V'][i%5],0,143)
      for(let j=0;j<8;j++){
        const a=j*tau/8
        oval(c,Math.sin(a)*14,-141+Math.cos(a)*14,4,12,'#ffdc96',-a)
      }
      c.rotate(-Math.PI/2)
      c.font='bold 30px Georgia, serif'
      c.fillText(titles[i],0,0,224)
      c.restore()
    }
    patina(c,w,h,random,.22)
  })
}

export function study(random,kind){
  return painted(384,512,(c,w,h)=>{
    const sky=kind<2
    c.fillStyle=sky?'#202b31':'#c7ac82'
    c.fillRect(0,0,w,h)
    c.strokeStyle=sky?'#efbe80':'#8f623e'
    c.lineWidth=2
    c.strokeRect(12,12,w-24,h-24)
    c.strokeRect(18,18,w-36,h-36)
    c.textAlign='center'
    c.fillStyle=sky?'#efbe80':'#79502d'
    c.font='italic 21px Georgia, serif'
    c.fillText(['Sol','Stellae','Papaver','Lavandula'][kind],192,472)
    if(sky) {
      c.translate(192,231)
      for(let i=0;i<320;i++){
        const x=330*random()-165,y=391*random()-195
        const r=1+random()**3*2
        oval(c,x,y,r,r,'#ffe8b2')
      }
      for(let i=0;i<6;i++){
        c.beginPath()
        c.arc(0,0,49+20*i,0,tau)
        c.strokeStyle='#daa464'
        c.lineWidth=i===5?4:1.25
        c.stroke()
        c.rotate(1.55+i*.21)
        oval(c,0,49+20*i,6+i,6+i,'#edb562')
      }
      if(kind===0) {
        for(let i=0;i<24;i++){
          c.rotate(tau/24)
          oval(c,0,45,3, i%2?22:37,'#f2b956')
        }
        oval(c,0,0,35,35,'#f1b44d')
        oval(c,0,0,28,28,'#ffe09b')
      } else {
        c.beginPath()
        for(const [x,y] of [[-95,-71],[-40,-56],[-51,-31],[47,-12],[28,62],[115,86]]){
          c.lineTo(x,y)
          c.stroke()
          oval(c,x,y,6,6,'#fffbd7')
          c.beginPath()
          c.moveTo(x,y)
        }
      }
    } else {
      const poppy = kind===2
      for(const [x,y] of [[101,198],[267,164],[178,103]]){
        c.lineWidth=4
        c.strokeStyle='#485336'
        c.beginPath()
        c.moveTo(189,421)
        c.quadraticCurveTo(x,324,x,y)
        c.stroke()
        for(let i=0;i<8;i++){
          const t=.19+i*.095, sign=i%2?1:-1
          const px=189*(1-t)**2+x*(2*t-t*t)
          const py=421*(1-t)**2+648*t*(1-t)+y*t*t
          oval(c,px+sign*17,py-25,poppy?11:6,42,i%3?'#657738':'#8a974f',sign*.69)
        }
        if(poppy) {
          for(let i=0;i<6;i++){
            const a=i*tau/6
            oval(c,x+Math.cos(a)*24,y+Math.sin(a)*24,34,25,i%2?'#cc4834':'#d95b3b',a)
          }
          oval(c,x,y,18,18,'#4a2824')
          for(let i=0;i<21;i++)oval(c,x+18*Math.sin(i*1.8),y+17*Math.cos(i*1.8),3,3,'#eead58')
        } else {
          for(let i=0;i<16;i++){
            const s=i%2?1:-1
            oval(c,x+s*(12-i*.47),y+38-i*6,11,15,i%3?'#736097':'#53487a',s*.6)
          }
        }
      }
    }
    patina(c,w,h,random,.21)
  })
}
export function rug(random) {
  return painted(1024, 1536, (c, w, h) => {
    const ivory = '#c0a883', gold = '#a48353', navy = '#282b30', sage = '#777550'
    const red = '#793526', wine = '#451c1f'
    function flower(x, y, size, n, color, center, angle = 0) {
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      for (let i = 0; i < n; i++) {
        c.rotate(tau / n)
        oval(c, size*.54, 0, size*.46, size*1.6/n, color)
        oval(c, size*.48, 0, size*.27, size*.6/n, center)
      }
      oval(c, 0, 0, size*.225, size*.225, center)
      c.restore()
    }
    function star(x, y, radius, color) {
      c.beginPath()
      for (let j=0; j<32; j++) {
        const a = j*tau/32, r = j % 2 ? radius*.78 : radius
        c.lineTo(x + r*Math.cos(a), y + r*Math.sin(a))
      }
      c.fillStyle = color
      c.fill()
    }
    const bands = [[0,wine],[6,ivory],[9,navy],[30,gold],[35,wine],[41,sage],[45,navy],
      [119,gold],[124,wine],[129,ivory],[133,navy],[151,gold],[155,wine],[167,red]]
    for (const [d,color] of bands) {
      c.fillStyle = color
      c.fillRect(d,d,w-2*d,h-2*d)
    }
    function border(d, step, size) {
      for (let side=0; side<4; side++) {
        c.save()
        c.translate(w/2,h/2)
        c.rotate(side*Math.PI/2)
        const len = side % 2 ? h : w, wid = side % 2 ? w : h
        c.translate(-len/2+d, -wid/2+d)
        const count = Math.round((len - 2*d) / step)
        for (let i=0; i<count; i++) {
          const x = i*(len-2*d)/count
          if (step > 30) {
            oval(c,x+step*.42, size*.37, size*.54, size*.17, sage,-.65)
            oval(c,x+step*.42,-size*.37, size*.54, size*.17, sage,.65)
          }
          flower(x,0,size,8,i%2 ? gold : ivory,red)
        }
        c.restore()
      }
    }
    border(82,78,31)
    border(19,22,9)
    border(142,23,8)
    c.save()
    c.translate(w/2,h/2)
    for (let a=-3;a<=3;a++) for(let b=-6;b<=6;b++){
      const u = a*96, v = b*90
      flower(u,v,34,8,(a+b)%2 ? gold : ivory,wine,Math.PI/8)
      if (a === 3 || b === 6) continue
      flower(u+48,v+45,21,5,navy,ivory)
      for (const s of [-1,1]) {
        oval(c,u+48,v+45+s*31,13,6,sage,s*.62)
        oval(c,u+48+s*33,v+45,13,6,sage,-s*.74)
      }
    }
    for (const s of [-1,1]) {
      flower(0, s*375, 103,12,navy,ivory)
      flower(0, s*375, 62,8,ivory,red)
    }
    c.scale(.89,1.16)
    for(const [r,color] of [[304,wine],[288,gold],[271,navy],[183,ivory],[172,sage],[162,wine],[104,gold],[91,navy]]) star(0,0,r,color)
    for (let i=0;i<16;i++) {
      flower(205,0,34,7,i%2 ? ivory : red,gold)
      flower(118,0,16,5,ivory,navy)
      c.rotate(tau/16)
    }
    flower(0,0,69,12,ivory,gold)
    c.restore()
    // Faded pile and uneven dye along the old woven ground.
    for(let i=0;i<650;i++){
      c.fillStyle=i%2?'#46281e29':'#c5a57024'
      c.fillRect(random()*w-w*.3,random()*h,w*(.27+.56*random()),1+random()*4)
    }
    const fade=c.createRadialGradient(w*.52,h*.53,34,w*.5,h*.5,872)
    fade.addColorStop(0,'#ae99733d')
    fade.addColorStop(.72,'#a37e490d')
    fade.addColorStop(1,'#311e1852')
    c.fillStyle=fade
    c.fillRect(0,0,w,h)
    patina(c,w,h,random,.47)
  })
}

export function clockFace(random) {
  return painted(768,768,(c,w,h) => {
    c.translate(384,384)
    oval(c,0,0,384,384,'#c8b185')
    for (const r of [369,351,274,264]) {
      c.beginPath()
      c.strokeStyle = '#633a24'
      c.lineWidth = 4
      c.arc(0,0,r,0,tau)
      c.stroke()
    }
    oval(c,0,0,256,256,'#222a2d')
    c.font = 'bold 55px Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const num of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']) {
      c.fillStyle = '#46251b'
      c.fillText(num,0,-310)
      for (let j=0;j<5;j++) {
        c.fillRect(-3,-366,6,j ? 8 : 17)
        c.rotate(tau/60)
      }
    }
    for (let j=0;j<135;j++) {
      c.rotate(random()*tau)
      const r = random()*3+1
      oval(c,0,100+random()*147,r,r,'#fff5be')
    }
    for(let j=0;j<32;j++){
      c.rotate(tau/32)
      c.beginPath()
      c.moveTo(0,-(j%2 ? 128 : 194))
      c.lineTo(16,-61)
      c.lineTo(-16,-61)
      c.fillStyle = '#b48d50'
      c.fill()
    }
    oval(c,0,0,80,80,'#c69e67')
    oval(c,0,0,66,66,'#8f5427')
    c.strokeStyle='#af8857'
    for(const r of [103,151,192,204,234]){
      c.lineWidth=2
      c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    for(let j=0;j<96;j++){
      c.rotate(tau/96)
      c.fillStyle='#b7995f'
      c.fillRect(-1.5,205,3,j%8?11:27)
    }
    patina(c,w,h,random,.18)
  })
}

export function landscape(random) {
  return painted(1024,512,(c,w,h) => {
    const grad = c.createLinearGradient(0,0,0,350)
    grad.addColorStop(0,'#364148')
    grad.addColorStop(.42,'#7d8077')
    grad.addColorStop(.77,'#cba979')
    grad.addColorStop(1,'#ac7643')
    c.fillStyle = grad
    c.fillRect(0,0,w,h)
    oval(c,670,190,44,44,'#f6dda5')
    for(let j=0;j<33;j++){
      const x=random()*w, y=40+random()*190
      for(let i=0;i<8;i++) oval(c,x+random()*142,y+random()*16,random()*90,random()*9,'#fff1cf38')
    }
    for(let j=0;j<5;j++){
      const color = ['#827467','#565556','#3e4340','#333328','#211d1a'][j]
      let v=0
      for(let x=0;x<w;x++){
        v=v*.995+random()*6-3
        const y=220+j*53+v + Math.sin(x*.009+j*2.41)*58 + Math.cos(x*.021+j)*18
        c.fillStyle=color
        c.fillRect(x,y,1,h)
        if(j>2 && random()<.09){
          const r = random()*9+3
          for(let k=0;k<9;k++) oval(c,x,y-5*k,r*(9-k)/9,r*.6,color)
        }
      }
    }
    // A ruined belfry among the cypresses, in the light of a winter moon.
    for(const [x,y,d] of [[377,237,63],[450,256,41],[325,274,37],[293,327,33]]){
      c.fillStyle='#39332d'
      c.fillRect(x-d/2,y,d,420-y)
      c.beginPath()
      c.moveTo(x-d*.6,y)
      c.lineTo(x,y-d*1.34)
      c.lineTo(x+d*.6,y)
      c.fill()
      for(const k of [-1,0,1]){
        const u=x+k*d*.267
        c.fillStyle=k?'#73634a':'#d6b67a'
        c.fillRect(u-2,y+12,4,14)
        oval(c,u,y+12,2,4,c.fillStyle)
      }
    }
    function bough(x,y,length,angle,depth) {
      const xx=x+Math.sin(angle)*length,yy=y-Math.cos(angle)*length
      c.beginPath()
      c.moveTo(x,y)
      c.quadraticCurveTo((x+xx)/2+length*(random()-.5)*.41,(y+yy)/2,xx,yy)
      c.lineWidth=.67+depth*depth*.43
      c.strokeStyle='#29211e'
      c.stroke()
      if(depth===0){
        for(let i=0;i<4;i++)oval(c,xx+21*random()-10,yy+12*random()-6,4+random()*8,3+random()*4,
          i%3?'#36292060':'#87552a59',random())
        return
      }
      for(const sign of [-1,1])bough(xx,yy,length*(.58+.205*random()),angle+sign*random()*.72,depth-1)
    }
    for(const [x,length,a] of [[77,133,.05],[879,159,-.27],[1014,126,-.13]])bough(x,524,length,a,8)
    for (let i=0;i<11;i++) {
      const x=random()*165+430,y=random()*65+56
      c.beginPath()
      c.moveTo(x-9,y-4)
      c.lineTo(x,y)
      c.lineTo(x+8,y-5)
      c.lineWidth=2
      c.strokeStyle='#313644'
      c.stroke()
    }
    const varnish=c.createRadialGradient(548,219,133,512,256,562)
    varnish.addColorStop(0,'#e5bb7f0b')
    varnish.addColorStop(1,'#160c09af')
    c.fillStyle=varnish
    c.fillRect(0,0,w,h)
    patina(c,w,h,random,.38)
  })
}

export function mapChart(random) {
  return painted(768,472,(c,w,h)=>{
    c.fillStyle = '#f4dcaa'
    c.fillRect(0,0,w,h)
    c.strokeStyle='#864a30'
    c.strokeRect(14,14,w-28,h-28)
    c.fillStyle='#90b0ab'
    c.fillRect(32,28,w-64,h-56)
    for(let i=0;i<4;i++){
      const x=[225,360,570,616][i],y=[161,326,172,329][i]
      c.beginPath()
      for(let j=0;j<=128;j++){
        const a=j*tau/128
        const r=(i===3 ? .31 : .78)+random()*.082+.139*Math.cos(3*a+2*i)+.064*Math.sin(19*a)
        c.lineTo(x+133*r*Math.cos(a),y+116*r*Math.sin(a))
      }
      c.closePath()
      c.fillStyle='#efce90'
      c.fill()
      c.lineWidth=2
      c.stroke()
      for(let j=0;j<16;j++){
        const u=x+94*random()-47,v=y+86*random()-43
        c.beginPath()
        c.moveTo(u-5,v+6)
        c.lineTo(u,v-5)
        c.lineTo(u+6,v+6)
        c.stroke()
      }
    }
    c.strokeStyle='#81573766'
    c.lineWidth=.77
    for(let i=0;i<15;i++) c.strokeRect(32+i*46,28,46,h-56)
    for(let i=0;i<9;i++) c.strokeRect(32,28+i*46,w-64,46)
    c.strokeStyle='#b14831'
    c.lineWidth=4
    c.setLineDash([9,6])
    c.beginPath()
    c.moveTo(160,187)
    c.bezierCurveTo(398,13,305,463,474,254)
    c.lineTo(573,224)
    c.stroke()
    c.translate(121,346)
    for(let j=0;j<8;j++){
      c.rotate(tau/8)
      c.beginPath()
      c.moveTo(-9,0)
      c.lineTo(0,j%2?66:42)
      c.lineTo(10,0)
      c.fillStyle=j%2?'#3c4c4d':'#925236'
      c.fill()
    }
    patina(c,w,h,random,.263)
  })
}
