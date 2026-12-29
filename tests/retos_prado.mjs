// Los invitados del Reino entran entre dos vueltas. Se prueba el reloj
// también cuando el archivo del mirador llega tarde o falta un hermano.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
globalThis.document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
const entrada = `
  export { JUNTOS } from './con-ellos.js';
  export { CINCO, FILA } from './juegos-base.js';
  export { REVISA, enJuego, hace, sumaRondas, va, visitasPrado } from './juegos.js';
  export { RONDAS } from './otras-rondas.js';`;
const montaje = `
  export { tres } from './tres.js';
  export { compania, visten } from './peluche.js';
  export { llegan } from './osos.js';
  export { juegos } from './los-juegos.js';
  export { visten as viste } from './vestuario-mirador.js';
  export { visitasDelReino } from './visitas-del-reino.js';
  export { Vector3 } from 'three';`;

for (const mapa of ['', 'remiendo', 'reino']) {
  const reino = mapa === 'reino';
  const P = await piezasDelMapa(mapa, entrada + (reino ? montaje : ''));
  P.sumaRondas(P.RONDAS);
  const c0 = 1000,
    dura = 3600,
    desde = 2;
  for (const [r, { T }] of Object.entries(P.REVISA.JUEGOS)) {
    const dia = [{ r, t0: c0, t1: c0 + dura }],
      plan = { ratos: { [r]: { c0, dura } } };
    const visitas = dias => P.visitasPrado({ plan, llegan: { [r]: desde }, dias });
    const turnos = visitas([dia, dia]),
      vuelta = c => P.enJuego(r, c, dura, desde);
    const pausa = vuelta(5).resto,
      D = T + pausa;
    assert.ok(pausa >= 7);
    assert.equal(vuelta(5 + D).resto, pausa);
    assert.equal(vuelta(5 + 2 * D).resto, pausa + (reino ? 26 - 7 : 0));
    if (!reino) {
      assert.equal(turnos.length, 0);
      const libre = dura - 4 - 46;
      assert.ok(Math.abs(D - libre / Math.floor(libre / (T + 7))) < 1e-8);
      continue;
    }
    assert.ok(turnos.length > 1);
    assert.equal(visitas([dia]).length, 0);
    assert.equal(visitas([dia, [{ ...dia[0], t1: turnos[0].fin - 0.01 }]]).length, 0);
    for (const [i, { inicio, fin }] of turnos.entries()) {
      assert.ok(Math.abs(fin - inicio - 26) < 1e-8);
      const c = inicio - c0,
        k = 3 * i + 2;
      assert.equal(vuelta(c).k, k);
      assert.ok(Math.abs(vuelta(c).u - T) < 1e-8);
      const sigue = vuelta(c + 26 + pausa - 7 + 0.01);
      assert.ok(sigue.k === k + 1 && Math.abs(sigue.u - 0.01) < 1e-8);
      for (const q of P.CINCO) {
        const { x, z } = P.va(r, q, c + 12, dura, desde),
          base = P.va(r, q, 0, dura, desde);
        assert.ok(Math.hypot(x - base.x, z - base.z) < 1e-6);
        // FILA redondea al centímetro las posiciones sobre el óvalo.
        assert.deepEqual(
          [x, z].map(n => Number(n.toFixed(2))),
          P.FILA[q].slice(0, 2),
          r + ' sigue en la fila con ' + q
        );
      }
    }
  }
  console.log('ok', mapa || 'valle', 'reloj y vuelta a la fila');
  if (!reino) continue;

  P.llegan(P.visten);
  P.llegan(P.viste);
  const her = P.tres({ viejos: () => [], vecino: () => null }),
    dos = P.compania();
  her.suma(dos, 'compania');
  const juegos = P.juegos(her.visitas);
  her.suma(juegos, 'juegos');
  const posa = s => her.mueve(s, { s, tu: 160, deUna: true, mira: [0, 0], quieto: false, ojo: new P.Vector3(0, 11, 133) });
  her.pon({
    f: '2027-06-16',
    ratos: [
      ['pelota', 8.45, 9.4],
      ['hombros', 9.45, 10.35],
      ['bandeja', 10.4, 11.25],
    ],
    circo: false,
    portal: false,
  });
  posa(8.5 * 3600);
  const { hoy } = P.JUNTOS,
    { retos } = hoy;
  assert.deepEqual(
    retos.slice(0, 12).map(p => p.turno),
    [0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 5, 0]
  );
  const visitas = P.visitasDelReino();
  her.grupo.add(visitas.grupo);
  visitas.mueve(0, 9, () => null);
  assert.equal(visitas.indice, -1, 'La función espera a todos');
  let reloj,
    estrenos = 0;
  posa(retos[0].inicio + 8);
  const invitados = {
    reacciona: visitas.reacciona,
    mueve(i, t, quien) {
      visitas.mueve(i, t, quien);
      reloj = t;
      if (i >= 0) for (const q of P.CINCO) assert.ok(quien(q)?.obj.visible, q);
    },
  };
  juegos.invita(invitados);
  posa(retos[0].inicio + 9);
  assert.equal(visitas.indice, -1, 'No aparece nadie si la visita ya había comenzado');
  for (const { inicio, fin, turno } of retos.slice(1, 12)) {
    const r = Object.keys(hoy.llegan).find(n => {
      const p = hoy.plan.ratos[n];
      return inicio >= p.c0 && fin <= p.c0 + p.dura;
    });
    const p = hoy.plan.ratos[r];
    for (const t of [0, 4.5, 9.6, 11, 13.3, 16, 20, 24, 25.99]) {
      posa(inicio + t);
      assert.equal(visitas.indice, turno);
      assert.ok(Math.abs(reloj - t) < 1e-8);
      if (visitas.estreno()) estrenos++;
      if (t === 11) {
        assert.equal(visitas.caras().length, turno < 4 ? 1 : 2);
        visitas.grupo.updateMatrixWorld(true);
        visitas.grupo.traverseVisible(o => {
          if (o.isBone) assert.ok(o.matrixWorld.elements.every(Number.isFinite));
        });
        juegos.invita(invitados);
      }
      for (const q of P.CINCO) {
        const c = inicio + t - p.c0;
        const h = P.hace(r, q, c, p.dura, hoy.llegan[r]),
          conVisita = P.JUNTOS.hace(r, q, c, p.dura);
        if (!t || t > 25.9) assert.deepEqual(conVisita, h);
        else assert.notDeepEqual(conVisita, h, q + ' reacciona');
      }
    }
    posa(fin);
    assert.equal(visitas.indice, -1);
    assert.equal(visitas.grupo.visible, false);
  }
  assert.equal(estrenos, 6, 'Se reutilizan las seis funciones');
  console.log('ok reino, seis retos en el prado, duelo ocasional y carga tardía');
}
