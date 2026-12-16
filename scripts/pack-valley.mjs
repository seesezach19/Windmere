// Optional offline texture packing. Requires playwright-core and Chrome.
// All inputs are local and have the same pixel dimensions as the output.
// Keep original normals, cutouts and leaf maps so tiny veins stay aligned.
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const landscape=new URL('../model/Landscape/',import.meta.url)
const inputs={
  flowers:'Blooms.png',
  barkOak:'Research/PolyHaven/tree_bark_03/tree_bark_03_diff_1k.jpg',
  barkPine:'Research/PolyHaven/pine_bark/pine_bark_diff_1k.jpg',
  barkCherry:'Research/PolyHaven/sakura_bark/sakura_bark_diff_1k.jpg',
  rockPale:'Research/PolyHaven/rock_06/rock_06_diff_1k.jpg',
  rockDark:'Research/PolyHaven/seaside_rock/seaside_rock_diff_1k.jpg',
  groundGrass:'Research/PolyHaven/leafy_grass/leafy_grass_diff_1k.jpg',
  groundForest:'Research/PolyHaven/forest_leaves_02/forest_leaves_02_diffuse_1k.jpg',
  groundTrail:'Research/PolyHaven/grass_path_2/grass_path_2_diff_1k.jpg',
  riverBed:'Research/PolyHaven/river_small_rocks/river_small_rocks_diff_1k.jpg'
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run']})
try{
  const page=await browser.newPage({offline:true})
  for(const [key,path] of Object.entries(inputs)){
    const source=await readFile(new URL(path,landscape))
    const original='data:image/'+(path.endsWith('.png')?'png':'jpeg')+';base64,'+source.toString('base64')
    const {url,psnr,alpha}=await page.evaluate(async ({original,quality})=>{
      const canvas=document.createElement('canvas')
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      async function decode(url){
        const im=new Image()
        im.src=url
        await im.decode()
        canvas.width=im.width
        canvas.height=im.height
        ctx.drawImage(im,0,0)
        return ctx.getImageData(0,0,im.width,im.height).data
      }
      const a=await decode(original)
      const url=canvas.toDataURL('image/webp',quality)
      const b=await decode(url)
      let weight=0,error=0,alpha=true
      for(let i=0;i<a.length;i+=4){
        const coverage=a[i+3]/255
        if(a[i+3]!==b[i+3])alpha=false
        // Luma error at the native resolution, ignoring invisible pixels.
        const delta=(a[i]-b[i])*.2126+(a[i+1]-b[i+1])*.7152+(a[i+2]-b[i+2])*.0722
        error+=coverage*delta*delta
        weight+=coverage
      }
      return {url,psnr:10*Math.log10(255*255*weight/error),alpha}
    },{original,quality:key==='flowers'?.94:key==='groundForest'?.82:.91})
    assert.ok(url.startsWith('data:image/webp;base64,')&&alpha)
    const dest=Buffer.from(url.split(',')[1],'base64')
    console.log(key,source.length,dest.length,psnr.toFixed(2)+' dB')
    assert.ok(psnr>=35&&dest.length<source.length)
    await writeFile(new URL('Runtime/'+key+'.webp',landscape),dest)
  }
}finally{await browser.close()}
