import * as T from 'three'
import {breeze} from './copsecards.js'
import {air} from './shore.js'
import {seed,tau,cos,sin} from './studio.js'

// Small silhouettes above the ground cover. All parts, including stalks
// and flower centres, share a material and bend about the same roots.
export const herbs=['Harebells','Oxeye daisies','Bracken']
export const reed='Broadleaf cattails'

export function wildHerb(species){
  const points=[],surface=[],colour=[],indices=[],rng=seed(11734+species)
  function point(x,y,z,r,g,b,petal=0){
    points.push(x,y,z)
    colour.push(r,g,b)
    surface.push(petal)
    return points.length/3-1
  }
  // A ridge down the centre catches the sun on just one side of a blade.
  function blade(x,y,z,a,length,width,rise,arch,twist,tone){
    const c=cos(a),s=sin(a),u=cos(a+twist),v=sin(a+twist)
    const X=x+c*length*.47,Y=y+rise*.48+arch,Z=z+s*length*.47
    const k=point(x,y,z,.058,.117,.029)
    point(X-v*width,Y+.42*width,Z+u*width,.074*tone,.258*tone,.018)
    point(X,Y,Z,.178*tone,.388*tone,.051)
    point(X+v*width,Y+.51*width,Z-u*width,.135*tone,.338*tone,.032)
    point(x+c*length,y+rise,z+s*length,.299*tone,.453*tone,.086)
    indices.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)
  }
  function stem(at,w,a){
    // Crossing strips let a slender stem survive an edge-on view.
    for(let j=0;j<2;j++){
      const s=sin(a+j*tau/4),c=cos(a+j*tau/4)
      for(let i=0;i<=4;i++){
        const [x,y,z]=at(i/4),r=w*(1-.116*i)
        const k=point(x-r*c,y,z-r*s,.039,.114,.019)
        point(x+r*c,y,z+r*s,.132,.263,.034)
        if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
      }
    }
  }
  if(species===3){
    // Typha latifolia. A rust-coloured cylindrical spike sits directly
    // below the much thinner pollen spike. Both follow the leaning stem.
    const rings=[[-.09,.009,.053,.101,.021],[.46,.006,.158,.294,.073],
      [.737,.005,.297,.337,.061],[.759,.014,.136,.044,.017],
      [.875,.014,.225,.083,.027],[.889,.005,.345,.167,.062],
      [.966,.002,.664,.438,.16]]
    const n=6
    for(const [j,[h,r,red,green,blue]] of rings.entries())for(let i=0;i<n;i++){
      const a=tau*i/n
      const k=point(.138*h*h+r*cos(a),h,r*sin(a),red,green,blue)
      const next=i===n-1?k+1-n:k+1
      if(j)indices.push(k-n,k,next-n,next-n,k,next)
    }
    const tip=point(.132,.979,0,.848,.672,.224)
    for(let i=0;i<n;i++)indices.push(tip,tip-n+i,tip-n+(i+1)%n)
    // The rolled foliage opens in fans. Short outer leaves droop back
    // over the shallows and younger ones stand almost straight.
    for(let j=0;j<11;j++){
      const a=j*2.39+.46*rng(),c=cos(a),s=sin(a)
      const h=.57+.39*rng(),reach=.086+.34*rng(),twist=.42+rng()
      const bend=.69*reach,green=.263+.24*rng(),width=.008+.008*rng()
      for(let row=0;row<=6;row++){
        const t=row/6,rad=.048+t*t*reach,w=width*(1-.64*t*t)
        const x=c*rad,z=s*rad,y=-.099+t*h+sin(t*Math.PI)*bend
        const dx=-sin(a+twist*t)*w,dz=cos(a+twist*t)*w
        const k=point(x-dx,y,z-dz,.057+.18*t,.144+t*green,.031+.049*t)
        if(row===6)indices.push(k-2,k-1,k)
        else{
          point(x+dx,y,z+dz,.044+.122*t,.093+t*green*.74,.024+.038*t)
          if(row)indices.push(k-2,k-1,k,k,k-1,k+1)
        }
      }
    }
  }else if(species===2){
    // Croziers open from a shared crown. Pinnules shorten towards the tip.
    for(let j=0;j<5;j++){
      const a=j*2.4+rng()*.38,c=cos(a),s=sin(a)
      const length=.82-.1*j,rise=.4+.14*j
      const at=t=>[c*length*t*t,.04+rise*t+.31*sin(Math.PI*t),s*length*t*t]
      stem(at,.013,a)
      for(let i=0;i<5;i++)for(const side of [-1,1]){
        const t=.19+.156*i+.022*side
        const [x,y,z]=at(t),r=.186*(1.17-.64*t)
        blade(x,y,z,a+side*(1.22-.54*t),r*1.17,r*.38,r*(1.32-2.2*t),.038,
          side*.44,(.48+.61*t)*(.81+rng()*.31))
      }
      blade(...at(.92),a,.124,.032,.006,.018,0,1.1)
    }
  }else{
    for(let i=0;i<8;i++)blade(0,-.013,0,i*2.4,.24+.23*rng(),.034+.036*rng(),
      .055+.18*rng(),.074+.061*rng(),rng()-.5,.66+.51*rng())
    for(let j=0;j<3;j++){
      const a=j*2.4+.36*rng(),c=cos(a),s=sin(a)
      const spread=.19+j*.116,high=1.05-.163*j
      const at=t=>[c*spread*t*t,t*high+(species===0?.394*sin(t*Math.PI)*t*t*t:0),s*spread*t*t]
      stem(at,.009,a)
      for(const side of [-1,1]){
        blade(...at(.43+.115*side),a+side*1.81,.154,species===0?.014:.027,.133,.038,.23,.864)
      }
      const [x,y,z]=at(1)
      if(species===0){
        // A nodding five-lobed corolla and narrow green calyx teeth.
        const rings=10,r=.067+.017*rng(),lean=.37+.24*rng()
        const top=point(x,y,z,.139,.268,.038)
        for(let row=0;row<3;row++)for(let i=0;i<rings;i++){
          const arc=tau*i/rings,tooth=i%2,wide=[.39,.73+.064*tooth,1.13-.33*tooth][row]*r
          const h=[.34,1.19,2.11-.44*tooth][row]*r
          const k=point(x+c*h*lean+wide*cos(arc),y-h+lean*wide*cos(arc-a),
            z+s*h*lean+wide*sin(arc),[.117,.204,.461][row],[.126,.173,.434][row],
            [.358,.81,1.07][row]*(1-.12*tooth),1)
          const next=i===rings-1?k+1-rings:k+1
          if(row){
            indices.push(k-rings,next-rings,k,k,next-rings,next)
          }else indices.push(top,k,next)
        }
        for(let i=0;i<5;i++){
          const arc=tau*(i+.25)/5,delta=r*.81
          const k=point(x+c*lean*delta+r*.89*cos(arc),y-delta+lean*r*.89*cos(arc-a),
            z+s*lean*delta+r*.89*sin(arc),.241,.389,.062)
          indices.push(top,top+1+2*i,k)
        }
      }else{
        // The ray tips curl to different heights around a raised gold disc.
        const centre=point(x,y+.021,z,1.48,.716,.024,1)
        const tilt=.16+.36*rng(),rays=15
        for(let i=0;i<rays;i++){
          const b=tau*i/rays,v=cos(b),u=sin(b),w=.015+.005*rng()
          const slope=tilt*cos(b-a),length=.101+.024*rng(),lift=.008+.04*rng()
          const k=point(x+.037*v,y+.037*slope,z+.037*u,.982,.36+.21*rng(),.015,1)
          const end=length*.77
          point(x+end*v-w*u,y+end*slope+lift*.57,z+end*u+w*v,1.16,1.09,.854,1)
          point(x+length*v-.61*w*u,y+length*slope+lift,z+length*u+.61*w*v,1.21,1.17,1.08,1)
          point(x+length*v+.61*w*u,y+length*slope+lift-.007,z+length*u-.61*w*v,1.11,1.08,1.03,1)
          point(x+end*v+w*u,y+end*slope+lift*.39,z+end*u-w*v,.87,.92,.914,1)
          indices.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4,centre,k,i+1<rays?k+5:centre+1)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('pigment',new T.Float32BufferAttribute(colour,3))
  g.setAttribute('petal',new T.Float32BufferAttribute(surface,1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export const herbRange=214
export function herbLight(shared,marsh=false){
  return new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    defines:marsh?{CATTAIL:1}:{},
    vertexShader:breeze+`
      uniform vec3 sunDir;
      attribute vec4 base,habit;
      attribute vec3 pigment;
      attribute float petal;
      varying vec3 colour,source;
      varying float farDist;
      #ifdef CATTAIL
        varying vec3 spike;
      #endif
      void main(){
        source=base.xyz;
        vec3 sight=(cameraPosition-(modelMatrix*vec4(source,1.)).xyz)*mat3(modelMatrix);
        farDist=length(sight);
        float h=base.w*(1.-smoothstep(143.,${herbRange}.,farDist));
        mat2 yaw=mat2(habit.x,habit.y,-habit.y,habit.x);
        vec3 shoot=position;
        shoot.xz=yaw*position.xz*habit.z;
        float t=position.y;
        #ifdef CATTAIL
          spike=vec3(position.x+.61*position.z,position.y,pigment.g<pigment.r*.64?1.:0.);
        #endif
        float flutter=sin(time*3.65-dot(source.xz+shoot.xz,vec2(2.8,1.21)));
        float gust=crest(source.xz)+.16*wind*flutter;
        float lean=.34*t*t*gust;
        shoot.xz+=airflow*lean;
        shoot.y-=.48*lean*lean;
        vec3 n=normal;
        n.xz=yaw*n.xz-airflow*(lean+.21*flutter*wind);
        n=normalize(n+vec3(.001));
        vec3 eye=sight/max(.001,farDist);
        float silver=pow(max(0.,dot(reflect(-sunDir,n),eye)),8.);
        float through=pow(max(0.,-dot(eye,sunDir)),2.);
        float wrap=.36+.73*abs(dot(n,sunDir));
        vec3 light=vec3(.176,.238,.386)+vec3(1.24,1.09,.86)*wrap;
        light+=vec3(.91,.89,.42)*through;
        float warmth=.096*habit.y+.068*(habit.w-1.);
        vec3 hue=vec3(1.+warmth,1.,1.-warmth);
        colour=(pigment*hue*light+.075*silver)*habit.w*mix(.52,1.04,smoothstep(-.02,.67,t)+.063*petal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(source+h*shoot,1.);
      }`,
    fragmentShader:air+`
      varying vec3 colour,source;
      varying float farDist;
      #ifdef CATTAIL
        varying vec3 spike;
      #endif
      void main(){
        vec3 c=colour*treeLight(source)*cloudShade(source);
        #ifdef CATTAIL
          float seed=texture2D(grain,spike.xy*vec2(.76,.54)).b;
          c*=1.+(seed-.5)*(.19+.71*spike.z);
        #endif
        gl_FragColor=vec4(aerial(c,farDist,source.y),1.);
      }`
  })
}
