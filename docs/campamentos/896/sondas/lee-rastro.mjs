// Las identidades solo son comparables dentro de la misma sesión. Distingue
// el retorno de una misma forma del alta de otra con igual número de puntos.
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';

const files=process.argv.slice(2);
assert(files.length);
for(const file of files){
  const {mundo,paso,version,minutos,cortes}=ventana(file,Number(process.env.MINUTOS||2280));
  const historia=new Map(),fuera=new Set(),casos=[],resueltas={};
  for(const c of cortes){
    const p=c.propiedad,{pendientes,salidas}=p.rastro;
    assert.equal(pendientes.length,p.fuera.forma);
    for(const s of salidas){
      assert(fuera.delete(s.k),'Una salida sin ausencia previa');
      assert(['en escena','dispose','sin objeto'].includes(s.por));
      assert(s.minuto<=c.minuto&&s.minuto>=c.minuto-30);
      resueltas[s.por]=(resueltas[s.por]||0)+1;
      historia.get(s.k).intervalos.at(-1).regreso=s;
    }
    const presentes=new Set();
    for(const d of pendientes){
      assert(!presentes.has(d.k)&&d.alta<=d.detectada&&d.detectada<=c.minuto);
      presentes.add(d.k);
      if(d.completa!==undefined)assert(d.entera&&d.completa!==d.k);
      if(!historia.has(d.k))historia.set(d.k,{...d,intervalos:[]});
      const pieza=historia.get(d.k);
      assert.equal(d.alta,pieza.alta);
      assert.equal(d.completa,pieza.completa);
      if(!fuera.has(d.k)){
        assert.equal(d.detectada,c.minuto);
        pieza.intervalos.push({desde:c.minuto});
        fuera.add(d.k);
      }
      assert.equal(pieza.intervalos.at(-1).desde,d.detectada);
    }
    assert.deepEqual(fuera,presentes);
    const largas=pendientes.filter(x=>x.detectada<=c.minuto-60);
    assert.equal(largas.length,p.desdeHora.forma);
    casos.push([c.minuto,pendientes.length,largas.length,p.fuera.textura]);
  }
  const largas=[...historia.values()].filter(x=>x.intervalos.some(q=>(q.regreso?.minuto??minutos+30)-q.desde>60));
  console.log(JSON.stringify({mundo,paso,version,minutos,casos,resueltas,registradas:historia.size,
    permanecen:[...fuera],largas}));
}
