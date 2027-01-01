// La cámara se incorpora al subir a la cesta abierta y mira el pueblo por encima del borde.
// Los gestos, las curvas de entrada y el paso de una vista a otra son los del viaje compartido.
import * as T from 'three';
import { enCabina as viaje } from '../en-cabina.js';
import { paso } from './util.js';

export function enCabina(op) {
  const cab = viaje(op),
    { pose, mueve } = cab;
  const mia = op.tel.userData.cabinas[1];
  const punto = new T.Vector3(),
    vertical = new T.Vector3(0, 1, 0),
    giro = new T.Quaternion();
  cab.mueve = (t, dt, cuadro) => {
    mueve(t, dt, cuadro);
    if (cab.fase === 'no') return;
    // En la esquina se ve entero a quien saluda. Al mirar el paisaje nos apartamos de su hombro.
    punto.copy(pose.p).sub(mia.position).applyQuaternion(giro.copy(mia.quaternion).invert());
    const enLaEsquina = paso(0.02, 0.74, punto.x);
    const miraFuera = 1 - enLaEsquina;
    punto.set(0.034 * miraFuera, 0.29 - 0.065 * enLaEsquina, 0.325 * miraFuera + 0.043).applyQuaternion(mia.quaternion);
    pose.p.add(punto);
    pose.o.add(punto);
    // En el móvil, el brazo que saluda necesita tanta anchura como la cabeza. Dejamos el horizonte nivelado.
    const estrecha = paso(1.44, 0.86, cuadro.alto);
    pose.o
      .sub(pose.p)
      .applyAxisAngle(vertical, 0.119 * estrecha * enLaEsquina)
      .add(pose.p);
    const saludo = T.MathUtils.clamp(2 * T.MathUtils.radToDeg(Math.atan(0.647 / cuadro.alto)), 78, 111);
    pose.fov = Math.max(pose.fov, 58 + (saludo - 58) * enLaEsquina);
  };
  return cab;
}
