import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const dir=fileURLToPath(new URL('../../.qa/collected/',import.meta.url))
mkdirSync(dir,{recursive:true})
const details={
  kilnStair:[11.94,24.18,-7.12,.85,-.12,0,0],
  lanternStair:[20.55,21.47,-8.33,0,-.29,0,0],
  glassHouse:[17.4,20.19,-14.91,-22,16,-110,17],
  cote:[-4.76,2.27,-10.63,-17,8,-109,5.67],nests:[-4.76,2.1,-10.63,42,8,-100,4.64],
  bevel:[3.86,6.89,-11,0,0,-100,4.55],returnBay:[4.6,7.12,-11,-34,-12,-92,6.44],
  kilnEdge:[13.85,30.55,-12,66,53,28,9],klein:[14.2,30.33,-13,-60,71,60,10],
  kilnPeak:[18.37,33,-14,20,50,-110,7],apples:[-6.5,2.66,-10.94,-16,0,-96,7],
  gableTop:[-1,11.97,-14,8,101,-44,8.2],rim:[-2,13.4,-14.6,-22,51,-100,7.4],
  gableSide:[-2,12.7,-14,36,27,-100,9],port:[-11,1,-6,-86,19,-47,11],
  peep:[-10.25,1.6,1.76,-1.57,.21,0,0],
  slope:[18.3,30,-12,58,102,87,12],eave:[20.6,29,-11,65,39,65,7],skylight:[-12.5,30,8,0,80,90,10],
  roofEast:[16,15.12,7,-5,88,80,7],beak:[16,16,8,-18,22,102,9],
  under:[-4,5.4,-12,-16,-54,-80,14],
  notch:[-8.7,1,-6,-55,32,-110,9],joist:[-7.44,1,-6,-72,18,-75,5.8],
  slant:[-13,3,2,110,25,14,12],inside:[-10.84,1.61,2,1.567,.36,0,0],
  stairbay:[6,8.1,-12,9,0,-110,9],operaroof:[-13,26,-9,12,82,-99,16],
  weather:[18,29.5,-13,-71,56,92,11],joint:[17,29.61,-12.15,-25,60,110,9],
  lantern:[-21,20,5,11,79,95,9],clearance:[-15,2,-9,-20,7,-90,15],
  clock:[2,6.93,8.55,0,1,110,18],turrets:[2,7.9,8.4,43,16,106,18],
  porch:[-18,2,2,-110,25,19,14],side:[-18,2,2,-48,13,92,13],
  knees:[-16,-3,1,21,1,100,11],boat:[-5,1,-11,18,17,-100,14],
  corner:[4,1,-8,-38,26,-109,10],north:[5,10,-12,-15,14,-120,14],
  spiral:[-5,-14,-3,-46,1,-96,12],
  loft:[13.2,5.05,4.65,-2.74,.18,0,0],loft2:[12.67,5.09,4.63,3.14,.19,0,0],
  window:[-19,1.63,2,1.57,.15,0,0],
  cap:[-12.5,31,8,19,50,85,13],kiln:[17,29,-13,69,67,-66,17],
  mill:[-23,20,6,-56,48,95,12],spire:[-21,13,7,-46,9,99,8],
  gallery:[16,13,-15,-38,23,-100,17],garden:[-4,1,-11,50,8,-120,15],
  gable:[-1,13,-14,11,2,-106,5],fromEast:[25,15,2,110,64,43,16]
}
try{
 const page=await browser.newPage({viewport:{width:1320,height:846}})
 page.on('pageerror',err=>console.log(err.stack))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
 await page.goto(new URL('../The-Collected-House.html?plate',import.meta.url).href,{timeout:90000})
 if(!await page.locator('#loading').isHidden())throw Error(await page.locator('#status').textContent())
 for(const key of process.argv.slice(2)){
   if(details[key]){
     await page.evaluate(data=>window.dispatchEvent(new CustomEvent('detail-plate',{detail:data})),details[key])
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
     await page.screenshot({path:dir+key+'.jpg',quality:94,timeout:90000})
     console.log('rendered',key);continue
   }
   const angle={rear:Math.PI-.37,west:-1.38,east:.76,front:1.18,elevation:-.28,top:.23,diagonal:-.85}[key]
  const mode=angle!==undefined?'outside':isNaN(Number(key))?key:'walk'
   if(mode!=='walk')await page.locator('[data-mode='+mode+']').evaluate(e=>e.click())
   else await page.locator('#rooms').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('change'))},key)
   await page.waitForSelector('body[data-ready="'+mode+'"]:not([hidden])',{state:'attached',timeout:60000})
   if(angle!==undefined){
     await page.mouse.move(680,429)
     await page.mouse.down()
     await page.mouse.move(680-angle*846/(2*Math.PI),key==='top'?554:key==='elevation'?429:442)
     await page.mouse.up()
     if(key!=='elevation')await page.mouse.wheel(0,key==='top'?340:190)
     await page.waitForTimeout(250)
   }
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   await page.screenshot({path:dir+key+'.jpg',quality:94,timeout:90000})
   console.log('rendered',key)
 }
}finally{await browser.close()}
