// El humo de las chimeneas del pueblo (posaderos.js). Cuánto sale de cada una lo dice luces.js.
import * as T from 'three';
import { mate } from './materiales.js';
import { CHIMENEAS } from './posaderos.js';
import { mezcla, paso } from './util.js';

export function chimeneas() {
  const N = 16, n = N * CHIMENEAS.length, M = new T.Matrix4(), m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mate({ vertexColors: false, color: '#ffffff', transparent: true, opacity: 0.86 }, { brillo: 'vec3 hu = mix(vec3(.93,.93,.94), vec3(.34,.40,.60), smoothstep(.5, 1., uNoche))*mix(vec3(1.), vec3(1.,.82,.78), 4.*uNoche*(1. - uNoche)); outgoingLight = mix(outgoingLight, hu, .72);' }), n);
  m.frustumCulled = false;
  m.layers.set(1);
  return Object.assign(m, {
    mueve(t, horno, otras) {
      m.visible = horno > 0.02 || otras > 0.02;
      if (!m.visible) return;
      CHIMENEAS.forEach(([x, y, z, e], c) => {
        const cuanto = c ? otras : horno;
        for (let i = 0; i < N; i++) {
          // Cada copo sube despacio, se inclina con la brisa, crece y se deshace.
          const u = (((t / 9.5 + i / N + c * 0.137) % 1) + 1) % 1, r = cuanto * e * mezcla(0.17, 0.62, Math.sqrt(u)) * paso(0, 0.08, u) * (1 - paso(0.55, 1, u)), lado = Math.sin(i * 12.9 + c) * 0.5;
          if (r < 0.01) m.setMatrixAt(c * N + i, M.makeScale(0, 0, 0));
          else m.setMatrixAt(c * N + i, M.makeScale(r, r * 0.9, r).setPosition(x + u * u * 2.3 + (lado + Math.sin(u * 7 + i)) * 0.28 * u, y + u * 4.4, z + lado * 0.4 * u));
        }
      });
      m.instanceMatrix.needsUpdate = true;
    },
  });
}
