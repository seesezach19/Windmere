import {Color,Vector3} from 'three'

const {cos,sin}=Math
// Elevation and bearing in lake space. Linear RGB values also feed the
// reflection capture, mist, clouds and the water in the distance.
export const presets=Object.freeze({
  day:{elevation:.79,bearing:2.74,level:1,warmth:0,
    light:[1.01,1,.976],horizon:[.66,.92,1.22],air:[.135,.292,.588]},
  golden:{elevation:.337,bearing:4.36,level:.88,warmth:.84,
    light:[1.23,.82,.565],horizon:[1.37,.673,.307],air:[.238,.183,.282]},
  night:{elevation:.454,bearing:-.175,level:0,warmth:0,
    light:[.09,.172,.321],horizon:[.054,.117,.265],air:[.019,.04,.132]}
})
export function lightPreset(value){
  if(Object.hasOwn(presets,value))return value
  // Bookmarks from the continuous clock resolve to the nearest lighting mood.
  if(['dawn','dusk','sunset','golden-hour'].includes(value))return 'golden'
  if(!value?.trim()||!Number.isFinite(Number(value)))return 'day'
  const hour=(Number(value)%24+24)%24
  if(hour<5||hour>=19)return 'night'
  return hour<8||hour>=16?'golden':'day'
}

// The sky is anchored to the lake. Only the vector received by lights
// attached to the moving house needs to be transformed into its frame.
export function daylight(){
  const sunDir={value:new Vector3()},solar={value:new Vector3()},moon={value:new Vector3()}
  const daylight={value:1},twilight={value:0},tonality={value:new Color()}
  const horizonLight={value:new Color()},upperAir={value:new Color()},starsAngle={value:0}
  const uniforms={sunDir,solar,moon,daylight,twilight,tonality,horizonLight,upperAir,starsAngle}
  let previous
  function update(preset){
    if(previous!==preset){
      const {bearing:a,elevation:h}=preset
      const key=sunDir.value.set(sin(a)*cos(h),sin(h),-cos(a)*cos(h))
      solar.value.copy(key).multiplyScalar(preset.level?1:-1)
      moon.value.copy(key).multiplyScalar(preset.level?-1:1)
      daylight.value=preset.level
      twilight.value=preset.warmth
      starsAngle.value=preset.warmth*.65
      previous=preset
    }
    // Weather grades these values every frame. Reset them without moving
    // the sun or accumulating the previous frame's storm tint.
    tonality.value.fromArray(preset.light)
    upperAir.value.fromArray(preset.air)
    horizonLight.value.fromArray(preset.horizon)
    return uniforms
  }
  return {uniforms,update}
}

// Only an explicit choice can move the sun. The walk and weather have their own time.
export function sundial(query,release){
  const panel=document.getElementById('sundial'),button=document.getElementById('hour')
  const options=Array.from(panel.querySelectorAll('[data-hour]'))
  let selected
  function select(name){
    selected=name
    button.dataset.period=name
    for(const b of options){
      const active=b.dataset.hour===name
      b.setAttribute('aria-pressed',active)
      if(active){
        button.title=b.textContent+' · Light, weather and house speed (T)'
        button.setAttribute('aria-label',button.title)
      }
    }
  }
  select(lightPreset(query.get('time')))
  for(const b of options)b.onclick=()=>{
    select(b.dataset.hour)
    if(location.protocol.startsWith('http')){
      const url=new URL(location.href)
      url.searchParams.set('time',selected)
      url.searchParams.delete('fixed')
      history.replaceState(history.state,'',url)
    }
  }
  panel.addEventListener('beforetoggle',e=>{if(e.newState==='open')release()})
  // Escape can leave focus in the closing popover until the next paint.
  // Hand shortcuts back to the walker as soon as it closes.
  panel.addEventListener('keydown',e=>{
    if(e.code!=='KeyT'&&panel.matches(':popover-open'))e.stopPropagation()
  })
  return ()=>selected
}
