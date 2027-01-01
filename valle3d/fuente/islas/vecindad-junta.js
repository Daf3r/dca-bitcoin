// La calle y los turnos de guardia mantienen los huesos de cada vecino. Si entra en casa
// se reserva su sitio en el lote y se deja de mandar su dibujo hasta que vuelve a salir.
import * as T from 'three';
import { juntos as junta } from '../vecindad-junta.js';
import { deCerca, indicesLejanos } from './perfiles-de-oso.js';

function tramos(geo, todos, lejos, i) {
  const indice = geo.index, base = indice.array.slice();
  let mayores = 0, punto = 0;
  for (const s of todos) {
    const g = s.partes[i].geometry;
    mayores += i ? g.index.count : (g.userData.grandes ?? g.index.count);
  }
  let a = 0, b = mayores;
  const orden = todos.map((s, k) => {
    const g = s.partes[i].geometry, n = g.index.count;
    const grande = i ? n : (g.userData.grandes ?? n);
    const entero = [base.subarray(a, a + grande), base.subarray(b, b + n - grande)];
    a += grande;
    b += n - grande;
    const x = i ? lejos[k].borde : lejos[k].piel;
    const corte = i ? x.length : lejos[k].grandes;
    const otro = new indice.array.constructor(x.length);
    for (let j = 0; j < x.length; j++) otro[j] = punto + x[j];
    punto += g.attributes.position.count;
    return [entero, [otro.subarray(0, corte), otro.subarray(corte)]];
  });
  if (b !== base.length || punto !== geo.attributes.position.count) throw new Error('No corresponde el lote de vecinos a sus moldes');
  indice.setUsage(T.DynamicDrawUsage);
  return (visibles, cercanos) => {
    let n = 0;
    for (let parte = 0; parte <= (i ? 0 : 1); parte++) {
      for (let k = 0; k < orden.length; k++) {
        if (!(visibles & (1 << k))) continue;
        const m = orden[k][cercanos & (1 << k) ? 0 : 1][parte];
        indice.array.set(m, n);
        n += m.length;
      }
      // La sombra sólo lee la primera parte. Las costuras y los botones quedan al final.
      if (!i && !parte) geo.userData.grandes = n;
    }
    indice.count = n;
    indice.clearUpdateRanges();
    if (n) {
      indice.addUpdateRange(0, n);
      indice.needsUpdate = true;
    }
  };
}

export function juntos(grupo, escala) {
  const lote = junta(grupo, escala);
  let visibles = 0, cercanos = 0, muestra = null;
  return {
    arma(todos) {
      lote.arma(todos);
      muestra = null;
      if (!todos.length || todos.length > 30) return;
      visibles = -1;
      cercanos = 0;
      const partes = grupo.children.slice(-2), lejos = todos.map(indicesLejanos);
      // Se conserva la misma posición y la misma ponderación de cada hueso.
      // El contorno comparte las normales con la piel, también al compactarlas.
      const [piel,borde]=partes.map(p=>p.geometry.attributes);
      const n=piel.normal.array, c=piel.color.array;
      piel.normal=borde.normal=new T.BufferAttribute(Int16Array.from(n,x=>Math.round(T.MathUtils.clamp(x,-1,1)*32767)),3,true);
      if(c.every(x=>x>=0 && x<=1))
        piel.color=new T.BufferAttribute(Uint16Array.from(c,x=>Math.round(x*65535)),3,true);
      // Un solo responsable de los índices. El trabajador de detalle desconoce quién entró.
      for (const p of partes) p.userData.entera = true;
      muestra = partes.map((p, i) => tramos(p.geometry, todos, lejos, i));
    },
    pon(todos, ojo) {
      lote.pon(todos, ojo);
      if (!muestra) return;
      let van = 0, aqui = 0;
      for (let i = 0; i < todos.length; i++) {
        if (!todos[i].obj.visible) continue;
        const bit = 1 << i;
        van |= bit;
        if (deCerca(todos[i], ojo, Boolean(cercanos & bit))) aqui |= bit;
      }
      if (visibles === van && cercanos === aqui) return;
      visibles = van;
      cercanos = aqui;
      for (const pon of muestra) pon(van, aqui);
    },
  };
}
