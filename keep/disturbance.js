import * as T from 'three'
import {deck,lap,wrap} from './circuit.js'
import {footfalls} from './footprints.js'
import {air} from './shore.js'
import {seed,tau} from './studio.js'

// Four evenly staggered landings per stride. Give each puff its own
// clock so a gear change affects the next step, not particles in flight.
const spacing=lap.strideMeters/4,lifetime=2.1
const capacity=Math.ceil(2*lap.speedMps*lifetime/spacing)

export function disturbance(world,land,shared,mobile){
  const count=mobile?35:59
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,2,2))
  const data=new T.InstancedInterleavedBuffer(new Float32Array(capacity*count*12),12)
  data.setUsage(T.DynamicDrawUsage)
  for(const [i,key] of ['foot','scatter','debris'].entries())
    g.setAttribute(key,new T.InterleavedBufferAttribute(data,4,i*4))
  const effect=new T.Mesh(g,new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      uniform float time,wind;
      uniform vec4 weather;
      attribute vec4 foot,scatter,debris;
      varying vec2 card;
      varying float kind,seed,fade,dist;
      varying vec3 site;
      void main(){
        kind=debris.x;
        seed=debris.w;
        card=position.xy*2.;
        float age=time-foot.w;
        float life=debris.y;
        float t=clamp(age/life,0.,1.);
        float wet=weather.y;
        bool dust=kind<.5,leaf=kind>1.5;
        float spin=seed*6.283+age*(5.+seed*7.);
        float run=t*(2.-t);
        float travel=scatter.y+scatter.z*run;
        vec2 direction=vec2(cos(scatter.x),sin(scatter.x));
        site=foot.xyz;
        site.xz+=direction*travel;
        site.y+=.065+scatter.w*run;
        fade=smoothstep(0.,.062,age)*(1.-smoothstep(.54,1.,t));
        float size=debris.z;
        vec4 view;
        if(dust){
          site.xz+=vec2(.928,.371)*wind*age*1.44;
          site.y+=.09+age*(.22+.41*seed);
          size*=.48+1.11*run;
          fade*=.168*(1.-wet)*(1.-wet)*(1.-t);
          view=modelViewMatrix*vec4(site,1.);
          view.xy+=position.xy*size;
        }else if(leaf){
          // Loose leaves ride the wash, rolling about a folded midrib.
          site.xz+=vec2(.928,.371)*wind*age*1.76;
          site.xz+=vec2(-direction.y,direction.x)*sin(spin)*sin(3.14159*t)*.24;
          site.y+=4.*t*(1.-t)*(.61+.73*seed+.14*sin(spin))*(1.-.38*wet);
          float roll=spin*.63;
          vec3 blade=vec3(card.x*.26,abs(card.x)*.093,card.y*.5)*size;
          blade.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*blade.xy;
          blade.yz=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*blade.yz;
          blade.xz=mat2(direction.x,direction.y,-direction.y,direction.x)*blade.xz;
          view=modelViewMatrix*vec4(site+blade,1.);
          fade*=1.-.44*wet;
        }else{
          // Ballistic grit returns to the actual slope beyond the sole.
          site.y+=4.905*age*max(0.,life-age);
          view=modelViewMatrix*vec4(site,1.);
          view.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*position.xy*size;
          fade*=1.-.48*wet;
        }
        dist=length(view.xyz);
        fade*=1.-smoothstep(105.,221.,dist);
        gl_Position=fade>.002?projectionMatrix*view:vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:air+`
      varying vec2 card;
      varying float kind,seed,fade,dist;
      varying vec3 site;
      void main(){
        vec3 colour;
        float alpha=fade;
        if(kind<.5){
          float grit=texture2D(grain,.31*card+seed).r;
          float edge=dot(card,card)+.53*(grit-.5);
          alpha*=1.-smoothstep(.04,.94,edge);
          colour=mix(vec3(.31,.19,.082),vec3(.95,.76,.46),grit);
        }else if(kind>1.5){
          float edge=abs(card.x)+card.y*card.y*(.93+.12*card.x);
          alpha*=1.-smoothstep(.81,1.,edge);
          colour=mix(vec3(.12,.244,.031),vec3(.67,.29,.039),seed);
          colour*=.72+.37*abs(card.x)+.46*(1.-smoothstep(.01,.094,abs(card.x)));
        }else{
          if(abs(card.x)+1.3*abs(card.y)>1.)discard;
          colour=mix(vec3(.067,.038,.018),vec3(.51,.381,.204),seed);
        }
        float key=.43+.81*sunPath(site)*cloudShade(site);
        gl_FragColor=vec4(aerial(colour*key,dist,site.y),alpha);
      }`
  }))
  effect.name='Leaf litter, dust and grit'
  effect.frustumCulled=false
  effect.visible=false
  world.add(effect)
  const bursts=[]
  function impact(x,y,z,birth){
    const {s,q}=land.sample(x,z)
    // Check the shoe's own station. The front and rear shoes are almost
    // forty metres apart as they step on and off the spillway bridge.
    if(deck(s)>0||q<=0)return
    const rng=seed(Math.round(s*50)+7851),phase=tau*rng()
    const leaves=s>1450&&s<2000?.24:.135
    const particles=new Float32Array(count*12)
    for(let i=0;i<count;i++){
      const leaf=i<count*leaves,dust=!leaf&&i>count*.63
      const a=phase+i*2.4+.34*rng()
      const radius=2.26+rng()*.26,spread=(dust?1.3:leaf?1.62:.34)+rng()*(leaf?2.6:1.47)
      const end=radius+spread
      const slope=land.sample(x+end*Math.cos(a),z+end*Math.sin(a)).y-y
      const life=leaf?1.18+.92*rng():dust?.79+.83*rng():.29+.46*rng()
      const size=leaf?.16+.17*rng():dust?1.04+1.33*rng():.047+.077*rng()
      particles.set([x,y,z,birth,a,radius,spread,slope,leaf?2:dust?0:1,life,size,rng()],12*i)
    }
    bursts.push({birth,particles})
  }
  let last,clock
  return (time,p,eye)=>{
    const distance=wrap(p.s-last),elapsed=time-clock
    const reset=last===undefined||elapsed<0||distance>2*lap.speedMps*elapsed+1e-5
    const changed=reset||Math.floor((p.s+1e-6)/spacing)!==Math.floor((last+1e-6)/spacing)
    let dirty=changed
    if(reset)bursts.length=0
    while(bursts.length&&time-bursts[0].birth>=lifetime){bursts.shift();dirty=true}
    if(changed){
      const speed=reset?lap.speedMps:distance/elapsed
      footfalls(p.s,(x,z,weight,age,y)=>{
        if(age< -1e-6||!reset&&age>=distance-1e-6||age>=lifetime*speed)return
        impact(x,y,z,time-Math.max(0,age)/speed)
      })
      bursts.sort((a,b)=>a.birth-b.birth)
    }
    if(dirty){
      for(const [i,b] of bursts.entries())data.array.set(b.particles,i*count*12)
      data.needsUpdate=true
      g.instanceCount=bursts.length*count
    }
    last=p.s
    clock=time
    effect.visible=bursts.length>0&&Math.hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)<260
  }
}
