// 316 · La misma canasta en la hornada, la fuente y la escuela.
import assert from 'node:assert/strict';
import {compas,coreografia,instante,programaCalle} from '../app/static/calle-viva.js';
import {lugarDeLaCanasta} from '../app/static/pan-de-yema.js';
const horno=(dia,hora,clima='despejado',turno='')=>programaCalle(dia,hora,clima,turno);
assert.equal(horno('2026-10-12',10).puesto,'pan');
assert.equal(horno('2026-12-14',6.17).puesto,'pan');
assert.equal(horno('2026-10-12',10,'aguacero').puesto,'cafe');
assert.equal(horno('2026-10-11',10,'despejado','misa').puesto,'farol');
assert.equal(horno('2026-12-25',10).puesto,'tren');
for(const [W,k,c,pan,escuela] of [[320,1.9,96,191,149],[430,2.4,124,234,178],[1360,2.94,153,508,444],[1920,3.4,202,402,720]]){
  const calle={W,H:700,yg:652,limites:[4,Math.max(pan,escuela)+11*k],u:k,
    centro:c,kiosko:[c-14*k,649,k],fuente:[c-22*k,667,k],iglesia:c-31*k,puertas:[pan,escuela],
    escuela:[escuela+7*k,652,k],umbrales:[{puerta:[pan,652,k]},{aula:true,puerta:[escuela,652,k]}],
    presentes:()=>[{x:c+7*k,y:652+1.22*k},{x:escuela,y:655}]};
  const obra=coreografia(calle,horno('2026-10-12',10));
  assert.equal(obra.puesto[0],pan,'la hornada y la escuela tienen puertas distintas');
  assert.ok(obra.pan);
  const visita=new Set();
  let anterior=null;
  for(let reloj=0;reloj<=62;reloj+=.05){
    const t=compas(obra.programa,reloj);
    const v=instante(obra,reloj);
    const canasta=lugarDeLaCanasta(v,t,k);
    const aqui=v.filter(o=>o.tipo!=='gato'&&o.luz>.22);
    if(t>3&&t<41)assert.ok(canasta,'la canasta no desaparece en el camino');
    for(const [i,a] of aqui.entries()){
      for(const b of aqui.slice(i+1))assert.ok(Math.abs(a.x-b.x)>5.05*k,'cruce de caras '+t.toFixed(2)+' s, '+W+' px, '+a.tipo+' y '+b.tipo);
    }
    if(canasta){
      const {x,y,paso}=canasta;
      visita.add(paso);
      assert.ok(x>0&&x<W&&y>calle.yg-10*k&&y<calle.H,'la canasta queda a la vista');
      if(anterior)assert.ok(Math.hypot(x-anterior.x,y-anterior.y)<1.5*k,'la canasta no salta al cambiar de manos en '+t.toFixed(2));
      if(paso==='fuente')assert.ok(Math.abs(x-calle.fuente[0])<15*k,'la miga cae junto al agua');
      if(paso==='mesa'){
        assert.ok(Math.abs(x-escuela)<16*k,'se entrega en la escuela');
        if(anterior?.paso==='mesa')assert.ok(Math.hypot(x-anterior.x,y-anterior.y)<.01*k,'la mesa no sigue a la maestra');
      }
    }
    anterior=canasta;
  }
  assert.deepEqual([...visita].sort(),['alba','fuente','lino','maestra','mesa']);
  assert.ok(!coreografia(calle,horno('2026-10-12',6,'lluvia')).pan);
}
console.log('316 · Alba, Lino y la maestra se pasan una única canasta, desde el horno hasta la escuela');
