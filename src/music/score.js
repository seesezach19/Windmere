// Where the Lanterns Go · The Wandering Keep
// 4/4. Positions and note lengths are in quarter notes. The last two bars
// are a concert ending. On the journey, bar one answers the last pickup.
export const bpm=100, loopBars=58, concertBars=60

const voicings={
  // bass, five sustained voices, two upper extensions for the harp
  Am: 'A1 E3 G3 B3 C4 E4 A4 B4',
  Df: 'F#1 D3 A3 C4 D4 E4 A4 D5',
  F:  'F1 C3 A3 C4 E4 G4 A4 C5',
  Ce: 'E1 C3 G3 B3 D4 E4 G4 B4',
  G:  'G1 D3 A3 B3 D4 E4 G4 B4',
  Es: 'E1 E3 A3 B3 D4 E4 A4 B4',
  E:  'E1 E3 G#3 B3 D4 E4 G#4 B4',
  Em: 'E1 B2 G3 B3 D4 F#4 G4 B4',
  Dm: 'D2 A2 F3 A3 C4 E4 A4 C5',
  C:  'C2 G2 E3 B3 D4 G4 B4 D5',
  Bb: 'Bb1 F3 A3 C4 D4 F4 A4 C5',
  Gm: 'G1 D3 F3 A3 Bb3 D4 F4 A4',
  DmF:'F1 D3 A3 C4 D4 E4 A4 D5',
  EmG:'G1 E3 G3 B3 D4 E4 G4 B4',
  AmC:'C2 E3 A3 B3 C4 E4 G4 B4',
  A9: 'A1 E3 A3 B3 C4 E4 A4 B4'
}
const journey=[
  'Am Am Df Df F F Ce G',    // Tower library
  'Am Am Df Df F F Es E',
  'F G Em Am Dm G C C',      // Through the windows
  'Bb Bb Am Am Gm DmF Es E',
  'Am EmG F Ce Dm AmC Bb E', // The Ashen Vale
  'Am EmG F Ce Dm AmC F E',
  'A9 A9',                   // Distant bell
  'Am Am Df Df F F Es E',
  'A9 A9'
].join(' ').split(' ')

function pitch(name){
  const letter={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]]
  return 12*(1+Number(name.at(-1)))+letter+(name[1]==='#'?1:name[1]==='b'?-1:0)
}

// Each phrase is a performance, with a velocity and an optional scoop
// (in semitones) at the start of the note. Rests are left open for echoes.
const call=[
  [0,'E5',1,1], [1.5,'B5',.9,.78], [2.5,'A5',2,.87],
  [5.75,'E5',.45,.55], [6.25,'G5',.48,.72], [6.75,'B5',.9,.56],
  [8,'A5',2,.92], [10.5,'F#5',.8,.66], [11.5,'E5',1,.74],
  [14.5,'D5',.6,.55], [15,'A4',.65,.53],
  [16,'C5',1.4,.94], [17.5,'G5',.75,.83], [18.5,'E5',1.6,.83],
  [21.5,'C5',.55,.58], [22,'E5',.54,.64], [22.5,'A5',1,.78]
]
const flight=[
  [0,'B5',2.24,1,-3.7],[2.5,'A5',.66,.91,.6],[3.22,'G5',.54,.74],
  [3.91,'E5',2.35,.87,.8],[6.5,'G5',.46,.68],[7,'E5',.64,.75],
  [7.92,'F#5',3.32,.98,-1.2],[11.48,'D5',1,.75],[12.55,'E5',1.95,.88,-.45],
  [15.5,'C5',.44,.68],[16,'G5',2.32,1,-1.65],[18.5,'A5',.79,.86],
  [19.5,'E5',2.73,.87,.55],[22.5,'C5',.55,.76],[23,'D5',.65,.71],
  [24,'B4',1.76,.87,-.55],[26,'A4',1.65,.68],[28,'G#4',2.78,.77,.72]
]
const horizon=[
  [0,'E5',2.3,1,-1.8], [2.5,'B5',.83,.95,-.65],[3.47,'A5',1.11,.93],
  [4.73,'G5',.5,.75],[5.33,'E5',1.72,.85,.48],[7.5,'D5',.46,.63],
  [8,'C5',1.23,.84],[9.5,'G5',.87,1,-.8],[10.5,'E5',1.85,.94],
  [12.52,'D5',.64,.84],[13.49,'B4',1.48,.81],
  [15.52,'A4',.41,.65],[16,'A5',2.37,1,-2.1],[18.52,'G5',.57,.87],
  [19.25,'F5',.6,.8],[19.96,'E5',2.39,.94,.83],[22.52,'C5',1.03,.74],
  [24,'D5',1.78,.92,-1],[26,'F5',.91,.83],[27,'E5',.85,.87],
  [28,'B4',1.2,.84],[29.5,'G#4',1.94,.83,.75]
]

export function score(){
  const parts=[]
  function play(voice,beat,note,length,level,pan=0,scoop=0){
    parts.push({voice,beat,note:typeof note==='string'?pitch(note):note,length,level,pan,scoop})
  }
  function line(voice,bar,volume,pan,phrase){
    for(const [beat,note,len,v=1,scoop] of phrase)
      play(voice,bar*4+beat,note,len,volume*v,pan,scoop)
  }
  line('glass',0,.85,.12,call)
  line('glass',6,.77,-.16,[[0,'G5',1.8],[2.5,'E5',1,.77],[4,'D5',1.4],[6.5,'B4',.66,.7],[7,'E5',.7,.68]])
  line('pipe',8,1,-.08,flight)
  line('glass',9,.91,.23,[
    [1.5,'E6',1],[2.25,'B5',.6,.76],[2.75,'G5',.45,.72],[3.25,'E5',.6,.65],
    [5.57,'A5',.5,.72],[6,'D6',.62],[6.5,'E6',1,.87],[10,'A5',1,.78],[11,'F#5',.65,.68],
    [16.5,'A5',.5],[17,'C6',.65,.84],[17.5,'G5',.7,.78],[18.25,'E5',.75,.67],
    [21,'B5',.88,.82],[22.5,'E5',.7,.72],[25.5,'D5',.61,.5],[26.5,'E5',1,.73]
  ])

  line('bow',16,.72,.08,[
    [0,'A4',2.66],[3,'G4',1.88],[5,'B4',2.7],[8,'F#4',2.75],[11,'G4',1.27],
    [12.5,'E4',2.78],[16,'F4',2.92],[19,'A4',2.34],[21.5,'G4',1.52],[23,'B4',1.36],
    [24.5,'D5',3.5],[28,'C5',2.9]
  ])
  line('keys',16,.87,-.23,[
    [0,'E5',1.34],[1.5,'C5',.61],[2.5,'A4',1.6],[5.5,'D5',.71],[6.5,'B4',1.45],
    [8.5,'B4',.55],[9,'E5',1.5],[11.5,'B4',.56],[12,'C5',.67],[13,'A4',2.14],
    [16,'E5',1.55],[17.5,'C5',.69],[18.5,'A4',1.58],[20.5,'G4',.74],[21.5,'D5',1.33],
    [23,'B4',.57],[24,'G4',2.48],[27,'E4',1.76],[29.5,'G4',1.35],[31,'C5',.5]
  ])
  line('bow',24,1,-.04,[
    [0,'F5',2.7],[3,'E5',1.7],[5,'D5',1.7],[7,'C5',.9],[8,'B4',2.82],
    [11,'C5',1.82],[13,'E5',2.83],[16,'D5',2.65],[19,'F5',1.76],[21,'A5',2.72],
    [24,'B5',3.3],[27.5,'A5',.55],[28,'G#5',2.84]
  ])
  line('pipe',24,.78,.16,[
    [2.5,'D5',1.87,.93,-1],[4.53,'A4',1.46],[7.5,'G4',.45],[8,'E4',3.1],
    [12.6,'G4',1.24,.83],[14,'A4',1.33],[16,'Bb4',2.47,1,-.8],[18.5,'A4',.8],
    [20,'F4',1.05],[21.5,'A4',1.56],[24,'E5',2.38,.85,-1.2],[27,'B4',2.8]
  ])
  line('pipe',32,1.04,-.08,horizon)
  line('pipe',40,1.05,-.08,horizon.filter(([beat])=>beat<18))
  line('pipe',44,1.07,-.08,[
    [2.5,'C6',1.03,.97,-1.2],[3.54,'B5',1.06],[4.75,'A5',1.1],[6,'G5',1.35],
    [8,'E5',1.24,1,-.45],[9.5,'C5',.8],[10.5,'G5',1.23,1,-.6],
    [12,'G#5',1.46],[13.52,'B5',2.42],[16,'A5',4.52,1,.78]
  ])
  for(const bar of [32,40]){
    line('glass',bar,1.03,.21,[
      [0,'A4',.75],[.75,'E5',.55,.7],[1.5,'B5',1.4],[3,'C6',.48,.62],
      [4,'B5',.74],[5.5,'G5',.72,.76],[6.5,'E5',.93,.84],[7.5,'B4',.55,.65],
      [8,'C5',1.3],[9.5,'G5',.57,.83],[10.5,'A5',.79,.94],[11.5,'C6',.8,.7],
      [13.5,'G5',.6],[14,'E5',.56,.83],[14.5,'B4',1,.76],
      [16,'D5',.72],[16.75,'A5',.58,.72],[17.5,'C6',1],[19,'A5',.58,.8],
      [20,'G5',.89],[21.5,'E5',.54,.86],[22.5,'C5',1.16,.8],
      [24,'F5',.8],[25.5,'C6',.76,.86],[26.5,'A5',.8,.72],[28,'E5',1.1],
      [29.5,'B5',.6,.82],[30,'G#5',.45,.89],[30.5,'E5',1.25,.83]
    ])
  }
  line('bow',40,.92,.22,[
    [0,'A4',3],[3.5,'B4',3.9],[8,'C5',2.67],[11,'A4',1.34],[12.5,'G4',2.75],
    [16,'F4',2.91],[19,'A4',2.34],[21.5,'C5',2.35],[24,'A4',2.65],
    [27,'B4',1.18],[28.5,'E5',3.43],[32,'C5',2.41],[35,'B4',2.31]
  ])
  line('glass',48,.8,-.07,[[0,'E6',1.65],[1.5,'C6',1.2,.72],[2.5,'B5',2.2,.7],[5,'E5',1.86,.48]])
  line('keys',50,1,-.12,call)
  line('pipe',50,.72,.11,[
    [0,'E5',2.48,1,-1.4],[3,'C5',1.81],[5,'B4',2.36],[8,'A4',3.85,.9,-.66],
    [13,'E5',1.77],[15,'D5',1.26],[16.5,'C5',2.4],[19,'A4',1.24],[21,'G4',2.32],
    [24,'B4',2.82,.9,-.5],[27,'A4',1.09],[28.5,'G#4',2.28]
  ])
  line('glass',56,.85,.12,[[0,'A5',1.32],[1.5,'E5',1],[3,'B4',1.8],[5.53,'B4',.51,.7],[6,'D5',.45,.69],[6.5,'E5',1.22,.81]])
  line('glass',58,.93,.06,[[0,'A5',2.4],[.1,'E6',2.53,.42]])

  // High, short wind chimes cross the stereo field at changes of light.
  for(const [bar,run] of [
    [16,'A5 C6 E6 G6 A6 C7'],[20,'C6 E6 A6 C7 E7 A6'],
    [24,'D6 F6 A6 C7 D7 A6'],[28,'D6 F6 A6 D7 A6 F6'],
    [32,'E6 A6 B6 E7 B6 A6'],[40,'A5 B5 E6 A6 B6 E7'],
    [48,'E7 B6 A6 E6 C6 A5']
  ]){
    run.split(' ').forEach((key,i)=>{
      play('glint',bar*4+[.03,.18,.295,.38,.442,.496][i],key,.7,1-i*.092,(i-2.5)*.34)
    })
  }
  for(let bar=0;bar<journey.length;bar++){
    const chord=journey[bar], notes=voicings[chord].split(' ').map(pitch)
    const at=bar*4, bridge=bar>=16&&bar<32, wide=bar>=32&&bar<48
    const rest=bar===48||bar===49, end=bar>=loopBars
    if(chord!==journey[bar-1]||bar===50){
      const beats=journey[bar+1]===chord?8:4
      for(let j=1;j<=5;j++){
        const weight=[0,.87,1,.83,.72,.74][j]
        play('strings',at+.026*j,notes[j],end?3.7:beats-.16,weight*(wide?1.13:rest?.72:.94),.09*(j-3))
        play('keys',at+.052*(j-1),notes[j],Math.min(3.66,beats),weight*(bridge?.51:.76),(j-3)*.23)
      }
      play('choir',at+.12,notes[4]+12,end?3.4:beats-.25,wide?.65:.79,-.14)
    }
    if(end||rest){
      if(bar===48||bar===58)play('bass',at,notes[0],3,.86)
      continue
    }
    play('bass',at,notes[0],wide?2.21:bar%2?3.34:3.78,wide?1.42:.92)
    if(wide){
      play('strings',at+.036,notes[0]+12,3.54,.83,.21)
      for(const [time,j] of [[.51,3],[1.51,4],[2.76,5],[3.53,3]]){
        play('harp',at+time,notes[j]+12,.83,.72,time<2?.65:-.61)
      }
      play('bass',at+2.47,notes[0]+12,.39,.71)
      play('bass',at+3,notes[0],.8,.87)
    }else if(bar%2===1)play('bass',at+3.47,notes[0]+12,.38,.5)

    // A harp answers between the lead phrases. In the bridge it moves to
    // sixteenths and passes from one side of the balcony to the other.
    const pattern=bridge ? [1,3,5,6,2,4,5,7,3,5,6,5,2,4,6,4]
      : wide ? [1,4,5,6,3,5,7,5] : bar%2 ? [2,4,5,7,6,5,4,3] : [1,3,5,4,2,4,5,6]
    pattern.forEach((degree,i)=>{
      const velocity=[.86,.55,.72,.62,.78,.59,.74,.52][i%8]
      const time=at+i*4/pattern.length+(i%2?.023:0)
      play('harp',time,notes[degree],.8,velocity*(bridge?.98:wide?.81:.75),.54*Math.sin(bar*2+i*.86))
    })
    if([1,5,9,13,33,37,41,45,51,55].includes(bar)){
      for(const [time,j,g] of [[.03,3,.9],[.22,5,.88],[.42,6,.84],[.67,7,.73],[1,5,.6],[1.27,4,.5]])
        play('drop',at+time,notes[j]+12,.68,g,.74-time*1.18,-.9)
    }
    const fill=[7,15,23,31,39,47,57].includes(bar)
    const strength=wide?1.14:bridge?1:bar<8||bar>=50?.84:.95
    function hit(voice,time,vel,pan=0,len=1,note=0){
      play(voice,at+time,note,len,vel*strength,pan)
    }
    hit('kick',0,1)
    if(bar!==57){
      hit(bridge?'rim':'snare',2.018,[1,.87,.97,.92][bar%4]*(wide?.92:1))
      if(wide)hit('rim',2.029,.48,.27)
      if(wide||bridge||bar%2===0)hit('kick',1.51,wide?.78:.53)
      if(wide||bar%4===3)hit('kick',3.025,.74)
      if(wide&&bar%2)hit('kick',3.52,.52)
      if(bar%4===2)hit('snare',3.77,.21,-.29)
      for(let i=0;i<8;i++){
        if(!(bridge||wide)&&i%2===0)continue
        hit('shaker',i*.5+(i%2?.027:0),[.44,.7,.3,.82,.35,.66,.41,.91][i]*(wide?1.42:1),i%2?.42:-.37)
        if(bridge||wide)hit('shaker',i*.5+.254,i%2?.22:.35,-.48)
      }
      if(bridge||wide){
        hit('wood',.76,.95,-.47,.5,notes[2]+12)
        hit('wood',1.26,.63,.43,.5,notes[3]+12)
        hit('wood',2.76,.86,.31,.5,notes[1]+12)
        if(bar%2)hit('wood',3.49,.54,-.38,.5,notes[4]+12)
      }
      if([15,31,47].includes(bar)){
        hit('tom',2.77,.65,-.23,.57,'E3')
        hit('tom',3.28,.69,.14,.57,'B2')
        hit('tom',3.52,.76,.32,.57,'E2')
      }else if(fill){
        hit('snare',3.28,.25,-.18)
        hit('snare',3.53,.45,.1)
        hit('snare',3.76,.33,.24)
      }
    }
    if(fill||bar===27)hit('swell',2.25,1,0,1.75)
    if([0,8,16,24,32,40,50].includes(bar))hit('wash',0,bar===0?.47:wide?1.35:1,.16,4)
    else if(wide&&bar%2===0)hit('wash',0,.84,-.21,3)
    if(bridge&&bar%2===0)hit('swell',0,.75,-.34,1.4)
  }
  return parts.sort((a,b)=>a.beat-b.beat)
}
