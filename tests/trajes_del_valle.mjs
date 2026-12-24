// 253 · El guía solo recibe equipo por llegadas registradas en el libro.
import assert from 'node:assert/strict';
import { postalCumbre } from '../app/static/arte-vigias.js';
import { relevoCumbre, insigniaVigia, turnoVigias, distintivoGuia } from '../app/static/vigias.js';
import { CAJA_TU, osoTu } from '../app/static/arte-osos.js';
import { trajeDeRuta } from '../app/static/arte-paradas.js';
import { resumen } from '../app/static/lib.js';
import { lugares, rumboDelLibro } from '../app/static/rumbo.js';
import { lugarDeParada, visitado } from '../app/static/orilla.js';

// En enero de 2027 ya hay paseo (516): cada parada toma el lugar de su número.
const dia = i=>new Date(Date.UTC(2027,0,4+7*i)).toISOString().slice(0,10);
const mov = (i,sats,tipo='compra')=>({id:i+1,tipo,sats,monto:sats/2000,precio:50000,fecha:dia(i)});
const ruta = xs=>rumboDelLibro(resumen(xs,50000,dia(xs.length)),dia(xs.length));
assert.equal(trajeDeRuta(ruta([])),'senda');
const inicio=[mov(0,8000)];
assert.equal(trajeDeRuta(ruta(inicio)),'senda','un letrero por visitar aún no viste al guía');
inicio.push(mov(1,4000));
assert.equal(trajeDeRuta(ruta(inicio)),'faro');
inicio.push(mov(2,5000,'venta'));
assert.equal(trajeDeRuta(ruta(inicio)),'faro','una salida no le quita la gorra');
const marcha=[];
const visto=new Set();
let puesto='senda';
for(let i=0;i<90;i++) {
  marcha.push(mov(i,20000));
  const r=ruta(marcha);
  if (!r.ultima) continue;
  const lugar=lugarDeParada(r.ultima).id;
  if (lugares.some(([l])=>l===lugar)) { puesto=lugar; visto.add(lugar); }
  assert.equal(trajeDeRuta(r),puesto,'en un lugar sin traje propio sigue con el del anterior');
  assert.ok(visitado(r,puesto));
}
assert.equal(visto.size,lugares.length);
assert.doesNotMatch(osoTu(),/data-traje|oso-ribete/,'el eco y las películas conservan su silueta');
assert.doesNotMatch(osoTu({traje:'desconocido'}),/data-traje|oso-ribete/);

const prendas=['senda',...visto];
const cortes = new Set();
const caminos=s=>[...s.matchAll(/<path class="([^"]+)" d="([^"]+)"/g)];
for(const traje of prendas) {
  const svg=osoTu({traje,k:10});
  assert.ok(svg.includes(`data-traje="${traje}"`));
  assert.match(svg,/class="oso-ribete"/);
  const trazos=caminos(svg);
  assert.ok(trazos.length<=caminos(osoTu()).length+1);
  cortes.add(trazos.find(p=>p[1]==='oso-correa')[2]);
  for (const k of [1,1.8,10]) {
    const dibujo=osoTu({traje,k,poses:true,equipo:2,parches:8,tecomate:true,flor:true});
    assert.doesNotMatch(dibujo,/NaN|undefined|Infinity/);
    for (const z of ['piolet','cuerda','parches','flor','mochila','mochila-espalda','capote','tecomate','bufanda'])
      assert.ok(dibujo.includes('oso-'+z),z);
    for(const [,clase,d] of caminos(dibujo)) {
      if(!['oso-correa','oso-ribete'].includes(clase)) continue;
      const {x0,x1,y0,y1}=CAJA_TU;
      const puntos=d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g);
      for(const [,x,y] of puntos) {
        assert.ok(+x>=x0*k-.051&&+x<=x1*k+.051&&+y>=y0*k-.051&&+y<=y1*k+.051,`${traje} ${clase} ${x},${y}`);
      }
    }
  }
  const fiesta=osoTu({traje,cumple:true});
  assert.match(fiesta,/oso-gorro/);
  assert.doesNotMatch(caminos(fiesta).find(p=>p[1]==='oso-correa')[2],/ -1[4-8]\./,'el gorro de cumpleaños ocupa la frente');
}
assert.equal(cortes.size,prendas.length);
console.log('253 · Siete siluetas, seis llegadas, salida, cumpleaños, equipo y espacio de los rótulos.');

// 255 · El relevo se adapta a uno, dos o tres participantes. Los
// accesorios de la montaña deben caber aun sin espacio para los brazos.
for(const nombres of [[],['grande'],['chico','grande'],['mameluco','grande','chico']]) {
  const lista=nombres.map((quien,i)=>({quien,x:i*40,y:50,s:.7+i*.1}));
  const turnos=relevoCumbre(lista);
  if (!lista.length) { assert.deepEqual(turnos,[]); continue }
  assert.deepEqual(turnos.map(t=>t.papel),['catalejo','bandera','saludo']);
  assert.equal(turnos[0].oso.quien,'grande');
  assert.equal(turnos[1].oso.quien,nombres.includes('mameluco')?'mameluco':'grande');
  assert.equal(turnos[2].oso.quien,nombres.includes('chico')?'chico':'grande');
  for (const {oso,papel} of turnos) {
    const paso=insigniaVigia(papel,oso,2);
    assert.doesNotMatch(paso,/NaN|undefined|Infinity/);
    const puntos=[...paso.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)];
    assert.ok(puntos.length>=5);
    for (const [,x,y] of puntos) {
      const escala=2*oso.s*.9;
      assert.ok(Math.abs(+x-oso.x)<=7.2*escala && +y<oso.y && +y>=oso.y-17*escala);
    }
  }
}
console.log('255 · Catalejo, bandera y respuesta dentro del contorno con uno, dos o tres vigías.');

// 336 · Responde con el distintivo del traje. Después del crepúsculo
// pasan el farol y luego señalan una estrella al caminante.
const insignias=new Set();
for (const id of ['senda','faro','molino','tren','cristal','nido','cabina']) {
  const trazo=distintivoGuia(id,2);
  assert.doesNotMatch(trazo,/NaN|Infinity|undefined/);
  const pts=[...trazo.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)];
  assert.ok(pts.length>=5);
  for (const [,x,y] of pts) assert.ok(Math.abs(+x)<=10 && +y>=-17 && +y<=-2);
  insignias.add(trazo);
}
assert.equal(insignias.size,7);
assert.equal(distintivoGuia('constructor',1),distintivoGuia('senda',1));
for(let n=1;n<=3;n++){
  const lista=['grande','chico','mameluco'].slice(0,n).map((quien,i)=>({quien,x:40*i,y:54,s:1}));
  const turnos=relevoCumbre(lista,true);
  assert.deepEqual(turnos.map(t=>t.papel),['farol','estrella','saludo']);
  for(const t of turnos) {
    assert.ok(lista.includes(t.oso));
    for(const [,x,y] of insigniaVigia(t.papel,t.oso,2).matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)) {
      assert.ok(Math.abs(+x-t.oso.x)<=7.2*1.8 && +y<t.oso.y && +y>=t.oso.y-17*1.8);
    }
  }
}
console.log('336 · Siete distintivos y tres señales de noche sin salir del dibujo.');

// 256 · El observatorio usa el mismo estado que el cielo del valle.
for(let min=0;min<1440;min++) {
  const turno=turnoVigias(min/60);
  const enGuardia=(min>=480 && min<1050) || (min>=1140 && min<1320);
  assert.equal(turno,enGuardia && min%10===2?Math.floor(min/10):-1);
}
const casos=[
  [{},'turno'],[{cielo:'noche'},'turno'],[{cumbre:'sol'},'sol'],[{lluvia:'',tu:'capote'},'lluvia'],
  [{lluvia:''},'turno'],[{navidad:''},'navidad'],[{fiesta:'patrias'},'fiesta'],
  [{navidad:'',cumbre:'duermen',cielo:'noche'},'duermen'],
  [{navidad:'',cumbre:'estrellas',cielo:'noche'},'estrellas'],
  [{navidad:'',cumbre:'espaldas',cielo:'atardecer'},'espaldas'],
  [{turno:'f31-doce',navidad:'',cielo:'noche'},'doce'],
  [{cielo:'noche',turno:'nb-doce',navidad:''},'doce'],
];
const vistas=new Set();
for(const [datos,prevista] of casos) {
  const {escena,accion,lamina,avisos,frase}=postalCumbre(datos);
  assert.equal(escena,prevista);
  assert.ok(accion && frase);
  assert.equal(avisos.length,3);
  assert.deepEqual([...lamina.matchAll(/class="vg-oso vg-(\w+)" data-quien="(\d)"/gu)].map(m=>[m[1],m[2]]),[['guia','1'],['camisita','0'],['chiquitin','2']]);
  assert.doesNotMatch(lamina,/NaN|Infinity|undefined|http:|https:|<image|<text |<script|style=|onload=|onerror=/u);
  assert.equal(lamina.includes('data-abrigados'),Object.hasOwn(datos,'navidad'));
  assert.equal(lamina.includes('vg-cometa'),prevista==='estrellas');
  if(datos.lluvia!==undefined && prevista==='turno') assert.equal(lamina,postalCumbre({}).lamina);
  vistas.add(lamina);
}
assert.equal(vistas.size,casos.length-2,'mismas fiestas de medianoche y cielo despejado hasta la tarde');
console.log('256 · Calendario del puesto, diez estampas, descanso, lluvia, Navidad y medianoche.');
