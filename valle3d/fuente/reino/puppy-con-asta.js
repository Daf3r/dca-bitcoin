// El mismo cuerpo, talla de paseo, cola y gestos que lleva Puppy con los
// hermanos. El montaje espera a que estén registrados los trajes del peluche.
import * as T from 'three';
import { oso } from './osos.js';
import { MIDE } from './peluche-lugares.js';
import { paso } from './util.js';

/** Al sentarse en la baldosa apoya las ancas y despega las plantas.
 * La felpa de cada pata pertenece a un solo hueso. Tomamos sus vértices una
 * vez, en el espacio de ese hueso, para proyectar solo la altura al girar. */
function apoyoDe(puppy, piel) {
  const { position, skinIndex } = piel.geometry.attributes;
  const p = new T.Vector3(),
    matriz = new T.Matrix4();
  const patas = [5, 6, 13, 14].map(i => {
    const puntos = [];
    for (let k = 0; k < position.count; k++)
      if (skinIndex.getX(k) === i) {
        p.fromBufferAttribute(position, k).applyMatrix4(piel.skeleton.boneInverses[i]);
        puntos.push(p.x, p.y, p.z);
      }
    return { hueso: puppy.huesos[i], puntos: new Float32Array(puntos) };
  });
  return () => {
    let y = Infinity;
    for (let j = 0; j < patas.length; j++) {
      const { hueso, puntos } = patas[j];
      hueso.updateMatrix();
      const m = j < 2 ? hueso.matrix : matriz.multiplyMatrices(hueso.parent.matrix, hueso.matrix);
      const e = m.elements;
      for (let k = 0; k < puntos.length; k += 3) {
        y = Math.min(y, e[1] * puntos[k] + e[5] * puntos[k + 1] + e[9] * puntos[k + 2] + e[13]);
      }
    }
    return y * puppy.obj.scale.y;
  };
}

export function puppyConAsta() {
  const grupo = new T.Group(),
    puppy = oso('peluche', { alto: MIDE.abajo, fase: 2.2 });
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.58, 24),
    new T.MeshBasicMaterial({
      color: '#613b14',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  grupo.name = 'Puppy';
  sombra.rotation.x = -Math.PI / 2;
  sombra.scale.y = 0.72;
  grupo.add(sombra, puppy.obj);

  const piel = puppy.obj.children.find(o => o.isSkinnedMesh),
    apoyo = apoyoDe(puppy, piel);
  // La patita llega desde abajo. Así no roza el hocico ni el antebrazo de Asta.
  // En la malla ligera, los guantes se redondean con menos caras.
  const altura = piel.geometry.userData.detalle <= 0.5 ? 50.1 : 49.67;
  const da = { en: [31.8, altura, 31.15], dedos: [0.39, 0.85, 0.37], palma: [-0.52, 0.45, -0.67], polo: [43, 33, 4] };
  const toma = [da, 0],
    manos = [null, { capas: [toma] }];
  let asiento;
  function mueve(t) {
    // Mira la demostración desde el lado de la campana. Cuando la espada
    // se recoge, rodea a Asta por delante y se queda con él hasta el telón.
    const saludo = paso(19.02, 19.69, t) - paso(20.86, 21.75, t);
    const sentado = 1 - paso(13.4, 14.36, t);
    const ida = paso(14.43, 18.42, t),
      acerca = paso(17.47, 18.83, t);
    const anda = paso(14.41, 15.3, t) - paso(18.31, 19.16, t);
    const x = 2.22 - 6.44 * ida - 0.11 * acerca,
      z = 2.22 + 0.45 * paso(14.8, 16.8, t) - 1.87 * acerca;
    // La marcha mide la distancia recorrida en el suelo, sin sumar el ajuste vertical.
    puppy.obj.position.set(x, 0, z);
    puppy.obj.rotation.y = -0.8 - 0.58 * paso(13.81, 14.79, t) - 1.61 * paso(16.88, 18.25, t) - 3.16 * paso(18.35, 19.29, t);
    const escucha = Math.sin(2.6 * t) * 0.08;
    let cuenta = 0;
    for (const hora of [4.4, 10, 16.4]) cuenta += paso(hora - 0.4, hora + 0.03, t) - paso(hora + 0.08, hora + 0.72, t);
    toma[1] = saludo;
    puppy.anima(t, {
      propio: true,
      apoya: 0,
      sienta: sentado,
      anda,
      zanco: 4.52 * ida + 1.05 * acerca,
      gira: -0.35 + 0.43 * anda + 0.96 * acerca,
      cielo: 0.46 + 0.21 * cuenta - 0.41 * saludo - 0.3 * anda,
      ladea: escucha - 0.15 * cuenta + 0.15 * saludo,
      manos: saludo ? manos : null,
      cola: 0.17 + 0.77 * saludo + 0.43 * cuenta,
      mece: 0.18 * Math.sin(2.1 * t) * (1 - anda),
    });
    // De pie conserva el pequeño vuelo entre dos zancadas. Sentado, el
    // punto de apoyo de la pierna es el mismo mientras escucha las campanadas.
    if (sentado === 1) puppy.obj.position.y = -(asiento ??= apoyo());
    else if (sentado || anda) {
      const y = apoyo();
      puppy.obj.position.y = sentado ? -y : Math.max(0, -y);
    }
    sombra.position.set(x, 0.021, z);
  }
  return { grupo, mueve, puppy };
}
