// Contextos nuevos y libros desechables para la segunda expedición.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import net from 'node:net';
import { setTimeout as esperar } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { calma } from './calma.mjs';

export const raiz = fileURLToPath(new URL('..', import.meta.url));
/** El último día de los libros de prueba. La racha y los plazos se cuentan desde hoy, así que el navegador vive en ese mismo día:
 * con el día real, las mismas compras salían atrasadas a la semana siguiente. `p.clock` sigue mandando donde se usa.
 * Lo que compara fechas con el servidor (que está en el día real) pide `diaReal`; lo que necesita otra semana, su día en `hoy`. */
export const DIA_DATOS = '2026-12-12';
function diaDeLosDatos(dia) {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/El_Salvador' }).format(Date.now());
  const salto = Date.parse(dia) - Date.parse(hoy); // días enteros: la hora y `Date.now()` (que se compara con el servidor) son las reales
  window.Date = new Proxy(Date, { construct: (D, args, nuevo) => Reflect.construct(D, args.length ? args : [D.now() + salto], nuevo) });
}
export async function servidor(escenario='anio', cwd=raiz, red='al-dia', mundo=process.env.MUNDO) {
  const puerto = await new Promise(resolve=>{
    const s=net.createServer().listen(0,'127.0.0.1',()=>{
      const {port}=s.address();
      s.close(()=>resolve(port));
    });
  });
  // Al arrancar dos libros a la vez, un 200 de otro servidor en ese puerto no vale (61, 891).
  const url='http://127.0.0.1:'+puerto, id=randomUUID();
  const hijo=spawn(process.env.PYTHON||'python3',['tests/servidor_prueba.py',String(puerto),escenario],{
    cwd,env:{...process.env,PRUEBA_ID:id,FECHA_PRUEBA:DIA_DATOS,RED:red,...(mundo&&{MUNDO:mundo})},stdio:'ignore'
  });
  const parar=()=>hijo.kill();
  for(let i=0;i<100;i++){
    try{
      const r=await fetch(url+'/healthz');
      if(r.ok && r.headers.get('x-prueba-id')===id) return {url,parar};
    }catch{ /* iniciando */ }
    if(hijo.exitCode!=null) break;
    await esperar(140);
  }
  parar();
  throw new Error('No se pudo abrir el libro de prueba.');
}

/** Cada diez minutos, a los :05, la tele tiene su función y se lleva la cámara. A la prueba que la mueve a mano se le pone la hora de la máquina en los :06, y de ahí camina: nueve minutos libres. Sin esto, a la que arranca justo antes de una función se la quita a medio camino. */
export const SIN_FUNCION=()=>{const reloj=Date.now.bind(Date),hoy=reloj(),falta=360e3-hoy%600e3;Date.now=()=>reloj()+falta;};

/** (879) La `escala` de lo que se pinta de verdad sin tarjeta gráfica: la misma ventana con la cuarta parte de los puntos. Con el valle ya con textura, a escala 1 cada cuadro tardaba el doble. */
export const PINTADA=process.env.CAPTURAS?1:.5;
export async function pagina(browser,url,{width=390,height=844,escala=1,lector=false,muestra=false,tema='claro',hora='12',dia='2026-03-10',efectos='todos',config={},movil=width<500,diaReal=false,hoy=DIA_DATOS}={}){
  const ctx=calma(await browser.newContext({viewport:{width,height},deviceScaleFactor:escala,isMobile:movil,hasTouch:movil,timezoneId:'America/El_Salvador',locale:'es-SV'}));
  // (650) `MUNDO=reino`: la misma prueba con otro mapa. Quien pide el valle de siempre recibe el de ese mundo (valle3d/mundos.mjs).
  if(process.env.MUNDO&&process.env.MUNDO!=='valle')await ctx.route('**/valle-3d.js*',r=>r.continue({url:r.request().url().replace('/valle-3d.js',`/valle-3d-${process.env.MUNDO}.js`)}));
  const data=lector?{usuario:'Ana',clave:'lectora-de-prueba'}:{usuario:muestra?'Luna':'Daf3r',clave:'clave-de-prueba-12'};
  if(!diaReal)await ctx.addInitScript(diaDeLosDatos,hoy);
  assert.ok((await ctx.request.post(url+'/api/login',{headers:{Origin:url,'X-Libro':'1'},data})).ok());
  const p=await ctx.newPage();
  // Con el valle en 3D pintado por software (el CI), la página está ocupada mucho más que de costumbre.
  p.setDefaultTimeout(config.tresd==='3d'?65000:12000);
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(url+'/'))errores.push('Origen externo');});
  const envios=new Set();
  p.on('request',r=>{if(r.method()!=='GET')envios.add(r);});
  for(const fin of ['requestfinished','requestfailed'])p.on(fin,r=>envios.delete(r));
  await p.addInitScript(cfg=>{
    for(const [k,v] of Object.entries(cfg)) localStorage.setItem('libro.'+k,v);
  },{tema,hora,dia,efectos,'avisos.preguntado':'1',madrugada:'0',...config});
  async function abrir(ruta='/?motor=svg'){
    // (499) `?motor=` pide el dibujo: la prueba que elige el 3D lo dice también en la dirección.
    if(config.tresd==='3d'&&/[?&]motor=/.test(ruta)&&!/[?&]valle=/.test(ruta))ruta=ruta.replace(/([?&])motor=/,'$1valle=3d&motor=');
    // Con el motor y sin tarjeta gráfica (el CI), pintar la primera vista deja la página ocupada mucho más que el margen normal.
    const margen=ruta.includes('motor=pixi')?{timeout:65000}:{};
    await p.goto(url+ruta,{waitUntil:'domcontentloaded',...margen});
    await p.waitForFunction(()=>document.querySelector('#m-yo') && document.querySelector('#sk-cards').hidden,null,margen)
      .catch(e=>{throw new Error(`No terminó de abrir ${ruta} a ${width}×${height}. ${errores.join(' · ')||'Sin errores en la página'}. ${e.message}`,{cause:e});});
    // `fonts.ready` también se cumple si la letra aún no se pidió: con el CI ocupado se medía la de reserva, más ancha, y un renglón se partía.
    const letras=await p.evaluate(async()=>(await Promise.all(['500 16px Bricolage','600 20px Fraunces'].map(l=>document.fonts.load(l)))).map(l=>l.length));
    assert.ok(letras.every(Boolean),'La letra de la app no cargó: las medidas no valdrían');
    await esperar(1250);
    // Al cerrar la bienvenida la app guarda «visto» y, con la respuesta, marca las novedades: con el CI ocupado ese segundo envío llegaba
    // cuando la prueba ya contaba lo que se escribe. Se espera a que no haya ventanas ni envíos, dos veces seguidas.
    let calma=2;
    for(let i=0;i<24;i++){
      const ventana=await p.locator('dialog[open]').count();
      calma=ventana||envios.size?0:calma+1;
      if(calma>2)break;
      if(ventana)await p.keyboard.press('Escape');
      await esperar(ventana?250:120);
    }
  }
  async function foto(nombre){
    if(!process.env.CAPTURAS) return;
    await mkdir(process.env.CAPTURAS,{recursive:true});
    await esperar(410);
    await p.screenshot({path:process.env.CAPTURAS+'/'+nombre+'.png',scale:'css'});
  }
  async function cerrar(){ await ctx.close();assert.deepEqual(errores,[]); }
  return {p,abrir,foto,cerrar};
}

/** La superficie del control debe crecer con la letra, también con el móvil estrecho.
 * Se mide la caja sin el efecto pasajero de pulsación. El barrido semanal mide la vista final. */
export async function comprobarToque(p, selectores) {
  const problemas = await p.evaluate(lista => {
    const minimo = Math.max(48, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--toque')));
    return lista.flatMap(selector => {
      const el = document.querySelector(selector);
      if (!el) return [selector + ' ausente'];
      return Math.min(el.offsetWidth, el.offsetHeight) >= minimo ? []
        : [selector + ' ' + el.offsetWidth + '×' + el.offsetHeight + ' de ' + minimo + ' px'];
    });
  }, selectores);
  assert.deepEqual(problemas, []);
}
/** Deja la sala sin ningún cuadro abierto (504): se cierra tocando el que está elegido. */
export const cerrarCuadro = async (p) => { const b = p.locator('#dh-vistas [aria-pressed="true"]'); if (await b.count()) await b.click(); };
/** El bosque del año (la postal, los días de compra y los pinos) va plegado bajo la cordillera. */
export const abrirBosque = async (p) => { if (!await p.locator('#dh-bosque').evaluate((d) => d.open)) await p.click('#dh-bosque > summary'); };
