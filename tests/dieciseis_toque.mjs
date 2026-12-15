// 361 · El primer toque del libro no depende de tres interiores.
// La misma descarga sirve para la espera anticipada y para el propio botón.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('anio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:412,height:823,hora:14,efectos:'ninguno',
    config:{'pueblo.casa':JSON.stringify({pared:'jade',teja:'pino'})},
  });
  const visitas=['paseo','interiores','observatorio'];
  const puertas={};
  for (const nombre of visitas) {
    let soltar;
    const espera=new Promise(fin=>{soltar=fin;});
    puertas[nombre]={soltar,peticiones:[]};
    await p.route('**/'+nombre+'.js*',async r=>{
      puertas[nombre].peticiones.push(r.request().url());
      await espera;
      await r.continue();
    });
  }
  const mostrar=nombre=>p.waitForFunction(n=>document.querySelector('#espera-vista').textContent.includes(n),nombre);
  const libre=()=>p.waitForSelector('#espera-vista:empty',{state:'attached'});
  const ir=nombre=>p.tap('#pestanas [data-pestana="'+nombre+'"]');
  try {
    await abrir();
    assert.equal(await p.locator('#montana[data-pared="jade"][data-teja="pino"]').count(),1);
    const version=await p.$eval('script[src*="/app.js"]',e=>new URL(e.src).search);
    assert.match(version,/^\?v=[a-f0-9]+$/);
    await p.tap('#m-pueblo');
    await mostrar('pueblo');
    await p.tap('#s-ocultar');
    await p.waitForSelector('#d-privado[open]');
    await libre();
    await p.tap('#pr-abrir');
    await p.waitForSelector('html:not([data-discreto])',{state:'attached'});
    await p.tap('#m-pueblo');
    await mostrar('pueblo');
    await p.tap('#anotar');
    await p.waitForSelector('#hoja-cerrar');
    await libre();
    puertas.paseo.soltar();
    await p.tap('#hoja-cerrar');
    await p.waitForSelector('#hoja',{state:'hidden'});
    await ir('movimientos');
    await p.waitForSelector('#principal[data-pestana="movimientos"]');
    assert.equal(await p.isVisible('#d-pueblo'),false);

    await ir('graficos');
    await p.tap('#ob-atajo');
    await mostrar('Observatorio');
    await p.keyboard.press('Escape');
    await libre();
    puertas.observatorio.soltar();
    await ir('resumen');
    await p.tap('#m-pueblo');
    await p.waitForSelector('#d-pueblo[open] .pu-fuente');
    assert.equal(await p.isVisible('#d-observatorio'),false);
    await p.tap('#pu-cerrar');

    await p.locator('.m-bandera').first().tap();
    await p.tap('#m-interior');
    await mostrar('refugio');
    puertas.interiores.soltar();
    await p.waitForSelector('#d-refugio[open] #rf-lamina svg');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#m-interior:focus');
    await p.keyboard.press('Escape');
    await ir('graficos');
    await p.tap('#ob-atajo');
    await p.waitForSelector('#d-observatorio[open] #ob-curva svg');
    for(const nombre of visitas) {
      assert.deepEqual(puertas[nombre].peticiones,[s.url+'/'+nombre+'.js'+version]);
    }
    console.log('361 · Un viaje por interior, con versión. Anotar y Movimientos disponibles, casa al día, tres esperas canceladas y una completada.');
  } finally {
    for (const puerta of Object.values(puertas)) puerta.soltar();
    await cerrar();
  }

  const baja=await pagina(b,s.url,{width:390,height:844,efectos:'ninguno'});
  try {
    let intentos=0;
    await baja.p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    await baja.p.route('**/paseo.js*',r=>{intentos++;return r.abort();});
    await baja.abrir();
    assert.equal(intentos,0);
    await baja.p.tap('#m-pueblo');
    await baja.p.waitForSelector('#aviso-txt:text("No se pudo abrir el pueblo")');
    assert.equal(intentos,1);
    await baja.p.tap('#anotar');
    await baja.p.waitForSelector('#hoja-cerrar');
    console.log('361 · Ahorro de datos, fallo del interior y compra disponible.');
  } finally { await baja.cerrar(); }
} finally { await b.close(); s.parar(); }
