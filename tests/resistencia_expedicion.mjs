// Campamento 88 · Comparar en el mismo equipo sin tocar ningún libro real.
// PYTHON=… REFERENCIA=/ruta/al/archivo-de-edc06d2 node tests/resistencia_expedicion.mjs
// Sin REFERENCIA se prueba solo la rama actual. El banco de topes sigue
// en banco_rendimiento.mjs. Ejecutar por separado, sin otras pruebas activas.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const destino = process.env.CAPTURAS;
const capturas = [];
// Comparador N1. Solo recibe páginas de servidor_prueba, creadas por este
// proceso. Las capturas se toman después de medir y solo si se solicitan.
async function capturar(p,etiqueta,motor,memoria) {
  await p.evaluate(()=>document.fonts.ready.then(()=>{}));
  const titulo = etiqueta==='referencia' ? 'Referencia · SVG' :
    motor==='svg' ? 'Expedición · SVG' : `Expedición · Pixi (${memoria} GB simulados)`;
  const datos = await p.screenshot({type:'png',scale:'css'});
  capturas.push(`<figure><figcaption>${titulo}</figcaption><img width="390" height="844" alt="Portada del libro en ${titulo}" src="data:image/png;base64,${datos.toString('base64')}"></figure>`);
}
async function guardarComparacion() {
  await mkdir(destino,{recursive:true});
  await writeFile(path.join(destino,'motores.html'),`<!doctype html><html lang="es"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1"><title>El mismo valle · Libro DCA</title>
  <style>body{background:#081f29;color:#ffe9c8;font:1rem/1.4 system-ui;margin:2rem}
  main{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x proximity}figure{margin:0;scroll-snap-align:start}
  figcaption{margin-bottom:1em;font-weight:700}img{width:min(390px,80vw);height:auto;border-radius:16px}</style>
  <h1>El mismo valle al mediodía</h1><p>Libro de prueba · 18 de febrero · 390 × 844 · Densidad 3×</p>
  <main>${capturas.join('')}</main></html>`);
}
async function servidor(directorio) {
  const puerto = await new Promise((resolve) => {
    const s = net.createServer().listen(0,'127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
  const url = `http://127.0.0.1:${puerto}`;
  const hijo = spawn(process.env.PYTHON || 'python3',['tests/servidor_prueba.py', String(puerto), 'anio'], {
    cwd:directorio, env:{ ...process.env, FECHA_PRUEBA:'2026-11-20' }, stdio:'ignore',
  });
  for (let i=0; i<100; i++) {
    try { if ((await fetch(url+'/healthz')).ok) return { url, parar:()=>hijo.kill() }; } catch { /* iniciando */ }
    await esperar(200);
  }
  hijo.kill();
  throw new Error('El servidor de prueba no arrancó.');
}

// Contadores, sin retener referencias a las texturas medidas.
function medirGL(memoria) {
  Object.defineProperty(navigator,'deviceMemory',{get:()=>memoria});
  Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>8});
  for (const [k,v] of Object.entries({ hora:'12',dia:'2026-02-18',efectos:'todos',tema:'claro','avisos.preguntado':'1',madrugada:'0' }))
    localStorage.setItem('libro.'+k,v);
  const g = WebGL2RenderingContext.prototype;
  const m = { pintadas:0 };
  window.medidaGL = m;
  // 437 · Cada lámina recuerda en qué encuadre nació: una fuga es una de hace dos encuadres o más que sigue viva. El total no sirve
  // para eso: el humo, las aves y los osos que se giran suben su dibujo la primera vez que se ven, y cambia de una vuelta a otra.
  const nacidas = new Map();
  window.encuadreGL = { ahora:0, viejas:() => [...nacidas.values()].filter((n) => n<=window.encuadreGL.ahora-2 && n>0).length };
  for (const tipo of ['Texture','Buffer','Program','Framebuffer','VertexArray']) {
    m[tipo] = 0;
    const vivos = new WeakSet();
    const crear = g['create'+tipo], borrar = g['delete'+tipo];
    g['create'+tipo] = function(...args) {
      const obj = crear.apply(this,args);
      if (obj) { vivos.add(obj); m[tipo]++; if (tipo==='Texture') nacidas.set(obj,window.encuadreGL.ahora); }
      return obj;
    };
    g['delete'+tipo] = function(obj) {
      if (vivos.delete(obj)) { m[tipo]--; nacidas.delete(obj); }
      return borrar.call(this,obj);
    };
  }
  const limpiar = g.clear;
  g.clear = function(...args) {
    if (this.canvas.classList.contains('sierra-gl')) m.pintadas++;
    return limpiar.apply(this,args);
  };
  // Marca de la primera cifra real disponible en el DOM, sin guardar su valor.
  const observador = new MutationObserver(() => {
    if (/\d/.test(document.getElementById('s-sats')?.textContent || '')) {
      window.msSaldo = Math.round(performance.now());
      observador.disconnect();
    }
  });
  observador.observe(document,{ subtree:true,childList:true,characterData:true });
}

const admin = { usuario:'Daf3r', clave:'clave-de-prueba-12' };
const lector = { usuario:'Ana', clave:'lectora-de-prueba' };
async function sesion(ctx, url, cuenta) {
  const r = await ctx.request.post(url+'/api/login', {
    headers:{ Origin:url,'X-Libro':'1' }, data:cuenta,
  });
  assert.ok(r.ok(),`Base de prueba ${r.status()}`);
}

async function abrir(p,url,motor) {
  await p.goto(url+'/?motor='+motor);
  await p.waitForFunction(()=>window.msSaldo>0);
  if (motor==='pixi') await p.waitForSelector('#montana[data-motor="pixi"] canvas.sierra-gl');
  for (let i=0; i<4; i++) {
    await p.waitForTimeout(380);
    if (!await p.locator('dialog[open]').count()) break;
    await p.keyboard.press('Escape');
  }
  await p.evaluate(()=>scrollTo(0,0));
}
async function carga(p,cdp) {
  await cdp.send('HeapProfiler.collectGarbage');
  const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize;
  const informe = await p.evaluate(async()=>{
    const s = document.getElementById('montana'), lienzo = s.querySelector('canvas.sierra-gl');
    let n = 0;
    const antes = window.medidaGL.pintadas;
    const inicio = performance.now();
    const ms = await new Promise((fin)=>{
      function frame() {
        n++;
        if (performance.now()-inicio<2400) requestAnimationFrame(frame);
        else fin(performance.now()-inicio);
      }
      requestAnimationFrame(frame);
    });
    return { msSaldo:window.msSaldo, nodos:s.querySelectorAll('*').length, pixeles:lienzo?lienzo.width*lienzo.height:0,
      raf:+(1000*n/ms).toFixed(1), gl:+(1000*(window.medidaGL.pintadas-antes)/ms).toFixed(1) };
  });
  return { ...informe, heapMiB:+(heap/1048576).toFixed(1) };
}

async function vueltas(p) {
  const tabla = [];
  for (let v=0; v<3; v++) {
    for (const [width,height,h,dia] of [[390,844,6,'2026-02-18'],[844,390,14,'2026-09-09'],[768,1024,18,'2026-12-24'],[1280,800,21,'2026-12-24']]) {
      await p.evaluate(()=>{ window.encuadreGL.ahora++; });
      await p.setViewportSize({ width,height });
      await p.evaluate(([hora,fecha])=>{
        localStorage.setItem('libro.dia',fecha);
        window.libroCielo.fijarHora(hora);
      },[h,dia]);
      await p.waitForFunction(()=>{
        const c = document.querySelector('canvas.sierra-gl');
        return c && Math.abs(c.clientWidth-innerWidth)<=1 && document.querySelectorAll('canvas.sierra-gl').length===1;
      });
      await p.waitForTimeout(480);
      // 435 · Los osos se preparan de uno en uno: se cuenta cuando ya no llega ninguna textura más.
      await p.evaluate(async()=>{
        let igual = 0, antes = -1;
        for (let i=0; i<60 && igual<8; i++) {
          await new Promise((ok)=>setTimeout(ok,150));
          igual = window.medidaGL.Texture===antes ? igual+1 : 0;
          antes = window.medidaGL.Texture;
        }
      });
      const foto = await p.evaluate(async()=>{
        const { pintadas:inicio } = window.medidaGL;
        await new Promise((ok)=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
        const { pintadas,...objetos } = window.medidaGL;
        return { ...objetos, viejas:window.encuadreGL.viejas(), dibuja:pintadas>inicio };
      });
      tabla.push(foto);
    }
  }
  console.log('Recursos al completar cada vuelta', JSON.stringify([tabla[3],tabla[7],tabla[11]]));
  console.log('· láminas vivas (de encuadres anteriores)', tabla.map((t)=>`${t.Texture} (${t.viejas})`).join(' '));
  assert.deepEqual(tabla.map((t)=>t.viejas), tabla.map(()=>0), 'cada encuadre suelta las láminas de los anteriores');
  for (let i=8; i<12; i++) {
    for (const clave of ['Program','Buffer','VertexArray','Framebuffer']) {
      assert.ok(tabla[i][clave]<=tabla[i-4][clave], `Acumulación de ${clave} en la vuelta 3`);
    }
  }
  await p.click('#s-ocultar');
  await p.waitForTimeout(350);
  const cuadros = () => p.evaluate(()=>window.medidaGL.pintadas);
  const reposo = await cuadros();
  await p.waitForTimeout(700);
  assert.equal(await cuadros(), reposo, 'GL en reposo bajo la cubierta');
  await p.click('#pr-abrir');
  await p.waitForFunction((n)=>window.medidaGL.pintadas>n,reposo);
  await p.evaluate(()=>window.libroEfectos.fijar('ninguno'));
  await p.waitForSelector('canvas.sierra-gl',{state:'detached'});
}

const browser = await chromium.launch({ args:['--enable-unsafe-swiftshader'] });
const fuentes = [];
try {
  if (process.env.REFERENCIA) fuentes.push(['referencia',await servidor(process.env.REFERENCIA),'svg',8]);
  const actual = await servidor(raiz);
  fuentes.push(['rama',actual,'svg',8],['rama',actual,'pixi',8],['rama',actual,'pixi',1]);
  const errores = [];
  const resistencia = process.argv.includes('--solo-vueltas');
  for (let repeticion=resistencia?2:0; repeticion<3; repeticion++) {
    for (const [etiqueta,srv,motor,memoria] of (repeticion%2 ? fuentes.slice().reverse() : fuentes)) {
      if (resistencia && memoria!==1) continue;
      const ctx = await browser.newContext({ viewport:{width:390,height:844},deviceScaleFactor:3 });
      const p = await ctx.newPage();
      p.on('pageerror',e=>errores.push(e.message));
      await p.addInitScript(medirGL,memoria);
      const cdp = await ctx.newCDPSession(p);
      await sesion(ctx,srv.url,admin);
      await abrir(p,srv.url,motor);
      if (!resistencia) {
        await p.waitForTimeout(3500);
        const medidas = await carga(p,cdp);
        assert.ok(medidas.nodos > 0 && medidas.raf > 0, 'escena y reloj activos');
        assert.equal(medidas.pixeles > 0, motor === 'pixi', 'lienzo solo en el motor acelerado');
        assert.equal(medidas.gl > 0, motor === 'pixi', 'dibujos GL durante la medición');
        console.log(JSON.stringify({ etiqueta,motor,memoria,repeticion,...medidas }));
        if (destino && repeticion===2) await capturar(p,etiqueta,motor,memoria);
      }
      if (motor==='pixi' && memoria===1 && repeticion===2) {
        for (const [indice,cuenta] of [admin,lector,admin].entries()) {
          if (indice>0) {
            // Al cerrar la sesión el libro puede navegar a /login antes
            // de resolver otro fetch. Esperar la salida completa, como en uso real.
            await p.click('#cuenta-btn');
            const [salida] = await Promise.all([
              p.waitForResponse(r => r.url() === srv.url+'/api/logout' && r.request().method() === 'POST'),
              p.waitForURL(u => u.pathname === '/login'),
              p.click('#dc-sec-salir [data-cuenta="salir"]'),
            ]);
            assert.ok(salida.ok(), 'salida de la cuenta de prueba');
            await sesion(ctx,srv.url,cuenta);
            await abrir(p,srv.url,motor);
          }
          await p.waitForFunction(rol=>document.body.dataset.rol===rol,cuenta===admin?'admin':'lector');
          await vueltas(p);
        }
      }
      await ctx.close();
    }
  }
  assert.deepEqual(errores,[]);
  if (destino && capturas.length) await guardarComparacion();
  console.log('OK · cuentas, cambios del valle, pausa y reanudación');
} finally {
  for (const [,srv] of new Map(fuentes.map(([,s])=>[s.url,s]))) srv.parar();
  await browser.close();
}
