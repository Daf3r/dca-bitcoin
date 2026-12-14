import assert from 'node:assert/strict';
import {programaCalle,coreografia} from '../app/static/calle-viva.js';
import {actividades,agendaOsa,capitulo} from '../app/static/familia-lente.js';
import {paraje} from '../app/static/ruta-lente.js';
import {recreo,temporada,patio,elenco,orilla,lance} from '../app/static/recreo.js';

const casos=[
  ['2026-03-10',4,'siesta'],['2026-03-10',6,'chocolate'],['2026-03-10',8,'pesca'],
  ['2026-03-10',10,'mapa'],['2026-03-10',12,'comal'],['2026-03-10',13,'siesta'],
  ['2026-03-10',15,'futbol'],['2026-03-14',15,'paseo'],['2026-12-14',15,'nieve'],
  ['2026-03-10',15,'mapa','aguacero'],['2026-03-10',15,'chocolate','lluvia'],
];
const enLaCalle=new Set();
for(const [dia,hora,id,estado] of casos){
  const programa=programaCalle(dia,hora,estado);
  const s=paraje({dia,hora,tiempo:{estado}});
  assert.equal(agendaOsa(s).id,id);
  const plan=temporada(programa);
  assert.equal(plan.actividad,id);
  assert.deepEqual(plan.episodio,capitulo(dia));
  const turnos=new Set();
  for(let t=0;t<125;t+=.25){
    const q=recreo(plan,t);
    turnos.add(q.escena);
    assert.ok(q.luz>=0&&q.luz<=1);
    if(q.escena==='familia'&&q.luz>.8)enLaCalle.add(id);
  }
  assert.ok(turnos.has('calle'));
  assert.ok(turnos.has('familia'));
  if(hora>6)assert.ok(turnos.has('cuento'));
}
assert.deepEqual(enLaCalle,new Set(actividades.map(a=>a.id)));
for(const h of [6+10/60,10,19]){
  const p=temporada(programaCalle('2026-12-14',h));
  assert.equal(recreo(p,0).escena,'calle');
  for(const t of [5,19,34])assert.equal(recreo(p,t).escena,'calle');
}
for(const [W,u,c,x,fin] of [[320,1.9,88,47,203],[430,2.4,124,70,269],[1360,3.4,203,121,349],[1920,4,227,155,606]]){
  const calle={u,centro:c,W,H:766,yg:766-12*u,fuente:[x,766-6*u,u],kiosko:[c-16*u,721,u],limites:[4,fin],puertas:[fin-15*u],umbrales:[],presentes:()=>[{x:c+9*u,y:766-11*u}]};
  const obra=coreografia(calle,programaCalle('2026-03-10',15)),base=patio(obra);
  for(const {id} of actividades){
    const miembros=new Set();
    for(let i=0;i<180;i++) {
      const reparto=elenco(id,base,i/10);
      for(const [j,v] of reparto.entries()){
        if(v.luz<.25)continue;
        miembros.add(v.tipo);
        assert.ok(v.x>=base.iz&&v.x<=base.der&&v.y<calle.H-u,id+' en la calle '+W);
        for(const o of reparto.slice(j+1))if(o.luz>.25){
          assert.ok(Math.abs(o.x-v.x)>4.7*u*Math.min(o.k,v.k),id+' caras separadas a '+W+' en '+i);
        }
      }
    }
    assert.ok(miembros.size>0);
    if(id==='paseo')assert.deepEqual(miembros,new Set(['guia','grande','mameluco','chico']));
  }
}
// La punta y el sedal quedan fuera del hocico incluso al tensar la
// cuerda. El banco de peces no cabe debajo de las gafas del inventor.
for(const [rx,ry,ancho,k] of [[51,14,false,2.5],[69,17,false,2.74],[158,13,true,3],[230,18,true,4.4],[98,12,false,4.1]]){
  const base={lago:{cx:525,cy:590,ry,rx,ancho},H:664,k,u:k/1.1,x:260,iz:102,der:405,y:643};
  for(let i=0;i<400;i++){
    const t=i/20;
    const [guia,ayudante]=orilla(base,t);
    const {inicio,punta,alto,mano,x}=lance(base,guia,t);
    const borde=guia.x+4*guia.unidad;
    const aLaCara=inicio+(punta-inicio)*(guia.y-4.9*guia.unidad-mano)/(alto-mano);
    assert.ok(aLaCara>guia.x+3.12*guia.unidad,'la caña no pasa por la cara ni al subirla');
    assert.ok(punta>borde&&x>borde&&x<ayudante.x-4*ayudante.unidad,'boya fuera de las caras');
    assert.ok(Math.abs(x-base.lago.cx)<rx*.66,'boya en el lago');
  }
}
console.log('320 · Ocho actividades espontáneas, cuatro osos, calendario común y espacio de 320 a 1920');
