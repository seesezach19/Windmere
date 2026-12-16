// Keep the normal site build and a file:// version that needs no server.
import { readFileSync as read, writeFileSync as write, mkdirSync, existsSync, copyFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
let page=read('dist/index.html','utf8')
// The portable viewer already embeds each image. Network preload hints
// would otherwise reach outside the standalone document.
page=page.replace(/<link rel="preload" [^>]*>/g,'')
const logo='data:image/svg+xml;base64,'+read('dist/oak.svg').toString('base64')
const notice=read('node_modules/three/LICENSE','utf8')
const bundle=page.match(/<script type="module" crossorigin src="(\/assets\/[^"]+)"><\/script>/)
const style=page.match(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+)">/)
assert.ok(bundle&&style,'Missing Vite output')
const images=new Set(readdirSync('dist/assets').filter(file=>/\.(png|jpg|webp)$/.test(file)))
page=page.replace(/\/assets\/Windmere-[\w-]+\.mp3/g,path=>'data:audio/mpeg;base64,'+read('dist'+path).toString('base64'))
assert.ok(images.size>2,'Missing landscape materials')
const js=read('dist'+bundle[1],'utf8').replace(/<\/script/gi,'<\\/script')
  .replace(/\/assets\/([\w.-]+\.(png|jpg|webp|mp3))/g,(path,file,ext)=>{
    images.delete(file)
    const type=ext==='mp3'?'audio/mpeg':'image/'+(ext==='jpg'?'jpeg':ext)
    return 'data:'+type+';base64,'+read('dist'+path).toString('base64')
  })
assert.doesNotMatch(page,/id="(?:music|next-track)"/)
assert.ok(!readdirSync('dist/assets').some(file=>/^players-.+\.bin$/.test(file)), 'Unexpected instrument bank')
assert.deepEqual([...images],[],'Unpacked landscape textures')
assert.doesNotMatch(js,/\/assets\/[\w.-]+\.(?:png|jpg|webp|mp3|mid|bin|js)\b/)
const css=read('dist'+style[1],'utf8')
page=page.replaceAll('/oak.svg',logo)
  .replace(style[0],()=>'<style>'+css+'</style>')
  .replace(bundle[0],()=>'<!--\n'+notice+'-->\n<script type="module">'+js+'</script>')
assert.match(page,/<meta name="robots" content="noindex, nofollow">/)
assert.doesNotMatch(page,/<(?:link|img|script) [^>]*(?:href|src)="(?!data:)/)
assert.equal(read('dist/robots.txt','utf8').replaceAll('\r','').trim(),'User-agent: *\nDisallow: /')
write('dist/Wandering-Keep.html',page)
// Preserve the local preview address used before the redesign.
write('dist/Windmere.html',page)
console.log('Standalone build ready. No external assets. Indexing disabled.')

// The comparison gallery stays separate so the walker never fetches the paintings.
if(existsSync('model/Rooms.html')){
  const gallery=read('model/Rooms.html','utf8')
  assert.match(gallery,/<meta name="robots" content="noindex, nofollow">/)
  const art=[...gallery.matchAll(/<img [^>]*?src="((?:References\/)?[A-Za-z-]+\.png)"/g)].map(m=>m[1])
  assert.equal(new Set(art).size,14)
  if(art.every(path=>existsSync('model/'+path))){
    mkdirSync('dist/References',{recursive:true})
    for(const path of art)copyFileSync('model/'+path,'dist/'+path)
    write('dist/Rooms.html',gallery.replaceAll('http://127.0.0.1:4184/Wandering-Keep.html','Wandering-Keep.html'))
    console.log('Room gallery ready with seven pairs of images.')
  }
}
