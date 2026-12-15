// Los intercambios necesitan un sitio real entre los dos osos.
import assert from 'node:assert/strict';
import {sitiosPueblo,lugaresPueblo} from '../app/static/arte-pueblo.js';
import {programaCalle,coreografia,instante,encuentro,respuesta} from '../app/static/calle-viva.js';
const dias=[
  ['03-02',8],['03-02',9.5],['03-02',12],['03-02',15],['03-02',17],['03-02',20],
  ['03-01',16],['09-15',12],['03-10',16,'tp-cuentos'],['03-10',15,'tp-mangos'],['03-10',16,'vi-globos'],
  ['12-01',16],['12-15',15],['12-19',20],['12-24',13],['12-24',21],['12-24',23.99],
  ['12-25',9],['12-31',23.75],['01-01',0],['01-06',14],
];
const anchos=[['tel',320,606,514,50],['tel',430,776,611,58],['acostado',844,318,292,422],['tab',768,826,670,88],['esc',1360,768,697,412]];
let veces=0;
const piezas=new Set(),gestos=new Set();
for(const [forma,W,H,by,bx] of anchos)for(const patio of [true,false]){
  const s=sitiosPueblo({W,H,forma,by,bx,pts:[],techo:156,sol:1,alza:true,patio});
  const l=lugaresPueblo(s),u=l.kiosko[2];
  const calle={W,H,yg:s.yg,u,fondo:s.fondoCalle,centro:(l.pino.x0+l.pino.x1)/2,iglesia:l.atrio[3]?.[0],kiosko:l.kiosko,
    puertas:l.umbrales.map(c=>c.puerta[0]),umbrales:l.umbrales,fuente:l.fuente,escuela:l.escuela?.lado,
    portal:l.nacimiento,limites:l.borde};
  for(const [md,hora,turno] of dias) {
    const p=programaCalle('2026-'+md,hora,'despejado',turno),obra=coreografia(calle,p);
    for(let i=0;i<=32;i++){
      const t=53.9+i*.1,vecinos=instante(obra,t,t);
      const antes=structuredClone(vecinos);
      respuesta(obra,vecinos,t);
      if(t<=54||t>=57||p.mojado||p.motivo==='posada'||p.motivo==='ronda'||p.relato==='juegos'||obra.pan){
        assert.deepEqual(vecinos,antes);
      }
      for(const [j,v] of vecinos.entries()){
        const z=antes[j];
        assert.ok(v.x===z.x&&v.y===z.y&&v.k===z.k&&v.luz===z.luz);
        if(v.trato){
          assert.ok(!v.marcha&&Number.isFinite(v.fase));
          assert.ok(Math.abs(v.inclina??0)<.09&&(v.salto??0)<.9);
          gestos.add(v.trato);
        }
      }
    }
    for(let i=1;i<80;i++) {
      const t=7+i/20,vecinos=instante(obra,t,t);
      const objeto=encuentro(obra,vecinos);
      if(!objeto||objeto.op<.23)continue;
      veces++;
      piezas.add(objeto.pieza);
      const a=vecinos.find(v=>v.rol===0),b=vecinos.find(v=>v.rol===1);
      assert.ok(objeto.x>=Math.min(a.x,b.x)&&objeto.x<=Math.max(a.x,b.x));
      assert.ok(objeto.k>0 && objeto.op<=1 && Number.isFinite(objeto.y));
      if(objeto.pieza!=='corazon'){
        assert.equal(a.lado,-b.lado);
        assert.equal(a.trato,i/80<.56?'ofrece':'gracias');
        assert.equal(b.trato,i/80<.74?'ofrece':'gracias');
        const reflejo=vecinos.map(v=>({...v,x:W-v.x}));
        const q=encuentro(obra,reflejo);
        assert.ok(Math.abs(objeto.x+q.x-W)<1e-7 && objeto.y===q.y);
      }
      for(const a of vecinos){
        if(a.tipo==='gato'||a.luz<.1)continue;
        const dx=Math.abs(a.x-objeto.x)/u,dy=Math.abs(a.y-6.46*a.k*u-objeto.y)/u;
        assert.ok(dx>=2.51*a.k+objeto.rx || dy>=1.8*a.k+objeto.ry,
          `${W} · ${md} · ${hora} h · ${t} s · ${objeto.pieza} cruza el hocico de ${a.tipo}`);
      }
    }
  }
}
assert.ok(veces>14000);
assert.deepEqual([...gestos].sort(),['canta','gracias','lee','palmas','prueba']);
for(const id of ['flor','farol','libro','comal','barquito','tamal','regalo','estrella','escarapela','cancion','mango','corazon']){
  assert.ok(piezas.has(id),id);
}
const pareja=[{rol:0,x:30,y:5,k:1,luz:1,intercambio:.5},{rol:1,x:50,y:5,k:.9,luz:1}];
for(const programa of [{motivo:'ronda'},{motivo:'partido'},{motivo:'mercado',mojado:true},{motivo:'regalos',relato:'juegos'}]){
  assert.equal(encuentro({calle:{u:2},programa},pareja),null);
}
assert.equal(encuentro({calle:{u:2},programa:{motivo:'horno'},pan:{}},pareja),null);
console.log('338–339 ·',piezas.size,'encargos,',gestos.size,'gestos y',veces,'instantes con el hocico libre en ambas direcciones');
