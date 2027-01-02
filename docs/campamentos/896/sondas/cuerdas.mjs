// Observa el rótulo que trae la app en la propia tele. No llama a dispose,
// no mueve la cámara y no guarda la malla, el material ni los búferes.
export function cuerdas896(){
  const enlaces=new WeakMap(),registros=[];
  const ms=()=>window.arranque==null?-1:Date.now()-arranque;
  function anota(q,k){
    if(q[k]!==null)throw Error('Dos bajas para el mismo recurso del rótulo');
    q[k]=ms();
  }
  function escucha(o,t,q,k){
    o.addEventListener(t,()=>anota(q,k));
  }
  window.cuerdas896={
    registra(g,m,o,fuentes){
      if(o?.renderOrder!==79||g.type!=='PlaneGeometry'||g.parameters.width!==.0075||
        g.parameters.height!==6||!m?.isMeshBasicMaterial||m.color.getHex()!==0x1f9a72)return;
      const p=o.parent,rotulo=p.parent.parent;
      if(p.children.filter(h=>h.geometry===g&&h.material===m).length!==2||
        typeof rotulo.destruye!=='function')throw Error('Cambió la sujeción del rótulo');
      const q={entrada:ms(),vista:activo().vista,salida:null,forma:null,material:null,gl:{}};
      for(const [k,a] of Object.entries({index:g.index,...g.attributes})){
        const ficha=fuentes.get(a.array);
        if(!ficha||ficha.tipo!=='Buffer'||enlaces.has(ficha))throw Error('Atributo inesperado del rótulo');
        q.gl[k]={bytes:a.array.byteLength,baja:null};
        enlaces.set(ficha,q.gl[k]);
      }
      registros.push(q);
      escucha(rotulo,'removed',q,'salida');
      escucha(g,'dispose',q,'forma');
      escucha(m,'dispose',q,'material');
    },
    borra(q){
      const info=enlaces.get(q.ficha);
      if(info)anota(info,'baja');
    },
    lee(){return registros;}
  };
}
