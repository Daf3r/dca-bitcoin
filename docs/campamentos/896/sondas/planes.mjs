// Solo se instala en la página con datos ficticios del ensayo de fechas.
// Localiza el Map por el contrato de salida de tres-plan.js. No guarda sus claves.
export function observaPlanes(modo) {
  const firma=(k,v)=>typeof k==='string'&&k.startsWith('[[') &&
    Array.isArray(v?.tramos?.guia)&&Array.isArray(v.tramos.chiquitin)&&Array.isArray(v.tramos.camisita)&&
    Array.isArray(v.puertas)&&Array.isArray(v.viajes)&&Array.isArray(v.repartos)&&v.ratos;
  const vistos=new WeakSet(),refs=[];
  let planes;
  const acota=(m,n)=>{
    while(m.size>n)m.delete(m.keys().next().value);
  };
  const original=Map.prototype.set;
  Map.prototype.set=function(k,v){
    const r=original.call(this,k,v);
    if(!firma(k,v))return r;
    Map.prototype.set=original;
    planes=new WeakRef(this);
    const entrada=(m,x)=>{
      if(!vistos.has(x)){vistos.add(x);refs.push(new WeakRef(x));}
      if(modo==='uno')acota(m,1);
    };
    entrada(this,v);
    Object.defineProperty(this,'set',{configurable:true,writable:true,value:function(k,v){
      const res=original.call(this,k,v);
      if(firma(k,v))entrada(this,v);
      return res;
    }});
    return r;
  };
  window.plan896={
    leer(){
      const m=planes?.deref();
      return {guardados:m?.size??0,creados:refs.length,vivos:refs.filter(r=>r.deref()).length};
    },
    cierraSesion(limite){
      const m=planes?.deref();
      if(!m||modo!=='recuento'||m.size<1||m.size>6||![1,6].includes(limite))
        throw Error('No se reconoció la agenda de esta sesión');
      acota(m,limite);
    },
    deja(n){
      const m=planes?.deref();
      if(!m || modo!=='final' || ![1,6].includes(n) || m.size!==6)throw Error('No se identificaron los seis planes');
      acota(m,n);
    }
  };
}
