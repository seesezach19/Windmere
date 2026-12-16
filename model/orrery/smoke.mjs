import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:1040,height:690}})
  page.setDefaultTimeout(60000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.goto(new URL('../Orrery-House.html',import.meta.url).href)
  await page.locator('body[data-ready=outside]').waitFor()
  await page.locator('button[data-mode=walk]').click()
  await page.locator('body[data-ready=walk]').waitFor()
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex, nofollow')
  mkdirSync('.qa/orrery',{recursive:true})
  await page.screenshot({path:'.qa/orrery/walk.jpg'})
  await page.locator('#tour').click()
  await page.waitForFunction(()=>parseFloat(document.querySelector('#levels').textContent)>.3)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#tour').getAttribute('aria-pressed'),'false')
  console.log('Climbed the first flight in guided mode.')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>parseFloat(document.querySelector('#levels').textContent)>1.37)
  await page.keyboard.up('w')
  await page.keyboard.press('r')
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='Astrological Hall')
  for(const mode of ['section','outside','lookout','walk']){
    await page.locator('button[data-mode='+mode+']').click()
    await page.waitForFunction(m=>document.body.dataset.ready===m,mode)
  }
  await page.selectOption('#rooms','24')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>parseFloat(document.querySelector('#levels').textContent)<-.85)
  await page.keyboard.up('w')
  for(const [id,name] of [['21','Crystal Chamber'],['26','Sleeping Loft'],['27','The Library']]){
    await page.selectOption('#rooms',id)
    await page.waitForFunction(v=>document.querySelector('#place').textContent===v,name)
  }
  await page.selectOption('#rooms','16')
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='Sunset Porch')
  await page.selectOption('#rooms','9')
  await page.waitForFunction(()=>document.querySelector('#place').textContent==='Cloud Garden')
  await page.setViewportSize({width:390,height:844})
  await page.screenshot({path:'.qa/orrery/phone.jpg'})
  assert.deepEqual(errors,[])
  console.log('Keyboard movement, reset, all four views, stair descent, chamber, loft, hearth, porch and garden jumps and portrait resize passed in Chrome.')
}finally{
  if(errors.length)console.log(errors)
  await browser.close()
}
