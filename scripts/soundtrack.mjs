// A stereo PCM concert mix, independent of browser playback and game effects.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {createRenderer,concertBars,barFrames,rate} from '../src/music/render.js'
import {createOrchestra,lengths} from '../src/music/orchestra/render.js'
import {title} from '../src/music/orchestra/score.js'

const orchestral=process.argv[2]==='--orchestra'
const next=orchestral?createOrchestra(readFileSync('src/music/orchestra/players.bin').buffer,false):createRenderer(false)
const bars=orchestral?lengths:Array(concertBars).fill(barFrames)
const bytes=bars.reduce((sum,n)=>sum+n,0)*4
const wav=Buffer.alloc(44+bytes)
wav.write('RIFF',0)
wav.writeUInt32LE(36+bytes,4)
wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16)
wav.writeUInt16LE(1,20)
wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24)
wav.writeUInt32LE(rate*4,28)
wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34)
wav.write('data',36)
wav.writeUInt32LE(bytes,40)
let at=44
for(let bar=0;bar<bars.length;bar++){
  const [l,r]=next()
  for(let i=0;i<bars[bar];i++){
    if(!Number.isFinite(l[i]+r[i]))throw new Error('Invalid sample at bar '+(bar+1))
    wav.writeInt16LE(Math.round(l[i]*32767),at)
    wav.writeInt16LE(Math.round(r[i]*32767),at+2)
    at+=4
  }
}
const path=process.argv[orchestral?3:2]??'soundtrack/'+(orchestral?title:'Where the Lanterns Go')+'.wav'
mkdirSync(dirname(path),{recursive:true})
writeFileSync(path,wav)
console.log('Rendered',path,bytes/(4*rate),'seconds')
