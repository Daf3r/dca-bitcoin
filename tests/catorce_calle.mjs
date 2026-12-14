import assert from 'node:assert/strict';
import {coreografia,instante,programaCalle} from '../app/static/calle-viva.js';
const lib=(md,h,clima='despejado')=>programaCalle('2026-'+md,h,clima);
assert.equal(lib('12-14',6.17).navidad,true);
assert.equal(lib('01-06',22).navidad,true);
assert.equal(lib('01-07',9).navidad,false);
assert.equal(lib('12-19',19).motivo,'posada');
assert.equal(lib('12-25',10).motivo,'regalos');
assert.equal(lib('12-31',23.95).motivo,'doce');
assert.equal(lib('05-04',16,'aguacero').mojado,true);
assert.equal(lib('02-03',2).noche,true);
assert.notEqual(lib('02-03',6).motivo,lib('02-03',14).motivo);
for(const [x,k,W] of [[147,1.91,320],[124,2.4,430],[221,3.3,1360],[156,4.4,1920]]){
  const calle={yg:505,u:k,H:542,W,kiosko:[x-15*k,501,k],centro:x,iglesia:14*k,puertas:[x+20*k],limites:[4,Math.min(W-5,x+37*k)]};
  for(const p of [lib('01-06',10),lib('12-14',6.17),lib('12-17',19),lib('01-01',0),lib('04-05',15),lib('07-09',3),lib('05-04',16,'aguacero')]){
    const obra=coreografia(calle,p);
    const oficios=new Set();
    let cambios=0,reunion=0;
    for(let t=0;t<100;t+=.22){
      const paso=instante(obra,t);
      if(paso.filter(a=>a.gesto==='saludo'&&a.intercambio>0).length>=2)reunion++;
      for(const actor of paso) {
        assert.ok(actor.x>=0 && actor.x<=W && actor.y<=calle.H && actor.y>=calle.yg-2*k);
        oficios.add(actor.tipo);
        if(actor.marcha)cambios++;
      }
    }
    assert.ok(cambios>75);
    assert.ok(reunion>5);
    assert.ok(oficios.size>=2);
    if(p.motivo==='posada')assert.ok(oficios.has('farol'));
  }
}
console.log('309 · recorridos, oficios, temporal, posadas, madrugada y Reyes');

for(const [md,h,pieza] of [['04-05',6.2,'pan'],['09-16',9,'fruta'],['03-07',12,'comal'],['07-08',15,'aula'],['12-24',12,'tamales'],['12-25',10,'tren'],['11-12',2,'']]){
  assert.equal(lib(md,h).puesto,pieza);
}
const calle={W:430,H:793,yg:749,limites:[4,269],u:2.4,kiosko:[88,745,2.4],fuente:[70,764,2.4],centro:124,iglesia:43,puertas:[178,234]};
for(let t=0;t<=62;t+=.1)for(const v of instante(coreografia(calle,lib('12-14',6)),t)){
  if(v.tipo!=='gato'&&Math.abs(v.x-70)<8)assert.ok(v.y<=753,'la cara queda detrás del arco de agua, en la zona alta');
}
