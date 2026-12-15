// El balón y las gotas comparten el reloj de la plaza. Recorrer también
// las puertas, donde el primer y el último jugador se desvanecen.
import assert from 'node:assert/strict';
import {programaCalle,coreografia,instante} from '../app/static/calle-viva.js';
import {pase,vueloPiscucha} from '../app/static/costumbres-calle.js';
import {sitiosPueblo,lugaresPueblo} from '../app/static/arte-pueblo.js';

let tiros=0,gotas=0,hilos=0;
for(const [forma,W,H,by,bx] of [
  ['tel',320,606,514,50],['tel',390,764,600,55],['tel',430,776,611,58],
  ['tab',768,826,670,88],['acostado',844,378,283,350],['esc',1360,768,697,412],
  ['esc',1920,940,810,560],['esc',2560,1290,1000,610],
])for(const sol of [-1,1]){
  const pts=forma==='tel'?[[55,by],[232,by-81],[120,by-191],[242,by-304]]:[];
  const s=sitiosPueblo({W,H,forma,by,bx,pts,techo:156,sol,alza:true,patio:true});
  const l=lugaresPueblo(s);
  if(!l.kiosko||!l.pino)continue;
  const u=l.kiosko[2],yg=s.yg;
  const calle={W,H,yg,u,fondo:s.fondoCalle,centro:(l.pino.x0+l.pino.x1)/2,iglesia:l.atrio[3]?.[0],
    kiosko:l.kiosko,puertas:l.umbrales.map(c=>c.puerta[0]),umbrales:l.umbrales,fuente:l.fuente,limites:l.borde};
  for(const [md,h,turno,tiempo] of [['03-15',15,'tp-mejenga'],['12-25',15,'mananaLibre'],
    ['06-17',15,'tarde','aguacero'],['09-08',14,'tp-charcos'],['03-02',12,'salida'],['03-15',16,'tarde']]){
    const p=programaCalle('2026-'+md,h,tiempo,turno);
    const obra=coreografia(calle,p);
    for(let i=0;i<1240;i++){
      const t=i/20;
      const vecinos=instante(obra,t,t);
      const a=vecinos.find(v=>v.rol===0),b=vecinos.find(v=>v.rol===1);
      if((p.motivo==='partido'||p.relato==='juegos')&&a&&b){
        const balon=pase(a,b,u,t);
        assert.equal(balon.op,Math.min(a.luz,b.luz));
        assert.ok(balon.y+balon.r<=balon.piso+.001,'el balón no atraviesa el suelo');
        for(const v of [a,b]){
          const dx=Math.abs(v.x-balon.x);
          assert.ok(dx>2.41*v.k*u,'el pase sale por la punta del zapato');
          if(dx<4*v.k*u)assert.ok(balon.y-balon.r>v.y-3.9*v.k*u,'el balón queda debajo de la bufanda');
        }
        tiros++;
      }
      for(const v of vecinos){
        if(v.tipo==='cometa'){
          const hilo=vueloPiscucha(calle,v,t);
          assert.equal(hilo.mano,v.lado*2.2,'el hilo sigue el carrete al girar el oso');
          hilos++;
        }
        if(!p.mojado&&p.motivo!=='charcos')continue;
        for(const q of vecinos){
          if(q.rol<=v.rol||q.tipo==='gato'||v.luz<=.02||q.luz<=.02)continue;
          assert.ok(Math.abs(v.x-q.x)>4.05*(v.k+q.k)*u,'dos paraguas abiertos caben en la calle');
          gotas++;
        }
      }
    }
  }
}
assert.ok(tiros>5000&&gotas>5000&&hilos>5000);
console.log('OK',tiros,'pases,',gotas,'pares bajo la lluvia y',hilos,'instantes de vuelo');
