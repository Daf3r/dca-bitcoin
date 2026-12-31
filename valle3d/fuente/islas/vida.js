// De cerca el pasamanos y el timón quedan a la altura de la tripulación.
// Al volver a la portada se recupera la talla de los otros mapas.
import { vida as delLibro } from '../vida.js';
import { llegan } from './osos.js';
import { miraPlaza, vistenPlaza } from './perfil-de-plaza.js';
import { arranca, mezcla, tope } from './util.js';
export * from '../vida.js';

const CERCA = 3.5, DESDE = Math.cbrt(36), VIAJE = Math.cbrt(118) - DESDE;

export function vida() {
  llegan(vistenPlaza);
  const v = delLibro(), tu = v.todos.find(s => s.quien === 'tu'), lejos = tu.alto;
  const { position, rotation, scale } = tu.obj;
  const ponTu = v.ponTu, animan = v.anima, anima = tu.anima;
  let x, y, z, anteriorX, anteriorZ;

  // Centro e inferior del disco de tu-comun.js, en centésimas de la talla.
  // La peana cambia de tamaño desde el suelo, incluso si el oso se gira.
  function centra() {
    const centro = .02 * tu.alto;
    anteriorX = position.x = x - centro * Math.sin(rotation.y);
    anteriorZ = position.z = z - centro * Math.cos(rotation.y);
    position.y = y + .074 * (tu.alto - CERCA);
  }
  v.ponTu = (...a) => {
    ponTu(...a); // también la cara que trae en un recuerdo de la tele (809)
    ({ x, y, z } = position);
    centra();
  };
  v.anima = (t, mira, quieto, ojo) => {
    // Se mide hasta el apoyo original. El giro y la talla del cuadro anterior
    // no intervienen. También funciona al parar el viaje y volver a mitad.
    if (x !== undefined && tu.obj.visible) {
      const d = ojo ? Math.hypot(ojo.x - x, ojo.y - y, ojo.z - z) : 0;
      // El vuelo de compra abre el ángulo mientras avanza. En raíz cúbica
      // la talla cambia menos al principio y no se achica en pantalla.
      const u = tope((Math.cbrt(d) - DESDE) / VIAJE);
      tu.alto = mezcla(CERCA, lejos, arranca(u, .08, .08));
      scale.setScalar(tu.alto / 100);
    }
    animan(t, mira, quieto, ojo);
  };
  let anterior, vuelta;
  tu.anima = (t, h) => {
    // voltea termina el giro varios cuadros después. La orilla usa su propio oso.
    if (position.x === anteriorX && position.z === anteriorZ) centra();
    if (h?.zanco == null) anterior = undefined;
    else {
      // Solo cambia la zancada que falta. Reescalar lo que ya caminó haría
      // patinar las botas y el bastón cada vez que se acercara la cámara.
      const factor = lejos / tu.alto;
      vuelta = anterior === undefined ? h.zanco * factor : vuelta + (h.zanco - anterior) * factor;
      anterior = h.zanco;
      h = { ...h, zanco: vuelta };
    }
    return anima(t, h);
  };
  miraPlaza(v);
  return v;
}
