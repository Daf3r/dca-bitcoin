// Se instala en un recorrido aparte. Acompaña al recuento de recursos sin retener
// ni el objeto de WebGL ni los arreglos que usó. No lee el código de los programas.
export function destinoGL(){
  const altas=new WeakMap(),fuentes=new WeakMap(),programas=new WeakMap(),usos=new WeakMap();
  const gl=WebGL2RenderingContext.prototype;
  const minuto=()=>window.arranque==null?-1:Math.floor((Date.now()-arranque)/60000);
  const vista=()=>window.activo?.()?.vista||'inicio';
  for(const nombre of ['attachShader','deleteProgram','useProgram']){
    const anterior=gl[nombre];
    gl[nombre]=function(p,s){
      const ret=anterior.apply(this,arguments);
      if(!p)return ret;
      if(nombre==='attachShader'){
        const programa=programas.get(p)??{usado:false,baja:null};
        programas.set(p,programa);
        const datos=altas.get(s);
        if(datos)datos.programa=programa;
      }else{
        const programa=programas.get(p);
        if(programa){
          if(nombre==='deleteProgram')programa.baja=minuto();
          else programa.usado=true;
        }
      }
      return ret;
    };
  }
  function asocia(a,k,g,o,m){
    const info=fuentes.get(a?.array);
    if(!info||usos.has(info))return;
    usos.set(info,{a:new WeakRef(a),g:new WeakRef(g)});
    info.atributo=k;
    if(o?.isInstancedMesh)info.instancias=o.instanceMatrix.count;
    if(o&&(o.isInstancedMesh||g.attributes?.position?.count===4)){
      const ruta=[];
      for(let u=o;u.parent;u=u.parent)ruta.unshift(u.parent.children.indexOf(u));
      info.ruta=ruta;
      if(!o.isInstancedMesh){
        info.plano={tipo:g.type,ancho:g.parameters?.width,alto:g.parameters?.height,
          color:m.color?.getHex(),mapa:!!m.map,alfa:m.transparent,orden:o.renderOrder};
      }
    }
    info.clase=o?.isSkinnedMesh?'piel':o?.isPoints?'puntos':o?.isInstancedMesh?'instancias':'malla';
    info.material=m.type;
    info.entera=!!g.userData?.entera;
    info.puntos=g.attributes?.position?.count;
  }
  window.destinoGL896={
    alta(q,o){
      if(q.tipo!=='Buffer'&&q.tipo!=='Shader')return;
      q.ficha={tipo:q.tipo,alta:minuto(),vista:vista()};
      altas.set(o,q.ficha);
    },
    datos(q,src){
      if(src?.buffer&&q.ficha)fuentes.set(src,q.ficha);
    },
    enlaza(r){
      const dibuja=r.renderBufferDirect,vistas=new WeakSet();
      r.renderBufferDirect=function(c,s,g,m,o){
        const val=dibuja.apply(this,arguments);
        if(o?.isInstancedMesh&&!vistas.has(o)){
          vistas.add(o);
          asocia(o.instanceMatrix,'instanceMatrix',g,o,m);
          asocia(o.instanceColor,'instanceColor',g,o,m);
          window.luces896?.registra(o,fuentes);
        }
        if(g&&!vistas.has(g)){
          vistas.add(g);
          window.cuerdas896?.registra(g,m,o,fuentes);
          asocia(g.index,'index',g,o,m);
          for(const [k,a] of Object.entries(g.attributes||{}))asocia(a,k,g,o,m);
        }
        return val;
      };
    },
    salida(q){
      const ficha=q.ficha;
      if(!ficha)return {tipo:q.tipo,bytes:q.bytes};
      const enlace=usos.get(ficha);
      return {...ficha,bytes:q.bytes,...(enlace?{
        atributoVivo:!!enlace.a.deref(),formaViva:!!enlace.g.deref()
      }:{})};
    }
  };
}
