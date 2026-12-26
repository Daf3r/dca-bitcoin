// (656) Los mapas del libro. Cada aparato elige el suyo en «Tu cuenta» → Apariencia; el que toca lo dice el servidor en la página (server.py: mapa_pedido),
// y de ahí salen las fotos. El que se ve en 3D lo elige efectos.js, que además deja probar otro en una pestaña con `?mundo=`.
/** **La única lista de mapas**: también la lee server.py. Quien no elige ve el primero. Para sumar uno, una línea aquí y su foto, `mapa-<id>.webp`
 * (valle3d/mapas.py); lo suyo se busca por su nombre: `valle-3d-<id>.js`, `<id>.bin` y la carpeta `<id>/` con sus fotos. */
export const MAPAS = [
  { id: 'valle', nombre: 'El valle de siempre' },
  { id: 'reino', nombre: 'El reino de la montaña' },
];
/** ¿Las fotos son del reino de la montaña? */
export const REINO = globalThis.document?.documentElement.dataset.mundo === 'reino';
