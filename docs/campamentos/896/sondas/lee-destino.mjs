// Uso: node lee-destino.mjs archivo ... (seis horas por archivo).
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';
const archivos=process.argv.slice(2);
assert(archivos.length);
for(const ruta of archivos){
  const {mundo,version,paso,cortes,sin,salidas}=ventana(ruta,360);
  assert(cortes.every(c=>Array.isArray(c.gl.salidas)&&!c.luces));
  const shaders=salidas.filter(s=>s.tipo==='Shader');
  const retirados=shaders.filter(s=>s.programa?.usado===false&&
    Number.isInteger(s.programa.baja)&&s.alta<=s.programa.baja&&s.programa.baja<=s.corte).length;
  const grupos={};
  let bytes=0,sinAtribuir=0;
  for(const x of salidas.filter(s=>s.tipo==='Buffer')){
    bytes+=x.bytes;
    if(!x.atributo){sinAtribuir++;continue;}
    const clave=[x.clase,x.instancias||0,x.puntos,x.atributo,x.material].join(' ');
    const g=grupos[clave]??={bytes:0,salidas:[],vivo:0};
    g.bytes+=x.bytes;
    g.salidas.push(x.corte);
    if(x.atributoVivo||x.formaViva)g.vivo++;
  }
  console.log(JSON.stringify({mundo,version,paso,sin,retirados,bytes,sinAtribuir,grupos}));
}
