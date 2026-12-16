// Both the terrain and individual stems sample the same moving front.
// Stretch across the breeze, then roll the leading edge into short ripples.
export const meadowField=`
  float windRow(vec2 site, float seconds){
    vec2 axis=vec2(.92848,.37139);
    vec2 p=vec2(dot(site,axis),dot(site,vec2(-axis.y,axis.x)));
    p.x-=seconds*5.6;
    vec2 swell=texture2D(grain,p*vec2(.018,.0054)).rg;
    return smoothstep(.38,.79,swell.r+.17*(swell.g-.5));
  }
  float trackWear(float road, float patchNoise, float grit){
    float edge=road+1.96*(patchNoise-.5)+1.22*(grit-.5);
    float verge=1.-smoothstep(3.04,4.35,edge);
    return max(verge,.66*(1.-smoothstep(.59,2.65,abs(edge-13.8))));
  }
  float shoreline(float coast,float patchNoise){
    return 1.-smoothstep(.5,4.,coast+2.3*patchNoise);
  }
`

export const meadowMotion=`
  uniform sampler2D grain,tread;
  uniform vec4 treadBounds,weather;
  uniform float daylight,twilight;
  uniform vec3 sunDir,lakeEye;
  ${meadowField}
  vec3 pressure(vec3 root){
    vec2 uv=(root.xz-treadBounds.xy)*treadBounds.z;
    if(abs(root.y-treadBounds.w)>12. || any(greaterThan(abs(uv-.5),vec2(.5))))return vec3(0.);
    vec3 mark=texture2D(tread,uv).rgb;
    return vec3(mark.rg*2.-1.,mark.b);
  }
  void flatten(inout vec3 stem,vec3 load){
    stem.xz+=load.xy*(stem.y*.88*load.z);
    stem.y*=1.-.84*load.z;
  }
`

// Direct light is blocked by the house too. Read its existing shadow map
// without making millions of small blades shadow casters.
export const meadowLight=`
  #include <packing>
  uniform sampler2D depths;
  uniform mat4 lightMatrix;
  varying vec3 grass,source;
  varying vec3 sunCoord;
  void main(){
    float direct=sunPath(source+vec3(0.,.86,0.));
    if(all(lessThan(abs(sunCoord-.5),vec3(.499)))){
      direct*=1.-step(unpackRGBAToDepth(texture2D(depths,sunCoord.xy)),sunCoord.z-.00056);
    }
    float light=treeLight(source)*mix(.39,cloudShade(source),direct);
    gl_FragColor=vec4(grass*tonality*light,1.);
  }
`
