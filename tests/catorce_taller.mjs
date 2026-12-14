import assert from 'node:assert/strict';
import {programaCalle} from '../app/static/calle-viva.js';
import {temporada,recreo} from '../app/static/recreo.js';
import {partitura,sociedad,mesa,lugarTaller} from '../app/static/taller-calle.js';

const casos=[
  ['2026-03-10',6,'campana'],['2026-03-10',7,'anden'],
  ['2026-03-10',8,'cafe'],['2026-03-10',10,'escuela'],
  ['2026-03-10',12,'campana'],['2026-03-10',13,'cafe'],
  ['2026-03-10',15,'escuela'],['2026-03-10',16,'anden'],
  ['2026-03-10',19,'observatorio','orion'],['2026-06-12',20,'observatorio','alacran'],
  ['2026-12-14',20,'observatorio','orion','Gemínidas'],
  ['2026-11-17',20,'observatorio','orion','Leónidas'],
  ['2026-08-12',20,'observatorio','alacran','Perseidas'],
  ['2026-04-20',20,'observatorio','osa'],
];
for(const [dia,hora,id,cielo,lluvia] of casos){
  const p=programaCalle(dia,hora+2/60),plan=temporada(p);
  assert.equal(plan.taller.id,id);
  if(cielo)assert.equal(plan.taller.cielo,cielo);
  assert.equal(plan.taller.meteoros||null,lluvia??null);
  const primer=recreo(plan,0);
  assert.equal(primer.escena,'taller');
  assert.ok(primer.luz>.99);
  const vistos=new Set();
  for(let i=0;i<117*8;i++) {
    const q=recreo(plan,i/8);
    vistos.add(q.escena);
    assert.ok(q.luz>=0&&q.luz<=1);
    if(q.escena!=='taller')continue;
    assert.ok(q.t>=0&&q.t<18);
    for(const k of [1.5,2.3,3.8]){
      const base={x:90,y:440,iz:90-11*k,der:90+11*k,k,u:k*.97};
      const reparto=sociedad(plan.taller,base,q.t);
      for(const a of reparto){
        assert.ok(a.x>=base.iz&&a.x<=base.der);
        assert.ok(a.y<=base.y);
        const x=(a.x-base.x)/k;
        assert.ok(Math.abs(x)>mesa(id)+3.22*a.k*base.u/k,'las caras despejan el tablero y el telescopio');
      }
    }
  }
  assert.deepEqual(vistos,new Set(['calle','familia','cuento','taller']));
}
for(const t of ['ss-silencio','d-velitas','f31-doce','nb-doce']){
  assert.equal(partitura(programaCalle('2026-03-10',6,'despejado',t)),null);
}
assert.equal(partitura(programaCalle('2026-03-10',19,'lluvia')).id,'cafe');
assert.equal(partitura(programaCalle('2026-03-10',13,'aguacero')).id,'cafe');
assert.equal(partitura(programaCalle('2026-03-10',3)),null);
assert.equal(partitura(programaCalle('2026-03-10',3),true).cielo,'eclipse');
assert.equal(partitura(programaCalle('2026-12-21',19)),null,'una posada no cede el paso');
for(const [dia,h] of [['2026-12-21',19],['2026-12-24',23.98],['2026-12-31',23.999],['2027-01-01',.001]]){
  const fiesta=temporada(programaCalle(dia,h));
  for(let i=0;i<245;i++)assert.equal(recreo(fiesta,i).escena,'calle','no se interrumpe la posada ni la cuenta atrás');
}
const patio={x:133,y:768,k:2.67,u:2.4,iz:103,der:259};
const presentes=[[167,.5],[185,.5],[196,.5],[132,2.6],[114,2.6],[243,3.4],[71,1.6],[161,3.9]]
  .map(([x,y])=>({x,y:748+2.4*y,k:2.4}));
const clase=lugarTaller({id:'escuela'},patio,presentes);
for(const v of presentes){
  assert.ok(Math.abs(v.x-clase.x)>clase.k*7.3,'el frente de la pizarra no corta a los vecinos');
}
assert.ok(clase.x>=clase.iz+11*clase.k&&clase.x<=clase.der-11*clase.k);
console.log('323 y 325 · Oficios, señales y cielo animado. Horarios, silencio, solapamientos y fiestas');
