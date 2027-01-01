// Reloj artificial. Describe lo que hace una regla de presentación, sin medir GPU ni FPS del equipo.
import assert from 'node:assert/strict';
import {cadencia} from './ritmo.mjs';
function pista({hz,modo='comparar',trabajo=()=>1,pulsos=7200,temblor=0,apartir=720}) {
  const q=cadencia(), libre=modo==='libre', movil=modo==='movil';
  const paso=1000/hz, vueltas=[], intervalos=[];
  let anterior=0, indice=0, muestras=0, pasos=0,ultimo=0;
  for(let i=1;i<=pulsos;){
    const t=10+paso*i+temblor*Math.sin(i*7);
    const da=movil?(!anterior||t-anterior>=30):q.pinta(t,anterior,!libre);
    if(da){
      if(i>apartir){
        if(ultimo>0){intervalos.push(t-ultimo);vueltas.push(i-pasos);}
        ultimo=t;pasos=i;
        muestras++;
      }
      anterior=t;
      i+=trabajo(indice++);
    }else i++;
  }
  return {hz,modo,cada:q.cada,cuadros:muestras,frecuencia:Math.round(muestras*hz/(pulsos-apartir)*100)/100,
    ritmos:[...new Set(vueltas)].sort((a,b)=>a-b),sobreDiez:intervalos.filter(v=>v>10.00001).length,
    mayor:Math.round(Math.max(...intervalos)*1000)/1000};
}
const fijos=new Map([[200,2],[210,2],[220,2],[240,2],[300,3],[330,3],[360,3],[400,4],[480,4],[600,5]]);
for(const hz of [30,48,50,60,75,90,100,119,120,121,130,144,165,180,195,199,200,210,220,240,250,260,270,280,300,330,360,375,390,400,480,600]){
  const k=fijos.get(hz)??1;
  const original=pista({hz,modo:'libre'}),prueba=pista({hz});
  assert.equal(original.frecuencia,hz);
  assert.equal(prueba.cada,k===1?0:k,String(hz));
  assert.deepEqual(prueba.ritmos,[k]);
  assert.equal(prueba.frecuencia,hz/k);
  if(hz<=120)assert.equal(original.cuadros,prueba.cuadros);
}
for(const hz of [60,90,120])assert.equal(pista({hz,modo:'movil'}).frecuencia,30);
for(const hz of [60,90,120,144,165,180,240,360])assert.deepEqual(pista({hz,temblor:0.045}).ritmos,[fijos.get(hz)??1]);
for(const t of [2,3,4,6,10]) {
  const lento=pista({hz:240,trabajo:()=>t});
  assert.equal(lento.cada,0);
  assert.deepEqual(lento.ritmos,[t]);
}
for(const hz of [240,360,480]){
 const r=cadencia(),dt=1000/hz;
 let anterior=1,t=1;
 for(let i=0;i<300;i++){t+=dt;if(r.pinta(t,anterior,true))anterior=t;}
 assert.equal(r.cada,fijos.get(hz));
 assert(r.pinta(t+dt,anterior,false));assert.equal(r.cada,0);
 assert(r.pinta(0,anterior,true));assert(r.pinta(500,0,true));assert.equal(r.cada,0);
}
const f=()=>{let i=0;return ()=>[1,1,2,1,2,1,2,1][i++%8]};
for(const [id,hz,carga] of [['regular',240,()=>()=>1],['mixta',240,f],['justa',240,()=>()=>2],['alta',240,()=>()=>3],
 ['ciento cuarenta y cuatro',144,()=>()=>1],['sesenta',60,()=>()=>1],['trescientos sesenta',360,()=>()=>1]]){
 const par=['libre','comparar'].map(modo=>pista({hz,modo,trabajo:carga()}));
 if(id==='mixta'){
   assert.deepEqual(par[0].ritmos,[1,2]);
   assert.deepEqual(par[1].ritmos,[2]);
 }
 console.log(JSON.stringify({id,par}));
}

// Una frecuencia que baja a una fracción exacta de la anterior puede parecer un
// monitor rápido con todos los pulsos intermedios perdidos. No omitir el siguiente pulso.
for (const [desde,hasta] of [[300,150],[240,120],[240,60],[360,180],[480,240],[480,160],[600,200]]) {
  const r=cadencia();
  let a=1,t=a;
  for(let i=0;i<360;i++){t+=1000/desde;if(r.pinta(t,a,true))a=t;}
  assert(r.cada>0);
  for(let i=0;i<96;i++){
    t+=1000/hasta;
    assert(r.pinta(t,a,true),'Al pasar de '+desde+' a '+hasta+' se perdió el pulso '+i);
    a=t;
  }
  assert.equal(r.cada,0);
}
