// (656) Los mapas del libro. Cada aparato elige el suyo en «Tu cuenta» → Apariencia; el que toca lo dice el servidor en la página (server.py: mapa_pedido),
// y de ahí salen las fotos. El que se ve en 3D lo elige efectos.js, que además deja probar otro en una pestaña con `?mundo=`.
/** **La única lista de mapas**: también la lee server.py. Quien no elige ve el primero. Para sumar uno, una línea aquí y su foto, `mapa-<id>.webp`
 * (valle3d/mapas.py); lo suyo se busca por su nombre: `valle-3d-<id>.js`, `<id>.bin` y la carpeta `<id>/` con sus fotos. Con `obra: true` al final, uno que
 * todavía se está haciendo: se ve solo con `?mundo=<id>`, no sale en Apariencia y el servidor no deja escogerlo. `desde`: el día en que empiezan sus propias
 * paradas junto al lago (orilla.js); las de antes conservan el lugar que tenían.
 * @type {{ id: string, nombre: string, desde?: string, obra?: true }[]} */
export const MAPAS = [
  { id: 'valle', nombre: 'El valle de siempre' },
  { id: 'reino', nombre: 'El reino de la montaña' },
  { id: 'remiendo', nombre: 'El mundo remendado', desde: '2026-12-27' },
  { id: 'tortuga', nombre: 'La montaña tortuga', desde: '2026-12-31' },
  { id: 'islas', nombre: 'Las islas del cielo', desde: '2026-12-31' },
];
/** Los que se pueden escoger. */
export const LISTOS = MAPAS.filter((m) => !m.obra);
/** El que se está viendo. En las pruebas sin navegador, el de siempre. */
export const MAPA = MAPAS.find((m) => m.id === globalThis.document?.documentElement.dataset.mundo) ?? MAPAS[0];
/** ¿Las fotos son del reino de la montaña? */
export const REINO = globalThis.document?.documentElement.dataset.mundo === 'reino';
/** Cómo se llama en cada mapa la parcela que el valle siembra de maíz: en el botón, con su artículo y para volver a ella. */
export const PARCELA = { reino: ['Trigal', 'El trigal', 'al trigal'], tortuga: ['Salinas', 'Las salinas', 'a las salinas'] }[MAPA.id] ?? ['Milpa', 'La milpa', 'a la milpa'];
/** Lo que cruza el tren. */
export const CRUZA = MAPA.id === 'tortuga' ? 'el mar' : 'el lago';
