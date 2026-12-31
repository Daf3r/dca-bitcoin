// Pruebas de los cálculos puros del frontend. Uso: node tests/test_lib.mjs
import { informePeriodo, simularDca, csvInforme } from '../app/static/analisis.js';
import { diasDelValle, celebracionesDe } from '../app/static/dias-del-valle.js';
import { especies, figuraFauna, paraje, faunaAhora } from '../app/static/arte-fauna.js';
import * as L69 from '../app/static/lib.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  descripcionMontana, fechasDeMes, ultimoMovimiento, movimientosLista, ordenarMovimientos, filtrarMovimientos, agruparPorMes, serieCostoPromedio, masMovieron, serieSatsAcum, semanasDetalle, tramosCaida, variacionAyer, satsPorDolar, serieSatsPorDolar, perfilDolar, usdSignoCorto, numCorto, etiquetasUsadas, partirEtiquetas,
  pasoDeTalla, escalaMontana, altitud, metaSiguiente, nombreHito, textoCampamento, historia, medallas, hayAurora, acentoDe, cruzo1Btc, iluminacionLunar, textoMeses, resumen, serieGrafico, ubicar, muestrear, hoyISO, ZONA, precioDelDia, estimarMonto, mempoolUrl, extraerTxid, etapaSiguiente, etapaAnterior, etapasHasta, etapasCruzadas, novedades, avisosAlAnotar, constanciaCruzada, proximosHitosConstancia, tocaComprar, costoTrasCompra, caidaGrande, reposicion, montoHabitual, equilibrio, haceCuanto, serieValor, ticksDolares, ticksPrecio, costoVsPromedio, ubicacionSats, walletNeto, walletNetoDe, nombreWallet,
  satsEn, haceUnAnio, eco, fraccionAnio, aniosTronco, estrellasConstelacion, piedrasTorre, textoTronco, textoConstelacion, textoTorre, textoAnio, semanasManta, textoManta, textoSemanaManta, enLetras, datosCertificado, textoCertificado, sellos, textoSello, textoSubida, estratosMes, textoEstratos, textoEstrato, nombreSemana, sellosSemana, selloNuevo, textoSelloSemana, textoPasaporte, partitura, PASOS_HZ, textoPartitura, textoAnioPartitura, textoNota, etapasFuturas, mananaISO, diario, textoDiario, piedritasPorCompra, textoPiedritas, ultimaPiedrita, cumpleHoy, textoCumple, textoCumpleFecha, muestrasSismo, medianocheSV, numeroBonito, efemeride, lluviaEstrellas, aniversario, enPupusas, arbolesDe,
} from '../app/static/lib.js';
import { comprobante, diaDe, fechaEscrita, notaDeHaceUnAnio, sumarDias } from '../app/static/lib.js';
import { caminoParaLeer, etapaCelebrada, etapaConSelloAnterior, etapaDestacada, marcasDeEtapa, rangoEtapa, tramoEtapas } from '../app/static/lib.js';
import { AVISO_DIARIO, accionFirmas, diarioParaOir, fechaHablada, firmasDe, paraOir, textoFirmantes } from '../app/static/lib.js';
import { certificado, lacre } from '../app/static/arte-sellos.js';
import { vuelo, trazado, trenDeLaSierra } from '../app/static/sierra.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const eq = (a, b, msg) => { assert.deepEqual(a, b, msg); n++; };

// 771 · El saldo de hoy y la historia del libro después de una venta.
{
  const compra = (fecha, sats, id = 1) => ({ fecha, id, sats, monto: sats / 1000, precio: 100000, tipo: 'compra' });
  const venta = (fecha, sats) => ({ ...compra(fecha, sats, 8), tipo: 'venta', monto: sats / 500 });
  const habituales = ['2026-02-14', '2026-02-21', '2026-03-03', '2026-03-13'].map((f, i) => compra(f, 24000, i + 1));
  const extras = [1, 2, 3].map(i => ({ ...compra('2026-03-20', 4000, i + 4), extra: true }));
  for (let i = 0; i <= 3; i++) {
    const r = resumen([...habituales.slice(-3).slice(3-i), ...extras], null, '2026-03-20');
    eq(L69.tocaComprar(r, '2026-03-20')?.estado ?? null, i === 3 ? 'toca' : null, '771 · las extras no activan ni cubren la semana');
    eq(r.sats, 12000 + 24000*i, '771 · las extras sí cuentan en el saldo');
  }
  const zona = process.env.TZ;
  try {
    for (const tz of ['America/El_Salvador', 'America/New_York', 'Europe/Madrid', 'Asia/Tokyo', 'Pacific/Auckland', 'UTC']) {
      process.env.TZ = tz;
      for (const [dia, vence] of [['2026-03-20', 1], ['2026-03-23', 0], ['2026-03-29', 0]]) {
        const r = resumen(habituales, null, dia);
        eq([r.paso, r.racha, r.venceSemanas], [2, 4, vence], '771 · diez días civiles conservan la quincena en ' + tz);
      }
      for (const dia of ['2026-05-20', '2026-11-20']) {
        const libros = [182,183].map(d => resumen([d, 100, 1].map(n => compra(sumarDias(dia, -n), 3000)), null, dia));
        eq(libros.map(r => r.satsMes), [9000 / 182 * 30.44, null], '771 · ventana inclusiva en ' + tz);
      }
    }
  } finally { if (zona === undefined) delete process.env.TZ; else process.env.TZ = zona; }
  const hoy = '2026-12-11', antes = '2026-12-10', utc = '2026-12-12';
  const iniciales = [compra('2026-12-02',100000), { ...venta('2026-12-03',90000), monto: 90 }, { ...compra('2026-12-04',100000,2), monto: 40 }];
  const base = resumen(iniciales, null, hoy);
  for (const fecha of ['2026-12-01','2026-12-03','2026-12-11']) {
    const propuesta = L69.costoTrasCompra(base,40,100000,fecha);
    const guardada = resumen([...iniciales, { ...compra(fecha,100000,3), monto: 40 }],null,hoy);
    eq([Math.round(propuesta.antes), Math.round(propuesta.despues)], [45455, Math.round(guardada.promedio)], '771 · el ajuste respeta las ventas posteriores y las del día');
    eq(Math.sign(propuesta.cambio), fecha === hoy ? -1 : 1, '771 · dirección del cambio de costo');
  }
  const liquidado = resumen([...iniciales,venta(hoy,110000)],null,hoy);
  eq(L69.costoTrasCompra(liquidado,40,100000,antes),null,'771 · sin saldo de referencia no se promete un cambio');
  const movs = [compra(hoy, 12345), venta(hoy, 1), { ...compra(hoy, 500), anulada_ts: 1 }, compra(antes, 30)];
  for (const ultima of [hoy, utc]) {
    const serie = serieGrafico([[antes, 19], [hoy, 20], [ultima, 21]].slice(0, ultima === hoy ? 2 : 3), 22, hoy);
    for (const [a,b] of [[ultima, ultima],[hoy,ultima],[ultima,hoy]]) {
      const t = L69.medirTramo(a,b,serie,movs,hoy);
      eq([t.desde, t.hasta, t.dias, t.compras, t.sats, t.p0, t.p1], [hoy,hoy,0,1,12345, a === b ? 22 : 20,22], '771 · precios UTC y recuento civil');
    }
    const ayer = L69.medirTramo(ultima,antes,serie,movs,hoy);
    eq([ayer.compras,ayer.sats,ayer.dias], [2,12375,1], '771 · intervalo inverso inclusivo');
  }
  const libro = [compra('2026-11-10',100000), compra('2026-11-17',150000,2), compra('2026-11-24',250000,3), venta('2026-11-25',450000)];
  const fechas = (cs) => L69.sellos(resumen(cs, null, hoy)).map(h => [h.m, h.fecha]);
  const cruces = [[100000,'2026-11-10'], [250000,'2026-11-17'], [500000,'2026-11-24']];
  eq(fechas(libro), cruces, '771 · la venta conserva las primeras llegadas');
  eq(fechas([...libro, compra(hoy,450000,9)]), cruces, '771 · volver no duplica los sellos');
  eq(fechas(libro.slice(0,2)), cruces.slice(0,2), '771 · los movimientos vigentes reconstruyen el camino');
  const vendido = resumen(libro, null, hoy);
  eq(vendido.etapa,100000,'771 · la meta sigue el saldo');
  eq(L69.caminoActual(vendido).find(h => !h.fecha).m,100000,'771 · Gráficos permite explorar de nuevo el tramo');
  const inicial = compra('2026-10-01',60000), semana = [inicial, compra(antes,10000,2), compra(hoy,10000,3)];
  for (const salida of [5000, 20000, 60000]) {
    const d = L69.diario(resumen([...semana, venta(hoy,salida)], null, hoy), hoy);
    eq(d.clase, salida === 5000 ? 'varias' : 'movimientos', '771 · solo sube con cambio positivo');
    ok(salida === 5000 ? d.titular.includes('15,000') : !/subió/.test(d.aviso + d.titular), '771 · cambio neto y aviso sin cifras');
  }
  eq(L69.diario(resumen([inicial,venta(hoy,1)],null,hoy),hoy).clase,'movimientos','771 · semana con solo una salida');
  for (const [f, hasta, meses] of [['2024-02-29', '2025-02-28', 12], ['2026-03-31','2026-04-30',1], ['2026-01-20','2026-07-20',6]]) {
    eq([-1,0,1].map(n => resumen([compra(f,5000)],null,sumarDias(hasta,n)).constancia.meses), [meses-1,meses,meses], '771 · aniversario en meses completos');
  }
  for (const [lista,valor,total] of [[[],null,null],[[inicial],null,null],[[inicial,venta(hoy,60000)],0,60]]) {
    const r = resumen(lista,null,hoy);
    eq([r.valor,r.total,L69.nivelDelLago(r).nivel], [valor,total,null], '771 · sin precio solo se puede valorar el saldo liquidado');
  }
}

// 680 · Lo que dice el letrero de la tele: sale del reloj, no inventa lo que no se sabe y cabe en su tabla.
{
  const { enLinea, turnoDe, turnosTele } = await import('../app/static/tv-datos.js');
  const compra = { fecha: '2026-12-10', sats: 42900, monto: 33.1, tipo: 'compra' };
  const lleno = { hoy: '2026-12-12', sats: 532702, precio: 77598, vigente: true, inv: 468.07, gan: -54.7, pct: -11.7, variacion: 1.23, ultimo: compra, rango: { min: 77001, max: 78020, periodo: '3 h' },
    nodo: { altura: 929841, corte: false, hace: 'hace 4 min', hora: 6, fechas: [['Ajuste', 'en unos 5 días'], ['Halving', 'aprox. mayo de 2028']] }, montana: 'Prueba' };
  const lee = (d, ms) => enLinea(turnoDe(ms, turnosTele({ ...lleno, ...d }))), vuelta = (d = {}) => Array.from({ length: 180 }, (_, i) => lee(d, i * 20_000));
  eq([0, 1, 2, 3, 4].map((m) => lee({}, m * 60_000)), Array(5).fill('Hoy valen $413.37'), '680 · lo que valen vuelve cada minuto');
  eq([0, 1, 2, 3, 4].map((m) => lee({}, m * 60_000 + 20_000)), ['Compra +42,900 sats', 'Faltan 467,298 para 1M', 'Resultado −$54.70', 'Bloque 929,841', 'Sábado 12 dic'], '680 · y cada uno de los demás, cada cinco');
  const dicho = new Set(vuelta());
  for (const x of ['Bitcoin +1.2% desde ayer', 'El bloque llegó hace 4 min', 'Compra del 10 dic $33.10', 'En 3 h $77,001 a $78,020', '6 bloques en una hora', 'Resultado −11.7%', 'Ajuste en unos 5 días', 'Halving hacia may 2028', 'Montaña «Prueba»']) ok(dicho.has(x), `680 · en una hora sale todo: ${x}`);
  ok([...dicho].every((x) => x.length <= 27), '680 · y todo cabe en la tabla');
  const vacio = vuelta({ sats: 0, precio: null, vigente: false, inv: 0, gan: null, pct: null, variacion: null, ultimo: null, rango: null, nodo: null, montana: null });
  ok(vacio.every(Boolean) && !vacio.some((x) => /valen|esultado|loque|NaN|undefined|null/.test(x)), '680 · con el libro vacío, sin precio y sin nodo esos turnos se saltan y la tabla nunca queda en blanco');
  ok(vacio.includes('Todavía no hay compras') && vacio.includes('El precio no ha llegado'), '680 · y lo dice sin alarmar');
  ok(vuelta({ vigente: false, desdePrecio: '3:10 p. m.' }).includes('Precio de las 3:10 p. m.'), '680 · un precio viejo dice de qué hora es');
  ok(vuelta({ nodo: { ...lleno.nodo, corte: true, hace: '', hora: null, fechas: [] } }).includes('Bloque 929,841 sin conexión'), '680 · y el nodo caído, que se quedó sin conexión');
  ok(vuelta({ sats: 1_234_567_890 }).some((x) => /^Faltan 8,765,432,110$/.test(x)), '680 · desde diez cifras, el «para» lo dice la cumbre');
}

// 474 · Medir entre dos días: las dos marcas cuentan enteras, el precio es el de cada extremo y nada se inventa.
{
  const { medirTramo, textoMedida } = L69;
  const serie = [
    { fecha: '2026-02-26', p: 60000 }, { fecha: '2026-02-27', p: 61000 }, { fecha: '2026-02-28', p: 50000 },
    // Del 1 al 3 de marzo no hay cierres.
    { fecha: '2026-03-04', p: 55000.4 }, { fecha: '2026-03-05', p: 66000 }, { fecha: '2026-03-06', p: 63000, vivo: true },
  ];
  const libro = [
    { fecha: '2025-12-31', sats: 9, tipo: 'compra' }, { fecha: '2026-02-26', sats: 1000, tipo: 'compra' }, { fecha: '2026-02-28', sats: 200, tipo: 'compra', extra: true },
    { fecha: '2026-03-02', sats: 30, tipo: 'compra' }, { fecha: '2026-03-02', sats: 500000, tipo: 'venta' }, { fecha: '2026-03-05', sats: 4, tipo: 'compra' },
    { fecha: '2026-03-05', sats: 70000, tipo: 'compra', anulada_ts: 1772700000 },
  ];
  const medir = (a, b, de = serie, m = libro, hoy = '2026-03-06') => medirTramo(a, b, de, m, hoy);
  const t = medir('2026-02-26', '2026-03-05');
  eq([t.desde, t.hasta, t.dias, t.hoy, t.p0, t.p1, t.cambio, t.compras, t.sats], ['2026-02-26', '2026-03-05', 7, false, 60000, 66000, 6000, 4, 1234], '474 · un tramo: entran las compras de los dos extremos y la del hueco; ni la venta ni la anulada');
  ok(Math.abs(t.pct - 10) < 1e-9, '474 · y el cambio en porcentaje');
  eq(medir('2026-03-05', '2026-02-26'), t, '474 · con las marcas cruzadas sale lo mismo');
  eq(textoMedida(t), { fechas: '26 feb – 5 mar 2026', dias: '7 días', precio: { rotulo: 'BTC +$6,000', cifra: '+10.0%', tono: 'sube' }, compras: '4', sats: '1,234', frase: 'Del 26 de febrero de 2026 al 5 de marzo de 2026, 7 días. BTC subió $6,000 (+10.0%), de $60,000 a $66,000. Juntaste 1,234 sats en 4 compras.' }, '474 · dicho en palabras');
  ok(/\. Se juntaron 1,234 sats en 4 compras\.$/.test(textoMedida(t, true).frase), '474 · quien solo mira no se tutea');
  const solo = medir('2026-02-28', '2026-02-28');
  eq([solo.dias, solo.cambio, solo.compras, solo.sats], [0, 0, 1, 200], '474 · un solo día: sin cambio y con su compra');
  eq([textoMedida(solo).fechas, textoMedida(solo).dias, textoMedida(solo).precio, textoMedida(solo).frase], ['28 feb 2026', 'Un solo día', { rotulo: 'BTC ese día', cifra: '$50,000', tono: '' }, 'El 28 de febrero de 2026, un solo día. BTC a $50,000. Juntaste 200 sats en 1 compra.'], '474 · y se lee el precio de ese día');
  const nada = medir('2026-02-27', '2026-02-28', serie, []);
  eq([nada.dias, nada.compras, nada.sats, textoMedida(nada).precio.rotulo, textoMedida(nada).precio.cifra], [1, 0, 0, 'BTC −$11,000', '−18.0%'], '474 · sin compras, el precio se mide igual');
  ok(/, 1 día\. .*No hubo compras\.$/.test(textoMedida(nada).frase), '474 · y se dice que no hubo');
  const hueco = medir('2026-03-02', '2026-03-05');
  eq([hueco.p0, hueco.p1, hueco.cambio, hueco.pct, hueco.compras, textoMedida(hueco).precio], [null, 66000, null, null, 2, { rotulo: 'BTC', cifra: 'Sin cierre', tono: '' }], '474 · un día sin cierre no toma el precio del vecino; sus compras cuentan');
  ok(!/NaN|null|undefined/.test(JSON.stringify(textoMedida(medir('2026-01-01', '2026-01-02')))), '474 · fuera del histórico tampoco se inventa nada');
  eq([medir('', '2026-03-05'), medir('2026-03-05', null), medirTramo('2026-03-05', undefined, serie, libro)], [null, null, null], '474 · sin una de las marcas no hay tramo');
  eq([medir('2026-02-26', '2026-03-05', []).cambio, medir('2026-02-26', '2026-03-05', []).compras], [null, 4], '474 · sin histórico solo se cuentan las compras');
  const vivo = medir('2026-03-04', '2026-03-06');
  eq([vivo.hoy, textoMedida(vivo).fechas, textoMedida(vivo).precio.rotulo], [true, '4 mar 2026 – hoy', 'BTC +$8,000'], '474 · hasta hoy, con la cotización viva');
  // De noche la última vela ya es la de mañana en UTC. Para quien lo lee sigue siendo hoy.
  const noche = medir('2026-03-04', '2026-03-06', serie, libro, '2026-03-05');
  eq([noche.hasta, noche.dias, noche.compras], ['2026-03-05', 1, 1], '474 · de noche, la cotización viva es la de hoy');
  eq(textoMedida(medir('2026-03-06', '2026-03-06')).fechas, 'Hoy', '474 · las dos marcas en hoy');
  const anios = textoMedida(medir('2025-12-31', '2026-02-26'));
  eq([anios.fechas, anios.compras], ['31 dic 2025 – 26 feb 2026', '2'], '474 · entre dos años, cada fecha lleva el suyo');
  eq(textoMedida(medir('2026-02-26', '2026-02-27', [{ fecha: '2026-02-26', p: 60000 }, { fecha: '2026-02-27', p: 60000.3 }], [])).precio, { rotulo: 'BTC $0', cifra: '0.0%', tono: '' }, '474 · un cambio de centavos no lleva signo ni tono');
}

// 241 · El mismo año se lee como importe pagado o como sats recibidos.
// Los retiros y los gastos no cuentan como compras de un mes.
{
  const libro = [
    {id:1,fecha:'2025-12-31',sats:40000,monto:20,precio:50000},
    {id:2,fecha:'2026-01-01',sats:30000,monto:12,precio:40000},
    {id:3,fecha:'2026-03-31',sats:100000,monto:30,precio:30000,extra:1},
    {id:4,fecha:'2026-12-02',sats:10,monto:.01,precio:100000},
    {id:5,fecha:'2026-01-02',sats:20000,monto:19,precio:95000},
    {id:6,fecha:'2026-04-05',sats:50001,monto:26,precio:51999,tipo:'venta'},
  ];
  const {anios}=resumen(libro,60000,'2026-12-12');
  const a = anios[1];
  eq(anios.map(a=>[a.anio,a.n,a.sats]),[['2025',1,40000],['2026',4,150010]],'241 · cada compra cuenta en su año');
  eq(a.meses,[31,0,30,0,0,0,0,0,0,0,0,.01],'241 · incluso un centavo comprado se ve en la escala');
  eq(a.satsMes,[50000,0,100000,0,0,0,0,0,0,0,0,10],'241 · en sats el máximo puede cambiar de mes');
  eq(a.nMes,[2,0,1,0,0,0,0,0,0,0,0,1],'241 · una venta no enciende abril, una compra extra sí enciende marzo');
  for (const a of anios) {
    eq(a.satsMes.reduce((s,n)=>s+n,0),a.sats,'241 · la suma mensual en sats coincide con el año');
    eq(a.nMes.reduce((s,n)=>s+n,0),a.n,'241 · el conteo mensual coincide con el año');
  }
}
// 242 · El eje del teleférico es tiempo de calendario. Un fin de semana
// sin cierres no acorta la distancia ni añade datos a la curva.
{
  const hist=Array.from({length:20},(_,i)=>[new Date(Date.UTC(2026,1,20+i)).toISOString().slice(0,10),50000]);
  const datos=hist.filter((_,i)=>i!==1 && i!==2);
  const serie=serieSatsPorDolar(datos,40000,30,'2026-03-12');
  const {dias,puntos}=perfilDolar(serie);
  eq(dias,20,'242 · cuenta días de calendario, incluso al cruzar un cambio de hora');
  eq([puntos.length,puntos[1].dia,puntos[1].x],[19,3,3/20],'242 · el hueco ocupa los dos días sin cierre');
  eq([puntos[0].x,puntos.at(-1).x],[0,1],'242 · los extremos coinciden con el primer cierre y la última cotización');
  eq([puntos[1].corte,puntos[2].corte],[true,false],'242 · la línea se corta justo donde faltan cierres');
  ok(puntos.at(-1).y<puntos[0].y,'242 · la última cabina sube si un dólar compra más sats');
  ok(perfilDolar(serieSatsPorDolar(hist,50000,30,'2026-03-12')).puntos.every(p=>p.y===.5),'242 · el cable plano atraviesa el centro');
  eq(serieSatsPorDolar(hist,-1,30,'2026-03-12'),null,'242 · una cotización negativa no se pinta');
  eq(serieSatsPorDolar(hist,Infinity,30,'2026-03-12'),null,'242 · una cotización no finita no se pinta');
  eq(serieSatsPorDolar(hist.concat([['2026-03-12',90000]]),50000,30,'2026-03-12').length,21,'242 · el día actual tiene una sola cabina');
}

// 243 · La misma regla para los dos componentes, conservando los
// valores originales del libro hasta el último redondeo de presentación.
{
  const {trazosResultado,nivelDelLago}=L69;
  const a=trazosResultado({realizada:-.32,gan:-216.72,total:-217.04});
  eq([a.total.texto,a.total.tono,a.gan.tono,a.realizada.texto],['−$217.04','baja','baja','−$0.32'],'243 · una pérdida aparece como pérdida');
  const b=trazosResultado({realizada:3.41,gan:-3.407,total:.003});
  eq([b.total.texto,b.total.tono,b.realizada.tono,b.gan.texto],['$0.00','','sube','−$3.41'],'243 · signos distintos y centavos neutros');
  const c=trazosResultado({realizada:-.0049,gan:0,total:-.0049});
  eq([c.total.texto,c.realizada.tono,c.gan.tono],['$0.00','',''],'243 · ambos a cero y sin menos cero');
  const d=trazosResultado({realizada:14,gan:null,total:null});
  eq([d.total.texto,d.total.tono,d.gan.texto,d.realizada.texto],['—','','—','+$14.00'],'243 · sin precio, la venta se conserva');
  const f=trazosResultado({realizada:1.004,gan:.004,total:1.008});
  eq(f.total.texto,'+$1.01','243 · el total usa el cálculo y no la suma de etiquetas redondeadas');
  // 515 · La altura del agua: el cambio en parte del costo, en una regla que crece por pasos redondos.
  const n=(gan,inv)=>{const x=nivelDelLago({gan,inv});return [x.regla,x.nivel==null?null:Math.round(x.nivel*1e4)/1e4];};
  eq(n(-155.51,2056.4),[10,-.7562],'515 · una bajada de 7.6% se lee en la regla de 10%');
  eq([n(0,100),n(10,100),n(-10,100)],[[10,0],[10,1],[10,-1]],'515 · la marca es el costo y los extremos caben');
  eq([10.1,20.1,51,101,201,501,1001].map(g=>n(g,100)[0]),[20,50,100,200,500,1000,2000],'515 · la regla pasa por 20, 50, 100, 200, 500, 1000…');
  eq(n(-100,100),[100,-1],'515 · si el saldo no valiera nada, el agua queda al pie de la regla');
  eq([n(null,100),n(0,0)],[[null,null],[10,0]],'515 · sin precio no hay altura; sin saldo, queda en la marca');
  ok([1e-9,7,99,1e5,1e12].every(g=>Math.abs(nivelDelLago({gan:g,inv:100}).nivel)<=1),'515 · el agua nunca se sale de la regla');
}

// 244 · El cambio en el saldo lo explican las entradas y salidas,
// también con filtros. Un traslado y su gasto son dos asientos distintos.
{
  const t={id:9,fecha:'2026-03-04',sentido:'entre_wallets',comision:123,comision_id:7,sats:120000};
  const t2={...t,id:10,comision_id:8,anulada_ts:1763};
  const enlaces=L69.comisionesDeRed([t,t2,{...t,comision_id:5,sentido:'a_wallet'}]);
  eq([...enlaces.keys()],[7],'244 · el vínculo exige un traslado entre wallets vigente');
  const m=Array.from({length:5},(_,i)=>({tipo:'compra',id:i+1,fecha:'2026-03-04',sats:30000,monto:25}));
  const salida={tipo:'venta',id:6,fecha:t.fecha,sats:1000,monto:1,nota:'Comisión de red'};
  const lista=movimientosLista([...m,salida,{...salida,id:7,sats:123,monto:.09}],[t]);
  const [marzo]=agruparPorMes(lista,2);
  const total=L69.cuentaDelMes(marzo.movs,enlaces);
  eq(total,{entradas:150000,salidas:1123,comisiones:123,traslados:120000,cambio:148877},'244 · se incluye el mes completo, el título de una nota no identifica un gasto');
  eq(L69.cuentaDelMes(lista.filter(x=>x.tipo==='traslado'),enlaces).cambio,0,'244 · un traslado no cambia el saldo');
  eq(L69.cuentaDelMes(lista.filter(x=>x.tipo==='venta'),enlaces).cambio,-1123,'244 · la comisión se cuenta solo al salir');
  eq(L69.cuentaDelMes(lista.filter(x=>x.tipo==='compra'),enlaces).cambio,150000,'244 · la suma respeta filtros');
}

// 134 · Cierres inclusivos en orden inverso, con importes repetidos, una
// venta mayor que el acumulado de un mes y dos compras en el mismo día.
{
  const hoy = '2026-03-12';
  const casos = [
    ['2026-03-09', 75], ['2026-03-09', 25], ['2026-02-23', 100],
    ['2026-02-03', 40], ['2026-01-23', -170], ['2025-12-31', 100],
  ].map(([fecha, sats], i) => Object.freeze({ id:i, fecha, sats:Math.abs(sats), tipo:sats < 0 ? 'venta' : 'compra', extra:i===1 }));
  for (const items of [Object.freeze(casos), Object.freeze(casos.slice().reverse())]) {
    const semanas = L69.sellosSemana(items, hoy);
    eq(semanas.map(s=>s.saldo), semanas.map(s=>L69.satsEn(items, s.hasta > hoy ? hoy : s.hasta)), '134 · cierres por semana');
    eq(L69.estratosMes(items,hoy).map(m=>m.saldoFin), [100,0,70,170], '134 · estratos con un mes negativo');
    eq(L69.mesesTronco(items,hoy).meses.map(m=>m.saldoFin), [100,0,70,170], '134 · cierres del primer año');
    eq(L69.aniosTronco(items,hoy).map(a=>a.saldoFin), [100,170], '134 · cierres de dos años');
    eq(L69.semanasManta(items,hoy).celdas.filter(c=>c.n).map(c=>c.tono), [3,1,3,3], '134 · los empates conservan el tono del punto medio');
  }
}
// El mismo saldo puede estar a media etapa y mucho más cerca de la meta total.
{
  const avance = L69.avanceEnTexto;
  eq([avance(532702, 750000, 500000), avance(532702, 750000)], ['13%', '71%'], 'etapa y total');
  eq([avance(0, 10000), avance(1, 10000), avance(9999, 10000), avance(10000, 10000), avance(10000, 25000, 10000)],
    ['0%', '<1%', '99%', '100%', '0%'], 'la última unidad completa la etapa y reinicia el anillo');
  eq([avance(29, 100), avance(.29, 1), avance(2099999999999999, 2100000000000000)],
    ['29%', '29%', '99%'], 'fracciones decimales y saldo elevado');
  eq(L69.textoTramo(.9981, .99999, '1M sats'), 'Etapa de 1M sats · de 99.8% a 99.9%.', 'el comprobante no adelanta la llegada');
  eq(L69.textoTramo(.2, .43, '1,217,500 sats', 'Parada'), 'Parada de 1,217,500 sats · de 20% a 43%.', '(434) y con una parada, lo dice');
}
// 85 · Comprobación independiente. Una venta y el gasto de la comisión
// dejan el mismo precio medio. El traslado no es otra salida.
{
  const compras = [
    { id: 1, fecha: '2026-01-31', sats: 200000, monto: 100, precio: 50000, destino: 'billetera', nota: 'privada' },
    { id: 2, fecha: '2026-02-01', sats: 100000, monto: 100, precio: 100000 },
    { id: 3, fecha: '2026-02-02', sats: 90000, monto: 90, precio: 100000, tipo: 'venta' },
    { id: 4, fecha: '2026-02-04', sats: 300, monto: 0, precio: 100000, tipo: 'venta' },
    { id: 5, fecha: '2026-03-01', sats: 50000, monto: 50, precio: 100000 },
  ];
  const traslados = [{ id: 6, sentido: 'entre_wallets', fecha: '2026-02-04', sats: 50000, comision: 300, comision_id: 4, wallet_destino_id: 7 }];
  const datos = { items: resumen(compras, 100000, '2026-03-01').items, traslados, wallets: [{ id: 7, nombre: 'privada' }],
    historico: [['2026-02-04', 100000]], precio: null, desde: '2026-02-01', hasta: '2026-02-04', hoy: '2026-03-01' };
  const r = informePeriodo(datos);
  eq(r.diferencias, [], '92 · la comisión entre wallets cuadra con su gasto');
  const desajuste = {...datos,traslados:[...traslados,{id:7,sentido:'a_wallet',wallet_id:7,fecha:'2026-02-03',sats:20000}]};
  const presentar = informePeriodo(desajuste);
  eq(presentar.diferencias,[{id:7,nombre:'privada',neto:70000,mostrado:60000}],'92 · la revisión incluye el traslado aunque la rueda alcance el límite');
  eq(informePeriodo({...desajuste,hasta:'2026-02-02'}).diferencias,[],'92 · sin diferencias antes del traslado');
  eq(informePeriodo({...desajuste,hasta:'2026-03-01'}).diferencias,[],'92 · el saldo del día de cierre determina la revisión');
  eq(csvInforme(presentar.dias),csvInforme(r.dias),'92 · el aviso no altera el saldo ni el archivo');
  eq([r.inicial,r.entradas,r.salidas,r.saldo], [200000,100000,90300,209700], '85 · el mes empieza con los sats de enero');
  eq([r.comisiones,r.compras,r.ventas,r.aportado,r.diasActivos], [300,1,2,100,3], '85 · la comisión ya estaba en las salidas');
  eq([r.ubicacion.wallet,r.ubicacion.exchange,...r.ubicacion.partes.map((w) => w.sats)], [199700,10000,149700,50000], '85 · custodia al corte, no al día de hoy');
  eq(r.dias.at(-1).promedio.toFixed(2), '66666.67', '85 · venta proporcional 200 USD × 209700 / 300000');
  eq(r.dias.at(-1).base.toFixed(2), '139.80', '85 · costo de los sats que quedan');
  eq(r.dias.at(-1).valor.toFixed(2), '209.70', '85 · precio del día de corte');
  eq(r.dias[2].valor, null, '85 · no interpolar un cierre ausente');
  ok(!csvInforme(r.dias).includes('privada') && csvInforme(r.dias).includes('209700,139.80,66666.67'), '85 · CSV de resumen sin nombres ni notas');
  eq(informePeriodo({ ...datos, desde: '2026-02-05' }), null, '85 · no hay intervalos invertidos');
  eq(informePeriodo({ ...datos, desde: '2026-03-01', hasta: '2026-03-01', precio: 90000 }).dias[0].valor.toFixed(2), '233.73', '85 · hoy usa la cotización del libro');
  const sim = { desde: '2026-01-31', hasta: '2026-03-31', hoyUTC: '2026-04-01', cada: 'mes', monto: 100, comision: 1,
    historico: [['2026-01-31', 50000], ['2026-02-28', 100000], ['2026-03-31', 125000]] };
  const prueba = simularDca(sim);
  eq(prueba.puntos.map((p) => p.compra), [198000,99000,79200], '85 · el último día de febrero no desplaza marzo');
  eq([prueba.sats, prueba.pagado, prueba.inicial, prueba.comisiones, prueba.valor], [376200,300,594000,3,470.25], '85 · tres aportes frente a compra única con la misma comisión');
  const faltan = simularDca({ ...sim, hoyUTC: '2026-03-31', historico: sim.historico.slice(1) });
  eq([faltan.pagado,faltan.valor,faltan.inicial,faltan.faltantes], [100,null,null,['2026-01-31','2026-03-31']], '85 · sin precio inicial o final no se inventa la comparación');
  eq(simularDca({ ...sim, comision: 100 }), null, '85 · comisión fuera de rango');
  eq(simularDca({ ...sim, monto: .001 }), null, '85 · rechaza fracciones de centavo');
  eq(simularDca({ ...sim, hasta: '2026-02-28', cada: 'quincena' }).faltantes, ['2026-02-14'], '85 · cada catorce días');
  eq(simularDca({ ...sim, hasta: '2026-02-28', cada: 'semana' }).faltantes.length, 3, '85 · cada siete días');
}


// Campamento 75. El bosque usa las compras del libro en su orden histórico.
{
  const compras = Array.from({ length: 21 }, (_, i) => ({ tipo: 'compra', id: i + 10, monto: i * 3 }));
  const bosque = (items) => L69.bosqueFamiliar(items, items.filter((m) => m.tipo !== 'venta').length);
  const base = bosque(compras);
  eq(bosque([]), [], '75 · no hay árboles sin compras');
  eq(bosque([{ tipo: 'venta', id: 5 }, ...compras, { tipo: 'venta', id: 50 }]), base, '75 · una venta conserva el bosque');
  eq(bosque(compras.map((c) => ({ ...c, monto: 10 }))), base, '75 · las cantidades no determinan la forma de las ramas');
  eq(bosque(compras.slice(1)), base.slice(1), '75 · una compra anulada deja intactas las ramas posteriores');
  eq(base.map(({ semilla }) => semilla), bosque([...compras, { id: 55 }]).slice(0, -1).map(({ semilla }) => semilla), '75 · se conserva cada ejemplar aunque crezca');
  eq(['brote', 'joven', 'adulto'].map((x) => base.filter(({ porte }) => porte === x).length), [3, 9, 9], '75 · tres generaciones en la orilla');
  const mil = bosque(Array.from({ length: 1000 }, (_, i) => ({ id: i + 1 })));
  ok(mil.length === 59 && mil.length <= L69.MAX_PINOS && mil.every((t) => !('id' in t)), '75 · hasta 60 copas sin datos de los movimientos');
}

// Campamento 80. El ave recorre el mismo arco en los dos sentidos.
{
  const a = { x: 35, y: 320 }, b = { x: 205, y: 286 };
  const posicion = (t) => vuelo(t, a, b, 38);
  eq(posicion(10), { ...a, sentido: 1, aire: 0 }, '80: espera sobre la primera rama');
  eq(posicion(14), { ...b, sentido: -1, aire: 0 }, '80: se posa justo en la segunda rama');
  eq(posicion(12), { x: 120, y: 265, sentido: 1, aire: 1 }, '80: la altura del vuelo depende de la distancia entre copas');
  eq(posicion(26), { ...posicion(12), sentido: -1 }, '80: vuelve por el mismo arco');
  eq(posicion(28), posicion(0), '80: el comienzo de otra vuelta conserva la posición');
}

// Escala de hitos de la montaña
eq(metaSiguiente(36578), 1e5, 'meta con una compra');
eq(metaSiguiente(1e5), 1e6, 'al cruzar 100k la meta pasa a 1M');
// Cimas progresivas: la cumbre es la siguiente potencia de 10, no siempre 1 BTC.
// 237 · El mismo lugar antes y después de mover el límite del mapa.
// Ningún índice de pantalla participa en la elección de la casa.
{
  const { refugioDeHito, nombreRefugio } = await import('../app/static/lib.js');
  const { paradaTramo } = await import('../app/static/arte-refugio.js');
  for(const [meta,lugar] of [[1e5,'cabana'],[1e6,'mirador'],[1e7,'observatorio']]) {
    eq(refugioDeHito(meta),lugar,`237 · lugar de ${meta}`);
    ok(nombreRefugio(lugar).length>5,`237 · nombre al entrar en ${lugar}`);
    for(const inicio of [meta, (meta*3)/2,meta*10-1]){
      eq(paradaTramo(inicio,1,'dia',false).refugio,lugar,`237 · la parada en ${inicio} conserva su casa`);
    }
    for(const ancho of [3,4])for(const sats of [meta-1,meta,meta*100]){
      const paradas=escalaMontana(sats,ancho).campos;
      if(paradas.includes(meta))eq(paradas.map(refugioDeHito)[paradas.indexOf(meta)],lugar,`237 · ${meta} con ${ancho} paradas a ${sats}`);
    }
  }
}

// 238 · Una matriz de dibujos estable para la repisa, la placa y la visita.
{
  const { perfil, fachada } = await import('../app/static/arte-altura.js');
  const { refugioDeHito, rotuloHito } = await import('../app/static/lib.js');
  eq([1e5,1e6,1.25e7,1e8,1e11,1.25e12,1.25e14,1e16].map(rotuloHito),
    ['100k','1M','12.5M','1 BTC','1k BTC','12.5k BTC','1.25M BTC','100M BTC'],'239 · caben las cotas largas sin redondear sus etapas');
  // 239 · Las escalas siguen por décadas después del primer BTC.
  const { paradaTramo, pintarRefugio } = await import('../app/static/arte-refugio.js');
  const cumbres = [[1e8,'faro'],[1e9,'estacion'],[1e10,'jardin'],[1e11,'biblioteca'],[1e12,'molino'],[1e13,'reloj'],[1e14,'puente'],[1e15,'planetario'],[1e16,'sol']];
  for(const [m,tipo] of cumbres) {
    eq(refugioDeHito(m),tipo,`239 · alcanzar la cota ${m}`);
    eq(refugioDeHito(m*1.5),tipo,`239 · detenerse tras la cota ${m}`);
    const d=perfil(tipo);
    ok(d.frente>0 && d.frente<=d.alto && d.alto/d.frente<1.2, `239 · techo bajo el paño en ${tipo}`);
    for(const actividad of ['merienda','cafe','siembra','riego','pesca','mariposa','lectura','lluvia','nieve','fogata']){
      const svg=pintarRefugio({...paradaTramo(m,3,'dia',false),actividad});
      ok(svg.includes(d.techo) && !/NaN|undefined|Infinity|style=/.test(svg) && (svg.match(/<path/g)||[]).length<48,`239 · ${actividad} en ${tipo}`);
    }
  }
  const casas = [1e5,1e6,1e7,...cumbres.map(([m])=>m)].map(refugioDeHito);
  const paredes = casas.map(perfil);
  eq(new Set(paredes.map(p=>p.techo)).size,casas.length,'238 · cada hito tiene su propio perfil');
  for(const [i,p] of paredes.entries()) {
    const frente=fachada(p);
    ok(!/NaN|undefined|Infinity|style=/.test(frente) && (frente.match(/<path/g)||[]).length===5,`238 · cinco trazos para ${casas[i]}`);
    ok(p.farol<0 && p.farol>-p.alto && p.alto<=21 && p.vidrio && p.lado,`238 · el farol de ${casas[i]} vive en la fachada`);
  }
  const { casaEnColor } = await import('../app/static/arte-altura.js');
  for(const tipo of casas) {
    const dibujo=casaEnColor(tipo);
    ok(dibujo.includes(perfil(tipo).techo) && !/NaN|undefined/.test(dibujo),`238 · la misma silueta en color de ${tipo}`);
    for(const h of ['dia','noche']) ok(fs.existsSync(new URL(`../app/static/foto-firma-${tipo}-${h}.webp`,import.meta.url)),`500 · la ficha de ${tipo} tiene su foto de ${h}`);
  }
}

eq([escalaMontana(36578).cima, escalaMontana(36578).campos], [1e5, [1e5]], 'con 36,578 sats la cima es 100k');
eq(escalaMontana(36578, 3).campos, [1e5], 'con 36,578 sats en móvil: solo la cima');
eq([escalaMontana(1_058_553, 3).cima, escalaMontana(1_058_553, 3).campos], [1e7, [1e5, 1e6, 1e7]], '1M: la cima es 10M y se ven los campamentos de abajo');
eq([escalaMontana(1_211_769).cima, escalaMontana(99_999_999).cima, escalaMontana(1e8).cima], [1e7, 1e8, 1e9], 'la cima sube al cruzar cada potencia de 10 (y 1 BTC no es el techo)');
ok(altitud(1_211_769, escalaMontana(1_211_769)) < 0.8 && altitud(99_999_999, escalaMontana(99_999_999)) > 0.999, 'cerca de la cima la altitud se acerca a 1');
eq(escalaMontana(16_735_348).campos, [1e5, 1e6, 1e7, 1e8], '16.7M en escritorio');
eq(escalaMontana(16_735_348, 3).campos, [1e6, 1e7, 1e8], '16.7M en móvil');
const ballena = escalaMontana(2.05e10);
eq([ballena.cima, ballena.campos], [1e11, [1e8, 1e9, 1e10, 1e11]], 'más de 200 BTC: cumbre 1,000 BTC');
eq(escalaMontana(2.05e10, 3).campos, [1e9, 1e10, 1e11], 'más de 200 BTC en móvil');
eq(nombreHito(1e11), '1,000 BTC', 'nombre de 1,000 BTC');
ok(altitud(36578, escalaMontana(36578)) > 0.4 && altitud(36578, escalaMontana(36578)) < 0.7, 'con 36,578 sats vas a media subida de la primera cima (100k)');
eq(altitud(1e8, escalaMontana(5e7)), 1, 'la cumbre es altitud 1');
eq(altitud(0, escalaMontana(0)), 0, 'sin sats, al pie');

// «Hoy» en la zona de la app, no en la del navegador
const esperado = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/El_Salvador' }).format(new Date());
eq([ZONA, hoyISO()], ['America/El_Salvador', esperado], 'hoy es el de El Salvador');
ok(/^\d{4}-\d{2}-\d{2}$/.test(hoyISO()), 'formato AAAA-MM-DD');

// Textos
eq([textoMeses(0), textoMeses(1), textoMeses(5)], ['en el primer mes', 'al mes de empezar', 'a los 5 meses'], 'singular y plural');

// Resumen: compras semanales con un hueco
const semanal = [];
for (let i = 0; i < 20; i++) {
  if (i === 6) continue; // una semana sin comprar
  const d = new Date(Date.UTC(2026, 6, 6 + i * 7));
  semanal.push({ id: i + 1, fecha: d.toISOString().slice(0, 10), monto: 20, sats: 25000, precio: 80000 });
}
const r = resumen(semanal, 77000, '2026-11-18');
eq(r.racha, 13, 'racha actual desde la semana pasada');
eq(r.mejorRacha, 13, 'mejor racha');
eq(r.hitos[0].fecha, '2026-07-27', 'fecha del hito de 100k (cuarta compra)');
eq(r.hitos[0].meses, 0, 'cruzado el primer mes');
eq(r.ultimas52.filter(Boolean).length, 19, 'semanas con compra en las últimas 52');
ok(r.proyeccion > 0 && r.proyeccion <= 60, 'proyección a la siguiente meta');
eq(resumen(semanal.slice(0, 2), 77000, '2026-11-18').proyeccion, null, 'sin proyección con pocas compras');
eq(resumen([{ id: 1, fecha: '2026-11-15', monto: 1, sats: 1300, precio: 76923 }], 77000, '2026-11-18').proyeccion, null, 'sin proyección con ritmo pobre');
const una = resumen([{ id: 1, fecha: '2026-10-31', monto: 28.68, sats: 36578, precio: 78407.79 }], 77598.24, '2026-11-03');
eq([una.racha, una.meta, Math.round(una.valor * 100) / 100], [1, 1e5, 28.38], 'el estado real del dueño');
eq(resumen([], null).valor, null, 'sin compras ni precio');


// Racha semanal (lunes a domingo, hora local)
const semanales = (desde, n, salto = []) => Array.from({ length: n }, (_, i) => i).filter((i) => !salto.includes(i)).map((i) => {
  const d = new Date(Date.UTC(...desde) + i * 7 * 864e5);
  return { id: i + 1, fecha: d.toISOString().slice(0, 10), monto: 10, sats: 12000, precio: 83000 };
});
// Cambio de año: lunes 15-dic-2025 a lunes 12-ene-2026, hoy miércoles 14-ene-2026.
const anioNuevo = resumen(semanales([2025, 11, 15], 5), 80000, '2026-01-14');
eq([anioNuevo.racha, anioNuevo.semanaEnCurso], [5, true], 'la racha cruza el cambio de año');
// Semana actual vacía: última compra el lunes pasado; hoy es domingo de la semana siguiente.
const vacia = resumen(semanales([2026, 9, 5], 4), 80000, '2026-11-08');
eq([vacia.racha, vacia.semanaEnCurso], [4, false], 'semana en curso sin compra no rompe la racha');
// Y si pasa una semana completa sin comprar, sí se rompe.
eq(resumen(semanales([2026, 9, 5], 4), 80000, '2026-11-09').racha, 0, 'semana completa sin compra rompe la racha');
// Hueco de una semana a mitad: cuenta solo lo posterior; la mejor racha recuerda lo anterior.
const hueco = resumen(semanales([2026, 6, 6], 12, [5]), 80000, '2026-09-23');
eq([hueco.racha, hueco.mejorRacha], [6, 6], 'hueco de una semana');
const hueco2 = resumen(semanales([2026, 6, 6], 12, [8]), 80000, '2026-09-23');
eq([hueco2.racha, hueco2.mejorRacha], [3, 8], 'mejor racha anterior al hueco');
// Primera compra hace menos de 52 semanas.
const corta = resumen(semanales([2026, 8, 7], 10), 80000, '2026-11-11');
eq([corta.racha, corta.ultimas52.filter(Boolean).length, corta.semanasDesdePrimera], [10, 10, 10], 'historia corta');
// El caso del bug: 52 semanas seguidas y la semana en curso aún sin compra.
const bug = resumen(semanales([2025, 10, 3], 52), 80000, '2026-11-04');
eq([bug.racha, bug.ultimas52.filter(Boolean).length], [52, 52], 'racha de 52 = 52 de 52 semanas en la ventana');
// Invariante: la racha (hasta 52) nunca supera las semanas con compra de la ventana.
for (const [desde, n, salto, hoy] of [[[2025, 10, 3], 52, [], '2026-11-04'], [[2024, 0, 1], 120, [30, 77], '2026-04-22'], [[2026, 9, 5], 4, [], '2026-11-08'], [[2025, 11, 15], 5, [2], '2026-01-14']]) {
  const x = resumen(semanales(desde, n, salto), 80000, hoy);
  ok(Math.min(x.racha, 52) <= x.ultimas52.filter(Boolean).length, `invariante racha ≤ semanas de la ventana (${hoy})`);
}

// Gráfico: el último punto es el precio en vivo; las velas son UTC
const velas = [['2026-11-01', 76000], ['2026-11-02', 76500], ['2026-11-03', 77000]];
eq(serieGrafico(velas, 77598, '2026-11-03').at(-1), { fecha: '2026-11-03', p: 77598, vivo: true }, 'vivo reemplaza la vela de hoy');
eq(serieGrafico(velas.slice(0, 2), 77598, '2026-11-03').length, 3, 'vivo se añade si falta la vela de hoy');
eq(serieGrafico([...velas, ['2026-11-04', 77100]], 77598, '2026-11-03').at(-1).p, 77598, 'vela UTC de mañana: también se sustituye');
const s = serieGrafico(velas, 77598, '2026-11-03');
eq(ubicar('2026-11-04', s), 2, 'compra de noche local (día UTC siguiente) se acota a la última vela');
eq(ubicar('2026-10-01', s), -1, 'compra antes del histórico');
eq(ubicar('2026-11-02', s), 1, 'compra en un día con vela');

// Decimación
const larga = Array.from({ length: 2200 }, (_, i) => ({ fecha: `d${String(i).padStart(5, '0')}`, p: 100 + Math.sin(i / 9) * 50 + (i === 1234 ? 900 : 0) }));
const m = muestrear(larga, 300);
ok(m.length <= 601 && m.length >= 300, `decima a ~2n puntos (${m.length})`);
ok(m.some((x) => x.p > 900), 'conserva el pico');
eq(m.at(-1), larga.at(-1), 'conserva el último punto');

// Dólares estimados de una compra anotada solo con sats
const cierres = [['2026-10-29', 70000], ['2026-10-30', 71000], ['2026-11-01', 72000]];
eq(precioDelDia('2026-11-04', cierres, 77598, '2026-11-04'), { precio: 77598, fuente: 'vivo' }, 'hoy usa el precio en vivo');
eq(precioDelDia('2026-10-30', cierres, 77598, '2026-11-04'), { precio: 71000, fuente: 'cierre', dia: '2026-10-30' }, 'día pasado: su cierre');
eq(precioDelDia('2026-10-31', cierres, 77598, '2026-11-04'), { precio: 71000, fuente: 'cierre', dia: '2026-10-30' }, 'sin vela ese día: la anterior');
eq(precioDelDia('2026-11-03', cierres, 77598, '2026-11-04'), { precio: 72000, fuente: 'cierre', dia: '2026-11-01' }, 'después de la última vela: la última');
eq(precioDelDia('2026-01-01', cierres, 77598, '2026-11-04'), { precio: 77598, fuente: 'hoy' }, 'antes del histórico: precio de hoy, marcado');
eq(precioDelDia('2026-01-01', [], null, '2026-11-04'), null, 'sin nada, null');
eq(precioDelDia('2026-11-04', cierres, null, '2026-11-04'), null, 'hoy sin precio en vivo, null');
eq(estimarMonto(32_500, 76_923), 25, '32,500 sats a 76,923 son $25.00');
eq(estimarMonto(36_578, 77_598), 28.38, 'redondeo a centavos');
eq(estimarMonto(1, 50_000), 0.0005, 'un sat conserva su valor por debajo de un centavo');
eq(estimarMonto(1, 47_111), 0.00047111, 'un sat a ocho decimales');
eq(estimarMonto(20, 49_999), 0.0099998, 'borde inferior del centavo');
eq(estimarMonto(20, 50_000), 0.01, 'un centavo exacto');

// El precio de la compra (escrito por la persona): los dólares van sin redondear a centavos para que el precio que deriva el servidor
// al guardar (monto × 10⁸ / sats, con el monto a 8 decimales) sea el que se escribió. A centavos, $62,500 se vería $62,506.
{
  const P = await import('../app/static/lib.js');
  const fmt0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const fmt2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const servidor = (monto, sats) => (Math.round(monto * 1e8) / 1e8) * 1e8 / sats; // round(monto, 8) y precio = monto × 10⁸ / sats
  eq(P.montoDePrecio(77_320, 62_500), 48.325, 'precio: 77,320 sats a $62,500 son $48.325, sin redondear');
  eq(fmt2.format(P.montoDePrecio(77_320, 62_500)), '$48.33', 'precio: y se ven $48.33');
  eq(fmt0.format(servidor(P.montoDePrecio(77_320, 62_500), 77_320)), '$62,500', 'precio: el servidor deriva $62,500 (no $62,499 ni $62,506)');
  eq(fmt0.format(servidor(P.estimarMonto(77_320, 62_500), 77_320)), '$62,506', 'precio: redondeado a centavos se apartaría $6 (por eso no se redondea)');
  // Muchos pares, incluidos sats pequeños, precios altos y productos que no son enteros: el precio derivado se aparta como mucho 1/sats
  // dólares y, con un precio entero y 2 o más sats, se ve igual al escrito.
  let peor = 0, distintos = 0;
  for (const sats of [1, 2, 3, 7, 99, 1_000, 12_345, 77_320, 333_333, 1_000_000, 123_456_789, 2_100_000_000_000]) {
    for (const precio of [0.01, 1, 63_123.45, 62_500, 77_598, 99_999.99, 1_000_000, 987_654_321.98]) {
      const monto = P.montoDePrecio(sats, precio);
      if (!(monto > 0) || monto >= P.TOPE_DINERO) continue;
      const deriv = servidor(monto, sats);
      peor = Math.max(peor, Math.abs(deriv - precio) * sats);
      if (sats >= 2 && Number.isInteger(precio) && fmt0.format(deriv) !== fmt0.format(precio)) distintos++;
    }
  }
  ok(peor <= 0.5 + 1e-6, `precio: el derivado se aparta como mucho medio dólar por sat de lo escrito (peor ${peor.toFixed(3)}/sats)`);
  eq(distintos, 0, 'precio: con un precio entero (y 2 sats o más) el comprobante lo enseña igual');
  ok(P.precioDeMonto(48.325, 77_320) === 62_500 && P.precioDeMonto(25, 0) === 0, 'precio: el precio de unos dólares y unos sats (sin sats, 0)');
  // Lo que escribe la persona: «$», comas de miles y espacios fuera; la coma decimal de un teclado en otro idioma se entiende.
  const leer = (t) => P.leerPrecio(t);
  eq(['$62,500', '62500', '62 500', ' 62,500.50 ', '62500,5', '1,234,567', '.5', '62,500.', '$ 77,598.12'].map(leer), [62500, 62500, 62500, 62500.5, 62500.5, 1234567, 0.5, 62500, 77598.12], 'precio: se limpia como el dinero');
  eq(['', '   ', '$', null, undefined].map(leer), [0, 0, 0, 0, 0], 'precio: vacío es 0 (como si no se hubiera escrito)');
  ok(['abc', '0', '0.00', '62.500', '1.2.3', '-5', '1234567890', '62500.505', '6e4'].map(leer).every(Number.isNaN), 'precio: lo que no se entiende (letras, cero, tres decimales, más de 9 cifras) no vale');
  eq(['62', '62,', '62,5', '62,50', '62,500'].map(leer), [62, 62, 62.5, 62.5, 62500], 'precio: escribiendo «62,500» cifra por cifra acaba en 62,500');
  eq([P.precioCampo(62_500), P.precioCampo(62_506.465), P.precioCampo(62_500.5), P.precioCampo(1_234_567), P.precioCampo(62_499.999_999_9)], ['62,500', '62,506.47', '62,500.50', '1,234,567', '62,500'], 'precio: en su campo con comas de miles y sin «.00»');
  eq([P.montoCampo(48.325), P.montoCampo(1234.5), P.montoCampo(0.000625), P.montoCampo(25)], ['48.33', '1234.50', '0.000625', '25.00'], 'precio: la fracción de centavo se puede volver a leer');
  ok(['1,,000', '10 1', '1$0', '1,23,450', '1,0.20'].map(leer).every(Number.isNaN), 'precio: un separador mal colocado no une cifras');
  eq(['12.50', '$ 12,50', '0.00000521', '.75'].map(P.leerMonto), [12.5, 12.5, 0.00000521, .75], '373 · dólares sin redondear pegados');
  ok(['-12.50', '−12.50', '1e5', '1.234', '0', '1$2', '1,0.5', '0.000000001'].map(P.leerMonto).every(Number.isNaN), '373 · el signo y el exceso de decimales no se suprimen');
  ok(['-1', '1.5', '1,5', '0', '12345678901234', '00-2'].every(v => Number.isNaN(P.leerSats(v))), '373 · sats siempre positivos y enteros');
  eq([P.leerSats('12,345'), P.leerSats('0', true)], [12345,0], '373 · grupos completos y comisión opcional');
  ok(['0,001', '0,125', '00,500', '0,500,000'].every(v => [false, true].every(cero => Number.isNaN(P.leerSats(v, cero)))),
    '892 · una fracción con coma no se convierte en sats ni en comisión');
  eq([1, -1, 0, 2, 1001].map(P.satsConUnidad), ['1 sat', '-1 sat', '0 sats', '2 sats', '1,001 sats'], '381 · unidad y signo del movimiento');
  eq(P.usdMovimiento(P.estimarMonto(1, 47_309)), '$0.00047309', '381 · el valor de un sat a 47,309 USD por BTC');
  eq([0, 0.00000001, 0.00999999, 0.01, 12.5].map(P.usdMovimiento), ['$0.00', '$0.00000001', '$0.00999999', '$0.01', '$12.50'], '381 · valor visible en ambos lados del centavo');
  const lista = [{id:1,fecha:'2026-10-01',tipo:'compra',sats:100}, {id:2,fecha:'2026-10-02',tipo:'venta',sats:80}];
  eq(P.primerFaltante(lista, 1, null), {fecha:'2026-10-02',faltan:80}, '387 · anular la compra deja una venta sin saldo');
  eq(P.primerFaltante(lista, 2, null), null, '387 · anular la venta devuelve el saldo');
  eq(P.primerFaltante(lista, null, {tipo:'venta',fecha:'2026-10-01',sats:21}), {fecha:'2026-10-02',faltan:1}, '373 · una venta antigua no puede dejar en rojo el día siguiente');
  eq(P.primerFaltante(lista, 2, {tipo:'venta',fecha:'2026-10-01',sats:100}), null, '373 · editar descuenta una sola vez');
  eq(P.leerPrecio(P.precioCampo(62_506.465)), 62_506.47, 'precio: lo que se pinta en el campo se vuelve a leer igual');
  // El aviso de cifra rara y el costo promedio usan los dólares que salen del precio escrito.
  const habP = [20, 24, 25, 26, 30].map((m, i) => ({ id: i + 1, tipo: 'compra', monto: m, sats: m * 1000, fecha: `2026-10-0${i + 1}` }));
  eq(P.avisosAlAnotar(habP, { tipo: 'compra', sats: 25_000, monto: P.montoDePrecio(25_000, 100_000), fecha: '2026-10-20' }), [], 'precio: un precio normal no avisa');
  eq(P.avisosAlAnotar(habP, { tipo: 'compra', sats: 25_000, monto: P.montoDePrecio(25_000, 1_000_000), fecha: '2026-10-20' }).map((a) => a.tipo), ['atipico'], 'precio: un cero de más en el precio avisa como cifra rara');
  eq(P.avisosAlAnotar(habP, { tipo: 'compra', sats: 25_000, monto: 2.5, fecha: '2026-10-02', editando: 2 }).map((a) => a.tipo), ['atipico'], 'precio: editar solo el precio (los sats igual) a una cifra rara también avisa');
  eq(P.avisosAlAnotar(habP, { tipo: 'compra', sats: 24_000, monto: 24.004, fecha: '2026-10-02', editando: 2 }), [], 'precio: editar sin cambiar los dólares (a menos de medio centavo) no avisa');
  const antesR = { sats: 100_000, inv: 80 };
  const costo = P.costoTrasCompra(antesR, P.montoDePrecio(50_000, 62_500), 50_000);
  ok(Math.abs(costo.despues - ((80 + 31.25) * 1e8) / 150_000) < 1e-9, 'precio: el costo promedio se mueve con los dólares del precio escrito');
  // El buscador de la lista encuentra los dólares como se ven: 48.325 se ve $48.33 (con toFixed habría sido «48.32»).
  const listaP = P.movimientosLista([{ id: 1, fecha: '2026-11-10', tipo: 'compra', sats: 77_320, monto: 48.325 }, { id: 2, fecha: '2026-11-11', tipo: 'compra', sats: 30_000, monto: 25 }]);
  eq([P.filtrarMovimientos(listaP, { texto: '48.33' }).map((m) => m.id), P.filtrarMovimientos(listaP, { texto: '$25.00' }).map((m) => m.id)], [[1], [2]], 'precio: el buscador encuentra los dólares como se ven');
}

// Ritmo quincenal: la racha no se rompe entre compras separadas por dos semanas
const cada = (inicio, dias, veces) => Array.from({ length: veces }, (_, k) => ({
  id: k + 1, fecha: new Date(Date.UTC(...inicio) + k * dias * 864e5).toISOString().slice(0, 10), monto: 25, sats: 32500, precio: 76923,
}));
const quin = resumen(cada([2026, 8, 7], 14, 6), 77598, '2026-11-12');
eq(quin.paso, 2, 'cada 14 días: ritmo quincenal');
eq(resumen(cada([2026, 9, 1], 7, 6), 77598, '2026-11-12').paso, 1, 'cada 7 días: ritmo semanal');
eq(resumen(cada([2026, 9, 1], 14, 3), 77598, '2026-11-12').paso, 1, 'con menos de 4 compras: semanal');
const ultimaQ = cada([2026, 8, 7], 14, 6).at(-1).fecha;
const hoyQ = new Date(Date.parse(ultimaQ) + 10 * 864e5).toISOString().slice(0, 10); // 10 días después, aún dentro de la quincena
const q1 = resumen(cada([2026, 8, 7], 14, 6), 77598, hoyQ);
eq([q1.paso, q1.racha, q1.mejorRacha], [2, 6, 6], 'quincenal: la racha sigue viva 10 días después de la última compra');
const hoyRota = new Date(Date.parse(ultimaQ) + 24 * 864e5).toISOString().slice(0, 10);
eq(resumen(cada([2026, 8, 7], 14, 6), 77598, hoyRota).racha, 0, 'quincenal: 24 días sin comprar rompe la racha');
const mismoRitmoSemanal = resumen(cada([2026, 8, 7], 7, 6), 77598, new Date(Date.parse(cada([2026, 8, 7], 7, 6).at(-1).fecha) + 17 * 864e5).toISOString().slice(0, 10));
eq(mismoRitmoSemanal.racha, 0, 'semanal: 17 días sin comprar sí rompe la racha');
ok(q1.venceSemanas >= 0, 'quincenal: vence en una semana futura o esta');

// TXID y enlace a mempool.space
const TXV = '0123456789abcdef'.repeat(4);
eq(mempoolUrl(TXV), `https://mempool.space/tx/${TXV}`, 'enlace con TXID válido');
eq([mempoolUrl(null), mempoolUrl(''), mempoolUrl('abc'), mempoolUrl(TXV.toUpperCase()), mempoolUrl(TXV + 'a'), mempoolUrl('"><script>')], [null, null, null, null, null, null], 'sin enlace si no es un TXID válido');
eq(extraerTxid(`https://mempool.space/es/tx/${TXV}?mode=details`), TXV, 'saca el TXID de un enlace');
eq(extraerTxid('  ' + TXV.toUpperCase() + ' '), TXV, 'minúsculas y sin espacios');
eq(extraerTxid('https://mempool.space/'), 'https://mempool.space/', 'enlace sin TXID queda igual para que el servidor lo rechace');
eq(extraerTxid(null), '', 'nulo es vacío');

// Ventas y gastos: costo promedio ponderado, sin impuestos
const mov = (id, fecha, tipo, monto, sats) => ({ id, fecha, tipo, monto, sats, precio: (monto * 1e8) / sats });
const cerca = (a, b, msg) => ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);
const v1 = resumen([mov(1, '2026-01-01', 'compra', 100, 1_000_000), mov(2, '2026-02-01', 'venta', 40, 250_000)], 20000, '2026-03-01');
eq([v1.sats, v1.nCompras, v1.nVentas, v1.n], [750_000, 1, 1, 2], 'saldo y conteos con una venta');
cerca(v1.realizada, 15, 'ganancia realizada = 40 - 25 de costo'); cerca(v1.inv, 75, 'costo base restante');
cerca(v1.promedio, 10000, 'el costo promedio no cambia al vender'); cerca(v1.gan, 75, 'no realizada = 150 - 75'); cerca(v1.total, 90, 'total');
cerca(v1.comprado, 100, 'comprado'); cerca(v1.vendido, 40, 'vendido'); eq(v1.items[1].realizada, 15, 'la venta lleva su ganancia');
const v2 = resumen([mov(1, '2026-01-01', 'compra', 100, 1_000_000), mov(2, '2026-02-01', 'venta', 40, 250_000), mov(3, '2026-03-01', 'venta', 200, 750_000)], 20000, '2026-04-01');
eq([v2.sats, v2.inv, v2.promedio, v2.gan], [0, 0, null, 0], 'vender todo deja el saldo y el costo en cero');
cerca(v2.realizada, 140, 'realizada acumulada (15 + 125)'); cerca(v2.total, 140, 'total tras vender todo');
// una compra posterior parte de cero: el costo promedio no arrastra lo vendido
const v3 = resumen([mov(1, '2026-01-01', 'compra', 100, 1_000_000), mov(2, '2026-02-01', 'venta', 100, 1_000_000), mov(3, '2026-03-01', 'compra', 50, 500_000)], 20000, '2026-04-01');
cerca(v3.promedio, 10000, 'tras vender todo, el promedio vuelve a empezar'); eq(v3.sats, 500_000, 'saldo tras recomprar');
// mismo día: las compras van antes que las ventas aunque la venta tenga id menor
const v4 = resumen([mov(1, '2026-01-01', 'venta', 5, 500), mov(2, '2026-01-01', 'compra', 10, 1000)], 20000, '2026-01-02');
cerca(v4.realizada, 0, 'misma fecha: la venta usa la compra del día'); eq(v4.items.map((x) => x.tipo), ['compra', 'venta'], 'orden dentro del día');
// hitos: la fecha del hito se conserva aunque después se venda
const v5 = resumen([mov(1, '2026-01-01', 'compra', 200, 2_000_000), mov(2, '2026-02-01', 'venta', 150, 1_500_000)], 20000, '2026-03-01');
eq([v5.sats, v5.meta, v5.hitos.find((h) => h.m === 1e6).fecha], [500_000, 1e6, '2026-01-01'], 'hito 1M conserva su fecha tras vender');
// el ritmo y la racha cuentan solo las compras
const quincena = (k) => mov(k + 1, new Date(Date.UTC(2026, 7, 7) + k * 14 * 864e5).toISOString().slice(0, 10), 'compra', 25, 32500);
const mezcla = [...Array.from({ length: 6 }, (_, k) => quincena(k)), mov(50, '2026-08-14', 'venta', 5, 1000), mov(51, '2026-09-04', 'venta', 5, 1000)];
const rm = resumen(mezcla, 77598, '2026-11-02');
eq([rm.paso, rm.nCompras, rm.nVentas], [2, 6, 2], 'las ventas no cambian el ritmo quincenal');
// proyección: con ventas que superan lo comprado en 6 meses, no hay proyección
const sinRitmo = resumen([mov(1, '2026-08-01', 'compra', 10, 100_000), mov(2, '2026-08-08', 'compra', 10, 100_000), mov(3, '2026-08-15', 'compra', 10, 100_000), mov(4, '2026-08-20', 'venta', 35, 350_000), mov(5, '2025-01-01', 'compra', 100, 1_000_000)], 20000, '2026-09-01');
eq([sinRitmo.satsMes, sinRitmo.proyeccion], [null, null], 'ritmo neto negativo: sin proyección');

// Etapas (campamento 21, «etapas más cercanas»): 100k, cada 250k hasta 2.5M, cada 500k hasta 5M, cada 1M hasta 10M, y así ×10.
const ESC_1M = [1e5, 2.5e5, 5e5, 7.5e5, 1e6, 1.25e6, 1.5e6, 1.75e6, 2e6, 2.25e6, 2.5e6, 3e6, 3.5e6, 4e6, 4.5e6, 5e6, 6e6, 7e6, 8e6, 9e6, 1e7];
eq(etapasHasta(1e7), ESC_1M, 'escalera de etapas hasta 10M');
eq(etapasHasta(1e8).filter((m) => m > 1e7), [1.25e7, 1.5e7, 1.75e7, 2e7, 2.25e7, 2.5e7, 3e7, 3.5e7, 4e7, 4.5e7, 5e7, 6e7, 7e7, 8e7, 9e7, 1e8], 'la década de 10M repite la de 1M ×10');
eq([etapasHasta(1e8).length, etapasHasta(1e9).length], [37, 53], 'de 100k a 1 BTC hay 37 etapas; a 10 BTC, 53');
ok(etapasHasta(1e12).every((m, i, a) => Number.isInteger(m) && (i === 0 || m > a[i - 1])), 'la escalera es de enteros y siempre sube');
ok(etapasHasta(1e12).filter((m) => m >= 1e6).every((m, i, a) => i === 0 || (m / a[i - 1] - 1 >= 0.11 && m / a[i - 1] - 1 <= 0.25 + 1e-9)), 'desde 1M cada etapa es entre un 11 % y un 25 % más alta que la anterior');
eq([36578, 1e5, 249_999, 2.5e5, 5e5, 7.5e5, 1.2e6, 1.25e6, 2.4e6, 9_999_999, 1e8].map(etapaSiguiente), [1e5, 2.5e5, 2.5e5, 5e5, 7.5e5, 1e6, 1.25e6, 1.5e6, 2.5e6, 1e7, 1.25e8], 'siguiente etapa');
eq([0, 36578, 1e5, 3e5, 5e5, 8e5, 1.2e6, 2.4e6, 2.5e6, 9.9e6, 1e8].map(etapaAnterior), [0, 0, 1e5, 2.5e5, 5e5, 7.5e5, 1e6, 2.25e6, 2.5e6, 9e6, 1e8], 'etapa anterior');
eq([2.5e5, 5e5, 7.5e5, 1.25e6, 1.75e6, 2.25e6, 2.5e6, 5e7, 1.25e7, 1.75e7, 2.25e7, 2.5e8, 1.25e8, 2.25e8, 1e8].map(nombreHito),
  ['250k', '500k', '750k', '1.25M', '1.75M', '2.25M', '2.5M', '50M', '12.5M', '17.5M', '22.5M', '2.5 BTC', '1.25 BTC', '2.25 BTC', '1 BTC'], 'nombres de etapas (con cuartos)');
eq(etapasCruzadas(90_000, 600_000), [1e5, 2.5e5, 5e5], 'etapas cruzadas al subir');
eq(etapasCruzadas(1.2e6, 2.6e6), [1.25e6, 1.5e6, 1.75e6, 2e6, 2.25e6, 2.5e6], 'una subida grande cruza varias intermedias');
eq([etapasCruzadas(600_000, 90_000), etapasCruzadas(1e5, 1e5), etapasCruzadas(1e5, 249_999), etapasCruzadas(1.25e6 - 1, 1.25e6)], [[], [], [], [1.25e6]], 'sin etapas si no se sube o no se llega; justo en la etapa sí');
eq([1e5, 2.5e5, 5e5, 7.5e5, 1e6, 1.25e6, 2e6, 2.5e6, 3e6, 5e6, 6e6, 1e7, 2.5e7, 1e8, 2.25e8, 5e8].map(rangoEtapa),
  ['campamento', 'principal', 'principal', 'intermedia', 'campamento', 'intermedia', 'intermedia', 'principal', 'intermedia', 'principal', 'intermedia', 'campamento', 'principal', 'campamento', 'intermedia', 'principal'], 'rango de cada etapa');
eq([etapaDestacada([2.5e6, 3e6]), etapaDestacada([7.5e5, 1e6, 1.25e6]), etapaDestacada([1.25e6, 1.5e6]), etapaDestacada([]), etapaDestacada([2.5e5, 5e5])], [2.5e6, 1e6, 1.5e6, undefined, 5e5], 'la destacada: más rango y, a igual rango, la más alta');
eq([etapaCelebrada(2.4e6, 3.1e6), etapaCelebrada(1.2e6, 1.3e6), etapaCelebrada(1.3e6, 1.4e6), etapaCelebrada(9.9e6, 1.26e7)], [2.5e6, 1.25e6, undefined, 1e7], 'la que se celebra al subir');
{
  // La escalerita de «Próxima etapa»: el tramo entre la última etapa con sello y la siguiente.
  eq(tramoEtapas(1_300_000), { desde: 1e6, hasta: 2.5e6, pasos: [1.25e6, 1.5e6, 1.75e6, 2e6, 2.25e6, 2.5e6], hechas: 1 }, 'tramo: de 1M a 2.5M en seis etapas, una ya hecha');
  eq([tramoEtapas(0).pasos, tramoEtapas(600_000).pasos, tramoEtapas(2.5e6).pasos, tramoEtapas(5.5e6).hasta], [[1e5], [7.5e5, 1e6], [3e6, 3.5e6, 4e6, 4.5e6, 5e6], 1e7], 'tramo: al empezar, bajo 1M y en los demás tramos');
  // Marcas en el sendero: una cada ~19 px a lo largo de una recta vertical (como en una vuelta del zigzag).
  const marcas = etapasHasta(1e7).filter((m) => m > 1e5 && m < 1e7 && m !== 1e6).map((m, i) => ({ m, p: { x: 100, y: 600 - i * 19 } }));
  const elegidas = marcasDeEtapa(marcas, { sats: 1_300_000, campos: [{ p: { x: 100, y: 600 - 3.5 * 19 } }], tope: 20 });
  const dmin = Math.min(...elegidas.flatMap((a, i) => elegidas.slice(i + 1).map((b) => Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y))));
  ok(elegidas.some((e) => e.m === 1.5e6) && dmin >= 18, `marcas: la siguiente siempre y ninguna pegada a otra (${dmin.toFixed(1)} px)`);
  ok(!elegidas.some((e) => e.m === 7.5e5), 'marcas: las intermedias de abajo (antes del último campamento) no se dibujan');
  ok(elegidas.every((e) => e.m === 1.5e6 || Math.abs(e.p.y - (600 - 3.5 * 19)) >= 22), 'marcas: ninguna pegada a un campamento (salvo la siguiente, que siempre va)');
  eq(marcasDeEtapa(marcas, { sats: 1_300_000, tope: 3 }).length, 3, 'marcas: nunca más del tope');
  const juntas = [{ m: 1.75e6, p: { x: 50, y: 50 } }, { m: 1.5e6, p: { x: 52, y: 52 } }];
  eq(marcasDeEtapa(juntas, { sats: 1_300_000 }).map((e) => e.m), [1.5e6], 'marcas: si dos quedan pegadas (en la vuelta), gana la siguiente etapa');
}
eq([etapaConSelloAnterior(0), etapaConSelloAnterior(8e5), etapaConSelloAnterior(2.4e6), etapaConSelloAnterior(3.2e6), etapaConSelloAnterior(1.2e7)], [0, 5e5, 1e6, 2.5e6, 1e7], 'la última etapa con sello (principal o campamento)');
const e1 = resumen([{ id: 1, fecha: '2026-11-01', tipo: 'compra', monto: 28.68, sats: 36578, precio: 78408 }], 77598, '2026-11-04');
eq([e1.etapa, e1.etapaPrev, e1.meta], [1e5, 0, 1e5], 'primera etapa con tu caso real');
const e2 = resumen([mov(1, '2026-01-01', 'compra', 40, 300_000)], 20000, '2026-01-05');
eq([e2.etapa, e2.etapaPrev, e2.meta], [5e5, 2.5e5, 1e6], 'con 300k: la etapa es 500k y el gran hito sigue siendo 1M');
eq(e2.camino.map((c) => [c.m, c.mayor, c.rango, !!c.fecha]), [[1e5, true, 'campamento', true], [2.5e5, false, 'principal', true], [5e5, false, 'principal', false], [1e6, true, 'campamento', false], [1e7, true, 'campamento', false], [1e8, true, 'campamento', false]], 'camino: etapas hechas, la siguiente y los hitos grandes');
// Las fechas de las etapas nuevas salen del historial (la del primer movimiento con el que el saldo llegó), también hacia atrás.
const e3 = resumen([mov(1, '2026-01-04', 'compra', 100, 700_000), mov(2, '2026-02-01', 'compra', 50, 400_000), mov(3, '2026-03-01', 'venta', 20, 200_000), mov(4, '2026-04-05', 'compra', 60, 450_000)], 20000, '2026-04-10');
eq([e3.sats, e3.etapa, e3.etapaPrev], [1_350_000, 1.5e6, 1.25e6], 'con 1.35M: la siguiente es 1.5M y la anterior 1.25M');
eq(e3.camino.filter((c) => c.fecha).map((c) => [c.m, c.fecha]), [[1e5, '2026-01-04'], [2.5e5, '2026-01-04'], [5e5, '2026-01-04'], [7.5e5, '2026-02-01'], [1e6, '2026-02-01'], [1.25e6, '2026-04-05']],
  'fechas de las etapas: la primera vez que el saldo llegó (la venta no las borra)');
const leer3 = caminoParaLeer(e3.camino);
eq([leer3.camino.map((c) => c.m), leer3.ocultas.map((c) => c.m)], [[1e5, 2.5e5, 5e5, 1e6, 1.25e6, 1.5e6, 1e7, 1e8], [7.5e5]], 'para leer: campamentos y principales, las intermedias del tramo en curso y las que faltan');
eq(e2.hitos.map((h) => h.m), [1e5, 1e6, 1e7, 1e8], 'los hitos de la montaña siguen siendo potencias de 10');

// Novedades al abrir la web (solo movimientos creados después de la última visita)
const DIA = 864e5, AHORA = Date.UTC(2026, 10, 4, 12);
const nv = (id, dias, tipo = 'compra') => ({ id, fecha: '2026-11-01', tipo, monto: 25, sats: 32_000, creado: AHORA - dias * DIA });
const lote = [nv(1, 20), nv(2, 13), nv(3, 6), nv(4, 1, 'venta')];
eq(novedades([], 0, AHORA), null, 'sin movimientos no hay nada que contar');
const n1 = novedades(lote, AHORA - 7 * DIA, AHORA);
eq([n1.primera, n1.dias, n1.nuevos.map((c) => c.id), n1.compras, n1.ventas], [false, 7, [3, 4], 1, 1], 'solo lo creado después de la última visita');
eq(novedades(lote, AHORA - 0.5 * DIA, AHORA), null, 'sin nada nuevo no se muestra');
const n2 = novedades(lote, null, AHORA);
eq([n2.primera, n2.dias, n2.nuevos.map((c) => c.id)], [true, null, [2, 3, 4]], 'primera visita: los tres últimos como bienvenida');
const muchos = Array.from({ length: 8 }, (_, k) => nv(k + 1, 3));
const n3 = novedades(muchos, AHORA - 10 * DIA, AHORA);
eq([n3.nuevos.length, n3.masNuevos, n3.nuevos[0].id], [5, 3, 4], 'más de cinco: se enseñan las cinco últimas y se cuenta el resto');
eq(novedades(lote, AHORA - 0.2 * DIA, AHORA + 0.2 * DIA), null, 'hace menos de un día sin novedades: nada');
eq(novedades([nv(1, 0.1)], AHORA - 1 * DIA, AHORA).dias, 1, 'días desde la visita, redondeando hacia abajo');

// Avisos al anotar: dedo gordo (en dólares) y compra repetida el mismo día
const hab = [20, 24, 25, 26, 30].map((m, i) => ({ id: i + 1, tipo: 'compra', monto: m, sats: m * 1000, fecha: `2026-10-0${i + 1}` }));
const av = (o) => avisosAlAnotar(hab, { tipo: 'compra', fecha: '2026-10-20', ...o });
eq(av({ sats: 25000, monto: 25 }), [], 'una compra normal no avisa');
eq(av({ sats: 50000, monto: 50 }), [], '$50 con una mediana de $25 no avisa (solo 2 veces)');
eq(av({ sats: 100000, monto: 100 }), [], '$100 tampoco (4 veces)');
eq(av({ sats: 250000, monto: 250 }), [{ tipo: 'atipico', sentido: 'mas', veces: 10, mediana: 25 }], '$250: 10 veces más, avisa');
eq(av({ sats: 249000, monto: 249 }), [], 'justo por debajo de 10 veces: no avisa');
eq(av({ sats: 2500, monto: 2.5 }), [{ tipo: 'atipico', sentido: 'menos', veces: 10, mediana: 25 }], '$2.50: una décima parte, avisa');
eq(av({ sats: 3200, monto: 25 }), [], 'mismos dólares con BTC 10 veces más caro: no avisa (por eso se compara en dólares)');
eq(av({ sats: 25000 }), [], 'sin monto estimado no se evalúa lo atípico');
eq(avisosAlAnotar(hab.slice(0, 3), { tipo: 'compra', sats: 9e6, monto: 9000, fecha: '2026-10-20' }), [], 'con menos de 4 compras no hay referencia');
eq(avisosAlAnotar(hab, { tipo: 'venta', sats: 9e6, monto: 9000, fecha: '2026-10-20' }), [], 'las ventas no avisan');
eq(av({ sats: 25000, monto: 25, fecha: '2026-10-03' }), [{ tipo: 'duplicado', n: 1, sats: 25000 }], 'otra compra el mismo día: avisa');
eq(av({ sats: 250000, monto: 250, fecha: '2026-10-03' }).map((a) => a.tipo), ['atipico', 'duplicado'], 'pueden salir los dos');
eq(avisosAlAnotar([...hab, { id: 9, tipo: 'venta', monto: 10, sats: 1000, fecha: '2026-10-20' }], { tipo: 'compra', sats: 25000, monto: 25, fecha: '2026-10-20' }), [], 'una venta el mismo día no cuenta como compra repetida');
eq(avisosAlAnotar(hab, { tipo: 'compra', sats: 24000, monto: 24, fecha: '2026-10-02', editando: 2 }), [], 'editar sin cambiar nada: no avisa de duplicado');
const rara = [...hab, { id: 7, tipo: 'compra', monto: 900, sats: 900000, fecha: '2026-10-07' }];
eq(avisosAlAnotar(rara, { tipo: 'compra', sats: 900000, monto: 900, fecha: '2026-10-07', editando: 7 }), [], 'editar una compra rara sin tocar los sats: no insiste');
eq(avisosAlAnotar(rara, { tipo: 'compra', sats: 950000, monto: 950, fecha: '2026-10-07', editando: 7 }).map((a) => a.tipo), ['atipico'], 'si cambias los sats a otra cifra rara: avisa');
eq(av({ sats: 0, monto: 0 }), [], 'sin sats no hay avisos');

// Constancia: hitos por cantidad y por tiempo, y progreso hacia el siguiente
const cc = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, tipo: 'compra', fecha: new Date(Date.UTC(2026, 0, 5 + i * 7)).toISOString().slice(0, 10) }));
const nueva = (fecha) => ({ id: 999, tipo: 'compra', fecha });
eq(constanciaCruzada(cc(9), [...cc(9), nueva('2026-03-12')]), [{ tipo: 'compras', valor: 10 }], 'la décima compra cruza el hito 10');
eq(constanciaCruzada(cc(10), [...cc(10), nueva('2026-03-19')]), [], 'la 11.ª no cruza nada');
eq(constanciaCruzada(cc(24), [...cc(24), nueva('2026-07-06')]).map((h) => h.valor), [25, 6], 'puede cruzar cantidad y tiempo a la vez (25 compras y 6 meses)');
eq(constanciaCruzada(cc(5), [...cc(5), nueva('2026-07-10')]), [{ tipo: 'tiempo', valor: 6 }], 'una compra tras un hueco largo cruza 6 meses');
eq(constanciaCruzada(cc(6), [...cc(6), nueva('2025-01-01')]).filter((h) => h.tipo === 'tiempo'), [], 'una compra atrasada que cambia la primera fecha no celebra tiempo');
eq(constanciaCruzada([], [nueva('2026-01-05')]), [], 'la primera compra no celebra nada');
eq(constanciaCruzada([...cc(9), { id: 50, tipo: 'venta', fecha: '2026-03-01' }], [...cc(9), { id: 50, tipo: 'venta', fecha: '2026-03-01' }, { id: 51, tipo: 'venta', fecha: '2026-03-02' }]), [], 'las ventas no cuentan');
const px = proximosHitosConstancia(cc(22), '2026-06-10');
eq([px.n, px.meses, px.compras, px.tiempo], [22, 5, { valor: 25, faltan: 3 }, { valor: 6, faltan: 1 }], 'faltan 3 compras para 25 y 1 mes para 6');
eq(proximosHitosConstancia(cc(1001), '2036-01-01').compras, null, 'sin más hitos de cantidad');
eq(resumen(cc(22).map((c) => ({ ...c, monto: 20, sats: 25000, precio: 80000 })), null, '2026-06-10').constancia.compras, { valor: 25, faltan: 3 }, 'resumen expone la constancia');

// «Te toca comprar» según el ritmo: semanal con compras de lunes a miércoles
const sem = (k, dia = 0) => new Date(Date.UTC(2026, 5, 1 + k * 7 + dia)).toISOString().slice(0, 10); // lunes 1 jun 2026 + semanas
const compSem = (ks) => ks.map((k, i) => ({ id: i + 1, tipo: 'compra', fecha: sem(k, 1), monto: 25, sats: 30000, precio: 83000 }));
const compSemFechas = (fs) => fs.map((f, i) => ({ id: i + 1, tipo: 'compra', fecha: f, monto: 25, sats: 30000, precio: 83000 }));
const estado = (items, hoy) => tocaComprar(resumen(items, null, hoy), hoy);
const base = compSem([0, 1, 2, 3, 4, 5]); // última compra: martes de la semana 5 (= 7 jul)
eq(estado(base, sem(5, 3))?.estado, 'hecho', 'ya compraste esta semana');
eq(estado(base, sem(6, 2))?.estado, 'toca', 'la semana siguiente toca (miércoles)');
eq(estado(base, sem(6, 2))?.racha, 6, 'toca con tu racha de 6');
eq(estado(base, sem(6, 6))?.estado, 'ultimo', 'domingo: último día');
eq(estado(base, sem(7, 1))?.estado, 'perdida', 'dos semanas sin comprar: la racha se reinició');
eq(tocaComprar(resumen(compSem([0, 1]), null, sem(2, 2)), sem(2, 2)), null, 'con menos de 3 compras no hay aviso');
const quince = compSem([0, 2, 4, 6, 8]); // quincenal
eq(estado(quince, sem(8, 3))?.estado, 'hecho', 'quincenal: compraste esta semana');
eq(estado(quince, sem(9, 2)), { estado: 'aldia', vence: 1 }, 'quincenal: la semana siguiente vas al día, vence en 1');
eq(estado(quince, sem(10, 2))?.estado, 'toca', 'quincenal: a las 2 semanas toca');
eq(estado(quince, sem(11, 2))?.estado, 'perdida', 'quincenal: a las 3 semanas se reinició');

// Compras extra por una caída del precio: no deben cambiar el ritmo ni romper la racha
const fq = (k, dia = 1) => sem(k, dia);
const qBase = [0, 2, 4, 6, 8].map((k) => fq(k));
const extras3 = [...qBase, fq(7, 0), fq(7, 3), fq(7, 5)];
const Rx = resumen(compSemFechas(extras3), null, fq(10, 2));
eq([Rx.paso, Rx.racha, tocaComprar(Rx, fq(10, 2)).estado], [2, 6, 'toca'], 'quincenal con 3 compras extra en una semana de caída: sigue quincenal y la racha viva');
const Rx1 = resumen(compSemFechas([...qBase, fq(7, 3)]), null, fq(9, 2));
eq([Rx1.paso, Rx1.racha, tocaComprar(Rx1, fq(9, 2)).estado], [2, 6, 'aldia'], 'una compra extra entre medias suma a la racha y no cambia el ritmo');
const Rs = resumen(compSemFechas([...[0, 1, 2, 3, 4, 5].map((k) => fq(k)), fq(5, 4)]), null, fq(6, 2));
eq([Rs.paso, Rs.racha], [1, 6], 'semanal con dos compras en una semana: la semana cuenta una vez');

// Una compra marcada como extra NO cubre la semana: la racha, el ritmo y «te toca» miran solo las habituales
const extraEn = (fs, extras) => fs.map((f, i) => ({ id: i + 1, tipo: 'compra', fecha: f, monto: 25, sats: 30000, precio: 83000, extra: extras.includes(f) }));
const habSem = [0, 1, 2, 3, 4, 5].map((k) => sem(k, 1));
const viernes6 = sem(6, 4);
const Re1 = resumen(extraEn([...habSem, viernes6], [viernes6]), null, viernes6);
eq([Re1.racha, tocaComprar(Re1, viernes6).estado], [6, 'toca'], 'una extra esta semana no la cubre: sigue tocando y la racha no sube');
const Re2 = resumen(extraEn([...habSem, viernes6], []), null, viernes6);
eq([Re2.racha, tocaComprar(Re2, viernes6).estado], [7, 'hecho'], 'la misma compra sin marcar como extra sí cuenta (7 semanas, al día)');
const Re3 = resumen(extraEn([...habSem, sem(5, 3)], [sem(5, 3)]), null, sem(5, 4));
eq([Re3.racha, Re3.nCompras, Re3.nExtra], [6, 7, 1], 'una extra en una semana que ya tenías no cambia la racha, y sigue contando como compra');

// Efecto de una compra en el costo promedio (comprar barato lo baja)
const Rc = resumen([{ id: 1, tipo: 'compra', fecha: '2026-10-01', monto: 100, sats: 100000, precio: 100000 }], null, '2026-10-05');
const barato = costoTrasCompra(Rc, 50, 200000); // $50 por 200k sats = $25,000 el BTC
eq([Math.round(barato.antes), Math.round(barato.despues), Math.round(barato.cambio)], [100000, 50000, -50], 'comprar barato baja el costo promedio');
const caro = costoTrasCompra(Rc, 100, 50000); // $100 por 50k sats = $200,000 el BTC
ok(caro.despues > caro.antes && caro.cambio > 0, 'comprar caro lo sube');
eq(costoTrasCompra(resumen([], null, '2026-10-05'), 25, 30000), null, 'sin compras previas no hay costo anterior');
eq(costoTrasCompra(Rc, 0, 100), null, 'sin monto no se calcula');
const Rsin = resumen([{ id: 1, tipo: 'compra', fecha: '2026-10-01', monto: 100, sats: 100000, precio: 100000 }, { id: 2, tipo: 'venta', fecha: '2026-10-02', monto: 90, sats: 100000, precio: 90000 }], null, '2026-10-05');
eq(costoTrasCompra(Rsin, 25, 30000), null, 'tras vender todo, la siguiente compra parte de cero');

// Gran caída (opcional) y qué haría reponer
const dia = (k) => new Date(Date.UTC(2026, 9, 31) - k * 864e5).toISOString().slice(0, 10); // 31 oct hacia atrás
const hist = (precios) => precios.map((p, i) => [dia(precios.length - 1 - i), p]); // el último es 31 oct
const plano = hist(Array(20).fill(100000));
eq(caidaGrande(plano, 80000, '2026-10-31')?.caida, 20, 'precio 20 % bajo el máximo de 30 días: gran caída');
eq(caidaGrande(plano, 85000, '2026-10-31')?.caida, 15, 'justo 15 %: cuenta');
eq(caidaGrande(plano, 86000, '2026-10-31'), null, '14 %: no es gran caída');
eq(caidaGrande(plano, 120000, '2026-10-31'), null, 'por encima del máximo: nada');
eq(caidaGrande([[dia(40), 200000], ...plano], 90000, '2026-10-31'), null, 'un máximo de hace más de 30 días no cuenta');
eq(caidaGrande(plano.slice(0, 3), 50000, '2026-10-31'), null, 'con histórico demasiado corto no se afirma nada');
eq(caidaGrande(plano, null, '2026-10-31'), null, 'sin precio vivo: nada');
const cuatro = [20, 25, 30, 25].map((m, i) => ({ id: i + 1, tipo: 'compra', fecha: `2026-10-0${i + 1}`, monto: m, sats: Math.round((m / 100000) * 1e8), precio: 100000 }));
const Rr = resumen(cuatro, null, '2026-10-31');
const rep = reposicion(Rr, 70000); // mediana $25 al precio vivo $70,000
eq([rep.monto, rep.despues < rep.antes, Math.round(rep.antes)], [25, true, 100000], 'reponer con una compra como las tuyas baja el costo promedio si el precio cayó');
eq(reposicion(resumen(cuatro.slice(0, 2), null, '2026-10-31'), 70000), null, 'con menos de 3 compras no hay referencia');
eq(reposicion(Rr, 0), null, 'sin precio no hay reposición');

// Monto habitual, precio de equilibrio y «hace X»
eq(montoHabitual(Rr.items), 25, 'monto habitual = mediana de tus compras ($20, 25, 30, 25)');
eq(montoHabitual(Rr.items.slice(0, 2)), null, 'con menos de 3 compras no hay monto habitual');
const Re = resumen([{ id: 1, tipo: 'compra', fecha: '2026-10-01', monto: 100, sats: 100000, precio: 100000 }], null, '2026-10-05');
const qe1 = equilibrio(Re, 80000);
eq([Math.round(qe1.precio), Math.round(qe1.cambio * 10) / 10, qe1.enGanancia], [100000, 25, false], 'sin ventas el equilibrio es el costo promedio: con BTC a 80,000 hay que subir 25 %');
const qe2 = equilibrio(Re, 125000);
eq([qe2.enGanancia, Math.round(qe2.cambio)], [true, -20], 'en ganancia: BTC podría bajar 20 % hasta el equilibrio');
const Rv = resumen([{ id: 1, tipo: 'compra', fecha: '2026-10-01', monto: 100, sats: 100000, precio: 100000 }, { id: 2, tipo: 'venta', fecha: '2026-10-02', monto: 60, sats: 50000, precio: 120000 }], null, '2026-10-05');
const qe3 = equilibrio(Rv, 90000); // realizada = 60 - 50 = 10; base = (inv neto 50) - 10 = 40 por 50,000 sats → $80,000
eq(Math.round(qe3.precio), 80000, 'con ventas, lo realizado baja el equilibrio');
eq(equilibrio(resumen([{ id: 1, tipo: 'compra', fecha: '2026-10-01', monto: 100, sats: 100000, precio: 100000 }, { id: 2, tipo: 'venta', fecha: '2026-10-02', monto: 100, sats: 50000, precio: 200000 }], null, '2026-10-05'), 90000), null, 'si lo vendido ya cubre lo invertido no hay equilibrio');
eq(equilibrio(resumen([], null, '2026-10-05'), 90000), null, 'sin compras no hay equilibrio');
eq([haceCuanto(1000, 3000), haceCuanto(0, 12000), haceCuanto(0, 59000), haceCuanto(0, 60000), haceCuanto(0, 150000), haceCuanto(0, 3 * 3600e3)], ['ahora', 'hace 12 s', 'hace 59 s', 'hace 1 min', 'hace 2 min', 'hace 3 h'], 'hace cuánto se actualizó el precio');

// Serie «lo que pusiste y lo que vale»
const dv = (k) => new Date(Date.UTC(2026, 9, 1 + k)).toISOString().slice(0, 10); // 1 oct + k días
const histV = Array.from({ length: 10 }, (_, k) => [dv(k), 100000 + k * 1000]); // 1 oct (100,000) a 10 oct (109,000)
const movs = [
  { id: 1, tipo: 'compra', fecha: dv(2), monto: 100, sats: 100000 },
  { id: 2, tipo: 'compra', fecha: dv(5), monto: 100, sats: 100000 },
];
const Rv2 = resumen(movs, null, dv(10));
const sv = serieValor(Rv2.items, histV, 120000, dv(10));
eq(sv[0].fecha, dv(2), 'la serie empieza el día de tu primera compra, no antes');
eq([sv[0].inv, sv[0].sats], [100, 100000], 'primer punto: invertido $100 y 100,000 sats');
eq(Math.round(sv[0].valor * 100) / 100, 102, 'valor = sats × precio del día (100,000 sats a $102,000 = $102)');
const dia5 = sv.find((x) => x.fecha === dv(5));
eq([dia5.inv, dia5.sats], [200, 200000], 'el día de la segunda compra ya cuenta (mismo día)');
eq(sv.at(-1).vivo, true, 'el último punto usa el precio vivo');
eq(Math.round(sv.at(-1).valor), 240, '200,000 sats a $120,000 vivo = $240');
eq(sv.every((x) => x.p === x.valor), true, 'cada punto lleva p = valor para decimar');
eq(serieValor([], histV, 120000, dv(10)), [], 'sin movimientos no hay serie');
const movsV = [...movs, { id: 3, tipo: 'venta', fecha: dv(7), monto: 150, sats: 100000 }];
const svv = serieValor(resumen(movsV, null, dv(10)).items, histV, 120000, dv(10));
eq([svv.find((x) => x.fecha === dv(8)).sats, Math.round(svv.find((x) => x.fecha === dv(8)).inv)], [100000, 100], 'tras vender la mitad el saldo y el invertido neto bajan a la mitad');

// Escala en dólares del gráfico de valor: marcas redondas
eq(ticksDolares(1100), [500, 1000], 'hasta $1,100: marcas en $500 y $1,000');
eq(ticksDolares(24), [10, 20], 'hasta $24: $10 y $20');
eq(ticksDolares(95), [50], 'hasta $95: solo $50 (la de $100 no cabe)');
eq(ticksDolares(3000), [1000, 2000], 'hasta $3,000: $1,000 y $2,000');
eq(ticksPrecio(60000, 100000), [60000, 80000, 100000], 'precio de 60k a 100k: marcas cada 20k');
eq(ticksPrecio(70500, 91700), [80000, 90000], 'precio de 70.5k a 91.7k: 80k y 90k');
eq(ticksPrecio(100, 100000, true), [100, 1000, 10000, 100000], 'escala log: potencias de 10 si hay demasiadas');
eq(ticksPrecio(5, 90, true), [5, 10, 20, 50], 'escala log corta: 1, 2 y 5 de cada potencia');
eq(ticksPrecio(10, 5), [], 'rango invertido: sin marcas');
eq(ticksDolares(1.1e6), [500000, 1000000], 'hasta $1.1M: $500,000 y $1,000,000');
eq(ticksDolares(0), [], 'sin máximo no hay marcas');
ok(ticksDolares(1234).length >= 1 && ticksDolares(1234).length <= 3 && ticksDolares(1234).every((v) => v < 1234), 'nunca más de 3 marcas y siempre dentro del gráfico');

// Compra extra (por una caída): no desvía lo habitual
const rutina = [20, 25, 30, 25, 25].map((m, i) => ({ id: i + 1, tipo: 'compra', fecha: `2026-10-0${i + 1}`, monto: m, sats: m * 1000, precio: 100000 }));
const conExtra = [...rutina, { id: 9, tipo: 'compra', fecha: '2026-10-09', monto: 400, sats: 800000, precio: 50000, extra: true }];
const Rex = resumen(conExtra, null, '2026-10-12');
eq(montoHabitual(Rex.items), 25, 'la compra habitual ignora la extra de $400');
const muchasExtra = [...rutina, ...Array.from({ length: 6 }, (_, i) => ({ id: 20 + i, tipo: 'compra', fecha: `2026-10-1${i}`, monto: 400, sats: 800000, precio: 50000, extra: true }))];
eq(montoHabitual(resumen(muchasExtra, null, '2026-10-20').items), 25, 'aunque haya muchas extra, lo habitual sigue siendo $25');
eq(montoHabitual(resumen(muchasExtra.map((c) => ({ ...c, extra: false })), null, '2026-10-20').items), 400, 'sin la marca, esas compras sí desviarían lo habitual');
eq([Rex.nExtra, Rex.nHabituales, Rex.satsHabituales], [1, 5, 125000], 'se cuentan las extra y lo habitual');
eq(avisosAlAnotar(conExtra, { tipo: 'compra', sats: 25000, monto: 25, fecha: '2026-10-20' }), [], 'con una extra en el historial, una compra normal no avisa');
eq(avisosAlAnotar(conExtra, { tipo: 'compra', sats: 250000, monto: 250, fecha: '2026-10-20' }).map((a) => a.tipo), ['atipico'], 'una normal 10 veces mayor sigue avisando');
eq(avisosAlAnotar(conExtra, { tipo: 'compra', sats: 250000, monto: 250, fecha: '2026-10-20', extra: true }), [], 'si la marcas como extra, no avisa de la cifra rara');
eq(avisosAlAnotar(rutina, { tipo: 'compra', sats: 25000, monto: 25, fecha: '2026-10-03', extra: true }), [], 'una extra el mismo día de otra compra no avisa de repetida');
eq(avisosAlAnotar([...rutina, { id: 9, tipo: 'compra', fecha: '2026-10-20', monto: 400, sats: 1, extra: true }], { tipo: 'compra', sats: 25000, monto: 25, fecha: '2026-10-20' }), [], 'una compra normal el día de una extra no avisa de repetida');
// Proyección: el ritmo mensual no cuenta las extra
const ritmoSin = resumen(rutina.map((c, i) => ({ ...c, fecha: `2026-0${6 + (i % 5)}-15`, id: i + 1 })), null, '2026-10-20').satsMes;
const ritmoCon = resumen([...rutina.map((c, i) => ({ ...c, fecha: `2026-0${6 + (i % 5)}-15`, id: i + 1 })), { id: 99, tipo: 'compra', fecha: '2026-10-10', monto: 5000, sats: 9e6, precio: 50000, extra: true }], null, '2026-10-20').satsMes;
eq(ritmoCon, ritmoSin, 'una compra extra enorme no cambia el ritmo de la proyección');

// Tu costo promedio contra el precio promedio del período
const dd = (k) => new Date(Date.UTC(2026, 0, 1 + k)).toISOString().slice(0, 10); // 1 ene + k días
const histCV = Array.from({ length: 40 }, (_, k) => [dd(k), k < 20 ? 100000 : 50000]); // 20 días a 100k y 20 a 50k → promedio 75k
const comprasCV = [{ id: 1, tipo: 'compra', fecha: dd(0), monto: 100, sats: 100000 }, { id: 2, tipo: 'compra', fecha: dd(10), monto: 100, sats: 100000 }, { id: 3, tipo: 'compra', fecha: dd(25), monto: 100, sats: 200000 }];
const Rcv = resumen(comprasCV, null, dd(39)); // $300 por 400,000 sats → costo $75,000
const cv = costoVsPromedio(Rcv, histCV, null, dd(39));
eq([Math.round(cv.costo), Math.round(cv.promedio), Math.round(cv.cambio * 10) / 10, cv.dias], [75000, 75000, 0, 40], 'costo igual al promedio del período: cambio 0');
const comprasBarato = [{ id: 1, tipo: 'compra', fecha: dd(0), monto: 100, sats: 100000 }, { id: 2, tipo: 'compra', fecha: dd(10), monto: 100, sats: 100000 }, { id: 3, tipo: 'compra', fecha: dd(25), monto: 300, sats: 600000 }];
const cvB = costoVsPromedio(resumen(comprasBarato, null, dd(39)), histCV, null, dd(39)); // $500 por 800,000 sats → $62,500
ok(cvB.cambio < 0 && Math.abs(cvB.cambio - (62500 / 75000 - 1) * 100) < 1e-9, 'comprar más cuando el precio estaba bajo deja el costo por debajo del promedio');
const cvV = costoVsPromedio(Rcv, histCV, 150000, dd(39)); // el precio vivo sustituye al último cierre
ok(cvV.promedio > cv.promedio, 'el precio vivo entra en el promedio del período');
eq(costoVsPromedio(resumen(comprasCV.slice(0, 2), null, dd(39)), histCV, null, dd(39)), null, 'con menos de 3 compras no se muestra');
eq(costoVsPromedio(Rcv, histCV.slice(0, 10), null, dd(9)), null, 'con menos de 14 días de histórico no se muestra');
eq(costoVsPromedio(Rcv, [], null, dd(39)), null, 'sin histórico no se muestra');

// Dónde están tus sats: traslados entre el exchange y la wallet
const tr = (sats, sentido = 'a_wallet') => ({ sats, sentido });
eq(ubicacionSats([], 1000), { wallet: 0, exchange: 1000, pctWallet: 0, hay: false, partes: [] }, 'sin traslados todo se considera en el exchange');
const u1 = ubicacionSats([tr(600)], 1000);
eq([u1.wallet, u1.exchange, u1.pctWallet, u1.hay], [600, 400, 60, true], 'un traslado a la wallet');
eq(ubicacionSats([tr(600), tr(200, 'a_exchange')], 1000).wallet, 400, 'lo que vuelve al exchange baja la wallet');
eq(ubicacionSats([tr(600), tr(200)], 1000).wallet, 800, 'varios traslados suman');
const u2 = ubicacionSats([tr(1500)], 1000);
eq([u2.wallet, u2.exchange, u2.pctWallet], [1000, 0, 100], 'la wallet nunca supera el saldo (si vendiste lo que quedaba en el exchange, se recorta)');
eq(ubicacionSats([tr(100, 'a_exchange')], 1000).wallet, 0, 'la wallet nunca es negativa');
eq(ubicacionSats([tr(600)], 0).pctWallet, 0, 'con saldo cero no se divide');
eq([0, 1, 100, 3456, 9900, 9999, 10000].map(n => L69.parteCustodia(n, 10000)),
  ['0%', '<1%', '1%', '35%', '99%', '>99%', '100%'], '351 · solo una parte vacía o completa dice 0% o 100%');
eq(L69.parteCustodia(0, 0), '', '351 · sin saldo no hay porcentaje de custodia');
eq([1, 9999].map(n => L69.parteCustodia(n, 10000, true)), ['menos del 1%', 'más del 99%'], '351 · los extremos también se pueden escuchar');
eq([walletNeto([tr(5), tr(2, 'a_exchange')]), walletNeto(null)], [3, 0], 'walletNeto suma con signo y tolera null');
// Varias wallets (idea 156): cada una cuenta lo suyo, nunca negativo, y entre todas nunca más que el saldo
const trw = (sats, wallet_id = null, sentido = 'a_wallet') => ({ sats, sentido, wallet_id });
const lw = [{ id: 7, nombre: 'Ledger' }, { id: 9, nombre: 'Trezor' }];
{
  const traslados = [trw(500,9),trw(100,null,'a_exchange'),trw(300,7)];
  const {ubicacion,diferencias} = L69.revisarUbicacion(traslados,700,lw);
  eq(ubicacion.partes.map(w=>w.sats),[0,300,400],'92 · se conserva el orden de la rueda');
  eq(diferencias.map(d=>[d.id,d.neto,d.mostrado]),[[0,-100,0],[9,500,400]],'92 · dos errores opuestos no se cancelan');
  eq(L69.revisarUbicacion([],0).diferencias,[],'92 · sin avisos en una cuenta vacía');
  eq(L69.revisarUbicacion([trw(54)],0).diferencias[0].neto,54,'92 · el saldo cero también puede necesitar revisión');
}
const uw = ubicacionSats([trw(500), trw(300, 7), trw(100, 9), trw(50, 7, 'a_exchange')], 2000, lw);
eq([uw.wallet, uw.exchange, uw.pctWallet, uw.partes.map((p) => [p.id, p.nombre, p.sats])], [850, 1150, 42.5, [[0, 'Mi wallet', 500], [7, 'Ledger', 250], [9, 'Trezor', 100]]], 'cada wallet con su nombre y sus sats; la principal primero');
eq(ubicacionSats([trw(600), trw(400, 7)], 700, lw).partes.map((p) => p.sats), [600, 100], 'si el total pasa del saldo, se recorta en orden (la principal primero)');
eq(ubicacionSats([trw(100, 7, 'a_exchange'), trw(80)], 1000, lw).partes.map((p) => p.sats), [80, 0], 'una wallet en negativo cuenta cero (no resta a las demás)');
eq([walletNetoDe([trw(10), trw(4, 7), trw(1, 7, 'a_exchange')], 7), walletNetoDe([trw(10), trw(4, 7)], 0), walletNetoDe([trw(10)], null)], [3, 10, 10], 'walletNetoDe separa por wallet (0 y null son la principal)');
eq([nombreWallet(lw, 7), nombreWallet(lw, 0), nombreWallet(lw, null), nombreWallet(lw, 99), nombreWallet(null, 3)], ['Ledger', 'Mi wallet', 'Mi wallet', 'otra wallet', 'otra wallet'], 'nombreWallet: la principal, una conocida y una que ya no está');
eq(ubicacionSats([tr(600)], 1000).partes, [{ id: 0, nombre: 'Mi wallet', sats: 600 }], 'sin wallets extra, una sola parte: la principal');

// El cielo según la hora (cielo.js es un script clásico: se carga en un contexto con un `document` de mentira)
{
  const estilos = {};
  const almacen = {};
  const ctx = {
    document: { documentElement: { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty: (k, v) => { estilos[k] = v; } } }, addEventListener() {}, visibilityState: 'visible' },
    localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object,
  };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  eq(['2', '4.9', '5', '6.9', '7', '12', '16.4', '16.5', '18.9', '19', '23.9'].map((h) => C.franja(Number(h))),
    ['noche', 'noche', 'amanecer', 'amanecer', 'dia', 'dia', 'dia', 'atardecer', 'atardecer', 'noche', 'noche'], 'franjas del cielo por hora');
  // Un instante fijo: 2026-11-07 12:00 UTC = 06:00 en El Salvador
  eq(C.hora(new Date('2026-11-07T12:00:00Z')), 6, 'hora de El Salvador (UTC−6, sin horario de verano)');
  eq(C.hora(new Date('2026-11-07T05:30:00Z')), 23.5, 'la hora cruza el día hacia atrás');
  // Fiestas, época y cohetes (campamento 12): por fecha de El Salvador, con `libro.dia` para probar
  {
    const raiz = ctx.document.documentElement;
    eq(['2026-07-31', '2026-08-01', '2026-08-06', '2026-08-07', '2026-09-12', '2026-09-13', '2026-09-15', '2026-09-16', '2026-12-19', '2026-12-20', '2026-12-26', '2026-12-27'].map(C.fiesta),
      ['', 'agostinas', 'agostinas', '', '', 'patrias', 'patrias', '', '', 'navidad', 'navidad', ''], 'fiestas: agostinas, patrias y navidad');
    eq(['2026-04-30', '2026-05-01', '2026-10-31', '2026-11-01', '2027-01-15'].map(C.epoca), ['seca', 'lluviosa', 'lluviosa', 'seca', 'seca'], 'época: lluviosa de mayo a octubre');
    eq([C.cohetes('2026-12-31', 23.8), C.cohetes('2026-12-31', 23.84), C.cohetes('2027-01-01', 0.2), C.cohetes('2027-01-01', 0.5), C.cohetes('2026-12-30', 23.9), C.cohetes('2026-12-31', 12)], [false, true, true, false, false, false], 'cohetes: 23:50 del 31 a 0:30 del 1');
    eq(C.dia(new Date('2026-11-07T05:30:00Z')), '2026-11-06', 'el día cruza hacia atrás como la hora (UTC−6)');
    almacen['libro.dia'] = '2026-09-14'; almacen['libro.hora'] = '12'; C.aplicar();
    eq([raiz.dataset.fiesta, raiz.dataset.epoca, raiz.atributos.has('data-cohetes')], ['patrias', 'lluviosa', false], 'aplicar: deja la fiesta y la época en html');
    almacen['libro.dia'] = '2026-12-31'; almacen['libro.hora'] = '23.9'; C.aplicar();
    eq([raiz.dataset.fiesta, raiz.dataset.epoca, raiz.atributos.has('data-cohetes')], [undefined, 'seca', true], 'aplicar: cohetes a fin de año y sin fiesta');
    // (Campamento 28) Los osos de la interfaz: duermen de 22:00 a 5:00 (aunque el velo de madrugada esté apagado) y las tardes son de 13 a 18.
    const marcas = (h) => { almacen['libro.hora'] = String(h); C.aplicar(); return [raiz.atributos.has('data-sueno'), raiz.atributos.has('data-tarde')]; };
    almacen['libro.madrugada'] = '0';
    eq([4.9, 5, 12.9, 13, 17.9, 18, 21.9, 22].map(marcas), [[true, false], [false, false], [false, false], [false, true], [false, true], [false, false], [false, false], [true, false]], 'aplicar: data-sueno de 22 a 5 (con el velo apagado) y data-tarde de 13 a 18');
    delete almacen['libro.madrugada'];
    delete almacen['libro.dia']; delete almacen['libro.hora'];
  }
  // Modo madrugada (idea 20): de 22:00 a 5:00, y se apaga con `libro.madrugada` = 0
  {
    const raiz = ctx.document.documentElement;
    almacen['libro.dia'] = '2026-11-07'; // en Nochebuena y el 31 no hay velo: con la fecha de hoy, la prueba fallaba esas noches
    const en = (h) => { almacen['libro.hora'] = String(h); C.aplicar(); return raiz.atributos.has('data-madrugada'); };
    eq([en(21.9), en(22), en(23.5), en(2), en(4.9), en(5), en(12)], [false, true, true, true, true, false, false], 'madrugada: de 22:00 a 5:00');
    C.fijarMadrugada(false);
    eq([en(23), C.madrugadaPref()], [false, false], 'madrugada: apagada a mano no se pone');
    C.fijarMadrugada(true);
    eq([en(23), C.madrugadaPref()], [true, true], 'madrugada: al volver a automático se pone');
    // (434) Las noches del 24 y del 31, enteras y hasta las 5:00 del día siguiente, no se atenúa; las de al lado, como siempre.
    const noche = (d) => { almacen['libro.dia'] = d; return en(23.9); };
    const madruga = (d) => { almacen['libro.dia'] = d; return en(0.5); };
    eq(['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-30', '2026-12-31', '2027-01-01'].map(noche), [true, false, true, true, false, true], 'madrugada: ni el 24 ni el 31 por la noche');
    eq(['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-02'].map(madruga), [true, false, true, true, false, true], 'madrugada: ni pasada la medianoche de esas dos fiestas');
    delete almacen['libro.dia'];
    delete almacen['libro.hora'];
  }
  almacen['libro.hora'] = '14.5';
  eq(C.hora(), 14.5, 'libro.hora fuerza la hora (para probar)');
  delete almacen['libro.hora'];
  // Colores: en el centro de cada franja salen exactamente los de su paleta; a medio camino son una mezcla
  const hexRgb = (h) => `rgb(${[1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)).join(' ')})`;
  eq(C.colores(2)['--c0'], hexRgb('#0a1322'), 'noche: arriba del cielo');
  eq(C.colores(6)['--c0'], hexRgb('#fbe8cc'), 'amanecer: arriba del cielo');
  eq(C.colores(12)['--c0'], hexRgb('#80ced5'), 'día: arriba del cielo');
  eq(C.colores(17.5)['--c0'], hexRgb('#241b4a'), 'atardecer: arriba del cielo');
  const medio = C.colores(5)['--c0'];
  ok(medio !== hexRgb('#0a1322') && medio !== hexRgb('#fbe8cc'), 'a las 5:00 el cielo es una mezcla entre noche y amanecer');
  eq([C.colores(2)['--estrellas'], C.colores(12)['--estrellas']], ['0.75', '0.00'], 'las estrellas solo de noche');
  // Tinta de los textos: clara sobre cielo oscuro, oscura sobre cielo claro
  eq([2, 6, 12, 17.5, 21].map((h) => C.tinta(h)), ['clara', 'oscura', 'oscura', 'clara', 'clara'], 'tinta del texto por franja');
  // Contraste del texto con las tres bandas de arriba (donde va el saldo), a lo largo de todo el día
  const lum = (rgb) => {
    const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map((x) => { const v = Number(x) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // Con el cielo en reposo el contraste es siempre ≥ 4.5; solo a mitad de las dos mezclas de claro a oscuro (hacia las 5:00 y las
  // 16:30) baja unos minutos, y ahí ayuda el halo del texto. Se cuenta cuántos minutos del día pasa.
  let peorFirme = 99, bajo45 = 0, bajo3 = 0;
  for (let h = 0; h < 24; h += 0.05) {
    const col = C.colores(h), ti = C.tintas[C.tinta(h)];
    const pura = Object.values(C.paletas).some((p) => p.c.every((x, i) => col[`--c${i}`] === hexRgb(x)));
    let peor = 99;
    for (const banda of ['--c0', '--c1', '--c2']) peor = Math.min(peor, contraste(hexRgb(ti.txt), col[banda]), contraste(hexRgb(ti.txt2), col[banda]));
    if (pura) peorFirme = Math.min(peorFirme, peor);
    if (peor < 4.5) bajo45 += 0.05;
    if (peor < 3) bajo3 += 0.05;
  }
  ok(peorFirme >= 4.5, `texto legible (≥ 4.5:1) con el cielo en reposo: peor ${peorFirme.toFixed(2)}`);
  ok(bajo45 <= 0.6 && bajo3 <= 0.25, `solo unos minutos de crepúsculo bajo 4.5:1 (${(bajo45 * 60).toFixed(0)} min) y bajo 3:1 (${(bajo3 * 60).toFixed(0)} min)`);
  // Luna: fase real
  const cerca = (a, b, tol) => Math.abs(((a - b + 1.5) % 1) - 0.5) < tol;
  ok(cerca(C.faseLunar(new Date('2025-11-20T06:47:00Z')), 0, 0.03), 'luna nueva del 20 nov 2025');
  ok(cerca(C.faseLunar(new Date('2025-12-04T23:14:00Z')), 0.5, 0.03), 'luna llena del 4 dic 2025');
  ok(cerca(C.faseLunar(new Date('2025-11-28T00:00:00Z')), 0.25, 0.04), 'cuarto creciente hacia el 28 nov 2025');
  const f = C.faseLunar(new Date('2030-03-15T12:00:00Z'));
  ok(f >= 0 && f < 1, 'la fase siempre está entre 0 y 1');
}

// Variación desde ayer, sats por dólar y formas compactas
{
  const h = [['2026-11-03', 100000], ['2026-11-04', 101000], ['2026-11-05', 99000], ['2026-11-06', 100000]];
  const v = variacionAyer(h, 101000, '2026-11-07');
  eq([Math.round(v.pct * 1e6) / 1e6, v.cierre, v.fecha], [1, 100000, '2026-11-06'], 'variación desde el cierre de ayer');
  eq(variacionAyer(h, 101000, '2026-11-06').fecha, '2026-11-05', 'si hoy ya tiene vela, ayer es la anterior');
  eq(variacionAyer(h.slice(0, 2), 101000, '2026-11-07'), null, 'con menos de 3 cierres no se muestra');
  eq(variacionAyer(h, null, '2026-11-07'), null, 'sin precio no hay variación');
  eq(variacionAyer(h, 101000, '2026-11-03'), null, 'sin ningún cierre anterior no hay variación');
  eq(Math.round(satsPorDolar(77598)), 1289, '$77,598 por BTC son 1,289 sats por dólar');
  eq(satsPorDolar(0), null, 'sin precio no hay sats por dólar');
  const largo = Array.from({ length: 40 }, (_, i) => [new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10), 100000 + i * 100]);
  const serie = serieSatsPorDolar(largo, 105000, 30, '2026-11-20');
  eq([serie.length, serie[0].fecha, serie.at(-1).fecha, Math.round(serie.at(-1).spd)], [21, '2026-10-21', '2026-11-20', Math.round(1e8 / 105000)], '344 · los últimos diez días sin cierres ocupan sitio en la ventana de 30 días');
  const completa = serieSatsPorDolar(largo, 105000, 30, '2026-11-10');
  eq([completa.length,completa[0].fecha,perfilDolar(completa).dias],[31,'2026-10-11',30],'344 · treinta cierres más el precio vivo');
  eq(serieSatsPorDolar(largo,105000,30,'2026-11-27'),null,'344 · las velas antiguas no sustituyen a las que faltan este mes');
  eq(serieSatsPorDolar(largo,105000,30,'2026-11-26').length,15,'344 · con catorce cierres en el mes se puede consultar la serie');
  eq(serieSatsPorDolar(largo.slice(0, 10), 105000, 30, '2026-11-20'), null, 'con menos de 14 cierres no hay serie');
  eq([usdSignoCorto(-78.77), usdSignoCorto(921.4), usdSignoCorto(1234.5), usdSignoCorto(1623456), usdSignoCorto(0)], ['−$79', '+$921', '+$1.2K', '+$1.6M', '$0'], 'dólares compactos con signo');
  eq([numCorto(1187072), numCorto(21500), numCorto(999)], ['1.2M', '21.5K', '999'], 'sats compactos');
}

// Tramos de gran caída (para las bandas del gráfico): la misma regla que la tarjeta
{
  const dia = (i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  const serie = (ps) => ps.map((p, i) => ({ fecha: dia(i), p }));
  // 10 días a 100, 5 días a 80 (−20 %), luego otra vez 100
  const a = tramosCaida(serie([...Array(10).fill(100), ...Array(5).fill(80), ...Array(5).fill(100)]));
  eq(a, [{ desde: dia(10), hasta: dia(14) }], 'un tramo de gran caída entre el día 10 y el 14');
  // Exactamente −15 % cuenta; −14.9 % no
  eq(tramosCaida(serie([...Array(5).fill(100), 85, 85, 85])).length, 1, 'justo 15 % bajo el máximo ya es gran caída');
  eq(tramosCaida(serie([...Array(5).fill(100), 85.1, 85.1, 85.1])), [], '14.9 % no lo es');
  // Un solo día de caída es ruido: no se marca
  eq(tramosCaida(serie([...Array(5).fill(100), 70, 100, 100])), [], 'un tramo de un solo día se descarta');
  // El máximo se olvida a los 30 días: una bajada lenta no es gran caída
  eq(tramosCaida(serie(Array.from({ length: 120 }, (_, i) => 200 - i * 0.3))), [], 'una bajada lenta (−0.15 % por día) nunca pasa del 15 % en 30 días');
  ok(tramosCaida(serie(Array.from({ length: 120 }, (_, i) => 200 - i))).length === 1, 'pero una bajada de 1 por día (−0.5 % diario) sí supera el 15 % en 30 días');
  // Una caída que dura más de 30 días deja de serlo cuando el máximo viejo sale de la ventana
  const larga = tramosCaida(serie([...Array(5).fill(100), ...Array(60).fill(80)]));
  eq([larga.length, larga[0].desde, larga[0].hasta < dia(64)], [1, dia(5), true], 'a los 30 días el máximo viejo sale de la ventana y el tramo termina');
}

// Vistas del gráfico: costo promedio, sats acumulados y semanas
const aFechaTest = (f) => Date.parse(`${f}T00:00:00Z`);
{
  const compra = (fecha, monto, sats, extra = {}) => ({ fecha, monto, sats, ...extra });
  const R0 = resumen([
    { id: 1, fecha: '2026-01-05', monto: 100, sats: 200000, tipo: 'compra' },
    { id: 2, fecha: '2026-01-12', monto: 100, sats: 100000, tipo: 'compra' },
    { id: 3, fecha: '2026-01-19', monto: 50, sats: 100000, tipo: 'compra' },
    { id: 4, fecha: '2026-01-20', monto: 60, sats: 100000, tipo: 'venta' },
    { id: 5, fecha: '2026-02-02', monto: 30, sats: 100000, tipo: 'compra' },
  ].map((c) => ({ precio: (c.monto * 1e8) / c.sats, ...c })), 60000);
  const sc = serieCostoPromedio(R0.items);
  eq(sc.length, 4, 'un punto por compra (la venta no mueve el costo)');
  ok(Math.abs(sc[0].costo - 50000) < 1e-6 && sc[0].cambio === null, 'el primer costo es el precio de la primera compra');
  ok(Math.abs(sc[1].costo - 66666.67) < 0.01 && sc[1].cambio > 0 && sc[1].pct > 33, 'una compra más cara sube el costo promedio');
  ok(Math.abs(sc.at(-1).costo - R0.promedio) < 1e-6, 'el último costo es el de resumen (paridad con lib.resumen)');
  eq(masMovieron(sc, 2).map((p) => p.id), [2, 5], 'las compras que más lo movieron (la 2 lo subió 33 %, la 5 lo bajó 13 %)');
  const ss = serieSatsAcum(R0.items, '2026-03-01');
  eq([ss.length, ss.at(-1).hoy, ss.at(-1).sats, ss[3].delta, ss[2].sats], [6, true, R0.sats, -100000, 400000], 'sats acumulados: la venta baja la escalera y se añade un punto hoy');
  eq(serieSatsAcum(R0.items, '2026-02-02').length, 5, 'si el último movimiento es de hoy no se repite el punto');
  eq(serieSatsAcum([], '2026-03-01'), [], 'sin movimientos no hay escalera');
  // Semanas: el monto de cada semana coincide con R.ultimas52 y hay sats y fechas
  const R1 = resumen(Array.from({ length: 30 }, (_, i) => ({ id: i + 1, fecha: new Date(Date.UTC(2026, 0, 5 + i * 7)).toISOString().slice(0, 10), monto: 10 + i, sats: 20000 + i, precio: 50000, tipo: 'compra' })), 60000, '2026-12-12'); // un día fijo: desde el 12 ene 2027, la primera compra sale de las 52 semanas
  const sd = semanasDetalle(R1.items, R1.semanaRef);
  eq([sd.length, sd.map((s) => s.monto)], [52, R1.ultimas52], 'semanasDetalle: 52 semanas con los mismos montos que R.ultimas52');
  ok(sd.every((s) => aFechaTest(s.hasta) - aFechaTest(s.desde) === 6 * 864e5 && new Date(`${s.desde}T00:00:00Z`).getUTCDay() === 1), 'cada semana va de lunes a domingo');
  eq(sd.filter((s) => s.compras.length).length, R1.semanasConCompra, 'las semanas con compras son las que cuenta resumen');
  void compra;
}

// ---- La lista de movimientos: buscar, filtrar, ordenar y agrupar por mes
{
  const items = [
    { id: 1, fecha: '2026-09-28', creado: 1, sats: 30000, monto: 20, tipo: 'compra', nota: '', txid: '' },
    { id: 2, fecha: '2026-10-05', creado: 2, sats: 40000, monto: 30, tipo: 'compra', nota: 'Quincena de octubre', txid: 'a'.repeat(64) },
    { id: 3, fecha: '2026-10-05', creado: 5, sats: 90000, monto: 70, tipo: 'compra', nota: 'por la caída', extra: 1, txid: '' },
    { id: 4, fecha: '2026-10-20', creado: 4, sats: 15000, monto: 12, tipo: 'venta', nota: 'gasté en renta', txid: '' },
    { id: 5, fecha: '2026-11-02', creado: 6, sats: 25000, monto: 19, tipo: 'compra', nota: '', txid: '' },
  ];
  const tras = [{ id: 1, fecha: '2026-10-21', creado: 7, sats: 80000, sentido: 'a_wallet', nota: 'a mi Ledger', txid: '' }];
  const m = movimientosLista(items, tras);
  const agrupados = agruparPorMes(m);
  for (let n = 1; n <= m.length; n++) {
    const mes = m[n-1].fecha.slice(0, 7);
    eq(agruparPorMes(m, n), agrupados.slice(0, agrupados.findIndex(g => g.mes === mes) + 1), 'paginación sin truncar el último mes');
  }
  eq(fechasDeMes('2024-02'), { desde:'2024-02-01', hasta:'2024-02-29' }, 'mes de año bisiesto');
  eq(fechasDeMes('2026-02'), { desde:'2026-02-01', hasta:'2026-02-28' }, 'mes de febrero');
  eq(fechasDeMes('2026-12'), { desde:'2026-12-01', hasta:'2026-12-31' }, 'cierre de diciembre');
  eq(ultimoMovimiento([]), null, 'sin datos no aparece el acceso al comprobante');
  for (const [cs, ts] of [[items, tras], [items.slice(0, 1), tras], [[], tras], [items, []],
    [[{ ...items[0], tipo: 'venta', fecha: tras[0].fecha, creado: tras[0].creado }], tras]]) {
    const { clave, tipo, fecha, sats } = movimientosLista(cs, ts)[0];
    eq(ultimoMovimiento(cs, ts), { clave, tipo, fecha, sats }, 'el comprobante coincide con el orden reciente, incluso con empates');
  }
  eq(m.map((x) => x.clave), ['c5', 't1', 'c4', 'c3', 'c2', 'c1'], 'lista: lo más reciente primero; a igual fecha, lo último que anotaste');
  eq(ordenarMovimientos(m, 'antiguas').map((x) => x.clave), ['c1', 'c2', 'c3', 'c4', 't1', 'c5'], 'orden: más antiguas primero (a igual fecha, lo primero que anotaste)');
  eq(ordenarMovimientos(m, 'monto').map((x) => x.clave), ['c3', 'c2', 'c1', 'c5', 'c4', 't1'], 'orden: por monto en dólares, el traslado (sin monto) al final');
  eq(ordenarMovimientos(m, 'sats').map((x) => x.clave).slice(0, 3), ['c3', 't1', 'c2'], 'orden: por sats');
  const claves = (f) => filtrarMovimientos(m, f).map((x) => x.clave);
  eq(claves({ filtro: 'compra' }), ['c5', 'c3', 'c2', 'c1'], 'filtro: compras');
  eq(claves({ filtro: 'venta' }), ['c4'], 'filtro: ventas y gastos');
  eq(claves({ filtro: 'traslado' }), ['t1'], 'filtro: traslados');
  eq(claves({ filtro: 'extra' }), ['c3'], 'filtro: compras extra');
  eq(claves({ filtro: 'txid' }), ['c2'], 'filtro: con TXID');
  eq(claves({ texto: 'CAÍDA' }), ['c3'], 'búsqueda: sin acentos ni mayúsculas');
  eq(claves({ texto: 'octubre' }), ['t1', 'c4', 'c3', 'c2'], 'búsqueda: por el nombre del mes');
  eq(claves({ texto: '90,000' }), ['c3'], 'búsqueda: sats con comas');
  eq(claves({ texto: 'renta gaste' }), ['c4'], 'búsqueda: todas las palabras deben aparecer');
  eq(claves({ texto: 'gasto' }), ['c4'], 'búsqueda: «gasto» encuentra las ventas');
  eq(claves({ texto: 'ledger' }), ['t1'], 'búsqueda: la nota de un traslado');
  eq(claves({ texto: 'aaaaaaaa' }), ['c2'], 'búsqueda: por TXID');
  eq(claves({ desde: '2026-10-05', hasta: '2026-10-20' }), ['c4', 'c3', 'c2'], 'rango: inclusivo en ambos extremos');
  eq(claves({ desde: '2026-11-01' }), ['c5'], 'rango: solo desde');
  eq(claves({ hasta: '2026-09-30' }), ['c1'], 'rango: solo hasta');
  eq(claves({ filtro: 'compra', desde: '2026-10-01', hasta: '2026-10-31', texto: 'quincena' }), ['c2'], 'filtros combinados');
  eq(claves({ texto: 'zzz' }), [], 'sin coincidencias');
  // Etiquetas (idea 56): se buscan, se filtran y se cuentan
  const conEtq = movimientosLista([
    { id: 1, fecha: '2026-09-01', creado: 1, sats: 10000, monto: 8, tipo: 'compra', nota: '', txid: '', etiquetas: ['cumpleaños', 'bono'] },
    { id: 2, fecha: '2026-09-02', creado: 2, sats: 10000, monto: 8, tipo: 'compra', nota: '', txid: '', etiquetas: ['bono'] },
    { id: 3, fecha: '2026-09-03', creado: 3, sats: 10000, monto: 8, tipo: 'venta', nota: '', txid: '' },
  ]);
  const cl = (f) => filtrarMovimientos(conEtq, f).map((x) => x.clave);
  eq(cl({ etiqueta: 'bono' }), ['c2', 'c1'], 'filtro por etiqueta');
  eq(cl({ etiqueta: 'cumpleaños' }), ['c1'], 'filtro por otra etiqueta');
  eq(cl({ etiqueta: 'nada' }), [], 'una etiqueta que nadie usa no trae nada');
  eq(cl({ texto: 'CUMPLEANOS' }), ['c1'], 'la búsqueda también encuentra las etiquetas (sin acentos ni mayúsculas)');
  eq(cl({ etiqueta: 'bono', filtro: 'venta' }), [], 'la etiqueta se combina con los otros filtros');
  eq(etiquetasUsadas([{ etiquetas: ['b', 'a'] }, { etiquetas: ['b'] }, {}]), [{ nombre: 'b', n: 2 }, { nombre: 'a', n: 1 }], 'las etiquetas usadas, de más a menos frecuentes');
  eq(partirEtiquetas(' Cumpleaños, #BONO ;  bono ,, dca  mensual '), ['cumpleaños', 'bono', 'dca mensual'], 'lo escrito se parte, en minúsculas, sin # ni repetidas');
  eq(partirEtiquetas(''), [], 'vacío: sin etiquetas');
  const g = agruparPorMes(m);
  eq(g.map((x) => [x.etiqueta, x.resumen]), [['Noviembre 2026', '1 compra'], ['Octubre 2026', '2 compras · 1 venta · 1 traslado'], ['Septiembre 2026', '1 compra']], 'meses: etiqueta y resumen de cada uno');
  eq(agruparPorMes(ordenarMovimientos(m, 'antiguas')).map((x) => x.mes), ['2026-09', '2026-10', '2026-11'], 'meses: respetan el orden dado');
  eq(agruparPorMes([]), [], 'sin movimientos no hay meses');
  // 492 · La bodega: una repisa por mes, en el orden de la lista; dentro, del saquito más viejo al más nuevo
  const saca = (clave, fecha, sats, tipo = 'compra') => ({ clave, fecha, sats, tipo });
  const guarda = L69.repisas([saca('c4', '2026-10-20', 8000), saca('t1', '2026-10-19', 9e6, 'traslado'), saca('c3', '2026-10-02', 1000), saca('c2', '2026-09-30', 27000, 'venta'), saca('c1', '2025-09-01', 1)]);
  eq(guarda.map((r) => [r.mes, r.nombre, r.corto, r.sacos.map((x) => x.clave).join()]), [['2026-10', 'Octubre 2026 · 2 compras', 'Octubre · 2 compras', 'c3,c4'], ['2026-09', 'Septiembre 2026 · 1 venta', 'Septiembre · 1 venta', 'c2'], ['2025-09', 'Septiembre 2025 · 1 compra', 'Septiembre · 1 compra', 'c1']], 'bodega: por meses, sin los traslados');
  eq(guarda.flatMap((r) => r.sacos).map((x) => [x.venta, Number(x.talla.toFixed(2))]), [[false, 0.42], [false, 0.84], [true, 1], [false, 0.42]], 'bodega: el doble de alto son ocho veces los sats, y nadie se queda en migas');
  eq(L69.repisas([saca('c1', '2026-01-01', 5), saca('c2', '2026-01-02', 5), saca('c3', '2026-02-02', 5)]).map((r) => r.sacos.map((x) => x.clave).join()), ['c1,c2', 'c3'], 'bodega: con la lista de más antiguo a más reciente, igual');
  eq(L69.repisas([saca('t1', '2026-01-01', 5, 'traslado')]), [], 'bodega: sin compras no sale');
  // 475 · La franja del año: doce meses por año, con lo que la lista enseña
  const { franjaDelAno, tramoHasta, inicioDeMes } = L69;
  const [f26] = franjaDelAno(m);
  eq([franjaDelAno(m).length, f26.ano, f26.meses.length], [1, '2026', 12], 'franja: un año, sus doce meses');
  eq(f26.meses.filter((x) => x.n).map((x) => [x.mes, x.n, x.fila, x.nombre]), [
    ['2026-09', 1, 5, 'septiembre 2026: 1 compra'], ['2026-10', 4, 1, 'octubre 2026: 2 compras, 1 salida, 1 traslado'], ['2026-11', 1, 0, 'noviembre 2026: 1 compra'],
  ], 'franja: cuántos hay, su primera fila en la lista y su nombre');
  eq(f26.meses[0], { mes: '2026-01', nombre: 'enero 2026: sin movimientos', n: 0, peso: 0, fila: -1 }, 'franja: un mes vacío no lleva a ninguna parte');
  eq([f26.meses[9].peso, f26.meses[8].peso], [1, 0.5], 'franja: el mes que más tiene, entero; los demás, con raíz cuadrada');
  eq(franjaDelAno(ordenarMovimientos(m, 'antiguas'))[0].meses.map((x) => x.fila).filter((x) => x >= 0), [0, 1, 5], 'franja: de más antiguo a más reciente, las filas son las de ese orden');
  eq(franjaDelAno(filtrarMovimientos(m, { filtro: 'compra' }))[0].meses[9].nombre, 'octubre 2026: 2 compras', 'franja: con un filtro cuenta solo lo que queda');
  eq([franjaDelAno([]), franjaDelAno(m.filter((x) => x.fecha.startsWith('2026-10')))], [[], []], 'franja: con menos de dos meses no sale');
  const suelto = (fecha) => ({ ...m[0], fecha });
  eq(franjaDelAno([suelto('2026-01-01'), suelto('2025-12-31'), suelto('2021-02-03')]).map((x) => [x.ano, x.meses.filter((y) => y.n).map((y) => y.mes)]),
    [['2021', ['2021-02']], ['2025', ['2025-12']], ['2026', ['2026-01']]], 'franja: del año más viejo al más nuevo, sin los años en blanco');
  const pintado = { inicio: 0, limite: 20 };
  eq(tramoHasta(pintado, 0, 25, 150), { inicio: 0, limite: 25 }, 'salto: queda una página por debajo del mes');
  eq(tramoHasta({ inicio: 0, limite: 60 }, 30, 25, 150), { inicio: 0, limite: 60 }, 'salto: a un mes ya pintado no se toca nada');
  eq(tramoHasta(pintado, 90, 25, 150), { inicio: 0, limite: 115 }, 'salto: cerca, se amplía');
  eq(tramoHasta(pintado, 9000, 25, 150), { inicio: 9000, limite: 9025 }, 'salto: lejos, la lista empieza en ese mes (nunca se pintan miles)');
  eq(tramoHasta({ inicio: 9000, limite: 9025 }, 8950, 25, 150), { inicio: 8950, limite: 9025 }, 'salto: desde la mitad también se amplía hacia arriba');
  eq(tramoHasta({ inicio: 9000, limite: 9025 }, 40, 25, 150), { inicio: 0, limite: 65 }, 'salto: de vuelta cerca del principio, la lista empieza otra vez por el principio');
  eq(tramoHasta({ inicio: 0, limite: 900 }, 500, 25, 150), { inicio: 0, limite: 900 }, 'salto: lo que ya se había pedido con «Ver más» no se quita');
  eq([0, 1, 3, 4, 5, 99].map((i) => inicioDeMes(m, i)), [0, 1, 1, 1, 5, 5], 'la lista empieza siempre en la primera fila de un mes');
  eq([inicioDeMes(m, 5, 2), inicioDeMes(m, 5, 25), inicioDeMes([], 5)], [1, 0, 0], 'lo de arriba se pide por meses enteros');
}

// ---- Descripción de la montaña para lectores de pantalla
{
  const d1 = descripcionMontana(36578, 100000, [1e5, 1e6, 1e8], 1e8);
  ok(d1.includes('36,578 sats') && d1.includes('Aún no llegas al primer campamento (100k)') && d1.includes('Siguiente meta: 100k, al 36 %') && d1.includes('te faltan 63,422 sats') && d1.includes('La cumbre es 1 BTC'), `montaña: antes del primer campamento («${d1}»)`);
  const d2 = descripcionMontana(1_211_769, 2_500_000, [1e5, 1e6, 1e8], 1e8);
  ok(d2.includes('Ya pasaste 2 de 3 campamentos (el último, 1M)') && d2.includes('Siguiente meta: 2.5M, al 48 %') && d2.includes('te faltan 1,288,231 sats'), `montaña: pasó dos campamentos («${d2}»)`);
  ok(descripcionMontana(5, 100000, [1e5], 1e8).includes('al 0.0 %'), 'montaña: con muy pocos sats el porcentaje lleva decimal');
}

// Tarjeta de una bandera (idea 72)
{
  const a = textoCampamento(1e6, 1211769, '2026-09-04');
  ok(a.alcanzado && a.titulo === 'Campamento 1M' && /^Lo alcanzaste el 4 sep/.test(a.texto), `bandera alcanzada: «${a.texto}»`);
  ok(textoCampamento(1e6, 1211769, null).texto === 'Ya lo pasaste.', 'bandera alcanzada sin fecha conocida');
  const f = textoCampamento(1e8, 1211769, null, true);
  ok(!f.alcanzado && f.titulo === 'Cumbre · 1 BTC' && f.texto === 'Te faltan 98,788,231 sats para la cumbre. Vas al 1%.', `bandera futura: «${f.texto}»`);
  ok(textoCampamento(1e7, 9999999, null).texto.endsWith('Vas al 99%.'), 'bandera futura: nunca dice 100% sin haberla alcanzado');
  // Campamento 17: a quien solo mira se le habla del libro (nunca «tú», «te» ni «tu»).
  const tuteo = /\b(t[uú]s?|te|estás|vas|pasaste|llegas|alcanzaste)\b/i;
  const al = textoCampamento(1e6, 1211769, '2026-09-04', false, true), fl = textoCampamento(1e8, 1211769, null, true, true);
  ok(al.texto === 'Se alcanzó el 4 sept 2026.' && textoCampamento(1e6, 1211769, null, false, true).texto === 'Ya quedó atrás.', `bandera para quien solo mira: «${al.texto}»`);
  ok(fl.texto === 'Faltan 98,788,231 sats para la cumbre. El libro va al 1%.' && fl.titulo === f.titulo, `cumbre para quien solo mira: «${fl.texto}»`);
  const dl = descripcionMontana(1_211_769, 2_500_000, [1e5, 1e6, 1e8], 1e8, true), dl0 = descripcionMontana(5, 100000, [1e5], 1e8, true);
  ok(dl.startsWith('El libro está a 1,211,769 sats de altitud') && dl.includes('Ya pasó 2 de 3 campamentos') && dl.includes('; faltan 1,288,231 sats.') && dl0.includes('Aún no llega al primer campamento'), `montaña para quien solo mira: «${dl.slice(0, 60)}…»`);
  ok(![al.texto, fl.texto, dl, dl0].some((t) => tuteo.test(t)) && tuteo.test(descripcionMontana(1_211_769, 2_500_000, [1e5, 1e6, 1e8], 1e8)), 'para quien solo mira no hay tuteo (y el dueño conserva el suyo)');
}

// Aurora, acento dorado, celebración de 1 BTC y lago (campamento 5, 3/3)
ok(!hayAurora(11) && hayAurora(12) && hayAurora(40), 'aurora: desde una racha de 12');
ok(acentoDe(99_999_999) === 'naranja' && acentoDe(1e8) === 'oro' && acentoDe(2.5e8) === 'oro', 'acento: dorado desde 1 BTC');
ok(cruzo1Btc(99_990_000, 1e8) && cruzo1Btc(0, 3e8) && !cruzo1Btc(1e8, 1.1e8) && !cruzo1Btc(1.2e8, 9e7) && !cruzo1Btc(5e7, 9e7), 'celebración de 1 BTC: solo al cruzar hacia arriba');
ok(iluminacionLunar(0) === 0 && Math.abs(iluminacionLunar(0.5) - 1) < 1e-9 && Math.abs(iluminacionLunar(0.25) - 0.5) < 1e-9 && iluminacionLunar(0.75) > 0.49, 'luna: iluminación 0 en nueva, 1 en llena, 0.5 en cuartos');

// «Tu historia» y medallas (campamento 6, ideas 37 y 38)
{
  // 30 semanas de compras de lunes a martes (la semana 12 se salta) para tener una racha rota y una mejor racha con fechas
  const cs = []; let id = 1;
  for (let w = 0; w < 30; w++) {
    if (w === 12) continue;
    const d = new Date(Date.UTC(2025, 0, 6 + w * 7)); // lunes
    const f = d.toISOString().slice(0, 10);
    const esExtra = w === 5 || w === 20 || w === 25;
    // La extra va ademas de la compra de la semana: una extra sola no cubre la semana (no cuenta para la racha).
    if (esExtra) cs.push({ id: id++, fecha: new Date(Date.UTC(2025, 0, 6 + w * 7 + 2)).toISOString().slice(0, 10), tipo: 'compra', monto: 20, sats: 25_000, precio: 80000, extra: true, nota: w === 5 ? 'caída' : '' });
    cs.push({ id: id++, fecha: f, tipo: 'compra', monto: 20, sats: 25_000, precio: 80000, extra: false, nota: '' });
  }
  const hoyH = '2025-08-15';
  const Rh = resumen(cs, 80000, hoyH);
  ok(Rh.mejorRacha >= 4 && Rh.mejorRachaDesde && Rh.mejorRachaHasta && Rh.mejorRachaDesde <= Rh.mejorRachaHasta, `mejor racha con fechas (${Rh.mejorRacha}: ${Rh.mejorRachaDesde} → ${Rh.mejorRachaHasta})`);
  eq(Rh.mejorRacha, 17, 'mejor racha: 17 semanas seguidas tras el salto');
  const { eventos, extrasOcultas } = historia(Rh, hoyH);
  const cartas = [
    { id: 7, abierta: true, abierta_ts: Date.parse('2025-06-01T05:55:00Z') / 1000, texto: 'privado' },
    { id: 8, abierta: false, texto: 'sellada' },
    { id: 9, abierta: true, abierta_ts: Date.parse('2025-09-01T12:00:00Z') / 1000, texto: 'futura' },
  ];
  const leibles = historia(Rh, hoyH, { cartas }).eventos.filter((e) => e.clase === 'carta');
  eq(leibles.map((e) => [e.carta, e.fecha]), [[7, '2025-05-31']], '84 · apertura en El Salvador, sin cartas aún selladas o posteriores al día de la historia');
  ok(!JSON.stringify(leibles).includes('privado'), '84 · la línea nunca incluye el texto de las cartas');
  eq(eventos[0].clase, 'primera', 'la historia empieza con la primera compra');
  eq(eventos.at(-1).clase, 'hoy', 'y acaba con hoy');
  ok(eventos.every((e, i) => i === 0 || eventos[i - 1].fecha <= e.fecha), 'los eventos van de más viejo a más nuevo');
  ok(eventos.some((e) => e.clase === 'racha') && eventos.some((e) => e.clase === 'constancia' && e.titulo === '10 compras') && eventos.some((e) => e.titulo === '6 meses comprando'), 'trae racha, 10 compras y 6 meses');
  eq(eventos.filter((e) => e.clase === 'extra').length, 3, 'las compras extra salen una por una');
  eq(extrasOcultas, 0, 'sin extras ocultas con pocas');
  eq(historia(Rh, hoyH, { maxExtras: 1 }).extrasOcultas, 2, 'con tope de extras, el resto se cuenta');
  ok(eventos.find((e) => e.clase === 'extra' && e.detalle.includes('caída')), 'la nota de la compra extra va en su detalle');
  eq(historia(resumen([], null)).eventos, [], 'sin compras no hay historia');
  const md = medallas(Rh, hoyH);
  eq(md.filter((m) => m.ganada && m.tipo === 'compras').map((m) => m.valor), [10, 25], 'medallas de compras ganadas: 10 y 25');
  eq(md.filter((m) => !m.ganada).map((m) => `${m.tipo}${m.valor}:${m.falta}`), ['compras50:' + (50 - cs.length), 'tiempo12:' + 5], 'solo la siguiente de cada tipo, con lo que falta');
  eq(md.filter((m) => m.ganada && m.tipo === 'tiempo').map((m) => [m.valor, m.fecha]), [[6, '2025-07-06']], 'medalla de 6 meses con su fecha');
  eq(medallas(resumen([], null)), [], 'sin compras no hay medallas');
  // (487) La talla de la próxima: cuenta desde la medalla anterior, no desde cero, y va por cinco pasos.
  eq(md.filter((m) => !m.ganada).map((m) => m.avance > 0 && m.avance < 1), [true, true], 'la próxima de cada tipo dice por dónde va su talla');
  eq(md.find((m) => m.clave === 'c50').avance, (cs.length - 25) / 25, 'el avance se cuenta desde la medalla anterior');
  eq([0, 0.14, 0.15, 0.4, 0.65, 0.9, 1].map(pasoDeTalla), [0, 0, 1, 2, 3, 4, 4], 'los cinco pasos de la talla');
  // Fin de mes: 6 meses desde el 31 de agosto es el 28 de febrero
  const fm = historia(resumen([{ id: 1, fecha: '2025-08-31', tipo: 'compra', monto: 1, sats: 1000, precio: 1e5 }], 1e5, '2026-03-05'), '2026-03-05').eventos;
  ok(fm.some((e) => e.titulo === '6 meses comprando' && e.fecha === '2026-02-28'), 'seis meses desde el 31 de agosto caen el 28 de febrero');
  // Campamento 21: con etapas más juntas la línea no se alarga sin fin. Campamentos y principales van cada una en su renglón; las
  // intermedias del tramo en curso también; las de tramos ya cerrados se juntan en un renglón por tramo.
  const sem = [];
  for (let w = 0; w < 120; w++) sem.push({ id: w + 1, fecha: new Date(Date.UTC(2024, 0, 1 + w * 7)).toISOString().slice(0, 10), tipo: 'compra', monto: 25, sats: 30_000, precio: 83000 });
  const Rs = resumen(sem, 80000, '2026-04-30'), hs = historia(Rs, '2026-04-30');
  eq(Rs.sats, 3_600_000, 'historia de etapas: 120 compras de 30,000 sats');
  const tit = (c) => hs.eventos.filter((e) => e.clase === c).map((e) => e.titulo);
  eq(tit('hito'), ['Campamento 100k', 'Campamento 1M'], 'historia: los campamentos, cada uno en su renglón');
  eq(tit('etapa'), ['Llegaste a 250k sats', 'Llegaste a 500k sats', 'Llegaste a 2.5M sats'], 'historia: las etapas principales, cada una en su renglón');
  eq(tit('paso'), ['Llegaste a 3M sats', 'Llegaste a 3.5M sats'], 'historia: las intermedias del tramo en curso, sueltas');
  const grupos = hs.eventos.filter((e) => e.clase === 'pasos');
  eq(grupos.map((g) => [g.titulo, g.detalle, g.pasos.map((x) => x.m)]), [['1 etapa intermedia', 'Entre 500k y 1M sats', [7.5e5]], ['5 etapas intermedias', 'Entre 1M y 2.5M sats', [1.25e6, 1.5e6, 1.75e6, 2e6, 2.25e6]]],
    'historia: las intermedias de tramos cerrados, juntas por tramo y con sus etapas');
  ok(grupos.every((g) => g.pasos.every((x) => x.fecha) && g.fecha === g.pasos.at(-1).fecha), 'historia: cada grupo va en la fecha de su última etapa y cada etapa trae la suya');
  eq(hs.etapasAgrupadas, 6, 'historia: cuántas intermedias van juntas');
  ok(hs.eventos.every((e, i) => i === 0 || hs.eventos[i - 1].fecha <= e.fecha), 'historia: con grupos sigue de más viejo a más nuevo');
  ok(historia(Rs, '2026-04-30', { libro: true }).eventos.filter((e) => e.clase === 'paso').every((e) => /^El libro llegó a /.test(e.titulo)), 'historia: las intermedias hablan del libro para quien solo mira');
  eq(sellos(Rs).map((x) => x.m), [1e5, 2.5e5, 5e5, 1e6, 2.5e6], 'sellos: solo campamentos y principales (las intermedias no llevan lacre)');
  // (Campamento 69, idea 43) cada sello con sus días de subida y la compra que lo cruzó
  {
    const ss69 = sellos(Rs);
    ok(ss69.every((x, k) => Number.isInteger(x.dias) && x.dias >= 0 && x.compra && x.compra.sats > 0 && (k === 0 || x.fecha >= ss69[k - 1].fecha)), `sellos 69: cada uno con sus días y su compra (${JSON.stringify(ss69.map((x) => x.dias))})`);
    eq(ss69.reduce((a, x) => a + x.dias, 0), Math.round((new Date(`${ss69.at(-1).fecha}T12:00:00Z`) - new Date(`${Rs.items[0].fecha}T12:00:00Z`)) / 864e5), 'sellos 69: los días de subida suman del primer movimiento al último sello');
    // el tramo del comprobante nunca dice «De 62 % a 62 %»: con un decimal si hace falta y, si ni así, dónde quedó
    eq([L69.textoTramo(0.61, 0.624, '60M sats'), L69.textoTramo(0.6231, 0.6243, '60M sats'), L69.textoTramo(0.62301, 0.62304, '60M sats')], ['Etapa de 60M sats · de 61% a 62%.', 'Etapa de 60M sats · de 62.3% a 62.4%.', 'Etapa de 60M sats · 62.3%.'], '69: el tramo del comprobante');
    // la hora del bloque del comprobante: en El Salvador, con reloj de 0 a 23 (a medianoche «00:13», nunca «24:13»)
    eq([L69.textoMinado(1796278380), L69.textoMinado(1796278380 + 12 * 3600), L69.textoMinado(1796278380 + 86400 - 14 * 60)], ['3 dic 2026 · 00:13', '3 dic 2026 · 12:13', '3 dic 2026 · 23:59'], '69: «Minado» en la hora de aquí, de 0 a 23');
    eq([textoSubida({ dias: 142 }), textoSubida({ dias: 1 }), textoSubida({ dias: 30 }, true), textoSubida({ dias: 0 }), textoSubida({ dias: 0 }, true), textoSubida({ dias: null })],
      ['142 días de subida', '1 día de subida', 'a 30 días de empezar', 'el mismo día', 'el primer día', ''], 'sellos 69: el texto de la subida');
    ok(/con una compra de [\d,]+ sats$/.test(textoSello(ss69[0])), `sellos 69: el texto del sello dice la compra que lo cruzó (${textoSello(ss69[0])})`);
  }
}

// Color y avatar por persona (campamento 6, idea 157)
{
  const { tonoPersona, inicialPersona, avatar } = await import('../app/static/iconos.js');
  const t1 = tonoPersona('Daf3r'), t2 = tonoPersona(`Daf${3}r`);
  ok(t1 === t2 && tonoPersona('Ana') >= 0 && tonoPersona('Ana') < 36, 'avatar: el tono sale del nombre y es siempre el mismo');
  ok(new Set(['Daf3r', 'Ana', 'Mamá', 'Papá', 'Luis', 'Sofía', 'Carlos', 'María'].map(tonoPersona)).size >= 5, 'avatar: nombres distintos suelen tener tonos distintos');
  ok(inicialPersona('daf3r') === 'D' && inicialPersona('  ana') === 'A' && inicialPersona('') === '?' && inicialPersona('éric') === 'É', 'avatar: la inicial va en mayúscula');
  ok(!avatar('<b>x</b>').includes('<b>x'), 'avatar: la inicial nunca se interpreta como HTML');
  // Contraste de la inicial blanca sobre hsl(tono, 52%, 28%) para los 36 tonos: mínimo 4.5:1
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const hsl = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; };
  let peor = 99;
  for (let i = 0; i < 36; i++) peor = Math.min(peor, 1.05 / (lum(hsl(i * 10, 52, 28)) + 0.05));
  ok(peor >= 4.5, `avatar: la inicial blanca llega a 4.5:1 con los 36 tonos (peor ${peor.toFixed(2)})`);
}

// Campamento 11 · tu eco y tus números
{
  const mov = [
    { id: 1, fecha: '2025-06-01', tipo: 'compra', sats: 10000 },
    { id: 2, fecha: '2025-12-01', tipo: 'compra', sats: 20000 },
    { id: 3, fecha: '2026-03-01', tipo: 'venta', sats: 5000 },
    { id: 4, fecha: '2026-09-01', tipo: 'compra', sats: 15000 },
  ];
  eq([satsEn(mov, '2025-05-31'), satsEn(mov, '2025-06-01'), satsEn(mov, '2026-03-01'), satsEn(mov, '2026-12-31')], [0, 10000, 25000, 40000], 'satsEn: saldo al final de cada fecha, con ventas');
  eq([haceUnAnio('2026-11-14'), haceUnAnio('2028-02-29')], ['2025-11-14', '2027-02-28'], 'haceUnAnio: el 29 de febrero cae el 28');
  eq(eco(mov, 40000, '2026-11-14'), { fecha: '2025-11-14', sats: 10000, subiste: 30000 }, 'eco: dónde estabas hace un año y cuánto subiste');
  eq(eco(mov, 40000, '2026-05-01'), null, 'eco: si la primera compra es de hace menos de un año no hay eco');
  eq(eco([], 0, '2026-11-14'), null, 'eco: sin compras no hay eco');
  eq(eco(mov, 40000, '2026-06-01'), { fecha: '2025-06-01', sats: 10000, subiste: 30000 }, 'eco: el día exacto del año cuenta');
  eq([numeroBonito(1234321), numeroBonito(777777), numeroBonito(123456), numeroBonito(2100000), numeroBonito(21000000)], ['capicúa', 'repetido', 'escalera', '21', '21'], 'número bonito: capicúa, repetido, escalera y 21');
  eq([numeroBonito(121567), numeroBonito(0), numeroBonito(77), numeroBonito(999), numeroBonito(1000), numeroBonito(12321)], [null, null, null, null, null, 'capicúa'], 'número bonito: lo corriente y lo muy corto no cuentan');
  eq([efemeride('2027-01-03')?.clave, efemeride('2026-05-22')?.clave, efemeride('2026-11-14')], ['01-03', '05-22', null], 'efeméride por día del año');
  eq([lluviaEstrellas('2026-11-17'), lluviaEstrellas('2026-11-18'), lluviaEstrellas('2026-12-14')?.nombre, lluviaEstrellas('2026-08-12')?.nombre, lluviaEstrellas('2026-11-20')], [{ nombre: 'Leónidas', fuerza: 1 }, { nombre: 'Leónidas', fuerza: 0.5 }, 'Gemínidas', 'Perseidas', null], 'lluvias de estrellas reales');
  eq([aniversario(mov, '2026-06-01'), aniversario(mov, '2026-06-02'), aniversario(mov, '2025-06-01'), aniversario(mov, '2027-06-01')], [{ anios: 1 }, null, null, { anios: 2 }], 'aniversario de la primera compra');
  eq([enPupusas(921.15), enPupusas(0), enPupusas(0.5)], [1228, null, 0], 'pupusas a $0.75');
  eq([arbolesDe(99), arbolesDe(100), arbolesDe(500), arbolesDe(1000)], [[], ['ceibo'], ['ceibo', 'amate'], ['ceibo', 'amate', 'maquilishuat']], 'árboles de honor por compra');
}

// Campamento 13 · el tronco, la constelación y la torre de piedras
{
  const mov = [
    { id: 1, fecha: '2024-03-01', tipo: 'compra', sats: 10000, extra: 0 },
    { id: 2, fecha: '2024-12-31', tipo: 'compra', sats: 30000, extra: 1 },
    { id: 3, fecha: '2026-02-01', tipo: 'compra', sats: 20000, extra: 0 },
    { id: 4, fecha: '2026-06-15', tipo: 'venta', sats: 5000, extra: 0 },
    { id: 5, fecha: '2026-09-01', tipo: 'compra', sats: 40000, extra: 0 },
  ];
  eq([fraccionAnio('2026-01-01'), fraccionAnio('2026-12-31') > 0.99, fraccionAnio('2024-07-02') > 0.49 && fraccionAnio('2024-07-02') < 0.51], [0, true, true], 'fraccionAnio: día del año entre 0 y 1');
  const t = aniosTronco(mov, '2026-11-15');
  const { diasDeCompra, bosqueDelAnio, libroAnual } = await import('../app/static/lib.js');
  const { postal, arbolFamiliar, relieveAnual } = await import('../app/static/arte-postal.js');
  const dias = diasDeCompra([...mov, { ...mov[4], sats: 7000 }, { ...mov[4], anulada_ts: 1 }]);
  eq(dias.get(2026), [{ fecha: '2026-02-01', compras: 1, sats: 20000 }, { fecha: '2026-09-01', compras: 2, sats: 47000 }], 'álbum: reúne compras por fecha y omite ventas y anuladas');
  eq([...dias.keys()], [2024, 2026], 'álbum: el año de pausa no tiene recuerdos de compra');
  const pinos = bosqueDelAnio(2026, dias.get(2026), '2026-10-02');
  eq([pinos.length, pinos[0].compras, pinos[8].sats, pinos[8].compras, pinos[8].ultima], [10, 0, 47000, 2, '2026-09-01'], 'álbum: un árbol por mes transcurrido y altura por sats comprados');
  eq(bosqueDelAnio(2024, dias.get(2024), '2026-10-02').length, 12, 'álbum: doce meses para años pasados');
  eq(t.map((a) => (diasDeCompra(mov).get(a.anio) ?? []).reduce((n, d) => n + d.sats, 0)), [40000, 0, 60000], 'álbum: los días suman lo mismo que la cordillera');
  const escenas = [3, 6, 11, 12].map((mes) => postal(2026, mes));
  const informe = libroAnual([...mov, { ...mov[4], anulada_ts: 5 }, { ...mov[3], fecha: '2026-11-16' }], 2026, '2026-11-15');
  eq([informe.inicial, informe.compras, informe.entradas, informe.salidas, informe.saldo], [40000, 2, 60000, 5000, 95000], 'anuario: cuenta una vez cada movimiento vigente hasta hoy');
  eq([informe.meses.length, informe.meses[5].salida, informe.meses[5].saldo, informe.hasta], [11, 5000, 55000, '2026-11-15'], 'anuario: salidas, saldo del mes e inicio del año');
  eq(t.map((y) => libroAnual(mov, y.anio, '2026-11-15').saldo), t.map((y) => y.saldoFin), 'anuario: el saldo concuerda con los anillos incluso el año sin compras');
  const dos = libroAnual([...mov, { ...mov[4], sats: 42 }], 2026, '2026-11-15');
  eq(t.map((y) => libroAnual(mov, y.anio, '2026-11-15').anteriores), [0, 1, 1], 'anuario: cada año previo con compras deja huella una sola vez');
  const alturas = informe.meses.map((m) => m.sats / 40000);
  eq(new Set([0, 1, 2, 3].map((a) => relieveAnual(alturas, a))).size, 4, 'anuario: el pueblo crece en la misma orilla');
  eq(relieveAnual(alturas, 150), relieveAnual(alturas, 5), 'anuario: el bosque tiene límite incluso con un historial largo');
  ok([[0], [1], [1, 0, .1], alturas, Array(12).fill(0)].every((alt) => !/undefined|Infinity|NaN|<text/.test(relieveAnual(alt, 2))), 'anuario: sin valores inválidos ni datos privados en el dibujo');
  eq([dos.meses[8].compras, dos.meses[8].sats, dos.saldo], [2, 40042, 95042], 'anuario: dos compras del mismo día');
  const venta = libroAnual([mov[0], mov[3]], 2026, '2026-06-15');
  eq([venta.compras, venta.entradas, venta.saldo], [0, 0, mov[0].sats - 5000], 'anuario: año con una sola salida');
  eq(libroAnual([], 2025, '2026-01-01').meses.length, 12, 'anuario: doce meses aunque no haya movimientos');
  eq((arbolFamiliar(120).match(/<text /g) ?? []).length, 8, 'anuario: se limita el número de iniciales dibujadas');
  ok(postal(2026, 12, 'chico').includes('data-quien="chico"') && !/<text/.test(arbolFamiliar(0)), 'álbum: cambia el cronista de la portada; anuario: sin familia no cuelga ninguna inicial');
  eq(new Set(escenas).size, 4, 'álbum: cambia la escena con la época');
  ok(escenas.every((s) => !/style=|undefined|NaN|<text/.test(s) && s.includes('aria-hidden="true"') && s.match(/<[a-z]/g).length < 100), 'álbum: postales decorativas de menos de cien elementos, sin datos escritos en la lámina');
  for (const modelo of ['grande','chico','mameluco']) {
    const fotos=[2,6,10,12].map(m=>postal(2026,m,modelo));
    ok(fotos.every(s=>s.includes(`data-quien="${modelo}"`) && s.includes('cr-tira') && s.match(/<[a-z]/g).length<20), '360 · 450 · el cronista en su mesa y límite de elementos en cuatro estaciones · '+modelo);
    eq(fotos.map(s=>/foto-album-(\w+)/.exec(s)[1]), ['oro','lluvia','tarde','noche'], '360 · 450 · la plaza corresponde al mes de la postal · '+modelo);
  }
  ok(!postal(2026,12,'otro-valor').includes('otro-valor'), '360 · solo se dibujan los tres cronistas del libro');
  eq(postal(2026, 12), escenas[3], 'álbum: se reconstruye la misma postal sin azar ni reloj');
  ok(escenas.every((s) => s.includes('po-escribe') && s.includes('po-llama') && s.includes('po-vapor')), 'álbum: el cronista, su farol y su taza, en las cuatro épocas');
  eq(t.map((y) => y.anio), [2024, 2025, 2026], 'tronco: un anillo por año, también el año sin compras');
  eq(t.map((y) => [y.comprados, y.nCompras, y.nExtras, y.nVentas, y.vendidos, y.completo]), [[40000, 2, 1, 0, 0, true], [0, 0, 0, 0, 0, true], [60000, 2, 0, 1, 5000, false]], 'tronco: sats, compras, nudos, grietas y si el año cerró');
  eq(t.map((y) => y.saldoFin), [40000, 40000, 95000], 'tronco: lo que tenías al cerrar cada año (y hoy)');
  ok(t[0].extras[0].frac > 0.99 && t[2].ventas[0].frac > 0.4 && t[2].ventas[0].frac < 0.5, 'tronco: la posición de cada nudo y de cada grieta dentro del año');
  eq(aniosTronco([], '2026-11-15'), [], 'tronco: sin compras no hay anillos');
  eq(aniosTronco([{ id: 1, fecha: '2026-11-01', tipo: 'compra', sats: 5, extra: 0 }], '2026-11-15').length, 1, 'tronco: con una compra, un anillo');
  ok(/3 anillos, uno por año, de 2024 a 2026\. El más ancho es 2026, con 60,000 sats\. Hay 1 nudo/.test(textoTronco(t)), `tronco: texto para lectores (${textoTronco(t)})`);
  ok(/^2024: 2 compras · \+40,000 sats · 1 extra · cerraste 40,000 sats$/.test(textoAnio(t[0])) && /^2026 \(en curso\): 2 compras · \+60,000 sats · 1 venta \(−5,000 sats\) · tienes 95,000 sats$/.test(textoAnio(t[2])), 'tronco: resumen de un año');

  const e = estrellasConstelacion(mov);
  eq([e.length, e.map((x) => x.anio)], [4, [2024, 2024, 2026, 2026]], 'constelación: una estrella por compra (las ventas no cuentan)');
  ok(e.every((x) => x.x >= 0 && x.x <= 1 && x.y >= 0 && x.y <= 1 && x.mag >= 0.15 && x.mag <= 1), 'constelación: todo cae dentro del círculo unidad y el brillo está acotado');
  eq(JSON.stringify(estrellasConstelacion(mov)), JSON.stringify(e), 'constelación: siempre sale igual (sin azar)');
  const muchas = Array.from({ length: 1000 }, (_, k) => ({ id: k + 1, fecha: `2025-${String(1 + (k % 12)).padStart(2, '0')}-10`, tipo: 'compra', sats: 1000 + k, extra: 0 }));
  const em = estrellasConstelacion(muchas, 120, 2000);
  ok(em.length === 1000 && em.every((x) => x.x >= 0 && x.x <= 1 && x.y >= 0 && x.y <= 1), 'constelación: con 1,000 compras (y el tope en 2,000) sigue dentro del círculo');
  const LC = await import('../app/static/lib.js');
  // Campamento 58: con más de 600 compras, una estrella por semana (la marca de extra por mayoría; el texto cuenta las compras)
  const ew = estrellasConstelacion(muchas.map((c, k) => ({ ...c, extra: k % 5 ? 1 : 0 })));
  ok(ew.length === 12 && ew.every((x) => x.semanal && x.n > 1 && x.desde <= x.fecha && x.fecha <= x.hasta) && ew.reduce((a, x) => a + x.n, 0) === 1000 && ew.every((x) => x.extra === (x.nExtra * 2 > x.n)), `constelación: con 1,000 compras, una estrella por semana (${ew.length})`);
  ok(/tiene 12 estrellas, una por semana con compras \(1,000 compras\)\. La más reciente es la semana del /.test(textoConstelacion(ew)) && /^Semana del .* · \d+ compras \(\d+ extra\) · \+[\d,]+ sats$/.test(LC.textoEstrella(ew[0])) && LC.textoEstrella(e[1]) === `${LC.fechaLarga(e[1].fecha)} · +${e[1].sats.toLocaleString('en-US')} sats · compra extra`, 'constelación: textos de las estrellas por semana y por compra');
  eq([estrellasConstelacion(muchas.slice(0, 600)).length, estrellasConstelacion(muchas.slice(0, 601)).length], [600, 12], 'constelación: hasta 600 compras, una estrella por compra; con 601, por semana');
  eq(estrellasConstelacion([]), [], 'constelación: sin compras no hay estrellas');
  ok(/4 estrellas, una por compra\. La más reciente es la del/.test(textoConstelacion(e)), 'constelación: texto para lectores');

  const p = piedrasTorre(mov);
  eq([p.length, p.map((x) => x.n), p.map((x) => x.extra)], [4, [1, 1, 1, 1], [false, true, false, false]], 'torre: una piedra por compra, de la más vieja a la más nueva');
  ok(p[3].tam === 1 && p.every((x) => x.tam >= 0.35 && x.tam <= 1), 'torre: la de más sats es la más grande y ninguna es diminuta');
  const pm = piedrasTorre(muchas);
  eq([pm.length, pm.reduce((a, x) => a + x.n, 0), pm[0].n], [40, 1000, 25], 'torre: con 1,000 compras cada piedra junta 25 y no se pierde ninguna');
  ok(/Tu torre de piedras tiene 4 piedras, una por compra/.test(textoTorre(p)) && /Tu torre de piedras tiene 40 piedras, que juntan 1000 compras/.test(textoTorre(pm)), 'torre: texto para lectores');
  eq(piedrasTorre([]), [], 'torre: sin compras no hay piedras');
}

// Campamento 13B · la manta, el certificado y los sellos
{
  const L = (n) => enLetras(n);
  eq([L(0), L(1), L(15), L(21), L(30), L(31), L(99), L(100), L(101), L(121)], ['cero', 'un', 'quince', 'veintiún', 'treinta', 'treinta y un', 'noventa y nueve', 'cien', 'ciento un', 'ciento veintiún'], 'letras: hasta el ciento veintiuno, con «un» antes de la cosa contada');
  eq([L(1000), L(1001), L(1234), L(21000), L(100000), L(121567), L(999999)], ['mil', 'mil un', 'mil doscientos treinta y cuatro', 'veintiún mil', 'cien mil', 'ciento veintiún mil quinientos sesenta y siete', 'novecientos noventa y nueve mil novecientos noventa y nueve'], 'letras: los miles');
  eq([L(1000000), L(2000000), L(1211769), L(21000000), L(100000000), L(1000000000), L(2100000000000000 / 1e3)], ['un millón', 'dos millones', 'un millón doscientos once mil setecientos sesenta y nueve', 'veintiún millones', 'cien millones', 'mil millones', 'dos billones cien mil millones'], 'letras: millones, mil millones y billones');
  eq([L(16), L(22), L(23), L(26), L(40), L(500), L(700), L(900)], ['dieciséis', 'veintidós', 'veintitrés', 'veintiséis', 'cuarenta', 'quinientos', 'setecientos', 'novecientos'], 'letras: acentos y centenas');

  const mov = [
    { id: 1, fecha: '2025-12-29', tipo: 'compra', sats: 10000, extra: 0 }, // lunes de la semana que cierra 2025 y abre 2026 (su jueves es 1 ene 2026)
    { id: 2, fecha: '2026-01-07', tipo: 'compra', sats: 30000, extra: 1 },
    { id: 3, fecha: '2026-01-08', tipo: 'compra', sats: 20000, extra: 0 },
    { id: 4, fecha: '2026-03-02', tipo: 'venta', sats: 5000, extra: 0 },
    { id: 5, fecha: '2026-03-04', tipo: 'compra', sats: 5000, extra: 0 },
  ];
  const m = semanasManta(mov, '2026-03-12');
  eq(m.anios.map((a) => a.anio), [2026], 'manta: la semana del 29 dic al 4 ene cuenta en 2026 (su jueves es de 2026)');
  eq([m.celdas.length, m.semanasConCompra, m.celdas[0].desde, m.celdas.at(-1).hasta], [11, 3, '2025-12-29', '2026-03-15'], 'manta: de la semana de la primera compra a la de hoy');
  eq(m.celdas.map((c) => c.n), [1, 2, 0, 0, 0, 0, 0, 0, 0, 1, 0], 'manta: cuántas compras cayeron cada semana (la venta no cuenta)');
  eq(m.celdas.map((c) => c.tono), [3, 4, 0, 0, 0, 0, 0, 0, 0, 1, 0], 'manta: las semanas sin compras son algodón crudo (tono 0) y la de más sats la más oscura');
  ok(m.celdas.filter((c) => c.n).every((c) => c.tono >= 1 && c.tono <= 4) && m.celdas.filter((c) => c.n).some((c) => c.tono === 4), 'manta: las semanas con compra van del añil claro al oscuro');
  ok(m.celdas[1].extra && !m.celdas[0].extra, 'manta: la semana con una compra extra lo dice');
  ok(m.anios[0].semanas.some((c) => c.futura) && m.anios[0].semanas.every((c) => c.antes === (c.idx < m.celdas[0].idx)) && m.anios[0].enCurso, 'manta: las semanas que faltan del año son los flecos');
  eq(semanasManta([], '2026-03-12').celdas, [], 'manta: sin compras no hay tejido');
  const dos = semanasManta([{ id: 1, fecha: '2024-06-05', tipo: 'compra', sats: 100, extra: 0 }, { id: 2, fecha: '2026-03-04', tipo: 'compra', sats: 100, extra: 0 }], '2026-03-12');
  eq([dos.anios.map((a) => a.anio), dos.anios[1].sats, dos.anios[1].semanasConCompra, dos.anios[1].nCompras], [[2024, 2025, 2026], 0, 0, 0], 'manta: un año sin compras es una fila de algodón crudo');
  ok(dos.anios.every((a) => a.semanas.length === 52 || a.semanas.length === 53), 'manta: cada fila tiene 52 o 53 semanas');
  ok(/3 filas, una por año, de 2024 a 2026, y \d+ semanas tejidas, 2 con compra/.test(textoManta(dos)) && /^Semana del .* al .*: sin compras\.$/.test(textoSemanaManta(m.celdas[2])) && /1 compra, \+10,000 sats\.$/.test(textoSemanaManta(m.celdas[0])) && /con una compra extra\.$/.test(textoSemanaManta(m.celdas[1])), 'manta: textos para lectores');

  const R = { sats: 1234567, nCompras: 60, racha: 15, items: mov, camino: [{ m: 100000, mayor: true, fecha: '2025-12-29' }, { m: 250000, mayor: false, fecha: '2026-01-08' }, { m: 500000, mayor: false, fecha: null }] };
  const d = datosCertificado(R, 'Daf3r', '2026-11-15');
  eq([d.letras, d.nombre, d.lobulos, d.trenzas, d.nCompras, d.btc], ['Un millón doscientos treinta y cuatro mil quinientos sesenta y siete sats', 'Daf3r', 48, 12, 60, '0.01234567'], 'certificado: saldo en letras, lóbulos y trenzas acotados');
  ok(d.altitud > 0 && d.altitud < 1 && datosCertificado({ ...R, sats: 1 }, null).letras === 'Un sat' && datosCertificado({ ...R, sats: 1 }, null).nombre === null && datosCertificado({ sats: 0, nCompras: 0 }, 'A').lobulos === 3, 'certificado: altitud entre 0 y 1, «un sat» y sin nombre para quien no es dueña');
  eq(JSON.stringify(datosCertificado(R, 'Daf3r', '2026-11-15')), JSON.stringify(d), 'certificado: siempre sale igual');
  ok(/^Certificado de altitud de Daf3r\. A .* el libro tiene Un millón/.test(textoCertificado(d)) && /^Certificado de altitud del Libro DCA\./.test(textoCertificado(datosCertificado(R, null))), 'certificado: texto para lectores');
  const ss = sellos(R);
  eq(ss.map((x) => [x.m, x.nombre, x.grande, x.fecha]), [[100000, '100k', true, '2025-12-29'], [250000, '250k', false, '2026-01-08']], 'sellos: solo las etapas que ya cruzaste');
  eq([textoSello(ss[0]), sellos({}).length], ['Sello de 100k sats, cruzado el ' + textoSello(ss[0]).split('cruzado el ')[1], 0], 'sellos: su texto y sin camino no hay sellos');
}

// Campamento 13C · estratos, pasaporte de semanas y partitura
{
  const it = [
    { id: 1, fecha: '2026-01-05', tipo: 'compra', sats: 20000, precio: 100000, extra: 0 },
    { id: 2, fecha: '2026-01-07', tipo: 'compra', sats: 10000, precio: 50000, extra: 0 },
    { id: 3, fecha: '2026-03-20', tipo: 'venta', sats: 5000, precio: 80000, extra: 0 },
    { id: 4, fecha: '2026-11-10', tipo: 'compra', sats: 30000, precio: 100000, extra: 1 },
  ];
  const e = estratosMes(it, '2026-11-15');
  eq([e.length, e[0].mes, e.at(-1).mes, e.at(-1).enCurso, e[0].enCurso], [11, '2026-01', '2026-11', true, false], 'estratos: una capa por mes, de la primera compra a hoy (los meses sin compras cuentan)');
  eq([e[0].espesor, e[1].espesor, e[10].espesor, e[1].nCompras], [1, 0, 1, 0], 'estratos: el espesor es lo comprado frente al mejor mes; un mes sin compras queda en cero (capa delgada, no hueco)');
  eq([e[2].erosion, e[2].vendidos, e[2].nVentas, e[0].erosion], [1, 5000, 1, 0], 'estratos: una venta en un mes sin compras desgasta la capa por completo; sin ventas, nada');
  eq([e[10].nExtras, e[10].satsExtra, e[0].nExtras], [1, 30000, 0], 'estratos: las compras extra son las vetas de cuarzo');
  eq([e[0].saldoFin, e[2].saldoFin, e[10].saldoFin], [30000, 25000, 55000], 'estratos: el saldo al cerrar cada mes');
  eq(estratosMes([], '2026-11-15'), [], 'estratos: sin compras no hay capas');
  const una = estratosMes([{ id: 1, fecha: '2026-11-02', tipo: 'compra', sats: 100, precio: 1, extra: 0 }], '2026-11-15');
  eq([una.length, una[0].espesor, una[0].erosion], [1, 1, 0], 'estratos: con una sola compra hay una sola capa');
  const largo = estratosMes([{ id: 1, fecha: '2024-12-30', tipo: 'compra', sats: 100, precio: 1, extra: 0 }], '2026-02-01');
  eq([largo.length, largo[1].mes, largo[2].mes], [15, '2025-01', '2025-02'], 'estratos: cruza el fin de año sin saltarse meses');
  ok(/^Tus estratos tienen 11 capas, una por mes, de enero 2026 a noviembre 2026; 2 con compras\./.test(textoEstratos(e)) && textoEstratos([]) === 'Tus estratos empiezan con tu primera compra.', 'estratos: el texto general');
  ok(/^enero 2026: 2 compras, \+30,000 sats · cerraste con 30,000 sats$/.test(textoEstrato(e[0])) && /^marzo 2026: sin compras · 1 venta \(−5,000 sats\) · cerraste con 25,000 sats$/.test(textoEstrato(e[2])) && /noviembre 2026 \(en curso\): 1 compra, \+30,000 sats · 1 extra \(\+30,000 sats\) · tienes 55,000 sats$/.test(textoEstrato(e[10])), 'estratos: el texto de un mes');

  eq([nombreSemana('2026-11-09', '2026-11-15'), nombreSemana('2026-11-30', '2026-12-06'), nombreSemana('2026-12-28', '2027-01-03')], ['9 – 15 nov 2026', '30 nov – 6 dic 2026', '28 dic – 3 ene 2027'], 'pasaporte: el nombre de una semana (con su mes o dos)');
  const ss = sellosSemana(it, '2026-11-15');
  eq(ss.map((x) => [x.numero, x.desde, x.n, x.sats, x.extra, x.saldo]), [[1, '2026-01-05', 2, 30000, false, 30000], [2, '2026-11-09', 1, 30000, true, 55000]], 'pasaporte: un sello por semana con compras, con su saldo al cerrarla (las semanas sin compras no cuentan)');
  ok(ss.every((x) => x.altitud >= 0 && x.altitud <= 1) && ss[1].altitud > ss[0].altitud, 'pasaporte: la altitud va de 0 a 1 y sube con el saldo');
  eq(sellosSemana([], '2026-11-15'), [], 'pasaporte: sin compras no hay sellos');
  eq(sellosSemana([{ id: 1, fecha: '2026-03-20', tipo: 'venta', sats: 5, precio: 1 }], '2026-11-15'), [], 'pasaporte: una venta sola no es un sello');
  eq([selloNuevo(it, '2026-11-10', '2026-11-15')?.numero, selloNuevo(it, '2026-01-06', '2026-11-15'), selloNuevo(it, '2026-06-01', '2026-11-15')], [2, null, null], 'sello nuevo: solo si es la primera compra de su semana');
  eq(sellosSemana(it, '2026-11-15').at(-1).saldo, 55000, 'pasaporte: la semana en curso cierra con el saldo de hoy');
  ok(/^Sello n\.º 2: semana del 9 – 15 nov 2026, 1 compra, \+30,000 sats; al cerrar la semana tenías 55,000 sats$/.test(textoSelloSemana(ss[1])) && textoPasaporte(ss) === 'Tu pasaporte tiene 2 sellos, uno por cada semana en que compraste.' && textoPasaporte([]) === 'Tu pasaporte empieza con tu primera compra.' && /1 sello,/.test(textoPasaporte([ss[0]])), 'pasaporte: los textos');

  const p = partitura(it);
  eq([p.length, p[0].anio, p[0].notas.length, p[0].min, p[0].max], [1, 2026, 3, 50000, 100000], 'partitura: una pauta por año con una nota por compra (las ventas no suenan)');
  eq(p[0].notas.map((x) => x.paso), [12, 0, 12], 'partitura: más caro = más agudo (escala logarítmica entre el mínimo y el máximo de todo)');
  eq([p[0].notas[2].extra, p[0].notas[0].i, p[0].notas[2].i], [true, 0, 2], 'partitura: la nota lleva si fue extra y su índice');
  ok(p[0].notas[0].frac < p[0].notas[2].frac && p[0].notas.every((x) => x.frac >= 0 && x.frac <= 1), 'partitura: el lugar en el año va de 0 a 1 y crece con la fecha');
  eq(partitura([{ id: 1, fecha: '2026-01-05', tipo: 'compra', sats: 1, precio: 70000 }, { id: 2, fecha: '2026-02-05', tipo: 'compra', sats: 1, precio: 70000 }])[0].notas.map((x) => x.paso), [6, 6], 'partitura: con precios iguales las notas van a la mitad');
  const dosAnios = partitura([{ id: 1, fecha: '2025-06-01', tipo: 'compra', sats: 1, precio: 100 }, { id: 2, fecha: '2026-06-01', tipo: 'compra', sats: 1, precio: 10000 }]);
  eq([dosAnios.map((a) => a.anio), dosAnios[0].notas[0].paso, dosAnios[1].notas[0].paso], [[2025, 2026], 0, 12], 'partitura: la misma escala para todos los años, para compararlos');
  eq(partitura([]), [], 'partitura: sin compras no hay pautas');
  ok(partitura(it).every((a) => a.notas.every((x) => x.paso >= 0 && x.paso <= 12 && Number.isInteger(x.paso))) && PASOS_HZ.length === 13 && PASOS_HZ.every((h, i) => i === 0 || h > PASOS_HZ[i - 1]), 'partitura: trece pasos, de 0 a 12, y sus notas suben');
  eq(JSON.stringify(partitura(it)), JSON.stringify(partitura(it)), 'partitura: siempre sale igual');
  ok(/^Tu partitura tiene 1 pauta, una por año, y una nota por compra/.test(textoPartitura(p)) && textoPartitura([]) === 'Tu partitura empieza con tu primera compra.' && /^2026: 3 notas; BTC entre \$50,000 y \$100,000/.test(textoAnioPartitura(p[0])) && /\+30,000 sats · compra extra$/.test(textoNota(p[0].notas[2])), 'partitura: los textos');
}

// Campamento 15A · el Diario del Libro y las cartas selladas
{
  const it = [
    { id: 1, fecha: '2025-10-01', tipo: 'compra', sats: 20000, precio: 100000, monto: 20, extra: 0 },
    { id: 2, fecha: '2026-03-02', tipo: 'compra', sats: 30000, precio: 100000, monto: 30, extra: 0 },
    { id: 3, fecha: '2026-11-12', tipo: 'compra', sats: 40000, precio: 100000, monto: 40, extra: 0 },
  ];
  const R = resumen(it, 90000);
  const d = diario(R, '2026-11-15');
  ok(d && d.edicion === '15 nov 2026' && d.numero > 1 && d.altitud > 0 && d.altitud < 1, 'diario: edición, número y altitud');
  ok(/^Un paso más: la montaña subió 40,000 sats$/.test(d.titular) && /Una compra en los últimos siete días/.test(d.sub), 'diario: el titular cuenta lo de la semana');
  eq(d.clasificados.length, 3, 'diario: tres clasificados');
  ok(d.clasificados.some((c) => /^SE BUSCAN 10,000 sats para llegar a 100k sats\. Sin prisa/.test(c)), 'diario: un clasificado dice cuánto falta, sin presión («sin prisa»)');
  ok(!/compra ahora|conviene|recomend|precio/i.test(`${d.pronostico} ${d.clasificados.join(' ')} ${d.titular}`), 'diario: no recomienda ni habla del precio');
  ok(/Es el clima, no un consejo/.test(d.pronostico), 'diario: el pronóstico es del clima de la montaña');
  eq(JSON.stringify(diario(R, '2026-11-15')), JSON.stringify(d), 'diario: el mismo día sale igual');
  const tranquila = diario(R, '2026-12-20');
  ok(/^Semana tranquila en la montaña$/.test(tranquila.titular) && /Nadie se apura/.test(tranquila.sub), 'diario: sin compras en la semana, una semana tranquila (sin reproche)');
  ok(d.haceUnAnio && /^Hace un año el libro tenía 20,000 sats\. Hoy tiene 90,000: 70,000 más\.$/.test(d.haceUnAnio.texto), `diario: «hace un año» (${d.haceUnAnio?.texto})`);
  eq(diario(resumen(it.slice(2), 90000), '2026-11-15').haceUnAnio, null, 'diario: sin un año de historia no hay «hace un año»');
  eq(diario(resumen([], null), '2026-11-15'), null, 'diario: sin compras no hay portada');
  const grande = resumen([{ id: 1, fecha: '2026-11-14', tipo: 'compra', sats: 120000, precio: 100000, monto: 120, extra: 0 }], 90000);
  ok(/^Llegamos a 100k sats$/.test(diario(grande, '2026-11-15').titular), 'diario: una etapa reciente es el titular');
  ok(/^El Diario del Libro, edición del 15 nov 2026\. Un paso más/.test(textoDiario(d)), 'diario: el texto para lectores');
  eq([etapasFuturas(50000, 3), etapasFuturas(100000, 2), mananaISO('2026-12-31'), mananaISO('2026-02-28')], [[100000, 250000, 500000], [250000, 500000], '2027-01-01', '2026-03-01'], 'cartas: las etapas de arriba y la fecha de mañana');
  eq([etapasFuturas(1.2e6), etapasFuturas(2.6e6, 4)], [[1.25e6, 1.5e6, 2.5e6, 5e6, 1e7, 2.5e7], [3e6, 3.5e6, 5e6, 1e7]], 'cartas: las dos siguientes y después solo principales y campamentos (una carta puede esperar a 10M)');
  // Campamento 21: si en 14 días se cruzaron varias, el titular lleva la destacada (2.5M antes que 3M)
  const dos = resumen([{ id: 1, fecha: '2026-10-01', tipo: 'compra', sats: 2_400_000, precio: 100000, monto: 2400 }, { id: 2, fecha: '2026-11-10', tipo: 'compra', sats: 700_000, precio: 100000, monto: 700 }], 90000);
  eq([diario(dos, '2026-11-15').clase, diario(dos, '2026-11-15').titular], ['etapa', 'Llegamos a 2.5M sats'], 'diario: con varias etapas en la semana, la destacada');
  const chica = resumen([{ id: 1, fecha: '2026-10-01', tipo: 'compra', sats: 1_200_000, precio: 100000, monto: 1200 }, { id: 2, fecha: '2026-11-10', tipo: 'compra', sats: 60_000, precio: 100000, monto: 60 }], 90000);
  eq(diario(chica, '2026-11-15').titular, 'Llegamos a 1.25M sats', 'diario: una etapa intermedia también es noticia');
}

// Campamento 15B · piedritas, cumpleaños y la tele
{
  const pie = [{ compra_id: 1, quien: 'Mamá', creado: 100 }, { compra_id: 1, quien: 'Papá', creado: 120 }, { compra_id: 2, quien: 'Mamá', creado: 200 }, { compra_id: 1, quien: 'Ana', creado: 300 }, { compra_id: 9, quien: 'Luz', creado: 400 }];
  const g = piedritasPorCompra(pie);
  eq([g.get(1).map((x) => x.quien), g.get(2).length, g.get(3)], [['Mamá', 'Papá', 'Ana'], 1, undefined], 'piedritas: agrupadas por compra, en orden');
  eq([textoPiedritas(g.get(2)), textoPiedritas(g.get(1).slice(0, 2)), textoPiedritas(g.get(1)), textoPiedritas([])], ['Mamá dejó una piedrita', 'Mamá y Papá dejaron una piedrita', 'Mamá, Papá y 1 más dejaron una piedrita', ''], 'piedritas: el texto según cuántas');
  const compras = [{ id: 1, fecha: '2026-11-01', tipo: 'compra' }, { id: 2, fecha: '2026-11-08', tipo: 'compra' }, { id: 9, fecha: '2026-11-09', tipo: 'venta' }];
  eq(ultimaPiedrita(pie, compras), { quien: 'Ana', fecha: '2026-11-01', creado: 300 }, 'piedritas: la última sobre una compra vigente (una venta no cuenta)');
  eq(ultimaPiedrita([], compras), null, 'piedritas: sin piedritas no hay última');
  const cum = [{ nombre: 'Ana', cumple: '03-14' }, { nombre: 'ñandú', cumple: '03-14' }, { nombre: 'Luz', cumple: '02-29' }];
  eq([cumpleHoy(cum, '2026-03-14').map((x) => x.inicial), cumpleHoy(cum, '2026-03-15'), cumpleHoy(cum, '2024-02-29').map((x) => x.nombre), cumpleHoy(cum, '2026-02-28').map((x) => x.nombre), cumpleHoy(cum, '2026-03-01')], [['A', 'Ñ'], [], ['Luz'], ['Luz'], []], 'cumpleaños: quién cumple hoy (el 29 de febrero, el 28 en años sin 29), con su inicial');
  eq([textoCumple('Ana'), textoCumpleFecha('03-14'), textoCumpleFecha(null)], ['Feliz cumpleaños, Ana', '14 mar', ''], 'cumpleaños: los textos');
  const t0 = Date.UTC(2026, 10, 15, 18, 0);
  const mu = [{ t: t0 - 7 * 3600e3, p: 70000 }, { t: t0 - 3 * 3600e3, p: 71000 }, { t: t0 - 3600e3, p: 69000 }, { t: t0, p: 70000 }];
  const sis = muestrasSismo(mu, t0);
  eq([sis.puntos.length, sis.min, sis.max, sis.ultima, sis.puntos.at(-1).x, sis.puntos[0].y], [3, 69000, 71000, 70000, 1, 1], 'sismógrafo: solo la ventana de 6 horas, escalada al mínimo y máximo de la tira');
  eq(muestrasSismo([], t0).puntos, [], 'sismógrafo: sin muestras no hay tira');
  eq(muestrasSismo([{ t: t0, p: 5 }], t0).puntos[0].y, 0.5, 'sismógrafo: con un solo precio la aguja va a la mitad');
  const largo = Array.from({ length: 1000 }, (_, i) => ({ t: t0 - 3600e3 + i * 3.6e3, p: 70000 + (i % 50) }));
  ok(muestrasSismo(largo, t0, { max: 100 }).puntos.length <= 101, 'sismógrafo: nunca más puntos de los que se piden');
  const corta = muestrasSismo([{t:t0-30000,p:3},{t:t0-6000,p:4},{t:t0,p:3}],t0);
  eq([corta.ms,corta.n,corta.puntos.map(p=>p.x)], [30000,3,[0,.8,1]], '358: desde las primeras lecturas se usa todo el ancho y se respetan los intervalos');
  const pico = largo.map((v,i) => ({...v,p:i===453?110001:i===451?999:61000}));
  const comprimida = muestrasSismo(pico,t0,{max:24});
  eq([comprimida.min,comprimida.max,comprimida.ultima], [999,110001,61000], '358: el rango abarca las muestras que antes se descartaban');
  eq(comprimida.puntos.filter(p=>p.p!==61000).map(p=>p.y),[0,1], '358: los extremos dentro de un mismo tramo se dibujan en su orden');
  ok(comprimida.puntos.length<=24 && comprimida.puntos.every((p,i,a)=>!i||p.x>=a[i-1].x), '358: el perfil no retrocede en el tiempo');
  eq(muestrasSismo(mu, t0, { desdeMs: t0 - 2 * 3600e3 }).puntos.length, 2, 'sismógrafo: a medianoche la tira se arranca (solo cuenta desde ahí)');
  eq([new Date(medianocheSV(Date.UTC(2026, 10, 15, 3, 0))).toISOString(), new Date(medianocheSV(Date.UTC(2026, 10, 15, 5, 59))).toISOString(), new Date(medianocheSV(Date.UTC(2026, 10, 15, 6, 0))).toISOString()], ['2026-11-14T06:00:00.000Z', '2026-11-14T06:00:00.000Z', '2026-11-15T06:00:00.000Z'], 'sismógrafo: la medianoche de El Salvador');
}
// ------------------------------------------------------------ campamento 18: el ritual de anotar
{
  // La fecha: «Hoy · Ayer · Otro día» y escrita como aquí.
  eq([sumarDias('2026-03-01', -1), sumarDias('2024-02-28', 1), sumarDias('2026-12-31', 1), sumarDias('2026-11-15', 0)], ['2026-02-28', '2024-02-29', '2027-01-01', '2026-11-15'], 'sumarDias: cruza meses, años y el 29 de febrero');
  eq([diaDe('2026-11-15', '2026-11-15'), diaDe('2026-11-14', '2026-11-15'), diaDe('2026-11-13', '2026-11-15'), diaDe('2026-10-31', '2026-11-01'), diaDe('2026-11-16', '2026-11-15')], ['hoy', 'ayer', 'otro', 'ayer', 'otro'], 'diaDe: hoy, ayer (también entre meses) u otro día');
  eq([fechaEscrita('2026-11-15', '2026-11-16'), fechaEscrita('2025-03-08', '2026-11-16'), fechaEscrita('2026-01-01', '2026-01-01'), fechaEscrita('2026-11-15', '')],
    ['domingo 15 de noviembre', 'sábado 8 de marzo de 2025', 'jueves 1 de enero', 'domingo 15 de noviembre de 2026'], 'fechaEscrita: como aquí, con el año solo si no es el de hoy');
  // La semana en una línea: la nota de la compra de hace un año.
  const notas = [{ id: 1, fecha: '2025-11-08', tipo: 'compra', nota: 'vieja' }, { id: 2, fecha: '2025-11-10', tipo: 'compra', nota: ' Sofi perdió su primer diente ' }, { id: 3, fecha: '2025-11-12', tipo: 'compra', nota: '  ' },
    { id: 4, fecha: '2025-11-14', tipo: 'venta', nota: 'Gasto' }, { id: 5, fecha: '2025-11-16', tipo: 'compra', nota: 'después' }, { id: 6, fecha: '2025-11-16', tipo: 'compra', nota: 'la última del día' }, { id: 7, fecha: '2023-02-28', tipo: 'compra', nota: 'bisiesto' }];
  eq(notaDeHaceUnAnio(notas, '2026-11-15'), { fecha: '2025-11-10', nota: 'Sofi perdió su primer diente' }, 'nota de hace un año: la de los siete días que acaban en la misma fecha (sin espacios; ni ventas ni notas vacías)');
  eq([notaDeHaceUnAnio(notas, '2026-11-16').nota, notaDeHaceUnAnio(notas, '2026-11-08').nota, notaDeHaceUnAnio(notas, '2026-11-25'), notaDeHaceUnAnio(notas, '2024-02-29').nota, notaDeHaceUnAnio([], '2026-11-15'), notaDeHaceUnAnio(null, '2026-11-15')],
    ['la última del día', 'vieja', null, 'bisiesto', null, null], 'nota de hace un año: gana la más cercana a la fecha (y la última anotada ese día); sin nota, nada');
  const semanal = [];
  for (let k = 0; k < 60; k++) semanal.push({ id: k + 1, fecha: sumarDias('2026-11-12', -7 * k), monto: 20, sats: 25000, precio: 80000, tipo: 'compra', nota: k === 52 ? 'El primer aguacero' : '' });
  const Rn = resumen(semanal, 80000, '2026-11-15');
  eq(diario(Rn, '2026-11-15').notaAnio, { fecha: '2025-11-13', nota: 'El primer aguacero' }, 'diario: trae la nota de la compra de hace un año');
  eq(diario(resumen(semanal.map((c) => ({ ...c, nota: '' })), 80000, '2026-11-15'), '2026-11-15').notaAnio, null, 'diario: sin nota de hace un año no cita nada');
  // El comprobante de cada movimiento.
  const mov = [{ id: 1, fecha: '2026-01-05', monto: 50, sats: 60000, precio: 83333.33, tipo: 'compra' }, { id: 2, fecha: '2026-01-07', monto: 40, sats: 50000, precio: 80000, tipo: 'compra' },
    { id: 3, fecha: '2026-02-01', monto: 9, sats: 10000, precio: 90000, tipo: 'venta', nota: 'Gasto' },
    { id: 4, fecha: '2026-02-10', monto: 25, sats: 30000, precio: 83333.33, tipo: 'compra', extra: true, nota: 'cayó 20 %', etiquetas: ['bono'], txid: 'ab'.repeat(32) }];
  const items = resumen(mov, 100000, '2026-11-15').items;
  const c1 = comprobante(items, 1, { precio: 100000, hoy: '2026-11-15' }), c2 = comprobante(items, 2, { precio: 100000, hoy: '2026-11-15' }), v3 = comprobante(items, 3, { precio: 100000, hoy: '2026-11-15' }), c4 = comprobante(items, 4, { precio: 100000, hoy: '2026-11-15' });
  eq([c1.numero, c1.total, c1.antes, c1.despues, c1.etapa, c1.primeraDeSemana, c1.sello.numero], [1, 3, 0, 60000, null, true, 1], 'comprobante: la primera compra, de 0 a 60,000 sats, con el sello que nació con ella');
  eq([c2.numero, c2.antes, c2.despues, c2.etapa, c2.primeraDeSemana, c2.sello.numero, c2.q], [2, 60000, 110000, 100000, false, 1, 1], 'comprobante: la segunda cruza 100k y comparte el sello de la semana');
  eq([v3.tipo, v3.numero, v3.total, v3.antes, v3.despues, v3.sello, v3.hoy, v3.etapa, v3.nota, typeof v3.realizada], ['venta', 1, 1, 110000, 100000, null, null, null, 'Gasto', 'number'], 'comprobante: una venta baja la altitud, lleva su ganancia realizada y no tiene sello');
  eq([c4.numero, c4.antes, c4.despues, c4.meta, c4.p, c4.q, c4.extra, c4.nota, c4.etiquetas, c4.txid.length], [3, 100000, 130000, 250000, 0, 0.2, true, 'cayó 20 %', ['bono'], 64], 'comprobante: extra, nota, etiquetas y TXID; del 0 % al 20 % del camino a 250k');
  ok(Math.abs(c4.hoy.valor - 30) < 1e-9 && Math.abs(c4.hoy.variacion - (100000 / 83333.33 - 1) * 100) < 1e-9, 'comprobante: lo que valen hoy esos sats y cuánto cambió el precio desde entonces');
  eq([comprobante(items, 4, { hoy: '2026-11-15' }).hoy, comprobante(items, 99), comprobante(null, 1)], [null, null, null], 'comprobante: sin precio no hay «hoy valen»; sin el movimiento, nada');
}
// ---------------------------------------------------------------- Campamento 19: la familia
{
  // El Diario del domingo: de qué fue la semana y su titular sin cifras (el mismo que manda el servidor: ver la paridad en test_api).
  const c = (id, fecha, sats, tipo = 'compra') => ({ id, fecha, sats, monto: 10, precio: (10 * 1e8) / sats, tipo });
  const una = diario(resumen([c(1, '2025-10-01', 20000), c(2, '2026-11-12', 10000)], null, '2026-11-15'), '2026-11-15');
  eq([una.clase, una.aviso], ['una', 'Un paso más en la montaña'], 'diario: una compra en la semana');
  const varias = diario(resumen([c(1, '2025-10-01', 20000), c(2, '2026-11-10', 10000), c(3, '2026-11-14', 10000)], null, '2026-11-15'), '2026-11-15');
  eq([varias.clase, varias.aviso], ['varias', 'La montaña subió esta semana'], 'diario: varias compras en la semana');
  const etapa = diario(resumen([c(1, '2026-10-01', 90000), c(2, '2026-11-14', 15000)], null, '2026-11-15'), '2026-11-15');
  eq([etapa.clase, etapa.aviso, etapa.titular], ['etapa', 'Llegamos a una nueva etapa', 'Llegamos a 100k sats'], 'diario: una etapa en los últimos 14 días manda');
  const quieta = diario(resumen([c(1, '2026-10-01', 90000)], null, '2026-11-15'), '2026-11-15');
  eq([quieta.clase, quieta.aviso], ['tranquila', 'Semana tranquila en la montaña'], 'diario: una semana sin compras es tranquila');
  ok(Object.values(AVISO_DIARIO).every((t) => !/\d/.test(t)) && Object.keys(AVISO_DIARIO).length === 5, 'diario: el titular del aviso nunca lleva cifras');
  // Escuchar: el Diario en frases para la voz del aparato.
  eq(fechaHablada('2026-11-15'), '15 de noviembre de 2026', 'oír: la fecha se dice entera');
  eq(paraOir('La montaña subió 1,241,769 sats esta semana'), 'La montaña subió 1241769 sats esta semana', 'oír: las cifras sin comas (con voz en español se leerían como decimales)');
  eq(paraOir('Llegamos a 2.5M sats'), 'Llegamos a 2,5 millones de sats', 'oír: «2.5M» se dice «2,5 millones»');
  eq(paraOir('Llegamos a 1M sats'), 'Llegamos a 1 millón de sats', 'oír: «1M» se dice «1 millón»');
  eq(paraOir('SE REGALA vista desde el campamento 100k. Buenas condiciones'), 'Se regala vista desde el campamento 100 mil. Buenas condiciones', 'oír: los avisos en mayúsculas no se deletrean y «100k» es «100 mil»');
  eq(paraOir('15 nov 2026 · edición n.º 52 · 1 BTC y 1,000 BTC'), '15 nov 2026, edición número 52, 1 bitcoin y 1000 bitcoin', 'oír: «·» es una pausa, «n.º» es «número» y «BTC» es «bitcoin»');
  const oido = diarioParaOir(una);
  ok(oido[0] === `El Diario del Libro. Edición del ${fechaHablada(una.fecha)}, número ${una.numero}.` && oido[1] === 'Un paso más: la montaña subió 10000 sats.', `oír: la cabecera y el titular primero (${oido.slice(0, 2).join(' | ')})`);
  ok(oido.includes('Clasificados.') && oido.includes('Pronóstico de la montaña.') && oido.every((f) => /[.!?:]$/.test(f) && !/\d,\d{3}/.test(f)), 'oír: los clasificados y el pronóstico, en frases cortas que terminan en punto');
  ok(oido.indexOf('Hace un año.') > 1 && oido.some((f) => /^Hace un año el libro tenía 20000 sats/.test(f)), 'oír: con un año de historia, también «hace un año»');
  ok(diarioParaOir(una, { montana: 'La Ceiba' })[0].startsWith('El Diario del Libro, desde la montaña La Ceiba. Edición'), 'oír: con nombre, la montaña se nombra en la cabecera');
  eq(diarioParaOir(null), [], 'oír: sin Diario no hay nada que leer');
  // El libro de cumbre: quién firmó y qué invita a hacer la tarjeta.
  const f = (id, hito, quien, creado, mia = false) => ({ id, hito, quien, texto: 'x', creado, editado: null, mia });
  const todas = [f(3, 1e6, 'Papá', 30), f(1, 1e6, 'Ana', 10), f(2, 1e7, 'Ana', 20), f(4, 1e6, 'Daf3r', 40, true), f(5, 1e6, 'Mamá', 50)];
  eq(firmasDe(todas, 1e6).map((x) => x.id), [1, 3, 4, 5], 'cumbre: las firmas de un campamento, en el orden en que se firmaron');
  eq(firmasDe(null, 1e6), [], 'cumbre: sin firmas, ninguna');
  eq([textoFirmantes([]), textoFirmantes([f(1, 1e6, 'Ana', 1)]), textoFirmantes([f(1, 1e6, 'Ana', 1, true)])], ['Nadie ha firmado todavía', 'Firmó Ana', 'Firmaste tú'], 'cumbre: nadie, una persona o tú');
  eq(textoFirmantes(firmasDe(todas, 1e6).slice(0, 2)), 'Firmaron Ana y Papá', 'cumbre: dos personas');
  eq(textoFirmantes(firmasDe(todas, 1e6).slice(0, 3)), 'Firmaron tú, Ana y Papá', 'cumbre: tu firma va primero');
  eq(textoFirmantes(firmasDe(todas, 1e6)), 'Firmaron tú, Ana y 2 más', 'cumbre: con muchas, dos nombres y cuántas más (la tuya nunca se pierde en «más»)');
  eq([accionFirmas([], true), accionFirmas([f(1, 1e6, 'Ana', 1)], true), accionFirmas([f(1, 1e6, 'Ana', 1, true)], true), accionFirmas([f(1, 1e6, 'Ana', 1)], false)],
    ['Deja la primera firma', 'Firma tú también', 'Cambia tu firma', 'Léelo'], 'cumbre: lo que invita a hacer la tarjeta (sin alcanzar, solo leer)');
  // El nombre de la montaña en el certificado de altitud.
  const Rc = resumen([c(1, '2026-01-05', 1_500_000), c(2, '2026-02-05', 300_000)], null, '2026-11-15');
  const sinNombre = datosCertificado(Rc, 'Daf3r', '2026-11-15'), conNombre = datosCertificado(Rc, 'Daf3r', '2026-11-15', { montana: 'La Ceiba' });
  eq([sinNombre.montana, conNombre.montana], [null, 'La Ceiba'], 'certificado: el nombre de la montaña es opcional');
  ok(!/montaña/.test(textoCertificado(sinNombre)) && /^Certificado de altitud de Daf3r, en la montaña «La Ceiba»\. A /.test(textoCertificado(conNombre)), 'certificado: la descripción nombra la montaña');
  const svgSin = certificado(sinNombre), svgCon = certificado(conNombre);
  ok(svgSin.includes('>Se hace constar que</text>') && !svgSin.includes('montaña'), 'certificado: sin nombre, como siempre');
  ok(svgCon.includes('>En la montaña «La Ceiba», se hace constar que</text>') && !svgCon.includes('c-montana'), 'certificado: con un nombre corto, en la primera línea');
  const raro = certificado(datosCertificado(Rc, null, '2026-11-15', { montana: '<b>🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂🙂</b>' }));
  ok(raro.includes('class="c-pre c-montana"') && raro.includes('&lt;b&gt;') && !raro.includes('<b>') && raro.includes('>se hace constar que el</text>'), 'certificado: un nombre que no cabe va en su línea, escapado');
}
// ---------------------------------------------------------------- campamento 20: cada cosa en su sitio
{
  const L = await import('../app/static/lib.js');
  const A = await import('../app/static/arte-historia.js');
  const V = await import('../app/static/arte-viajes.js');
  const c = (id, fecha, sats, extra = false, tipo = 'compra', monto = 25) => ({ id, fecha, sats, monto, precio: (monto * 1e8) / sats, tipo, extra });
  // 13 · cifras largas: la forma corta habla en BTC desde 1 BTC (con comas), y «sats» por debajo
  eq([L.satsCorto(145_948_039_280), L.satsCorto(6_554_000_000), L.satsCorto(250_000_000), L.satsCorto(2_500_000)], ['1,459 BTC', '65.5 BTC', '2.5 BTC', '2.5M sats'], 'cifras: la forma corta es en BTC desde 1 BTC');
  // Voz del lector: los textos de «Tu historia» hablan del libro con `libro`
  const semanal = [];
  for (let k = 0; k < 40; k++) semanal.push(c(k + 1, new Date(Date.UTC(2025, 10, 20) + k * 7 * 864e5).toISOString().slice(0, 10), 20_000 + k * 100, k === 5));
  semanal.push(c(99, '2026-03-03', 5_000, false, 'venta', 5));
  const hoy = '2026-08-30';
  const R = resumen(semanal, 80_000, hoy);
  const yo = historia(R, hoy), lb = historia(R, hoy, { libro: true });
  ok(yo.eventos[0].titulo === 'Tu primera compra' && lb.eventos[0].titulo === 'La primera compra', 'voz: la línea de tiempo, para quien solo mira, habla de la primera compra del libro');
  ok(lb.eventos.every((e) => !/(^|\s)(Tu|tu|Llegaste)\s/.test(`${e.titulo} ${e.detalle}`)) && lb.eventos.some((e) => /^El libro llegó a /.test(e.titulo)), 'voz: sin «tu» ni «llegaste» en la historia del libro');
  const tro = aniosTronco(semanal, hoy), man = semanasManta(semanal, hoy), est = estratosMes(semanal, hoy), pt = partitura(semanal);
  const libros = [textoTronco(tro, true), textoConstelacion(estrellasConstelacion(semanal), true), textoTorre(piedrasTorre(semanal), true), textoManta(man, true), textoEstratos(est, true), textoEstrato(est[0], true), textoAnio(tro[0], true),
    textoPasaporte(sellosSemana(semanal, hoy), true), textoSelloSemana(sellosSemana(semanal, hoy)[0], true), textoPartitura(pt, true), textoAnioPartitura(pt[0], true), textoTronco([], true), textoManta({ celdas: [], anios: [] }, true)];
  const tutea = /(^|[^\p{L}])(tu|tus|tienes|cerraste|compraste)(?![\p{L}])/iu;
  eq(libros.filter((t) => tutea.test(t)), [], 'voz: los textos de los dibujos para quien solo mira no tutean');
  ok(textoTronco(tro) === textoTronco(tro, false) && /^Tu tronco tiene/.test(textoTronco(tro)), 'voz: el dueño lee lo de siempre');
  // 5a · el dibujo de hoy: mismo día, mismo dibujo; rota por día entre los que ya se ven bien
  const listos = L.dibujosListos(semanal, hoy).map((d) => d.vh);
  eq(listos, ['tronco', 'constelacion', 'torre', 'manta', 'estratos', 'partitura'], 'dibujo de hoy: con 40 compras semanales, los seis se ven bien');
  eq(L.objetoDeHoy(semanal, hoy), L.objetoDeHoy(semanal, hoy), 'dibujo de hoy: el mismo todo el día');
  const semana = Array.from({ length: 6 }, (_, k) => L.objetoDeHoy(semanal, L.sumarDias(hoy, k)).vh);
  eq(new Set(semana).size, 6, `dibujo de hoy: en seis días seguidos salen los seis (${semana.join(', ')})`);
  eq(L.dibujosListos([c(1, '2026-08-27', 36_578)], hoy).map((d) => d.vh), [], 'dibujo de hoy: con una compra, ninguno (no sale)');
  eq(L.objetoDeHoy([], hoy), null, 'dibujo de hoy: sin compras, nada');
  eq(L.dibujosListos([c(1, '2026-07-01', 10_000), c(2, '2026-07-08', 10_000), c(3, '2026-08-05', 10_000), c(4, '2026-08-12', 10_000)], hoy).map((d) => d.vh), ['tronco', 'torre', 'manta', 'partitura'], 'dibujo de hoy: con cuatro compras en dos meses, solo los que ya se ven bien (sin constelación ni estratos)');
  ok(L.DIBUJOS.every((d) => /^(El|La|Los) /.test(d.nombre)), 'dibujo de hoy: cada uno con su nombre');
  // 5b · el primer año
  eq([L.primerAnio(semanal, hoy), L.primerAnio(semanal, '2026-11-19'), L.primerAnio(semanal, '2026-11-20'), L.primerAnio([], hoy)], [true, true, false, false], 'primer año: hasta la víspera del primer aniversario');
  const t = L.mesesTronco(semanal, hoy);
  eq(t.meses.map((m) => m.mes), ['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'], 'primer año: una banda por mes, de la primera compra a hoy');
  eq(t.meses.reduce((a, m) => a + m.comprados, 0), semanal.filter((x) => x.tipo === 'compra').reduce((a, x) => a + x.sats, 0), 'primer año: las bandas suman todo lo comprado');
  ok(t.meses.at(-1).completo === false && t.meses.slice(0, -1).every((m) => m.completo), 'primer año: el mes en curso está abierto');
  eq(t.meses[0].saldoFin, satsEn(semanal, '2025-11-30'), 'primer año: el saldo al cerrar cada mes');
  ok(t.fr > 0.75 && t.fr < 0.8 && t.meses[3].ventas.length === 0 && t.meses[4].ventas[0].frac > 0.25 && t.meses[4].ventas[0].frac < 0.4, `primer año: la vuelta es el año del libro (${t.fr.toFixed(2)}); las marcas, en su lugar`);
  ok(/^Tu tronco está en su primer año: una banda por mes \(10\), de noviembre de 2025 a agosto de 2026\./.test(L.textoTroncoPrimer(t)) && /Hay 1 nudo/.test(L.textoTroncoPrimer(t)), 'primer año: lo que dice el tronco');
  eq(L.textoMesTronco(t.meses[0]), 'Noviembre de 2025: 2 compras · +40,100 sats · cerraste con 40,100 sats', 'primer año: un mes del tronco');
  ok(/^Agosto de 2026 \(en curso\): .* · hoy tiene [\d,]+ sats$/.test(L.textoMesTronco(t.meses.at(-1), true)), 'primer año: un mes, para quien solo mira');
  const m = L.mantaPrimerAnio(semanal, hoy);
  eq([m.cols, m.filas, m.total, m.celdas.length, m.futuras], [13, 4, 52, 41, 11], 'primer año: la manta es una pieza de 4 hileras de 13 semanas, lo tejido y lo que falta');
  ok(/^Tu manta está en su primer año: 4 hileras de 13 semanas, 41 ya tejidas \(40 con compra\) y 11 en el telar\./.test(L.textoMantaPrimer(m)), 'primer año: lo que dice la manta');
  // Los dibujos del primer año: piezas tocables con su índice, sin estilos en línea
  const rio=V.viajeRio(t.meses,{sel:2}), camara=V.camaraTiempo([{ fecha:'2025-11-20', alto:.1, dice:'20 nov 2025' },{ fecha:'2026-08-30', alto:.6, dice:'30 ago 2026' }]), svgM = A.mantaPrimer(m, { sel: 3 });
  eq([(rio.match(/class="pieza rv-embarcadero/g) ?? []).length, V.muelles(t.meses,0)], [8, [0, 1]], 'primer año: en pantalla, los muelles del año del mes elegido');
  ok(rio.includes('data-i="2" class="pieza rv-embarcadero sel"') && rio.includes('rv-lumbre') && !rio.includes('data-anio'), 'cada muelle corresponde a su mes y el elegido enciende su farol');
  eq((svgM.match(/class="pieza celda/g) ?? []).length, 41, 'primer año: una celda tocable por semana tejida');
  ok(svgM.includes('ha-telar') && /data-i="3"/.test(svgM) && /class="pieza celda tono-\d( extra)? sel" data-i="3"/.test(svgM), 'primer año: la urdimbre del telar y la semana elegida');
  ok(![rio,camara,svgM].some((s) => / style=/.test(s)), 'primer año: sin estilos en línea (CSP)');
  ok(camara.includes('rv-corte') && camara.includes('foto-gal-viento.webp') && camara.includes('foto-gal-lluvia-luz.webp') && camara.includes('>20 nov 2025<') && camara.includes('>30 ago 2026<'), 'la cámara enseña la misma montaña en las dos fechas, cada una con su estación, su sendero encendido y su rótulo');
  // 9 · un punto por mes
  const mes = L.comprasPorMes([c(1, '2026-01-05', 30_000, false, 'compra', 30), c(2, '2026-01-20', 10_000, false, 'compra', 20), c(3, '2026-01-12', 20_000, false, 'compra', 25), c(4, '2026-02-03', 50_000, false, 'compra', 40)]);
  eq(mes.map((x) => [x.mes, x.n, x.sats, x.monto, x.fecha, x.desde, x.hasta]), [['2026-01', 3, 60_000, 75, '2026-01-12', '2026-01-05', '2026-01-20'], ['2026-02', 1, 50_000, 40, '2026-02-03', '2026-02-03', '2026-02-03']], 'un punto por mes: junta las compras de cada mes (la fecha, la de la compra del medio)');
  eq(Math.round(mes[0].precio), 125_000, 'un punto por mes: al precio que se pagó en promedio (dólares entre sats)');
  ok(mes[0].grupo && mes[0].id === 'm-2026-01' && mes[0].nombre === 'enero de 2026' && !mes[0].extra, 'un punto por mes: se sabe que es un mes y cuál');
  eq(L.UMBRAL_POR_MES, 150, 'un punto por mes: desde más de 150 compras a la vista');
}

// ---------------------------------------------------------------- Campamento 21B · la tele de la sala
{
  const L = await import('../app/static/lib.js');
  // El reloj: la hora de El Salvador (UTC−6, sin horario de verano) y cómo se dice aquí, de 12 horas
  eq(L.horaSV(Date.UTC(2026, 10, 17, 2, 5, 9)), { h: 20, m: 5, s: 9 }, 'reloj: las 02:05 UTC son las 20:05 en El Salvador');
  eq(L.horaSV(Date.UTC(2026, 10, 17, 6, 0, 0)), { h: 0, m: 0, s: 0 }, 'reloj: medianoche de El Salvador');
  eq(L.horaSV(Date.UTC(2026, 6, 1, 5, 59, 59)), { h: 23, m: 59, s: 59 }, 'reloj: sin horario de verano (julio igual que noviembre)');
  eq([L.textoReloj(0, 30), L.textoReloj(9, 5), L.textoReloj(12, 0), L.textoReloj(13, 7), L.textoReloj(23, 59)].map((t) => `${t.hora} ${t.sufijo}`),
    ['12:30 a. m.', '9:05 a. m.', '12:00 p. m.', '1:07 p. m.', '11:59 p. m.'], 'reloj: de 12 horas, con a. m. y p. m. (el mediodía es p. m., la medianoche 12 a. m.)');
  // La tele duerme de 23:00 a 5:00: los bordes
  eq([22.99, 23, 23.5, 0, 4.99, 5, 12].map((h) => L.teleDuerme(h)), [false, true, true, true, true, false, false], 'duerme: de 23:00 (incluida) a 5:00 (despierta)');
  ok(!L.teleDuerme(23.5, false) && !L.teleDuerme(2, false), 'duerme: no, si el dispositivo lo apagó');
  // El reloj dormido se corre unos píxeles cada 5 minutos
  const c0 = L.corrimientoReloj(23 * 60), c1 = L.corrimientoReloj(23 * 60 + 4), c2 = L.corrimientoReloj(23 * 60 + 5);
  eq(c0, c1, 'corrimiento: dentro de los mismos 5 minutos no se mueve');
  const paso = Math.hypot(c2.x - c0.x, c2.y - c0.y);
  ok(paso > 0 && paso <= 10, `corrimiento: cada 5 minutos se corre unos píxeles (${paso.toFixed(1)})`);
  const todos = Array.from({ length: 288 }, (_, k) => L.corrimientoReloj(k * 5));
  ok(todos.every((p) => Math.abs(p.x) <= 36 && Math.abs(p.y) <= 22) && new Set(todos.map((p) => `${p.x},${p.y}`)).size > 60, 'corrimiento: recorre un rectángulo de ±36 × ±22 px sin quedarse en pocos sitios');
  ok(todos.every((p, i) => i === 0 || Math.hypot(p.x - todos[i - 1].x, p.y - todos[i - 1].y) <= 10), 'corrimiento: nunca salta más de 10 px de una vez');
  // El marco: cada 10 minutos (a las :05, :15…), 40 s, rota de forma determinista entre los dibujos listos
  const lis = [{ vh: 'tronco' }, { vh: 'torre' }, { vh: 'manta' }];
  const a = (hh, mm, ss) => Date.UTC(2026, 10, 17, hh + 6, mm, ss); // hora de El Salvador
  ok(!L.marcoTele(a(20, 4, 59), lis).visible && L.marcoTele(a(20, 5, 0), lis).visible && L.marcoTele(a(20, 5, 39), lis).visible && !L.marcoTele(a(20, 5, 40), lis).visible, 'marco: de :05:00 a :05:40');
  ok(L.marcoTele(a(20, 15, 10), lis).visible && !L.marcoTele(a(20, 10, 0), lis).visible && !L.marcoTele(a(18, 0, 10), lis).visible, 'marco: cada 10 minutos; nunca a las 18:00 (el atardecer)');
  eq(L.marcoTele(a(20, 5, 1), lis).dibujo, L.marcoTele(a(20, 5, 30), lis).dibujo, 'marco: el mismo dibujo toda la vuelta');
  eq([5, 15, 25, 35].map((mm) => L.marcoTele(a(20, mm, 1), lis).dibujo.vh).length, 4, 'marco: una vuelta por cada 10 minutos');
  const seq = [5, 15, 25, 35].map((mm) => lis.indexOf(L.marcoTele(a(20, mm, 1), lis).dibujo));
  ok(seq.every((x, i) => i === 0 || x === (seq[i - 1] + 1) % 3), `marco: en la vuelta siguiente, el dibujo siguiente (${seq})`);
  eq(L.marcoTele(a(20, 5, 10), lis).faltaMs, 30_000, 'marco: cuánto le queda');
  eq(L.marcoTele(a(20, 5, 10), []), null, 'marco: sin dibujos listos no hay marco');
  // (Campamento D) La deriva contra el quemado: hasta 12 px, cambia a mitad del marco (:05:20) y recorre los nueve sitios en 90 minutos
  eq(L.derivaTele(a(20, 5, 19)), L.derivaTele(a(20, 0, 0)), 'deriva: no cambia antes de las :05:20');
  ok(L.marcoTele(a(20, 5, 20), lis).visible && String(L.derivaTele(a(20, 5, 20))) !== String(L.derivaTele(a(20, 5, 19))), 'deriva: cambia a las :05:20, con el marco a la vista');
  eq(L.derivaTele(a(20, 5, 20)), L.derivaTele(a(20, 15, 19)), 'deriva: se queda diez minutos');
  // (802) Con el valle en 3D nada lo tapa: pasa por los mismos sitios sin que se note, menos de un quinto de píxel cada cinco segundos.
  for (let t = a(20, 0, 0), va = L.derivaSeguida(t); t < a(20, 0, 0) + 5400e3; t += 5e3) { const q = L.derivaSeguida(t); if (!q.every((x, i) => Math.abs(x - va[i]) <= 0.31 && Math.abs(x) <= 12)) { ok(false, `deriva seguida: brinca de ${va} a ${q}`); break; } va = q; }
  eq(L.derivaSeguida(a(20, 5, 20)), L.derivaTele(a(20, 5, 20)), 'deriva seguida: pasa por el mismo sitio');
  const sitiosD = new Set(Array.from({ length: 9 }, (_, k) => String(L.derivaTele(a(20, 5, 30) + k * 600e3))));
  ok(sitiosD.size === 9 && L.DERIVA_TELE.every(([x, y]) => Math.abs(x) <= 12 && y >= 0 && y <= 12), 'deriva: nueve sitios distintos, hasta 12 px a los lados y hacia abajo (nunca hacia arriba)');
  // Lo que enseña la tele: dormir gana; una fiesta o el atardecer ganan al marco
  const m = (o) => L.modoTele({ ahoraMs: a(20, 5, 10), hora: 20.08, listos: lis, ...o }).modo;
  eq([m({}), m({ fiesta: true }), m({ ritual: true }), m({ hora: 23.5, ahoraMs: a(23, 30, 0) }), m({ hora: 23.5, ahoraMs: a(23, 30, 0), duerme: false }), m({ hora: 23.5, ahoraMs: a(23, 30, 0), despiertaHasta: a(23, 31, 0) })],
    ['marco', 'escena', 'escena', 'duerme', 'escena', 'escena'], 'modo de la tele: marco, la fiesta gana, el atardecer gana, duerme, no duerme si se apagó o si alguien la despertó un rato');
}

// ---------------------------------------------------------------- campamento 24: medir este aparato (idea 44)
{
  const L = await import('../app/static/lib.js');
  // La prueba: baja y vuelve, suave en los extremos, siempre igual
  const D = 2532, T = L.PRUEBA_MS;
  eq([L.desplazamientoPrueba(0, T, D), L.desplazamientoPrueba(T / 2, T, D), L.desplazamientoPrueba(T, T, D), L.desplazamientoPrueba(T + 50, T, D), L.desplazamientoPrueba(-5, T, D)], [0, D, 0, 0, 0],
    'desplazamiento: arriba al empezar, abajo del todo a la mitad, arriba al acabar (y fuera de la prueba, arriba)');
  ok(L.desplazamientoPrueba(T / 4, T, D) === Math.round(D / 2) && L.desplazamientoPrueba(T / 8, T, D) < D / 4, 'desplazamiento: arranca despacio (a un octavo del tiempo va por menos de un cuarto)');
  eq(L.desplazamientoPrueba(T / 3, T, 0), 0, 'desplazamiento: sin página que bajar, no se mueve');
  eq([L.desplazamientoPrueba(T * 0.3, T, D), L.desplazamientoPrueba(T * 0.7, T, D)], [L.desplazamientoPrueba(T * 0.3, T, D), L.desplazamientoPrueba(T * 0.3, T, D)], 'desplazamiento: la vuelta es el espejo de la ida');
  // Intervalos a partir de instantes (en un arreglo preasignado, con `n`) y elegidos con `incluir`
  const t = new Float64Array(16);
  [0, 16, 33, 50, 100, 116].forEach((x, i) => { t[i] = x; });
  eq(L.intervalosDe(t, 6), [16, 17, 17, 50, 16], 'intervalos: solo los `n` primeros instantes');
  eq(L.intervalosDe(t, 6, (i) => i >= 4), [50, 16], 'intervalos: `incluir` elige por el índice del fotograma que cierra');
  eq(L.mapaPausas([51,52,53,54,50,Infinity,NaN,0], new Int32Array([0,5,10,20,9,70,5,30,2,4]), 10),
    {valle:1,salida:1,fuera:1,entrada:1}, '197 · una pausa por tramo, umbral estricto y borde fuera');
  eq(L.mapaPausas([100,160], [0,0,0], 100), {valle:2,salida:0,fuera:0,entrada:0}, '197 · página corta');
  eq(L.mapaPausas([], [], 0), {valle:0,salida:0,fuera:0,entrada:0}, '197 · sin muestras');
  // La pantalla en reposo: la mediana, que un tirón suelto no mueve
  eq(L.hzReposo([16.7, 16.6, 16.7, 16.7, 120, 16.6, 16.7]), 60, 'hz en reposo: 60 aunque haya un tirón');
  for (const hz of [30,60,120,240]) {
    const ref = L.referenciaDeRitmo(Array(48).fill(1000/hz), [1000/hz,50,51,82]);
    eq([ref.hz,ref.probable,ref.pausas],[hz,true,2], '131 · cadencia y pausas absolutas a ' + hz + ' Hz');
  }
  const irregular = L.referenciaDeRitmo(Array.from({length:40},(_,i)=>i%2 ? 16 : 49),[51,55,19]);
  eq([irregular.probable,irregular.pausas],[false,2],'131 · una referencia irregular no oculta las pausas');
  eq(L.referenciaDeRitmo([15,15],[5]).hz,null,'131 · no inferir el panel con dos muestras');
  eq(L.hzReposo(Array(30).fill(8.33)), 120, 'hz en reposo: 120 (ProMotion o un monitor rápido)');
  eq(L.hzReposo(Array(30).fill(33.3)), 30, 'hz en reposo: 30 (ahorro de batería del iPhone)');
  eq(L.hzReposo([16.7, 16.7]), null, 'hz en reposo: null con muy pocos fotogramas');
  // El resumen de los fotogramas
  const fluido = L.resumenFotogramas(Array(420).fill(1000 / 60));
  eq([fluido.fps, fluido.peor, fluido.p5, fluido.tirones, fluido.fotogramas, fluido.duracion], [60, 60, 60, 0, 421, 7000], 'resumen: 60 fps parejos, sin tirones');
  const rapido = L.resumenFotogramas(Array(232 * 7).fill(1000 / 232), { intervalo: 1000 / 240 });
  eq([rapido.fps, rapido.peor, rapido.tirones], [232, 232, 0], 'un recorrido rápido conserva los fps por encima de 120');
  const con = Array(420).fill(1000 / 60);
  for (const i of [50, 51, 52, 53, 54, 55]) con[i] = 100; // un tropiezo: seis fotogramas de 100 ms seguidos
  const r = L.resumenFotogramas(con);
  ok(r.fps < 60 && r.fps > 50, `resumen: la media baja con el tropiezo (${r.fps})`);
  ok(r.peor < 15, `resumen: el medio segundo más lento lo cuenta (${r.peor} fps)`);
  eq(r.tirones, 6, 'resumen: seis tirones (cada intervalo de más de 1.5 veces el de reposo)');
  ok(Math.abs(r.p5 - 60) < 0.1, `resumen: el 5 % más lento no se mueve por solo 6 de 420 (${r.p5})`);
  eq(L.resumenFotogramas(con, { intervalo: 1000 / 120 }).tirones, 420, 'resumen: a 120 Hz en reposo, 60 fps es perder un fotograma de cada dos');
  eq(L.resumenFotogramas([16.7]), null, 'resumen: null con menos de dos intervalos');
  eq(L.resumenFotogramas([10, 10, 10]).peor, L.resumenFotogramas([10, 10, 10]).fps, 'resumen: una prueba más corta que la ventana: el peor momento es la media');
  // El veredicto (la regla del dueño, con la cifra redondeada que se enseña)
  const ver = (fps, fps_escena = null, hz = 60) => L.veredictoFps({ fps, fps_escena, hz });
  eq([ver(60, 59, 59).fps, ver(232, 234, 240).fps], [59, 232], 'el valor principal es el menor de recorrido y montaña');
  eq([ver(60).estado, ver(55).estado, ver(54.6).estado, ver(54.4).estado, ver(50).estado, ver(49.6).estado, ver(49.4).estado],
    ['fluido', 'fluido', 'fluido', 'revisar', 'revisar', 'revisar', 'lento'], 'veredicto: desde 55 fluido, de 50 a 55 revisar, bajo 50 lento (redondeado)');
  eq([ver(59, 37).estado, ver(59, 37).fps, ver(52, 58).fps], ['lento', 37, 52], 'veredicto: cuenta lo peor de toda la prueba y del rato con la montaña a la vista');
  eq([ver(30, 30, 30).estado, ver(30, 30, 30).limitada, ver(58, 58, 60).limitada], ['revisar', true, false], 'veredicto: una pantalla limitada a 30 en reposo no dice «lento» (no se puede juzgar)');
  eq([ver(120, 118, 120).estado, ver(56, 56, 120).estado], ['fluido', 'fluido'], 'veredicto: en fotogramas por segundo de verdad (a 120 Hz, 56 sigue siendo fluido para el ojo)');
  eq([L.PALABRA_FPS.fluido, L.PALABRA_FPS.revisar, L.PALABRA_FPS.lento, L.ESTADO_FPS.lento], ['Fluido', 'Revisar', 'Lento', 'mal'], 'palabras y estados del veredicto');
  ok(/\/medir\?sin=pausa/.test(L.REGLA_LENTO) && !/compr/i.test(L.REGLA_LENTO), 'la regla de un «Lento» dice qué se revisaría y no recomienda comprar nada');
}
// ---------------------------------------------------------------- Campamento 22 · el valle vivo
{
  // El calendario del valle vive en cielo.js (script clásico): se carga con un `document` de mentira, como arriba.
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  // El titular y la frase leída se refieren al mismo acontecimiento.
  const diasConError = [];
  for (let i = 0; i < 1461; i++) {
    const fecha = new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10);
    const aviso = C.avisoValle(fecha);
    const frase = C.fraseDelFoco(fecha) ?? C.fraseDelCielo(fecha);
    if ((aviso?.texto ?? null) !== frase || (aviso && (!aviso.titular || aviso.titular.length > 15))) diasConError.push(fecha);
  }
  eq(diasConError, [], 'calendario de 2025 a 2028 con titular breve y frase completa');
  eq(['2026-04-30', '2026-05-01', '2026-06-30', '2026-07-01', '2026-08-14', '2026-08-15', '2026-10-31', '2026-11-01', '2026-11-30', '2026-12-01', '2027-02-10'].map(C.milpa),
    ['rastrojo', 'siembra', 'siembra', 'jilote', 'jilote', 'doblada', 'doblada', 'tapisca', 'tapisca', 'rastrojo', 'rastrojo'], 'valle: la milpa se siembra el 1 de mayo, jilotea en julio, se dobla el 15 de agosto, se tapisca en noviembre y queda el rastrojo');
  eq(['2026-11-30', '2026-12-01', '2026-12-24', '2027-01-06', '2027-01-07'].map(C.navidad), [false, true, true, true, false], 'valle: Navidad del 1 de diciembre al 6 de enero');
  eq(['2026-09-30', '2026-10-01', '2026-11-30', '2026-12-01'].map(C.piscuchas), [false, true, true, false], 'valle: piscuchas en octubre y noviembre');
  eq([4.9, 5, 6.9, 7, 17.9, 18, 19.9, 20].map(C.fogon), [false, true, true, false, false, true, true, false], 'valle: humo del fogón a las 5–7 y 18–20');
  eq([C.cohetes('2026-12-24', 23.8), C.cohetes('2026-12-24', 23.9), C.cohetes('2026-12-25', 0.2), C.cohetes('2026-12-25', 0.6), C.cohetes('2026-12-23', 23.9)], [false, true, true, false, false], 'valle: cohetes también en Nochebuena (24 dic 23:50 a 0:30)');
  eq([C.lunaLlena(0.5), C.lunaLlena(0.45), C.lunaLlena(0.44), C.lunaLlena(0.25), C.lunaLlena(0)], [true, true, false, false, false], 'valle: luna llena con el 97 % iluminado o más');
  // Con `libro.dia`, la luna es la de ese día (y la marca de luna llena la sigue): el 24 dic 2026 es luna llena; el 17 nov, cuarto creciente.
  almacen['libro.dia'] = '2026-12-24'; almacen['libro.hora'] = '23.95'; C.aplicar();
  ok(Math.abs(C.faseLunar() - 0.5) < 0.05 && raiz.atributos.has('data-luna-llena') && raiz.atributos.has('data-navidad') && raiz.atributos.has('data-cohetes') && raiz.dataset.milpa === 'rastrojo', `valle: Nochebuena de 2026 con luna llena (fase ${C.faseLunar().toFixed(3)}), Navidad y cohetes`);
  almacen['libro.dia'] = '2026-11-17'; almacen['libro.hora'] = '18.5'; C.aplicar();
  ok(Math.abs(C.faseLunar() - 0.25) < 0.04 && !raiz.atributos.has('data-luna-llena') && raiz.atributos.has('data-piscuchas') && raiz.atributos.has('data-fogon') && !raiz.atributos.has('data-navidad') && raiz.dataset.milpa === 'tapisca', 'valle: un 17 de noviembre a las 18:30, piscuchas, fogón y tapisca, sin luna llena');
  delete almacen['libro.dia']; delete almacen['libro.hora'];
  ok(Math.abs(C.faseLunar(new Date('2026-12-24T06:00:00Z')) - 0.5) < 0.01, 'valle: la fase de un instante dado no depende de `libro.dia`');

  const L = await import('../app/static/lib.js');
  const c = (fecha, tipo = 'compra') => ({ fecha, tipo, sats: 1000, monto: 1 });
  eq([L.primeraCompra([]), L.primeraCompra([c('2025-11-20'), c('2025-10-01', 'venta'), c('2026-01-02')])], [null, '2025-11-20'], 'valle: la primera compra (las ventas no cuentan)');
  eq([L.mesesDelLibro([], '2026-11-17'), L.mesesDelLibro([c('2026-11-02')], '2026-11-17'), L.mesesDelLibro([c('2025-11-20')], '2026-11-17'), L.mesesDelLibro([c('2020-01-31')], '2026-11-17')], [0, 1, 13, 83], 'valle: meses de calendario del libro, el primero y el de hoy incluidos');
  eq([0, 1, 6, 13, 60, 83].map(L.lucesDelValle), [6, 6, 6, 13, 60, 60], 'valle: una luz por mes, mínimo seis y tope sesenta');
  eq([L.aniosDelLibro([], '2026-11-17'), Math.round(L.aniosDelLibro([c('2021-11-17')], '2026-11-17') * 100) / 100], [0, 5], 'valle: años del libro desde la primera compra');
  eq([0, 0.5, 1, 1.9, 2, 4.9, 5, 12].map((a) => L.arbolDelPrimerDia(a).etapa), ['retono', 'retono', 'joven', 'joven', 'arbol', 'arbol', 'grande', 'grande'], 'valle: el árbol del primer día crece con los años (retoño, joven, árbol, grande)');
  const tams = [0, 1, 2, 3, 5, 9].map((a) => L.arbolDelPrimerDia(a).tam);
  ok(tams.every((t, i) => t >= 0.3 && t <= 1 && (!i || t >= tams[i - 1])) && tams[5] === 1, `valle: su tamaño crece sin pasarse (${tams.map((t) => t.toFixed(2)).join(', ')})`);
  eq([L.inicialesGrabadas('ADM'), L.inicialesGrabadas(''), L.fechaGrabada('2025-11-20'), L.fechaGrabada('2026-01-03'), L.fechaGrabada('x')], ['A · D · M', '', '20 · XI · 2025', '3 · I · 2026', ''], 'valle: lo que se graba en la roca');
  eq([L.ventanasEncendidas(2, 4), L.ventanasEncendidas(9, 4), L.ventanasEncendidas(0, 6), L.piscuchasDelValle(3), L.piscuchasDelValle(11)], [2, 4, 0, 3, 6], 'valle: una ventana y una piscucha por persona, hasta las que caben');
  const tv = L.textoValle({ luces: 13, arbol: { fecha: '2025-11-20', etapa: 'joven' } });
  ok(/pueblo con su iglesia/.test(tv) && /13 luces, una por mes del libro/.test(tv) && /conacaste joven, sembrado el 20 nov 2025/.test(tv) && !/\btu\b|\btus\b/i.test(tv), `valle: la frase del valle, sin tutear (${tv})`);

  // El arte del valle: funciones puras, sin estilos en línea, con sus clases propias (prefijo v-) y pocos nodos.
  const A = await import('../app/static/arte-valle.js');
  eq([A.formaValle(390, 760), A.formaValle(844, 318), A.formaValle(768, 930), A.formaValle(1440, 900)], ['tel', 'acostado', 'tab', 'esc'], 'valle: el tamaño de la escena');
  const izq = [[-23, 752], [40, 640], [95, 550], [150, 470], [200, 400], [242, 327]];
  const cresta = [[0, 560], [60, 548], [120, 566], [200, 552], [300, 570], [400, 556]];
  const sv = A.sitiosValle({ W: 390, H: 760, techo: 270, izq, der: [[242, 327], [300, 420], [360, 560], [420, 700]], cresta, bx: 55, by: 714, pts: [[55, 714], [232, 638], [120, 560], [242, 327]], lago: { cx: 335, cy: 665, rx: 62, ry: 12 }, personas: 3, meses: 13, anios: 1.2, primera: '2025-09-01' });
  const xIzq = (y) => { const s = [...izq].sort((a, b) => a[1] - b[1]); for (let i = 1; i < s.length; i++) if (y <= s[i][1]) return s[i - 1][0] + ((s[i][0] - s[i - 1][0]) * (y - s[i - 1][1])) / (s[i][1] - s[i - 1][1]); return s.at(-1)[0]; };
  ok(sv.canton.n === 2 && sv.canton.caja[2] <= xIzq(sv.canton.y) && sv.canton.caja[0] >= 0 && sv.canton.y > 270, `valle: en el teléfono, la loma lejana (antes el cantón) a la izquierda de la montaña, por debajo del saldo (${sv.canton.caja.map(Math.round)})`);
  const xDer = (y) => { const s = [[242, 327], [300, 420], [360, 560], [420, 700]]; for (let i = 1; i < s.length; i++) if (y <= s[i][1]) return s[i - 1][0] + ((s[i][0] - s[i - 1][0]) * (y - s[i - 1][1])) / (s[i][1] - s[i - 1][1]); return s.at(-1)[0]; };
  ok(sv.luces.length === 13 && sv.luces.every(([x, y]) => (x < xIzq(y) || x > xDer(y)) && y > 270), `valle: las 13 luces caen fuera de la montaña y por debajo del saldo (${sv.luces.length})`);
  ok(sv.luces.filter((l) => l[2] === 1).every(([, y]) => y > sv.canton.y - 4), 'valle: las luces del valle de cerca van sobre la loma (se dibujan con ella: no quedan tapadas)');
  ok(sv.piscuchas.length === 3 && sv.piscuchas.every(({ x, y }) => x < xIzq(y) && y > 270 + 20), 'valle: tres piscuchas a la izquierda de la montaña, por debajo del saldo');
  ok(sv.arbol && sv.arbol.x + sv.arbol.ra * 0.62 < 55 && sv.camino.fin[0] < 55, 'valle: el árbol del primer día y el camino real quedan del lado de la salida contrario al sendero');
  const piezas = [A.canton({ ...sv.canton, H: 760 }), A.milpa(sv.milpa), A.caminoReal(sv.camino), A.arbolPrimerDia({ ...sv.arbol, ...L.arbolDelPrimerDia(1.2) }), A.lucesValle(sv.luces), A.piscuchas(sv.piscuchas), A.tule({ cx: 335, cy: 665, rx: 62, ry: 12, k: 1 }), A.vidaLago({ cx: 335, cy: 665, rx: 62, ry: 12, k: 1 }), A.grabadoLuna({ x: 300, y: 600, k: 1, iniciales: 'A · D', fecha: '20 · XI · 2025' })];
  const svg = piezas.join('');
  const nodos = (svg.match(/<(?!\/)[a-zA-Z]/g) || []).length;
  ok(!/style=|<script|on[a-z]+=/i.test(svg) && (svg.match(/class="([^"]+)"/g) || []).every((x) => /class="(efecto-ambiente |copa|v-|lago-)/.test(x)), 'valle: SVG sin estilos ni scripts en línea, con clases propias (v-…)');
  ok(nodos <= 150, `valle: las piezas de arte-valle del teléfono caben en 150 nodos (${nodos}; el pueblo, en el campamento 22C)`);
  eq((A.canton({ ...sv.canton, H: 760 }).match(/<path/g) || []).length, 4, 'valle: la loma lejana son cuatro trazos (sin casas: bajaron al pueblo)');
  ok(['siembra', 'jilote', 'doblada', 'tapisca', 'rastrojo'].every((e) => A.milpa(sv.milpa).includes(`v-mp-${e}`)), 'valle: la milpa trae sus cinco etapas (el CSS enseña la del día)');
  ok(/&lt;b&gt;/.test(A.grabadoLuna({ x: 1, y: 1, k: 1, iniciales: '<b>', fecha: '' })), 'valle: lo grabado se escapa');
  eq(A.piscuchas([]).includes('v-pis-a'), false, 'valle: sin personas no hay piscuchas');
  const lad = A.sitiosLadera({ W: 390, sx: 242, sy: 327, der: [[300, 420], [360, 560], [420, 700]], nv: 57, pts: [[55, 714], [232, 638], [120, 560], [242, 327]], lago: { cx: 335, cy: 665, rx: 62, ry: 12 }, cajas: [], grabado: true, k: 1 });
  ok(lad.quebrada && lad.quebrada.pts.at(-1)[1] < 665 && Math.abs(lad.quebrada.pts.at(-1)[0] - 335) < 62, 'valle: la quebrada acaba en el lago');
  const agua = lad.quebrada;
  eq(agua.saltos.length, 2, 'cuenca: dos caídas donde hay altura y roca a ambos lados');
  ok(agua.pts.every(([, y], i, pts) => !i || pts[i - 1][1] < y), 'cuenca: el curso siempre desciende');
  ok(agua.saltos.every(({ x, y, h }) => agua.pts.some(([u, v]) => u === x && v === y + h)), 'cuenca: cada cascada termina en el propio arroyo');
  const paso = A.pasoDelAgua(agua, 600, { cy: 665 });
  ok(paso.includes('paso-tablas') && !/NaN|undefined|style=/.test(paso), 'cuenca: hay un puente cuando el agua cruza los cultivos');
  eq(A.pasoDelAgua(agua, 660, { cy: 665 }), '', 'cuenca: en un llano estrecho no se duplica el río');
  ok(!A.sitiosLadera({ W: 390, sx: 242, sy: 327, der: [[300, 420]], nv: 57, pts: [], lago: { cx: 335, cy: 665, rx: 62, ry: 12 }, grabado: false }).roca, 'valle: sin pedirlo (la entrada), no hay grabado');
}
// 80 · El cuaderno emplea la misma figura de la visita al pie del valle.
{
  const dia = Array.from({ length: 24 }, (_, h) => faunaAhora(h + .75, false, ''));
  eq([...new Set(dia)].sort(), Object.keys(especies).sort(), '80 · las quince especies pasan por el claro en un día sin lluvia');
  eq([5, 11, 12, 16, 21].map((h) => dia[h]), ['gallina', 'perro', 'gato', 'conejo', 'buho'], '80 · horarios de granja, patio y bosque');
  eq([14,15,16,17].map((h) => faunaAhora(h,true,'')), ['rana','rana','rana','rana'], '80 · con la lluvia aparecen ranas');
  ok(['ss-silencio','d-velitas','nb-doce','f31-doce'].every((turno) => !faunaAhora(15, false, turno)), '80 · se respetan el silencio y las fiestas de medianoche');
  for (const id of Object.keys(especies)) {
    ok(figuraFauna(id) && !/NaN|undefined|style=|<script|on[a-z]+=/i.test(paraje(id)), `80 · figura de ${id} completa y sin código`);
  }
  eq(figuraFauna('__proto__'), '', '80 · el catálogo solo acepta especies propias');
}
// ---------------------------------------------------------------- Campamento 22B · el valle vivo, parte 2
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), estilo: {}, toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty(k, v) { raiz.estilo[k] = v; } } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  // 82 · Un dato del nodo se fecha en El Salvador, nunca por la proyección.
  const ts = Date.parse('2026-05-22T06:00:00Z') / 1000;
  const red = { configurado: true, estado: 'al-dia', ahora: ts + 15, bloque: { altura: 1050001 },
    halving: { altura: 1260000, ts }, hoy: [{ tipo: 'halving', altura: 1050000, ts }] };
  const calendario = (r, y = 2026) => diasDelValle(y, C.pascua(y),
    [{ fecha: '2023-01-01', tipo: 'venta' }, { fecha: '2024-05-22' }], [{ cumple: '05-22' }, { cumple: '05-22' }], r);
  const dias82 = calendario(red);
  eq(dias82.length, 15, '82 · doce fiestas, cumpleaños compartido, aniversario y halving');
  eq(new Set(dias82.map((e) => e.id)).size, 15, '82 · quince ilustraciones');
  const elDia = (h, ds = dias82) => celebracionesDe(ds, h).map((e) => e.id);
  eq(elDia('2026-05-22'), ['pizza', 'cumple', 'libro', 'halving'], '82 · se ven las cuatro coincidencias');
  eq(elDia('2026-02-14'), ['amistad', 'flor'], '82 · la amistad en plena floración');
  eq(elDia('2026-04-03'), ['santa'], '82 · la Semana Santa llega al Viernes Santo');
  eq(elDia('2027-03-21', calendario(null, 2027)), ['santa'], '82 · Domingo de Ramos en otra fecha');
  eq(elDia('2026-05-21', calendario({ ...red, hoy: [{ ...red.hoy[0], ts: ts - 1 }] })), ['halving'], '82 · un segundo antes de la medianoche salvadoreña');
  for (const r of [{ ...red, hoy: [] }, { ...red, estado: 'sin-conexion' }, { ...red, bloque: { altura: 1049999 } },
    { ...red, hoy: [{ ...red.hoy[0], altura: 1049999 }] }, { ...red, hoy: [{ ...red.hoy[0], ts: ts + 60 }] }]) {
    ok(!calendario(r).some((e) => e.id === 'halving'), '82 · sin bloque confirmado, no se celebra una predicción');
  }
  const millon = {tipo:'millon', altura:1_000_000, ts};
  const llegada = {...red,hoy:[millon,millon],bloque:{altura:1_000_002}};
  eq(elDia('2026-05-22',calendario(llegada)),['pizza','cumple','libro','millon'],'229 · una sola entrada del millón entre otras fiestas');
  eq(elDia('2026-05-21',calendario({...llegada,hoy:[{...millon,ts:ts-1}]})),['millon'],'229 · el globo se fecha en El Salvador');
  for (const mala of [{estado:'cargando'},{estado:'sin-conexion'},{bloque:{altura:999999}},
    {hoy:[{...millon,altura:1_000_001}]},{hoy:[{...millon,ts:ts+16}]},{hoy:[],millon}]) {
    const sinConfirmar = {...llegada,...mala};
    ok(!calendario(sinConfirmar).some(e=>e.id==='millon'),'229 · una proyección nunca enciende la plaza');
    eq(L69.redPorVer(sinConfirmar,'',12),null,'229 · la montaña espera al mismo bloque que la plaza');
    ok(!L69.farolDeLaRed(sinConfirmar,'red#1000000'),'229 · una marca guardada no enciende por sí sola el farol de la red');
  }
  const conHora = segundos => ({...llegada,hoy:[{...millon,ts:ts+segundos}]});
  eq(L69.hitosDeRed(llegada),[millon],'229 · deduplicar sin repetir el anuncio');
  eq(L69.hitosDeRed(conHora(-6*3600-1)),[],'229 · a las 17:59:59 de ayer el recuerdo ya caducó');
  eq(L69.hitosDeRed(conHora(-6*3600)).length,1,'229 · a las seis en punto se conserva el recuerdo de anoche');
  eq(L69.hitosDeRed({...llegada,hoy:[{...millon,ts:ts+16},millon]}),[millon],'229 · la copia adelantada no tapa a la confirmada');
  eq(L69.hitosDeRed({...llegada,hoy:[{...millon,tipo:'mil'}]}),[],'229 · la altura debe corresponder al hito');
  const leap = diasDelValle(2026, C.pascua(2026), [{ fecha: '2024-02-29' }], [{ cumple: '02-29' }]);
  eq(elDia('2026-02-28', leap), ['cumple', 'libro', 'flor'], '82 · cumpleaños y primera compra del 29 de febrero');
  eq(diasDelValle(2026, C.pascua(2026)).length, 12, '82 · sin libro ni datos personales, las fechas de todos');
  // 81 · Cada cuarto de hora de un año salvadoreño sin red ni ubicación.
  const climas = new Set(), suelos = new Set(), arcos = new Set(), ocasos = new Set();
  let desajustes = 0;
  for (let i = 0; i < 365; i++) {
    const f = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    for (let q = 0; q < 96; q++) {
      const h = q / 4, t = C.tiempo(f, h);
      climas.add(t.estado);
      suelos.add(t.suelo);
      arcos.add(t.arcos);
      ocasos.add(t.ocaso);
      if (['llovizna', 'lluvia', 'aguacero'].includes(t.estado) !== (h >= 14 && h < 17.75 && C.llueveLaTarde(f))
        || (C.canicula(f) && (t.arcos || t.suelo === 'saltos'))
        || (t.arcos && (h < 17.75 || h >= 18.5 || !C.llueveLaTarde(f)))
        || ((h < 5 || h >= 19) && t.estado !== 'despejado')) desajustes++;
    }
  }
  eq(desajustes, 0, '81 · 35.040 instantes respetan las tardes, la canícula y la noche');
  eq([...climas].sort(), ['aguacero', 'despejado', 'escampa', 'frente', 'llovizna', 'lluvia', 'nubes'], '81 · los siete estados del cielo');
  eq([...suelos].sort(), ['', 'charcos', 'polvo', 'rocio', 'saltos'], '81 · cambios al pie de la montaña');
  eq([...arcos].sort(), [0,1,2], '81 · arco simple y doble');
  eq(ocasos.size, 3, '81 · tres ocasos sin azar por cuadro');
  eq(C.tiempo('2026-07-31', 15, 'aguacero').estado, 'aguacero', '81 · la elección explícita prevalece sobre la estación');
  eq(C.tiempo('2026-07-31', 15).estado, 'despejado', '81 · explorar deja el calendario intacto');
  // 54 · verde de invierno y dorado de verano: la misma partición que la época, con la mezcla del 1 al 14 de mayo y de noviembre.
  const v = (f) => Math.round(C.verdor(f) * 1000) / 1000;
  eq(['2026-04-30', '2026-05-01', '2026-05-07', '2026-05-14', '2026-05-15', '2026-10-31', '2026-11-01', '2026-11-14', '2026-11-15', '2027-02-10'].map(v),
    [0, 0.067, 0.467, 0.933, 1, 1, 0.933, 0.067, 0, 0], 'valle 22B: verde de la lluviosa (1) y dorado de la seca (0), con la mezcla día a día del 1 al 14 de mayo y de noviembre');
  ok(['2026-05-01', '2026-05-14', '2026-11-01', '2026-11-14'].every((f) => C.epoca(f) === (f.slice(5, 7) === '05' ? 'lluviosa' : 'seca')), 'valle 22B: la mezcla empieza donde cambia la época (misma partición)');
  const mezcla = ['2026-05-01', '2026-05-02', '2026-05-03', '2026-05-04', '2026-05-05', '2026-05-06', '2026-05-07', '2026-05-08', '2026-05-09', '2026-05-10', '2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15'].map(C.verdor);
  ok(mezcla.every((x, i) => !i || x > mezcla[i - 1]), 'valle 22B: en mayo el valle reverdece un poco cada día');
  // 55 · la neblina (53B: otro ritmo): se forma de 5:00 a 6:30, llena hasta las 7:00 y se levanta hasta las 9:00; sin día, solo la de la mañana.
  eq([4.5, 4.9, 5, 5.75, 6.5, 7, 8, 8.5, 9, 12, 17.5, 18, 20].map((h) => Math.round(C.marNiebla(h) * 100) / 100), [0, 0, 0, 0.75, 1, 1, 0.75, 0.44, 0, 0, 0, 0, 0], '53B: la neblina de la mañana se forma de 5:00 a 6:30 y se levanta de 7:00 a 9:00');
  // Al caer la tarde vuelve fina (nunca más de 0.4): en la lluviosa, de 16:30 a 18:30; en la seca, de 17:30 a 19:00 (antes de las luces del valle).
  eq([16, 16.5, 17.25, 17.5, 18.5, 19, 20].map((h) => Math.round(C.marNiebla(h, '2026-07-10') * 100) / 100), [0, 0, 0.4, 0.4, 0, 0, 0], '53B: en la lluviosa, neblina fina de 16:30 a 18:30');
  eq([16.5, 17.5, 18.25, 18.5, 19, 20, 23].map((h) => Math.round(C.marNiebla(h, '2027-02-10') * 100) / 100), [0, 0, 0.4, 0.27, 0, 0, 0], '53B: en la seca, neblina fina de 17:30 a 19:00');
  ok([19, 20, 22, 0, 3, 4.9].every((h) => ['2026-07-10', '2027-02-10', '2026-12-24'].every((f) => C.marNiebla(h, f) === 0)), '53B: de noche (las luces del valle encendidas) no hay neblina');
  { let tope = 0; for (let h = 9; h < 29; h += 0.05) for (const f of ['2026-07-10', '2027-02-10', '2026-05-07', '2026-11-07']) tope = Math.max(tope, C.marNiebla(h % 24, f)); ok(tope > 0.39 && tope <= 0.4, `53B: de las 9:00 a las 5:00 la neblina nunca pasa de fina (${tope})`); }
  // 56 · árboles en flor
  eq(['2027-01-31', '2027-02-01', '2027-02-28', '2027-03-01', '2026-03-31', '2026-04-01', '2026-04-30', '2026-05-01'].map(C.flor), ['', 'maquilishuat', 'maquilishuat', '', '', 'fuego', 'fuego', ''], 'valle 22B: el maquilishuat florece en febrero y el árbol de fuego en abril');
  // 57 y 60 · fechas de los azacuanes y de los zompopos
  eq(['2026-10-09', '2026-10-10', '2026-10-31', '2026-11-01', '2026-03-31', '2026-04-01', '2026-04-20', '2026-04-21'].map(C.azacuanes), [false, true, true, false, false, true, true, false], 'valle 22B: azacuanes del 10 al 31 de octubre y del 1 al 20 de abril');
  eq(['2026-05-14', '2026-05-15', '2026-05-21', '2026-05-22'].map(C.zompopos), [false, true, true, false], 'valle 22B: zompopos del 15 al 21 de mayo');
  // Lo que se mueve: uno a la vez, cada uno a su hora.
  eq([5, 6.9, 7, 7.5, 9.9, 10, 12, 16.4, 16.5, 17.9, 18, 21.9, 22, 2, 4.9].map((h) => C.mueve('2026-05-17', h)),
    ['torogoz', 'cruza', 'barre', 'zompopos', 'zompopos', 'teleferico', 'campana', 'pelota', 'pericos', 'pericos', 'luciernagas', 'luciernagas', 'relampagos', 'relampagos', 'relampagos'], 'valle 22B: un 17 de mayo, torogoz, la que barre (37), zompopos, el teleférico (32), la pelota (37), pericos, luciérnagas y relámpagos, cada uno a su hora');
  eq([7.9, 8, 15.9, 16, 16.5, 22, 2].map((h) => C.mueve('2026-10-15', h)), ['barre', 'azacuanes', 'azacuanes', '', 'pericos', 'relampagos', 'relampagos'], 'valle 22B: un 15 de octubre, los azacuanes de día; relámpagos de madrugada (lluviosa); (44) a las 16:00 llueve: no hay pelota');
  eq([8, 12, 18, 22, 2, 5.5].map((h) => C.mueve('2027-02-10', h)), ['gallinas', 'campana', 'luciernagas', 'luciernagas', 'luciernagas', 'torogoz'], 'valle 22B: en la seca no hay relámpagos y las luciérnagas siguen toda la noche');
  eq([9.9, 10, 12.9, 13, 11].map((h) => C.mueve('2026-11-25', h)).concat(C.mueve('2026-10-15', 11)), ['gallinas', 'teleferico', 'teleferico', 'hamaca', 'teleferico', 'azacuanes'], 'valle 32: el teleférico de 10:00 a 13:00, y los días de azacuanes, ellos');
  eq([7.5, 12].map((h) => C.mueve('2026-04-20', h)), ['barre', 'azacuanes'], 'valle 22B: en abril pasan los azacuanes (sin zompopos)');
  eq([6.9, 7, 7.9, 8, 9.9, 10, 13.9, 14, 14.9, 15, 16.4, 16.5].map((h) => C.mueve('2026-11-25', h)), ['cruza', 'barre', 'barre', 'gallinas', 'gallinas', 'teleferico', 'hamaca', 'perro', 'perro', 'pelota', 'pelota', 'pericos'], 'pueblo 34 y 37: la que barre de 7:00 a 8:00, las gallinas de 8:00 a 10:00, el perro de 14:00 a 15:00 y la pelota de 15:00 a 16:30');
  // Nunca dos a la vez: en cada media hora de todo un año, `mueve` da una sola cosa (o nada) y respeta sus fechas y horas.
  let malos = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10);
    for (let h = 0; h < 24; h += 0.5) {
      const m = C.mueve(f, h);
      if ((m === 'zompopos' && !C.zompopos(f)) || (m === 'azacuanes' && !C.azacuanes(f)) || (m === 'relampagos' && C.epoca(f) !== 'lluviosa') || (m === 'torogoz' && C.franja(h) !== 'amanecer') || (['cruza', 'palmea', 'hamaca'].includes(m) && !C.hayActor(f, h, m)) || (m === 'campana' && (h < 12 || h >= 12.09)) || (m === 'gallinas' && (h < 8 || h >= 10)) || (m === 'perro' && (h < 14 || h >= 15)) || (m === 'barre' && (h < 7 || h >= 8)) || (m === 'pelota' && (h < 15 || h >= 16.5) && !(f.slice(5) === '12-25' && h >= 9 && h < 12)) || (['brinda', 'chispea', 'fiesta'].includes(m) && !['12-24', '12-25', '12-31', '01-01'].includes(f.slice(5)) && !(m === 'fiesta' && ['jueves', 'viernes', 'difuntos2'].includes(C.fiestaDelAnio(f)))) || (m === 'mece' && (C.fiestaDelAnio(f) !== 'nino' || h < 15 || h >= 17))) malos++; // (41) el 25 la pelota nueva, de 9:00 a 12:00; la fiesta, solo esas noches (42: y la quietud de Semana Santa y del 2 de noviembre; la piñata, el 1 de octubre de 15:00 a 17:00)
    }
  }
  eq(malos, 0, 'valle 22B: lo que se mueve respeta sus fechas y horas en todo el año (el torogoz, siempre en la franja del amanecer)');
  // Lo que deja en <html>
  almacen['libro.dia'] = '2026-05-07'; almacen['libro.hora'] = '6'; C.aplicar();
  ok(raiz.atributos.has('data-mar-niebla') && raiz.estilo['--v-mar'] === '0.889' && raiz.estilo['--v-verde'] === '0.467' && raiz.dataset.mueve === 'cruza' && !raiz.dataset.flor, `valle 22B: el 7 de mayo a las 6:00, mar de niebla, el valle a medio reverdecer y el panadero que cruza (49; el torogoz, de 5 a 6) (${JSON.stringify(raiz.estilo['--v-verde'])})`);
  almacen['libro.dia'] = '2027-02-10'; almacen['libro.hora'] = '12'; C.aplicar();
  ok(!raiz.atributos.has('data-mar-niebla') && raiz.estilo['--v-mar'] === '0.000' && raiz.estilo['--v-verde'] === '0.000' && raiz.dataset.flor === 'maquilishuat' && raiz.dataset.mueve === 'campana', 'valle 22B: el 10 de febrero a mediodía, sin niebla, valle dorado, el maquilishuat en flor y solo la campana de las doce (campamento 49) que se mueva');
  delete almacen['libro.dia']; delete almacen['libro.hora'];

  // El arte de la parte 2: funciones puras, sin estilos en línea, con clases v-…; lo que se mueve lleva `efecto-ambiente`.
  const L = await import('../app/static/lib.js');
  const A = await import('../app/static/arte-valle.js');
  const izq = [[-23, 752], [40, 640], [95, 550], [150, 470], [200, 400], [242, 327]];
  const der = [[242, 327], [300, 420], [360, 560], [420, 700]];
  const cresta = [[0, 560], [60, 548], [120, 566], [200, 552], [300, 570], [400, 556]];
  const pts = [[55, 714], [232, 638], [120, 560], [242, 327]];
  const lago = { cx: 335, cy: 665, rx: 62, ry: 12 };
  const tel = (personas) => A.sitiosValle({ W: 390, H: 760, techo: 270, izq, der, cresta, bx: 55, by: 714, pts, lago, personas, meses: 13, anios: 1.2, primera: '2025-09-01', astro: [335, 357] });
  const sv = tel(6);
  // 55 · el mar de niebla: detrás de la montaña, por debajo del saldo; dos capas, la que más se ve con su sombra.
  const mar = A.marDeNiebla({ W: 390, H: 760, canton: sv.canton, milpa: sv.milpa, k: sv.k, cresta, techo: 270 });
  // (Campamento 53A) Dos bancos suaves: un rectángulo cada uno, relleno por el CSS con el degradado; mucho más anchos que la escena.
  const rects = (svg) => [...svg.matchAll(/<rect class="v-mar ([\w-]+)" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)].map((m) => ({ clase: m[1], x: Number(m[2]), y: Number(m[3]), w: Number(m[4]), h: Number(m[5]) }));
  const [ma] = rects(mar.atras), [mf] = rects(mar.frente);
  ok(ma && mf && ma.y >= 270 + 24 && mf.y > sv.milpa.y + sv.milpa.h && mf.y > ma.y, `valle 22B: la neblina, por debajo del saldo y (el banco de delante, entero) de la milpa (${ma?.y} / ${mf?.y})`);
  eq([mar.atras.match(/<\w+/g), mar.frente.match(/<\w+/g), ma.clase, mf.clase], [['<rect'], ['<rect'], 'v-mar-atras', 'v-mar-frente'], '53A: un solo nodo por banco (sin bordes festoneados ni planos opacos)');
  ok([ma, mf].every((r) => r.x < -390 && r.x + r.w > 2 * 390 && r.y + r.h >= 760) && !/style=|fill=/.test(mar.atras + mar.frente), '53A: cada banco sobra a los lados (su lomo apenas se curva), llega al pie de la escena y no lleva estilo ni relleno en línea');
  // (53B) Los jirones, solo si se piden (tablet y escritorio): dos óvalos sobre el lomo del banco de atrás, nunca por encima de su tope.
  const conJ = A.marDeNiebla({ W: 390, H: 760, canton: sv.canton, milpa: sv.milpa, k: sv.k, cresta, techo: 270, jirones: true });
  const ovalos = [...conJ.atras.matchAll(/<ellipse class="v-mar v-mar-jiron" cx="([-\d.]+)" cy="([-\d.]+)" rx="([\d.]+)" ry="([\d.]+)"\/>/g)].map((m) => m.slice(1).map(Number));
  ok(ovalos.length === 2 && ovalos.every(([, cy, rx, ry]) => cy - ry >= ma.y - 0.1 && rx > ry * 4) && !/ellipse/.test(mar.atras + conJ.frente), `53B: dos jirones largos y bajos sobre el banco de atrás, por debajo de su tope (${JSON.stringify(ovalos)}); en el teléfono, ninguno`);
  // 58 · las vacas: una en el teléfono, en la orilla de afuera (aquí la izquierda: la derecha no cabe), mirando al agua y lejos del sendero.
  const dist = (px, py) => Math.min(...pts.slice(1).map(([bx2, by2], i) => { const [ax, ay] = pts[i], dx = bx2 - ax, dy = by2 - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }));
  ok(sv.vacas.length === 1 && sv.vacas[0].x < lago.cx - lago.rx && sv.vacas[0].dir === 1 && dist(sv.vacas[0].x, sv.vacas[0].y - 4) > 13, `valle 22B: una vaca en el teléfono, en la orilla, mirando al agua y lejos del sendero (${JSON.stringify(sv.vacas[0])})`);
  const esc = A.vacasSitios({ W: 1440, lago: { cx: 1160, cy: 697, rx: 120, ry: 14 }, pts: [[465, 708], [860, 600], [500, 480], [890, 62]], k: 1.45, forma: 'esc', sx: 890 });
  ok(esc.length === 3 && esc.every((v) => v.x > 1160 + 120 && v.x < 1440) && esc[0].dir === -1, `valle 22B: tres vacas en escritorio, en la orilla de afuera (la que da al campo) (${esc.map((v) => Math.round(v.x))})`);
  const pot = A.potrero({ vacas: esc, k: 1.45 });
  eq([(pot.match(/<path/g) || []).length, A.potrero({ vacas: [] })], [6, ''], 'valle 22B: seis trazos para todas las vacas (de pie, echadas, sombra y garcitas); sin sitio, nada');
  // 56 · los dos árboles de aquí (desde el campamento 22C, en el pueblo), cada uno con sus trazos y sus flores caídas.
  const P = await import('../app/static/arte-pueblo.js');
  const sp = P.sitiosPueblo({ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270, sol: 1 });
  const cant = P.pueblo(sp, { ventanas: 2 });
  ok(['copa v-ceiba v-sin-navidad', 'v-ceiba-tronco v-sin-navidad', 'copa v-maqui', 'copa v-fuego', 'v-flores v-flores-maqui', 'v-flores v-flores-fuego'].every((c) => cant.includes(`class="${c}"`)) && !/v-maqui v-sin-navidad/.test(cant), 'valle 22B y 50: la ceiba (el árbol de la plaza, que en Navidad deja su sitio al pino), el maquilishuat (en la terraza de atrás, todo el año) y el árbol de fuego, con sus copas y sus flores caídas');
  // 57 · las bandadas: en el teléfono el remolino va sobre el valle, a la izquierda de la montaña y por debajo del saldo; los pericos entran por la derecha.
  ok(sv.aves.aza[0] < 200 && sv.aves.aza[1] > 270 && sv.aves.aza[1] < 548 && sv.aves.peri[0] > 390 && sv.aves.dist > 390, `valle 22B: el remolino de azacuanes sobre el valle y los pericos desde el borde derecho, de lado a lado (${sv.aves.aza.map(Math.round)}, ${Math.round(sv.aves.dist)})`);
  const avE = A.avesSitios({ W: 1440, H: 774, techo: 400, cresta, forma: 'esc', k: 1.45, cima: [890, 62], astro: [1310, 170], xIzq: () => 0 });
  ok(avE.aza[0] > 890 && avE.aza[0] < 1310 && avE.peri[1] < 200 && avE.dist < 1440 - 890 + 120, `valle 22B: en escritorio, entre la cumbre y el sol, y los pericos se pierden detrás de la montaña (${avE.aza.map(Math.round)}, ${Math.round(avE.dist)})`);
  const band = A.bandadas(sv.aves), zom = A.zompopos({ milpa: sv.milpa, k: sv.k }), ray = A.relampago(A.sitioRayo(390, 760, 470));
  ok([band, zom, ray].every((t) => (t.match(/class="([^"]+)"/g) || []).every((c) => c.startsWith('class="efecto-ambiente v-'))), 'valle 22B: las bandadas, los zompopos y los relámpagos son ambiente (solo con «todos»)');
  eq([(band.match(/v-aza/g) || []).length, (band.match(/v-peri/g) || []).length, (zom.match(/<path/g) || []).length, (ray.match(/<path/g) || []).length, /url\(#m-v-rayo\)/.test(ray)], [2, 2, 2, 1, true], 'valle 22B: dos medias bandadas de cada una, dos columnas de zompopos y una nube');
  ok(A.sitioRayo(1440, 774, 294).x > 1440 / 2 && A.sitioRayo(390, 760, 470).x < 390 / 2, 'valle 22B: la tormenta, a la derecha en escritorio (a la izquierda está el saldo) y sobre el valle en el teléfono');
  // El presupuesto: todo el valle del teléfono, con seis personas (seis piscuchas y seis ventanas), más sus tres capas y el agua del lago, en 150 nodos.
  const lad = A.sitiosLadera({ W: 390, sx: 242, sy: 327, der: der.slice(1), nv: 57, pts, lago, cajas: [], grabado: true, k: 1 });
  const todo = [A.canton({ ...sv.canton, H: 760 }), A.milpa(sv.milpa), A.caminoReal(sv.camino), A.arbolPrimerDia({ ...sv.arbol, ...L.arbolDelPrimerDia(1.2) }), A.lucesValle(sv.luces, 1, 0), A.lucesValle(sv.luces, 1, 1),
    A.piscuchas(sv.piscuchas), A.tule(lago), A.vidaLago(lago), A.grabadoLuna({ x: 300, y: 600, k: 1, iniciales: 'A · D · M · J · L · R', fecha: '20 · XI · 2025' }), lad.quebrada ? A.quebrada(lad.quebrada) : '', mar.atras, mar.frente, A.potrero({ vacas: sv.vacas, k: sv.k }), band, zom, ray].join('');
  const nodos = (todo.match(/<(?!\/)[a-zA-Z]/g) || []).length + 3 + 2; // + #m-v-fondo, #m-v-pie, #m-v-ladera y el agua del lago (.lago-playa, .lago-nivel)
  ok(sv.piscuchas.length === 6 && nodos <= 150, `valle 22B: con seis personas, lo de arte-valle en el teléfono cabe en 150 nodos (${nodos}; el pueblo y sus campos tienen su presupuesto en 22C)`);
  ok(!/style=|<script|on[a-z]+=/i.test(todo) && (todo.match(/class="([^"]+)"/g) || []).every((x) => /class="(efecto-ambiente |copa|v-|vq-|lago-)/.test(x)), 'valle 22B: todo sin estilos ni scripts en línea, con clases propias');
}
// ---------------------------------------------------------------- Campamento 22C · el valle, de verdad (arte-pueblo.js)
{
  const P = await import('../app/static/arte-pueblo.js');
  const A = await import('../app/static/arte-valle.js');
  // Un teléfono de 390 × 764 con la franja del valle: la salida a 600 y el primer tramo del sendero que sube hacia la derecha.
  const pts = [[55, 600], [232, 540], [120, 470], [242, 327]];
  const lago = { cx: 320, cy: 680, rx: 62, ry: 12 };
  const muestras = [];
  for (let i = 1; i < pts.length; i++) for (let j = 0; j <= 40; j++) muestras.push([pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * j) / 40, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * j) / 40]);
  const sp = P.sitiosPueblo({ W: 390, H: 764, forma: 'tel', by: 600, bx: 55, pts, lago, techo: 270, sol: 1 });
  const iglesia = sp.piezas.find((q) => q.tipo === 'iglesia'), casas = sp.piezas.filter((q) => q.tipo === 'casa');
  ok(iglesia && sp.plaza && casas.length >= 2 && casas.length + sp.atras.length >= 5, `pueblo: en el teléfono, la iglesia, la plaza, ${casas.length} casas delante y ${sp.atras.length} detrás`);
  // Nada del pueblo se acerca al sendero: cada pieza, con su alto, queda a 10 px o más por debajo del camino que pasa encima.
  const alto = (q) => (q.tipo === 'iglesia' ? 40 : q.tipo === 'plaza' ? 24 : 18) * sp.u * q.s;
  const ancho = (q) => (q.tipo === 'iglesia' ? 30 : q.tipo === 'plaza' ? 24 : 26) * sp.u * q.s;
  const pisa = sp.piezas.filter((q) => muestras.some(([x, y]) => x > q.x - 8 && x < q.x + ancho(q) + 8 && y > sp.yg - alto(q) - 10));
  eq(pisa.map((q) => q.tipo), [], 'pueblo: ninguna pieza se acerca al sendero');
  ok(sp.caja[1] > 270 && sp.caja[2] <= lago.cx - lago.rx + 8 && sp.yg < 764, `pueblo: por debajo del saldo y a la izquierda del lago (${sp.caja.map(Math.round)})`);
  const svg = P.pueblo(sp, { ventanas: 3 });
  const subtrazos = (t, clase) => ((t.match(new RegExp(`<path class="${clase}" d="([^"]*)"`)) || ['', ''])[1].match(/M/g) || []).length;
  ok(subtrazos(svg, 'v-persiana') >= casas.length * 3 && subtrazos(svg, 'v-calado') >= casas.length * 7,
    '79: cada fachada tiene contraventanas, jardinera y carpintería en dos trazos compartidos');
  eq([subtrazos(svg, 'v-hogar'), subtrazos(svg, 'v-hogar-cubierta')], [1, 1], '79 · una sola casa personalizable con su propio tejado');
  const idCasa = casas[0], hogar = P.piezasCasa(idCasa.x, sp.yg, idCasa.s, idCasa.i, sp.u, sp.sol);
  for (const [clase, plano] of [['v-hogar', hogar.frente], ['v-hogar-cubierta', hogar.techo]]) {
    const d = svg.split(`class="${clase}" d="`)[1].split('"')[0];
    ok(plano.every(([x, y]) => d.includes(`${x.toFixed(1)} ${y.toFixed(1)}`)), `79 · ${clase} sigue el mismo plano de la puerta y el alero`);
  }
  eq(subtrazos(svg, 'v-luz'), 3, 'pueblo: tres personas, tres ventanas encendidas (una por persona, nunca más)');
  ok(subtrazos(P.pueblo(sp, { ventanas: 99 }), 'v-luz') === casas.length * 2 && subtrazos(P.pueblo(sp, { ventanas: 0 }), 'v-luz') === 0, 'pueblo: cada casa del frente tiene dos ventanas; sin personas, ninguna encendida (la entrada)');
  ok(!/style=|<script|on[a-z]+=|NaN/i.test(svg) && (svg.match(/class="([^"]+)"/g) || []).every((x) => /class="(efecto-ambiente |copa|v-|vg-)/.test(x)), 'pueblo: SVG sin estilos ni scripts en línea, sin NaN, con clases propias');
  ok(['v-ig-frente', 'v-ig-torre', 'v-ig-cupula', 'v-plaza', 'v-farol-poste', 'v-vecinos', 'v-navidad v-pino-nav v-pn', 'v-navidad v-belen-figuras', 'v-navidad v-foco v-foco-0', 'v-fiesta v-band v-band-0', 'v-patrias v-bandera-azul'].every((c) => svg.includes(`class="${c}`)),
    'pueblo: la iglesia, la plaza con sus faroles, el grupo de los vecinos (35), el pino y el portal (Navidad), los foquitos, las banderitas (fiestas) y la bandera (patrias)');
  eq([(svg.match(/v-hu v-hu-/g) || []).length, sp.ninos.length], [3, 6], 'pueblo: el humo de un fogón (tres bocanadas) y seis niños en la plaza (sostienen las piscuchas)');
  ok(!/v-estrella|estrella/.test(P.pinoPlaza(100, 700, 2)), 'pueblo: el pino de Navidad no lleva estrella (nada sobresale contra el cielo)');
  // Escritorio: a la izquierda de la salida, más grande.
  const se = P.sitiosPueblo({ W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400, sol: 1 });
  // (53B) La bruma baja del pueblo: solo en escritorio, un óvalo pintado antes que la fila de atrás, entero por encima de la terraza y dentro del pueblo.
  {
    const pe = P.pueblo(se, { ventanas: 2 }), m = pe.match(/<ellipse class="v-mar v-mar-pueblo" cx="([-\d.]+)" cy="([-\d.]+)" rx="([\d.]+)" ry="([\d.]+)"\/>/);
    const [cx, cy, rx, ry] = m ? m.slice(1).map(Number) : [];
    ok(m && pe.indexOf('v-mar-pueblo') < pe.indexOf('v-terraza') && pe.indexOf('v-mar-pueblo') > pe.indexOf('v-plaza') && cy + ry <= se.yg - P.TERRAZA * se.u + 0.1 && cx - rx >= se.x0 - 0.1 && cx + rx <= se.xFin + 0.1,
      `53B: la bruma del pueblo va detrás de las casas (antes que la fila de atrás), por encima de la terraza y sin salirse del pueblo (${m?.[0]})`);
    ok(!/v-mar/.test(P.pueblo(sp, { ventanas: 2 })) && !/v-mar/.test(P.pueblo(P.sitiosPueblo({ W: 768, H: 944, forma: 'tab', by: 780, bx: 150, pts: [[150, 780], [460, 700], [330, 620], [520, 300]], lago: null, techo: 300, sol: 1 }), { ventanas: 2 })), '53B: en el teléfono y la tablet el pueblo no lleva bruma (detrás de las casas va el sendero)');
  }
  ok(se.u > sp.u && se.caja[2] < 466 && se.piezas.filter((q) => q.tipo === 'casa').length >= 2 && se.atras.length >= 1, `pueblo: en escritorio, a la izquierda de la salida y más grande (${se.caja.map(Math.round)})`);
  // El llano, los campos, la ladera baja y el primer plano: sin NaN ni estilos, con sus clases.
  const geo = { W: 390, H: 764, forma: 'tel', by: 600, bx: 55 };
  const borde = P.bordeLlano(geo);
  ok(borde.length > 10 && borde.every(([x, y]) => Number.isFinite(x) && y > 590 && y < 620), 'llano: su borde va justo bajo la salida, de lado a lado');
  const cm = P.campos({ borde, yAbajo: sp.yg - 3, x0: -6, x1: 396, k: 1, vx: 242 });
  ok(cm.milpa && cm.milpa.w > 30 && cm.milpa.y > 600 && cm.milpa.y + cm.milpa.h <= sp.yg && !/NaN/.test(cm.svg), `campos: la milpa es una parcela de delante, entre el bosque y el pueblo (${JSON.stringify(cm.milpa)})`);
  const lb = P.laderaBaja({ W: 390, sy: 327, by: 600, L: [[242, 327], [200, 400], [95, 550], [-23, 752]], R: [[242, 327], [300, 420], [360, 560], [420, 700]], pts, cajas: [], k: 1, sol: 1 });
  const pinosLadera = [...(lb.match(/class="lb-pino-s" d="([^"]*)"/)?.[1] ?? '').matchAll(/M([\d.]+) ([\d.]+)L/g)].map((m) => [Number(m[1]), Number(m[2])]);
  ok(pinosLadera.length > 20 && pinosLadera.every(([x, y]) => muestras.every(([a, b]) => Math.hypot(a - x, b - y) > 6)), `ladera baja: ${pinosLadera.length} pinos y ninguno sobre el sendero`);
  const pp = P.primerPlano({ W: 390, H: 764, sitios: [10, 40, 80, 120, 160, 200, 240, 280, 320, 360, 380], huecos: [[0, 260]], k: 1.3, forma: 'tel' });
  const estrecho = P.campos({ borde, yAbajo: 609, x0: -6, x1: 396, k: 1, vx: 242 }).svg;
  const sinSitios = P.primerPlano({ W: 390, H: 764, sitios: [], k: 1.3 });
  ok(!/ d=""/.test(estrecho + sinSitios + pp + cm.svg), 'el valle omite los trazos vacíos de campos y orillas');
  ok(estrecho.includes('v-parc') && sinSitios.includes('v-pp-zacate') && !sinSitios.includes('v-pp-arbol'), 'en el espacio estrecho quedan parcelas y zacate');
  const todo = [P.llano(geo), cm.svg, svg, pp, lb].join('');
  ok(!/style=|<script|on[a-z]+=|NaN/i.test(todo) && (todo.match(/class="([^"]+)"/g) || []).every((x) => /class="(efecto-ambiente |copa|v-|vg-|vll-|lb-)/.test(x)), 'valle 22C: todo sin estilos ni scripts en línea ni NaN, con clases propias');
  // El presupuesto del valle en el teléfono (campamento 22C): el pueblo, sus campos y el primer plano, más lo de arte-valle (con seis
  // personas): 300 nodos. La ladera baja y la Navidad de la subida son unos pocos trazos más (fuera del valle).
  const sv = A.sitiosValle({ W: 390, H: 764, techo: 270, izq: [[-23, 752], [40, 640], [95, 550], [150, 470], [200, 400], [242, 327]], der: [[242, 327], [300, 420], [360, 560], [420, 700]], cresta: [[0, 560], [60, 548], [120, 566], [200, 552], [300, 570], [400, 556]], bx: 55, by: 600, pts, lago, personas: 6, meses: 13, anios: 1.2, primera: '2025-09-01' });
  const restoValle = [A.canton({ ...sv.canton, H: 764 }), A.milpa(cm.milpa), A.caminoReal(sv.camino), A.arbolPrimerDia({ ...sv.arbol, etapa: 'joven', tam: 0.5 }), A.lucesValle(sv.luces, 1, 0), A.lucesValle(sv.luces, 1, 1), A.piscuchas(sv.piscuchas), A.tule(lago), A.vidaLago(lago), A.potrero({ vacas: sv.vacas, k: sv.k })].join('');
  // (35) con los vecinos del turno más cargado (la pupusera con su brasa y su luz, más los hilos de seis piscuchas).
  const V35 = await import('../app/static/arte-vecinos.js'), conV = Math.max(...['amanece', 'manana', 'mananaLibre', 'siesta', 'tarde', 'pupusas'].map((t) => (V35.svgVecinos(V35.reparto(P.lugaresPueblo(sp), t, { hilos: 6 })).match(/<path/g) || []).length)) + 2;
  const nodos = ((todo.replace(lb, '') + P.pueblo(sp, { ventanas: 6 }) + restoValle).match(/<(?!\/)[a-zA-Z]/g) || []).length - (svg.match(/<(?!\/)[a-zA-Z]/g) || []).length + conV;
  ok(nodos <= 300, `valle 22C: el valle del teléfono con seis personas cabe en 300 nodos (${nodos})`);
  const ppCerca = P.lindero({ W: 390, H: 764, huecos: [[0, 260]], k: 1.3, forma: 'tel' });
  ok(['v-liquen', 'v-fronda', 'v-corteza', 'v-seta', 'v-pena'].every((clase) => ppCerca.includes(clase))
    && (ppCerca.match(/<path/g) || []).length <= 15 && !/NaN|undefined/.test(ppCerca), '73 · primer plano agrupado por material');
  ok(['v-mango', 'v-cafetal', 'v-vereda', 'v-ribazo'].every((clase) => cm.svg.includes(clase)), '73 · cultivos y senderos');
  const via = trazado(390, 764, 445, [[-23, 752], [95, 550], [200, 400], [242, 327]], 280, 530);
  const tren = trenDeLaSierra(via, 764);
  ok(via.via > 445 && via.via < 510 && via.tunel > 90 && via.tunel < 180, '73 · el puente queda entre el horizonte y el cantón');
  ok(tren.includes('via-pasajeros') && tren.includes('via-adornos') && !/style=|NaN|undefined/.test(tren), '73 · ferrocarril con pasajeros y luces');
  eq(tren, trenDeLaSierra(via, 764), '73 · composición estable al regresar');
  ok((lb.match(/<path/g) || []).length === 7, 'valle 22C: la ladera baja son siete trazos (claros, peñas en tres tonos y pinos en tres)');
}

// Campamento 23 · Tu camino, otra vez: «Tal día como hoy» (idea 41) y la película del ascenso (idea 29)
{
  const L = await import('../app/static/lib.js');
  const c = (id, fecha, sats, tipo = 'compra') => ({ id, fecha, tipo, sats, precio: 100000, monto: sats / 1000, extra: 0 });
  // Hace dos años llegó a 250k (principal) y hace un año al campamento 1M, los dos un 17 de noviembre: gana el campamento.
  const its = [c(1, '2024-10-18', 200_000), c(2, '2024-11-17', 60_000), c(3, '2025-03-01', 660_000), c(4, '2025-11-17', 100_000), c(5, '2026-05-01', 275_000)];
  const R = resumen(its, 90000, '2026-11-17');
  const t = L.talDiaComoHoy(R.camino, '2026-11-17', '2024-10-18');
  eq(t, { m: 1e6, fecha: '2025-11-17', rango: 'campamento', anios: 1 }, 'tal día: el campamento 1M de hace un año gana a la etapa 250k de hace dos');
  eq([L.talDiaComoHoy(R.camino, '2026-11-18', '2024-10-18'), L.talDiaComoHoy(R.camino, '2025-11-17', '2024-10-18')?.m], [null, 250_000], 'tal día: otro día no hay nada; el año pasado, solo la de hace un año');
  eq(L.talDiaComoHoy(R.camino, '2026-11-17', '2024-10-18'), L.talDiaComoHoy(R.camino, '2026-11-17', '2024-10-18'), 'tal día: el mismo día, lo mismo');
  // A igual rango, la más alta: 750k (2024) y 1.25M (2025), dos intermedias.
  const inter = resumen([c(1, '2024-01-05', 700_000), c(2, '2024-11-17', 60_000), c(3, '2025-02-01', 400_000), c(4, '2025-11-17', 100_000)], 90000, '2026-11-17');
  eq(L.talDiaComoHoy(inter.camino, '2026-11-17', '2024-01-05')?.m, 1_250_000, 'tal día: a igual rango, la etapa más alta');
  // El día de la primera compra es el aniversario del libro (ya se dice aparte): sus etapas no cuentan.
  const primera = resumen([c(1, '2025-11-17', 1_000_000), c(2, '2026-02-01', 30_000)], 90000, '2026-11-17');
  eq(L.talDiaComoHoy(primera.camino, '2026-11-17', '2025-11-17'), null, 'tal día: las etapas de la primera compra no cuentan (su día ya tiene su aviso)');
  // El 29 de febrero se recuerda el 28 en los años sin 29, y el 29 en los bisiestos.
  const bis = resumen([c(1, '2024-01-10', 50_000), c(2, '2024-02-29', 60_000)], 90000, '2028-03-01');
  eq([L.talDiaComoHoy(bis.camino, '2025-02-28', '2024-01-10')?.anios, L.talDiaComoHoy(bis.camino, '2028-02-28', '2024-01-10'), L.talDiaComoHoy(bis.camino, '2028-02-29', '2024-01-10')?.anios], [1, null, 4], 'tal día: un 29 de febrero se recuerda el 28 en los años sin 29');
  eq(L.talDiaComoHoy(resumen([c(1, '2026-01-02', 50_000), c(2, '2026-11-17', 60_000)], 90000, '2026-11-17').camino, '2026-11-17', '2026-01-02'), null, 'tal día: lo de este mismo año no es «hace un año»');
  eq(L.saludoTalDia(t, 'Daf3r'), ['Daf3r, hoy hace un año llegaste a 1M sats', 'Hoy hace un año llegaste a 1M sats', 'Hoy hace un año: 1M sats'], 'tal día: las formas del saludo, de la larga a la corta');
  eq(L.saludoTalDia({ m: 2.5e8, anios: 3 }, 'Ana', true), ['Ana, hoy hace 3 años el libro llegó a 2.5 BTC', 'Hoy hace 3 años el libro llegó a 2.5 BTC', 'Hoy hace 3 años: 2.5 BTC'], 'tal día: a quien solo mira se le habla del libro, sin tutear');
  ok(L.saludoTalDia(t, 'Ana', true).every((s) => !/\b(llegaste|tu|tus|te)\b/i.test(s)), 'tal día: la voz del libro no tutea');
  eq([L.textoTalDia(t), L.textoTalDia({ m: 1_250_000, rango: 'intermedia', anios: 2 })], ['Tal día como hoy, hace un año, el libro llegó al campamento 1M.', 'Tal día como hoy, hace 2 años, el libro llegó a 1.25M sats.'], 'tal día: la línea del Diario');
  const d = diario(R, '2026-11-17');
  ok(d.talDia?.m === 1e6 && d.talDia.texto === 'Tal día como hoy, hace un año, el libro llegó al campamento 1M.' && diario(R, '2026-11-18').talDia === null, 'tal día: el Diario lo trae ese día y no otro');
  const oido = diarioParaOir(d);
  ok(oido.indexOf('Hace un año.') >= 0 && oido[oido.indexOf('Hace un año.') + 1] === 'Tal día como hoy, hace un año, el libro llegó al campamento 1 millón.', `tal día: «Escuchar» lo lee al empezar «Hace un año» (${oido.slice(3, 6).join(' | ')})`);
  ok(!/compra ahora|conviene|deberías|recomend/i.test(L.saludoTalDia(t, 'Daf3r').join(' ') + d.talDia.texto), 'tal día: informa, no presiona');

  // La película: de la primera compra a hoy, día por día.
  const mov = [c(1, '2025-01-10', 60_000), c(2, '2025-01-20', 50_000), c(3, '2025-03-01', 200_000), c(4, '2025-03-01', 20_000, 'venta'), c(5, '2025-06-15', 800_000), c(6, '2025-06-20', 30_000)];
  const Rm = resumen(mov, 90000, '2025-07-10');
  const P = L.peliculaAscenso(Rm.items, Rm.camino, '2025-07-10');
  eq([P.desde, P.dias, P.pasos.length, P.pasos.map((p) => p.d)], ['2025-01-10', 181, 5, [0, 10, 50, 156, 161]], 'película: de la primera compra a hoy, un paso por día con movimientos');
  eq(P.pasos[2], { d: 50, fecha: '2025-03-01', sats: 290_000, compras: 3 }, 'película: el día con compra y venta, el saldo al cerrar el día');
  const x0 = L.diaPelicula(P, 0);
  eq([x0.fecha, x0.sats, x0.compras, x0.evento, x0.hoy], ['2025-01-10', 60_000, 1, { tipo: 'primera' }, false], 'película: el primer día, la primera compra');
  eq([L.diaPelicula(P, 30).sats, L.diaPelicula(P, 30).evento], [110_000, null], 'película: entre compras, el saldo del último día con movimientos (y nada que contar lejos de una etapa)');
  eq(L.diaPelicula(P, 10).evento, { tipo: 'etapa', m: 100_000, rango: 'campamento' }, 'película: el día en que llegó a 100k, el campamento');
  eq(L.diaPelicula(P, 156).evento, { tipo: 'etapa', m: 1e6, rango: 'campamento' }, 'película: si cruzó varias el mismo día, la destacada (el campamento 1M, no 750k)');
  eq([L.diaPelicula(P, 160).evento?.m, L.diaPelicula(P, 156 + 10).evento], [1e6, null], 'película: lo que pasó se queda unos días (una semana) y luego se va');
  eq([L.diaPelicula(P, -5).d, L.diaPelicula(P, 1e9).d, L.diaPelicula(P, 1e9).hoy, L.diaPelicula(P, 1e9).sats], [0, 181, true, Rm.sats], 'película: acotada a su principio y a hoy, y hoy es el saldo de hoy');
  eq([L.diaDeFecha(P, '2025-06-15'), L.diaDeFecha(P, '2024-01-01'), L.diaDeFecha(P, '2030-01-01')], [156, 0, 181], 'película: el día de una fecha («Ver ese día»)');
  eq(L.textosPelicula(L.diaPelicula(P, 156)), { rotulo: 'Tu saldo el 15 jun 2025', evento: 'Llegaste al campamento 1M', lectura: '15 jun 2025: 1,090,000 sats. Llegaste al campamento 1M.' }, 'película: lo que dice un día');
  const tl = L.textosPelicula(L.diaPelicula(P, 181), true);
  eq([tl.rotulo, tl.evento, tl.lectura], ['Saldo del libro hoy', '', `Hoy, 10 jul 2025: ${Rm.sats.toLocaleString('en-US')} sats.`], 'película: hoy, en la voz del libro');
  eq([L.textosPelicula(x0).evento, L.textosPelicula(x0, true).evento, L.textosPelicula(L.diaPelicula(P, 10), true).evento], ['Tu primera compra', 'La primera compra del libro', 'El libro llegó al campamento 100k'], 'película: la voz de quien anota y la del libro');
  eq([L.peliculaAscenso([], [], '2025-07-10'), L.peliculaAscenso(null, null)], [null, null], 'película: sin movimientos no hay película');
  eq(L.PELICULA_MS, 15000, 'película: dura 15 segundos');
  // 2,000 días y 1,000 compras: buscar un día es instantáneo (búsqueda binaria).
  const mucho = resumen(Array.from({ length: 1000 }, (_, i) => c(i + 1, L.sumarDias('2020-01-01', i * 2), 25_000)), 90000, '2025-07-01');
  const Pm = L.peliculaAscenso(mucho.items, mucho.camino, '2025-07-01');
  const t0 = performance.now();
  for (let d2 = 0; d2 <= Pm.dias; d2++) L.diaPelicula(Pm, d2);
  ok(performance.now() - t0 < 200 && L.diaPelicula(Pm, Pm.dias).sats === mucho.sats, `película: ${Pm.dias} días con mil compras en ${Math.round(performance.now() - t0)} ms`);
}

// ---------------------------------------------------------------- Campamento 24 · Confianza
{
  const L = await import('../app/static/lib.js');
  // La suma por etiqueta: solo compras y ventas (las ventas restan y se nombran aparte); nunca el «saldo» de la etiqueta.
  const mv = (tipo, sats, etiquetas = ['bono'], fecha = '2026-03-01') => ({ tipo, sats, etiquetas, fecha, clave: `${tipo}${sats}`, creado: 0 });
  const comprasBono = [mv('compra', 250_000), mv('compra', 60_000)];
  eq(L.sumaEtiqueta(comprasBono), { compras: 2, ventas: 0, comprados: 310_000, vendidos: 0, neto: 310_000, texto: '310,000 sats comprados' }, 'suma por etiqueta: solo compras, «comprados»');
  eq(L.sumaEtiqueta([mv('venta', 20_000)]).texto, '20,000 sats vendidos', 'suma por etiqueta: solo ventas (o gastos), «vendidos»');
  eq(L.sumaEtiqueta([...comprasBono, mv('venta', 20_000)]).texto, 'neto +290,000 sats (310,000 comprados, 20,000 vendidos)', 'suma por etiqueta: con ventas, el neto con esa palabra y cada parte aparte');
  eq(L.sumaEtiqueta([mv('compra', 5_000), mv('venta', 15_000)]).texto, 'neto −10,000 sats (5,000 comprados, 15,000 vendidos)', 'suma por etiqueta: un neto negativo lleva su signo');
  eq(L.sumaEtiqueta([mv('compra', 7_000), mv('venta', 7_000)]).texto, 'neto 0 sats (7,000 comprados, 7,000 vendidos)', 'suma por etiqueta: neto cero, sin signo');
  eq(L.sumaEtiqueta([{ tipo: 'traslado', sats: 999_999 }, mv('compra', 1)]).comprados, 1, 'suma por etiqueta: los traslados no cuentan (no llevan etiquetas)');
  eq([L.sumaEtiqueta([]), L.sumaEtiqueta([{ tipo: 'traslado', sats: 5 }])], [null, null], 'suma por etiqueta: sin compras ni ventas, nada');
  eq(L.sumaEtiqueta([mv('compra', 25_000)]).texto, '25,000 sats comprados', 'suma por etiqueta: un solo movimiento');
  eq(L.sumaEtiqueta([mv('compra', 1_234_567_890), mv('compra', 10_000_000_000)]).texto, '11,234,567,890 sats comprados', 'suma por etiqueta: millones y más de 100 BTC, con sus comas');
  // El renglón de la lista: «12 de 140 movimientos» y, con una etiqueta elegida, su suma.
  eq(L.textoResultadosLista(2, 140, comprasBono), '2 de 140 movimientos · 310,000 sats comprados', 'resultados: con etiqueta, la suma');
  eq(L.textoResultadosLista(2, 140, null), '2 de 140 movimientos', 'resultados: sin etiqueta elegida, sin suma');
  eq(L.textoResultadosLista(0, 140, []), '0 de 140 movimientos', 'resultados: nada coincide, sin suma');
  eq(L.textoResultadosLista(1, 1, [mv('compra', 25_000)]), '1 de 1 movimiento · 25,000 sats comprados', 'resultados: un solo movimiento');
  eq(L.textoResultadosLista(12, 1040, comprasBono), '12 de 1,040 movimientos · 310,000 sats comprados', 'resultados: las cuentas con comas');
  // «Ver más» (Pulido D): cuántas trae el toque y cuántas quedan, sin repetir «más»; con las últimas, una sola pieza.
  eq(L.textoVerMas(44, 25), ['Ver 25 más', 'quedan 44'], 'ver más: trae 25 y dice cuántas quedan');
  eq(L.textoVerMas(1032, 25), ['Ver 25 más', 'quedan 1,032'], 'ver más: las que quedan, con comas');
  eq(L.textoVerMas(26, 25), ['Ver 25 más', 'quedan 26'], 'ver más: una más que el paso');
  eq(L.textoVerMas(25, 25), ['Ver los 25 que quedan'], 'ver más: justo las que trae, son las últimas');
  eq(L.textoVerMas(12, 25), ['Ver los 12 que quedan'], 'ver más: menos que el paso, nunca «Ver 25 más»');
  eq(L.textoVerMas(1, 25), ['Ver el que queda'], 'ver más: la última');
  // La ruta de la tabla de peticiones solo se parte entre tramos, nunca dentro de «/api/compras»
  eq(L.tramosRuta('/api/compras'), ['/api/compras'], 'ruta: «/api/compras» es un solo tramo');
  eq(L.tramosRuta('/api/compras/<int:cid>'), ['/api/compras', '/<int:cid>'], 'ruta: lo que sigue va aparte');
  eq(L.tramosRuta('/api/token/<token>/compras.csv'), ['/api/token', '/<token>', '/compras.csv'], 'ruta: cada trozo de más, su tramo');
  eq([L.tramosRuta('/'), L.tramosRuta('/medir'), L.tramosRuta('/api/tx/<txid>').join('')], [['/'], ['/medir'], '/api/tx/<txid>'], 'ruta: cortas, enteras; unidas, la ruta tal cual');
  // Sobre lo que de verdad filtra la lista (filtrarMovimientos): la suma solo ve lo filtrado, también con otro filtro encima
  const items = [{ id: 1, fecha: '2026-01-05', tipo: 'compra', sats: 100_000, monto: 90, etiquetas: ['bono'] }, { id: 2, fecha: '2026-02-05', tipo: 'compra', sats: 50_000, monto: 45, etiquetas: [] },
    { id: 3, fecha: '2026-03-05', tipo: 'venta', sats: 30_000, monto: 30, etiquetas: ['bono'] }, { id: 4, fecha: '2026-04-05', tipo: 'compra', sats: 70_000, monto: 60, etiquetas: ['bono', 'regalo'] }];
  const todos = movimientosLista(items, [{ id: 9, fecha: '2026-04-06', sats: 60_000, sentido: 'a_wallet' }]);
  const bono = filtrarMovimientos(todos, { etiqueta: 'bono' });
  eq([bono.length, L.textoResultadosLista(bono.length, todos.length, bono)], [3, '3 de 5 movimientos · neto +140,000 sats (170,000 comprados, 30,000 vendidos)'], 'resultados: sobre la lista filtrada de verdad (los traslados y lo sin etiqueta quedan fuera)');
  const bonoCompras = filtrarMovimientos(todos, { etiqueta: 'bono', filtro: 'compra' });
  eq(L.textoResultadosLista(bonoCompras.length, todos.length, bonoCompras), '2 de 5 movimientos · 170,000 sats comprados', 'resultados: con otro filtro encima, suma solo lo que se ve');
  // Solo informa y no tutea: es igual para quien anota y para quien solo mira; nunca habla del «saldo» de la etiqueta ni de metas.
  const frases = [L.sumaEtiqueta([...comprasBono, mv('venta', 20_000)]).texto, L.textoResultadosLista(2, 140, comprasBono)].join(' ');
  ok(!/\b(tu|tus|tienes|te)\b|saldo|quedan|meta|alcanc/i.test(frases), `resultados: sin tutear ni hablar de saldo o metas («${frases}»)`);

  // La fila de la revisión del respaldo (la regla está en el servidor; aquí, lo que dice). Nunca «Falla» ni rojo por no haber revisado.
  const rg = (o) => ({ revisado: null, dias: null, al_dia: false, encendido: false, proximo: null, toca: false, cada: 180, ...o });
  const nunca = L.textoResguardo(rg({}));
  eq([nunca.estado, nunca.palabra], ['calma', 'Sin anotar'], 'resguardo: nunca revisado es calma («Sin anotar»), no una falla');
  ok(nunca.detalle.startsWith('Última revisión: nunca.') && nunca.detalle.includes('enciende «Revisión tranquila del respaldo»'), `resguardo: nunca, y cómo pedir el recordatorio («${nunca.detalle}»)`);
  const conAviso = L.textoResguardo(rg({ encendido: true, proximo: '2027-05-16' }));
  ok(conAviso.detalle.includes('Próximo recordatorio: el 16 may 2027.') && conAviso.palabra === 'Sin anotar', `resguardo: con el aviso encendido dice cuándo llega («${conAviso.detalle}»)`);
  const hoyR = L.textoResguardo(rg({ revisado: '2026-11-17', dias: 0, al_dia: true, encendido: true, proximo: '2027-05-16' }));
  eq([hoyR.estado, hoyR.palabra, hoyR.detalle], ['ok', 'Al día', 'Última revisión: hoy. Próximo recordatorio: el 16 may 2027.'], 'resguardo: revisado hoy, al día');
  eq(L.textoResguardo(rg({ revisado: '2026-11-16', dias: 1, al_dia: true })).detalle.split('.')[0], 'Última revisión: ayer', 'resguardo: ayer');
  const al = L.textoResguardo(rg({ revisado: '2026-06-01', dias: 169, al_dia: true }));
  ok(al.estado === 'ok' && al.detalle.startsWith('Última revisión: hace 169 días (1 jun 2026).'), `resguardo: hace N días, con su fecha («${al.detalle}»)`);
  const vencido = L.textoResguardo(rg({ revisado: '2026-01-01', dias: 320, al_dia: false, encendido: true, toca: true, proximo: '2026-06-30' }));
  eq([vencido.estado, vencido.palabra], ['calma', 'Cuando puedas'], 'resguardo: pasados 180 días es «Cuando puedas», tranquilo');
  ok(vencido.detalle.includes('hace 320 días') && vencido.detalle.endsWith('El recordatorio sale hoy.'), `resguardo: el día que toca lo dice («${vencido.detalle}»)`);
  const todas = [nunca, conAviso, hoyR, al, vencido].map((x) => `${x.palabra} ${x.detalle}`).join(' ');
  ok(!/falla|urgente|peligro|debes|deberías|frase|semilla|\d+ sats/i.test(todas), 'resguardo: sin alarma, sin pedir la frase ni cifras de la wallet');
  eq(L.RESGUARDO_DIAS, 180, 'resguardo: cada 180 días');
}
// ---------------------------------------------------------------------------------------------
// Campamento 25 · Los osos polares de peluche: la regla de sitio (pura) sobre la geometría real de cuatro escenas (tests/osos_geo.json,
// sacada de la app con su montana.js) y el dibujo.
{
  const O = await import('../app/static/arte-osos.js');
  const L = await import('../app/static/lib.js');
  const GEO = JSON.parse(fs.readFileSync(new URL('./osos_geo.json', import.meta.url), 'utf8'));
  const enPol = (pts, x, y) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
  // La rejilla del cielo conserva el mismo borde que la de la nieve,
  // también en las aristas horizontales y los vértices de la silueta.
  const cresta = [[-2,18],[2.5,7],[6,9],[9,3],[12,3],[15,9],[18,6],[21,18]];
  for (const paso of [1,3]) {
    const filas = O.interiorPorFilas(cresta,-3,25,paso);
    const coincide = Array.from({length:25}, (_,j) =>
      Array.from({length:55}, (_,i) => i*.5-3).every(x => filas(x,j) === O.dentroDe(cresta,x,-3+j*paso)));
    ok(coincide.every(Boolean), '356 · silueta y aristas a paso de '+paso+' px');
  }
  // Los vértices de cada oso salen del propio dibujo: se dibuja uno solo y se leen sus trazos.
  const puntosDe = (svg) => [...svg.matchAll(/d="([^"]+)"/g)].flatMap((m) => [...m[1].matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((q) => [Number(q[1]), Number(q[2])]));
  for (const [nombre, g] of Object.entries(GEO)) {
    for (const [aurora, cumple] of [[false, false], [true, true]]) {
      const s = O.sitioOsos({ ...g, aurora, cumple });
      const et = `osos ${nombre}${aurora ? ' (aurora, gorrito)' : ''}`;
      ok(s && s.lista.length >= 1, `${et}: caben (${s?.lista.length} en ${s?.zona})`);
      if (!s) continue;
      eq(s.lista.map((o) => o.quien).sort(), O.OSOS.slice(0, s.lista.length).sort(), `${et}: se quedan en orden (el grande, luego el chico, luego el del mameluco)`);
      const k = g.ec * 1.1;
      let cielo = 0, senda = Infinity, encima = 0;
      const cajas = [];
      for (const o of s.lista) {
        // (Campamento 33) Los brazos de estirarse van aparte: montana.js comprueba sus puntas y, si no caben, no se estiran.
        const sinBrazos = O.osos([o], { k, aurora, cumple }).replace(/<path class="oso-brazos"[^>]*>/g, '');
        const pts = puntosDe(sinBrazos);
        const sinPie = puntosDe(sinBrazos.replace(/<path class="oso-pie"[^>]*>/, ''));
        for (const [x, y] of sinPie) if (!enPol(g.silueta, x, y - O.SALTO - 1)) cielo++;
        const bx = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
        for (const [px, py] of g.sendero) senda = Math.min(senda, Math.hypot(Math.max(bx[0] - px, 0, px - bx[2]), Math.max(bx[1] - py, 0, py - bx[3])));
        for (const c of [g.meta, ...g.textos]) if (bx[0] < c[2] && bx[2] > c[0] && bx[1] < c[3] && bx[3] > c[1]) encima++;
        cajas.push([Math.min(...sinPie.map((p) => p[0])), Math.min(...sinPie.map((p) => p[1])), Math.max(...sinPie.map((p) => p[0])), Math.max(...sinPie.map((p) => p[1]))]);
      }
      eq(cielo, 0, `${et}: nada contra el cielo (todos los vértices, con el saltito, dentro de la montaña)`);
      ok(senda >= 11.5, `${et}: a 12 px o más del sendero (${senda.toFixed(1)})`);
      eq(encima, 0, `${et}: ni sobre la meta ni sobre el saldo o la cabecera`);
      // Se pintan de atrás adelante (el de más arriba primero): así pueden apoyarse uno en otro sin que se cruce un tono con otro.
      const orden = [...O.osos(s.lista, { k }).matchAll(/class="oso oso-(\w+)[" ]/g)].map((m) => m[1]);
      eq(orden, [...s.lista].sort((a, b) => a.y - b.y).map((o) => o.quien), `${et}: se pintan de atrás adelante`);
      if (s.zona !== 'cumbre') ok(s.lista.every((o) => enPol(s.zona === 'nieve' ? g.nieveMin : g.nieveHoy, o.x, o.y) && enPol(g.cara, o.x, o.y)), `${et}: los pies en la nieve de la cara al sol`);
      const c = O.cajaOsos(s.lista, k, { aurora, cumple });
      ok(s.lista.every((o) => o.x >= c[0] && o.x <= c[2] && o.y >= c[1] && o.y <= c[3]) && c[1] < Math.min(...s.lista.map((o) => o.y)) - 15, `${et}: la caja los cubre con su saltito`);
    }
    eq(O.sitioOsos(g), O.sitioOsos(g), `osos ${nombre}: siempre el mismo sitio con la misma escena`);
    ok((O.sitioOsos({ ...g, trio: false })?.lista.length ?? 0) <= 2, `osos ${nombre}: sin el trío, como mucho la pareja`);
  }
  // Sin sitio no sale ninguno (y nunca uno a medias): con la cumbre tapada por una caja de texto, null.
  const g0 = GEO['anio-390x844'];
  eq(O.sitioOsos({ ...g0, textos: [[0, 0, g0.W, g0.H]] }), null, 'osos: sin sitio no sale ninguno');
  // Si no caben tres, la pareja; si no, el grande solo: acostado (844×390) la cumbre es chica y quedan dos, el grande y el chico.
  const ac = O.sitioOsos(GEO['anio-844x390']);
  eq(ac?.lista.map((o) => o.quien), ['grande', 'chico'], 'osos: acostado no caben tres y quedan el grande y el chico');
  // Y con el sitio de la derecha de la meta tapado, el grande solo (o ninguno), nunca otro distinto del grande.
  const poco = O.sitioOsos({ ...g0, textos: [...g0.textos, [g0.sx + 30 * g0.ec, 0, g0.W, g0.H], [0, 0, g0.sx - 4, g0.H]] });
  ok(!poco || (poco.lista.length < 3 && poco.lista[0].quien === 'grande'), `osos: con poco sitio quedan menos, empezando por el grande (${poco?.lista.length ?? 0})`);
  // El dibujo: sin estilos en línea ni NaN, todo con clases oso-, y pocos nodos (un grupo por oso, un trazo por tono).
  const tres = O.sitioOsos(g0).lista, k0 = g0.ec * 1.1;
  const nodos = (svg) => (svg.match(/<(g|path)\b/g) || []).length;
  const svgs = { trio: O.osos(tres, { k: k0 }), aurora: O.osos(tres, { k: k0, aurora: true }), todo: O.osos(tres, { k: k0, aurora: true, cumple: true }), uno: O.osos(tres.slice(0, 1), { k: k0 }) };
  const invierno = { k: k0, aurora: true, gala: true, escarcha: true, hola: true };
  const gala = O.osos(tres, invierno), cumpleNevado = O.osos(tres, { ...invierno, cumple: true });
  const atuendo = (svg) => ['gala', 'escarcha', 'gorro', 'cinta'].map((tono) => svg.split('class="oso-' + tono + '"').length - 1);
  eq(atuendo(svgs.trio), [0, 0, 0, 1], 'osos: el traje cotidiano no carga adornos ni nieve');
  eq(atuendo(gala), [3, 3, 0, 0], 'osos: tres bordados y tres copetes nevados, la pajarita sustituye a la cinta');
  eq(atuendo(cumpleNevado), [3, 2, 1, 0], 'osos: la nieve respeta el gorro de cumpleaños');
  ok([gala, cumpleNevado].every((svg) => nodos(svg) + 2 <= 46), 'osos: incluso de fiesta y con nieve caben el grupo y el sueño');
  for (const [k, svg] of Object.entries(svgs)) {
    ok(!/style=|NaN|undefined/.test(svg) && svg.startsWith('<path class="oso-pie"'), `osos (${k}): sin estilos en línea ni NaN; primero la sombra de contacto de todos`);
    ok([...svg.matchAll(/class="([^"]+)"/g)].every((m) => /^(oso oso-(grande|chico|mameluco)( oso-asoma)?( oso-hacia-[id])?|oso-[a-z-]+( v-navidad)?)$/.test(m[1])), `osos (${k}): solo clases oso- (y v-navidad en las bufandas)`);
  }
  // (Campamento 33: un trazo más por oso, los brazos de estirarse; 47: otro, los ojos cerrados de dormir.)
  ok(nodos(svgs.trio) <= 31 && nodos(svgs.aurora) <= 37 && nodos(svgs.todo) <= 38, `osos: nodos del trío ${nodos(svgs.trio)} (≤ 31), con aurora ${nodos(svgs.aurora)} (≤ 37), con gorrito ${nodos(svgs.todo)} (≤ 38)`);
  ok(nodos(svgs.uno) <= 12, `osos: el grande solo, ${nodos(svgs.uno)} nodos (47: con sus ojos cerrados)`);
  ok(svgs.trio.includes('oso-marino') && svgs.trio.includes('oso-cinta') && svgs.trio.includes('oso-parche') && svgs.trio.includes('oso-celeste') && svgs.trio.includes('oso-chico'), 'osos: el grande con su camiseta, su parche y su cinta; el del mameluco; el chico');
  ok(!svgs.uno.includes('oso-celeste') && !svgs.uno.includes('oso-bufanda'), 'osos: el grande solo no lleva mameluco ni bufanda de Navidad (ya tiene su cinta)');
  ok((svgs.trio.match(/oso-bufanda v-navidad/g) || []).length === 2 && !svgs.trio.includes('oso-gorro') && svgs.todo.includes('oso-gorro'), 'osos: dos bufandas de Navidad (las enseña el CSS) y el gorrito solo con cumpleaños');
  ok(!svgs.trio.includes('-arriba') && (svgs.aurora.match(/oso-hocico-arriba/g) || []).length === 3, 'osos: con aurora, cada cara también mirando arriba (el CSS enseña una)');
  ok(O.OSOS_TRIO === true && O.OSOS.join() === 'grande,chico,mameluco', 'osos: el trío está activo y el orden en que se quedan es grande, chico, mameluco');
  eq([L.textoOsos(3).includes('tres osos polares'), L.textoOsos(2).includes('dos osos'), L.textoOsos(1).includes('un oso polar'), L.textoOsos(0)], [true, true, true, ''], 'osos: la descripción dice cuántos');
  ok(![1, 2, 3].some((n) => /\btu\b|\btus\b|\bte\b/i.test(L.textoOsos(n))), 'osos: la descripción no tutea');
  // (Fase 2) La ilustración de la montaña de los estados vacíos lleva un osito al pie, en el mismo trazo (sin rellenos ni estilos en línea).
  const { ilustracion } = await import('../app/static/iconos.js');
  const ilu = ilustracion('montana');
  ok(/<circle cx="54"/.test(ilu) && !/style=|fill=|NaN/.test(ilu) && ilu.includes('aria-hidden="true"'), 'osos: la ilustración de la montaña lleva su osito, decorativo y en el mismo trazo');
  // El sello de 1 BTC lleva la cabeza del oso en vez de la montañita: es otra celda de la foto de la cera. La cifra va encima, en relieve (sombra, filo y cara).
  const cifras = (svg) => [...svg.matchAll(/class="lc-cifra"[^>]*>([^<]+)</g)].map((m) => m[1]);
  ok(lacre(1e8).startsWith('<svg class="lacre con-oso"') && lacre(1e8, { grande: true }).startsWith('<svg class="lacre con-oso grande"'), 'osos: el lacre de 1 BTC lleva la cabeza del oso');
  ok([1e5, 2.5e6, 1e7, 2.5e8, 1e9].every((m) => lacre(m).startsWith('<svg class="lacre"')), 'osos: los demás lacres siguen con su montañita (también 2.5 y 10 BTC)');
  eq([1e5, 2.5e6, 1e8, 2.5e8].map((m) => cifras(lacre(m))), [['100k', '100k', '100k'], ['2.5M', '2.5M', '2.5M'], ['1', '1', '1'], ['2.5', '2.5', '2.5']], 'lacre: la cifra de su etapa, tres veces para el relieve');
  ok(!/NaN|undefined/.test(lacre(1e8)) && lacre(1e8).match(/<[a-z]/g).length === lacre(1e9).match(/<[a-z]/g).length, 'osos: el lacre de 1 BTC tiene los mismos nodos que los demás y sin NaN');
}

// Campamentos 26 y 452 · Los osos en la interfaz: los sueltos son retratos en 3D (`ositos.js`) dentro de un SVG decorativo; en plano quedan los que viven dentro de otro dibujo.
{
  const { NOMBRES_OSITOS, osito } = await import('../app/static/ositos.js');
  ok(NOMBRES_OSITOS.join() === 'lee,mochila,sobre,saludan,confundido,duerme,duermen,celebra,sella,cobija,farolero,invita,puppy,peque', `ositos: los catorce, en el orden de la guía (${NOMBRES_OSITOS})`);
  /** El ancho y el alto de un webp con transparencia (VP8X). */
  const medida = (archivo) => { const b = fs.readFileSync(new URL(`../app/static/${archivo}`, import.meta.url)); return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1, b.length]; };
  const usados = new Set();
  for (const nombre of NOMBRES_OSITOS) {
    for (const [marca, hoy, como] of [['', {}, {}], ['navidad', { navidad: '' }, {}], ['sueno', { sueno: '' }, {}], ['cumple', { navidad: '', sueno: '' }, { cumple: true }]]) {
      globalThis.document = { documentElement: { dataset: hoy } };
      const s = osito(nombre, { tam: 90, ...como });
      const [, archivo, an, al] = s.match(/<image href="[^"]*\/(oso-[a-z-]+\.webp)[^"]*" width="(\d+)" height="(\d+)"\/>/) ?? [];
      const [w, h, pesa] = medida(archivo);
      usados.add(archivo);
      ok(s.startsWith(`<svg class="oso-ilu oso-foto oso-pose-${nombre}"`) && s.includes('aria-hidden="true"') && s.includes('focusable="false"') && s.includes('height="90"') && !/style=|NaN|undefined/.test(s), `ositos: ${nombre}${marca && ` (${marca})`} es un <svg> decorativo con su alto`);
      ok(w === Number(an) && h === Number(al) && s.includes(`viewBox="0 0 ${w} ${h}"`) && pesa < 40_000, `ositos: ${archivo} mide lo que dice el módulo (${w} × ${h}, ${Math.round(pesa / 1000)} KB)`);
      const suya = archivo === `oso-${nombre}-${marca}.webp`;
      ok(s.includes(`data-lleva="${marca}"`) === suya || !marca, `ositos: ${nombre} ${suya ? 'cambia' : 'no cambia'} con «${marca || 'un día cualquiera'}»`);
    }
  }
  delete globalThis.document;
  // (459) Los que no son sueltos: viven dentro de un dibujo (valle3d/red.json).
  for (const [modulo, nombres] of Object.entries({ 'styles.css': ['carga', 'llega'], 'arte-historia.js': ['gal-camara', 'gal-cielo', 'gal-piedra', 'gal-ovillo', 'gal-canoa', 'gal-musica'] })) {
    const codigo = fs.readFileSync(new URL(`../app/static/${modulo}`, import.meta.url), 'utf8');
    for (const n of nombres) { usados.add(`oso-${n}.webp`); ok(codigo.includes(n.replace(/^gal-/, '')) && medida(`oso-${n}.webp`)[2] < 40_000, `ositos: ${n}, en ${modulo}`); }
  }
  // (574) Las tiras de «Mi osito»: los nueve vecinos con sus nueve ropas.
  const { OSITOS } = await import('../app/static/ositos-familia.js'), suCodigo = ['osito-mio.js', 'styles.css'].map((f) => fs.readFileSync(new URL(`../app/static/${f}`, import.meta.url), 'utf8')).join('');
  for (const n of ['vecinos', ...Object.keys(OSITOS).map((k) => `ropa-${k}`)]) { usados.add(`oso-${n}.webp`); ok(suCodigo.includes(n === 'vecinos' ? 'oso-vecinos.webp' : 'oso-ropa-') && medida(`oso-${n}.webp`)[2] < 130_000, `ositos: la tira ${n} se usa y no pesa de más`); }
  const hay = fs.readdirSync(new URL('../app/static/', import.meta.url)).filter((f) => /^oso-.*\.webp$/.test(f));
  ok(hay.length === usados.size && hay.every((f) => usados.has(f)), `ositos: cada retrato se usa y ninguno falta (${hay.length})`);
  ok(osito('no-existe') === '', 'ositos: un nombre que no existe no dibuja nada');
  // (497) Las fotos de «Pulso de la red» y del Observatorio (valle3d/fotos-red.py): cada una se usa y ninguna pesa de más.
  const usos = ['arte-red.js', 'styles.css'].map((f) => fs.readFileSync(new URL(`../app/static/${f}`, import.meta.url), 'utf8')).join('');
  const deRed = fs.readdirSync(new URL('../app/static/', import.meta.url)).filter((f) => /^(foto-)?red-.*\.webp$/.test(f));
  ok(deRed.length === 18 && deRed.every((f) => usos.includes(`"${f}"`) || usos.includes(`'${f.slice(0, -5)}'`)), `red: cada foto se usa (${deRed.length})`);
  ok(deRed.every((f) => fs.statSync(new URL(`../app/static/${f}`, import.meta.url)).size <= (f.startsWith('foto-') ? 62_000 : 35_000)), 'red: ninguna foto pesa de más');
  ok(/ x="69.5" y="0" width="61" height="90"/.test(osito('lee', { tam: 90, pie: [100, 90] })), 'ositos: con `pie`, el osito se para en ese punto del dibujo');

  const P = await import('../app/static/arte-osos-poses.js');
  const { PARTES } = await import('../app/static/arte-osos.js');
  const nodos = (s) => (s.match(/<(svg|g|path)\b/g) || []).length;
  // El eje del saludo en styles.css es el hombro, medido sobre la caja del brazo dibujado.
  // (494) El paseo de la plaza ya es una foto; el brazo aparte se mira en los que acampan, con las mismas piezas.
  const brazo = P.campistas('nieve').match(/<g class="oso-saluda">(.*?)<\/g>/);
  ok(brazo && ['oso-luz', 'oso-medio', 'oso-hocico'].every((c) => brazo[1].includes(`class="${c}"`)), 'poses: el brazo que saluda va aparte (el que se mueve), con su luz, su canto y su manita');
  const lago = P.campistas('nieve').match(/<g class="oso-saluda">(.*?)<\/g>/)[1], k = 1.62, [x0, y0] = [22, 65]; // el del mameluco: su sitio y su talla en `campistas`
  const pts = [...lago.matchAll(/(-?\d+\.\d) (-?\d+\.\d)/g)].map((m) => [(Number(m[1]) - x0) / k, (Number(m[2]) - y0) / k]);
  const eje = (n) => { const v = pts.map((q) => q[n]), min = Math.min(...v); return ((P.SALUDO.de[n] - min) / (Math.max(...v) - min)) * 100; };
  const css = fs.readFileSync(new URL('../app/static/styles.css', import.meta.url), 'utf8').match(/\.oso-saluda \{[^}]*transform-origin: ([\d.]+)% ([\d.]+)%/);
  ok(css && Math.abs(Number(css[1]) - eje(0)) < 1.5 && Math.abs(Number(css[2]) - eje(1)) < 1.5, `poses: el saludo gira desde el hombro (CSS ${css?.[1]}% ${css?.[2]}%, dibujo ${eje(0).toFixed(1)}% ${eje(1).toFixed(1)}%)`);
  const h = P.huella({ tam: 30 });
  ok(nodos(h) === 2 && h.includes('class="oso-ilu oso-huella"') && h.includes('aria-hidden="true"') && !/style=|NaN/.test(h), 'poses: la huella es un solo trazo, decorativa');
  ok(['arco', 'elipse', 'canto', 'CAB', 'PIEZAS', 'CARA', 'ROPA'].every((k) => k in PARTES) && PARTES.PIEZAS.length > 8, 'poses: salen de las mismas piezas que los osos de la cumbre (PARTES)');
  const fuente = fs.readFileSync(new URL('../app/static/arte-osos-poses.js', import.meta.url), 'utf8');
  ok(!/\b(document|window|localStorage)\b/.test(fuente.replace(/\/\/.*$/gm, '')), 'poses: el módulo es puro (sin DOM)');
}

// Campamentos 77, 78 y 83 · La familia en el mapa de «Próxima etapa».
{
  const { campamentoMeta } = await import('../app/static/lib.js');
  const pasos = [25, 74, 101, 50].map((satsAcum, i) => ({ fecha: `2026-05-0${i + 1}`, satsAcum }));
  eq(pasos.map((_, i) => campamentoMeta(pasos.slice(0, i + 1), 100).fase), [1, 2, 4, 4], '83 · el campamento recuerda su construcción aunque se venda');
  eq(campamentoMeta(pasos, 100), { pico: 101, llegada: '2026-05-03', fase: 4 }, '83 · primera llegada independiente de los siguientes movimientos');
  eq(campamentoMeta(pasos.slice(0, 2), 100), { pico: 74, llegada: '', fase: 2 }, '83 · al corregir el libro se reconstruye la obra');
  eq(campamentoMeta([], 100), { pico: 0, llegada: '', fase: 0 }, '83 · la nueva cumbre empieza en la base');
  const { cumbreIlustrada, BANDERAS, LUGARES, postalLugar } = await import('../app/static/arte-cumbres.js');
  const miniaturas = Object.keys(LUGARES).map(postalLugar);
  ok(new Set(miniaturas).size === 4 && miniaturas.every(s => !/undefined|NaN|style=/.test(s)), '419 · cuatro lugares distintos para el editor');
  for (const tipo of ['personal', 'familia']) {
    const vistas = Object.keys(BANDERAS).flatMap((b) => Array.from({ length: 5 }, (_, fase) => cumbreIlustrada(tipo, b, fase)));
    ok(new Set(vistas).size === 20 && vistas.every((s) => !/undefined|NaN|style=/.test(s) && s.includes('aria-hidden="true"')), `83 · cuatro banderas y cinco fases de construcción para ${tipo}`);
    const refugio = tipo === 'familia' ? 'cm-cabana' : 'cm-observatorio';
    ok(vistas.every((s,i) => s.includes('cm-tienda') === (i%5 < 2) && s.includes(refugio) === (i%5 >= 2)), `419 · la tienda da paso al refugio de ${tipo}`);
    // Cada lugar, cada etapa y la fiesta de la llegada tienen su foto, y la hoja de estilos la pone (494).
    const fotos = Object.keys(LUGARES).flatMap((l) => [0, 1, 2, 3, 4, 5].map((f) => `foto-cumbre-${tipo}-${l}-${f}`)), hoja = fs.readFileSync(new URL('../app/static/styles.css', import.meta.url), 'utf8');
    ok(fotos.every((f) => fs.existsSync(new URL(`../app/static/${f}.webp`, import.meta.url)) && hoja.includes(`.${f} { background-image:url("${f}.webp"); }`)), `494 · las veinticuatro fotos de la cumbre ${tipo}`);
    ok(Object.keys(LUGARES).every((l) => [0, 1, 2, 3, 4].every((f) => cumbreIlustrada(tipo, 'sol', f, l).includes(`foto-cumbre-${tipo}-${l}-${f} `))) && cumbreIlustrada(tipo, 'sol', null).includes('cm-portada'), `494 · la lámina de ${tipo} pide la de su lugar y su etapa`);
    eq(vistas.filter((s) => s.includes('cm-hito')).length, 4, `83 · el monumento ${tipo} solo aparece en la última fase`);
  }
  const { PARTES, OSOS, osos } = await import('../app/static/arte-osos.js');
  const { paradaTramo, pintarRefugio } = await import('../app/static/arte-refugio.js');
  ok(new Set(OSOS.map((q) => JSON.stringify(PARTES.familia[q].cumbre))).size === 3, '77 · cada uno tiene su propia silueta');
  for (const quien of OSOS) {
    const svg = osos([{ quien, x: 0, y: 0 }], { aurora: true });
    const piezas = (clase) => svg.match(new RegExp(`class="oso-${clase}" d="([^"]+)"`))[1].split('M').length - 1;
    eq([piezas('hocico'), piezas('hocico-arriba')], [3, 3], `77 · ${quien} mueve solo el hocico y las dos mejillas`);
  }
  const momentos = [['amanecer', true, 0], ['dia', false, 0], ['dia', false, 1], ['atardecer', false, 0], ['atardecer', true, 0], ['noche', true, 0]];
  for (const [desde, casa] of [[5e5, 'cabana'], [1e6, 'mirador'], [1e7, 'observatorio']]) {
    const escenas = momentos.map(([cielo, lluvia, hechas]) => paradaTramo(desde, hechas, cielo, lluvia));
    eq(escenas.map((p) => p.actividad), ['cafe', 'lectura', 'mariposa', 'merienda', 'lluvia', 'fogata'], `78 · día y clima en ${casa}`);
    const nevada = paradaTramo(desde, 1, 'dia', false, 'navidad');
    const nieve = pintarRefugio(nevada);
    ok(nevada.actividad === 'nieve' && ['tr-bola', 'tr-muneco', 'tr-polvo'].every((c) => nieve.includes(c)) && nieve.split('<path').length < 48 && !/undefined|NaN|style=/.test(nieve), `78 · juego de nieve en ${casa}`);
    eq(momentos.map(([c, l, h]) => paradaTramo(desde, h, c, l, 'navidad').actividad), ['cafe', 'nieve', 'nieve', 'merienda', 'lluvia', 'fogata'], `78 · la nieve respeta el horario y la lluvia en ${casa}`);
    const historia = Array.from({ length: 8 }, (_, i) => paradaTramo(desde, 1, 'dia', false, '', `2026-02-${16 + i}`));
    eq(historia.map((e) => e.actividad), ['siembra', 'riego', 'mariposa', 'pesca', 'siembra', 'riego', 'lectura', 'pesca'], `78 · dos floraciones distintas en ${casa} sin cambiar el saldo`);
    ok(historia.map(pintarRefugio).every((s) => s.split('<path').length < 48 && !/NaN|undefined|style=/.test(s)), `78 · presupuesto del jardín en ${casa}`);
    const svgs = escenas.map(pintarRefugio);
    ok(['tr-carrera', 'tr-huella', 'tr-pie-i', 'tr-pie-d', 'tr-aleteo'].every((c) => svgs[2].includes(c)) && !svgs[1].includes('tr-pie'), `78 · persigue la mariposa en ${casa}, con dos patas, huellas y alas solo en su escena`);
    ok(escenas.every((p) => p.refugio === casa) && new Set(svgs).size === 6 && svgs.every((s) => s.includes('aria-hidden="true"') && s.includes('class="oso oso-') && !/NaN|undefined|style=/.test(s) && s.split('<path').length < 48), `83 · ${casa} tiene seis escenas decorativas en una capa pequeña`);
  }
}

// Campamento 31 · «Tú» sube como oso: el osito de «Tú» (un cuarto osito, sin la ropa de los tres, con su mochila y correas naranjas).
{
  const O = await import('../app/static/arte-osos.js');
  const s = O.osoTu({ k: 1.5 }), c = O.osoTu({ k: 1.5, cumple: true }), b = O.osoTu({ k: 1, bajo: '<ellipse class="yo-punto"/>' });
  const nodos = (x) => (x.match(/<(g|path|ellipse)\b/g) || []).length;
  ok(s.includes('class="oso oso-tu"') && ['oso-mochila', 'oso-correa', 'oso-palo', 'oso-hocico', 'oso-rasgos'].every((k) => s.includes(`class="${k}"`)) && !/oso-marino|oso-cinta|oso-celeste/.test(s), 'tú: el osito lleva su mochila, sus correas y su palito, y nada de la ropa de los tres');
  ok(s.includes('oso-bufanda v-navidad') && !s.includes('oso-gorro"') && c.includes('class="oso-gorro"'), 'tú: la bufanda de Navidad va dibujada (el CSS la enseña) y el gorrito solo con cumpleaños');
  ok(/<g class="tu-festeja">.*<\/g><\/g>$/.test(s) && !/style=|NaN/.test(s) && nodos(s) <= 16, `tú: los brazos alzados en su grupo, sin estilos en línea (${nodos(s)} nodos)`);
  ok(b.indexOf('yo-punto') > b.indexOf('oso-pie') && b.indexOf('yo-punto') < b.indexOf('oso oso-tu'), 'tú: la pisada va entre la sombra y el osito');
  const pts = [...s.matchAll(/(-?\d+\.\d) (-?\d+\.\d)/g)].map((m) => [Number(m[1]) / 1.5, Number(m[2]) / 1.5]);
  ok(pts.every(([x, y]) => x >= O.CAJA_TU.x0 - 0.1 && x <= O.CAJA_TU.x1 + 0.1 && y >= O.CAJA_TU.y0 - 0.1 && y <= O.CAJA_TU.y1 + 0.1), 'tú: todo el osito (también los brazos alzados y la sombra) cabe en su caja');
}

// Campamento 33 · Los de la cumbre se estiran por la mañana: cuándo (pura) y los brazos (un trazo por oso, dentro del contorno).
{
  const L = await import('../app/static/lib.js'), O = await import('../app/static/arte-osos.js');
  eq([6.99, 7, 7 + 0.9 / 60, 7 + 1 / 60, 7 + 5 / 60, 7.5, 7 + 59 / 60, 8, 12].map(L.estiranLosOsos), [false, true, true, false, true, true, false, false, false], 'estira: de 7 a 8, el primer minuto de cada cinco');
  const s = O.osos([{ x: 0, y: 0, s: 1, quien: 'grande' }, { x: 12, y: 2, s: 0.7, quien: 'chico' }], { k: 1 });
  ok((s.match(/class="oso-brazos"/g) || []).length === 2 && !/NaN/.test(s), 'estira: un trazo de brazos alzados por oso');
  const brazos = [...s.matchAll(/class="oso-brazos" d="([^"]+)"/g)][0][1], pts = [...brazos.matchAll(/(-?\d+\.\d) (-?\d+\.\d)/g)].map((m) => [Number(m[1]) / O.K_OSO, Number(m[2]) / O.K_OSO]);
  const xs = pts.map((q) => Math.abs(q[0])), ys = pts.map((q) => q[1]), px = Math.max(...O.PUNTAS_ESTIRA.map((q) => Math.abs(q[0]))), py = Math.min(...O.PUNTAS_ESTIRA.map((q) => q[1]));
  ok(Math.max(...xs) <= px + 0.15 && Math.min(...ys) >= py - 0.15 && Math.max(...xs) > 8, `estira: los brazos salen por fuera de la cabeza (${Math.max(...xs).toFixed(1)}) y sus puntas, las que se comprueban contra la montaña, los cubren`);
}

// Pulido del pueblo: las casas no se montan unas sobre otras ni sobre la iglesia, en ningún tamaño ni con la luz de ningún lado. La fila
// de atrás va en su terraza (su fachada se ve por encima de los tejados de delante) y se pinta antes que la iglesia y que el frente.
{
  const P = await import('../app/static/arte-pueblo.js');
  const CONF = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 420, pts: [[420, 360], [600, 300], [470, 220], [560, 60]], lago: null, techo: 120 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1300, forma: 'esc', by: 1190, bx: 900, pts: [[900, 1190], [1500, 1000], [1000, 800], [1550, 100]], lago: null, techo: 600 },
  ];
  const cruza = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const fallos = [];
  let atras = 0;
  for (const c of CONF) for (const sol of [1, -1]) {
    const sp = P.sitiosPueblo({ ...c, sol }), u = sp.u, nom = `${c.W} ${c.forma} sol ${sol}`;
    const ig = sp.iglesia && P.cajaIglesia(sp.iglesia.x, sp.iglesia.s, u, sp.yg, sol);
    const fr = sp.piezas.filter((q) => q.tipo === 'casa').map((q) => P.cajaCasa(q.x, sp.yg, q.s, q.i, u, sol));
    const at = sp.atras.map((a) => P.cajaCasa(a.x, a.y, a.s, a.i, u, sol));
    atras += at.length;
    for (const [i, a] of at.entries()) {
      if (ig && cruza(a, ig)) fallos.push(`${nom}: la de atrás ${i} detrás de la iglesia`);
      if (at.slice(i + 1).some((b) => cruza(a, b))) fallos.push(`${nom}: dos de atrás juntas`);
      const tapa = Math.max(0, ...fr.filter((f) => a.x0 < f.x1 && a.x1 > f.x0).map((f) => Math.max(0, a.y1 - Math.max(a.ym, f.y0)) / (a.y1 - a.ym)));
      if (tapa > 0.4) fallos.push(`${nom}: la de atrás ${i} con el ${Math.round(tapa * 100)} % de la fachada tapada por un tejado de delante`);
    }
    for (const [i, a] of fr.entries()) if ((ig && cruza(a, ig)) || fr.slice(i + 1).some((b) => cruza(a, b))) fallos.push(`${nom}: la de delante ${i} se monta en otra o en la iglesia`);
    const svg = P.pueblo(sp, { ventanas: 3 });
    if (svg.indexOf('v-ig-lado') < svg.lastIndexOf('v-terraza') || (sp.atras.length && !svg.includes('v-terraza'))) fallos.push(`${nom}: la fila de atrás no se pinta antes que la iglesia`);
  }
  eq(fallos, [], `pulido del pueblo: ninguna casa sobre la iglesia ni sobre otra, la fila de atrás con su fachada a la vista y pintada antes (${atras} casas de atrás en 12 casos)`);
  const sp = P.sitiosPueblo({ ...CONF[1], sol: 1 });
  const evita = P.pueblo(sp, { evitar: [sp.xFin, sp.xFin + 30 * sp.u] }), sin = P.pueblo(sp, {});
  ok(sin.includes('copa v-fuego') && !evita.includes('copa v-fuego'), 'pulido del pueblo: si el árbol del primer día está al final de la calle, el árbol de fuego no se pone (los dos troncos parecían una persona)');
}

/** (Campamento 41) Los turnos de la Navidad entera (cielo.js: turnoFiesta). */
const NAVIDAD41 = ['nb-madruga', 'nb-compras', 'nb-tamales', 'nb-cena', 'nb-misa', 'nb-doce', 'n25-polvora', 'n25-estrena', 'n25-recalentado', 'n25-paseo', 'n25-fresca', 'f31-limpia', 'f31-estreno', 'f31-cena', 'f31-espera', 'f31-doce', 'e1-polvora', 'e1-barre', 'e1-visitas', 'e1-fresca', 'e6-guarda'];
// 233 · Los oficios de la calle siguen el calendario del valle. El turno
// de la mañana puede cambiar sin interrumpir una escena que sigue igual.
{
  const V = await import('../app/static/arte-vecinos.js');
  const cara = (t) => V.vecinos([{ t, x: 0, y: 0, k: 6 }]).tonos.rasgo;
  ok(cara('delantal') !== cara('delantalSaluda'), '233 · los ojos sonríen al saludar');
  const dos = V.cajaVecino({t:'abrazo', x:0, y:0, k:1/V.E});
  ok(dos.x1 > 4.6 && dos.x0 < -4.6, '233 · hay sitio para dos caras dentro del abrazo');
  for (const t of ['panadero','maestra','vendedoraSaluda','pescadorSaluda','bombo','guitarra','brindis','abrazo']) {
    const elenco = [-1, 1].map(f=>({t, x:f*80, y:40, k:5, f}));
    const arte = V.svgVecinos(elenco);
    ok(!/NaN|undefined|Infinity/.test(arte) && (arte.match(/<path/g) || []).length <= V.TONOS.length + 1, `233 · ${t} comparte los trazos de la calle`);
  }
  const { oficioDeCalle } = await import('../app/static/arte-oficios.js');
  const calle = (i,t,h,lluvia=false) => oficioDeCalle(i,t,h,lluvia);
  eq([6.5,7.25].map(h=>calle(0, h<7?'amanece':'manana', h)), ['flores','flores'], '233 · el saludo de la plaza no se reinicia a las siete');
  eq([0,1,2,3].map(i=>calle(i,'manana',10)), ['flores','fruta','maestra','correo'], '233 · a media mañana las cuatro calles tienen sus propios oficios');
  eq([0,1,2,3].map(i=>calle(i,'duerme',2)), ['','','',''], '233 · los vecinos descansan de madrugada');
  eq([0,1,2,3].map(i=>calle(i,'ss-silencio',12)), ['','','',''], '233 · se respeta el silencio');
  eq([0,1,2,3].map(i=>calle(i,'tp-lluvia',16,true)), ['','comal','',''], '233 · con lluvia solo se trabaja bajo techo');
  eq(calle(0,'desfile',8),'banda','233 · la banda toca en septiembre');
  eq(calle(0,'ag-plaza',17),'musica','233 · serenata de feria');
  eq(calle(1,'pupusas',19),'comal','233 · por la tarde, pupusas');
  eq(calle(2,'tp-cuentos',20),'cuentos','233 · cuentos a la luz de la luna');
}

// 235 · Una sola temporada y varias escenas, según el turno que ya
// eligió el calendario. Las posadas respetan la preferencia del pueblo.
{
  const N = await import('../app/static/arte-navidad.js');
  const fase = (turno,md='12-01',activo=true) => N.escenaNavidena(turno,md,activo);
  eq(['11-30','12-01','12-14','12-15','01-06','01-07'].map(md=>fase('manana',md,md>='12' || md<='01-06')),
    ['','mercado','mercado','mercado','reyes',''], '235 · todo desde el día 1, sin segundo encendido');
  eq(['posada','tp-posada','nb-tamales','nb-cena','nb-misa','nb-doce','n25-estrena','f31-cena','f31-espera','f31-doce','e1-visitas','e6-guarda']
    .map(t=>fase(t)), ['mercado','posada','tamales','cena','misa','abrazo','regalos','fiesta','espera','nuevo','visitas','reyes'],
    '235 · la fiesta cambia con las horas, del primer farol al día de Reyes');
  eq(fase('posada','12-18'),'mercado','235 · con las posadas desactivadas se mantiene la decoración');
  ok(!N.mesaDePlaza('cena','cumple') && !N.mesaDePlaza('regalos','millon') && N.mesaDePlaza('cena','mercado'),
    '235 · la mesa cede su sitio a un cumpleaños o a un bloque confirmado');
  const cumple = {id:'cumple', titulo:'Cumpleaños en el valle'};
  ok(N.detalleNavideno('cena',0,cumple).includes(cumple.titulo) && N.detalleNavideno('cena',0).includes('tamales'),
    '235 · se narra la fiesta que se ve en primer plano');
  ok(!N.escenaNavidena('tp-posada','12-18',false),'235 · sin temporada no se construyen adornos');
}

// Campamento 35 · El Pueblo de los Osos: los turnos (cielo.js), el reparto y el dibujo de los vecinos (arte-vecinos.js).
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), estilo: {}, toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty(k, v) { raiz.estilo[k] = v; } } };
  const avisos = [];
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent: (ev) => avisos.push(ev.type) };
  ctx.window = ctx;
  almacen['libro.dia'] = '2026-10-14'; almacen['libro.hora'] = '13';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  const t0 = raiz.dataset.turno;
  almacen['libro.hora'] = '13.5'; C.aplicar(); almacen['libro.hora'] = '14'; C.aplicar();
  ok(t0 === 'siesta' && raiz.dataset.turno === 'tp-lluvia' && avisos.filter((x) => x === 'libro:turno').length === 1, `pueblo 35: <html data-turno> y un solo aviso «libro:turno» al cambiar de turno (${JSON.stringify(avisos)})`);
  const V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  // (Campamento 40) El día entero: antes del alba, la tortillera, la salida de la escuela, la siesta desde las 12:30, la vuelta del cantón
  // (16:00) y la fresca (20:00–22:00).
  eq([2, 4.4, 4.5, 5, 6.9, 7, 11.4, 11.5, 11.9, 12, 12.4, 12.5, 13.9, 14, 15.9, 16, 17.7, 17.75, 19.9, 20, 21.9, 22].map((h) => C.turno('2026-10-14', h)),
    ['duerme', 'duerme', 'alba', 'amanece', 'amanece', 'manana', 'manana', 'tortillas', 'tortillas', 'salida', 'salida', 'siesta', 'siesta', 'tp-lluvia', 'tp-lluvia', 'tp-lluvia', 'tp-lluvia', 'tp-charcos', 'pupusas', 'fresca', 'fresca', 'duerme'], 'pueblo 35 (40): los turnos de un miércoles de octubre (44: la tarde de lluvia y los charcos al escampar)');
  eq([['2026-10-17', 12.2], ['2026-10-18', 12.2], ['2026-11-25', 12.2], ['2026-09-15', 12.2]].map(([f, h]) => C.turno(f, h)), ['tortillas', 'tortillas', 'tortillas', 'p15-plaza'], 'pueblo 40: sin escuela (sábado, domingo, vacaciones, el 15 de septiembre) no hay salida: sigue la tortillera (42: el 15, la plaza llena de su guion)');
  eq([['2026-10-18', 10.5], ['2026-11-16', 9], ['2027-01-15', 9], ['2027-01-18', 9]].map(([f, h]) => C.turno(f, h)), ['mananaLibre', 'mananaLibre', 'mananaLibre', 'manana'], 'pueblo 35: el domingo (después de misa) y las vacaciones (15 nov – 15 ene), los oseznos salen desde la mañana');
  let malos = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10), sem = new Date(t).getUTCDay();
    for (let h = 0; h < 24; h += 0.25) {
      const x = C.turno(f, h);
      const fi = C.turnoFiesta(f.slice(5), h); // (41) los días de la Navidad entera tienen su guion (y su medianoche)
      if (fi) { if (x !== fi) malos++; continue; }
      const fa = C.turnoDelAnio(f, h); // (42) y las fiestas del resto del año, el suyo (solo de 5:00 a 22:00)
      if (fa) { if (x !== fa || h >= 22 || h < 5) malos++; continue; }
      if (!['duerme', 'alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'misa', 'mercado', 'desfile', 'posada', 'tp-mangos', 'tp-mejenga', 'tp-atolada', 'tp-posada', 'tp-cuentos', 'tp-lluvia', 'tp-charcos'].includes(x) || ((h >= 22 || h < 4.5) !== (x === 'duerme')) || ((h >= 4.5 && h < 5) !== (x === 'alba')) || (['manana', 'salida'].includes(x) && (sem === 0 || sem === 6 || C.vacaciones(f)))) malos++;
    }
  }
  eq(malos, 0, 'pueblo 35 (40): en cada cuarto de hora de un año, un turno válido; de noche nadie (de 4:30 a 5:00, solo el panadero); la escuela solo entre semana fuera de vacaciones');
  const CONF = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  // (41) Con los turnos de la Navidad entera (y sin la estampa de antes, `nochebuena`).
  const aPie = { t: 'vecino', x: 37, y: 50, k: 2 }, enBici = { ...aPie, t: 'panadero' };
  const marcha = V.svgVecinos([aPie], { marcha: true }), bici = V.svgVecinos([enBici], { marcha: true });
  ok(['v-paso-i', 'v-paso-d', 'v-zancada'].every((c) => marcha.includes(c)) && bici.includes('v-paso-pedal') && !bici.includes('v-zancada'),
    '78: la marcha separa ambas patas del tronco y el ciclista mueve el pedal');
  eq(V.svgVecinos([aPie, enBici], { marcha: true }), V.svgVecinos([aPie, enBici]), '78: el reparto quieto mantiene el coste de un trazo por tono');
  const TURNOS = ['duerme', 'alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'misa', 'mercado', 'desfile', 'posada', ...NAVIDAD41], fallos = [];
  for (const c of CONF) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const t of TURNOS) for (const hilos of [0, 3, 6]) {
      const l = V.reparto(lug, t, { hilos }), fig = l.filter((v) => !V.COSAS.has(v.t)), svg = V.svgVecinos(l, { sol });
      if (fig.length > V.MAX_VECINOS) fallos.push(`${c.W} ${t}: ${fig.length} figuras`);
      if (/style=|NaN/.test(svg) || !(svg.match(/class="([^"]+)"/g) || []).every((x) => /^class="v-vo-[a-z0-9]+"$/.test(x)) || (svg.match(/<path/g) || []).length > V.TONOS.length + 1) fallos.push(`${c.W} ${t}: el SVG`);
      if (l.some((v) => !V.PERSONAJES.includes(v.t) || !Number.isFinite(v.x + v.y + v.k))) fallos.push(`${c.W} ${t}: alguien sin sitio`);
      if (V.reparto(lug, t, { hilos: 0 }).length !== l.length) fallos.push(`${c.W} ${t}: los hilos cambian cuántos hay`);
      if (l.filter((v) => v.hilo).some((v) => v.t !== 'oseznoArriba')) fallos.push(`${c.W} ${t}: un hilo sin manita alzada`);
    }
  }
  eq(fallos, [], 'pueblo 35: en cada tamaño, luz y turno, ocho figuras como mucho, solo trazos `v-vo-…` (uno por tono y la sombra), todos en su sitio; las piscuchas no cambian cuántos hay');
  const lug = P.lugaresPueblo(P.sitiosPueblo({ ...CONF[1], sol: 1 })), quien = (t) => V.reparto(lug, t).map((v) => v.t);
  ok(quien('duerme').length === 0 && quien('manana').every((t) => !t.startsWith('osezno')) && quien('tarde').filter((t) => t.startsWith('osezno')).length === 5 && quien('tarde').includes('pelota'), 'pueblo 35: de noche nadie en la calle (103); entre semana por la mañana, los oseznos en la escuela; por la tarde, cinco en la plaza con su pelota (104)');
  ok(quien('pupusas').includes('pupusera') && V.luzPupusa(V.reparto(lug, 'pupusas')) && !V.luzPupusa(V.reparto(lug, 'tarde')) && quien('amanece').includes('panadero') && quien('amanece').includes('estira'), 'pueblo 35: al anochecer la pupusera con su luz (105); al amanecer, el panadero en su bicicleta y el que se estira (106)');
  const conHilos = V.reparto(lug, 'tarde', { hilos: 2 }).filter((v) => v.hilo);
  ok(conHilos.length === 2 && conHilos.every((v) => v.f === 1) && conHilos.map(V.manoDe).every(([x, y], i) => x > conHilos[i].x && y < conHilos[i].y - 2 * conHilos[i].k * V.OSEZNO), 'pueblo 35: los oseznos que sostienen las piscuchas, con la manita arriba y hacia ellas');
}

// Pulido de la iglesia y el paisaje bajo: cada casa bien construida (el tejado asienta en su pared y cubre su ancho, el hastial llega a
// la cumbrera, la puerta y las ventanas dentro de la fachada y sin pisarse, la puerta de la talla de un vecino oso, la chimenea sobre su
// tejado y más alta que la cumbrera), en todas las casas, tallas y con la luz de cada lado.
{
  const P = await import('../app/static/arte-pueblo.js');
  const dentro = ([x, y], pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const caja = (pol) => ({ x0: Math.min(...pol.map((q) => q[0])), x1: Math.max(...pol.map((q) => q[0])), y0: Math.min(...pol.map((q) => q[1])), y1: Math.max(...pol.map((q) => q[1])) });
  const fallos = [];
  for (let i = 0; i < 7; i++) for (const s of [1, 0.86, 0.72, 0.7, 0.64]) for (const sol of [1, -1]) {
    const c = P.piezasCasa(100, 500, s, i, 3, sol), k = c.k, f = caja(c.frente), t = caja(c.techo), pu = caja(c.puerta), nom = `casa ${i} al ${s} (luz ${sol})`;
    if (!(t.x0 <= f.x0 + 0.01 && t.x1 >= f.x1 - 0.01)) fallos.push(`${nom}: el tejado no cubre la pared`);
    if (Math.abs(Math.max(c.techo[0][1], c.techo[1][1]) - (f.y0 + 0.9 * k)) > 0.05) fallos.push(`${nom}: el alero no asienta en lo alto de la pared`);
    if (!(t.y0 < f.y0)) fallos.push(`${nom}: la cumbrera no queda encima de la pared`);
    if (Math.hypot(c.lado[3][0] - c.techo[2][0], c.lado[3][1] - c.techo[2][1]) > 0.05) fallos.push(`${nom}: el hastial no llega a la cumbrera`);
    if (!(pu.x0 >= f.x0 && pu.x1 <= f.x1 && Math.abs(pu.y1 - f.y1) < 0.05 && pu.y0 > f.y0)) fallos.push(`${nom}: la puerta fuera de su fachada`);
    // Del borde de la teja a la cornisa hay 0.52. El marco sobresale 0.46 por encima del arco.
    if (pu.y0 - t.y1 < k) fallos.push(`${nom}: el marco de la puerta corta la cornisa`);
    if ((pu.y1 - pu.y0) / k < 0.85 * 6.7) fallos.push(`${nom}: la puerta mucho más baja que un vecino oso (6.7)`);
    for (const v of c.ventanas.map(caja)) if (!(v.x0 >= f.x0 && v.x1 <= f.x1 && v.y0 > f.y0 && v.y1 < f.y1) || (v.x0 < pu.x1 && v.x1 > pu.x0)) fallos.push(`${nom}: una ventana fuera de la fachada o sobre la puerta`);
    const ch = caja(c.chimenea), pie = [(c.chimenea[0][0] + c.chimenea[1][0]) / 2, (c.chimenea[0][1] + c.chimenea[1][1]) / 2 - 0.5 * k];
    if (!dentro(pie, c.techo) || !(ch.y0 < t.y0)) fallos.push(`${nom}: la chimenea no sale del tejado`);
    if (!(c.humo[1] < ch.y0 + 0.01 && c.humo[0] > ch.x0 && c.humo[0] < ch.x1)) fallos.push(`${nom}: el humo no sale de la chimenea`);
  }
  eq(fallos, [], 'pulido: las siete casas, en sus cinco tallas y con la luz de cada lado, bien construidas (tejado, hastial, puerta, ventanas, chimenea y humo)');
  // La milpa (campamento 22B): fuera del pueblo; si no cabe ni delante ni al pie del bosque, no hay milpa en ese tamaño.
  const borde = P.bordeLlano({ W: 1440, H: 774, forma: 'esc', by: 708, bx: 466 });
  const cmE = P.campos({ borde, yAbajo: 720, x0: -6, x1: 476, k: 2, vx: 890, evitar: [20, 620], ancho: 1440, techoPueblo: 610 });
  const cmL = P.campos({ borde, yAbajo: 720, x0: -6, x1: 476, k: 2, vx: 890 });
  ok(cmL.milpa && (!cmE.milpa || cmE.milpa.x + cmE.milpa.w < 20 || cmE.milpa.x > 620 || cmE.milpa.y + cmE.milpa.h < 610) && cmE.svg === cmL.svg, `pulido: la milpa no cae detrás ni debajo del pueblo, y los campos se ven igual (${JSON.stringify(cmE.milpa && [cmE.milpa.x, cmE.milpa.y].map(Math.round))})`);
  // El reloj de sol (campamento 16) no pone sus piedritas en la calle del pueblo.
  const A = await import('../app/static/arte.js');
  // (Campamento 39) Las piedritas van en dos trazos: el centro de cada una es su «M x y» más su radio «a».
  const rel = A.relojDeSol(890, 716, 1440, [20, 620]), xs = [...rel.matchAll(/M([\d.]+) [\d.]+a([\d.]+)/g)].map((m) => Number(m[1]) + Number(m[2]));
  ok(xs.length >= 6 && xs.every((x) => x < 16 || x > 624), `pulido: el reloj de sol se estrecha y no pisa la calle del pueblo (${xs.length} piedritas)`);
}

// Campamento 36 · El calendario del pueblo: la misa del domingo (con el padre), el sábado de plaza, el desfile del 15 de septiembre, los
// vecinos frente al nacimiento en Navidad y las estrellitas de Nochebuena y del 31. Cada fecha, otro reparto de los mismos osos.
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), estilo: {}, toggleAttribute() {}, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  eq([['2026-10-18', 7.4], ['2026-10-18', 8], ['2026-10-18', 10], ['2026-10-17', 7], ['2026-10-17', 11.9], ['2026-10-17', 12], ['2026-09-15', 9], ['2026-09-15', 12], ['2026-12-10', 19], ['2027-01-06', 19], ['2027-01-07', 19], ['2026-12-24', 18], ['2026-12-24', 23.5], ['2026-12-25', 0.5], ['2026-12-25', 1.5], ['2026-12-31', 20], ['2027-01-01', 0.9]].map(([f, h]) => C.turno(f, h)),
    ['mananaLibre', 'misa', 'mananaLibre', 'mercado', 'mercado', 'tortillas', 'desfile', 'p15-plaza', 'posada', 'posada', 'pupusas', 'nb-cena', 'nb-misa', 'nb-doce', 'duerme', 'f31-cena', 'f31-doce'], 'pueblo 36: la misa del domingo, el sábado de plaza, el desfile, la posada de Navidad y (41) el guion de Nochebuena y del 31 (hasta la 1:00); (42) al acabar el desfile, la plaza llena del 15');
  const lug = P.lugaresPueblo(P.sitiosPueblo({ W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400, sol: 1 })), quien = (t) => V.reparto(lug, t).map((v) => v.t);
  ok(quien('misa').includes('cura') && quien('misa').filter((t) => t === 'espaldas').length === 2, `pueblo 36: el domingo dos vecinos de espaldas camino de la puerta y el padre en ella (${quien('misa')})`);
  ok(quien('mercado').filter((t) => t === 'vendedora').length === 2 && !quien('mercado').includes('minutero'), 'pueblo 36: el sábado, dos vendedoras con su canasto y más vecinos (sin puestos ni el de las minutas)');
  ok(quien('desfile').includes('abanderado') && quien('desfile').includes('bombo') && /v-vo-azul/.test(V.svgVecinos(V.reparto(lug, 'desfile'))) && !/v-vo-azul/.test(V.svgVecinos(V.reparto(lug, 'tarde'))), 'pueblo 36: el 15 de septiembre, el abanderado con la azul y blanco y el del bombo (el azul, solo ese día)');
  ok(quien('nb-cena').filter((t) => t === 'oseznoLuz').length === 3 && (V.svgVecinos(V.reparto(lug, 'nb-cena')).match(/v-vo-brasa" d="([^"]*)"/)?.[1].match(/M/g) || []).length >= 3, 'pueblo 36 (41): en la cena de Nochebuena, tres oseznos con su estrellita');
  // Frente al nacimiento, con aire: la osa de espaldas no toca el portal (su techo mide 8.6 unidades a cada lado de su centro).
  for (const sol of [1, -1]) {
    const sp = P.sitiosPueblo({ W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400, sol }), pz = sp.piezas.find((q) => q.tipo === 'plaza');
    const k = sp.u * pz.s, w = 30 * k, xp = pz.xr + w * 0.42 + w * 0.62, osa = V.reparto(P.lugaresPueblo(sp), 'posada').find((v) => v.t === 'espaldas');
    const c = V.cajaVecino(osa), aire = sol > 0 ? xp - 8.6 * 0.9 * k - c.x1 : c.x0 - (xp + 8.6 * 0.9 * k);
    ok(aire >= 2 * k, `pueblo 36: en Navidad la osa mira el nacimiento con aire (${(aire / k).toFixed(1)} unidades, luz ${sol})`);
  }
}

// Campamento 37 · El pueblo se mueve: un solo actor por turno, en su capa (la que barre por la mañana entre semana, la pelota de la tarde).
{
  const V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  const lug = P.lugaresPueblo(P.sitiosPueblo({ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270, sol: 1 }));
  const actores = (t) => V.reparto(lug, t).filter((v) => v.actor).map((v) => `${v.t}:${v.actor}`);
  eq(['manana', 'tarde', 'mananaLibre', 'misa', 'pupusas', 'duerme'].map((t) => actores(t).join()), ['escoba:barre', 'pelota:pelota', '', '', '', ''], 'pueblo 37: un solo actor por turno: la que barre entre semana por la mañana y la pelota de la tarde');
}

// Campamento 38 · Lo que cambia de la app de hoy: el pescador del cayuco es un oso (120) y la descripción de la montaña dice «osos» (121).
{
  const L = await import('../app/static/lib.js'), A = await import('../app/static/arte-valle.js');
  const tv = L.textoValle({ luces: 3 }), sin = L.textoValle({ luces: 3, milpa: false });
  ok(/En el pueblo, los vecinos son osos polares\./.test(tv) && !/\b(tu|tus|tú)\b/i.test(tv) && /con su milpa/.test(tv) && !/milpa/.test(sin), 'pueblo 38: la descripción de la montaña dice que los vecinos son osos polares (sin tutear) y nombra la milpa solo si está');
  const vl = A.vidaLago({ cx: 300, cy: 600, rx: 80, ry: 12, k: 1.4 });
  ok(/class="v-cy-cuerpo v-cy-oso"/.test(vl) && /class="v-cy-cuerpo v-cy-sombrero"/.test(vl) && !/style=|NaN/.test(vl), 'pueblo 38: el pescador del cayuco es un oso con su sombrero (y de noche, como siempre, se esconde con el cayuco)');
}

// Campamento 39 · Hacer sitio 2: los cohetes solo en su hora (125), las luciérnagas más livianas (127) y el reloj de sol en dos trazos (128).
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const avisos = [];
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent: (ev) => avisos.push(ev.type) };
  ctx.window = ctx;
  almacen['libro.dia'] = '2026-12-24'; almacen['libro.hora'] = '21';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  eq([['2026-12-24', 23.6], ['2026-12-24', 23.67], ['2026-12-25', 0.2], ['2026-12-25', 0.66], ['2026-12-25', 0.67], ['2026-12-31', 23.7], ['2027-01-01', 0.5], ['2026-12-30', 23.9], ['2026-12-25', 23.9]].map(([f, h]) => C.cohetesPuestos(f, h)),
    [false, true, true, true, false, true, true, false, false], 'sitio 39: los cohetes se ponen a las 23:40 del 24 y del 31 y se quitan a las 0:40');
  for (const [d, h] of [['2026-12-24', 23.5], ['2026-12-24', 23.75], ['2026-12-24', 23.9], ['2026-12-25', 0.5], ['2026-12-25', 0.75]]) { almacen['libro.dia'] = d; almacen['libro.hora'] = String(h); C.aplicar(); }
  eq(avisos.filter((x) => x === 'libro:cohetes').length, 2, 'sitio 39: un aviso «libro:cohetes» al ponerlos (23:45) y otro al quitarlos (0:45), ninguno más');
  const A = await import('../app/static/arte.js');
  const co = A.cohetes(390, 500, 1.25, 120), vacio = A.cohetes(390, 500, 1.25, 120, false);
  ok((co.match(/<(path|circle)/g) ?? []).length > 20 && !/<(path|circle)/.test(vacio) && /data-cw="390" data-cs="500" data-ck="1.25" data-ca="120"/.test(vacio), 'sitio 39: fuera de su hora el grupo de los cohetes va vacío, con sus medidas para ponerlos');
  const lu = A.luciernagas({ W: 390, H: 664 });
  ok((lu.match(/<(g|circle|path)/g) ?? []).length === 13 && (lu.match(/fill="url\(#m-lu\)"/g) ?? []).length === 12 && !/NaN|style=/.test(lu), 'sitio 39: doce luciérnagas, un solo círculo por vuelo y brillo');
  const frente = A.nubeDeLluvia(390, 664, 'frente');
  ok(frente.includes('clima-frente') && !frente.includes('class="gotas"'), '88 · el frente llega sin gotas');
  const lluvia = A.nubeDeLluvia(390, 664, 'lluvia');
  eq([lluvia.startsWith(frente), lluvia.match(/l-1.6 7/g)?.length, lluvia.match(/class="gota"/g)?.length], [true,20,5], '88 · se conservan las veinte posiciones y cinco fases');
  eq(['','arco','doble'].map(fase => A.nubeDeLluvia(390, 664, fase)), ['','',''], '88 · el cielo seco y los dos arcoíris no preparan lluvia');
  const grande = A.luciernagas({ W: 1920, H: 1080 });
  ok(grande.includes('scale(1.5)') && grande.includes('cx="89.6" cy="604.8"'), '88 · en la tele, el punto de partida se mantiene tras aplicar la escala común');
  const rel = A.relojDeSol(200, 500, 390);
  ok((rel.match(/class="reloj-piedra"/g) ?? []).length === 1 && (rel.match(/class="reloj-piedra reloj-medio"/g) ?? []).length === 1 && (rel.match(/M/g) ?? []).length === 11 + 1, 'sitio 39: el reloj de sol, sus once piedritas en dos trazos');
}

// Campamento 41 · La Navidad entera: cada fecha, su guion por turnos, su franja de fiesta y su reparto (sin NaN, en cada tamaño y luz).
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute() {}, style: { setProperty() {} } };
  const avisos = [];
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent: (ev) => avisos.push(ev.type) };
  ctx.window = ctx;
  almacen['libro.dia'] = '2026-12-24'; almacen['libro.hora'] = '12';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  const dia = (f, hs) => hs.map((h) => C.turno(f, h));
  eq(dia('2026-12-24', [3, 4.5, 6.9, 7, 11.4, 11.5, 17.7, 17.75, 20.9, 21, 23.6, 23.67]), ['duerme', 'nb-madruga', 'nb-madruga', 'nb-compras', 'nb-compras', 'nb-tamales', 'nb-tamales', 'nb-cena', 'nb-cena', 'nb-misa', 'nb-misa', 'nb-doce'], 'fiesta 41: Nochebuena, el día entero (pan, compras, tamales, cena, misa de gallo y las doce desde las 23:40)');
  eq(dia('2026-12-25', [0.9, 1, 6.9, 7, 9, 12, 14, 17.75, 21.9, 22]), ['nb-doce', 'duerme', 'duerme', 'n25-polvora', 'n25-estrena', 'n25-recalentado', 'n25-paseo', 'n25-fresca', 'n25-fresca', 'duerme'], 'fiesta 41: Navidad (nadie hasta las 7:00; estrenos, recalentado, paseo y la fresca)');
  eq(dia('2026-12-31', [4.9, 5, 11.5, 17.75, 22.9, 23, 23.99]).concat(dia('2027-01-01', [0.5, 1, 8.9, 9, 12, 17.75, 22])), ['duerme', 'f31-limpia', 'f31-estreno', 'f31-cena', 'f31-cena', 'f31-espera', 'f31-espera', 'f31-doce', 'e1-polvora', 'e1-polvora', 'e1-barre', 'e1-visitas', 'e1-fresca', 'duerme'], 'fiesta 41: el 31 (la espera desde las 23:00) y el 1 (el abrazo de las doce y nadie hasta las 9:00)');
  eq(dia('2027-01-06', [13.9, 14, 17.7, 17.75]).concat(dia('2027-01-07', [15])), ['siesta', 'e6-guarda', 'e6-guarda', 'posada', 'tarde'], 'fiesta 41: el 6 por la tarde se guarda la Navidad; el 7 ya es un día cualquiera');
  // Que no dependa del día de la semana: un 24 y un 31 en domingo (2028) y un 24 en sábado (2033) siguen su guion, no la misa ni la plaza.
  eq([['2028-12-24', 8], ['2028-12-31', 8], ['2033-12-24', 9], ['2028-12-24', 9.5]].map(([f, h]) => C.turno(f, h)), ['nb-compras', 'f31-limpia', 'nb-compras', 'nb-compras'], 'fiesta 41: un domingo o un sábado de fiesta sigue el guion de la fiesta');
  eq([17.7, 17.75, 20.9, 21, 23.6, 23.7].map((h) => C.mueve('2026-12-24', h)).concat([0.9, 1].map((h) => C.mueve('2026-12-25', h)), [9, 11.9, 12].map((h) => C.mueve('2026-12-25', h)), [17.75, 22.9, 23].map((h) => C.mueve('2026-12-31', h)), [0.5, 1.5].map((h) => C.mueve('2027-01-01', h))),
    ['pericos', 'brinda', 'brinda', 'fiesta', 'fiesta', 'chispea', 'chispea', 'luciernagas', 'pelota', 'pelota', 'campana', 'brinda', 'brinda', 'fiesta', 'chispea', 'luciernagas'], 'fiesta 41 (210): la noche del 24 y del 31 es de la fiesta (brinda uno, la misa y la espera quietas, a las doce chispea un volcancito) y las luciérnagas descansan; el 25, la pelota nueva por la mañana');
  eq(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-06', '2026-12-26'].map(C.festivo), ['nochebuena', 'navidad', 'fin', 'anio', 'reyes', ''], 'fiesta 41: html[data-festivo] el día entero');
  // El reparto: en cada tamaño (teléfono, acostado, tablet, escritorio, tele) y con la luz de cada lado, la figura clave de cada turno sale.
  const V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  const CLAVE = { 'nb-madruga': 'panadero', 'nb-compras': 'escalera', 'nb-tamales': 'tamales', 'nb-cena': 'brindis', 'nb-misa': 'cura', 'nb-doce': 'abrazo', 'n25-polvora': 'polvora', 'n25-estrena': 'oseznoJuguete', 'n25-recalentado': 'sentado', 'n25-paseo': 'hombros', 'n25-fresca': 'pupusera', 'f31-limpia': 'tendedero', 'f31-estreno': 'volcancitoApagado', 'f31-cena': 'brindis', 'f31-espera': 'espaldas', 'f31-doce': 'abrazo', 'e1-polvora': 'polvora', 'e1-barre': 'escoba', 'e1-visitas': 'vecina', 'e1-fresca': 'sentado', 'e6-guarda': 'escalera' };
  const FORMAS = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  const fallos = [];
  for (const c of FORMAS) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const [t, clave] of Object.entries(CLAVE)) {
      const l = V.reparto(lug, t), svg = V.svgVecinos(l, { sol }), actores = l.filter((v) => v.actor);
      if (!l.some((v) => v.t === clave)) fallos.push(`${c.W}/${c.forma} ${t}: falta ${clave}`);
      if (/NaN|undefined|Infinity|style=/.test(svg)) fallos.push(`${c.W} ${t}: el SVG`);
      if (actores.length > 1) fallos.push(`${c.W} ${t}: ${actores.length} actores`);
      if ((t === 'nb-cena' || t === 'f31-cena') && !l.some((v) => v.t === (c.forma === 'tel' || c.forma === 'acostado' ? 'mesaCorta' : 'mesa'))) fallos.push(`${c.W} ${t}: la mesa`);
    }
  }
  eq(fallos, [], 'fiesta 41: en cada tamaño y luz, cada turno de la Navidad con su figura clave, un solo actor y ningún NaN en sus trazos (la mesa corta en el teléfono)');
  ok(['nb-cena', 'f31-cena'].every((t) => V.reparto(P.lugaresPueblo(P.sitiosPueblo({ ...FORMAS[4], sol: 1 })), t).find((v) => v.actor)?.actor === 'brinda') && V.reparto(P.lugaresPueblo(P.sitiosPueblo({ ...FORMAS[4], sol: 1 })), 'nb-doce').find((v) => v.actor)?.actor === 'chispea', 'fiesta 41: en la cena brinda uno y a las doce chispea un volcancito (cada uno, el actor de su franja)');
}

// Campamento 42 · Las fiestas del resto del año (149–160, 219 y 220): la Pascua (lib.js y cielo.js), el guion de cada fecha, lo que se
// mueve, las costumbres que se apagan con una línea, las frases y el reparto en cada tamaño.
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute() {}, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent() {} };
  ctx.window = ctx;
  almacen['libro.dia'] = '2026-05-10'; almacen['libro.hora'] = '12';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, L = await import('../app/static/lib.js');
  // La Pascua: fechas conocidas (las extremas, 22 de marzo y 25 de abril, incluidas) y la misma cuenta en lib.js y en cielo.js en cuatro siglos.
  eq([1818, 1943, 2008, 2011, 2019, 2024, 2025, 2026, 2027, 2028, 2038, 2285].map(L.pascua), ['1818-03-22', '1943-04-25', '2008-03-23', '2011-04-24', '2019-04-21', '2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2038-04-25', '2285-03-22'], 'fiesta 42: la Pascua de cada año (también las extremas: 22 de marzo y 25 de abril)');
  let distintas = 0, fueraDeRango = 0;
  for (let a = 1900; a <= 2300; a++) { const p = L.pascua(a); if (p !== C.pascua(a)) distintas++; if (p.slice(5) < '03-22' || p.slice(5) > '04-25' || new Date(`${p}T12:00:00Z`).getUTCDay() !== 0) fueraDeRango++; }
  eq([distintas, fueraDeRango], [0, 0], 'fiesta 42: lib.js y cielo.js dan la misma Pascua de 1900 a 2300, siempre en domingo, entre el 22 de marzo y el 25 de abril');
  // Las fechas: Semana Santa sale de la Pascua; el resto, fijas. La Navidad (41) no es de esta tabla.
  eq(['2026-03-29', '2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', '2027-03-21', '2027-03-25', '2027-03-27', '2026-05-10', '2026-06-17', '2026-08-05', '2026-08-06', '2026-09-14', '2026-09-15', '2026-10-01', '2026-11-01', '2026-11-02', '2026-12-12', '2026-12-24', '2026-04-06', '2026-11-03'].map(C.fiestaDelAnio),
    ['ramos', 'jueves', 'viernes', 'gloria', 'pascua', 'ramos', 'jueves', 'gloria', 'madre', 'padre', 'agosto5', 'agosto6', 'antorcha', 'patria', 'nino', 'difuntos1', 'difuntos2', 'inditos', '', '', ''], 'fiesta 42: cada fecha del resto del año (Semana Santa, movible; las demás, fijas)');
  const dia = (f, hs) => hs.map((h) => C.turno(f, h));
  eq(dia('2026-03-29', [6, 7, 9.9, 10, 11.4, 11.5]), ['amanece', 'sr-ramos', 'sr-ramos', 'sr-vuelta', 'sr-vuelta', 'tortillas'], 'fiesta 42 (149): el Domingo de Ramos, de 7:00 a 10:00 a misa con su palma (en lugar de la misa de siempre) y la vuelta con ella');
  eq(dia('2026-04-03', [6, 7, 12, 19.9, 20]), ['amanece', 'ss-silencio', 'ss-silencio', 'ss-silencio', 'fresca'], 'fiesta 42 (150): el Viernes Santo, de 7:00 a 20:00 el pueblo en silencio');
  eq(dia('2026-04-04', [6, 7, 11.5, 16, 17.75]).concat(dia('2026-04-05', [8, 10, 12, 16.5])), ['amanece', 'sg-lago', 'sg-solo', 'sg-vuelven', 'pupusas', 'misa', 'sg-lago', 'sg-solo', 'sg-vuelven'], 'fiesta 42 (151): el Sábado de Gloria al lago (en lugar del sábado de plaza) y el Domingo de Pascua igual, después de la misa');
  eq(dia('2026-05-10', [5.4, 5.5, 7, 11.5, 14, 17.75]), ['amanece', 'm10-mananitas', 'm10-flores', 'm10-mesa', 'm10-visita', 'pupusas'], 'fiesta 42 (153): el 10 de mayo, de las mañanitas a la visita de la tarde (un domingo: sin la misa de siempre)');
  eq(dia('2026-06-17', [9, 13.9, 14, 17.7, 17.75]), ['manana', 'siesta', 'p17-hombros', 'p17-hombros', 'pupusas'], 'fiesta 42 (219): el Día del Padre, por la mañana el pueblo de siempre y por la tarde en hombros');
  eq(dia('2026-08-05', [7, 11.5, 14, 17.75, 21.9, 22]).concat(dia('2026-08-06', [7, 7.5, 9.9, 10])), ['ag-adorna', 'ag-almuerzo', 'ag-elotes', 'ag-plaza', 'ag-plaza', 'duerme', 'ag-adorna', 'ag-misa', 'ag-misa', 'ag-adorna'], 'fiesta 42 (156): el 5 y el 6 de agosto, todo el día; el 6, con su misa de la mañana');
  eq(dia('2026-09-14', [7, 12, 16, 17.75, 20]).concat(dia('2026-09-15', [5, 7, 12, 15, 17.75])), ['p14-hacen', 'salida', 'p14-antorcha', 'p14-farolitos', 'fresca', 'p15-banderitas', 'desfile', 'p15-plaza', 'p15-guarda', 'pupusas'], 'fiesta 42 (157 y 220): el 14, los farolitos y la antorcha; el 15, las banderitas, el desfile (36), la plaza llena y la bandera que se guarda');
  eq(dia('2026-10-01', [7, 11.5, 15, 17, 20]), ['n1-cuelga', 'n1-plaza', 'n1-pinata', 'n1-dulces', 'fresca'], 'fiesta 42 (158): el Día del Niño, de la piñata que se cuelga a los dulces');
  eq(dia('2026-11-01', [6, 11.5, 15, 17.75]).concat(dia('2026-11-02', [17.75, 21.9])), ['d-flores', 'd-vacio', 'd-vuelven', 'pupusas', 'd-velitas', 'd-velitas'], 'fiesta 42 (159): Difuntos, flores el 1 y el 2; las velitas, solo el anochecer del 2');
  eq(dia('2026-12-12', [6, 11.5, 15, 17.75]), ['i12-iglesia', 'i12-plaza', 'i12-vuelta', 'posada'], 'fiesta 42 (160): el 12 de diciembre, los inditos (al anochecer, la posada de diciembre)');
  // Un 15 de septiembre en sábado (2029) y un 10 de mayo en sábado (2031) siguen el guion de la fiesta, no el sábado de plaza.
  eq([['2029-09-15', 6], ['2031-05-10', 9], ['2032-08-06', 8]].map(([f, h]) => C.turno(f, h)), ['p15-banderitas', 'm10-flores', 'ag-misa'], 'fiesta 42: un sábado o un domingo de fiesta sigue el guion de la fiesta');
  // Lo que se mueve: Jueves y Viernes Santo nadie del pueblo (ni la escoba, ni la pelota, ni la campana; los azacuanes, si es su día, sí);
  // el anochecer del 2 de noviembre, todo quieto; el Día del Niño, de 15:00 a 17:00, la piñata.
  eq([7.5, 12.02, 15.5, 14.5].map((h) => C.mueve('2027-03-26', h)).concat([12.02, 15.5].map((h) => C.mueve('2026-04-03', h)), [19, 22.5].map((h) => C.mueve('2026-11-02', h)), [14.9, 15, 16.9, 17].map((h) => C.mueve('2026-10-01', h)), [15.5].map((h) => C.mueve('2026-05-10', h))),
    ['fiesta', 'fiesta', 'fiesta', 'perro', 'azacuanes', 'azacuanes', 'fiesta', 'luciernagas', 'perro', 'mece', 'mece', 'pericos', 'pelota'], 'fiesta 42: Semana Santa sin escoba, pelota ni campana (los azacuanes, sí); las velitas del 2, quietas; la piñata se mece de 15:00 a 17:00');
  ok(C.director('2026-10-01', 15.5).mueve2 === 'teleferico' && C.pesoMueve.mece?.capas === 1, 'fiesta 42: la piñata es del pueblo (en pantallas anchas cruza la cabina) y declara su capa');
  // El foco, la frase de hoy y las costumbres que se apagan con una línea.
  const fr = ['2026-03-29', '2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05', '2026-05-10', '2026-06-17', '2026-08-05', '2026-08-06', '2026-09-14', '2026-10-01', '2026-11-01', '2026-11-02', '2026-12-12'].map(C.fraseDelFoco);
  const mandar = /\b(compr[ae]|vende|tienes|tu |tus |deber[ií]as|recuerda|no olvides)\b/i;
  ok(fr.every((t) => typeof t === 'string' && t.length < 100 && /\.$/.test(t) && !mandar.test(t)) && C.fraseDelFoco('2026-09-15') === 'Es 15 de septiembre: por la mañana el pueblo tiene su desfile.', `fiesta 42: cada fecha con su frase en la línea de hoy, corta y sin tutear ni mandar (${fr.join(' | ')})`);
  eq([C.foco('2026-10-01', 15.5).id, C.foco('2026-09-15', 9).id, C.foco('2026-09-15', 13).id, C.foco('2026-04-03', 9).id], ['fiestas', 'desfile', 'fiestas', 'fiestas'], 'fiesta 42: el foco de esas fechas es la fiesta (el desfile del 15 sigue siendo el suyo)');
  const antes = { ...C.costumbres };
  for (const k of Object.keys(C.costumbres)) C.costumbres[k] = false;
  const apagado = ['2026-03-29', '2026-04-03', '2026-04-04', '2026-05-10', '2026-08-06', '2026-10-01', '2026-11-02', '2026-12-12'].map((f) => [C.fiestaDelAnio(f), C.turno(f, 9), C.fraseDelFoco(f), C.mueve(f, f === '2026-10-01' ? 15.5 : 7.5)]);
  eq(apagado, [['', 'misa', null, 'barre'], ['', 'manana', null, 'barre'], ['', 'mercado', null, 'barre'], ['', 'misa', null, 'barre'], ['', 'manana', null, 'barre'], ['', 'manana', null, 'pelota'], ['', 'manana', null, 'barre'], ['', 'mercado', null, 'barre']], 'fiesta 42: con cada costumbre apagada (una línea en cielo.js: COSTUMBRES), ese día es un día cualquiera: su turno, su frase y lo que se mueve');
  eq([C.fiestaDelAnio('2026-06-17'), C.turno('2026-06-17', 15), C.fiestaDelAnio('2026-09-14'), C.turno('2026-09-14', 19), C.turno('2026-09-15', 6), C.turno('2026-09-15', 9)], ['', 'tarde', '', 'pupusas', 'amanece', 'desfile'], 'fiesta 42: sin el Día del Padre ni las patrias, esas tardes son las de siempre (el desfile del 36 sigue)');
  C.costumbres.misaAgosto = false; C.costumbres.agostinas = true;
  eq(C.turno('2026-08-06', 8), 'ag-adorna', 'fiesta 42: sin la misa del 6 de agosto, esa mañana el pueblo se adorna como el 5');
  Object.assign(C.costumbres, antes);
  eq(C.turno('2026-11-02', 19), 'd-velitas', 'fiesta 42: al encender otra vez las costumbres, vuelven');
  // Las luces del pueblo y la puerta de la iglesia siguen su horario de siempre (solo las noches de la Navidad se quedan encendidas).
  eq([C.lucesDelPueblo('2026-09-14', 17), C.puertaIglesia('2026-11-02', 21.5), C.lucesDelPueblo('2026-11-02', 22.5)], ['ninguna', 'cerrada', 'iglesia'], 'fiesta 42: las luces y la puerta de la iglesia, con su horario de siempre');
  // En diez años (con Semanas Santas tempranas y tardías), cada media hora: turno, lo que se mueve y el director, sin fallos; la piñata
  // y la quietud de las fiestas solo en sus fechas.
  let mal = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2036, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10), fa = C.fiestaDelAnio(f);
    for (let h = 0; h < 24; h += 0.5) {
      const m = C.mueve(f, h), d = C.director(f, h);
      if (!d.turno || (m === 'mece' && fa !== 'nino') || (m === 'fiesta' && !['jueves', 'viernes', 'difuntos2'].includes(fa) && !C.festivo(f) && !['12-25', '01-01'].includes(f.slice(5)))) mal++;
    }
  }
  eq(mal, 0, 'fiesta 42: en diez años, cada media hora, el guion y lo que se mueve en su sitio');
  // El reparto: en cada tamaño y con la luz de cada lado, la figura de cada turno sale, un solo actor (el de su franja) y ningún NaN.
  const V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  const CLAVE = { 'sr-ramos': 'ramos', 'sr-vuelta': 'ramos', 'ss-silencio': 'espaldas', 'sg-lago': 'oseznoLlanta', 'sg-solo': 'abuela', 'sg-vuelven': 'oseznoLlanta', 'm10-mananitas': 'guitarra', 'm10-flores': 'oseznoFlores', 'm10-mesa': 'flores', 'm10-visita': 'flores', 'p17-hombros': 'hombros', 'ag-adorna': 'escalera', 'ag-misa': 'cura', 'ag-almuerzo': 'sentado', 'ag-elotes': 'oseznoElote', 'ag-plaza': 'oseznoElote', 'p14-hacen': 'oseznoFarol', 'p14-antorcha': 'antorcha', 'p14-farolitos': 'oseznoFarol', 'p15-banderitas': 'escalera', 'p15-plaza': 'oseznoElote', 'p15-guarda': 'abanderado', 'n1-cuelga': 'pinata', 'n1-plaza': 'pinata', 'n1-pinata': 'vendado', 'n1-dulces': 'oseznoDulce', 'd-flores': 'flores', 'd-vacio': 'abuela', 'd-vuelven': 'corona', 'd-velitas': 'velita', 'i12-iglesia': 'oseznoIndito', 'i12-plaza': 'oseznoIndito', 'i12-vuelta': 'oseznoIndito' };
  const ACTOR = { 'm10-flores': 'barre', 'm10-visita': 'pelota', 'p17-hombros': 'pelota', 'ag-adorna': 'barre', 'n1-pinata': 'mece' };
  const FORMAS = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  const fallos = [];
  for (const c of FORMAS) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const [t, clave] of Object.entries(CLAVE)) {
      const l = V.reparto(lug, t), svg = V.svgVecinos(l, { sol }), actores = l.filter((v) => v.actor), figuras = l.filter((v) => !V.COSAS.has(v.t));
      if (!l.some((v) => v.t === clave)) fallos.push(`${c.W}/${c.forma} ${t}: falta ${clave}`);
      if (/NaN|undefined|Infinity|style=/.test(svg)) fallos.push(`${c.W} ${t}: el SVG`);
      if (actores.length > 1 || (actores[0]?.actor ?? '') !== (ACTOR[t] ?? '')) fallos.push(`${c.W} ${t}: actores ${actores.map((v) => v.actor)}`);
      if (figuras.length > V.MAX_VECINOS || figuras.length < (['sg-solo', 'd-vacio'].includes(t) ? 1 : 2)) fallos.push(`${c.W} ${t}: ${figuras.length} vecinos`);
    }
  }
  eq(fallos, [], 'fiesta 42: en cada tamaño y luz, cada turno del resto del año con su figura, su actor (si lo tiene) y ningún NaN en sus trazos');
  // Todos los turnos que da el guion tienen su reparto (ninguno se queda vacío por un nombre mal escrito).
  const turnos = new Set();
  for (const f of ['2026-03-29', '2026-04-02', '2026-04-04', '2026-04-05', '2026-05-10', '2026-06-17', '2026-08-05', '2026-08-06', '2026-09-14', '2026-09-15', '2026-10-01', '2026-11-01', '2026-11-02', '2026-12-12']) for (let h = 0; h < 24; h += 0.25) { const t = C.turnoDelAnio(f, h); if (t) turnos.add(t); }
  eq([...turnos].filter((t) => !CLAVE[t]), [], `fiesta 42: cada turno del guion (${turnos.size}) tiene su figura comprobada`);

  // ---- Campamento 43 · Las temporadas del pueblo (152, 154, 155, 161, 163 y 164): el turno de cada una, el foco y la frase, las
  // costumbres que se apagan con una línea y el reparto en cada tamaño.
  eq(dia('2027-03-14', [7, 7.5, 10, 11.4, 11.5]).concat(dia('2027-03-10', [9]), dia('2027-03-13', [9]), dia('2027-05-09', [10.5])), ['tp-mangos', 'misa', 'tp-mangos', 'tp-mangos', 'tortillas', 'manana', 'mercado', 'mananaLibre'], 'temporada 43 (152): en marzo y abril, las mañanas sin escuela son de mangos (el domingo, antes y después de misa); con escuela, la mañana de siempre; en mayo, ya no');
  eq([C.temporadaDelPueblo('2027-03-13', 9).mangos, C.temporadaDelPueblo('2027-03-13', 12.5).mangos, C.temporadaDelPueblo('2027-05-08', 9).mangos], [true, false, false], 'temporada 43 (152): el sábado de plaza de marzo y abril también se bajan mangos (no después de la plaza ni en mayo)');
  eq(dia('2027-02-14', [14.9, 15, 16.4, 16.5]).concat(dia('2026-12-20', [15.5]), dia('2027-02-13', [15.5])), ['tarde', 'tp-mejenga', 'tp-mejenga', 'vuelta', 'tarde', 'tarde'], 'temporada 43 (163): el domingo de 15:00 a 16:30, la mejenga (en Navidad, la tarde de siempre; el sábado, también)');
  eq(dia('2026-07-18', [15.9, 16, 17.7, 17.75]).concat(dia('2026-08-29', [16.5]), dia('2026-09-05', [16.5]), dia('2026-07-15', [16.5])), ['tarde', 'tp-atolada', 'tp-atolada', 'pupusas', 'tp-atolada', 'tp-lluvia', 'vuelta'], 'temporada 43 (155): los sábados de julio y agosto, de 16:00 a 17:45, la atolada (en septiembre y entre semana, la vuelta de siempre; 44: el sábado de septiembre llueve y el 15 de julio es canícula)');
  eq(dia('2026-12-18', [18.4, 18.5, 19.9, 20]).concat(dia('2026-12-15', [19]), dia('2026-12-23', [19]), dia('2026-12-24', [19])), ['posada', 'tp-posada', 'tp-posada', 'fresca', 'posada', 'tp-posada', 'nb-cena'], 'temporada 43 (161): del 16 al 23 de diciembre, de 18:30 a 20:00, la posada (Nochebuena sigue su guion)');
  eq(dia('2027-02-20', [19.9, 20, 20.4, 20.5]).concat(dia('2027-02-10', [20.2])), ['pupusas', 'tp-cuentos', 'tp-cuentos', 'fresca', 'fresca'], 'temporada 43 (164): las noches de luna llena, de 20:00 a 20:30, los cuentos (sin luna llena, la fresca)');
  eq([['2026-05-06', 8.5], ['2026-05-06', 5.9], ['2026-05-06', 10], ['2026-05-15', 8.5], ['2026-08-19', 8], ['2026-11-04', 8], ['2026-11-02', 8], ['2026-05-10', 8], ['2026-05-03', 8.5]].map(([f, h]) => C.temporadaDelPueblo(f, h).milpa), ['siembra', '', '', '', 'dobla', 'tapisca', '', '', 'siembra'], 'temporada 43 (154): la milpa con su gente, las dos primeras semanas de cada etapa, de 6:00 a 10:00, en una mañana de siempre (no en Difuntos ni el 10 de mayo)');
  eq([['2027-03-14', 10.5], ['2027-03-13', 9], ['2026-07-18', 17], ['2026-05-06', 8.5], ['2026-12-18', 19], ['2027-02-14', 15.5], ['2027-02-20', 20.25], ['2027-04-11', 10.5], ['2026-05-03', 8.5]].map(([f, h]) => C.foco(f, h).id), ['temporada', 'temporada', 'temporada', 'temporada', 'posada', 'mejenga', 'luna', 'azacuanes', 'cruz'], 'temporada 43: el foco de cada temporada (los azacuanes de abril y el Día de la Cruz mandan: choque declarado)');
  const fr43 = ['2027-03-01', '2026-05-01', '2026-08-15', '2026-11-03', '2026-07-04', '2026-12-16'].map(C.fraseDelFoco);
  ok(fr43.every((t) => typeof t === 'string' && t.length < 110 && /\.$/.test(t) && !mandar.test(t)) && C.fraseDelFoco('2027-03-02') === null && C.fraseDelFoco('2026-07-11') === null && C.fraseDelFoco('2026-12-17') === null, `temporada 43: la línea de hoy, el primer día de cada temporada y solo ese (${fr43.join(' | ')})`);
  const antes43 = { ...C.costumbres };
  for (const k of ['mangos', 'milpa', 'atolada', 'posadas', 'mejenga', 'cuentos']) C.costumbres[k] = false;
  const apagado43 = [C.turno('2027-03-14', 10.5), C.turno('2027-02-14', 15.5), C.turno('2026-07-18', 17), C.turno('2026-12-18', 19), C.turno('2027-02-20', 20.25), C.temporadaDelPueblo('2026-05-06', 8.5).milpa, C.temporadaDelPueblo('2027-03-13', 9).mangos, C.foco('2026-05-06', 8.5).id, ...['2027-03-01', '2026-05-01', '2026-07-04', '2026-12-16'].map(C.fraseDelFoco)];
  eq(apagado43, ['mananaLibre', 'tarde', 'vuelta', 'posada', 'fresca', '', false, 'rutina', null, null, null, null], 'temporada 43: con cada temporada apagada (una línea en cielo.js: COSTUMBRES), ese rato es el de siempre: su turno, su foco, su frase y lo que va al reparto');
  Object.assign(C.costumbres, antes43);
  eq([C.turno('2027-02-14', 15.5), C.mueve('2027-02-14', 15.5), C.mueve('2026-07-18', 16.2), C.mueve('2026-12-18', 19), C.mueve('2027-02-20', 20.25)], ['tp-mejenga', 'pelota', 'pelota', 'luciernagas', 'luciernagas'], 'temporada 43: nada se mueve distinto (la pelota de la mejenga y de la atolada es la de siempre, en su franja)');
  // El reparto, en cada tamaño y con la luz de cada lado: la figura de cada temporada, su actor (la pelota, donde hay), entre dos y ocho
  // vecinos y ningún NaN; la milpa, con su gente donde hay milpa; la posada, cada noche en otra casa.
  const A = await import('../app/static/arte-valle.js');
  const T43 = { 'tp-mangos': ['oseznoVara', '', '2027-03-14', 10.5], 'tp-mejenga': ['porteria', 'pelota', '2027-02-14', 15.5], 'tp-atolada': ['atolera', 'pelota', '2026-07-18', 16.5], 'tp-posada': ['oseznoFarol', '', '2026-12-18', 19], 'tp-cuentos': ['oseznoSuelo', '', '2027-02-20', 20.25] };
  const f43 = [];
  for (const c of FORMAS) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const [t, [clave, actor, d43, h43]] of Object.entries(T43)) {
      const l = V.reparto(lug, t, { dia: d43, hora: h43, escuela: false }), svg = V.svgVecinos(l, { sol }), actores = l.filter((v) => v.actor), figuras = l.filter((v) => !V.COSAS.has(v.t));
      if (!l.some((v) => v.t === clave)) f43.push(`${c.W}/${c.forma} ${t}: falta ${clave}`);
      if (/NaN|undefined|Infinity|style=/.test(svg)) f43.push(`${c.W} ${t}: el SVG`);
      if (actores.length > 1 || (actores[0]?.actor ?? '') !== actor) f43.push(`${c.W} ${t}: actores ${actores.map((v) => v.actor)}`);
      if (figuras.length > V.MAX_VECINOS || figuras.length < 2) f43.push(`${c.W} ${t}: ${figuras.length} vecinos`);
      // Que el tope y los choques no se coman la escena: lo mínimo de cada una.
      const MIN = { 'tp-mejenga': { porteria: 2, osezno: 2, oseznoArriba: 2 }, 'tp-atolada': { atolera: 1, huacal: 2, oseznoElote: 2 }, 'tp-cuentos': { abuela: 1, oseznoSuelo: 3 } }[t] ?? {};
      for (const [tipo, n] of Object.entries(MIN)) if (l.filter((v) => v.t === tipo).length < n) f43.push(`${c.W} ${t}: menos de ${n} ${tipo}`);
      // En la mejenga el perro se echa en la calle (su sitio de siempre queda dentro de la portería).
      if (t === 'tp-mejenga' && !l.some((v) => v.t === 'perroEchado' && Math.abs(v.x - lug.perro[0][0]) > 0.01)) f43.push(`${c.W} ${t}: el perro en la cancha`);
    }
    // El sábado de plaza de marzo, con sus mangos; la mañana de la siembra con la milpa (y sin ella, nadie en la milpa).
    const pl = V.reparto(lug, 'mercado', { dia: '2027-03-13', hora: 9, escuela: false, temporada: { mangos: true, milpa: '' } });
    if (!pl.some((v) => v.t === 'oseznoVara') || pl.filter((v) => !V.COSAS.has(v.t)).length > V.MAX_VECINOS) f43.push(`${c.W} mercado: sin mangos`);
    const yb = Math.min(...lug.calle.map((q) => q[1])) - 30, milpaF = { x: c.W * 0.05, y: yb, w: 60, h: 14, caida: 0 };
    for (const [faena, quien2] of [['siembra', 'chuzo'], ['dobla', 'campesino'], ['tapisca', 'matate']]) {
      const lugM = { ...lug, milpa: A.sitiosMilpa(milpaF, lug.calle[0][2] * 0.85) }, m = V.reparto(lugM, 'manana', { dia: '2026-05-06', hora: 8.5, temporada: { milpa: faena, mangos: false } });
      const enMilpa = m.filter((v) => v.y <= milpaF.y + milpaF.h + 1 && v.x <= milpaF.x + milpaF.w + 1);
      if (enMilpa.length !== 2 || !enMilpa.some((v) => v.quien === 'milpero') || !enMilpa.some((v) => v.t === quien2) || m.filter((v) => v.quien === 'milpero').length !== 1 || !m.some((v) => v.actor === 'barre') || m.filter((v) => !V.COSAS.has(v.t)).length > V.MAX_VECINOS || /NaN/.test(V.svgVecinos(m, { sol }))) f43.push(`${c.W} milpa ${faena}: ${enMilpa.map((v) => v.t)}`);
      const sin = V.reparto({ ...lug, milpa: [] }, 'manana', { dia: '2026-05-06', hora: 8.5, temporada: { milpa: faena, mangos: false } });
      if (sin.some((v) => v.t === quien2 && v.quien !== 'milpero' && v.y < yb + 20)) f43.push(`${c.W} milpa ${faena}: sin milpa, alguien en ella`);
    }
    const casas = new Set(['2026-12-16', '2026-12-17', '2026-12-18'].map((d) => { const q = V.reparto(lug, 'tp-posada', { dia: d, hora: 19 }).find((v) => v.t === 'espaldas' && !v.quien); return q ? Math.round(q.x) : null; }));
    if (lug.calle.length > 1 && casas.size < 2) f43.push(`${c.W} posada: siempre la misma casa`);
    // El grupito de cada noche: los dos de espaldas y al menos dos oseznos con su farolito (en fila: nadie encima de nadie).
    for (let d = 16; d <= 23; d++) { const q = V.reparto(lug, 'tp-posada', { dia: `2026-12-${d}`, hora: 19 }); if (q.filter((v) => v.t === 'espaldas' && !v.quien).length !== 2 || q.filter((v) => v.t === 'oseznoFarol').length < 2) f43.push(`${c.W} posada del ${d}: el grupito incompleto`); }
  }
  eq(f43, [], 'temporada 43: en cada tamaño y luz, cada temporada con su figura, su actor (la pelota, donde va) y ningún NaN; la milpa, con su gente solo donde la hay; la posada, en otra casa cada noche');
  // ---- Campamento 45 · Los animales de aquí (172 con la 54, 173, 174 y 175): el animal de la hora en la plaza, las poses quietas del
  // valle, una línea de COSTUMBRES cada uno, y el reparto en cada tamaño (nadie encima de nadie, detrás del panadero que cruza, el
  // tecolote dentro de la copa del árbol de la plaza).
  {
    const dias45 = () => { const d = []; for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 864e5) d.push(new Date(t).toISOString().slice(0, 10)); return d; };
    const lunaDe = (f) => C.lunaLlena(C.faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + 27 * 3600e3)));
    const an = (f, hs) => hs.map((h) => C.animalDelPueblo(f, h));
    eq(an('2026-11-25', [4.9, 5, 5.9, 6, 10.9, 11, 13.9, 14, 17.4, 17.5, 18.4, 18.5]), ['', 'gallo', 'gallo', '', '', 'garrobo', 'garrobo', '', '', 'zanates', 'zanates', ''], 'animales 45: el gallo de 5 a 6, el garrobo de 11 a 14 (en la seca) y los zanates de 17:30 a 18:30');
    eq(an('2026-07-10', [5.5, 12, 18]), ['gallo', '', 'zanates'], 'animales 45: en la lluviosa no hay garrobo');
    // El tecolote: una noche de cada cuatro (un sorteo por fecha), nunca con luna llena ni en Navidad, solo cuando el pueblo duerme; la
    // noche es la de la fecha de la tarde (a las 2:00 manda la del día antes).
    let noches = 0, malTeco = 0;
    for (const f of dias45()) {
      const t = C.animalDelPueblo(f, 23) === 'tecolote';
      if (t) noches++;
      const sig = new Date(Date.parse(`${f}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
      if (t !== (C.animalDelPueblo(sig, 2) === 'tecolote') && !C.navidad(sig)) malTeco++;
      if (t && (C.navidad(f) || C.turno(f, 23) !== 'duerme' || lunaDe(f))) malTeco++;
      if (C.animalDelPueblo(f, 21.9) === 'tecolote' || C.animalDelPueblo(f, 4.5) === 'tecolote') malTeco++;
    }
    ok(malTeco === 0 && noches > 730 * 0.15 && noches < 730 * 0.26, `animales 45 (173): el tecolote, ${noches} noches de 730 (una de cada cuatro, menos las de luna llena y Navidad), de 22:00 a 4:30, la misma noche antes y después de medianoche`);
    eq([C.poseValle('2026-11-25', 9), C.poseValle('2026-11-25', 11.5), C.poseValle('2026-11-25', 12.5), C.poseValle('2026-11-25', 14), C.poseValle('2026-11-25', 18.9), C.poseValle('2026-11-25', 19)], ['', 'vacas', 'vacas garza', 'garza', 'garza', ''], 'animales 45 (174, 175): las vacas echadas de 11:30 a 14:00 y la garza en la otra orilla de 12:00 a 19:00');
    ok(C.valle.every((x) => x.pesa.capas === 0 && x.pesa.anim === 0) && C.director('2026-11-25', 12.5).valle === 'vacas garza' && C.director('2026-11-25', 5.5).animal === 'gallo', 'animales 45: las poses del valle no pesan (0 capas, 0 animaciones) y el director las lleva');
    // Nada se mueve distinto: lo que se mueve no depende de los animales.
    const antesA = { ...C.costumbres }, mueveAntes = dias45().slice(0, 60).flatMap((f) => [5.5, 12, 18, 23].map((h) => C.mueve(f, h))).join();
    for (const k of ['gallo', 'garrobo', 'zanates', 'tecolote', 'vacas', 'garza']) C.costumbres[k] = false;
    const apag = dias45().some((f) => [5.5, 12, 18, 23, 2].some((h) => C.animalDelPueblo(f, h) !== '' || C.poseValle(f, h) !== ''));
    const mueveDespues = dias45().slice(0, 60).flatMap((f) => [5.5, 12, 18, 23].map((h) => C.mueve(f, h))).join();
    Object.assign(C.costumbres, antesA);
    ok(!apag && mueveAntes === mueveDespues && C.animalDelPueblo('2026-11-25', 5.5) === 'gallo', 'animales 45: con su línea de COSTUMBRES en false, cada animal no sale; lo que se mueve es lo mismo con ellos y sin ellos');
    // El reparto: en cada tamaño y con la luz de cada lado, el animal sale (si cabe) una sola vez, sin tapar ni ser tapado por nadie, sin
    // NaN; el gallo, detrás del panadero que cruza (la capa del que cruza no lo cuenta como obstáculo); el tecolote, dentro de la copa.
    const f45 = [], CASOS45 = [['amanece', '2026-11-25', 5.5, 'gallo'], ['tortillas', '2027-02-10', 11.75, 'garrobo'], ['siesta', '2027-02-10', 13, 'garrobo'], ['pupusas', '2026-11-25', 18, 'zanates'], ['vuelta', '2026-11-25', 17.6, 'zanates'], ['duerme', '2026-11-28', 23, 'tecolote'], ['amanece', '2026-12-10', 5.5, 'gallo']];
    for (const c of FORMAS) for (const sol of [1, -1]) {
      const sit = P.sitiosPueblo({ ...c, sol }), lug = P.lugaresPueblo(sit);
      for (const [t, d45, h45, animal] of CASOS45) {
        const l = V.reparto(lug, t, { dia: d45, hora: h45, escuela: C.escuela(d45), animal }), sin = V.reparto(lug, t, { dia: d45, hora: h45, escuela: C.escuela(d45) });
        const a = l.filter((v) => v.animal), svg = V.svgVecinos(l, { sol });
        if (/NaN|undefined|Infinity|style=/.test(svg)) f45.push(`${c.W} ${t} ${animal}: el SVG`);
        if (a.length !== 1 || a[0].t !== animal) { f45.push(`${c.W}/${c.forma} ${t}: ${animal} no sale`); continue; }
        // Los demás, los mismos que sin el animal (va el último: no aparta a nadie).
        if (JSON.stringify(l.filter((v) => !v.animal)) !== JSON.stringify(sin)) f45.push(`${c.W} ${t}: el ${animal} cambia el reparto`);
        const ca = V.cajaVecino(a[0]);
        for (const v of l) if (!v.animal && !['perroEchado', 'pelota'].includes(v.t) && animal !== 'tecolote') { const cv = V.cajaVecino(v), r = 0.35 * v.k; if (ca.x0 < cv.x1 - r && ca.x1 > cv.x0 + r && ca.y0 < cv.y1 - r && ca.y1 > cv.y0 + r) f45.push(`${c.W} ${t}: el ${animal} encima de ${v.t}`); }
        const pan = l.find((v) => v.actor === 'cruza');
        if (animal === 'gallo' && pan && !(a[0].y < pan.y - pan.k)) f45.push(`${c.W} ${t}: el gallo delante del panadero que cruza`);
        if (animal === 'tecolote') {
          const ce = P.geoKiosko(sit, sit.plaza).ceiba, cx = ce.x, cy = ce.cy, rx = ce.rx * 0.9, ry = ce.ry * 0.9; // (50) la copa de la ceiba
          const dentro = [[ca.x0, ca.y0], [ca.x1, ca.y0], [ca.x0, ca.y1], [ca.x1, ca.y1]].every(([x, y]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
          if (!dentro) f45.push(`${c.W} tecolote fuera de la copa`);
        }
      }
    }
    eq(f45, [], 'animales 45: en cada tamaño y luz, el animal de la hora sale una vez, sin tapar a nadie ni cambiar el reparto, detrás del panadero que cruza; el tecolote, dentro de la copa');
    const L = await import('../app/static/lib.js');
    ok(L.textoValle({ animal: 'tecolote' }).includes('tecolote') && !L.textoValle({ animal: '' }).includes('gallo') && Object.values(L.FRASE_ANIMAL).every((x) => /\.$/.test(x) && !/\b(tu|tus|tú)\b/i.test(x)), 'animales 45: la descripción de la montaña nombra el animal dibujado, sin tutear');
  }
  const sm = A.sitiosMilpa({ x: 100, y: 200, w: 80, h: 16, caida: 4 }, 2);
  ok(sm.length === 2 && sm.every(([x, y, k]) => x > 100 && x < 180 && y > 190 && y < 222 && k === 2), `temporada 43: los dos sitios de la milpa caen dentro de la parcela (${JSON.stringify(sm)})`);
}

// Campamento 51 · El director del valle: el foco del momento (223), la escalera de rareza (224), el mapa del día (225), el movimiento con
// un solo dueño (226), mañana no es igual que hoy (227), la frase del foco (228) y los ambientales (F3). Todo sale de la fecha y la hora.
{
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const almacen = {};
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  const dias = [];
  for (let t = Date.UTC(2026, 0, 1); t <= Date.UTC(2027, 11, 31); t += 864e5) dias.push(new Date(t).toISOString().slice(0, 10));
  // 224: cada foco declara su peldaño y lo que pesa; la tabla va de lo más raro a lo más común.
  const pel = C.focos.map((f) => C.rareza.indexOf(f.rareza));
  ok(C.focos.every((f) => f.id && C.rareza.includes(f.rareza) && typeof f.cuando === 'function' && typeof f.delDia === 'function' && f.pesa && (f.pesa.nodos === 0 || (f.visita && f.pesa.nodos <= 1))) && pel.every((x, i) => !i || x <= pel[i - 1]), `director 224: cada foco con su peldaño, su cuándo y lo que pesa (0 nodos), de lo más raro a lo más común (${C.focos.map((f) => `${f.id}:${f.rareza}`).join(' ')})`);
  // 223: un foco por momento; dos raros (de mes o más) a la vez solo si el choque está declarado (manda el primero de la tabla).
  const choques = new Set(), noDecl = new Set();
  let delDiaMal = 0;
  for (const f of dias) {
    for (let q = 0; q < 96; q++) {
      const h = q / 4, raros = C.focos.filter((x) => C.rareza.indexOf(x.rareza) >= 2 && x.cuando(f, h)).map((x) => x.id);
      for (let i = 0; i < raros.length; i++) for (let j = i + 1; j < raros.length; j++) { const par = `${raros[i]}+${raros[j]}`; choques.add(par); if (!C.choques.some(([a, b]) => a === raros[i] && b === raros[j])) noDecl.add(par); }
      const fo = C.foco(f, h);
      for (const x of C.focos) if (x.cuando(f, h) && !x.delDia(h < 5 && x.id === 'luna' ? new Date(Date.parse(`${f}T12:00:00Z`) - 864e5).toISOString().slice(0, 10) : f)) delDiaMal++;
      if (fo.id !== (C.focos.find((x) => x.cuando(f, h))?.id ?? 'rutina')) delDiaMal++;
    }
  }
  eq([...noDecl], [], `director 223: en dos años, cada cuarto de hora, nunca dos focos raros a la vez sin declarar (declarados y vistos: ${[...choques].join(', ')})`);
  eq(delDiaMal, 0, 'director 223: el foco del momento es el primero de la tabla que está, y un foco que está a una hora lo está ese día');
  const nb = C.director('2026-12-24', 19), dom = C.director('2026-11-29', 8.5), mie = C.director('2026-11-25', 12), cruz = C.director('2027-05-03', 12), luna = C.director('2026-12-23', 21);
  eq([nb.foco, nb.mueve, nb.turno, dom.foco, dom.mueve, mie.foco, mie.rareza, cruz.foco], ['navidad', 'brinda', 'nb-cena', 'misa', 'gallinas', 'rutina', 'dia', 'cruz'], 'director 223: Nochebuena a las 19 es la fiesta (brinda uno), el domingo la misa (y las gallinas siguen: la misa no trae a nadie), un miércoles la rutina, el 3 de mayo la Cruz');
  ok(['luna', 'posada'].includes(luna.foco) && C.director('2026-12-24', 21).foco === 'navidad', `director 223: la noche de luna llena del 23 de diciembre de 2026 (${luna.foco}) y, el 24, manda la fiesta aunque haya luna llena`);
  // 226: el movimiento tiene un solo dueño (el foco que trae a alguien; si no, la rutina), y es lo mismo de antes en todas las franjas.
  let mueveMal = 0;
  for (const f of dias) for (let q = 0; q < 288; q++) {
    const h = q / 12, quien = C.focos.find((x) => x.mueve && x.cuando(f, h) && x.mueve(f, h) !== null);
    if (C.mueve(f, h) !== (quien ? quien.mueve(f, h) : C.mueveRutina(f, h))) mueveMal++;
  }
  eq(mueveMal, 0, 'director 226: lo que se mueve es del primer foco que trae a alguien; si ninguno, de la rutina (dos años, cada cinco minutos)');
  eq([C.mueve('2027-05-18', 8), C.mueveRutina('2027-05-18', 8), C.mueve('2026-10-20', 14.5), C.mueveRutina('2026-10-20', 14.5), C.mueve('2026-12-25', 10), C.mueve('2026-12-25', 15.5)], ['zompopos', 'gallinas', 'azacuanes', 'perro', 'pelota', 'pelota'], 'director 226: los zompopos y los azacuanes relevan a las gallinas y al perro; el 25 la pelota nueva es de la fiesta');
  // 227: mañana no es igual que hoy: ni ayer ni el mismo día de la semana pasada; cada semana (de lunes a domingo), al menos cuatro distintas.
  const r = dias.map(C.rutinaDelDia);
  let repite = 0, pocas = 0;
  for (let i = 1; i < r.length; i++) if (r[i] === r[i - 1] || (i >= 7 && r[i] === r[i - 7])) repite++;
  for (let i = dias.indexOf('2026-01-05'); i + 7 <= r.length; i += 7) if (new Set(r.slice(i, i + 7)).size < 4) pocas++;
  ok(repite === 0 && pocas === 0 && C.rutinas.every((x) => r.filter((y) => y === x).length > 90) && r.every((x) => C.rutinas.includes(x)), `director 227: la rutina del día nunca repite la de ayer ni la del mismo día de la semana pasada, cada semana trae al menos cuatro y todas salen (${C.rutinas.map((x) => `${x} ${r.filter((y) => y === x).length}`).join(', ')})`);
  ok(dias.map(C.rutinaDelDia).join() === r.join() && C.director('2026-11-29', 8.5).foco === 'misa' && C.director('2026-11-28', 9).foco === 'mercado', 'director 227: la rutina sale solo de la fecha (igual en cada llamada), y la misa y el sábado de plaza no entran en la baraja');
  // 228: la frase del foco solo en lo raro y sin «tú» ni verbos de mandar; la de la rutina, para la descripción.
  const frases = dias.map(C.fraseDelFoco).filter(Boolean), rutinas = C.rutinas.map((x) => C.fraseRutina(dias.find((f) => C.rutinaDelDia(f) === x)));
  const mandar = /\b(tu|tus|tú|te|compra|compre|comprar|abre|mira|mire|ven|entra|no te pierdas|aprovecha)\b/i;
  // (43) Las temporadas suman seis frases al año (el primer día de cada una): de 69 a 81 en dos años; el tope, de 70 a 90.
  // (53C) Las historias de varios días, desde 2027, suman ocho (el primer día de cada una; en 2026 no hay): de 83 a 91; el tope, a 100.
  ok(frases.length >= 10 && frases.length <= 100 && [...frases, ...rutinas].every((t) => t.length < 110 && !mandar.test(t) && /\.$/.test(t)), `director 228: la línea de hoy cuenta lo raro (${frases.length} días en dos años) y nada manda ni tutea; seis frases de la rutina`);
  eq([C.fraseDelFoco('2026-11-25'), Boolean(C.fraseDelFoco('2026-12-24')), Boolean(C.fraseDelFoco('2026-10-10')), C.fraseDelFoco('2026-10-11'), Boolean(C.fraseDelFoco('2026-09-15'))], [null, true, true, null, true], 'director 228: un miércoles cualquiera, nada; Nochebuena, el primer día de los azacuanes (no el segundo) y el 15 de septiembre, sí');
  // F3: los ambientales, hasta tres; de noche ninguno; cada uno con lo que pesa, y el mapa del día lo reparte sin pasarse.
  let ambMal = 0;
  for (const f of dias.slice(0, 366)) for (const ancho of [false, true]) for (const tr of C.mapaDelDia(f, ancho)) {
    if (tr.capasAmb > C.maxAmbientales || tr.anim > 3 || ((tr.desde >= 20 || tr.desde < 5) && tr.ambiente.some((x) => x !== 'estrellitas'))) ambMal++; // (49, 201) de noche, solo las estrellitas del 24 y el 31
  }
  eq([ambMal, C.ambiente('2026-11-25', 12).join(' '), C.ambiente('2026-11-25', 6).join(' '), C.ambiente('2026-11-25', 18).join(' '), C.ambiente('2026-11-25', 21).join(' '), C.ambiente('2026-11-25', 3).join(' ')], [0, 'humo cayuco', 'humo cayuco', 'humo', '', ''], 'director F3: humo de 5 a 20 y el cayuco de 5 a 16:30, ninguno de noche, y en el mapa de un año ningún tramo pasa de tres ambientales ni de tres animaciones por capa');
  const mapa = C.mapaDelDia('2026-11-25'), mapaA = C.mapaDelDia('2026-11-25', true);
  ok(mapa[0].desde === 0 && mapa.at(-1).hasta === 24 && mapa.every((t, i) => !i || t.desde === mapa[i - 1].hasta) && mapa.find((t) => t.desde <= 12 && t.hasta > 12).capasAmb === 2 && mapaA.find((t) => t.desde <= 12 && t.hasta > 12).capasAmb === 3, 'director 225: el mapa del día cubre las 24 horas sin huecos; a mediodía, dos ambientales en el teléfono y tres en pantalla ancha (dos chimeneas)');
  // `aplicar` deja el foco y los ambientales en <html>.
  almacen['libro.dia'] = '2026-12-24'; almacen['libro.hora'] = '19'; C.aplicar();
  const a1 = { ...raiz.dataset };
  almacen['libro.dia'] = '2026-11-18'; almacen['libro.hora'] = '23'; C.aplicar();
  const a2 = { ...raiz.dataset };
  delete almacen['libro.dia']; delete almacen['libro.hora'];
  eq([a1.foco, a1.ambiente, a1.mueve, a2.foco, a2.ambiente], ['navidad', 'humo estrellitas', 'brinda', `rutina-${C.rutinaDelDia('2026-11-18')}`, undefined], 'director: <html> lleva data-foco y data-ambiente (de noche, sin ambientales)');
}

// Campamento 40 · El día entero del pueblo: turnos nuevos (antes del alba, la tortillera, la salida de la escuela, la hamaca, la vuelta
// del cantón, la fresca), la carta del día (141), la fila del fin de semana (142), la ropa tendida (143), el perro (145), las sombras
// (146), las luces una a una (147) y la frase del turno (148). Nada se mueve: otro reparto de los mismos trazos.
{
  const raiz = { style: { setProperty() {} }, dataset: {}, toggleAttribute() {}, removeAttribute() {} }, almacen = {};
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), L = await import('../app/static/lib.js');
  // La escuela: entre semana fuera de vacaciones; el 15 de septiembre, no.
  eq(['2027-02-10', '2027-02-13', '2027-02-14', '2026-11-25', '2026-09-15'].map(C.escuela), [true, false, false, false, false], 'pueblo 40: hay escuela entre semana fuera de vacaciones (y no el 15 de septiembre)');
  // 146 y 147: las sombras y las luces, por turnos.
  eq([4.9, 5, 6.9, 7, 11.4, 11.5, 13.9, 14, 15.9, 16, 17.7, 17.75, 21].map(C.sombraDelPueblo), ['', 'larga', 'larga', '', '', 'corta', 'corta', '', '', 'larga', 'larga', '', ''], 'pueblo 146: las sombras, largas al amanecer y al caer la tarde, cortas a mediodía');
  eq([12, 16.4, 16.5, 17.7, 17.75, 17.99, 18, 18.2, 18.25, 21.9, 22, 22.9, 23, 3, 4.9, 5].map((h) => C.lucesDelPueblo('2027-02-10', h)), ['', '', 'ninguna', 'ninguna', 'templo', 'templo', 'iglesia', 'iglesia', '', '', 'iglesia', 'iglesia', 'faroles', 'faroles', 'horno', ''], 'pueblo 147 (52): la iglesia (el sacristán), los faroles y las ventanas, una a una; de noche se apagan al revés; antes del alba, solo el horno');
  eq([['2026-12-24', 22.5], ['2026-12-24', 23.9], ['2026-12-25', 0.5], ['2026-12-31', 23.5], ['2027-01-01', 0.5], ['2026-12-25', 3], ['2026-12-24', 17]].map(([f, h]) => C.lucesDelPueblo(f, h)), ['', '', '', '', '', 'faroles', ''], 'pueblo 147: las noches de fiesta (la misa de gallo, la espera, las doce) el pueblo no se apaga');
  // 141: la carta del día gira: nunca la de ayer ni la del mismo día de la semana pasada; sin fecha, la 0 (el reparto de antes).
  let repite = 0;
  for (const t of ['manana', 'tortillas', 'tarde', 'pupusas', 'fresca', 'siesta', 'amanece']) for (const nn of [2, 3]) {
    const cs = Array.from({ length: 400 }, (_, i) => V.carta(new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10), t, nn));
    for (let i = 1; i < cs.length; i++) if (cs[i] === cs[i - 1] || (i >= 7 && cs[i] === cs[i - 7])) repite++;
  }
  ok(repite === 0 && V.carta('', 'manana', 3) === 0, 'pueblo 141: la carta del día nunca repite la de ayer ni la de hace una semana; sin fecha, la de siempre');
  // En seis tamaños, con la luz de cada lado, cada turno del día, cada carta (dos semanas: todos los días de la semana) y con o sin escuela:
  // ocho figuras como mucho, sin NaN ni estilos, uno por tono, el actor de siempre y nadie encima del perro.
  const CONF = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  const ACTOR = { manana: 'barre', tarde: 'pelota', vuelta: 'pelota' }, fallos = [], vistos = { tendedero: 0, tendederoJueves: 0, hamaca: 0, tortillera: 0, oseznoBolson: 0, perro: 0, finde: 0 };
  const dias = Array.from({ length: 14 }, (_, i) => new Date(Date.UTC(2027, 1, 7) + i * 864e5).toISOString().slice(0, 10)).concat(['2026-07-06', '2026-07-09', '2026-12-10']);
  for (const c of CONF) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const t of ['alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'posada', 'fresca']) for (const dia of dias) for (const escuela of [true, false]) {
      const l = V.reparto(lug, t, { dia, escuela, hilos: 2 }), fig = l.filter((v) => !V.COSAS.has(v.t)), svg = V.svgVecinos(l, { sol });
      const dd = `${c.W} ${sol} ${t} ${dia}`;
      if (fig.length > V.MAX_VECINOS) fallos.push(`${dd}: ${fig.length} figuras`);
      if (/style=|NaN|undefined/.test(svg) || (svg.match(/<path/g) || []).length > V.TONOS.length + 1) fallos.push(`${dd}: el SVG`);
      if (l.some((v) => !V.PERSONAJES.includes(v.t) || !Number.isFinite(v.x + v.y + v.k))) fallos.push(`${dd}: alguien sin sitio`);
      const act = l.filter((v) => v.actor).map((v) => v.actor);
      // (49) El panadero que cruza (salvo el lunes), la tortillera que palmea (salvo el sábado: tamales) y la hamaca (salvo en Navidad).
      const sem = new Date(`${dia}T12:00:00Z`).getUTCDay(), nav = dia.slice(5) >= '12-01' || dia.slice(5) <= '01-06';
      const esperado = { ...ACTOR, amanece: sem === 1 ? '' : 'cruza', tortillas: sem === 6 ? '' : 'palmea', salida: sem === 6 ? '' : 'palmea', siesta: nav ? '' : 'hamaca' }[t] ?? '';
      if (act.join() !== esperado) fallos.push(`${dd}: actor ${act}`);
      const perros = l.filter((v) => v.t === 'perroEchado');
      if (perros.length !== (V.PERRO_TURNOS.includes(t) && lug.perro.length ? 1 : 0)) fallos.push(`${dd}: ${perros.length} perros`);
      // Nadie de pie encima del perro (bajo la hamaca va a propósito) ni de la ropa tendida.
      for (const q of l.filter((v) => (v.t === 'perroEchado' || v.t.startsWith('tendedero')))) {
        const a = V.cajaVecino(q), m = 0.35 * q.k;
        if (fig.some((v) => v.t !== 'hamaca' && (() => { const b = V.cajaVecino(v); return a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m; })())) fallos.push(`${dd}: alguien encima de ${q.t}`);
      }
      for (const k of Object.keys(vistos)) if (l.some((v) => v.t === k)) vistos[k]++;
      if (perros.length) vistos.perro++;
      if (t === 'pupusas' && fig.length >= 7) vistos.finde++;
    }
  }
  eq(fallos.slice(0, 8), [], 'pueblo 40: cada turno del día, cada carta, seis tamaños y la luz de cada lado: ocho como mucho, sin NaN, el actor de siempre y nadie encima del perro ni de la ropa');
  ok(Object.values(vistos).every((x) => x > 0), `pueblo 40: salen la tortillera, los oseznos con su bolsón, la hamaca, el perro, la ropa del lunes y la del jueves y la fila del fin de semana (${JSON.stringify(vistos)})`);
  // 143: la ropa, solo lunes y jueves; en la lluviosa se recoge al empezar la siesta.
  const lug = P.lugaresPueblo(P.sitiosPueblo({ ...CONF[3], sol: 1 })), hay = (t, dia) => V.reparto(lug, t, { dia }).some((v) => v.t.startsWith('tendedero'));
  eq([hay('manana', '2027-02-08'), hay('manana', '2027-02-11'), hay('manana', '2027-02-09'), hay('tarde', '2027-02-08'), hay('vuelta', '2027-02-08'), hay('siesta', '2026-07-06'), hay('tortillas', '2026-07-06')], [true, true, false, true, false, false, true], 'pueblo 143: la ropa tendida lunes y jueves hasta las 16:00 (en la lluviosa, hasta la siesta)');
  // 142: el viernes hay más fila que el miércoles.
  const fila = (dia) => V.reparto(lug, 'pupusas', { dia }).filter((v) => !V.COSAS.has(v.t)).length;
  ok(fila('2027-02-12') > fila('2027-02-10'), `pueblo 142: el fin de semana, más fila en las pupusas (${fila('2027-02-10')} → ${fila('2027-02-12')})`);
  // 144: la del cantón va donde se le diga (montana.js decide el sitio); sin sitio, no sale.
  const canton = [100, 200, 3, -1];
  ok(V.reparto(lug, 'amanece', { canton }).some((v) => v.canton && v.x === 100) && !V.reparto(lug, 'amanece', {}).some((v) => v.canton) && !V.reparto(lug, 'manana', { canton }).some((v) => v.canton), 'pueblo 144: la que baja del cantón, solo al amanecer y en la vuelta, y solo si tiene sitio en el camino');
  // 138: en Navidad no hay hamaca (el pino y el nacimiento ocupan la plaza): la siesta de siempre en la banca.
  ok(V.reparto(lug, 'siesta', { dia: '2027-02-10' }).some((v) => v.t === 'hamaca') && V.reparto(lug, 'siesta', { dia: '2026-12-10' }).some((v) => v.t === 'siesta'), 'pueblo 138: la hamaca, salvo en Navidad');
  // 148: la frase de cada turno, sin tutear ni mandar; los de fiesta no llevan.
  const mandar = /\b(tu|tus|tú|te|compra|compre|comprar|abre|mira|mire|ven|entra|aprovecha)\b/i, fr = Object.values(L.FRASE_TURNO);
  ok(fr.length >= 14 && fr.every((t) => t.length < 100 && !mandar.test(t) && /\.$/.test(t)) && L.textoValle({ turno: 'pupusas' }).endsWith('En el pueblo es hora de pupusas.') && !/undefined/.test(L.textoValle({ turno: 'nb-cena' })), 'pueblo 148: la descripción cuenta el turno, sin tutear');
}

// Campamento 52 · Vecinos con oficio: ocho vecinos de siempre con su color y su prenda (230), su recorrido por horas (231–234), los
// encuentros (235), el recado del día (236), las cosas de cada quien (237) y la semana de cada oficio (238). 0 nodos: los mismos tonos.
{
  const raiz = { style: { setProperty() {} }, dataset: {}, toggleAttribute() {}, removeAttribute() {} }, almacen = {};
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), L = await import('../app/static/lib.js');
  const CONF = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  const TURNOS = ['alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'posada', 'fresca', 'misa', 'mercado'];
  const HORAS = [null, 4.7, 5.2, 6, 6.9, 7.1, 8, 9.2, 9.6, 10.5, 11.8, 12.2, 13, 15, 15.5, 16.2, 16.9, 17.5, 19, 20.5, 21.5];
  const dias = Array.from({ length: 14 }, (_, i) => new Date(Date.UTC(2027, 1, 7) + i * 864e5).toISOString().slice(0, 10));
  const choque = (a, b, m) => a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m;
  // 230: cada uno con su color en todo turno, hora y día; nadie sale dos veces; solo los tonos de siempre; ocho como mucho; las cosas
  // (237) nunca encima de nadie; sin NaN.
  const fallos = [], vistos = {};
  for (const c of CONF) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const t of TURNOS) for (const dia of dias) for (const hora of HORAS) {
      const sem = new Date(`${dia}T12:00:00Z`).getUTCDay();
      if ((t === 'misa' && sem !== 0) || (t === 'mercado' && sem !== 6)) continue; // la misa es del domingo y la plaza del sábado
      const l = V.reparto(lug, t, { dia, hora, escuela: sem >= 1 && sem <= 5, hilos: 2 }), fig = l.filter((v) => !V.COSAS.has(v.t)), dd = `${c.W} ${sol} ${t} ${dia} ${hora}`;
      for (const v of l) vistos[v.t] = (vistos[v.t] ?? 0) + 1;
      const quienes = l.filter((v) => v.quien).map((v) => v.quien);
      if (new Set(quienes).size !== quienes.length) fallos.push(`${dd}: alguien dos veces (${quienes})`);
      for (const v of l.filter((x) => x.quien)) if (v.r !== V.VECINOS[v.quien].r) fallos.push(`${dd}: ${v.quien} con otra ropa`);
      if (fig.length > V.MAX_VECINOS) fallos.push(`${dd}: ${fig.length} figuras`);
      if (/NaN|undefined|style=/.test(V.svgVecinos(l, { sol }))) fallos.push(`${dd}: el SVG`);
      if (sem !== 4 && sem !== 0 && quienes.includes('milpero')) fallos.push(`${dd}: el milpero baja solo jueves y domingo`);
      if (sem === 1 && l.some((v) => v.t === 'panadero' || v.t === 'bicicleta')) fallos.push(`${dd}: el lunes el panadero descansa`);
      for (const q of l.filter((v) => ['bicicleta', 'comal', 'olla', 'atarraya', 'escobaSola'].includes(v.t))) {
        if (fig.some((v) => choque(V.cajaVecino(q), V.cajaVecino(v), 0.35 * q.k))) fallos.push(`${dd}: ${q.t} encima de alguien`);
      }
    }
  }
  eq(fallos.slice(0, 8), [], 'pueblo 52: en seis tamaños, catorce turnos, dos semanas y veinte horas, cada vecino con su ropa, nadie dos veces, ocho como mucho, sin NaN, el milpero jueves y domingo, el lunes sin panadero y ninguna cosa encima de nadie');
  const nuevos = ['maestra', 'maestraRamo', 'lee', 'pescador', 'pescadorSarta', 'pescadorSaluda', 'remienda', 'sacristan', 'milpero', 'milperoSaluda', 'delantal', 'delantalSaluda', 'vendedoraSaluda', 'oseznoHuacal', 'oseznoFlores', 'oseznoPollito', 'oseznoDulce', 'bicicleta', 'comal', 'olla', 'atarraya', 'escobaSola'];
  ok(nuevos.every((t) => vistos[t] > 0), `pueblo 52: sale cada personaje y cada cosa nuevos (${nuevos.filter((t) => !vistos[t])})`);
  // Todas sus piezas usan los tonos de siempre (0 nodos: un trazo por tono para todo el pueblo).
  const svgTodos = V.svgVecinos(nuevos.map((t, i) => ({ t, x: 10 + i * 12, y: 50, k: 2, r: t === 'sacristan' ? 'rasgo' : i })));
  ok((svgTodos.match(/<path/g) || []).length <= V.TONOS.length + 1 && !/undefined|NaN/.test(svgTodos), 'pueblo 52: los personajes nuevos no suman tonos (0 nodos)');
  // 231: el día del panadero, un miércoles a 1440 px.
  const lug = P.lugaresPueblo(P.sitiosPueblo({ ...CONF[3], sol: 1 })), r = (t, dia, hora) => V.reparto(lug, t, { dia, hora, escuela: C.escuela(dia) });
  const pan = (t, dia, hora) => r(t, dia, hora).find((v) => v.quien === 'panadero');
  const [a1, a2, a3] = [pan('manana', '2027-02-10', 7.6), pan('manana', '2027-02-10', 10.5), pan('tortillas', '2027-02-10', 11.8)];
  ok(pan('alba', '2027-02-10', 4.7)?.horno && V.luzPupusa(r('alba', '2027-02-10', 4.7)) && !V.luzPupusa(r('alba', '2027-02-08', 4.7)) && a1.y === lug.atrio[1][1] && a2.y === lug.plaza[4][1] && a3.t === 'sentado' && r('tortillas', '2027-02-10', 11.8).some((v) => v.t === 'bicicleta') && r('siesta', '2027-02-10', 13).some((v) => v.t === 'bicicleta'), 'pueblo 231: el panadero con su horno antes del alba (el lunes no), en el atrio por la mañana, en la plaza desde las 10:00, almorzando junto al comal a mediodía y su bicicleta en su pared');
  // 232: la maestra: los oseznos entran en fila a las 7:00, recreo a las 9:30, por la tarde corrige.
  ok(r('manana', '2027-02-10', 7.1).filter((v) => v.t === 'oseznoBolson').length >= 2 && r('manana', '2027-02-10', 7.1).some((v) => v.quien === 'maestra') && r('manana', '2027-02-10', 9.6).filter((v) => /^osezno/.test(v.t)).length >= 4 && r('manana', '2027-02-10', 8.5).filter((v) => /^osezno/.test(v.t)).length === 0, 'pueblo 232: a las 7:00 los oseznos entran en fila con la maestra; a las 9:30, recreo; el resto de la mañana, en clase');
  // 233: el pescador vuelve con su sarta a las 9:00 y la vende en la plaza desde las 10:00; las noches de luna llena no sale (CSS).
  const diaP = dias.find((d) => C.escuela(d) && ![1, 2].includes(V.carta(d, 'encuentro-m', 6))); // un día en que el encuentro no es el suyo
  const pes = (h) => r('manana', diaP, h).find((v) => v.quien === 'pescador');
  ok(!pes(8.5) && pes(9.2)?.t === 'pescadorSarta' && lug.calle.some((q) => q[1] === pes(9.2).y) && pes(10.5)?.y === lug.plaza[2][1], 'pueblo 233: el pescador, en el lago hasta las 9:00; luego por la calle con la sarta y en la plaza desde las 10:00');
  ok(/data-luna-llena\]\[data-cielo="noche"\] \.montana :is\(\.v-cayuco/.test(fs.readFileSync(new URL('../app/static/styles.css', import.meta.url), 'utf8')), 'pueblo 238: las noches de luna llena el cayuco no está');
  // 234: la puerta de la iglesia (5:30–21:00) y las luces detrás del sacristán; el lunes, sin horno.
  eq([4, 5.4, 5.5, 12, 20.9, 21, 23].map((h) => C.puertaIglesia('2027-02-10', h)), ['cerrada', 'cerrada', '', '', '', 'cerrada', 'cerrada'], 'pueblo 234: el sacristán abre la iglesia a las 5:30 y la cierra a las 21:00');
  eq([C.puertaIglesia('2026-12-24', 22), C.puertaIglesia('2026-12-31', 23.5), C.lucesDelPueblo('2027-02-08', 4.75), C.lucesDelPueblo('2027-02-10', 4.75), C.lucesDelPueblo('2027-02-10', 17.8)], ['', '', 'faroles', 'horno', 'templo'], 'pueblo 234: las noches de fiesta la puerta queda abierta; el lunes no hay horno; a las 17:45, solo la iglesia');
  ok(r('pupusas', '2027-02-10', 18).some((v) => v.quien === 'sacristan') && r('fresca', '2027-02-10', 21.5).some((v) => v.quien === 'sacristan'), 'pueblo 234: el sacristán en el atrio al encender la iglesia y al cerrarla');
  // 235: el encuentro del día nunca es el de ayer ni el del mismo día de la semana pasada (400 días).
  let rep = 0;
  for (const cual of ['m', 't']) {
    const cs = Array.from({ length: 400 }, (_, i) => V.carta(new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10), `encuentro-${cual}`, 6));
    for (let i = 1; i < cs.length; i++) if (cs[i] === cs[i - 1] || (i >= 7 && cs[i] === cs[i - 7])) rep++;
  }
  const parejas = new Set(dias.map((d) => r('tarde', d, 15).filter((v) => v.quien).map((v) => v.quien).sort().join()));
  ok(rep === 0 && parejas.size >= 4, `pueblo 235: el encuentro no repite el de ayer ni el de la semana pasada, y cambia quién se ve (${parejas.size} tardes distintas en dos semanas)`);
  // 236: el recado: va con algo en las manos y vuelve sin él (o con un dulce); fuera de su rato, no sale; lo que lleva cambia.
  const rec = (t, dia, h) => r(t, dia, h).find((v) => v.recado);
  const llevan = new Set(dias.map((d) => rec(C.escuela(d) ? 'tarde' : 'mananaLibre', d, C.escuela(d) ? 15.2 : 8.2)?.t).filter(Boolean));
  ok(rec('tarde', '2027-02-10', 15.2) && /Huacal|Flores|Pollito/.test(rec('tarde', '2027-02-10', 15.2).t) && /^osezno(Dulce)?$/.test(rec('vuelta', '2027-02-10', 16.8)?.t ?? '') && !rec('tarde', '2027-02-10', 14.5) && !rec('vuelta', '2027-02-10', 17.2) && llevan.size >= 3, `pueblo 236: el recado del día, de ida con algo y de vuelta sin ello, solo en su rato (${[...llevan]})`);
  // 238: la semana de los oficios: el sábado tamales (y la olla); el lunes la de la tienda trae el pan.
  ok(r('tortillas', '2027-02-13', 12.1).some((v) => v.t === 'tamales') && r('siesta', '2027-02-13', 13).some((v) => v.t === 'olla') && r('amanece', '2027-02-08', 6).some((v) => v.quien === 'tienda' && v.t === 'vendedora'), 'pueblo 238: el sábado la tortillera hace tamales; el lunes la de la tienda trae el pan');
  const mandar = /\b(tu|tus|tú|te|compra|compre|comprar|abre|mira|mire|ven|entra|aprovecha)\b/i, fs52 = Object.values(L.FRASE_SEMANA).flatMap((x) => Object.values(x));
  ok(fs52.every((t) => t.length < 100 && !mandar.test(t) && /\.$/.test(t)) && /descansa/.test(L.textoValle({ turno: 'alba', sem: 1 })) && /tamales/.test(L.textoValle({ turno: 'tortillas', sem: 6 })) && /tortillas en su comal/.test(L.textoValle({ turno: 'tortillas', sem: 3 })), 'pueblo 238: la descripción cuenta la semana de los oficios, sin tutear');
}

// ---------------------------------------------------------------- campamentos 57 y 58: «Tu historia» a miles de compras
{
  const L = await import('../app/static/lib.js');
  const A = await import('../app/static/arte-historia.js');
  const V = await import('../app/static/arte-viajes.js');
  // Un libro realista y fijo (sin azar): ritmo regular más extras amontonadas en las «caídas», varias el mismo día, en cinco años.
  const fijo = (i) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const libro = (N, anios = 5) => {
    const out = [], dias = anios * 365, t0 = Date.UTC(2022, 0, 1);
    for (let k = 0; k < N; k++) {
      const extra = fijo(k) < 0.6;
      // las extra caen en diez «caídas» de dos semanas; las de siempre, repartidas
      const d = Math.min(dias - 1, extra ? Math.floor((Math.floor(fijo(k + 7) * 10) + 0.5) * (dias / 10) + fijo(k + 3) * 14) : Math.floor((k / N) * dias));
      const precio = 20_000 + 80_000 * (0.5 + 0.5 * Math.sin(d / 180));
      const monto = extra ? 25 : 12;
      out.push({ id: k + 1, fecha: new Date(t0 + d * 864e5).toISOString().slice(0, 10), tipo: 'compra', monto, sats: Math.round((monto / precio) * 1e8), precio, extra: extra ? 1 : 0 });
    }
    out.push({ id: N + 1, fecha: '2024-05-05', tipo: 'venta', sats: 1000, monto: 1, precio: 60_000, extra: 0 });
    return out.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.id - b.id));
  };
  const nodos = (svg) => (svg.match(/<[a-zA-Z]/g) ?? []).length;
  const sano = (svg) => !/NaN|undefined|Infinity|null/.test(svg);
  // Las figuras de la partitura: por días hasta 60 notas (el mismo día, un acorde con su cantidad); con más, por semanas
  const c = (id, fecha, precio, extra = 0) => ({ id, fecha, tipo: 'compra', sats: 10_000, precio, extra });
  const pocas = L.partitura([c(1, '2026-03-02', 50_000), c(2, '2026-03-02', 50_000, 1), c(3, '2026-03-02', 52_000, 1), c(4, '2026-05-10', 90_000)])[0];
  const fp = L.figurasPartitura(pocas);
  eq([fp.modo, fp.figuras.length, fp.figuras[0].n, fp.figuras[0].nExtra, fp.figuras[0].extra, fp.figuras[1].n], ['dia', 2, 3, 2, true, 1], 'partitura 57: por días, varias compras el mismo día son una figura (extra por mayoría)');
  ok(L.textoFigura(fp.figuras[1]) === L.textoNota(pocas.notas[3]) && /^2 mar 2026 · 3 compras \(2 extra\) · \+30,000 sats · BTC entre \$50,000 y \$52,000$/.test(L.textoFigura(fp.figuras[0])), `partitura 57: una figura de una compra se lee como su nota; varias, con su cantidad (${L.textoFigura(fp.figuras[0])})`);
  const grande = L.partitura(libro(5000));
  const y = grande.find((a) => a.notas.length > 600);
  const fs5 = L.figurasPartitura(y);
  ok(fs5.modo === 'semana' && fs5.figuras.length <= 54 && fs5.figuras.reduce((a, f) => a + f.n, 0) === y.notas.length && fs5.figuras.every((f) => f.col >= 0 && f.col <= 53 && f.desde <= f.hasta && f.desde.startsWith(String(y.anio)) && f.hasta.startsWith(String(y.anio))), `partitura 57: más de 60 notas van por semanas (${y.notas.length} notas en ${fs5.figuras.length} figuras), cortadas al año`);
  ok(fs5.figuras.every((f) => f.pasoMin <= f.paso && f.paso <= f.pasoMax && f.extra === L.mayoriaExtra(f.nExtra, f.n)) && /^Semana del .+ · \d+ compras( \(\d+ extra\))? · \+[\d,]+ sats · BTC (a|entre) \$/.test(L.textoFigura(fs5.figuras.find((f) => f.n > 1))), 'partitura 57: cada semana trae su nota del medio, su rango y su texto');
  eq([L.figurasPartitura({ anio: 2026, notas: Array.from({ length: 60 }, (_, k) => ({ fecha: `2026-01-${String(1 + (k % 28)).padStart(2, '0')}`, precio: 1, sats: 1, extra: false, paso: 6 })) }).modo, L.figurasPartitura({ anio: 2026, notas: Array.from({ length: 61 }, () => ({ fecha: '2026-01-05', precio: 1, sats: 1, extra: false, paso: 6 })) }).modo], ['dia', 'semana'], 'partitura 57: el umbral es 60 notas');
  // 31 de diciembre de un año bisiesto y una semana que cruza el año: la semana se corta al año y no se sale de la pauta
  const bis = L.figurasPartitura({ anio: 2024, notas: [...Array.from({ length: 61 }, (_, k) => ({ fecha: '2024-12-31', precio: 1 + k, sats: 1, extra: k % 2 === 0, paso: k % 13 }))] });
  ok(bis.figuras.length === 1 && bis.figuras[0].desde === '2024-12-30' && bis.figuras[0].hasta === '2024-12-31' && bis.figuras[0].col <= 53 && bis.figuras[0].extra, `partitura 57: el 31 de diciembre bisiesto (${JSON.stringify([bis.figuras[0].desde, bis.figuras[0].hasta, bis.figuras[0].col])})`);
  const ene = L.figurasPartitura({ anio: 2027, notas: Array.from({ length: 61 }, () => ({ fecha: '2027-01-01', precio: 1, sats: 1, extra: false, paso: 6 })) });
  ok(ene.figuras[0].desde === '2027-01-01' && ene.figuras[0].col === 0 && /^Semana del 1 – 3 ene 2027/.test(L.textoFigura(ene.figuras[0])), `partitura 57: la semana del 1 de enero empieza el 1 de enero (${L.textoFigura(ene.figuras[0])})`);
  const todos = L.figurasTodos(grande);
  ok(todos.figuras.length <= grande.length * 12 && todos.figuras.every((f, i) => f.i === i && f.col >= 0 && f.col < 12 && f.fila >= 0 && f.fila < grande.length) && todos.figuras.reduce((a, f) => a + f.n, 0) === grande.reduce((a, x) => a + x.notas.length, 0), `partitura 58: todos los años, una figura por mes (${todos.figuras.length})`);
  ok(/^noviembre 2022 · \d+ compras/.test(L.textoFigura(todos.figuras.find((f) => f.anio === 2022 && f.mes === 10))) && /^De 2022 a 2026: 5,000 notas, una figura por mes en tus compras$/.test(L.textoTodos(grande)) && !/tus/.test(L.textoTodos(grande, true)), `partitura 58: los textos de todos los años (${L.textoTodos(grande)})`);
  ok(/una nota por compra \(en un año de muchas compras, una figura por semana\)/.test(L.textoPartitura(grande)) && / en \d+ semanas; BTC entre/.test(L.textoAnioPartitura(y, false, fs5)), 'partitura 57: los textos dicen cuándo va por semanas');
  // La marca de «extra» por mayoría: la manta borda la semana solo si más de la mitad fue extra; la torre cuenta cuántas
  const man = L.semanasManta([c(1, '2026-03-02', 1, 1), c(2, '2026-03-03', 1), c(3, '2026-03-04', 1), c(4, '2026-03-10', 1, 1), c(5, '2026-03-11', 1, 1)], '2026-03-20');
  eq(man.celdas.filter((x) => x.n).map((x) => [x.extra, x.nExtra, x.n]), [[true, 1, 3], [true, 2, 2]], 'manta 57: cada semana sabe cuántas fueron extra');
  ok(/1 de ellas|con una compra extra\.$/.test(L.textoSemanaManta(man.celdas[0])) && /, 2 de ellas extra\.$/.test(L.textoSemanaManta(man.celdas.find((x) => x.nExtra === 2))), 'manta 57: el texto dice cuántas fueron extra');
  const svgMan = A.manta(man);
  eq((svgMan.match(/class="pieza celda[^"]*extra/g) ?? []).length, 1, 'manta 57: la puntada solo en la semana de mayoría extra');
  const pt = L.piedrasTorre(libro(1000));
  ok(pt.every((p) => p.nExtra <= p.n && p.extra === p.nExtra > 0) && /^.+ · \d+ compras · \+[\d,]+ sats · \d+ extra$/.test(L.textoPiedra(pt.find((p) => p.nExtra))), 'torre 57: cada piedra cuenta sus extra y lo dice');
  const svgT = A.torre(pt);
  ok(/hm-veta hm-v[123]/.test(svgT) && (svgT.match(/hm-veta hm-v/g) ?? []).length === pt.filter((p) => p.nExtra).length, 'torre 57: la veta se enciende según la proporción');
  // Un muelle por mes del año en la foto, incluso cuando se acumulan miles de movimientos.
  const larga=L.estratosMes(libro(5000),'2026-12-31');
  const mesesVisibles=new Set(larga.flatMap((_,i)=>V.muelles(larga,i)));
  ok(mesesVisibles.size===larga.length && larga.every((m,i)=>mesesVisibles.has(i) && m.nExtras<=m.nCompras), 'el recorrido completo permite visitar cada mes y conserva las compras extra');
  // El tope: ningún dibujo pasa de A.TOPE_NODOS con 1, 200, 1,000, 5,000 y 10,000 compras (cinco años), ni trae NaN
  const hoy = '2026-12-31';
  const casos = [['una', [c(1, '2026-06-01', 50_000, 1)]], ['iguales', Array.from({ length: 90 }, (_, k) => c(k + 1, `2026-${String(1 + (k % 12)).padStart(2, '0')}-0${1 + (k % 9)}`, 70_000))],
    ['todas extra', libro(800).map((x) => ({ ...x, extra: 1 }))], ['sin extra', libro(800).map((x) => ({ ...x, extra: 0 }))], ...[200, 1000, 5000, 10000].map((N) => [String(N), libro(N)])];
  const camara = (a, b) => V.camaraTiempo([{ fecha: '2022-01-01', alto: a, dice: '1 ene 2022' }, { fecha: hoy, alto: b, dice: '31 dic 2026' }]);
  const medidas = {};
  for (const [nombre, items] of casos) {
    const as = L.partitura(items);
    const dib = {
      camara: camara(.2,.9), descenso: camara(.9,.2), llano: camara(0,0), constelacion: A.constelacion(L.estrellasConstelacion(items)), torre: A.torre(L.piedrasTorre(items)),
      manta: A.manta(L.semanasManta(items, hoy)), rio: V.viajeRio(L.estratosMes(items, hoy)),
      partitura: Math.max(...as.map((a) => nodos(A.partitura(L.figurasPartitura(a))))), semana: Math.max(...as.map((a) => { const f = L.figurasPartitura(a); return nodos(A.partitura(f, { sel: f.figuras.length - 1 })); })),
      todos: nodos(A.partitura(L.figurasTodos(as), { sel: 0 })),
    };
    const mal = [];
    for (const [k, v] of Object.entries(dib)) {
      const n = typeof v === 'number' ? v : nodos(v);
      medidas[`${nombre}:${k}`] = n;
      if (n > A.TOPE_NODOS || (typeof v === 'string' && !sano(v))) mal.push(`${k} ${n}`);
    }
    for (const a of as) { const f = L.figurasPartitura(a); for (const s of [A.partitura(f), A.partitura(f, { sel: 0 })]) if (!sano(s)) mal.push(`partitura ${a.anio}`); }
    if (as.length && !sano(A.partitura(L.figurasTodos(as)))) mal.push('todos');
    eq(mal, [], `tope 58: con ${nombre} compras ningún dibujo pasa de ${A.TOPE_NODOS} nodos ni trae NaN (${Object.entries(medidas).filter(([k]) => k.startsWith(`${nombre}:`)).map(([k, v]) => `${k.split(':')[1]} ${v}`).join(', ')})`);
  }
  if (process.env.MEDIDAS) console.log(JSON.stringify(medidas)); // MEDIDAS=1 node tests/test_lib.mjs: los nodos de cada dibujo
  ok(medidas['10000:constelacion'] < 60 && medidas['10000:partitura'] < 200, `tope 58: con 10,000 compras la constelación y la partitura quedan pequeñas (${medidas['10000:constelacion']}, ${medidas['10000:partitura']})`);
}

// Campamento 59 · La fiesta del hito: el guion (cuatro tiempos, la escala, noche, lluvia y efectos), los cohetes, la fiesta por ver,
// el farol, el reparto de la fiesta (hasta nueve) y el arte (SVG puro, sin estilo en línea ni NaN).
{
  const L = await import('../app/static/lib.js'), V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), F = await import('../app/static/arte-fiesta.js');
  eq([1e6, 1e7, 1e8, 1e5, 2.5e6, 5e6, 250_000, 500_000, 1.25e6, 750_000, 3e6].map(L.escalaFiesta),
    ['campamento', 'campamento', 'campamento', 'principal', 'principal', 'principal', 'principal', 'principal', 'intermedia', 'intermedia', 'intermedia'], 'fiesta 59: la escala (10× desde 1M; 2.5 y 5 y 100k; las demás)');
  eq(L.MS_FIESTA, { campamento: 24_000, principal: 12_000, halving: 12_000, intermedia: 6000, millon: 18_000 }, 'fiesta 59: 24 s, 12 s y 6 s (el halving, como una principal); (60) la noche del millón, 18 s');
  const g = L.guionFiesta('campamento', { conTu: true });
  const ques = (x) => x.pasos.map((p) => p.que);
  ok(g.ms === 24_000 && g.farol && g.pasos.every((p, i) => i === 0 || p.en >= g.pasos[i - 1].en) && g.pasos.every((p) => p.en < g.ms), 'fiesta 59: el campamento dura 24 s, en orden, todo dentro y deja el farol');
  eq(g.pasos.filter((p) => p.que === 'vecinos').map((p) => [p.en, p.cuadro]), [[0, 'salen'], [5000, 'rueda'], [10_000, 'arriba'], [16_000, 'chocolate']], 'fiesta 59: cuatro tiempos en la plaza (salen, rueda, brazos arriba, chocolate)');
  eq([g.pasos.find((p) => p.que === 'campana').toques, g.pasos.find((p) => p.que === 'faroles').n, g.pasos.find((p) => p.que === 'cohetes').n], [3, 7, 3], 'fiesta 59: en el teléfono, 3 toques, 7 farolitos y 3 cohetes');
  eq(L.guionFiesta('campamento', { ancho: 1440 }).pasos.find((p) => p.que === 'cohetes').n, 5, 'fiesta 59: en escritorio, 5 cohetes');
  ok(ques(g).includes('tu') && !ques(L.guionFiesta('campamento')).includes('tu'), 'fiesta 59: «Tú» solo para quien anota (para quien solo mira no sale)');
  const pr = L.guionFiesta('principal', { conTu: true }), iv = L.guionFiesta('intermedia', { conTu: true }), hv = L.guionFiesta('halving', { conTu: true });
  ok(pr.ms === 12_000 && pr.pasos.find((p) => p.que === 'campana').toques === 2 && pr.pasos.find((p) => p.que === 'faroles').n === 3 && pr.pasos.find((p) => p.que === 'cohetes').n === 1 && !pr.pasos.some((p) => p.cuadro === 'chocolate') && pr.farol,
    'fiesta 59: la etapa principal, 12 s: dos toques, rueda de cinco, 3 farolitos, un cohete, sin chocolate, y su farol');
  ok(iv.ms === 6000 && !iv.farol && iv.pasos.length === 3 && iv.pasos.find((p) => p.que === 'campana').toques === 1 && iv.pasos.find((p) => p.que === 'vecinos').cuadro === 'tres' && iv.pasos.find((p) => p.que === 'faroles').n === 1 && !ques(iv).some((q) => ['cohetes', 'cumbre', 'tu'].includes(q)),
    'fiesta 59: la intermedia, sobria: 6 s, un toque, tres osos con los brazos arriba y un farolito; sin cohetes, sin cumbre y sin farol');
  ok(hv.ms === 12_000 && hv.farol && !ques(hv).includes('tu') && !ques(hv).includes('cumbre') && hv.pasos.find((p) => p.que === 'faroles').n === 8 && hv.pasos.find((p) => p.que === 'faroles').apagan === 4 && hv.pasos.find((p) => p.que === 'cohetes').n === 1,
    'fiesta 59: el halving es fiesta del pueblo: sin «Tú» ni la cumbre aunque lo pida quien anota; (60) ocho farolitos, de los que cuatro se apagan, y un cohete');
  for (const e of ['campamento', 'principal', 'intermedia', 'halving', 'millon']) {
    const noche = L.guionFiesta(e, { noche: true }), lluvia = L.guionFiesta(e, { lluvia: true }), es = L.guionFiesta(e, { efectos: 'esenciales', ancho: 1440 }), ni = L.guionFiesta(e, { efectos: 'ninguno', conTu: true });
    ok(!ques(noche).includes('vecinos') && ques(noche).includes('campana'), `fiesta 59 (${e}): de noche en el pueblo no hay nadie (la campana sí)`);
    ok(!ques(lluvia).includes('faroles'), `fiesta 59 (${e}): con lluvia, sin farolitos`);
    ok(!ques(es).includes('faroles') && es.pasos.filter((p) => p.que === 'cohetes').every((p) => p.n === 1), `fiesta 59 (${e}): con «esenciales», sin farolitos volando y un solo cohete que aparece y se apaga`);
    ok(ni.ms === 0 && ni.pasos.length === 0 && ni.farol === (e !== 'intermedia'), `fiesta 59 (${e}): con «ninguno», el estado final (el farol, si toca)`);
    ok(L.guionFiesta(e).ms <= 30_000, `fiesta 59 (${e}): 30 s como mucho`);
  }
  // Los cohetes: dentro de la escena, debajo del saldo y de la tarjeta, sobre la cumbre en escritorio y a la derecha en la tele
  for (const [W, H, tu, cumbre, techo, tv] of [[390, 760, { x: 200, y: 420 }, { x: 240, y: 330 }, 280, false], [320, 568, { x: 160, y: 330 }, { x: 200, y: 250 }, 200, false], [1440, 774, { x: 860, y: 330 }, { x: 900, y: 80 }, 0, false], [2560, 1440, { x: 1500, y: 600 }, { x: 1560, y: 230 }, 0, true]]) {
    const ps = L.palmasFiesta({ W, H, n: 5, tu, cumbre, techo, k: 1, tv });
    ok(ps.length >= 1 && ps.length <= 5 && ps.every((q) => q.y - q.r > techo + 8 && q.x - q.r > 2 && q.x + q.r < W - 2 && q.y + q.r < H - 2 && Number.isFinite(q.x + q.y + q.r)), `fiesta 59: los cohetes a ${W} px caben, bajo el saldo y la tarjeta (${ps.length})`);
    if (tv) ok(ps.every((q) => q.x > cumbre.x), 'fiesta 59: en la tele, a la derecha de la cumbre (lejos del saldo y del reloj)');
  }
  eq(L.palmasFiesta({ W: 390, H: 760, n: 3, tu: { x: 200, y: 300 }, cumbre: { x: 240, y: 200 }, techo: 900 }), [], 'fiesta 59: si no cabe ninguno bajo el saldo, no sale ninguno');
  // La fiesta por ver al abrir: la de un campamento o una etapa principal de hoy, y el halving, una vez por aparato; marcas sin cifras
  const hoy = '2026-11-25', f = { dia: hoy, hito: { meta: 1e6, rango: 'campamento', id: 41 }, halving: false };
  eq(L.fiestaPorVer(f, '', hoy), { escala: 'campamento', meta: 1e6, marca: '2026-11-25#41' }, 'fiesta 59: la familia ve la fiesta de hoy al abrir');
  ok(L.fiestaPorVer(f, '2026-11-25#41', hoy) === null && L.fiestaPorVer(f, '', '2026-11-26') === null && L.fiestaPorVer(null, '', hoy) === null, 'fiesta 59: una vez por aparato, solo hoy');
  ok(L.fiestaPorVer({ dia: hoy, hito: { meta: 1.25e6, id: 3 }, halving: false }, '', hoy) === null, 'fiesta 59: la intermedia no se repite al abrir (solo la ve quien anota)');
  eq(L.fiestaPorVer({ dia: hoy, hito: { meta: 2.5e6, id: 7 }, halving: true }, '2026-11-25#7', hoy), { escala: 'halving', meta: null, marca: 'red#1050000' }, 'fiesta 59: el halving, aparte (60: con la marca del nodo, `red#<altura>`)');
  ok(L.fiestaPorVer({ dia: hoy, hito: { meta: 2.5e6, id: 7 }, halving: true }, '2026-11-25#7 red#1050000', hoy) === null && L.fiestaPorVer({ dia: hoy, hito: { meta: 2.5e6, id: 7 }, halving: true }, '2026-11-25#7 2026-11-25#halving', hoy) === null, 'fiesta 59: vistas las dos, nada (también con la marca de antes)');
  ok(!/\d{4,}#|sats/.test(L.fiestaPorVer(f, '', hoy).marca.split('#')[1]), 'fiesta 59: la marca del aparato no lleva cifras del saldo');
  ok(L.farolDelHito(f, hoy) && !L.farolDelHito(f, '2026-11-26') && !L.farolDelHito({ dia: hoy, hito: { meta: 1.5e6 } }, hoy) && L.farolDelHito({ dia: hoy, hito: null, halving: true }, hoy) && !L.farolDelHito(null, hoy),
    'fiesta 59: el farol del hito, hasta la medianoche (campamento, principal o halving; la intermedia no deja farol)');
  // El reparto de la fiesta: hasta nueve, en la plaza, con los personajes de siempre; el SVG con un trazo por tono
  ok(V.MAX_FIESTA === 9 && L.MAX_VECINOS_FIESTA === 9 && V.MAX_VECINOS === 8, 'fiesta 59: hasta nueve en la fiesta; el tope de un día cualquiera sigue en ocho');
  const fallos = [];
  for (const c of [{ W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 }]) for (const sol of [1, -1]) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }));
    for (const cuadro of ['salen', 'rueda', 'arriba', 'rueda5', 'arriba5', 'tres', 'chocolate']) {
      const l = V.repartoFiesta(lug, cuadro), svg = V.svgVecinos(l, { sol });
      const esperado = { salen: 4, rueda: 9, arriba: 9, rueda5: 5, arriba5: 5, tres: 3, chocolate: 6 }[cuadro];
      if (l.length !== esperado || l.length > V.MAX_FIESTA) fallos.push(`${c.W} ${cuadro}: ${l.length}`);
      if (l.some((v) => !V.PERSONAJES.includes(v.t) || !Number.isFinite(v.x + v.y + v.k))) fallos.push(`${c.W} ${cuadro}: alguien sin sitio`);
      if (/style=|NaN/.test(svg) || (svg.match(/<path/g) || []).length > V.TONOS.length + 1) fallos.push(`${c.W} ${cuadro}: el SVG`);
      const xs = lug.plaza.map((q) => q[0]), w = Math.max(...xs) - Math.min(...xs) + 30 * lug.plaza[0][2];
      if (l.some((v) => Math.abs(v.x - xs.reduce((a, x) => a + x, 0) / xs.length) > w)) fallos.push(`${c.W} ${cuadro}: lejos de la plaza`);
    }
    if (V.repartoFiesta({ ...lug, plaza: [] }, 'rueda').length) fallos.push(`${c.W}: sin plaza, alguien`);
  }
  eq(fallos, [], 'fiesta 59: el reparto de cada cuadro, a 320, 390, 1440 y 2560 px, con el sol a los dos lados');
  eq(V.repartoFiesta(P.lugaresPueblo(P.sitiosPueblo({ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: null, techo: 270, sol: 1 })), 'rueda').filter((v) => v.t === 'bombo').length, 1, 'fiesta 59: el del bombo marca el paso de la rueda');
  // El arte: SVG como texto, clases fi-…, sin estilo en línea ni NaN, cajas finitas
  const piezas = [F.ondasCampana(15, 738, 2.3), F.farolitos(7, 97, 770, 2.3), F.farolitos(1, 97, 770, 1), F.palma(120, 400, 26, 2), F.palma(800, 120, 30, 5)];
  ok(piezas.every((x) => x.caja.length === 4 && x.caja.every(Number.isFinite) && x.caja[2] > 0 && x.caja[3] > 0 && !/style=|NaN|Infinity/.test(x.svg) && (x.svg.match(/class="([^"]+)"/g) || []).every((k) => /^class="fi-[a-z0-9 -]+"$/.test(k))),
    'fiesta 59: ondas, farolitos y palmas: SVG puro con su caja, sin estilo en línea ni NaN');
  ok((F.farolitos(7, 97, 770, 2.3).svg.match(/<path/g) || []).length === 3 && (F.palma(1, 1, 10, 0).svg.match(/<path/g) || []).length === 2 && (F.ondasCampana(1, 1, 1).svg.match(/<path/g) || []).length === 2, 'fiesta 59: pocos nodos (3 trazos los farolitos, 2 cada cohete y la campana)');
  eq(F.farolitos(5, 10, 10, 1), F.farolitos(5, 10, 10, 1), 'fiesta 59: los farolitos, el mismo reparto en cada aparato (azar con semilla)');
  const fh = F.farolHito(10, 40, 100, 2);
  ok(/^<g class="v-farol-hito" aria-hidden="true">/.test(fh) && (fh.match(/<path/g) || []).length === 3 && !/style=|NaN/.test(fh), 'fiesta 59: el farol del hito, tres trazos quietos y decorativo');
  // Lo que se quiere evitar: nada que hable ni recomiende (los textos de la fiesta están en celebracion.js)
  const cel = fs.readFileSync(new URL('../app/static/celebracion.js', import.meta.url), 'utf8');
  ok(!/compra ahora|deberías|te conviene|aprovecha/i.test(cel) && cel.includes("'Hoy el libro llegó a'"), 'fiesta 59: la tarjeta de quien solo mira no tutea y nada recomienda');
}

// Campamento 49 · El pueblo se mueve 2: cada franja nueva tiene su actor en el reparto, el segundo principal solo con uno del pueblo, el
// camino de un turno a otro libre en cada paso y los actores partidos completos sin capa.
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), estilo: {}, toggleAttribute() {}, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  const lugs = [{ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 }].map((c) => P.lugaresPueblo(P.sitiosPueblo({ ...c, sol: 1 })));
  // Un año, cada cuarto de hora: lo que nombra `data-mueve` (y su predicado) está en el reparto de ese turno; el segundo principal solo
  // va con uno del pueblo y de día.
  const malos = [];
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10);
    for (let h = 0; h < 24; h += 0.25) {
      const m = C.mueve(f, h), m2 = C.mueve2(f, h);
      if (m2 && (m2 !== 'teleferico' || !['cruza', 'barre', 'gallinas', 'campana', 'palmea', 'hamaca', 'perro', 'pelota', 'mece'].includes(m) || h < 7 || h >= 16.5)) malos.push(`${f} ${h}: dos principales ${m} + ${m2}`);
      if (!['cruza', 'palmea', 'hamaca', 'mece'].includes(m)) continue; // (42) la piñata del Día del Niño, también
      const l = V.reparto(lugs[1], C.turno(f, h), { dia: f, escuela: C.escuela(f), hora: h });
      if (!l.some((v) => v.actor === m)) malos.push(`${f} ${h}: ${m} sin actor (${C.turno(f, h)})`);
    }
  }
  eq(malos.slice(0, 5), [], 'pueblo 49: en un año, la franja de cada gesto nuevo tiene su actor en la calle, y el segundo principal (solo ancho) va con uno del pueblo');
  eq([6, 6.5, 11.75, 12, 12.05, 12.25, 13.5].map((h) => C.mueve('2027-02-10', h)).concat(C.mueve('2027-02-08', 6.5), C.mueve('2027-02-13', 12.25), C.mueve('2026-12-10', 13.5)),
    ['cruza', 'cruza', 'palmea', 'campana', 'campana', 'palmea', 'hamaca', 'torogoz', 'teleferico', ''], 'pueblo 49: el panadero cruza (el lunes descansa), la tortillera palmea (el sábado, tamales), la campana a las 12 y la hamaca (en Navidad no)');
  // Los actores partidos: lo que se queda y lo que va a la capa suman la figura entera (sin capa se dibuja la de siempre).
  const tr = (t) => V.svgVecinos([{ t, x: 100, y: 100, k: 2 }]).match(/[ML]/g).length;
  eq([tr('hamacaPostes') + tr('hamacaSola') - tr('hamaca'), tr('tortilleraCuerpo') + tr('tortilleraManos') - tr('tortillera'), tr('oseznoLuzSin') + tr('estrellita') - tr('oseznoLuz')].map((x) => x <= 4), [true, true, true], 'pueblo 49: los actores partidos (hamaca, tortillera, estrellita) suman la figura entera');
  // 204: de un turno a otro, si alguien camina, cada paso de su camino está libre (ni encima de nadie ni de lo ocupado) y sin NaN.
  let caminan = 0;
  const choques = [];
  for (const lug of lugs) for (const f of ['2027-02-08', '2027-02-10', '2027-02-12', '2027-02-13', '2027-02-14']) {
    let antes = null;
    for (let h = 4.5; h < 22; h += 0.25) {
      const tu = C.turno(f, h), ahora = V.reparto(lug, tu, { dia: f, escuela: C.escuela(f), hora: h });
      if (antes && antes.t !== tu) {
        const r = V.recorrido(antes.l, ahora, lug);
        if (r) {
          caminan++;
          const otros = [...(lug.ocupado ?? []), ...ahora.filter((x) => x !== r.v).map(V.cajaVecino)];
          for (const [x, y] of r.pasos) {
            const b = V.cajaVecino({ ...r.anda, x, y, f: r.f });
            if (!Number.isFinite(x + y) || otros.some((q) => b.x0 < q.x1 - 0.35 * r.v.k && b.x1 > q.x0 + 0.35 * r.v.k && b.y0 < q.y1 - 0.35 * r.v.k && b.y1 > q.y0 + 0.35 * r.v.k)) choques.push(`${f} ${h} ${r.v.quien}`);
          }
        }
      }
      antes = { t: tu, l: ahora };
    }
  }
  ok(caminan >= 3 && !choques.length, `pueblo 49 (204): al cambiar de turno camina alguien (${caminan} veces en diez días) y cada paso está libre (${choques.join(', ')})`);
  eq(V.recorrido([], [], lugs[0]), null, 'pueblo 49 (204): sin nada dibujado antes, nadie camina (aparece directo)');
  // 275: el mapa del día en pantalla ancha suma el segundo principal y nunca pasa de dos; en el teléfono, uno.
  const mapa = (f, a) => C.mapaDelDia(f, a).map((x) => x.principales);
  eq([Math.max(...mapa('2027-02-10', false)), Math.max(...mapa('2027-02-10', true))], [1, 2], 'pueblo 49 (275): un principal en el teléfono, hasta dos en pantallas anchas');

  // ---- Campamento 47 · Los osos de la cumbre: sus poses por la hora, los gestos a saltos, el oso de nieve y el último tramo.
  eq([C.poseCumbre('2026-11-25', 23), C.poseCumbre('2026-11-25', 3), C.poseCumbre('2026-11-25', 17.75), C.poseCumbre('2027-04-10', 12), C.poseCumbre('2027-05-10', 12), C.poseCumbre('2026-11-25', 12)],
    ['duermen', 'duermen', 'espaldas', 'sol', '', ''], 'cumbre 47: duermen de 22 a 5 (24), de espaldas de 17:30 a 18:15 (184), sombrero al mediodía de marzo y abril (189)');
  eq([C.poseCumbre('2026-12-24', 23.9), C.poseCumbre('2026-12-31', 23.7), C.poseCumbre('2027-01-01', 0.3)], ['', '', ''], 'cumbre 47: las noches de fiesta (el 24 y el 31, hasta pasadas las doce) esperan despiertos');
  const gestos = [];
  for (let q = 0; q < 1440; q++) { const g = C.gestoDeLosOsos('2026-11-25', q / 60); if (g) gestos.push([q, g]); }
  ok(gestos.length === 57 && gestos.every(([q]) => q % 10 === 5 && q >= 480 && q < 1050) && new Set(gestos.map((x) => x[1])).size === 3, `cumbre 47: de 8:05 a 17:25, un gesto cada diez minutos (mira, acomoda, estira), nunca de noche (${gestos.length})`);
  let malCumbre = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) for (const tr of C.mapaDelDia(new Date(t).toISOString().slice(0, 10))) if (tr.cumbre && !C.cumbre.some((c) => c.id === tr.cumbre && c.pesa.anim === 0 && c.pesa.capas === 0)) malCumbre++;
  eq(malCumbre, 0, 'cumbre 47: el mapa del día declara la pose de la cumbre, y ninguna pone capas ni animaciones');
  const O47 = await import('../app/static/arte-osos.js');
  eq(['2026-11-30', '2026-12-01', '2026-12-08', '2026-12-16', '2026-12-24', '2027-01-06', '2027-01-07'].map(O47.etapaOsoNieve), [0, 1, 2, 3, 4, 4, 0], 'cumbre 47 (185): el oso de nieve crece en diciembre y el 7 de enero ya no está');
  const pl = ['nieve', 'paraguas', 'bandera'].map((t) => O47.plantado(t, 100, 200, 1.2, 4));
  ok(pl.every((p) => p.pts.length && p.pts.every(([x, y]) => Number.isFinite(x + y)) && !/NaN|style=/.test(p.svg)) && pl.map((p) => (p.svg.match(/<path/g) || []).length).join() === '4,2,2', 'cumbre 47: lo plantado son pocos trazos (67a: el oso de nieve, uno más: su cara), sin NaN ni estilos en línea');
  const L47 = await import('../app/static/lib.js');
  eq([5e4, 2e5, 7.6e5, 9e5, 4.6e6, 9.2e6, 1.2e7].map(L47.ultimoTramo), [false, false, true, true, false, true, false], 'cumbre 47 (188): el último tramo es cuando ya no queda etapa antes de la cima');

  // ---- Campamento 48 · «Tú» con más gestos: sus poses por la hora, lo que lleva por lo alcanzado y sus piezas dentro de su caja.
  eq([['2026-11-25', 23], ['2026-11-25', 4.9], ['2026-11-25', 5], ['2026-11-25', 17.6], ['2026-07-10', 15], ['2026-07-10', 17.6], ['2026-11-25', 15], ['2026-12-24', 23.9], ['2026-11-25', 12]].map(([f, h]) => C.poseTu(f, h)),
    ['carpa', 'carpa', '', 'espaldas', 'capote', 'espaldas capote', '', '', ''], 'tú 48: acampa de 22 a 5 (191; no la noche del 24), de espaldas de 17:30 a 18:15 (193) y con capote las tardes de la lluviosa (192)');
  let malTu = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) for (const tr of C.mapaDelDia(new Date(t).toISOString().slice(0, 10))) for (const id of tr.tu.split(' ').filter(Boolean)) if (!C.tu.some((x) => x.id === id && x.pesa.anim === 0 && x.pesa.capas === 0)) malTu++;
  eq(malTu, 0, 'tú 48: el mapa del día declara las poses de «Tú», ninguna con capas ni animaciones');
  const R48 = (lista, sats) => ({ sats, nCompras: lista.filter((c) => c.tipo !== 'venta').length, items: lista });
  const compras48 = Array.from({ length: 12 }, (_, i) => ({ tipo: 'compra', fecha: `2025-${String(i + 1).padStart(2, '0')}-10`, satsAcum: (i + 1) * 1e6 }));
  const con = L47.llevaTu(R48([...compras48, { tipo: 'venta', fecha: '2026-11-25', satsAcum: 2e6 }], 2e6), '2026-11-25'), sin = L47.llevaTu(R48(compras48.slice(0, 1), 1e6), '2026-11-25');
  eq(con, { equipo: 2, parches: 3, flor: false, tecomate: false, banderines: 0 }, 'tú 48: el equipo sale del pico (una venta no lo quita), un parche por medalla ganada, y una venta de hoy no trae el tecomate');
  eq(L47.llevaTu(R48(compras48.slice(0, 1), 1e6), '2026-01-10').flor, true, 'tú 48 (197): la flor el día que el libro cumple años');
  eq([L47.llevaTu(R48([...compras48, { tipo: 'compra', fecha: '2026-11-25', satsAcum: 13e6 }], 13e6), '2026-11-25').tecomate, L47.llevaTu(R48([...compras48, { tipo: 'compra', fecha: '2026-11-25', satsAcum: 13e6 }], 13e6), '2026-11-25', { libro: true }).tecomate], [true, false], 'tú 48 (196): el tecomate el día que se anota una compra, y solo a quien anota');
  // La regla de oro: sesenta días sin anotar y anotar ayer dan lo mismo, salvo lo alcanzado.
  const ayer = L47.llevaTu(R48([...compras48.slice(0, 1), { tipo: 'compra', fecha: '2026-11-24', satsAcum: 1.1e6 }], 1.1e6), '2026-11-25');
  eq({ ...ayer, parches: 0 }, { ...sin, parches: 0 }, 'tú 48: un día sin compra no enseña nada distinto (nada sale por una ausencia)');
  const O48 = await import('../app/static/arte-osos.js'), base48 = O48.osoTu({ k: 1 }), todo48 = O48.osoTu({ k: 1, poses: true, equipo: 2, parches: 20, flor: true, tecomate: true });
  const nodos48 = (x) => (x.match(/<(g|path|ellipse)\b/g) || []).length;
  ok(!/carpa|capote|piolet|cuerda|parches|flor|tecomate|espalda/.test(base48) && !/NaN|style=/.test(todo48) && nodos48(todo48) - nodos48(base48) <= 12, `tú 48: sin pedirlo no lleva nada nuevo (el eco); con todo, ${nodos48(todo48) - nodos48(base48)} nodos más, sin NaN ni estilos en línea`);
  ok((todo48.match(/class="oso-parches" d="([^"]+)"/)[1].match(/M/g) || []).length === O48.MAX_PARCHES && todo48.indexOf('tu-carpa') < todo48.indexOf('oso oso-tu') && todo48.includes('oso-capote tu-lluvia'), 'tú 48: como mucho ocho parches en un trazo, la carpa fuera del osito y el capote con su clase de la lluviosa');
  ok(O48.PIEZAS_TU48.flat().every(([x, y]) => Number.isFinite(x + y) && x >= O48.CAJA_TU.x0 && x <= O48.CAJA_TU.x1 && y >= O48.CAJA_TU.y0 && y <= O48.CAJA_TU.y1), 'tú 48: la carpa, el capote, el equipo, los parches, la flor y el tecomate caben en la caja de «Tú»');

  // ---- Campamento E · El precio, a su ritmo: el ánimo del valle por la semana del precio (lib.js: `animoDelValle`).
  // Una serie de cierres diarios desde el 1 de julio de 2026: `f(i)` es el precio del día i.
  const serieE = (n, f) => Array.from({ length: n }, (_, i) => [L47.sumarDias('2026-07-01', i), f(i)]);
  const diaE = (i) => L47.sumarDias('2026-07-01', i), anE = (s, i) => L47.animoDelValle(s, diaE(i)); // el ánimo del día i (con los cierres hasta i − 1)
  const plano = serieE(90, () => 60000);
  eq([anE(plano, 80), L47.animoDelValle([], diaE(80)), L47.animoDelValle(null, diaE(80)), anE(plano.slice(0, 10), 80)], ['calma', 'calma', 'calma', 'calma'], 'ánimo E: sin cambios, sin histórico o con el último cierre de hace días, la calma');
  // Un escalón en el día 60: la semana del día 60 al 66 compara con el precio de antes.
  const escalon = (x) => serieE(90, (i) => (i < 60 ? 60000 : 60000 * x));
  eq([0.86, 0.78, 1.12, 1.22].map((x) => anE(escalon(x), 61)), ['fresco', 'abrigo', 'aire', 'plaza'], 'ánimo E: semana −14 % fresco, −22 % abrigo, +12 % aire libre, +22 % plaza');
  eq([0.95, 1.05, 0.91, 1.09].map((x) => anE(escalon(x), 61)), ['calma', 'calma', 'calma', 'calma'], 'ánimo E: una semana de ±5 % o ±9 % es la calma');
  // Lejos del máximo de 30 días (−35 %) pero con la semana quieta: abrigo; y ese mismo día un rebote de +9 % en la semana: manda la semana.
  // (Un 1.5 % menos cada día: la semana, −10 %, no entra en fresco; desde el día 46 ya está 31 % bajo el máximo.) Y una caída de 40 % con un
  // rebote de +12 % en la semana, aún 33 % bajo el máximo: manda la semana.
  const lento = serieE(90, (i) => 60000 * 0.985 ** Math.max(0, i - 20)), rebote = serieE(90, (i) => (i < 30 ? 60000 : i < 45 ? 36000 : 40320));
  eq([anE(lento, 40), anE(lento, 48), anE(rebote, 46)], ['calma', 'abrigo', 'aire'], 'ánimo E: 31 % bajo el máximo de 30 días, abrigo; con una semana de subida a la vez, manda la semana');
  // El tope: una subida que no para (+2 % al día, semana ≈ +15 %) da aire libre siete días y después la calma, aunque siga subiendo.
  const sube = serieE(120, (i) => 60000 * 1.02 ** Math.max(0, i - 50));
  const vistos = Array.from({ length: 30 }, (_, k) => anE(sube, 52 + k));
  eq([vistos.filter((a) => a !== 'calma').length, vistos.slice(-10).every((a) => a === 'calma')], [7, true], `ánimo E: como mucho siete días seguidos y luego la calma, aunque la medida siga (${vistos.join(' ')})`);
  // La vuelta: entra en fresco con −14 %, se queda con −8 % (aún dentro del tercio) y sale con −4 %.
  const dentro = serieE(70, (i) => (i < 55 ? 60000 : i < 62 ? 51600 : 51600 * 1.04)); // −14 % el día 55; el 62, frente al 55 (51600), +4 %: calma
  const sigue = serieE(70, (i) => (i < 55 ? 60000 : 56400)); // el 55: −6 %: no entra
  const entra = serieE(70, (i) => (i < 55 ? 60000 : i < 58 ? 51600 : 55200)); // entra con −14 % y el 58 la semana es −8 %: sigue
  eq([anE(sigue, 57), anE(entra, 60), anE(dentro, 64)], ['calma', 'fresco', 'calma'], 'ánimo E: −8 % no entra, pero quien ya estaba en fresco se queda; con la semana de vuelta, la calma');
  // Hoy no cuenta (ni el precio vivo): el ánimo de hoy sale del cierre de ayer; y no depende de desde cuándo pidió el histórico el aparato.
  const conHoy = [...plano.slice(0, 81), [diaE(80), 30000]];
  eq([anE(conHoy, 80), anE(conHoy, 81)], ['calma', 'abrigo'], 'ánimo E: el cierre de hoy cuenta mañana, no hoy (cambia a lo sumo una vez al día)');
  const largo = [...serieE(400, (i) => 30000 + 100 * i).map(([f, p]) => [L47.sumarDias(f, -400), p]), ...escalon(0.9)];
  eq(anE(largo, 61), anE(escalon(0.9), 61), 'ánimo E: el mismo ánimo con un año más de histórico delante (cada aparato pide desde otra fecha)');
  ok(L47.animosDeSerie(sube).every((d) => L47.ANIMOS.includes(d.animo) && Number.isFinite(d.sem + d.dist)), 'ánimo E: la serie da siempre uno de los cinco estados');
  // El reparto: lo del ánimo solo en los turnos de un día cualquiera, después del de siempre (el actor no cambia), sin poses de fiesta.
  const FIESTA_E = /^(oseznoArriba|estira|oseznoLuz|abrazo|brindis|volcancito|cohete)|Saluda$/; // (44) la tarde de lluvia y los charcos son de un día cualquiera de la lluviosa: el ánimo también
  const malE = [], difiere = {};
  for (const [li, lug] of lugs.entries()) for (const dia of ['2026-10-05', '2026-10-06', '2026-10-08', '2026-10-10', '2026-10-11', '2026-12-10']) for (let h = 4.5; h < 22; h += 0.25) {
    const t = C.turno(dia, h), o = { dia, hora: h, escuela: C.escuela(dia) }, base = V.reparto(lug, t, o), clave = (l) => JSON.stringify(l.map((v) => [v.t, v.quien ?? '', Math.round(v.x), Math.round(v.y)]));
    for (const animo of ['fresco', 'abrigo', 'aire', 'plaza']) {
      const l = V.reparto(lug, t, { ...o, animo }), nuevos = l.filter((v) => v.animo);
      if (clave(l) !== clave(base)) difiere[`${li}${animo}`] = (difiere[`${li}${animo}`] ?? 0) + 1;
      if (['misa', 'mercado', 'desfile', 'posada', 'duerme'].includes(t) || (t.includes('-') && !['tp-lluvia', 'tp-charcos'].includes(t))) { if (clave(l) !== clave(base)) malE.push(`${dia} ${h} ${t} ${animo}: un turno especial cambia`); continue; }
      if (JSON.stringify(l.filter((v) => v.actor || v.ronda)) !== JSON.stringify(base.filter((v) => v.actor || v.ronda))) malE.push(`${dia} ${h} ${t} ${animo}: cambia el actor`);
      if (nuevos.some((v) => FIESTA_E.test(v.t) || v.actor || v.ronda)) malE.push(`${dia} ${h} ${t} ${animo}: una pose de fiesta o un actor nuevo`);
      if (l.filter((v) => !V.COSAS.has(v.t)).length > V.MAX_VECINOS || /NaN|style=/.test(V.svgVecinos(l))) malE.push(`${dia} ${h} ${t} ${animo}: más de ocho o un trazo roto`);
      if (new Set(l.filter((v) => v.quien).map((v) => v.quien)).size !== l.filter((v) => v.quien).length) malE.push(`${dia} ${h} ${t} ${animo}: un vecino dos veces`);
    }
  }
  eq(malE.slice(0, 5), [], 'ánimo E: solo en los turnos de un día cualquiera, con el mismo actor, sin poses de fiesta, ocho como mucho y nadie dos veces');
  ok(['fresco', 'abrigo', 'aire', 'plaza'].every((a) => (difiere[`0${a}`] ?? 0) >= 8 && (difiere[`1${a}`] ?? 0) >= 8), `ánimo E: cada estado se nota en varios ratos del día, en el teléfono y en escritorio (${JSON.stringify(difiere)})`);
  // Nada aconseja: la entrada de «Qué hay de nuevo» y la etiqueta del interruptor, sin palabras de compra o venta ni juicios.
  // (cambios.js importa la app entera: se lee su entrada como texto; desde el campamento 64 ya no es la primera)
  const fuenteE = fs.readFileSync(new URL('../app/static/cambios.js', import.meta.url), 'utf8'), primeraE = fuenteE.slice(fuenteE.indexOf("id: '2026-12-w'"), fuenteE.indexOf('\n  },', fuenteE.indexOf("id: '2026-12-w'")));
  const CAMBIOS_E = [{ id: primeraE.match(/id: '([^']+)'/)[1], items: [...primeraE.matchAll(/^ {6}'(.+)',$/gm)].map((m) => m[1]) }];
  const NO_ACONSEJA = /\b(compr\w*|vend\w*|aprovech\w*|momento|oportunidad\w*|barat\w*|car[oa]s?|baj\w*|sub\w*|ganga|rojo|verde|alarma|cuidado|deber\w*)\b/i;
  const textoE = `${CAMBIOS_E[0].items.join(' ')} El valle sigue al precio: sí El valle sigue al precio: no`;
  ok(CAMBIOS_E[0].id >= '2026-12-w' && /semana del precio/.test(CAMBIOS_E[0].items.join(' ')) && CAMBIOS_E[0].items.length >= 3 && CAMBIOS_E[0].items.length <= 6 && !NO_ACONSEJA.test(textoE.replace(/semana del precio|sigue al precio|el precio/gi, '')), `ánimo E (y las entradas que lo resumen, 42): lo que dice el campamento no aconseja (${textoE.match(NO_ACONSEJA)?.[0] ?? 'nada'})`);
}

// Campamento 46 · Luna y estrellas (179–183) y la hora exacta de los animales del 45: las reglas de cielo.js (las figuras del cielo de
// aquí por mes, el lucero de la tarde o de la mañana contra fechas publicadas, los eclipses de la tabla, las Gemínidas en la cumbre), la
// línea de COSTUMBRES de cada una, el aviso al cambiar el animal de la hora y el sitio de una figura (arte.js), puro.
{
  const almacen = {}, avisos = [];
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent: (ev) => avisos.push(ev.type) };
  ctx.window = ctx;
  almacen['libro.dia'] = '2027-02-10'; almacen['libro.hora'] = '5.5';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, A = await import('../app/static/arte.js');
  // La hora exacta de los animales (encargo del dueño, 26 nov 2026): un aviso al cambiar el animal, aunque no cambie el turno; uno solo si cambian los dos.
  const paso = ([h0, h1]) => { almacen['libro.hora'] = String(h0); C.aplicar(); avisos.length = 0; almacen['libro.hora'] = String(h1); C.aplicar(); return [avisos.filter((x) => x === 'libro:turno').length, C.turno('2027-02-10', h0) === C.turno('2027-02-10', h1)]; };
  const pasos = [[5.5, 6.2], [6.2, 6.4], [10.9, 11.1], [13.9, 14.1], [17.4, 17.6], [18.4, 18.6], [19, 19.5]].map(paso);
  eq(pasos.map((x) => x[0]), [1, 0, 1, 1, 1, 1, 0], 'luna 46 (hora exacta): «libro:turno» cuando se va el gallo (6:00), llega y se va el garrobo (11:00, 14:00), llegan y se van los zanates (17:30, 18:30); uno solo aunque cambie también el turno');
  ok(pasos[0][1] && pasos[2][1] && pasos[5][1], 'luna 46 (hora exacta): a las 6:00, a las 11:00 y a las 18:30 el turno no cambia: el aviso es del animal');
  ok(raiz.dataset.turno === 'pupusas' && C.animalDelPueblo('2027-02-10', 18.6) === '', 'luna 46: a las 18:36, el turno de las pupusas y ningún animal');
  // 180 · las figuras del cielo de aquí: Orión y las Siete Cabritas de noviembre a marzo, el Alacrán de mayo a agosto.
  eq(['2026-11-01', '2027-01-15', '2027-03-31', '2027-04-10', '2027-05-01', '2027-08-31', '2027-09-15', '2027-10-20'].map(C.figuraDelCielo), ['orion', 'orion', 'orion', '', 'alacran', 'alacran', '', ''], 'luna 46 (180): Orión y las Cabritas de noviembre a marzo, el Alacrán de mayo a agosto');
  for (const [k, pts] of Object.entries(A.FIGURAS_CIELO)) ok(pts.length >= 14 && pts.length <= 24 && pts.every(([x, y, r]) => Number.isFinite(x + y + r) && r > 0), `luna 46 (180): la figura ${k}, ${pts.length} estrellas (de las 46 de siempre)`);
  // 182 · el lucero, contra conjunciones publicadas (inferior: 24 oct 2026, 1 jun 2028; superior: 6 ene 2026, 11 ago 2027) y sus máximas elongaciones.
  eq(['2026-01-06', '2026-08-15', '2026-10-24', '2026-11-26', '2027-01-03', '2027-08-11', '2028-01-10', '2028-06-01', '2028-08-20', '2030-01-06'].map(C.lucero), ['', 'tarde', '', 'manana', 'manana', '', 'tarde', '', 'manana', ''], 'luna 46 (182): el lucero de la tarde o de la mañana según toque de verdad, nada cerca de las conjunciones');
  eq([C.luceroAhora('2026-08-15', 18), C.luceroAhora('2026-08-15', 21), C.luceroAhora('2026-11-26', 5), C.luceroAhora('2026-11-26', 18), C.luceroAhora('2026-11-26', 12)], ['tarde', '', 'manana', '', ''], 'luna 46 (182): el de la tarde, al anochecer; el de la mañana, antes del alba; de día, ninguno');
  // 183 · los eclipses totales de luna que se ven desde aquí (NASA, «Lunar Eclipses: 2021–2040»): cada fecha es de luna llena, y solo su rato.
  eq([C.eclipse('2029-06-25', 21), C.eclipse('2029-06-25', 20), C.eclipse('2029-06-25', 22.5), C.eclipse('2033-10-08', 4.5), C.eclipse('2036-08-06', 21), C.eclipse('2026-11-25', 21)], [true, false, false, true, true, false], 'luna 46 (183): la luna roja solo en los minutos de la totalidad de los eclipses de la tabla');
  ok(C.eclipses.every(([f, h0]) => C.lunaLlena(C.faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + (h0 + 6) * 3600e3)))), 'luna 46 (183): cada eclipse de la tabla cae en luna llena (la cuenta de la fase lo confirma)');
  // 181 · las Gemínidas: los de la cumbre miran arriba las noches del 13 y del 14 de diciembre (no duermen), también pasada la medianoche.
  eq([['2026-12-13', 21], ['2026-12-14', 23], ['2026-12-15', 2], ['2026-12-15', 23], ['2026-12-12', 23], ['2026-12-14', 12]].map(([f, h]) => C.poseCumbre(f, h)), ['estrellas', 'estrellas', 'estrellas', 'duermen', 'duermen', ''], 'luna 46 (181): las noches de las Gemínidas los osos de la cumbre miran el cielo');
  ok(C.cumbre[0].id === 'estrellas' && C.cumbre[0].pesa.capas === 0, 'luna 46 (181): la pose va antes que «duermen» y no pesa');
  // 179 · el conejo: las noches de luna llena (la misma regla del director: la luna de las 21:00), con su línea.
  const llenas = []; for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) { const f = new Date(t).toISOString().slice(0, 10); if (C.conejo(f, 21)) llenas.push(f); }
  ok(llenas.length >= 24 && llenas.length <= 48 && llenas.every((f) => C.conejo(f, 21) === C.conejo(new Date(Date.parse(f) + 864e5).toISOString().slice(0, 10), 3)), `luna 46 (179): el conejo en ${llenas.length} noches de 2026, la misma noche antes y después de la medianoche`);
  // Cada cosa se apaga con su línea.
  const CO = C.costumbres;
  // (Campamento 69, idea 16) Los planetas, calculados y fijados contra fechas publicadas: oposiciones (elongación de 180°: Júpiter el 10 ene
  // 2026, el 11 feb 2027 y el 12 mar 2028; Saturno el 21 sep 2025 y el 4 oct 2026; Marte el 16 ene 2025 y el 19 feb 2027) y conjunciones
  // con el Sol (0°: Saturno el 25 mar 2026, Júpiter el 29 jul 2026). Un grado de margen.
  {
    const cerca = (x, y) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y)) < 1.2;
    const opos = [['jupiter', '2026-01-10'], ['jupiter', '2027-02-11'], ['jupiter', '2028-03-12'], ['saturno', '2025-09-21'], ['saturno', '2026-10-04'], ['marte', '2025-01-16'], ['marte', '2027-02-19']];
    ok(opos.every(([p, d]) => cerca(C.elongaciones(d)[p], 180)), `69 (16): las oposiciones publicadas salen a 180° (${opos.map(([p, d]) => C.elongaciones(d)[p].toFixed(1)).join(', ')})`);
    ok(cerca(C.elongaciones('2026-03-25').saturno, 0) && cerca(C.elongaciones('2026-07-29').jupiter, 0), '69 (16): las conjunciones con el Sol salen a 0°');
    eq(JSON.stringify([C.planetas('2027-02-19'), C.planetas('2026-07-29'), C.planetas('2026-03-25')]), JSON.stringify([{ marte: 'noche', jupiter: 'noche', saturno: 'tarde' }, { marte: 'madrugada', saturno: 'madrugada' }, { jupiter: 'tarde' }]), '69 (16): quién se ve y cuándo; el que tapa el Sol, no');
    eq([C.planetasAhora('2027-02-19', 21), C.planetasAhora('2027-02-19', 23.5), C.planetasAhora('2027-02-19', 12), C.planetasAhora('2026-07-29', 21), C.planetasAhora('2026-07-29', 4)], ['marte jupiter saturno', 'marte jupiter', '', '', 'marte saturno'], '69 (16): cada uno a su hora (al anochecer hasta las 23:00, en oposición toda la noche, de madrugada desde las 3:00); de día, ninguno');
    // (18) Solsticios y equinoccios, calculados y fijados contra los publicados (en la fecha de El Salvador, UTC−6): 2025 (20 mar, 20 jun
    // —las 2:42 UTC del 21—, 22 sep, 21 dic) y 2026 (20 mar, 21 jun, 22 sep —las 0:05 UTC del 23—, 21 dic); ningún otro día del año lo es.
    const est = [['2025-03-20', 'marzo'], ['2025-06-20', 'junio'], ['2025-09-22', 'septiembre'], ['2025-12-21', 'diciembre'], ['2026-03-20', 'marzo'], ['2026-06-21', 'junio'], ['2026-09-22', 'septiembre'], ['2026-12-21', 'diciembre']];
    eq(est.map(([d]) => C.estacionDelDia(d)), est.map(([, n]) => n), '69 (18): solsticios y equinoccios de 2025 y 2026, en su día de aquí');
    let n18 = 0;
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) if (C.estacionDelDia(new Date(t).toISOString().slice(0, 10))) n18++;
    eq(n18, 4, '69 (18): cuatro días al año, ni uno más');
    ok(/solsticio de junio/.test(C.fraseDelCielo('2026-06-21')) && C.fraseDelCielo('2026-06-22') === null && !/\b(tu|tus|compra)\b/i.test(Object.values({ a: C.fraseDelCielo('2026-03-20'), b: C.fraseDelCielo('2026-12-21') }).join(' ')), '69 (18): la frase del día, sin «tú» y sin mandar nada; los demás días, nada');
    ok('planetas' in CO, '69 (16): COSTUMBRES.planetas');
    CO.planetas = false;
    eq([JSON.stringify(C.planetas('2027-02-19')), C.planetasAhora('2027-02-19', 21)], ['{}', ''], '69 (16): se apagan con una línea');
    CO.planetas = true;
  }
  for (const k of ['conejo', 'estrellas', 'geminidas', 'lucero', 'eclipse']) ok(k in CO, `luna 46: COSTUMBRES.${k}`);
  Object.assign(CO, { conejo: false, estrellas: false, geminidas: false, lucero: false, eclipse: false });
  ok(!C.conejo(llenas[0], 21) && C.figuraDelCielo('2027-01-15') === '' && C.poseCumbre('2026-12-14', 23) === 'duermen' && C.lucero('2026-11-26') === '' && !C.eclipse('2029-06-25', 21), 'luna 46: con su línea en false, nada de esto sale');
  Object.assign(CO, { conejo: true, estrellas: true, geminidas: true, lucero: true, eclipse: true });
  // El sitio de una figura (puro): con una montaña en triángulo y una caja de texto arriba, todas sus estrellas en el cielo libre.
  const W = 390, monte = (x, y) => y > 240 + Math.abs(x - 240) * 0.9, texto = (_x, y) => y < 200;
  const libre = (x, y) => x > 6 && x < W - 6 && y > 6 && !monte(x, y) && !texto(x, y) && Math.hypot(x - 330, y - 300) > 60;
  for (const [k, pts] of Object.entries(A.FIGURAS_CIELO)) {
    const sf = A.sitioFigura(pts, { libre, alto: [70, 170], paso: 6 });
    ok(sf && pts.every(([x, y]) => [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].every(([dx, dy]) => libre(sf.x + x * sf.s + dx, sf.y + y * sf.s + dy))), `luna 46 (180): ${k} cabe en el cielo libre, ni en la montaña ni bajo el texto ni junto a la luna (${JSON.stringify(sf)})`);
  }
  ok(A.sitioFigura(A.FIGURAS_CIELO.orion, { libre: () => false, alto: [70, 170] }) === null, 'luna 46 (180): sin sitio, ninguna figura (las estrellas de siempre)');
  // (179, la luna con el conejo, vive en montana.js, que no se carga aquí: lo mira el bloque «campamento 46» de test_ui.)
  ok(!/NaN/.test(A.luceroD(10, 10, 3)), 'luna 46 (182): el lucero, un destello sin NaN');
}

// Campamento 44 · Lluvia y verano (165, 166, 167 y 171): la tarde de lluvia de calendario y sus excepciones, los turnos nuevos (la lluvia y
// los charcos), la pelota que no sale con lluvia, la canícula (la llovizna, el capote y la ropa tendida), el cerco de la luna y una línea
// de COSTUMBRES para cada una. Todo quieto: ningún actor nuevo.
{
  const almacen = {}, avisos = [];
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent: (ev) => avisos.push(ev.type) };
  ctx.window = ctx;
  almacen['libro.dia'] = '2026-09-09'; almacen['libro.hora'] = '13.5';
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), L = await import('../app/static/lib.js');
  // 167 · la canícula, del 15 de julio al 15 de agosto; 165 · la tarde de lluvia, en la lluviosa salvo la canícula y las tardes de costumbre.
  eq(['2026-07-14', '2026-07-15', '2026-08-15', '2026-08-16'].map(C.canicula), [false, true, true, false], 'lluvia 44 (167): la canícula, del 15 de julio al 15 de agosto');
  eq(['2026-09-09', '2026-05-04', '2026-10-30', '2026-07-22', '2026-08-01', '2026-11-04', '2027-02-10', '2026-09-13', '2026-07-04', '2026-06-17', '2026-10-01', '2026-05-10', '2026-09-12'].map(C.llueveLaTarde),
    [true, true, true, false, false, false, false, false, false, false, false, false, true], 'lluvia 44 (165): llueve las tardes de la lluviosa; no en la canícula, la seca, el domingo de la mejenga, el sábado de atolada ni las tardes de fiesta (17 jun, 1 oct, 10 may); un sábado de septiembre sí');
  const dia = (f, hs) => hs.map((h) => C.turno(f, h));
  eq(dia('2026-09-09', [13.9, 14, 15.9, 16, 17.7, 17.75, 18.4, 18.5, 20]), ['siesta', 'tp-lluvia', 'tp-lluvia', 'tp-lluvia', 'tp-lluvia', 'tp-charcos', 'tp-charcos', 'pupusas', 'fresca'], 'lluvia 44 (165, 166): la tarde de lluvia de 14:00 a 17:45 y los charcos al escampar, hasta las 18:30');
  eq(dia('2026-07-22', [15, 16.5, 18]).concat(dia('2026-09-13', [14.5, 15.5, 17]), dia('2026-07-04', [14.5, 16.5, 18]), dia('2027-02-10', [15, 18])), ['tarde', 'vuelta', 'pupusas', 'tarde', 'tp-mejenga', 'vuelta', 'tarde', 'tp-atolada', 'pupusas', 'tarde', 'pupusas'], 'lluvia 44: en la canícula, el domingo de la mejenga, el sábado de atolada y en la seca, la tarde de siempre (y sin charcos)');
  // La pelota no sale con lluvia: la franja queda sin actor (nadie lo nombra en `data-mueve`), y donde sale, el reparto la trae.
  eq([C.mueve('2026-09-09', 15.5), C.mueve('2026-07-22', 15.5), C.mueve('2026-09-09', 14.5), C.mueve2('2026-09-09', 15.5)], ['', 'pelota', 'perro', ''], 'lluvia 44 (165): con lluvia no hay pelota (el perro cruza igual); en la canícula, la de siempre');
  const lugs = [{ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 }].flatMap((c) => [1, -1].map((sol) => P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }))));
  const malos = [];
  for (let t = Date.UTC(2026, 4, 1); t < Date.UTC(2026, 10, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10);
    for (const h of [15, 15.5, 16.25]) {
      const m = C.mueve(f, h), l = V.reparto(lugs[6], C.turno(f, h), { dia: f, escuela: C.escuela(f), hora: h, temporada: C.temporadaDelPueblo(f, h) });
      const pel = l.some((v) => v.actor === 'pelota');
      if (!C.turnoDelAnio(f, h) && ((m === 'pelota' && !pel) || (C.turno(f, h) === 'tp-lluvia' && (m === 'pelota' || pel)))) malos.push(`${f} ${h}: ${m} / ${C.turno(f, h)}`);
    }
  }
  eq(malos.slice(0, 5), [], 'lluvia 44: de mayo a octubre, a la hora de la pelota, `data-mueve` la nombra solo si el reparto la trae (con lluvia, ninguna)');
  // El reparto: la tarde de lluvia con paraguas, la hoja de huerta y los oseznos bajo el corredor (nadie en la plaza); los charcos con
  // dos oseznos saltando. En cinco tamaños y con la luz de cada lado: de dos a ocho, sin actor, sin NaN ni estilos.
  const fallos = [];
  for (const [i, lug] of lugs.entries()) {
    const lluvia = V.reparto(lug, 'tp-lluvia', { dia: '2026-09-09', escuela: true, hora: 15.5 }), ch = V.reparto(lug, 'tp-charcos', { dia: '2026-09-09', escuela: true, hora: 18 });
    const nL = lluvia.filter((v) => !V.COSAS.has(v.t)).length, nC = ch.filter((v) => !V.COSAS.has(v.t)).length;
    const plaza = new Set((lug.plaza ?? []).map((q) => `${Math.round(q[0])} ${Math.round(q[1])}`));
    if (!lluvia.some((v) => v.t === 'paraguas') || !lluvia.some((v) => v.t === 'hojaHuerta') || lluvia.some((v) => v.actor || v.t === 'pelota') || nL < 2 || nL > 8) fallos.push(`${i} lluvia: ${lluvia.map((v) => v.t)}`);
    if (lluvia.some((v) => (v.s ?? 1) < 1 && plaza.has(`${Math.round(v.x)} ${Math.round(v.y)}`)) || !lluvia.some((v) => (v.s ?? 1) < 1)) fallos.push(`${i} lluvia: oseznos fuera del corredor`);
    if (!ch.some((v) => v.t === 'charcos3') || ch.filter((v) => v.t === 'oseznoSalta').length !== 2 || nC < 2 || nC > 8) fallos.push(`${i} charcos: ${ch.map((v) => v.t)}`);
    for (const l of [lluvia, ch]) if (/NaN|style=/.test(V.svgVecinos(l)) || new Set(l.filter((v) => v.quien).map((v) => v.quien)).size !== l.filter((v) => v.quien).length) fallos.push(`${i}: trazo roto o un vecino dos veces`);
  }
  eq(fallos.slice(0, 5), [], 'lluvia 44 (165, 166): la tarde de lluvia (paraguas, hoja de huerta, oseznos bajo el corredor, sin pelota) y los charcos con dos oseznos que saltan, en cinco tamaños');
  ok(V.COSAS.has('charcos3') && V.PERRO_TURNOS.includes('tp-charcos') && !V.PERRO_TURNOS.includes('tp-lluvia'), 'lluvia 44: los charcos son una cosa del suelo; con ellos el perro se echa donde la pupusera (como en las pupusas)');
  // 167 · en la canícula la ropa tendida se queda hasta las 16:00 (como en la seca); con lluvia, se recoge a mediodía (40).
  const ropa = (f, t, h) => V.reparto(lugs[6], t, { dia: f, escuela: true, hora: h, temporada: C.temporadaDelPueblo(f, h) }).some((v) => /^tendedero/.test(v.t));
  eq([ropa('2026-07-23', 'tarde', 15), ropa('2026-09-10', 'tp-lluvia', 15), ropa('2027-02-11', 'tarde', 15)], [true, false, true], 'lluvia 44 (167): el jueves de canícula la ropa sigue tendida por la tarde; el de lluvia, no; en la seca, sí');
  // El capote de «Tú» (48) y los paraguas siguen a la tarde de lluvia: en la canícula, no.
  eq([C.poseTu('2026-09-09', 15), C.poseTu('2026-07-22', 15), C.poseTu('2026-09-13', 15)], ['capote', '', ''], 'lluvia 44 (167): el capote de «Tú» solo las tardes que llueve');
  // Lo que deja en <html> y el aviso de las 18:30 (los charcos se secan: cambia el turno).
  almacen['libro.hora'] = '15'; C.aplicar();
  ok(raiz.atributos.has('data-lluvia') && !raiz.atributos.has('data-canicula') && raiz.dataset.turno === 'tp-lluvia' && !raiz.dataset.mueve?.includes('pelota'), 'lluvia 44: un miércoles de septiembre a las 15:00, `data-lluvia`, la tarde de lluvia y sin pelota');
  avisos.length = 0; almacen['libro.hora'] = '18.4'; C.aplicar(); almacen['libro.hora'] = '18.6'; C.aplicar();
  ok(avisos.filter((x) => x === 'libro:turno').length === 2 && raiz.dataset.turno === 'pupusas', 'lluvia 44 (166): al escampar llegan los charcos y a las 18:30 se van (un aviso cada vez)');
  almacen['libro.dia'] = '2026-07-22'; almacen['libro.hora'] = '15'; C.aplicar();
  ok(!raiz.atributos.has('data-lluvia') && raiz.atributos.has('data-canicula') && raiz.dataset.turno === 'tarde', 'lluvia 44 (167): en la canícula, `data-canicula` y la tarde de siempre');
  // 171 · el cerco de la luna: las noches de la lluviosa (no en la canícula) con la luna al 75 % o más; nunca en un eclipse.
  const cercos = [];
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) { const f = new Date(t).toISOString().slice(0, 10); if (C.cerco(f, 21)) cercos.push(f); }
  const luz = (f) => (1 - Math.cos(2 * Math.PI * C.faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + 27 * 3600e3)))) / 2;
  ok(cercos.length >= 30 && cercos.length <= 60 && cercos.every((f) => C.epoca(f) === 'lluviosa' && !C.canicula(f) && luz(f) >= 0.75), `lluvia 44 (171): el cerco ${cercos.length} noches de 2026, todas de la lluviosa (fuera de la canícula) con la luna crecida`);
  ok(cercos.every((f) => C.cerco(new Date(Date.parse(f) + 864e5).toISOString().slice(0, 10), 2)) && !C.cerco(cercos[0], 12) && !C.cerco(cercos[0], 18.5), 'lluvia 44 (171): la misma noche pasada la medianoche; de día y antes de las 19:00, no');
  eq([C.cerco('2029-06-25', 21), C.cerco('2029-06-25', 20)], [false, true], 'lluvia 44 (171): en la totalidad del eclipse, la luna roja y sin cerco; antes, con él');
  // La línea de hoy, el primer día de la canícula (sin «tú» y sin mandar nada); la frase de la montaña con lluvia y con charcos.
  ok(C.fraseDelFoco('2026-07-15')?.includes('canícula') && !C.fraseDelFoco('2026-07-16')?.includes('canícula'), 'lluvia 44 (167): la línea de hoy avisa el primer día de la canícula, solo ese');
  ok(['tp-lluvia', 'tp-charcos'].every((t) => L.FRASE_TURNO[t] && !/\btu\b|\btú\b/i.test(L.FRASE_TURNO[t])), 'lluvia 44: la descripción de la montaña cuenta la lluvia y los charcos, sin tutear');
  // Nada se mueve distinto: el mapa del día de una tarde de lluvia no pesa más que el de una tarde de la seca.
  const pesa = (f) => Math.max(...C.mapaDelDia(f).filter((x) => x.desde >= 14 && x.desde < 18.5).map((x) => x.capas));
  ok(pesa('2026-09-09') <= pesa('2027-02-10'), 'lluvia 44: una tarde de lluvia no suma capas ni animaciones (todo quieto)');
  // Cada cosa se apaga con su línea: con `false`, la tarde de siempre.
  const CO = C.costumbres;
  for (const k of ['aguacero', 'charcos', 'canicula', 'cerco']) ok(k in CO, `lluvia 44: COSTUMBRES.${k}`);
  Object.assign(CO, { aguacero: false });
  eq([C.turno('2026-09-09', 15), C.turno('2026-09-09', 18), C.mueve('2026-09-09', 15.5)], ['tarde', 'pupusas', 'pelota'], 'lluvia 44: sin `aguacero`, la tarde de siempre y la pelota (y sin charcos)');
  Object.assign(CO, { aguacero: true, charcos: false });
  eq([C.turno('2026-09-09', 15), C.turno('2026-09-09', 18)], ['tp-lluvia', 'pupusas'], 'lluvia 44: sin `charcos`, al escampar las pupusas de siempre');
  Object.assign(CO, { charcos: true, canicula: false });
  ok(C.llueveLaTarde('2026-07-22') && C.turno('2026-07-22', 15) === 'tp-lluvia' && C.poseTu('2026-07-22', 15) === 'capote' && C.fraseDelFoco('2026-07-15') === null, 'lluvia 44: sin `canicula`, julio y agosto llueven como antes');
  Object.assign(CO, { aguacero: false });
  let distinta = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 864e5) { const f = new Date(t).toISOString().slice(0, 10); if (C.llueveLaTarde(f) !== (C.epoca(f) === 'lluviosa')) distinta++; }
  ok(distinta === 0 && C.poseTu('2026-09-13', 15) === 'capote' && C.poseTu('2026-07-04', 15) === 'capote', `lluvia 44: sin \`aguacero\` ni \`canicula\`, llueve toda la lluviosa como antes (también el domingo de la mejenga y el sábado de atolada: el capote) (${distinta})`);
  Object.assign(CO, { aguacero: true, canicula: true, cerco: false });
  ok(cercos.every((f) => !C.cerco(f, 21)), 'lluvia 44: sin `cerco`, el halo de siempre');
  Object.assign(CO, { cerco: true });
}

// Campamento 53C · Historias de varios días (239–244, 247 y 248): el motor (un calendario de capítulos por fecha, una historia a la vez,
// nunca en semana de fiesta y con cinco días tranquilos entre una y otra), cada historia con su línea de COSTUMBRES, la plaza que se
// ocupa (sin mejenga, pelota ni hamaca ese rato), el osezno de las tardes, lo que cada año deja (con su tope) y el reparto de cada
// capítulo en cada turno y tamaño. Todo sale de la fecha.
{
  const almacen = {}, raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object, Event: class { constructor(t) { this.type = t; } }, dispatchEvent() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), L = await import('../app/static/lib.js');
  const mas = (f, k) => new Date(Date.parse(`${f}T12:00:00Z`) + k * 864e5).toISOString().slice(0, 10);
  // La fiesta, con las piezas de siempre (no con la regla del motor): la Navidad entera, Semana Santa de Ramos a Pascua y cada fecha fija.
  const fiesta = (f) => C.navidad(f) || Boolean(C.festivo(f)) || Boolean(C.fiestaDelAnio(f)) || ['09-15', '05-03'].includes(f.slice(5)) || (f >= mas(L.pascua(Number(f.slice(0, 4))), -7) && f <= L.pascua(Number(f.slice(0, 4))));
  const cuantas = { circo: 1, casa: 1, osezno: 1, ramada: 2, globo: 2, mural: 1 };
  const malas = [];
  for (let a = 2027; a <= 2100; a++) {
    const cal = C.calendarioHistorias(a), dias = cal.flatMap((x) => x.dias);
    for (const [id, k] of Object.entries(cuantas)) if (cal.filter((x) => x.id === id).length !== k) malas.push(`${a}: ${id} sale ${cal.filter((x) => x.id === id).length} veces`);
    if (new Set(dias).size !== dias.length) malas.push(`${a}: dos historias el mismo día`);
    for (const f of dias) if ([-1, 0, 1].some((k) => fiesta(mas(f, k)))) malas.push(`${f}: historia en semana de fiesta`);
    for (let i = 1; i < cal.length; i++) if (cal[i].desde <= mas(cal[i - 1].hasta, 5)) malas.push(`${cal[i].desde}: menos de cinco días tranquilos`);
    for (const x of cal) { if (x.dias.some((f, i) => f !== mas(x.desde, i)) || x.dias.length !== C.historias.find((h) => h.id === x.id).caps.length) malas.push(`${x.desde}: capítulos sin seguir`); }
    for (const x of cal.filter((c) => c.id === 'ramada')) if (C.turno(x.dias[2], 16.5) !== 'tp-atolada' || new Date(`${x.dias[2]}T12:00:00Z`).getUTCDay() !== 6) malas.push(`${x.desde}: la ramada sin su sábado de atolada`);
  }
  eq(malas.slice(0, 5), [], 'historias 239: de 2027 a 2100, cada año salen todas (ocho), nunca dos el mismo día, ninguna en semana de fiesta, con cinco días tranquilos entre una y otra, y la ramada con su sábado de atolada');
  eq([C.calendarioHistorias(2026).length, C.historiaDelDia('2026-07-09'), C.historiaDelDia('2027-01-07'), C.historiaDelDia('2027-01-08')?.cap, C.historiaDelDia('2027-01-12')?.cap, C.historiaDelDia('2027-01-13')],
    [0, null, null, 'lona', 'aserrin', null], 'historias 239: empiezan en 2027 (las fechas ya vividas no cambian); el circo del 8 al 12 de enero');
  // Cada día del año, a lo sumo una; todo sale de la fecha (lo mismo en cada llamada, a cualquier hora, sin guardar nada).
  const antes = JSON.stringify(almacen);
  let dobles = 0, total = 0;
  for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2029, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10), x = C.historiaDelDia(f);
    if (x) total++;
    if (JSON.stringify(x) !== JSON.stringify(C.historiaDelDia(f)) || C.calendarioHistorias(Number(f.slice(0, 4))).filter((c) => f >= c.desde && f <= c.hasta).length > 1) dobles++;
  }
  ok(dobles === 0 && total >= 2 * 28 && total <= 2 * 32 && JSON.stringify(almacen) === antes, `historias 239: en dos años, a lo sumo una historia por día, igual en cada llamada y sin tocar el aparato (${total} días)`);
  // El foco (de 6:00 a 20:00 del día de su capítulo) y su frase, el primer día y solo ese, sin «tú» ni verbos de mandar.
  const mandar = /\b(tu|tus|tú|te|compra|compre|comprar|abre|mira|mire|ven|entra|no te pierdas|aprovecha)\b/i;
  const primeros = C.calendarioHistorias(2027).map((x) => x.desde);
  ok(primeros.every((f) => C.foco(f, 10).id === 'historia' && C.foco(f, 5).id !== 'historia' && /\.$/.test(C.fraseDelFoco(f)) && !mandar.test(C.fraseDelFoco(f)) && C.fraseDelFoco(f).length < 110 && C.fraseDelFoco(mas(f, 1)) === null),
    `historias 239: el foco del capítulo de día y la línea de hoy solo el primer día (${primeros.map(C.fraseDelFoco).join(' | ')})`);
  // La plaza ocupada (la carpa, la ramada): ni mejenga, ni charcos, ni cuentos; la pelota y la hamaca no salen (su franja queda quieta).
  eq([C.turno('2027-07-11', 15.5), C.turno('2027-01-10', 13.5), C.mueve('2027-01-10', 13.5), C.mueve('2027-01-10', 15.5), C.mueve('2027-07-11', 15.5), C.mueve('2027-07-11', 8.5), C.mueve('2027-06-06', 15.5), C.plazaOcupada('2027-01-12', 9), C.plazaOcupada('2027-01-12', 12)],
    ['tarde', 'siesta', '', '', '', 'gallinas', 'pelota', true, false], 'historias: con la ramada el domingo no hay mejenga; con la carpa, ni hamaca ni pelota (las gallinas siguen); el día del globo, la pelota de siempre; el aserrín se barre a las 11:30');
  eq([C.historiaAhora('2027-01-10', 17.5).cap, C.historiaAhora('2027-01-10', 18).cap, C.historiaAhora('2027-01-10', 20).cap], ['carpa', 'funcion', 'carpa'], 'historias 244: la función del circo, de 17:45 a 20:00');
  ok(['2027-01-09', '2027-07-08'].every((f) => !C.animalDelPueblo(f, 23)) && C.animalDelPueblo('2027-01-09', 5.5) === 'gallo', 'historias: con la carpa o la ramada en la plaza, el tecolote no baja a la rama (el gallo, sí)');
  // El osezno de las tardes (241): desde que nace hasta fin de año, una tarde de cada tres, nunca en otra historia; antes, nunca.
  const nace = C.calendarioHistorias(2027).find((x) => x.id === 'osezno');
  let tardes = 0, mal = 0;
  for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 864e5) {
    const f = new Date(t).toISOString().slice(0, 10);
    if (C.conElOsezno(f, 15)) { tardes++; if (f <= nace.hasta || C.historiaDelDia(f)) mal++; }
    if (C.conElOsezno(f, 10) || C.conElOsezno(f, 18)) mal++;
  }
  ok(mal === 0 && tardes > 60 && tardes < 140, `historias 241: el osezno en brazos, algunas tardes desde que nace (${tardes} en 2027)`);
  // Lo que cada año deja (243, 247 y 248): la casa repintada se queda; el mural, desde su primer octubre; la obra, sus tres días.
  const ob = (f) => C.obrasDelPueblo(f);
  eq([ob('2027-01-20').casas.length, ob('2027-02-01').obra?.cap, ob('2027-02-02').obra?.cap, ob('2027-02-02').casas.length, ob('2027-02-03').casas.length, ob('2027-10-17').mural, ob('2027-10-19').mural, ob('2027-10-22').mural, ob('2028-05-01').mural, ob('2028-05-01').casas.length, ob('2030-05-01').casas.length],
    [0, 'escalera', 'media', 0, 1, null, 1, 3, 3, 2, 4], 'historias 248: la casa cambia de color el tercer día y se queda, el mural crece en su semana y se queda hasta el octubre siguiente');
  // El tope de lo que cada año deja: en seis tamaños y con la luz de cada lado, de 2027 a 2045, nunca más de 12 trazos que el pueblo de siempre.
  const sitios = [{ W: 320, H: 640, forma: 'tel', by: 520, bx: 50, pts: [[50, 520], [190, 470], [100, 410], [200, 290]], lago: { cx: 262, cy: 600, rx: 50, ry: 10 }, techo: 240 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 }].flatMap((c) => [1, -1].map((sol) => P.sitiosPueblo({ ...c, sol })));
  const trazos = (svg) => (svg.match(/<path /g) ?? []).length;
  let peor = -99, roto = 0;
  for (const sit of sitios) {
    const base = trazos(P.pueblo(sit, {}));
    for (let a = 2027; a <= 2045; a++) for (const md of ['02-02', '05-01', '10-19', '12-31']) {
      const svg = P.pueblo(sit, { obras: ob(`${a}-${md}`) });
      peor = Math.max(peor, trazos(svg) - base);
      if (/NaN|style=/.test(svg)) roto++;
    }
  }
  ok(peor <= C.pesoObras.tope && roto === 0, `historias 248: lo que cada año deja pesa como mucho ${C.pesoObras.tope} trazos más que el pueblo de siempre (el peor: ${peor}), sin NaN ni estilos`);
  // El reparto de cada capítulo, en cada turno de su día (cada cuarto de hora), en cinco tamaños y con la luz de cada lado: su pieza está,
  // de una a ocho figuras, nadie dentro de lo que levanta la historia, sin pelota con la plaza ocupada, sin NaN; el osezno nunca en la entrada.
  const lugs = sitios.slice(2).map((s) => P.lugaresPueblo(s));
  const pieza = { lona: 'lona', carpa: 'carpa', funcion: 'carpa', aserrin: 'aserrin', horcones: 'ramadaHorcones', techo: 'ramada', atolada: 'ramadaFiesta', solos: 'ramadaHorcones', panales: 'panales', visita: 'panales', arbol: 'globoSuelto', brazos: 'bebe' };
  const fallos = [];
  for (const x of C.calendarioHistorias(2027)) for (const f of x.dias) for (let q = 0; q < 96; q += 1) {
    const h = q / 4, t = C.turno(f, h), H = C.historiaAhora(f, h);
    if (!H) continue;
    for (const [i, lug] of lugs.entries()) {
      const op = { dia: f, escuela: C.escuela(f), hora: h, temporada: C.temporadaDelPueblo(f, h), animal: C.animalDelPueblo(f, h), historia: H, obra: C.obrasDelPueblo(f).obra };
      const l = V.reparto(lug, t, op), est = l.filter((v) => V.ESTRUCTURAS.has(v.t)).map((v) => V.cajaVecino(v)), nf = l.filter((v) => !V.COSAS.has(v.t)).length;
      if (/NaN|style=/.test(V.svgVecinos(l))) fallos.push(`${f} ${h} ${i}: trazo roto`);
      if (l.some((v) => !V.ESTRUCTURAS.has(v.t) && !v.libre && est.some((c) => { const b = V.cajaVecino(v); return b.x0 < c.x1 && b.x1 > c.x0 && b.y0 < c.y1 && b.y1 > c.y0; }))) fallos.push(`${f} ${h} ${i}: alguien dentro`);
      if (!['duerme', 'alba'].includes(t) && (nf < 1 || nf > 8)) fallos.push(`${f} ${h} ${i}: ${nf} figuras`);
      const k = pieza[H.cap];
      if (k && (k !== 'bebe' || !['duerme', 'alba', 'fresca'].includes(t)) && !l.some((v) => v.t === k)) fallos.push(`${f} ${h} ${i} ${t}: falta ${k}`);
      if (C.plazaOcupada(f, h) && l.some((v) => v.t === 'pelota' || v.actor === 'pelota' || v.actor === 'hamaca')) fallos.push(`${f} ${h} ${i}: la plaza ocupada con pelota o hamaca`);
      if (H.id === 'osezno' && V.reparto(lug, t, { ...op, entrada: true }).some((v) => ['panales', 'bebe'].includes(v.t))) fallos.push(`${f} ${h} ${i}: el osezno en la entrada`);
    }
  }
  eq(fallos.slice(0, 5), [], 'historias 240–247: cada capítulo en cada turno de su día, en cinco tamaños y con la luz de cada lado (su pieza, de una a ocho figuras, nadie dentro, sin pelota con la plaza ocupada, nunca en la entrada)');
  // Las piezas nuevas: sin sombra de pie las cosas, la carpa y el de los globos caben bajo el sendero (se encogen si hace falta).
  ok(['ramada', 'ramadaFiesta', 'ramadaHorcones', 'carpa', 'lona', 'panales', 'palmas', 'aserrin', 'globoSuelto'].every((t) => V.COSAS.has(t)) && ['globero', 'oseznoGlobo', 'bebe', 'zancos', 'malabar'].every((t) => V.PERSONAJES.includes(t) && !V.COSAS.has(t)), 'historias: lo que levanta una historia es una cosa (no cuenta entre los ocho); los personajes nuevos, vecinos');
  const tel = lugs[0], carpa = V.reparto(tel, 'tarde', { dia: '2027-01-10', escuela: false, hora: 15, historia: C.historiaAhora('2027-01-10', 15) }).find((v) => v.t === 'carpa');
  ok(carpa && V.cajaVecino(carpa).y0 >= tel.techoPlaza - 0.01, 'historias 244: la carpa no sube más de lo que deja el sendero encima de la plaza');
  // Cada historia se apaga con su línea: esos días vuelven a ser los de siempre y el calendario de las demás no se mueve.
  const CO = C.costumbres, cal0 = JSON.stringify(C.calendarioHistorias(2027));
  for (const [k, f] of [['circo', '2027-01-10'], ['casaPintada', '2027-02-02'], ['osezno', '2027-03-09'], ['ramada', '2027-07-09'], ['globo', '2027-06-07'], ['mural', '2027-10-19']]) {
    ok(k in CO && C.historiaDelDia(f), `historias: COSTUMBRES.${k}`);
    CO[k] = false;
    ok(C.historiaDelDia(f) === null && C.foco(f, 10).id !== 'historia' && C.fraseDelFoco(C.calendarioHistorias(2027).find((x) => x.dias.includes(f)).desde) === null && JSON.stringify(C.calendarioHistorias(2027)) === cal0, `historias: con \`${k}\` en false, ese día es el de siempre (sin foco ni frase) y las demás no se mueven`);
    CO[k] = true;
  }
  CO.atolada = false;
  ok(C.historiaDelDia('2027-07-09') === null && C.turno('2027-07-10', 16.5) !== 'tp-atolada', 'historias 240: sin la atolada no hay ramada');
  CO.atolada = true; CO.obras = false;
  ok(ob('2028-05-01').casas.length === 0 && ob('2028-05-01').mural === null && ob('2028-02-09').casas.length === 1 && ob('2028-10-15').mural === null && ob('2028-10-17').mural === 1, 'historias 248: sin `obras`, lo de cada año no se queda (solo la obra de esos días)');
  CO.obras = true;
}

// Campamento 54 · La memoria del día (249, 250, 252, 254 y 255): lo que pasó deja rastro y sustituye a algo (no se suma). Todo sale de
// la fecha y la hora (sin tocar el aparato), cada rastro con su línea de COSTUMBRES, todo quieto y en los trazos de los vecinos.
{
  const almacen = {}, raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, CO = C.costumbres, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  const M = (f, hs) => hs.map((h) => C.memoriaDelDia(f, h));
  // 249 · lo que quedó de ayer: la mañana después de la piñata, de 5:00 a 9:00; desde las 7:00, alguien barre.
  eq(M('2026-10-02', [4.9, 5, 6.9, 7, 8.9, 9]).map((m) => m.rastro + (m.barre ? '+' : '')), ['', 'confeti', 'confeti', 'confeti+', 'confeti+', ''], 'memoria 249: los papelitos de la piñata el 2 de octubre de 5:00 a 9:00 (desde las 7:00, alguien barre)');
  ok(['2026-10-01', '2026-10-03', '2026-08-07', '2026-09-16', '2027-01-02'].every((f) => M(f, [5.5, 7.5]).every((m) => !m.rastro)) && C.rastros.length === 1, 'memoria 249: solo la piñata tiene rastro dibujado (los demás esperan su arte)');
  CO.nino = false; const sinNino = C.memoriaDelDia('2026-10-02', 7.5).rastro; CO.nino = true;
  CO.rastro = false; const sinRastro = C.memoriaDelDia('2026-10-02', 7.5).rastro; CO.rastro = true;
  ok(sinNino === '' && sinRastro === '', 'memoria 249: sin la piñata no hay papelitos; con `rastro` en false, tampoco');
  // 250 · los charcos que se secan (sustituye a la 166): tres al escampar, dos a las 18:30, uno a las 19:30, ninguno a las 21:00; junio y
  // septiembre, una hora más. Sin lluvia, ninguno; con la plaza ocupada, ninguno.
  eq([17.7, 17.8, 18.4, 18.5, 19.4, 19.5, 20.9, 21].map((h) => C.charcosAhora('2026-07-10', h)), [0, 3, 3, 2, 2, 1, 1, 0], 'memoria 250: los charcos se secan (3, 2, 1, ninguno a las 21:00)');
  eq([18.5, 19.4, 19.5, 20.4, 20.5, 21.9, 22].map((h) => C.charcosAhora('2026-09-09', h)), [3, 3, 2, 2, 1, 1, 0], 'memoria 250: en septiembre (llueve fuerte), una hora más');
  let charcoMal = 0;
  for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2028, 0, 1); ms += 864e5) {
    const f = new Date(ms).toISOString().slice(0, 10);
    for (const h of [18, 19, 20, 21.5]) if (C.charcosAhora(f, h) && (!C.charcos(f) || C.plazaOcupada(f, h) || !C.llueveLaTarde(f))) charcoMal++;
  }
  ok(charcoMal === 0, 'memoria 250: charcos solo si llovió esa tarde (la regla del 44: lluviosa, sin canícula ni tarde de costumbre) y nunca con la plaza ocupada');
  CO.secan = false;
  ok([17.8, 18.6, 19.6, 20.6].every((h) => C.charcosAhora('2026-09-09', h) === 0) && C.turno('2026-09-09', 17.8) === 'tp-charcos' && C.turno('2026-09-09', 18.6) === 'pupusas', 'memoria 250: con `secan` en false, como en el 44 (solo los del turno de los charcos, de 17:45 a 18:30)');
  CO.secan = true;
  // 252 · la mesa de Nochebuena, vacía, de la 1:00 a las 7:00 del 25.
  eq(M('2026-12-25', [0.9, 1, 6.9, 7]).map((m) => m.mesa).concat(C.memoriaDelDia('2026-12-26', 3).mesa, C.memoriaDelDia('2027-01-01', 3).mesa), [false, true, true, false, false, false], 'memoria 252: la mesa de Nochebuena se queda, vacía, de la 1:00 a las 7:00 del 25');
  // 254 · la pelota olvidada: de 17:45 (antes, la de la vuelta ya está, quieta) a las 7:00, si esa tarde se jugó (no con lluvia, no en
  // Navidad, no con la plaza ocupada).
  const pel = (f, h) => C.memoriaDelDia(f, h).pelota;
  eq([pel('2027-02-10', 16.6), pel('2027-02-10', 17.75), pel('2027-02-10', 23), pel('2027-02-11', 6.9), pel('2027-02-11', 7), pel('2026-09-10', 3), pel('2026-12-10', 21), pel('2027-01-10', 21), pel('2027-02-14', 21)],
    [false, true, true, true, false, false, false, false, true], 'memoria 254: la pelota se queda de 17:45 a 7:00 si esa tarde se jugó (no tras la lluvia, ni en Navidad, ni con la carpa; sí tras la mejenga)');
  // 255 · el chucho: de 22:00 a 6:00, junto al puesto o en el corredor de la abuela (por sorteo de la noche); tras el circo, junto al
  // aserrín; en Navidad, en su sitio de siempre.
  const ch = (f, h) => C.chucho(f, h);
  eq([ch('2027-02-10', 21.9), ch('2027-01-12', 3), ch('2027-01-12', 6), ch('2026-12-20', 23), ch('2027-01-03', 2)], ['', 'aserrin', '', '', ''], 'memoria 255: tras el circo, junto al aserrín; a las 6:00 se levanta; en Navidad, nada');
  const vistos = {};
  for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2028, 0, 1); ms += 864e5) { const f = new Date(ms).toISOString().slice(0, 10); for (const h of [22.5, 3]) { const x = ch(f, h); vistos[x] = (vistos[x] ?? 0) + 1; } }
  ok(vistos.puesto > 150 && vistos.abuela > 150 && Object.keys(vistos).every((k) => ['', 'puesto', 'abuela', 'aserrin'].includes(k)), `memoria 255: unas noches junto al puesto y otras con la abuela (${JSON.stringify(vistos)})`);
  // Cada línea apagada: ese rato es el de siempre.
  for (const [k, f, h, campo] of [['mesaVacia', '2026-12-25', 3, 'mesa'], ['pelotaOlvidada', '2027-02-10', 23, 'pelota'], ['chucho', '2027-02-10', 23, 'perro']]) {
    ok(k in CO && C.memoriaDelDia(f, h)[campo], `memoria: COSTUMBRES.${k}`);
    CO[k] = false; ok(!C.memoriaDelDia(f, h)[campo], `memoria: con \`${k}\` en false, ese rato es el de siempre`); CO[k] = true;
  }
  // El reparto con la memoria, un año entero, en tres tamaños (teléfono, acostado y escritorio) y con la luz de cada lado: sin NaN, ocho figuras como mucho, un perro
  // como mucho (y uno de madrugada con la plaza libre), lo que se queda nunca debajo de nadie; y con todas las líneas apagadas, el
  // reparto de siempre. Todo sin tocar el aparato.
  const sitios = [{ W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 }].flatMap((c) => [1, -1].map((sol) => P.lugaresPueblo(P.sitiosPueblo({ ...c, sol }))));
  const op = (f, h) => ({ dia: f, escuela: C.escuela(f), hora: h, temporada: C.temporadaDelPueblo(f, h), animal: C.animalDelPueblo(f, h), historia: C.historiaAhora(f, h), obra: C.obrasDelPueblo(f).obra, memoria: C.memoriaDelDia(f, h) });
  const antes = JSON.stringify(almacen), malos = [];
  let conMemoria = 0, extraMax = 0, extraOct = 0, perroSitio = 0, perroOtro = 0;
  const HORAS = [0.5, 3, 5.5, 6.5, 7.5, 8.5, 18, 19, 19.75, 20.25, 21, 21.5, 22.5];
  for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2028, 0, 1); ms += 864e5) {
    const f = new Date(ms).toISOString().slice(0, 10);
    for (const h of HORAS) {
      const t = C.turno(f, h), o = op(f, h);
      for (const [i, lug] of sitios.entries()) {
        const r = V.reparto(lug, t, o), perros = r.filter((v) => v.t === 'perroEchado').length;
        if (r.some((v) => v.memoria)) conMemoria++;
        if (/NaN|style=/.test(V.svgVecinos(r))) malos.push(`${f} ${h} ${i}: trazo roto`);
        if (r.filter((v) => !V.COSAS.has(v.t)).length > 8) malos.push(`${f} ${h} ${i}: más de ocho`);
        if (perros > 1 || (o.memoria.perro && t === 'duerme' && !C.plazaOcupada(f, h) && perros !== 1)) malos.push(`${f} ${h} ${i}: ${perros} perros`);
        // De madrugada (el turno «duerme»), el perro está de verdad donde hubo comida o cariño: a unos pasos del puesto o del corredor de la abuela.
        if (t === 'duerme' && ['puesto', 'abuela'].includes(o.memoria.perro)) {
          const pe = r.find((v) => v.t === 'perroEchado'), q = o.memoria.perro === 'abuela' ? lug.corredor[0] : lug.calle[0];
          if (pe && Math.abs(pe.x - q[0]) < 10 * q[2] && Math.abs(pe.y - q[1]) < 2 * q[2]) perroSitio++; else perroOtro++;
        }
        for (const v of r.filter((x) => x.memoria && ['pelota', 'perroEchado', 'charcos1', 'charcos2', 'charcos3'].includes(x.t))) {
          const b = V.cajaVecino(v), mm = 0.35 * v.k;
          if (r.some((w) => w !== v && !V.COSAS.has(w.t) && (() => { const c = V.cajaVecino(w); return b.x0 < c.x1 - mm && b.x1 > c.x0 + mm && b.y0 < c.y1 - mm && b.y1 > c.y0 + mm; })())) malos.push(`${f} ${h} ${i} ${t}: ${v.t} debajo de alguien`);
        }
      }
    }
    // Lo que se repinta de más con la página abierta (un cambio de memoria fuera de un cambio de turno o de animal), cada cuarto de hora
    // (todos los cambios de la memoria caen en un cuarto de hora).
    let extra = 0, prev = null;
    for (let q = 0; q < 96; q++) { const h = q / 4, k = `${C.turno(f, h)}#${C.animalDelPueblo(f, h)}`, m = C.claveMemoria(f, h); if (prev && prev.k === k && prev.m !== m) extra++; prev = { k, m }; }
    if (f.slice(5) === '10-02') extraOct = extra; else extraMax = Math.max(extraMax, extra);
  }
  eq(malos.slice(0, 5), [], `memoria: un año entero en seis escenas (${conMemoria} con memoria): sin NaN, ocho como mucho, un perro (y de madrugada siempre uno), y lo que se queda nunca debajo de nadie`);
  const otraVez = JSON.stringify(C.memoriaDelDia('2027-02-10', 23));
  ok(JSON.stringify(almacen) === antes && otraVez === '{"rastro":"","barre":false,"charcos":0,"mesa":false,"pelota":true,"perro":"' + C.chucho('2027-02-10', 23) + '"}', 'memoria: todo sale de la fecha y la hora, sin tocar el aparato');
  ok(perroSitio > 600 && perroOtro <= perroSitio / 50, `memoria 255: de madrugada el perro duerme junto al puesto o en el corredor de la abuela (${perroSitio} veces; en otro sitio, ${perroOtro}: no cabía)`);
  ok(extraMax <= 2 && extraOct <= 3, `memoria: fuera de un cambio de turno o de animal, los vecinos se rehacen como mucho dos veces al día (${extraMax}; el 2 de octubre, ${extraOct})`);
  // Con todas las líneas de la memoria apagadas, el reparto es el de siempre (como sin memoria).
  const LINEAS = ['rastro', 'secan', 'mesaVacia', 'pelotaOlvidada', 'chucho'];
  for (const k of LINEAS) CO[k] = false;
  let distintos = 0;
  for (const [f, hs] of [['2026-10-02', [5.5, 7.5]], ['2026-09-09', [18, 19, 21]], ['2026-12-25', [3]], ['2027-02-10', [21, 23]], ['2027-02-11', [3, 5.5]], ['2027-01-12', [3]]]) {
    for (const h of hs) for (const lug of sitios) { const t = C.turno(f, h), o = op(f, h); if (JSON.stringify(V.reparto(lug, t, o)) !== JSON.stringify(V.reparto(lug, t, { ...o, memoria: null }))) distintos++; }
  }
  for (const k of LINEAS) CO[k] = true;
  ok(distintos === 0, `memoria: con sus cinco líneas en false, el reparto es el de siempre (${distintos} distintos)`);
  ok(['confeti', 'charcos2', 'charcos1'].every((x) => V.COSAS.has(x) && V.PERSONAJES.includes(x)), 'memoria: los papelitos y los charcos son cosas (no cuentan entre los ocho)');
}

// Campamento 55 · Encuentros raros y visitas de fuera (256–265; la 266 no se hace): el calendario de las visitas (una al día como mucho,
// nunca en semana de fiesta ni un día de historia, desde 2027), sus horas, sus líneas de COSTUMBRES (todas encendidas, también el fotógrafo y el cine),
// los raros de la madrugada en el sitio del tecolote, la víspera y el rastro (256) y el reparto de cada visita en siete tamaños.
{
  const almacen = {}, raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, CO = C.costumbres, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js'), L = await import('../app/static/lib.js');
  const sem = (f) => new Date(`${f}T12:00:00Z`).getUTCDay(), mas = (f, k) => new Date(Date.parse(`${f}T12:00:00Z`) + k * 864e5).toISOString().slice(0, 10);
  const ID = ['telescopio', 'aguacero', 'boda', 'globos', 'fotografo', 'cine', 'viajero', 'paletero'];
  ok(C.visitas.map((v) => v.id).join() === ID.join() && C.visitas.every((v) => v.linea in CO && ['dia', 'semana', 'mes', 'anio', 'anios'].includes(v.rareza)), 'visitas 55: una línea por visita, cada una con su costumbre y su peldaño');
  // 256 · toda visita tiene víspera, día y rastro, con objetos (su dibujo) o con lo que falta dibujar (65): nunca un cartel con letras.
  ok(C.visitas.every((v) => ['vispera', 'dia', 'rastro'].every((a) => v.actos[a] && (v.actos[a].cosa ? V.PERSONAJES.includes(v.actos[a].cosa) : typeof v.actos[a].falta === 'string'))), 'visitas 256: cada visita declara su víspera, su día y su rastro: un dibujo que existe o lo que falta (65)');
  // El calendario de 2027 a 2100: una visita al día como mucho, ninguna en semana de fiesta (comprobado contra las fiestas, no contra la
  // regla del motor) ni un día de historia; cada una en su día de la semana y su mes; nada antes de 2027.
  const fiesta = (f) => { const md = f.slice(5), p = C.pascua(Number(f.slice(0, 4))); return C.navidad(f) || Boolean(C.fiestaDelAnio(f)) || md === '09-15' || md === '05-03' || (f >= mas(p, -7) && f <= p); };
  const quiere = {
    telescopio: (f) => C.lunaNueva(f), aguacero: (f) => f.slice(5, 7) === '05' && f.slice(8) >= '15' && sem(f) !== 0, boda: (f) => f.slice(5, 7) === '02' && sem(f) === 6,
    globos: (f) => sem(f) === 0, fotografo: (f) => sem(f) === 0 && Number(f.slice(5, 7)) % 2 === 1, cine: (f) => sem(f) === 6 && ['11', '12', '01', '02', '03', '04'].includes(f.slice(5, 7)),
    viajero: (f) => [2, 4].includes(sem(f)), paletero: (f) => sem(f) === 0 && ['03', '04'].includes(f.slice(5, 7)),
  };
  const malas = [], cuenta = Object.fromEntries(ID.map((k) => [k, [Infinity, 0]]));
  for (let a = 2027; a <= 2100; a++) {
    const cal = C.calendarioVisitas(a), hist = new Set(C.calendarioHistorias(a).flatMap((x) => x.dias)), por = {};
    for (const [f, id] of Object.entries(cal)) {
      por[id] = (por[id] ?? 0) + 1;
      if (!f.startsWith(String(a)) || hist.has(f) || [-1, 0, 1].some((k) => fiesta(mas(f, k))) || !quiere[id](f)) malas.push(`${f} ${id}`);
    }
    for (const k of ID) cuenta[k] = [Math.min(cuenta[k][0], por[k] ?? 0), Math.max(cuenta[k][1], por[k] ?? 0)];
  }
  eq(malas.slice(0, 5), [], 'visitas 55: de 2027 a 2100, una al día como mucho, nunca en semana de fiesta ni un día de historia, cada una en su día y su mes');
  ok(cuenta.boda[0] === 1 && cuenta.aguacero[0] === 1 && cuenta.globos[0] >= 9 && cuenta.viajero[0] >= 9 && cuenta.telescopio[0] >= 4 && cuenta.fotografo[0] >= 4 && cuenta.cine[0] >= 3 && cuenta.paletero[0] >= 2 && cuenta.globos[1] <= 12 && cuenta.viajero[1] <= 12 && cuenta.telescopio[1] <= 13,
    `visitas 55: cada año, una boda y un primer aguacero; el de los globos y el viajero casi cada mes, el telescopio la luna nueva que no cae en fiesta ni en historia (de menos a más por año: ${JSON.stringify(cuenta)})`);
  ok([2025, 2026].every((a) => !Object.keys(C.calendarioVisitas(a)).length) && C.visitasDesde === 2027, 'visitas 55: nada antes de 2027 (las fechas ya vividas, las del banco y las pruebas de 2026 no cambian)');
  // 263 · la noche de luna nueva: una sola por lunación (de una a la siguiente, 29 o 30 días).
  const nuevas = [];
  for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2041, 0, 1); ms += 864e5) { const f = new Date(ms).toISOString().slice(0, 10); if (C.lunaNueva(f)) nuevas.push(ms); }
  ok(nuevas.length > 160 && nuevas.every((x, i) => !i || [29, 30].includes(Math.round((x - nuevas[i - 1]) / 864e5))) && nuevas.every((x) => !C.lunaLlena(C.faseLunar(new Date(x + 27 * 3600e3)))), `visitas 263: una noche de luna nueva por lunación (${nuevas.length} en catorce años, de 29 o 30 días entre una y otra)`);
  // Sus horas: el turno de cada visita a sus horas (y el de siempre fuera de ellas), cada una en un día de 2027.
  const dia = (id, a = 2027) => Object.entries(C.calendarioVisitas(a)).find(([f, x]) => x === id && C.visitaDelDia(f))?.[0];
  const T = (f, hs) => hs.map((h) => C.turno(f, h));
  const gl = dia('globos'), bo = dia('boda'), pa = dia('paletero'), te = dia('telescopio'), ag = dia('aguacero');
  eq([T(gl, [14.9, 15, 17.49, 17.5]), T(bo, [16.49, 16.5, 17.74, 17.75]), T(pa, [13.99, 14, 15.49, 15.5]), T(te, [19.49, 19.5, 20.99, 21]), T(ag, [14.99, 15, 15.99, 16])],
    [['tarde', 'vi-globos', 'vi-globos', 'vuelta'], ['vuelta', 'vi-boda', 'vi-boda', 'pupusas'], ['siesta', 'vi-paletero', 'vi-paletero', 'tp-mejenga'], ['pupusas', 'vi-telescopio', 'vi-telescopio', 'fresca'], ['tp-lluvia', 'vi-aguacero', 'vi-aguacero', 'tp-lluvia']],
    `visitas 55: cada visita a sus horas (globos ${gl}, boda ${bo}, paletero ${pa}, telescopio ${te}, aguacero ${ag})`);
  const vj = dia('viajero'), vjLluvia = Object.entries(C.calendarioVisitas(2027)).find(([f, x]) => x === 'viajero' && C.llueveLaTarde(f))?.[0];
  eq([7.9, 8, 11.49, 11.5, 13.99, 14, 15.99, 16, 17.74, 17.75].map((h) => C.viajeroAhora(vj, h)).concat(C.viajeroAhora(vjLluvia, 15), C.turnoVisita(vj, 12)), ['', 'llega', 'llega', 'come', 'come', 'mira', 'mira', 'seVa', 'seVa', '', 'resguarda', ''],
    `visitas 262: el viajero (${vj}) llega a las 8:00, come a las 11:30, mira la iglesia a las 14:00 (la tarde que llueve, bajo un corredor: ${vjLluvia}) y se va de 16:00 a 17:45; no tiene turno propio`);
  // Cada tramo del viajero empieza con un cambio de turno (menos la llegada de las 8:00, que se ve al dibujar): no repinta nada de más.
  let tramoSinTurno = 0;
  for (const [f, id] of Object.entries(C.calendarioVisitas(2027))) if (id === 'viajero') for (let q = 1; q < 96; q++) { const h = q / 4; if (C.viajeroAhora(f, h) !== C.viajeroAhora(f, h - 0.25) && C.viajeroAhora(f, h) !== 'llega' && C.turno(f, h) === C.turno(f, h - 0.25)) tramoSinTurno++; }
  eq(tramoSinTurno, 0, 'visitas 262: cada tramo del viajero (salvo la llegada) empieza con un cambio de turno: no hay repintados de más');
  // Lo que pide cada día: el de los globos no viene si llueve esa tarde; el primer aguacero, solo si llueve; en la plaza no hay pelota.
  let globoLluvia = 0, pelotaVisita = 0, charcoVisita = 0;
  for (let ms = Date.UTC(2027, 0, 1); ms < Date.UTC(2029, 0, 1); ms += 864e5) {
    const f = new Date(ms).toISOString().slice(0, 10), vi = C.visitaDelDia(f);
    if (!vi) continue;
    if ((vi.id === 'globos' && C.llueveLaTarde(f)) || (vi.id === 'aguacero' && !C.llueveLaTarde(f))) globoLluvia++;
    for (let q = 0; q < 96; q++) { const h = q / 4; if (C.plazaDeVisita(f, h) && (C.mueve(f, h) === 'pelota' || C.mueve(f, h) === 'hamaca')) pelotaVisita++; if (C.plazaDeVisita(f, h) && (C.charcosAhora(f, h) || C.pelotaOlvidada(f, h))) charcoVisita++; }
  }
  ok(globoLluvia === 0 && pelotaVisita === 0 && charcoVisita === 0, `visitas 55: el de los globos solo con la tarde seca y el aguacero solo con lluvia (${globoLluvia}); con una visita en la plaza no hay pelota ni hamaca que se mueva (${pelotaVisita}) ni charcos ni pelota olvidada (${charcoVisita})`);
  // Todas las visitas vienen encendidas (también el fotógrafo y el cine); cada una se apaga con su línea y ese día es el de siempre.
  const fo = Object.entries(C.calendarioVisitas(2027)).find(([, x]) => x === 'fotografo')[0], ci = Object.entries(C.calendarioVisitas(2027)).find(([, x]) => x === 'cine')[0];
  ok(CO.fotografo === true && CO.cine === true && C.turno(fo, 10) === 'vi-fotografo' && C.turno(ci, 20) === 'vi-cine', `visitas 258 y 261: el fotógrafo (${fo}) y el cine (${ci}) vienen encendidos`);
  const todas = () => Object.keys(C.calendarioVisitas(2027)).map((f) => [f, C.visitaDelDia(f)?.id ?? '']);
  const base = todas();
  for (const id of ID) {
    const vi = C.visitas.find((v) => v.id === id), f = dia(id);
    CO[vi.linea] = false;
    const sin = todas(), igual = sin.every(([g, x], i) => base[i][0] === g && x === (base[i][1] === id ? '' : base[i][1]));
    ok(!C.visitaDelDia(f) && C.director(f, vi.desde).turno !== `vi-${id}` && C.viajeroAhora(f, 9) === '' && igual, `visitas 55: con \`${vi.linea}\` en false, ${f} es un día de siempre y las demás visitas siguen en su día`);
    CO[vi.linea] = true;
  }
  // Con todas las líneas de las visitas en false, ningún turno ni foco de visita en todo 2027 (el volcado de turno, movimiento y foco cada
  // cinco minutos de 2026 a 2028 es entonces idéntico al de antes: comprobado al hacerlo, docs/campamentos/55-encuentros-raros.md).
  for (const v of C.visitas) CO[v.linea] = false;
  let quedan = 0;
  for (const [f] of Object.entries(C.calendarioVisitas(2027))) for (let q = 0; q < 96; q++) { const d = C.director(f, q / 4); if (d.turno.startsWith('vi-') || ID.includes(d.foco) || C.visitaAhora(f, q / 4)) quedan++; }
  for (const v of C.visitas) CO[v.linea] = true;
  eq(quedan, 0, 'visitas 55: con todas sus líneas en false, ningún turno, foco ni viajero de visita');
  // 264 · los raros de la madrugada: hoy, solo el tecolote (el mismo de siempre, desde las 22:00); el cusuco y el tacuazín esperan su
  // dibujo. Con uno dibujado, una noche de cada cuatro sigue siendo una (nunca dos), y él sale desde las 23:00.
  ok(C.raros.map((r) => r.id).join() === 'tecolote,cusuco,tacuazin' && C.raros.filter((r) => r.cosa).map((r) => r.id).join() === 'tecolote', 'raros 264: el tecolote, el cusuco y el tacuazín; solo el tecolote tiene dibujo (los demás, 65)');
  const noches = (desde, hasta) => { const r = []; for (let ms = desde; ms < hasta; ms += 864e5) { const f = new Date(ms).toISOString().slice(0, 10); r.push([f, C.animalDelPueblo(f, 22.5), C.animalDelPueblo(f, 23.5), C.animalDelPueblo(mas(f, 1), 3)]); } return r; };
  const antesR = noches(Date.UTC(2027, 0, 1), Date.UTC(2028, 0, 1));
  C.raros[1].cosa = 'zanates'; // (de prueba: un raro «dibujado» con un dibujo cualquiera que ya existe)
  const conR = noches(Date.UTC(2027, 0, 1), Date.UTC(2028, 0, 1));
  C.raros[1].cosa = '';
  const nTec = antesR.filter((x) => x[2]).length, nCon = conR.filter((x) => x[2]).length, unoPorNoche = conR.every(([, a, b, c]) => new Set([a, b, c].filter(Boolean)).size <= 1);
  ok(nTec > 50 && nTec < 110 && nCon === nTec && unoPorNoche && conR.some((x) => x[2] === 'zanates' && x[1] === '') && conR.every((x, i) => Boolean(x[2]) === Boolean(antesR[i][2])), `raros 264: una noche de cada cuatro (${nTec} en 2027, las mismas con otro raro dibujado), uno solo por noche y el nuevo desde las 23:00`);
  CO.raros = false; ok(JSON.stringify(noches(Date.UTC(2027, 0, 1), Date.UTC(2027, 3, 1))) === JSON.stringify(antesR.slice(0, 90)), 'raros 264: con `raros` en false, el tecolote de siempre'); CO.raros = true;
  // 256 · la víspera (la tarde antes de la boda, una vecina lleva flores al atrio) y el rastro por la memoria del día (54): el arroz
  // espera su dibujo (con uno, saldría la mañana siguiente de 5:00 a 9:00 y alguien lo barrería desde las 7:00).
  const vis = mas(bo, -1);
  eq([13.99, 14, 17.74, 17.75].map((h) => C.visperaAhora(vis, h)?.cosa ?? ''), ['', 'flores', 'flores', ''], `visitas 256: la víspera de la boda (${vis}), de 14:00 a 17:45, las flores al atrio`);
  const arroz = C.visitas.find((v) => v.id === 'boda').actos.rastro;
  ok(C.memoriaDelDia(mas(bo, 1), 7.5).rastro === '' && typeof arroz.falta === 'string', 'visitas 256: el arroz de la boda espera su dibujo (sin él, la mañana siguiente es la de siempre)');
  arroz.cosa = 'confeti';
  ok(C.memoriaDelDia(mas(bo, 1), 6).rastro === 'confeti' && C.memoriaDelDia(mas(bo, 1), 7.5).barre && C.memoriaDelDia(mas(bo, 1), 9).rastro === '', 'visitas 256: con su dibujo, el rastro sale por la memoria del día (de 5:00 a 9:00, barrido desde las 7:00)');
  delete arroz.cosa;
  // La descripción de la montaña cuenta cada visita con su turno (sin tutear ni mandar); la línea de hoy no las avisa (256).
  const mandar = /\b(tu|tus|tú|te|compra|compre|comprar|abre|mira|mire|ven|entra|aprovecha)\b/i;
  ok(ID.filter((k) => k !== 'viajero').every((k) => L.FRASE_TURNO[`vi-${k}`] && !mandar.test(L.FRASE_TURNO[`vi-${k}`])) && ID.every((k) => C.focos.find((x) => x.id === k && x.visita && !x.frase)) && C.fraseDelFoco(gl) === null, 'visitas 256: la descripción cuenta cada visita (sin tutear ni mandar) y ninguna lleva aviso en la línea de hoy');
  // El reparto de cada visita, cada cuarto de hora de sus horas, en siete tamaños (de 320 a 2560 px, con el teléfono acostado) y con la luz
  // de cada lado: sin NaN, ocho como mucho, su figura casi siempre, nadie encima de nadie (salvo el osezno montado en el caballito, a
  // propósito) y nadie dentro de lo que ocupa su sitio (el caballito, la sábana, la ropa a medio recoger). Con el fotógrafo y el cine encendidos.
  const FORMAS = [
    { W: 320, H: 640, forma: 'tel', by: 505, bx: 45, pts: [[45, 505], [190, 455], [95, 395], [200, 275]], lago: { cx: 268, cy: 590, rx: 50, ry: 10 }, techo: 225 },
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 844, H: 390, forma: 'acostado', by: 360, bx: 430, pts: [[430, 360], [700, 300], [520, 230], [590, 140]], lago: null, techo: 120 },
    { W: 768, H: 900, forma: 'tab', by: 760, bx: 150, pts: [[150, 760], [520, 650], [260, 520], [470, 330]], lago: { cx: 640, cy: 830, rx: 100, ry: 14 }, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 1920, H: 1032, forma: 'esc', by: 944, bx: 620, pts: [[620, 944], [1147, 813], [667, 640], [1187, 83]], lago: null, techo: 530 },
    { W: 2560, H: 1440, forma: 'esc', by: 1318, bx: 900, pts: [[900, 1318], [1600, 1100], [980, 880], [1560, 230]], lago: null, techo: 600 },
  ];
  const sitios = FORMAS.flatMap((c) => [1, -1].map((sol) => ({ nom: `${c.W}${c.forma === 'acostado' ? 'a' : ''} sol ${sol}`, lug: P.lugaresPueblo(P.sitiosPueblo({ ...c, sol })) })));
  const op = (f, h) => ({ dia: f, escuela: C.escuela(f), hora: h, temporada: C.temporadaDelPueblo(f, h), animal: C.animalDelPueblo(f, h), historia: C.historiaAhora(f, h), obra: C.obrasDelPueblo(f).obra, memoria: C.memoriaDelDia(f, h), visita: C.visitaAhora(f, h) });
  const antesAlm = JSON.stringify(almacen), malos = [], vistas = {}, faltan = {};
  const DIAS = Object.entries({ ...C.calendarioVisitas(2027), ...C.calendarioVisitas(2028) }).filter(([f]) => C.visitaDelDia(f));
  for (const [f, id] of [...DIAS, [vis, 'vispera']]) {
    const vi = C.visitas.find((v) => v.id === id) ?? { desde: 14, hasta: 17.75 };
    for (let h = vi.desde; h < vi.hasta; h += 0.25) {
      const t = C.turno(f, h), o = op(f, h);
      for (const { nom, lug } of sitios) {
        const r = V.reparto(lug, t, o), clave = id;
        if (/NaN|style=/.test(V.svgVecinos(r))) malos.push(`${f} ${h} ${nom}: trazo roto`);
        if (r.filter((v) => !V.COSAS.has(v.t)).length > 8) malos.push(`${f} ${h} ${nom}: más de ocho`);
        const suya = id === 'viajero' ? r.some((v) => v.quien === 'viajero') : id === 'vispera' ? r.some((v) => v.vispera) : r.some((v) => v.visita === id);
        vistas[clave] = (vistas[clave] ?? 0) + 1; if (!suya) faltan[clave] = (faltan[clave] ?? 0) + 1;
        const figs = r.filter((v) => !V.COSAS.has(v.t) && !v.monta), lev = r.filter((v) => V.ESTRUCTURAS.has(v.t) || v.levanta).map(V.cajaVecino);
        for (let i = 0; i < figs.length; i++) {
          const a = V.cajaVecino(figs[i]), m = 0.35 * figs[i].k, oa = (figs[i].s ?? 1) < 1;
          if (lev.some((c) => a.x0 < c.x1 && a.x1 > c.x0 && a.y0 < c.y1 && a.y1 > c.y0)) malos.push(`${f} ${h} ${nom} ${t}: ${figs[i].t} dentro de lo levantado`);
          for (let j = i + 1; j < figs.length; j++) {
            const b = V.cajaVecino(figs[j]), ob = (figs[j].s ?? 1) < 1;
            if (!(oa && ob) && a.x0 < b.x1 - m && a.x1 > b.x0 + m && a.y0 < b.y1 - m && a.y1 > b.y0 + m) malos.push(`${f} ${h} ${nom} ${t}: ${figs[i].t} y ${figs[j].t} uno encima del otro`);
          }
        }
        const vj = r.find((v) => v.viajero), bj = vj && V.cajaVecino(vj);
        if (bj && lug.borde && (bj.x0 < lug.borde[0] || bj.x1 > lug.borde[1])) malos.push(`${f} ${h} ${nom}: el viajero fuera de la calle`);
        const mo = r.find((v) => v.monta), cab = r.find((v) => v.t === 'caballito');
        if (mo && (!cab || Math.abs(mo.x - (cab.x - 0.4 * cab.k)) > 0.01)) malos.push(`${f} ${h} ${nom}: el osezno montado sin su caballito`);
      }
    }
  }
  eq(malos.slice(0, 6), [], `visitas 55: el reparto de cada visita (2027 y 2028, cada cuarto de hora de sus horas, siete tamaños y las dos luces: ${Object.values(vistas).reduce((s, x) => s + x, 0)} escenas): sin NaN, ocho como mucho, nadie encima de nadie ni dentro de lo levantado`);
  ok(Object.keys(vistas).length === ID.length + 1 && Object.entries(vistas).every(([k, x]) => (faltan[k] ?? 0) <= x * 0.1), `visitas 55: la figura de cada visita sale casi siempre (sin sitio, como mucho una de cada diez: ${JSON.stringify(faltan)} de ${JSON.stringify(vistas)})`);
  const otro = { ...ctx, document: { ...ctx.document, documentElement: { ...raiz, dataset: {}, atributos: new Set() } } };
  otro.window = otro;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), otro);
  ok(JSON.stringify(almacen) === antesAlm && [2027, 2031, 2045].every((a) => JSON.stringify(otro.window.libroCielo.calendarioVisitas(a)) === JSON.stringify(C.calendarioVisitas(a))), 'visitas 55: todo sale de la fecha y la hora (otro aparato, el mismo calendario), sin tocar el aparato');
  ok(['caballito'].every((x) => V.ESTRUCTURAS.has(x) && V.COSAS.has(x)) && ['fotografo', 'novios', 'arroz', 'paletero'].every((x) => V.PERSONAJES.includes(x) && !V.COSAS.has(x)), 'visitas 55: los personajes de la maqueta (el fotógrafo, los novios, las del arroz, el paletero) y el caballito (ocupa su sitio)');
}


// ---------------------------------------------------------------- Campamento 56 · La cumbre y «Tú», a tu ritmo (267–272)
{
  const almacen = {};
  const raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, CO = C.costumbres, L = await import('../app/static/lib.js'), O = await import('../app/static/arte-osos.js');
  const diasDe = (a) => { const r = []; for (let t = Date.UTC(a, 0, 1); t < Date.UTC(a + 1, 0, 1); t += 864e5) r.push(new Date(t).toISOString().slice(0, 10)); return r; };
  const todos = [];
  for (let a = 2026; a <= 2100; a++) todos.push(...diasDe(a));
  // 267 · El baúl: la tabla va de la más rara a la más común. Las tazas, primero (lo que no vuelve); lo del calendario, por cuántos días
  // tiene de 2026 a 2100; la semana (271), al final (es lo de los días libres, no va por rareza).
  const ids = [...C.baul.map((b) => b.id)], SEMANA = ['libro', 'cartas', 'termo', 'binoculares'];
  eq(ids, ['tazas', 'regalos', 'globo', 'bandera', 'nieve', 'sombrero', 'paraguas', ...SEMANA], 'cumbre 56 (267): el baúl, de lo más raro a lo más común, y la semana al final');
  const cuenta = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const f of todos) for (const b of C.baul) if (b.hoy(f, {})) cuenta[b.id]++;
  const cal = ['regalos', 'globo', 'bandera', 'nieve', 'sombrero', 'paraguas'];
  ok(cuenta.tazas === 0 && cal.every((id, i) => cuenta[id] > 0 && (i === 0 || cuenta[cal[i - 1]] <= cuenta[id])), `cumbre 56 (267): lo del calendario va ordenado por rareza (${cal.map((id) => `${id} ${cuenta[id]}`).join(', ')} días de 2026 a 2100)`);
  // Un solo objeto al día: el primero de la tabla que toca, con y sin tazas, cada día de 2026 a 2100.
  let malBaul = 0;
  for (const f of todos) for (const tazas of [false, true]) {
    const g = C.baulDeLaCumbre(f, { tazas }), primero = C.baul.find((b) => b.hoy(f, { tazas }))?.id ?? '';
    if (g !== primero || typeof g !== 'string' || (tazas && g !== 'tazas')) malBaul++;
  }
  eq(malBaul, 0, `cumbre 56 (267): cada día de 2026 a 2100 (${todos.length} días, con y sin etapa), un solo objeto, el más raro de los que tocan; con etapa, las tazas`);
  // Las coincidencias de verdad (lo que antes salía a la vez) y el relevo del 24.
  eq([['2026-12-24', false], ['2026-12-24', true], ['2026-12-25', false], ['2026-12-25', true], ['2026-09-14', false], ['2026-09-14', true], ['2026-12-10', false], ['2026-12-10', true], ['2027-04-14', false], ['2027-06-08', false], ['2027-06-08', true]].map(([f, t]) => [C.baulDeLaCumbre(f, { tazas: t }), C.relevoDelBaul(f, { tazas: t })]),
    [['nieve', 'regalos'], ['tazas', ''], ['regalos', ''], ['tazas', ''], ['bandera', ''], ['tazas', ''], ['nieve', ''], ['tazas', ''], ['sombrero', ''], ['globo', ''], ['tazas', '']], 'cumbre 56 (267, 268): el 24 el oso de nieve y a las doce los regalos (con tazas, las tazas hasta la medianoche); el 25 los regalos; el 14 de septiembre la banderita; el día de una etapa, las tazas sobre todo lo demás');
  const patriaLluvia = todos.filter((f) => ['09-13', '09-14', '09-15'].includes(f.slice(5)) && C.llueveLaTarde(f));
  ok(patriaLluvia.length > 0 && patriaLluvia.every((f) => C.baulDeLaCumbre(f) === 'bandera'), `cumbre 56 (267): la banderita gana al paraguas (antes salían los dos; ${patriaLluvia.length} días con lluvia)`);
  const lluvioso = todos.filter((f) => C.llueveLaTarde(f) && !C.historiaDelDia(f) && !['09-13', '09-14', '09-15'].includes(f.slice(5)));
  ok(lluvioso.length > 0 && lluvioso.every((f) => C.baulDeLaCumbre(f) === 'paraguas'), `cumbre 56 (267): una tarde de lluvia sin nada más raro, el paraguas (${lluvioso.length} días)`);
  eq(['2026-11-23', '2026-11-25', '2026-11-27', '2026-11-29', '2026-11-24', '2026-11-26', '2026-11-28'].map((f) => C.baulDeLaCumbre(f)), ['libro', 'cartas', 'termo', 'binoculares', '', '', ''], 'cumbre 56 (271): los días libres, lunes un libro, miércoles cartas, viernes un termo y domingo binoculares; martes, jueves y sábado, nada');
  // Cada línea de COSTUMBRES apaga lo suyo (la del baúl y la de los banderines las mira montana.js).
  eq(['baul', 'chocolate', 'banderines', 'semanaCumbre', 'nochesTu'].map((k) => CO[k]), [true, true, true, true, true], 'cumbre 56: sus cinco líneas en COSTUMBRES, encendidas');
  CO.chocolate = false;
  CO.semanaCumbre = false;
  ok(todos.slice(0, 800).every((f) => C.baulDeLaCumbre(f, { tazas: true }) !== 'tazas' && !SEMANA.includes(C.baulDeLaCumbre(f))), 'cumbre 56: con `chocolate` y `semanaCumbre` en false, ni tazas ni lo de la semana');
  CO.chocolate = true;
  CO.semanaCumbre = true;
  // 272 · Las noches de «Tú»: solo mientras acampa, una a la vez, de la más rara a la más común.
  const noches = {};
  for (const f of diasDe(2027)) for (const h of [22.5, 2]) { const x = C.nocheDeTu(f, h); noches[x] = (noches[x] ?? 0) + 1; if (x && !C.poseTu(f, h).includes('carpa')) noches.fuera = (noches.fuera ?? 0) + 1; }
  ok(!noches.fuera && noches.luna > 0 && noches.lluvia > 0 && noches.leyendo > 0 && noches.calcetines > 0 && noches.luna < noches.lluvia, `cumbre 56 (272): las noches de «Tú», solo con la carpa (${JSON.stringify(noches)})`);
  eq([C.nocheDeTu('2027-02-08', 12), C.nocheDeTu('2027-02-08', 22.5), C.nocheDeTu('2027-02-09', 3), C.nocheDeTu('2027-02-11', 23), C.nocheDeTu('2026-12-24', 23)], ['', 'leyendo', 'leyendo', 'calcetines', ''], 'cumbre 56 (272): el lunes leyendo (hasta las 5:00 del martes), el jueves los calcetines; de día nada; la noche del 24 no acampa');
  const lunaN = diasDe(2027).find((f) => C.nocheDeTu(f, 22.5) === 'luna'), lluN = diasDe(2027).find((f) => C.nocheDeTu(f, 22.5) === 'lluvia');
  ok(lunaN && lluN && C.llueveLaTarde(lluN) && C.nocheDeTu(L.sumarDias(lluN, 1), 2) === C.nocheDeTu(lluN, 22.5), `cumbre 56 (272): la luna llena (${lunaN}) y la noche después de una tarde de lluvia (${lluN}), hasta las 5:00`);
  CO.nochesTu = false;
  ok(diasDe(2027).every((f) => C.nocheDeTu(f, 23) === ''), 'cumbre 56 (272): con `nochesTu` en false, la carpa de siempre');
  CO.nochesTu = true;
  // 269 · Los banderines: uno por cada 25 compras, hasta doce; nunca bajan al crecer el libro.
  eq([0, 24, 25, 49, 50, 299, 300, 301, 5000, -3, Number.NaN].map(L.banderinesTu), [0, 0, 1, 1, 2, 11, 12, 12, 12, 0, 0], 'tú 56 (269): un banderín por cada 25 compras, de 0 a 12');
  ok(Array.from({ length: 1000 }, (_, i) => L.banderinesTu(i)).every((b, i, a) => i === 0 || b >= a[i - 1]), 'tú 56 (269): con cada compra, los banderines nunca bajan');
  const o269 = O.osoTu({ k: 1, poses: true, banderines: 7 }), o0 = O.osoTu({ k: 1, poses: true });
  ok(/class="tu-carpa" data-banderines="7"/.test(o269) && !/data-banderines/.test(o0) && (o269.match(/<path/g) || []).length === (o0.match(/<path/g) || []).length, 'tú 56 (269): los banderines comparten los tres trazos de la carpa');
  const luzCarpa = (svg) => svg.match(/class="tu-carpa-luz" d="([^"]+)"/)[1].split('M').length;
  eq([0, 1, 7, 12, 100].map((banderines) => luzCarpa(O.osoTu({ poses: true, banderines })) - luzCarpa(o0)), [0, 1, 7, 12, 12], '269 · una pieza de tela por banderín hasta la docena');
  const nochesCarpa = ['', 'leyendo', 'calcetines', 'lluvia', 'luna'].map((n) => O.planosCarpa(1.25, 9, n));
  ok(new Set(nochesCarpa).size === 5 && nochesCarpa.every((svg) => svg.split('<path').length === 4 && !/NaN|undefined|style=/.test(svg)), '272 · cinco siluetas sin coste extra de nodos');
  // 268 · Las tazas: el día de la etapa (la marca del servidor, `/api/fiesta`), hasta la medianoche; nunca otro día ni por el halving.
  const hito = (meta, id = 7) => ({ dia: '2026-12-01', hito: { meta, rango: L.rangoEtapa(meta), id }, halving: false });
  eq([
    L.chocolateDelHito(hito(1e6), '', '2026-12-01'), L.chocolateDelHito(hito(1e6), '2026-12-01#7', '2026-12-01'), L.chocolateDelHito(hito(1.25e6), '', '2026-12-01'),
    L.chocolateDelHito(hito(1e6), '2026-12-01#7', '2026-12-02'), L.chocolateDelHito({ dia: '2026-12-01', hito: null, halving: true }, '2026-12-01#halving', '2026-12-01'), L.chocolateDelHito(null, '', '2026-12-01'),
  ], [false, true, true, false, false, false], 'tazas 56 (268): con la fiesta de un campamento, cuando este aparato ya la vio; la intermedia, enseguida; al día siguiente ya no; ni el halving ni sin fiesta');
  // 270 · La regla de oro (lo puro): quien lleva sesenta días sin anotar y quien anotó ayer, con las mismas compras, ven lo mismo salvo
  // lo alcanzado. Dos años de compras semanales que acaban ayer (A) y las mismas con las de los últimos 59 días anotadas hace 60 (B).
  const HOY = '2026-12-01', semanas = 104;
  const A = Array.from({ length: semanas }, (_, i) => ({ id: i + 1, tipo: 'compra', fecha: L.sumarDias(HOY, -1 - 7 * (semanas - 1 - i)), sats: 25_000 + (i % 5) * 1000, monto: 25, precio: 1e5 }));
  const B = A.map((c) => (c.fecha > L.sumarDias(HOY, -60) ? { ...c, fecha: L.sumarDias(HOY, -60) } : c));
  const ra = L.resumen(A, 1e5, HOY), rb = L.resumen(B, 1e5, HOY);
  const escena = (lista, r, hoy) => { const lv = L.llevaTu(r, hoy); return { sats: r.sats, compras: r.nCompras, ventas: r.nVentas, arboles: L.arbolesDe(r.nCompras), eco: L.eco(lista, r.sats, hoy), aniv: Boolean(L.aniversario(lista, hoy)), equipo: lv.equipo, flor: lv.flor, tecomate: lv.tecomate, banderines: lv.banderines, baul: C.baulDeLaCumbre(hoy), noche: C.nocheDeTu(hoy, 23), memoria: r.sats <= 0 ? 1 : 0 }; };
  eq(escena(B, rb, HOY), escena(A, ra, HOY), 'regla de oro 56 (270): sesenta días sin anotar y anotar ayer dan la misma escena (saldo, árboles, eco, equipo, flor, tecomate, banderines, baúl, noche)');
  ok(L.llevaTu(rb, HOY).parches <= L.llevaTu(ra, HOY).parches, 'regla de oro 56 (270): los parches son de lo alcanzado (pueden ser otros; ninguno sale por la ausencia)');
  // La única diferencia conocida: la aurora de la racha (campamento 5), que se apaga cuando la racha se acaba. Va aquí a propósito: si
  // mañana algo más dependiera de la ausencia, la prueba de test_ui («campamento 56») lo diría.
  eq([L.hayAurora(ra.racha), L.hayAurora(rb.racha)], [true, false], 'regla de oro 56 (270): la aurora de la racha es la excepción conocida (la decide el dueño)');
  // Pasan los días sin anotar (1 a 90): no sale nada; solo se iría lo del día que se anotó (el tecomate) y los parches no bajan.
  const base = escena(A, ra, HOY), pBase = L.llevaTu(ra, HOY).parches, malDias = [];
  for (let k = 1; k <= 90; k++) {
    const hoy = L.sumarDias(HOY, k), r = L.resumen(A, 1e5, hoy), e = escena(A, r, hoy);
    for (const c of ['sats', 'compras', 'ventas', 'arboles', 'equipo', 'tecomate', 'banderines', 'memoria']) if (JSON.stringify(e[c]) !== JSON.stringify(base[c])) malDias.push(`${hoy} ${c}`);
    if (e.flor !== Boolean(L.aniversario(A, hoy))) malDias.push(`${hoy} flor`); // (la flor es del calendario del libro: su aniversario)
    if (L.llevaTu(r, hoy).parches < pBase) malDias.push(`${hoy} parches`);
  }
  eq(malDias, [], 'regla de oro 56 (270): noventa días sin anotar no cambian nada de lo que lleva «Tú» (ni quitan parches; la flor, solo el día del aniversario)');
  // Una venta o un traslado no traen ningún gesto: hoy, ni tecomate, ni banderín, ni equipo nuevo, ni tazas.
  const conVenta = [...A, { id: 999, tipo: 'venta', fecha: HOY, sats: 10_000, monto: 10, precio: 1e5 }], lv = L.llevaTu(L.resumen(conVenta, 1e5, HOY), HOY), la = L.llevaTu(ra, HOY);
  ok(!lv.tecomate && lv.banderines === la.banderines && lv.equipo === la.equipo && lv.flor === la.flor && lv.parches <= la.parches && !L.chocolateDelHito({ dia: HOY, hito: null, halving: false }, '', HOY), 'regla de oro 56 (270): una venta de hoy no trae tecomate, ni banderín, ni equipo, ni tazas');
  const conCompra = [...A, { id: 998, tipo: 'compra', fecha: HOY, sats: 10_000, monto: 10, precio: 1e5 }];
  ok(L.llevaTu(L.resumen(conCompra, 1e5, HOY), HOY).tecomate && !L.llevaTu(L.resumen(conCompra, 1e5, HOY), HOY, { libro: true }).tecomate, 'regla de oro 56 (270): control: una compra de hoy sí trae el tecomate (a quien anota): la prueba mira de verdad');
  ok(JSON.stringify(almacen) === '{}', 'cumbre 56: todo sale de la fecha y de lo alcanzado, sin tocar el aparato');
}
// ---------------------------------------------------------------- Campamento 57 · El osezno de capa verde y máscara de metal (diciembre de 2026)
// Solo la fecha (del 1 al 31 de diciembre de 2026), una línea de COSTUMBRES encendida; el mismo osezno de su turno en el mismo sitio, con su
// caja de siempre (el disfraz cabe dentro), +2 nodos (67a: el metal de la máscara y el verde hondo de la capa); con la línea apagada o
// fuera de diciembre, el pueblo idéntico.
{
  const almacen = {}, raiz = { dataset: {}, atributos: new Set(), toggleAttribute(k, on) { if (on) this.atributos.add(k); else this.atributos.delete(k); }, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = String(v); }, removeItem: (k) => { delete almacen[k]; } }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo, CO = C.costumbres, V = await import('../app/static/arte-vecinos.js'), P = await import('../app/static/arte-pueblo.js');
  ok(CO.disfrazDiciembre === true, 'disfraz 57: su línea de COSTUMBRES, encendida (nada queda apagado por defecto)');
  eq(['2026-11-30', '2026-12-01', '2026-12-24', '2026-12-31', '2027-01-01', '2027-12-15', '2025-12-15', ''].map(C.disfrazDelDia), [false, true, true, true, false, false, false, false], 'disfraz 57: del 1 al 31 de diciembre de 2026 (por el estreno), ni antes ni después ni otros diciembres');
  // El disfraz cae dentro de la caja de su osezno: nadie se aparta ni sale de más por él.
  const malCaja = [...V.DISFRAZABLES].filter((t) => {
    const c = V.cajaVecino({ t, x: 0, y: 0, k: 1 / V.E }), pts = V.piezasDisfraz(t).flatMap(([, q]) => (q[0] === 'p' ? q[1] : [[q[1] - q[3], q[2] - q[4]], [q[1] + q[3], q[2] + q[4]]]));
    return !pts.length || pts.some(([x, y]) => x < c.x0 - 1e-9 || x > c.x1 + 1e-9 || y < c.y0 - 1e-9 || y > 1e-9);
  });
  eq(malCaja, [], 'disfraz 57: la capucha, la capa, la máscara, los broches y el cinturón caben en la caja de siempre de cada osezno que lo lleva');
  // (313) La capucha mantiene la punta. Las orejas y el hocico del disfraz usan los tonos de la palma y el metal.
  {
    const d = V.vecinos([{ t: 'osezno', x: 0, y: 0, k: 1 / V.E, r: 1, disfraz: true }]).tonos, n = V.vecinos([{ t: 'osezno', x: 0, y: 0, k: 1 / V.E, r: 1 }]).tonos;
    const sub = (t) => (t.match(/M/g) || []).length, alto = (t) => Math.min(...[...t.matchAll(/(?:M|L)(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2])));
    ok(alto(d.r0) < -8.3 && d.r1 === '' && n.r1 !== '' && d.palma !== '' && sub(d.pelo) === sub(n.pelo) - 5 && d.metal !== '' && d.capa !== '' && sub(d.rasgo) === 3 && sub(d.r2) === 3, `disfraz 57 (67a): capucha en punta (${alto(d.r0)}), sin duplicar el pelaje bajo el traje (${sub(n.pelo)} → ${sub(d.pelo)} piezas de pelo), sin pantaloncito rojo, con máscara, capa honda, dos rendijas, nariz, broches y hebilla`);
    const e2 = V.vecinos([{ t: 'oseznoEspaldas', x: 0, y: 0, k: 1 / V.E, r: 2, disfraz: true }]).tonos;
    ok(e2.r2 === '' && e2.rasgo === '' && e2.metal !== '' && e2.capa !== '' && alto(e2.r0) < -8.3, 'disfraz 57 (67a): de espaldas, la capucha y la capa entera, los guantes de metal a los lados y ninguna cara');
  }
  ok(V.piezasDisfraz('oseznoIndito').length === 0 && V.piezasDisfraz('estrellita').length === 0 && V.piezasDisfraz('vecino').length === 0, 'disfraz 57: ni los inditos del 12 (ya van de otra cosa), ni la estrellita de su capa, ni un adulto');
  const CONF57 = [
    { W: 390, H: 760, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
  ];
  const opc = (f, h) => ({ dia: f, hora: h, escuela: C.escuela(f), temporada: C.temporadaDelPueblo(f, h), animal: C.animalDelPueblo(f, h), historia: C.historiaAhora(f, h), memoria: C.memoriaDelDia(f, h), visita: C.visitaAhora(f, h) });
  const malos = [], dias = new Set();
  let libres = 0, delante = 0;
  for (const c of CONF57) {
    const lug = P.lugaresPueblo(P.sitiosPueblo({ ...c, sol: 1 }));
    for (const f of ['2026-11-28', '2026-12-01', '2026-12-08', '2026-12-12', '2026-12-18', '2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']) {
      for (let h = 5; h < 24; h += 0.5) {
        const t = C.turno(f, h);
        if (!t) continue;
        const d = C.disfrazDelDia(f), con = V.reparto(lug, t, { ...opc(f, h), disfraz: d }), sin = V.reparto(lug, t, opc(f, h));
        const firma = (l) => l.map((v) => `${v.t}@${v.x.toFixed(2)},${v.y.toFixed(2)}`).join(' ');
        const n = con.filter((v) => v.disfraz).length, hay = sin.some((v) => V.DISFRAZABLES.has(v.t));
        if (firma(con) !== firma(sin)) malos.push(`${c.W} ${f} ${h} ${t}: cambia el reparto`);
        if (n !== (d && hay ? 1 : 0)) malos.push(`${c.W} ${f} ${h} ${t}: ${n} disfrazados`);
        const a = V.svgVecinos(con), b = V.svgVecinos(sin), na = (a.match(/<path/g) || []).length, nb = (b.match(/<path/g) || []).length;
        if (n && (na !== nb + 2 || !a.includes('v-vo-metal') || !a.includes('v-vo-capa'))) malos.push(`${c.W} ${f} ${h} ${t}: ${na - nb} nodos de más`);
        if (!n && a !== b) malos.push(`${c.W} ${f} ${h} ${t}: sin disfraz, otro dibujo`);
        if (n) dias.add(f);
        // (67b) El disfrazado, el primero que no queda delante del pino de Navidad; si todos quedan delante, el primero.
        if (n) {
          const pn = lug.pino, fuera = (v) => { const q = V.cajaVecino(v); return q.x1 < pn.x0 || q.x0 > pn.x1 || q.y0 > pn.y1; };
          const os = con.filter((v) => V.DISFRAZABLES.has(v.t)), toca = os.find(fuera) ?? os[0];
          if (!toca.disfraz) malos.push(`${c.W} ${f} ${h} ${t}: el disfrazado no es el primero fuera del pino`);
          if (fuera(toca)) libres++; else delante++;
        }
      }
    }
  }
  eq(malos, [], 'disfraz 57: el mismo reparto (quién y dónde), un solo osezno disfrazado en diciembre si hay alguno de pie, +2 nodos (el metal y la capa honda); fuera de diciembre, idéntico');
  eq([...dias].sort(), ['2026-12-01', '2026-12-08', '2026-12-12', '2026-12-18', '2026-12-24', '2026-12-25', '2026-12-31'], 'disfraz 57: sale los días de diciembre con oseznos (el 12, fuera de los turnos de los inditos; el 28 de noviembre y el 1 de enero, no)');
  ok(libres > 0 && libres > delante * 4, `disfraz 57 (67b): casi siempre hay un osezno fuera del pino para llevarlo (${libres} momentos; ${delante} con todos delante)`);
  // (67b) Los oseznos tienen ojos (dos piezas de rasgo más que antes: la nariz y los dos ojitos); el vendado, no (van bajo la venda).
  {
    const sub = (t) => (t.match(/M/g) || []).length, de = (t) => V.vecinos([{ t, x: 0, y: 0, k: 1 / V.E, s: V.OSEZNO, r: 1 }]).tonos.rasgo;
    eq([sub(de('osezno')), sub(de('oseznoArriba')), sub(de('oseznoSuelo')), sub(de('vendado'))], [4, 4, 4, 2], 'oseznos 67b: sonrisa y nariz en todos, dos ojos salvo bajo la venda');
  }
  CO.disfrazDiciembre = false;
  ok(!C.disfrazDelDia('2026-12-15'), 'disfraz 57: con la línea en false, ningún día');
  CO.disfrazDiciembre = true;
  ok(JSON.stringify(almacen) === '{}', 'disfraz 57: solo la fecha, sin tocar el aparato');
}
// Campamento 60 · El nodo: la precedencia de los bloques, «hace», las fechas aproximadas, la última hora, cuándo suena la campana, lo
// raro por ver, las marcas del aparato, el guion del millón y del halving y el arte (SVG puro, sin estilo en línea ni NaN).
{
  const L = await import('../app/static/lib.js'), F = await import('../app/static/arte-fiesta.js');
  // La precedencia y las coincidencias
  eq([1_000_000, 1_050_000, 1_008_000, 2016, 979_000, 978_409, 0, -1000, 1.5].map(L.tipoBloque), ['millon', 'halving', 'ajuste', 'ajuste', 'mil', '', '', '', ''],
    'nodo 60: el millón › el halving › el ajuste › el mil (1,000,000 y 1,050,000 son múltiplos de 1,000; 1,008,000 es ajuste)');
  eq([L.tipoEntre(978_409, 978_410), L.tipoEntre(978_999, 979_001), L.tipoEntre(979_770, 979_776), L.tipoEntre(999_990, 1_000_002), L.tipoEntre(1_007_990, 1_008_001), L.tipoEntre(1_049_990, 1_050_003), L.tipoEntre(978_410, 978_410), L.tipoEntre(978_410, 978_400)],
    ['', 'mil', 'ajuste', 'millon', 'ajuste', 'halving', '', ''], 'nodo 60: entre dos consultas, el gesto del más raro (y nada si no subió)');
  // «hace»: nunca negativo; minutos, horas desde 90 min, días desde 48 h
  eq([-300, 0, 59, 60, 240, 89 * 60, 90 * 60, 47 * 3600, 48 * 3600, 5 * 86400, Number.NaN].map(L.haceRato),
    ['hace un momento', 'hace un momento', 'hace un momento', 'hace 1 min', 'hace 4 min', 'hace 89 min', 'hace 2 h', 'hace 47 h', 'hace 2 días', 'hace 5 días', 'hace un momento'], 'nodo 60: «hace», nunca negativo (una hora adelantada es «hace un momento»)');
  // Las fechas, en cada tramo; nunca un día exacto a más de 60 días; el mes, el de El Salvador
  const medianocheSV = Date.parse('2027-01-01T06:00:00Z') / 1000;
  const anoche = {tipo:'millon', altura:1_000_000, ts:medianocheSV - 1};
  eq([L.fechaAprox(anoche.ts, medianocheSV, 0), L.fechaAprox(medianocheSV, medianocheSV+30, 0)], ['ayer','hoy'], '229 · dos bloques a ambos lados de la medianoche de El Salvador');
  eq(L.lineaHoyRed(anoche,medianocheSV).join(''), 'Ayer la red llegó al bloque 1,000,000.', '229 · la portada conserva la fecha del millón de anoche');
  eq(L.lineaHoyRed({...anoche,tipo:'halving',altura:1_050_000},medianocheSV).join(''), 'Ayer fue el halving (bloque 1,050,000).', '229 · ayer en la tele y en el calendario, incluso al cambiar de año');
  const A = 1_796_181_241; // 2 dic 2026
  eq([L.fechaAprox(A + 3000, A, 5), L.fechaAprox(A + 3000, A, 8), L.fechaAprox(A + 5 * 3600, A, 30), L.fechaAprox(A + 5 * 86400, A, 720), L.fechaAprox(A + 10 * 86400, A, 1440), L.fechaAprox(A + 30 * 86400, A, 4320),
    L.fechaAprox(A + 160 * 86400, A, 21_591), L.fechaAprox(1_839_186_040, A, 71_579), L.fechaAprox(null, A, 21_591), L.fechaAprox(A, A, 0)],
  ['en la próxima hora', 'en la próxima hora', 'en unas 5 horas', 'en unos 5 días', 'en unos 10 días', 'en unas 4 semanas', 'aprox. mayo de 2027', 'aprox. abril de 2028', 'aprox. abril de 2027', 'hoy'],
  'nodo 60: las fechas de la red, siempre aproximadas (sin día exacto lejos; sin la estimación del nodo, a 10 minutos por bloque)');
  const malos = [];
  for (let d = 61; d < 2000; d += 7) { const t = L.fechaAprox(A + d * 86400, A, d * 144); if (!/^aprox\. [a-z]+ de \d{4}$/.test(t)) malos.push(`${d}: ${t}`); }
  eq(malos, [], 'nodo 60: a más de 60 días, solo el mes y el año («aprox.»)');
  ok(!/\d+ %|por ciento|adelant|atras/.test([5, 30, 720, 1440, 4320, 21_591].map((f) => L.fechaAprox(A + f * 600, A, f)).join(' ')), 'nodo 60: sin porcentaje ni «adelantado/atrasado» (se leería como pronóstico)');
  // La última hora: del más alto al más bajo, de 0 a 100 %, sin lo de más de una hora atrás; la hora adelantada, en «ahora»
  const pts = L.puntosUltimaHora([A + 305, A - 240, A - 1800, A - 3600, A - 3601, A + 8000, Number.NaN], A);
  eq(pts, [{ x: 1, ultimo: true }, { x: 0.9333, ultimo: false }, { x: 0.5, ultimo: false }, { x: 0, ultimo: false }], 'nodo 60: la última hora (la punta adelantada en «ahora»; ni lo de más de una hora ni lo que pasa de 2 h por delante)');
  ok(L.puntosUltimaHora(null, A).length === 0 && L.puntosUltimaHora([A], Number.NaN).length === 0 && L.puntosUltimaHora([], A).length === 0, 'nodo 60: sin datos, nada (nunca NaN)');
  eq(L.marcasDeBloques([A+305, A-5000, A-240, A-240, A-3600, NaN], A, [94,93,91,90,86,84]),
    [{ts:A+305, altura:94},{ts:A-240, altura:91},{ts:A-240, altura:90},{ts:A-3600, altura:86}],
    'puente 220: también se filtra la altura de la marca vieja, sin deducir las que faltan');
  eq([L.marcasDeBloques([A], A), L.marcasDeBloques([A], A, [17,16]), L.marcasDeBloques([A], A, [0]), L.marcasDeBloques(null, A)],
    [[{ts:A, altura:null}],[{ts:A, altura:null}],[{ts:A, altura:null}],[]], 'puente 220: también se leen los nodos sin alturas o sin horas');
  eq([L.textoUltimaHora(0), L.textoUltimaHora(1), L.textoUltimaHora(8), L.textoComision(2), L.textoComision(2.5), L.textoComision(1200)],
    ['Ningún bloque en la última hora', '1 bloque en la última hora', '8 bloques en la última hora', '2', '2.5', '1,200'], 'nodo 60: los textos de la última hora y de las comisiones');
  eq([['mil', 979_000], ['ajuste', 979_776], ['halving', 1_050_000], ['millon', 1_000_000]].map(([tipo, altura]) => L.lineaHoyRed({ tipo, altura }).join('')),
    ['Hoy la red pasó el bloque 979,000.', 'Hoy la red ajustó su dificultad (bloque 979,776).', 'Hoy fue el halving (bloque 1,050,000).', 'Hoy la red llegó al bloque 1,000,000.'], 'nodo 60: la línea del día raro');
  // Nunca hacia atrás (dos procesos del servidor)
  const r1 = { bloque: { altura: 978_410 } }, r0 = { bloque: { altura: 978_409 } };
  ok(L.redVigente(r1, r0) === r1 && L.redVigente(r0, r1) === r1 && L.redVigente(null, r0) === r0 && L.redVigente(r1, { bloque: null }).bloque === null, 'nodo 60: lo que se enseña nunca va hacia atrás');
  // Cuándo suena la campana: dos respuestas al día seguidas, menos de 3 min, uno cada 10 min, si se puede
  const t0 = 1_000_000_000;
  const tq = (previa, actual, o = {}) => L.toqueDeBloque({ previa, actual, ...o });
  const al = (altura, ms, estado = 'al-dia') => ({ estado, altura, ms });
  eq([tq(al(978_409, t0), al(978_410, t0 + 60_000)), tq(al(978_999, t0), al(979_000, t0 + 60_000)), tq(al(979_775, t0), al(979_776, t0 + 60_000)), tq(al(978_409, t0), al(978_411, t0 + 60_000))],
    ['comun', 'mil', 'ajuste', 'comun'], 'nodo 60: un toque (común, el mil, el ajuste) entre dos respuestas al día seguidas');
  eq([tq(null, al(978_410, t0)), tq(al(978_409, t0, 'cargando'), al(978_410, t0 + 60_000)), tq(al(978_409, t0), al(978_410, t0 + 60_000, 'cargando')), tq(al(978_409, t0), al(978_410, t0 + 5 * 60_000)),
    tq(al(978_409, t0), al(978_409, t0 + 60_000)), tq(al(978_410, t0), al(978_409, t0 + 60_000)), tq(al(978_409, t0), al(978_410, t0 + 60_000, 'sin-conexion'))],
  ['', '', '', '', '', '', ''], 'nodo 60: no suena al abrir sin otra antes, tras «cargando», con 5 minutos sin preguntar, sin subir ni bajando');
  eq([tq(al(978_409, t0), al(978_410, t0 + 60_000), { ultimoToque: t0 - 8 * 60_000 }), tq(al(978_409, t0), al(978_410, t0 + 60_000), { ultimoToque: t0 - 11 * 60_000 }), tq(al(978_409, t0), al(978_410, t0 + 60_000), { puede: false })],
    ['', 'comun', ''], 'nodo 60: uno cada 10 minutos como mucho, y solo si se puede (efectos, a la vista, la hora)');
  eq([tq(al(1_049_999, t0), al(1_050_000, t0 + 60_000), { puede: false }), tq(al(999_999, t0), al(1_000_001, t0 + 60_000))], ['fiesta', 'fiesta'], 'nodo 60: el halving y el millón no son un toque: la fiesta del pueblo');
  // El eco al abrir: menos de 90 s, sin recortar
  eq([{ s: 30 }, { s: 0 }, { s: 89 }, { s: 90 }, { s: 300 }, { s: -40 }].map(({ s }) => L.ecoAlAbrir({ estado: 'al-dia', ahora: A, bloque: { ts: A - s } })), [true, true, true, false, false, false],
    'nodo 60: el eco al abrir (un bloque de hace 30 s sí; de 5 min no; con la hora 40 s adelantada, no)');
  ok(!L.ecoAlAbrir({ estado: 'cargando', ahora: A, bloque: { ts: A - 10 } }) && !L.ecoAlAbrir(null) && !L.ecoAlAbrir({ estado: 'al-dia', ahora: A, bloque: { ts: null } }), 'nodo 60: sin dato al día, sin eco');
  // Lo raro por ver al abrir (lo más raro primero; el ajuste no; el mil solo de 5 a 22; una vez por aparato)
  const conHitos = (...alturas) => ({configurado:true, estado:'al-dia', ahora:A, bloque:{altura:Math.max(...alturas)},
    hoy:alturas.map(altura => ({tipo:L.tipoBloque(altura), altura, ts:A-30}))});
  const red = conHitos(979_000,979_776);
  eq(L.redPorVer(red, '', 10), { tipo: 'mil', altura: 979_000, marca: 'red#979000' }, 'nodo 60: el mil, al abrir ese día');
  ok(L.redPorVer(red, 'red#979000', 10) === null && L.redPorVer(red, '', 23) === null && L.redPorVer(red, '', 4.9) === null && L.redPorVer(conHitos(979_776), '', 10) === null && L.redPorVer(null, '', 10) === null,
    'nodo 60: una vez por aparato; de 22 a 5 no (el pueblo duerme); el ajuste no se ve al abrir');
  eq(L.redPorVer(conHitos(979_000,1_050_000,1_000_000), '', 23).tipo, 'millon', 'nodo 60: lo más raro primero (y la fiesta también de noche)');
  ok(!/\d{4,}/.test('red#979000'.replace(/^red#\d+$/, '')) && L.redPorVer(red, '', 10).marca.startsWith('red#'), 'nodo 60: la marca del aparato es opaca (la altura del bloque: nada del libro)');
  // Las marcas: las de hoy y las de la red (ocho como mucho); otro día, las de la red siguen (el halving de anoche se ve hoy una vez)
  let v = L.marcasFiesta('', 'red#979000', '2026-12-02');
  v = L.marcasFiesta(v, '2026-12-02#41', '2026-12-02');
  v = L.marcasFiesta(v, '2026-12-03#50', '2026-12-03');
  eq(v.split(' '), ['red#979000', '2026-12-03#50'], 'nodo 60: la marca de la red sobrevive a otra fiesta y a otro día (la de ayer del libro no)');
  let w = '';
  for (let i = 0; i < 12; i++) w = L.marcasFiesta(w, `red#${979_000 + i * 1000}`, '2026-12-02');
  ok(w.split(' ').length === 8 && w.endsWith('red#990000') && !w.includes('red#979000'), 'nodo 60: de la red, las ocho últimas');
  ok(L.farolDeLaRed(conHitos(1_050_000), 'red#1050000') && !L.farolDeLaRed(conHitos(1_050_000), '') && !L.farolDeLaRed(red, 'red#979000'),
    'nodo 60: el farol de la red (el halving o el millón ya vistos; el mil no deja farol)');
  // El guion del millón: 18 s, sin «Tú» ni la cumbre, diez farolitos en hilera; el halving en sus cuatro versiones
  const mi = L.guionFiesta('millon', { conTu: true }), q = (g) => g.pasos.map((p) => p.que);
  const fm = mi.pasos.find((p) => p.que === 'faroles');
  ok(mi.ms === 18_000 && mi.farol && !q(mi).includes('tu') && !q(mi).includes('cumbre') && fm.n === 10 && fm.hilera && mi.pasos.find((p) => p.que === 'campana').toques === 3 && mi.pasos.every((p) => p.en < mi.ms),
    'nodo 60: la noche del millón, 18 s: tres toques, diez farolitos en hilera, sin «Tú» ni la cumbre; deja el farol');
  eq(mi.pasos.filter((p) => p.que === 'vecinos').map((p) => p.cuadro), ['salen', 'rueda', 'arriba', 'chocolate'], 'nodo 60: el millón en la plaza: salen, la rueda, brazos arriba y chocolate');
  for (const e of ['halving', 'millon']) {
    const noche = L.guionFiesta(e, { noche: true }), lluvia = L.guionFiesta(e, { lluvia: true }), es = L.guionFiesta(e, { efectos: 'esenciales' }), ni = L.guionFiesta(e, { efectos: 'ninguno' });
    ok(!q(noche).includes('vecinos') && q(noche).includes('faroles') && !q(lluvia).includes('faroles') && !q(es).includes('faroles') && ni.pasos.length === 0 && ni.farol && !q(L.guionFiesta(e, { conTu: true })).includes('tu'),
      `nodo 60 (${e}): de noche sin vecinos, con lluvia sin farolitos, «esenciales» sin farolitos volando, «ninguno» el estado final; nunca «Tú»`);
  }
  // El arte: el toque, la luz del arco y los farolitos de la red
  const piezas = [F.toqueBloque(15, 738, 2.3), F.toqueBloque(15, 738, 2.3, 2), F.luzDelArco(15, 738, 2.3), F.farolitos(10, 97, 770, 2.3, 59, { hilera: true }), F.farolitos(8, 97, 770, 2.3, 59, { parte: 0 }), F.farolitos(8, 97, 770, 2.3, 59, { parte: 1 })];
  ok(piezas.every((x) => x.caja.length === 4 && x.caja.every(Number.isFinite) && x.caja[2] > 0 && x.caja[3] > 0 && !/style=|NaN|Infinity/.test(x.svg)), 'nodo 60: el toque, la luz y los farolitos: SVG puro con su caja, sin estilo en línea ni NaN');
  eq([F.toqueBloque(1, 1, 1).svg, F.luzDelArco(1, 1, 1).svg].map((x) => (x.match(/<path/g) || []).length), [1, 1], 'nodo 60: un trazo los arcos y uno la luz (cada uno en su capa)');
  ok((F.farolitos(10, 0, 0, 1, 59, { hilera: true }).svg.match(/<path/g) || []).length === 5 && /fi-oro/.test(F.farolitos(10, 0, 0, 1, 59, { hilera: true }).svg) && !/fi-oro/.test(F.farolitos(7, 0, 0, 1).svg),
    'nodo 60: la escalera del millón en cinco trazos (el décimo, de oro); los de siempre, sin oro');
  const cuenta = (x) => (x.svg.match(/h[\d.-]+l/g) || []).length; // un cuerpo por farolito (el trapecio)
  eq([cuenta(F.farolitos(8, 0, 0, 1, 59, { parte: 0 })), cuenta(F.farolitos(8, 0, 0, 1, 59, { parte: 1 }))], [4, 4], 'nodo 60: el halving en dos tandas de cuatro (las que suben y las que se apagan)');
  eq(F.farolitos(7, 97, 770, 2.3), F.farolitos(7, 97, 770, 2.3, 59, {}), 'nodo 60: los farolitos de la fiesta del hito, como antes');
  // Lo que nunca dice: ni la tarjeta ni la tele (palabras enteras)
  const red60 = fs.readFileSync(new URL('../app/static/red.js', import.meta.url), 'utf8');
  const textos = [...red60.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => (m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, ' ')).join(' ').toLowerCase(); // los textos, sin el código de dentro de `${…}`
  const prohibidas = ['bajo', 'baja', 'bajos', 'bajas', 'alto', 'alta', 'altos', 'altas', 'barato', 'barata', 'caro', 'cara', 'buen', 'bueno', 'buena', 'mal', 'malo', 'mala', 'conviene', 'aprovecha', 'lento', 'lenta', 'rápido', 'rápida', 'atrasado', 'atrasada', 'saturada', 'congestionada'];
  eq(prohibidas.filter((p) => new RegExp(`(^|[^a-záéíóúñü])${p}([^a-záéíóúñü]|$)`).test(textos)), [], 'nodo 60: ningún adjetivo sobre las comisiones ni el ritmo en los textos del nodo');
  ok(!/buen momento/.test(textos), 'nodo 60: ni «buen momento»');
  // cielo.js: cuándo puede tocar, lo que pesa el toque y su costumbre (en `true`)
  const raiz = { dataset: {}, toggleAttribute() {}, style: { setProperty() {} } };
  const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
  const C = ctx.window.libroCielo;
  eq([[10, '2026-11-25'], [12.02, '2026-11-25'], [22, '2026-11-25'], [4.9, '2026-11-25'], [5, '2026-11-25'], [10, '2027-03-25'], [10, '2027-03-26'], [10, '2027-03-24']].map(([h, f]) => C.tocaElBloque(f, h)),
    [true, false, false, false, true, false, false, true], 'nodo 60: la campana no toca de 22 a 5, de 12:00 a 12:05 (ya se mece) ni Jueves y Viernes Santo');
  ok(C.costumbres.bloque === true && Object.values(C.pesoToque).every((p) => p.anim === 1 && p.capas <= 4 && p.ms <= 12_000), 'nodo 60: la costumbre encendida y el toque declarado (hasta 4 capas de una animación, 12 s como mucho)');
  C.costumbres.bloque = false;
  ok(!C.tocaElBloque('2026-11-25', 10), 'nodo 60: con la línea en false, la campana no toca con los bloques');
  C.costumbres.bloque = true;
  ok(!C.focos.some((f) => f.id === 'bloque') && !C.ambientales.some((a) => a.id === 'bloque'), 'nodo 60: el toque no es un foco ni un ambiental (no está en el mapa del día)');
}
// ---------------------------------------------------------------- Campamento 50 · cambios grandes al paisaje (205, 206, 207 y 209)
{
  const P = await import('../app/static/arte-pueblo.js');
  const A = await import('../app/static/arte-valle.js');
  const V = await import('../app/static/arte-vecinos.js');
  const nodos = (t) => (t.match(/<(?!\/)[a-zA-Z]/g) || []).length;
  // 232 · La cuarta casa llega casi hasta el borde del lago.
  // La copa cabe entre las dos últimas sin invadir la calle ni el sendero.
  for (const sol of [-1,1]) {
    const t = P.sitiosPueblo({ W:390,H:764,forma:'tel',by:600,bx:55,techo:252,sol,
      pts:[[55,560],[232,477],[120,398],[242,310]], lago:{cx:312,cy:598,rx:62.4,ry:12} });
    const a=t.maqui;
    ok(t.atras.length===4 && a && a.x-a.r>t.atras.at(-2).x && a.x+a.r<t.atras.at(-1).x
      && P.pueblo(t).includes('class="copa v-maqui"'), '232 · el maquilishuat conserva su terraza en 390 px, sol '+sol);
    const baja=P.sitiosPueblo({W:390,H:664,forma:'tel',by:560,bx:55,techo:252,sol,
      pts:[[55,560],[232,477],[120,398],[242,310]],lago:{cx:312,cy:598,rx:62.4,ry:12}});
    const torre=P.cajaIglesia(baja.iglesia.x,baja.iglesia.s,baja.u,baja.yg,sol);
    ok(torre.y0>=563 && baja.maqui,'232 · ni la cruz alcanza el arranque del sendero, sol '+sol);
  }
  const FORMAS50 = [
    { W: 390, H: 764, forma: 'tel', by: 600, bx: 55, pts: [[55, 600], [232, 540], [120, 470], [242, 327]], lago: { cx: 320, cy: 680, rx: 62, ry: 12 }, techo: 270 },
    { W: 768, H: 944, forma: 'tab', by: 780, bx: 150, pts: [[150, 780], [460, 700], [330, 620], [520, 300]], lago: null, techo: 300 },
    { W: 1440, H: 774, forma: 'esc', by: 708, bx: 466, pts: [[466, 708], [860, 610], [500, 480], [890, 62]], lago: null, techo: 400 },
    { W: 1920, H: 880, forma: 'esc', by: 805, bx: 653, pts: [[653, 805], [1080, 700], [700, 560], [1160, 80]], lago: null, techo: 420, escala: 1.2 },
  ];
  for (const c of FORMAS50) for (const sol of [1, -1]) {
    const sit = P.sitiosPueblo({ ...c, sol }), pz = sit.plaza, nom = `${c.W} ${c.forma} sol ${sol}`;
    const g = P.geoKiosko(sit, pz), k = sit.u * pz.s, svg = P.pueblo(sit, { ventanas: 2 });
    // 232 · Toda la nave y el vuelo del kiosco, no sólo el centro de los dos edificios.
    const ig = P.cajaIglesia(sit.iglesia.x, sit.iglesia.s, sit.u, sit.yg, sol);
    const izq = g.kx - g.a * g.k, der = g.kx + g.a * g.k;
    ok(ig.x0 >= sit.x0 && izq - ig.x1 >= k * 0.9 && der < pz.xr, `232 (${nom}): nave entera y paso de luz entre iglesia y kiosco`);
    // Medir el dibujo, no confiar sólo en las reservas del trazado.
    const xs = clase => [...svg.split(`class="${clase}" d="`)[1].split('"')[0].matchAll(/[MLQ](-?\d+\.\d+) /g)].map(m => Number(m[1]));
    const nave = xs('v-ig-lado'), cubierta = [...xs('v-ki-techo'), ...xs('v-ki-techo-s')];
    ok(Math.min(...nave) >= ig.x0 - .06 && Math.max(...nave) <= ig.x1 + .06 && Math.min(...cubierta) >= izq - .06 && Math.max(...cubierta) <= der + .06, `232 (${nom}): cada silueta cabe en su sitio`);
    ok(xs('v-cordel').every(x => x > ig.x1), `232 (${nom}): las guirnaldas respetan la fachada`);
    ok(['v-ig-vitrales', 'v-ig-dorado', 'v-ki-fondo'].every(c => svg.includes(`class="${c}"`)), `232 (${nom}): rosetón, remates y fondo propio del kiosco`);
    // 234 · Las dos pinturas de las bolas se usan en todas las escalas.
    // Las luces comparten trazos con las coronas y los lazos de las fachadas.
    const camino = cl => svg.split(`${cl}" d="`)[1].split('"')[0];
    for (const tono of ['v-pe-0','v-pe-1']) ok((camino(tono).match(/M/g)??[]).length >= 5, `234 (${nom}): bolas y regalos de ${tono}`);
    ok((camino('v-foco-1').match(/Q/g)??[]).length >= 8 && camino('v-foco-0').includes('Z'), `234 (${nom}): guirnaldas y lazos también en los aleros`);
    ok((camino('v-pn').match(/Q/g)??[]).length >= 12 && camino('v-belen-figuras').includes('Q'), `234 (${nom}): ramas curvas y figuras del portal`);
    ok(!/NaN|undefined|Infinity/.test(svg), `234 (${nom}): todas las formas de los adornos tienen medidas finitas`);
    // 205 · el kiosko: en su sitio (entre el atrio y el núcleo de la plaza), con sus tres trazos, y la ceiba en el sitio del árbol.
    ok(['v-ki-techo', 'v-ki-techo-s', 'v-ki-madera', 'v-ceiba-tronco v-sin-navidad', 'copa v-ceiba v-sin-navidad'].every((cl) => svg.includes(`class="${cl}"`)), `plaza 50 (${nom}): el kiosko (tres trazos) y la ceiba (cinco, con su tronco)`);
    ok(Math.abs(pz.xr - pz.x - pz.kU * k) < 0.01 && pz.kU <= P.anchoKiosko(c.forma) && pz.kU >= 10 && g.kx - g.a * g.k >= pz.x && g.kx + g.a * g.k <= pz.xr + 0.01, `plaza 50 (${nom}): el kiosko cabe entero en su sitio, antes del núcleo de la plaza`);
    // Nada sobresale: el remate del kiosko y la copa de la ceiba quedan a 10 px o más por debajo del sendero que pasa encima.
    const muestras = [];
    for (let i = 1; i < c.pts.length; i++) for (let j = 0; j <= 60; j++) muestras.push([c.pts[i - 1][0] + ((c.pts[i][0] - c.pts[i - 1][0]) * j) / 60, c.pts[i - 1][1] + ((c.pts[i][1] - c.pts[i - 1][1]) * j) / 60]);
    const bajo = (x0, x1, yTop) => muestras.every(([x, y]) => !(x > x0 && x < x1) || y <= yTop - 10 || y > sit.yg);
    ok(bajo(g.kx - g.a * g.k, g.kx + g.a * g.k, g.techo), `plaza 50 (${nom}): el kiosko no se acerca al sendero`);
    ok(bajo(g.ceiba.x - g.ceiba.rx * 0.8, g.ceiba.x + g.ceiba.rx * 0.8, sit.yg - g.ceiba.h), `plaza 50 (${nom}): la copa de la ceiba no se acerca al sendero`);
    ok(g.ceiba.h / k >= 15 && g.ceiba.h / k <= P.ALTO_CEIBA && g.ceiba.h / k < 37, `plaza 50 (${nom}): la ceiba mide entre 15 y ${P.ALTO_CEIBA} unidades (menos que la torre de la iglesia: ${(g.ceiba.h / k).toFixed(1)})`);
    // El núcleo no cambió de sitios: el árbol, los faroles y los oseznos se miden desde `xr`.
    const lug = P.lugaresPueblo(sit), w = P.anchoNucleo(c.forma) * k;
    ok(Math.abs(lug.farol[0][0] - (pz.xr + Math.min(3.6*k,w*.42-9*k))) < 0.01 && lug.poste.every(([x],i)=>x===lug.farol[i][0]) && Math.abs(lug.farol[1][0]-(pz.xr+w-k))<.01 && Math.abs(g.ceiba.x - (pz.xr + w * 0.42)) < 0.01 && sit.ninos.every(([x]) => x >= pz.xr), `plaza 50 (${nom}): el núcleo de la plaza se mide desde donde acaba el kiosko`);
    ok(lug.kiosko?.length === 3 && lug.rama[0][1] < sit.yg - 8 * k, `plaza 50 (${nom}): el suelo del kiosko queda anotado (la banda del domingo) y la rama del tecolote, en la copa de la ceiba`);
    // El maquilishuat, en la terraza de atrás (donde la hay y cabe): todo el año, sin esconderse en Navidad.
    if (sit.maqui) ok(svg.includes('class="copa v-maqui"') && sit.maqui.y < sit.yg - 8 * sit.u && sit.maqui.x > pz.xr, `plaza 50 (${nom}): el maquilishuat, en la terraza de atrás`);
    ok(!/style=|NaN/.test(svg), `plaza 50 (${nom}): sin estilos en línea ni NaN`);
  }
  // En la pantalla grande (el pueblo a ×1.35) el sitio del kiosko cede y se conservan las dos casas del frente; a 1920 en la app, las tres.
  {
    const tv = P.sitiosPueblo({ W: 1920, H: 1080, forma: 'esc', by: 988, bx: 576, pts: [[576, 988], [1030, 880], [760, 740], [1100, 110]], lago: null, techo: 420, sol: 1, escala: 1.35 });
    const app = P.sitiosPueblo({ ...FORMAS50[3], sol: 1 }), nc = (o) => o.piezas.filter((q) => q.tipo === 'casa').length;
    ok(nc(tv) === 2 && tv.plaza.kU < 13 && nc(app) === 3 && app.plaza.kU === 13 && tv.x0 >= 14 && app.x0 >= 14, `plaza 50: en la pantalla grande el kiosko cede (${tv.plaza.kU} unidades) y quedan ${nc(tv)} casas del frente; en la app a 1920, ${nc(app)} con el kiosko entero`);
  }
  // El pueblo del teléfono con el kiosko y la ceiba: lo que pesa (medido 114 con seis ventanas; el tope del valle, 300).
  // (437) 142 con la luz del suelo: once son degradados y sus paradas, que no se pintan por sí solos.
  {
    const sit = P.sitiosPueblo({ ...FORMAS50[0], sol: 1 }), n50 = nodos(P.pueblo(sit, { ventanas: 6 }));
    ok(n50 <= 145 && sit.piezas.filter((q) => q.tipo === 'casa').length >= 2, `plaza 50: el pueblo del teléfono pesa ${n50} nodos (145 como mucho) y conserva sus dos casas del frente`);
    // 207 · con el velo fino la calle sube 8 px (el sendero no se mueve); sin él, como siempre.
    const base = { W: 320, H: 490, forma: 'tel', by: 444, bx: 45, pts: [[45, 444], [200, 400], [110, 350], [200, 280]], lago: null, techo: 250, sol: 1 };
    eq([P.sitiosPueblo(base).yg, P.sitiosPueblo({ ...base, alza: true }).yg], [476, 468], 'valle 50 (207): en el teléfono bajo, por pestañas, la calle sube 8 px sobre el velo fino');
    const ac = { W: 844, H: 318, forma: 'acostado', by: 292, bx: 422, pts: [[422, 292], [560, 250]], lago: null, techo: 180, sol: 1 };
    eq([P.sitiosPueblo(ac).yg, P.sitiosPueblo({ ...ac, alza: true }).yg], [306, 297], 'valle 50 (207): acostado, la calle sube 9 px');
  }
  // 206 y 209 · la orilla del lago (solo pantallas anchas): con muelle desde 1920; sin él, la atarraya, el varado y el osezno de la caña.
  {
    const geo = { cx: 1500, cy: 792, rx: 211, ry: 24, k: 1.42 }, osos = (l) => V.svgVecinos(l, { sol: 1 });
    const con = A.orillaLago(geo, { muelle: true, osos }), sin = A.orillaLago(geo, { muelle: false, osos });
    ok(['lo-tabla', 'lo-madera', 'lo-casco', 'lo-borda', 'lo-red', 'lo-malla', 'lo-halo', 'lo-lampara', 'lo-reflejo', 'lo-vara', 'lo-hilo', 'lo-boya', 'lo-llanta', 'lo-onda'].every((cl) => con.includes(`class="${cl}"`)) && con.includes('<g class="lo-cana">') && con.includes('<g class="lo-banistas">'), 'orilla 50: el muelle con su farolito y sus cayucos, la atarraya, el osezno de la caña y los bañistas');
    ok(!/lo-tabla|lo-halo|lo-lampara|lo-reflejo/.test(sin) && sin.includes('lo-red') && sin.includes('lo-cana'), 'orilla 50: sin muelle (1440 px) no hay tablado ni farolito; la atarraya y el osezno, sí');
    ok(nodos(con) <= 26 && nodos(sin) <= 22 && !/style=|NaN|efecto-ambiente/.test(con + sin), `orilla 50: ${nodos(con)} nodos con muelle y ${nodos(sin)} sin él, todo quieto, sin estilos en línea ni NaN`);
    // El muelle queda dentro del óvalo del lago por la punta (también con el agua de la seca, al 84 %) y arranca en la orilla.
    const tabla = con.match(/class="lo-tabla" d="M([\d.]+) ([\d.]+)L([\d.]+) /), x0 = Number(tabla[1]), x1 = Number(tabla[3]);
    ok(x0 < geo.cx - geo.rx * 0.84 && x1 > geo.cx - geo.rx * 0.6 && x1 < geo.cx, `orilla 50: el muelle sale de la orilla izquierda y su punta queda sobre el agua también en la seca (${x0.toFixed(0)}–${x1.toFixed(0)})`);
  }
  // El calendario de la orilla (cielo.js): el osezno de la caña y los bañistas, cada uno con su línea.
  {
    const raiz = { dataset: {}, toggleAttribute() {}, style: { setProperty() {} } };
    const ctx = { document: { documentElement: raiz, addEventListener() {}, visibilityState: 'visible' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setInterval() {}, Intl, Date, Math, Number, Object };
    ctx.window = ctx;
    vm.runInNewContext(fs.readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
    const C = ctx.window.libroCielo;
    // 10 mar 2027, miércoles con escuela; 13 mar, sábado; 10 jul, tarde de lluvia; 27 y 28 mar 2027, Sábado de Gloria y Pascua.
    eq([['2027-03-10', 9], ['2027-03-10', 16], ['2027-03-10', 17.5], ['2027-03-13', 9], ['2027-03-13', 12], ['2027-07-09', 16], ['2027-03-10', 21], ['2027-03-27', 12], ['2027-03-28', 15.9], ['2027-03-27', 9], ['2027-03-27', 16.5], ['2027-03-26', 12]].map(([f, h]) => C.orillaDelLago(f, h)),
      ['', 'cana', '', 'cana', '', C.llueveLaTarde('2027-07-09') ? '' : 'cana', '', 'banistas', 'banistas', '', '', ''], 'orilla 50: el osezno de la caña por la tarde (y sin escuela, por la mañana), nunca de noche; los bañistas, solo el Sábado de Gloria y el Domingo de Pascua de 10 a 16');
    ok(C.orilla.every((o) => o.pesa.capas === 0 && o.pesa.anim === 0) && C.costumbres.orilla === true && C.costumbres.banistas === true, 'orilla 50: poses quietas (0 capas, 0 animaciones), las dos costumbres encendidas');
    ok(C.banistas('2027-03-27') && C.banistas('2027-03-28') && !C.banistas('2027-03-25') && !C.banistas('2026-12-02'), 'orilla 50: los bañistas solo se dibujan esos dos días');
    C.costumbres.orilla = false; C.costumbres.banistas = false;
    eq([C.orillaDelLago('2027-03-10', 16), C.orillaDelLago('2027-03-27', 12), C.banistas('2027-03-27')], ['', '', false], 'orilla 50: con sus líneas en false, nadie en la orilla');
    C.costumbres.orilla = true; C.costumbres.banistas = true;
  }
}
// ---------------------------------------------------------------- Pulido del nodo (dic 2026): la emisión, el latido y el minutero
{
  const L = await import('../app/static/lib.js');
  // La emisión, con las reglas de la red: 50 BTC al principio, la mitad cada 210,000 bloques, en sats enteros.
  const e0 = L.emisionRed(0), e1 = L.emisionRed(209_999), e2 = L.emisionRed(210_000), e5 = L.emisionRed(978_409), fin = L.emisionRed(6_930_000), mas = L.emisionRed(9_000_000);
  eq([e0.era, e0.recompensa, e0.emitidas], [1, 5_000_000_000, 5_000_000_000], 'nodo pulido: el primer bloque, 50 BTC y la era 1');
  eq([e1.era, e1.emitidas, e2.era, e2.recompensa, e2.emitidas, e2.enEra], [1, 210_000 * 5_000_000_000, 2, 2_500_000_000, 210_000 * 5_000_000_000 + 2_500_000_000, 1], 'nodo pulido: en el bloque 210,000 empieza la era 2, con 25 BTC');
  eq([e5.era, e5.recompensa, e5.emitidas, e5.enEra], [5, 312_500_000, 2_012_003_125_000_000, 138_410], 'nodo pulido: en el bloque 978,409, la era 5, 3.125 BTC y 20,120,031.25 BTC emitidos');
  ok(Math.abs(e5.fraccion - 0.95810) < 0.0001 && fin.emitidas === fin.tope && fin.recompensa === 0 && mas.emitidas === fin.tope && mas.fraccion === 1 && Number.isSafeInteger(fin.tope), `nodo pulido: el tope (${fin.tope} sats, algo menos de 21 millones de BTC) se alcanza y no se pasa`);
  eq([L.emisionRed(-5).emitidas, L.emisionRed(NaN).era, L.emisionRed('x').emitidas], [5_000_000_000, 1, 5_000_000_000], 'nodo pulido: una altura rara no rompe la cuenta');
  eq([312_500_000, 5_000_000_000, 1, 156_250_000, 0].map(L.textoRecompensa), ['3.125', '50', '0.00000001', '1.5625', '0'], 'nodo pulido: la recompensa se escribe sin ceros de más');
  // El latido: plano sin bloques; un pico por bloque; dos pegados comparten pico; nunca retrocede ni sale de su caja.
  const xs = (d) => [...d.matchAll(/[MLH](-?[\d.]+)/g)].map((m) => Number(m[1]));
  const ys = (d) => [...d.matchAll(/[ML]-?[\d.]+ (-?[\d.]+)/g)].map((m) => Number(m[1]));
  eq(L.latidoUltimaHora([]), 'M0 9H1000', 'nodo pulido: sin bloques, la línea es plana');
  const d3 = L.latidoUltimaHora([{ x: 1 }, { x: 0.5 }, { x: 0.1 }, { x: 0.104 }]);
  ok((d3.match(/L/g) || []).length === 3 * 4 && xs(d3).every((x, i, a) => x >= 0 && x <= 1000 && (i === 0 || x >= a[i - 1])) && ys(d3).every((y) => y >= 0 && y <= 18), 'nodo pulido: tres picos para cuatro bloques (dos pegados comparten el suyo), de izquierda a derecha y dentro de su caja');
  ok(!/NaN|undefined/.test(L.latidoUltimaHora([{ x: -1 }, { x: 5 }], 300, 20)) && L.latidoUltimaHora(null) === 'M0 9H1000', 'nodo pulido: puntos fuera de 0–1 se recortan; sin lista, plana');
  // Los textos nuevos de la tarjeta siguen la regla del nodo: informan, sin adjetivos ni «tú».
  const html = fs.readFileSync(new URL('../app/static/index.html', import.meta.url), 'utf8'), js = fs.readFileSync(new URL('../app/static/red.js', import.meta.url), 'utf8');
  const nuevos = ['de media, en la red llega un bloque cada 10 min', 'de 21 millones de BTC', 'La emisión'];
  ok(nuevos.every((t) => html.includes(t)) && /BTC nuevos por bloque/.test(js) && /El subsidio por bloque se reduce a la mitad en cada era\./.test(js), 'nodo pulido: el minutero y la emisión están en la tarjeta');
  ok(!/\b(tu|tus|tú)\b/i.test(nuevos.join(' ')) && !/(barat|car[oa]\b|lent|rápid|atrasad|conviene|aprovecha)/i.test(nuevos.join(' ')), 'nodo pulido: sin «tú» y sin opinar');
  const css = fs.readFileSync(new URL('../app/static/styles.css', import.meta.url), 'utf8');
  ok(/html\[data-efectos="todos"\] \.rh-vivo \{ animation: red-late 2\.4s/.test(css) && /@keyframes red-late \{[^}]*transform[^}]*opacity/.test(css) && !/(width|height|left|top|stroke-dash)/.test(css.slice(css.indexOf('@keyframes red-late'), css.indexOf('\n', css.indexOf('@keyframes red-late')))), 'nodo pulido: el punto vivo late solo con «todos», y solo con transform y opacity');
}

// Método de compra: Quantfury (exchange) o billetera. Una compra a la billetera cuenta en «Mi wallet» como un traslado virtual.
{
  const c = (id, fecha, sats, extra = {}) => ({ id, fecha, monto: sats / 1500, precio: 150_000_000, sats, tipo: 'compra', ...extra });
  const t = (id, fecha, sats, sentido = 'a_wallet', extra = {}) => ({ id, fecha, sats, sentido, wallet_id: null, ...extra });
  const cs = [c(1, '2026-01-01', 100_000), c(2, '2026-01-02', 40_000, { destino: 'billetera' }), c(3, '2026-01-03', 5_000, { tipo: 'venta' }),
    c(4, '2026-01-04', 20_000, { destino: 'exchange' }), c(5, '2026-01-05', 20_000), c(6, '2026-01-06', 20_000)];
  const ef = L69.trasladosEfectivos([], cs);
  eq(ef.map((x) => [x.id, x.fecha, x.sats, x.sentido, x.virtual]), [[-2, '2026-01-02', 40_000, 'a_wallet', true]], 'trasladosEfectivos: un traslado virtual por compra a la billetera (id negativo)');
  eq(L69.trasladosEfectivos(null, [c(9, '2026-01-01', 7, { tipo: 'venta', destino: 'billetera', wallet_id: 3 })]).map((x) => [x.id, x.sentido, x.sats, x.wallet_id, x.virtual, x.venta]),
    [[-9, 'a_exchange', 7, 3, true, true]], '(23) una venta desde una wallet cuenta como un «a_exchange» virtual de esa wallet (marcado venta)');
  eq(L69.trasladosEfectivos(null, []), [], 'sin nada, lista vacía');
  const tr0 = [t(1, '2026-01-01', 5)];
  ok(L69.trasladosEfectivos(tr0, [c(1, '2026-01-01', 9)]) === tr0, 'sin compras a la billetera devuelve los mismos traslados');
  const saldo = L69.resumen(cs, null, '2026-02-01').sats;
  eq(L69.ubicacionSats(ef, saldo), { wallet: 40_000, exchange: 155_000, pctWallet: (40_000 / 195_000) * 100, hay: true, partes: [{ id: 0, nombre: 'Mi wallet', sats: 40_000 }] },
    'la compra a la billetera cuenta en la wallet sin traslado');
  // Tres compras en Quantfury y un solo retiro por la suma; y un retiro parcial
  const retiro = L69.trasladosEfectivos([t(10, '2026-01-06', 60_000)], cs);
  eq([L69.ubicacionSats(retiro, saldo).wallet, L69.ubicacionSats(retiro, saldo).exchange], [100_000, 95_000], 'un retiro junta tres compras de Quantfury');
  const parcial = L69.trasladosEfectivos([t(10, '2026-01-06', 25_000)], cs);
  eq([L69.ubicacionSats(parcial, saldo).wallet, L69.ubicacionSats(parcial, saldo).exchange], [65_000, 130_000], 'un retiro parcial deja el resto en el exchange');
  eq(L69.walletNetoDe(parcial, 0), 65_000, 'walletNetoDe cuenta la compra a la billetera en la principal');
  // El destino y los traslados no cambian nada de lo que cuenta compras: saldo, costo, racha, ritmo, «te toca», totales ni suma por etiqueta.
  const sinDestino = cs.map(({ destino, ...x }) => x);
  const rA = L69.resumen(cs, 90_000, '2026-02-01'), rB = L69.resumen(sinDestino, 90_000, '2026-02-01');
  eq(['sats', 'inv', 'promedio', 'racha', 'nCompras', 'nVentas', 'valor', 'gan'].map((k) => rA[k]), ['sats', 'inv', 'promedio', 'racha', 'nCompras', 'nVentas', 'valor', 'gan'].map((k) => rB[k]),
    'el destino no cambia el saldo, el costo promedio, la racha ni los totales');
  const lista = L69.movimientosLista(rA.items, [t(10, '2026-01-06', 60_000, 'a_wallet', { txid: 'ab'.repeat(32) })]);
  const tras = lista.filter((m) => m.tipo === 'traslado');
  eq([tras.length, tras[0].monto, lista.filter((m) => m.tipo === 'compra').length, lista.filter((m) => m.tipo === 'venta').length], [1, null, 5, 1],
    'el traslado (el retiro con su TXID) sale en la lista como traslado: sin dólares y ni compra ni venta');
  eq(L69.sumaEtiqueta(lista), L69.sumaEtiqueta(lista.filter((m) => m.tipo !== 'traslado')), 'un traslado no entra en lo comprado ni lo vendido (suma por etiqueta)');
  eq(L69.filtrarMovimientos(lista, { texto: 'billetera' }).map((m) => m.clave), ['c2'], 'buscar «billetera» encuentra la compra a la billetera');
  eq(L69.filtrarMovimientos(lista, { texto: 'quantfury' }).length, 4, 'buscar «quantfury» encuentra las compras en el exchange (no las ventas ni los traslados)');
  eq([L69.comprobante(rA.items, 2).destino, L69.comprobante(rA.items, 1).destino, L69.comprobante(rA.items, 3).destino], ['billetera', 'exchange', 'exchange'], '(23) el comprobante dice dónde quedó (y una venta, de dónde salió: Quantfury)');
  // El TXID de un traslado no es de una compra, y al revés
  const tx = 'cd'.repeat(32);
  const trTx = [t(10, '2026-01-06', 60_000, 'a_wallet', { txid: tx })];
  eq(L69.txidCruzado(tx, { compras: cs, traslados: trTx, tipo: 'compra' }), { en: 'traslado', n: 1 }, 'una compra con el TXID de un traslado: avisa');
  eq(L69.txidCruzado(tx, { compras: cs, traslados: trTx, tipo: 'venta' }), { en: 'traslado', n: 1 }, 'una venta también');
  eq(L69.txidCruzado(tx, { compras: [c(7, '2026-01-07', 1, { txid: tx })], traslados: [], tipo: 'traslado' }), { en: 'compra', n: 1 }, 'un traslado con el TXID de una compra: avisa');
  eq([L69.txidCruzado('', { compras: cs, traslados: trTx, tipo: 'compra' }), L69.txidCruzado('ef'.repeat(32), { compras: cs, traslados: trTx, tipo: 'compra' })], [null, null], 'sin TXID o con uno nuevo, nada');
}

// Las compras de Quantfury que aún estarían en el exchange (la lista de la hoja de traslado): retiros en orden, lo más antiguo primero.
{
  const c = (id, fecha, sats, extra = {}) => ({ id, fecha, monto: 25, precio: 1, sats, tipo: 'compra', ...extra });
  const t = (id, fecha, sats, sentido = 'a_wallet', extra = {}) => ({ id, fecha, sats, sentido, wallet_id: null, ...extra });
  const cs = [c(1, '2026-01-01', 32_000), c(2, '2026-01-02', 50_000, { destino: 'billetera' }), c(3, '2026-01-08', 30_000), c(4, '2026-01-08', 40_000), c(5, '2026-01-15', 26_000)];
  const saldo = cs.reduce((a, x) => a + x.sats, 0); // 178,000
  const sinRetiros = L69.comprasEnExchange(cs, [], saldo);
  eq(sinRetiros.map((x) => [x.id, x.enExchange]), [[5, 26_000], [4, 40_000], [3, 30_000], [1, 32_000]], 'Quantfury: sin retiros salen todas las del exchange, de la más reciente a la más antigua (mismo día, id mayor primero), sin las de la billetera');
  eq(sinRetiros[0], { id: 5, fecha: '2026-01-15', sats: 26_000, enExchange: 26_000, monto: 25 }, 'Quantfury: cada fila lleva fecha, sats, lo que queda y los dólares');
  const tras = [t(10, '2026-01-10', 50_000)]; // salió lo más antiguo: la del 1 completa y 18,000 de la del 8 (id 3)
  const r = L69.comprasEnExchange(cs, tras, saldo);
  eq(r.map((x) => [x.id, x.enExchange, x.sats]), [[5, 26_000, 26_000], [4, 40_000, 40_000], [3, 12_000, 30_000]], 'Quantfury: un retiro agregado se lleva lo más antiguo; la última queda a medias');
  eq(r.reduce((a, x) => a + x.enExchange, 0), L69.ubicacionSats(L69.trasladosEfectivos(tras, cs), saldo).exchange, 'Quantfury: la suma de lo listado es lo que hay en el exchange');
  eq(L69.comprasEnExchange(cs, L69.trasladosEfectivos(tras, cs), saldo), r, 'Quantfury: si llegan los traslados virtuales, no se cuentan dos veces');
  eq(L69.comprasEnExchange(cs, [t(10, '2026-01-10', 128_000)], saldo), [], 'Quantfury: todo retirado, lista vacía');
  // Sats que volvieron al exchange: hay más en el exchange que en las compras de Quantfury; todas salen enteras.
  const vuelta = L69.comprasEnExchange(cs, [t(10, '2026-01-10', 128_000), t(11, '2026-01-11', 170_000, 'a_exchange')], saldo);
  eq([vuelta.length, vuelta.every((x) => x.enExchange === x.sats)], [4, true], 'Quantfury: con sats de vuelta en el exchange, todas enteras (lo que hay para retirar puede ser más)');
  // Un gasto recorta el saldo y lo de la wallet llena lo demás: no queda nada en el exchange.
  const gasto = [...cs, c(6, '2026-01-20', 128_000, { tipo: 'venta' })];
  eq(L69.comprasEnExchange(gasto, [], 50_000), [], 'Quantfury: con el saldo todo en la billetera tras un gasto, lista vacía');
  eq(L69.comprasEnExchange([c(1, '2026-01-01', 10, { anulada_ts: 5 })], [], 10), [], 'Quantfury: una compra anulada no sale');
  eq([L69.comprasEnExchange(null, null, 0), L69.comprasEnExchange([], [], 100)], [[], []], 'Quantfury: sin compras, nada');
  ok(!('monto' in L69.comprasEnExchange([c(1, '2026-01-01', 10, { monto: 0 })], [], 10)[0]), 'Quantfury: sin dólares, la fila no los lleva');
}
// (70) Traslados entre wallets: el origen baja lo que llegó más la comisión, el destino sube lo que llegó, el exchange no cambia
{
  const W = [{ id: 1, nombre: 'Ledger' }, { id: 2, nombre: 'Trezor' }];
  const base = [{ id: 1, fecha: '2026-01-02', sats: 600_000, sentido: 'a_wallet', wallet_id: null }, { id: 2, fecha: '2026-01-03', sats: 100_000, sentido: 'a_wallet', wallet_id: 1 }];
  const mov = { id: 3, fecha: '2026-01-04', sats: 200_000, sentido: 'entre_wallets', wallet_id: null, wallet_destino_id: 1, comision: null };
  const conCom = { id: 4, fecha: '2026-01-05', sats: 50_000, sentido: 'entre_wallets', wallet_id: 1, wallet_destino_id: 2, comision: 1_500 };
  eq(L69.piernas([mov, conCom]), [{ wallet: 0, sats: -200_000 }, { wallet: 1, sats: 200_000 }, { wallet: 1, sats: -51_500 }, { wallet: 2, sats: 50_000 }], 'entre wallets: dos piernas, la comisión sale del origen');
  eq([L69.walletNetoDe([...base, mov], 0), L69.walletNetoDe([...base, mov], 1)], [400_000, 300_000], 'entre wallets: Mi wallet −200,000 y Ledger +200,000');
  eq(L69.walletNeto([...base, mov]), L69.walletNeto(base), 'entre wallets sin comisión: el total en wallets no cambia');
  const u0 = L69.ubicacionSats(base, 1_000_000, W), u1 = L69.ubicacionSats([...base, mov], 1_000_000, W);
  eq([u0.exchange, u1.exchange, u1.wallet], [300_000, 300_000, 700_000], 'entre wallets sin comisión: el exchange y el total en wallets no cambian');
  // Con comisión: el saldo baja la comisión (el gasto) y las wallets también: el exchange sigue igual
  const u2 = L69.ubicacionSats([...base, mov, conCom], 1_000_000 - 1_500, W);
  eq(u2.exchange, 300_000, 'entre wallets con comisión: el exchange no cambia (el gasto y la comisión bajan a la vez)');
  eq(u2.partes.map((p) => [p.nombre, p.sats]), [['Mi wallet', 400_000], ['Ledger', 248_500], ['Trezor', 50_000]], 'las partes: Trezor (solo destino) también sale, con su nombre');
  eq(L69.walletNetoDe([conCom], 2), 50_000, 'una wallet que solo recibió de otra tiene lo que llegó');
  // Con las compras a la billetera (virtuales) y un movimiento desde «Mi wallet»
  const compras = [{ id: 9, fecha: '2026-01-01', tipo: 'compra', sats: 10_000, monto: 5, precio: 50_000, destino: 'billetera' }];
  const ef = L69.trasladosEfectivos([{ id: 5, fecha: '2026-01-02', sats: 4_000, sentido: 'entre_wallets', wallet_id: null, wallet_destino_id: 1 }], compras);
  eq([L69.walletNetoDe(ef, 0), L69.walletNetoDe(ef, 1), L69.ubicacionSats(ef, 10_000, W).exchange], [6_000, 4_000, 0], 'lo comprado a la billetera se puede mover a otra wallet');
  eq(L69.comprasEnExchange(compras, ef, 10_000, W), [], 'un movimiento entre wallets no toca «Tus compras en Quantfury»');
  // El saldo y el costo salen solo de las compras y ventas: un movimiento entre wallets no los cambia (su comisión es un gasto aparte)
  const R1 = L69.resumen(compras, null, '2026-01-10');
  ok(R1.sats === 10_000 && R1.inv === 5, 'el resumen no mira los traslados (saldo e invertido iguales)');
}
// (70) Detalle de cada wallet: todo lo que entró y salió, con el saldo corrido
{
  const c = (id, fecha, sats, extra = {}) => ({ id, fecha, monto: sats / 1000, precio: 100_000_000, sats, tipo: 'compra', destino: 'billetera', ...extra });
  const entre = (id, fecha, sats, comision, de = null, a = 1) => ({ id, fecha, sats, sentido: 'entre_wallets', wallet_id: de, wallet_destino_id: a, comision });
  // El caso del dueño: compras a la billetera que suman 1,658,518 y cuatro traslados a otra wallet con su comisión de red
  const cs = [c(1, '2026-11-01', 500_000), c(2, '2026-11-08', 600_000), c(3, '2026-11-15', 558_518), c(4, '2026-11-20', 9_999, { tipo: 'venta', destino: 'exchange' })];
  const tr = [entre(11, '2026-11-02', 250_000, 752), entre(12, '2026-11-09', 250_000, 270), entre(13, '2026-11-16', 250_000, 372), entre(14, '2026-11-30', 906_704, 420)];
  const mi = L69.movimientosDeWallet(tr, cs, 0), otra = L69.movimientosDeWallet(tr, cs, 1);
  eq([mi.total, otra.total], [0, 1_656_704], 'detalle: Mi wallet termina en 0 y la otra en 1,656,704 (el caso del dueño)');
  eq(mi.lineas.map((l) => [l.fecha, l.que, l.sats, l.saldo, l.clave]), [
    ['2026-11-01', 'compra', 500_000, 500_000, 'c1'], ['2026-11-02', 'sale', -250_752, 249_248, 't11'],
    ['2026-11-08', 'compra', 600_000, 849_248, 'c2'], ['2026-11-09', 'sale', -250_270, 598_978, 't12'],
    ['2026-11-15', 'compra', 558_518, 1_157_496, 'c3'], ['2026-11-16', 'sale', -250_372, 907_124, 't13'],
    ['2026-11-30', 'sale', -907_124, 0, 't14']], 'detalle: cada compra a la billetera suma, cada salida resta lo que llegó más la comisión, con el saldo corrido');
  eq([mi.lineas[1].llegan, mi.lineas[1].comision, mi.lineas[1].otra], [250_000, 752, 1], 'detalle: la salida dice cuánto llegó, la comisión y a qué wallet');
  eq(otra.lineas.map((l) => [l.que, l.sats, l.saldo, l.otra, 'comision' in l]), [['llega', 250_000, 250_000, 0, false], ['llega', 250_000, 500_000, 0, false], ['llega', 250_000, 750_000, 0, false], ['llega', 906_704, 1_656_704, 0, false]], 'detalle: en la otra wallet, cada llegada suma lo que llegó (sin la comisión) y dice de dónde');
  eq([mi.primeraBajoCero, otra.primeraBajoCero], [-1, -1], 'detalle: nada queda bajo cero');
  ok(!mi.lineas.some((l) => l.clave === 'c4'), 'detalle: una venta no es una línea de la wallet');
  // Un retiro de Quantfury y uno a la wallet nueva (los traslados con el exchange y entre wallets juntos)
  const qf = [c(1, '2026-01-01', 100_000, { destino: 'exchange' }), c(2, '2026-01-02', 50_000, { destino: 'exchange' }), c(3, '2026-01-03', 20_000)];
  const tq = [{ id: 1, fecha: '2026-01-05', sats: 150_000, sentido: 'a_wallet', wallet_id: null }, entre(2, '2026-01-06', 60_000, 200, null, 7),
    { id: 3, fecha: '2026-01-07', sats: 10_000, sentido: 'a_exchange', wallet_id: 7 }, { id: 4, fecha: '2026-01-03', sats: 5_000, sentido: 'a_wallet', wallet_id: 7 }];
  const m0 = L69.movimientosDeWallet(tq, qf, null), m7 = L69.movimientosDeWallet(tq, qf, 7);
  eq(m0.lineas.map((l) => [l.que, l.sats, l.saldo, l.clave]), [['compra', 20_000, 20_000, 'c3'], ['a_wallet', 150_000, 170_000, 't1'], ['sale', -60_200, 109_800, 't2']], 'detalle: con un retiro de Quantfury (+) y la salida a la wallet nueva (−), en orden de fecha');
  eq(m7.lineas.map((l) => [l.fecha, l.que, l.sats, l.saldo]), [['2026-01-03', 'a_wallet', 5_000, 5_000], ['2026-01-06', 'llega', 60_000, 65_000], ['2026-01-07', 'a_exchange', -10_000, 55_000]], 'detalle: la wallet nueva, con su traslado al exchange (−)');
  // El total es siempre lo que la tarjeta cuenta antes de recortar, para cada wallet
  for (const [t, cc, ids] of [[tr, cs, [0, 1]], [tq, qf, [0, 7]]]) {
    for (const i of ids) eq(L69.movimientosDeWallet(t, cc, i).total, L69.walletNetoDe(L69.trasladosEfectivos(t, cc), i), `detalle: el total de la wallet ${i} es walletNetoDe con los traslados efectivos`);
  }
  // Si ya vienen los virtuales, no cuentan dos veces; mismo día, la compra a la billetera va antes que el traslado
  eq(L69.movimientosDeWallet(L69.trasladosEfectivos(tr, cs), cs, 0).total, 0, 'detalle: con los virtuales ya puestos no cuenta dos veces');
  const dia = L69.movimientosDeWallet([entre(1, '2026-02-01', 900, 100)], [c(5, '2026-02-01', 1_000)], 0);
  eq(dia.lineas.map((l) => [l.que, l.saldo]), [['compra', 1_000], ['sale', 0]], 'detalle: el mismo día, primero la compra a la billetera');
  // Lo que no cuadra: una salida de más deja la wallet bajo cero y se dice en qué línea; la tarjeta, en cambio, recorta a cero
  const mal = L69.movimientosDeWallet([entre(1, '2026-02-02', 2_000, 72)], [c(5, '2026-02-01', 1_000)], 0);
  eq([mal.total, mal.primeraBajoCero, L69.ubicacionSats(L69.trasladosEfectivos([entre(1, '2026-02-02', 2_000, 72)], [c(5, '2026-02-01', 1_000)]), 1_000).partes[0].sats], [-1_072, 1, 0], 'detalle: una salida de más queda bajo cero y se marca la línea; la tarjeta enseña 0');
  eq([L69.movimientosDeWallet(null, null).lineas, L69.movimientosDeWallet([], [], 3).total], [[], 0], 'detalle: sin nada, ninguna línea y total 0');
}
// (23) Compras y ventas con su wallet: una compra suma a la wallet elegida; una venta o gasto desde una wallet resta de ella (pierna virtual)
{
  const m = (id, fecha, sats, extra = {}) => ({ id, fecha, monto: sats / 1000, precio: 100_000_000, sats, tipo: 'compra', ...extra });
  const W = [{ id: 7, nombre: 'Ledger' }];
  // El mismo día: la venta (id mayor) va después de la compra y del traslado anotado, como en el servidor (`orden_tras`)
  const cs = [m(1, '2026-03-01', 50_000), m(2, '2026-03-02', 10_000, { destino: 'billetera', wallet_id: 7 }),
    m(3, '2026-03-02', 18_000, { tipo: 'venta', destino: 'billetera', wallet_id: 7, nota: 'regalo' }), m(4, '2026-03-03', 2_000, { tipo: 'venta', destino: 'billetera' })];
  const tr = [{ id: 1, fecha: '2026-03-02', sats: 8_000, sentido: 'a_wallet', wallet_id: 7 }, { id: 2, fecha: '2026-03-01', sats: 5_000, sentido: 'a_wallet', wallet_id: null }];
  const ef = L69.trasladosEfectivos(tr, cs);
  eq(ef.filter((x) => x.virtual).map((x) => [x.id, x.sentido, x.wallet_id, !!x.venta]), [[-2, 'a_wallet', 7, false], [-3, 'a_exchange', 7, true], [-4, 'a_exchange', null, true]],
    '(23) trasladosEfectivos: la compra a Ledger suma a Ledger; las ventas desde Ledger y desde «Mi wallet» restan de la suya');
  const d7 = L69.movimientosDeWallet(tr, cs, 7);
  eq(d7.lineas.map((l) => [l.que, l.sats, l.saldo, l.clave]), [['compra', 10_000, 10_000, 'c2'], ['a_wallet', 8_000, 18_000, 't1'], ['venta', -18_000, 0, 'c3']],
    '(23) detalle: el mismo día, la compra, el retiro y al final la venta desde la wallet (−, con su clave de compra)');
  eq(d7.primeraBajoCero, -1, '(23) detalle: así nada baja de cero');
  eq(L69.movimientosDeWallet(tr, cs, 0).lineas.map((l) => [l.que, l.sats, l.saldo]), [['a_wallet', 5_000, 5_000], ['venta', -2_000, 3_000]], '(23) detalle: «Mi wallet» con su gasto');
  const R = L69.resumen(cs, null, '2026-04-01');
  const u = L69.ubicacionSats(ef, R.sats, W);
  eq([R.sats, u.exchange, u.partes.map((p) => [p.nombre, p.sats])], [40_000, 37_000, [['Mi wallet', 3_000], ['Ledger', 0]]], '(23) ubicación: el exchange no cambia por una venta desde una wallet');
  const sinVentas = L69.ubicacionSats(L69.trasladosEfectivos(tr, cs.slice(0, 2)), L69.resumen(cs.slice(0, 2), null, '2026-04-01').sats, W);
  eq(sinVentas.exchange, u.exchange, '(23) …lo mismo que sin las ventas desde las wallets');
  for (const id of [0, 7]) eq(L69.movimientosDeWallet(tr, cs, id).total, L69.walletNetoDe(ef, id), `(23) detalle: el total de la wallet ${id} sigue siendo walletNetoDe`);
  eq(L69.comprasEnExchange(cs, tr, R.sats, W).map((x) => [x.id, x.enExchange]), [[1, 37_000]], '(23) «Tus compras en Quantfury»: solo la de Quantfury, con lo que queda allí');
  // La lista: una venta desde una wallet se busca como «billetera»; el comprobante dice de dónde salió
  const lista = L69.movimientosLista(cs, []);
  eq(L69.filtrarMovimientos(lista, { texto: 'billetera' }).map((x) => x.clave).sort(), ['c2', 'c3', 'c4'], '(23) buscar «billetera» encuentra la compra a Ledger y las ventas desde una wallet');
  const cp = L69.comprobante(R.items, 3);
  eq([cp.tipo, cp.destino, cp.wallet_id], ['venta', 'billetera', 7], '(23) el comprobante de una venta desde Ledger lo dice');
  eq([L69.comprobante(R.items, 1).destino, L69.comprobante(R.items, 1).wallet_id], ['exchange', null], '(23) y el de una compra en Quantfury, también');
  ok(L69.ordenTraslados({ id: -3, fecha: '2026-03-02', venta: true }, { id: 1, fecha: '2026-03-02' }) > 0 && L69.ordenTraslados({ id: -2, fecha: '2026-03-02' }, { id: 1, fecha: '2026-03-02' }) < 0,
    '(23) ordenTraslados: compras virtuales, anotados, ventas virtuales');
}
// La simulación es independiente del libro, del perfil y de la fase de la luna.
{
  const { distanciaMeta, primerasLlegadas, simularAportes } = await import('../app/static/lib.js');
  const pasos = [70000, 260000, 510000, 95000, 260000, 755000].map((satsAcum, i) => ({ satsAcum, fecha: `2025-08-0${[1, 2, 2, 2, 3, 4][i]}` }));
  eq(primerasLlegadas(pasos), [{ fecha: '2025-08-02', etapas: [100000, 250000, 500000], cierre: 95000 }, { fecha: '2025-08-04', etapas: [750000], cierre: 755000 }], 'mapa histórico: tres primeras llegadas en un día, una venta y un segundo cruce sin duplicar');
  eq(primerasLlegadas(pasos.slice(0, 1)), [], 'mapa histórico: al anular las subidas ya no hay postales');
  eq(primerasLlegadas([{ fecha: '2026-01-02', satsAcum: 260000 }])[0].etapas, [100000, 250000], 'mapa histórico: una compra puede cruzar dos etapas');
  eq(primerasLlegadas(pasos.slice(4)).map((dia) => dia.etapas), [[100000, 250000], [500000, 750000]], 'mapa histórico: al corregir cambia la fecha del primer cruce');
  eq(primerasLlegadas([]), [], 'mapa histórico: sin movimientos');
  const d = distanciaMeta(750000, 1e6, 80000);
  eq([d.falta, d.btc, d.dolares, d.avance], [250000, '0.00250000', 200, .75], 'metas: equivalencias exactas de la distancia');
  eq(distanciaMeta(1e8, 1.25e8, null), { falta: 25000000, btc: '0.25000000', dolares: null, avance: .8 }, 'metas: la ruta sigue después de un bitcoin sin precio');
  eq(distanciaMeta(1e6, 1e5, 89000).falta, 0, 'metas: nunca se informa una distancia negativa');
  eq(simularAportes(250000, 50, 'usd', 80000, 'semana', '2026-02-01'), { aporte: 62500, n: 4, fecha: '2026-03-01' }, 'metas: cuatro semanas con precio fijo');
  eq(simularAportes(20001, 10000, 'sats', null, 'dos-semanas', '2026-01-01'), { aporte: 10000, n: 3, fecha: '2026-02-12' }, 'metas: tres aportes quincenales de catorce días');
  eq(simularAportes(5, 6, 'sats', null, 'mes', '2024-01-31').fecha, '2024-02-29', 'metas: un mes desde el 31 en año bisiesto');
  eq(simularAportes(60, 1, 'sats', null, 'mes', '2026-02-01').fecha, '2031-02-01', 'metas: incluye cinco años');
  eq(simularAportes(61, 1, 'sats', null, 'mes', '2026-02-01').fecha, null, 'metas: sin promesas a más de cinco años');
  eq(simularAportes(10000, 1, 'usd', 78000, 'mes', '2026-02-01').aporte, 1282, 'metas: se trunca el aporte en sats completos, sin subirlo');
  eq(simularAportes(10000, 25, 'usd', null, 'mes'), null, 'metas: los dólares necesitan un precio');
  for (const x of [-100, 0, .1, NaN, Infinity, 1e24]) eq(simularAportes(35, x, 'sats', null, 'mes'), null, 'metas: se rechazan sats que no sean enteros positivos seguros');
  eq(simularAportes(100, 1.234, 'usd', 75000, 'mes'), null, 'metas: dólares en centavos');
  eq(simularAportes(100, 1, 'btc', 75000, 'mes'), null, 'metas: unidad desconocida');
  eq(simularAportes(100, 10000, 'sats', 75000, 'día'), null, 'metas: periodo desconocido');
}
// 89 · Una visita prevalece sobre el aviso incluso con otra pestaña del libro abierta.
{
  let aviso, espera, frente, nAvisos = 0;
  const eventos = {}, ventanas = [{ url: 'https://libro.test/', focus: () => { frente = 'libro'; } }];
  const self = {
    clients: { matchAll: async () => ventanas },
    registration: { showNotification: (titulo, datos) => { aviso = { titulo, ...datos }; nAvisos++; } },
    addEventListener: (e, f) => { eventos[e] = f; },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../app/static/sw.js', import.meta.url), 'utf8'), { self, URL });
  const enviar = () => {
    eventos.push({ data: { json: () => ({ titulo: 'Compra', cuerpo: '200 sats', acciones: ['anotar'] }) }, waitUntil: (p) => { espera = p; } });
    return espera;
  };
  await enviar();
  eq([aviso.titulo, aviso.body, aviso.actions[0].action], ['Compra', '200 sats', 'anotar'], '89 · aviso normal sin visitas');
  ventanas.push({ url: 'https://libro.test/ambiente?motor=svg', focus: () => { frente = 'visitas'; } });
  await enviar();
  eq([aviso.titulo, aviso.body, aviso.silent, aviso.actions, nAvisos], ['Libro DCA', undefined, true, undefined, 2], '89 · con visitas no se exponen ni la compra ni su acción');
  eventos.notificationclick({ notification: { data: aviso.data, close() {} }, waitUntil: (p) => { espera = p; } });
  await espera;
  eq(frente, 'visitas', '89 · pulsar el aviso no devuelve al libro privado');
  ventanas.pop();
  ventanas.push({ url: 'https://libro.test/?motor=svg#discreto', focus: () => { frente = 'cubierta'; } });
  await enviar();
  eq([aviso.titulo, aviso.body, aviso.silent, aviso.actions, aviso.data.url], ['Libro DCA', undefined, true, undefined, '/#discreto'], '86 · respeta la cubierta en una pestaña');
  eventos.notificationclick({ notification: { data: aviso.data, close() {} }, waitUntil: (p) => { espera = p; } });
  await espera;
  eq(frente, 'cubierta', '86 · el aviso vuelve al libro cubierto');
  ventanas.pop();
  ventanas.push({ url:'https://libro.test/visita#pase-de-prueba',focus:()=>{frente='paisaje';} });
  await enviar();
  eq([aviso.titulo,aviso.body,aviso.silent,aviso.actions,aviso.data.url],['Libro DCA',undefined,true,undefined,'/visita'],'266 · con el paisaje en primer plano se ocultan las compras y la clave');
  const pulsar=async()=>{
    eventos.notificationclick({ action:'anotar',notification:{data:aviso.data,close(){}},waitUntil:p=>{espera=p;} });
    await espera;
  };
  await pulsar();
  eq(frente,'paisaje','266 · ni una acción pendiente lleva de la invitación al libro');
  ventanas.pop();
  self.clients.openWindow=(url)=>{frente=url;};
  await pulsar();
  eq(frente,'/visita','266 · con la visita cerrada solo se abre la portada sin invitación');
}

console.log(`OK ${n} comprobaciones`);
