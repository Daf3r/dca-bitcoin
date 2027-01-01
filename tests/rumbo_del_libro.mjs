// 258 · Todos los importes son ficticios. El itinerario se reconstruye
// en el dispositivo a partir de los movimientos ya ordenados del libro.
import assert from 'node:assert/strict';
import {textoMeta, textoApertura, resumen,etapaSiguiente,semana} from '../app/static/lib.js';
import {enTurnos, paradaEstrenada, plazoCercano, rumboDelLibro, tramoDeCompra} from '../app/static/rumbo.js';
import {REGIONES, album, conFoto, estaHecho, lugarDeParada, metros, paseo, propios, visitado} from '../app/static/orilla.js';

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

// 434 · El comprobante enseña la parada que la compra tenía delante aquel día.
{
  const xs=habitual(14), libro=resumen(xs,50000,xs.at(-1).fecha);
  const ultima=libro.items.at(-1), hoy=rumboDelLibro(libro,ultima.fecha).paradas[0];
  const t=tramoDeCompra(libro.items,ultima.id);
  if(!t.llega)assert.deepEqual([t.m,t.desde],[hoy.m,hoy.desde],'La última compra comparte la meta del Resumen');
  let llegadas=0;
  for(const [i,c] of libro.items.entries()){
    const tr=tramoDeCompra(libro.items,c.id);
    if(!tr)continue;
    assert.ok(tr.p>=0&&tr.q<=1&&tr.p<=tr.q,'El avance no retrocede con una compra');
    assert.equal(tr.llega,tr.q===1);
    assert.equal(tr.llega?c.satsAcum>=tr.m:c.satsAcum<tr.m,true);
    if(tr.llega){llegadas++;assert.ok(c.satsAcum-c.sats<tr.m,'La llegada pertenece a la compra que la cruza');}
    // Lo que se anote después no cambia un recibo ya emitido.
    assert.deepEqual(tr,tramoDeCompra(libro.items.slice(0,i+1),c.id));
  }
  assert.ok(llegadas>=2);
  assert.equal(tramoDeCompra(libro.items,9999),null);
  const conVenta=resumen([...xs,mov(14*7,5000,{tipo:'venta'})],50000,dia(14*7));
  assert.equal(tramoDeCompra(conVenta.items,conVenta.items.at(-1).id),null);
}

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

// 259 · Una sola extra hoy, seguida de aportes al cierre de cada periodo.
{
  const { compararAportes }=await import('../app/static/rumbo.js');
  const probar=(falta,adicional,importe=50,precio=65000,unidad='usd',cada='semana',hoy='2028-01-31')=>
    compararAportes(falta,{importe,unidad,cada,adicional},precio,hoy);
  const a=probar(250000,100);
  assert.deepEqual(a.habitual,{aporte:76923,n:4,fecha:'2028-02-28'});
  assert.deepEqual(a.conExtra,{aporte:76923,n:2,fecha:'2028-02-14'});
  assert.equal(a.extra,153846);
  assert.equal(a.resta,96154);
  assert.equal(a.ahorra,2);
  const b=probar(153846,100);
  assert.equal(b.resta,0);
  assert.equal(b.conExtra.fecha,'2028-01-31');
  assert.equal(b.conExtra.n,0);
  assert.equal(probar(153847,100).conExtra.n,1,'No se redondea hacia abajo el último aporte');
  assert.deepEqual(probar(200000,0).habitual,probar(200000,0).conExtra);
  assert.deepEqual(probar(200000,200000,100000,null,'sats','mes').habitual,{aporte:100000,n:2,fecha:'2028-03-31'});
  assert.equal(probar(150001,50001,100000,null,'sats','mes').conExtra.fecha,'2028-02-29');
  assert.equal(probar(150001,50001,100000,null,'sats','dos-semanas').conExtra.fecha,'2028-02-14');
  assert.equal(probar(300000,100000,1,null,'sats').conExtra.fecha,null);
  assert.equal(probar(999999,0,0.01,1000000).habitual.aporte,1);
  assert.equal(probar(333333,100,50,30000).extra,333333,'Cada aporte en USD trunca su propia fracción de sat');
  for(const valor of [-1,.001,Number.NaN,Infinity,1e22])assert.equal(probar(300000,valor),null);
  for(const valor of [null,0,-1,Number.NaN,Infinity])assert.equal(probar(300000,50,30,valor),null);
  assert.equal(probar(100,0,0),null);
  assert.equal(probar(101,5.5,10,null,'sats'),null);
  assert.equal(probar(101,0,10.1,null,'sats'),null);
  assert.equal(probar(10,0.01,10,2000000),null);
  assert.equal(probar(10,0,10,30000,'btc'),null);
  assert.equal(probar(10,0,10,30000,'usd','hora'),null);
  assert.equal(probar(-10,0),null);
  assert.equal(probar(100,21e14+1,1,null,'sats'),null);
}
console.log('OK · simulador con una sola compra adicional y plazos independientes');

// 260 · Ni la carta ni el mapa abrevian una cantidad a otra que todavía no se ha alcanzado.
for(const [m,label] of [[1,'1 sat'],[930,'930 sats'],[8501,'8.501k sats'],[10000,'10k sats'],[3250000,'3.25M sats'],[3275000,'3.275M sats'],[3501251,'3,501,251 sats'],[125000000,'1.25 BTC'],[125000001,'1.25000001 BTC'],[21e14,'21,000,000 BTC']]){
  assert.equal(textoMeta(m),label);
  assert.ok(textoApertura({abre_sats:m}).endsWith(label));
}
for(const [falta,texto] of [[1,'≈ 1 semana'],[20000,'≈ 1 semana'],[20001,'≈ 2 semanas'],[80000,'≈ 4 semanas'],[200000,'≈ 10 semanas'],[800000,'≈ 10 meses'],[6000000,'Más de cinco años']]){
  assert.equal(plazoCercano(falta,{porSemana:20000}),texto);
}
assert.equal(plazoCercano(50000,null),'');
console.log('OK · plazos en semanas y metas exactas del mapa y las cartas');

// 261 · La llegada pertenece a una compra nueva al final del libro.
// Entrar en una escena, editar, importar o volver a la misma altura no la repite.
{
  const antes=[compra(-1,4100000,{extra:true}),...habitual(3)];
  const r=plan(antes);
  const entrada=(xs,y,id=y.id,paradas=plan(xs).paradas)=>{
    const a=resumen(xs,65000,dia(31));
    const b=resumen([...xs,y],65000,dia(31));
    return paradaEstrenada(a,b,id,paradas);
  };
  const delta=r.paradas[0].m-4160000;
  const final=mov(15,delta,{extra:true});
  assert.equal(entrada(antes,mov(15,delta-1)),null);
  assert.deepEqual(entrada(antes,final),r.paradas[0]);
  assert.deepEqual(entrada(antes,mov(15,900000)),r.paradas.at(-1));
  assert.equal(entrada(antes,final,999),null);
  assert.equal(entrada(antes,mov(8,delta)),null,'Un apunte atrasado deja que la ruta se reconstruya en silencio');
  assert.equal(entrada(antes,mov(15,delta,{tipo:'venta'})),null);
  assert.equal(entrada(antes,final,final.id,[{...r.paradas[0],permanente:true}]),null);
  const ida=[...antes,final,mov(16,delta,{tipo:'venta'})];
  assert.equal(entrada(ida,mov(17,delta),117,r.paradas),null,'Recuperar la altura de antes no estrena esa parada');
  const edicion=resumen([...antes.slice(0,-1),{...antes.at(-1),sats:20000+delta}],65000,dia(31));
  assert.equal(paradaEstrenada(resumen(antes,65000,dia(31)),edicion,edicion.items.at(-1).id,r.paradas),null);
  assert.equal(entrada([mov(0,1350)],mov(1,8650)).m,10000);
  assert.equal(plan([mov(0,1350),mov(1,8650)]).ultima.m,10000);
}
console.log('OK · solo estrena una parada una compra nueva que la alcanza por primera vez');

// 262 · Un presupuesto menor se debe notar en semanas, no en semestres.
{
  const base=[compra(-1,3060000,{extra:true}),...habitual(20,76923).map(x=>({...x,monto:50}))];
  const pequenas=Array.from({length:17},(_,i)=>compra(20+i,7692,{monto:5}));
  const primera=plan(base);
  for (let i=1;i<=2;i++){
    const p=plan([...base,...pequenas.slice(0,i)]);
    assert.equal(p.ritmo.aporteUSD,50,'Un par de semanas no sustituye el presupuesto habitual');
    assert.equal(p.paradas[0].m,primera.paradas[0].m);
  }
  for (let i=3;i<=pequenas.length;i++){
    const xs=[...base,...pequenas.slice(0,i)];
    const saldo=4598460+i*7692;
    const p=plan(xs);
    assert.equal(p.ritmo.aporteUSD,5);
    assert.equal(p.ritmo.porSemana,7692);
    assert.ok(p.paradas[0].m-saldo<=3*7692);
    assert.equal(plan([...xs,mov((i+19)*7+1,150000,{extra:true})]).ritmo.aporteUSD,5);
    valida(p,saldo);
  }
  const nuevas=[...base,...pequenas.slice(0,4)];
  const partida=plan([...nuevas,compra(24,3000,{monto:2}),mov(169,4692,{monto:3})]);
  assert.equal(partida.ritmo.aporteUSD,5);
  const salida=plan([...nuevas,mov(162,2400,{tipo:'venta'})]);
  assert.equal(salida.ritmo.porSemana,7592,'La ventana de salidas no se reinicia al reducir el aporte');
  const sube=plan([...base,...habitual(3,153846).map((_,i)=>compra(20+i,153846,{monto:100,extra:true}))]);
  assert.equal(sube.ritmo.aporteUSD,50);
  assert.equal(sube.ritmo.porSemana,76923*20/23,'Una semana con solo extras sigue siendo una semana sin compra habitual');
}
console.log('OK · el recorrido se acerca si baja el presupuesto y las extras no se convierten en una cuota');

// Cada lugar conserva la llegada más reciente que estrenó su altura.
// Un saldo menor o recuperar terreno no reescriben el álbum.
{
  const x=[mov(0,1350),mov(1,8650),mov(2,15000)];
  const a=plan(x);
  assert.deepEqual(a.pasadas.map(p=>[p.m,p.fecha]),[[10000,dia(1)],[25000,dia(2)]]);
  const y=[...x,mov(3,16000,{tipo:'venta'}),mov(4,16000)];
  assert.deepEqual(plan(y).pasadas,a.pasadas);
  assert.equal(plan([]).pasadas.length,0);
  assert.equal(plan(habitual(7),dia(2)).pasadas.length,0);
  const larga=plan(habitual(100,3200)), repetidas=album(larga);
  assert.ok(repetidas.length>6&&repetidas.length<=larga.pasadas.length);
  assert.equal(new Set(repetidas.map(p=>lugarDeParada(p).id)).size,repetidas.length,'Un recuerdo por lugar');
  assert.equal(repetidas.at(-1).m,larga.ultima.m);
  assert.equal(repetidas.every((p,i)=>i===0||p.m>repetidas[i-1].m),true);
  assert.deepEqual(plan(habitual(100,3200),dia(850),13000).pasadas,larga.pasadas);
}
console.log('OK · un recuerdo por lugar, independiente de las etapas históricas y de la cotización');

// 516 · La orilla: del libro a los metros y al lugar.
{
  const todos=REGIONES.flatMap(r=>r.lugares);
  assert.equal(todos.length,36);
  assert.equal(new Set(todos.map(l=>l[0])).size,36);
  for(const r of REGIONES)assert.equal(new Set(r.lugares.map(l=>l[2])).size,6,'Uno de cada clase en '+r.nombre);
  todos.forEach((l,i)=>assert.notEqual(l[2],todos[(i+1)%36][2],'Dos seguidos de la misma clase: '+l[1]));
  // El libro de la página del dueño: 3,891,623 sats a 47,000 por semana, con la parada anterior en 3,845,000.
  const orden=n=>({orden:80+n});
  const ruta={pasadas:[{desde:3750000,m:3845000,...orden(0),turno:0,fecha:'2026-12-08'}],paradas:[
    {desde:3845000,m:3940000,...orden(1),turno:1,permanente:false},{desde:3940000,m:4000000,...orden(2),turno:2,permanente:true},
    {desde:4000000,m:4095000,...orden(3),turno:2,permanente:false}]};
  const l=paseo(ruta), en=s=>metros(l,s);
  assert.deepEqual(l.map(p=>[p.id,p.x]),[['faro',0],['molino',18],['arco',45],['embarcadero',72]],'Una etapa mide el doble y no gasta turno');
  assert.deepEqual(l.map(p=>p.region),['lago','lago','lago','lago']);
  assert.equal(en(3845000),0);
  assert.equal(en(3940000),18);
  assert.equal((en(3911623)-en(3891623)).toFixed(1),'3.8','20,000 sats son 3.8 metros');
  assert.equal((en(3891623)/18).toFixed(2),'0.49');
  assert.deepEqual(l.filter(p=>p.m>3891623&&p.m<=4291623).map(p=>p.id),['molino','arco','embarcadero'],'400,000 pasan tres lugares');
  assert.equal(en(9e6),72,'Más allá de lo que se conoce, en el último');
  assert.equal(metros([],1),0);

  // El mismo libro, de verdad: el número de una parada no cambia con lo que venga después.
  const mas=[compra(-1,3400000,{extra:true}),...habitual(120,47000)], ids=new Map();
  for(let n=52;n<=mas.length;n++){
    const r=plan(mas.slice(0,n)), v=paseo(r);
    for(const p of v){
      if(ids.has(p.m)&&p.fecha)assert.equal(ids.get(p.m),p.id,'La parada de '+p.m+' cambió de lugar');
      if(p.fecha)ids.set(p.m,p.id);
    }
    for(const [i,p] of v.entries())if(i){
      assert.ok(p.x>v[i-1].x&&p.m>v[i-1].m);
      if(!p.permanente&&!v[i-1].permanente)assert.equal((p.turno-v[i-1].turno),1);
    }
    const x=metros(v,r.paradas[0].m-1), sig=v.find(p=>p.m===r.paradas[0].m);
    assert.ok(x<sig.x&&sig.x-x<18.01);
  }
  // Una venta que baja de una etapa recién cruzada: la etapa vuelve a ser la que sigue, una sola vez y sin fecha.
  const hasta=mas.findIndex((_,i)=>i>2&&plan(mas.slice(0,i+1)).pasadas.at(-1)?.m===4e6)+1, saldo=mas.slice(0,hasta).reduce((s,c)=>s+c.sats,0);
  const vende=sats=>[...mas.slice(0,hasta),{...compra(120,sats,{tipo:'venta'}),fecha:mas[hasta-1].fecha}];
  assert.ok(hasta>2&&saldo>=4e6);
  const baja=plan(vende(saldo-3999500)), vb=paseo(baja);
  assert.deepEqual(vb.filter(p=>p.m>=4e6).map(p=>[p.m,p.fecha]),[[4e6,undefined]]);
  assert.ok(baja.pasadas.some(p=>p.m===4e6),'La llegada se conserva en Historia');
  // Si baja de una parada corriente, se queda junto a ella.
  const ultima=vb.filter(p=>p.fecha).at(-1), menos=ultima.m-9000, vm=paseo(plan(vende(saldo-menos)));
  assert.equal(metros(vm,menos,true),vm.filter(p=>p.fecha).at(-1).x);
  assert.ok(metros(vm,menos)<metros(vm,menos,true));
  const fin=plan(mas), v=paseo(fin);
  assert.equal(v[0].id,'faro');
  assert.equal(v[0].turno,0);
  assert.ok(fin.pasadas.filter(p=>p.turno==null).length>10,'Lo de antes del paseo se conserva, con su lugar de siempre');
  assert.deepEqual(v.filter(p=>!p.permanente).slice(0,8).map(p=>p.id),['faro','molino','embarcadero','garzas','vado','ninfas','tren','ceiba']);
  assert.deepEqual(v.filter(p=>[6e6,7e6].includes(p.m)).map(p=>p.id),['acueducto','anfiteatro']);
  assert.ok(estaHecho('ninfas')&&!estaHecho('ceiba'));
  // El lugar que tenía la parada donde arranca no se pierde: su traje sigue disponible.
  const origen=fin.pasadas.find(p=>p.turno===0);
  assert.ok(visitado(fin,lugarDeParada({orden:origen.orden}).id));
  // Un libro que empieza ahora arranca en el faro.
  const nuevo=rumboDelLibro(resumen([{id:1,fecha:'2027-02-01',tipo:'compra',sats:3000,monto:2,precio:50000}],50000,'2027-02-01'),'2027-02-01');
  assert.deepEqual(paseo(nuevo).map(p=>p.id),['faro','molino','embarcadero']);
  assert.ok(metros(paseo(nuevo),3000)<0&&metros(paseo(nuevo),3000)>-18);
}
console.log('OK · la orilla: 20,000 sats son 3.8 metros, 400,000 pasan tres lugares y cada número tiene el suyo');

// 667 · Un mapa con sus propias paradas las cuenta desde el día en que empieza: lo ya caminado conserva su lugar.
{
  const mia=propios('remiendo');
  assert.equal(mia.length,12);
  assert.equal(new Set(mia.slice(0,6).map(l=>l.clase)).size,6,'Una de cada clase');
  mia.forEach((l,i)=>assert.notEqual(l.clase,mia[(i+1)%12].clase,'Dos seguidas de la misma clase: '+l.nombre));
  assert.ok(mia.every(l=>estaHecho(l.id)));
  assert.ok(mia.every(l=>conFoto(l.id)),'(692) Cada una con su foto');
  assert.equal(propios('valle'),undefined);
  // (834, 901) Las de la tortuga y las de las islas: las seis de su orilla, de una clase cada una, y después las del lago.
  for (const suyas of [propios('tortuga'),propios('islas')]) {
  assert.equal(suyas.length,12);
  assert.equal(new Set(suyas.slice(0,6).map(l=>l.clase)).size,6,'Una de cada clase');
  suyas.forEach((l,i)=>assert.notEqual(l.clase,suyas[(i+1)%12].clase,'Dos seguidas de la misma clase: '+l.nombre));
  assert.ok(suyas.every(l=>estaHecho(l.id)));
  }
  // Dos paradas de antes, la etapa de 4 millones ya en este mapa y lo que viene. `orden` y `etapas` son los de siguientes().
  const p=(orden,etapas,m,mas={})=>({orden,etapas,m,desde:m-1,permanente:false,...mas});
  const pasadas=[p(80,16,3845000,{fecha:'2026-12-09'}),p(81,16,3940000,{fecha:'2026-12-20'}),p(82,16,4000000,{fecha:'2027-01-02',permanente:true}),p(83,17,4095000,{fecha:'2027-01-05'})];
  const paradas=[p(84,17,4190000),p(85,17,4285000),p(86,17,4380000)], donde=(ruta,mapa)=>[...ruta.pasadas,...ruta.paradas].map(q=>lugarDeParada(q,mapa).id);
  const aqui=enTurnos(pasadas,paradas,'2026-12-27'), alla=enTurnos(pasadas,paradas,undefined);
  assert.deepEqual(aqui.pasadas.map(q=>q.suya),[undefined,undefined,0,0]);
  assert.deepEqual(donde(aqui,'remiendo'),[...donde(alla,'valle').slice(0,2),'arco','alfiletero','telar','relojes','gata']);
  assert.ok(alla.paradas.every(q=>!('suya' in q)),'En los demás mapas no se cuenta nada más');
  // Con otra parada pasada, las que ya tenían su lugar lo conservan.
  const luego=enTurnos([...pasadas,{...paradas[0],fecha:'2027-01-19'}],paradas.slice(1),'2026-12-27');
  assert.deepEqual(donde(luego,'remiendo'),donde(aqui,'remiendo'));
  assert.equal(lugarDeParada({m:5e6,orden:90,turno:9,suya:7,permanente:true},'remiendo').id,'dedal');
  assert.equal(lugarDeParada({m:6e6,orden:99,turno:18,suya:16,permanente:true},'remiendo').id,'puntada');
  assert.deepEqual([[0,1],[6,7],[7,9,5e6],[12,13],[16,18,6e6]].map(([suya,turno,m])=>lugarDeParada({m:m??1,orden:99,turno,suya,permanente:Boolean(m)},'tortuga').id),['hamaca','faro','aleta','hamaca','perla']);
  assert.deepEqual([[0,1],[6,7],[7,9,5e6],[12,13],[16,18,6e6]].map(([suya,turno,m])=>lugarDeParada({m:m??1,orden:99,turno,suya,permanente:Boolean(m)},'islas').id),['redmar','faro','granproa','redmar','campanaislas']);
}
console.log('OK · un mapa con paradas propias no le cambia el nombre a lo ya caminado');
