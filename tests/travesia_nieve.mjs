// La misma geometría debe dar exactamente las mismas coordenadas, zona,
// osos y cajas, incluso si el libro, el texto o el gorro impiden el trío.
// NIEVE_MEDIR=1 alterna las dos reglas sin contadores para cronometrarlas.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reglas} from './nieve_comun.mjs';

const leer = ruta=>readFileSync(new URL(ruta,import.meta.url),'utf8');
const escenas = JSON.parse(leer('osos_geo.json'));
const {actual,anterior,contar,reunir} = reglas(leer('../app/static/arte-osos.js'));
const codigo=reunir(`
  ${actual}
  ${anterior.replace('function sitioOsos','function sitio213')}
  export ${contar(anterior,'base')}
  export ${contar(actual,'nueva')}
`);
const m=await import('data:text/javascript;base64,'+Buffer.from(codigo).toString('base64'));
const medir=process.env.NIEVE_MEDIR==='1';
const cuenta=()=>({candidatos:0,visitados:0,intentos:0});
let n=0;
function iguales(nombre,g) {
  const previo=cuenta(),hoy=cuenta();
  const r=m.nueva(g,hoy);
  assert.deepEqual(r,m.base(g,previo),nombre);
  assert.ok(hoy.candidatos<=previo.candidatos && hoy.intentos<=previo.intentos,nombre);
  n++;
  return [previo,hoy];
}

function variantes(geo){
  const {W,H,sx,sy}=geo;
  const lista=[
    {textos:[[0,0,W,H]]}, {nieveMin:[],nieveHoy:[]}, {cara:[]},
    {meta:null,textos:[],sendero:[]}, {trio:false,cumple:true,aurora:true},
    {meta:[sx+5,sy,sx+57,sy+44]}, {H:15,W:15}, {ec:.42,sy:.25},
  ];
  // Distintas pendientes y cajas, incluidos vértices en filas enteras,
  // coordenadas fuera de campo y caminos al límite del apoyo.
  for(const inicial of [1,83,1777,202612]){
    let semilla=inicial;
    const azar=()=>{
      semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;
      return semilla/4294967296;
    };
    for(let i=0;i<10;i++){
      const x=sx-30+120*azar(),y=sy-45+110*azar();
      const mover=pts=>pts.map(([px,py])=>[px+azar()*8-4,i%3 ? py+azar()*10-5 : Math.round(py)]);
      lista.push({
        ec:.65+azar()*.95, sx:sx+azar()*16-8,sy:i%4?sy:Math.round(sy),
        textos:[...geo.textos,[x,y,x+azar()*88,y+azar()*75]],
        cara:mover(geo.cara),nieveMin:mover(geo.nieveMin),nieveHoy:mover(geo.nieveHoy),
        sendero:[...geo.sendero,[x+12,y]],trio:i%3!==2,aurora:i%2===1,cumple:i%4>=2,
      });
    }
  }
  return lista;
}

for(const [nombre,geo] of Object.entries(escenas)){
  const [a,b]=iguales(nombre,geo);
  console.log(nombre,'candidatos',a.candidatos,b.candidatos,'intentos',a.intentos,b.intentos);
  assert.ok(b.candidatos<a.candidatos/2,nombre+' · se descarta más de la mitad antes de ordenar');
  for(const [i,cambios] of variantes(geo).entries())iguales(nombre+' #'+i,{...geo,...cambios});
}
console.log('OK ·',n,'geometrías idénticas');

if(medir){
  const mediana=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)].toFixed(3);
  for(const [nombre,geo] of Object.entries(escenas)){
    const dt=[[],[]],fn=[m.sitio213,m.sitioOsos];
    assert.deepEqual(fn[0](geo),fn[1](geo),nombre);
    for(let r=0;r<19;r++){
      for(const indice of r%2?[1,0]:[0,1]){
        const inicio=performance.now();
        for(let j=0;j<8;j++)fn[indice](geo);
        if(r>=4)dt[indice].push((performance.now()-inicio)/8);
      }
    }
    console.log(nombre,'ms por búsqueda',...dt.map(mediana));
  }
}
