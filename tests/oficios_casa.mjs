// (777) Medidas sobre la geometría que se entrega en cada mapa. No requiere WebGL.
import assert from 'node:assert/strict';
import { carga, medidas } from './medidas_3d.mjs';

const giros = { pan: 2.8, aves: 2.9, molino: 3.2, velada: 1.27, cielo: 1.68, bordado: 1.53, lluvia: 5.4 };
const llamadas = { pan: 7, aves: 2, molino: 7, velada: 3, cielo: 2, bordado: 2, lluvia: 5 };
const orilla = { lugares: [
  { id: 'faro', x: 0, m: 1175000, region: 'lago', ancho: 18, hecho: true },
  { id: 'molino', x: 18, m: 1217500, region: 'lago', ancho: 18, hecho: false },
], tu: 0 };
const igual = (a, b) => assert.ok(Math.abs(a - b) < .00001, `${a} en lugar de ${b}`);

function vueltas(v, juguete, id, sonido) {
  const { T } = v, { instrumento: o, fecha, tecla } = juguete;
  const [, eje, ...otras] = o.grupo.children;
  let perfil;
  if (id === 'molino') {
    const leva = v.marimba().getObjectByName('Leva');
    leva.updateMatrix();
    perfil = Array.from({ length: 10 }, (_, i) => new T.Vector3().fromBufferAttribute(leva.geometry.attributes.position, i).applyMatrix4(leva.matrix));
  }
  if (id === 'aves') {
    const molde = v.veleta();
    const vuelo = molde.getObjectByName('Flecha de paso · eje Y');
    const aves = vuelo.children.filter(g => g.name === 'Azacuán').map(g => new T.Box3().setFromObject(g, true));
    aves.sort((a, b) => a.min.x - b.min.x);
    assert.equal(aves.length, 3);
    for (let i = 1; i < aves.length; i++) {
      assert.ok(aves[i].min.x - aves[i - 1].max.x > .11, 'el pico alcanza la cola del ave siguiente');
    }
    for (const [nombre, x, z] of [['Norte', -.812, 0], ['Sur', .812, 0], ['Este', 0, -.812], ['Oeste', 0, .812]]) {
      const brazo = molde.getObjectByName(nombre);
      const sitio = brazo.getObjectByName('Fin del radio').getWorldPosition(new T.Vector3());
      igual(sitio.x, x);
      igual(sitio.z, z);
      assert.equal(brazo.getObjectByName('Rótulo').children.filter(p => p.name === 'Letra').length, 2);
    }
    for (const [dia, norte] of [['03-31', false], ['04-01', true], ['10-09', true], ['10-10', false]]) {
      fecha({ hoy: '2026-' + dia });
      igual(eje.rotation.y, norte ? Math.PI : 0);
    }
    fecha({ hoy: '2026-10-10', temporada: { azacuanes: 'norte' } });
    igual(eje.rotation.y, Math.PI);
  }
  const n = Math.round(giros[id] * 100), rep = id === 'velada' ? 8 : ['cielo', 'bordado'].includes(id) ? 2 : 1;
  for (let j = 1; j <= rep; j++) {
    const texto = o.pulsa(0, false);
    assert.equal(o.ocupado, true);
    assert.equal(o.pulsa(0, false), texto, 'segundo toque durante el giro');
    for (let i = 1; i <= n; i++) {
      o.mueve(.01, false);
      if (id === 'pan') {
        const [, rodillo, manga, codo, palma] = otras;
        igual(codo.position.distanceTo(manga.position), Math.hypot(.035, .211));
        igual(codo.position.distanceTo(palma.position), Math.hypot(.045, .302));
        igual(palma.position.z - rodillo.position.z, -.029);
        igual(palma.position.y - rodillo.position.y, .057);
      } else if (id === 'aves' && i === n / 2) igual(eje.rotation.y, 2 * Math.PI);
      else if (id === 'molino') {
        for (const [tecla, brazo] of otras.entries()) {
          const a = brazo.rotation.x, giro = eje.rotation.x + 2 * Math.PI * tecla / 5;
          assert.ok(a <= 0 && a > -.5);
          // El vértice más alto de la leva no debe penetrar la madera.
          // Si ya no toca el seguidor, la maza descansa sobre su tecla.
          let altura = -Infinity;
          for (const v of perfil) {
            const y = v.y * Math.cos(giro) - v.z * Math.sin(giro) - .118;
            const z = v.y * Math.sin(giro) + v.z * Math.cos(giro) + .23;
            altura = Math.max(altura, y * Math.cos(a) + z * Math.sin(a));
          }
          assert.ok(altura <= -.02499);
          if (a < 0) igual(altura, -.025);
          const fondo = 1.658 - .2495 * Math.cos(a) - .807 * Math.sin(a) - .085;
          assert.ok(fondo >= 1.3234999);
          if (a === 0) igual(fondo, 1.284 + .079 / 2);
        }
      } else if (id === 'velada') {
        const visibles = otras.filter(p => p.visible);
        assert.ok(visibles.length <= 1);
        // Las sombras solo se proyectan en el paño de luz del teatrillo.
        for (const p of visibles) {
          p.updateMatrix();
          const m = new T.Matrix4().makeRotationY(.15).multiply(new T.Matrix4().makeTranslation(-1.13, 0, .89)).multiply(p.matrix);
          const b = new T.Box3().setFromBufferAttribute(p.geometry.attributes.position.clone().applyMatrix4(m));
          assert.ok(b.min.x > -.478 && b.max.x < .478 && b.min.y > .438 && b.max.y < 2.132);
          assert.ok(b.min.z > .219 && b.max.z < .268);
        }
      }
    }
    o.mueve(.00001, false);
    assert.equal(o.ocupado, false);
    if (id === 'velada') {
      assert.equal(otras.filter(p => p.visible).length, 1);
      assert.match(o.estado(), new RegExp('Lámina ' + (j % 8 + 1) + ' de ocho'));
    } else if (id === 'cielo') igual(eje.rotation.y, .1 + j * Math.PI);
    else if (id === 'bordado') igual(eje.rotation.x, j * Math.PI);
    else if (id === 'aves') igual(eje.rotation.y, Math.PI);
  }
  if (id === 'molino') {
    assert.deepEqual(sonido, [1, 2, 3, 4, 5].map(k => ['marimba', k]));
    for (let j = 0; j < 5; j++) {
      const k = tecla({ x: -.96 + j * .391, y: 1, z: .35 });
      assert.equal(k, j + 1);
      assert.equal(o.pulsa(k, true), juguete.notas[j]);
    }
    assert.equal(tecla({ x: 1.4, y: 1, z: .35 }), 0);
  } else if (id === 'lluvia') {
    assert.ok(sonido.length > 5 && sonido.length < 65);
    assert.ok(sonido.every(([nombre, fuerza]) => nombre === 'lluvia' && fuerza > 0 && fuerza <= 1));
  } else assert.deepEqual(sonido, []);
  sonido.length = 0;
  o.pulsa(0, true);
  assert.equal(o.ocupado, false);
  assert.equal(sonido.length, id === 'molino' ? 1 : 0);
  o.pulsa(0, false);
  o.mueve(.38, false);
  o.mueve(0, true);
  assert.equal(o.ocupado, false, 'la calma durante un giro lo deja en el tope');
}

// Las semillas deben caber en la caña incluso durante el giro. Se miden
// esferas circunscritas y segmentos engrosados, no solo puntos centrales.
function compruebaLluvia(v) {
  const tubo = v.lluvia().getObjectByName('Palo de lluvia · eje X');
  const material = v.vaciaCaña(tubo), { semillas, clavos } = material;
  assert.equal(semillas.length, 25);
  assert.equal(clavos.length, 18);
  const reloj = v.instalaCaña(tubo, material, () => {}), normal = new v.T.Vector3();
  const pasos = Math.round(v.DURACION * 120);
  for (let k = 0; k < 6; k++) {
    reloj.empieza();
    const lado = k % 2 ? -1 : 1;
    for (let i = k >= 4 ? pasos : 1; i <= pasos; i++) {
      reloj.cuadro(i / pasos, k >= 4);
      for (const q of semillas) {
        const { p, r } = q;
        assert.ok(Math.abs(p.y) + r <= .93291 && Math.hypot(p.x, p.z) + r <= .33001);
        let apoyo = .9329 - p.y * lado - r < .0011;
        for (const b of semillas) {
          if (b === q) continue;
          const d = p.distanceTo(b.p) - r - b.r;
          assert.ok(d >= -1e-7, 'dos semillas ocupan el mismo hueco');
          if (d < .0011 && (b.p.y - p.y) * lado > 0) apoyo = true;
        }
        for (const c of clavos) {
          normal.subVectors(p, c.a);
          normal.addScaledVector(c.d, -Math.max(0, Math.min(1, normal.dot(c.d) * c.inv)));
          const d = normal.length() - r - c.r;
          assert.ok(d >= -1e-7, 'semilla dentro de una clavija');
          if (d < .0011 && normal.y * lado < 0) apoyo = true;
        }
        if (i === pasos) {
          assert.ok(apoyo && q.v.lengthSq() === 0, 'una semilla quedó suspendida');
        }
      }
    }
  }
}

// Paso de los personajes, de la plaza al quiosco, a la
// escuela o frente al telar. Se miden los bordes de las piezas, no su centro.
function pasoLibre(v, id) {
  const caminos = [];
  if (id === 'pan' || id === 'velada') {
    const a = v.mapa();
    for (const hasta of [[-44.2, 100.2], [-36.7, 94.6], [-26.8, 102.4]]) {
      caminos.push(v.ruta(a, [-19.1, 105.8], hasta));
    }
  } else if (id === 'bordado' || id === 'lluvia') {
    caminos.push(v.ruta(v.mapa(), [-19.1, 105.8], [16, 84.5]));
    const { CRUCES, CAMINOS } = v.PLANO;
    for (const [a, b, ...puntos] of CAMINOS) caminos.push([CRUCES[a], ...puntos, CRUCES[b]]);
    for (const k of ['telar', 'gato']) {
      const r = v.RATOS[k];
      for (const [quien, sitio] of Object.entries(r.estan)) caminos.push([CRUCES[r.cruce], ...(r.entra[quien] ?? []), sitio]);
    }
  }
  // El ancho de hombros se prolonga también antes y después de las esquinas.
  // En el eje local de cada tramo se prueban caras completas contra el prisma.
  const { T } = v, { vec, caras } = medidas(T), tramos = [];
  for (const pasos of caminos) {
    for (let k = 1; k < pasos.length; k++) {
      const [x, z] = pasos[k - 1], [x1, z1] = pasos[k];
      const largo = Math.hypot(x1 - x, z1 - z);
      const dx = largo ? (x1 - x) / largo : 1, dz = largo ? (z1 - z) / largo : 0;
      const marco = new T.Box3(vec(-.80, -100, -.80), vec(largo + .80, 100, .80));
      const tramo = new T.Box3().setFromPoints([vec(x, -100, z), vec(x1, 100, z1)]).expandByScalar(1.14);
      const local = p => vec((p.x - x) * dx + (p.z - z) * dz, p.y, (p.z - z) * dx - (p.x - x) * dz);
      tramos.push(cuerpos => {
        for (const { tri } of caras(cuerpos, tramo)) {
          const cara = new T.Triangle(...tri.map(local));
          assert.ok(!marco.intersectsTriangle(cara), `${id} corta el paso de ${x},${z} a ${x1},${z1}`);
        }
      });
    }
  }
  return cuerpos => { for (const prueba of tramos) prueba(cuerpos); };
}

// El telar de los hermanos vive en su propia escena de mobiliario. Se
// incluye la lanzadera a ambos extremos y en mitad de la carrera.
function telar(v) {
  const m = new v.Modelo(), n = new v.Modelo(), { mallas, muestra } = medidas(v.T);
  v.casa(m, n);
  const fijos = [muestra(m.geometria(0)), muestra(n.geometria(0))];
  const teje = v.cosasDeRato(f => {
    const tabla = new v.Modelo();
    f(tabla);
    return new v.T.Mesh(tabla.geometria(0));
  });
  for (let i = 0; i <= 8; i++) {
    teje.mueve({ teje: { va: i / 8, golpe: i % 2 } });
    fijos.push(...mallas(...teje.piezas));
  }
  return fijos;
}

// Se ensaya la cámara propia del objeto. Cada rayo va al primer relieve
// visible desde allí. La punta de la lanzadera, por ejemplo, puede quedar
// delante de un dibujo sin tocar físicamente ninguna parte del bastidor.
function mira(v, q, g, b, otras, plantas, nivel) {
  const { T } = v, { caras, vec, punto } = medidas(T);
  const carteles = v.oficiosCasa({
    e: new T.Group(), cam: new T.PerspectiveCamera(), sinEspejo() {}, suena() {},
    orilla: { grupo: new T.Group(), suelo: () => nivel - q.y },
  });
  if (q.orilla) {
    assert.equal(carteles.lugar(q.id), undefined);
    assert.equal(carteles.pulsa(q.id, 0, true), undefined);
    const primera = orilla.lugares.find(p => p.id === q.orilla);
    const repetida = { ...primera, x: primera.x + 54, m: primera.m + 500000 };
    carteles.ponOrilla({ lugares: [primera, repetida] });
    assert.equal(carteles.lugar(q.id).parada, primera.m);
    carteles.ponOrilla({ lugares: [repetida] });
    assert.equal(carteles.lugar(q.id).parada, repetida.m);
    carteles.ponOrilla({ lugares: [] });
    assert.equal(carteles.lugar(q.id), undefined);
    carteles.ponOrilla(orilla);
  }
  const { p } = carteles.toma(q.id, 1, { parte: 1, relacion: 1 });
  const marco = b.clone().expandByPoint(p), entorno = caras([...otras, ...plantas(marco)], marco);
  const sensor = new T.Raycaster(), rayo = sensor.ray;
  rayo.origin.copy(p);
  let rayos = 0;
  for (let i = -5; i <= 5; i++) for (let j = 2; j <= 10; j++) {
    const blanco = g.localToWorld(vec((q.centro ?? 0) + i * .24, j * .249, 0));
    rayo.direction.subVectors(blanco, p).normalize();
    const [frente] = sensor.intersectObject(g);
    if (!frente || frente.point.y < nivel + .42 * q.s) continue;
    rayos++;
    for (const { tri, caja } of entorno) {
      if (!rayo.intersectsBox(caja) || !rayo.intersectTriangle(...tri, false, punto)) continue;
      assert.ok(punto.distanceTo(p) >= frente.distance - .012, `${q.id} oculto desde ${p.toArray()} en ${punto.toArray()}`);
    }
  }
  assert.ok(rayos > 3, `${q.id} apenas se ve`);
  carteles.destruye();
}

// Los sembrados y la carpa son estacionales. Aunque se arme el paisaje
// sin cosecha, todo el giro tiene que quedar fuera de la parcela y su orla.
function cultivos(v, q, pose) {
  const { x, z } = q, h = v.HUERTO, c = Math.cos(h.ry), s = Math.sin(h.ry);
  const u = (x - h.x) * c - (z - h.z) * s, w = (z - h.z) * c + (x - h.x) * s;
  let radio = 0;
  for (const { p } of pose) {
    for (let i = 0; i < p.count; i++) radio = Math.max(radio, Math.hypot(p.getX(i) - x, p.getZ(i) - z));
  }
  const borde = 1.53 + radio; // El retazo sobresale .85, el botón .55, y quedan .13.
  assert.ok(v.lejosDelCamino(x, z) > radio + v.ANCHO + .45, q.id + ' invade el camino principal');
  assert.ok(!v.enMilpa(x, z, borde), q.id + ' entra en la milpa');
  assert.ok(!v.enCirco(x, z, radio + .1), q.id + ' entra en la carpa o la pista');
  assert.ok(Math.abs(u) > h.an / 2 + borde || Math.abs(w) > h.al / 2 + borde, q.id + ' invade el huerto');
}

function apoya(v, mapa, movil) {
  const { T } = v, { muestra, mallas, caras, caja, cruces } = medidas(T);
  v.obra.detalle = movil ? .6 : 1;
  const suelo = v.mallaTerreno(), pueblo = v.pueblo(), plantas = v.vegetacion(movil ? 5 : 3);
  v.posa(suelo, plantas);
  const barrio = [muestra(suelo), ...mallas(pueblo, plantas)];
  if (mapa === 'remiendo') barrio.push(...telar(v));
  function alrededor(origen, limite) {
    const vecinas = [];
    origen.updateMatrixWorld(true);
    origen.traverseVisible(o => {
      if (!o.isInstancedMesh) return;
      o.geometry.computeBoundingBox();
      const m = new T.Matrix4(), b = new T.Box3();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        m.premultiply(o.matrixWorld);
        if (b.copy(o.geometry.boundingBox).applyMatrix4(m).intersectsBox(limite) && m.determinant()) vecinas.push(muestra(o.geometry, m));
      }
    });
    return vecinas;
  }
  let pedidos = 0, triangulos = 0;
  for (const q of v.talleres) {
    const sonido = [], juguete = q.crea({ ...v.barniz(), suena: (...d) => sonido.push(d) });
    const { instrumento: o } = juguete, g = o.grupo;
    let x = q.x, y = q.y, otro = barrio, arboles = plantas;
    if (q.orilla) {
      x += orilla.lugares.find(l => l.id === q.orilla).x;
      const ribera = v.orilla({ ligero: movil, foto: true, alQuitar() {} });
      ribera.pon(orilla);
      ribera.pide(x, 21, 20);
      ribera.encuadra(x, 18);
      ribera.prepara();
      ribera.grupo.visible = true;
      ribera.grupo.position.set(0, 0, 0);
      y += ribera.suelo(x, q.z);
      otro = mallas(ribera.grupo);
      arboles = ribera.grupo;
    } else if (q.suelo) y += v.altura(x, q.z);
    g.position.set(x, y, q.z);
    g.rotation.y = q.giro ?? 0;
    g.scale.setScalar(q.s);
    const b = new T.Box3().setFromObject(g).expandByScalar(.86);
    const cerca = caras([...otro, ...alrededor(arboles, b)], b);
    const cuerpos = mallas(g), lados = new Set(), local = g.matrixWorld.clone().invert();
    const apoyo = cruces(cuerpos[0], cerca, p => {
      const x = p.clone().applyMatrix4(local).x;
      if (Math.abs(x) > .66) lados.add(Math.sign(x));
    });
    if (['lluvia', 'molino', 'bordado'].includes(q.id)) {
      assert.equal(lados.size, 2, q.id + ' solo toca el suelo por un lado');
    }
    const paso = !movil && pasoLibre(v, q.id);
    assert.ok(apoyo.length, `${q.id} en el aire`);
    const min = Math.min(...apoyo) - y, max = Math.max(...apoyo) - y;
    assert.ok(min > (q.id === 'pan' ? -.33 : -.2) && max <= (q.id === 'pan' ? 0 : .135), `${q.id} base ${min}…${max}`);
    if (!movil) mira(v, q, g, b, otro, marco => alrededor(arboles, marco), y);
    const inicio = pedidos;
    g.traverseVisible(p => {
      if (!p.isMesh) return;
      const caras = (p.geometry.index?.count ?? p.geometry.attributes.position.count) / 3;
      assert.ok(caras > 0 && Number.isInteger(caras));
      triangulos += caras * (p.isInstancedMesh ? p.count : 1);
      pedidos++;
    });
    assert.equal(pedidos - inicio, llamadas[q.id], q.id);
    if (!movil) vueltas(v, juguete, q.id, sonido);
    o.pulsa(0, false);
    for (let i = 0; i <= 8; i++) {
      if (i) o.mueve(giros[q.id] / 8, false);
      const pose = mallas(g);
      if (paso) paso(pose);
      if (mapa === 'remiendo') cultivos(v, q, pose);
      for (const p of pose.slice(1)) {
        assert.ok(b.containsBox(caja(p)), `${q.id} fuera de la zona medida`);
        assert.equal(cruces(p, cerca).length, 0, `${q.id}, paso ${i} contra el paisaje`);
      }
    }
  }
  console.log(mapa, movil ? 'móvil' : 'completa', '·', v.talleres.length, 'bases,', pedidos, 'llamadas visibles y', triangulos, 'triángulos.');
  v.olvida();
}

for (const mapa of ['valle', 'reino', 'remiendo']) {
  const v = await carga(mapa, `
    export { talleres } from './juguetes-de-casa.js';
    export { oficiosCasa } from './oficios-casa.js';
    export { barniz } from './moldes-de-casa.js';
    export { orilla } from './orilla.js';
    export { altura } from './terreno.js';
    ${mapa === 'valle' ? "export { marimba, veleta } from './moldes-del-pueblo.js';" : ''}
    ${mapa === 'remiendo' ? `
      export { Modelo } from './util.js';
      export { casa, cosasDeRato } from './tres-casa.js';
      export { PLANO, RATOS } from './tres-lugares.js';
      export { HUERTO } from './mundo.js';
      export { ANCHO, lejosDelCamino } from './terreno.js';
      export { enMilpa } from './milpa-plano.js';
      export { enCirco } from './circo.js';
      export { lluvia } from './moldes-del-pueblo.js';
      export { vaciaCaña, instalaCaña, DURACION } from './semillas-lluvia.js';` : ''}`);
  if (mapa === 'remiendo') compruebaLluvia(v);
  for (const movil of [false, true]) apoya(v, mapa, movil);
}
