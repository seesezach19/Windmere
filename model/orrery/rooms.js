import {libraryWall} from './library-wall.js'
import {group,bench,surfaceNormals,m,pi,tau,half,cos,sin} from '../../keep/studio.js'
import {wingRooms} from '../../keep/high-plan.js'
import {cloudSuites} from '../../keep/cloud-suites.js'
import {salon} from '../../keep/grand-piano.js'
import {owlery} from '../../keep/owlery.js'
import {instruments,livingMap} from '../../keep/high-rooms.js'
import {lagoon,lapis,runner,rose} from './runners.js'
import {carpet} from '../../keep/loom.js'
import {library,writingDesk} from '../../keep/library.js'
import {walnut} from '../../keep/timber.js'
import {foil,fabric,flat} from '../../keep/enamel.js'
import {decorate} from '../layout-study/objects.js'
import {bed} from './flora.js'
import {windowFlowers} from '../../keep/house-plants.js'
import {roofCherry} from './roof-cherry.js'
import {block,c,d,e,f,g,k,l,r,porch} from './plan.js'
import {sunsetPorch} from '../../keep/porch.js'
import {porchFurniture,upperY} from '../../keep/plan.js'
import {carve,opening} from '../../keep/apertures.js'
import {wall,light,sides,rand,rug,navy,wine,pine,libraryX} from './joinery.js'
import {facet} from './craft.js'
import {pot,casework,skyDome} from './hall.js'
import {furnishedWings} from './furnished-wings.js'
import {curiosityVault} from './curiosity-vault.js'

export function wings(root,front,roof,tick,design){
  const original={c,d,e,f,g,k,l,r,offset:0}
  const east=design?.east??original
  const b=bench(group(root,'Daylit galleries')),face=bench(front),top=bench(roof)
  function suite(id,x,y,z,s){
    const q=group(root,id,x,y,z)
    q.scale.setScalar(s)
    if(id==='maproom'){
      // This library opens into the aisle. Never build the old chamber's
      // end-wall ornaments, whose dial caps extended into the room.
      const locate=livingMap(q,false)
      tick.push(t=>locate(t,design?.station?.()))
    }else tick.push(id==='owlery'?owlery(q):['music','bath'].includes(id)?cloudSuites(id,q):instruments(id,q))
    for(const [u,v,w,d,A] of wingRooms.find(o=>o.id===id).furniture)block(x+u*s,y,z+v*s,w*s,d*s,A)
  }
  const props=new Map()
  function prop(id,x,y,z,w,D){
    if(id==='tree'){
      tick.push(roofCherry(root,x,y,z))
      block(x,y,z,3.21,3.21)
      return
    }
    if(!props.has(y))props.set(y,bench(group(root,y>=r?'Roof planters':'Fittings',0,y,0)))
    const q=props.get(y)
    q.local()
    if(id==='planter'){
      q.box(m.ash,x,.271,z,w,.54,D)
      q.box(pine,x,.47,z,w+.08,.14,D+.08)
      q.box(m.brass,x,.58,z,w+.14,.061,D+.14)
      q.box(m.ebony,x,.614,z,w-.1,.06,D-.1)
      if(y>=r)bed(q,x,.64,z,w*.87,D*.77,.68,Math.ceil(36*w))
      else{
        q.box(pine,x,.066,z,w+.056,.08,D+.056)
        q.box(m.brass,x,.123,z,w+.035,.038,D+.035)
        for(const s of sides)for(let i=1;i<w/.32;i++)
          q.box(m.brass,x-w/2+i*w/Math.ceil(w/.32),.27,z+s*D*.5,.014,.27,.024)
        windowFlowers(q,x,.642,z,w-.125,D-.125,.68)
      }
    }else decorate(q,{x,z,w,d:D,type:id,r:{}},{},{},rand)
    block(x,y,z,w,D,0,id==='planter'?1.3:2)
  }
  function desk(x,y,z,angle=0){
    const furniture=group(root,'Illuminated manuscript',x,y,z,angle+half)
    furniture.scale.setScalar(2)
    const station=bench(group(furniture,'Writing desk',-3.806,0,-1.192))
    writingDesk(station,rand)
    station.end()
    block(x,y,z,2.88,1.4,angle)
  }
  // Ground floor reading room and the collector's cabinet.
  for(const [x,X,Z] of [[-19,-6,-3],[10,21,-4]]){
    if(x<0){
      // A flared library bay. The floor follows the narrower sill. Recut
      // the front and rear windows to fit between the curved side ribs.
      for(const [v,facade] of [[7,front],[Z,root],[null,root]]){
        // A post with vertices only at its two ends remained a chord.
        // Sample the full profile so each brass transom meets the jamb.
        const side=group(facade,'Library • flared wall'),q=bench(side,{boxStep:.36})
        if(v===null)wall(q,x,Z,x,7,0,c-.31,3,'wood',1)
        else wall(q,x,v,X,v,0,c-.31,3,'wood')
        for(const i of [1,2]){
          const u=v===null?x:x+i*(X-x)/3,z=v??Z+i*(7-Z)/3
          q.rod(m.brass,[u,2.98,z],v===null?[u-.38,2.87,z]:[u,2.87,z+.38],.053)
        }
        q.end()
        for(const mesh of side.children){
          const pos=mesh.geometry.attributes.position
          for(let i=0;i<pos.count;i++){
            pos.setX(i,libraryX(pos.getX(i),pos.getY(i)))
          }
          surfaceNormals(mesh.geometry)
        }
      }
    }else{
      wall(b,x,Z,X,Z,0,c-.31,3,'stone')
      if(design?.loft)design.loft(face,x,X,c-.31)
      else wall(face,x,7,X,7,0,c-.31,3,'wood')
      wall(b,X,Z,X,7,0,c-.31,2,'stone')
    }
    top.box(m.ebony,(x+X)/2,8.07,6.56,X-x,.29,1.24)
    for(let z=Z;z<7;z+=2.4)b.box(walnut,(x+X)/2,7.85,z,X-x,.47,.29)
  }
  for(const x of [-13.31,-10.46])casework(b,x,0,-2.64,2.79,15)
  // Reuse the library fireplace and its burning logs.
  // Mount it in a masonry breast between the bookcase and the door jamb.
  const saved=group(root,'Mantel assembly')
  tick.push(library(saved))
  const hearth=saved.getObjectByName('Carved chimneypiece')
  saved.clear()
  saved.add(hearth)
  saved.scale.set(2.09,1.93,1.64)
  saved.rotation.y=pi
  saved.position.set(-7.61+1.41*2.09,.004,-2.25+2.706*1.64)
  b.box(m.ash,-7.61,2.18,-2.72,2.72,4.36,.48)
  for(let i=0;i<4;i++)b.box(i%2?m.brass:walnut,-7.61,3.64+.079*i,-2.425,2.69,.084,.52+.04*i)
  casework(b,-7.61,3.958,-2.64,2.79,6)
  block(-7.61,0,-2.25,2.66,1.25)
  libraryWall(b)
  block(-10.49,0,-2.56,8.62,.72)
  for(const z of [-1.09,5.13]){
    casework(b,-14.5,0,z,3,7,half)
    block(-14.5,0,z,.74,3.04)
  }
  const {x:px,z:pz,sx,sy,sz}=porch
  const porchRoot=group(root,'Library loggia',px,-upperY*sy,pz)
  porchRoot.scale.set(sx,sy,sz)
  sunsetPorch(porchRoot,design?.cover)
  // The new carrying arches replace the old vertical struts below the floor.
  carve(porchRoot,[opening(-18,0,0,upperY-.34,-8,8)])
  for(const [x,z,w,d,A] of porchFurniture)block(px+x*sx,0,pz+z*sz,w*sx,d*sz,A)
  b.box(walnut,-14.98,-.053,2,.76,.116,3.09)
  for(const u of [-15.27,-14.69])b.box(m.brass,u,.013,2,.062,.022,3.1)
  suite('maproom',-10.68,0,.91,1.35)
  rug(b,lagoon,-10.68,0,.96,4.56,4.05)
  desk(-12.39,0,5.88,pi)
  for(const x of [-12.9,-8.44]){
    b.drum(m.brass,x,5.96,1.86,.027,4.05)
    b.ring(walnut,x,3.81,1.86,.687,.079,flat)
    for(let j=0;j<5;j++){
      const A=j*tau/5,u=x+.69*cos(A),v=1.86+.69*sin(A)
      light(b,u,4.12,v,.92)
      b.rod(m.brass,[u,3.79,v],[x,4.97,1.86],.022)
    }
  }
  tick.push(curiosityVault(group(root,'vault')))
  casework(b,14.78,0,-3.59,6,14)
  block(14.78,0,-3.55,6,.79)
  // Rust slipware by the library fireplace, ivory and violet in the vault.
  for(const [x,z,glaze] of [[-9.2,6.2,1],[19.73,4.18,2]]){
    pot(b,x,0,z,.52,glaze)
    block(x,0,z,1,1)
  }

  // Two wings rise around open wells. A player on the top gallery
  // looks across the void at the same instruments they walked past.
  for(const west of [true,false]){
    const x=west?-19:10,X=west?-6:22.5,U=west?X:x,V=west?x:X,M=(x+X)/2
    const {c,d,e,f,g,k,offset}=west?original:east
    const height=24.61+offset-c
    const works=!west&&design?.glassworks
    if(west&&design?.stage)design.stage(b,x,X,c,height)
    else if(works)works(root,b,top,tick,c,c+height)
    else wall(b,x,-14,X,-14,c,height,3)
    if(!(west&&design?.stage)){
      wall(b,U,-14,U,-11,c,4,1,'wood',0)
      wall(b,U,-14,U,-11,c+4,height-4,1)
      wall(b,U,-11,U,-1.65,c,height,2)
    }
    wall(b,U,-1.65,U,6,c,k-c,2)
    wall(b,V,-5,V,-2,c,height,1)
    if(west)wall(b,V,-14,V,-5,c,height,2)
    else{
      wall(b,V,-14,V,-12,c,6.2,1)
      wall(b,V,-12,V,-9,c,6.2,1,'wood',0)
      wall(b,V,-9,V,-5,c,6.2,1)
      wall(b,V,-14,V,-5,c+6.2,height-6.2,2)
    }
    // The lower window heads bear against the underside of the landing.
    // Running them to floor level exposed a post cap through the threshold.
    wall(b,V,-2,V,6,c,e-c-.354,2)
    wall(b,V,-2,V,.5,e,k-e,1)
    wall(b,V,.5,V,4.35,e,k-e,1,'wood',0)
    wall(b,V,4.35,V,6,e,k-e,1)
    const sillZ=(.5+4.35)/2
    b.box(walnut,V,e-.027,sillZ,.57,.078,3.09)
    b.box(m.brass,V,e+.013,sillZ,.215,.014,3.05)
    for(const s of sides)b.box(foil,V+s*.126,e+.013,sillZ,.012,.013,3.05)
    // Preserve a generous clear opening into both projecting rooms.
    // Window heads are continuous across the floors on the windmill side.
    for(const z of [-14,-11,-5.65,-1.65,6]){
      for(const xx of [x,X]){
        if(west&&design?.stage&&xx===U&&z===-5.65)continue
        b.box(walnut,xx,c+height/2,z,.48,height,.48)
        for(const h of [c,d,e,f,g,k]){
          b.box(m.oak,xx,h,z,.66,.36,.66)
          b.box(m.gold,xx,h+.158,z,.74,.06,.74)
        }
      }
    }
    for(const z of [-13.54,-10.68,-5.62,-3.65]){
      if(works&&z===-13.54)continue
      b.box(walnut,M,24.32+offset,z,X-x,.42,.36)
      for(const j of sides){
        const xx=M+j*((X-x)/2-.32)
        b.line(m.oak,[[xx,21.8+offset,z],[xx-j*.62,23.42+offset,z],[xx-j*2.67,24.29+offset,z]],.205)
      }
    }
    top.box(pine,M,24.75+offset,-7.85,X-x+.26,.36,12.31)
    for(const z of [-12,-6.8]){
      const Z=west?z:z+.64
      // Seat the suspension on the beam, ceiling or lip of the kiln landing.
      // The kiln light falls just outside the deck, on a short corbel.
      const kilnDrop=works&&z===-12
      const mount=kilnDrop?23.43:west&&z===-6.8?24.11:24.57+offset
      if(kilnDrop){
        b.box(walnut,M+.188,mount+.061,Z,.777,.128,.37)
        b.box(m.gold,M+.188,mount+.019,Z,.78,.026,.373)
      }
      b.drum(walnut,M,mount-.049,Z,.149,.11,kilnDrop?.186:.317,16)
      b.drum(foil,M,mount-.103,Z,.176,.041,.177,16)
      b.drum(m.brass,M,mount-.159,Z,.064,.093,.121,12)
      b.rod(m.brass,[M,mount-.167,Z],[M,15.78+offset,Z],.044)
      b.ring(m.brass,M,15.61+offset,Z,1.32,.082,flat)
      for(let i=0;i<7;i++){
        const A=tau*i/7,u=M+1.32*sin(A),v=Z+1.32*cos(A)
        b.rod(m.brass,[u,15.6+offset,v],[M,17.36+offset,Z],.02)
        light(b,u,15.99+offset,v,.9)
      }
    }
    const mid=west?-8.05:12.05
    top.box(walnut,M,21.75+offset,2.175,X-x,.36,7.65)
    // Upper stair emerges from the open well, behind the bridge landing.
    const split=west?-10.35:14.35
    wall(b,Math.min(U,split),-1.65,Math.max(U,split),-1.65,k,4.4,1,'wood',0)
    wall(b,Math.min(V,split),-1.65,Math.max(V,split),-1.65,k,4.4,2)
    for(const [xx,zz,h] of [[mid-1.26,5.06,d],[west?-18:21.4,5.09,e],[west?-18:21.5,works?-6.71:-10.47,f],[mid-1,-10.48,g]]){
      pot(b,xx,h,zz,.4);block(xx,h,zz,.87,.87)
    }
    prop('globe',mid,g,-10.04,1.48,1.44)
    if(!works)prop('desk',west?-16.69:20.05,f,-10.8,2.28,.8)
    for(const h of [d,e,g])rug(b,west?carpet:lapis,h===e?west?-16.61:20.38:mid,h,h===g?-8:2.37,2.94,3.3)
    // The alcoves beneath the first flights are enclosed cabinetry.
    b.box(walnut,mid,(c+d)/2,2.16,3.94,d-c-.3,7.58)
    casework(b,mid+(west?-1.98:1.98),c,2.28,6.51,4,west?-half:half)
  }
  suite('music',salon.x,c,salon.z,salon.scale)
  // Tall service cupboards and painted spandrels visually carry the landings.
  for(const [x,y,z] of [[-16.62,e,5.61],[20.43,east.e,5.61],[-16.57,f,-11.29]]){
    const c=x>0?east.c:original.c,drop=y-c
    b.box(walnut,x,c+drop/2,z,3.71,drop-.32,.61)
    for(const j of sides){
      b.box(m.oak,x+j*1.68,c+drop/2,z, .26,drop,.93)
      b.box(m.brass,x+j*1.68,y-.48,z,.36,.117,1.04)
    }
    b.local(x,c,z,z>0?pi:0)
    fabric(b,0,drop-.39,.43,2.15,drop-1,navy)
    b.local()
    block(x,c,z,3.74,1,0,drop-.32)
  }
  suite('alchemy',16.17,east.c,-8.19,1.43)
  const organX=design?.organ?.x??-12.55
  for(let i=-11;i<=11;i++){
    const x=organX+i*.335,H=4.6+3.56*(.54+.46*cos(i*.57))
    b.drum(i%3?m.brass:m.copper,x,c+.4+H/2,-13.45,.139,H,.139,10)
    for(const h of [.44,1,H-.19,H+.36])b.drum(foil,x,c+h,-13.45,.166,.086,.166,10)
    b.box(m.ebony,x,c+1.43,-13.31,.146,.23,.016)
  }
  for(const j of sides)fabric(b,organX+j*(design?.organ?3.93:4.62),19,-13.23,1.23,6.21,wine)
  for(const x of [10.84,13.07])prop('planter',x,east.d,-.25,1.08,1.44)
  // Outboard rooms share the same floor as the adjoining landing.
  for(const [x,X,z,Z,h,H] of [[-27,-19,-2,6,e,6.44],[22.5,31,-3,6,east.e,6.44],[22.5,32,-14,-5,east.c,5.76]]){
    const U=x<0?x:X,M=(x+X)/2,V=(z+Z)/2
    if(x<0){
      wall(b,U,z,U,Z,h,H,3)
      wall(b,x,z,X,z,h,H,2)
      top.box(walnut,M,h+H,V,X-x+.21,.25,Z-z+.21)
    }
    for(const j of sides){
      const u=U+(U<0?.49:-.49),v=V+j*2
      light(b,u,h+2.12,v,1.4)
      b.rod(m.brass,[u,h+2.5,v],[u,h+(x<0?H:X===31?5.38:5.67),v],.018)
    }
  }
  suite('owlery',-23,e,2,1.63)
  suite('bridge',26.66,east.e,1.46,1.78)
  rug(b,lapis,26.79,east.e,1.4,4.78,6.42)
  prop('globe',24.16,east.e,-1.38,1.67,1.62)
  rug(b,carpet,-22.77,e,2.23,4.46,3.83)
  rug(b,lagoon,16.17,east.c,-8.19,4.59,3.34)
  // The east corner already has a fern and its footprint in the bath suite.
  pot(b,24.05,east.c,-12.69,.59)
  block(24.05,east.c,-12.69,1.21,1.21)
  suite('bath',27.31,east.c,-9.41,1.89)
  // Upper glass crossing, flower beds and open viewing terrace.
  if(design?.crossing)design.crossing(b,face,top,prop)
  else {
    for(const xx of [-6,10]){
      wall(b,xx,-1.65,xx,.38,k,r-k,1)
      wall(b,xx,.38,xx,4.04,k,r-k,1,'wood',0)
      wall(b,xx,4.04,xx,6,k,r-k,1)
    }
    facet(face,[-6,6],[10,6],k,r-k,8)
    wall(b,-6,-1.65,10,-1.65,k,r-k,6)
    for(let x=-5.9;x<10.5;x+=2.65){
      b.line(walnut,[[x,k,-1.53],[x,k+3,-1.53],[x,r-.73,-.14],[x,r-.73,4.15],[x,k+3,5.83],[x,k,5.83]],.101)
      light(b,x,r-1.04,2.21,.98)
      b.drum(m.brass,x,r-.66,2.21,.03,.53)
      for(const z of [-.93,5.35])pot(b,x,k,z,.38)
    }
    rug(b,runner,2,k,2.16,14.7,2.61)
    for(const x of [-2.45,2.04,6.52]){
      prop('planter',x,k,-.64,3.16,1.39)
    }
  }
  // Rose Gallery continues out over the organ loft. The garden stairs
  // occupy the back of this room, leaving the glass frontage unobstructed.
  wall(b,-19,-1.65,-19,6,k,6.96,2)
  wall(b,-19,-1.65,-6,-1.65,r,2.66,3)
  wall(b,-6,-1.65,-6,2.5,r,2.68,1)
  wall(b,-6,2.5,-6,6,r,2.68,1,'wood',0)
  for(const u of [-17.57,-14.56,-11.55]){
    casework(b,u,k,6.07,2.8,3)
    block(u,k,6.19,2.81,.63,0,1.86)
  }
  // Behind glass, the book-lined tower continues past the reading landing.
  casework(b,-18.66,k,7.46,2.38,11,half)
  block(-18.61,k,7.46,.78,2.46)
  rug(b,rose,-12.64,k,7.48,10.34,1.85)
  prop('still',-18.27,l,2,1,2)
  for(const x of [-17.99,-14.94])pot(b,x,l,5.26,.44)
  if(!design?.crossing){
    prop('tree',2.1,r,.39)
    for(const x of [-4.8,-1.7,5.8,8.77])prop('planter',x,r,-.75,2.15,.99)
  }
  roomOfStars()
  function roomOfStars(){
    const {k,r}=east
    wall(b,22.5,-1.65,22.5,6,k,4.4,2)
    wall(face,10,6,14.67,6,k,4.4,1,'wood',0)
    wall(face,14.67,6,17.83,6,k,4.4,1)
    wall(face,17.83,6,22.5,6,k,4.4,1,'wood',0)
    for(const x of [10.59,21.93]){
      pot(b,x,k,5.36,.41)
      block(x,k,5.36,.8,.8)
    }
    const x=14.92,z=2.17,R=3.72
    for(const i of sides)for(const j of sides){
      const points=[[x+(i>0?7.81:5.09)*i,z],[x+(i>0?7.81:5.09)*i,z+4.01*j],[x,z+4.01*j],...Array.from({length:15},(_,n)=>[x+R*i*sin(n*pi/28),z+R*j*cos(n*pi/28)])]
      top.solid(walnut,points,.19,0,r+.1,0,flat)
    }
    skyDome(top,x,r,z,R,2.98,16)
    b.ring(m.gold,x,k+.027,z,3.36,.03,flat,55)
    for(let i=0;i<12;i++)b.drum(m.brass,x+3.33*cos(i*pi/6),k+.036,z+3.33*sin(i*pi/6),.091,.035)
  }
  for(const v of props.values())v.end()
  b.end();face.end();top.end()
  furnishedWings(root,tick,design)
}

