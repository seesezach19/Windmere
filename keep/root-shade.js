import * as T from 'three'

// One metre per texel. A second height field prevents tree shadows on
// the floating island from spilling down over the cliff or lake beneath.
const size=1536
export function rootMap(trees){
  const rgba=new Uint8Array(size*size*4)
  for(const [broad,items] of trees.entries())for(const tree of items){
    const [x,y,z,h]=tree
    const r=Math.max(2.5,h*(broad?.71:.43)),ix=x+size/2-.5,iz=z+size/2-.5
    const x0=Math.max(0,Math.ceil(ix-r)),x1=Math.min(size-1,Math.floor(ix+r))
    const z0=Math.max(0,Math.ceil(iz-r)),z1=Math.min(size-1,Math.floor(iz+r))
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const f=((i-ix)**2+(j-iz)**2)/(r*r)
      if(f>=1)continue
      const k=4*(j*size+i),veil=Math.round(255*(1-f)**2)
      if(veil<=rgba[k+1])continue
      rgba[k]=Math.round(255*(1-f)**10)
      rgba[k+1]=veil
      rgba[k+2]=Math.max(0,Math.min(255,Math.round(y+.7)))
      rgba[k+3]=Math.min(255,Math.round(h*4))
    }
  }
  const texture=new T.DataTexture(rgba,size,size)
  texture.name='Tree roots and crown contact • lake survey'
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// The centre of the shadow stays anchored at the roots. Shift the softer
// outer penumbra away from the sun as it crosses the sky.
export const rootShade=`
  uniform sampler2D rootContact;
  uniform highp sampler2DShadow groveDepth;
  uniform mat4 groveTransform;
  uniform float grovePixel;
  uniform vec3 groveFocus;
  float dappleLight(vec3 site,float density){
    vec3 rel=site-groveFocus;
    float rangeSq=dot(rel,rel);
    if(mirrorPass||rangeSq>106.*106.)return density;
    vec3 uv=(groveTransform*vec4(site,1.)).xyz;
    vec2 canopy=site.xz-site.y*sunDir.xz/max(.22,sunDir.y);
    vec2 curl=texture2D(grain,canopy*.027-weather.w*vec2(.014,.006)).rg-.5;
    uv.xy+=curl*(.0017+.0023*weather.x);
    uv.z-=.00053;
    vec2 s=vec2(1.18,.59)*grovePixel;
    float light=texture(groveDepth,uv+vec3(s,0.))+texture(groveDepth,uv-vec3(s,0.))
               +texture(groveDepth,uv+vec3(-s.y,s.x,0.))+texture(groveDepth,uv+vec3(s.y,-s.x,0.));
    float shade=(1.-light*.25)*(.29+.34*daylight)*(1.-.62*weather.y);
    return mix(shade+.31*density*(1.-shade),density,smoothstep(72.*72.,105.*105.,rangeSq));
  }
  float treeLight(vec3 site){
    vec2 rootUV=.5+site.xz/${size}.;
    vec4 root=texture2D(rootContact,rootUV);
    float height=63.75*root.a;
    vec2 offset=sunDir.xz*(.305*height/${size}.)*smoothstep(.0,.12,root.g);
    vec4 crown=texture2D(rootContact,rootUV+offset);
    float under=1.-smoothstep(1.,3.+height*.175,abs(site.y-255.*root.b));
    float castShade=1.-smoothstep(1.2,4.+crown.a*12.,abs(site.y-255.*crown.b));
    float horizon=1.-smoothstep(.471,.499,max(abs(rootUV.x-.5),abs(rootUV.y-.5)));
    float contact=.59*under*root.r;
    float density=(.28+.135*daylight)*castShade*crown.g;
    return (1.-horizon*contact)*(1.-dappleLight(site,horizon*density));
  }
`
