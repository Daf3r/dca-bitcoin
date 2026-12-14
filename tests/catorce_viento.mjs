// 327 · Ambos signos, precio de ayer y un solo reloj para las dos bromas.
import assert from 'node:assert/strict';
import {vientoDeHoy} from '../app/static/lib.js';
import {brisa,programarBrisa,patio,primerPlano} from '../app/static/recreo.js';
import {programaCalle} from '../app/static/calle-viva.js';
import {reparto} from '../app/static/rafaga.js';

const t=Date.parse('2026-03-01T17:21Z'),h=[['2026-02-26',90],['2026-02-27',102],['2026-02-28',100],['2026-03-01',17]];
for(const [precio,nivel] of [[90,-2],[95,-1],[95.01,0],[90.01,-1],[104.99,0],[105,1],[109.99,1],[110,2],[0,0],[-1,0],[Infinity,0],[NaN,0]]){
  assert.equal(vientoDeHoy(h,precio,t,t),nivel,String(precio));
}
for(const serie of [[],h.slice(0,2),h.toSpliced(2,1),h.toSpliced(2,1,['2026-02-28',Infinity])]){
  assert.equal(vientoDeHoy(serie,81,t,t),0);
}
for(const ts of [null,t-90000,t+180000,NaN])assert.equal(vientoDeHoy(h,119,ts,t),0);
const ordinario=programaCalle('2026-11-10',10);
assert.equal(brisa(ordinario,0,'abrigo'),-2);
assert.equal(brisa(ordinario,0,'fresco'),-1);
assert.equal(brisa(ordinario,0,'aire'),1);
assert.equal(brisa(ordinario,0,'plaza'),2);
assert.equal(brisa(ordinario,0,''),0);
assert.equal(brisa(ordinario,1,'abrigo'),1,'el giro de hoy tiene prioridad');
assert.equal(brisa(ordinario,-1,'abrigo'),-2,'con el mismo signo se ve el remate');
for(const args of [['2026-12-21',19],['2026-12-24',15],['2026-12-31',23.8],['2027-01-01',0],['2027-01-06',10],['2026-09-15',10],['2026-03-10',10,'despejado','misa'],['2026-11-02',10,'despejado','d-vacio']]){
  assert.equal(brisa(programaCalle(...args),2,'aire'),0,args.join(' '));
}
for(const nivel of [-1,-2,1,2]){
  const duracion=nivel<0?12:14;
  const reloj={};
  const inicial=programarBrisa(reloj,nivel,0,true);
  assert.equal(inicial.duracion,duracion);
  assert.equal(inicial.t,0);
  for(let i=1;i<duracion*20;i++){
    const v=programarBrisa(reloj,nivel,i/20,false);
    assert.equal(v.t,i/20);
    assert.equal(v.nivel,nivel);
  }
  assert.equal(programarBrisa(reloj,nivel,duracion,false),null);
  for(let i=0;i<120;i++)assert.equal(programarBrisa(reloj,nivel,duracion+i,true),null);
  assert.equal(programarBrisa(reloj,nivel,duracion+120,false),null,'deja acabar la hornada');
  assert.equal(programarBrisa(reloj,nivel,duracion+120,true).nivel,nivel);
  assert.equal(programarBrisa(reloj,0,duracion+121,true),null,'interruptor apagado');
  for(const [W,u,x,fin] of [[320,1.9,47,203],[390,2.26,68,246],[430,2.4,70,269],[768,2.63,98,284],[1360,3.4,121,349],[1920,4,155,606],[2560,4.2,230,616]]){
    const base=primerPlano(patio({calle:{u,centro:x+12*u,W,H:766,yg:766-14*u,fuente:[x,766-6*u,u],limites:[4,fin]},fijos:[]}));
    for(let i=0;i<duracion*40;i++){
      const {osos,gato}=reparto(base,nivel,i/40);
      assert.equal(osos.length,2);
      assert.equal(!!gato,Math.abs(nivel)===2);
      const [alba,lino]=osos;
      assert.ok(lino.x-alba.x>7.3*base.k);
      for(const v of gato?[...osos,gato]:osos){
        assert.ok(v.x>=base.iz&&v.x<=base.der&&v.y<base.H-u);
        assert.ok(v.y-12*v.k*u>766-48*u,'dentro de la lámina');
      }
      if(gato)assert.ok(gato.x-lino.x>6.6*base.k);
    }
  }
}
console.log('327 · Dos guiones, dos remates y 14 560 cuadros en siete tamaños');
