// (600) ¿Dónde está el gato? Aquí, y solo aquí, se dice dónde amanece el gato de la plaza cada día: lo leen el valle en 3D
// (`valle3d/fuente/escondite.js`), el cuaderno de campo y quien quiera mirar desde su altura. No importa nada, y no sabe nada del libro.
// Sale de la fecha: ese día está en el mismo sitio en todos los aparatos. En catorce días pasa por los catorce, siempre en otro orden.

/**
 * `en`: dónde se pone, en metros del valle, y hacia dónde mira ([x, y, z, giro]); en la banca no hace falta, porque de ahí baja a pasear.
 * `pose`: sentado o hecho un ovillo (`inclina`, la cuesta de su cama). `sobre`: se mide desde eso, que se mueve.
 * `techo`: ahí no se moja; de los demás se va mientras llueve. `nombre` se dice cuando ya apareció; `pista`, mientras se busca.
 * @type {Record<string, { nombre: string, pista: string, en?: number[], pose?: 'duerme', inclina?: number, sobre?: 'barca', techo?: true }>}
 */
export const ESCONDITES = {
  banca: { nombre: 'En la banca de la ceiba', pista: 'Hoy no se escondió: pasa el día entre la banca y la abuela. Si hay fiesta, espera a que acabe.' },
  puesto: { nombre: 'Detrás del puesto de frutas', pista: 'Huele a mango y a guineo maduro.', en: [-29, 0.4, 96.45, 0.1], techo: true },
  fuente: { nombre: 'En el borde de la fuente', pista: 'Oye caer el agua, pero no piensa mojarse.', en: [-45.2, 1.36, 106.6, 0.2] },
  kiosco: { nombre: 'En el kiosco', pista: 'Tiene techo, columnas y toda la plaza alrededor.', en: [-44.25, 1.28, 97.61, 0.25], techo: true },
  ceiba: { nombre: 'Al pie de la ceiba', pista: 'Está a la sombra, donde el tronco es más ancho.', en: [-38, 0.4, 93.75, 0.2], techo: true },
  maceta: { nombre: 'Junto a la casa amarilla', pista: 'Cuida unas flores que no son suyas.', en: [-24.85, 0.4, 94.75, 0.2] },
  toldo: { nombre: 'Dormido en el toldo', pista: 'Encontró una cama de rayas, tibia por el sol.', en: [-29.55, 3.04, 97.42, 0.1], pose: 'duerme', inclina: 0.4 },
  tejado: { nombre: 'En el tejado de la panadería', pista: 'Desde ahí huele el pan antes que nadie.', en: [-30.35, 5.5, 91.6, 0.05] },
  muelle: { nombre: 'En el muelle', pista: 'Vigila una cubeta. Dice que solo la está mirando.', en: [41.55, 0.62, 94.8, 0.05] },
  barca: { nombre: 'En la barca', pista: 'Se mece despacio y no sabe nadar.', en: [-0.86, 0.02, 0, 0.25], sobre: 'barca' },
  milpa: { nombre: 'En la milpa', pista: 'Le hace compañía a alguien que nunca se mueve.', en: [14.9, 0.49, 102.35, 0.2] },
  estacion: { nombre: 'En la estación del teleférico', pista: 'Espera una cabina, pero nunca se sube.', en: [36.85, 21.84, 31.6, 0.35], techo: true },
  cabana: { nombre: 'En la primera puerta', pista: 'Subió por el sendero y se quedó donde empieza la montaña.', en: [-6.2, 10.1, 48.2, 0.1] },
  rosada: { nombre: 'En un tejado del fondo', pista: 'Mira la plaza desde atrás, por encima de los techos.', en: [-22.2, 5.8, 68.6, 0.1] },
};
export const SITIOS = Object.keys(ESCONDITES);
/** (692) Cómo se dice en otro mapa lo que ahí es otra cosa. En la tortuga, el árbol de la plaza es un almendro de playa. @type {Record<string, Record<string, { nombre: string, pista: string }>>} */
export const DE_MAPA = { reino: { milpa: { nombre: 'En el trigal', pista: 'Le gusta ver la plaza desde el sembrado.' } }, remiendo: { cabana: { nombre: 'En el taller de costura', pista: 'Encontró un taller lleno de carretes. Dice que no ha jugado con ninguno.' } }, tortuga: {
  banca: { nombre: 'En la banca del almendro', pista: ESCONDITES.banca.pista }, ceiba: { nombre: 'Al pie del almendro', pista: ESCONDITES.ceiba.pista }, milpa: { nombre: 'En las salinas', pista: ESCONDITES.milpa.pista },
  cabana: { nombre: 'En la casa caracola', pista: 'Se quedó en la entrada. Dice que adentro se oye el mar.' },
}, islas: {
  cabana: { nombre: 'En la casa de las amarras', pista: 'Subió la escalera y se quedó en la primera isla. Desde ahí se ve todo el puerto.' },
} };
/** (678) Donde pasa un rato y vuelve al suyo: no es un escondite del cuaderno. Encima del mural (en el reino, del pozo; en el remendado, del telar), mientras los tres de la cumbre lo buscan por todos lados menos arriba. @type {Record<string, { en: number[] }>} */
export const DE_PASO = { mural: { en: [24.6, 9.9, 70, 0.1] }, pozo: { en: [4.4, 33.35, 5, 0.1] }, carrete: { en: [9, 5.52, 98.2, 0.1] } };

/** Los días desde 1970 de una fecha AAAA-MM-DD. */
const dias = (f) => Math.round(Date.parse(`${f}T00:00:00Z`) / 864e5);
/** El orden de una vuelta de catorce días, barajado con el número de la vuelta. */
function vuelta(n) {
  const l = [...SITIOS];
  let s = (n * 2654435761 + 97) >>> 0;
  for (let i = l.length - 1; i > 0; i--) {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 3266489917) >>> 0;
    const j = (s >>> 8) % (i + 1);
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}
/** En qué escondite está el gato ese día. @param {string} f AAAA-MM-DD @returns {string} */
export function dondeEstaElGato(f) {
  const d = dias(f), n = Math.floor(d / SITIOS.length), i = d - n * SITIOS.length, hoy = vuelta(n);
  // Al empezar otra vuelta no repite el sitio de ayer.
  if (hoy[0] === vuelta(n - 1).at(-1)) [hoy[0], hoy[1]] = [hoy[1], hoy[0]];
  return hoy[i];
}

// ── Los que ya encontraste: la primera fecha de cada sitio, y solo en este aparato ──
const CLAVE = 'libro.gato';
/** @type {Record<string, string> | null} */
let vistos = null;
/** Dónde lo encontraste y qué día. @returns {Record<string, string>} */
export function encontrados() {
  if (vistos) return vistos;
  vistos = {};
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    for (const id of SITIOS) if (typeof d?.[id] === 'string' && /^\d{4}-\d\d-\d\d$/.test(d[id])) vistos[id] = d[id];
  } catch { /* sin almacenamiento vale para esta visita */ }
  return vistos;
}
/** Lo encontró: queda en el cuaderno. Devuelve si es la primera vez que lo ve ahí. @param {string} id @param {string} f */
export function encuentra(id, f) {
  const v = encontrados();
  if (!ESCONDITES[id] || v[id]) return false;
  v[id] = f;
  try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch { /* queda mientras la app esté abierta */ }
  return true;
}
