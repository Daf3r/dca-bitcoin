// node docs/campamentos/938/sondas/compara-dia.mjs recorrido.txt
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {opciones895} from './recorrido.mjs';

export function comparaDia(txt){
  const lineas=txt.replace(/^\uFEFF/,'').split(/\r?\n/);
  if(lineas.some(l=>l.includes('INCOMPLETA')))throw Error('No terminó la medición');
  const q=lineas.filter(s=>s.startsWith('TRAMO895 ')).map(s=>JSON.parse(s.slice(9)));
  assert(q.length>0,'Usa Guardar texto en la 895 del día');
  assert.equal(lineas[0],q.length+' de '+q.length+' recorridos completos.');
  const {base,tipo,an,al,nivel,ligero}=q[0],{activo,ventana}=opciones895(tipo);
  assert(/^[0-9a-f]{7,40}$/.test(base)&&Number.isSafeInteger(an)&&an>0&&Number.isSafeInteger(al)&&al>0&&nivel===0);
  assert.equal(q.length%activo,0);
  const tramos=tipo==='pulso'?['libre','portada','acerca','plaza','vuelve','tele','sala','retira']:
    tipo==='temporada'?['reserva','visita','nieve','fiesta','cohetes','salida']:['seco','lluvia','continúa','avance'];
  const mapas=new Set(),pares=[],red=x=>Math.round(x*1e3)/1e3;
  const entero=x=>Number.isSafeInteger(x)&&x>=0;
  const tiempo=x=>Number.isFinite(x)&&x>=0;
  const validos=u=>u.legal&&!u.perdidas&&!u.pendientes&&u.total.muestras===u.total.n;
  function medidas(u){
    const t=u.total;
    const tabla=Object.fromEntries(u.fases.map(r=>[r.nombre,r]));
    const senal=tabla[u.principal];
    const a={espera:u.espera,pausa:u.foto,pico:t.pico.dt,exceso:t.sobra,tirones:t.lentos,programas:t.usados,
      enlacesFuera:t.sinDibujo,primerCuadro:u.primero.dt,primerJS:u.primero.js,primerGPU:u.primero.gpu,
      picoTramo:senal.pico.dt,excesoTramo:senal.sobra,tironesTramo:senal.lentos,enlacesTramo:senal.usados};
    if(tipo==='pulso')for(const k of ['portada','plaza','sala']){
      const z=tabla[k];
      a[k+'P95']=z.p95;a[k+'P99']=z.p99;a[k+'Variacion']=red(z.p95-z.p50);
      a[k+'Sobre10']=z.diez;a[k+'Sobre16']=z.lentos;
    }
    if(tipo==='temporada')a.picoReserva=tabla.reserva.pico.dt;
    return a;
  }
  const lugar=(u,nombre)=>u.hitos.find(q=>q.nombre===nombre);
  for(const u of q){
    assert.deepEqual([u.base,u.tipo,u.an,u.al,u.nivel,u.ligero,u.recorrido],[base,tipo,an,al,nivel,ligero,ventana],'Cambió el entorno');
    assert.deepEqual(u.problemas,[]);
    const {pedidos,respuestas,fallos}=u.detalle;
    assert(entero(pedidos)&&entero(respuestas)&&respuestas>0&&respuestas<=pedidos&&fallos===0,'Revisar el ayudante del detalle');
    assert(/^[a-z][a-z0-9-]*$/.test(u.mapa));
    assert.deepEqual(u.hitos.map(q=>q.nombre),[...tramos,'final']);
    assert.deepEqual(u.fases.map(q=>q.nombre),['inicio',...tramos]);
    assert(entero(u.n)&&u.n>u.total.n&&tiempo(u.espera)&&tiempo(u.foto));
    assert(typeof u.legal==='boolean'&&typeof u.ligero==='boolean');
    assert([u.omitidos,u.perdidas,u.pendientes,u.goteras,u.frente,u.resueltos,u.apartadas].every(entero));
    assert.equal(u.hitos.at(-1).i,u.n-1);
    assert(tiempo(u.hitos.at(-1).t)&&u.hitos.at(-1).t>=ventana);
    assert(u.hitos.every((h,k)=>entero(h.i)&&tiempo(h.t)&&(!k||u.hitos[k-1].t<h.t)));
    assert.equal(u.principal,tipo==='pulso'?'portada':tipo==='temporada'?'fiesta':'lluvia');
    assert([u.primero.dt,u.primero.t,u.primero.js].every(tiempo));
    assert.equal(u.primero.t,lugar(u,u.principal).t);
    assert(u.primero.dt>0&&u.primero.dt<=u.total.pico.dt);
    assert(u.primero.gpu===null||(u.legal&&tiempo(u.primero.gpu)));
    for(const f of [u.total,...u.fases]){
      assert([f.n,f.lentos,f.diez,f.usados,f.sinDibujo,f.muestras,f.pico.i].every(entero));
      assert([f.pico.t,f.pico.js,f.pico.dt,f.hz,f.p50,f.p95,f.p99,f.cpu95,f.sobra].every(tiempo));
      assert(f.hz>0&&f.pico.dt>0&&f.n>=2);
      assert(f.p50<=f.p95&&f.p95<=f.p99&&f.p99<=f.pico.dt);
      assert(f.muestras<=f.n&&f.lentos<=f.diez&&f.diez<=f.n);
      assert(f.muestras?u.legal&&tiempo(f.gpu95):f.gpu95===null);
      assert(f.pico.gpu===null||(u.legal&&tiempo(f.pico.gpu)));
    }
    // Cada suma se redondea a la milésima de milisegundo al guardar el TXT.
    assert(Math.abs(u.fases.reduce((s,v)=>s+v.sobra,0)-u.total.sobra)<=(u.fases.length+1)*.000501);
    for(const k of ['n','lentos','diez','usados','sinDibujo','muestras']){
      assert.equal(u.fases.reduce((s,f)=>s+f[k],0),u.total[k]);
    }
    let desde=u.n-u.total.n-1;
    for(const [j,f] of u.fases.entries()){
      assert(Number.isInteger(f.n)&&f.n>=2);
      assert.equal(u.hitos[j].i,desde+f.n);
      assert(f.pico.i>=desde&&f.pico.i<desde+f.n);
      desde+=f.n;
    }
    assert.equal(u.total.pico.dt,Math.max(...u.fases.map(q=>q.pico.dt)));
    assert.deepEqual(u.total.pico,u.fases.find(f=>f.pico.i===u.total.pico.i)?.pico);
    if(tipo==='pulso'){
      assert(lugar(u,'plaza').sitio==='plaza'&&lugar(u,'plaza').llego&&lugar(u,'sala').tele&&lugar(u,'sala').llego);
      assert(!u.hitos.at(-1).divisor);
      assert(Number.isInteger(u.omitidos)&&u.omitidos>=0);
      if(u.caso!=='B'||ligero)assert(!u.omitidos&&u.hitos.every(h=>!h.divisor));
    }else if(tipo==='temporada'){
      assert(lugar(u,'nieve').visita&&lugar(u,'fiesta').nieve&&lugar(u,'cohetes').fiesta&&lugar(u,'salida').cohetes);
      assert.equal(lugar(u,'cohetes').usa,u.caso==='B');
      assert(!lugar(u,'final').fiesta);
      assert((u.apartadas>0)===(u.caso==='B'));
    }else{
      assert(lugar(u,'lluvia').lluvia===0&&lugar(u,'final').lluvia>0&&lugar(u,'final').frente>0);
      if(tipo==='larga')assert(lugar(u,'final').lluvia===1&&lugar(u,'final').frente===1);
      if(u.caso==='B')assert(u.preparada&&u.frente>0&&u.resueltos===u.frente&&u.goteras>0);
      else assert(!u.frente&&!u.goteras&&!u.resueltos);
    }
  }
  let previo;
  for(let i=0;i<q.length;i+=activo){
    const grupo=q.slice(i,i+activo),mapa=grupo[0].mapa;
    assert(!mapas.has(mapa)&&grupo.every(d=>d.mapa===mapa));
    mapas.add(mapa);
    const orden=grupo.map(u=>u.caso).join('');
    assert((activo===2?['AB','BA']:['EABBA','EBAAB']).includes(orden));
    assert.notEqual(orden,previo);previo=orden;
    for(let j=activo===2?0:1;j<activo;j+=2){
      const [x,y]=grupo.slice(j,j+2),[a,b]=x.caso==='A'?[x,y]:[y,x],antes=medidas(a),despues=medidas(b);
      const gpu=validos(a)&&validos(b);
      const diferencias=Object.fromEntries(Object.keys(antes).map(k=>[k,(!gpu&&k==='primerGPU')||
        ![antes[k],despues[k]].every(Number.isFinite)?null:red(antes[k]-despues[k])]));
      pares.push({mapa,orden:x.caso+y.caso,gpu,antes,despues,diferencias,
        ...(tipo==='pulso'?{omitidos:b.omitidos,divisores:b.hitos.map(h=>h.divisor)}:{})});
    }
  }
  return {base,tipo,an,al,nivel,ligero,mapas:[...mapas],pares};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(JSON.stringify(comparaDia(readFileSync(process.argv[2]||0,'utf8')),null,2));
