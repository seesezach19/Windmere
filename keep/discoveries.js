import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {plot,potter,dyer} from './doorsteps.js'
import {bench,seed,grid,pi,tau,half,sin,cos} from './studio.js'
import {limestone,wood,plaster} from './finishes.js'
import {air} from './shore.js'
import {mossColour} from './arch-moss.js'
import {climbers} from './climbers.js'
import {veining} from './botany.js'
import {halos} from './fireflies.js'

// Use the same timber and stone cuts as the keep. Each site is one mesh in
// survey space, including all the small fittings and the illuminated glass.
function paint(hex,kind=0){
  const m=new T.MeshBasicMaterial({color:hex,map:kind===1?wood.map:kind===2?plaster.map:limestone.map})
  m.userData.kind=kind
  return m
}
const timber=paint(0x563127,1),oak=paint(0xab6b3c,1),coal=paint(0x30252a),iron=paint(0x384052)
const copper=paint(0xb8683a,3),gold=paint(0xf4b95d,3),patina=paint(0x327677,3)
const ivory=paint(0xffe5b1,2),apricot=paint(0xf7b77a,2),cream=paint(0xffdfa3)
const lamp=paint(0xffb55b,6),star=paint(0x7fffea,7),cloth=paint(0xe49745,8)
const blocks=[0xb9b29d,0x9d9687,0xd8ccb0,0xb1aba1,0xcbbca6].map(c=>paint(c))
const ivy=[0x547827,0x709439,0x96b353,0x376834,0x488342]
const moss=paint(0x84a32f,5)
const slates=[0x39546c,0x526382,0x385569,0x3b6874].map(c=>paint(c))
const tiles=[0xb5472b,0xc25d39,0xa03f32,0xb74a31].map(c=>paint(c))
const pick=(r,list=blocks)=>list[Math.floor(r()*list.length)]
const sides=[-1,1]

function finish(shared){
  return new T.ShaderMaterial({
    uniforms:{...shared,oakMap:{value:wood.map},limeMap:{value:limestone.map},
      renderMap:{value:plaster.map},leafMap:{value:veining}},
    side:T.DoubleSide,
    vertexShader:`
      attribute float style;
      attribute vec3 pigment;
      varying vec3 point,N,tint,toEye;
      varying vec2 tex;
      varying float kind;
      uniform float time;
      void main(){
        point=position;N=normal;tint=pigment;kind=style;tex=uv;
        if(kind>6.5&&kind<7.5)point.y+=.16*sin(time*1.26);
        vec4 p=modelMatrix*vec4(point,1.);
        toEye=(cameraPosition-p.xyz)*mat3(modelMatrix);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+mossColour+`
      uniform sampler2D oakMap,limeMap,renderMap,leafMap;
      uniform float time;
      varying vec3 point,N,tint,toEye;
      varying vec2 tex;
      varying float kind;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        vec3 grainy=texture2D(grain,(point.xz+point.y*vec2(.51,-.34))*.088).rgb;
        vec3 base=tint;
        if(kind<.5){
          base*=texture2D(limeMap,tex).rgb*(.87+.55*grainy.r);
          float lichen=smoothstep(.67,.89,grainy.r+.19*grainy.g+.17*n.y);
          base=mix(base,base*vec3(.48,.66,.23),.73*lichen);
        }else if(kind<1.5)base*=texture2D(oakMap,tex).rgb*1.17;
        else if(kind<2.5)base*=texture2D(renderMap,tex).rgb*1.32;
        else if(abs(kind-4.)<.5)base*=texture2D(leafMap,tex).rgb*1.61;
        else base*=.79+.39*grainy.r;
        // Keep moss high on sunlit stone, with thin stains and isolated
        // colonies following the rain down the face of a column.
        if(kind<-.5||abs(kind-5.)<.5){
          vec2 uv=point.xz+point.y*vec2(.77,-.43);
          vec4 bed=texture2D(grain,uv*.28);
          vec4 tuft=texture2D(grain,uv*1.28);
          float rain=texture2D(grain,point.xz*.23+point.y*.028).r;
          float cover=smoothstep(.572,.724,.43*grainy.r+.36*bed.r+.34*rain+.262*n.y+.12*(tuft.g-.5));
          if(kind>4.5)cover=1.;
          base*=.82+.27*bed.g+.21*(rain-.5);
          base=mix(base,mossPalette(.43,bed,tuft,grainy.r)*1.53,cover);
          n=normalize(n+(.15+.38*cover)*(tuft.rgb-.5));
        }
        float sun=max(0.,dot(sunDir,n))*cloudShade(point)*ridgeSun(point,n);
        vec3 lit=base*(localFill(point,n)+sun*vec3(1.44,1.27,1.08))*treeLight(point);
        if(abs(kind-4.)<.5||kind>8.5)lit+=base*(.16+.36*max(0.,-dot(sunDir,n)));
        float gloss=abs(kind-3.)<.5?.47:.05*weather.y;
        lit+=sun*gloss*pow(max(0.,dot(n,normalize(sunDir+normalize(toEye)))),25.);
        vec3 colour=lit*tonality;
        if(kind>5.5&&kind<7.5){
          float pulse=kind<6.5?.035*sin(time*3.+point.x)+.017*sin(time*7.):.13*sin(time*1.26);
          colour+=tint*(1.74+.63*(1.-daylight)+pulse);
        }
        gl_FragColor=vec4(haze(colour,length(toEye),point.y),1.);
      }`
  })
}

// A sequence of overlapping, feathered wisps. Older puffs drift downwind
// and diffuse, so wrapping the particles never restarts the whole plume.
function chimneys(world,shared,sources,mobile){
  const p=[],ages=[],count=mobile?24:40
  for(const [x,y,z] of sources)for(let i=0;i<count;i++){
    p.push(x,y,z)
    ages.push(i/count)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('age',new T.Float32BufferAttribute(ages,1))
  g.computeBoundingSphere()
  g.boundingSphere.radius+=28
  const mesh=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:shared,
    vertexShader:`
      attribute float age;
      varying float strength,phase;
      varying vec3 colour;
      uniform float time,viewHeight,daylight;
      uniform vec4 weather;
      uniform vec3 tonality;
      void main(){
        float t=fract(age+time*.094+position.x);
        phase=position.x+time*.96-10.*t;
        float r=.48+3.6*t;
        vec3 q=position;
        q.y+=t*(11.+sin(phase));
        q.xz+=vec2(1.,.4)*t*t*(6.+14.*weather.x);
        q.xz+=t*vec2(1.55*sin(phase)+.34*sin(phase*3.),.93*cos(phase));
        vec4 v=modelViewMatrix*vec4(q,1.);
        gl_PointSize=clamp(r*viewHeight*projectionMatrix[1][1]/max(1.,-v.z),1.,224.);
        gl_Position=projectionMatrix*v;
        strength=(1.-t)*(1.-smoothstep(.64,1.,t))*(1.-smoothstep(150.,300.,-v.z));
        colour=tonality*mix(vec3(.53,.51,.46),vec3(.94,.96,1.),t);
      }`,
    fragmentShader:`
      varying float strength,phase;
      varying vec3 colour;
      uniform sampler2D grain;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float n=texture2D(grain,.34*uv+phase*.031).r;
        float alpha=1.-smoothstep(.01,.49,length(uv)+.21*(n-.5));
        gl_FragColor=vec4(colour,strength*alpha*${mobile?'.159':'.096'});
      }`
  }))
  mesh.name='Hearth smoke'
  world.add(mesh)
  return mesh
}

// Irregular cushions lap over the broken edges. A skirt below the stone
// keeps the fringe grounded even where the old caps have split away.
function cushion(b,r,x,y,z,width){
  const phase=tau*r()
  const mat=grid(12,4,(u,t)=>{
    const a=tau*u,k=.018+t*(.93+.19*cos(3*a+phase)+.11*sin(5*a))
    const h=.26-.39*t*t+.073*sin(4*a+phase)*t+.05*cos(t*13+a)*t
    return [x+width*k*cos(a),y+h*width,z+width*.73*k*sin(a)]
  })
  b.put(moss,mat)
}

// Alternate folded leaflets along a climbing stem and let the free side
// shoots drop away from the stone. Small racemes hang below the leaf layer.
function pendant(b,x,y,z,r,length){
  const leaves=climbers(),twist=tau*r(),flowers=[0xfff2d4,0xffcecf,0xd085aa]
  function strand(root,spread,drop,main){
    const phase=twist+spread*3
    const at=t=>[root[0]+spread*sin(t*1.92)+.094*(sin(phase+8*t)-sin(phase)),
      root[1]-drop*t,root[2]+t*.123+.054*(sin(phase+t*6)-sin(phase))]
    const count=Math.ceil(drop*(main?5.2:4.7))
    b.line(timber,Array.from({length:6},(_,i)=>at(i*.2)),main?.028:.015,count,4)
    for(let i=0;i<count;i++){
      const t=(i+.22*r())/count,tip=at(t),turn=(i%2?1:-1)*(.37+r()*1.58)
      const span=(main?.34:.251)*(.67+r()*.59)*(1-.49*t*t)
      leaves.leaf(...tip,turn,span,-span*(.43+.78*r()),span*.51,pick(r,ivy),'ivy')
      leaves.leaf(...tip,-turn*.78,span*.77,-span*.47,span*.37,pick(r,ivy),'small')
      if(i%3===0)leaves.leaf(...tip,.47-r(),span*.73,-span*.81,span*.42,pick(r,ivy),'ivy')
    }
    const [a,h,c]=at(.47)
    if(main||r()>.34){
      const point=t=>[a+.09*sin(4*t),h-.13-.67*t,c+.26+.12*t]
      b.rod(timber,[a,h,c],point(0),.016,.012,4)
      b.line(timber,[point(0),point(.5),point(1)],.009,6,3)
      leaves.raceme(point,phase,13,flowers)
    }
    return at
  }
  const trunk=strand([x,y,z],r()*.32-.16,length*.337,true)
  for(const side of sides)strand(trunk(.11+r()*.32),side*(.31+r()*.49),length*(.09+r()*.15),false)
  leaves.end(b)
}

function windowFrame(b,x,y,z,shutter){
  b.box(timber,x,y,z,1.55,1.86,.21)
  b.box(lamp,x,y,z+.117,1.23,1.49,.06)
  b.box(timber,x,y,z+.18,.092,1.5,.08)
  for(const k of sides){
    b.box(timber,x,y+k*.256,z+.18,1.23,.074,.08)
    b.box(oak,x,y+.92*k,z+.13,1.76,.145,.35)
    if(shutter){
      b.box(shutter,x+k*1.08,y,z,.49,1.67,.14)
      for(const h of sides)b.box(timber,x+k*1.08,y+h*.57,z+.08,.51,.082,.05)
    }
  }
}

function cottage(b,r,ground,light,smoke,west){
  const roof=west?slates:tiles,render=west?apricot:ivory,shutter=west?tiles[1]:patina
  const floor=west?.61:.49,peak=west?8.74:7.87
  b.local(0,floor,0)
  b.box(blocks[1],0,-1.68,0,7.21,3.62,7.65)
  b.solid(render,[[-3.47,0],[3.47,0],[3.47,4.08],[0,peak],[-3.47,4.08]],7.4,0,0,-3.7)
  for(const sign of sides){
    for(let j=0;j<4;j++)for(let i=0;i<7;i++){
      const x=i-3+(j%2)*.17
      b.box(pick(r),x,.15-j*.48,sign*3.78,.97,.461,.23+r()*.21)
      b.box(pick(r),sign*3.58,.15-j*.48,x*1.08,.29,.46,1.04)
    }
    b.box(timber,3.46*sign,2,0,.24,4.1,7.76)
    b.box(timber,3.44*sign,3.95,0,.29,.34,8.23)
    b.box(timber,3.44*sign,.4,0,.29,.23,7.69)
    for(const z of [-2.8,0,2.8])b.box(timber,sign*3.45,2,z,.23,3.64,.21)
    for(const z of [-3.76,3.76]){
      b.box(timber,1.03*sign,2,z,.21,4.1,.22)
      b.rod(timber,[1.03*sign,3,z],[1.94*sign,4,z],.12,.12,4)
      b.rod(timber,[2.87*sign,4,z],[.64*sign,peak-.98,z],.13,.13,4)
    }
    windowFrame(b,sign*2.22,2.13,3.77)
    b.local(0,floor,sign*3.73,sign<0?pi:0)
    windowFrame(b,0,5.35,0,shutter)
    b.local(0,floor,0)
    light(sign*2.22,floor+2.13,4.04,5)
    // A projecting eave, overlapping courses and individual ridge caps.
    const run=4.21,rise=(peak-4.06)*run/3.47,len=Math.hypot(run,rise)
    const slope=-sign*Math.atan2(rise,run)
    b.box(timber,sign*run/2,peak-rise/2,0,len,.29,9.16,[0,0,slope])
    for(let i=0;i<11;i++){
      const t=(i+.5)/11
      for(let j=0;j<12;j++){
        const z=(j-5.5)*.756+.078*(i%2)
        b.box(pick(r,roof),sign*run*t,peak-rise*t+.245+r()*.046,z,
          len/11+.106,.159,.75,[0,0,slope-sign*.092])
      }
    }
    for(const z of [-4.54,4.54])b.box(oak,sign*run/2,peak-rise/2+.04,z,len+.27,.32,.18,[0,0,slope])
    b.local(sign*3.49,floor,0,sign*half)
    for(const x of [-1.43,1.43])windowFrame(b,x,2.1,0,shutter)
    b.local(0,floor,0)
  }
  for(let i=-5;i<=5;i++)b.drum(roof[1],0,peak+.26,i*.84,.27,.83,.27,8,[half,0,0])
  for(const z of [-3.76,3.76]){
    for(const h of [.41,4.03])b.box(timber,0,h,z,7.27,.27,.27)
    b.box(timber,0,(peak+6)/2,z,.21,peak-5.9,.22)
  }
  b.box(timber,0,1.41,3.89,1.84,2.91,.22)
  for(let j=-2;j<=2;j++)b.box(shutter,j*.303,1.36,4.023,.29,2.63,.109)
  for(const h of [.57,2.25])b.box(oak,0,h,4.1,1.51,.126,.076)
  b.ball(gold,.49,1.27,4.22,.096)
  b.box(timber,0,3.35,4.46,3.19,.19,1.73,[.31,0,0])
  for(let j=-3;j<=3;j++)b.box(pick(r,roof),.44*j,3.49,4.46,.43,.121,1.77,[.31,0,0])
  for(const k of sides){
    b.box(oak,k*1.28,1.46,5,.17,3,.18)
    b.rod(timber,[k*1.28,2.31,5],[k*.64,3,5],.105,.105,4)
  }
  const top=floor-ground(0,6.55)+.16,steps=Math.ceil(top/.28)
  for(let i=0;i<=steps;i++)b.box(pick(r),0,-1.9-top*i/steps,4.1+i*2.5/steps,3.12,3.91,1.96-.98*i/steps)
  // Two chimney pots, the smaller one capped.
  const cx=west?1.72:-1.68
  for(let j=0;j<11;j++)b.box(pick(r),cx,peak-2.85+.389*j,-1.36,1.14,.382,.97)
  b.box(coal,cx,peak+1.33,-1.36,1.42,.2,1.26)
  for(const sign of sides){
    const x=cx+.31*sign,h=sign>0?.8:.48
    b.drum(tiles[1],x,peak+1.37+h*.5,-1.36,.25,h,.196,9)
    b.drum(tiles[0],x,peak+1.37+h,-1.36,.266,.158,.258,9)
    b.drum(coal,x,peak+1.46+h,-1.36,.179,.036,.179,9)
  }
  smoke(cx+.31,floor+peak+2.21,-1.36)
  b.local()
  if(west){
    // Bolts of dyed linen. A slight sag between poles, a different
    // scallop and hem length on each panel.
    const line=t=>[4.71+t*4.88,3.12-.36*sin(t*pi),2.4+t*1.85]
    for(const t of [0,1]){
      const [x,y,z]=line(t)
      b.rod(oak,[x,ground(x,z)-.22,z],[x,y+.32,z],.104,.084)
    }
    b.line(timber,[line(0),line(.5),line(1)],.04,10,4)
    for(let i=0;i<4;i++){
      const height=1.83+r()*.79
      b.put([patina,ivory,tiles[1],slates[1]][i],grid(10,5,(u,v)=>{
        const [x,y,z]=line((i+.12+.76*u)*.25)
        return [x+.18*v*v,y-v*height,z+.13*sin(u*11+v)+.21*v*v]
      }))
      for(const k of [.21,.79])b.box(oak,...line((i+.12+.76*k)*.25),.074,.27,.155)
    }
  }else{
    // A low potting bench under one window. Lip and inner shadow
    // give each vessel an open neck even from the high balcony.
    b.box(oak,-2.56,floor+.48,4.38,2.27,.15,.97)
    for(const k of sides)b.box(timber,-2.56+k*.83,floor-.31,4.38,.16,1.61,.65)
    for(let j=0;j<3;j++){
      const x=-3.32+j*.76,y=floor+.55,z=4.42,h=[.71,.95,.56][j],f=[tiles[1],patina,tiles[0]][j]
      b.drum(f,x,y+.26*h,z,.19,.52*h,.35,10)
      b.drum(f,x,y+.7*h,z,.35,.36*h,.19,10)
      b.drum(f,x,y+.94*h,z,.19,.13*h,.24,10)
      b.drum(coal,x,y+1.012*h,z,.16,.02,.16,10)
      b.ring(cream,x,y+.52*h,z,.35,.032,[half,0,0],10,4)
    }
  }
}

// The western bay collapsed. Its column drums lie in the grass in front
// of the surviving arch, with the last few voussoirs still on the pier.
function arcade(b,r,ground){
  for(const [x,z,n] of [[-8.4,0,3],[-2.8,0,8],[2.8,0,8],[8.4,0,6],[-2.8,-5,4],[2.8,-5,7]]){
    b.box(blocks[1],x,-.82,z,2.27,3.65,2.39)
    b.box(blocks[2],x,1.06,z,2.44,.27,2.51)
    b.drum(blocks[3],x,1.41,z,1.12,.52,.83,10)
    for(let i=0;i<n;i++){
      const a=i*.11
      b.drum(pick(r),x+.064*sin(i),2.04+i*.802,z,.93-.032*i,.789,.89-.032*i,10,[0,a,0])
    }
    const y=1.67+n*.802
    if(n===8){
      b.drum(blocks[2],x,y,z,.79,.19,.84,10)
      b.drum(blocks[3],x,y+.35,z,.76,.61,1.14,10)
      b.box(blocks[2],x,y+.73,z,2.27,.27,2.15)
      b.box(blocks[0],x,y+1,z,1.98,.26,1.86)
    }else{
      cushion(b,r,x,y-.02,z,.78)
      cushion(b,r,x-.26,y+.06,z+.38,.52)
      pendant(b,x,y+.1,z+.78,r,n+2)
    }
  }
  for(const [cx,start,end] of [[-5.6,0,4],[0,0,19],[5.6,16,19]]){
    for(let i=start;i<end;i++){
      const a=pi*i/19+.002,c=pi*(i+1)/19-.002,key=i===9
      const at=(u,h)=>[cx+h*cos(u),9.18+h*sin(u)]
      const wedge=(lo,hi,z,d,f)=>b.solid(f,[at(a,lo),at(c,lo),at(c,hi),at(a,hi)],d,0,0,z)
      const h=key?3.52:2.98+.23*r()
      wedge(key?1.79:1.97,h,key?-1.06:-.82,key?2.12:1.64,pick(r))
      wedge(2.09,2.26,.8,.16,blocks[2])
      if(i===6||i===12||i===17||i===2){
        const [x,y]=at(a,h)
        cushion(b,r,x,y-.15,.53,.48)
        pendant(b,x,y-.11,.93,r,4+Math.floor(r()*7))
      }
    }
  }
  for(const [x,z] of [[-5.6,4.5],[5.8,3.26],[3.8,4.1],[-7,3.1]]){
    const h=ground(x,z)
    b.drum(pick(r),x,h+.45,z,.93,1.16,.81,9,[half+.31*r(),r(),.21*r()])
    cushion(b,r,x,h+1.26,z,.61)
  }
  for(let j=0;j<39;j++){
    const x=r()*19-9.5,z=2+r()*4
    b.box(pick(r),x,ground(x,z)+.03,z,.4+r(),.32+r()*.7,.51+r()*.4,[r()*.73,tau*r(),r()*.53])
  }
}

// A suspended spindle inside an inclined brass calendar, with a line of
// small votive lamps climbing the steps to the old observatory.
function shrine(b,r,ground,light){
  for(let i=0;i<4;i++)b.drum(pick(r),0,-.71+i*.31,0,4.91-i*.56,2.05,4.87-i*.56,10)
  b.drum(iron,0,1.36,0,2.91,.23,2.74,10)
  b.drum(gold,0,1.48,0,2.64,.103,2.58,10)
  b.drum(patina,0,1.86,0,2.12,.7,1.26,10)
  b.drum(gold,0,2.21,0,1.42,.21,1.51,10)
  for(const side of sides){
    const x=side*3.53
    b.box(blocks[3],x,.29,-.33,1.72,2.19,1.87)
    b.drum(blocks[0],x,3.73,-.33,1.11,5,.67,5,[0,.31,0])
    for(const y of [1.56,5.9,6.23])b.drum(patina,x,y,-.33,y<2?1.24:.88,.2,y<2?1.24:.88,5)
    b.drum(blocks[2],x,6.88,-.33,.73,1.34,.07,5)
    b.rod(copper,[side*2.73,4.88,0],[x,4.88,-.33],.21,.28)
    pendant(b,x,6.26,.49,r,side>0?11:8)
    for(let j=0;j<3;j++){
      const u=side*(2.07+.26*j),z=2.8+j*1.47,y=ground(u,z)
      b.drum(iron,u,y+.61,z,.37,1.86,.31,6)
      b.drum(gold,u,y+1.56,z,.49,.17,.44,6)
      b.drum(lamp,u,y+1.84,z,.27,.58,.27,6)
      b.drum(patina,u,y+2.29,z,.54,.43,.07,6)
      light(u,y+1.84,z,3.2)
    }
  }
  b.ring(patina,0,4.88,0,2.59,.243,undefined,44)
  b.ring(gold,0,4.88,.19,2.59,.083,undefined,44)
  b.ring(copper,0,4.88,0,2.24,.127,[.39,1.02,.21],40)
  b.ring(gold,0,4.88,0,1.93,.081,[-.75,-.44,.66],36)
  for(let i=0;i<32;i++){
    const a=tau*i/32
    b.box(i%4?gold:lamp,2.58*sin(a),4.88+2.58*cos(a),.25,.095,i%4?.26:.63,.112,[0,0,-a])
  }
  for(const side of sides)b.drum(star,0,4.88+.59*side,0,side>0?.59:.025,1.18,side>0?.025:.59,6)
  b.ring(gold,0,4.88,0,.96,.057,[half,.16,.2],24)
}

function campsite(b,r,ground){
  // Pegged, sagging canvas. Each lower edge follows the actual bank.
  const ridge=t=>[-2.1+.43*t,3.18-.64*sin(t*pi)-.44*t,2-5.54*t]
  for(const side of sides){
    const peg=t=>[-2+2.65*side,0,2-5.54*t]
    const skin=grid(22,12,(t,k)=>{
      const [x,y,z]=ridge(t),[u,,v]=peg(t),fold=sin(pi*k)
      return [x+k*(u-x),y*(1-k)+k*(ground(u,v)-.13)-fold*(.31+.094*sin(41*t+k)),z]
    })
    b.put(cloth,skin)
    const flap=grid(6,10,(u,t)=>{
      const [x,y,z]=ridge(0),gap=.58*Math.sin(1.94*t)
      const a=x+side*gap+(peg(0)[0]-x-side*.58)*u*t
      return [a,y*(1-t)+ground(a,z)*t-.28*sin(pi*t)*u,z+.05+.23*sin(pi*t)*sin(pi*u)]
    })
    b.put(apricot,flap)
    for(const t of [0,1,.5]){
      const [x,,z]=peg(t),u=x+side*1.14
      b.rod(oak,[u,ground(u,z)-.22,z],[u+side*.12,ground(u,z)+.38,z],.089,.064)
      b.rod(cream,ridge(t),[u,ground(u,z)+.22,z],.028,.023,4)
    }
    b.rod(timber,ridge(1),[peg(1)[0],ground(peg(1)[0],peg(1)[2]),peg(1)[2]],.094)
  }
  b.line(timber,[ridge(0),ridge(.5),ridge(1)],.079,12)
  for(const t of [0,1]){
    const [x,y,z]=ridge(t)
    b.rod(oak,[x,ground(x,z)-.17,z],[x,y+.24,z],.11,.087)
  }
  // Cold ash, charred ends, an empty blackened kettle and its bail.
  const x=2.86,z=2.69,y=ground(x,z)
  b.drum(coal,x,y+.031,z,1.12,.21,1.19,15)
  for(let i=0;i<13;i++){
    const a=tau*i/13,u=x+1.24*cos(a),v=z+1.24*sin(a)
    b.ball(pick(r),u,ground(u,v)+.14,v,.43,.28+r()*.19,.36,6,[.1,-a,.21])
  }
  for(let j=0;j<3;j++){
    const a=tau*j/3,u=x+1.37*cos(a),v=z+1.37*sin(a)
    b.rod(timber,[u,ground(u,v)-.17,v],[x-.31*cos(a),y+2.85,z-.31*sin(a)],.088,.069)
    b.rod(coal,[x+cos(a),y+.28,z+sin(a)],[x-.42*cos(a),y+.36,z-.42*sin(a)],.17,.13)
  }
  b.rod(iron,[x,y+2.38,z],[x,y+1.73,z],.029)
  b.ring(iron,x,y+1.43,z,.37,.034)
  b.drum(iron,x,y+1.04,z,.33,.53,.46,12)
  b.drum(coal,x,y+1.33,z,.47,.092,.38,12)
  b.ball(copper,x,y+1.43,z,.073)
  // A rolled blanket strapped to the traveller's trunk, beside a log seat.
  const h=ground(2.63,-1.58)
  b.box(timber,2.63,h+.47,-1.58,2,1.14,1.2)
  b.box(oak,2.63,h+1.09,-1.58,2.13,.27,1.31)
  b.drum(patina,2.63,h+1.59,-1.58,.38,1.98,.38,12,[0,0,half])
  for(const u of [1.98,3.28]){
    b.box(iron,u,h+.61,-.938,.115,1.18,.09)
    b.ring(timber,u,h+1.59,-1.58,.395,.052,[0,half,0],13)
  }
  b.rod(timber,[5.11,ground(5.11,1)+.31,1],[5.86,ground(5.86,5)+.31,5],.43,.38,9)
}

export function discoveries(world,land,shared,mobile,rocks){
  const material=finish(shared),lights=[],smoke=[],sites=[]
  function site(name,s,d,turn,build){
    const {x,z,angle}=plot(s,d,turn),y=land.sample(x,z).y
    const pose=new T.Matrix4().makeRotationY(angle).setPosition(x,y,z)
    const place=(u,h,v)=>new T.Vector3(u,h,v).applyMatrix4(pose).toArray()
    const ground=(u,v)=>{
      const [px,,pz]=place(u,0,v)
      return land.sample(px,pz).y-y
    }
    const model=new T.Group(),b=bench(model)
    build(b,seed(s),ground,(x,y,z,w)=>lights.push([...place(x,y,z),w]),
      (x,y,z)=>smoke.push(place(x,y,z)),d<0)
    b.end()
    const parts=model.children.map(({geometry:g,material:m})=>{
      const n=g.attributes.position.count
      let kind=m.userData.kind
      if(g.attributes.color){
        kind=m.map===veining?4:9
        g.setAttribute('pigment',g.attributes.color)
        g.deleteAttribute('color')
      }else{
        if(!kind&&(build===arcade||build===shrine))kind=-1
        const colours=new Float32Array(n*3)
        for(let i=0;i<n;i++)m.color.toArray(colours,i*3)
        g.setAttribute('pigment',new T.BufferAttribute(colours,3))
      }
      g.setAttribute('style',new T.BufferAttribute(new Float32Array(n).fill(kind),1))
      return g.applyMatrix4(pose)
    })
    const g=mergeGeometries(parts)
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.name=name
    sites.push(mesh)
    rocks?.push(g)
    world.add(mesh)
  }
  site('The potter’s cottage',...potter,cottage)
  site('The broken arcade',794,32,-.12,arcade)
  site('The spindle shrine',1512,32,.08,shrine)
  site('The empty camp',1780,32,.31,campsite)
  site('The dyer’s cottage',...dyer,cottage)
  halos(world,shared,lights)
  const vapour=chimneys(world,shared,smoke,mobile)
  const range=mobile?345:520
  return (time,station,eye)=>{
    for(const m of sites)m.visible=m.geometry.boundingSphere.distanceToPoint(eye)<range
    vapour.visible=sites[0].visible||sites[4].visible
  }
}
