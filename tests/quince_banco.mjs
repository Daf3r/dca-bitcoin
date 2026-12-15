// En los dos patios y con el sol de cada lado, usar el emplazamiento
// de las farolas pintadas y no el punto que declare el reparto.
import assert from 'node:assert/strict';
import {sitiosPueblo,lugaresPueblo} from '../app/static/arte-pueblo.js';
import {reparto,cajaVecino,COSAS} from '../app/static/arte-vecinos.js';
const turnos=[['tp-cuentos','03-02',20],['tarde','12-15',15],['vuelta','03-03',16],['salida','10-19',12],
  ...Array.from({length:8},(_,i)=>['tp-posada','12-'+(16+i),19]),['misa','05-31',9],['tp-lluvia','06-15',15]];
const anchos=[['tel',320,606,514,50],['tel',390,690,560,48],['tel',430,776,611,58],['acostado',844,318,292,422],
  ['tab',768,826,670,88],['esc',1360,768,697,412],['esc',1920,944,808,592]];
let revisados=0;
const asientos=new Set(['abuela','lee','sentado','vendedora','espaldas','oseznoSuelo','oseznoFarol']);
for(const [forma,W,H,by,bx] of anchos)for(const sol of [-1,1])for(const patio of [true,false]){
  const s=sitiosPueblo({W,H,forma,by,bx,pts:[],techo:156,sol,alza:true,patio});
  const l=lugaresPueblo(s),u=l.kiosko[2],plaza=s.piezas.find(c=>c.tipo==='plaza');
  const x=plaza.xr??plaza.x,w=(forma==='tel'||forma==='acostado'?24:30)*u;
  const postesReales=[x+Math.min(3.6*u,w*.42-9*u),x+w-u];
  for(const [turno,md,hora] of turnos){
    const os=reparto(l,turno,{dia:'2026-'+md,hora,disfraz:md.startsWith('12')}).filter(o=>!COSAS.has(o.t));
    const cuales=t=>os.filter(v=>v.t===t).length;
    const donde=`${W} × ${H} · sol ${sol} · patio ${patio} · ${md} · ${turno}`;
    if(turno==='tp-posada'){
      assert.ok(cuales('espaldas')>=2&&cuales('oseznoFarol')>=2,donde);
    }else if(turno==='tp-cuentos'){
      assert.equal(cuales('oseznoSuelo'),4,donde);
      assert.equal(cuales('abuela'),1,donde);
    }
    revisados++;
    for(const v of os){
      if(!asientos.has(v.t))continue;
      const b=cajaVecino(v);
      assert.ok(postesReales.every(f=>f<=b.x0-.23*u||f>=b.x1+.23*u),`${donde} · poste en ${v.t}`);
      for(const z of os){
        if(v===z)continue;
        const q=cajaVecino(z);
        const espacio=(Math.max(q.x0-b.x1,b.x0-q.x1))/u;
        const altura=Math.min(q.y1,b.y1)-Math.max(q.y0,b.y0);
        assert.ok(espacio>=.15||altura<=1.4*u,`${donde} · ${v.t} junto a ${z.t}`);
      }
    }
  }
}
assert.equal(revisados,392);
console.log('339 ·',revisados,'repartos con sitio en el banco y a ambos lados de los postes');
