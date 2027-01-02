// Se usa en una tercera pasada, separada de la cuenta de memoria y del primer
// inventario. Se conservan etiquetas técnicas y referencias débiles.
export function instalaRastro896(){
  const {r,e}=activo().tele.presta;
  const visto=new WeakMap(),pendientes=new Map(),salidas=[];
  const minuto=()=>Math.floor((Date.now()-arranque)/60000);
  const tipo=o=>o.isSkinnedMesh?'piel':o.isPoints?'puntos':o.isInstancedMesh?'instancias':'malla';
  const pistas=['lejos','via','taller','vagon','tanda','juntas','pueblo','alas','fauna','bicho',
    'brillo','criatura','gente','charco','animal','nube','plaza','palo','alQuitar','focos','humo',
    'orilla','aire','apaga','piezas','sitio','lago','mueve','entera','letras','puerto','bosque'];
  function rastro(o){
    const ruta=[],claves=new Set();
    let u=o;
    for(;u&&u!==e;u=u.parent){
      for(const k of pistas)if(Object.hasOwn(u.userData||{},k))claves.add(k);
      if(u.parent)ruta.unshift(u.parent.children.indexOf(u));
    }
    return {dentro:u===e,ruta,claves:[...claves]};
  }
  const dibuja=r.renderBufferDirect;
  r.renderBufferDirect=function(c,escena,g,m,o){
    const antes=r.info.render.calls;
    const resultado=dibuja.apply(this,arguments);
    if(antes!==r.info.render.calls&&g&&o){
      const anterior=visto.get(g);
      if(!anterior){
        visto.set(g,{ref:new WeakRef(o),material:m?.type,primerUso:minuto(),
          vista:activo()?.vista,clase:tipo(o),origen:rastro(o)});
      }else if(anterior.ref.deref()!==o)anterior.ref=new WeakRef(o);
    }
    return resultado;
  };
  function retira(k,por){
    if(pendientes.delete(k))salidas.push({k,por,minuto:minuto()});
  }
  window.rastro896={
    retira,
    fuera(k,g,alta,completa){
      if(pendientes.has(k)||!g.isBufferGeometry)return;
      const uso=visto.get(g),o=uso?.ref.deref();
      const arr=new Set([g.index,...Object.values(g.attributes)].map(a=>a?.array).filter(Boolean));
      const bytes=[...arr].reduce((n,v)=>n+v.byteLength,0);
      const ficha={k,alta,completa,detectada:minuto(),puntos:g.attributes.position?.count,bytes,
        entera:!!g.userData.entera,material:uso?.material,primerUso:uso?.primerUso,
        vista:uso?.vista,clase:uso?.clase,origen:uso?.origen,
        ultimo:o?{...rastro(o),misma:o.geometry===g}:null};
      pendientes.set(k,ficha);
    },
    lee(){return {pendientes:[...pendientes.values()],salidas:salidas.splice(0)};}
  };
}
