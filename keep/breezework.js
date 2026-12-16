import * as T from 'three'
import {breeze} from './copsecards.js'

// Insert transmission only in Three's directional loop, where shadow
// visibility is already applied. Keep the lamp and point light paths intact.
const sunThroughLeaves=T.ShaderChunk.lights_fragment_begin.replace(
  /getDirectionalLightInfo[\s\S]*?RE_Direct\([^;]*;/,direct=>direct+`
    {
      float canopyFacing=dot(geometryNormal,directLight.direction);
      float throughLeaf=max(0.,-dot(geometryViewDir,directLight.direction));
      float leafGlow=max(.0,.36-.64*canopyFacing);
      vec3 transmitted=vec3(1.45,1.21,.64)*material.diffuseColor;
      float rim=throughLeaf*throughLeaf;
      reflectedLight.directDiffuse+=directLight.color*transmitted*
        (.063+.16*rim*rim)*leafGlow*(.78+.22*vBotany.y);
    }
  `)

// Measure the active length of a blade from the point it meets the stem.
// Use UVs as well as distance so a wide base stays fixed in gusts.
function flexWeights(g,damping,glasshouse){
  const {position,uv}=g.attributes
  const weights=new Uint8Array(position.count)
  const point=new T.Vector3(),base=new T.Vector3()
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i)
    const t=uv.getY(i)
    if(t<.04||i===0)base.copy(point)
    const reach=Math.min(1,point.distanceTo(base)*3.15)
    // Both the outdoor troughs and the sheltered specimens share one draw.
    const exposure=glasshouse&&base.x*base.x+base.z*base.z<2.15**2?0:damping
    weights[i]=Math.round(255*exposure*reach*T.MathUtils.smoothstep(t,0,.953))
  }
  g.setAttribute('flex',new T.BufferAttribute(weights,1,true))
}

// Work in survey space before bending the blade in its own frame. The same
// offset goes to the depth material, so flickering leaf shadows follow suit.
export function windward(shell,lighting){
  const route={value:new T.Vector4()},phase={value:0}
  const grass=new Set(),windows=new Map()
  const leaves=/Wisteria • leaflets|Climbing roses and racemes|Late roses and ivy|Turret vines|Garden • folded fronds|Hoya vine|^Blossom \d+$/
  const glazing=/Pale blown glass|Mouth-blown glass|Amber lantern glass|Reading light behind glass|Seedy glass • evening reflection/
  function bend(material,cherry=false){
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{time:phase,wind:lighting.wind,route})
      shader.vertexShader=breeze+'uniform vec4 route;\nattribute float flex;\nvarying vec2 vBotany;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 v=(modelMatrix*vec4(position,1.)).xyz;
        mat2 lake=mat2(route.z,-route.w,route.w,route.z);
        vec2 anchor=lake*v.xz+route.xy;
        float wave=crest(anchor);
        float beat=time*4.14-.73*dot(airflow,anchor)-.99*v.y;
        float lift=sin(beat)+.44*sin(beat*1.93+.71*v.z);
        float flutter=sin(time*7.42+dot(v,vec3(5.7,4.3,-3.81))+wave);
        float force=${cherry?'.37*wave*flex+wind*flex*(.077*lift+.022*flutter)': 'flex*(.236*wave+wind*(.109*lift+.049*flutter))'};
        vec2 flow=airflow*lake;
        vec3 shift=vec3(flow.x*force,.32*force+.048*wind*flex*flutter,flow.y*force);
        vBotany=vec2((flutter*.53+lift*.36)*wind*flex,flex);
        transformed+=shift*mat3(modelMatrix)/vec3(dot(modelMatrix[0].xyz,modelMatrix[0].xyz),
          dot(modelMatrix[1].xyz,modelMatrix[1].xyz),dot(modelMatrix[2].xyz,modelMatrix[2].xyz));
      `)
      if(material.isMeshDepthMaterial||cherry&&material.name!=='Cherry sprays'&&!leaves.test(material.name))return
      shader.fragmentShader='varying vec2 vBotany;\n'+shader.fragmentShader
        .replace('#include <lights_fragment_begin>',sunThroughLeaves)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          normal=normalize(normal+mat3(viewMatrix)*vec3(.26,.17,.1)*vBotany.x);
          float glint=clamp(.5+.39*vBotany.x-dot(normal,normalize(vViewPosition))*.44,0.,1.);
          diffuseColor.rgb+=diffuseColor.g*vec3(.153,.18,.165)*glint*vBotany.y;
          roughnessFactor=max(.37,roughnessFactor-.185*glint);
        `)
    }
    material.customProgramCacheKey=()=>cherry?'wind-cherry-'+material.name:'weather-leaves'
  }
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  bend(depth)
  const crownDepth=depth.clone()
  bend(crownDepth,true)
  shell.traverse(mesh=>{
    const mat=mesh.material
    if(!mesh.isMesh||!mat?.name)return
    if(mesh.parent.name==='The wind cherry'&&['Cherry sprays','Flowering cherry bark','Wisteria • leaflets','Polished oak'].includes(mat.name)){
      // In the crown, twigs, leaves and flowers bend together. Compute
      // leverage from the same root and leave the woody base fixed.
      const g=mesh.geometry,pos=g.attributes.position,w=new Uint8Array(pos.count)
      for(let i=0;i<w.length;i++){
        const r=Math.hypot(pos.getX(i),pos.getZ(i))
        const h=pos.getY(i)
        w[i]=Math.round(255*T.MathUtils.smoothstep(h,2.15,4.69)*Math.min(1,.138*r+.071*(h-2)))
      }
      g.setAttribute('flex',new T.BufferAttribute(w,1,true))
      mesh.material=mat.clone()
      bend(mesh.material,true)
      mesh.customDepthMaterial=crownDepth
    }else if(leaves.test(mat.name)){
      // Interior and exterior meshes reuse materials. Freeze the weights on
      // the sheltered geometry, including the matching shadow pass.
      const indoor=/apothecary|Drawing room|remedies|lost the ground|Hall • carved stone|Daylit galleries|^Fittings$|Moon well and rose window|The travelling collection/.test(mesh.parent.name)
      flexWeights(mesh.geometry,indoor?0:1,mesh.parent.name==='Glasshouse')
      if(!grass.has(mat)){bend(mat);grass.add(mat)}
      mesh.customDepthMaterial=depth
    }
    if(glazing.test(mat.name)&&!windows.has(mat)){
      const honey=mat.name.includes('Amber'),blue=mat.name.includes('Seedy')
      windows.set(mat,{base:mat.emissive.clone().multiplyScalar(mat.emissiveIntensity),
        light:new T.Color(honey?0xff8929:blue?0xf08536:0xff9c46).multiplyScalar(mat.transparent?3.47:1.62),
        original:mat.opacity,step:.64+windows.size*.049})
      mat.emissiveIntensity=1
    }
  })
  return (t,p,day,storm,inside)=>{
    phase.value=t
    route.value.set(p.x,p.z,p.c,p.h)
    const dark=1-day+.34*storm
    for(const [mat,{base,light,original,step}] of windows){
      const strength=T.MathUtils.smoothstep(dark,.03,step)*(.975+.016*Math.cos(3.6*t+step*29)+.009*Math.sin(6.41*t))
      mat.emissive.copy(base).lerp(light,strength*(inside&&mat.transparent?.056:1))
      if(mat.transparent)mat.opacity=original+strength*(inside?.002:.102)
    }
  }
}
