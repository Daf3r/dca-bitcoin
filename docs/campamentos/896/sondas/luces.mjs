// Observación A o intervención B en una página desechable. Sigue los dos búferes
// por identidad. Solo B libera la malla al retirarse su disco exclusivo.
export function luces896(modo){
  const vistos=new WeakMap(),elementos=new WeakMap(),datos=[];
  const minuto=()=>window.arranque==null?-1:Math.floor((Date.now()-arranque)/60000);
  const disco=o=>o?.isInstancedMesh&&o.instanceColor&&o.geometry.type==='CircleGeometry'
    &&o.geometry.attributes.position.count===14&&o.geometry.index?.count===36
    &&o.material?.isShaderMaterial&&o.material.uniforms?.uEntra;
  window.luces896={
    registra(o,fuentes){
      if(!disco(o))return;
      if(vistos.has(o.geometry))throw Error('Dos mallas comparten el disco');
      vistos.set(o.geometry,true);
      const ficha={cantidad:o.instanceMatrix.count,inicio:minuto(),fin:null,baja:null,
        matriz:{},color:{}};
      for(const [k,a] of [['matriz',o.instanceMatrix],['color',o.instanceColor]]){
        const dato=fuentes.get(a.array);
        if(!dato||elementos.has(dato)||dato.tipo!=='Buffer')throw Error('Falta un atributo exclusivo');
        Object.assign(ficha[k],{bytes:a.array.byteLength,alta:dato.alta,baja:null});
        elementos.set(dato,ficha[k]);
      }
      datos.push(ficha);
      const ref=new WeakRef(o);
      o.addEventListener('dispose',()=>{
        if(ficha.baja!==null)throw Error('Se soltó la misma luz dos veces');
        ficha.baja=minuto();
      });
      o.geometry.addEventListener('dispose',function(){
        if(ficha.fin!==null)throw Error('Se retiró el mismo disco dos veces');
        ficha.fin=minuto();
        const propia=ref.deref();
        if(!propia||propia.geometry!==this)throw Error('Cambió el dueño del disco');
        if(modo==='B'&&ficha.baja===null)propia.dispose();
      });
    },
    borra(q){
      const x=elementos.get(q.ficha);
      if(x)x.baja=minuto();
    },
    lee(){return {modo,datos};}
  };
}
