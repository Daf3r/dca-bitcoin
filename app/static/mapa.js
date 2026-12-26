// (656) El mapa que retratan las fotos de la app: el que dice el servidor (server.py: MUNDO). El que se ve en 3D lo elige efectos.js, que además deja
// probar otro en una pestaña con `?mundo=`.
/** ¿Las fotos son del reino de la montaña? */
export const REINO = globalThis.document?.documentElement.dataset.mundo === 'reino';
