// Solo para el control de varias madrugadas. El contador normal de doce horas no instala estos ganchos.
import assert from 'node:assert/strict';

// En la página local. Sólo se conservan contadores. Las referencias a formas y texturas son débiles.
export function inventarioNocturno(){
  const r=activo().tele.presta.r;
  const vistas=new WeakSet(),texturas=new WeakSet();
  const filas=new Map();
  const marcas=['juntas','tanda','oso','lejos','casa','globo','fauna','aleta','pez','nube','alas','brazos','huesos','via','bicho','criatura','animal','grupo','aves','espejo','patas','focos','estrellas','peces'];
  const nombre=x=>{
    const claves=[];
    for(let q=x;q&&claves.length<3;q=q.parent){
      const k=marcas.find(s=>Object.hasOwn(q.userData||{},s));
      if(k&&!claves.includes(k))claves.push(k);
    }
    return claves.join('/')||'sin etiqueta';
  };
  const registra=(tipo,k,n)=>{
    const id=tipo+' '+k;
    let q=filas.get(id);
    if(!q){q={tipo,k,n:0,bytes:0,primerMinuto:Math.floor((Date.now()-arranque)/60000)};filas.set(id,q);}
    q.n++;
    q.bytes+=n;
  };
  function liberada(e){
    const q=e.target;
    q.removeEventListener('dispose',liberada);
    if(q.isBufferGeometry)vistas.delete(q);else texturas.delete(q);
    registra('liberada',q.isBufferGeometry?'forma':'textura',0);
  }
  const original=r.renderBufferDirect;
  r.renderBufferDirect=function(c,s,g,m,x){
    const antes=this.info.render.calls;
    const res=original.apply(this,arguments);
    if(antes===this.info.render.calls)return res;
    const t=x?.skeleton?.boneTexture;
    if(g&&!vistas.has(g)){
      vistas.add(g);g.addEventListener('dispose',liberada);
      const arrays=new Set();
      for(const a of [g.index,...Object.values(g.attributes)])if(a?.array)arrays.add(a.array);
      const n=[...arrays].reduce((s,a)=>s+a.byteLength,0);
      const tipo=x?.isSkinnedMesh?'piel':x?.isPoints?'puntos':x?.isInstancedMesh?'instancias':'malla';
      registra('forma',[tipo,nombre(x),x?.skeleton?.bones.length||0,g.attributes.position?.count||0].join(' '),n);
    }
    if(t && !texturas.has(t)){
      texturas.add(t);t.addEventListener('dispose',liberada);
      registra('huesos',[nombre(x),x.skeleton.bones.length,t.image.width,t.image.height].join(' '),t.image.data.byteLength);
    }
    return res;
  };
  window.recogeNoche=()=>{
    const l=[...filas.values()];
    filas.clear();
    const grupos={};
    for(const q of l){
      const g=grupos[q.tipo]??={n:0,bytes:0};
      g.n+=q.n;g.bytes+=q.bytes;
    }
    return {grupos,mayores:l.filter(q=>q.tipo!=='liberada').sort((a,b)=>b.bytes-a.bytes).slice(0,12),
      huesos:l.filter(q=>q.tipo==='huesos').sort((a,b)=>b.bytes-a.bytes).slice(0,20)};
  };
}

export async function madrugadas({p,mide,l,vueltas,intervalo}){
  assert(Number.isInteger(vueltas)&&vueltas>=1&&vueltas<=5);
  assert([2000,5000,10000].includes(intervalo));
  await p.evaluate(inventarioNocturno);
  let anterior=0;
  for(let v=1;v<=vueltas;v++){
    for(let franja=420;franja<=720;franja+=30){
      const minuto=franja+1440*(v-1);
      const datos=await p.evaluate(async({minuto,entrada,intervalo})=>{
        const meta=arranque+minuto*60000,visitas=new Set();
        if(entrada){
          const salto=meta-Date.now()-60000;
          if(salto<=0)throw Error('Reloj desfasado');
          __salta(salto);
        }
        const paso=entrada?2000:intervalo;
        for(let restantes=meta-Date.now();restantes>0;restantes-=paso){
          window.__aciegas=restantes>paso;
          await __pasa(Math.min(restantes,paso));
          visitas.add(activo().vista);
        }
        window.__aciegas=true;
        if(Date.now()!==meta)throw Error('Se desvió el reloj en '+(Date.now()-meta)+' ms');
        // tele.va es el avance de la cámara (montar.js). En mitad del viaje el 3D sigue vivo.
        const v=activo(),va=v?.tele?.va;
        if(!v?.tele?.presta?.r||!(va>=0&&va<=1&&Number.isFinite(va)))throw Error('Falta la cámara de la tele');
        return {vistas:[...visitas],va,...recogeNoche()};
      },{minuto,entrada:franja===420,intervalo});
      const q=await mide(minuto);
      assert(q.tv && !q.duerme && !q.oculta && q.relevos===1 && !q.perdidas);
      assert(q.cuadros3d>anterior);
      anterior=q.cuadros3d;
      l({fase:'estrenos',v,franja,minuto,...datos});
    }
  }
}
