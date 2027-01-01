// Control positivo de imagen. Etiqueta únicamente el lote opaco lejano del tren.
// Cualquier otra agrupación que comparta nombre o recorrido queda fuera.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname} from 'node:path';

export const aporte939={name:'aporte939',setup(b){
  b.onLoad({filter:/[/\\]fuente[/\\]una-pieza\.js$/},({path})=>{
    const s=readFileSync(path,'utf8'),k='juntas.set(k, j);';
    assert.equal(s.split(k).length,2);
    return {contents:s.replace(k,k+'window.aporte939.grupo(j);'),loader:'js',resolveDir:dirname(path)};
  });
}};

export function observa939(omite){
  const grupos=new WeakMap(),registro=[];
  let seleccion,anterior,parte,abre=false;
  window.aporte939={
    grupo(j){
      if(j.p.castShadow&&j.quien.every(q=>q.o.userData.tanda==='lejos'))grupos.set(j.p,j.quien);
    },
    inicia(i,piezas){
      seleccion=new Set(piezas.map(([g])=>g.children[3]));
      parte=i;
      abre=true;
    },
    camara(r,cam){
      const gl=r.getContext(),normal=r.renderBufferDirect;
      r.renderBufferDirect=function(c,e,g,m,o){
        const quienes=grupos.get(o);
        if(!abre||!quienes||c!==cam||r.getRenderTarget()!==null||
          !quienes.every(({o:q})=>seleccion.has(q.parent)))return normal.apply(this,arguments);
        const descarte=omite&&parte===3;
        if(gl.isEnabled(gl.RASTERIZER_DISCARD)||window.__aciegas)throw Error('El dibujo ya estaba deshabilitado');
        registro.push({parte,objetos:quienes.length,repite:anterior===o,descarte});
        anterior=o;
        if(descarte)gl.enable(gl.RASTERIZER_DISCARD);
        try{return normal.apply(this,arguments);}
        finally{if(descarte)gl.disable(gl.RASTERIZER_DISCARD);}
      };
    },
    cierra(){abre=false;},
    registro
  };
}

export function controla939(cuentas,i){
  assert.equal(cuentas.serie.length,5);
  assert.deepEqual(cuentas.aporte.map(q=>q.parte),[0,3]);
  assert(cuentas.aporte.every(q=>q.objetos>1));
  assert.deepEqual(cuentas.aporte.map(q=>q.descarte),[false,i===2]);
  assert.equal(cuentas.aporte[1].repite,i===1,'Se perdió el control de identidad del grupo');
  const afectada=cuentas.serie.filter(f=>f.distintos);
  assert.deepEqual(afectada.map(f=>f.nombre),i===2?['tren-3-al-armar']:[],
    'Debe cambiar únicamente la muestra en que se quitó el color del lote');
}
