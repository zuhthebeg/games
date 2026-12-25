import {cues,strikeBuffer} from './foley.mjs'
for(const key of new Set(['slash','roll','rush','cut','warn','backhand','shatter','bite',...cues])){
 const clip=strikeBuffer(key,44100)
 self.postMessage([key,clip],[clip.buffer])
}
self.close()
