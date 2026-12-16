// When Mountains Walk · concert pitch. A bar is twelve eighths, four
// dotted-quarter beats. The pulse opens up at each crest of the pass.
export const tempo=[
  55,57,59,61, 63,64,65,65, 67,68,67,61,
  67,68,69,68, 70,70,71,66,
  74,76,78,79, 80,81,82,82, 84,84,86,77,
  57,59,62,65, 72,76,80,80,
  82,83,84,84, 85,86,84,81, 80,78,75,66,
  62,58,52,46
]
export const title='When Mountains Walk'
export const loopBars=54
const chords={
  // bass, cello, inner strings, first violins, high harp
  D5:'D1 D2 A2 D3 A3 E4 A4',   Dm:'D1 D2 A2 F3 A3 D4 F4',
  Dc:'C2 D2 A2 F3 C4 D4 A4',   Bb:'Bb1 F2 Bb2 F3 Bb3 D4 F4',
  Gd:'D1 D2 G2 D3 B3 D4 G4',   Gm:'G1 D2 G2 D3 Bb3 D4 G4',
  G:'G1 D2 G2 D3 B3 D4 G4',    F:'F1 F2 C3 F3 A3 C4 F4',
  Fa:'A1 F2 A2 C3 A3 C4 F4',   C:'C2 G2 C3 E3 G3 C4 E4',
  Ce:'E1 E2 G2 C3 G3 C4 E4',   A:'A1 E2 A2 E3 G3 C#4 E4',
  As:'A1 E2 A2 D3 A3 D4 E4',   Am:'A1 E2 A2 E3 A3 C4 E4',
  Eb:'Eb1 Eb2 Bb2 Eb3 G3 Bb3 F4', Bm:'B1 F#2 B2 D3 F#3 D4 A4',
  D:'D1 D2 A2 F#3 A3 D4 F#4',  Ds:'D1 D2 A2 D3 G3 D4 A4',
}
const harmony=[
  'D5 Dm Gd D5',                 // Mist below the towers
  'Dm Bb F C Gm Dm G As',        // The keep
  'F C Dm Bb Gm Fa Bb A',        // The chamber
  'Dm Dc Bb G Dm F C Gm',        // First steps
  'Eb Gm As A',                  // The gorge
  'Bb F Gm D5',                  // A light inside
  'Bb C Gm A',                   // The climb
  'Dm Bb F C Gm Dm Bb A',        // Over the pass
  'D G Bm Ds',                   // Sun on the roof
  'G D5 D D5'
].join(' ').split(' ')

function midi(name){
  return 12*(Number(name.at(-1))+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]]+
    (name[1]==='#'?1:name[1]==='b'?-1:0)
}

// Phrases are written in eighths. A dash is a rest. Upper and lower
// voices meet at the summit with the opening horn call in augmentation.
const keep=[
  'D4/4 A3/2 C4/2 D4/3 E4/1','F4/6 D4/3 A3/2 -/1',
  'C4/4 F4/2 A4/3 G4/2 F4/1','E4/7 D4/2 C4/2 -/1',
  'G3/3 D4/4 C4/1 Bb3/1 A3/3','F3/2 A3/1 D4/6 E4/3',
  'G4/4 F4/2 E4/3 B3/3','D4/5 A3/4 -/3'
]
const chamber=[
  'A4/3 C5/2 D5/1 C5/3 A4/2 G4/1','E4/4 G4/2 C5/3 B4/2 G4/1',
  'A4/5 D5/1 F5/3 E5/2 D5/1','C5/3 Bb4/5 A4/1 F4/2 -/1',
  'G4/3 Bb4/2 C5/1 D5/4 F5/1 E5/1','C5/4 A4/2 F4/3 G4/2 A4/1',
  'Bb4/3 F5/5 E5/1 D5/3','E5/4 C#5/2 A4/4 -/2'
]
const summit=[
  ...keep.slice(0,4),
  'G3/3 D4/3 G4/3 F4/2 E4/1','D4/4 A3/2 D4/3 E4/2 F4/1',
  'Bb4/5 A4/1 F4/3 D4/3','E4/4 C#4/2 A3/3 A3/2 -/1',
  'D4/6 A3/3 D4/2 E4/1','G4/5 F#4/1 D4/4 B3/2',
  'F#4/3 D4/3 A4/4 F#4/2','G4/5 E4/1 D4/6'
]

export function orchestration(){
  const parts=tempo.map(()=>[])
  const add=(bar,voice,time,note,length,gain,pan=0,shape='sustain')=>{
    parts[bar].push({voice,time,note:typeof note==='string'?midi(note):note,length,gain,pan,shape})
  }
  function line(voice,start,bars,level,pan,transpose=0,shape='sing'){
    bars.forEach((phrase,i)=>{
      let time=0
      for(const token of phrase.split(' ')){
        const [name,duration]=token.split('/'),length=Number(duration)
        const weight=(time===0?1.04:time%3===0?1:.9)*(length===1?.84:1)
        if(name!=='-')add(start+i,voice,time,midi(name)+transpose,length,level*weight,pan,shape)
        time+=length
      }
      if(time!==12)throw new Error('Check the metre of '+phrase)
    })
  }
  line('horn',0,[
    '-/2 A3/3 D4/6 E4/1','F4/6 E4/2 D4/4',
    'B3/4 D4/2 G4/5 -/1','E4/4 D4/3 -/3 A3/2'
  ],.77,-.15)
  line('flute',1,['-/6 A4/2 C5/1 D5/3','E5/4 D5/2 B4/5 -/1','A4/5 E4/1 D4/5 -/1'],.56,.26)
  line('horn',4,keep,1,-.19)
  line('vc',4,keep,.72,.29)
  line('vl',6,['A4/6 C5/6','G4/3 C5/3 B4/4 G4/2','Bb4/5 A4/1 G4/6',
    'A4/6 F4/3 A4/3','B4/4 A4/2 G4/3 D4/3','E4/7 A4/4 -/1'],.68,-.51)
  line('oboe',12,chamber,.86,.09)
  line('flute',14,chamber.slice(2,4),.46,-.18)
  line('vl',16,chamber.slice(4),.77,-.46)
  line('vc',12,['F3/5 A3/1 C4/5 G3/1','E3/6 G3/4 E3/2',
    'F3/6 A3/3 D4/3','D4/3 F3/6 D3/3','D3/6 G3/6','A3/6 C4/6','F3/6 D3/6','E3/6 C#3/4 -/2'],.72,.35)

  const march=[
    'D3/5 -/1 A2/3 C3/3','D3/6 F3/5 -/1','Bb2/5 -/1 F3/3 D3/3','G3/5 D3/1 B2/4 -/2',
    'D3/5 A2/1 D3/3 E3/3','F3/4 C3/2 F3/5 -/1','G3/4 E3/2 C3/3 D3/3','Bb2/7 A2/2 G2/3'
  ]
  line('men',20,march,1.02,-.04,0,'chant')
  line('tbn',24,march.slice(4),.75,.24,0,'call')
  line('horn',20,[
    'A3/9 -/3','C4/6 A3/4 -/2','F4/9 D4/3','B3/6 D4/3 E4/3',
    'F4/5 E4/1 D4/3 A3/3','C4/4 A3/2 C4/3 F4/3',
    'E4/3 C4/3 G4/5 E4/1','D4/6 Bb3/3 G3/2 -/1'
  ],.95,-.21,0,'call')
  line('vl',24,[
    'D5/7 A4/2 D5/3','F5/4 E5/2 C5/6','G5/6 E5/3 C5/3','Bb4/6 D5/5 -/1',
    'Eb5/6 F5/3 G5/3','A5/3 G5/6 D5/3','E5/5 D5/1 A4/3 D5/3','C#5/6 -/6'
  ],.96,-.49)
  const gorge=['Eb3/3 -/1 Bb2/2 Eb3/3 G3/3','G3/3 -/1 D3/2 G3/3 Bb3/3',
    'A3/3 E3/3 D3/3 E3/3','A2/6 -/6']
  line('tbn',28,gorge,.97,.22,0,'call')
  line('men',28,gorge,1.09,-.15,0,'chant')
  line('horn',28,['Bb3/6 Eb4/6','D4/5 G4/1 Bb4/6','A4/6 E4/3 D4/3','C#4/6 -/6'],1,-.2,0,'call')
  line('flute',32,[
    'F4/3 Bb4/2 C5/1 D5/4 C5/2','A4/4 C5/2 F5/3 E5/2 C5/1',
    'D5/5 A4/1 Bb4/3 G4/2 E4/1','A4/6 D4/5 -/1'
  ],.87,.13)
  line('oboe',33,['-/6 A4/3 G4/2 F4/1','G4/4 D4/2 F4/4 E4/2','D4/8 -/4'],.54,-.19)
  const climb=['Bb3/3 D4/3 F4/4 D4/2','E4/4 G4/2 C4/3 E4/2 F4/1',
    'G4/6 D4/3 G4/3','A4/4 G4/2 E4/3 C#4/2 A3/1']
  line('horn',36,climb,.95,-.13)
  line('vl',36,climb,.84,-.53,12)
  line('women',36,climb,.58,.23)
  line('horn',40,summit,1.31,-.19,0,'call')
  line('vc',40,summit,1,.38)
  line('vl',40,summit,1.16,-.5,12)
  line('trumpet',44,summit.slice(4),.57,.25,0,'call')
  line('men',40,summit.slice(0,8),1.05,.07,-12,'chant')
  line('women',44,summit.slice(4),.86,-.08)
  // The chamber's rising sixth answers the brass across the beat.
  line('flute',40,['-/6 A4/3 C5/2 D5/1','F5/3 D5/3 Bb4/3 A4/2 F4/1',
    'A4/4 C5/2 F5/3 E5/2 C5/1','G4/3 C5/2 D5/1 C5/6',
    'Bb4/3 D5/2 E5/1 F5/3 D5/3','A4/5 D5/1 F5/3 E5/2 D5/1',
    'F5/4 D5/2 C5/3 Bb4/3','E5/3 C#5/3 A4/5 -/1'],.63,.3)
  line('vl',48,['F#5/5 E5/1 D5/3 A5/3','B5/4 A5/2 G5/3 D5/3','D5/6 F#5/6','A5/4 G5/2 D5/6'],.75,.33)
  line('horn',52,['B3/4 D4/2 G4/5 -/1','E4/4 D4/6 -/2'],.63,-.19)
  line('flute',52,['G4/3 B4/2 D5/1 E5/4 D5/2','A4/5 E4/1 D4/5 -/1','F#4/4 E4/2 D4/6'],.54,.18)

  // The suspended crystal answers the first call, then sounds again
  // when the chamber comes back into view.
  for(const b of [0,32,52]){
    line('bell',b,[b===32?'D5/5 F5/2 C5/5':'A4/5 D5/2 E5/5'],.56,.39)
  }
  line('bell',54,['D5/12'],.49,.19)
  const energy=[
    .35,.44,.54,.54, .65,.69,.7,.72,.8,.76,.86,.57,
    .49,.53,.56,.59,.66,.71,.74,.67,
    .72,.76,.82,.86,.94,.97,1,1.04, 1.12,1.17,1.18,1.24,
    .31,.37,.45,.55, .68,.8,.9,1.01,
    1.04,1.1,1.06,1.08,1.15,1.16,1.21,1.12, 1.21,1.16,1.06,.89,
    .55,.39,.33,0
  ]
  for(let b=0;b<55;b++){
    const n=harmony[b]&&chords[harmony[b]].split(' ').map(midi)
    const v=energy[b],stride=b>=20&&b<32||b>=36&&b<52
    const full=b>=24&&b<32||b>=40&&b<52
    const held=b===31?5.45:b===54?10:11.67
    const put=(voice,time,pitch,len,level,pan,shape)=>add(b,voice,time,pitch,len,level*v,pan,shape)
    if(b!==32&&b!==33){
      put('cb',0,n[0],held,.87,.2)
      put('sub',0,n[0],held,stride?.81:.55,0)
    }
    put('vc',0,n[1],held,stride?.45:.7,.41)
    put('va',.045,n[3],held,stride?.39:.63,.14)
    if(!full)put('vl',.09,n[4],held,.5,-.32)
    if(b!==0&&b!==32&&b!==33)put('vl',.14,n[5],held,stride?.39:.51,-.61)
    if(b===0||b===1||b===3||b===54||b>=32&&b<=35){
      put('women',.2,n[4],held,.74,.12)
      put('women',.33,n[5],held,.61,-.26)
    }
    if(!stride||b>=48){
      const arp=b%2?[1,3,4,5,6,4,3,5]:[1,2,3,4,5,6,4,5]
      const slots=b>=12&&b<20?[0,1,2,4,6,7,8,10]:[0,.29,.62,1,3,5,6,9]
      arp.forEach((p,i)=>{
        if((b===54||b===0)&&i>4)return
        add(b,'harp',slots[i],n[p]+(i>=3?12:0),5,(b>=48?.43:.61)*[1,.79,.85,.78,.92,.76,.78,.74][i],-.38)
      })
    }
    if(stride){
      const stop=b===31?6:b===51?7:12
      const pattern=b%2?[1,2,1,3,1,2,1,2,3,1,2,3]:[1,1,2,1,3,2,1,2,1,3,2,1]
      for(let i=0;i<stop;i++){
        const accent=[1,.44,.57,.86,.48,.67,.98,.46,.77,.69,.84,.52][i]
        if(i%3!==1||full||b>=22)put('spc',i,n[pattern[i]],1.13,accent,.34)
        if(full||b>=37){
          const idx=[4,3,4,5,4,3,4,5,6,4,5,3][i]
          put('spv',i+.046,n[idx]+(idx===3?12:0),1.1,accent*.82,-.54)
        }
      }
      if(full){
        put('tuba',0,n[0]+12,held,.64,.19,'call')
        put('tbn',.1,n[2],held,.43,.34)
        put('horn',.04,n[3],held,.41,-.46)
        put('women',.17,n[5],held,.7,.27)
        if(b>=40)put('men',.14,n[2],held,.67,-.33)
      }
      // The low drums walk in two. Upper drums lean across them in three.
      for(const i of [0,6]){
        if(i>=stop)continue
        put('bd',i,0,6,i?.74:1,0)
        put('giant',i+.07,0,2,i?.8:1,-.34)
      }
      if(b%2===1&&stop===12){
        put('giant',8.04,0,2,.55,.46)
        put('giant',10.02,0,2,.75,.46)
        put('bd',10,0,4,.72,0)
      }
      for(const i of [0,4,8,10]){
        if(i>=stop||i===10&&b%2===0)continue
        put('timp',i+.025,i===4||i===10?n[2]:n[1],4,i===0?.98:.69,.24)
      }
      if((full||b===39)&&b!==31&&b!==51){
        const strokes=b%2?[3,8,9]:[2.5,3,9]
        for(const i of strokes)put('side',i+.05,0,1.5,i%3?.27:.64,-.24)
        if([27,39,43,47].includes(b)){
          for(const i of [10,10.5,11,11.5])put('side',i,0,1,.25+(i-10)*.32,.14)
        }
      }
    }else if([0,4,6,8,10,16,18,54].includes(b)){
      add(b,'bd',0,0,6,b===0?.48:v*.72,0)
      put('timp',0,n[1],5,.67,.26)
    }
    if([3,10,19,23,27,30,35,37,39,43,46,47].includes(b)){
      put('trem',0,n[5]+12,11.95,.63,-.44,'rise')
      put('roll',4,n[2],8,.81,.26,'rise')
      put('swell',3,0,9,.54,-.31,'rise')
    }
    if([4,12,20,24,28,36,40,44,48,52].includes(b))put('metal',0,0,10,.52,.31)
    if([28,40,48].includes(b))put('crash',0,0,12,.72,-.24)
  }
  return parts.map(bar=>bar.sort((a,b)=>a.time-b.time))
}
