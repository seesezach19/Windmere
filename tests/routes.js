import {stairPoint} from '../keep/passages.js'
const climb=turns=>[stairPoint(0,1.47),...Array.from({length:turns*90+1},(_,i)=>stairPoint(Math.PI*2*i/90)),stairPoint(0,1.47)]
export const route=climb(2),upperRoute=climb(1)
