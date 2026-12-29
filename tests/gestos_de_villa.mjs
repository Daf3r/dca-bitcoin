// La escena consulta dónde estará el osezno al llegar al muelle mientras todavía va por el camino.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const { verano, oso: vecino, Group, Vector3 } = await piezasDelMapa('reino', `
  export { verano } from './verano.js';
  export { oso } from './osos.js';
  export { Group, Vector3 } from 'three';
`);

function escalera(nombre) {
  let onda;
  const pieza = () => {
    const o = new Group();
    o.userData.cae = () => {};
    o.userData.pon = (i, _x, _z, r) => { if (i === 2) onda = r; };
    return o;
  };
  const guion = verano({ pieza, cinne: pieza })[nombre](), nada = guion.estan.osezno[3];
  const s = vecino('osezno', { alto: 2.652, fase: 16.84 });
  const mano = (i) => s.huesos[i].getWorldPosition(new Vector3());
  // En el cambio de Domingo Real a Gloria cruza en línea con la escalera, cinco metros más allá.
  const t = 194.2, u = 35.7;
  for (const antes of [true, false]) {
    if (!antes) guion.mueve(u, t);
    nada(44.25, s, 202.75); // ensayo de su puesto, antes o después de mover el resto de la escena
    if (antes) guion.mueve(u, t);
    s.obj.position.set(44.7, 0.62, 101.7);
    s.obj.rotation.set(0, 1.577, 0);
    s.anima(t, { anda: 1, zanco: 49.17 });
    const izq = mano(11), der = mano(12), cabeza = s.huesos[2].quaternion.clone();
    guion.remata(u, t);
    assert.ok(izq.distanceTo(mano(11)) < 1e-6 && der.distanceTo(mano(12)) < 1e-6, 'Agarra la escalera desde el camino.');
    assert.ok(cabeza.angleTo(s.huesos[2].quaternion) < 1e-6, 'La subida le mueve la cabeza antes de tiempo.');
    assert.equal(onda, 0, 'Deja ondas en tierra.');
  }
  guion.mueve(u, t);
  s.anima(t, nada(u, s, t));
  const izq = mano(11);
  guion.remata(u, t);
  assert.ok(izq.distanceTo(mano(11)) > 0.01 && onda > 0, 'Faltan las ondas o el agarre al salir del agua.');
  console.log('ok', nombre, 'distingue el ensayo del camino de la subida al muelle');
}

escalera('gloria');
escalera('canicula');

const { oso } = await piezasDelMapa('', "export { oso } from './osos.js';");

// En la cocina, la panadera brinca dos veces sin soltar la canasta que está ofreciendo.
function canasta(hz) {
  const s = oso('panadera', { alto: 3.55, fase: 5.88 }), cesta = s.huesos[8];
  const apoyo = [], previos = [];
  let alcance = 0, salto = 0;
  for (let i = 0; i <= 4 * hz; i++) {
    const u = i / hz - 1, brinca = u >= 0 && u < 1.2 ? (u % 0.6) / 0.6 : 0;
    s.anima(141 + u, { brinca });
    const manos = [11, 12, 8].map((j) => s.huesos[j].getWorldPosition(new Vector3()));
    for (const lado of [0, 1]) {
      const local = cesta.worldToLocal(manos[lado].clone());
      apoyo[lado] ??= local;
      assert.ok(local.distanceTo(apoyo[lado]) < 1e-5, 'La muñeca se separa de la canasta.');
    }
    alcance = Math.max(alcance, cesta.position.z - 22);
    salto = Math.max(salto, s.huesos[1].position.y - 12);
    if (previos.length === 2) {
      const a = previos.shift(), b = previos[0];
      for (const [j, p] of manos.entries()) {
        const d = p.clone().addScaledVector(b[j], -2).add(a[j]).length();
        assert.ok(d < 0.1, 'Tirón de ' + d + ' m en mano o canasta a ' + hz + ' Hz.');
      }
    }
    previos.push(manos);
  }
  assert.ok(alcance > 5 && salto > 8, 'Falta el gesto de ofrecer pan o el brinco.');
  console.log('ok', hz, 'Hz, la panadera conserva las dos manos en la canasta');
}

for (const hz of [24, 30, 60]) canasta(hz);
