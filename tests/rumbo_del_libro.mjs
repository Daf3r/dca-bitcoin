// 258 · Todos los importes son ficticios. El itinerario se reconstruye
// en el dispositivo a partir de los movimientos ya ordenados del libro.
import assert from 'node:assert/strict';
import {resumen,etapaSiguiente,semana} from '../app/static/lib.js';
import {rumboDelLibro} from '../app/static/rumbo.js';

const dia = i=>new Date(Date.UTC(2026,0,5+i)).toISOString().slice(0,10);
const mov = (d,sats,opts={})=>({id:d+100,fecha:dia(d),tipo:'compra',sats,monto:sats/2000,precio:50000,...opts});
const compra = (i,sats=20000,opts={})=>mov(i*7,sats,opts);
const habitual = (n,sats=20000,cada=1)=>Array.from({length:n},(_,i)=>compra(i*cada,sats));
const plan = (xs,hoy=xs.at(-1)?.fecha??dia(0),cotiza=50000)=>rumboDelLibro(resumen(xs,cotiza,hoy),hoy);
const cotas = x=>x.paradas.map(p=>p.m);
const valida = (r,saldo)=>{
  assert.ok(r.paradas.length<=3);
  let previo=saldo;
  for(const p of r.paradas){
    assert.ok(Number.isSafeInteger(p.m)&&p.m>previo&&p.m<=21e14,'Cada parada avanza sin salirse del límite');
    assert.ok(p.m<=etapaSiguiente(previo),'Nunca salta una etapa de la montaña');
    assert.ok(Number.isInteger(p.desde)&&p.desde>=0&&p.desde<=previo);
    previo=p.m;
  }
  assert.ok(!r.ritmo || (Number.isFinite(r.ritmo.porSemana)&&r.ritmo.porSemana>0));
};

{
  const vacio=plan([]);
  assert.equal(vacio.ritmo,null);
  assert.equal(vacio.motivo,'historial');
  assert.equal(plan(habitual(2)).ritmo,null);
  assert.deepEqual(cotas(plan([compra(0,1500)])),[10000,25000,50000]);
  assert.deepEqual(cotas(plan([compra(0,39500)])),[50000,75000,100000]);
  assert.equal(plan([compra(0,1500)]).ritmo,null,'El primer refugio no inventa una fecha');
  assert.equal(plan([compra(0,3200),compra(1,3200),compra(2,3200)]).paradas[0].m,10000,'Aprender el ritmo no aleja la primera parada');
  assert.equal(plan([mov(0,30),mov(0,25,{id:1}),mov(3,34),mov(5,20)]).ritmo,null,'Varios pagos la misma semana no bastan');
  assert.equal(plan(habitual(6).map(x=>({...x,extra:true}))).ritmo,null,'Las extraordinarias no son una rutina');
  const semanaNueva=plan(habitual(3));
  assert.equal(semanaNueva.ritmo.porSemana,20000,'Tres semanas enteras, sin dividir por seis meses');
  assert.equal(semanaNueva.ritmo.semanas,3);
  assert.equal(semanaNueva.ritmo.frecuencia,'semana');
  assert.equal(semanaNueva.ritmo.aporteUSD,10);
  assert.equal(semanaNueva.ritmo.aporteSats,20000);
  assert.equal(semanaNueva.paradas[0].m,100000,'Un hito próximo es también una parada');
  assert.equal(semanaNueva.paradas.length,3);
  valida(semanaNueva,60000);
  assert.equal(plan(habitual(4,60000,2)).ritmo.porSemana,30000);
  assert.equal(plan(habitual(4,60000,2)).ritmo.frecuencia,'dos-semanas');
  assert.equal(plan(habitual(4,60000,4)).ritmo.frecuencia,'mes');
  assert.equal(plan([compra(0),compra(1),compra(3),compra(4)]).ritmo.porSemana,16000,'El hueco cuenta');
  assert.equal(plan([compra(0),compra(1),compra(2,800000)]).ritmo.porSemana,20000,'Una compra aislada no agranda el siguiente tramo');
  const partida=plan([compra(0),compra(1),compra(2,13000),mov(15,7000)]);
  assert.equal(partida.ritmo.porSemana,20000);
}

{
  const xs = [compra(-1,4100000,{extra:true}),...habitual(3)];
  const a=plan(xs);
  const b=plan([...xs,compra(3)]);
  const extra=plan([...xs,mov(15,7000,{extra:true})]);
  assert.ok(a.paradas[0].m>4160000&&a.paradas[0].m<=4220000,'A una escala de millones, la próxima parada sigue a unas semanas');
  assert.deepEqual(cotas(a),cotas(b),'La compra habitual acerca la llegada');
  assert.deepEqual(cotas(extra),cotas(a),'La extra suma saldo sin alejar las paradas');
  assert.equal(extra.ritmo.porSemana,a.ritmo.porSemana);
  assert.deepEqual(plan([...xs].reverse(),dia(14),null),a,'Cotización y orden de entrada no afectan al plan');
  const resta=plan([...xs,mov(15,9000,{tipo:'venta'})]);
  assert.equal(resta.ritmo.porSemana,17000);
  assert.equal(resta.ultima,null,'Una salida nunca gana un sello');
  assert.equal(resta.paradas[0].m,a.paradas[0].m,'Se conserva el destino al hacer un gasto');
  const salida=plan([...xs,mov(15,100000,{tipo:'venta'})]);
  assert.equal(salida.ritmo,null);
  assert.equal(salida.motivo,'salidas');
  const pausa=plan(xs,dia(70));
  assert.equal(pausa.ritmo,null);
  assert.equal(pausa.motivo,'pausa');
  assert.equal(pausa.paradas[0].m,a.paradas[0].m,'Esperar no desplaza la bandera');
  const muyAntiguo=plan(xs,dia(412));
  assert.equal(muyAntiguo.ritmo,null);
  const otras=plan([...xs,...habitual(3,5000).map((_,i)=>compra(50+i,5000))]);
  assert.equal(otras.ritmo.porSemana,5000,'Las compras antiguas no inflan el ritmo actual');
  const llegada=plan([...xs,mov(15,a.paradas[0].m-4160000,{extra:true})]);
  assert.equal(llegada.ultima.m,a.paradas[0].m);
  assert.equal(llegada.ultima.fecha,dia(15));
  assert.equal(llegada.paradas[0].m,a.paradas[1].m);
  const salto=plan([...xs,mov(15,675000,{extra:true})]);
  valida(salto,4835000);
  assert.ok(salto.ultima.m>=a.paradas.at(-1).m&&salto.ultima.m<=4835000);
  assert.ok(salto.paradas[0].m-4835000<=60000,'Tras un gran salto, el siguiente tramo se vuelve a acercar');
  assert.equal(salto.ritmo.porSemana,20000);
}

{
  const xs=habitual(5,20000);
  const ida=plan(xs), caida=mov(29,10000,{tipo:'venta'}), vuelta=mov(30,10000,{extra:true});
  assert.equal(ida.ultima.m,100000);
  assert.deepEqual(plan([...xs,caida,vuelta]).ultima,ida.ultima,'Cruzar dos veces no duplica la primera llegada');
  assert.equal(plan([...xs,caida]).paradas[0].m,100000,'Al bajar queda al alcance la misma etapa');
  for(const inicial of [0,1,19997,55021,202125,1000115,4215000,190000000,21e14-4,21e14-3]){
    for(const n of [1,123,9100,200000]) {
      if(inicial+n*3>21e14)continue;
      const r=plan([compra(-1,inicial,{extra:true}),...habitual(3,n)]);
      valida(r,inicial+n*3);
      if(inicial+n*3<21e14)assert.ok(r.paradas[0].m-inicial-n*3<=n*3);
      else assert.equal(r.paradas.length,0);
    }
  }
  assert.equal(semana(dia(6))+1,semana(dia(7)));
}

{
  // Dos libros con el mismo saldo, distinto hábito. Una corrección de
  // tipo importa aunque no cambie el número de movimientos ni sus sats.
  const a=[compra(-4,2992000,{extra:true}),...habitual(4,2000)];
  const b=[compra(-4,2800000,{extra:true}),...habitual(4,50000)];
  const x=plan(a), y=plan(b);
  assert.ok(x.paradas[0].m < y.paradas[0].m);
  assert.equal(plan(a.map(c=>({...c,extra:true}))).ritmo,null);
  const viejo=habitual(9,60000), nuevos=habitual(3,2500).map((_,i)=>compra(i+40,2500));
  const retomado=plan([...viejo,...nuevos]);
  assert.ok(retomado.paradas[0].m-547500<=7500,'Al retomar tras muchos meses no espera la cuota del año pasado');
  assert.equal(plan([...viejo,...nuevos],dia(7)).ritmo,null,'Una fecha futura no sirve para estimar');
  assert.equal(plan([...habitual(4),mov(23,5000,{tipo:'venta',extra:true})]).ritmo.porSemana,18750);
}
{
  // Una salida pequeña no anuncia una nueva llegada. El destino tampoco
  // debe cambiar de una apertura a otra si solo se actualizó el precio.
  let semilla=915, saldo=0;
  const aleatorio=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647};
  const xs=[];
  for(let i=0;i<220;i++){
    const extra=aleatorio()<.32, venta=saldo>0 && aleatorio()<.2;
    const sats=Math.min(venta?saldo:Infinity,1+Math.floor(aleatorio()*(extra?2000000:55000)));
    const previo=plan(xs);
    xs.push(mov(i*3,sats,{tipo:venta?'venta':'compra',extra:!venta && extra}));
    saldo+=venta ? -sats : sats;
    const nuevo=plan(xs);
    valida(nuevo,saldo);
    if(venta)assert.deepEqual(nuevo.ultima,previo.ultima);
    if(!venta && extra && saldo < previo.paradas[0]?.m)assert.deepEqual(cotas(nuevo),cotas(previo));
    if(i%15===0)assert.deepEqual(nuevo,plan(xs,xs.at(-1).fecha,11000));
  }
}
{
  const {fijarR,rutaCercana}=await import('../app/static/estado.js');
  const compras=habitual(4);
  fijarR(resumen(compras,50000));
  const primera=rutaCercana();
  fijarR(resumen(compras,120000));
  assert.strictEqual(primera,rutaCercana(),'Al llegar otro precio se usa el itinerario anterior');
  fijarR(resumen(compras.map((c,i)=>({...c,extra:i===2})),120000));
  assert.notStrictEqual(primera,rutaCercana(),'Reclasificar una extra invalida la lectura aun con el mismo saldo');
  fijarR(resumen([],null));
  assert.equal(rutaCercana().paradas.length,0);
}
console.log('OK · ruta cercana, neto semanal, cruces, pausas, cumbres y límites');
