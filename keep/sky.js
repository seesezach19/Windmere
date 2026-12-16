import * as T from 'three'
import {cloudField} from './shore.js'
import {daylight,presets} from './daylight.js'
import {cloudVolume,cloudEddies,cumulus} from './clouds.js'

// Directions here and on the lake are in survey space, even as the chassis
// turns beneath the observer. One dome supplies both the view and its mirror.
export function atmosphere(world,shared,mobile=false){
  const volume=cloudVolume(),eddies=cloudEddies()
  const dome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
    uniforms:{...shared,banks:{value:volume},eddies:{value:eddies}},side:T.BackSide,depthWrite:false,
    defines:{CLOUD_STEPS:mobile?25:38},
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*mat3(modelMatrix)*position,1.)).xyww;
      }`,
    fragmentShader:`
      uniform sampler2D grain;
      uniform vec3 solar,moon,horizonLight,sunDir,lakeEye;
      ${cloudField}
      uniform float time,daylight,twilight,starsAngle;
      ${cumulus}
      varying vec3 ray;
      float hash(vec2 p){
        vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      vec3 stars(vec2 plane,float scale,float size){
        vec2 pos=plane*scale;
        vec2 cell=floor(pos);
        float n=hash(cell);
        vec2 offset=vec2(hash(cell+1.7),hash(cell+13.4))*.72+.14;
        float r=length(fract(pos)-offset);
        float power=(.01+.81*pow(n,21.))*(1.+.28*sin(time*2.4+98.3*n));
        float w=size*(.51+.7*n*n);
        return power*(1.-smoothstep(.05*w,1.25*w,r))*mix(vec3(.56,.88,1.42),vec3(1.56,1.25,.81),offset.x);
      }
      void main(){
        vec3 d=normalize(ray);
        float az=atan(d.x,-d.z)/6.2831853;
        float altitude=asin(clamp(d.y,-1.,1.));
        float sunDist=length(d-solar),lunarDist=length(d-moon);
        float forward=exp(-1.95*sunDist);
        vec3 day=mix(vec3(.017,.212,1.2),vec3(.005,.041,.484),smoothstep(.23,.91,d.y));
        day+=vec3(.54,1.13,.62)*exp(-7.15*max(0.,d.y));
        day+=vec3(1.3,.86,.4)*forward*.19;
        vec3 rose=mix(vec3(2.46,.893,.268),vec3(.192,.205,.383),smoothstep(-.06,.54,d.y-.18*forward));
        rose=mix(rose,vec3(.031,.042,.173),smoothstep(.26,.92,d.y));
        rose+=vec3(3.48,1.55,.39)*forward*forward;
        day=mix(day,rose,twilight);
        day+=vec3(1.65,1.36,.676)*(4.*exp(-17.*sunDist)+12.*(1.-smoothstep(.021,.023,sunDist)));
        // Hairlike streamers high above the rising cumulus.
        vec2 ice=(d.xz/max(.21,d.y)-weather.w*vec2(.002,.0008))*.19;
        float curl=texture2D(grain,ice).r;
        vec2 sweep=vec2(ice.x,ice.y+.063*curl+.045*sin(ice.x*16.+ice.y*5.));
        float streak=texture2D(grain,sweep*vec2(1.75,10.2)).r;
        float fibre=texture2D(grain,sweep*vec2(3.9,39.)+.23*streak).r;
        day+=mix(vec3(.7,.95,1.),vec3(1.2,.52,.26),twilight)*
          smoothstep(.61,.95,.52*curl+.32*streak+.16*fibre)*smoothstep(.19,.48,d.y)*.75;
        vec3 night=mix(vec3(.035,.069,.175),vec3(.003,.006,.032),smoothstep(.02,.564,d.y));
        if(daylight<.999){
          vec2 grid=vec2(az+starsAngle*.16,altitude/6.2831853);
          vec2 dust=vec2(3.*grid.x,d.y+.38*sin(az*6.2831853+starsAngle));
          vec3 veil=texture2D(grain,dust*.52).rgb;
          float filament=texture2D(grain,dust*1.32+.15*veil.r).r;
          float galaxy=exp(-5.8*abs(dust.y-.414+.098*veil.g));
          night+=vec3(.071,.043,.127)*galaxy*(.19+.71*filament+.46*veil.g)*veil.r;
          vec3 points=stars(grid,477.,.091)*(.36+galaxy)+stars(grid,206.,.047)*1.63;
          night+=1.4*points*smoothstep(.055,.25,d.y);
          night+=vec3(.28,.42,.72)*(.59*exp(-lunarDist*9.)+exp(-lunarDist*34.));
          // A thin crescent, a trace of earthshine and crater relief.
          if(lunarDist<.034){
            vec3 east=normalize(cross(moon,vec3(0.,1.,0.)));
            vec2 disk=vec2(dot(d,east),dot(d,cross(east,moon)))/.029;
            float enamel=texture2D(grain,disk*.079).r;
            float shade=smoothstep(1.025,1.067,length(disk-vec2(.48,.204)));
            vec3 face=vec3(.081,.126,.246)+vec3(4.76,4.13,2.94)*shade*(.78+.43*enamel);
            night=mix(night,face,1.-smoothstep(.936,1.,length(disk)));
          }
        }
        vec3 eye=lakeEye;
        if(mirrorPass)eye.y=-eye.y;
        vec3 c=cloudLight(mix(night,day,daylight),d,eye);
        if(weather.z>.18||sunbreak>0.){
          // A dark cloud base moving over a sunlit, turbulent anvil. The low
          // layer opens along its ragged edge as the rain moves downwind.
          vec2 uvCloud=driftUV(eye.xz+d.xz*(330.-eye.y)/max(.05,d.y));
          float billow=texture2D(grain,uvCloud).r;
          float detail=texture2D(grain,uvCloud*3.21+.09).r;
          float fringe=texture2D(grain,uvCloud*10.9+.027*detail).r;
          float shape=.73*billow+.21*detail+.06*fringe;
          float base=1.02-.87*weather.z+.069*sunbreak;
          float deck=smoothstep(base-.19,base+.185,shape);
          float shadow=smoothstep(.239,.815,shape);
          float silver=pow(max(0.,1.-abs(shape-base)*3.6),3.);
          vec3 clouds=mix(vec3(.548,.646,.741),vec3(.061,.113,.201),shadow)
            *(.68+.32*detail+.21*fringe)*(.102+.898*daylight);
          clouds+=daylight*mix(vec3(1.56,1.33,.96),vec3(2.55,.78,.32),twilight)*
            (.19+forward+sunbreak*.35)*silver*(1.-.72*weather.y);
          float roll=texture2D(grain,uvCloud+vec2(.0045,-.005)).r;
          clouds+=vec3(.657,.683,.823)*daylight*max(0.,billow-roll)*(.47+.53*fringe);
          c=mix(c,clouds,deck*smoothstep(.18,.49,weather.z)*smoothstep(.042,.316,d.y));
          c+=sunbreak*daylight*smoothstep(.05,.39,d.y)*vec3(1.06,.571,.201)
             *pow(1.-deck,3.)*(.171+forward);
        }
        c=mix(horizonLight,c,smoothstep(.006,.134,d.y));
        #ifdef REFLECTION_SKY
          // Darker ground below the horizon keeps the undersides of polished
          // brass distinct from the sunlit top edges.
          vec3 field=mix(vec3(.026,.065,.134),vec3(.177,.218,.104),daylight);
          c=mix(c,field,smoothstep(.0,.23,-d.y));
        #endif
        gl_FragColor=vec4(c,1.);
      }`
  }))
  dome.frustumCulled=false
  dome.renderOrder=5
  dome.name='Cumulus over the Hanging Gardens'
  dome.material.addEventListener('dispose',()=>{
    volume.dispose()
    eddies.dispose()
  })
  world.add(dome)
  return dome
}

// Capture the actual sky shader in linear light and prefilter it once per
// preset. A fixed weather sample keeps reflections stable across a shower.
export function skyReflections(renderer,dome){
  if(!renderer.extensions.has('EXT_color_buffer_float'))return {}
  const source=dome.material,sky=daylight()
  const material=new T.ShaderMaterial({
    vertexShader:source.vertexShader,fragmentShader:source.fragmentShader,
    side:T.BackSide,depthTest:false,depthWrite:false,defines:{REFLECTION_SKY:1,CLOUD_STEPS:25},
    uniforms:{...source.uniforms,...sky.uniforms,weather:{value:new T.Vector4(.3,0,.08,0)}}
  })
  const stage=new T.Scene(),shell=new T.Mesh(dome.geometry,material)
  shell.frustumCulled=false
  stage.add(shell)
  const gen=new T.PMREMGenerator(renderer),maps={}
  for(const [name,preset] of Object.entries(presets)){
    sky.update(preset)
    maps[name]=gen.fromScene(stage,0,.1,100,{size:128}).texture
  }
  gen.dispose()
  material.dispose()
  return maps
}
