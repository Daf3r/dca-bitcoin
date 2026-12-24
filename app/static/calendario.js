// El calendario para imprimir (508): doce hojas tamaño carta, cada mes con su escena del valle y las fiestas marcadas. Se pide al abrirlo desde
// el almanaque. No lleva ni una cifra del libro: es para pegarlo en la cocina.
import { S } from './estado.js';
import { asuetos, escenas, fiestasPorDia, lunasLlenas, semanas } from './hojas-del-ano.js';
import { tituloMes } from './lib.js';

const cielo = window.libroCielo, DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
/** @param {string} t @param {string} [texto] @param {string} [clase] */
const nodo = (t, texto = '', clase = '') => { const e = document.createElement(t); if (texto) e.textContent = texto; if (clase) e.className = clase; return e; };
const mesDe = (anio, i) => tituloMes(`${anio}-${String(i + 1).padStart(2, '0')}`).slice(0, -5);
/** @type {HTMLDialogElement} */ let ventana;
let anio = 0, mes = 0, datos;

const leer = () => {
  const pascua = cielo.pascua(anio);
  datos = { fiestas: fiestasPorDia(anio, pascua, S.compras, S.cumples, S.red), libres: new Set(asuetos(anio, pascua)), lunas: new Set(lunasLlenas(anio)), escenas: escenas(pascua) };
};
/** Una hoja: la escena, el mes y su tabla de días. */
function hoja(i) {
  const h = nodo('article', '', 'cl-hoja'), [escena, frase] = datos.escenas[i], nombre = mesDe(anio, i);
  const foto = nodo('div', '', `cl-foto cl-${escena}`), cab = nodo('header'), tabla = nodo('table'), filas = nodo('tbody'), dias = nodo('tr'), cabeza = nodo('thead');
  cab.append(nodo('h3', nombre), nodo('b', String(anio)), nodo('p', frase));
  for (const d of DIAS) { const th = nodo('th', d); th.scope = 'col'; dias.append(th); }
  cabeza.append(dias);
  for (const semana of semanas(anio, i)) {
    const tr = nodo('tr');
    for (const f of semana) {
      const td = nodo('td');
      if (f) {
        td.append(nodo('b', String(Number(f.slice(8)))));
        if (datos.libres.has(f)) td.className = 'cl-libre';
        for (const t of datos.fiestas[f] ?? []) td.append(nodo('span', t));
        if (datos.lunas.has(f)) td.append(nodo('i', 'Luna llena'));
      }
      tr.append(td);
    }
    filas.append(tr);
  }
  tabla.append(cabeza, filas);
  h.style.setProperty('--semanas', String(filas.childElementCount));
  tabla.setAttribute('aria-label', `${nombre} de ${anio}`);
  h.append(foto, cab, tabla, nodo('footer', 'En rojo, los asuetos nacionales.'));
  return h;
}
function mostrar(i) {
  mes = i;
  ventana.querySelector('#cl-papel').replaceChildren(hoja(i));
  const nombre = mesDe(anio, i).toLowerCase(), lista = ventana.querySelector('#cl-fechas'), del = semanas(anio, i).flat().filter((f) => f && (datos.fiestas[f] || datos.lunas.has(f)));
  lista.replaceChildren(...del.map((f) => { const li = nodo('li'); li.append(nodo('b', String(Number(f.slice(8)))), [...datos.fiestas[f] ?? [], ...(datos.lunas.has(f) ? ['Luna llena'] : [])].join(' · ')); return li; }));
  ventana.querySelectorAll('#cl-meses button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  ventana.querySelector('#cl-una').textContent = `Imprimir solo ${nombre}`;
}
function cambiar(a) {
  anio = a;
  leer();
  const este = Number(cielo.dia().slice(0, 4));
  ventana.querySelector('#cl-t').textContent = `Calendario ${anio}`;
  /** @type {HTMLButtonElement} */ (ventana.querySelector('#cl-antes')).disabled = anio <= este;
  /** @type {HTMLButtonElement} */ (ventana.querySelector('#cl-despues')).disabled = anio >= este + 2;
  mostrar(mes);
}
/** Las hojas que se piden, con sus fotos ya bajadas; al cerrar la impresión queda otra vez la que se veía. */
async function imprimir(cuales, boton) {
  const papel = ventana.querySelector('#cl-papel'), antes = boton.textContent;
  boton.disabled = true;
  boton.textContent = 'Preparando…';
  try {
    papel.replaceChildren(...cuales.map(hoja));
    await Promise.all([document.fonts.ready, ...[...papel.querySelectorAll('.cl-foto')].map((e) => { const f = new Image(); f.src = getComputedStyle(e).backgroundImage.slice(5, -2); return f.decode(); })]);
    if (!ventana.open) return;
    const titulo = document.title;
    document.title = `${ventana.querySelector('#cl-t').textContent} · El valle`; // el nombre del PDF
    addEventListener('afterprint', () => { document.title = titulo; mostrar(mes); }, { once: true });
    window.print();
  } catch {
    ventana.querySelector('#cl-aviso').textContent = 'No se pudieron bajar las fotos. Revisa tu conexión y vuelve a intentarlo.';
    mostrar(mes);
  } finally { boton.disabled = false; if (boton.id === 'cl-todas') boton.textContent = antes; else mostrar(mes); }
}
function armar() {
  ventana = document.createElement('dialog');
  ventana.id = 'd-calendario';
  ventana.setAttribute('aria-labelledby', 'cl-t');
  ventana.innerHTML = `<div class="an-cab"><h2 id="cl-t"></h2>
    <button type="button" id="cl-antes" aria-label="Año anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>
    <button type="button" id="cl-despues" aria-label="Año siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
    <button type="button" id="cl-cerrar" aria-label="Cerrar calendario"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>
    <div id="cl-cuerpo"><div id="cl-papel"></div>
    <div id="cl-lado"><div id="cl-meses" role="group" aria-label="Mes"></div><ul id="cl-fechas" role="list"></ul>
    <div id="cl-pie"><p>Tamaño carta, una hoja por mes.</p><button type="button" class="guardar" id="cl-todas">Imprimir las 12 hojas</button><button type="button" class="secundario" id="cl-una"></button><p id="cl-aviso" role="status"></p></div></div></div>`;
  const q = (id) => ventana.querySelector(`#${id}`);
  for (let i = 0; i < 12; i++) {
    const nombre = mesDe(2027, i), b = nodo('button', nombre.slice(0, 3)), n = i;
    b.setAttribute('type', 'button');
    b.setAttribute('aria-label', `${nombre.slice(0, 3)}, ${nombre.toLowerCase()}`); // lo que se ve y, detrás, el nombre entero
    b.addEventListener('click', () => mostrar(n));
    q('cl-meses').append(b);
  }
  q('cl-cerrar').addEventListener('click', () => ventana.close());
  q('cl-antes').addEventListener('click', () => cambiar(anio - 1));
  q('cl-despues').addEventListener('click', () => cambiar(anio + 1));
  q('cl-todas').addEventListener('click', () => imprimir([...Array(12).keys()], q('cl-todas')));
  q('cl-una').addEventListener('click', () => imprimir([mes], q('cl-una')));
  document.body.append(ventana);
}
/** De octubre en adelante se abre el del año que viene. */
export const anioDelCalendario = (hoy) => Number(hoy.slice(0, 4)) + (hoy.slice(5) >= '10-01' ? 1 : 0);
export async function abrir() {
  if (!ventana) armar();
  const hoy = cielo.dia(), a = anioDelCalendario(hoy);
  mes = a > Number(hoy.slice(0, 4)) ? 0 : Number(hoy.slice(5, 7)) - 1;
  cambiar(a);
  if (!ventana.open) ventana.showModal();
}
