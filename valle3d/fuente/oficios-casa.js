// (777) Los juguetes se montan una vez, en su sitio, después de la primera
// imagen. La cámara del recorrido mira las mismas piezas que la cámara libre.
import * as T from 'three';
import { talleres } from './juguetes-de-casa.js';
import { barniz } from './moldes-de-casa.js';
import { altura } from './terreno.js';

export function oficiosCasa({ e, cam, orilla, sinEspejo, suena }) {
  const acabado = { ...barniz(), suena };
  const piezas = talleres.map((q) => {
    const juguete = q.crea(acabado), { grupo } = juguete.instrumento;
    grupo.scale.setScalar(q.s);
    grupo.rotation.y = q.giro ?? 0;
    grupo.position.set(q.x, q.y + (q.suelo ? altura(q.x, q.z) : 0), q.z);
    grupo.visible = !q.orilla;
    (q.orilla ? orilla.grupo : e).add(grupo);
    sinEspejo(grupo);
    return { ...q, ...juguete, grupo, puesto: null };
  });
  const ribera = piezas.find((q) => q.orilla);
  const busca = (id) => piezas.find((q) => q.id === id && q.grupo.visible);
  const centro = new T.Vector3();
  const rayo = new T.Raycaster(), punto = new T.Vector2();
  rayo.layers.enable(1);
  const enCentro = (q) => q.grupo.localToWorld(centro.set(q.centro ?? 0, q.alto, 0));

  return {
    // Los ejes de madera de los patios comparten el barniz. La pieza de la
    // orilla cambia de sitio y se ve a solas, en otra cámara.
    patios: piezas.filter((q) => !q.orilla).map((q) => q.grupo),
    get lista() {
      return piezas.filter((q) => q.grupo.visible).map(({ id, titulo, tocar, notas, orilla: lugar }) => ({ id, titulo, tocar, notas, lugar }));
    },
    fecha(dia) { for (const q of piezas) q.fecha?.(dia); },
    ponOrilla(d) {
      if (!ribera) return;
      const sitio = d?.lugares?.find((p) => p.id === ribera.orilla);
      ribera.grupo.visible = Boolean(sitio);
      if (!sitio) return;
      ribera.puesto = sitio.m;
      const x = sitio.x + ribera.x;
      ribera.grupo.position.set(x, orilla.suelo(x, ribera.z) + ribera.y, ribera.z);
    },
    lugar(id) {
      const q = busca(id);
      return q && { parada: q.puesto, vista: q.orilla ? 'orilla' : q.id === 'aves' ? 'escuela' : 'plaza' };
    },
    // Misma distancia en el teléfono. Abrimos la lente para que sigan
    // entrando la rueda y ambos pies, y dejamos cielo para el cartel.
    espacio(an, al, { derecha, abajo, mandos = 0 }) {
      const x = Math.min(an * .63, derecha + 16), pie = Math.min(al * .58, Math.max(abajo, mandos) + 16);
      const techo = Math.min(al * .31, mandos + 9);
      const lado = Math.min(an - x, al - techo) >= Math.min(an, al - pie);
      const y = lado ? techo : pie, ancho = lado ? an - x : an;
      return { x: lado ? x : 0, y, relacion: ancho / (al - y), parte: (al - y) / al };
    },
    toma(id, proporcion, sitio) {
      const q = busca(id);
      if (!q) return;
      const o = enCentro(q).clone();
      const lado = (q.giro ?? 0) + (q.perfil ?? .09), d = (q.largo ?? 7) * q.s;
      const alto = q.s * Math.max(4.44, 4.11 / (sitio?.relacion ?? proporcion)) / (sitio?.parte ?? 1);
      if (!sitio) o.y += alto * (proporcion > 1.35 ? .055 : .107);
      const p = o.clone().add(new T.Vector3(d * Math.sin(lado), q.s * (q.eleva ?? 1.28), d * Math.cos(lado)));
      const fov = Math.min(70, 360 / Math.PI * Math.atan(alto * .5 / p.distanceTo(o)));
      return { p, o, fov, aire: 0, cerca: .18, pisa: .35 };
    },
    cajaOrilla(m, en) {
      const q = ribera;
      if (!q || !q.grupo.visible || q.puesto !== m) return null;
      const medio = enCentro(q), ancho = q.s * (q.orilla === 'molino' ? 1.49 : .98);
      return [...en(medio, -ancho, 1.23 * q.s), ...en(medio, ancho, -1.23 * q.s)];
    },
    pulsa(id, tecla, calma) { return busca(id)?.instrumento.pulsa(tecla, calma); },
    estado(id) { return busca(id)?.instrumento.estado(); },
    mueve(dt, calma) {
      for (const q of piezas) if (q.instrumento.ocupado) q.instrumento.mueve(dt, calma);
    },
    toca(x, y, an, al, calma, activo, tapa) {
      if (an <= 0 || al <= 0) return;
      rayo.setFromCamera(punto.set(2 * x / an - 1, 1 - 2 * y / al), cam);
      for (const q of piezas) {
        if (!q.grupo.visible || (activo && activo !== q.id) || Boolean(q.orilla) !== orilla.grupo.visible) continue;
        if (enCentro(q).distanceToSquared(cam.position) > 95 * 95) continue;
        // Una pieza reunida con las demás sigue en su sitio con la capa de
        // dibujo apagada. Tocar usa sus propias caras y su eje, incluso así.
        const toques = [];
        q.grupo.traverseVisible((o) => { if (o.isMesh) o.raycast(rayo, toques); });
        const [hit] = toques.sort((a, b) => a.distance - b.distance);
        if (!hit || !Number.isFinite(hit.distance)) continue;
        if (!activo && !q.orilla && tapa) {
          const [delante] = rayo.intersectObject(tapa);
          if (delante && delante.distance + .012 < hit.distance) continue;
        }
        const tecla = q.tecla?.(q.grupo.worldToLocal(hit.point)) ?? 0;
        return q.titulo + ' · ' + q.instrumento.pulsa(tecla, calma);
      }
    },
    destruye() {
      // Las geometrías y materiales se sueltan con los del valle. La malla
      // instanciada además tiene sus dos buffers de matrices y colores.
      for (const q of piezas) q.grupo.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    },
  };
}
