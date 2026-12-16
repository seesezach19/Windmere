// Only architectural glazing. Cabinets, instruments and lamps also use
// transparent materials, but their glass should stay dry.
const panes=new Set(['Clear glass','Leaded panes','Pale blown glass','Smoked blue glazing',
  'Palm house · Mouth-blown glass','Palm house · Cobalt roof glass'])

export function rainGlass(house,uniforms){
  const seen=new Set()
  house.traverse(({material:m})=>{
    if(!m?.isMeshStandardMaterial||!m.transparent||!panes.has(m.name)||seen.has(m))return
    if(m.name==='Clear glass'&&m.opacity>.3)return
    seen.add(m)
    m.customProgramCacheKey=()=> 'rain-glass-1'
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.uniforms.paneSlab={value:m.name==='Clear glass'||m.name==='Leaded panes'}
      shader.vertexShader=coordinates+'uniform mat4 toHouse;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
          mat4 paneFrame=toHouse*modelMatrix;
          panePoint=(paneFrame*vec4(transformed,1.)).xyz;
          paneFace=abs(normalize(mat3(paneFrame)*normal));
          #include <project_vertex>`)
      shader.fragmentShader=coordinates+beads+shader.fragmentShader.replace(
        '#include <opaque_fragment>',shade+'\n#include <opaque_fragment>')
    }
  })
}

// Metre-scale coordinates stay fixed to the panes as the keep walks.
// Both sides of a pane see the same beads, including on the curved bays.
const coordinates=`
  varying vec3 panePoint,paneFace;
`
const beads=`
  uniform vec4 weather;
  uniform float daylight,wetness;
  uniform bool paneSlab;
  vec3 paneHash(vec2 id){
    vec3 v=fract(id.xyx*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yxz+33.33);
    return fract((v.xxy+v.yzz)*v.zyx);
  }
  // Return opacity and a dark lip / light caustic pair. The window
  // retains its original transmission everywhere between the beads.
  vec2 bead(vec2 p,float aa){
    float d=length(p);
    float body=1.-smoothstep(1.-aa,1.+aa,d);
    float glint=1.-smoothstep(.04,.21+aa*.56,length(p-vec2(-.31,.51)));
    float lens=smoothstep(.18,.83,-p.y)*(1.-smoothstep(.76,1.1,d));
    return body*vec2(.24+.38*glint,.016+.64*lens+1.38*glint);
  }
`
const shade=`
  // Extruded windows show their near and far faces through one another.
  // Wet one face only. Domes and single sheets are seen from both sides.
  bool wetPane=wetness>.014;
  #ifdef FLIP_SIDED
    if(paneSlab&&paneFace.y<.001)wetPane=false;
  #endif
  if(wetPane&&dot(vViewPosition,vViewPosition)<144.){
    vec2 uv=paneFace.y>.74?panePoint.xz:vec2(paneFace.x>paneFace.z?panePoint.z:panePoint.x,panePoint.y);
    float pixel=max(.0001,length(fwidth(uv)));
    float fade=wetness*(1.-smoothstep(3.,12.,length(vViewPosition)));
    vec2 tiny=uv*16.;
    tiny.x+=.44*sin(9.*uv.y+uv.x);
    vec3 seed=paneHash(floor(tiny)+vec2(19.31,53.27));
    float radius=.027+.094*seed.z*seed.z;
    vec2 q=(fract(tiny)-.16-.68*seed.xy)/radius;
    vec2 water=bead(q*vec2(1.,.79+.21*seed.y),clamp(16.*pixel/radius,.04,.8));
    water.x*=(.44+.67*seed.x)*(1.-smoothstep(.45,1.65,16.*pixel/radius));

    // A few larger drops gather, slip and leave a thin fading trail.
    // Stagger the lines so the runs do not begin at a common height.
    vec2 lane=uv*vec2(5.6,1.54);
    lane.y+=paneHash(vec2(floor(lane.x),15.)).x;
    vec3 roll=paneHash(floor(lane)+28.);
    float t=fract(weather.w*(.079+.114*roll.z)+roll.y);
    float slide=smoothstep(.21,.78,t);
    float life=smoothstep(.0,.19,t)*(1.-smoothstep(.77,.99,t));
    vec2 offset=(fract(lane)-vec2(.22+.56*roll.x,.81-.73*slide))/vec2(5.6,1.54);
    offset.x+=.0025*sin(uv.y*57.+roll.z*37.);
    float size=.006+.005*roll.z;
    vec2 run=bead(offset/vec2(size,size*1.51),clamp(pixel/size,.035,.75));
    float trail=(1.-smoothstep(.001,.003+pixel,abs(offset.x)))*
      smoothstep(.0,.018,offset.y)*(1.-smoothstep(.019,.22,offset.y))*slide;
    run+=vec2(.11,.56)*trail;
    run.x*=life*(1.-smoothstep(.012,.026,pixel));
    if(run.x>water.x)water=run;
    vec3 sparkle=vec3(.68,.85,1.)*water.y*(.13+.79*daylight);
    outgoingLight=mix(outgoingLight,sparkle,min(1.,water.x*3.8)*fade);
    diffuseColor.a+=(1.-diffuseColor.a)*water.x*fade;
  }
`
