// node docs/campamentos/930/sondas/resume.mjs /tmp/valle.jsonl ...
// Una línea por enlace y por primera geometría. Las cantidades solo se suman en filas de ventana.
// La retirada se compara contra su propia A inicial, nunca contra otro mapa o día.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const archivos=process.argv.slice(2);
assert(archivos.length,'Falta la salida de ensayo.mjs');
const totales=(filas)=>{
  const t={};
  for(const {trabajo} of filas)for(const [nombre,p] of Object.entries(trabajo)){
    const s=t[nombre]??={};
    for(const [k,n] of Object.entries(p))s[k]=(s[k]||0)+n;
  }
  return t;
};
const ventanas=q=>{
  const seccion=(etapa,inicio=-Infinity,fin=Infinity)=>totales(q.filas.filter(f=>f.etapa===etapa && f.s>=inicio && f.s<fin));
  return [['antes',seccion('antes')],['preparar',seccion('prepara')],
    ['0–199',seccion('lluvia',0,200)],['200–1199',seccion('lluvia',200,1200)],
    ['1200–20499',seccion('lluvia',1200)],['después',seccion('despues')]];
};
const csv=(...a)=>console.log(a.join('\t'));
csv('mapa','entrada','caso','ms desde cambio o fase','pasada','enlaces','bufferData','bytes','T','huesos','fuentes nuevas','G','M','clase','id','pieza','material');
for(const f of archivos){
  const datos=readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
  const mapa=datos[0].mapa;
  assert.equal(datos.length,13,mapa+' requiere el control sin lluvia y las dos series completas');
  const conHilo=datos.filter(q=>q.ayudante!==undefined);
  if(conHilo.length||process.env.CON_HILO_930==='1'){
    assert.equal(conHilo.length,13,'No se puede combinar una serie sin ayudante con una verificada');
    for(const q of conHilo){
      assert.equal(q.ayudante.length,1);
      const [h]=q.ayudante;
      assert(h.tipo==='module'&&h.errores===0&&h.cierres===1&&
        Number.isInteger(h.pedidos)&&Number.isInteger(h.respuestas)&&h.respuestas>0&&h.pedidos>=h.respuestas);
    }
  }else console.error(mapa+': serie histórica sin constancia del proceso auxiliar');
  for(const entrada of ['seco','golpe','gradual']){
    const lista=datos.filter(v=>v.entrada===entrada);
    assert.equal(lista.map(q=>q.letra).join(''),entrada==='seco'?'A':'ABCADA');
    let a=0,antes;
    for(const q of lista){
      assert.equal(q.mapa,mapa);
      assert.equal(q.error,0);
      assert.equal(q.perdido,false);
      assert.equal(q.fin.lluvia,Number(entrada!=='seco'));
      assert.equal(q.filas.filter(f=>f.etapa==='lluvia').length,entrada==='golpe'?24:410);
      const nombre=q.letra==='A'?'A'+(++a):q.letra;
      assert.deepEqual(q.ausentes,[],mapa+' '+entrada+' '+nombre+' dejó piezas sin preparar');
      const detalle=(s,paso,...campos)=>csv(mapa,entrada,nombre,s,paso,...Array(8).fill(''),...campos);
      for(const e of q.enlaces)detalle(e.etapa==='lluvia'?e.s:e.etapa,e.paso,'P',e.id,e.camino||'enlace fuera del dibujo',e.material);
      for(const o of q.piezas)detalle(o.s,o.paso,'G',o.id,o.pieza,o.m);
      for(const [fase,sub] of ventanas(q)){
        for(const [pasada,w] of Object.entries(sub)){
          assert(w.T>=w.huesos && w.T>=w.Tn);
          csv(mapa,entrada,nombre,fase,pasada,w.P,w.B,w.datos,w.T,w.huesos,w.Tn,w.G,w.M,'ventana','','','');
        }
      }
      if(q.letra==='A'){
        const primeros=q.enlaces.filter(e=>e.etapa==='lluvia' && e.s<200).map(e=>[e.s,e.paso,e.id]);
        if(antes)assert.deepEqual(primeros,antes,mapa+' no reproduce al retirar en '+entrada);
        antes=primeros;
      }
    }
  }
}
