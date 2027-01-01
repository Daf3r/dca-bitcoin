// node docs/campamentos/896/sondas/resume.mjs /tmp/guardia-*.jsonl
// Indicios, no diagnósticos de fuga. Una carga al visitar un sitio puede quedar en caché.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const mediana=v=>{
  const l=[...v].sort((a,b)=>a-b),i=l.length>>1;
  return l.length%2?l[i]:(l[i-1]+l[i])/2;
};
const redondea=n=>Math.round(n*100)/100;
const filas=process.argv.slice(2);
assert(filas.length);
for(const f of filas){
  const q=readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
  const {mundo,minutos,paso,version}=q[0],c=q.filter(r=>r.fase==='corte'),ultimo=c.at(-1);
  assert.equal(q[0].fase,'carga');
  assert.equal(q.at(-1).fase,'fin','Sesión sin terminar');
  assert.equal(minutos,720);assert.equal(c.length,25);
  assert(ultimo.dias>c[0].dias && ultimo.fecha!==c[0].fecha);
  for(const [i,r] of c.entries()){
    assert.equal(r.mapa,mundo);assert.equal(r.minuto,i*30);
    assert.equal(r.ms,r.minuto*60000);assert(r.tv && !r.duerme);
    assert(!r.fallos && !r.remotas && !r.perdidas && !r.oculta);
    assert.deepEqual(r.gl.formatos,{},'Hay formatos sin contabilizar');
    assert(r.cuadros3d>0 && (!i || r.cuadros3d>c[i-1].cuadros3d));
  }
  const turno=c.findIndex(r=>r.fecha!==c[0].fecha);
  const salen=[...new Set(q.flatMap(r=>r.vistas||[]))].sort();
  const medidas={
    js:r=>r.js/2**20,externa:r=>r.externa/2**20,
    buffersGL:r=>r.gl.bytes.Buffer/2**20,texturasGL:r=>r.gl.bytes.Texture/2**20,
    auxiliaresGL:r=>(r.gl.bytes.Renderbuffer||0)/2**20,
    geometrias:r=>r.geometrias,texturas:r=>r.texturas,programas:r=>r.programas,
    materiales:r=>r.materiales,formas:r=>r.formas,origenes:r=>r.mapas,
    buffers:r=>r.gl.vivos.Buffer,imagenes:r=>r.gl.vivos.Texture,
    conjuntos:r=>r.gl.vivos.VertexArray,programasGL:r=>r.gl.vivos.Program,
    lienzos:r=>r.relevos,oyentes:r=>r.oyentes,documentos:r=>r.documentos,nodos:r=>r.dom,
    temporizadores:r=>r.temporizadores,repiten:r=>r.repiten
  };
  const resumen={};
  for(const [k,mide] of Object.entries(medidas)){
    const serie=c.map(mide),tarde=serie.slice(6); // Diferenciar las tres primeras horas.
    assert(serie.every(Number.isFinite),k);
    const pendientes=tarde.flatMap((x,i)=>tarde.slice(i+1).map((y,j)=>2*(y-x)/(j+1)));
    resumen[k]={
      inicio:serie[0],tercera:serie[6],antes:serie[turno-1],despues:serie[turno],
      final:serie.at(-1),max:Math.max(...serie),pendienteHora:mediana(pendientes),
      sube:tarde.slice(1).filter((x,i)=>x>tarde[i]).length,baja:tarde.slice(1).filter((x,i)=>x<tarde[i]).length
    };
  }
  const puntos=c.map(r=>[r.minuto,...Object.values(medidas).map(k=>redondea(k(r)))]);
  console.log(JSON.stringify({mundo,paso,version,salen,turno:c[turno].minuto,cuadros3d:ultimo.cuadros3d,
    altas:ultimo.gl.altas,bajas:ultimo.gl.bajas,resumen,columnas:['minuto',...Object.keys(medidas)],puntos},
    (_,n)=>typeof n==='number'?redondea(n):n));
}
