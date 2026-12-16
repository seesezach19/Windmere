import * as T from 'three'
import {seed,tau} from './studio.js'
import {air} from './shore.js'

const {sin,cos}=Math
// Travel tangent, up and wing axis are the local X, Y and Z axes.
// Two passes through the clear span, well above the keep's tallest finial.
export const flights=[
  [[-164,82,-272],[-135,96,-370],[-81,116,-451],[-38,118,-422],[-109,93,-365],
    [-146,77,-268],[-169,66,-177],[-94,41,-67],[-37,67,-27],[-146,76,-59],[-212,67,-148]],
  [[104,144,-68],[212,164,-39],[292,182,-108],[254,199,-228],[150,192,-247],[72,170,-176]],
  [[203,96,-30],[288,109,-162],[204,128,-253],[77,108,-159],[101,91,-60]],
  [[-41,92,296],[86,69,271],[147,52,125],[61,27,64],[-128,24,79],[-221,45,208],[-169,73,282]],
  [[-92,16,59],[53,9,101],[160,23,61],[81,56,-83],[2,39,-83],[-106,26,-38]]
]
function martin(){
  const xyz=[],col=[],tri=[],wings=[]
  let isWing
  function pt(p,c){
    xyz.push(...p)
    wings.push(isWing)
    const color=new T.Color(c)
    col.push(color.r,color.g,color.b)
    return xyz.length/3-1
  }
  function polygon(points,c){
    const a=points.map(p=>pt(p,c))
    for(let i=2;i<a.length;i++)tri.push(a[0],a[i-1],a[i])
  }
  for(const side of [-1,1]){
    isWing=1
    const wing=(x,y,z)=>[x,y,side*z]
    const wrist=wing(.134,.068,.52),shoulder=wing(.139,0,.037)
    polygon([shoulder,wrist,wing(-.19,.041,.42),wing(-.205,.005,.03)],0x445164)
    polygon([wrist,wing(-.038,.106,.858),wing(-.355,.151,1.164),wing(-.215,.083,.648),wing(-.19,.041,.42)],0x28304a)
    for(let j=0;j<6;j++){
      const p=j/6
      polygon([wing(.109-.207*p,.075,.497+.219*p),wing(-.152-.157*p,.06,.372+.492*p),
        wing(-.311-.058*p,.055+.065*p,.409+.681*p)],0x273351)
    }
    isWing=0
    polygon([wing(-.166,0,0),wing(-.239,.009,.072),wing(-.682,.087,.228),wing(-.426,.052,0)],0x242f46)
    polygon([wing(.303,.032,0),wing(.141,0,.094),wing(-.413,.049,0),wing(.048,.118,0)],0x202639)
    polygon([wing(.308,.033,0),wing(.141,0,.094),wing(-.339,.029,0),wing(.083,-.098,0)],0xdccfc0)
    polygon([wing(.31,.037,0),wing(.278,-.017,.052),wing(.423,.014,0)],0xd8995c)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('wing',new T.Float32BufferAttribute(wings,1))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(tri)
  return geo
}

export function flock(shared,count,local=false){
  const body=new T.InstancedMesh(martin(),new T.ShaderMaterial({
    // The matrix and wing stroke must follow the same playhead even when
    // the weather is held constant or a take is rendered out of order.
    uniforms:{...shared,flightTime:{value:0}},side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      ${local?'attribute float flight;':''}
      attribute float wing;
      uniform float flightTime;
      varying vec3 tint,point;
      varying float dst;
      void main(){
        float phase=float(gl_InstanceID)*4.243;
        float t=flightTime;
        float beat=t*(19.8+2.3*sin(phase))+phase+.48*sin(3.1*t+phase);
        // Stagger brief glides between bursts of beats. A flexing wrist
        // trails the shoulder on each stroke, with a quiet forked tail.
        float drive=smoothstep(-.92,-.12,cos(t*(2.3+.27*cos(phase))+phase));
        float arm=.14+.055*sin(4.7*t+phase)+drive*(.74*sin(beat)-.18);
        float hand=arm+.08+drive*.51*sin(beat-.94);
        vec3 p=position;
        ${local?`
          float fold=(1.-flight)*wing;
          p.x-=fold*max(0.,abs(p.z)-.09)*.58;
          p.z*=1.-fold*.86;
          arm=flight*(.81*sin(t*31.+phase)-.06);
          hand=arm+.52*flight*sin(t*31.+phase-.94);
        `:''}
        float u=wing*max(0.,abs(p.z)-.094),a=min(.405,u),b=u-a;
        p.z+=sign(p.z)*(a*(cos(arm)-1.)+b*(cos(hand)-1.));
        p.y+=a*sin(arm)+b*sin(hand);
        point=(instanceMatrix*vec4(p,1.)).xyz;
        vec4 v=modelViewMatrix*vec4(point,1.);
        dst=length(v.xyz);
        gl_Position=projectionMatrix*v;
        tint=color;
      }`,
    fragmentShader:air+`
      varying vec3 tint,point;
      varying float dst;
      void main(){
        vec3 normal=normalize(cross(dFdx(point),dFdy(point)));
        float light=clamp(dot(normal,sunDir),0.,1.);
        gl_FragColor=vec4(aerial(tint*(.41+1.49*light),dst,point.y),1.);
      }`
  }),count)
  if(local)body.geometry.setAttribute('flight',new T.InstancedBufferAttribute(new Float32Array(count),1))
  body.frustumCulled=false
  return body
}

export function martins(world,shared){
  const r=seed(2309),birds=[]
  for(const [index,points] of flights.entries()){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),true)
    const n=[12,9,7,11,9][index],period=curve.getLength()/(index===3?13.5:16.5)
    for(let i=0;i<n;i++)birds.push({curve,period,phase:[.012,.077,.99,.046,.11][index]-i*.008-.003*r(),
      side:(r()-.5)*15,dy:r()*10-5,scale:(.886+r()*.57)*(index===3?.83:1.18),offset:tau*r()})
  }
  const body=flock(shared,birds.length)
  body.name='House martins • arch, island and lake thermals'
  world.add(body)
  const origin=new T.Vector3(),forward=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),axis=new T.Vector3(0,1,0)
  const pose=new T.Matrix4(),roll=new T.Matrix4(),scale=new T.Vector3()
  const wrap=x=>x-Math.floor(x)
  return time=>{
    body.material.uniforms.flightTime.value=time
    body.visible=shared.daylight.value>.015
    if(!body.visible)return
    const size=T.MathUtils.smoothstep(shared.daylight.value,.015,.33)
    birds.forEach(({curve,period,phase,side:w,dy,scale:s,offset},i)=>{
      const u=wrap(phase+time/period)
      curve.getPointAt(u,origin)
      curve.getPointAt(wrap(u+.002),forward).sub(origin).normalize()
      side.crossVectors(forward,axis).normalize()
      up.crossVectors(side,forward)
      const flutter=.421*time+offset
      origin.addScaledVector(side,w+sin(flutter)*2.45)
      origin.y+=dy+2.79*sin(flutter*.76)
      const bank=curve.getPointAt(wrap(u+.015),axis).sub(origin).dot(side)*.025
      axis.set(0,1,0)
      pose.makeBasis(forward,up,side).multiply(roll.makeRotationX(bank+.152*sin(flutter)))
      pose.setPosition(origin).scale(scale.setScalar(s*size))
      body.setMatrixAt(i,pose)
    })
    body.instanceMatrix.needsUpdate=true
  }
}
