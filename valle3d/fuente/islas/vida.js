// El pasamanos y el timón están a la altura de la tripulación.
// La zancada y el apoyo del bastón se acortan en la misma proporción que el oso.
import { vida as delLibro } from '../vida.js';
import { llegan } from './osos.js';
import { miraPlaza, vistenPlaza } from './perfil-de-plaza.js';
export * from '../vida.js';

export function vida() {
  llegan(vistenPlaza);
  const v = delLibro(), tu = v.todos.find(s => s.quien === 'tu'), anima = tu.anima;
  const alto = 3.5, factor = tu.alto / alto;
  tu.alto = alto;
  tu.obj.scale.setScalar(alto / 100);
  // El tablero de las pasarelas sigue el centro de la peana, dos unidades por
  // delante del eje de los pies. El paseo de la orilla tiene su propio ponTu.
  const ponTu = v.ponTu, centro = 2 * alto / 100;
  const { position, rotation } = tu.obj;
  let x, z, anteriorX, anteriorZ;
  function centra() {
    anteriorX = position.x = x - centro * Math.sin(rotation.y);
    anteriorZ = position.z = z - centro * Math.cos(rotation.y);
  }
  v.ponTu = (punto, anda, baja, frente) => {
    ponTu(punto, anda, baja, frente);
    x = punto.p.x;
    z = punto.p.z;
    centra();
  };
  tu.anima = (t, h) => {
    // voltea acaba el giro entre varios cuadros. Conservar el apoyo incluso si
    // ya está quieto, salvo que otra escena lo haya colocado en otro sitio.
    if (position.x === anteriorX && position.z === anteriorZ) centra();
    return anima(t, h?.zanco ? { ...h, zanco: h.zanco * factor } : h);
  };
  miraPlaza(v);
  return v;
}
