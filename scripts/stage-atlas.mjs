// Run after npm run build. The published site has its own static checkout.
// Include only the browser experience, never the standalone files or GLB.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const site=join(root,'sites/hanging-gardens-atlas/dist')
const build=join(root,'dist')
const read=f=>readFileSync(f,'utf8')
assert.equal(read(join(site,'robots.txt')).trim().replaceAll('\r',''),'User-agent: *\nDisallow: /')
assert.equal(read(join(build,'oak.svg')),read(join(site,'oak.svg')))

const viewer=read(join(build,'index.html'))
assert.match(viewer,/<meta name="robots" content="noindex, nofollow">/)
assert.match(viewer,/role="progressbar"/)
assert.doesNotMatch(viewer,/data-start=/)
assert.doesNotMatch(viewer,/id="atlas"|Hanging-Gardens\.png/)
const assets=readdirSync(join(build,'assets'))
const refs=viewer+assets.filter(a=>a.endsWith('.js')).map(a=>read(join(build,'assets',a))).join('')
assert.ok(assets.length>0)
mkdirSync(join(site,'assets'),{recursive:true})
mkdirSync(join(site,'walk'),{recursive:true})
for(const file of assets){
  assert.ok(refs.includes('/assets/'+file),'Unexpected asset '+file)
  copyFileSync(join(build,'assets',file),join(site,'assets',file))
}
// Keep existing shared /walk/ links working without a redirect or another load.
writeFileSync(join(site,'index.html'),viewer)
writeFileSync(join(site,'walk/index.html'),viewer)
rmSync(join(site,'Hanging-Gardens.png'),{force:true})
console.log('Staged Windmere at / and /walk/ with '+assets.length+' local assets. Indexing disabled.')
