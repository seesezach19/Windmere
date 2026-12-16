// Rebuild the README's route plate from the same survey used by keep/circuit.js.
import {writeFileSync} from 'node:fs'
import survey from '../model/Landscape/Map/route.json' with {type:'json'}

const {stops,route,outlines,lap,landmarks}=survey
const scale=.7
const point=(x,z)=>[+(365+scale*x).toFixed(1),+(274+scale*z).toFixed(1)]
const polygon=ring=>'M'+ring.map(([x,z])=>point(x,z).join(',')).join(' ')+'Z'
const road=polygon(route.filter((_,i)=>i%6===0).map(({x,z})=>[x,z]))
const time=seconds=>[Math.floor(Math.round(seconds)/60),Math.round(seconds)%60]
  .map(n=>String(n).padStart(2,'0')).join(':')
const pins=stops.map(({x,z,id})=>{
  const [u,v]=point(x,z)
  return `<g transform="translate(${u} ${v})"><circle r="18" fill="#0a1c30" stroke="#e6ba73" stroke-width="2"/><text y="7" font-size="21" text-anchor="middle">${id}</text></g>`
}).join('\n')
const itinerary=stops.map(({id,name,seconds},i)=>`
  <g transform="translate(760 ${171+43*i})">
    <text font-size="18" fill="#e5b970" y="-1">0${id}</text>
    <text x="44" font-size="24">${name}</text>
    <text x="370" text-anchor="end" font-size="22" fill="#a4d9d4">${time(seconds)}</text>
  </g>`).join('')
const [ix,iy]=point(landmarks.islandCenter.x,landmarks.islandCenter.z)
const ticks=Array.from({length:60},(_,i)=>`<path transform="rotate(${6*i})" d="M0 -89v${i%5===0?8:3}"/>`).join('')
const needles=Array.from({length:8},(_,i)=>`<use href="#needle" transform="rotate(${i*45}) scale(${i%2?.67:1})"/>`).join('')
const contour=Array.from({length:9},(_,i)=>`<use href="#lake" transform="translate(365 274) scale(${(1.06+i*.072).toFixed(3)}) translate(-365 -274)"/>`).join('')
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 580" width="1200" height="580" font-family="Georgia, 'Times New Roman', serif" fill="#faecd0">
<title>Old Rowan’s twelve-minute route around the Hanging Gardens</title>
<desc>Counterclockwise from Bellflower Meadow. Arrival times at normal speed, rounded to the nearest second.</desc>
<defs>
  <radialGradient id="ink"><stop stop-color="#203e50"/><stop offset="1" stop-color="#0a192a"/></radialGradient>
  <radialGradient id="water"><stop stop-color="#103248"/><stop offset=".84" stop-color="#175063"/><stop offset="1" stop-color="#28696f"/></radialGradient>
  <pattern id="grid" width="70" height="70" x="15" y="29" patternUnits="userSpaceOnUse"><path d="M0 70V0H70" fill="none" stroke="#a5cfcd" opacity=".17"/></pattern>
  <path id="lake" d="${polygon(outlines.lake)}"/>
  <path id="track" d="${road}"/>
  <g id="needle"><path d="M-10 -10L0 -79L10 -10L0 0Z" fill="#e7c68a"/><path d="M0 -79L10 -10L0 0Z" fill="#8c704a"/></g>
  <path id="star" d="M0 -10L2 -2L10 0L2 2L0 10L-2 2L-10 0L-2 -2Z" fill="#f4d492"/>
  <clipPath id="frame"><rect x="18" y="18" width="688" height="544" rx="5"/></clipPath>
</defs>
<rect width="1200" height="580" rx="12" fill="#091726"/>
<g clip-path="url(#frame)">
  <rect width="710" height="580" fill="url(#ink)"/>
  <g fill="none" stroke="#7ab3a6" stroke-width=".85" opacity=".25">${contour}</g>
  <use href="#lake" fill="url(#water)" stroke="#8bc9be" stroke-width="2"/>
  <path d="M${outlines.outlet.map(p=>point(...p).join(',')).join(' ')}" stroke="#28696f" fill="none" stroke-width="11" stroke-linejoin="round"/>
  <use href="#lake" fill="none" stroke="#8edbcb" stroke-width="12" opacity=".12"/>
  <rect width="710" height="580" fill="url(#grid)"/>
  <path d="${polygon(outlines.westIslet)} ${polygon(outlines.floatingGarden)}" fill="#244939" stroke="#b0bd82" stroke-width="1.6"/>
  <g transform="translate(${ix} ${iy})"><path d="M-5 -20A21 21 0 1 1 -5 20A25 25 0 0 0 -5 -20" fill="#f9d38a"/><use href="#star" x="-4"/></g>
  <g transform="translate(365 281)">
    <g stroke="#edcf96" fill="none" opacity=".8"><circle r="91"/><circle r="79"/><circle r="42"/>${ticks}</g>
    ${needles}
    <circle r="10" fill="#11283f" stroke="#f6d99f" stroke-width="2"/><use href="#star"/>
    <text y="-103" text-anchor="middle" font-size="19">N</text>
  </g>
  <use href="#track" stroke="#071427" stroke-width="8" fill="none"/>
  <use href="#track" stroke="#f5c879" stroke-width="3.6" fill="none"/>
  <use href="#track" stroke="#fff1bb" stroke-width="4.5" stroke-dasharray="1 12" fill="none"/>
  <path d="M417 494l15 4-12 8M625 230l5-14 8 12M407 92l-15-4 13-8M93 267l6 14 7-14" fill="#ffde9b"/>
  ${pins}
  <g transform="translate(54 519)"><path d="M0 -5V5M0 0H${scale*100}m0-5V5" stroke="#ebce95" fill="none" stroke-width="2"/><text x="35" y="-13" text-anchor="middle" font-size="17">100 m</text></g>
</g>
<g stroke="#bd955b" fill="none"><rect x="13" y="13" width="1174" height="554" rx="7"/><path d="M711 14V566M758 131H1134M758 503H1134" opacity=".7"/></g>
<use href="#star" x="711" y="290"/>
<text x="757" y="64" font-size="16" letter-spacing="3.5" fill="#dfb87d">OLD ROWAN’S CIRCUIT</text>
<text x="756" y="108" font-size="38">The Hanging Gardens</text>
${itinerary}
<text x="945" y="541" font-size="19" text-anchor="middle" fill="#e4c18a">${lap.distance.toLocaleString('en-US')} m　·　${lap.strides} strides　·　${lap.seconds/60} min</text>
</svg>\n`
writeFileSync(new URL('../docs/route.svg',import.meta.url),svg)
