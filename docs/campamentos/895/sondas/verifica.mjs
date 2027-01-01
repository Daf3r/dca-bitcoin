// Autocomprobación sin rendimiento real. Node 24, sin navegador, sin cifras del usuario.
import assert from 'node:assert/strict';
import {informe895} from './pares.mjs';

const dt=[8,18,19,20,21,22,14,7,11,12];
const d={mapa:'ensayo',an:640,al:360,nivel:0,n:0,t:[],js:[],gpu:[],sombra:[],espejo:[],prog:[],tex:[],mat:[],geo:[],
  fase:[],entrada:500,primerEnvio:520,previos:[[20,47]],alarma:true,reloj:true,disjunta:false,
  soportaGC:false,pausas:[],largas:[[520,580]],antes:[1,2,3,4],pendientes:0,perdidas:0,resolucion:'normal',ligero:false};
for(let t=d.entrada;t<90100;){
  const i=d.n++,k=i%dt.length;
  d.t.push(t);d.fase.push(t<60000?-1:Math.floor((t-60000)/5000));
  d.sombra.push(i%5===0);d.espejo.push(i%5===1);
  d.js.push([1,17,6,18,5,3,13,2,4,2][k]);d.gpu.push([3,5,18,18,6,0,9,6,5,11][k]);
  for(const c of ['mat','geo','prog','tex'])d[c].push(i===1?1:0);
  t+=dt[k];
}
const {corto,largo}=informe895(d);
const eventos=q=>q.split('\n').filter(x=>/^\d+\.\d+ \| (?:inicio seco|lluvia|seco)/.test(x));
const peores=eventos(corto), todos=eventos(largo);
const idx=d.t.filter((t,i)=>t<90000 && d.t[i+1]-t>16);
assert.equal(todos.length,idx.length);
const comunes=idx.filter((_,i)=>i%5===2).length;
const j=d.t.map((_,i)=>i%10===3?1:0);
const prueba=informe895({...d,prog:j,fuera:j,tex:j,huesos:j,inicial:j});
assert(prueba.corto.includes('Ambos >16 · '+comunes+' · con P '+comunes+' · con T '+comunes+' · con P y T '+comunes+' · sin P ni T 0'));
assert(prueba.corto.includes('enlace dentro del dibujo 0 · alguna fuente de textura nueva '+comunes));
assert(prueba.largo.includes('P fuera del dibujo 1,T huesos 1,T fuentes nuevas 1'));
assert.equal(peores.length,30);
assert.deepEqual(peores,[...todos].sort((a,b)=>+b.split(' | ')[2]-a.split(' | ')[2]).slice(0,30));
assert(todos.every((q,i)=>q.startsWith((idx[i]/1000).toFixed(3)+' | ')));
for(const [i,k] of ['JS','GPU','ambos','ninguno','sin dato'].entries())assert.equal(todos[i].split(' | ')[5],k);
assert(todos[0].endsWith('P1,T1,G1,M1,tarea larga'));
assert.match(corto,/85–90 lluvia 3/);assert.match(corto,/GC no observable/);
assert(!corto.includes('INCOMPLETA'));assert(!corto.includes('NaN'));
const res=corto.split('\n').find(q=>q.startsWith('Total | ')).split(' | ').slice(1).map(Number);
assert.equal(res[1],idx.length);assert.equal(res.slice(2).reduce((s,x)=>s+x,0),idx.length);
for (const caso of [{disjunta:true},{reloj:false}]) {
  const salida=eventos(informe895({...d,...caso}).largo);
  assert(salida.every(q=>q.includes(' | — | sin dato | ')));
}
const limpio=informe895({...d,pausas:[[511,519]],soportaGC:true});
assert(eventos(limpio.largo)[0].includes('GC registrado'));
assert(informe895({...d,n:200}).corto.includes('INCOMPLETA'));
console.log('895 · intervalos, tandas, alertas, porcentajes, selección de 30 y contador ausente o discontinuo verificados.');
// Si dos lecturas se ven iguales a centésimas, se ordena con la precisión disponible antes de redondear.
const sim={...d,t:[0,16,36.001,56.005,65],n:5};
const precisa=eventos(informe895(sim).corto);
assert.equal(precisa.length,2);
assert(precisa[0].startsWith('0.036 | inicio seco | 20.00'));
assert(precisa[1].startsWith('0.016 | inicio seco | 20.00'));

// El ensayo corto usa la 895 desde la preparación hasta ocho segundos
// después de levantar la foto. No debe fingir que también probó el clima.
const {cotejo895}=await import('./carrera.mjs');
const listas=[{id:'mar'},{id:'lago'},{id:'isla'},{id:'tren'},{id:'nube'},{id:'rio'},{id:'bosque'}];
const plan=cotejo895(listas);
assert.equal(plan.length,6*listas.length);
for(const m of listas){
  const r=plan.filter(q=>q.m===m).map(q=>q.modo);
  assert.deepEqual(r,r.slice().reverse());
  assert.deepEqual([...r].sort(),['base','base','no','no','si','si']);
}
for(let j=0;j<2;j++)assert.equal(new Set(plan.slice(j*18,j*18+18).filter((_,i)=>i%6===0).map(x=>x.modo)).size,3);
const ventana=8000,montado=d.t[3],fin=d.t.findIndex(x=>x>=montado+ventana)+1;
const muestra={...d,n:fin,montado,detras:3,ventana};
const c=informe895(muestra);
for(const s of [c.corto,c.largo]){
  assert(!/INCOMPLETA|lluvia|60–90|hasta 60|85–90/.test(s));
  assert(s.includes('Ya visible durante 8 s · '+(fin-4)+' intervalos'));
  assert(s.includes('Visibles | '+(fin-4)+' | '));
  assert(s.includes('Exceso visible sobre 10 ms'));
  assert(s.includes('Detrás de la foto | 3 |'));
}
assert.equal(c.largo.split('\n').filter(x=>x.includes(' | visible | ')).length,
  d.t.slice(3,fin-1).filter((x,j)=>d.t[j+4]-x>16).length);
assert(informe895({...muestra,n:fin-2}).corto.includes('INCOMPLETA'));
assert(informe895({...muestra,ventana:0}).corto.includes('INCOMPLETA'));
console.log('895 · cotejo de aperturas, orden equilibrado y cortes de la ventana verificados.');

// La primera apertura queda fuera de ambos pares. En la segunda mitad se invierte la dirección.
for(const n of [1,2,4,5,9]){
  const mapas=Array.from({length:n},(_,i)=>i);
  const pruebas=cotejo895(mapas,true);
  assert.equal(pruebas.length,n*5);
  for(const m of mapas){
    const fila=pruebas.filter(q=>q.m===m).map(q=>q.modo);
    const par=m%2?['ruedas','base']:['base','ruedas'];
    assert.deepEqual(fila,['entrada',...par,...par.slice().reverse()]);
  }
}
const trabajos=[{tipo:'patios',a:1.23,b:5.67,i:0}];
for(const parte of [0,1,2,3]){
  const i=40+15*parte;
  const tarea=(tipo,j)=>({tipo,parte,i:j,a:d.t[j],b:d.t[j]+.3});
  trabajos.push(tarea('pieza',i),tarea('une',i),tarea('une',i+1));
}
const propuesta={...muestra,trabajos};
for(const s of Object.values(informe895(propuesta))){
  assert(s.includes('4 piezas medidas · visibles 4 · grupos de lejos en toda la prueba 8'));
  assert(s.includes('Talleres · comienzo 1.23 ms · construcción 4.44 ms'));
  assert.equal((s.match(/^Tren \d+ \|/gm)||[]).length,4);
  assert.equal((s.match(/ \| 0\.30 \| 2 \| 0\.60 \|/g)||[]).length,4);
  assert(!s.includes('INCOMPLETA'));
}
assert(informe895({...propuesta,trabajos:trabajos.slice(0,-3)}).corto.includes('INCOMPLETA'));
assert(informe895({...propuesta,trabajos:trabajos.map(q=>({...q,b:q.b+500}))}).largo.includes('INCOMPLETA'));
const sin=trabajos.filter(q=>q.tipo!=='une');
assert(informe895({...propuesta,trabajos:sin}).corto.includes('grupos de lejos en toda la prueba 0'));
const ahorro=trabajos.map(q=>q.tipo==='une'&&q.i===40+q.parte*15?{...q,tipo:'reusa'}:q);
for(const salida of Object.values(informe895({...propuesta,trabajos:ahorro}))){
  assert(salida.includes('grupos de lejos en toda la prueba 4 · reutilizados 4'));
  const filas=salida.split('\n').filter(f=>f.startsWith('Tren ')).map(f=>f.split(' | '));
  assert.equal(filas.length,4);
  assert(filas.every(f=>f.length===16&&f[4]==='1'&&f[5]==='0.30'&&f[14]==='1'&&f[15]==='0.30'));
}
assert(!informe895(muestra).largo.includes('Apertura del tren'));
console.log('895 · apertura inicial separada, pares invertidos y dos cuadros por pieza verificados.');

// La lectura del informe no debe confundir la primera apertura con el control de cada par.
const {comparaTren}=await import('./compara-tren.mjs');
const muestraTren=({m,modo})=>informe895({...propuesta,mapa:m,revision:'abcdef12',
  tanda:({entrada:'Entrada A',base:'A',ruedas:'B6'})[modo],trabajos:modo==='ruedas'?ahorro:trabajos});
const serie=cotejo895(['mar','sol','campo','lago','cima'],true).map(muestraTren);
for(const tipo of ['corto','largo']){
  const txt=serie.map(a=>a[tipo]).join('\n\n');
  const {aperturas,pares}=comparaTren('\uFEFF'+txt.replaceAll('\n','\r\n'));
  const parte='Detalle local · respuestas 7 de 8 · errores 0';
  const con=txt.replaceAll('Primer dibujo desde el inicio',parte+'\nPrimer dibujo desde el inicio');
  const actual=comparaTren(con);
  assert.deepEqual(actual.pares,pares);
  assert(actual.aperturas.every(q=>q.detalle.respuestas===7&&q.detalle.pedidos===8&&!q.detalle.fallos));
  for(const reemplazo of ['',parte.replace('7 de 8','9 de 8'),parte.replace('7 de 8','0 de 8'),parte.replace('errores 0','errores 1')]){
    assert.throws(()=>comparaTren(con.replace(parte,reemplazo)));
  }
  assert.equal(aperturas.length,25);
  assert.equal(pares.length,10);
  assert.deepEqual(pares.map(a=>a.orden).slice(0,4),['AB','BA','BA','AB']);
  assert(aperturas.every(a=>a.valida&&a.gpu===null&&a.vagones.length===4));
  assert(pares.every(a=>a.valida&&a.ganancia.gpu===null&&a.ganancia.tr16===0&&a.ganancia.unir===0));
  const invalido=txt.replace(' | 0.30 | 2 | 0.60 |',' | 0.30 | 1 | 0.60 |');
  assert.equal(comparaTren(invalido).aperturas[0].valida,false);
  for(const mal of [txt.replace('640×360','640×359'),txt.replace('Tren 0','Tren 2'),txt.replace('Entrada A','A'),
    txt.replace('abcdef12','abcdef11'),txt.slice(0,txt.lastIndexOf('\n895 ·'))]){
    assert.throws(()=>comparaTren(mal));
  }
}
console.log('895 · lectura de los dos informes, control de las entradas, GPU ausente y pares validados.');
