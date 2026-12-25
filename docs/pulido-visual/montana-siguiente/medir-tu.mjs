// En qué parte del camino se ve «Tú»: rayos desde las dos cámaras (monitor y teléfono) contra el terreno y las piezas de cada montaña.
// `node medir-tu.mjs m-pinar m-piedra …`. Sin tarjeta y sin navegador; «se ve» es que asomen dos de tres puntos: rodillas, pecho y cara;
// «cara entera», que asomen también las dos mejillas y la gorra. En los campamentos y en la meta se le miran además los hombros y los pies. Lo que tapa una puerta y ningún saldo toca (`ocultos`) va aparte.
import { monta, pendientes } from './monta.mjs';

/** A pie hasta 30 grados; de ahí a 45, gradas; más, escalera o cuerda. */
const cuesta = (v) => { const l = pendientes(v), p = (f) => ((100 * l.filter(([, g]) => f(g)).length) / l.length).toFixed(0), m = l.reduce((a, q) => (q[1] > a[1] ? q : a)); return `pendiente: ${p((g) => g <= 30)} % a pie, ${p((g) => g > 30 && g <= 45)} % gradas, ${p((g) => g > 45)} % más de 45°; lo más empinado, ${m[1].toFixed(0)}° en el ${((100 * m[0]) / v.largos.at(-1)).toFixed(0)} %`; };

globalThis.MIDIENDO = true; // el rastrillo sube cuando llega «Tú»: aquí no cuenta
for (const k of process.argv.slice(2)) {
  const v = await monta(k), { T } = v, mallas = [new T.Mesh(v.mallaTerreno(), new T.MeshBasicMaterial({ side: T.DoubleSide }))];
  const mete = (o) => o?.traverse?.((q) => { if (q.isMesh && !q.isInstancedMesh && !q.material.transparent) { q.updateWorldMatrix(true, false); const m = new T.Mesh(q.geometry, mallas[0].material); m.applyMatrix4(q.matrixWorld); m.updateMatrixWorld(); mallas.push(m); } });
  const r = v.refugios(); for (const o of r.isObject3D ? [r] : Object.values(r)) mete(o); mete(v.rio()); // el cuerpo de las esculpidas sale con el agua
  let tri = 0; for (const m of mallas) { const g = m.geometry; g.computeBoundingSphere(); tri += (g.index ?? g.attributes.position).count / 3; }
  const OC = v.OCULTOS ?? [], salta = (s) => OC.some(([a, b]) => s > a && s < b), CARA = [[0, 4.9], [-1.7, 4.7], [1.7, 4.7], [0, 6.8]], CUERPO = [...CARA, [-2, 3.3], [2, 3.3], [-0.9, 0.8], [0.9, 0.8]];
  const L = v.largos.at(-1), N = 120, ray = new T.Raycaster(), d = new T.Vector3(), CAM = { monitor: new T.Vector3(0, 23.82, 220), teléfono: new T.Vector3(-102, 45, 200) }, sale = [];
  for (const [c, o] of Object.entries(CAM)) {
    const ve = [], asoma = (s, l) => { const p = v.enLargo(s).p, dir = new T.Vector3().subVectors(o, p).setY(0).normalize(), w = new T.Vector3(dir.z, 0, -dir.x); return l.filter(([x, y]) => { const q = p.clone().addScaledVector(w, x).addScaledVector(dir, 1.4).setY(p.y + y); ray.set(o, d.subVectors(q, o).normalize()); ray.far = q.distanceTo(o); return !ray.intersectObjects(mallas, false).length; }).length; };
    const M = 240, mal = [], fila = Array.from({ length: M + 1 }, (_, i) => (L * i) / M).map((s) => [s, asoma(s, CARA) === CARA.length]); let de = null; for (const [s, si] of [...fila, [L, true]]) { if (!si && de === null) de = s; if (si && de !== null) { mal.push(`${de.toFixed(0)}-${s.toFixed(0)}`); de = null; } }
    const cuentan = fila.filter(([s]) => !salta(s)), entera = `cara entera ${((100 * cuentan.filter((q) => q[1]).length) / cuentan.length).toFixed(1)} %${mal.length ? ` (partida en ${mal.join(', ')} m)` : ''}, campamentos y meta ${v.PARADAS.slice(1).map((s) => `${asoma(s, CUERPO)}/${CUERPO.length}`).join(' ')}`;
    for (let i = 0; i <= N; i++) {
      const s = (L * i) / N, p = v.enLargo(s).p, dir = d.clone().subVectors(o, p).setY(0).normalize(); let n = 0;
      for (const y of [1.6, 3.8, 6]) { const q = p.clone().add(new T.Vector3(0, y, 0)).addScaledVector(dir, 1.4), l = q.distanceTo(o); ray.set(o, d.subVectors(q, o).normalize()); ray.far = l; if (!ray.intersectObjects(mallas, false).length) n++; }
      ve.push([s, n >= 2, v.camino.reduce((m, q) => (q.p.distanceTo(p) < m[0] ? [q.p.distanceTo(p), q.que] : m), [99])[1] === 'tunel']);
    }
    const tr = []; let a = null; for (const [s, si] of [...ve, [L, true]]) { if (!si && a === null) a = s; if (si && a !== null) { tr.push(`${a.toFixed(0)}-${s.toFixed(0)}`); a = null; } }
    // Los tres no se tapan: qué tanto se les cruza «Tú» por delante, en su peor momento.
    const f = new T.Vector3(...(c === 'monitor' ? [0, 23.8, 0] : [4, 20, 0])).sub(o).normalize(), w = new T.Vector3(-f.z, 0, f.x).normalize(), up = new T.Vector3().crossVectors(w, f), caja = (p, a, h) => { const q = p.clone().sub(o), z = q.dot(f), x = q.dot(w) / z, y = q.dot(up) / z; return [x - a / z, x + a / z, y, y + h / z, z]; }, O = caja(v.rellanos.osos, 5, 8.4); let peor = [0, 0];
    for (let i = 0; i <= N; i++) { const s = (L * i) / N, q = caja(v.enLargo(s).p, 3.4, 8.6), k = (Math.max(0, Math.min(q[1], O[1]) - Math.max(q[0], O[0])) * Math.max(0, Math.min(q[3], O[3]) - Math.max(q[2], O[2]))) / ((O[1] - O[0]) * (O[3] - O[2])); if (k > peor[0] && q[4] < O[4] + 4) peor = [k, s]; }
    if (peor[0] > 0.02) ve.cruza = `; les tapa ${(100 * peor[0]).toFixed(0)} % a los tres en ${((100 * peor[1]) / L).toFixed(0)} %`;
    sale.push(`${c} ${((100 * ve.filter((q) => q[1]).length) / ve.length).toFixed(0)} %${tr.length ? ` (se esconde en ${tr.join(', ')} m)` : ''}${ve.cruza ?? ''}; ${entera}`);
    if (c === 'monitor') sale.unshift(`túnel ${((100 * ve.filter((q) => q[2]).length) / ve.length).toFixed(0)} %`);
  }
  console.log(`${k}: ${L.toFixed(0)} m${OC.length ? `, ${OC.reduce((s, [a, b]) => s + b - a, 0).toFixed(0)} m de puertas que no cuentan` : ''}; ${sale.join('; ')}; montaña y piezas, ${(tri / 1000).toFixed(0)} mil triángulos; paradas ${v.PARADAS.map((x) => Math.round((100 * x) / L)).join(', ')} %; ${cuesta(v)}`);
}
