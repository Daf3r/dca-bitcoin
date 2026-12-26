// 258 · Las banderas de la montaña y las primeras llegadas del libro son
// permanentes. Entre ellas caben paradas cortas que dependen de las compras.
// Solo se lee el libro ya ordenado. Nada de cotizaciones, red o almacenamiento.
import { entero, etapasHasta, hoyISO, semana, simularAportes } from './calculos-portada.js';
import { MAPA } from './mapa.js';

// Los seis de siempre. Las paradas de antes del paseo (orilla.js) los toman por turnos; los trajes del guía salen de ellos.
export const lugares = [
  ['faro','Mirador del faro'], ['molino','Molino del río'],
  ['tren','Paso del pinar'], ['cristal','Jardín de cristal'],
  ['nido','Nido de nubes'], ['cabina','Teleférico'],
];
export const TOPE_SATS = 21_000_000 * 1e8;
// La misma escala del libro en una tabla acotada. No recorrer todas
// las banderas por cada paso de un historial largo.
const hitos = etapasHasta(TOPE_SATS);
function siguienteHito(saldo) {
  let a=0,b=hitos.length;
  while (a<b) {
    const m=(a+b)>>1;
    if (hitos[m]<=saldo) a=m+1;
    else b=m;
  }
  return hitos[a] ?? TOPE_SATS;
}
const VENTANA = 26;
// (516) El paseo de la orilla empieza en la última parada corriente de antes de este día. Una fecha fija: así el número de una
// parada, que dice su lugar, no cambia con las compras que vengan.
const PASEO = '2026-12-12';
const bosque = [0,10_000,25_000,50_000,75_000,100_000];
function primeras(saldo) {
  if (!saldo || saldo>=bosque[bosque.length-1]) return [];
  const i=bosque.findIndex(n=>n>saldo);
  return bosque.slice(i,i+3).map((m,j)=>({
    desde:bosque[i+j-1],m,orden:i+j-1,etapas:0,permanente:m===100_000,
  }));
}
const mediana = (valores) => {
  valores.sort((a,b)=>a-b);
  const i = valores.length >> 1;
  return valores.length % 2 ? valores[i] : (valores[i-1] + valores[i]) / 2;
};

// Una compra dividida en varios pagos cuenta como una sola semana.
// Para dos compras quincenales o mensuales se deja espacio también
// al último periodo. Las semanas vacías no desaparecen del divisor.
function observar(filas, actual, huboRitmo) {
  const normales = filas.filter(f=>f.compras>0);
  const sin = motivo => ({ritmo:null,motivo});
  if (normales.length < 3) return sin(huboRitmo ? 'pausa' : 'historial');
  const ultima = normales.at(-1).semana;
  const intervalos = normales.slice(1).map((f,i)=>f.semana-normales[i].semana);
  const cada = Math.min(4,Math.max(1,Math.round(mediana(intervalos))));
  if (actual-ultima > Math.max(3,2*cada)) return sin('pausa');
  const semanas = Math.max(actual+1,ultima+cada)-normales[0].semana;
  // Tres de las cinco últimas semanas activas con menos de dos tercios
  // del aporte típico bastan para acortar un tramo. Una o dos distintas
  // no bastan. Conservar el intervalo y todas las salidas del semestre.
  const habitual = mediana(normales.map(f=>f.compras));
  const ultimas = normales.slice(-5);
  const reciente = normales.length>=6 && ultimas.filter(f=>3*f.compras<2*habitual).length>=3;
  const aporteSats = reciente ? mediana(ultimas.map(f=>f.compras)) : habitual;
  const centavos = mediana((reciente?ultimas:normales).map(f=>f.centavos));
  // Un ingreso aislado no se convierte en la nueva cuota. Si el total
  // observado es menor se usa ese total. Restar las salidas una sola vez.
  const compras = normales.reduce((a,f)=>a+f.compras,0);
  const salidas = filas.reduce((a,f)=>a+f.salidas,0);
  const neto = Math.min(compras,aporteSats*normales.length) - salidas;
  if (neto<=0) return sin('salidas');
  return { motivo:'', ritmo:{
    porSemana:neto/semanas, reciente, semanas, activas:normales.length, salidas,
    aporteSats:Math.max(1,Math.floor(aporteSats)), aporteUSD:Math.round(centavos)/100,
    frecuencia:cada>2 ? 'mes' : cada===2 ? 'dos-semanas' : 'semana',
  } };
}

function agregar(filas,c,s) {
  if (c.tipo!=='venta' && c.extra) return;
  if (filas.at(-1)?.semana!==s) filas.push({semana:s,compras:0,centavos:0,salidas:0});
  const f=filas.at(-1);
  if (c.tipo==='venta') f.salidas+=c.sats;
  else {
    f.compras+=c.sats;
    f.centavos+=Math.round(100*c.monto);
  }
}

function recortar(filas,s) {
  while (filas.length && filas[0].semana<=s-VENTANA) filas.shift();
}

// Alrededor de dos semanas netas. Si el hito permanente está a tres
// semanas o menos, se llega a él sin interponer una segunda bandera.
// La cuadrícula se calcula sobre el paso, nunca sobre todo el saldo.
function escala(desde,porSemana,hito=siguienteHito(desde)) {
  if (hito-desde<=porSemana*3) return hito;
  const paso = Math.max(1,2*porSemana);
  const unidad = Math.max(1,Math.round(10**Math.floor(Math.log10(paso))/4));
  return Math.min(hito,Math.max(desde+1,Math.round((desde+paso)/unidad)*unidad));
}

/** `orden` cuenta todas las paradas; `etapas`, cuántas de las anteriores eran etapas de la montaña. */
function siguientes(desde,porSemana,{orden,etapas}) {
  const paradas = [];
  while (paradas.length < 3 && desde < TOPE_SATS) {
    const hito = siguienteHito(desde);
    const m = escala(desde,porSemana,hito);
    const permanente=m===hito && m!==TOPE_SATS;
    paradas.push({desde,m,orden:orden++,etapas,permanente});
    if (permanente) etapas++;
    desde=m;
  }
  return paradas;
}

/**
 * Reconstruye el tramo desde la llegada anterior, sin correr la meta
 * cada vez que cambia el precio o se abre el libro otro día.
 * @param {{items:Array<{fecha:string, tipo:string, extra?:boolean, sats:number, satsAcum:number, monto:number}>, sats:number}} libro
 * @param {string} [hoy]
 */
export function rumboDelLibro(libro,hoy=hoyISO()) {
  const filas=[];
  let paradas=[], maximo=0, sigue={orden:0,etapas:0}, huboRitmo=false;
  // Solo las alturas alcanzadas por primera vez dejan recuerdo.
  // Las etapas históricas conservan su propio registro.
  const pasadas=[];
  const trasDe=p=>({orden:p.orden+1,etapas:p.etapas+(p.permanente?1:0)});
  const recordar=(p,fecha)=>{
    pasadas.push({...p,fecha});
    sigue=trasDe(p);
  };
  let previa='', s=0, anterior=null, aprendiendo=0, retomado=false;
  const actual=semana(hoy);
  for (const c of libro.items) {
    if (c.fecha>hoy) break;
    if (c.fecha!==previa) {
      previa=c.fecha;
      s=semana(previa);
      recortar(filas,s);
    }
    agregar(filas,c,s);
    const saldo=c.satsAcum;
    if (c.tipo==='venta') {
      // Si se desciende por debajo del inicio, el regreso puede volver
      // a verse en el mapa. La llegada original sigue siendo la primera.
      if (paradas.length && saldo<paradas[0].desde) {
        const p=paradas[0];
        const hito=siguienteHito(saldo);
        const m=Math.min(p.m,hito);
        paradas[0]={...p,desde:saldo,m,permanente:m===hito && m!==TOPE_SATS};
        if (m<p.m) paradas.splice(1);
      }
      continue;
    }
    // Antes de aprender el ritmo ya se ven las tres señales de la
    // entrada. Solo recordar la última de las que estaban a la vista.
    if (!huboRitmo) {
      const primera=primeras(saldo-c.sats).filter(p=>p.m<=saldo && p.m>maximo).at(-1);
      if (primera) recordar(primera,c.fecha);
    }
    let base=saldo, llegada=false;
    // Una extra puede cruzar las tres paradas a la vez. La siguiente
    // ruta se traza desde el nuevo saldo, sin generar miles de visitas.
    for (const p of paradas) {
      if (saldo<p.m) break;
      llegada=true;
      if (p.m>maximo) recordar(p,c.fecha);
      base=p.m;
    }
    maximo=Math.max(maximo,saldo);
    const nuevaSemana=!c.extra && s!==anterior;
    if (!c.extra) {
      if (anterior!==null && s-anterior>=VENTANA) retomado=true;
      anterior=s;
    }
    if (!llegada && !nuevaSemana) continue;
    const {ritmo}=observar(filas,s,huboRitmo);
    if (!ritmo) {
      if (llegada) paradas=paradas.filter(p=>p.m>saldo);
      continue;
    }
    if (llegada) paradas=[];
    const inicial = huboRitmo ? null : primeras(saldo-c.sats)[0];
    huboRitmo=true;
    // Tras un cambio sostenido de presupuesto, cabe una parada antes
    // de la anterior. Un gasto o una extra por sí solos no la desplazan.
    const reanudar=retomado;
    retomado=false;
    if (paradas.length) {
      // Si ya no queda ninguna semana del ciclo anterior, las tres
      // nuevas bastan para acortar el camino tras la pausa.
      const falta=paradas[0].m-saldo;
      if ((reanudar || ritmo.reciente) && falta>3*ritmo.porSemana) aprendiendo=3;
      else aprendiendo = falta>6*ritmo.porSemana ? aprendiendo+1 : 0;
      if (aprendiendo<3) continue;
    }
    aprendiendo=0;
    if (base<saldo && escala(base,ritmo.porSemana)<=saldo) base=saldo;
    paradas=siguientes(base,ritmo.porSemana,sigue);
    // Si se aprende a pocos pasos de la primera señal, no alejarla.
    if (inicial && inicial.m>saldo && inicial.m<paradas[0]?.m) {
      paradas=[inicial,...siguientes(inicial.m,ritmo.porSemana,trasDe(inicial)).slice(0,2)];
    }
  }
  recortar(filas,actual);
  const lectura=observar(filas,actual,huboRitmo);
  // La vista previa de celebraciones puede mostrar un saldo simulado
  // diferente del libro. Tampoco se extrapolan fechas futuras.
  const cierre=libro.items.at(-1);
  if ((cierre && cierre.fecha>hoy) || (cierre?.satsAcum??0)!==libro.sats) {
    return {paradas:[],pasadas:[],ultima:null,ritmo:null,motivo:'historial'};
  }
  if (!huboRitmo) paradas=primeras(libro.sats);
  return { ...lectura,...enTurnos(pasadas,paradas) };
}

/** (516) A cada parada, su `turno` en el paseo: cuántas corrientes van desde donde empieza. Las etapas no lo gastan, y las de antes
 * del paseo no lo tienen. (667) En un mapa con paradas propias, `suya` es su cuenta desde el día en que empezaron: las de antes no la llevan. */
export function enTurnos(pasadas,paradas,desde=MAPA.desde) {
  const inicio=pasadas.filter(p=>!p.permanente && p.fecha<PASEO).at(-1);
  const de=inicio ? inicio.orden-inicio.etapas : 0;
  const previa=desde && pasadas.filter(p=>!p.permanente && p.fecha<desde).at(-1), previas=previa ? previa.orden-previa.etapas+1 : 0;
  const poner=({etapas,...p})=>({...p,turno:inicio && p.orden<inicio.orden ? null : p.orden-etapas-de,
    ...(desde && !(p.fecha<desde) && {suya:p.orden-etapas-previas})});
  const antes=pasadas.map(poner);
  return {pasadas:antes,ultima:antes.at(-1)??null,paradas:paradas.map(poner)};
}

// 261 · Una sola estampa para el punto más alto recién estrenado.
// Si el libro cambió en paralelo, la reconstrucción siguiente manda.
export function paradaEstrenada(antes,despues,id,paradas) {
  const c=despues.items.at(-1);
  if (!paradas.length || !c || c.id!==id || c.tipo!=='compra'
    || despues.items.length!==antes.items.length+1
    || despues.sats!==antes.sats+c.sats) return null;
  const maximo=antes.items.reduce((m,x)=>Math.max(m,x.satsAcum),antes.sats);
  const ultima=paradas.filter(p=>p.m>maximo && p.m<=despues.sats).at(-1);
  return ultima && !ultima.permanente ? ultima : null;
}

/**
 * 434 · La parada que una compra tenía delante aquel día, para su comprobante. Se recorre el libro solo hasta ella: así un recibo
 * antiguo conserva su destino y el de la última compra coincide con el Resumen. `p` y `q` (0 a 1) son el avance antes y después.
 * @param {Array<{id:number, fecha:string, tipo:string, extra?:boolean, sats:number, satsAcum:number, monto:number}>} items
 * @param {number} id
 */
export function tramoDeCompra(items,id) {
  const i=items.findIndex(c=>c.id===id), c=items[i];
  if (!c || c.tipo==='venta') return null;
  const hasta=n=>n ? rumboDelLibro({items:items.slice(0,n),sats:items[n-1].satsAcum},c.fecha).paradas : [];
  const despues=c.satsAcum, antes=despues-c.sats;
  const previas=hasta(i), llegada=previas.filter(p=>p.m<=despues).at(-1);
  const {desde,m}=llegada ? {desde:previas[0].desde,m:llegada.m} : hasta(i+1)[0] ?? {};
  if (!m) return null;
  const en=saldo=>Math.max(0,Math.min(1,(saldo-desde)/(m-desde)));
  return {desde,m,llega:Boolean(llegada),p:en(antes),q:en(despues)};
}

// 259 · El simulado no se mezcla con el recorrido real. El aporte único
// ocurre hoy. El primero de los periódicos ocurre al final del periodo.
// Se redondea cada compra a sats enteros por separado.
export function compararAportes(falta,{importe,unidad,cada,adicional=0},precio,hoy=hoyISO()) {
  if (falta>TOPE_SATS || !Number.isFinite(adicional) || adicional<0) return null;
  const simular = (faltan,monto) => simularAportes(faltan,monto,unidad,precio,cada,hoy);
  const habitual=simular(falta,importe);
  if (!habitual || habitual.aporte>TOPE_SATS) return null;
  const extra=adicional===0 ? 0 : simular(0,adicional)?.aporte;
  if (extra==null || extra>TOPE_SATS) return null;
  const resta=Math.max(0,falta-extra);
  const conExtra=extra ? simular(resta,importe) : habitual;
  if (!conExtra) return null;
  return {habitual,extra,resta,conExtra,ahorra:habitual.n-conExtra.n};
}

// 260 · Redondear hacia arriba. El ritmo proviene del libro en sats,
// no de una fecha de compra fija ni del precio de la pantalla.
export function plazoCercano(falta,ritmo) {
  if (!ritmo || !(ritmo.porSemana>0) || !(falta>0)) return '';
  const semanas=falta/ritmo.porSemana;
  const meses=semanas*7*12/365.25;
  if (meses>60) return 'Más de cinco años';
  return semanas<=12 ? `≈ ${Math.ceil(semanas)} ${semanas<=1?'semana':'semanas'}` : `≈ ${Math.ceil(meses)} meses`;
}
/** Lo mismo, dicho entero: «Unas 3 semanas». */
export const plazoHablado = (falta, ritmo) => plazoCercano(falta, ritmo).replace(/^≈ 1 semana$/, 'Alrededor de una semana').replace(/^≈ (.+) semanas$/, 'Unas $1 semanas').replace(/^≈ (.+) meses$/, 'Unos $1 meses');

/** (522) De dónde sale el ritmo: lo leen la próxima parada (Resumen) y «Tus metas». Sin ritmo, `titulo` dice por qué. */
export function explicarRitmo({ ritmo, motivo }) {
  const base = 'Hasta 26 semanas (182 días). Se agrupan las compras habituales por semana, se limita el peso de las grandes y se restan ventas y gastos. Las extras solo suman al saldo.'
    + (ritmo?.reciente ? ' Se acortó el paso porque bajaron los aportes en al menos tres de las últimas cinco semanas con compras.' : '');
  if (ritmo) return { titulo: '', detalle: `${ritmo.porSemana < 1 ? '<1' : entero(ritmo.porSemana)} sats netos por semana · ${ritmo.activas} de ${ritmo.semanas} semanas con compras habituales.`, base };
  const [titulo, detalle] = {
    pausa: ['Ritmo en pausa', 'Hace tiempo que no hay compras habituales. En Gráficos se puede simular un aporte.'],
    salidas: ['Sin avance neto', 'Las salidas igualan o superan el ritmo habitual.'],
  }[motivo] ?? ['Aprendiendo el ritmo', 'Se necesitan compras habituales en tres semanas distintas.'];
  return { titulo, detalle, base };
}
