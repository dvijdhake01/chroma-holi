// Short non-musical sound effects made from filtered procedural noise.
// No recordings, samples, music, or network dependencies are used.
let context;
export function playSfx(kind, enabled) {
  if (!enabled || !window.AudioContext) return;
  try {
    context ||= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(()=>{});
    const duration = kind==='restore' ? .34 : kind==='collect' ? .13 : .055;
    const buffer = context.createBuffer(1,Math.floor(context.sampleRate*duration),context.sampleRate);
    const samples = buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const t=i/samples.length;
      samples[i]=(Math.random()*2-1)*Math.pow(1-t,3)*Math.min(1,t*25);
    }
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    source.buffer=buffer;filter.type='bandpass';
    filter.frequency.value=kind==='restore'?2400:kind==='collect'?1700:kind==='wash'?900:450;
    filter.Q.value=.8;gain.gain.value=kind==='move'?.035:.14;
    source.connect(filter).connect(gain).connect(context.destination);source.start();
  } catch { /* The puzzle remains playable when audio is unavailable. */ }
}
