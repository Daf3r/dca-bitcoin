// (777) Cada semilla se mueve dentro de la caña. Gravedad en las coordenadas
// que van girando con ella, colisión con las 18 clavijas, otras semillas, la
// pared interior y las dos tapas. El paso fijo también se usa en modo de calma.
import * as T from 'three';
import { mate } from './materiales.js';

const PASO = 1 / 120, GIRO = 1.45, TAPA = .9329, RADIO = .33, MARGEN = .00055;
export const DURACION = 5.4;

export function vaciaCaña(tubo) {
  const semillas = [], clavos = [], grupos = new Map();
  for (const p of [...tubo.children]) {
    if (p.name.startsWith('Semilla ')) {
      const r = p.scale.x;
      const q = { r, p: p.position, origen: p.position.clone(), v: new T.Vector3(), c: p.material.color };
      semillas.push(q);
      let lote = grupos.get(r);
      if (!lote) grupos.set(r, lote = { geo: p.geometry, lista: [] });
      else p.geometry.dispose();
      lote.lista.push(q);
      tubo.remove(p);
    } else if (p.name.startsWith('Clavija')) {
      const { radiusTop, radiusBottom, height } = p.geometry.parameters;
      const d = new T.Vector3(0, height, 0).applyQuaternion(p.quaternion);
      clavos.push({ a: p.position.clone().addScaledVector(d, -.5), d, inv: 1 / d.lengthSq(), r: Math.max(radiusTop, radiusBottom) });
    }
  }
  const cargas = [...grupos.values()], material = mate();
  for (const lote of cargas) {
    const { geo, lista } = lote;
    const color = new Float32Array(geo.attributes.position.count * 3).fill(1);
    geo.setAttribute('color', new T.BufferAttribute(color, 3));
    const o = lote.malla = new T.InstancedMesh(geo, material, lista.length);
    o.name = 'Semillas de lluvia';
    o.userData.entera = o.receiveShadow = true;
    o.boundingSphere = new T.Sphere(new T.Vector3(), 1.04);
    for (const [i, q] of lista.entries()) o.setColorAt(i, new T.Color(q.c));
  }
  return { semillas, clavos, cargas };
}

export function instalaCaña(tubo, { semillas, clavos, cargas }, suena) {
  const M = new T.Matrix4(), normal = new T.Vector3(), vel = new T.Vector3();
  for (const lote of cargas) tubo.add(lote.malla);
  function coloca() {
    for (const { malla, lista } of cargas) {
      for (let i = 0; i < lista.length; i++) {
        const { p, r } = lista[i];
        malla.setMatrixAt(i, M.makeScale(r, r, r).setPosition(p));
      }
      malla.instanceMatrix.needsUpdate = true;
    }
  }
  coloca();
  // En calma la primera tapa recupera sus seis semillas en los travesaños.
  // En la otra caben todas sobre el tapón. Dos coronas de seis y doce grandes
  // rodean el centro y las pequeñas se apoyan en los huecos del borde.
  function enReposo() {
    let j = 0;
    for (const { p, r, origen, v } of semillas) {
      v.set(0, 0, 0);
      if (vuelta) { p.copy(origen); continue; }
      const k = j++, a = ((k % 6) + .5) * Math.PI / 3;
      const radio = k < 6 ? .2885 : k < 12 ? .1105 : k < 18 ? .221 : k < 24 ? .1105 * Math.sqrt(3) : 0;
      const angulo = k >= 6 && k < 18 ? a - Math.PI / 6 : a;
      p.set(radio * Math.cos(angulo), TAPA - r, radio * Math.sin(angulo));
    }
  }
  let vuelta = 0, reloj = 0, golpe = 0, ultimo = 0, peor = 0;

  // La normal apunta del contacto al centro. Dos semillas comparten la
  // corrección y el rebote. La clavija o la pared se quedan en su sitio.
  function aparta(q, otra, falta) {
    peor = Math.max(peor, falta);
    const mitad = otra ? .5 : 1;
    q.p.addScaledVector(normal, falta * mitad);
    vel.copy(q.v);
    if (otra) {
      otra.p.addScaledVector(normal, -falta * mitad);
      vel.sub(otra.v);
    }
    const acercan = -normal.dot(vel);
    if (acercan <= 0) return;
    const impulso = acercan * 1.19 * mitad;
    q.v.addScaledVector(normal, impulso);
    if (otra) otra.v.addScaledVector(normal, -impulso);
    else golpe = Math.max(golpe, acercan);
  }

  function paso(t) {
    const u = Math.min(1, t / GIRO), a = Math.PI * (vuelta + u * u * (3 - 2 * u));
    const y = -9.81 * Math.cos(a), z = 9.81 * Math.sin(a);
    tubo.rotation.x = a;
    for (const q of semillas) {
      q.v.y += y * PASO;
      q.v.z += z * PASO;
      q.v.multiplyScalar(t > 4.3 ? .65 : .976);
      q.p.addScaledVector(q.v, PASO);
    }
    // Se vuelve a resolver un contacto que empujó un grano contra el
    // siguiente. El margen de medio milímetro evita aristas entrecruzadas.
    for (let rep = 0; rep < 54; rep++) {
      peor = 0;
      for (let i = 0; i < semillas.length; i++) {
        const q = semillas[i], { p, r } = q;
        for (let j = 0; j < i; j++) {
          const b = semillas[j], suma = r + b.r + MARGEN;
          if (Math.abs(p.y - b.p.y) > suma) continue;
          const d2 = normal.subVectors(p, b.p).lengthSq();
          if (d2 >= suma * suma) continue;
          const d = Math.sqrt(d2);
          normal.divideScalar(d);
          aparta(q, b, suma - d);
        }
      }
      for (const q of semillas) {
        const { p, r } = q;
        for (const k of clavos) {
          if (Math.abs(p.y - k.a.y) > .2) continue;
          normal.subVectors(p, k.a);
          normal.addScaledVector(k.d, -Math.max(0, Math.min(1, normal.dot(k.d) * k.inv)));
          const d2 = normal.lengthSq(), suma = r + k.r + .001;
          if (d2 >= suma * suma) continue;
          const d = Math.sqrt(d2);
          normal.divideScalar(d);
          aparta(q, null, suma - d);
        }
        if (p.x * p.x + p.z * p.z > (RADIO - r) ** 2) {
          const d = normal.set(-p.x, 0, -p.z).length();
          normal.divideScalar(d);
          aparta(q, null, d + r - RADIO);
        }
        if (Math.abs(p.y) > TAPA - r) {
          normal.set(0, -Math.sign(p.y), 0);
          aparta(q, null, Math.abs(p.y) + r - TAPA);
          q.v.multiplyScalar(.82);
        }
      }
      if (peor < .00024) break;
    }
  }

  return {
    empieza() {
      vuelta = tubo.rotation.x > Math.PI / 2 ? 1 : 0;
      reloj = ultimo = 0;
    },
    cuadro(u, calma) {
      golpe = 0;
      const hasta = Math.round(u * DURACION / PASO);
      if (calma) enReposo();
      else while (reloj < hasta) paso(++reloj * PASO);
      if (!calma && golpe > .39 && (reloj - ultimo) * PASO > .075) {
        ultimo = reloj;
        suena('lluvia', Math.min(1, golpe / 3));
      }
      if (u === 1) {
        tubo.rotation.x = (1 - vuelta) * Math.PI;
        for (const q of semillas) q.v.set(0, 0, 0);
      }
      coloca();
    },
  };
}
