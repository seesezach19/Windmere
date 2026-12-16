import * as T from 'three'
// Poly Haven CC0. Import only the maps we use. Vite leaves study meshes,
// original 2K textures and the reference board out of the viewer.
import barkOak from '../model/Landscape/Runtime/barkOak.webp'
import barkOakN from '../model/Landscape/Research/PolyHaven/tree_bark_03/tree_bark_03_nor_gl_1k.jpg'
import barkPine from '../model/Landscape/Runtime/barkPine.webp'
import barkPineN from '../model/Landscape/Research/PolyHaven/pine_bark/pine_bark_nor_gl_1k.jpg'
import barkCherry from '../model/Landscape/Runtime/barkCherry.webp'
import barkCherryN from '../model/Landscape/Research/PolyHaven/sakura_bark/sakura_bark_nor_gl_1k.jpg'
import rockPale from '../model/Landscape/Runtime/rockPale.webp'
import rockPaleN from '../model/Landscape/Research/PolyHaven/rock_06/rock_06_nor_gl_1k.jpg'
import rockDark from '../model/Landscape/Runtime/rockDark.webp'
import rockDarkN from '../model/Landscape/Research/PolyHaven/seaside_rock/seaside_rock_nor_gl_1k.jpg'
import groundGrass from '../model/Landscape/Runtime/groundGrass.webp'
import groundForest from '../model/Landscape/Runtime/groundForest.webp'
import groundTrail from '../model/Landscape/Runtime/groundTrail.webp'
import riverBed from '../model/Landscape/Runtime/riverBed.webp'
import islandLeaf from '../model/Landscape/Research/PolyHaven/island_tree_01/textures/island_tree_01_leaves_diff_1k.jpg'
import islandLeafN from '../model/Landscape/Research/PolyHaven/island_tree_01/textures/island_tree_01_leaves_nor_gl_1k.jpg'
import islandAlpha from '../model/Landscape/Research/PolyHaven/island_tree_01/textures/island_tree_01_leaves_alpha_1k.png'
import fernColor from '../model/Landscape/Research/PolyHaven/fern_02/textures/fern_02_diff_1k.jpg'
import fernNormal from '../model/Landscape/Research/PolyHaven/fern_02/textures/fern_02_nor_gl_1k.jpg'
import fernAlpha from '../model/Landscape/Research/PolyHaven/fern_02/textures/fern_02_alpha_1k.png'
import rockMoss from '../model/Landscape/Research/PolyHaven/rock_moss_set_01/textures/rock_moss_set_01_diff_1k.jpg'
import rockMossN from '../model/Landscape/Research/PolyHaven/rock_moss_set_01/textures/rock_moss_set_01_nor_gl_1k.jpg'

const colors={barkOak,barkPine,barkCherry,rockPale,rockDark,groundGrass,groundForest,groundTrail,riverBed,islandLeaf,fernColor,rockMoss}
const data={barkOakN,barkPineN,barkCherryN,rockPaleN,rockDarkN,islandLeafN,islandAlpha,fernNormal,fernAlpha,rockMossN}

export async function natureMaps(loader,mobile){
  const maps={}
  await Promise.all(Object.entries({...colors,...data}).map(async ([key,url])=>{
    const map=await loader.loadAsync(url)
    // Reduce the working set on touch devices. Keep the cutouts and
    // corresponding normals aligned at full resolution on thin fronds.
    if(mobile&&!key.startsWith('fern')&&!key.startsWith('island')){
      const small=document.createElement('canvas')
      small.width=small.height=512
      const ctx=small.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(map.image,0,0,512,512)
      map.image=small
    }
    if(Object.hasOwn(colors,key))map.colorSpace=T.SRGBColorSpace
    // Both cutout shaders sample only .r. Upload R8 including the full
    // mip chain so thin leaves keep their coverage at grazing angles.
    if(key==='islandAlpha'||key==='fernAlpha')map.format=T.RedFormat
    map.name=key
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=mobile?1:2
    maps[key]={value:map}
  }))
  return maps
}
