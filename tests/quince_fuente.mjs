// El barquito cuenta la Navidad aun durante el cambio de actividad.
// Usa las fechas civiles de la misma agenda que las casas del portal.
import assert from 'node:assert/strict';
import {calendarioDeLuces,serieDeCasas} from '../app/static/diciembre.js';
import {sitiosPueblo,pueblo,portal} from '../app/static/arte-pueblo.js';
import {pasoCalle,programaCalle} from '../app/static/calle-viva.js';
import {aguaDeLaPila} from '../app/static/arte-calle-viva.js';

// Primer cuadro, cadencia normal, cambio de origen, reanudación y pausa larga.
assert.deepEqual([pasoCalle(0,4800),pasoCalle(4800,4816),pasoCalle(4816,4),
  pasoCalle(4,20),pasoCalle(20,60020)],[0,.016,0,.016,.2]);
const agenda=calendarioDeLuces(2026);
for(const dia of ['2026-11-30','2027-01-07'])assert.equal(programaCalle(dia,20).barca,null);
for(let i=0;i<8;i++){
  const p=programaCalle(agenda[15+i],19);
  assert.equal(p.barca.color,serieDeCasas[i].color);
  assert.equal(p.barca.luces,i+1);
}
for(const [dia,hora,figura] of [
  [0,6,'vela'],[14,18,'vela'],[15,19,'farol'],[22,19,'farol'],[23,21,'candela'],
  [23,23.91,'candela'],[24,8,'paquete'],[24,18,'paquete'],[29,13,'tren'],
  [30,23.99,'lucero'],[31,0,'lucero'],[31,7,'lucero'],[35,12,'tren'],[36,20,'corona'],
]){
  assert.equal(programaCalle(agenda[dia],hora).barca.figura,figura);
}
const figuras=new Set();
let muestras=0;
for(const dia of agenda)for(const hora of [5,12,18,22,23.94]){
  const p=programaCalle(dia,hora);
  figuras.add(p.barca.figura);
  assert.ok(p.barca.luces>=1&&p.barca.luces<=8);
  for(const t of [0,1.17,8.4,54.5,92.81,3600.2]){
    let nivel=0;
    const puntos=[];
    const g=new Proxy({save(){nivel++;},restore(){nivel--;},ellipse(x,y,rx,ry){
      assert.ok(rx>=0&&ry>=0,'ondas con radios válidos');
      puntos.push([x,y,rx,ry]);
    }},{get:(o,k)=>o[k]??((...ns)=>{if(ns.length)puntos.push(ns);})});
    aguaDeLaPila(g,[0,0,1],t,p);
    assert.equal(nivel,0);
    assert.ok(puntos.flat().every(Number.isFinite),dia);
    muestras++;
  }
}
assert.equal(figuras.size,7);
// El nacimiento también se ve en pausa. Las figuras van detrás del reparto,
// con el portal iluminado tanto desde la izquierda como desde la derecha.
for(const sol of [-1,1]){
  const s=sitiosPueblo({W:430,H:776,forma:'tel',by:611,bx:58,techo:156,sol,alza:true,patio:true});
  const fases=new Set();
  for(let n=0;n<=8;n++){
    const cara=portal(160,735,2.16,sol,n);
    fases.add(cara);
    assert.doesNotMatch(cara,/NaN|Infinity/);
    const html=pueblo(s,{aportes:n});
    const vecinos=html.indexOf('class="v-vecinos"');
    assert.ok(html.indexOf('v-belen-figuras')>0&&html.indexOf('v-belen-figuras')<vecinos);
    const mantos=html.indexOf('v-belen-mantos');
    assert.ok(n>=7?mantos>0&&mantos<vecinos:mantos===-1);
  }
  assert.equal(fases.size,9);
}
console.log('340 ·',agenda.length,'días, ocho posadas y',muestras,'pasos del barquito');
