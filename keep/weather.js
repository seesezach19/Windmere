import {Color,Vector4} from 'three'
import {ease} from './circuit.js'

const {sin,cos,PI}=Math
// Two fronts, about 5 and 9 minutes apart. These periods are deliberately
// unrelated to the length of a lap, so rain moves on between visits.
export function forecast(t,mode='auto'){
  const cycle=t/417
  const phase=cycle-Math.floor(cycle)
  const surge=(a,b,c,d)=>ease(a,b,phase)*(1-ease(c,d,phase))
  const strength=.8+.2*cos(2.73*Math.floor(cycle))
  let cloud=.13+.055*sin(.041*t)+.036*cos(.023*t)
  let rain=0,breaks=0,veil=.13+.095*sin(t*.029)
  if(mode==='auto'){
    cloud+=.806*surge(.25,.374,.461,.636)
    rain=strength*surge(.344,.385,.442,.503)
    breaks=surge(.451,.49,.542,.629)
    veil+=.56*surge(.327,.442,.528,.735)+.37*surge(.781,.847,.891,.991)
  }else if(mode==='rain'){
    rain=1;cloud=.966;veil=.628
  }else if(mode==='mist'){
    veil=1;cloud=.43
  }else if(mode==='break'){
    rain=.14;cloud=.63;breaks=1;veil=.48
  }else if(mode==='sun'){
    cloud=.05;veil=.045
  }
  const gust=.072*sin(t*.571)+.064*cos(t*1.124)+.084*sin(t*.198)
  const wind=Math.min(1,.351+gust+.44*rain+.166*cloud)
  return {wind,rain,cloud:Math.min(1,cloud),breaks,veil}
}

export function weatherSystem(query,lighting){
  const value=new Vector4(),wind={value:.31},mist={value:0},breaks={value:0}
  const uniforms={weather:{value},wind,mistBank:mist,sunbreak:breaks}
  Object.assign(lighting,uniforms)
  const choices=Array.from(document.querySelectorAll('[data-weather]'))
  const cold=new Color(),silver=new Color()
  let mode='auto',seconds=0,first=true,changed=false
  function select(key){
    mode=choices.some(b=>b.dataset.weather===key)?key:'auto'
    for(const b of choices)b.setAttribute('aria-pressed',b.dataset.weather===mode)
    changed=true
  }
  for(const b of choices)b.onclick=()=>select(b.dataset.weather)
  select(query.get('weather'))
  return (dt,visible)=>{
    seconds+=dt
    const f=forecast(seconds,mode)
    const k=first||changed?1:1-Math.exp(-dt*3.6)
    first=changed=false
    const {daylight,twilight,tonality,horizonLight,upperAir}=lighting
    const day=daylight.value,dusk=twilight.value
    wind.value=value.x=f.wind
    value.w=seconds
    value.y+=(f.rain-value.y)*k
    value.z+=(f.cloud-value.z)*k
    breaks.value+=(f.breaks-breaks.value)*k
    mist.value+=((f.veil+.22*dusk)*(1+.17*sin(seconds*PI/29))-mist.value)*k
    // Daylight.update restores base colours before this per-frame grade.
    const storm=visible?Math.max(value.y*.94,value.z*.79-breaks.value*.27):0
    const sun=breaks.value*day
    if(visible){
      const grey=.133+.867*day
      horizonLight.value.lerp(silver.setRGB(.46,.61,.79).multiplyScalar(grey),storm*.893)
      upperAir.value.lerp(cold.setRGB(.116,.196,.303).multiplyScalar(grey),storm*.89)
      tonality.value.r*=1-.53*storm+.21*sun
      tonality.value.g*=1-.418*storm+.076*sun
      tonality.value.b*=1-.279*storm-.024*sun
    }
    return {wind:wind.value,rain:visible?value.y:0,storm,sun,mist:mist.value,seconds}
  }
}
