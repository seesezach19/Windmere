import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write, mkdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {options} from './plans.js'
const path=s=>fileURLToPath(new URL(s,import.meta.url))
const temp=path('../../.qa/admirals-garden/')
mkdirSync(temp,{recursive:true})
const bundle=await build({entryPoints:[path('./view.js')],bundle:true,minify:true,write:false,target:'es2022',format:'iife'})
const notice=read(path('../../node_modules/three/LICENSE'),'utf8')
const code=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const template=read(path('index.template.html'),'utf8').replace('<!--BUNDLE-->',()=>'<!--'+notice+'--><script>'+code+'</script>')
const offline=page=>{
  assert.ok(page.includes('name="robots" content="noindex, nofollow"'))
  assert.match(read(path('../../public/robots.txt'),'utf8'),/User-agent: \*\s+Disallow: \//)
  assert.doesNotMatch(page,/<(?:link|img|script) [^>]*(?:href|src)="(?!data:)/)
}
if(!process.argv.includes('--cached')){
  const {chromium}=await import('playwright-core')
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage({viewport:{width:1010,height:1140}})
    page.on('pageerror',console.error)
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
    write(temp+'proof.html',template)
    for(const [i,p] of options.entries()){
      await page.setViewportSize({width:1010,height:1140})
      await page.goto(pathToFileURL(temp+'proof.html').href+'?plate='+i,{waitUntil:'domcontentloaded',timeout:90000})
      await page.waitForSelector('body[data-ready]',{timeout:90000})
      assert.equal(await page.locator('body').getAttribute('data-ready'),'yes')
      const raw=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/webp',.94))
      assert.ok(raw.length>40000)
      write(temp+p.letter+'.webp',Buffer.from(raw.split(',')[1],'base64'))
      console.log(p.name,raw.length)
      await page.setViewportSize({width:1100,height:620})
      await page.evaluate(()=>document.querySelector('[data-mode="floor"]').click())
      for(let j=0;j<5;j++){
        const drawing=await page.evaluate(async index=>{
          const selector=document.querySelector('#level')
          selector.value=String(index)
          selector.dispatchEvent(new Event('change'))
          await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
          const src=document.querySelector('canvas'),test=document.createElement('canvas')
          test.width=src.width;test.height=src.height
          const ctx=test.getContext('2d')
          ctx.drawImage(src,0,0)
          const a=ctx.getImageData(0,0,test.width,test.height).data
          for(let k=3;k<a.length;k+=4){
            const u=(k-3)/4,x=u%test.width,y=Math.floor(u/test.width)
            if(a[k]&&(x<4||y<4||x>test.width-5||y>test.height-5))throw Error('Clipped plan '+index)
          }
          return src.toDataURL('image/webp',.92)
        },j)
        assert.ok(drawing.length>14000,'Empty study '+j)
        write(temp+p.letter+j+'.webp',Buffer.from(drawing.split(',')[1],'base64'))
      }
    }
  }finally{await browser.close()}
}
const cards=options.map(({name,letter,story},i)=>{
  const src=read(temp+letter+'.webp').toString('base64')
  const choice=' data-layout="'+i+'" data-open="'
  return '<article class="plate"><button class="art" aria-label="Explore '+name+'"'+choice+'outside"><img alt="'+name+' from the windmill side" src="data:image/webp;base64,'+src+'"></button><h2><i>'+letter+'</i> '+name+'</h2><p>'+story+'</p><div class="buttons"><button class="fill"'+choice+'outside">Exterior</button><button'+choice+'floor">Cutaway</button><button'+choice+'walk">Walk</button></div></article>'
})
const drawings=options.map(p=>Array.from({length:5},(_,j)=>'data:image/webp;base64,'+read(temp+p.letter+j+'.webp').toString('base64')))
const result=template.replace('<!--PLATES-->',()=>cards.join('')).replace('application/json">[]',()=>'application/json">'+JSON.stringify(drawings))
offline(result)
write(path('../Admirals-Garden.html'),result)
console.log('Offline comparison ready',result.length)

