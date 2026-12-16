import * as T from 'three'
import {air} from './shore.js'
import {landmarks} from './circuit.js'
import {seed} from './studio.js'
import {keepReflection} from './keep-reflection.js'

// Surveyed ledge under the main stream. Place the spray and the start
// of the second drop on the same profile as the broken limestone ribs.
const ledge=lane=>.739+.052*Math.sin(lane*.129)+.014*Math.cos(lane*.43)
const outlets=[...landmarks.twinFalls,landmarks.waterfallBase]
const pools=outlets.map(({x,z},i)=>new T.Vector2(x+[4,2.5,0][i],z+[5,4,25][i]))

export function cascades(world,shared){
  const rng=seed(17487),pts=[],st=[],ix=[],foam=[],phase=[]
  // One point batch for drifting threads, mist and the crown of drops
  // thrown up on contact. Launch them from the same paths as the jets.
  function sprayAt(x,y,z,size,reach){
    const angle=2*Math.PI*rng(),d=reach*(.28+.72*rng())
    foam.push(x,y,z)
    phase.push(rng(),size,d*Math.cos(angle),d*Math.sin(angle))
  }
  for(const [index,{x,z}] of outlets.entries()){
    const veil=index===2,y=veil?136:148.4,width=veil?45:8.5
    // Centre and width at the rim. Leave gaps between the stone teeth.
    const jets=veil?[[-21,1.6],[-17,4.5],[-10,3.1],[-5,7.4],[1.7,10.2],[7,6.8],[14.8,3.3],[19,1.7]]:
      index===0?[[-2.9,2.4],[.1,3],[3.1,1.7]]:[[-2.8,1.8],[.65,4.8],[3.3,1.4]]
    const pool=pools[index]
    for(let n=0;n<(veil?41:15);n++){
      const skin=n===0
      const [center,radius]=jets[(n+jets.length-1)%jets.length]
      const scatter=n>jets.length
      const lane=skin?0:center+(scatter?(rng()-.5)*radius:0)
      const w=skin?width:radius*(scatter?.1+.32*rng():1.04)
      const seed0=rng()*33,spread=scatter?1:.52
      const lateral=(rng()-.5)*spread*(veil?8:5.8)
      const reach=(rng()-.5)*spread*(veil?8:5.4)
      const kick=(rng()-.5)*spread*5
      const mass=skin?-1:scatter?.34+.42*rng():1
      const lip=veil?ledge(lane):1
      const columns=skin?(veil?49:21):scatter?6:10,rows=skin?12:veil?56:44
      for(let j=0;j<=rows;j++){
        // Time of flight, with a second ballistic arc after hitting the
        // bench. The first few metres still belong to the sloping channel.
        const t=j/rows*(skin?(veil?.18:.26):1)
        const rise=veil?Math.min(2*t,1):t,run=veil?Math.max(0,2*t-1):0
        const f=(rise*lip)**2+(1-lip*lip)*run*run
        const slide=1-(1-Math.min(1,9*rise))**2
        const drop=y-f*(y+1.28)+run*(1-run)*(3+kick)
        const cx=x+lane+rise*(lateral+(veil?0:pool.x-x))
          +run*(lane*.37+Math.sin(lane*.41)*1.9+kick)
        const cz=z-9+4.55*slide+rise*(4.45+(veil?9:pool.y-z)+reach)
          +run*(16-reach*.65+kick)
        // Close each stream around an irregular oval. Stretching narrows
        // the core, then turbulence opens it into a fan at each impact.
        const breadth=skin?1:.99-.27*Math.sin(rise*Math.PI)+.21*run
        const thickness=Math.min(2.05,.23+.35*w)*slide
        for(let i=0;i<columns;i++){
          const angle=i/columns*2*Math.PI
          const side=skin?2*i/(columns-1)-1:Math.cos(angle)
          const deep=skin?0:Math.sin(angle)
          const dx=.5*w*side
          const fold=slide*(.37*Math.sin(1.14*dx+seed0+rise*3)+.24*Math.sin(2.2*dx+4*t))
          pts.push(cx+dx*breadth+fold*.43,drop+.12*Math.sin(x+lane+dx),cz+deep*thickness+fold)
          st.push(skin?.5+.5*side:deep,t,seed0+lane+dx+.71*deep*thickness,mass)
          if(j<rows&&(!skin||i<columns-1)){
            const a=pts.length/3-1,b=i===columns-1?a-i:a+1
            ix.push(a,a+columns,b,b,a+columns,b+columns)
          }
        }
        if(skin)continue
        if(j===rows||veil&&j===rows/2){
          const h=j===rows?.12:drop
          for(let k=0;k<5;k++)sprayAt(cx+(rng()-.5)*w,h+rng()*2,cz,5+rng()*(j===rows?11:8),8)
          for(let k=0;k<11;k++)sprayAt(cx+(rng()-.5)*w,h,cz,.12+rng()*.49,11)
        }else if(j%6===3&&t>.14){
          sprayAt(cx+(rng()-.5)*w,drop,cz+(rng()-.5)*3,-2-rng()*6,4)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('flow',new T.Float32BufferAttribute(st,4))
  g.setIndex(ix)
  const sheet=new T.Mesh(g,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:shared,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      uniform float time,wind;
      attribute vec4 flow;
      varying vec4 uvw;
      varying float dist;
      varying vec3 survey;
      void main(){
        vec3 q=position;
        // The two shorter drops take about seven seconds in total.
        float flight=flow.y*(q.x<65.?7.3:5.5)-time;
        float splay=smoothstep(.015,.69,flow.y)*(1.41-.72*abs(flow.w));
        q.x+=splay*(.47*sin(flow.z*.92+flight*4.5)+.92*sin(flight*1.94+.29*flow.z)+wind);
        q.z+=splay*(.74*cos(flow.z*.51-flight*2.7)+.35*sin(5.4*flight+flow.x));
        vec4 p=modelMatrix*vec4(q,1.);
        uvw=flow;uvw.y=flight;survey=q;dist=distance(p.xyz,cameraPosition);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+`
      varying vec4 uvw;
      varying float dist;
      varying vec3 survey;
      uniform vec3 lakeEye;
      void main(){
        // Narrow threads travel within larger, intermittent foamy slugs.
        // Both advect in flight seconds, so they accelerate with each drop.
        vec2 uv=vec2(uvw.z*.072,uvw.y*.17);
        float f=texture2D(grain,uv).r;
        vec2 swirl=texture2D(grain,uv*vec2(2.47,4.72)+vec2(.06*f,.081*uvw.x)).rg;
        float thread=texture2D(grain,uv*vec2(1.24,.21)+.016*swirl).g;
        float fleck=texture2D(grain,uv*vec2(5.3,2.6)+.077*swirl).r;
        float froth=smoothstep(.25,.78,.31*f+.38*swirl.x+.18*thread+.18*fleck);
        float fall=(survey.x<65.?136.:148.4)-survey.y;
        float broken=smoothstep(2.,68.,fall);
        float holes=smoothstep(.2,.57,.46*swirl.x+.33*f+.21*thread-.15*broken);
        vec3 face=normalize(cross(dFdx(survey),dFdy(survey)));
        float rim=1.-abs(dot(face,normalize(lakeEye-survey)));
        vec3 c=mix(vec3(.072,.294,.372),vec3(1.63,1.99,2.17),froth);
        c*=.58+.53*thread+.28*fleck+.23*rim;
        c+=twilight*vec3(.73,.34,.17)*froth;
        float mass=uvw.w<0.?1.-smoothstep(.54,8.6,fall+5.*(.48-f)):uvw.w;
        float opacity=mass*(.26+.51*froth+.13*thread)*(.09+.91*holes)*(.99-.43*rim);
        gl_FragColor=vec4(aerial(c*cloudShade(survey)*mix(.55,1.,sunPath(survey)),dist,survey.y),opacity);
      }`
  }))
  sheet.name='Veil Falls and the Twin Falls'
  sheet.renderOrder=1
  world.add(sheet)
  const spray=new T.BufferGeometry()
  spray.setAttribute('position',new T.Float32BufferAttribute(foam,3))
  spray.setAttribute('phase',new T.Float32BufferAttribute(phase,4))
  const mist=new T.Points(spray,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:shared,
    vertexShader:`
      uniform float time,viewHeight,wind;
      attribute vec4 phase;
      varying float opacity,age,droplet;
      void main(){
        vec3 p=position;
        bool drifting=phase.y<0.;
        bool splash=!drifting&&phase.y<2.;
        droplet=splash?1.:0.;
        float life=splash?1.17+phase.y*2.18:drifting?1.08:3.15+phase.x;
        float a=fract(time/life+phase.x);
        age=a;
        p.xz+=phase.zw*a;
        p.x+=wind*a*a*(splash?1.:10.);
        if(splash)p.y+=4.905*life*life*a*(1.-a);
        else p.y+=drifting?-a*(19.+6.*a):a*(24.-13.*a);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        float diameter=abs(phase.y)*(splash?1.1-.45*a:.65+.94*a);
        float pixels=.5*viewHeight*projectionMatrix[1][1]*diameter/max(.1,-v.z);
        gl_PointSize=clamp(pixels,1.,154.);
        float density=splash?.66:drifting?.12:position.y>30.?.066:.132;
        opacity=sin(a*3.14159)*density*min(1.,pixels);
      }`,
    fragmentShader:`
      uniform vec3 tonality;
      uniform sampler2D grain;
      varying float opacity,age,droplet;
      void main(){
        float billow=texture2D(grain,gl_PointCoord*.42+vec2(.16,.28)*age).r;
        float r=length(gl_PointCoord-.5)+(.38-.31*droplet)*(.5-billow);
        gl_FragColor=vec4(vec3(1.44,1.95,2.43)*tonality,opacity*(1.-smoothstep(.02+.21*droplet,.443,r)));
      }`
  }))
  mist.renderOrder=2
  world.add(mist)
}

// Project into the last reflection camera so ripples remain anchored
// even on skipped frames.
export function water(renderer,world,shared,land,plants,mobile){
  const size=mobile?608:1040
  const buffer=new T.WebGLRenderTarget(size,Math.round(size*.625))
  const mirror=new T.PerspectiveCamera(),matrix=new T.Matrix4()
  const lake=new T.Mesh(new T.PlaneGeometry(1024,1024).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{...shared,shoals:{value:land.map},reflections:{value:buffer.texture},reflected:{value:matrix},
      falls:{value:pools}},
    vertexShader:`
      uniform mat4 reflected;
      varying vec4 clip;
      varying vec3 rel;
      varying vec2 atlas;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        atlas=position.xz;rel=p.xyz-cameraPosition;
        clip=reflected*vec4(position,1.);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+`
      uniform mat4 modelMatrix;
      uniform vec3 solar,moon;
      uniform sampler2D shoals,reflections,riverBed;
      uniform vec2 falls[3];
      uniform float time;
      varying vec4 clip;
      varying vec3 rel;
      varying vec2 atlas;
      float coast(vec2 p){
        return (textureLod(shoals,p/1026.+.5,0.).r*255.-127.)/1.5;
      }
      void main(){
        vec2 p=atlas;
        float shore=max(0.,coast(p));
        float depth=min(20.,shore*.75);
        vec3 a=texture2D(grain,p*vec2(.012,.027)+time*vec2(.004,-.013)).rgb-.5;
        vec3 b=texture2D(grain,p*vec2(.051,.194)+time*vec2(.016,.035)+a.xy*.031).rgb-.5;
        // Drop impacts thicken the small capillary waves before they
        // disturb the reflection. Keep the large wind-driven swell intact.
        vec2 breeze=vec2(.11,.046)*weather.w;
        vec2 capillary=texture2D(grain,(p-breeze)*vec2(.212,.58)).rg-.5;
        vec2 wave=(a.xy+.68*b.xy)*(.68+.32*weather.x)*(.54+.46*smoothstep(0.,21.,shore));
        wave+=capillary*(.17+.24*weather.x+.6*weather.y);
        // Refract the incoming swell towards the normal of each gravel
        // bar. Break the last crest into patches of retreating white water.
        float foam=0.;
        if(shore<11.){
          vec2 bank=.5*(vec2(coast(p+vec2(2.,0.)),coast(p+vec2(0.,2.)))-shore);
          float surge=shore*2.76+time*2.24+2.73*a.r+.65*b.r;
          float wash=1.-smoothstep(.6,11.,shore);
          wave+=bank*wash*(.156*sin(surge)+.063*cos(1.61*surge));
          float lip=shore+.45*wave.x-.24*cos(surge);
          float lace=smoothstep(-.16,.38,b.r+.44*a.g+.49*capillary.g);
          foam+=lace*(1.-smoothstep(.07,.81,lip))*.67;
          foam+=lace*wash*wash*.21*smoothstep(.83,1.,cos(surge));
        }
        // The long fan at Veil Falls drives an elliptical wave. Each
        // distant crest decays into the wind waves before reaching shore.
        for(int i=0;i<3;i++){
          vec2 scale=vec2(i==2?.42:1.,1.);
          vec2 delta=(p-falls[i])*scale;
          float r=length(delta);
          if(r<41.){
            float swell=r*1.74-3.85*time+3.74*a.x+1.07*b.y;
            float crest=cos(swell)+.42*sin(r*2.77-4.1*time+3.45*a.y);
            float wake=1.-smoothstep(5.,41.,r);
            wave+=wake*(.36*crest*delta*scale/max(1.,r)+.59*b.xy);
            float boil=length(delta+a.xy*5.+b.xy*2.4)+.87*wave.x;
            float scud=smoothstep(-.21,.52,b.r+capillary.g*.51+crest*.17);
            foam+=1.-smoothstep(1.,9.,boil);
            foam+=scud*(1.-smoothstep(5.,21.+a.r*11.,boil));
            foam+=wake*.14*smoothstep(.89,1.33,crest);
          }
        }
        vec3 view=normalize(rel*mat3(modelMatrix));
        vec3 normal=normalize(vec3(wave.x*.155,1.,wave.y*.23));
        vec3 screen=mat3(viewMatrix)*mat3(modelMatrix)*vec3(wave.x,0.,wave.y);
        vec2 slope=vec2(screen.x,screen.y-screen.z);
        vec2 st=clip.xy/max(.001,clip.w)*.5+.5+slope*vec2(.008,.031);
        vec3 image=texture2D(reflections,clamp(st,.001,.999)).rgb;
        vec2 edge=abs(st-.5);
        image=mix(image,horizonLight*.8,smoothstep(.484,.508,max(edge.x,edge.y)));
        float facing=clamp(-dot(view,normal),0.,1.);
        float sand=1.-smoothstep(5.,56.,shore+11.*a.r+3.*b.y);
        vec3 c=mix(vec3(.004,.083,.191),vec3(.017,.385,.363),sand);
        c*=1.+.33*a.x+.17*b.y;
        float shade=ridgeSun(vec3(p.x,0.,p.y)+vec3(wave.x,0.,wave.y)*1.35,vec3(0.,1.,0.));
        // Correct the first refracted intersection for the slope at the
        // hit point. Stones stay fixed on the bottom when the light moves.
        vec3 through=refract(view,normal,.751);
        float pathLength=depth/max(.62,-through.y);
        if(shore<30.){
          float hitDepth=clamp(.75*coast(p+pathLength*through.xz),0.,20.);
          pathLength=mix(depth,hitDepth,.52*(1.-smoothstep(16.,30.,shore)))/max(.62,-through.y);
        }
        vec2 floorPoint=p+pathLength*through.xz;
        vec2 patches=texture2D(grain,floorPoint*.019).rg-.5;
        vec3 gravel=texture2D(riverBed,floorPoint*.173+.052*patches).rgb;
        float stones=smoothstep(-.28,.21,patches.x+.41*patches.y);
        vec3 bed=mix(vec3(.41,.38,.24),gravel*vec3(1.57,2.03,1.97),.55+.45*stones);
        vec2 lines=texture2D(grain,floorPoint*.094+time*vec2(.008,-.012)+.038*a.yx).rg-.5;
        vec2 net=abs(lines+.57*vec2(b.r,-a.r));
        float light=1.-smoothstep(.004,.067,min(net.x,net.y));
        bed*=1.+.85*light*shade*daylight*(1.-weather.y)*smoothstep(0.,1.3,pathLength);
        c=mix(c,bed,exp(-pathLength*vec3(.39,.157,.19)));
        c*=mix(vec3(.32,.48,.60),vec3(1.),shade);
        // The reflected landscape has already been lit for this hour.
        float cloud=cloudShade(vec3(p.x,0.,p.y));
        c*=tonality*cloud;
        float fresnel=.091+.69*pow(1.-facing,2.53);
        c=mix(c,image*vec3(.83,.98,1.05),fresnel);
        c+=tonality*vec3(.91,1.59,1.82)*foam*(.7+.58*b.y)*(.47+.53*shade);
        float sparkle=smoothstep(.345,.621,wave.x+b.y*.42);
        vec3 source=daylight>.5?solar:moon;
        float path=clamp(dot(normal,normalize(source-view)),0.,1.);
        vec3 glitter=mix(vec3(.52,.867,1.54),mix(vec3(2.,2.2,1.94),vec3(4.9,1.81,.58),twilight),daylight);
        float lens=pow(path,111.);
        float facets=smoothstep(-.28,.34,b.g+.9*capillary.g+.48*wave.y);
        c+=glitter*(.096*pow(path,18.)+lens*(.071+.42*sparkle)+5.7*pow(path,584.)*facets)*smoothstep(.017,.24,source.y)*cloud*cloud*shade*(1.-.89*weather.y);
        if(weather.y>.005){
          float impact=texture2D(grain,p*.6+vec2(.017*weather.w,-.73*weather.w)).b;
          c+=horizonLight*weather.y*(.033+.19*smoothstep(.52,.616,impact+capillary.x*.15));
        }
        c+=tonality*vec3(1.,1.35,1.22)*sparkle*.286*shade;
        gl_FragColor=vec4(haze(c,length(rel)*.59,0.),1.);
      }`
  }))
  world.add(lake)
  const eye=new T.Vector3(),last=new T.Vector3(),front=new T.Vector3(),previous=new T.Vector3()
  const light=new T.Vector3()
  let tick=0,station=-Infinity,clouds=-1,castle
  return (camera,p,sheltered,model)=>{
    camera.getWorldPosition(eye)
    camera.getWorldDirection(front)
    // At water level a short move can reveal the opposite bank. Near
    // shore use a tighter tolerance to avoid showing the old margin.
    const close=eye.y+p.y<12
    const moved=Math.abs(p.s-station)>1.7 || front.dot(previous)<(close?.998:.986) || last.distanceToSquared(eye)>(close?.49:16)
    // Refresh immediately on clock or weather changes, even while paused.
    const sky=shared.weather.value.z+shared.sunbreak.value
    const changed=light.dot(shared.solar.value)<.9995 || Math.abs(sky-clouds)>.035
    if(!changed&&!moved&&tick++% (sheltered?16:mobile?6:3))return
    station=p.s
    clouds=sky
    light.copy(shared.solar.value)
    last.copy(eye);previous.copy(front)
    mirror.position.copy(eye)
    mirror.position.y=-2*p.y-eye.y
    mirror.up.setFromMatrixColumn(camera.matrixWorld,1).normalize()
    mirror.up.y*=-1
    front.y*=-1
    mirror.lookAt(front.add(mirror.position))
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    // Overscan the reflected frustum. Leave space for wave distortion
    // without a pale vertical strip at either edge of a phone display.
    mirror.projectionMatrix.elements[0]*=.931
    mirror.projectionMatrix.elements[5]*=.91
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    mirror.updateMatrixWorld()
    matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse).multiply(world.matrixWorld)
    if(model)castle??=keepReflection(world,model,shared)
    shared.mirrorPass.value=true
    lake.visible=false
    const height=shared.viewHeight.value
    const target=renderer.getRenderTarget?.()??null
    shared.viewHeight.value=buffer.height
    try{
      plants.cull(eye,true,mirror)
      if(model?.visible)castle.show()
      renderer.setRenderTarget(buffer)
      renderer.render(world,mirror)
    }finally{
      castle?.hide()
      renderer.setRenderTarget(target)
      shared.viewHeight.value=height
      shared.mirrorPass.value=false
      lake.visible=true
    }
  }
}
