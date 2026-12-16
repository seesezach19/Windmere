import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:680,height:480},hasTouch:true})
  await page.goto(new URL('../The-Collected-House.html?plate&room=0',import.meta.url).href,{timeout:90000})
  const angles=async()=>page.locator('canvas').evaluate(e=>e.dataset.angles.split(',').map(Number))
  await page.waitForSelector('canvas[data-angles]')
  async function verify(input){
    const [x,y]=await angles()
    await input()
    await page.waitForFunction(x=>Number(document.querySelector('canvas').dataset.angles.split(',')[0])!==x,x)
    const [X,Y]=await angles()
    assert.ok(Math.abs(X-x-.4)<.01&&Math.abs(Y-y+.2)<.01,JSON.stringify({x,y,X,Y}))
  }
  await verify(async()=>{
    await page.mouse.move(290,200)
    await page.mouse.down()
    await page.mouse.move(390,250)
    await page.mouse.up()
  })
  const session=await page.context().newCDPSession(page)
  await verify(async()=>{
    for(const [type,x,y] of [['touchStart',290,200],['touchMove',390,250],['touchEnd']])
      await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
  })
  console.log('Mouse and touch drag right/down both turn right/down.')
}finally{await browser.close()}
