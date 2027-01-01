// Lee un TXT de la 895. Mantener los textos y el resultado fuera del repositorio.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {cotejo895} from './carrera.mjs';

const suma=a=>Math.round(a.reduce((s,v)=>s+v,0)*100)/100;
const numero=x=>{
  assert(/^\d+(\.\d+)?$/.test(x)&&Number.isFinite(+x),'Falta una duración o una cuenta');
  return +x;
};
const dato=x=>x==='—'?null:numero(x);
const lee=(s,re,que)=>{
  const x=s.match(re);
  assert(x,'Falta '+que);
  return x.slice(1);
};

function apertura(s){
  const [mapa,entorno,reloj,modo,revision]=lee(s,
    /^895 · ([\w-]+) · (\d+×\d+ px · nivel \d+ · (?:PC|móvil, límite intencional)) · ([^·\n]+) · (Entrada A|A|B6) · ([\w.-]+)$/m,'la cabecera del tren');
  assert(!s.includes('INCOMPLETA'),'Hay una apertura incompleta');
  const tiene=/^Detalle local/m.test(s);
  const [respuestas,pedidos,fallos]=tiene?lee(s,/^Detalle local · respuestas (\d+) de (\d+) · errores (\d+)$/m,'el ayudante').map(numero):[];
  if(tiene)assert(respuestas>0&&pedidos>=respuestas&&!fallos,'Revisar las respuestas del ayudante');
  const [foto]=lee(s,/^Listo para quitar la foto ([\d.]+) ms/m,'la espera').map(numero);
  const [pico]=lee(s,/máximo en el primer segundo ([\d.—]+) ms/,'el primer segundo').map(dato);
  const [n,tirones]=lee(s,/^Ya visible durante 8 s · (\d+) intervalos · >16 ms (\d+)/m,'la ventana de ocho segundos').map(numero);
  const [ex10,ex16]=lee(s,/^Exceso visible sobre 10 ms ([\d.]+) ms · sobre 16 ms ([\d.]+) ms/m,'el exceso visible').map(numero);
  const [cuenta,conGPU]=lee(s,/^Visibles \| (\d+) \| (\d+) \| .+ \| .+ \| .+ \| .+ \| .+ \| \d+ \| \d+$/m,'los tiempos del dibujo').map(numero);
  assert(n===cuenta&&conGPU<=n&&tirones<=n&&ex16<=ex10,'Revisar los totales de la ventana');
  assert(s.includes('4 piezas medidas · visibles 4 ·'),'Hay piezas detrás de la foto');
  const tiempos=[],js=[],gpu=[],unir=[],armar=[],vagones=[];
  let anterior=0,uniones=0,usos=0;
  for(const linea of s.split('\n').filter(x=>x.startsWith('Tren '))){
    const q=linea.split(' | ');
    assert(q.length===16&&q[0]==='Tren '+vagones.length,'Falta o se repite una pieza');
    const i=numero(q[1]);
    assert(Number.isInteger(i)&&i>anterior,'Se superponen los cuadros del tren');
    anterior=i+1;
    tiempos.push(numero(q[6]),numero(q[9]));
    js.push(dato(q[7]),dato(q[10]));
    gpu.push(dato(q[8]),dato(q[11]));
    armar.push(numero(q[3]));
    unir.push(numero(q[5]),numero(q[15]));
    uniones+=numero(q[4]);
    usos+=numero(q[14]);
    vagones.push({cuadro:i,ms:numero(q[2]),lapso:suma(tiempos.slice(-2)),usos:numero(q[14]),uniones:numero(q[4])});
  }
  assert.equal(vagones.length,4,'No están las cuatro filas del tren');
  // Al redondear dos intervalos puede haber centésimas de diferencia. No se recalculan los totales de ocho segundos.
  const tr16=suma(tiempos.map(ms=>Math.max(0,ms-16)));
  const tr10=suma(tiempos.map(ms=>Math.max(0,ms-10)));
  assert(tr16<=ex16+.05&&tr10<=ex10+.05,'Los ocho intervalos exceden el total visible');
  const valida=vagones.every(q=>modo==='B6'?q.usos===1&&q.uniones===1:q.usos===0&&q.uniones===2);
  const total=a=>a.every(Number.isFinite)?suma(a):null;
  return {mapa,entorno,revision,modo,n,reloj,conGPU,...(tiene?{detalle:{respuestas,pedidos,fallos}}:{}),vagones,uniones,usos,valida,
    foto,pico,tirones,ex10,ex16,tr10,tr16,otros16:Math.max(0,suma([ex16,-tr16])),
    ventana:suma(tiempos),maximo:Math.max(...tiempos),armar:suma(armar),unir:suma(unir),
    js:total(js),gpu:reloj==='GPU EXT'?total(gpu):null};
}

export function comparaTren(texto){
  const s=texto.replace(/^\uFEFF/,'').replaceAll('\r','').trim();
  assert(s.startsWith('895 · ')&&!s.includes('INCOMPLETA'),'Usa el texto completo del ensayo del tren');
  const aperturas=s.split(/\n+(?=895 · )/).map(apertura);
  const mapas=[...new Set(aperturas.map(a=>a.mapa))];
  const plan=cotejo895(mapas,true);
  assert.equal(plan.length,aperturas.length,'Faltan recorridos o hay registros duplicados');
  for(const [i,a] of aperturas.entries()){
    assert.equal(a.mapa,plan[i].m,'Cambió el orden de los mapas');
    assert.equal(a.modo,({entrada:'Entrada A',base:'A',ruedas:'B6'})[plan[i].modo],'Par fuera de orden');
    assert.equal(a.entorno,aperturas[0].entorno,'Cambio de resolución, plataforma o nivel');
    assert.equal(a.revision,aperturas[0].revision,'Cambio de revisión');
    assert.equal(!!a.detalle,!!aperturas[0].detalle,'Se mezclaron archivos con y sin confirmación del ayudante');
  }
  const campos='unir armar ventana maximo tr10 tr16 js gpu foto pico tirones ex10 ex16 otros16'.split(' ');
  const pares=[];
  for(let i=0;i<aperturas.length;i+=5)for(const j of [1,3]){
    const x=aperturas[i+j],y=aperturas[i+j+1],[a,b]=x.modo==='A'?[x,y]:[y,x];
    const diferencia=k=>[a[k],b[k]].every(Number.isFinite)?suma([a[k],-b[k]]):null;
    pares.push({mapa:x.mapa,orden:x===a?'AB':'BA',valida:a.valida&&b.valida,
      ganancia:Object.fromEntries(campos.map(k=>[k,diferencia(k)]))});
  }
  return {aperturas,pares};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const r=comparaTren(readFileSync(process.argv[2]||0,'utf8'));
  console.log(JSON.stringify(r,null,2));
}
