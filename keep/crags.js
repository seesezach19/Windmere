import * as T from 'three'
import {seed,tau} from './studio.js'
import {air,field} from './shore.js'
import {outcrops} from './outcrops.js'
import {stoneTexture,geology} from './geology.js'
import {stoneBridge} from './stonebridge.js'
import {mossColour} from './arch-moss.js'
import {hangingIsland} from './hanging-island.js'
import {escarpment} from './escarpment.js'
import {halos} from './fireflies.js'
import {frame,outlines,grade} from './circuit.js'
const {sin,cos,max,min,abs,PI}=Math

// Styles are encoded per vertex, so the ridge, buildings and hundreds of
// individual columnar joints can be rendered together in each district.
const chalk=-2,basalt=-1,cliff=0,ivory=1,gold=2,brass=3,turf=4,slate=5,lamp=6,ivy=7,deck=10
function masonry(shared,sun){
  const sky=shared.rockSky?.value?.image
  return new T.ShaderMaterial({
    defines:sky?{ROCK_SKY:1,CUBEUV_MAX_MIP:Math.log2(sky.height/4).toFixed(1),
      CUBEUV_TEXEL_WIDTH:1/sky.width,CUBEUV_TEXEL_HEIGHT:1/sky.height}:{},
    uniforms:{...shared,limestone:{value:stoneTexture()},lightMatrix:{value:sun?.shadow.matrix},depths:{value:null}},side:T.DoubleSide,
    vertexShader:`
      attribute vec2 style;
      attribute float sway;
      attribute vec2 mossBed;
      varying vec2 growth;
      uniform vec4 weather;
      varying vec2 finish,paving;
      varying vec3 p,local,soft,toEye;
      void main(){
        p=position;finish=style;soft=normal;paving=uv;
        growth=mossBed;
        vec3 bent=p;
        if(sway>0.){
          float gust=sin(dot(p.xz,vec2(.084,.038))-weather.w*1.34);
          float wave=sin(weather.w*2.61+p.y*.47+dot(p.xz,vec2(.13,-.07)));
          bent.xz+=sway*(.17+weather.x)*(vec2(1.,.4)*(1.17+.63*gust)+vec2(.34,.44)*wave);
        }
        local=(modelMatrix*vec4(bent,1.)).xyz;
        toEye=(cameraPosition-local)*mat3(modelMatrix);
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(bent,1.));
      }`,
    fragmentShader:air+geology+mossColour+`
      varying vec2 growth;
      varying vec3 p,local,soft,toEye;
      varying vec2 finish,paving;
      #include <packing>
      uniform mat4 lightMatrix;
      uniform sampler2D depths,groundGrass,riverBed;
      uniform float time;
      #ifdef ROCK_SKY
        // PMREM is captured in survey coordinates once per light preset.
        #define ENVMAP_TYPE_CUBE_UV
        #include <cube_uv_reflection_fragment>
        uniform sampler2D rockSky;
      #endif
      vec3 limestoneLight(vec3 base,vec3 n,vec3 eye,float light,float wet,float rough,float access){
        float nv=max(0.,dot(n,eye));
        vec3 h=normalize(sunDir+eye);
        float nh=max(0.,dot(n,h)),vh=max(0.,dot(eye,h)),nl=max(0.,dot(n,sunDir));
        // GGX dielectric highlight with Schlick Fresnel and visibility.
        float a2=rough*rough*rough*rough,d=1.+(a2-1.)*nh*nh;
        float distribution=a2/(3.14159*d*d);
        float F=.04+.96*pow(1.-vh,5.);
        float k=.125*(rough+1.)*(rough+1.);
        float vis=.25/(mix(nv,1.,k)*mix(nl,1.,k));
        float envF=.04+(.96-rough*.68)*pow(1.-nv,5.);
        vec3 spec=vec3(1.22,1.1,.905)*min(1.75,distribution*F*vis*light*2.9);
        #ifdef ROCK_SKY
          vec3 ray=reflect(-eye,n);
          vec3 sky=textureCubeUV(rockSky,ray,rough).rgb;
          spec+=sky*envF*access*(.86-.54*weather.y);
        #endif
        return base*mix(vec3(1.),vec3(.48,.54,.58),wet)*(1.-envF*.5)+spec;
      }
      void main(){
        if(mirrorPass&&p.y<0.)discard;
        vec3 dx=dFdx(p),dy=dFdy(p);
        vec3 face=normalize(cross(dx,dy));
        // Filter the etched edges in metres per pixel. At the far side
        // of the lake, one pixel can span several ledges of Veil Falls.
        float footprint=max(length(dx),length(dy));
        float distant=smoothstep(.17,1.45,footprint);
        vec3 n=face;
        float s=finish.x;
        bool basalt=abs(s+1.)<.5;
        bool chalk=s< -1.5;
        if(s<.5||abs(s-4.)<.5){
          vec3 smoothN=dot(face,soft)<0.?-soft:soft;
          float facet=(basalt||chalk) ? .84 : .54;
          n=normalize(mix(smoothN,face,facet*(1.-.62*distant)));
        }
        float dist=length(toEye);
        vec2 uv=p.xz+p.y*vec2(.32,-.76);
        vec3 strata=texture2D(grain,uv*.016).rgb;
        vec3 details=texture2D(grain,uv*.157).rgb;
        vec3 cuts=texture2D(grain,(p.xz+vec2(.16,-.069)*p.y)*.032).rgb;
        vec3 macroN=n;
        vec3 eye=normalize(toEye);
        float facing=max(0.,dot(eye,macroN));
        vec2 rock=vec2(.54,.5);
        vec3 mineral=vec3(1.);
        float relief=1.-smoothstep(140.,710.,dist);
        float bedrock=p.y+.094*p.x-.037*p.z+3.8*sin(.036*p.x+.021*p.z)
          +1.7*sin((p.x+.27*p.z-.124*p.y)*.098);
        float bedding=bedrock+(strata.r-.5)*3.1+(details.r-.5)*.31;
        if(chalk){
          float a=p.x+.23*p.z+.37*p.y;
          bedding=p.y-.65*p.x+.115*p.z+2.2*sin(.037*p.x-.013*p.z)+.75*sin(a*.108)
            +1.37*(strata.r-.5)+.35*(details.g-.5);
        }
        if(s<.5){
          // Preserve the tilted beds of the arch. Beneath the
          // gardens the cooling fractures run vertically down each flute.
          vec3 q=vec3(p.x,bedding*2.67,p.z)+vec3(cuts.r,0.,strata.g)*.88;
          if(chalk)q=vec3(p.x*1.54+.6*p.y,bedding*3.31,p.z*1.33+.38*p.x)+cuts*2.15;
          if(basalt)q=vec3(p.x*2.7,p.y*.61,p.z*2.7);
          vec2 seams=layeredRelief(q,n,.0106,(.18+.56*relief)*(basalt?.61:1.),dist);
          rock=mix(rock,seams,.27+.59*relief);
          if(!mirrorPass&&dist<443.){
            float fade=1.-smoothstep(104.,443.,dist);
            vec3 uvw=basalt?p*vec3(.084,.058,.084):vec3(p.x,bedding,p.z)*vec3(.074,.114,.074);
            if(chalk)uvw=vec3(.78*p.x+.47*p.y,bedding,p.z-.32*p.x)*vec3(.094,.127,.103)+.034*strata;
            mineral=mix(mineral,stoneScan(uvw,n,basalt,.71*fade),(basalt?.68:chalk?.38:.42)*fade);
          }
        }
        if(chalk)n=normalize(mix(macroN,n,.58));
        float sun=clamp(dot(n,sunDir)+.187*(details.r-.5),0.,1.);
        if(s<.5)sun=cavitySun(sun,rock.x);
        if(!mirrorPass&&abs(local.y)<2. && dot(local.xz,local.xz)<1520.){
          vec3 sc=(lightMatrix*vec4(local,1.)).xyz;
          if(all(lessThan(abs(sc-.5),vec3(.499)))){
            sun*=1.-.955*step(unpackRGBAToDepth(texture2D(depths,sc.xy)),sc.z-.00054);
          }
        }
        float shadow=cloudShade(p)*ridgeSun(p,macroN);
        vec3 tint=localFill(p,macroN)+sun*shadow*vec3(1.22,1.10,.905);
        float moss=0.;
        vec3 green=mix(vec3(.014,.081,.034),vec3(.323,.46,.065),strata.r*1.22);
        float joint=smoothstep(.26,.54,.64*cuts.g+.41*cuts.r);
        vec3 stone=mix(vec3(.207,.219,.244),vec3(.518,.46,.394),.26*joint+.54*strata.x+.16*details.r);
        float phase=.176*bedding+(cuts.r-.5)*.54;
        float seam=sin(phase)*sign(cos(phase));
        float blur=min(.6,.5*fwidth(phase));
        float crack=(1.-smoothstep(.018-blur,.163+blur,abs(seam)))*(.163/(.163+blur));
        float amber=sin(bedding*.31+strata.r*4.)*.5+.5;
        if(chalk){
          float layer=.32*joint+.51*strata.x+.17*amber;
          stone=mix(vec3(.253,.251,.249),vec3(.851,.787,.641),layer);
          // A soft bed erodes inward below a projecting band. The lit
          // upper lip follows the same sediment seam as the shadow.
          float lip=(1.-smoothstep(.011-blur,.161+blur,abs(seam-.158)))*(.161/(.161+blur));
          float exposure=.51+.49*smoothstep(.21,.69,cuts.g);
          float erosion=exposure*(.27+.73*relief);
          stone*=1.+erosion*(lip*.21-.39*crack-.43*(1.-smoothstep(.16,.49,rock.x)));
        }
        if(basalt){
          float flute=texture2D(grain,vec2(dot(p.xz,vec2(.77,-.53)),p.y*.083)*.068).r;
          stone=mix(vec3(.098,.122,.157),vec3(.335,.384,.431),flute*.63+strata.r*.37);
          stone*=.62+.42*smoothstep(56.,139.,p.y);
        }else{
          stone*=mix(vec3(.904,.951,1.034),vec3(1.07,1.03,.96),amber)*(1.-.23*crack*relief);
        }
        if(s<.5){
          // Fallen lichen marks fractured edges. Long dark stains below the
          // green patches follow the drainage rather than the bedding.
          vec2 drips=texture2D(grain,vec2(dot(p.xz,vec2(.67,.83)),p.y*.119)*.036).rg;
          float streak=smoothstep(.5,.71,.37*drips.r+.16*drips.g+.38*strata.x+.15*details.g);
          float seep=streak*smoothstep(-.51,.17,macroN.y);
          stone*=mix(vec3(1.),chalk?vec3(.76,.623,.476):vec3(.468,.566,.573),seep);
          float lichen=smoothstep(.62,.77,.53*rock.y+.26*strata.g+.25*details.r);
          stone=mix(stone,vec3(.648,.564,.272),.57*lichen);
          if(chalk){
            float iron=smoothstep(.52,.71,.41*details.r+.47*strata.g+.29*rock.y);
            stone*=mix(vec3(.78,.81,.88),vec3(1.07,.97,.81),iron);
            mineral*=mix(vec3(.78,.8,.82),vec3(1.08,1.054,.99),smoothstep(.31,.7,strata.x+.23*(details.r-.5)));
          }
          if(growth.x>.12){
            // Follow the same colonies as the cushions, with finer lobes
            // in the cracks and bare tips on projecting shards.
            vec3 bedN=normalize(mix(macroN,soft,.76));
            vec4 patchGrain=vec4(strata,.3);
            float detail=1.-smoothstep(184.,386.,dist);
            if(detail>0.)patchGrain=mix(patchGrain,mossPattern(p*.045,bedN),detail);
            float cover=growth.x+.24*(patchGrain.r-.5)+.16*(patchGrain.g-.5)
              +.14*(.5-rock.x)+.13*(macroN.y-soft.y);
            if(!chalk)cover+=growth.y*(.13*seep+.073*crack);
            moss=smoothstep(.45-.064*distant,.59+.064*distant,cover)*smoothstep(.12,.32,growth.x);
            if(moss>.03){
              vec4 matGrain=vec4(details,.32);
              if(detail>0.)matGrain=mix(matGrain,mossPattern(p*.237,bedN),detail);
              green=mossPalette(growth.y,patchGrain,matGrain,details.g);
              green*=mix(.56,1.06,smoothstep(.47,.73,cover));
              vec3 nap=matGrain.gbr-.5;
              if(dist<68.&&!mirrorPass){
                vec4 tips=mossPattern(p*.84,bedN);
                float fine=1.-smoothstep(21.,68.,dist);
                green*=mix(1.,.33+.4*tips.g+.23*tips.b+.85*tips.a,fine);
                nap+=fine*(tips.gbr-.5);
              }
              n=normalize(mix(n,bedN+.67*nap,moss*.82));
              tint+=shadow*vec3(1.22,1.10,.905)*(max(0.,dot(n,sunDir))-sun)*moss;
            }
          }
          stone*=mineral*mix(vec3(1.),calcite(rock,facing),.84);
          green*=.56+rock.x*.88;
        }
        green=velvetMoss(green,facing,.59*rock.x+.57*details.g,max(0.,-dot(eye,sunDir)));
        vec3 col=mix(stone,green,moss);
        if(s>.5)col=vec3(.99,.811,.568)*(.74+.42*details.g);
        if(s>1.5)col=vec3(1.73,.807,.143)*(.77+.79*sun);
        if(s>2.5)col=vec3(.146,.078,.036);
        if(s>3.5)col=green;
        if(s>4.5)col=stone*vec3(.45,.55,.71);
        if(s>5.5)col=vec3(7.,3.84,.72);
        if(s>6.5)col=mix(vec3(.017,.078,.026),vec3(.172,.432,.047),.73*strata.r+.25*details.g);
        if(s>7.5)col=mix(vec3(.33,.077,.43),vec3(1.46,.835,1.58),.52*strata.g+.6*details.r);
        if(s>9.5){
          // Across Spillway Bridge the paving follows the bend in the
          // measured roadway. Traffic polishes two paths between inlays.
          float off=abs(paving.x);
          float wear=1.-smoothstep(.83,3.08,abs(off-13.8)+.57*(details.r-.5));
          float border=1.-smoothstep(.29,.37,abs(off-20.4));
          float brass=1.-smoothstep(.067,.16,abs(abs(off-20.4)-.44));
          vec3 dust=chalkGrain(texture2D(rockPale,p.xz*.17).rgb);
          float tone=roadBond(paving*vec2(.48,.625)+.03*details.xy);
          col=mix(vec3(.852,.708,.513),vec3(.168,.209,.258),border);
          col=mix(col,vec3(1.16,.681,.184),brass);
          col*=tone*mix(vec3(1.),dust,.23)*(1.-.22*wear);
        }
        if(s<.5){
          if(!basalt&&!chalk){
            float lode=abs(sin(bedding*.872+.46*cuts.r+details.x*.29));
            col*=1.-.19*relief*(1.-smoothstep(.04,.37,lode));
          }
          float wetline=p.y+(strata.x-.5)*2.18+(details.g-.5)*.76;
          float wet=1.-smoothstep(.3,2.8,wetline);
          col*=mix(vec3(1.),vec3(.328,.429,.441),wet);
          float stain=1.-smoothstep(.17,2.2,abs(wetline-4.2));
          col=mix(col,col*vec3(.55,.69,.356),stain*smoothstep(.09,.61,cuts.g));
          col+=vec3(.164,.151,.096)*(1.-smoothstep(.04,.48,abs(wetline-2.87)));
        }
        if(chalk){
          float skyAccess=smoothstep(.06,.62,paving.x);
          float lake=paving.y*(1.-skyAccess)*(.55-.42*macroN.y);
          tint=tint*mix(.76,1.06,skyAccess)+vec3(.079,.253,.41)*lake;
          col*=mix(.71,1.08,smoothstep(.05,.51,paving.x+.19*paving.y));
        }
        if(s>6.5&&s<8.5){
          vec3 foliage=texture2D(grain,p.xz*.62+vec2(p.y*.41,p.y*.69)).rgb;
          col*=.48+.92*foliage.g+.34*foliage.x;
        }
        if(abs(s-4.)<.5&&dist<274.&&!mirrorPass){
          vec3 blades=texture2D(groundGrass,uv*.21+.17*strata.r).rgb/vec3(.32,.237,.106);
          col*=mix(vec3(1.),clamp(blades,.39,1.83),.72*(1.-smoothstep(117.,274.,dist)));
        }
        float ao=smoothstep(-4.,12.,p.y);
        if(s>6.5&&s<8.5){
          // Diffuse skylight passing through the shaded backs of sprays.
          tint+=vec3(.221,.202,.25)*(.81-.46*sun);
        }
        float flecks=.53*(details.r-.5)+.28*(strata.g-.5);
        col*=finish.y*tint*(.617+.38*ao)*(1.04+flecks*(s<.5?.17+.47*relief:1.));
        if(s<1.5||abs(s-5.)<.5||s>9.5){
          float exposure=smoothstep(-.43,.51,macroN.y+.28*strata.g);
          float wet=max(weather.y*exposure,1.-smoothstep(.2,3.5,p.y));
          if(chalk&&!mirrorPass&&dist<534.){
            vec2 delta=p.xz-vec2(-15.87,-235.38);
            float spray=(1.-smoothstep(20.,44.,abs(delta.x)+6.*(details.g-.5)))*
              (1.-smoothstep(10.,38.,abs(delta.y-8.)))*(1.-smoothstep(128.,141.,p.y));
            wet=max(wet,spray*(.72+.28*strata.x));
            float rough=clamp(.8+.22*(rock.y-.5)-.57*wet+.12*moss,.18,.94);
            float access=smoothstep(.08,.6,paving.x+.18*paving.y);
            vec3 lit=limestoneLight(col,n,eye,sun*shadow,wet,rough,access);
            col=mix(lit,col,smoothstep(398.,534.,dist));
          }else col=wetStone(col,n,eye,wet,sun*shadow);
        }
        if(abs(s-9.)<.5&&p.z< -224.){
          // Narrow foam threads gather over the lip. The deeper upper
          // pools catch the sky between them.
          float rush= smoothstep(-332.,-243.,p.z);
          vec2 uv=p.xz*vec2(.043,.013)-vec2(0.,time*.047);
          vec2 swell=texture2D(grain,uv).rg;
          float eddy=texture2D(grain,uv*1.91+.072*swell).r;
          float froth=smoothstep(.64-.105*rush,.86-.09*rush,.56*eddy+.44*swell.r);
          vec3 stream=mix(vec3(.014,.143,.185),vec3(.085,.433,.454),.61*swell.r+.39*eddy);
          col=mix(stream,vec3(.69,1.05,1.16),froth*(.27+.65*rush)+.41*smoothstep(-257.,-241.,p.z));
        }else if(s>8.5&&s<9.5){
          // Faster threads in the middle of each channel run through
          // slower eddies above the cobbles. Foam gathers near the lip.
          float edge=abs(finish.y);
          float lip=p.x<171.?-93.5:-82.9;
          bool brook=p.x< -140.;
          float rush=brook?1.-smoothstep(.65,.99,macroN.y):smoothstep(lip-15.,lip,p.z);
          vec2 stream=vec2(finish.y*.34,(brook?p.x-.53*p.y:p.z)*.038);
          vec2 broad=texture2D(grain,stream-vec2(0.,time*.094)).rg;
          vec2 ripples=texture2D(grain,stream*2.73+.09*broad-vec2(0.,time*.33)).rg;
          float foam=texture2D(grain,stream*vec2(5.1,2.8)+.061*ripples-vec2(.0,time*.26)).r;
          float sand=smoothstep(.45,.98,edge+.27*(broad.r-.5));
          vec3 bottom=texture2D(riverBed,p.xz*.24+.029*ripples).rgb;
          vec3 deep=mix(vec3(.008,.128,.156),vec3(.075,.381,.372),.62*broad.r+.38*ripples.r);
          col=mix(deep,bottom*vec3(.81,1.27,1.31),sand*.84);
          col+=vec3(.103,.147,.182)*pow(1.-clamp(eye.y,0.,1.),2.)*(.63+.48*ripples.r);
          float froth=.43*ripples.r+.24*foam+.33*broad.r;
          float bubbles=smoothstep(.647,.86,froth+.087*edge+.142*rush);
          float riffle=smoothstep(.73,.91,.43*foam+.57*ripples.g);
          col=mix(col,vec3(.777,1.16,1.24),.88*bubbles);
          col+=vec3(.378,.486,.615)*riffle*shadow;
          col*=.79+.24*shadow;
          if(brook){
            float chute=smoothstep(.18,.86,rush)*smoothstep(.18,.68,froth+.12*foam);
            col=mix(col,vec3(.52,.81,.86),.67*chute);
            col*=.22+.78*smoothstep(-278.,-270.,p.x);
          }
        }
        // Darker stone and stronger occlusion beneath the sanctuary.
        if(p.y>145.&&p.x>78.&&p.x<292.&&p.z> -223.&&p.z< -62.){
          vec2 offset=p.xz-vec2(183.806,-145.458);
          // Weathered ivory with narrow mineral veins and the occasional
          // course joint. Keep the open-air shrine warm in reflected light.
          if(abs(s-1.)<.5){
            float vein=abs(sin(p.y*1.27+dot(offset,vec2(.77,-1.31))+details.r*2.4+3.6*strata.g));
            float hairline=1.-smoothstep(.013,.11+fwidth(vein),vein);
            float ashlar=abs(fract((p.y-157.1)*.331)-.5);
            float joint=(1.-smoothstep(.003,.024,ashlar))*(1.-smoothstep(.14,.39,fwidth(p.y)));
            col*=vec3(.809,.794,.794)*(1.-.19*hairline-.35*joint)*(.76+.24*smoothstep(153.,158.,p.y));
            col+=vec3(.075,.067,.032)*max(0.,n.y);
          }
          if(abs(s-2.)<.5){
            vec3 reflected=reflect(-eye,n);
            float sky=smoothstep(-.23,.44,reflected.y);
            float gleam=pow(max(0.,dot(reflected,sunDir)),62.);
            float rim=pow(1.-clamp(facing,0.,1.),3.);
            col*=mix(vec3(.55,.319,.27),vec3(1.12,.894,.71),sky);
            col+=vec3(1.16,.588,.148)*(.37*rim+.25*sky+3.91*gleam*shadow);
          }
          if(abs(s-4.)<.5){
            col*=.67+.374*smoothstep(27.,36.,length(offset));
            col*=.54+.46*smoothstep(3.,21.,length(vec2(abs(offset.x)-57.,offset.y)));
          }
        }
        if(s<.5||abs(s-4.)<.5)col*=treeLight(p);
        col*=tonality;
        if(s>5.5&&s<6.5)col=vec3(7.4,3.41,.887)*(1.87-daylight);
        if(s>1.5&&s<2.5&&p.y>152.)col+=vec3(.81,.339,.066)*(1.-daylight);
        gl_FragColor=vec4(haze(col,dist,p.y),1.);
      }`
  })
}

// A local horizon bake for overlapping rock masses. Eight pairs of samples
// measure how much of the sky the nearby shoulders hide. Store the result in
// the existing vertex tint so the two hero formations need no extra passes.
function skyExposure(geometry){
  const {position,style}=geometry.attributes
  geometry.computeBoundingBox()
  const {min:lo,max:hi}=geometry.boundingBox,scale=.5
  const width=Math.ceil((hi.x-lo.x)*scale)+13
  const roof=new Float32Array(width*(Math.ceil((hi.z-lo.z)*scale)+13)).fill(-100)
  const key=i=>6+Math.round((position.getX(i)-lo.x)*scale)+width*(6+Math.round((position.getZ(i)-lo.z)*scale))
  const ceiling=i=>style.getX(i)<=cliff||style.getX(i)===turf||style.getX(i)===slate
  for(let i=0;i<position.count;i++){
    if(!ceiling(i))continue
    const k=key(i)
    roof[k]=max(roof[k],position.getY(i))
  }
  const rays=[1,-1,width,-width,width+1,width-1,1-width,-1-width]
  for(let i=0;i<position.count;i++){
    if(!ceiling(i))continue
    const k=key(i),bias=position.getY(i)+.7
    let occluded=0
    for(const ray of rays){
      const h=max((roof[k+ray]-bias)*.46,(roof[k+ray*2]-bias)*.23,(roof[k+ray*5]-bias)*.084)
      occluded+=max(0,min(h*.65,1))
    }
    style.setY(i,style.getY(i)*(1-.047*occluded))
  }
}

// Project the limestone onto a set of low-resolution depth grids once.
// Oblique rays can enter from either mouth of the arch, where a vertical
// height sample treats the whole ceiling as closed. Store two bytes per
// vertex in the unused paving coordinates (open sky and lake visibility).
function archExposure(g){
  const {position,style}=g.attributes
  const count=position.count,bounds=new T.Box3().setFromBufferAttribute(position)
  const origin=bounds.getCenter(new T.Vector3())
  const span=Math.ceil(bounds.getSize(new T.Vector3()).length()/4)+4
  const depth=new Float32Array(span*span),key=new Int32Array(count)
  const height=new Float32Array(count),open=new Float32Array(count*2)
  const stone=[]
  for(let i=0;i<count;i++)if(style.getX(i)===chalk)stone.push(i)
  for(let pass=0;pass<16;pass++){
    const lake=pass>=12,angle=lake?(pass-13.5)*.43:pass*2.4
    const el=lake?-.21:.14+1.32*(pass+.5)/12
    const sx=sin(angle),cz=cos(angle),sy=sin(el),r=cos(el)
    depth.fill(-Infinity)
    for(const i of stone){
      const x=position.getX(i)-origin.x,y=position.getY(i)-origin.y,z=position.getZ(i)-origin.z
      const side=x*cz-z*sx,along=x*sx+z*cz
      const a=Math.round(.25*side+span*.5)
      const b=Math.round(.25*(y*r-along*sy)+span*.5)
      const id=a+span*b
      const h=along*r+y*sy
      key[i]=id;height[i]=h
      depth[id]=max(depth[id],h)
    }
    for(const i of stone){
      const a=key[i],y=height[i]+2.7
      let light=0
      for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++)
        light+=1/(1+max(0,depth[a+k+span*j]-y)*.27)
      open[i*2+Number(lake)]+=light/(lake?36:108)
    }
  }
  g.setAttribute('uv',new T.Uint8BufferAttribute(Uint8Array.from(open,x=>Math.round(255*min(1,x))),2,true))
}

export function skerries(world,shared,land,{tree,seedLedges},sun,rocks=[]){
  const rng=seed(902949),mat=masonry(shared,sun)
  const pts=[],idx=[],style=[],weld=[],lights=[],sway=[],deckUV=[]
  mat.defaultAttributeValues.mossBed=[0,0]
  function surface(m,n,paint,fn,shade=1,reverse=false){
    const b=pts.length/3
    let loX=Infinity,loY=Infinity,loZ=Infinity,hiX=-Infinity,hiY=-Infinity,hiZ=-Infinity
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const [x,y,z,k=1,flex=0]=fn(i/m,j/n,i,j)
      pts.push(x,y,z);style.push(paint,k*shade)
      sway.push(Math.round(255*min(1,max(0,flex))))
      if(paint===lamp){
        loX=min(loX,x);loY=min(loY,y);loZ=min(loZ,z)
        hiX=max(hiX,x);hiY=max(hiY,y);hiZ=max(hiZ,z)
      }
      if(paint<=cliff&&(i===m||j===n)){
        const a=i===m?b+j*(m+1):b+i
        if(abs(x-pts[a*3])+abs(y-pts[a*3+1])+abs(z-pts[a*3+2])<.0001)weld.push(a,pts.length/3-1)
      }
      const a=b+i+j*(m+1)
      if(i<m&&j<n){
        // The slab outlines run around the cut face. Wind those strips
        // outwards so roots follow the exposed side of the rock.
        if(reverse)idx.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)
        else idx.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)
      }
    }
    if(paint===lamp)lights.push([(loX+hiX)*.5,(loY+hiY)*.5,(loZ+hiZ)*.5,max(hiX-loX,hiY-loY)*9.4])
  }
  function finish(name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    g.setAttribute('style',new T.Float32BufferAttribute(style,2))
    g.setAttribute('sway',new T.Uint8BufferAttribute(sway,1,true))
    if(deckUV.length){
      const uv=new Float32Array(style.length)
      uv.set(deckUV)
      g.setAttribute('uv',new T.BufferAttribute(uv,2))
      deckUV.length=0
    }
    g.setIndex(idx.slice())
    g.computeVertexNormals()
    const normal=g.attributes.normal,left=new T.Vector3(),right=new T.Vector3()
    for(let i=0;i<weld.length;i+=2){
      const a=weld[i],b=weld[i+1]
      left.fromBufferAttribute(normal,a).add(right.fromBufferAttribute(normal,b)).normalize()
      normal.setXYZ(a,left.x,left.y,left.z)
      normal.setXYZ(b,left.x,left.y,left.z)
    }
    weld.length=0
    const obj=new T.Mesh(g,mat)
    obj.onBeforeRender=()=>{mat.uniforms.depths.value=sun?.shadow.map?.texture??null}
    obj.name=name;world.add(obj)
    rocks.push(g)
    if(g.attributes.style.getX(0)===chalk)archExposure(g)
    seedLedges?.(g)
    idx.length=style.length=pts.length=sway.length=0
  }
  function drum(x,z,foot,top,r,b=r,paint=ivory,n=10){
    surface(n,3,paint,(u,v,i,j)=>{
      const a=u*tau,w=j===1?r:j===2?b:0
      return [x+cos(a)*w,j<2?foot:top,z+sin(a)*w]
    })
  }
  // Splayed, chipped needles above the treeline and water-worn boulders
  // below it. A little shear leaves the small rocks with a broken crown.
  function rock(x,z,bottom,top,r,width=1,taper=.77,lean=0,paint=cliff){
    const a=rng()*tau,f=rng(),sides=6+Math.floor(rng()*3)
    const exposed=top-bottom>21
    const bands=exposed?11:5
    surface(sides,bands,paint,(u,v,i,j)=>{
      const theta=a+u*tau
      const edge=.94+.13*sin(theta*3+f)+.039*cos(theta*5+j)
      const h=exposed?[0,0,.28,.51,.67,.759,.823,.907,.955,.981,.994,1][j]:[0,0,.54,.8,.944,1][j]
      const rad=exposed?[0,taper*1.43,1.17,1.12,.938,1.01,.94,.82,.75,.61,.32,0][j]:[0,taper,1,.84,.51,0][j]
      const shift=(1-h)*r*(exposed?.61:.38)
      const w=r*edge*rad
      return [x+w*cos(theta)+(1-h)*lean+shift*cos(a),bottom+(top-bottom)*h+r*(.078*sin(3*theta+f)+.16*cos(theta+f))*min(1,w),
        z+w*sin(theta)*width+shift*sin(a),.6+.44*h]
    },.67+rng()*.56)
  }
  function vine(x,y,z,h){
    const w=.52+rng()*1.64,t=rng()*tau
    surface(4,12,ivy,(u,v,i,j)=>{
      const r=w*(1-v)*(.34+.92*rng())
      return [x+r*cos(u*tau)+.71*sin(v*7+t),y-h*v,z+r*sin(u*tau)+.45*cos(v*6+t),1,v*v]
    })
  }
  // Small stone lanterns mark the carriage road and the parapets.
  function beacon(x,y,z,k){
    const tier=(a,b,r,t,m)=>drum(x,z,y+a*k,y+b*k,r*k,t*k,m,8)
    tier(0,.36,.85,.64,slate);tier(.35,1.73,.41,.29,ivory)
    tier(1.7,2,.68,.83,slate);tier(2,2.14,.76,.76,gold);tier(2.14,3,.46,.46,lamp)
    tier(3,3.16,1,.97,slate);tier(3.16,3.64,.91,.18,slate);tier(3.64,4,.16,0,gold)
    for(let i=0;i<4;i++)drum(x+k*.57*sin(i*PI/2),z+k*.57*cos(i*PI/2),y+2*k,y+3*k,k*.07,k*.07,brass,4)
  }
  function road(s,w,y){
    const p=frame(s)
    return [p.x+p.h*w,y,p.z+p.c*w]
  }
  // The deck follows the actual centreline, including the eased approaches.
  surface(124,8,deck,(u,v)=>{
    const s=292+124*u,w=(v-.5)*48
    deckUV.push(w,s)
    return road(s,w,grade(s)+.064)
  },.73)
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const start=294+j*24
      function soffit(u){return 2+12.4*Math.sqrt(max(0,1-((u-.5)*2.18)**2))}
      for(const w of [24,21.5])surface(26,1,ivory,(u,v)=>road(start+u*24,side*w,v?17:soffit(u)),.72)
      surface(26,1,slate,(u,v)=>road(start+u*24,side*(21.5+v*2.5),soffit(u)))
      surface(26,1,slate,(u,v)=>road(start+u*24,side*24.1,soffit(u)+v*1.31))
    }
    surface(84,1,slate,(u,v)=>road(294+120*u,side*23.8,16.8+1.26*v))
    surface(84,1,ivory,(u,v)=>road(294+120*u,side*(22.9+v*1.4),18.06))
    for(let s=294;s<=414;s+=24){
      const [x,,z]=road(s,side*23.55)
      drum(x,z,-4,18.6,2.92,1.12,slate)
      beacon(x,18.6,z,1.21)
    }
  }
  for(let s=11;s<2304;s+=68)if(s<280||s>432){
    const [x,,z]=road(s,rng()<.5?-21.78:21.78)
    beacon(x,grade(s)-.12,z,.86+.23*rng())
  }
  finish('The five spans of Spillway Bridge and the lantern road')

  // Loose groups of boulders run partway up the islet, separated by open
  // gravel beaches. Use the same slope for trunk roots and hidden stones.
  const drift=seed(6142)
  for(const i of [1,5,13,16,18,22,23,27,31]){
    const [x,z]=outlines.westIslet[i]
    const w=1.68+drift()*1.46
    for(let j=0;j<9;j++){
      const a=2.4*j,r=w*(j?.14+.64*drift()**2:1)
      const u=x+sin(a)*j*.93,v=z+cos(a)*j*.59
      const {y,q}=land.sample(u,v)
      if(q< -r*1.5)continue
      const crown=y+r*(.42+.75*drift())
      rock(u,v,y-r*1.04,crown,r,.67+.41*drift(),.92,r*.36*cos(a))
    }
  }
  for(const [x,z,h,kind] of [[-259,53,20,4],[-244,55,12,5],[-277,53,7,1],[-238,57,5,6],[-268,57,4,6]]){
    tree(x,land.sample(x,z).y-h*.04,z,h,kind)
  }
  finish('Heron Cove')

  // Place grove roots on the exposed surface of each overlapping rock
  // formation. A top-down ray prevents crowns poking through the next ledge.
  const grove=[]
  function planted(name){
    finish(name)
    const geo=world.children.at(-1).geometry,indices=geo.index.array
    if(geo.attributes.style.getX(0)!==chalk)skyExposure(geo)
    const {position,style:shade}=geo.attributes
    // Bin roots and vertices into 10 m cells. Only test the roots whose
    // xz projections share a cell with this triangle.
    const cell=u=>Math.floor(u*.1),roots=new Map(),verts=new Map()
    const add=(table,x,z,p)=>{
      const id=cell(x)+cell(z)*2048
      if(!table.has(id))table.set(id,[])
      table.get(id).push(p)
    }
    for(const p of grove)add(roots,p[0],p[2],p)
    for(let i=0;i<position.count;i++)add(verts,position.getX(i),position.getZ(i),i)
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
    for(let i=0;i<indices.length;i+=3){
      a.fromBufferAttribute(position,indices[i])
      b.fromBufferAttribute(position,indices[i+1])
      c.fromBufferAttribute(position,indices[i+2])
      const ax=b.x-a.x,az=b.z-a.z,bx=c.x-a.x,bz=c.z-a.z,det=ax*bz-az*bx
      if(abs(det)<1e-9)continue
      const lastX=cell(max(a.x,b.x,c.x)),lastZ=cell(max(a.z,b.z,c.z))
      for(let z=cell(min(a.z,b.z,c.z));z<=lastZ;z++)for(let x=cell(min(a.x,b.x,c.x));x<=lastX;x++){
        const bucket=roots.get(x+2048*z)
        if(!bucket)continue
        for(const p of bucket){
          const dx=p[0]-a.x,dz=p[2]-a.z
          const u=(dx*bz-dz*bx)/det,v=(ax*dz-az*dx)/det
          if(u<0||v<0||u+v>1)continue
          const y=a.y+u*(b.y-a.y)+v*(c.y-a.y)
          if(y<=(p[5]??-Infinity))continue
          if(p[1]===null){
            // A projected root can land on an almost vertical fracture.
            // Keep the highest hit even if its slope rules out a tree.
            const ay=b.y-a.y,by=c.y-a.y
            p[6]=abs(det)/Math.hypot(det,ay*bz-az*by,ax*by-ay*bx)
          }else if(y>p[1]+p[3]+4)continue
          p[5]=y
        }
      }
    }
    for(const [x,y,z,h,kind,top,slope] of grove){
      if(!Number.isFinite(top))continue
      if(y===null){
        if(slope<.49||top<9||top<76&&land.path(x,z).d<26+.3*h)continue
      }else if(top<y-2||top>y+h*.38)continue
      if(z< -325&&land.sample(x,z).y>top+.5)continue
      tree(x,top-.036*h,z,h,kind)
      const r=h*(kind>=4?.469:.298)
      for(let v=cell(z-r);v<=cell(z+r);v++)for(let u=cell(x-r);u<=cell(x+r);u++){
        const bucket=verts.get(u+2048*v)
        if(!bucket)continue
        for(const i of bucket){
          const dx=x-position.getX(i),dz=z-position.getZ(i),dy=top-position.getY(i)
          const q=(dx*dx+dz*dz+dy*dy)/(r*r)
          if(q<1&&shade.getX(i)!==lamp&&shade.getX(i)!==9)shade.setY(i,shade.getY(i)*(.46+.54*q))
        }
      }
    }
    grove.length=0
  }
  const parts={surface,rock,vine,drum,tree:(...p)=>grove.push(p),land,finish:planted,beacon,cliff,ivory,slate,gold,lamp,ivy,turf,brass}
  stoneBridge({...parts,cliff:chalk})
  const arch=world.children.at(-1).geometry
  hangingIsland({...parts,cliff:basalt})
  escarpment({...parts,cliff:basalt})
  halos(world,shared,lights)
  outcrops({...parts,tree,finish})
  return arch
}
