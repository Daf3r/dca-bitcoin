import { cascada } from './cascada.js';
import { vidaMarina } from './vida-marina.js';
import { pasarelas } from './pasarelas.js';
import { taller } from './rincon-taller.js';
import { escotilla, bodega } from './rincon-bodega.js';
import { patio } from './rincon-patio.js';
import { popa } from './rincon-popa.js';
import { huerto } from './rincon-huerto.js';
import { biblioteca } from './rincon-biblioteca.js';
import { camarotes } from './camarotes.js';
import { cocina } from './rincon-cocina.js';
import { proa } from './rincon-proa.js';
import { timon } from './rincon-timon.js';
import { cofa } from './rincon-cofa.js';
import { ladera } from './aparejo.js';
import * as T from 'three';
import { velamen } from './velamen.js';
import { astillero } from './astillero.js';
import { monte } from './casco.js';
import { PUESTOS } from './puestos.js';

function semanaDelBote(fecha = new Date()) {
  const dia = Date.UTC(fecha.getFullYear(),fecha.getMonth(),fecha.getDate()) / 86400000;
  return ((Math.floor((dia+3)/7)%6)+6)%6;
}

export function barco({ mascaron = 'torogoz', mojado = 0, noche = 0,
  semana = semanaDelBote(), detalle = 1, interior = false, viento = 1, apagon = false, quieto = false, compacto = false, orilla } = {}) {
  const { material, actualizar, ambiente } = velamen();
  const t = astillero(material,detalle,compacto && !interior), { grupo } = t;
  grupo.name = interior ? 'Bodega' : 'Islas del cielo';
  if (interior) bodega(t);
  else {
    t.zona('base del casco');
    escotilla(t);
    monte(t);
    cascada(t, ambiente, material);
    vidaMarina(t);
    orilla?.(t);
    t.zona();
    pasarelas(t);
    taller(t,semana);
    t.zona('popa y huerto');
    patio(t);
    popa(t);
    huerto(t);
    t.zona('casas del barco');
    biblioteca(t);
    camarotes(t);
    cocina(t);
    t.zona('puente y arboladura');
    proa(t,mascaron);
    timon(t);
    cofa(t);
    ladera(t);
  }
  const puestos = PUESTOS.filter(p => (p.rincon === 'bodega') === interior);
  const anclas = puestos.map(p => {
    const ancla = new T.Group(), base = t.pivotes.get(p.pivote) || grupo;
    ancla.name = p.rincon + ' · ' + p.mano;
    ancla.position.set(p.x,p.y,p.z).sub(base.position);
    ancla.rotation.y = p.ry;
    base.add(ancla);
    return ancla;
  });
  const animar = t.terminar();
  const estado = { mojado, noche, viento, apagon, quieto };
  function mover(segundos, cambios) {
    if (cambios) Object.assign(estado,cambios);
    const reloj = estado.quieto ? 0 : segundos;
    actualizar(reloj,estado);
    animar(reloj,estado);
  }
  function destruir() {
    grupo.removeFromParent();
    grupo.traverse(m => {
      if (!m.isMesh || m.material!==material) return;
      if (m.isInstancedMesh) m.dispose();
      m.skeleton?.dispose();
      m.geometry.dispose();
    });
    grupo.clear();
    material.dispose();
  }
  mover(0);
  return { grupo, puestos, anclas, mover, destruir, semana, mascaron };
}
