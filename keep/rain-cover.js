import * as T from 'three'

// Metres in the suspended house frame. Store the first surface encountered
// from above, so the courtyard, terraces and roof garden can still get wet.
export const rainBounds=new T.Vector4(-30,-26,64,40)
export function bakeRainCover(geometry){
  const {x:left,y:back,z:spanX,w:spanZ}=rainBounds
  const scale=8,width=spanX*scale,depth=spanZ*scale
  const height=new Float32Array(width*depth)
  const p=geometry.attributes.position.array,index=geometry.index.array
  for(let i=0;i<index.length;i+=3){
    const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
    const x=(p[a]-left)*scale-.5,z=(p[a+2]-back)*scale-.5
    const bx=(p[b]-p[a])*scale,bz=(p[b+2]-p[a+2])*scale
    const cx=(p[c]-p[a])*scale,cz=(p[c+2]-p[a+2])*scale
    const det=bx*cz-bz*cx
    if(Math.abs(det)<1e-5)continue
    const x0=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),x1=Math.min(width-1,x+Math.max(0,bx,cx))
    const z0=Math.max(0,Math.ceil(z+Math.min(0,bz,cz))),z1=Math.min(depth-1,z+Math.max(0,bz,cz))
    for(let row=z0;row<=z1;row++)for(let col=x0;col<=x1;col++){
      const u=((col-x)*cz-(row-z)*cx)/det,v=((row-z)*bx-(col-x)*bz)/det
      if(u<-.00001||v<-.00001||u+v>1.00001)continue
      const k=row*width+col
      height[k]=Math.max(height[k],p[a+1]+u*(p[b+1]-p[a+1])+v*(p[c+1]-p[a+1]))
    }
  }
  // Close seams at hips and eaves and allow for the sideways reach of
  // a wind-blown streak. Two one-dimensional max filters give a 5x5 pad.
  const pad=new Float32Array(height.length)
  for(let i=2;i<height.length-2;i++)
    pad[i]=Math.max(height[i-2],height[i-1],height[i],height[i+1],height[i+2])
  for(let i=2*width;i<pad.length-2*width;i++)
    height[i]=Math.max(pad[i-2*width],pad[i-width],pad[i],pad[i+width],pad[i+2*width])
  const map=new T.DataTexture(height,width,depth,T.RedFormat,T.FloatType)
  map.needsUpdate=true
  return map
}
