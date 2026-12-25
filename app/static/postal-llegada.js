// Las postales que se guardan como imagen: la llegada a cada lugar, las cuatro estaciones y los dos bosques. Con borde de papel y, de texto,
// solo la etapa y la fecha, si se piden. Sin leer la página ni pedir nada fuera de la app.
import { pinosDelAnio } from './arte-postal.js';
import { conFoto } from './orilla.js';

/** Una foto del valle en 3D (`foto-*.webp`), con la versión de este módulo, lista para el lienzo. */
async function traer(cual) {
  const url = new URL(`./foto-${cual}.webp`, import.meta.url), img = new Image();
  url.search = new URL(import.meta.url).search;
  img.src = url.href;
  await img.decode();
  return img;
}

// (455) La llegada: los tres saludan en el lugar, con el guía vestido para él; una cota sin lugar enseña el valle a una de sus luces.
// El PNG es exactamente el lienzo que se ve antes de pulsar Guardar, con la misma resolución en móvil y en escritorio.
let pedida = 0;
/** Devuelve si la dibujó: si mientras llegaba la foto se pidió otra, no toca el lienzo.
 * @param {HTMLCanvasElement} lienzo @param {number} edicion @param {string} [meta] @param {string} [fecha] @param {{ id: string, nombre: string } | null} [lugar] */
export async function dibujarPostal(lienzo, edicion, meta = '', fecha = '', lugar = null) {
  const turno = ++pedida, foto = await traer(lugar && conFoto(lugar.id) ? `visita-${lugar.id}` : `fondo-${['dia', 'ocaso', 'noche'][edicion % 3]}`);
  if (turno !== pedida) return false;
  lienzo.width = 1600;
  lienzo.height = 1000;
  const c = lienzo.getContext('2d'), papel = '#fff0cf';
  c.scale(2, 2);
  c.fillStyle = papel;
  c.fillRect(0, 0, 800, 500);
  const an = foto.naturalWidth, al = Math.min(foto.naturalHeight, an * 394 / 772);
  c.drawImage(foto, 0, (foto.naturalHeight - al) * 0.6, an, al, 14, 14, 772, 394);
  c.save();
  sello(c, papel);
  c.restore();
  const texto = (t, x, y, fuente, color, ancho) => {
    c.fillStyle = color;
    c.font = fuente;
    c.fillText(t, x, y, ancho);
  };
  texto('EXPEDICIÓN    /    VALLE BITCOIN', 28, 440, '680 17px Bricolage, sans-serif', '#79543c', 362);
  texto(lugar?.nombre ?? 'Un paso más', 26, 479, '620 39px Fraunces, serif', '#153e40', 350);
  c.textAlign = 'right';
  texto(meta || 'Recuerdo de la sierra', 772, 450, '680 28px Bricolage, sans-serif', '#153e40', 356);
  texto(fecha || 'El Salvador', 772, 479, '530 20px Bricolage, sans-serif', '#79543c', 356);
  return true;
}

// Matasellos con una huella. No codifica la fecha ni el saldo.
function sello(c, papel) {
  const forma = (color, d) => { c.fillStyle = color; c.fill(new Path2D(d)); };
  const punto = (color,x,y,r) => { c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); };
  c.translate(716, 78);
  c.shadowColor = '#0b2b3899';
  c.shadowBlur = 12;
  c.rotate(.2);
  c.strokeStyle = papel;
  c.lineWidth = 3;
  for (const r of [39, 47]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.stroke();
  }
  forma(papel, 'M-17 15Q-20 8-10 3Q0-13 10 3Q25 13 14 20L0 17Q-14 24-17 15Z');
  for (const [x, y] of [[-21,-4],[-8,-17],[8,-17],[21,-4]]) punto(papel, x, y, 6);
}

// 110 · 451 · La misma esquina del valle en cuatro momentos del año, en 3D: en tira para el teléfono o de dos en dos para el monitor. No
// necesita datos del libro. Los lienzos salen con su tamaño; la promesa avisa cuando están las cuatro fotos.
export async function cuatroEstaciones(lienzo, enCuadro = false) {
  const columnas = enCuadro ? 2 : 1, AN = 1544, AL = 788, M = 28;
  lienzo.width = M + (AN + M) * columnas;
  lienzo.height = M + (AL + M) * (4 / columnas);
  const c = lienzo.getContext('2d');
  c.fillStyle = '#fff0cf';
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  await Promise.all(['flor', 'lluvia', 'viento', 'diciembre'].map(async (cual, i) => {
    c.drawImage(await traer(`estacion-${cual}`), M + (AN + M) * (i % columnas), M + (AL + M) * Math.floor(i / columnas), AN, AL);
  }));
}

// 191 · 462 · Una foto del valle con su borde de papel: las tres de la familia y las de cada fecha (498).
/** @param {HTMLCanvasElement} lienzo @param {string} cual el nombre de la foto (`foto-<cual>.webp`) */
export async function conBorde(lienzo, cual) {
  const imagen = await traer(cual), M = 28;
  lienzo.width = imagen.naturalWidth + 2 * M;
  lienzo.height = imagen.naturalHeight + 2 * M;
  const c = lienzo.getContext('2d');
  c.fillStyle = '#fff0cf';
  c.fillRect(0, 0, lienzo.width, lienzo.height);
  c.drawImage(imagen, M, M);
}

// 127 · 457 · Las mismas fotos y la misma escala que la comparación.
/** Los dos bosques, uno debajo del otro, sin años ni cifras. @param {HTMLCanvasElement} lienzo @param {{ meses: any[], fase: number }[]} fichas @param {number} tope */
export async function dosBosques(lienzo, fichas, tope) {
  const laminas = await Promise.all(fichas.map(async (f, i) => {
    const pinos = pinosDelAnio(f.meses, tope, i === 1), fotos = new Map();
    await Promise.all([...new Set(pinos.map((q) => q.cual))].map(async (cual) => fotos.set(cual, await traer(cual))));
    return { fondo: await traer(`bosque-${f.fase}-${i === 1 ? 'noche' : 'dia'}`), pinos, fotos };
  }));
  lienzo.width = 1504;
  lienzo.height = 1416;
  const c = lienzo.getContext('2d');
  c.scale(2,2);
  c.fillStyle = '#fff0cf';
  c.fillRect(0,0,752,708);
  for (const [i,{ fondo, pinos, fotos }] of laminas.entries()) {
    c.save();
    c.translate(16,16 + i * 346);
    c.beginPath(); c.rect(0,0,720,330); c.clip();
    c.drawImage(fondo,0,0,720,330);
    for (const q of pinos) {
      c.fillStyle = '#0b2b2a44';
      c.beginPath();
      c.ellipse(q.pie + 4,309,q.an * (q.vive ? .42 : .26),q.vive ? 4.5 : 2.5,0,0,Math.PI * 2);
      c.fill();
      c.drawImage(fotos.get(q.cual),q.x,q.y,q.an,q.al);
    }
    c.restore();
  }
}
