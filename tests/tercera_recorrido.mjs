// Campamento 130 · Recorrido de lectura con todos los efectos.
// Ejecutar sin otros navegadores compitiendo por CPU. Una línea JSON por
// vista. No se imprimen textos, cuentas ni importes del libro temporal.
// VUELTAS=3 TRAYECTO_MS=1250 node tests/tercera_recorrido.mjs
// SOLO=mil-1440 node tests/tercera_recorrido.mjs
// MOTORES=auto,svg,pixi node tests/tercera_recorrido.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pagina, servidor } from './segunda_base.mjs';
import { intervalosDe, resumenFotogramas } from '../app/static/lib.js';

const vueltas = Number(process.env.VUELTAS || 1);
const duracion = Number(process.env.TRAYECTO_MS || 1500);
const casos = [['anio',430,873],['mil',430,873],['anio',1440,940],['mil',1440,940]];
const seleccion = process.env.SOLO?.split(',');
const motores = process.env.MOTORES?.split(',');
assert.ok(Number.isInteger(vueltas) && vueltas > 0);
assert.ok(Number.isFinite(duracion) && duracion >= 500 && duracion <= 10000);
assert.ok(!seleccion || seleccion.every(s=>casos.some(([libro,width])=>s===libro+'-'+width)));
assert.ok(!motores || motores.every(m=>['auto','svg','pixi'].includes(m)));
assert.ok(!motores || !seleccion, 'Usar MOTORES o SOLO por separado');

const browser = await chromium.launch();

// La prueba integrada tiene su propio recorrido de siete segundos.
// El motor que realmente arrancó puede diferir del solicitado.
async function medirMotores(lista) {
  const srv = await servidor('portafolio');
  try {
    for (const modo of lista) {
      const { p, cerrar } = await pagina(browser, srv.url, {
        width:430, height:873, muestra:true, dia:'2026-12-12', hora:'12',
        tema:'oscuro', efectos:'todos',
      });
      try {
        p.setDefaultTimeout(60000);
        await p.goto(srv.url+'/medir'+(modo==='auto'?'':'?motor='+modo));
        await p.waitForSelector('#me-empezar');
        await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
        await p.waitForTimeout(900);
        const envio=p.waitForRequest(r=>r.url().endsWith('/api/medidas') && r.method()==='POST');
        await p.click('#me-empezar');
        const medida=(await envio).postDataJSON();
        await p.waitForSelector('#me-otra');
        assert.ok(!Object.hasOwn(medida,'motor'));
        const {fps,fps_escena,fps_peor,fps_p5,tirones,hz,saldo_ms,red_ms}=medida;
        const motor=await p.innerText('#me-info-t');
        console.log(JSON.stringify({modo,motor,fps,fps_escena,fps_peor,fps_p5,tirones,hz,saldo_ms,red_ms}));
      } finally { await cerrar(); }
    }
  } finally { srv.parar(); }
}

async function recorrido(srv, libro, width, height, vuelta) {
  const salida = (vista, datos) => console.log(JSON.stringify({ libro, width, vuelta, vista, ...datos }));
  const { p, abrir, cerrar } = await pagina(browser, srv.url, {
    width, height, hora:'12', dia:'2026-12-12', efectos:'todos', tema:'claro',
  });
  p.setDefaultTimeout(30000);
  try {
    await abrir('/');
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    await p.waitForTimeout(950);
    const base = await p.evaluate(()=>({
      saldo:Math.round(performance.getEntriesByName('libro:saldo')[0].startTime),
      motor:document.querySelector('#montana').dataset.motor || 'svg',
      efectos:document.documentElement.dataset.efectos,
    }));
    assert.equal(base.efectos, 'todos');

    // El tiempo hasta dos cuadros incluye el clic programático y la primera
    // oportunidad de pintar. No incluye el resto de la animación de entrada.
    const medir = async (vista, accion, espera, panel='', fijo=false) => {
      const inicio = await p.evaluate(async ({accion,espera}) => {
        const cuadro = () => new Promise(r=>requestAnimationFrame(r));
        const boton = accion && document.querySelector(accion);
        if (accion && (!boton?.checkVisibility() || boton.disabled)) throw Error('Control ausente '+accion);
        const t = performance.now();
        if (accion==='#l-mes') {
          boton.selectedIndex=1;
          boton.dispatchEvent(new Event('change',{bubbles:true}));
        } else if (boton) boton.click();
        const js = performance.now()-t;
        await cuadro();
        while (!document.querySelector(espera)?.checkVisibility()) {
          if (performance.now()-t>12000) throw Error('Falta '+espera);
          await cuadro();
        }
        await cuadro();
        const apertura=Math.round(performance.now()-t);
        return accion ? { js:Math.round(js*10)/10, apertura } : {};
      },{accion,espera});
      await p.waitForTimeout(720);
      const muestra = await p.evaluate(async ({ panel, fijo, duracion })=>{
        const root = panel ? document.querySelector(panel) : document.scrollingElement;
        const alto = root.clientHeight;
        const hasta = fijo ? 0 : Math.min(Math.round(.86*alto), root.scrollHeight-alto);
        const previo = root.scrollTop;
        const mueve = y => root.scrollTo({top:y,behavior:'instant'});
        if (hasta>0) mueve(0);
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const marcas = new Float64Array(4096);
        let n=0;
        await new Promise(resolve=>{
          const paso = ts=>{
            marcas[n++]=ts;
            const t=Math.min(1,(ts-marcas[0])/duracion);
            if (hasta>0) mueve(Math.round(hasta*(1-Math.cos(t*2*Math.PI))/2));
            if (t>=1 || n>=marcas.length) resolve(); else requestAnimationFrame(paso);
          };
          requestAnimationFrame(paso);
        });
        if (hasta>0) mueve(previo);
        return { marcas:Array.from(marcas.subarray(0,n)), px:hasta,
          animaciones:document.getAnimations().filter(a=>a.playState==='running').length,
          desborde:root.scrollWidth>root.clientWidth+1 };
      }, {panel,fijo,duracion});
      const {marcas, ...estado}=muestra;
      const d=intervalosDe(marcas);
      const r=resumenFotogramas(d);
      assert.ok(r, 'Faltan fotogramas en '+vista);
      const p95=d.slice().sort((a,b)=>a-b)[Math.ceil(.95*d.length)-1];
      salida(vista,{ ...inicio,...estado,...(vista==='Resumen'?base:{}),
        fps:r.fps, peor:r.peor, p95:Math.round(p95),
        mas50:d.filter(x=>x>50.01).length, intervalos:d.length,
        maximo:Math.round(Math.max(0,...d)) });
    };
    const modal = async (nombre, control, dlg, panel=dlg) => {
      await medir(nombre,control,dlg,panel);
      await p.keyboard.press('Escape');
      await p.locator(dlg).waitFor({state:'hidden'});
      await p.waitForTimeout(280);
    };
    const pestana = nombre=>'#pestanas [data-pestana="'+nombre+'"]';
    await medir('Resumen',null,'#m-yo');
    await modal('Cuenta','#cuenta-btn','#d-cuenta');
    await modal('Anotar','#anotar','#hoja','.hoja-panel');
    await modal('Metas','#t-ruta','#d-ruta');
    await modal('Comprobante','#t-recibo','#d-comp');
    await medir('Gráficos',pestana('graficos'),'#lienzo .g-linea');
    await modal('Ampliar','#g-ampliar','#d-grafico');
    await modal('Observatorio','#ob-abrir','#d-observatorio');
    await medir('Historia',pestana('historia'),'#dh-memoria .lb');
    await modal('Almanaque','#dh-fiestas','#d-almanaque');
    await modal('Anuario','#dh-anuario','#d-anuario','#an-papel');
    await medir('Bosque','#dh-bosque summary','#dh-pinos button');
    await modal('Cronista','#dh-cambiar-oso','#d-cronista');
    await modal('Dos años','#dh-comparar','#d-bosques');
    await medir('Movimientos',pestana('movimientos'),'#lista .fila');
    if (width >= 1100) await modal('Tabla','#l-tabla','#d-tabla');
    if (await p.isVisible('#l-filtros')) await medir('Filtros','#l-filtros','#l-chips');
    await medir('Orden','#l-mas','#l-orden');
    await medir('Mes','#l-mes','#lista .fila');
    await medir('Volver',pestana('resumen'),'#tramo');
    if(width>1000){
      await p.evaluate(async ()=>{
        const sala = await import(document.querySelector('link[href^="/tv.js"]').href);
        await sala.entrarTV({pantallaCompleta:false});
      });
      await p.waitForSelector('html[data-tv]');
      // A los cinco minutos de cada decena puede estar puesta una lámina
      // automática. Salir del álbum deja 40 s de montaña sin tocar los relojes.
      await p.keyboard.press('ArrowLeft');
      await p.waitForSelector('html[data-sala="album"]');
      await p.keyboard.press('Escape');
      await p.waitForSelector('html[data-tv]:not([data-sala]) #tv-marco[hidden]',{state:'attached'});
      await medir('TV',null,'#m-yo','',true);
      await p.keyboard.press('ArrowLeft');
      await p.keyboard.press('ArrowLeft');
      await medir('TV lago',null,'#tvm-lienzo .sl-lago','',true);
      await p.keyboard.press('Escape');
    }
  } finally { await cerrar(); }
}
try{
  const fallos = [];
  if (motores) await medirMotores(motores);
  else for (let i=1;i<=vueltas;i++) {
    for(const [libro,width,height] of i%2 ? casos : casos.slice().reverse()){
      if (seleccion && !seleccion.includes(libro+'-'+width)) continue;
      const srv=await servidor(libro);
      try {
        await recorrido(srv,libro,width,height,i);
      } catch (error) {
        // Conservar los demás contextos aunque falle una combinación.
        console.error(libro, width, 'vuelta', i, error.message);
        fallos.push(error);
      } finally { srv.parar(); }
    }
  }
  if (fallos.length) throw new AggregateError(fallos, 'Recorridos incompletos');
} finally { await browser.close(); }
