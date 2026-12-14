// Pruebas relativas al trabajo realizado, sin umbrales que dependan del equipo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{muestra:true,efectos:'todos',dia:'2026-12-14',hora:21});
  const solicitudes=new Map();
  p.on('request',r=>{
    const ruta=new URL(r.url()).pathname;
    solicitudes.set(ruta,(solicitudes.get(ruta)??0)+1);
  });
  let soltar;
  const espera=new Promise(ok=>{soltar=ok;});
  await p.route('**/styles.css*',async ruta=>{await espera;await ruta.continue();},{times:1});
  const completa=abrir();
  await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
  const temprano=await p.evaluate(()=>({
    tarjeta:document.querySelector('#toca-txt').getBoundingClientRect().width>0,
    otros:document.querySelector('#principal').inert,
    montana:!!document.querySelector('#m-yo'),
  }));
  soltar();
  await completa;
  assert.deepEqual(temprano,{tarjeta:true,otros:true,montana:false});
  for(const ruta of ['/api/yo','/api/precio','/api/compras'])assert.equal(solicitudes.get(ruta),1,ruta);
  const tarjeta=await p.locator('#toca').evaluate(el=>{
    const quien=el.querySelector('strong');
    return {
      lineas: Math.round(quien.getBoundingClientRect().height/parseFloat(getComputedStyle(quien).lineHeight)),
      fecha:el.querySelector('time')?.dateTime,
    };
  });
  assert.equal(tarjeta.lineas,1,'la racha conserva su propio renglón');
  assert.match(tarjeta.fecha,/^\d{4}-\d\d-\d\d$/);
  const estado=await p.evaluate(async()=>{
    const modulo=n=>import(document.querySelector(`link[rel=modulepreload][href^="/${n}.js"]`).href);
    const {pintarOdometro}=await modulo('odometro');
    const {consultarPrecio}=await modulo('datos');
    const {S}=await modulo('estado');
    const el=document.createElement('div');
    document.body.append(el);
    const ancho=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetWidth');
    let lecturas=0;
    Object.defineProperty(HTMLElement.prototype,'offsetWidth',{...ancho,get(){
      if(el.contains(this)) lecturas++;
      return ancho.get.call(this);
    }});
    try {pintarOdometro(el,102,89,String);}
    finally {Object.defineProperty(HTMLElement.prototype,'offsetWidth',ancho);}
    const giros=el.getAnimations({subtree:true}).length;
    const texto=el.querySelector('.sr').textContent;
    el.remove();
    const titulo=document.querySelector('#t-meta');
    const precio=S.precio;
    const anterior=titulo.firstChild;
    await consultarPrecio();
    if (S.precio!==precio) throw Error('Se necesita una cotización fija.');
    return {lecturas,giros,texto,estable:titulo.firstChild===anterior};
  });
  assert.deepEqual(estado,{lecturas:0,giros:2,texto:'89',estable:true});
  await cerrar();
  console.log('305 · Odómetro sin forzar medidas y consulta sin rehacer la portada');
} finally {await b.close();s.parar();}
