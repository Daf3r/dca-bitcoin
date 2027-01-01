// Rastrea por identidad, sin guardar ni las mallas ni los atributos de una visita.
// Se inyecta antes del primer viaje y se consulta en turnos separados.
export function identidad() {
  const vistos=new WeakMap(), registros=[];
  let visita=0;
  function toma(obj,clase,importe) {
    if(!obj)return;
    let q=vistos.get(obj);
    if(!q){
      q={id:registros.length+1,clase,importe,primera:visita,ultima:visita,ref:new WeakRef(obj)};
      registros.push(q);
      vistos.set(obj,q);
    }
    q.ultima=visita;
  }
  window.identidad896=fase=>{
    if(fase==='vista'){
      const v=relevos.motor(),g=v.orilla.grupo;
      if(v.vista!=='orilla'||!v.llego||!g.visible)throw Error('La cámara salió de la orilla');
      visita++;
      g.traverse(o=>{
        const t=o.geometry;
        if(!t?.attributes.position)return;
        toma(t,'forma',t.attributes.position.count);
        for(const a of [...Object.values(t.attributes),t.index]){
          const b=a?.array?.buffer;
          if(b)toma(b,'bloque',b.byteLength);
        }
      });
    }
    const quedan=registros.filter(q=>q.ref.deref());
    const grupo=(origen,clase)=>origen.filter(q=>q.clase===clase);
    const suma=xs=>xs.reduce((n,q)=>n+q.importe,0);
    const formas=grupo(quedan,'forma'),bloques=grupo(quedan,'bloque');
    const actuales=quedan.filter(q=>q.ultima===visita),previas=actuales.filter(q=>q.primera<visita);
    const vivos=fase==='espera'||fase==='reinicio';
    return {visita,formas:formas.length,bloques:bloques.length,bytes:suma(bloques),
      formasVista:grupo(actuales,'forma').length,bloquesVista:grupo(actuales,'bloque').length,
      formasRepetidas:grupo(previas,'forma').length,bloquesRepetidos:grupo(previas,'bloque').length,
      bytesRepetidos:suma(grupo(previas,'bloque')),ajenas:quedan.length-actuales.length,
      ...(vivos?{numeros:formas.map(q=>q.id),posiciones:formas.map(q=>q.importe),indices:bloques.map(q=>q.id)}:{})};
  };
}
