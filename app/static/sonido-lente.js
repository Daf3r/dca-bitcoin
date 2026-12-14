// 251 · Un solo generador de ambiente. Tanto el paneo como el volumen
// siguen al oyente. Se empieza a escuchar con un gesto y nunca se reactiva
// solo tras mandar el libro al fondo o apagar la pantalla.
import { calleSonora } from './ruta-lente.js';

export function calles() {
  let ctx,ruido,proximo,compas=0,posicion=1540,lluvia=false;
  const canales=new Map();
  const activo=()=>!!ctx;
  function situar() {
    for(const [id,{ganancia,pan}] of canales) {
      const {lado,volumen}=calleSonora(posicion,id);
      pan?.pan.setTargetAtTime(lado,ctx.currentTime,.21);
      const nivel=id==='lluvia'&&!lluvia?0:volumen;
      ganancia.gain.setTargetAtTime(nivel,ctx.currentTime,.25);
    }
  }
  function canal(id) {
    const ganancia=ctx.createGain();
    const pan=ctx.createStereoPanner?.();
    ganancia.gain.value=0;
    if(pan) ganancia.connect(pan).connect(ctx.destination);
    else ganancia.connect(ctx.destination);
    canales.set(id,{ganancia,pan});
  }
  function nota(id,hz,fin,seg,duracion,nivel,tipo='sine') {
    const t=ctx.currentTime+seg,voz=ctx.createOscillator(),amp=ctx.createGain();
    voz.type=tipo;
    voz.frequency.setValueAtTime(hz,t);
    voz.frequency.exponentialRampToValueAtTime(fin,t+duracion);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(nivel,t+.026);
    amp.gain.exponentialRampToValueAtTime(.0001,t+duracion);
    voz.connect(amp).connect(canales.get(id).ganancia);
    voz.start(t);
    voz.stop(t+duracion+.05);
  }
  function soplo(id,frec,nivel,t=0,duracion) {
    const inicio=ctx.currentTime+t;
    const fuente=ctx.createBufferSource(),amp=ctx.createGain(),filtro=ctx.createBiquadFilter();
    fuente.buffer=ruido;
    fuente.loop=true;
    filtro.type='bandpass';
    filtro.Q.value=.75;
    filtro.frequency.value=frec;
    amp.gain.value=nivel;
    if(duracion) {
      amp.gain.setValueAtTime(0,inicio);
      amp.gain.linearRampToValueAtTime(nivel,inicio+.021);
      amp.gain.exponentialRampToValueAtTime(.0001,inicio+duracion);
    }
    fuente.connect(filtro).connect(amp).connect(canales.get(id).ganancia);
    fuente.start(inicio,Math.random());
    if(duracion)fuente.stop(inicio+duracion+.025);
  }
  function tocar(id) {
    if(!ruido)return;
    if(id==='campana') {
      for(const hz of [392,784,1177,1593])nota(id,hz,hz*.998,0,2.7,.047*392/hz);
    } else if(id==='tren') {
      nota(id,486,441,0,1.5,.04,'triangle');
      nota(id,611,563,.06,1.4,.029,'triangle');
      for(let i=0;i<6;i++)soplo(id,850,.08,.7+i*.32,.28);
    } else if(id==='comal'){
      for(let i=0;i<8;i++)soplo(id,1700+Math.random()*2000,.028,i*.18,.06+Math.random()*.18);
    }
  }
  function ronda() {
    if(!ctx)return;
    if(compas%3===0)tocar('campana');
    if(compas%3===1)tocar('tren');
    if(compas%2===0)tocar('comal');
    compas++;
    proximo=setTimeout(ronda,5100);
  }
  function parar() {
    clearTimeout(proximo);
    const c=ctx;
    canales.clear();
    ctx=ruido=null;
    c?.close().catch(()=>{});
  }
  async function empezar() {
    if(ctx)return;
    const c=new (window.AudioContext??window.webkitAudioContext)();
    ctx=c;
    try {
      await c.resume();
      if(ctx!==c || document.hidden) {if(ctx===c) parar();return;}
      ruido=c.createBuffer(1,Math.round(c.sampleRate*2),c.sampleRate);
      const datos=ruido.getChannelData(0);
      for(let i=0;i<datos.length;i++) datos[i]=2*Math.random()-1;
      ['rio','lluvia','tren','campana','comal'].forEach(canal);
      situar();
      soplo('rio',730,.09);
      soplo('lluvia',3400,.045);
      compas=posicion>1830?1:0;
      ronda();
    } catch(e) {if(ctx===c) parar();throw e;}
  }
  function mover(x,mojado){posicion=x;lluvia=mojado;situar();}
  return {activo,empezar,parar,tocar,mover};
}
