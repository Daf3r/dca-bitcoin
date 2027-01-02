// Para las pasadas auxiliares de guardia tras #305. Sin extras, también permite
// cotejar los 147 destinos del recorrido de doce horas entre dos sesiones.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

export function ventana(nombre,minutos){
  const filas=readFileSync(nombre,'utf8').trim().split('\n').map(s=>JSON.parse(s));
  const cab=filas[0],{mundo,paso,version}=cab;
  assert.equal(cab.fase,'carga');
  assert.equal(cab.minutos,minutos);
  assert.equal(minutos%30,0);
  assert.equal(filas.at(-1).fase,'fin');
  assert.equal(filas.at(-1).minutos,minutos);
  assert(filas.every(f=>f.mundo===mundo&&!f.fallos&&!f.remotas));
  const avances=filas.filter(f=>f.fase==='avance'),cortes=filas.filter(f=>f.fase==='corte');
  assert.equal(filas.length,avances.length+cortes.length+2);
  assert.deepEqual(avances.map(f=>f.minuto),[1,2,3,...Array.from({length:minutos/5},(_,i)=>(i+1)*5)]);
  assert(avances.every(f=>f.vistas.length&&f.vistas.every(v=>typeof v==='string'&&v.length)));
  assert.equal(cortes.length,1+minutos/30);
  const sin={},salidas=[];
  const origen=Date.parse('2026-12-12T17:30:00Z');
  for(const [i,c] of cortes.entries()){
    const hora=new Date(origen+1800000*i).toISOString().slice(0,19);
    assert.equal(c.minuto,i*30);
    assert.equal(c.ms,c.minuto*60000);
    assert.equal(c.hora,hora);
    assert.equal(c.fecha,hora.slice(0,10));
    assert.equal(c.dias,Math.floor((1050+i*30)/1440));
    assert(c.tv&&!c.duerme&&!c.oculta&&!c.perdidas);
    assert.equal(c.mapa,mundo);
    assert.equal(c.relevos,1);
    assert(c.cuadros3d>(cortes[i-1]?.cuadros3d||0));
    const g=c.gl;
    assert.deepEqual(g.formatos,{});
    if(g.salidas){
      const estas={};
      for(const x of g.salidas){
        assert(Number.isSafeInteger(x.bytes)&&x.bytes>=0);
        estas[x.tipo]=(estas[x.tipo]||0)+1;
        salidas.push({corte:c.minuto,...x});
      }
      assert.deepEqual(estas,g.sinRef);
    }
    const anterior=cortes[i-1]?.gl;
    const clases=new Set([g.altas,g.bajas,g.vivos,g.sinRef,anterior?.altas||{}].flatMap(x=>Object.keys(x)));
    for(const k of clases){
      const n=g.sinRef[k]||0,b=g.bajas[k]||0,v=g.vivos[k]||0;
      assert([g.altas[k],n,b,v].every(x=>Number.isSafeInteger(x)&&x>=0),k);
      if(n)sin[k]=(sin[k]||0)+n;
      assert(g.altas[k]>=(anterior?.altas[k]||0)&&b>=(anterior?.bajas[k]||0));
      assert.equal(g.altas[k]-b,v+(sin[k]||0),k);
    }
  }
  return {mundo,paso,version,minutos,cortes,avances,sin,salidas,agenda:filas.at(-1).agenda,lucesFijas:!!cab.lucesFijas};
}
