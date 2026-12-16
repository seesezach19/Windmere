import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const dir=fileURLToPath(new URL('../../.qa/orrery/',import.meta.url))
mkdirSync(dir,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1320,height:846}})
 page.on('pageerror',err=>console.log(err.stack))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
 await page.goto(new URL('../Orrery-House.html?plate',import.meta.url).href,{timeout:90000})
 if(!await page.locator('#loading').isHidden())throw Error(await page.locator('#status').textContent())
 for(const key of process.argv.slice(2)){
   const angle={rear:Math.PI-.31,west:-1.38,east:.76,front:1.18,elevation:-.28,top:.23,diagonal:-.85}[key]
  const mode=angle!==undefined?'outside':isNaN(Number(key))?key:'walk'
   if(mode!=='walk')await page.locator('[data-mode='+mode+']').evaluate(e=>e.click())
   else await page.locator('#rooms').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('change'))},key)
   await page.waitForSelector('body[data-ready="'+mode+'"]',{state:'attached',timeout:60000})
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
