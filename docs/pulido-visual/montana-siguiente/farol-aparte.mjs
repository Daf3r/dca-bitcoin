// El farol de la izquierda de la plaza, tres pasos más allá: desde el teléfono le cruzaba la cara a quien toca la guitarra.
// Se mueve en los seis sitios que repiten su lugar: el poste, su luz, la ronda, las guirnaldas y lo que esquiva quien camina.
const mueve = (t) => { const n = t.replace(/-55\.6, (Y, |4\.5, )?107\.5/g, '-58.6, $1106.8').replace('-54.1, 108.3', '-57.1, 107.6'); if (n === t) throw new Error('no encuentro el farol'); return n; };
export const FAROL_APARTE = Object.fromEntries(['pueblo.js', 'montar.js', 'luces.js', 'camina.js', 'farolitos.js', 'enseres-ano.js'].map((f) => [f, [mueve]]));
