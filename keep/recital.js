import lake from '../soundtrack/Star-Lake.mp3?url'
import flight from '../soundtrack/Flightpath.mp3?url'
import rowan from '../soundtrack/A Waltz for Old Rowan.mid?inline&url'
import stars from '../soundtrack/80 - The Lake Keeps the Stars.mid?inline&url'
import swallow from '../soundtrack/128 - Swallow Post.mid?inline&url'
import {pianoRoll} from './piano-roll.js'
import {pianoLevel} from './acoustics.js'

// Fixed trims match the integrated loudness of the three recordings to
// Windmere (-23.1 LUFS), preserving dynamics within each performance.
const pieces=[
  {title:'Windmere',audio:document.getElementById('soundtrack').getAttribute('src'),score:rowan,rate:1,trim:1},
  {title:'Star Lake',audio:lake,score:stars,rate:1,trim:1.48},
  // The recorded performance is at 127 BPM. Leave the audio unchanged.
  {title:'Flightpath',audio:flight,score:swallow,rate:127/128,trim:.78}
]

// One continuous performance for every camera, independent of the house.
export function recital(playhead,choice,speaker,refresh){
  let audio,lanes,loaded,gain,filter,lastPresence,lastLevel
  let awake=false,paused=false,failed=false
  for(const piece of pieces)choice.add(new Option(piece.title))
  function release(){
    playhead(null)
    refresh()
  }
  function connect(source,master){
    const ctx=source.context
    audio=source.mediaElement
    gain=ctx.createGain()
    gain.gain.value=0
    filter=ctx.createBiquadFilter()
    filter.type='lowpass'
    filter.frequency.value=2900
    filter.Q.value=-3
    source.connect(filter).connect(gain).connect(master)
    audio.onplay=refresh
    audio.onpause=release
    audio.onerror=()=>{failed=true;release()}
    audio.onended=()=>{
      if(!audio.ended||loaded!==pieces[choice.selectedIndex])return
      release()
      choice.selectedIndex=(choice.selectedIndex+1)%pieces.length
      if(awake&&!paused)play()
    }
  }
  function play(){
    const piece=pieces[choice.selectedIndex]
    if(loaded!==piece||failed){
      const bytes=atob(piece.score.slice(piece.score.indexOf(',')+1))
      lanes=pianoRoll(Uint8Array.from(bytes,c=>c.charCodeAt(0)))
      loaded=piece
      lastLevel=undefined
      // An early start can already be playing while the scene downloads.
      if(failed||audio.getAttribute('src')!==piece.audio)audio.src=piece.audio
      failed=false
    }
    audio.play().catch(error=>{
      if(error.name==='AbortError'||loaded!==piece)return
      failed=true
      release()
    })
  }
  choice.onchange=()=>{
    failed=false
    release()
    if(awake&&!paused)play()
  }
  return {
    connect,
    wake(){
      awake=true
      // The listener may have changed rooms while muted.
      gain.gain.setValueAtTime(0,gain.context.currentTime)
      lastLevel=undefined
      if(!paused)play()
    },
    sleep(){
      awake=false
      audio?.pause()
      release()
    },
    label(){
      if(failed)return 'Retry piano'
      if(!audio||loaded!==pieces[choice.selectedIndex]||audio.ended||audio.paused&&!audio.currentTime)return 'Play piano'
      return audio.paused?'Resume piano':'Pause piano'
    },
    use(){
      if(awake&&!audio.paused&&!failed){
        paused=true
        audio.pause()
      }else{
        paused=false
        if(awake)play()
        else speaker.click()
      }
    },
    update(presence,shelter){
      if(!loaded||paused||failed)return
      const level=loaded.trim*pianoLevel(presence,shelter)
      if(level!==lastLevel){
        gain.gain.setTargetAtTime(level,gain.context.currentTime,.28)
        lastLevel=level
      }
      if(presence!==lastPresence){
        // Smooth even instant viewpoint jumps. A little top end disappears
        // through the walls, while the stereo recording stays intact.
        const now=gain.context.currentTime
        filter.frequency.setTargetAtTime(2900+15100*presence,now,.32)
        lastPresence=presence
      }
      if(!audio.paused&&!audio.seeking)playhead(lanes,audio.currentTime*loaded.rate)
    }
  }
}
