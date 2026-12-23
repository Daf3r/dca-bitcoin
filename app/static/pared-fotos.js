// 469 · «La foto de fin de año», en Historia: una por cada diciembre desde la primera compra. La toma el fotógrafo del pueblo el 31 por la
// tarde (valle3d/fuente/foto-ano.js); la de este año espera en su marco hasta entonces. Son cuatro repartos que se turnan (`año % 4`), con el
// letrero en blanco: el año se escribe aquí. No sale ningún dato del libro.
import { FOTO } from './fechas-3d.js';
import { foto } from './foto.js';

const PARPADEA = ['el osezno', 'la panadera', 'el pescador', 'la abuela'];
/** Dónde está el letrero en la foto y el tamaño del año, sobre 640 de ancho. */
const LETRERO = { x: 320, y: 348.2, cuerpo: 24 }, TINTA = '#b5472f';

/** Los años con foto, del último al primero, y el que todavía espera (0 si ya se tomó). @param {string} primera @param {string} hoy @param {number} hora */
export function fotosDeAno(primera, hoy, hora) {
  const este = Number(hoy.slice(0, 4)), lista = hoy.slice(5) === '12-31' && hora >= FOTO, tomadas = [];
  for (let a = lista ? este : este - 1; a >= Number(primera.slice(0, 4)); a--) tomadas.push(a);
  return { tomadas, espera: lista ? 0 : este };
}
const retrato = (anio, grande = false) => foto(`ano-${anio % 4}${grande ? '-grande' : ''}`, [640, 400], 'fda-foto', '', `<text x="${LETRERO.x}" y="${LETRERO.y}" font-size="${LETRERO.cuerpo}" text-anchor="middle">${anio}</text>`);
const CAMARA = '<svg class="fda-camara" viewBox="0 0 48 40" aria-hidden="true" focusable="false"><path d="M6 10h8l4-6h12l4 6h8q4 0 4 4v18q0 4-4 4H6q-4 0-4-4V14q0-4 4-4Z" fill="#a8642f"/><path d="M2 18h44v12H2Z" fill="#7a4526"/><circle cx="24" cy="22" r="11" fill="#ffc53a"/><circle cx="24" cy="22" r="8" fill="#1c2630"/><path d="M19 19a6 6 0 0 1 6-3" fill="none" stroke="#9fc4d8" stroke-width="2" stroke-linecap="round"/><rect x="36" y="13" width="6" height="3" rx="1.5" fill="#fff4de"/></svg>';

/** La foto con su año, en un JPG. */
async function enJpg(anio) {
  const url = new URL(`./foto-ano-${anio % 4}-grande.webp`, import.meta.url), img = new Image(), c = document.createElement('canvas');
  url.search = new URL(import.meta.url).search;
  img.src = url.href;
  await Promise.all([img.decode(), document.fonts.load('700 72px Fraunces', String(anio)).catch(() => {})]);
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const k = c.getContext('2d'), e = c.width / 640;
  k.drawImage(img, 0, 0);
  k.fillStyle = TINTA;
  k.font = `700 ${LETRERO.cuerpo * e}px Fraunces, Georgia, serif`;
  k.textAlign = 'center';
  k.fillText(String(anio), LETRERO.x * e, LETRERO.y * e);
  const archivo = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.93));
  c.width = c.height = 1;
  if (!archivo) throw Error('Sin espacio para la imagen');
  return archivo;
}

/** La foto en grande, para verla y guardarla. */
function abrir(anios, anio, vuelve) {
  if (document.getElementById('d-foto-ano')) return;
  const d = document.createElement('dialog'), raiz = document.documentElement;
  d.id = 'd-foto-ano';
  d.setAttribute('aria-labelledby', 'fda-t');
  d.innerHTML = `<div class="dt-cab"><h2 id="fda-t" aria-live="polite"></h2><button type="button" class="cerrar" autofocus>Cerrar</button></div>
    <div class="fda-grande"></div>
    <div class="fda-pie">
      <div class="fda-pasos" role="group" aria-label="Cambiar de año"><button type="button" class="dh-paso ant" aria-label="Año anterior"></button><button type="button" class="dh-paso sig" aria-label="Año siguiente"></button></div>
      <p id="fda-dice" role="status"></p><button type="button" class="fda-guarda">Guardar la foto</button>
    </div>`;
  const q = (s) => d.querySelector(s), dice = q('#fda-dice'), guarda = q('.fda-guarda');
  const pinta = () => {
    const i = anios.indexOf(anio);
    q('#fda-t').textContent = `La foto de ${anio}`;
    q('.fda-grande').innerHTML = retrato(anio, true);
    dice.textContent = `Esta vez parpadeó ${PARPADEA[anio % 4]}.`;
    q('.ant').disabled = i === anios.length - 1;
    q('.sig').disabled = i === 0;
    q('.fda-pasos').hidden = anios.length < 2;
  };
  const pasa = (n) => { anio = anios[anios.indexOf(anio) + n]; pinta(); };
  q('.ant').addEventListener('click', () => pasa(1));
  q('.sig').addEventListener('click', () => pasa(-1));
  guarda.addEventListener('click', async () => {
    if (guarda.hasAttribute('aria-busy')) return;
    const cual = anio;
    guarda.setAttribute('aria-busy', 'true');
    try {
      const a = document.createElement('a'), url = URL.createObjectURL(await enJpg(cual));
      a.href = url;
      a.download = `foto-del-valle-${cual}.jpg`;
      if (d.open) { d.append(a); a.click(); a.remove(); dice.textContent = 'Foto guardada.'; }
      setTimeout(() => URL.revokeObjectURL(url), 20000);
    } catch { dice.textContent = 'No se pudo guardar. Vuelve a intentarlo.'; } finally { guarda.removeAttribute('aria-busy'); }
  });
  const obs = new MutationObserver(() => { if (raiz.hasAttribute('data-discreto')) d.close(); });
  q('.cerrar').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { obs.disconnect(); d.remove(); if (!raiz.hasAttribute('data-discreto')) vuelve.focus({ preventScroll: true }); }, { once: true });
  pinta();
  document.body.append(d);
  d.showModal();
  obs.observe(raiz, { attributeFilter: ['data-discreto'] });
}

/** Cuelga los marcos. @param {HTMLElement} lugar @param {string} primera el día de la primera compra */
export function pared(lugar, primera) {
  const C = window.libroCielo, hoy = C.dia(), { tomadas, espera } = fotosDeAno(primera, hoy, C.hora()), clave = `${tomadas} ${espera} ${hoy.slice(5) === '12-31'}`;
  if (lugar.dataset.clave === clave) return;
  lugar.dataset.clave = clave;
  const cuando = hoy.slice(5) === '12-31' ? 'hoy a las 3:30 de la tarde' : 'el 31 de diciembre por la tarde';
  lugar.toggleAttribute('data-sola', !tomadas.length);
  lugar.innerHTML = tomadas.length
    ? `<div class="fda-cab"><h3 id="dh-fotos-t">La foto de fin de año</h3><p>El pueblo entero, una vez al año${espera ? `. La de ${espera} se toma ${cuando}.` : '. La de este año ya está colgada.'}</p></div>
      <ul class="fda-pared">${espera ? `<li class="fda-espera"><span class="fda-marco">${CAMARA}</span><b>${espera}</b></li>` : ''}${tomadas.map((a) => `<li><button type="button" class="fda-marco" value="${a}" aria-label="Ver la foto de ${a}">${retrato(a)}</button><b aria-hidden="true">${a}</b></li>`).join('')}</ul>`
    : `${CAMARA}<div class="fda-cab"><h3 id="dh-fotos-t">La foto de fin de año</h3><p>La primera se toma ${cuando}.</p></div>`;
  for (const b of lugar.querySelectorAll('button')) b.addEventListener('click', () => abrir(tomadas, Number(b.value), b));
}
