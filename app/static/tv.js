import { $, R, S } from './estado.js';
import { abrirVisitas } from './privacidad.js';
import { encuadrarPauta, osoGaleria, recortePauta } from './arte-historia.js';
import { corrimientoReloj, derivaSeguida, derivaTele, dibujosListos, hoyISO, modoTele, textoReloj } from './lib.js';
import { sinMovimiento } from './movimiento.js';
import { pintarMontana } from './pintar.js';
import { reposarMontana } from './montana.js';
import { colgarObra, dibujoDe, detalleDe, leyendaDeSala } from './historia.js';
import { preferenciaCronista } from './anuario.js';
import { paginasSala, laminaSala, escenaDeSala, lucesDeSala } from './sala.js';
import { cargarRed } from './red.js';
import { tele } from './tresd.js';
import { CLAVE_DUERME, horaReloj, teleDuermeActiva } from './reloj-tv.js';

export { horaReloj, teleDuermeActiva };

// Modo pantalla grande (idea 59): la montaña y el saldo a pantalla completa, con letra grande y sin controles,
// para dejar la app en un televisor de casa. Se entra desde «Tu cuenta» o abriendo la dirección con `#tv` (el televisor inicia sesión una
// vez con una cuenta de lector y se queda ahí). Solo lectura: no pide nada nuevo al servidor; se actualiza sola cada minuto, como siempre.
// (680) Lo que se lee en ella (la hora, el precio, el último movimiento, lo que falta…) lo dice el letrero del prado: tv-letrero.js. Aquí está el resto: cuándo duerme, el marco
// de la historia, el álbum, el atardecer y entrar o salir.
const raiz = document.documentElement;
export const enTV = () => raiz.dataset.tv === '1';
let bloqueo = null, reposo = null;

/** Se anotó una compra: se quita lo que hubiera encima y la cámara va con «Tú» (tv-letrero.js). @param {number} antes el saldo de antes @param {number} sats lo que entró */
export function fiestaTV(antes, sats) {
  if (cerrarPaseo) return;
  dejarSala();
  ocultarMarco(true);
  letrero?.entraCompra(antes, sats);
}

/** (682) ¿La cámara va con la compra que acaba de entrar? La fiesta de la meta a la que llegó espera a que alce la mirada. */
export const enVuelo = () => raiz.dataset.tvVuela === 'compra';
/** (682) Se llegó a una meta, o pasó lo de la red: la tele lo dice a su manera, sin tarjeta. @param {{ meta?: number | null, k?: string, v?: string, p?: string }} f */
export function metaTV(f) { if (letrero) letrero.cuentaMeta(f); else metaPorDecir = f; }

export function pintarTV() {
  if (!enTV()) return;
  if (sala && sala.compras !== S.compras) {
    // También una edición, una venta o una anulación puede cambiar el año
    // expuesto. Retirar las cifras antiguas incluso con el mando en pausa.
    if (cerrarPaseo) {
      // Reemplazar la página caducada bajo la proyección opaca. Al volver
      // se verá el mirador y no el saldo anterior ni la nueva compra.
      sala.compras = S.compras;
      sala.paginas = paginasSala(R.items,listosTele());
      sala.indice = sala.paginas.findIndex(p=>p.escena==='lago');
      sala.resta = sala.paso;
      pintarLamina();
    } else dejarSala();
  }
  letrero?.pintaLetrero();
}

// ------------------------------------------------------------------------- la tele duerme (campamento 21B, idea 42)
// De 23:00 a 5:00 (hora de El Salvador) la tele se queda en reposo: casi negra, con la hora tenue y la luna de hoy, sin brillo fuerte
// (es una sala). La hora se corre unos píxeles cada 5 minutos para no marcar la pantalla. Despierta sola a las 5:00; un toque o una tecla
// la despiertan un minuto. «La tele duerme de noche: no» (en «Tu cuenta», por dispositivo) la deja despierta toda la noche.
// Mientras duerme la pantalla sigue encendida (`wakeLock`): si se soltara, el aparato apagaría la pantalla y a las 5:00 no podría
// encenderla solo. Casi negro gasta poco. Una compra de noche no la despierta (la montaña se pone al día sin fiesta).
export function fijarTeleDuerme(si) {
  try { if (si) localStorage.removeItem(CLAVE_DUERME); else localStorage.setItem(CLAVE_DUERME, '0'); } catch { /* vale para esta visita */ }
  latir();
}
const DESPIERTA_UN_RATO = 60_000;
let dormida = false, despiertaHasta = 0, fundidoNoche = 0;
/** ¿Está dormida ahora la tele? (La fiesta de una compra de noche no la despierta: datos.js lo mira.) */
export const teleDormida = () => dormida;

/** La luna de hoy, pequeña y tenue: el disco apagado y la parte iluminada (semicírculo y media elipse, como en la escena; sin ids). */
function lunaReposo(fase) {
  const r = 10, k = Math.cos(2 * Math.PI * fase), rx = Math.abs(k) * r, barrido = k > 0 ? 0 : 1;
  const luz = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${barrido} 0 ${-r}Z`;
  return `<svg viewBox="-13 -13 26 26" aria-hidden="true" focusable="false"><circle class="tvn-disco" r="${r}"/><path class="tvn-luz" d="${luz}"${fase > 0.5 ? ' transform="scale(-1 1)"' : ''}/></svg>`;
}
function pintarNoche(h, m) {
  const t = textoReloj(h, m);
  $('tvn-h').textContent = t.hora;
  $('tvn-ap').textContent = t.sufijo;
  const c = corrimientoReloj(h * 60 + m);
  $('tvn-caja').style.translate = `${c.x}px ${c.y}px`;
  const fase = window.libroCielo?.faseLunar?.() ?? 0.5;
  const luna = $('tvn-luna');
  if (luna.dataset.fase !== fase.toFixed(2)) { luna.dataset.fase = fase.toFixed(2); luna.innerHTML = lunaReposo(fase); }
}
function dormir(si) {
  const noche = $('tv-noche');
  if (si === dormida) return;
  clearTimeout(fundidoNoche);
  dormida = si;
  if (si) {
    // Se apaga: la pantalla se funde a negro y, ya a oscuras, la escena deja de dibujarse (no gasta nada mientras duerme).
    noche.hidden = false;
    void noche.offsetWidth;
    noche.classList.add('vis');
    fundidoNoche = setTimeout(() => { raiz.dataset.tvDuerme = '1'; reposarMontana($('montana')); }, sinMovimiento() ? 0 : 2600);
  } else {
    // Despierta: la escena vuelve a dibujarse (con la montaña al día: lo que llegó de noche, sin fiesta) y la noche se funde.
    delete raiz.dataset.tvDuerme;
    noche.classList.remove('vis');
    fundidoNoche = setTimeout(() => { if (!dormida) noche.hidden = true; }, sinMovimiento() ? 0 : 2600);
    if (S.cargado) pintarMontana(false);
    pintarTV();
    cargarRed(); // (60) mientras dormía no se preguntó: al despertar, una consulta (el salto de la noche no toca la campana)
  }
}

// ------------------------------------------------------------------------- el marco de la historia (campamento 21B, idea 32)
// Cada 10 minutos (a las :05, :15, …; `lib.marcoTele`), durante 40 s, la tele enseña a toda la pantalla uno de los dibujos de «Tu historia»
// que ya se ven bien con los datos (`lib.dibujosListos`), con su nombre y su texto, siempre en la voz del libro (es la pantalla de la
// sala). Cuál, por el número de la vuelta: siempre el mismo a la misma hora. Entra y sale con un fundido (sin él con efectos «ninguno»).
// La fiesta de una compra nueva siempre le gana. Los dibujos usan ids `h-…` que la hoja de estilos nombra (`url(#h-…)`): el marco va en la
// escena, antes que «Tu historia» en la página, así que sus definiciones son las que valen mientras se ve; al irse se vacía.
let marcoVuelta = null, fundidoMarco = 0, finMarco = 0, listosFirma = '', listosCache = [], comprasTele;
function listosTele() {
  if (!S.cargado || !R.nCompras) return [];
  const hoy = hoyISO(), firma = `${hoy}:${R.items.length}:${R.items.at(-1)?.id ?? 0}`;
  if (firma !== listosFirma || comprasTele !== S.compras) {
    comprasTele = S.compras;
    listosFirma = firma;
    listosCache = dibujosListos(R.items, hoy);
    marcoVuelta = null;
  }
  return listosCache;
}
// Mando del álbum. Solo se dibuja la página a la vista.
// El reposo y la llegada de una compra conservan la prioridad.
const PASO = 18000;
const duraciones = [10000, PASO, 30000, 60000];
const claveDuracion = 'libro.sala.duracion';
let preferida = PASO;
try {
  const ms = Number(localStorage.getItem(claveDuracion));
  if (duraciones.includes(ms)) preferida = ms;
} catch { /* El álbum funciona también sin guardar preferencias. */ }
let cerrarPaseo;
export const teleEnSilencio = () => dormida || Boolean(cerrarPaseo);
let sala = null, silencioHasta = 0, cierreVisto = '';
function dejarSala() {
  if (!sala) return;
  sala = null;
  cerrarPaseo?.();
  controlesObra(false);
  delete raiz.dataset.sala;
  delete raiz.dataset.salaPausa;
  delete raiz.dataset.salaArte;
  $('tv-mando').hidden = true;
  for (const id of ['tvm-t','tvm-desc','tvm-cuenta']) $(id).textContent = '';
  $('tvm-lienzo').classList.remove('dh-postal');
  delete $('tvm-lienzo').dataset.visible;
  delete $('tvm-lienzo').dataset.panuelo;
  $('tv-marco').querySelector('.tvm-k').textContent = 'De la historia del libro';
  ocultarMarco(true);
}
function salirDelAlbum() {
  dejarSala();
  silencioHasta = Date.now() + 40000;
  mostrarControles();
  $('tv-album').focus({ preventScroll:true });
}
function filaMando() {
  return ['tvm-explorar','tvm-pausa','tvm-paseo','tvm-contraste','tvm-ritmo','tvm-volver'].filter(id=>!$(id).hidden);
}
function ayudaIntro() {
  if (!sala || sala.automatica || sala.pieza != null) return;
  // Intro activa el control enfocado. P siempre pausa o continúa, sin mover el foco.
  const control = document.activeElement || document.body;
  const nombre = { 'tvm-prev':'Anterior', 'tvm-next':'Siguiente', 'tvm-ritmo':'Duración' };
  $('tvm-intro').textContent = nombre[control.id] || (control.closest('#tv-mando button, .tv-salir')
    ? control.textContent.trim() : $('tvm-pausa').textContent);
  const mismaAccion = $('tvm-intro').textContent === $('tvm-pausa').textContent;
  $('tvm-tecla-p').hidden = mismaAccion;
  $('tvm-o').hidden = !mismaAccion;
  const orden = filaMando();
  const i = orden.indexOf(orden.includes(control.id) ? control.id : 'tvm-pausa');
  for (const [salto, grupo, rotulo] of [[-1,'tvm-elegir','tvm-arriba'],[1,'tvm-bajar','tvm-abajo']]) {
    const id = orden[i+salto];
    $(grupo).hidden = !id;
    if (id) $(rotulo).textContent = nombre[id] || $(id).textContent;
  }
}

function indicarPaso() {
  const segundos = sala.paso / 1000;
  const proximo = duraciones[(duraciones.indexOf(sala.paso)+1)%duraciones.length]/1000;
  $('tvm-segundos').textContent = segundos + ' s';
  const boton = $('tvm-ritmo');
  boton.title = `Duración por página · Cambiar a ${proximo} s`;
  boton.setAttribute('aria-label', `${segundos} s por página. Cambiar a ${proximo} segundos`);
  const caja = $('tv-marco');
  caja.style.setProperty('--tvm-ms',`${sala.paso}ms`);
  // La barra es un pseudoelemento. Reiniciarla incluso con el álbum en pausa.
  caja.querySelector('.tvm-tiempo').getAnimations({subtree:true}).forEach(a=>{ a.currentTime=0; });
}

function tomarMando() {
  if (!sala.automatica) return;
  sala.automatica = false;
  raiz.dataset.sala = 'album';
  $('tv-mando').hidden = false;
  sala.paso = preferida;
  sala.fin = Date.now()+sala.paso;
  indicarPaso();
}

function estadoMando() {
  const pausa = sala.pausa;
  raiz.toggleAttribute('data-sala-pausa',pausa);
  $('tvm-tecla-p').textContent = $('tvm-pausa').textContent = pausa ? 'Continuar' : 'Pausa';
  ayudaIntro();
  $('tvm-cuenta').textContent = `${sala.indice+1} / ${sala.paginas.length}`;
}
function rotularObra(obra) {
  const lienzo = $('tvm-lienzo');
  if (obra && obra.tipo !== 'lago') {
    lienzo.setAttribute('role','img');
    lienzo.setAttribute('aria-label',obra.desc);
    $('tvm-desc').textContent = leyendaDeSala(obra);
  } else {
    lienzo.removeAttribute('role');
    lienzo.removeAttribute('aria-label');
    if (obra) $('tvm-desc').textContent = obra.desc;
  }
}
function pintarLamina() {
  const { indice, paginas } = sala;
  const base = paginas[indice], lienzo = $('tvm-lienzo');
  const pagina = base.escena ? escenaDeSala(base.escena) : base;
  sala.dia = window.libroCielo.dia();
  const caja = $('tv-marco');
  const ilustrada = !pagina.vh;
  raiz.toggleAttribute('data-sala-arte',ilustrada);
  lienzo.classList.toggle('dh-postal',ilustrada);
  lienzo.toggleAttribute('data-visible',ilustrada);
  lienzo.dataset.vh = pagina.vh || 'postal';
  sala.obra = null;
  sala.pieza = null;
  if (ilustrada) {
    const { quien,color } = preferenciaCronista();
    lienzo.dataset.panuelo = color;
    if (pagina.franja) sala.obra = lucesDeSala(pagina,sala.dia);
    lienzo.innerHTML = sala.obra?.svg ?? laminaSala(pagina,quien);
    rotularObra(null);
    $('tvm-desc').textContent = pagina.texto;
  } else {
    const d = dibujoDe(pagina.vh,null,{ libro:true,anio:null,tele:true });
    sala.obra = d;
    colgarObra(lienzo,d);
    rotularObra(d);
  }
  controlesObra(false);
  caja.querySelector('.tvm-k').textContent = pagina.rotulo || (pagina.kiosco ? 'La plaza del valle' : pagina.vh ? 'Historia del libro' : 'Álbum del valle');
  $('tvm-t').textContent = pagina.nombre;
  $('tv-mando').hidden = sala.automatica;
  caja.hidden = false;
  caja.classList.add('vis');
  estadoMando();
  indicarPaso();
}
// Se lee al abrir la sala, sin cambiar el tema general ni los colores de la obra.
const contrasteSala = 'libro.sala.contraste';
function aplicarContraste(alto) {
  raiz.toggleAttribute('data-sala-contraste',alto);
  $('tvm-contraste').setAttribute('aria-pressed',String(alto));
}
$('tvm-contraste').addEventListener('click',()=>{
  const alto=!raiz.hasAttribute('data-sala-contraste');
  aplicarContraste(alto);
  try { localStorage.setItem(contrasteSala,alto?'1':'0'); } catch { /* solo esta sesión */ }
});
function abrirSala(sentido,automatica=false) {
  if (dormida || hayFiesta() || !enTV() || ritualEnCurso) return;
  if (sala || !S.cargado) return;
  const paginas = paginasSala(R.items,listosTele());
  const activa = $('tv-marco').hidden ? -1 : paginas.findIndex(a=>a.vh===$('tvm-lienzo').dataset.vh);
  ocultarMarco(true);
  const indice = automatica ? paginas.length-1 : activa<0 ? (sentido<0 ? paginas.length-1 : 0) :
    (activa + sentido + paginas.length) % paginas.length;
  const paso = automatica ? PASO : preferida;
  sala = { paginas, indice, automatica, compras:S.compras, paso, pausa:false, resta:paso, fin:Date.now()+paso };
  raiz.dataset.sala = automatica ? 'plaza' : 'album';
  let alto=raiz.dataset.contraste==='alto';
  try {
    const guardado=localStorage.getItem(contrasteSala);
    if(guardado!==null) alto=guardado==='1';
  } catch { alto ||= raiz.hasAttribute('data-sala-contraste'); }
  aplicarContraste(alto);
  pintarLamina();
  if (!automatica) $('tvm-pausa').focus({ preventScroll:true });
  programarPaso();
}
function programarPaso() {
  clearTimeout(finMarco);
  if (!sala || sala.pausa || document.hidden) return;
  finMarco = setTimeout(()=>{
    if (sala?.automatica) dejarSala();
    else if (sala) avanzar(1);
  },Math.max(0,sala.fin-Date.now()));
}
function avanzar(sentido) {
  if (!sala) { abrirSala(sentido); return; }
  tomarMando();
  const enExplorar = document.activeElement === $('tvm-explorar');
  sala.indice = (sala.indice+sentido+sala.paginas.length)%sala.paginas.length;
  sala.resta = sala.paso;
  sala.fin = Date.now()+sala.paso;
  pintarLamina();
  if (enExplorar && $('tvm-explorar').hidden) $('tvm-pausa').focus({preventScroll:true});
  programarPaso();
}
function pausarSala() {
  if (!sala) abrirSala(0);
  if (!sala) return;
  tomarMando();
  sala.pausa = !sala.pausa;
  if (sala.pausa) sala.resta = Math.max(0,sala.fin-Date.now());
  else sala.fin = Date.now()+sala.resta;
  estadoMando();
  programarPaso();
}
// 140 · En las obras del álbum, ↑ da el foco a Explorar. Intro en
// Pausa sigue funcionando igual. Al salir se conserva la pausa anterior.
function recorrerObra(paso) {
  const obra = sala?.obra;
  if (!obra || sala.pieza == null) return;
  const n = obra.lista.length;
  sala.pieza = (sala.pieza + paso + n) % n;
  const i = sala.pieza;
  colgarObra($('tvm-lienzo'),obra,i);
  if (obra.tipo==='partitura') {
    const p = recortePauta(obra.fig,i);
    const hoja = $('tvm-lienzo').firstElementChild;
    encuadrarPauta(hoja,p);
    hoja.classList.add('pauta');
    $('tv-marco').querySelector('.tvm-k').textContent = `Pauta ${p.j+1} de ${p.n}`;
  }
  if (obra.tipo==='lago') {
    $('tv-marco').querySelector('.tvm-k').textContent = 'Luces del lago';
    $('tvm-t').textContent = obra.lista[i].nombre;
    $('tvm-desc').textContent = obra.lista[i].texto;
  } else $('tvm-desc').textContent = detalleDe(obra,i,true);
  $('tvm-cuenta').textContent = `${i+1} / ${n}`;
}

function controlesObra(dentro) {
  const marco = $('tv-marco');
  if (dentro && sala.obra.tipo==='partitura') {
    marco.insertAdjacentHTML('beforeend','<div class="tvm-oso" aria-hidden="true">'+osoGaleria('partitura')+'</div>');
  } else {
    if (marco.querySelector('.tvm-oso')) marco.querySelector('.tvm-k').textContent = 'Historia del libro';
    marco.querySelector('.tvm-oso')?.remove();
  }
  if (dentro) rotularObra(null);
  raiz.toggleAttribute('data-sala-pieza',dentro);
  $('tvm-explorar').textContent = sala?.obra?.tipo==='lago' ? 'Cambiar luz' : 'Explorar';
  $('tvm-explorar').hidden = dentro || !sala?.obra?.lista.length;
  $('tvm-ritmo').hidden = $('tvm-pausa').hidden = $('tvm-paseo').hidden = $('tvm-contraste').hidden = dentro;
  $('tvm-volver').textContent = dentro ? 'Álbum' : 'Valle';
  $('tvm-volver').setAttribute('aria-keyshortcuts',dentro ? 'Escape' : 'V');
  $('tvm-prev').setAttribute('aria-label', dentro ? 'Elemento anterior' : 'Página anterior');
  $('tvm-next').setAttribute('aria-label', dentro ? 'Elemento siguiente' : 'Página siguiente');
  $('tvm-ayuda').hidden = dentro;
  $('tvm-ayuda-obra').hidden = !dentro;
}
function explorarSala() {
  if (!sala?.obra?.lista.length || sala.pieza != null || raiz.hasAttribute('data-discreto')) return;
  sala.continuar = !sala.pausa;
  if (!sala.pausa) pausarSala();
  sala.pieza = sala.obra.inicio ?? sala.obra.lista.length-1;
  controlesObra(true);
  recorrerObra(0);
  $('tvm-volver').focus({preventScroll:true});
}
function retrocederSala() {
  if (sala?.pieza == null) { salirDelAlbum(); return; }
  sala.pieza = null;
  controlesObra(false);
  if (sala.obra.origen) {
    $('tvm-t').textContent = sala.obra.origen.nombre;
    $('tv-marco').querySelector('.tvm-k').textContent = sala.obra.origen.rotulo;
  }
  colgarObra($('tvm-lienzo'),sala.obra);
  rotularObra(sala.obra);
  if (sala.continuar) pausarSala(); else estadoMando();
  $('tvm-explorar').focus({preventScroll:true});
}
function moverMando(paso) {
  if (sala?.pieza != null) recorrerObra(paso);
  else avanzar(paso);
}
function mando(e) {
  if (!enTV() || dormida || raiz.hasAttribute('data-discreto') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (sala && !cerrarPaseo && sala.pieza == null && ['p','P'].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) pausarSala();
    return;
  }
  if (sala && !cerrarPaseo && ['v','V'].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) salirDelAlbum();
    return;
  }
  // (809) La tele está en otro día: ← al de antes, → al de después, y con la tecla de salir se vuelve a hoy.
  const otroDia={ ArrowLeft:-1,ArrowRight:1,Escape:0,BrowserBack:0,GoBack:0 }[e.key];
  if (!sala && raiz.dataset.tvVuela==='recuerdo' && (otroDia !== undefined || e.key==='Enter' && !e.target.closest?.('button,a'))) {
    e.preventDefault();
    if (!e.repeat && otroDia !== undefined) tele.pasa?.(otroDia);
    return;
  }
  if (['Escape','BrowserBack','GoBack'].includes(e.key) && sala) {
    e.preventDefault();
    if (!e.repeat) retrocederSala();
    return;
  }
  if (sala && !sala.automatica && sala.pieza == null && ['ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    const orden=filaMando();
    const actual=orden.indexOf(e.target.id);
    const i=actual<0?orden.indexOf('tvm-pausa'):actual;
    $(orden[Math.max(0,Math.min(orden.length-1,i+(e.key==='ArrowUp'?-1:1)))]).focus({preventScroll:true});
    return;
  }
  if (e.key==='Enter' && e.target.closest?.('button,a,input,select,textarea')) return;
  if (!['ArrowRight','ArrowLeft','Enter'].includes(e.key)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (e.key==='Enter') {
    if (sala?.pieza != null) retrocederSala();
    else pausarSala();
  } else {
    moverMando(e.key==='ArrowRight' ? 1 : -1);
    if (sala && sala.pieza == null) $('tvm-pausa').focus({ preventScroll:true });
  }
}
document.addEventListener('keydown',mando);
$('tvm-prev').addEventListener('click',()=>moverMando(-1));
$('tvm-next').addEventListener('click',()=>moverMando(1));
$('tvm-pausa').addEventListener('click',pausarSala);
document.addEventListener('focusin',ayudaIntro);
document.addEventListener('focusout',ayudaIntro);
$('tvm-ritmo').addEventListener('click',()=>{
  if (!sala || sala.pieza != null || sala.automatica || cerrarPaseo) return;
  preferida = duraciones[(duraciones.indexOf(sala.paso)+1)%duraciones.length];
  try { localStorage.setItem(claveDuracion,String(preferida)); } catch { /* solo esta sesión */ }
  sala.paso = sala.resta = preferida;
  sala.fin = Date.now()+sala.paso;
  indicarPaso();
  programarPaso();
});
$('tvm-explorar').addEventListener('click',explorarSala);
$('tvm-volver').addEventListener('click',retrocederSala);
// El paseo toma prestado el mando del álbum. Su único avance automático
// sustituye al del álbum hasta que se cierra la proyección.
$('tvm-paseo').addEventListener('click',async()=>{
  const boton=$('tvm-paseo');
  if (!sala || sala.pieza!=null || cerrarPaseo || boton.hasAttribute('aria-busy')) return;
  const origen=sala, continuar=!sala.pausa;
  if (continuar) pausarSala();
  const volver=()=>{
    cerrarPaseo=undefined;
    if (sala!==origen || sala.pieza!=null) return;
    if (continuar && sala.pausa) pausarSala();
    boton.focus({preventScroll:true});
  };
  boton.setAttribute('aria-busy','true');
  const url=new URL('./viaje-tv.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  try {
    const { pasear }=await import(url.href);
    if (sala!==origen || !sala.pausa || sala.pieza!=null || document.hidden) { volver(); return; }
    cerrarPaseo=pasear($('montana').hasAttribute('data-incursion'),volver);
    if (!cerrarPaseo) volver();
    boton.textContent='Paseo';
  } catch {
    volver();
    boton.textContent='Reintentar paseo';
  } finally { boton.removeAttribute('aria-busy'); }
});
new MutationObserver(()=>{
  if (sala && raiz.hasAttribute('data-discreto')) dejarSala();
}).observe(raiz,{attributes:true,attributeFilter:['data-discreto']});
$('tv-album').addEventListener('click',()=>abrirSala(0));
document.addEventListener('visibilitychange',()=>{
  if (!sala || sala.pausa) return;
  if (document.hidden) {
    sala.resta=Math.max(0,sala.fin-Date.now());
    clearTimeout(finMarco);
  } else {
    sala.fin=Date.now()+sala.resta;
    programarPaso();
  }
});

function mostrarMarco(m) {
  const caja = $('tv-marco');
  clearTimeout(finMarco);
  finMarco = setTimeout(() => latir(), m.faltaMs + 50); // se va a su hora (el pulso es cada 5 s)
  if (marcoVuelta === m.vuelta) return;
  marcoVuelta = m.vuelta;
  const d = dibujoDe(m.dibujo.vh, null, { libro: true, anio: null, tele:true });
  // La primera descarga de la cámara o el río se hace con el valle a la vista.
  // Al llegar se vuelve a consultar el reloj y el libro, sin guardar la obra.
  if (d.preparar) {
    d.preparar().then(() => {
      if (marcoVuelta !== m.vuelta) return;
      marcoVuelta = null;
      latir();
    }, () => { /* Si falla, el valle sigue en pantalla durante este turno. */ });
    return;
  }
  clearTimeout(fundidoMarco);
  const lienzo = $('tvm-lienzo');
  colgarObra(lienzo,d);
  lienzo.dataset.vh = m.dibujo.vh;
  $('tvm-t').textContent = m.dibujo.nombre;
  rotularObra(d);
  caja.style.setProperty('--tvm-ms', `${Math.max(1000, Math.round(m.faltaMs))}ms`); // la rayita del tiempo dura lo que le queda
  caja.hidden = false;
  void caja.offsetWidth;
  caja.classList.add('vis');
}
function ocultarMarco(ya = false) {
  const caja = $('tv-marco');
  clearTimeout(finMarco);
  marcoVuelta = null; // también cancela una obra que aún se está preparando
  if (caja.hidden) return;
  caja.classList.remove('vis');
  clearTimeout(fundidoMarco);
  const quitar = () => { caja.hidden = true; rotularObra(null); $('tvm-lienzo').textContent = ''; }; // vacío: sus ids h-… no se quedan en la página
  if (ya || sinMovimiento()) quitar(); else fundidoMarco = setTimeout(quitar, 1300);
}

// ------------------------------------------------------------------------- la deriva contra el quemado (campamento D)
// El saldo se corre hasta 12 px, un sitio cada 10 minutos (`lib.derivaTele`, a mitad del marco de la historia; styles.css: `--tv-dx`, `--tv-dy`). Con el valle en 3D nada lo tapa y va seguido (`derivaSeguida`).
let deriva = '';
function derivar(ahoraMs) {
  const k = Math.min(1, innerWidth / 1280), [dx, dy] = (tele.turno ? derivaSeguida : derivaTele)(ahoraMs).map((x) => Math.round(x * k * 10) / 10), clave = `${dx},${dy}`;
  if (clave === deriva) return;
  deriva = clave;
  raiz.style.setProperty('--tv-dx', `${dx}px`);
  raiz.style.setProperty('--tv-dy', `${dy}px`);
}

// ------------------------------------------------------------------------- el pulso de la tele (cada 5 s, solo en la tele)
let pulso = 0;
/** Mira la hora y decide qué enseña la tele (escena, marco o reposo). `ahoraMs` se puede pasar para probar. */
export function latir(ahoraMs = Date.now()) {
  if (!enTV() || document.visibilityState !== 'visible') return;
  derivar(ahoraMs);
  letrero?.pintaLetrero(ahoraMs);
  const { h, m } = horaReloj(ahoraMs);
  if (despiertaHasta && ahoraMs >= despiertaHasta) despiertaHasta = 0; // el rato despierta ya pasó
  const compra = hayFiesta() || letrero?.compraReciente(); // mientras se lee la compra, el marco espera a su próxima vuelta
  const estado = modoTele({ hora: h + m / 60, ahoraMs, duerme: teleDuermeActiva(), despiertaHasta, fiesta: compra, ritual: ritualEnCurso, listos: listosTele() });
  dormir(estado.modo === 'duerme');
  if (dormida || hayFiesta() || ritualEnCurso) dejarSala();
  if (dormida) pintarNoche(h, m);
  if (sala) {
    if (!sala.pausa && sala.paginas[sala.indice].escena && sala.dia !== window.libroCielo.dia()) pintarLamina();
    return;
  }
  // (802) Con el valle en 3D, el turno se cuenta sin salir de él; el cuadro es de donde no lo hay.
  if (estado.modo === 'marco' && ahoraMs >= silencioHasta) { if (tele.turno?.(estado.marco)) ocultarMarco(); else mostrarMarco(estado.marco); }
  else if (S.cargado && h === 18 && m === 1 && !tele.turno && !ritualEnCurso && !compra && // con el 3D, el álbum se abre a mano: solo, taparía el valle
           cierreVisto !== hoyISO() && ahoraMs >= silencioHasta) {
    cierreVisto = hoyISO();
    abrirSala(0, true);
  } else ocultarMarco();
}
/** Un toque o una tecla con la tele dormida la despiertan un minuto (mover el ratón no: un gato o un ratón que tiembla la encenderían). */
function despertarUnRato() {
  if (!enTV() || !dormida) return;
  despiertaHasta = Date.now() + DESPIERTA_UN_RATO;
  latir();
}

/** Los controles (salir) se ven unos segundos cuando alguien toca, mueve el ratón o usa el teclado. */
function mostrarControles() {
  raiz.dataset.tvActivo = '1';
  clearTimeout(reposo);
  reposo = setTimeout(() => { delete raiz.dataset.tvActivo; }, 4000);
}
async function mantenerDespierta() {
  try { bloqueo = await navigator.wakeLock?.request('screen'); } catch { /* sin soporte o sin permiso: la pantalla seguirá su ajuste */ }
}
/** (681) ¿Está la cámara con «Tú» por una compra? */
const hayFiesta = () => raiz.hasAttribute('data-tv-vuela');
/** (680) Lo que se lee en la tele y dónde (tv-letrero.js). Se baja al entrar en ella. @type {typeof import('./tv-letrero.js') | null} */
let letrero = null;
/** Una meta que llegó antes que él. @type {Parameters<typeof metaTV>[0] | null} */
let metaPorDecir = null;
function pideLetrero() {
  const url = new URL('./tv-letrero.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).then((m) => { letrero = m; if (enTV()) { m.abreLetrero(); if (metaPorDecir) m.cuentaMeta(metaPorDecir); } metaPorDecir = null; }, () => { /* sigue el saldo; al volver a entrar se pide otra vez */ });
}
/** Lo que corre solo mientras se ve la tele: el pulso del reloj, la pantalla despierta y la primera colocación. */
function arrancar() {
  pideLetrero();
  if (!pulso) pulso = setInterval(latir, 5000);
  latir();
  mantenerDespierta();
}
// El cambio de tamaño y el paso de WebGL a SVG no siempre ocurren
// juntos. La luz de la portada cubre el relevo hasta que hay un plano
// de estas dimensiones. Las cifras y los botones siguen disponibles.
let apertura, limiteApertura, cuadroApertura, vigiaApertura;
function quitarApertura() {
  clearTimeout(limiteApertura);
  cancelAnimationFrame(cuadroApertura);
  cuadroApertura = 0;
  vigiaApertura?.disconnect();
  apertura?.remove();
  apertura = null;
}
function prepararTele() {
  quitarApertura();
  // (495) Con el valle en 3D no hay relevo que tapar: su lienzo, o su foto mientras llega, ya está puesto.
  if (raiz.hasAttribute('data-tresd') || raiz.hasAttribute('data-espera3d')) return;
  apertura = document.createElement('div');
  apertura.className = 'tv-apertura';
  apertura.innerHTML = '<svg viewBox="-300 0 600 360" focusable="false"><use href="#alb-valle"/></svg>';
  apertura.setAttribute('aria-hidden','true');
  $('montana').after(apertura);
  limiteApertura = setTimeout(quitarApertura,2500);
  vigiaApertura = new MutationObserver(revelarTele);
  vigiaApertura.observe($('montana'), { childList: true });
  revelarTele();
}
function revelarTele() {
  if (cuadroApertura || !apertura) return;
  cuadroApertura = requestAnimationFrame(()=>{
    const host = $('montana');
    const plano = host.querySelector(':scope > svg[role="img"]')?.viewBox.baseVal;
    if (!plano || plano.width !== host.clientWidth || Math.abs(plano.height - host.clientHeight)>2) {
      cuadroApertura = 0;
      return;
    }
    if (sinMovimiento() || !apertura.animate) { quitarApertura(); return; }
    const fondo = apertura;
    const listo = fondo.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'both'});
    listo.onfinish = () => { if (fondo === apertura) quitarApertura(); };
  });
}
let focoAntesTV;
export async function entrarTV({ pantallaCompleta = true } = {}) {
  if (raiz.hasAttribute('data-discreto') || enTV()) return;
  focoAntesTV = document.activeElement;
  prepararTele();
  raiz.dataset.tv = '1';
  document.dispatchEvent(new CustomEvent('libro:tv')); // en la tele no hay Diario a la vista: si se estaba leyendo, se calla
  if (location.hash !== '#tv') history.replaceState(null, '', `${location.pathname}${location.search}#tv`);
  window.scrollTo(0, 0);
  pintarTV();
  mostrarControles();
  if (pantallaCompleta) { try { await raiz.requestFullscreen?.(); } catch { /* el navegador no la deja: queda en la ventana */ } }
  if (enTV()) arrancar();
}
/** (809) «Ver la historia completa»: la tele, y en cuanto el valle está en pie, todos los recuerdos seguidos. */
export async function historiaEnTele() {
  await entrarTV();
  const espera = (/** @type {number} */ n) => { if (n && enTV() && !tele.historia?.()) setTimeout(espera, 400, n - 1); };
  espera(60);
}
export function salirTV({ mantenerPantalla = false } = {}) {
  quitarApertura();
  letrero?.cierraLetrero();
  dejarSala();
  comprasTele = undefined;
  listosCache = [];
  silencioHasta = 0;
  ocultarMarco(true);
  delete raiz.dataset.tv;
  delete raiz.dataset.tvActivo;
  clearInterval(pulso); pulso = 0;
  clearTimeout(fundidoNoche); dormida = false; despiertaHasta = 0;
  delete raiz.dataset.tvDuerme;
  deriva = ''; raiz.style.removeProperty('--tv-dx'); raiz.style.removeProperty('--tv-dy');
  $('tv-noche').classList.remove('vis'); $('tv-noche').hidden = true;
  if (location.hash === '#tv') history.replaceState(null, '', `${location.pathname}${location.search}`);
  if (!mantenerPantalla && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  try { bloqueo?.release(); } catch { /* ya liberado */ }
  bloqueo = null;
  if (!mantenerPantalla && !raiz.hasAttribute('data-discreto')) {
    const volver = focoAntesTV !== document.body && focoAntesTV?.getClientRects().length ? focoAntesTV : $('cuenta-btn');
    volver.focus({ preventScroll: true });
  }
  focoAntesTV = null;
}

// --------------------------------------------------- el atardecer acelerado (campamento 15B, idea 60)
// A las 18:00 de El Salvador la tele hace un atardecer de 20 segundos como ritual de cierre del día: el cielo pasa de la tarde a la noche
// y vuelve a la hora real. Una vez por día; solo en modo pantalla grande, con efectos «todos» o «esenciales» y sin forzar la hora a mano.
const CLAVE_RITUAL = 'libro.tv.atardecer';
const DURACION_RITUAL = 20_000;
let ritualEnCurso = false;
/** Corre el atardecer acelerado: de las 17:00 a las 19:30 en 17 s y de vuelta a la hora real en 3 s (a unos 12 cuadros por segundo). */
export function atardecerAcelerado() {
  const cielo = window.libroCielo;
  if (!cielo || ritualEnCurso) return false;
  ritualEnCurso = true;
  const real = cielo.hora();
  const t0 = performance.now();
  const paso = () => {
    const t = performance.now() - t0;
    if (!enTV() || t >= DURACION_RITUAL) { cielo.fijarHora(null); ritualEnCurso = false; return; }
    const ida = Math.min(1, t / 17_000);
    const vuelta = t > 17_000 ? (t - 17_000) / 3_000 : 0;
    const base = 17 + 2.5 * (ida < 1 ? ida * ida * (3 - 2 * ida) : 1); // 17:00 → 19:30, con arranque y frenado suaves
    cielo.fijarHora(base + (real - base) * (vuelta * vuelta * (3 - 2 * vuelta)));
    setTimeout(paso, 80);
  };
  paso();
  return true;
}
function vigilarAtardecer() {
  if (!enTV() || ritualEnCurso || cerrarPaseo || document.visibilityState !== 'visible') return;
  const nivel = raiz.dataset.efectos;
  if (nivel === 'ninguno') return;
  const h = window.libroCielo?.hora();
  let hoy = null;
  try { hoy = localStorage.getItem(CLAVE_RITUAL); } catch { /* sin almacenamiento */ }
  const dia = window.libroCielo?.dia();
  if (h >= 18 && h < 18.05 && hoy !== dia) {
    if (tele.atardece && !tele.atardece()) return; // (816) con el valle en 3D, desde la portada: si la cámara anda de paseo, se vuelve a mirar en un rato
    try { localStorage.setItem(CLAVE_RITUAL, dia); } catch { /* vale esta vez */ }
    if (!tele.atardece) atardecerAcelerado();
  }
}
setInterval(vigilarAtardecer, 20_000);

function estadoPantalla() {
  const completa=Boolean(document.fullscreenElement);
  const salir=$('tv-salir');
  salir.setAttribute('aria-label',completa?'Salir de TV y de pantalla completa':'Salir de TV');
  salir.querySelector('span').textContent=completa?' de pantalla completa':' de TV';
  if (enTV()) mostrarControles();
}
document.addEventListener('fullscreenchange',estadoPantalla);
estadoPantalla();
$('tv-visitas').addEventListener('click',e=>{
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  salirTV({mantenerPantalla:true});
  abrirVisitas();
});
$('tv-salir').addEventListener('click', () => salirTV());
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, () => enTV() && !(ev === 'keydown' && raiz.dataset.tvVuela === 'recuerdo') && mostrarControles(), { passive: true }); // (809) con las flechas, en un recuerdo no sale nada
for (const ev of ['pointerdown', 'keydown', 'touchstart']) document.addEventListener(ev, despertarUnRato, { passive: true });
document.addEventListener('keydown', (e) => { if (!e.defaultPrevented && e.key === 'Escape' && enTV() && !document.fullscreenElement) salirTV(); });
document.addEventListener('visibilitychange', () => { if (enTV() && document.visibilityState === 'visible') { mantenerDespierta(); latir(); } });
window.addEventListener('hashchange', () => { if (location.hash === '#tv' && !enTV()) entrarTV({ pantallaCompleta: false }); else if (location.hash !== '#tv' && enTV()) salirTV(); });
// Abrir la dirección con #tv entra directo (sin pantalla completa: el navegador la pide siempre tras un toque). efectos.js ya dejó
// `data-tv` antes de pintar (sin un instante de la página normal); aquí arranca lo que corre en la tele.
if (location.hash === '#tv') { raiz.dataset.tv = '1'; prepararTele(); arrancar(); }
