// Precarga para quien revisa la rama antes de registrar el mapa en el Libro.
// Desde valle3d: node --import ./fuente/islas/revision.mjs peso-mundo.mjs islas
// El registro vive sólo en este proceso. No escribe en app/static ni en mundos.mjs.
process.env.MUNDO = 'islas';
const { APARTE } = await import('../../mundos.mjs');
APARTE.islas ??= ['fiestas-islas', 'obras-islas', 'orilla-islas', 'guardia-islas', 'los-diez', ...APARTE['']];
