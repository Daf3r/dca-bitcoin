// (605) Los stickers del pueblo: los vecinos con su frase, para mandarlos por mensaje. No llevan nada del libro. Se hacen con
// valle3d/stickers.json y stickers.py; esta lista va en el mismo orden. Se pide al abrir la ventana desde «Para llevar», en Historia.
import { sinMovimiento } from './movimiento.js';
import { alIrse } from './ventanas.js';

/** El nombre del archivo, la frase y quién la dice. @type {[string, string, string][]} */
export const STICKERS = [
  ['buenos-dias', '¡Buenos días!', 'el caminante'],
  ['buenas-noches', 'Buenas noches', 'el farolero'],
  ['te-quiero', '¡Te quiero!', 'la osezna'],
  ['yo-tambien', '¡Yo también!', 'el osezno'],
  ['abrazo', '¡Un abrazo!', 'los tres amigos'],
  ['gracias', '¡Gracias!', 'el galán, con un ramo'],
  ['perdon', 'Perdón…', 'el de la camisita'],
  ['ji-ji', '¡Ji, ji, ji!', 'el chiquitín'],
  ['ya-voy', '¡Ya voy!', 'el maquinista'],
  ['te-mande-algo', 'Te mandé algo', 'el cartero'],
  ['ya-comieron', '¿Ya comieron?', 'la abuela'],
  ['pan-calentito', '¡Hay pan calentito!', 'la panadera'],
  ['un-cafecito', '¿Un cafecito?', 'la maestra'],
  ['con-calma', 'Con calma', 'el pescador'],
  ['a-bailar', '¡A bailar!', 'el músico'],
  ['feliz-cumple', '¡Feliz cumpleaños!', 'el globero'],
  ['bravo', '¡Bravo!', 'el guía'],
  ['que-lindo', '¡Qué lindo!', 'la dama'],
  ['mira-eso', '¡Mira eso!', 'el astrónomo'],
  ['ahorita', 'Ahorita lo arreglo', 'el tallador'],
  ['como', '¿Cómo?', 'el guía'],
  ['tengo-sueno', 'Tengo sueño', 'el guía'],
  ['que-frio', '¡Qué frío!', 'el guía, con su cobija'],
  ['feliz-navidad', '¡Feliz Navidad!', 'los tres amigos'],
];
const COLUMNAS = 6;
/** Con cuál se abre: el que pega con la hora, o con la Navidad. */
export function elDeAhora(cielo = window.libroCielo) {
  const dia = cielo.dia().slice(5), h = cielo.hora();
  return STICKERS.findIndex(([k]) => k === (dia === '12-24' || dia === '12-25' ? 'feliz-navidad' : h >= 19 || h < 4 ? 'buenas-noches' : h < 11 ? 'buenos-dias' : 'un-cafecito'));
}
const ruta = (k) => { const u = new URL(`./sticker-${k}.webp`, import.meta.url); u.search = new URL(import.meta.url).search; return u.href; };

/** El sticker en PNG con su fondo transparente: lo aceptan todos los chats, y es lo único que se puede copiar. */
async function enPng(k) {
  const im = new Image(), c = document.createElement('canvas');
  im.src = ruta(k);
  await im.decode();
  c.width = c.height = im.naturalWidth;
  c.getContext('2d').drawImage(im, 0, 0);
  const b = await /** @type {Promise<Blob | null>} */ (new Promise((r) => c.toBlob(r, 'image/png')));
  c.width = c.height = 1;
  if (!b) throw new Error('sin imagen');
  return new File([b], `sticker-${k}.png`, { type: 'image/png' });
}

/** @param {HTMLElement} origen el botón que la abrió: al cerrar, el foco vuelve a él */
export function abrir(origen) {
  if (document.getElementById('d-stickers')) return;
  const d = document.createElement('dialog');
  d.id = 'd-stickers';
  d.setAttribute('aria-labelledby', 'st-t');
  d.innerHTML = `<div class="dt-cab"><h2 id="st-t">Stickers del pueblo</h2><button type="button" class="cerrar" autofocus>Cerrar</button></div>
  <div class="st-uno"><img alt="" width="512" height="512">
    <div class="st-pie"><button type="button" class="st-manda">Mandar</button><button type="button" class="secundario st-copia">Copiar</button><button type="button" class="secundario st-guarda">Guardar</button></div>
    <p class="st-dice" role="status"></p></div>
  <div class="st-todos" role="group" aria-label="Elige un sticker">${STICKERS.map(([, frase, quien], i) => `<button type="button" value="${i}" aria-pressed="false" aria-label="${frase} Lo dice ${quien}."><i aria-hidden="true"></i></button>`).join('')}</div>`;
  const de = (s) => /** @type {any} */ (d.querySelector(s)), im = de('img'), dice = de('.st-dice'), todos = de('.st-todos'), manda = de('.st-manda'), copia = de('.st-copia'), guarda = de('.st-guarda');
  for (const [i, b] of [...todos.children].entries()) b.firstElementChild.style.backgroundPosition = `${((i % COLUMNAS) * 100) / (COLUMNAS - 1)}% ${(Math.floor(i / COLUMNAS) * 100) / (STICKERS.length / COLUMNAS - 1)}%`;
  manda.hidden = !navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  copia.hidden = typeof ClipboardItem !== 'function' || !navigator.clipboard?.write;
  // Un solo botón principal: el primero de los que este aparato puede hacer.
  if (manda.hidden) (copia.hidden ? guarda : copia).classList.remove('secundario');
  let cual = -1, hecho = /** @type {Promise<File> | null} */ (null);
  const pista = manda.hidden && !copia.hidden ? 'Cópialo y pégalo en el chat, o guárdalo para crear un sticker en WhatsApp.' : 'En WhatsApp: abre los stickers, toca «Crear» y elige el que guardaste.';
  function ve(i) {
    if (i === cual) return;
    cual = i;
    const [k, frase, quien] = STICKERS[i];
    im.src = ruta(k);
    im.alt = `${frase} Lo dice ${quien}.`;
    if (!sinMovimiento()) im.animate([{ transform: 'scale(.9)', opacity: 0.4 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    for (const b of todos.children) b.setAttribute('aria-pressed', String(Number(b.value) === i));
    dice.textContent = pista;
    // Se prepara ya: Safari solo deja mandar o copiar en el mismo instante en que se toca.
    hecho = enPng(k);
    hecho.catch(() => {});
  }
  todos.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ve(Number(b.value)); });
  const haz = (accion, listo, mal) => async () => {
    try { await accion(); if (d.open) dice.textContent = listo; } catch (e) { if (e?.name !== 'AbortError' && d.open) { dice.textContent = mal; hecho = enPng(STICKERS[cual][0]); hecho.catch(() => {}); } }
  };
  manda.addEventListener('click', haz(async () => navigator.share({ files: [await hecho] }), pista, 'No se pudo mandar. Prueba con «Guardar».'));
  copia.addEventListener('click', haz(() => navigator.clipboard.write([new ClipboardItem({ 'image/png': /** @type {Promise<File>} */ (hecho) })]), 'Copiado. Pégalo en el chat.', 'No se pudo copiar. Prueba con «Guardar».'));
  guarda.addEventListener('click', haz(async () => {
    const f = /** @type {File} */ (await hecho), url = URL.createObjectURL(f);
    Object.assign(document.createElement('a'), { href: url, download: f.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 20_000);
  }, manda.hidden ? 'Guardado en tus descargas.' : `Guardado. ${pista}`, 'No se pudo guardar. Vuelve a intentarlo.'));
  de('.cerrar').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { alIrse(d, () => d.remove()); origen.focus({ preventScroll: true }); }, { once: true });
  document.body.append(d);
  d.showModal();
  ve(elDeAhora());
  todos.children[cual].scrollIntoView({ block: 'nearest' });
}
