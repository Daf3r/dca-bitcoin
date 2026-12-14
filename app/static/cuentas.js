// El cierre concilia valores en centavos. Una comisión entre wallets
// se reconoce por el id de la salida. La transferencia nunca se suma
// como ingreso ni se vuelve a descontar de la posición.
import {comisionesDeRed,etapaCelebrada,etapaDestacada,enPausa,montoHabitual,precioDelDia,sumarDias,sumarMeses} from './lib.js';

/** @typedef {import('./lib.js').MovimientoAcumulado} Item
 * @typedef {import('./lib.js').Traslado} Traslado
 * @typedef {{items:Item[],traslados:Traslado[],precio:number|null,historico:[string,number][],hoy:string,desde:string,hasta:string}} Corte
 */
const centavos=v=>Math.round(v*100);
const positivo=v=>Number.isFinite(v)&&v>0;

/** @param {string} mes @param {string} hoy */
export function limitesMes(mes,hoy){
  if(!/^\d{4}-(0[1-9]|1[012])$/.test(mes)||mes>hoy.slice(0,7)||mes<'2009-01')return null;
  const desde=mes+'-01';
  return {desde,hasta:hoy.startsWith(mes)?hoy:sumarDias(sumarMeses(desde,1),-1)};
}

// Se redondean por separado los dos valores que verá la persona.
// Con saldo nulo sí conocemos el valor, incluso si no hubo cierre.
function valorar(sats,precio){
  if(sats===0)return 0;
  if(!positivo(precio))return null;
  const centimos=centavos(precio);
  if(!Number.isSafeInteger(centimos)||centimos===0)return null;
  const valor=Number((BigInt(sats)*BigInt(centimos)+50_000_000n)/100_000_000n);
  return Number.isSafeInteger(valor)?valor:null;
}

/** Los extremos determinan el cambio, aunque falten velas intermedias.
 * Se usa el importe real anotado en cada entrada o salida. El resto es
 * el cambio de precio entre los puntos de intercambio y de valoración,
 * con el redondeo de esos importes. No es la ganancia fiscal.
 * @param {Corte} datos
 */
export function cierre({items,traslados,precio,historico,hoy,desde,hasta}){
  const precios=new Map(historico);
  const comisiones=comisionesDeRed(traslados);
  let inicial=0,saldo=0,maximo=0;
  let aportes=0,extras=0,compras=0,salidas=0,red=0,redSats=0,salidaSats=0;
  const etapas=[];
  for(const m of items){
    if(m.fecha>hasta)break;
    saldo=m.satsAcum;
    if(m.fecha<desde)inicial=saldo;
    else if(m.tipo==='venta'){
      if(comisiones.has(m.id)){red+=centavos(m.monto);redSats+=m.sats;}
      else {salidas+=centavos(m.monto);salidaSats+=m.sats;}
    }else{
      compras++;
      aportes+=centavos(m.monto);
      if(m.extra)extras+=centavos(m.monto);
      const hito=etapaCelebrada(maximo,saldo);
      if(hito)etapas.push(hito);
    }
    maximo=Math.max(maximo,saldo);
  }
  const principio=valorar(inicial,precios.get(sumarDias(desde,-1)));
  const final=valorar(saldo,hasta===hoy?precio:precios.get(hasta));
  const cambio=principio==null||final==null?null:final-principio;
  const mercado=cambio==null?null:cambio-aportes+salidas+red;
  const dias=(Date.parse(hasta)-Date.parse(desde))/864e5+1;
  let conPrecio=hasta===hoy&&positivo(precio)?1:0;
  for(const [f,p] of precios)if(f>=desde&&f<=hasta&&f!==hoy&&positivo(p))conPrecio++;
  return {inicial,saldo,compras,salidaSats,redSats,aportes,extras,salidas,red,principio,final,cambio,mercado,
    diasSinPrecio:dias-conPrecio,etapa:etapaDestacada(etapas)??null};
}

/** Los retiros solo mueven el lugar donde se custodian los sats. La
 * primera llegada a una etapa se conserva después de una venta.
 * @param {Item[]} items @param {Traslado[]} traslados @param {string} mes */
export function agenda(items,traslados,mes){
  /** @type {Map<string,{etapa:number|null,red:number,traslados:number,retiros:number,regreso:number,entre:number,extras:number}>} */
  const dias=new Map();
  const red=comisionesDeRed(traslados);
  function ficha(fecha){
    const actual=dias.get(fecha);
    if(actual)return actual;
    const dato={etapa:null,red:0,traslados:0,retiros:0,regreso:0,entre:0,extras:0};
    dias.set(fecha,dato);
    return dato;
  }
  let maximo=0;
  for(const m of items){
    if(m.fecha.startsWith(mes)){
      const dia=ficha(m.fecha);
      if(m.tipo==='venta'){
        if(red.has(m.id))dia.red+=m.sats;
      }else{
        if(m.extra)dia.extras++;
        const etapa=etapaCelebrada(maximo,m.satsAcum);
        if(etapa)dia.etapa=dia.etapa?etapaDestacada([dia.etapa,etapa]):etapa;
      }
    }
    maximo=Math.max(maximo,m.satsAcum);
  }
  for(const t of traslados){
    if(!t.fecha.startsWith(mes)||t.anulada_ts)continue;
    const dia=ficha(t.fecha);
    dia.traslados++;
    if(t.sentido==='a_wallet')dia.retiros+=t.sats;
    if(t.sentido==='a_exchange')dia.regreso+=t.sats;
    if(t.sentido==='entre_wallets')dia.entre+=t.sats;
  }
  return dias;
}

/** Se compara con el cierre UTC de la fecha exacta o el precio de hoy.
 * El libro no guarda la comisión de compra por separado. La diferencia
 * puede incluir hora, precio de ejecución, comisión y redondeo.
 * @param {import('./lib.js').Movimiento} c @param {[string,number][]} historico
 * @param {number|null} precio @param {string} hoy */
export function referencia(c,historico,precio,hoy){
  if(c.tipo!=='compra'||c.fecha>hoy)return null;
  const dato=precioDelDia(c.fecha,historico,precio,hoy);
  const actual=c.fecha===hoy;
  if(!dato||(!actual&&dato.dia!==c.fecha))return null;
  const usd=centavos(dato.precio),monto=centavos(c.monto);
  if(![usd,monto].every(n=>Number.isSafeInteger(n)&&n>0))return null;
  const estimados=Number(BigInt(monto)*100_000_000n/BigInt(usd));
  if(!Number.isSafeInteger(estimados))return null;
  return {estimados,diferencia:c.sats-estimados,precio:usd/100,actual};
}

/** @param {number} saldo @param {string} texto */
export function cuadrar(saldo,texto){
  const s=texto.trim();
  if(!/^(?:\d{1,16}|\d{1,3}([, ])\d{3}(?:\1\d{3})*)$/.test(s))return null;
  const cantidad=Number(s.replace(/[, ]/g,''));
  if(cantidad>2_100_000_000_000_000||!Number.isSafeInteger(cantidad-saldo))return null;
  return cantidad-saldo;
}

/**
 * @typedef {{desde:string,hasta:string}} Pausa
 * @typedef {{semanal:number,dia:number,extras:number,pausa:Pausa|null}} Plan
 */
export {enPausa};

// Estimación para rellenar el formulario, nunca una suscripción automática.
// Los empates de día se resuelven a favor de la costumbre más reciente.
/** @param {Item[]} items */
export function propuesta(items){
  const dias=[0,0,0,0,0,0,0];
  const recientes=items.filter(c=>c.tipo!=='venta'&&!c.extra).slice(-12).reverse();
  for(const c of recientes)dias[new Date(c.fecha).getUTCDay()]++;
  const mas=Math.max(...dias);
  const dia=recientes.map(c=>new Date(c.fecha).getUTCDay()).find(d=>dias[d]===mas)??1;
  const habitual=montoHabitual(items);
  return {dia,semanal:habitual==null?null:centavos(habitual),extras:0,pausa:null};
}

/** @param {Plan} plan @param {Item[]} items @param {string} periodo */
export function presupuesto(plan,items,periodo){
  const inicio=periodo+'-01';
  const primerDia=new Date(inicio).getUTCDay();
  const fechas=[],omitidas=[];
  for(let f=sumarDias(inicio,(plan.dia-primerDia+7)%7);f.startsWith(periodo);f=sumarDias(f,7)){
    (enPausa(plan,f)?omitidas:fechas).push(f);
  }
  let anotado=0,extras=0;
  for(const c of items){
    if(c.tipo==='venta'||!c.fecha.startsWith(periodo))continue;
    const pagado=centavos(c.monto);
    anotado+=pagado;
    if(c.extra)extras+=pagado;
  }
  const mes=fechas.length*plan.semanal+plan.extras;
  return {mes,fechas,omitidas,anotado,extras,disponible:mes-anotado};
}
