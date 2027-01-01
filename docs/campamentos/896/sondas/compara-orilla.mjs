// node compara-orilla.mjs sin-visita.jsonl orilla.jsonl retirada.jsonl
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const archivos=process.argv.slice(2);
assert.equal(archivos.length,3);
const cantidad=x=>Number((x/1048576).toFixed(2));
let serie;
for(const [i,f] of archivos.entries()){
 const a=readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
 const [inicio,control]=a,visitas=a.slice(2,-1);
 assert.equal(inicio.fase,'camara');
 assert.equal(inicio.camara,i===1?'orilla':'portada');
 assert.equal(control.fase,'corte');
 assert(!control.minuto&&control.tv&&control.relevos===1&&!control.fallos&&!control.remotas&&!control.perdidas);
 assert.equal(a.at(-1).fase,'fin-camara');
 assert(a.every(q=>q.mundo===inicio.mundo));
 const identidad=[inicio.mundo,inicio.version,control.hora,control.ancho,control.alto,
    ...visitas.map(v=>[v.etapa,v.ms,v.hora,v.pasos])];
 serie??=identidad;
 assert.deepEqual(identidad,serie,'El recorrido o el reloj cambiaron');
 assert.equal(visitas.length,9);
 const resumen=[];
 let anterior=0;
 for(const [j,v] of visitas.entries()){
    const parada=[1,5,7].includes(j);
    assert.equal(v.destino,j===3?'laguna':parada?inicio.camara:'portada');
    assert(v.fase==='visita'&&v.etapa===j+1&&v.viajo&&v.relevos===1&&v.tv&&!v.duerme&&!v.perdidas);
    assert(v.ms>anterior&&v.ms-anterior===v.pasos*50);
    anterior=v.ms;
    assert.equal(v.orilla>0,v.destino==='orilla');
    assert.equal(v.altas>0,v.destino==='orilla'&&j===1,
        'Revisar qué geometrías se activaron o volvieron a construirse');
    if(v.destino==='orilla')assert.equal(v.orilla,visitas[1].orilla);
    if(j===1||j===0||j===8||parada)resumen.push({destino:v.destino,paso:v.etapa,
      geometrias:v.geometrias,usadas:v.orilla,nuevas:v.altas,bufferMiB:cantidad(v.buffer),
      grandes:v.grandes.filter(g=>g.orilla).map(g=>g.n)});
 }
 console.log(JSON.stringify({mundo:inicio.mundo,camara:inicio.camara,
   diferenciaMiB:cantidad(visitas[1].buffer-visitas[0].buffer),resumen}));
}
