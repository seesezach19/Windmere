import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const path=f=>fileURLToPath(new URL(f,import.meta.url))
const read=f=>readFileSync(path(f),'utf8')
const result=await build({entryPoints:[path('view.js')],bundle:true,minify:true,write:false,target:'es2022',format:'iife'})
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const html=read('index.html').replace('<!--BUNDLE-->',()=>'<!--'+read('../../node_modules/three/LICENSE')+'--><script>'+script+'</script>')
assert.match(html,/<meta name="robots" content="noindex, nofollow">/)
assert.match(read('../../public/robots.txt'),/User-agent: \*\s+Disallow: \//)
assert.doesNotMatch(html,/<(?:link|img|script) [^>]*(?:href|src)="(?!data:)/)
writeFileSync(path('../The-Collected-House.html'),html)
console.log('Offline HTML ready, indexing disabled.')
