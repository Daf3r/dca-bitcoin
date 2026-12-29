// (778–780) El año y los movimientos de la gente de la plaza.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { CARTELES, programaDe } from '../app/static/programa-plaza.js';
import { piezasDelMapa } from './piezas_del_mapa.mjs';
/** @type {any} */
const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
/** @type {any} */ (globalThis).document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
const /** @type {any} */ ctx = {
    localStorage: { getItem: () => null },
    document: {
      documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} },
      querySelectorAll: () => [],
      addEventListener() {},
    },
    console,
  };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
globalThis.window = ctx;
Object.assign(document, { documentElement: ctx.document.documentElement });
Object.assign(globalThis, { location: { search: '' } });
const C = window.libroCielo;
const { momentoEn } = await import('../app/static/fechas-3d.js');
const { conEllos, ratosDe } = await import('../app/static/hermanos-3d.js');
const { rockolaCalla } = await import('../app/static/rockola.js');
const { galaDelDia } = await import('../app/static/dia-3d.js');
const HORAS = [380, 390, 400, 410, 990, 1050, 1230];
for (const [nombre, [titulo, linea]] of Object.entries(CARTELES)) {
  assert.ok(titulo && titulo.length <= 28 && linea && linea.length <= 110, nombre);
  assert.equal(rockolaCalla({ momento: nombre, h: 12 }), '', nombre);
}
function calendario(P, mundo) {
  const nombres = new Set(),
    pases = new Set();
  for (const anio of [2027, 2028]) {
    const tabla = HORAS.map(() => 0),
      llegan = HORAS.map(() => 0);
    for (let dia = 1; dia <= (anio === 2027 ? 365 : 366); dia++) {
      const f = new Date(Date.UTC(anio, 0, dia)).toISOString().slice(0, 10);
      const gala = galaDelDia(f),
        navidad = C.navidad(f),
        escuela = C.escuela(f);
      // En el viaje la lista y lo que enseña la escena han de coincidir, también cuando cocina Puppy.
      let ratos, agenda;
      const alLlegar = (turno, navidad, mas) => {
        const base = P.ratoMundo({ ...mas, turno, navidad }) || (turno === 'cocina' ? 'cocina' : P.MOMENTO[turno] || P.DIARIO[turno] || '');
        return base === mas.plazaViva?.turno ? mas.plazaViva.nombre : base;
      };
      for (const [i, minuto] of HORAS.entries()) {
        const hora = minuto / 60,
          anuncio = programaDe(f, hora, gala, mundo);
        assert.deepEqual(programaDe(f, Math.round(hora * 1000) / 1000, gala, mundo), anuncio, f);
        if (!anuncio) continue;
        tabla[i]++;
        nombres.add(anuncio.nombre);
        if (i === 3) {
          assert.equal(anuncio.nombre, 'retablo' + Number(f.slice(5, 7)));
          pases.add(anuncio.nombre + '/' + anuncio.dato);
        }
        ratos ??= ratosDe(C, f, {}, mundo);
        const turno = conEllos(momentoEn(C, f, hora), ratos, hora, mundo);
        const base = P.ratoMundo({ hoy: f, hora, escuela, gala, turno, navidad }) || P.MOMENTO[turno] || P.DIARIO[turno] || '';
        const cocina = mundo === 'remiendo' && minuto === 1050;
        if (base === anuncio.turno) llegan[i]++;
        assert.equal(turno === 'cocina', cocina, [mundo, f, minuto, turno].join(' '));
        assert.equal(base === anuncio.turno, !cocina, [mundo, f, minuto, base].join(' '));
        if (dia % 23 === 0 || anuncio.dato === '2' || anuncio.dato === '5') {
          agenda ??= P.agendaDe(f, alLlegar);
          const real = P.otroDia(f, hora);
          const empieza = agenda.findLast(([a]) => a <= hora + 0.001);
          const msg = [mundo, f, minuto, real.turno, anuncio.nombre].join(' ');
          assert.ok(empieza && empieza[2] >= hora - 0.001, msg);
          const quien = alLlegar(real.turno, real.navidad, real);
          assert.equal(quien, cocina ? 'cocina' : anuncio.nombre, msg);
          assert.equal(empieza[1], quien, msg);
        }
      }
      for (const m of [379, 415, 420, 600, 980, 1000, 1060, 1240, 1380]) assert.equal(programaDe(f, m / 60, gala, mundo), null);
    }
    assert.deepEqual(tabla, anio === 2027 ? [237, 237, 237, 72, 84, 73, 162] : [236, 236, 236, 69, 99, 89, 156]);
    console.log('OK', mundo || 'valle', anio, tabla.join('/'), llegan.join('/'));
  }
  assert.equal(pases.size, 72, 'tres fases de estreno y tres de reposición por mes');
  assert.equal(nombres.size, 24, 'el paseo local, siete semanales, cuatro parejas y doce obras');
}

const fuentes = `
  export { agendaDe } from '../../app/static/viaje.js';
  export { otroDia } from '../../app/static/dia-3d.js';
  export { vida } from './vida.js';
  export { momentos, MOMENTO } from './momentos.js';
  export { DIARIO } from './guiones.js';
  export { ratoMundo } from './guiones-mundo.js';
  export { hay } from './aparte.js';
  export { llegan } from './osos.js';
  export { PISO } from './pueblo.js';
  export { paseos } from './paseos-de-plaza.js';
  export { FIJOS, suelo } from './camina.js';
  export { retablo } from './funciones.js';
  export { tiempoDelTeatro } from './compania-teatro.js';
  export { Vector3, Box3 } from 'three';`;
for (const [mapa, mundo] of ['', 'reino', 'remiendo'].entries()) {
  ctx.document.documentElement.dataset.mundo = mundo;
  globalThis.window = Object.create(ctx);
  const P = await piezasDelMapa(mundo, fuentes);
  for (const k of ['los-diez', 'peluche']) if (P.hay(k)) P.llegan(P.hay(k).visten);
  calendario(P, mundo);
  const g = P.vida(),
    datos = { hoy: '2027-04-22', hora: 6.5 },
    mom = P.momentos(
      g,
      true,
      t => t,
      () => datos
    );
  if (P.hay('los-diez')) mom.suma(P.hay('los-diez'));
  mom.suma(P.hay('peluche'));
  mom.suma(P.hay('plaza-viva'));
  g.crecen(datos.hoy);
  const de = Object.fromEntries(g.todos.map(s => [s.quien, s]));
  const en = t => {
    mom.mueve(t);
    g.anima(t, [0, 0], false, new P.Vector3(-33, 6, 120));
    mom.remata(t);
    g.grupo.updateMatrixWorld(true);
    mom.grupo.updateMatrixWorld(true);
  };
  // Las entradas usan los mismos caminos que el planificador. Medimos cada décima
  // de segundo, tanto en la plaza libre como con el portal instalado.
  if (!mapa) {
    const rutas = P.paseos(de),
      V = () => new P.Vector3();
    assert.equal(Object.keys(rutas).length, 10);
    for (const [k, ruta] of Object.entries(rutas))
      for (const portal of [false, true]) {
        const { estan } = ruta(portal ? '/portal' : '');
        const reparto = Object.entries(estan),
          antes = {},
          comienzos = {};
        for (let n = 0; n <= 520; n++) {
          const u = n / 10;
          const aqui = [];
          for (const [q, [x, z, ry, paso]] of reparto) {
            const s = de[q],
              o = s.obj;
            o.position.set(x, P.PISO, z);
            o.rotation.y = ry;
            paso(u, s);
            const p = o.position;
            assert.ok(Math.abs(P.suelo(p.x, p.z) - P.PISO) < 0.005, k + ' pierde el suelo con ' + q);
            if (portal) assert.ok(Math.hypot(p.x + 23.6, p.z - 107.6) > 3.3, k + ' pisa la base del portal');
            for (const w of aqui) assert.ok(w.distanceTo(p) > 2.45, k + ' cruza a ' + q + ' en ' + u);
            aqui.push(p);
            for (const [a, b, c, d] of P.FIJOS) {
              const libre =
                d === undefined ? Math.hypot(p.x - a, p.z - b) - c : Math.hypot(Math.max(0, a - p.x, p.x - b), Math.max(0, c - p.z, p.z - d));
              assert.ok(libre > 1.07, k + ' junto a un obstáculo con ' + q + ' en ' + u);
            }
            if (!n) {
              comienzos[q] = p.clone();
              antes[q] = V();
            } else assert.ok(antes[q].distanceTo(p) < 0.235, k + ' da un salto con ' + q);
            antes[q].copy(p);
            if (n === 520) assert.ok(comienzos[q].distanceTo(p) < 1e-6, k + ' no vuelve al origen');
          }
        }
      }
  }
  for (let mes = 1; mes <= 12; mes++) {
    const k = 'retablo' + mes;
    assert.ok(CARTELES[k]);
    const { root, en: mueve } = P.retablo(mes, mapa);
    const mallas = [];
    let caras = 0;
    root.traverse(o => {
      if (o.isMesh) {
        mallas.push(o);
        caras += o.geometry.index.count / 3;
        assert.equal(o.layers.mask, 2);
      }
    });
    assert.ok(mallas.length >= 2 && mallas.length <= 10 && caras > 7000 && caras < 15500, k + ' se sale de su presupuesto o pierde volumen');
    // El volumen de toda la obra, con agujas, cuerda, alas y carros, deja libre
    // el paso de los dos intérpretes y nace en la tarima, incluso al retroceder.
    const caja = new P.Box3(),
      reposo = [];
    for (let paso = 0; paso <= 12; paso++) {
      mueve(paso / 12);
      root.updateMatrixWorld(true);
      caja.expandByObject(root, true);
      if (paso === 0 || paso === 12) reposo.push(mallas.flatMap(m => m.matrixWorld.elements));
    }
    const { min, max } = caja;
    assert.ok(
      min.x >= -2.53 && max.x <= 2.53 && Math.abs(min.y) < 0.001 && max.y <= 3.86 && min.z >= -1.02 && max.z <= 1.36,
      k + ' sale de su sitio'
    );
    const carro = mes === 7 || mes === 12;
    if (!carro)
      assert.ok(
        reposo[0].every((v, i) => Math.abs(reposo[1][i] - v) < 0.0001),
        k + ' da un salto al reiniciar'
      );
    for (let fase = 0; fase < 3; fase++) {
      const ciclo = fase === 0 ? 8 : (fase === 1 ? 12 : 8) + (carro ? 5 : 0);
      const tiempo = t => P.tiempoDelTeatro(t, mes, fase);
      assert.equal(tiempo(ciclo), 0);
      assert.ok(tiempo(ciclo / 2) > 0.15, k + ' no arranca');
      if (carro) assert.ok(tiempo(ciclo - 0.001) < 0.001, k + ' no ha vuelto el carro');
    }
    // Que la plaza enseñe únicamente la caja que anuncia. Incluye los relevos.
    for (const fase of [0, 1, 2, 3, 4, 5]) {
      datos.hora = fase < 3 ? 6.83 : 20.5;
      mom.pon(k, true, fase + '/' + mapa);
      en(3.12);
      const activos = mom.grupo.children.filter(o => o.visible && o.userData.nombre);
      assert.deepEqual(
        activos.map(o => o.name),
        ['Teatro del mes ' + mes]
      );
      assert.ok(activos[0].position.y === P.PISO);
      // En la función y la reposición se ve la respuesta en los huesos
      // de los intérpretes, incluso al ir directamente a una fotografía.
      if (fase % 3 === 2) {
        const altura = (s, i) => s.huesos[i].getWorldPosition(new P.Vector3()).y;
        if (mes === 1 || mes === 12) {
          const [primero, segundo] = fase === 2 ? [de.panadera, de.cartero] : [de.cartero, de.panadera];
          const saludo = mes === 1 ? 0.51 : 0.79;
          const diferencia = () => primero.huesos[2].rotation.x - segundo.huesos[2].rotation.x;
          en(8 * saludo);
          assert.ok(diferencia() > 0.05, k + ' falta la bienvenida');
          en(8 * (saludo + 0.082));
          assert.ok(diferencia() < -0.05, k + ' falta la respuesta');
          if (mes === 12) {
            en(10.45);
            assert.ok(altura(de.cartero, 11) < P.PISO + 0.4 * de.cartero.alto, 'no se repite el recibimiento al recoger el carro');
          }
        }
        if (mes === 5) {
          const gotas = [0.35, 0.426, 0.494, 0.562].map(u => {
            en(8 * u);
            return altura(de.abuela, 11);
          });
          assert.ok(gotas.slice(1).every((y, i) => y > gotas[i] + 0.12), 'la abuela cuenta las tres gotas');
        }
        if (mes === 6) {
          const [ida, giro, vuelta] = [2, 4, 6].map(t => {
            en(t);
            return altura(de.maestra, 11);
          });
          assert.ok(Math.min(ida, vuelta) > giro + 0.35, 'se enfoca en los dos cruces del eclipse');
        }
        if (mes === 10) {
          en(3.25);
          const actores = [de.cartero, de.osezna];
          assert.ok(actores.every(s => s.huesos[2].rotation.z < -0.17), 'imitan al búho');
          en(5.1);
          assert.ok(actores.every(s => s.huesos[2].rotation.z > 0.17), 'ahora hacia el otro lado');
        }
      }
      // En octubre llaman dos veces y el compañero contesta. La pista se
      // rebobina y el ensayo toma carrerilla. Medir también esos dos relojes.
      if (mes === 10 && !mapa) {
        const manos = [de.cartero, de.osezna].map((s, j) => ({ s, pata: s.huesos[12 - j], antes: new P.Vector3(), paso: new P.Vector3() }));
        const hasta = [8, 4.5, 3.5][fase % 3];
        for (let n = 0; n <= hasta * 30; n++) {
          en(n / 30);
          for (const { s, pata, antes, paso } of manos) {
            const p = pata.getWorldPosition(new P.Vector3());
            const avance = p.clone().sub(antes);
            if (n > 1) {
              const salto = (avance.distanceTo(paso) * 3.55) / s.alto;
              assert.ok(salto <= 0.1, `${s.quien} da un tirón de ${salto.toFixed(4)} al llamar en ${fase}, t=${n / 30}`);
            }
            paso.copy(avance);
            antes.copy(p);
          }
        }
      }
    }
  }
  // En las parejas se comprueba la pose resultante, tras mover el esqueleto.
  // Se mide la muñeca, que está dentro de la pata, y la referencia del objeto.
  for (const fecha of ['2027-04-22', '2035-09-15']) {
    datos.hoy = fecha;
    datos.hora = 6 + 40 / 60;
    g.crecen(fecha);
    const mano = (q, i) => de[q].huesos[11 + i].getWorldPosition(new P.Vector3());
    const activa = () => mom.grupo.children.filter(o => o.visible && o.userData.nombre);
    const abre = k => {
      mom.pon(k, true, '/' + mapa);
      en(0);
    };
    abre('dosCinco');
    for (const t of [2.55, 3.7]) {
      en(t);
      const a = mano('osezna', 1),
        b = mano('osezno', 0);
      assert.ok(Math.abs(a.y - b.y) < 0.005 && a.distanceTo(b) > 0.38 && a.distanceTo(b) < 0.46, 'las dos palmadas');
    }
    abre('dosFlor');
    for (const t of [1, 2.5, 3.8, 5.6, 9, 12.2, 13.5, 15]) {
      en(t);
      assert.equal(activa().length, 1);
      const [flor] = activa();
      assert.equal(flor.userData.nombre, 'pasa dosFlor');
      const a = mano('osezno', 1).distanceTo(flor.position),
        b = mano('maestra', 0).distanceTo(flor.position);
      assert.ok(Math.min(a, b) > 0.265 && Math.min(a, b) < 0.35, 'el tallo se escapa de la pata');
      if (t === 3.8 || t === 12.2) assert.ok(Math.max(a, b) < 0.35, 'no coinciden en la entrega');
    }
    abre('dosBalon');
    for (const [t, quien, lado] of [[1, 'cartero', 1], [2.75], [3.5, 'osezno', 0], [5.25], [6.2, 'cartero', 1]]) {
      en(t);
      assert.equal(activa().length, 1);
      const [bola] = activa();
      assert.equal(bola.userData.nombre, 'pasa dosBalon');
      if (quien) {
        const distancia = mano(quien, lado).distanceTo(bola.position);
        assert.ok(distancia > 0.485 && distancia < 0.536, 'la bola no acompaña a quien la recibe');
      } else assert.ok(Math.abs(bola.position.y - P.PISO - 0.295) < 0.0001, 'un bote no toca la plaza');
    }
    abre('dosAbrazo');
    assert.equal(activa().length, 0, 'quedó un enser de otra escena');
    const entre = () => de.abuela.obj.position.distanceTo(de.osezna.obj.position),
      origen = entre();
    en(3.75);
    assert.ok(entre() > 1.79 && entre() < 2.01 && mano('abuela', 1).x > mano('osezna', 0).x, 'no llegan al abrazo');
    en(7);
    assert.ok(Math.abs(entre() - origen) < 1e-5);
  }
  console.log(mundo || 'valle', '· 12 obras, 6 pases y las cuatro parejas a dos edades');
}
