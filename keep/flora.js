import * as T from 'three'
import {forest} from './forest.js'
import {windfall} from './windfall.js'
import {breeze} from './copsecards.js'
import {meadowLight,meadowMotion} from './meadow-light.js'
import {groundcover} from './groundcover.js'
import {onFootpath} from './doorsteps.js'
import {seed,tau,cos,sin} from './studio.js'
import {air,field} from './shore.js'
import {frame,grade,lap,landmarks} from './circuit.js'
import {channel} from './hanging-island.js'
import {stoneTexture,geology} from './geology.js'
import {herbs,reed,wildHerb,herbLight,herbRange} from './wild-herbs.js'
import {understory,specimen,forestFloor,fernRange,stoneRange} from './understory.js'

const {abs}=Math
const meadowRange=344,flowerRange=414,rockRange=354
function batch(geom,data,attributes,material,name){
  const g=new T.InstancedBufferGeometry()
  g.index=geom.index
  for(const [key,a] of Object.entries(geom.attributes))g.setAttribute(key,a)
  const stride=attributes.reduce((count,[,n])=>count+n,0)
  const attrs=new T.InstancedInterleavedBuffer(new Float32Array(data),stride)
  let k=0
  for(const [key,size] of attributes){
    g.setAttribute(key,new T.InterleavedBufferAttribute(attrs,size,k))
    k+=size
  }
  g.instanceCount=typeof data==='number'?0:data.length/stride
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.frustumCulled=false
  return mesh
}

// Two curved sprays spring from the centre of each clump. A fixed azimuth
// preserves parallax when walking past, with tilted crowns for overhead views.
function blooms(distant=false){
  const g=new T.BufferGeometry(),points=[],uv=[],index=[]
  const rows=distant?1:3
  for(let j=0;j<2;j++){
    for(let row=0;row<=rows;row++)for(let col=0;col<3;col++){
      const h=row/rows,q=col-1,k=points.length/3
      const width=q*(.39+.071*sin(h*Math.PI)),bend=.13*Math.abs(q)+.29*h*h-.08
      points.push(j?-bend:width,(h-.11)*(j?.84:1),j?width:bend)
      uv.push(j?1.-col/2:col/2,h)
      if(row&&col)index.push(k-4,k-3,k-1,k-1,k-3,k)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return g
}
function bloomsMaterial(shared,map){
  const coverage={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{...shared,leaf:{value:map},coverage},
    side:T.DoubleSide,alphaToCoverage:true,
    vertexShader:breeze+`
      attribute vec4 base,habit;
      varying vec2 tex;
      varying vec3 tint,source;
      uniform vec3 sunDir;
      varying float farDist,lift;
      void main(){
        source=base.xyz;
        vec3 rel=(cameraPosition-(modelMatrix*vec4(base.xyz,1.)).xyz)*mat3(modelMatrix);
        farDist=length(rel);
        float h=base.w*(1.-smoothstep(294.,${flowerRange}.,farDist));
        float angle=dot(source.xz,vec2(.736,.983));
        float a=cos(angle),b=sin(angle);
        vec2 offset=mat2(a,b,-b,a)*position.xz*habit.y;
        float v=uv.y;
        float flutter=sin(time*3.47-base.x*.839-base.z*.31-1.48*offset.x);
        float sway=crest(base.xz)+.19*wind*flutter;
        vec3 p=base.xyz;
        p.xz+=h*(offset+airflow*sway*.4*v*v);
        p.y+=h*(position.y-v*v*.082*sway*sway);
        vec2 cell=vec2(mod(habit.x,2.),1.-floor(habit.x*.5));
        tex=.5*(cell+mix(vec2(.013),vec2(.987),uv));
        vec3 n=normalize(vec3(offset.x,.27+v*.38,offset.y));
        float sun=smoothstep(-.48,.83,dot(n,sunDir)+flutter*.12*wind);
        float through=max(0.,-dot(rel/max(.001,farDist),sunDir));
        float hue=habit.z+.072*a;
        tint=vec3(1.+hue,1.,.98-hue)*habit.w;
        tint*=vec3(.56,.62,.71)+vec3(.52,.42,.29)*sun+vec3(.52,.46,.195)*through*through;
        lift=v;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:air+`
      uniform sampler2D leaf;
      uniform float coverage;
      varying vec2 tex;
      varying vec3 tint,source;
      varying float farDist,lift;
      void main(){
        vec4 c=texture2D(leaf,tex,-.42);
        // Fade paper-thin slivers. Use coverage only on multisample targets.
        vec2 dx=dFdx(tex),dy=dFdy(tex);
        float shape=abs(dx.x*dy.y-dx.y*dy.x)/max(1e-12,dot(dx,dx)+dot(dy,dy));
        float mask=c.a*smoothstep(.011,.104,shape);
        float w=mix(.001,clamp(.62*fwidth(c.a),.036,.291),coverage);
        float opacity=smoothstep(.35-w,.35+w,mask);
        if(opacity<.012)discard;
        vec3 col=c.rgb*tint*(.46+.88*lift)*cloudShade(source)*treeLight(source)*mix(.39,1.,sunPath(source+vec3(0.,.86,0.)));
        gl_FragColor=vec4(aerial(col,farDist,source.y),opacity);
      }`
  })
  material.onBeforeRender=renderer=>{coverage.value=renderer.getRenderTarget()?.samples>1?1:0}
  return material
}
function meadowGrass(shared){
  return new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:breeze+meadowMotion+`
      attribute vec4 base;
      attribute vec4 habit;
      attribute float tuft;
      attribute vec3 blade;
      uniform mat4 lightMatrix;
      varying vec3 sunCoord;
      varying vec3 grass,source;
      void main(){
        source=base.xyz;
        vec3 toEye=lakeEye-source;
        float d=length(toEye);
        float h=base.w*(1.-smoothstep(231.,${meadowRange}.,d));
        // Short leaves give way to a few long stems and the seed head.
        if(blade.z>1.5)h*=1.-smoothstep(103.,142.,d);
        else if(blade.z>.5)h*=1.-smoothstep(22.,40.,d);
        mat2 spin=mat2(habit.x,habit.y,-habit.y,habit.x);
        vec2 q=spin*position.xz;
        float ripple=sin(time*3.51-dot(base.xz+q,vec2(1.34,.67)));
        float row=windRow(base.xz+q,weather.w);
        float gust=crest(base.xz)*.58+wind*(.81*row+.17*ripple);
        float v=max(0.,position.y);
        float flex=v*min(.67,v*(.09+.49*gust));
        vec3 leaf=h*vec3(q.x,v-.39*flex*flex,q.y);
        leaf.xz+=h*flex*airflow;
        flatten(leaf,pressure(source));
        vec3 point=source+leaf-vec3(0.,.034,0.);
        vec3 sight=toEye/max(.001,d);
        float rim=max(0.,-dot(sight,sunDir));
        vec2 turn=spin*blade.xy-.31*airflow*gust;
        vec3 normalBlade=normalize(vec3(turn.x,.22+.53*v*v,turn.y));
        float sun=abs(dot(normalBlade,sunDir));
        float glint=pow(max(0.,dot(reflect(-sunDir,normalBlade),sight)),13.);
        vec3 tip=mix(vec3(.157,.398,.061),vec3(.69,.538,.155),habit.z);
        tip=mix(tip,vec3(.745,.565,.247),max(0.,tuft));
        // Younger leaves trail horizontally under the ripe seed heads.
        float low=max(0.,-tuft);
        tip=mix(tip,vec3(.126,.368,.076),low);
        vec3 stem=mix(vec3(.084,.161,.039),tip,smoothstep(0.,1.,v+.37*low));
        grass=stem*habit.w*(.84+.22*v)*(.72+.43*sun+gust*.13+v*rim*rim*.64);
        grass+=vec3(.113,.132,.069)*glint*v+vec3(.38,.24,.047)*twilight*rim*rim*v*v;
        sunCoord=(lightMatrix*modelMatrix*vec4(point,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
      }`,
    fragmentShader:air+meadowLight
  })
}
// Curved blades fan out from a hummock. Preserve the bends on the tallest
// stems, with grain heads catching the rim light above the green layer.
function grasses(near,distant=false){
  const g=new T.BufferGeometry(),rng=seed(5417),p=[],tuft=[],blade=[],idx=[]
  for(let j=0;j<(near?22:distant?5:14);j++){
    const a=j*2.399+rng(),r=.035+.37*rng(),w=(j===0?.008:.013)+.018*rng()
    const h=j===0?1.13+.14*rng():.41+.69*rng()-.3*r
    const curl=.48+.61*rng(),twist=(rng()-.5)*1.7
    const sample=(t,dx,head=0,lip=0)=>{
      const u=r*(1.+curl*t*t)+.13*t*t
      const phi=a+twist*t+lip
      p.push(cos(a)*u-sin(phi)*dx,t*h,sin(a)*u+cos(phi)*dx)
      blade.push(cos(phi),sin(phi),j>=14?1:j>=5?2:0)
      tuft.push(head)
    }
    const n=p.length/3
    sample(0,-w);sample(0,w)
    if(near&&j<11||j===0){
      sample(.54,-w*.84);sample(.54,w*.84)
      idx.push(n,n+1,n+2,n+1,n+2,n+3,n+2,n+3,n+4)
    }else idx.push(n,n+1,n+2)
    sample(1,0)
    if(j===0){
      if(near){
        for(let m=0;m<8;m++){
          const i=p.length/3,t=.72+.037*m,b=m*2.4
          const fan=.056-.004*m
          sample(t,0);sample(t+.048,fan,.74,b);sample(t+.094,.023,1,b)
          sample(t+.145,fan*1.31,.92,b+.27)
          idx.push(i,i+1,i+2,i+1,i+2,i+3)
        }
      }else{
        const i=p.length/3
        sample(.72,0);sample(.87,-.058,1);sample(.87,.058,1);sample(1.047,0,1)
        idx.push(i,i+1,i+2,i+1,i+2,i+3)
      }
    }
  }
  // Short lanceolate leaves bridge the gaps between the slender culms.
  // Their tips descend again beyond the midrib.
  if(near)for(let j=0;j<7;j++){
    const a=j*2.4+.26*rng(),r=.36+.42*rng(),h=.124+.27*rng(),w=.046+.041*rng()
    const n=p.length/3
    for(const [t,y,u] of [[.22,0,0],[.63,h,-w],[.63,h+w*.46,w],[1,h*.47,0]]){
      p.push(cos(a)*r*t-sin(a)*u,y,sin(a)*r*t+cos(a)*u)
      blade.push(.39*cos(a),.39*sin(a),1)
      tuft.push(-1)
    }
    idx.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('tuft',new T.Float32BufferAttribute(tuft,1))
  g.setAttribute('blade',new T.Float32BufferAttribute(blade,3))
  g.setIndex(idx)
  return g
}
const attribs=[['base',4],['habit',4]]

// Cull patches of grass and flowers independently. Each species shares one
// instance stream across the whole valley. Mirror passes skip the understory.
function pasture(world,shared,map,{ground,lawn=shared,mobile}={}){
  const cells=new Map(),temporary=new T.Vector3()
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  const species=[...herbs,reed]
  const keys=['grass','flowers','outcrops',...species,...understory]
  const crown=new T.Sphere()
  function patch(x,y,z){
    // Keep the arch's upper garden out of the frustum while passing below.
    const key=Math.floor(x/13)+4096*Math.floor(z/13)+16777216*Math.floor(y/32)
    let c=cells.get(key)
    if(!c){
      c={cover:new T.Sphere(),...Object.fromEntries(keys.map(key=>[key,[]]))}
      cells.set(key,c)
    }
    return c
  }
  function stream(geom,material,name,capacity,layout=attribs){
    const mesh=batch(geom,capacity,layout,material,name)
    const g=mesh.geometry,buffer=g.attributes.base.data
    buffer.setUsage(T.DynamicDrawUsage)
    world.add(mesh)
    let used=0
    return {
      append(data){if(data.length){buffer.array.set(data,used);used+=data.length}},
      // Avoid submitting whole thirteen-metre patches of detailed geometry
      // when a single bloom near the edge of the view intersects the lens.
      appendNear(data,eye,range,camera,farther){
        for(let i=0;i<data.length;i+=8){
          crown.center.fromArray(data,i)
          crown.radius=data[i+3]*1.62
          if(camera&&!frustum.intersectsSphere(crown))continue
          if(eye.distanceToSquared(crown.center)>=range*range)farther?.one(data,i)
          else this.one(data,i)
        }
      },
      one(data,i){for(let j=i;j<i+8;j++)buffer.array[used++]=data[j]},
      flush(){
        mesh.visible=used>0
        g.instanceCount=used/8
        if(used){
          buffer.clearUpdateRanges()
          buffer.addUpdateRange(0,used)
          buffer.needsUpdate=true
        }
        used=0
      }
    }
  }
  function prepare(bare){
    const count=Object.fromEntries(keys.map(key=>[key,0]))
    for(const cell of cells.values()){
      for(const key of keys){
        const values=cell[key]
        // Filter after sowing to preserve the seed sequence of neighbouring
        // colonies and of the trees planted after the smaller plants.
        let n=0
        for(let i=0;i<values.length;i+=8){
          // Outcrops were already checked before sinking their bases into the soil.
          if(key!=='outcrops'&&bare(values[i],values[i+1],values[i+2]))continue
          if(onFootpath(values[i],values[i+2]))continue
          if(n!==i)values.copyWithin(n,i,i+8)
          n+=8
        }
        values.length=n
        cell[key]=Float32Array.from(values)
        count[key]+=values.length
        for(let i=0;i<values.length;i+=8)cell.cover.expandByPoint(temporary.fromArray(values,i))
      }
      cell.cover.radius+=5.5
    }
    const mat=meadowGrass(lawn)
    const turf=ground&&groundcover(world,ground,lawn,mobile,batch)
    const short=stream(grasses(false),mat,'Wind meadow',count.grass)
    const tall=stream(grasses(true),mat,'Bentgrass',count.grass)
    const far=stream(grasses(false,true),mat,'Far seed heads',count.grass)
    const petals=bloomsMaterial(shared,map)
    const flowersMesh=stream(blooms(),petals,'Bellflowers and lupines',count.flowers)
    const farFlowers=stream(blooms(true),petals,'Distant flowerbeds',count.flowers)
    const outcrops=stream(new T.IcosahedronGeometry(1,1),stones(shared),'Outcrops and lichen',count.outcrops,[['base',4],['form',4]])
    const light=herbLight(shared)
    const gardens=species.map((name,i)=>stream(wildHerb(i),name===reed?herbLight(shared,true):light,name,count[name]))
    const fern=forestFloor(shared,true),moss=forestFloor(shared,false)
    const floor=understory.map((name,i)=>stream(specimen(i),i<2?fern:moss,name,count[name]))
    return (eye,mirror,camera)=>{
      if(!mirror){
        if(camera){
          clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(world.matrixWorld)
          frustum.setFromProjectionMatrix(clip)
        }
        for(const cell of cells.values()){
          const {cover,grass,flowers}=cell
          if(eye.distanceToSquared(cover.center)>(flowerRange+cover.radius)**2||camera&&!frustum.intersectsSphere(cover))continue
          const d=cover.distanceToPoint(eye)
          if(d<41)tall.appendNear(grass,eye,41,camera,short)
          else if(d<142)short.append(grass)
          else if(d<meadowRange)far.append(grass)
          if(d<rockRange)outcrops.appendNear(cell.outcrops,eye,rockRange,camera)
          if(d<herbRange)for(let i=0;i<species.length;i++)gardens[i].appendNear(cell[species[i]],eye,herbRange,camera)
          if(d<stoneRange)for(let i=0;i<understory.length;i++)
            floor[i].appendNear(cell[understory[i]],eye,i<2?fernRange:stoneRange,camera)
          if(d<157)flowersMesh.append(flowers)
          else farFlowers.append(flowers)
        }
      }
      tall.flush();short.flush();far.flush()
      flowersMesh.flush();farFlowers.flush();outcrops.flush()
      if(turf)turf(eye,mirror,camera?frustum:null)
      for(const g of gardens)g.flush()
      for(const g of floor)g.flush()
    }
  }
  return {patch,prepare}
}
function stones(shared){
  return new T.ShaderMaterial({
    uniforms:{...shared,limestone:{value:stoneTexture()}},vertexShader:`
      uniform vec3 lakeEye;
      attribute vec4 base;
      attribute vec4 form;
      varying vec3 stone,toEye,roundN;
      varying float depth,foot;
      void main(){
        vec3 q=position;
        q.y=sign(q.y)*pow(abs(q.y),.66);
        q.xz=mat2(cos(form.z),sin(form.z),-sin(form.z),cos(form.z))*q.xz;
        roundN=normalize(q/vec3(base.w,form.x,form.y));
        foot=.6+.4*smoothstep(-.16,.56,q.y);
        q*=.953+.12*sin(q.y*5.43+q.x*4.64+base.x)*cos(q.z*4.27+base.z);
        float fade=1.-smoothstep(289.,${rockRange}.,distance(base.xyz,lakeEye));
        stone=fade*q*vec3(base.w,form.x,form.y)+base.xyz;
        vec4 p=modelMatrix*vec4(stone,1.);
        toEye=(cameraPosition-p.xyz)*mat3(modelMatrix);
        depth=distance(p.xyz,cameraPosition);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+geology+`
      varying vec3 stone,toEye,roundN;
      varying float depth,foot;
      void main(){
        vec3 n=normalize(cross(dFdx(stone),dFdy(stone)));
        n=normalize(n*.45+roundN*.55);
        vec2 uv=stone.xz+vec2(.7,.43)*stone.y;
        vec3 veins=texture2D(grain,uv*.228).rgb;
        vec3 textureRock=texture2D(grain,uv*1.442).rgb;
        vec3 eye=normalize(toEye);
        float facing=max(0.,dot(eye,n));
        vec2 flake=rockRelief(stone,n,.173,1.03);
        float sun=cavitySun(clamp(dot(n,sunDir)+veins.x*.41-.121,0.,1.),flake.x)*cloudShade(stone)*ridgeSun(stone,n);
        float moss=smoothstep(.42,.74,n.y*veins.g+.29*textureRock.r+.16*flake.y);
        vec3 rock=mix(vec3(.108,.115,.146),vec3(.632,.561,.421),veins.r*.63+textureRock.r*.54);
        vec3 leaf=velvetMoss(vec3(.312,.377,.064),facing,textureRock.r,max(0.,-dot(eye,sunDir)));
        rock=mix(rock,leaf,moss)*calcite(flake,facing);
        vec3 tint=localFill(stone,n)*1.19+sun*vec3(1.29,1.13,.779);
        vec3 c=wetStone(rock*tint*foot,n,eye,weather.y,sun);
        gl_FragColor=vec4(aerial(c*(.742+.39*textureRock.g)*treeLight(stone),depth,stone.y),1.);
      }`
  })
}

// Use the same 2 m grid and triangle diagonal as groundGeometry along the
// route. The analytic shoreline can sit well above a rendered triangle.
function plantingGrid(land){
  const heights=new Float32Array(513*513).fill(NaN),cover=new Uint8Array(513*513)
  const key=(i,j)=>i+256+(j+256)*513
  function height(i,j){
    const k=key(i,j)
    if(Number.isNaN(heights[k]))heights[k]=land.sample(2*i,2*j).y
    return heights[k]
  }
  function ground(x,z){
    const i=Math.floor(x/2),j=Math.floor(z/2),u=x/2-i,v=z/2-j
    const b=height(i+1,j),c=height(i,j+1)
    return u+v<=1?(1-u-v)*height(i,j)+u*b+v*c:
      (u+v-1)*height(i+1,j+1)+(1-v)*b+(1-u)*c
  }
  const surface=(x,z,y,d)=>d<21||d>155||abs(x)>=512||abs(z)>=512?y:ground(x,z)
  function bare(x,y,z){
    const fall=landmarks.waterfallBase
    if(z>fall.z-12&&z<fall.z+32&&abs(x-fall.x)<(y<76?36:27))return true
    if(abs(x)>=512||abs(z)>=512)return false
    // Use the gradient of the exact planted triangle. Leave hanging
    // gardens above these slopes alone, including the overhanging arch.
    const i=Math.floor(x/2),j=Math.floor(z/2),corner=x/2-i+z/2-j<=1?0:1
    const a=height(i+corner,j+corner)
    const rise=(height(i+1,j)-a)**2+(height(i,j+1)-a)**2
    return rise>3.24&&abs(y-ground(x,z))<.62
  }
  // Estimate persistent overhead cover before the moving shadow maps exist.
  function crown(x,z,h,kind){
    const r=h*(kind>=4?.34:.228),u=x*.5,v=z*.5
    for(let j=Math.ceil(v-r);j<=v+r;j++)for(let i=Math.ceil(u-r);i<=u+r;i++){
      const k=key(i,j)
      if(abs(i)>256||abs(j)>256)continue
      const shade=1-((i-u)**2+(j-v)**2)/(r*r)
      if(shade>0)cover[k]=Math.max(cover[k],Math.round(shade*255))
    }
  }
  const shade=(x,z)=>abs(x)>512||abs(z)>512?0:cover[key(Math.round(x/2),Math.round(z/2))]/255
  return {ground,surface,crown,shade,bare}
}

// Cattails form colonies on the shallowest shelves. Leave shoals of bare
// gravel between the stands.
function heronCove(grasslands,soil,land,detail){
  const pool=seed(9816)
  function rush(x,z){
    const y=soil.ground(x,z),angle=tau*pool(),h=1.56+1.09*pool()
    grasslands.patch(x,y,z)[reed].push(x,y-.035,z,h,cos(angle),sin(angle),.59+.55*pool(),.89+.34*pool())
    return angle
  }
  // Trace the exposed west bank at the level of the actual water surface.
  for(const [cz,count,spread] of [[94,11,2.76],[103,17,2.31],[109,9,1.35]]){
    for(let i=0;i<count;i++){
      const z=cz+spread*(2*pool()-1)
      let a=-315,b=-290
      for(let j=0;j<10;j++){
        const x=(a+b)*.5
        if(soil.ground(x,z)>0)a=x
        else b=x
      }
      const angle=rush(a-.31+1.37*pool(),z)
      if(i%3===0){
        const u=a-.81-pool()*.93,v=soil.ground(u,z)
        const cell=grasslands.patch(u,v,z)
        detail(cell,i%2,u,v,z,2.38+1.57*pool(),pool)
        cell.grass.push(u,v,z,.78,cos(angle),sin(angle),.12,.94)
      }
      const r=.17+.45*pool()**2
      const u=a+.62*pool()-.51,v=soil.ground(u,z)
      detail(grasslands.patch(u,v,z),i%2+2,u,v,z,r,pool)
    }
  }
  // The islet sits beyond the bands planted along the road. Follow its
  // own shoreline with reeds below, ferns on the bank and drifts above.
  for(let i=0;i<1500;i++){
    const x=-290+66*pool(),z=41+29*pool(),q=land.shore(x,z)
    if(q<-.6)continue
    const y=soil.ground(x,z),damp=field(x+70,z,6)
    if(q<1.12){
      if(y<.84&&damp>.48&&pool()<.63)rush(x,z)
      continue
    }
    const cell=grasslands.patch(x,y,z)
    const angle=tau*pool(),h=.49+.49*damp+.68*pool()
    if(q<4&&damp>.5&&pool()<.21){
      detail(cell,i%2,x,y,z,2.2*h,pool)
    }else if(q>2.1&&damp<.62&&pool()<.29){
      const family=field(x-19,z,9)
      cell.flowers.push(x,y-.04,z,h*1.28,family>.63?0:family>.44?1:2,pool()<.5?-1.23:1.23,.02,1.12)
    }else cell.grass.push(x,y,z,h,cos(angle),sin(angle),.59-.41*damp,.84+.35*pool())
  }
}

// The distant forest and near-ground flowers use different culling radii.
// The handedness and sway of each plant stay constant, even across a lap.
export function meadows(world,land,shared,blooms,meadow){
  const rng=seed(574128),woods=forest(world,shared,rng)
  const grasslands=pasture(world,shared,blooms,meadow)
  // Independent seed keeps mature tree and rock locations stable across
  // changes to the smaller plants. Species spread in uneven colonies.
  const sprout=seed(98275),scatter=seed(57813),scree=seed(41017)
  const soil=plantingGrid(land)
  function detail(cell,i,x,y,z,r,rng=scatter){
    const angle=rng()*tau
    cell[understory[i]].push(x,y-r*(i<2?.009:.07),z,r,cos(angle),sin(angle),
      .81+rng()*.47,.84+rng()*.39)
  }
  // Fronds spring from two adjacent crevices on one side of each slab.
  // Scatter daughters on a wider arc, leaving part of the stone exposed.
  function fernBed(cx,cz,r,angle,count){
    for(let i=0;i<count;i++){
      const a=angle+i*1.19+.25*scree(),off=r*(1.03+scree()*.42)+.13
      const x=cx+cos(a)*off,z=cz+sin(a)*off,{d,y:height,q,s}=land.sample(x,z)
      if(d<18||q<1||s>286&&s<425)continue
      const y=soil.surface(x,z,height,d)
      if(y<.42||abs(y-land.sample(x+.7,z-.7).y)>.84)continue
      const bed=grasslands.patch(x,y,z)
      detail(bed,i%2,x,y,z,(i===0?3.93:1.82)+scree()*1.18,scree)
      bed.grass.push(x,y,z,.39+.26*scree(),cos(a),sin(a),.07,.92)
    }
  }
  function herb(cell,species,x,y,z,h){
    const a=sprout()*tau
    cell[herbs[species]].push(x,y-.069*h,z,h,cos(a),sin(a),.82+.44*sprout(),.77+.49*sprout())
  }
  const {tree}=woods
  function woodland(x,z,{y,d,s,side},h,kind,burial){
    const root=soil.surface(x,z,y,d)
    // Break the continuous tree belt into stands with ragged edges. Keep
    // denser woods on the Elderwood shore and broad clearings at Bellflower.
    const stand=.57*field(x-32,z+168,87)+.27*field(x+183,z-23,33)+.16*field(x,z,1)
    const meadow=d<110&&(s<210||s>2100)
    const elderwood=side<0&&s>1450&&s<2000
    const threshold=meadow?.61:elderwood?.49:.545
    const glade=meadow&&d<70&&kind>=4
    // Grow the taller trees upslope, leaving the outer roadside pasture
    // to smaller trees. The same planting drives grass, shadows and water.
    const verge=side>0&&d<110&&!glade&&root+h>grade(s)+17+7*field(x,z,38)
    const rooted=stand+(glade&&h>19?.04:0)>=threshold&&!verge&&(d>155||!soil.bare(x,root,z))
    // Pass rejected sites through the same random draws so that changing
    // the slope limit never relocates the other woods.
    tree(x,root-burial,z,h,kind,undefined,rooted)
    if(rooted&&d<115)soil.crown(x,z,h,kind)
  }
  // The glade's leaf study tree keeps the same orientation and crown
  // width for close orbits around its outer twigs.
  tree(-21.11,27.99,371.61,16.97,6,[-1.07,.24,1.14])
  soil.crown(-21.11,371.61,16.97,6)
  for(let i=0;i<41000;i++){
    const x=(rng()-.5)*1680,z=(rng()-.5)*1680
    const site=land.sample(x,z),{y,q,d,s,side}=site
    if(q<3||d<28||y>192||y<1.4||d>91&&Math.abs(land.sample(x+6,z-6).y-y)>8)continue
    const wild=field(x,z,53)
    if(rng()>wild*1.48-.1)continue
    if(side<0&&(s<210||s>2100||s>748&&s<1020||s>1090&&s<1470))continue
    const high=d>108,west=s>1480&&s<1800,fruit=!high&&rng()<(west?.74:.31)
    // Mature Elderwood crowns stay clear of the keep's upper balconies.
    const h=Math.min((7+rng()**1.4*19)*(west&&fruit?1.71:1),d-15)
    const kind=fruit?(rng()<.25?4+(rng()<.48?1:0):6+(rng()<.32?1:0)):rng()<.6?0:1
    woodland(x,z,site,h,kind,.76)
  }
  // Small clustered copses above the route. Leave clearings on the lake side.
  for(let i=0;i<320;i++){
    const s=rng()*lap.distance,a=frame(s),b=31+rng()*54
    const x=a.x+a.h*b,z=a.z+a.c*b,site=land.sample(x,z),{d,q}=site
    if(d<27||q<6||s>300&&s<430)continue
    const h=7+rng()**1.6*18
    const kind=rng()<.28?4:rng()<.37?5:rng()<.68?6:1
    woodland(x,z,site,h,kind,.55)
  }
  // The foot of the pass has narrow pockets between rock toes and the
  // carriage verge. Leave gaps through the middle for the distant saddle.
  const coppice=seed(4751)
  const deadwood=windfall(world,shared,soil.ground,(x,y,z,h)=>{
    detail(grasslands.patch(x,y,z),coppice()<.5?0:1,x,y,z,h,coppice)
  })
  deadwood.clearing('Elderwood windfalls',(log,roots)=>{
    function bank(s,offset){
      const p=frame(s)
      return [p.x+p.h*offset,p.z+p.c*offset]
    }
    for(const [s,offset,h,kind] of [
      [1588,28,12,6],[1593,27,10,1],[1608,-25,9,0],[1619,-29,13,7],
      [1637,27,11,1],[1643,29,13,6],[1654,-27,11,1],[1659,-30,14,6],
      [1664,-26,8,0],[1671,25,9,0],[1678,25,8,1],[1684,27,11,6],
      [1696,-25,9,7],[1705,26,10,1],[1726,28,12,6],[1730,-26,10,1]
    ]){
      const [x,z]=bank(s,offset),y=soil.ground(x,z)
      const a=coppice()*tau,w=.86+.22*coppice()
      tree(x,y-.24,z,h,kind,[cos(a)*w,sin(a)*w,1.06+.19*coppice()])
      // Let the grove shadow this pocket without changing the random
      // sequence that places flowers and boulders beyond the pass.
      if(kind>=6)roots(x,z,h*.062)
    }
    for(const [s,offset,r,len,turn] of [
      [1588,22,.51,6.4,.32],[1615,-24,.62,7.1,.48],[1650,-21,.59,6.6,-.42],
      [1663,20,.71,8.2,.29],[1681,22,.43,4.6,-.43],[1706,-23,.48,5.3,.38]
    ])log(...bank(s,offset),-frame(s).angle+turn,len,r)
  })
  for(let start=0;start<lap.distance;start+=64){
    for(let k=0;k<467;k++){
      const s=start+64*rng(),off=(rng()<.5?-1:1)*(3.2+48*rng()**1.27)
      if(s>290&&s<421)continue
      const p=frame(s),cx=p.x+p.h*off,cz=p.z+p.c*off
      // Broad drifts of colour, with fine variation at their boundaries.
      const band=.83*field(cx+525,cz-71,24)+.17*rng()
      const variety=band<.386?0:band<.52?1:band<.675?2:3
      const seedHead=field(cx-37,cz-75,11),growth=field(cx+8,cz+13,7)
      const shade=soil.shade(cx,cz)
      const height=(.45+growth*1.06)*(1-.23*shade)
      for(let i=0;i<9;i++){
        const x=cx+(rng()-.5)*5.6,z=cz+(rng()-.5)*5.6,{d,y:ground,q}=land.sample(x,z)
        if(d<3.05||q<.4||abs(d-13.8)<2.2)continue
        const a=rng()*tau,y=soil.surface(x,z,ground,d)
        if(i<6)grasslands.patch(x,y,z).grass.push(x,y,z,height*(.31+.68*rng()),
          cos(a),sin(a),(seedHead*.77+rng()*.17)*(1-.79*shade),.82+.37*rng())
        else if(i===8&&d>23&&rng()<.44){
          const r=.35+rng()**3*3,depth=r*(.4+.65*rng())
          if(r<1.48&&scatter()<.15+.61*shade+(q<9?.22:0)){
            detail(grasslands.patch(x,y,z),scatter()<.52?2:3,x,y,z,r)
            if(d<29||q<10||scree()<.28)fernBed(x,z,r,a,2)
          }else if(!soil.bare(x,y,z))grasslands.patch(x,y,z).outcrops.push(x,y-.14,z,r,depth,r*.76,a,1)
        }else if(field(x,z,7)>.25){
          const h=(.43+rng()*.91)*(d>18?1.56:1.17),w=(rng()<.5?-1:1)*(1.06+.31*growth)
          const tint=.87+.41*rng(),bed=grasslands.patch(x,y,z)
          if(shade>.4&&scatter()<shade*.83)detail(bed,scatter()<.5?0:1,x,y,z,1.26+1.51*h)
          else bed.flowers.push(x,y-.04,z,h,variety,w,.055-.11*shade,tint)
        }
      }
    }
  }
  // Sunlit edge of the opening glade. A low shelf breaks up the flat
  // ground where the meadow meets the first row of tree roots.
  for(const [x,z,r,a] of [[-35.3,359.93,.66,-.87],[-37.46,357.94,.34,.44]]){
    const p=land.sample(x,z),y=soil.surface(x,z,p.y,p.d)
    detail(grasslands.patch(x,y,z),2,x,y,z,r,scree)
    fernBed(x,z,r,a,4)
  }
  heronCove(grasslands,soil,land,detail)
  // Tangled fern colonies along the banks and isolated drifts of blue and
  // white around the road. Leave both wheel ruts and the bridge bare.
  for(let j=0;j<5300;j++){
    const s=sprout()*lap.distance
    if(s>286&&s<425)continue
    const p=frame(s),bank=sprout()<.29
    const offset=bank?-25-sprout()*58:(sprout()<.5?-1:1)*(3.7+31*sprout()**1.6)
    const cx=p.x+p.h*offset,cz=p.z+p.c*offset
    const family=field(cx-291,cz+17,23)
    const kind=bank?2:family<.451?0:family<.654?1:2
    const spread=1.5+3.7*sprout(),count=3+Math.floor(sprout()*6)
    for(let i=0;i<count;i++){
      const a=sprout()*tau,r=spread*sprout()**.71
      const x=cx+cos(a)*r,z=cz+sin(a)*r
      const {y:ground,q,d}=land.sample(x,z)
      const y=soil.surface(x,z,ground,d)
      if(q<.38||y<.29||d<3.35||abs(d-13.8)<2.21)continue
      if(d>23&&abs(y-land.sample(x+.9,z+.9).y)>1.08)continue
      const bed=grasslands.patch(x,y,z)
      const high=(.53+.41*field(x,z,9)+.61*sprout())*(d<10?.71:bank?1.27:1.03)
      const damp=bank||q<12||soil.shade(x,z)>.31
      if(i===0||sprout()<.42){
        if((damp||kind===2&&d>19)&&scatter()<.79)
          detail(bed,scatter()<.5?0:1,x,y,z,high*(1.8+scatter()*1.16))
        else herb(bed,damp?2:kind,x,y,z,high)
        if(i===0&&d>23&&q<13&&scatter()<.45)detail(bed,scatter()<.6?2:3,x,y,z,.29+scatter()*.71)
      }else{
        bed.grass.push(x,y,z,high*.81,cos(a),sin(a),bank?.14:family*.76,.69+.41*sprout())
      }
    }
  }
  // Sow the actual triangles of each hanging meadow. The clipped river
  // banks, stepped ledges and rim are far above the terrain height field.
  const wild=seed(2915)
  function seedLedges(geometry){
    const {style,position:p,uv}=geometry.attributes,ind=geometry.index.array
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3()
    for(let i=0;i<ind.length;i+=3){
      const stone=style.getX(ind[i])===-2
      if(stone){
        // Only colonize open seams. Skip buried triangles, overhangs
        // and the submerged toe before sampling plants on the face.
        if(p.getY(ind[i])<6||uv.getX(ind[i])<.39)continue
      }else if(style.getX(ind[i])!==4)continue
      a.fromBufferAttribute(p,ind[i])
      b.fromBufferAttribute(p,ind[i+1]).sub(a)
      c.fromBufferAttribute(p,ind[i+2]).sub(a)
      q.crossVectors(b,c)
      const area=.5*Math.abs(q.y)
      if(area<.015||area<.36*q.length())continue
      if(stone){
        const {x,y,z}=a
        if(z< -328||z< -205&&Math.abs(x+16)<31||x>51)continue
        if(field(x+.39*y,z,11)+.37*field(z,y,7)<.77)continue
      }
      const n=Math.floor((stone?.49:.91)*area+wild())
      for(let j=0;j<n;j++){
        const t=Math.sqrt(wild()),v=t*wild()
        const {x,y,z}=q.copy(a).addScaledVector(b,t-v).addScaledVector(c,v)
        if(y<4||Math.hypot(x-landmarks.islandCenter.x,z-landmarks.islandCenter.z)<26.4)continue
        // The same turf mesh continues underneath the two island streams.
        // Clear a margin for the flowering stems that bend over each bank.
        if(z>landmarks.islandCenter.z+8&&landmarks.twinFalls.some(fall=>{
          if(z>fall.z-3)return false
          const [centre,,width]=channel(fall,z)
          return abs(x-centre)<width+1.48
        }))continue
        const growth=field(x,z,8)
        const angle=wild()*tau
        const size=.59+growth+.48*wild()
        const cell=grasslands.patch(x,y,z)
        if(sprout()<.078){
          const kind=growth<.32?2:field(x+41,z-26,17)>.57?1:0
          if(kind===2)detail(cell,scatter()<.5?0:1,x,y,z,size*(2.11+.51*sprout()))
          else herb(cell,kind,x,y,z,size*(.89+.43*sprout()))
        }
        if(growth>.495&&wild()<.55){
          const family=field(x+19,z,17)
          cell.flowers.push(x,y-.04,z,size*1.38,family>.67?0:family>.45?1:3,wild()<.5?-1.21:1.21,.023,.91+wild()*.37)
        }else cell.grass.push(x,y,z,size,cos(angle),sin(angle),.36*growth+.15*wild(),.78+.4*wild())
      }
    }
  }
  let cullPasture
  return {tree,seedLedges,finish(){
    woods.finish()
    cullPasture=grasslands.prepare(soil.bare)
  },cull(eye,mirror,camera){
    woods.cull(eye,mirror,camera)
    deadwood.cull(eye,mirror)
    cullPasture(eye,mirror,camera)
  }}
}
