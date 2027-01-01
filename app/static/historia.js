import { archivarSellos, fechasDeMes, tituloMes, aniosTronco, bosqueDelAnio, refugiosPorAnio, compacto, datosCertificado, diasDeCompra, entero, nombreHito, nombreSemana, firmasDe, textoFirmantes, estrellasConstelacion, fechaCorta, fechaHablada, fechaLarga, figurasPartitura, figurasTodos, historia, hoyISO, medallas, mantaPrimerAnio, objetoDeHoy, partitura, piedrasTorre, primerAnio, satsEn, sellos, sellosSemana, semanasManta, textoAnioPartitura, textoCertificado, textoConstelacion, textoEstrato, textoEstrella, textoFigura, textoManta, textoMantaPrimer, textoPartitura, textoPasaporte, textoPiedra, textoSello, textoSubida, textoSelloSemana, textoSemanaManta, textoTodos, textoTorre, sumarDias } from './lib.js';
import {enfocarHilo,indiceDelGrupo,prepararHilos} from './hilos.js';
import {disponerViaje,encenderMes,moverCorte,pintarComparacion,pintarMes,viajeDe} from './viajes.js';
import { cantoSuelto, colocarCantos, marcaPiedra } from './arte-piedras.js';
import { encuadrarPauta, recortePauta, emblemaHistoria, osoGaleria, posicionesCielo, constelacion, manta, mantaPrimer, partitura as dibujarPartitura, torre } from './arte-historia.js';
import { cargarCompras } from './datos.js';
import { primeraPagina } from './arte-archivo.js';
import { abrirHoja } from './hoja.js';
import { abeto, panoramaBosque, postal, retratoCronista } from './arte-postal.js';
import { cuatroEstaciones, dosBosques } from './postal-llegada.js';
import { valleDeFecha } from './fondos.js';
import { abrirCarta } from './capsulas.js';
import { abrirAnuario, elegirCronista, preferenciaCronista } from './anuario.js';
import { certificado, lacre, selloSemana } from './arte-sellos.js';
import { tocarPasos } from './sonido.js';
import { ico, medalla } from './iconos.js';
import { pintarTaller } from './vitrina.js';
import { osito } from './ositos.js';
import { foto } from './foto.js';
import { cumpleDeHoy, pintarTitulo } from './pintar.js';
import { $, R, S, esAdmin, reducido, rutaCercana, traer, vozLibro } from './estado.js';
import { album as lugaresVisitados } from './orilla.js';
import { fotoParada, lugarDeParada } from './arte-paradas.js';
import { avisar } from './avisar.js';
import { abrirPelicula, hayPelicula } from './pelicula.js';
import { abrirComprobante } from './comprobante.js';
import { verComprasEntre } from './lista.js';
import './almanaque.js';
import { prepararIncursion } from './incursion.js';
import { planoDeOrillas } from './montana.js';
import { irAPestana } from './pestanas.js';
import { alIrse } from './ventanas.js';

// «Tu historia» (ideas 37 y 38): en «Tu cuenta», las medallas de constancia y la línea de tiempo de cómo llegaste hasta aquí.
// Todo sale de datos que ya existen (ver `lib.historia` y `lib.medallas`). El texto de las compras (notas) entra con `textContent`.
const nodo = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };

const CLAVE_VISTA = 'libro.historia.vista';
// 'linea' es la sala sin ningún cuadro abierto (504); el nombre viene de cuando la línea del tiempo era una de las vistas.
const VISTAS = ['linea', 'tronco', 'constelacion', 'torre', 'manta', 'estratos', 'partitura'];
let vista = (() => { try { const v = localStorage.getItem(CLAVE_VISTA); return VISTAS.includes(v) ? v : 'linea'; } catch { return 'linea'; } })();
let seleccion = null; // índice de la pieza que se está leyendo
let datos = null; // lo que se dibujó, para leer una pieza al tocarla o recorrerla con el teclado
let anioPartitura = null; // el año de la partitura que se ve (null = el último; 'todos' = todos los años, campamento 58)
let pararMusica = null; // detiene la partitura que está sonando
const parar = () => { pararMusica?.(); pararMusica = null; };

/**
 * El dibujo de una vista, con su texto (lo usan el selector y la portada del dibujo de hoy). `tipo` y `lista` sirven para leer una
 * pieza al tocarla o recorrerla con el teclado. Se conservan las claves locales de las pestañas de Cámara y Río.
 * (Campamento 21B) La tele lo usa para su marco: pide la voz del libro y el último año de la partitura, sin mirar lo elegido aquí.
 * (Campamentos 57 y 58) La partitura dibuja figuras (`lib.figurasPartitura`: por días hasta 60 notas, si no por semanas; con
 * `anio: 'todos'`, `lib.figurasTodos`): `lista` son esas figuras, las que se tocan, se leen y suenan.
 */
export function dibujoDe(vh, sel = null, { libro = vozLibro(), anio = anioPartitura, tejido, galeria=false, tele=false } = {}) {
  const hoy = hoyISO(), items = R.items, lb = libro;
  // Al recorrer la misma obra solo cambia la marca de selección. Conservar
  // sus agrupaciones hasta cambiar de vista, de año o de libro.
  const obra = (base, dibujar) => ({...base, dibujar, get svg() { return dibujar(sel); }});
  if (vh === 'tronco'||vh === 'estratos') {
    return viajeDe(vh,items,hoy,{tele,galeria});
  }
  if (vh === 'constelacion') {
    const e=estrellasConstelacion(items,12);
    const puntos=posicionesCielo(e);
    return obra({tipo:vh,lista:e,puntos,desc:textoConstelacion(e,lb)},sel=>constelacion(e,{sel,puntos}));
  }
  if (vh === 'partitura') {
    const as = partitura(items);
    if (anio === 'todos' && as.length > 1) {
      const fig = figurasTodos(as);
      return obra({ tipo: vh, lista: fig.figuras, anios: as, anio: null, todos: true, fig, desc: textoPartitura(as, lb) }, sel => dibujarPartitura(fig, { sel }));
    }
    const y = as.find((x) => x.anio === anio) ?? as.at(-1);
    const fig = figurasPartitura(y);
    return obra({ tipo: vh, lista: fig.figuras, anios: as, anio: y, todos: false, fig, desc: textoPartitura(as, lb) }, sel => y ? dibujarPartitura(fig, { sel, detalleSemanal: galeria }) : '');
  }
  if (vh === 'manta') {
    if (primerAnio(items, hoy)) { const m = mantaPrimerAnio(items, hoy, tejido); return obra({ tipo: 'manta', cols: m.cols, lista: m.celdas, desc: textoMantaPrimer(m, lb) }, sel => mantaPrimer(m, { sel })); }
    const m = tejido ?? semanasManta(items, hoy);
    return obra({ tipo: 'manta', cols: 52, lista: m.celdas, desc: textoManta(m, lb) }, sel => manta(m, { sel }));
  }
  const p = piedrasTorre(items), sitios=colocarCantos(p);
  return obra({ tipo: 'torre', lista: p, sitios, desc: textoTorre(p, lb) }, sel => torre(p, { sel, sitios, galeria, tele }));
}

// La obra del día, la galería y el álbum usan la misma entrada. Los dos
// paisajes se descargan al verlos. Las otras piezas ya tienen su SVG.
export function colgarObra(caja,d,i=null) {
  if (d.montar) { d.montar(caja,i); return; }
  const svg=i==null?d.svg:d.dibujar(i);
  caja.innerHTML=caja.id==='dh-hoy-lienzo'
    ? svg.replaceAll('id="h-','id="hoy-h-').replaceAll('url(#h-','url(#hoy-h-').replaceAll('href="#h-','href="#hoy-h-')
    : svg;
}

// 137 · El índice marca la posición cronológica, no la altitud o el
// precio. El mismo índice gobierna el dibujo, la ficha y la música.
function prepararGaleria() {
  if ($('dh-vistas').querySelector('.dh-emblema')) return;
  for (const b of $('dh-vistas').children) b.insertAdjacentHTML('afterbegin',emblemaHistoria(b.dataset.vh));
  for (const h of $('dh-v-linea').querySelectorAll('[data-emblema]')) h.insertAdjacentHTML('afterbegin', emblemaHistoria(h.dataset.emblema));
}

function rotulosGaleria(d) {
  switch (d.tipo) {
    case 'camara': return ['La cámara del tiempo', 'La misma montaña en dos fechas: el sendero se enciende hasta donde llegaba el saldo.', 'Mes', 'meses'];
    case 'rio': return ['El viaje del río', 'Cada farol es un mes: brilla más cuanto más se compró. La canoa está en el que eliges.', 'Mes', 'meses'];
    case 'constelacion': return ['El cielo del valle', d.lista[0]?.semanal ? 'Una estrella por semana. Elige un mes para unirlas.' : 'Una estrella por compra. Elige un mes para unirlas.', 'Estrella', 'estrellas'];
    case 'torre': {
      const guia=d.lista.length===1?'Aquí empieza la torre del río.':'Las primeras compras forman la base y las últimas, la cima.';
      return ['Piedra a piedra', guia+(d.lista.some(p=>p.extra)?' Las vetas doradas señalan las extras.':''), 'Piedra', 'piedras'];
    }
    case 'manta': return ['Semanas de añil', 'El hilo dorado une las rachas. Las rayas marcan pausas.', 'Semana', 'semanas'];
    default: {
      const titulo = d.todos ? 'La melodía del valle' : d.anio ? `El sonido de ${d.anio.anio}` : 'Partitura';
      const grupo = d.todos ? ['Mes','meses'] : d.fig.modo === 'semana' ? ['Semana','semanas'] : ['Nota','notas'];
      return [titulo, 'Cuanto más alto el precio de BTC, más aguda la nota.', ...grupo];
    }
  }
}

// 359 · Un dato y la clave del dibujo pueden leerse desde el sofá.
// La descripción completa sigue en el nombre accesible de la lámina.
export function leyendaDeSala(d) {
  if (!d.lista.length || d.tipo === 'lago') return d.desc;
  const [,guia,unidad,plural] = rotulosGaleria(d);
  if (d.tipo === 'partitura' && d.anio) {
    const n = d.anio.notas.length;
    const semanas = d.fig.modo === 'semana' ? `${entero(d.lista.length)} ${d.lista.length === 1 ? 'semana' : 'semanas'} de ` : '';
    return `${entero(n)} ${n === 1 ? 'nota' : 'notas'} en ${semanas}${d.anio.anio}. ${guia}`;
  }
  const n = d.lista.length;
  const cantidad = `${entero(n)} ${n === 1 ? unidad.toLowerCase() : plural}`;
  if (d.tipo === 'constelacion') {
    const grupo = d.lista[0].semanal ? 'semana con compras' : 'compra';
    return `${cantidad}, una por ${grupo}. El brillo refleja los sats.`;
  }
  if (d.tipo === 'torre') {
    const total = d.lista.reduce((s,p)=>s+p.n,0);
    if (total > n) return `${cantidad} para ${entero(total)} compras. Las más grandes reúnen más sats.`;
    if (n === 1) return 'La primera compra forma la base de la torre del río.';
  }
  return `${cantidad}. ${guia}`;
}

const indiceEn = () => seleccion ?? -1;
const porIndice = (d, i) => d.lista[i] ? i : null;
function mostrarPosicion(i, sonando = false) {
  const campo = $('dh-recorrer'), n = datos.lista.length;
  const posicion = i < 0 ? 'Inicio' : `${i+1} / ${n}`;
  enfocarPauta(i);
  $('dh-posicion').textContent = posicion;
  const extremos = $('dh-extremos');
  if (!extremos.hidden) {
    extremos.firstElementChild.setAttribute('aria-pressed',String(i===0));
    extremos.lastElementChild.setAttribute('aria-pressed',String(i===n-1));
  }
  campo.value = String(i+1);
  campo.setAttribute('aria-valuetext', i < 0 || sonando ? posicion : $('dh-detalle').textContent || posicion);
  const fraccion=datos.tipo==='rio'?i/Math.max(1,n-1):(i+1)/Math.max(1,n);
  $('dh-ruta').style.setProperty('--oido', `${100*fraccion}%`);
}

// 154–160 · Cargar los talleres solo al pedirlos, con la misma versión
// de los módulos que el resto del libro. Una respuesta tardía no debe
// poder abrir la obra de otra cuenta, pestaña o selección.
const talleres = {
  tronco: 'El árbol de las estaciones', constelacion: 'Dibujar una constelación',
  torre: 'Levantar la torre', manta: 'Seguir el hilo de las rachas',
  estratos: 'Comparar dos meses', partitura: 'Tocar a dos voces',
};
let cerrarTaller = null, peticion = 0, fechaSeguida = null;
function guardarTaller() {
  peticion++;
  cerrarTaller?.();
  cerrarTaller = null;
  $('dh-aviso').textContent = '';
  $('dh-taller').removeAttribute('aria-busy');
}
$('dh-taller').addEventListener('click', async () => {
  if (!datos?.lista.length || cerrarTaller) return;
  parar();
  const turno = ++peticion;
  $('dh-taller').setAttribute('aria-busy','true');
  $('dh-aviso').textContent = '';
  const url = new URL('./galeria-viva.js',import.meta.url);
  url.search = new URL(import.meta.url).search;
  let modulo;
  try { modulo = await import(url.href); }
  catch {
    if (turno === peticion) $('dh-aviso').textContent = 'No se pudo abrir. Vuelve a intentarlo.';
    return;
  } finally {
    if (turno === peticion) $('dh-taller').removeAttribute('aria-busy');
  }
  if (turno !== peticion || document.hidden || document.querySelector('dialog[open]')) return;
  parar();
  cerrarTaller = modulo.explorar(vista, datos, indiceEn(), fechaSeguida, (i,otra,dia) => {
    cerrarTaller = null;
    if (i == null) {
      if (turno===peticion) $('dh-taller').focus({preventScroll:true});
      return;
    }
    if (otra) {
      cambiarVista(otra,dia);
      $('dh-lienzo').focus({preventScroll:true});
      $('dh-lienzo').scrollIntoView({block:'nearest'});
    } else {
      elegir(porIndice(datos,i));
      $('dh-recorrer').focus();
    }
  });
});

// Atajos visibles y alcanzables con el teclado, incluso en libros con miles de días.
// No recrear los botones al pasar de una pieza a otra: el foco se conserva.
function extremos(d, unidad) {
  const caja = $('dh-extremos');
  caja.hidden = d.lista.length < 2 || d.tipo==='camara';
  if (caja.hidden) return;
  const masculino = unidad==='Año' || unidad==='Mes';
  for (const [i, boton] of [...caja.children].entries()) {
    const elemento = i ? d.lista.at(-1) : d.lista[0];
    const cuando = typeof elemento.mes==='string' && /^\d{4}-\d{2}$/.test(elemento.mes) ? tituloMes(elemento.mes)
        : fechaLarga(elemento.desde ?? elemento.fecha);
    const tipo = i ? (masculino?'Último':'Última') : (masculino?'Primer':'Primera');
    // La primera, con la luz de la mañana en el valle; la última, con la de la noche. En la torre, las dos piedras de verdad.
    const miniatura=d.tipo==='torre'?cantoSuelto(elemento):foto(i?'ex-noche':'ex-dia',[96,80]);
    boton.innerHTML=miniatura+'<span></span><strong></strong>';
    boton.querySelector('span').textContent = tipo+' '+unidad.toLowerCase();
    boton.querySelector('strong').textContent = cuando;
  }
}
$('dh-extremos').addEventListener('click',e=>{
  const boton=e.target.closest('button');
  if (!boton || !datos?.lista.length) return;
  elegir(porIndice(datos,boton.dataset.extremo==='fin' ? datos.lista.length-1 : 0));
});

function controlesGaleria(d) {
  const fig = $('dh-objeto'), n = d.lista.length, i = indiceEn();
  const [titulo, guia, pieza, plural] = rotulosGaleria(d);
  if (fig.dataset.arte !== vista) {
    fig.dataset.arte = vista;
    $('dh-interprete').innerHTML = osoGaleria(vista);
    $('dh-sello').innerHTML = emblemaHistoria(vista);
  }
  $('dh-taller').hidden = !n;
  $('dh-invitar').textContent = vista === 'estratos' && n === 1 ? 'Explorar el primer mes' : talleres[vista];
  $('dh-nombre').textContent = titulo;
  $('dh-guia').textContent = guia;
  const destacada = d.tipo === 'constelacion' && d.lista[i];
  $('dh-unidad').textContent = destacada
    ? destacada.semanal ? nombreSemana(destacada.desde, destacada.hasta) : fechaLarga(destacada.fecha)
    : `${entero(n)} ${n === 1 ? pieza.toLowerCase() : plural}`;
  if (d.tipo==='torre' && d.lista.some(p=>p.n>1)) {
    $('dh-unidad').append(nodo('span','sr',' · '), nodo('small','',`${entero(d.lista.reduce((total,p)=>total+p.n,0))} compras`));
  }
  $('dh-pieza-k').textContent = d.tipo === 'partitura' ? 'Partitura' : pieza;
  $('dh-recorrer').setAttribute('aria-label', 'Recorrer ' + plural);
  $('dh-ruta').hidden = !n||d.tipo==='camara';
  $('dh-ampliar').hidden = d.tipo !== 'partitura' || !n;
  if (d.tipo === 'partitura') $('dh-tocar').textContent = tocarTexto();
  $('dh-pasos').hidden = !n||d.tipo==='camara';
  // Con un solo mes, min y max coinciden. Conservar el foco al volver del taller.
  $('dh-recorrer').disabled = !n;
  $('dh-ant').setAttribute('aria-label',pieza + ' anterior');
  $('dh-sig').setAttribute('aria-label',pieza + ' siguiente');
  $('dh-ant').disabled = i === 0;
  $('dh-sig').disabled = i === n-1;
  $('dh-recorrer').max = String(n);
  // Una sola silueta para la amplitud de las notas. Nunca se añade
  // un nodo por compra, tampoco en un álbum de muchos años.
  const banda = $('dh-compases');
  if (d.tipo === 'partitura' && n) {
    const barras = Math.min(72,n);
    const forma = Array.from({length:barras},(_,k) => {
      const nota = d.lista[Math.floor(k*n/barras)];
      const y = 2 + nota.paso*0.58;
      return `M${k*4+2} ${(12-y).toFixed(1)}v${(y*2).toFixed(1)}`;
    }).join('');
    if (banda.firstElementChild?.firstElementChild?.getAttribute('d') !== forma) {
      banda.innerHTML = `<svg viewBox="0 0 ${barras*4} 24" preserveAspectRatio="none"><path d="${forma}"/></svg>`;
    }
  } else banda.replaceChildren();
  if(d.tipo==='camara') {
    pintarComparacion(d,R.items);
    return;
  }
  mostrarPosicion(i);
  enfocarHilo(d,i);
  $('dh-limpiar').textContent='Ver conjunto';
  $('dh-limpiar').hidden = i < 0;
  fig.toggleAttribute('data-elegida',i >= 0);
  const tramo = periodoElegido(d,i);
  $('dh-ver').hidden = !tramo;
  if (tramo && d.tipo !== 'partitura') {
    $('dh-ver').textContent=d.grupos
      ? (tramo.desde===tramo.hasta?'Compras del día':'Compras de la semana')
      : 'Ver compras del período';
  }
  if (d.tipo==='rio') pintarMes(d,i);
}

function periodoElegido(d, i) {
  const s = d?.lista[i];
  if (!s) return null;
  if (d.tipo==='camara'||d.tipo==='rio') return s.nCompras ? fechasDeMes(s.mes) : null;
  if (d.tipo === 'manta' && !s.n) return null;
  if (s.desde && s.hasta) return s;
  return s.fecha ? {desde:s.fecha,hasta:s.fecha} : null;
}

/** El dibujo de la vista elegida con su texto, y el detalle de lo seleccionado. */
function pintarObjeto(recorrer = false, tejido, dia = null, camara = null) {
  fechaSeguida = dia;
  guardarTaller();
  parar();
  const anios = $('dh-anios');
  const lb = vozLibro();
  if (recorrer && datos) {
    const lienzo=$('dh-lienzo');
    if (datos.tipo==='torre') {
      // Los reflejos del agua siguen a su ritmo mientras se recorre el libro.
      lienzo.querySelector('.pieza.sel')?.classList.remove('sel');
      if (seleccion!=null) lienzo.querySelector(`.pieza[data-i="${seleccion}"]`)?.classList.add('sel');
      lienzo.querySelector('.rio-marca').innerHTML=marcaPiedra(datos.sitios,seleccion);
    } else if(datos.tipo==='rio') {
      encenderMes(datos,seleccion);
      for (const b of anios.querySelectorAll('button')) {
        const elegido=Number(b.dataset.anio)===datos.lista[seleccion]?.anio;
        b.classList.toggle('sel',elegido);
        b.setAttribute('aria-pressed',String(elegido));
      }
    }
    else if(!datos.grupos && datos.tipo!=='camara')lienzo.innerHTML=datos.dibujar(seleccion);
  } else {
    const fig = $('dh-objeto'), esLinea = vista === 'linea';
    $('dh-tocar').hidden = vista !== 'partitura';
    $('dh-tocar').textContent = 'Tocar este año';
    $('dh-pasos').hidden = true;
    $('dh-ver').hidden = true;
    fig.hidden = esLinea;
    for (const b of $('dh-vistas').children) b.setAttribute('aria-pressed', String(b.dataset.vh === vista));
    if (esLinea) { datos = null; prepararHilos(null); return; }
    const d = dibujoDe(vista, seleccion, {tejido, galeria:true});
    datos = d;
    disponerViaje(d.tipo);
    extremos(d,rotulosGaleria(d)[2]);
    if (dia) {
      // Una semana con varias compras lleva a la última, incluso
      // si comparte fecha con otra. En libros grandes hay una por semana.
      const buscar = d.tipo === 'constelacion' && visitaEstrella ? 'findLastIndex' : 'findIndex';
      const i = d.lista[buscar]((_,j)=>{
        const tramo = periodoElegido(d,j);
        return tramo && tramo.desde<=dia && tramo.hasta>=dia;
      });
      seleccion = porIndice(d,i);
    }
    if (d.tipo==='rio' || d.tipo==='camara') {
      seleccion ??= d.lista.length-1;
      if(d.tipo==='camara') {
        if(camara)Object.assign(d,camara);
        else d.hasta=dia??d.lista[seleccion].hasta;
      }
    }
    if(d.tipo!=='camara') {
      const porGrupos=d.tipo==='manta'||d.tipo==='constelacion';
      if(porGrupos)$('dh-lienzo').innerHTML=d.dibujar(null);
      else colgarObra($('dh-lienzo'),d,seleccion);
    }
    prepararHilos(d,R.items,hoyISO(),dia);
    $('dh-desc').textContent = d.desc;
    // Los años de la partitura, y los del río: cada año son doce muelles.
    const delRio = d.tipo === 'rio' ? [...new Set(d.lista.map((m) => m.anio))] : [];
    anios.hidden = (d.tipo === 'partitura' ? d.anios : delRio).length <= 1;
    anios.textContent = '';
    const boton = (anio, elegido) => {
      const li = nodo('li');
      const b = nodo('button', elegido ? 'sel' : '', anio === 'todos' ? 'Todos' : `${anio}`);
      b.type = 'button';
      b.dataset.anio = anio;
      b.setAttribute('aria-pressed', String(elegido));
      li.append(b);
      anios.append(li);
    };
    if (delRio.length > 1) for (const a of delRio.reverse()) boton(a, a === d.lista[seleccion]?.anio);
    if (d.tipo === 'partitura') {
      anioPartitura = d.todos ? 'todos' : d.anio?.anio ?? null;
      if (d.anios.length > 1) boton('todos', d.todos);
      for (const a of [...d.anios].reverse()) boton(a.anio, a.anio === anioPartitura);
      $('dh-tocar').hidden = !d.lista.length;
      $('dh-tocar').textContent = tocarTexto();
    }
  }
  const d = datos;
  const i = indiceEn(), s = d.lista[i];
  if(d.tipo==='camara') { controlesGaleria(d); return; }
  if (s) {
    $('dh-detalle').textContent = detalleDe(d,i,lb);
    if (d.tipo === 'partitura') $('dh-ver').textContent = s.n === 1 ? 'Ver esta compra' : 'Ver estas compras';
  } else if (d.tipo === 'partitura') {
    const pista = { dia: 'Toca una nota para ver esa compra.', semana: 'Toca una semana para verla de cerca.', todos: 'Toca un mes para ver cómo fue.' }[d.fig.modo];
    $('dh-detalle').textContent = !d.lista.length ? '' : `${d.todos ? textoTodos(d.anios, lb) : textoAnioPartitura(d.anio, lb, d.fig)}. ${pista}`;
  } else {
    $('dh-detalle').textContent = {
      constelacion:'Toca una estrella para ver su fecha y sus sats.',
      manta:'Cuanto más oscuro el hilo, más sats se compraron esa semana.',
      torre:d.lista.some(p=>p.n>1)?'Elige una piedra para ver sus compras.':'Elige una piedra para ver la compra.',
    }[d.tipo];
  }
  controlesGaleria(d);
}
// 140 · La sala de TV y la galería describen exactamente la misma figura.
export function detalleDe(obra, i, libro) {
  const s = obra.lista[i];
  if (!s) return '';
  switch (obra.tipo) {
    case 'camara': return obra.detalle(i);
    case 'constelacion': return textoEstrella(s);
    case 'rio': return textoEstrato(s,libro);
    case 'manta': return textoSemanaManta(s);
    case 'partitura': return textoFigura(s);
    default: return textoPiedra(s);
  }
}
function elegir(valor) {
  if (datos?.tipo==='camara') {
    const mes=datos.lista[valor];
    datos.desde=mes?.desde??datos.lista[0].desde;
    datos.hasta=mes?.hasta??datos.lista.at(-1).hasta;
    if(!mes)datos.corte=50;
  }
  seleccion=valor??(datos?.tipo==='rio'||datos?.tipo==='camara'?datos.lista.length-1:null);
  pintarObjeto(true);
}
$('dh-grupo').addEventListener('change',e=>{
  if(datos?.grupos)elegir(indiceDelGrupo(datos,e.target.value));
});
for(const campo of ['desde','hasta']) {
  $('dh-'+campo).addEventListener('blur',e=>{
    if(datos?.tipo==='camara'&&!e.target.validity.valid)e.target.value=datos[campo];
  });
  $('dh-'+campo).addEventListener('change',e=>{
    if(datos?.tipo!=='camara')return;
    if(!e.target.validity.valid)return;
    datos[campo]=e.target.value;
    seleccion=datos.lista.findIndex(m=>m.mes===datos.hasta.slice(0,7));
    pintarObjeto(true);
  });
}
$('dh-vistas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-vh]');
  if (b) cambiarVista(b.dataset.vh === vista ? 'linea' : b.dataset.vh);
});
// 223 · La constelación se visita sin sustituir la preferencia de
// la galería. Un cambio expreso de obra sí se recuerda, como siempre.
const regresoMirador = $('dh-volver-constancia');
const tarjetaConstancia = $('t-constancia');
let visitaEstrella;
function salirDelCielo() {
  const v = visitaEstrella;
  visitaEstrella = null;
  regresoMirador.hidden = true;
  if (v?.anterior) {
    vista = v.anterior;
    seleccion = v.seleccion;
    if (R.nCompras && S.usuario === v.usuario && S.rol === v.rol) {
      pintarObjeto(false, undefined, v.fecha, v.camara);
      centrarVista();
    }
  }
  return v;
}
export function visitarEstrella(dia) {
  if (!R.nCompras || !S.cargado) return;
  document.dispatchEvent(new Event('libro:otro-periodo'));
  if (visitaEstrella) salirDelCielo();
  // Se guarda dónde quedaba la tarjeta en la pantalla, no el número de píxeles: lo de encima puede cambiar de alto mientras tanto.
  const v = {dia, arriba:tarjetaConstancia.getBoundingClientRect().top, anterior:vista, seleccion, fecha:fechaSeguida, usuario:S.usuario, rol:S.rol};
  // El índice del mes no basta si se escogieron dos días concretos.
  if(datos?.tipo==='camara')v.camara={desde:datos.desde,hasta:datos.hasta,corte:datos.corte};
  visitaEstrella = v;
  regresoMirador.hidden = false;
  regresoMirador.setAttribute('aria-describedby','dh-detalle');
  const anterior = datos;
  vista = 'constelacion';
  seleccion = null;
  irAPestana('historia', {desplazar:false});
  // Al estrenar Historia ya se dibujó la selección en la primera pasada.
  if (datos === anterior) pintarObjeto(false, undefined, dia);
  centrarVista();
  regresoMirador.focus({preventScroll:true});
  requestAnimationFrame(() => {
    if (visitaEstrella !== v) return;
    let puesto = 0;
    const colocar = () => {
      const margen = $('minicab').offsetHeight + $('barra').offsetHeight + 14;
      window.scrollTo({top:scrollY + regresoMirador.getBoundingClientRect().top - margen, behavior:'instant'});
      puesto = scrollY;
    };
    colocar();
    // Lo de encima (las fotos, los recuerdos) puede llegar un momento después. Si nadie ha movido la página, se vuelve a colocar.
    const llega = new ResizeObserver(() => { if (visitaEstrella === v && Math.abs(scrollY - puesto) < 2) colocar(); });
    llega.observe($('dh-galeria').parentElement);
    setTimeout(() => llega.disconnect(), 1500);
  });
}
document.addEventListener('libro:pestana', ({detail}) => {
  if (!visitaEstrella || detail.pestana === 'historia') return;
  if (detail.pestana === 'movimientos' && origenMes?.galeria) return;
  salirDelCielo();
});
regresoMirador.addEventListener('click', () => {
  const v = salirDelCielo();
  if (!v || v.usuario !== S.usuario || v.rol !== S.rol) return;
  irAPestana('resumen',{desplazar:false});
  const origen = $('const-estrella').offsetWidth ? $('const-estrella') : $('semanas');
  origen.focus({preventScroll:true});
  window.scrollTo({top:scrollY + tarjetaConstancia.getBoundingClientRect().top - v.arriba,behavior:'instant'});
});
function cambiarVista(nueva, dia=null) {
  if (visitaEstrella) {
    visitaEstrella.anterior = null;
    visitaEstrella.dia = null;
    regresoMirador.removeAttribute('aria-describedby');
  }
  vista = nueva;
  seleccion = null;
  if (dia && vista==='partitura') anioPartitura=Number(dia.slice(0,4));
  try { localStorage.setItem(CLAVE_VISTA, vista); } catch { /* sin almacenamiento: vale para esta visita */ }
  pintarObjeto(false,undefined,dia);
  centrarVista();
}
/** (Campamento 68) En el teléfono el selector es una fila que se desliza: la vista elegida queda a la vista, centrada (solo la fila se mueve). */
function centrarVista() {
  const c = $('dh-vistas'), b = c.querySelector('[aria-pressed="true"]');
  if (!b || c.scrollWidth <= c.clientWidth + 1) return;
  c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: reducido() ? 'auto' : 'smooth' });
}
$('dh-anios').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-anio]');
  if (!b) return;
  const year = b.dataset.anio;
  if (vista === 'partitura') { anioPartitura = year === 'todos' ? 'todos' : Number(year); seleccion = null; pintarObjeto(); }
  else elegir(porIndice(datos, datos.lista.findLastIndex((m) => m.anio === Number(year))));
  const activo = $('dh-anios').querySelector(`[data-anio="${year}"]`);
  activo?.focus({ preventScroll:true });
  activo?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
});
// También se puede recorrer la tira horizontal sin pasar por toda la página.
$('dh-vistas').addEventListener('keydown', e => {
  const botones = [...e.currentTarget.children];
  const i = botones.indexOf(e.target);
  if (i < 0 || e.metaKey || e.altKey || e.ctrlKey) return;
  const destino = {ArrowLeft: i-1, ArrowRight: i+1, Home: 0, End: botones.length-1}[e.key];
  if (destino == null) return;
  e.preventDefault();
  const b = botones[(destino+botones.length)%botones.length];
  b.focus({preventScroll:true});
  b.click();
});
// 138 · Un solo lienzo. Cambiar la caja de visión mantiene el detalle
// al girar la pantalla, sin clonar identificadores ni crear otro audio.
const atril = $('d-pauta');
let posicionPagina = 0;
function enfocarPauta(i) {
  if (!atril.open || datos?.tipo !== 'partitura') return;
  const p = recortePauta(datos.fig,i), svg = $('dh-lienzo').firstElementChild;
  if (!p || !svg || !encuadrarPauta(svg,p)) return;
  $('dp-pagina').textContent = `Pauta ${p.j+1} de ${p.n}`;
}
// 146 · Usar la misma tira de años en la cabecera del atril apaisado.
const apaisado = matchMedia('(min-width:600px) and (max-height:520px) and (orientation:landscape)');
function colocarAnios() {
  const lista = $('dh-anios'), arriba = atril.open && apaisado.matches;
  if (arriba === lista.parentElement.classList.contains('dp-barra')) return;
  const foco = lista.contains(document.activeElement) ? document.activeElement : null;
  if (arriba) $('dp-cerrar').before(lista);
  else $('dh-objeto').querySelector('.dh-obra').before(lista);
  if (foco && atril.open) foco.focus({preventScroll:true});
}
apaisado.addEventListener('change', () => { if (atril.open) colocarAnios(); });
function ampliarPauta() {
  if (atril.open || datos?.tipo !== 'partitura') return;
  posicionPagina = scrollY;
  const figura = $('dh-objeto');
  $('dh-nombre').setAttribute('aria-level','3');
  atril.append(figura);
  atril.showModal();
  colocarAnios();
  enfocarPauta(Number($('dh-recorrer').value)-1);
  $('dh-recorrer').focus({preventScroll:true});
}
function guardarPauta() {
  const figura = $('dh-objeto');
  if (!atril.contains(figura)) return;
  parar();
  if (atril.open) atril.close();
  colocarAnios();
  $('dh-nombre').removeAttribute('aria-level');
  $('dh-galeria').append(figura);
  if (datos?.tipo === 'partitura') {
    $('dh-lienzo').innerHTML = datos.dibujar(seleccion);
    scrollTo({top:posicionPagina,behavior:'instant'});
    $('dh-ampliar').focus({preventScroll:true});
  }
}
$('dh-ampliar').addEventListener('click', ampliarPauta);
$('dp-cerrar').addEventListener('click', guardarPauta);
atril.addEventListener('cancel', e => { e.preventDefault(); guardarPauta(); });
atril.addEventListener('close', () => { if (!atril.open) guardarPauta(); });

// «Tocar este año» (campamento 13C): suena como respuesta a este toque aunque el sonido al guardar esté apagado. Suena una nota por
// figura (campamento 57): con un año por semanas, 54 como mucho, no una por compra (con miles, duraría minutos).
const tocarTexto = () => seleccion > 0 ? 'Tocar desde aquí' : datos?.todos ? 'Tocar todos los años' : 'Tocar este año';
$('dh-tocar').addEventListener('click', () => {
  if (pararMusica) { parar(); return; }
  if (datos?.tipo !== 'partitura' || !datos.lista.length) return;
  const b = $('dh-tocar'), fig = $('dh-objeto');
  b.textContent = 'Detener';
  fig.dataset.suena = '1';
  $('dh-pieza-k').textContent = 'Suena';
  $('dh-reproduccion').textContent = 'Reproduciendo desde la nota '+(Math.max(0,indiceEn())+1)+'.';
  if (seleccion != null) $('dh-ver').textContent = `Ver selección · ${seleccion + 1}`;
  let previa = null, terminada = false;
  const fin = tocarPasos(datos.lista.map((n) => n.paso), {
    desde: Math.max(0, indiceEn()),
    alNota: (k) => {
      previa?.classList.remove('sonando');
      previa = $('dh-lienzo').querySelector(`.pieza[data-i="${k}"]`);
      previa?.classList.add('sonando');
      mostrarPosicion(k,true);
    },
    alFin: () => {
      previa?.classList.remove('sonando');
      delete fig.dataset.suena;
      $('dh-pieza-k').textContent = 'Partitura';
      $('dh-reproduccion').textContent = 'Reproducción detenida.';
      if (seleccion != null) $('dh-ver').textContent = datos.lista[seleccion]?.n === 1 ? 'Ver esta compra' : 'Ver estas compras';
      terminada = true;
      pararMusica = null;
      b.textContent = tocarTexto();
      mostrarPosicion(indiceEn());
    },
  });
  if (!terminada) pararMusica = fin;
});
document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); });
document.addEventListener('libro:pestana', e => { if (e.detail.pestana !== 'historia') { guardarTaller(); parar(); } });
window.addEventListener('pagehide', () => { guardarTaller(); parar(); });
$('dh-recorrer').addEventListener('input', e => {
  if (!datos?.lista.length) return;
  if(datos.tipo==='camara') {
    moverCorte(datos,e.target.valueAsNumber);
    return;
  }
  const valor = Number(e.target.value)-1;
  elegir(porIndice(datos,valor));
});
$('dh-limpiar').addEventListener('click', () => {
  elegir(null);
  $('dh-recorrer').focus({preventScroll:true});
});
// Sin nada elegido, ‹ lleva a la última figura y › a la primera.
const moverSel = (d) => {
  if (!datos?.lista.length) return;
  const ult = datos.lista.length - 1, i = indiceEn();
  elegir(porIndice(datos, i < 0 ? (d < 0 ? ult : 0) : Math.max(0,Math.min(ult,i+d))));
};
$('dh-ver').addEventListener('click', () => {
  const s = datos?.tipo==='camara'?datos:periodoElegido(datos,indiceEn());
  if (!s) return;
  const ampliada = atril.open;
  if (ampliada) guardarPauta();
  document.dispatchEvent(new Event('libro:otro-periodo'));
  origenMes = { usuario:S.usuario, galeria:true, ampliada, y:scrollY };
  volverBosques.textContent = '← Volver a la galería';
  volverBosques.removeAttribute('aria-haspopup');
  volverBosques.hidden = false;
  origenMes.restaurar = verComprasEntre(s.desde, s.hasta);
  irAPestana('movimientos', {desplazar:false});
  const t = $('t-compras');
  // El foco va en el acto: un cuadro después, se lo quitaba a quien ya hubiera llegado a «Volver», y su tecla se perdía.
  t.focus({ preventScroll: true });
  requestAnimationFrame(() => t.scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' }));
});
$('dh-ant').addEventListener('click', () => moverSel(-1));
$('dh-sig').addEventListener('click', () => moverSel(1));
/** (Campamento 58) La constelación por semanas tiene un solo vigía: el toque elige la estrella más cercana (a 16 del dibujo como mucho). */
function estrellaCercana(e) {
  const svg = e.target.ownerSVGElement, m = svg?.getScreenCTM?.();
  if (!m) return null;
  const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
  let mejor = null, dm = 16;
  datos.puntos.forEach(([x,y],i)=>{
    const d=Math.hypot(x-q.x,y-q.y);
    if (d<dm) { dm=d; mejor=i; }
  });
  return mejor;
}
$('dh-lienzo').addEventListener('click', (e) => {
  if (datos?.tipo==='constelacion' && (e.target.closest?.('.hc-vigia') || (e.detail && e.target.closest?.('.h-estrella')))) {
    const i=estrellaCercana(e);
    if(i!=null)elegir(i===seleccion?null:i);
    return;
  }
  const p = e.target.closest?.('.pieza');
  if (!p || !datos) return;
  const v=Number(p.dataset.i);
  if(datos.tipo==='rio' && v===seleccion)return;
  elegir(v === seleccion ? null : v);
});
$('dh-lienzo').addEventListener('keydown', (e) => {
  if (!datos) return;
  const ult = datos.lista.length - 1, act = seleccion == null ? ult : indiceEn();
  const paso = datos.tipo === 'manta' ? { ArrowLeft: act - 1, ArrowRight: act + 1, ArrowUp: act - datos.cols, ArrowDown: act + datos.cols } : { ArrowLeft: act - 1, ArrowUp: act + 1, ArrowRight: act + 1, ArrowDown: act - 1 };
  if (!datos.lista.length) return;
  const sig = { ...paso, Home: 0, End: ult }[e.key];
  if (sig == null) return;
  e.preventDefault();
  elegir(porIndice(datos, Math.max(0, Math.min(ult, sig))));
});

// 185 · El tablero de la vereda y la galería comparten las dos láminas.
// Las descargas son los originales de la ilustración, sin datos del libro.
const retratos = $('d-retrato');
const laminas = [...retratos.querySelectorAll('figure')];
function enmarcar(elegida) {
  for (const lamina of laminas) {
    lamina.hidden = Boolean(elegida && elegida !== lamina);
    lamina.querySelector('button').setAttribute('aria-pressed', String(lamina === elegida));
  }
  $('retratos-volver').hidden = !elegida;
  retratos.scrollTop = 0;
}
function abrirRetratos() {
  parar();
  for (const lamina of laminas) lamina.querySelector('img').src = lamina.querySelector('a').href;
  enmarcar(null);
  retratos.showModal();
}
for (const lamina of laminas) {
  lamina.querySelector('button').addEventListener('click', () => {
    enmarcar($('retratos-volver').hidden ? lamina : null);
  });
}
function volverAlPar() {
  const boton = retratos.querySelector('[aria-pressed="true"]');
  enmarcar(null);
  boton?.focus({ preventScroll:true });
}
$('retratos-volver').addEventListener('click', volverAlPar);
retratos.addEventListener('cancel', e => {
  if ($('retratos-volver').hidden) return;
  e.preventDefault();
  volverAlPar();
});
retratos.addEventListener('close', () => {
  if (!retratos.open) alIrse(retratos, () => { for (const img of retratos.querySelectorAll('img')) img.removeAttribute('src'); });
});
$('retratos-cerrar').addEventListener('click', () => retratos.close());
$('dh-retrato').addEventListener('click', abrirRetratos);

// La galería solo pide el exportador al pulsar el botón. El recuerdo
// aporta la luz y la estación, nunca los textos de los movimientos.
async function verFondos(boton,indice,dia) {
  if (boton.hasAttribute('aria-busy') || document.documentElement.hasAttribute('data-discreto')) return;
  const url=new URL('./cartas-luz.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  boton.setAttribute('aria-busy','true');
  try {
    const {cartas}=await import(url.href);
    if (boton.checkVisibility?.()===false || !boton.getClientRects().length) return;
    cartas(indice,dia,boton);
    if (boton.hasAttribute('aria-label')) {
      (boton.querySelector('span') || boton).textContent=boton.id==='const-postal'?boton.title:boton.id==='dr-fondos'?'Guardar como fondo':'Fondos';
      boton.removeAttribute('aria-label');
    }
  } catch {
    const texto=boton.querySelector('span') || boton;
    texto.textContent='Reintentar';
    boton.setAttribute('aria-label','Reintentar la carga de fondos');
  } finally { boton.removeAttribute('aria-busy'); }
}
$('const-postal').addEventListener('click',e=>{
  const cielo=document.documentElement.dataset.cielo;
  verFondos(e.currentTarget,({amanecer:2,atardecer:2,noche:4})[cielo] ?? 1);
});
$('dh-fondos').addEventListener('click',e=>verFondos(e.currentTarget,2));
$('dh-stickers').addEventListener('click', async (e) => {
  const boton = /** @type {HTMLElement} */ (e.currentTarget), url = new URL('./stickers.js', import.meta.url), texto = boton.querySelector('span');
  url.search = new URL(import.meta.url).search;
  try { (await import(url.href)).abrir(boton); texto.textContent = 'Stickers'; } catch { texto.textContent = 'Reintentar'; }
});
$('dr-fondos').addEventListener('click',e=>{
  const luz=luces.querySelector('[aria-pressed="true"]')?.value;
  verFondos(e.currentTarget,({'6':0,'12':1,'17.6':2,'22':4})[luz] ?? 2,diaRecuerdo.value);
});
$('pu-retrato').addEventListener('click', abrirRetratos);
prepararIncursion($('montana'), $('retratos-incursion'), () => {
  retratos.close();
  if ($('d-pueblo').open) $('d-pueblo').close();
  irAPestana('resumen');
  window.scrollTo({top:0,behavior:'instant'});
  $('s-ocultar').focus({preventScroll:true});
}, planoDeOrillas($('montana')));

// 180 · La impresión parte siempre de una copia sin nombres ni cantidades.
const dialogoCert = $('d-cert');
const opcionesCert = $('cert-opciones');
function dibujarDiploma(copia) {
  const permisos = !opcionesCert.hidden && !document.documentElement.hasAttribute('data-discreto');
  const nombres = !copia || (permisos && esAdmin() && $('cert-nombres').checked);
  const reservado = copia && !(permisos && $('cert-cifras').checked);
  const d = datosCertificado(reservado ? {} : R, nombres && esAdmin() ? S.usuario : null,
    hoyISO(), { montana: nombres ? S.montana : null });
  $('cert-lienzo').innerHTML = certificado(d, { reservado });
  $('cert-desc').textContent = reservado
    ? `Certificado de altitud${d.nombre ? ` de ${d.nombre}` : ''}${d.montana ? ` en «${d.montana}»` : ''}. Huella en el valle de los osos. ${d.fecha}.`
    : textoCertificado(d);
  $('cert-valores').textContent = reservado ? '' : `${entero(d.sats)} sats · ${d.btc} BTC${d.racha > 1 ? ` · Racha de ${d.racha}` : ''}`;
  dialogoCert.toggleAttribute('data-papel', copia);
  // Ajustar con la fuente real, también si el nombre consta de letras anchas o emojis.
  const textos = [...dialogoCert.querySelectorAll('[data-ancho]')];
  const ajustar = () => {
    if (!dialogoCert.open) return;
    const anchos = textos.map(t => t.getComputedTextLength());
    textos.forEach((t, i) => {
      if (anchos[i] > Number(t.dataset.ancho)) {
        t.setAttribute('lengthAdjust','spacingAndGlyphs');
        t.setAttribute('textLength',t.dataset.ancho);
      }
    });
  };
  ajustar();
  if (document.fonts.status !== 'loaded') document.fonts.ready.then(ajustar);
}
function prepararDiploma(copia) {
  $('cert-nombres').checked = false;
  $('cert-cifras').checked = false;
  $('cert-nombres').parentElement.hidden = !esAdmin();
  $('cert-preparar').setAttribute('aria-expanded', String(copia));
  $('cert-preparar').textContent = copia ? 'Ver original' : 'Preparar impresión';
  opcionesCert.hidden = !copia;
  dibujarDiploma(copia);
  dialogoCert.scrollTop = 0;
}
$('dh-cert').addEventListener('click', () => {
  parar();
  textoVisible(false);
  dialogoCert.showModal();
  pintarTitulo();
  prepararDiploma(false);
});
$('cert-preparar').addEventListener('click', () => {
  prepararDiploma(opcionesCert.hidden);
  if (!opcionesCert.hidden) opcionesCert.querySelector(esAdmin() ? '#cert-nombres' : '#cert-cifras').focus();
});
opcionesCert.addEventListener('change', () => dibujarDiploma(true));
$('cert-imprimir').addEventListener('click', () => window.print());
// Ctrl+P también pasa por la copia. Fuera de la vista previa no hay permisos
// de impresión activos, ni siquiera si se habían marcado en una visita previa.
window.addEventListener('beforeprint', () => {
  if (dialogoCert.open) dibujarDiploma(true);
});
window.addEventListener('afterprint', () => {
  if (dialogoCert.open) dibujarDiploma(!opcionesCert.hidden);
});
dialogoCert.addEventListener('close', () => {
  if (dialogoCert.open) return;
  alIrse(dialogoCert, () => {
    $('cert-lienzo').replaceChildren();
    $('cert-desc').textContent = $('cert-valores').textContent = '';
  });
  pintarTitulo();
});
function textoVisible(si) {
  $('cert-texto').hidden = !si;
  $('cert-lectura').setAttribute('aria-expanded', String(si));
  $('cert-lectura').textContent = si ? 'Ocultar texto' : 'Leer en texto';
}
$('cert-lectura').addEventListener('click', () => textoVisible($('cert-texto').hidden));
$('cert-ok').addEventListener('click', () => $('d-cert').close());

// El pasaporte de semanas (campamento 13C): un sello por cada semana en que compraste, los más nuevos primero, de a 24.
const PAS_PASO = 24;
let pasVisibles = PAS_PASO;
let pasSellos = [];
function pintarPasaporte(tejido) {
  pasSellos = archivarSellos(sellosSemana(R.items, hoyISO(), tejido), R.items).reverse();
  const periodo = $('pas-periodo'), previo = periodo.value;
  periodo.replaceChildren(new Option('Todos los sellos', ''));
  const rangos = ['Ene – Mar', 'Abr – Jun', 'Jul – Sep', 'Oct – Dic'];
  for (const clave of new Set(pasSellos.map(s => s.periodo))) {
    const [anio, trimestre] = clave.split('-');
    periodo.add(new Option(`${rangos[trimestre - 1]} ${anio}`, clave));
  }
  periodo.value = previo;
  if (periodo.selectedIndex < 0) periodo.selectedIndex = 0;
  $('pas-nav').hidden = periodo.options.length < 3;
  $('dh-pas-txt').classList.toggle('sr', !$('pas-nav').hidden);
  $('dh-pas-caja').hidden = !pasSellos.length;
  cuenta('pasaporte', `${pasSellos.length} ${pasSellos.length === 1 ? 'semana' : 'semanas'}`);
  $('dh-pas-txt').textContent = textoPasaporte(pasSellos, vozLibro());
  dibujarPasaporte();
}
function dibujarPasaporte(foco = false) {
  const lista = $('dh-pasaporte'), antes = lista.children.length;
  const select = $('pas-periodo');
  const ss = select.value ? pasSellos.filter(s => s.periodo === select.value) : pasSellos;
  $('pas-ant').disabled = select.selectedIndex === select.options.length - 1;
  $('pas-sig').disabled = select.selectedIndex < 2;
  $('pas-cuenta').textContent = `${ss.length} ${ss.length === 1 ? 'semana' : 'semanas'}`;
  if (!foco) lista.replaceChildren();
  for (const s of ss.slice(foco ? antes : 0, pasVisibles)) {
    const li = nodo('li', 'sello-sem'), abrir = nodo('button');
    abrir.type = 'button';
    abrir.setAttribute('aria-haspopup', 'dialog');
    // Fecha e importe, en el mismo orden que se ven, dan nombre al botón.
    // La descripción añade el contexto sin interrumpir ni repetir la etiqueta.
    const detalle = nodo('span', null, `Sello n.º ${s.numero}. ${s.n} ${s.n === 1 ? 'compra' : 'compras'}. Saldo al cierre de ${entero(s.saldo)} sats.`);
    detalle.hidden = true;
    detalle.id = 'pas-detalle-' + s.desde;
    abrir.setAttribute('aria-describedby', detalle.id);
    abrir.dataset.semana = s.desde;
    abrir.innerHTML = selloSemana(s);
    abrir.append(nodo('b', null, s.nombre), nodo('small', null, `+${entero(s.sats)} sats`));
    abrir.addEventListener('click', () => {
      abrir.focus({preventScroll:true});
      abrirSemana(s);
    });
    li.title = textoSelloSemana(s, vozLibro());
    li.append(abrir, detalle);
    lista.append(li);
  }
  const mas = $('dh-pas-mas');
  mas.hidden = pasVisibles >= ss.length;
  mas.textContent = `Ver ${Math.min(PAS_PASO, Math.max(0, ss.length - pasVisibles))} más`;
  if (foco) lista.children[antes]?.querySelector('button').focus();
}
function cambiarTrimestre(paso) {
  const select = $('pas-periodo');
  if (paso) {
    select.selectedIndex += paso;
    select.focus({preventScroll:true});
  }
  pasVisibles = PAS_PASO;
  dibujarPasaporte();
}
$('pas-periodo').addEventListener('change', () => cambiarTrimestre(0));
$('pas-ant').addEventListener('click', () => cambiarTrimestre(1));
$('pas-sig').addEventListener('click', () => cambiarTrimestre(-1));

function abrirSemana(s) {
  // La plaza del valle en la luz de su trimestre: las mismas fotos del álbum.
  const motivo = ['oro','lluvia','tarde','noche'][Number(s.periodo.at(-1)) - 1];
  $('pas-postal').innerHTML = foto(`album-${motivo}`, [960, 512]) + selloSemana(s, { grande:true });
  $('pas-numero').textContent = `Pasaporte · Sello ${s.numero}`;
  $('pas-fecha').textContent = s.nombre;
  $('pas-total').textContent = `+${entero(s.sats)} sats · ${s.n} ${s.n === 1 ? 'compra' : 'compras'}`;
  const lista = $('pas-compras');
  lista.replaceChildren();
  for (const c of s.compras) {
    const fila = nodo('li'), ver = nodo('button');
    ver.type = 'button';
    ver.setAttribute('aria-haspopup','dialog');
    ver.setAttribute('aria-label', `Comprobante del ${fechaHablada(c.fecha)}, ${entero(c.sats)} sats`);
    ver.append(nodo('span', null, fechaCorta(c.fecha)), nodo('b', null, `+${entero(c.sats)} sats`));
    ver.addEventListener('click', () => {
      ver.focus({preventScroll:true});
      abrirComprobante(`c${c.id}`);
    });
    fila.append(ver);
    lista.append(fila);
  }
  $('d-semana').showModal();
  $('d-semana').scrollTop = 0;
}
$('pas-cerrar').addEventListener('click', () => $('d-semana').close());
$('d-semana').addEventListener('close', () => {
  if (!$('d-semana').open) alIrse($('d-semana'), () => { $('pas-compras').replaceChildren(); $('pas-postal').replaceChildren(); });
});
$('dh-pas-mas').addEventListener('click', () => { pasVisibles += PAS_PASO; dibujarPasaporte(true); });

/** Un nombre para lo que se pintó, para no rehacer la historia (y perder lo que se está leyendo) en cada refresco del precio. */
let firmaHistoria = null, comprasPintadas = null;
const firmaDe = () => `${R.items.length}:${R.sats}:${R.items.at(-1)?.id ?? 0}:${R.nCompras}:${R.racha}:${S.mensajes.map((m) => `${m.hito}${m.sellado ? 's' : (m.texto ?? '').length}`).join(',')}`
  + `:${S.capsulas.filter((c) => c.abierta && c.texto).map((c) => `${c.id}.${c.abierta_ts}`).join(',')}`
  + `:${(S.firmas ?? []).map((f) => `${f.id}.${f.editado ?? f.creado}`).join(',')}`
  + `:${vozLibro() ? 'libro' : 'yo'}`; // si la cuenta llega después, se repinta con la voz que toca (campamento 20)
/** Pinta «Tu historia» solo si cambió algo desde la última vez (o si no se había pintado). La llaman `pintar()` y las pestañas. */
export function refrescarHistoria({ forzar = false } = {}) {
  if (!R?.items || !S.cargado) return;
  // Mover una compra de fecha conserva los sats y el número de compras.
  // Los editores sustituyen S.compras y el refresco del precio la conserva.
  const f = firmaDe() + hoyISO() + ':' + (S.usuario ?? '') + ':' + S.errorCarga + ':' + S.rol;
  if (origenMes && origenMes.usuario !== S.usuario) olvidarOrigen();
  if (visitaEstrella && (!R.nCompras || visitaEstrella.usuario !== S.usuario || visitaEstrella.rol !== S.rol)) salirDelCielo();
  if (!forzar && f === firmaHistoria && comprasPintadas === S.compras) return;
  if (visitaEstrella && comprasPintadas !== S.compras) {
    visitaEstrella.seleccion = null;
    visitaEstrella.fecha = null;
    visitaEstrella.camara = null;
  }
  firmaHistoria = f;
  comprasPintadas = S.compras;
  pintarHistoria();
}

function insignia(m, pendiente) {
  const li = nodo('li', `medalla ${m.ganada ? 'ganada' : 'bloq'}`);
  const ficha = m.ganada ? nodo('button', 'med-abrir') : li;
  if (m.ganada) {
    li.append(ficha);
    ficha.type = 'button';
    ficha.dataset.medalla = m.clave;
    ficha.setAttribute('aria-haspopup', 'dialog');
    ficha.addEventListener('click', () => abrirInsignia(m, ficha));
  }
  ficha.insertAdjacentHTML('beforeend', medalla(m));
  ficha.append(nodo('b', null, m.titulo), nodo('small', null, m.ganada ? fechaLarga(m.fecha) : pendiente));
  return li;
}

const dialogoMedalla = $('d-medalla');
function abrirInsignia(m, boton) {
  boton.focus({preventScroll:true});
  const dia = m.fecha, saldo = entero(satsEn(R.items, dia));
  const compras = R.items.filter((c) => c.tipo !== 'venta' && c.fecha <= dia);
  const motivo = m.tipo === 'compras'
    ? `La compra número ${m.valor} sumó ${entero(compras[m.valor - 1].sats)} sats.`
    : `Desde la primera compra, el ${fechaLarga(compras[0].fecha)}, el libro reunió ${entero(compras.length)} ${compras.length === 1 ? 'compra' : 'compras'}.`;
  const escena = $('med-cielo'), girar = $('med-girar'), saltar = $('med-omitir');
  escena.innerHTML = '<div class="med-rayos"></div><div class="med-moneda">' + medalla(m) + medalla(m, true) + '</div>';
  $('med-t').textContent = m.titulo;
  $('med-dia').textContent = fechaHablada(dia);
  $('med-recuerdo').textContent = `${motivo} ${dia === hoyISO() ? 'El saldo de hoy es de' : 'Ese día cerró con'} ${saldo} sats.`;
  const ver = $('med-ver');
  ver.hidden = !hayPelicula();
  ver.onclick = () => {
    dialogoMedalla.close();
    abrirPelicula({ fecha: dia, desde: boton });
  };
  girar.setAttribute('aria-pressed', 'false');
  girar.lastElementChild.textContent = 'Ver reverso';
  girar.onclick = () => {
    const vuelta = escena.classList.toggle('med-vuelta');
    girar.setAttribute('aria-pressed',String(vuelta));
    girar.lastElementChild.textContent = vuelta ? 'Ver anverso' : 'Ver reverso';
  };
  dialogoMedalla.showModal();
  const entrada = escena.getAnimations({subtree:true}).filter(a => a.animationName === 'med-subir');
  saltar.hidden = !entrada.length;
  saltar.onclick = () => { for (const a of entrada) a.finish(); };
  Promise.allSettled(entrada.map(a => a.finished)).then(() => {
    if (!escena.contains(entrada[0]?.effect?.target ?? null)) return;
    if (document.activeElement === saltar) girar.focus({preventScroll:true});
    saltar.hidden = true;
  });
}
$('med-ok').addEventListener('click', () => dialogoMedalla.close());
dialogoMedalla.addEventListener('close', () => {
  alIrse(dialogoMedalla, () => { $('med-cielo').classList.remove('med-vuelta'); $('med-cielo').replaceChildren(); });
  $('med-omitir').onclick = $('med-girar').onclick = null;
  $('med-ver').onclick = null;
});

/** (502) Una medalla recién ganada sale en el Diario durante una semana; todas viven en la vitrina de Historia. */
export function pintarMedallaNueva() {
  const desde = sumarDias(hoyISO(), -6);
  const m = R?.items && R.nCompras ? medallas(R).filter((x) => x.ganada && x.fecha >= desde).sort((a, b) => a.fecha.localeCompare(b.fecha)).at(-1) : null;
  $('dia-medalla').hidden = !m;
  const texto = m ? `Medalla nueva: ${m.titulo}` : '';
  if ($('dia-medalla-ver').textContent !== texto) $('dia-medalla-ver').textContent = texto;
}
$('dia-medalla-ver').addEventListener('click', () => { irAPestana('historia'); verMedallas(); });

// (Campamento 20, 5a) La línea va en secciones plegadas con su cuenta («10 ganadas», «52 semanas»…); el dispositivo recuerda cuáles
// abriste (`libro.historia.abiertas`, con try/catch). Por defecto, todas plegadas: la pestaña abre con el dibujo de hoy.
const CLAVE_ABIERTAS = 'libro.historia.abiertas';
const abiertas = new Set((() => { try { return (localStorage.getItem(CLAVE_ABIERTAS) ?? '').split(',').filter(Boolean); } catch { return []; } })());
function cuenta(sec, txt) {
  const el = $(`dh-n-${sec}`);
  if (!el) return;
  const n = txt.match(/^\d+/)?.[0];
  // El lector de pantalla conserva la unidad completa de cada contador.
  if (n) el.replaceChildren(n, nodo('span','sr',txt.slice(n.length)));
  else el.textContent = txt;
}
for (const d of document.querySelectorAll('#dh-v-linea details.dh-sec')) {
  d.open = abiertas.has(d.dataset.sec);
  d.addEventListener('toggle', () => {
    if (d.open) abiertas.add(d.dataset.sec); else abiertas.delete(d.dataset.sec);
    try { localStorage.setItem(CLAVE_ABIERTAS, [...abiertas].join(',')); } catch { /* vale para esta visita */ }
  });
}
/** «Ver todas mis medallas» (Resumen): la vitrina, a la vista. */
export function verMedallas() {
  requestAnimationFrame(() => $('dh-vitrina').scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' }));
}

// (Campamento 20, 5a) El dibujo de hoy: una portada arriba de la historia con uno de los dibujos, el mismo todo el día, entre los que ya se
// ven bien con los datos (`lib.objetoDeHoy`). Sin datos para ninguno, no sale. El dibujo aquí no se toca: «Verlo de cerca» lo abre abajo.
function pintarHoy(tejido) {
  const o = R.nCompras ? objetoDeHoy(R.items, hoyISO()) : null;
  $('dh-hoy').hidden = !o;
  if (!o) return;
  const d = dibujoDe(o.vh, null, {tejido});
  // La misma obra puede estar abierta en la galería. Aislar sus
  // gradientes y recortes, incluso si la portada se pinta primero.
  colgarObra($('dh-hoy-lienzo'),d);
  $('dh-hoy-t').textContent = o.nombre;
  // La portada enseña un solo año aunque el libro ya tenga varios.
  $('dh-hoy-desc').textContent = d.tipo === 'partitura' && d.anio ? leyendaDeSala(d) : d.desc;
  $('dh-hoy').dataset.vh = o.vh;
  // El nombre accesible es el texto visible y, para quien no ve, qué dibujo es (con `aria-label` axe marca `label-content-name-mismatch`).
  const sr = document.createElement('span');
  sr.className = 'sr';
  sr.textContent = ` (${o.nombre.replace(/^./, (c) => c.toLowerCase())})`;
  $('dh-hoy-ver').replaceChildren('Verlo de cerca', sr);
}
$('dh-hoy-ver').addEventListener('click', () => {
  const vh = $('dh-hoy').dataset.vh;
  const b = $('dh-vistas').querySelector(`[data-vh="${vh}"]`);
  if (!b) return;
  if (b.getAttribute('aria-pressed') !== 'true') b.click();
  $('dh-vistas').scrollIntoView({ block: 'start', behavior: reducido() ? 'auto' : 'smooth' });
  $('dh-lienzo').focus({ preventScroll: true });
});

// (Campamento 23) La película del ascenso: la entrada, bajo el dibujo de hoy, y «Ver ese día» en cada etapa con fecha de la línea, que la
// abre detenida en ese día (las postales de la idea 30 quedaron aquí dentro). El foco vuelve al botón que la abrió.
$('dh-peli-ver').addEventListener('click', (e) => abrirPelicula({ desde: e.currentTarget }));
function verEseDia(fecha, que) {
  const b = nodo('button', 'enlace h-ver');
  b.type = 'button';
  b.insertAdjacentHTML('beforeend', ico('reproducir'));
  b.append('Ver ese día', nodo('span', 'sr', ` en la película del ascenso (${que}, ${fechaLarga(fecha)})`));
  b.addEventListener('click', () => abrirPelicula({ fecha, desde: b }));
  return b;
}
// (522) Lo de una llegada, junto a ella: su postal (llegada.js) y ese día en la película.
function abrirPostal(b, lugares) {
  traer('llegada').then((m) => m.abrirLlegada(b, lugares), () => avisar('No se pudo abrir la postal. Revisa tu conexión.'));
}
function deLaLlegada(m, fecha, que, peli) {
  const caja = nodo('div', 'h-llegada'), b = nodo('button', 'enlace h-ver');
  b.type = 'button';
  b.dataset.postal = String(m);
  b.setAttribute('aria-haspopup', 'dialog');
  b.append('Postal', nodo('span', 'sr', ` de la llegada a ${que}, ${fechaLarga(fecha)}`));
  b.addEventListener('click', () => abrirPostal(b, false));
  if (peli) caja.append(verEseDia(fecha, que));
  caja.append(b);
  return caja;
}
/** Los lugares de la orilla por los que ya se pasó, el último primero. */
function pintarLugares() {
  const pasados = lugaresVisitados(rutaCercana()).reverse();
  $('dh-llegadas').hidden = !pasados.length;
  if (pasados.length) cuenta('llegadas', `${pasados.length} ${pasados.length === 1 ? 'lugar' : 'lugares'}`);
  $('dh-lugares').replaceChildren(...pasados.map((p) => {
    const li = nodo('li'), b = nodo('button');
    b.type = 'button';
    b.dataset.postal = String(p.m);
    b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = fotoParada(p);
    b.append(nodo('b', null, lugarDeParada(p).nombre), nodo('span', null, fechaLarga(p.fecha)));
    b.addEventListener('click', () => abrirPostal(b, true));
    li.append(b);
    return li;
  }));
}

// (Campamentos 68 y 488) La sierra de los años: un cerro por año (los doce últimos como mucho), tan alto como los sats que se sumaron ese
// año; en el de este año está «Tú» con su bandera. Loma, cerro o pico nevado, según su altura; los bajos van delante, para que ninguno tape a
// otro. Cada cerro es el botón de su año (504). Las alturas van por CSSOM.
function pintarCordillera(anios) {
  const host = $('dh-cordillera'), tope = Math.max(1, ...anios.map((a) => a.comprados));
  $('dh-cord-k').hidden = host.hidden = anios.length < 2;
  if (anios.length < 2) { host.textContent = ''; return; }
  host.dataset.n = String(anios.length);
  host.replaceChildren(...anios.map((a, i) => {
    const pico = nodo('button', `dh-pico${a.completo ? '' : ' hoy'}`), monte = nodo('i');
    pico.type = 'button';
    pico.addEventListener('click', () => { hojear(album.findIndex((x) => x.anio === a.anio)); recordarPagina(); });
    const parte = a.comprados / tope;
    pico.dataset.anio = String(a.anio);
    if (a.comprados > 0) pico.dataset.cerro = `${parte >= 0.55 ? 'pico' : parte >= 0.2 ? 'cerro' : 'loma'}-${i % 2 ? 'a' : 'b'}`;
    pico.style.zIndex = String(20 - Math.round(parte * 18));
    monte.style.height = a.comprados ? `max(1px, (100% - var(--rotulos)) * ${parte})` : '0px';
    pico.append(nodo('b', null, a.comprados > 0 ? compacto(a.comprados) : '—'), nodo('span', 'sr', a.comprados > 0 ? ' sats en ' : ' sin compras en '), monte, nodo('small', null, anios.length > 7 ? `’${String(a.anio).slice(2)}` : String(a.anio)));
    return pico;
  }));
}
// 84 · Un álbum por libro. Se conserva la fecha que se está leyendo durante
// una edición. Un año sin compras también tiene su página, sin días inventados.
let album = [], dias = new Map(), pagina = -1, mesesAlbum = [];
let postalAbierta = '', transicionPostal;
function cancelarTransicionPostal() {
  transicionPostal?.cancel();
  transicionPostal = undefined;
}
const fechasLeidas = new Map();
const fechaAlbum = $('dh-fecha'), postalAlbum = $('dh-postal');
// 91 · Marcapáginas en memoria. Abrir la pestaña por defecto no implica
// elegir un año. Al salir del libro no se conserva información de lectura.
let marcaLeida;
function recordarPagina() {
  const anio = album[pagina]?.anio;
  if (!anio || !S.usuario) return;
  marcaLeida = { anio, usuario:S.usuario };
  actualizarMarca();
}
export function actualizarMarca() {
  const boton = $('dc-retomar');
  if (marcaLeida && (marcaLeida.usuario !== S.usuario || !R.nCompras ||
      !album.some(a=>a.anio===marcaLeida.anio))) marcaLeida = undefined;
  boton.hidden = !marcaLeida;
  const anio = boton.querySelector('span'), texto = String(marcaLeida?.anio ?? '');
  if (anio.textContent !== texto) anio.textContent = texto;
  return marcaLeida?.anio;
}
export function retomarAlbum() {
  const anio = actualizarMarca();
  if (!anio) return;
  hojear(album.findIndex(a=>a.anio===anio));
  const destino = $('dh-album');
  destino.tabIndex = -1;
  destino.focus({preventScroll:true});
  destino.scrollIntoView({ block:'center', behavior:reducido() ? 'instant' : 'smooth' });
}
function abrirAlbum(anios) {
  const anterior = album[pagina]?.anio;
  if (bosques.open) bosques.close();
  album = anios;
  $('dh-comparar').hidden = album.length < 2;
  actualizarMarca();
  dias = diasDeCompra(R.items);
  $('dh-album').hidden = !album.length;
  if (!album.length) {
    pagina = -1;
    fechaAlbum.replaceChildren();
    $('dh-anio').textContent = $('dh-balance').textContent = '';
    cancelarTransicionPostal();
    postalAlbum.replaceChildren();
    $('dh-cara').replaceChildren();
    delete $('dh-cara').dataset.quien;
    fechasLeidas.clear();
    postalAbierta = '';
    vaciarBosque();
    return;
  }
  const indice = album.findIndex((a) => a.anio === anterior);
  $('dh-hojear').hidden = album.length === 1;
  $('dh-revivir').hidden = $('dh-peli').hidden;
  hojear(indice < 0 ? album.length - 1 : indice);
}

function hojear(indice) {
  const a = album[indice];
  if (!a) return;
  pagina = indice;
  // aria-disabled conserva el foco al llegar a la primera o última página.
  $('dh-previo').setAttribute('aria-disabled', String(indice === 0));
  $('dh-proximo').setAttribute('aria-disabled', String(indice === album.length - 1));
  $('dh-anio').textContent = String(a.anio);
  const balance = $('dh-balance');
  balance.replaceChildren(nodo('span', 'sr', `${a.anio}. `));
  if (!a.nCompras) balance.append(String(a.anio) === hoyISO().slice(0, 4) ? 'Este año, aún sin compras.' : 'Un año sin compras.');
  else balance.append(nodo('strong', null, `${entero(a.comprados)} sats`), nodo('span', null, ` en ${entero(a.nCompras)} ${a.nCompras === 1 ? 'compra' : 'compras'}.`));
  if (a.nVentas) balance.append(` Salieron ${entero(a.vendidos)} sats.`);
  const sierra = $('dh-cordillera');
  for (const pico of sierra.children) {
    const es = Number(pico.dataset.anio) === a.anio;
    pico.setAttribute('aria-pressed', String(es));
    if (es) sierra.scrollLeft = pico.offsetLeft - (sierra.clientWidth - pico.offsetWidth) / 2; // si no caben todos (un teléfono y muchos años)
  }
  pintarAnio();
  libroVivo?.irAnio(a.anio);
  const recuerdos = dias.get(a.anio) ?? [];
  $('dh-recuerdos').hidden = !recuerdos.length;
  fechaAlbum.replaceChildren(...recuerdos.map((d) => {
    const cantidad = d.compras > 1 ? ` · ${d.compras} compras` : '';
    return new Option(`${fechaCorta(d.fecha)} · +${entero(d.sats)} sats${cantidad}`, d.fecha);
  }));
  if (recuerdos.length) {
    const conservar = fechasLeidas.get(a.anio);
    fechaAlbum.value = recuerdos.find((d) => d.fecha === conservar)?.fecha ?? recuerdos.at(-1).fecha;
  }
  $('dh-bosque-t').textContent = `El bosque de ${a.anio}`;
  $('dh-bosque').hidden = !recuerdos.length;
  cuenta('bosque', `${new Set(recuerdos.map((d) => d.fecha.slice(0, 7))).size} ${new Set(recuerdos.map((d) => d.fecha.slice(0, 7))).size === 1 ? 'mes' : 'meses'}`);
  if ($('dh-bosque').open && recuerdos.length) plantarBosque();
  else vaciarBosque();
  pintarPostal();
}

function pintarPostal() {
  const anio = album[pagina].anio, mes = Number(fechaAlbum.value.slice(5, 7));
  fechasLeidas.set(anio, fechaAlbum.value);
  if (!$('dh-bosque').open) return; // la postal se dibuja al abrir los meses
  const { quien, color } = preferenciaCronista();
  const clave = `${anio}-${mes}-${quien}`;
  const cara = $('dh-cara');
  if (cara.dataset.quien !== quien) {
    cara.innerHTML = retratoCronista(quien);
    cara.dataset.quien = quien;
  }
  cara.dataset.panuelo = color;
  postalAlbum.dataset.panuelo = color;
  if (postalAbierta !== clave) {
    cancelarTransicionPostal();
    postalAlbum.innerHTML = postal(anio, mes, quien);
    if (postalAbierta && !reducido() && postalAlbum.hasAttribute('data-visible')) {
      transicionPostal = postalAlbum.firstElementChild.animate([{ opacity: .7, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }
    postalAbierta = clave;
  }
  marcarMes();
}

// El bosque se construye solo al desplegarlo. La altura describe las
// compras del mes, nunca el saldo. El mes aún en curso también cuenta.
const pinos = $('dh-pinos');
const bosques = $('d-bosques'), regla = $('db-regla'), sinCifras = $('db-sin');
const antes = $('db-antes'), despues = $('db-despues');
const sinValores = () => sinCifras.getAttribute('aria-pressed') === 'true';
const obras = ['Tienda base', 'Cerca', 'Cabaña', 'Faroles', 'Monumento'];

// Los años sin movimiento conservan la construcción del último año activo.
// Misma cumbre y misma escala en las dos láminas. Nunca se usa la meta privada.
function fichasDelBosque() {
  const refugios = refugiosPorAnio(R.items, R.meta);
  const fichas = [antes, despues].map(selector => {
    const anio = Number(selector.value);
    const fase = refugios.findLast(f => Number(f.anio) <= anio)?.fase ?? 0;
    return { anio, fase, meses: bosqueDelAnio(anio, dias.get(anio) ?? []) };
  });
  const tope = Math.max(1, ...fichas.flatMap(a => a.meses.map(m => m.sats)));
  return { fichas, tope, meta:R.meta };
}

// Una misma pareja para el paisaje, la tabla y la postal. La vista se
// descarta al cerrar o se sustituye al elegir otro año.
let pareja = null;
function pintarDatosBosques() {
  if (!pareja) return;
  const { fichas, meta } = pareja;
  const sin = sinValores();
  $('db-opciones').hidden = sin;
  for (const [i, id] of ['db-total-antes','db-total-despues'].entries()) {
    const resumen = $(id);
    resumen.replaceChildren();
    if (sin) continue;
    const activos = fichas[i].meses.filter(m => m.ultima);
    const sats = activos.reduce((s,m) => s + m.sats,0);
    const texto = activos.length === 1 ? '1 mes con compras' : activos.length + ' meses con compras';
    const cantidad = sats >= 1e7 ? compacto(sats) : entero(sats);
    resumen.append(nodo('b',null,cantidad + ' sats'), ' ', nodo('span',null,texto));
  }
  $('db-izq').textContent = sin ? 'Antes' : antes.value;
  $('db-der').textContent = sin ? 'Después' : despues.value;
  $('db-fases').textContent = sin ? 'El refugio conserva las etapas alcanzadas.' :
    'Refugio hacia ' + nombreHito(meta) + (meta < 1e8 ? ' sats' : '') + '. La altura de los pinos indica los sats comprados.';
  const filas = [nodo('tr'), ...MES_CORTO.map(() => nodo('tr'))];
  for (const [i, fila] of filas.entries()) {
    const encabezado = nodo('th', null, i ? MES_CORTO[i - 1] : 'Refugio');
    encabezado.scope = 'row';
    fila.append(encabezado);
    for (const a of fichas) {
      const m = a.meses[i - 1];
      const texto = !i ? obras[a.fase] : !m ? 'Por venir' : !m.ultima ? 'Sin compras' : sin ? 'Con compras' : entero(m.sats) + ' sats';
      const celda = nodo('td');
      if (sin || !m?.ultima) celda.textContent = texto;
      else {
        const mes = m.ultima.slice(0, 7);
        const ir = nodo('button', 'db-mes', texto);
        ir.type = 'button';
        ir.dataset.mes = mes;
        ir.setAttribute('aria-label', texto + ' · Ver compras de ' + tituloMes(mes));
        celda.append(ir);
      }
      fila.append(celda);
    }
  }
  $('db-filas').replaceChildren(...filas);
  situarCorte();
}

// Previsualización local. No se ponen años, importes ni textos del libro
// en el archivo, el nombre de descarga o la descripción.
const grabado = $('d-grabado'), papel = $('gb-vista'), guardarGrabado = $('gb-guardar');
function abrirGrabado(serie) {
  const c = nodo('canvas');
  c.setAttribute('role','img');
  $('gb-t').textContent = serie ? 'Cuatro estaciones' : 'Dos bosques';
  $('gb-nota').textContent = serie ? 'Recuerdo del valle sin datos del libro.' : 'Se verá la actividad en los árboles, sin nombres, fechas ni cifras.';
  guardarGrabado.disabled = serie;
  grabado.toggleAttribute('data-serie', serie);
  if (serie) {
    c.setAttribute('aria-label','Los tres osos saludan bajo las flores, en el aguacero, con sus piscuchas al viento y junto al árbol de diciembre.');
    cuatroEstaciones(c, matchMedia('(min-width: 1000px) and (min-height: 620px)').matches).then(() => {
      if (c.isConnected) guardarGrabado.disabled = false;
    }, () => { if (c.isConnected) $('gb-nota').textContent = 'No se pudieron traer las fotos. Cierra y vuelve a abrir.'; });
  } else {
    if (!pareja) return;
    guardarGrabado.disabled = true;
    c.setAttribute('aria-label','El mismo prado de día y de noche. Los pinos representan meses con compras. Los tres osos miran desde el sendero.');
    dosBosques(c, pareja.fichas, pareja.tope).then(() => {
      if (c.isConnected) guardarGrabado.disabled = false;
    }, () => { if (c.isConnected) $('gb-nota').textContent = 'No se pudieron traer las fotos. Cierra y vuelve a abrir.'; });
  }
  papel.replaceChildren(c);
  grabado.showModal();
  papel.scrollTop = 0;
}
$('dh-estaciones').addEventListener('click', () => abrirGrabado(true));
$('db-postal').addEventListener('click', () => abrirGrabado(false));
$('gb-cerrar').addEventListener('click', () => grabado.close());
grabado.addEventListener('close', () => {
  if (!grabado.open) alIrse(grabado, () => {
    const c = papel.firstElementChild;
    if (c) c.width = c.height = 0;
    papel.replaceChildren();
  });
});
guardarGrabado.addEventListener('click', async () => {
  const dibujo = papel.firstElementChild;
  if (!dibujo || !grabado.open) return;
  guardarGrabado.disabled = true;
  try {
    const png = await new Promise(resolve => dibujo.toBlob(resolve,'image/png'));
    if (!grabado.open || papel.firstElementChild !== dibujo) return;
    if (!png) throw new Error();
    const enlace = nodo('a');
    enlace.download = grabado.hasAttribute('data-serie') ? 'estaciones-del-valle.png' : 'dos-bosques.png';
    enlace.href = URL.createObjectURL(png);
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href),30000);
  } catch {
    if (dibujo.isConnected) $('gb-nota').textContent = 'No se pudo guardar. Intenta de nuevo.';
  } finally { if (dibujo.isConnected) guardarGrabado.disabled = false; }
});

// En un arrastre solo cambian el recorte y la posición de la guía.
function situarCorte() {
  const p = regla.valueAsNumber;
  $('db-paisaje').style.setProperty('--corte', p + '%');
  const izq = sinValores() ? 'Antes' : antes.value, der = sinValores() ? 'Después' : despues.value;
  regla.setAttribute('aria-valuetext', p === 0 ? der : p === 100 ? izq : `${izq} al ${p} %, ${der} al ${100 - p} %`);
  for (const b of $('db-mandos').children) b.setAttribute('aria-pressed', String(Number(b.dataset.pos) === p));
}
function elegirBosques(izq, der) {
  const anios = album.map(a => a.anio);
  // No se ofrecen combinaciones repetidas ni invertidas.
  antes.replaceChildren(...anios.filter(a => a < der).map(a => new Option(String(a), String(a))));
  despues.replaceChildren(...anios.filter(a => a > izq).map(a => new Option(String(a), String(a))));
  antes.value = String(izq);
  despues.value = String(der);
  pareja = fichasDelBosque();
  const { fichas, tope } = pareja;
  $('db-dibujos').innerHTML = fichas.map((a, i) => panoramaBosque(a.meses, tope, a.fase, i === 1)).join('');
  pintarDatosBosques();
}
function abrirBosques(origen = null) {
  if (album.length < 2) return;
  const fin = Math.max(1, pagina);
  regla.value = origen?.posicion ?? '50';
  sinCifras.setAttribute('aria-pressed', 'false');
  $('db-lista').setAttribute('aria-expanded', String(!!origen));
  $('db-datos').hidden = !origen;
  $('db-calendario').replaceChildren(...MES_CORTO.map(mes => nodo('span', null, mes)));
  elegirBosques(origen?.izq ?? album[fin - 1].anio, origen?.der ?? album[fin].anio);
  bosques.showModal();
  bosques.scrollTop = origen?.desplazamiento ?? 0;
}
$('dh-comparar').addEventListener('click', () => abrirBosques());
for (const s of [antes, despues]) s.addEventListener('change', () => elegirBosques(Number(antes.value), Number(despues.value)));
regla.addEventListener('input', situarCorte);
$('db-mandos').addEventListener('click', e => {
  const boton = e.target.closest('button[data-pos]');
  if (!boton) return;
  regla.value = boton.dataset.pos;
  situarCorte();
});
sinCifras.addEventListener('click', () => {
  sinCifras.setAttribute('aria-pressed', String(!sinValores()));
  pintarDatosBosques();
});
$('db-lista').addEventListener('click', () => {
  const lista = $('db-datos');
  lista.hidden = !lista.hidden;
  $('db-lista').setAttribute('aria-expanded', String(!lista.hidden));
  if (!lista.hidden) lista.scrollIntoView({ block: 'nearest', behavior: reducido() ? 'instant' : 'smooth' });
});
// 126 · El regreso pertenece a esta comparación y a esta cuenta. El
// separador y el foco se recuperan aun si la lista actualiza el libro.
const volverBosques = $('db-volver');
let origenMes;
document.addEventListener('libro:otro-periodo', olvidarOrigen);
function olvidarOrigen() {
  volverBosques.hidden = true;
  const restaurar = origenMes?.restaurar;
  origenMes = null;
  restaurar?.();
}
$('db-filas').addEventListener('click', e => {
  const mes = e.target.closest('.db-mes')?.dataset.mes;
  if (!mes || sinValores()) return;
  document.dispatchEvent(new Event('libro:otro-periodo'));
  volverBosques.textContent = '← Volver a los bosques';
  volverBosques.setAttribute('aria-haspopup','dialog');
  origenMes = { mes, usuario:S.usuario, izq:Number(antes.value), der:Number(despues.value),
    posicion:regla.value, desplazamiento:bosques.scrollTop, pagina:album[pagina]?.anio, y:scrollY };
  bosques.close();
  const {desde,hasta} = fechasDeMes(mes);
  origenMes.restaurar = verComprasEntre(desde, hasta);
  volverBosques.hidden = false;
  irAPestana('movimientos', {desplazar:false});
  volverBosques.focus({preventScroll:true});
  requestAnimationFrame(() => volverBosques.scrollIntoView({block:'center',behavior:'instant'}));
});
volverBosques.addEventListener('click', () => {
  const o = origenMes;
  olvidarOrigen();
  if (!o || o.usuario !== S.usuario) return;
  irAPestana('historia', {desplazar:false});
  if (o.galeria) {
    scrollTo({top:o.y,behavior:'instant'});
    if (o.ampliada && !$('dh-ver').hidden) ampliarPauta();
    const destino = $('dh-ver').hidden ? $('dh-lienzo') : $('dh-ver');
    destino.focus({preventScroll:true});
    return;
  }
  if (![o.izq,o.der].every(anio => album.some(a => a.anio === anio))) return;
  const indice = album.findIndex(a => a.anio === o.pagina);
  if (indice !== -1 && indice !== pagina) hojear(indice);
  $('dh-bosque').open = true;
  scrollTo({top:o.y,behavior:'instant'});
  $('dh-comparar').focus({preventScroll:true});
  abrirBosques(o);
  const destino = bosques.querySelector(`[data-mes="${o.mes}"]`) ?? $('db-lista');
  destino.focus({preventScroll:true});
  destino.scrollIntoView({block:'nearest',behavior:'instant'});
});
document.addEventListener('libro:pestana', e => {
  if (e.detail.pestana !== 'movimientos') olvidarOrigen();
});
$('db-cerrar').addEventListener('click', () => bosques.close());
bosques.addEventListener('close', () => {
  if (bosques.open) return;
  pareja = null;
  alIrse(bosques, () => {
    for (const id of ['db-dibujos','db-calendario','db-filas','db-antes','db-despues','db-izq','db-der','db-fases','db-total-antes','db-total-despues']) $(id).replaceChildren();
    regla.removeAttribute('aria-valuetext');
  });
});

function vaciarBosque() {
  mesesAlbum = [];
  $('dh-mes').textContent = '';
  pinos.replaceChildren();
}

function plantarBosque() {
  const anio = album[pagina].anio;
  mesesAlbum = bosqueDelAnio(anio, dias.get(anio) ?? []);
  const tope = Math.max(1, ...mesesAlbum.map((m) => m.sats));
  pinos.replaceChildren(...mesesAlbum.map((m, i) => {
    const b = nodo('button');
    b.type = 'button';
    b.disabled = !m.ultima;
    const cantidad = m.ultima ? `${entero(m.sats)} sats` : 'sin compras';
    b.title = `${m.nombre}, ${cantidad}`;
    b.setAttribute('aria-label', `${MES_CORTO[i]}, ${cantidad}`);
    const pino = nodo('i');
    pino.setAttribute('aria-hidden', 'true');
    if (m.ultima) {
      pino.innerHTML = abeto(i + 1);
      pino.style.height = `${Math.round(14 + m.sats / tope * 46)}px`;
      pino.style.animationDelay = `${i * 65}ms`;
      b.addEventListener('click', () => {
        fechaAlbum.value = m.ultima;
        pintarPostal();
        recordarPagina();
      });
    }
    b.append(pino, nodo('span', null, MES_CORTO[i]));
    return b;
  }));
}

function marcarMes() {
  const indice = Number(fechaAlbum.value.slice(5, 7)) - 1;
  const mes = mesesAlbum[indice];
  if (!mes) return;
  [...pinos.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === indice)));
  $('dh-mes').textContent = `${mes.nombre[0].toUpperCase()}${mes.nombre.slice(1)} · ${entero(mes.sats)} sats en ${mes.compras} ${mes.compras === 1 ? 'compra' : 'compras'}`;
}

$('dh-bosque').addEventListener('toggle', () => {
  if (!$('dh-bosque').open || !album.length || $('dh-bosque').hidden) return vaciarBosque();
  plantarBosque();
  pintarPostal();
});
fechaAlbum.addEventListener('change', () => { pintarPostal(); recordarPagina(); });
$('dh-cambiar-oso').addEventListener('click', () => elegirCronista(pintarPostal, Number(fechaAlbum.value.slice(5, 7))));
$('dh-anuario').addEventListener('click', () => { recordarPagina(); abrirAnuario(album[pagina].anio); });
$('dh-previo').addEventListener('click', () => { hojear(pagina - 1); recordarPagina(); });
$('dh-proximo').addEventListener('click', () => { hojear(pagina + 1); recordarPagina(); });
$('dh-hojear').addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const destino = { ArrowLeft: pagina - 1, ArrowRight: pagina + 1, Home: 0, End: album.length - 1 }[e.key];
  if (destino == null) return;
  e.preventDefault();
  hojear(destino);
  recordarPagina();
});
$('dh-revivir').addEventListener('click', (e) => {
  if (fechaAlbum.value) abrirPelicula({ fecha: fechaAlbum.value, desde: e.currentTarget });
});
new IntersectionObserver(entradas => {
  const visible = entradas.at(-1).isIntersecting;
  postalAlbum.toggleAttribute('data-visible', visible);
  // Quitar data-visible detiene el CSS. El paso de página usa Web Animations
  // y puede seguir activo 260 ms si se sale inmediatamente después de hojear.
  if (!visible) cancelarTransicionPostal();
}).observe(postalAlbum);
new IntersectionObserver(entradas => {
  const {target,isIntersecting}=entradas.at(-1);
  target.toggleAttribute('data-visible',isIntersecting);
}).observe($('dh-lienzo'));

// (Campamentos 68 y 504) El año en cifras, bajo su título. Solo datos (sin «tú»: vale para quien anota y para quien mira).
const MES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
let aniosLibro = { meses: 0 };
/** Las cifras del año que se lee y, debajo de cada una, las del libro entero. */
function pintarAnio() {
  const a = album[pagina];
  if (!a) return;
  const semanas = pasSellos.filter((x) => x.periodo.startsWith(`${a.anio}-`)).length, varios = album.length > 1;
  const total = (n) => varios ? `${entero(n)} en total` : '';
  const junto = (...t) => t.filter(Boolean).join('\n');
  $('dh-c-compras').textContent = entero(a.nCompras);
  $('dh-c-ritmo').textContent = junto(total(R.nCompras), aniosLibro.meses >= 2 ? `unas ${entero(Math.max(1, Math.round(R.nCompras / aniosLibro.meses)))} al mes` : '');
  $('dh-c-semanas').textContent = entero(semanas);
  $('dh-c-racha').textContent = junto(total(pasSellos.length), R.racha > 1 ? `${entero(R.racha)} seguidas` : '');
}
function pintarCifras(primera) {
  $('dh-portada').hidden = !primera;
  if (!primera) return;
  const anios = aniosTronco(R.items, hoyISO());
  pintarCordillera(anios.slice(-12));
  abrirAlbum(anios);
  const [a, m] = primera.split('-').map(Number), [ha, hm, hd] = hoyISO().split('-').map(Number);
  const meses = Math.max(0, (ha - a) * 12 + (hm - m) - (hd < Number(primera.slice(8)) ? 1 : 0)), an = Math.floor(meses / 12), me = meses % 12;
  aniosLibro = { meses };
  const partes = [an ? `${an} ${an === 1 ? 'año' : 'años'}` : '', me ? `${me} ${me === 1 ? 'mes' : 'meses'}` : ''].filter(Boolean);
  $('dh-c-desde').textContent = `${MES_CORTO[m - 1]} ${a}`;
  $('dh-c-tiempo').textContent = partes.length ? `hace ${partes.join(' y ')}` : 'este mes';
  pintarAnio();
}

const familias = [
  ['camino', 'Etapas', ['primera', 'hito', 'etapa', 'pasos', 'paso']],
  ['constancia', 'Constancia', ['constancia', 'racha']],
  ['extra', 'Compras extra', ['extra']],
  ['carta', 'Cartas abiertas', ['carta']],
];
// Campamento 141. Solo construir la postal y las fechas del filtro al abrir.
const recuerdo = $('d-recuerdo'), diaRecuerdo = $('dr-dia'), luces = $('dr-luces');
function pintarRecuerdo(luz) {
  const {epoca,html} = valleDeFecha(diaRecuerdo.value,Number(luz.value));
  for (const b of luces.children) b.setAttribute('aria-pressed', String(b===luz));
  $('dr-arte').innerHTML = html;
  $('dr-nota').textContent = `${luz.textContent} · Época ${epoca}. Recreación sin cotización.`;
}
// 148 · Los botones de fecha solo existen al desplegar la Línea. El
// selector conserva un día por fecha y el nombre del recuerdo pulsado.
function activarFechas() {
  if (!$('dh-sec-linea').open) return;
  for (const t of $('dh-linea').querySelectorAll('time')) {
    if (t.firstElementChild) continue;
    const b = nodo('button','h-fecha-valle',t.textContent);
    b.type='button';
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label', t.textContent+' · Ver el valle');
    t.replaceChildren(b);
  }
}
$('dh-sec-linea').addEventListener('toggle',activarFechas);
$('dh-linea').addEventListener('click',e=>{
  const boton=e.target.closest('.h-fecha-valle');
  if (boton) abrirRecuerdo(boton.closest('time'));
});
$('dh-recuerdo').addEventListener('click',()=>abrirRecuerdo());
function abrirRecuerdo(origen) {
  const momentos = new Map();
  for (const li of $('dh-linea').querySelectorAll('.h-ev:not([hidden])')) {
    for (const tiempo of li.querySelectorAll('time')) {
      const fecha=tiempo.dateTime;
      if (momentos.has(fecha) && tiempo !== origen) continue;
      const titulo = tiempo.closest('li').querySelector('strong, summary span, b')?.textContent;
      momentos.set(fecha, titulo ? `${tiempo.textContent} · ${titulo}` : tiempo.textContent);
    }
  }
  if (!momentos.size) return;
  diaRecuerdo.replaceChildren(...Array.from(momentos,([f,t])=>new Option(t,f)));
  if (origen) diaRecuerdo.value=origen.dateTime;
  pintarRecuerdo(luces.querySelector('[value="17.6"]'));
  recuerdo.showModal();
  diaRecuerdo.focus();
}
diaRecuerdo.addEventListener('change',()=>pintarRecuerdo(luces.querySelector('[aria-pressed="true"]')));
for (const b of luces.children) b.addEventListener('click',()=>pintarRecuerdo(b));
$('dr-cerrar').addEventListener('click',()=>recuerdo.close());
recuerdo.addEventListener('close',()=>{
  if (!recuerdo.open) alIrse(recuerdo,()=>{ diaRecuerdo.replaceChildren(); $('dr-arte').replaceChildren(); });
});
const filtroMomentos = $('dh-momentos');
function filtrarMomentos() {
  const grupos = familias.find(([id]) => id === filtroMomentos.value)?.[2];
  let n = 0, anio = '';
  for (const li of $('dh-linea').children) {
    if (li.classList.contains('h-mas')) {
      li.hidden = Boolean(grupos && !grupos.includes('extra'));
      continue;
    }
    li.hidden = Boolean(grupos && !grupos.includes(li.dataset.clase));
    if (li.hidden) continue;
    li.toggleAttribute('data-inicio', li.dataset.anio !== anio);
    anio = li.dataset.anio;
    n++;
  }
  $('dh-encontrados').classList.toggle('sr', !grupos);
  $('dh-encontrados').textContent = `${n} ${n === 1 ? 'momento' : 'momentos'}`;
}
filtroMomentos.addEventListener('change', filtrarMomentos);

// La tarjeta se dibuja al acercarse a Línea. Los módulos de las postales
// no participan en el arranque del saldo ni en el modo TV.
const portadaLinea=$('dh-memoria');
const plantillaRecuerdos=document.createElement('template');
plantillaRecuerdos.content.append(...portadaLinea.childNodes);
let pendienteLinea=null;
// El libro ya montado (recuerdos.js: presentar). El año y el recuerdo se siguen el uno al otro.
let libroVivo=null;
function leerAnio(anio) {
  const i=album.findIndex(a=>a.anio===anio);
  if(i>=0&&i!==pagina) { hojear(i); recordarPagina(); }
}
function mostrarEnLinea(ficha,boton) {
  if(ficha.id!=null) { abrirComprobante('c'+ficha.id,boton); return; }
  if(ficha.carta!=null) { abrirCarta(ficha.carta); return; }
  const fila=$('dh-linea').querySelectorAll(':scope > .h-ev')[ficha.posicion];
  if(!fila)return;
  if(fila.hidden) { filtroMomentos.value=''; filtrarMomentos(); }
  $('dh-sec-linea').open=true;
  fila.tabIndex=-1;
  fila.focus({preventScroll:true});
  fila.scrollIntoView({block:'center',behavior:reducido()?'instant':'smooth'});
}
async function dibujarRecuerdos(){
  const trabajo=pendienteLinea;
  if(!trabajo||trabajo.enCurso||!portadaLinea.hasAttribute('data-visible'))return;
  trabajo.enCurso=true;
  const cargar=nombre=>{
    const url=new URL('./'+nombre+'.js',import.meta.url);
    url.search=new URL(import.meta.url).search;
    return import(url.href);
  };
  try {
    const [{recuerdos,presentar},{abrirLibro}]=await Promise.all([cargar('recuerdos'),cargar('libro-abierto')]);
    if(trabajo!==pendienteLinea)return;
    const lista=recuerdos(R.items,trabajo.eventos);
    if(lista.length) {
      libroVivo=presentar(portadaLinea,$('dh-indice'),lista,abrirLibro,mostrarEnLinea,leerAnio);
      libroVivo.irAnio(album[pagina].anio);
    } else { portadaLinea.hidden=true; $('dh-indice').replaceChildren(); }
  } catch (error) {
    // La línea completa sigue disponible aunque falle la descarga del dibujo.
    if(trabajo!==pendienteLinea)return;
    portadaLinea.hidden=true;
    $('dh-indice').replaceChildren();
    console.warn('Recuerdos sin ilustrar.',error.name);
  }
  pendienteLinea=null;
  portadaLinea.removeAttribute('aria-busy');
}
new IntersectionObserver(entradas=>{
  portadaLinea.toggleAttribute('data-visible',entradas.at(-1).isIntersecting);
  dibujarRecuerdos();
}).observe(portadaLinea.parentElement); // con el índice del año, que en el teléfono queda debajo

// 469 · La pared de fotos se pide al entrar en Historia, bastante antes de llegar a ella: al colgarse crece, y si creciera a la vista empujaría lo
// de abajo. Se vuelve a mirar cada vez que asoma: el 31, a las tres y media, cambia sola.
const paredFotos=$('dh-fotos');
async function colgarFotos() {
  if(!paredFotos.hasAttribute('data-visible') || !R.nCompras)return;
  const url=new URL('./pared-fotos.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  try {
    const {pared}=await import(url.href), primera=R.items.reduce((a,c)=>c.tipo!=='venta' && (!a || c.fecha<a)?c.fecha:a,'');
    if(primera)pared(paredFotos,primera);
  } catch (error) { console.warn('La foto de fin de año no se pudo colgar.',error.name); }
}
new IntersectionObserver(entradas=>{
  paredFotos.toggleAttribute('data-visible',entradas.at(-1).isIntersecting);
  colgarFotos();
},{rootMargin:'4000px 0px'}).observe(paredFotos);

function colocarRecuerdos(eventos) {
  // La plantilla inicial nunca contiene datos. Al cambiar de libro se
  // retiran tanto el dibujo anterior como sus eventos y controles.
  libroVivo=null;
  // (647) El índice llega con el dibujo: mientras tanto tiene guardados sus renglones, y lo de abajo no se corre.
  const anio=String(album[pagina]?.anio), suyos=eventos.filter(e=>e.clase!=='hoy'&&e.fecha?.startsWith(anio)).length;
  $('dh-indice').replaceChildren(...Array.from({length:Math.min(6,suyos)},()=>{ const i=document.createElement('i'); i.className='rv-hueco'; return i; }));
  portadaLinea.replaceChildren(plantillaRecuerdos.content.cloneNode(true));
  portadaLinea.hidden=!eventos.length;
  pendienteLinea=eventos.length?{eventos}:null;
  portadaLinea.setAttribute('aria-busy',String(!!pendienteLinea));
  dibujarRecuerdos();
}

function prepararMomentos(eventos) {
  colocarRecuerdos(eventos);
  if (recuerdo.open) recuerdo.close();
  const anterior = filtroMomentos.value;
  const tipos = new Set(eventos.map((e) => e.clase));
  const opciones = familias.filter(([, , clases]) => clases.some((c) => tipos.has(c)));
  $('dh-filtros').hidden = opciones.length < 2;
  filtroMomentos.replaceChildren(new Option('Todo el camino', ''), ...opciones.map(([id, texto]) => new Option(texto, id)));
  if (opciones.length > 1 && opciones.some(([id]) => id === anterior)) filtroMomentos.value = anterior;
  filtrarMomentos();
}

// Un fallo de lectura de las compras no es la primera página de un libro.
function primeraHistoria() {
  const vacio=$('dh-vacio');
  vacio.hidden=R.nCompras > 0;
  if (R.nCompras) return;
  const error=S.errorCarga;
  const mensaje=error ? 'No se pudo cargar la historia.' :
    vozLibro() ? 'El viaje empieza con la primera compra.' : 'El viaje empieza con tu primera compra.';
  vacio.innerHTML = `${primeraPagina(true)}${osito(error ? 'confundido' : 'mochila', { cumple: cumpleDeHoy() })}<span class="dh-principio">${mensaje}</span>`;
  if (error) {
    const boton=nodo('button','secundario','Volver a intentar');
    boton.type='button';
    boton.id='dh-reintentar';
    boton.addEventListener('click',async ()=>{
      boton.disabled=true;
      try { await cargarCompras(); }
      finally {
        boton.disabled=false;
        if (document.activeElement===document.body && !document.querySelector('dialog[open]')) {
          const destino=boton.isConnected ? boton : $('t-historia');
          destino.focus({preventScroll:true});
        }
      }
    });
    vacio.append(boton);
  } else if (esAdmin()) {
    const boton=nodo('button','','Anotar primera compra');
    boton.type='button';
    boton.id='dh-iniciar';
    boton.addEventListener('click',()=>abrirHoja());
    vacio.append(boton);
  }
}

export function pintarHistoria() {
  guardarTaller();
  if (atril.open) guardarPauta();
  const lista = $('dh-linea'), med = $('dh-medallas');
  lista.textContent = '';
  med.textContent = '';
  primeraHistoria();
  $('dh-cuerpo').hidden = !R.nCompras;
  if (!R.nCompras) { parar(); datos = null; prepararHilos(null); abrirAlbum([]); pintarCordillera([]); prepararMomentos([]); return; }
  prepararGaleria();
  seleccion = null;
  // 147 · Portada, galería y pasaporte comparten las semanas de este
  // dibujo. Al cambiar de usuario, día o movimientos se calculan de nuevo.
  const tejido = semanasManta(R.items, hoyISO());
  pintarObjeto(false, tejido, visitaEstrella?.dia);
  requestAnimationFrame(centrarVista);
  pintarHoy(tejido);
  colgarFotos();
  const peli = hayPelicula();
  $('dh-peli').hidden = !peli;
  // (Campamento 29) La cabina del teleférico con los tres asomados: la película es «subir». Decorativa; el botón no cambia.
  if (peli && !$('dh-peli').querySelector('.oso-ilu')) $('dh-peli').insertAdjacentHTML('beforeend', foto('pelicula', [160, 103], 'oso-ilu'));
  $('dh-peli-d').textContent = `Cómo subió ${vozLibro() ? 'el libro' : 'tu libro'}, de la primera compra a hoy, sobre la montaña de hoy.`;
  const ms = medallas(R), ganadas = ms.filter((m) => m.ganada).length;
  for (const [tipo, titulo] of [['compras','Compras'],['tiempo','Tiempo en el valle']]) {
    const serie = nodo('section'), cab = nodo('h4',null,titulo), estuche = nodo('ul','medallas');
    serie.dataset.serie = tipo;
    const piezas = ms.filter(m => m.tipo === tipo);
    const n = piezas.filter(m => m.ganada).length;
    cab.append(nodo('span',null,`${n} ${n === 1 ? 'ganada' : 'ganadas'}`));
    serie.append(cab,estuche);
    med.append(serie);
    // La que se está tallando ya se ve en el taller, al lado (504). Aquí deja su hueco solo si la puerta estaría vacía.
    for (const m of piezas) if (m.ganada || !n) estuche.append(insignia(m, 'En el taller'));
  }
  pintarTaller(ms);
  // Sellos de lacre (13B): uno por cada etapa que ya cruzaste.
  const ss = sellos(R), caja = $('dh-sellos');
  $('dh-sellos-caja').hidden = !ss.length;
  const una = (n, x, y) => `${n} ${n === 1 ? x : y}`;
  $('vi-cuenta').textContent = [ganadas ? una(ganadas, 'medalla', 'medallas') : 'La primera medalla está en el taller', ...(ss.length ? [una(ss.length, 'sello', 'sellos')] : [])].join(' y ');
  caja.textContent = '';
  for (const [k, x] of ss.entries()) {
    const li = nodo('li', 'sello');
    li.insertAdjacentHTML('beforeend', lacre(x.m));
    li.append(nodo('b', null, x.m >= 1e8 ? x.nombre : `${x.nombre} sats`), nodo('small', null, fechaLarga(x.fecha)));
    const subida = textoSubida(x, k === 0); // (69 · 43) cuánto costó llegar
    if (subida) li.append(nodo('small', 'sello-d', subida));
    li.title = textoSello(x);
    caja.append(li);
  }
  pintarPasaporte(tejido);
  pintarLugares();
  const { eventos, extrasOcultas } = historia(R, undefined, { libro: vozLibro(), cartas: S.capsulas });
  libroVivo = null; // el de los datos anteriores ya no manda
  pintarCifras(eventos.find((e) => e.clase === 'primera')?.fecha);
  cuenta('linea', `${eventos.length} ${eventos.length === 1 ? 'momento' : 'momentos'}`);
  for (const e of eventos) {
    const li = nodo('li', `h-ev h-${e.clase}`);
    li.dataset.clase = e.clase;
    li.dataset.anio = e.fecha.slice(0, 4);
    const t = nodo('time', null, fechaLarga(e.fecha));
    t.dateTime = e.fecha;
    const cuerpo = nodo('div');
    if (e.clase === 'pasos') {
      // Las etapas intermedias de un tramo ya cerrado (campamento 21): un renglón que se despliega con cada una y su fecha.
      const det = nodo('details'), sum = nodo('summary');
      sum.append(nodo('span', null, e.titulo), nodo('small', null, e.detalle.replace(/^Entre/, 'entre')));
      const ul = nodo('ul');
      for (const x of e.pasos) {
        const li2 = nodo('li');
        const tm = nodo('time', null, fechaLarga(x.fecha));
        tm.dateTime = x.fecha;
        const nombre = x.m >= 1e8 ? nombreHito(x.m) : `${nombreHito(x.m)} sats`;
        li2.append(nodo('b', null, nombre), tm);
        li2.append(deLaLlegada(x.m, x.fecha, nombre, peli));
        ul.append(li2);
      }
      det.append(sum, ul);
      cuerpo.append(det);
      li.append(t, cuerpo);
      lista.append(li);
      continue;
    }
    const tit = nodo('strong');
    if (e.clase === 'extra') tit.insertAdjacentHTML('beforeend', `${ico('rayo')} `);
    tit.append(document.createTextNode(e.titulo));
    cuerpo.append(tit);
    if (e.detalle) cuerpo.append(nodo('p', null, e.detalle));
    if (e.clase === 'carta') {
      const leer = nodo('button', 'enlace h-leer', 'Leer la carta');
      leer.type = 'button';
      leer.append(nodo('span', 'sr', ` abierta el ${fechaLarga(e.fecha)}`));
      leer.addEventListener('click', () => abrirCarta(e.carta));
      cuerpo.append(leer);
    }
    const msg = e.clase === 'hito' ? S.mensajes.find((x) => x.hito === e.m && !x.sellado)?.texto : null;
    if (msg) cuerpo.append(nodo('p', 'h-msg', `«${msg}»`)); // la frase que dejó el dueño en esa bandera (15A)
    // El libro de cumbre de ese campamento (19): quién firmó y el botón para abrirlo. Aquí siguen a mano los campamentos de abajo, que la
    // montaña deja de dibujar cuando el libro sube.
    const fs = e.clase === 'hito' && [1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12].includes(e.m) ? firmasDe(S.firmas, e.m) : null;
    if (fs && (fs.length || R.sats >= e.m)) {
      const b = nodo('button', 'enlace h-firmas', `Libro de cumbre: ${textoFirmantes(fs).replace(/^./, (c) => c.toLowerCase())}`);
      b.type = 'button';
      b.addEventListener('click', () => document.dispatchEvent(new CustomEvent('libro:firmas', { detail: { hito: e.m, alcanzado: R.sats >= e.m } })));
      cuerpo.append(b);
    }
    if (['hito', 'etapa', 'paso'].includes(e.clase) && e.fecha) cuerpo.append(deLaLlegada(e.m, e.fecha, e.m >= 1e8 ? nombreHito(e.m) : `${nombreHito(e.m)} sats`, peli));
    li.append(t, cuerpo);
    lista.append(li);
  }
  if (extrasOcultas) lista.insertBefore(nodo('li', 'h-mas', `Y ${extrasOcultas} compras extra más, más antiguas.`), lista.lastElementChild);
  prepararMomentos(eventos);
  activarFechas();
}
