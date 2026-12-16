// Plan view in the upper storey's frame. The notch skirts the standard on
// the port wall, the clipped corners give the davits room below the deck.
export const wicket={x:-1.19,r:.479,rise:1.93}
export const appleBed={x:-2.38,z:-5.314,r:.94}
export const appleDeck=[
  [-4.535,-4.468],[-3.854,-4.468],[-3.854,-3.638],[-.467,-3.638],
  [-.467,-6.946],[-.945,-7.435],[-4.057,-7.435],[-4.535,-6.946]
]
export const crutch=[-4.367,-6.492]

export function onOrchard(x,z){
  const [left,notch,,right,,outer]=appleDeck
  // Above the threshold the side columns and the wall sill narrow the lane.
  if(z> -4.08)return Math.abs(x-wicket.x)<wicket.r-.177
  if(x<left[0]+.226||x>right[0]-.226||z<outer[1]+.377)return false
  if(x<notch[0]+.22&&z>notch[1]-.22)return false
  if(Math.abs(x+2.501)-z>8.53)return false
  return Math.hypot(x-appleBed.x,z-appleBed.z)>appleBed.r+.155&&
    Math.hypot(x-crutch[0],z-crutch[1])>.341
}
