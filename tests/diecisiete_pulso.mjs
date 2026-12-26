// 379 · La ausencia de conexión, la edad de la cotización y la del
// histórico son señales distintas. El tren de la TV cuenta los bloques.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const navegador = await chromium.launch(), s = await servidor('portafolio');
const instante = Date.parse('2026-12-14T19:12:00Z');
const precios = Array.from({length:151}, (_,i) => [
  new Date(instante - (150-i)*864e5).toISOString().slice(0,10), 61_000+i*80,
]);
try {
  const {p,abrir,cerrar} = await pagina(navegador,s.url,{
    width:430,height:873,efectos:'ninguno',dia:'2026-12-14',hora:13,muestra:true,tema:'oscuro',
  });
  p.setDefaultTimeout(40_000);
  let soltar, espera, historico='completo', ts=instante-31_000, viejo=false;
  try {
    await p.clock.setFixedTime(new Date(instante));
    await p.route('**/api/precio',async ruta=>{
      if (espera) await espera;
      await ruta.fulfill({json:{precio:73_000,fuente:'Coinbase',ts,viejo}});
    });
    await p.route('**/api/historico?*',ruta=>historico==='error'
      ? ruta.fulfill({status:400,json:{error:'Sin histórico'}})
      : ruta.fulfill({json:{precios,desactualizado:historico==='parcial'}}));
    // La consulta diferida de la portada puede llegar después de entrar
    // en TV. Todas las lecturas del nodo deben traer la misma tanda.
    const nodo=await (await p.request.get(s.url+'/prueba/red')).json();
    const hora=[...Array(19).fill(nodo.ahora),nodo.ahora-3601];
    const alturas_hora=hora.map((_,i)=>nodo.bloque.altura-i);
    await p.route('**/api/red',ruta=>ruta.fulfill({json:{...nodo,hora,alturas_hora,
      bloque:{...nodo.bloque,ts:nodo.ahora},edad:0}}));
    await abrir();
    await p.evaluate(async()=>{
      const mod=k=>import(document.querySelector('link[href^="/'+k+'.js"]').href);
      const [{S},tv,red,datos,senal,{chocan},monte]=await Promise.all(
        ['estado','tv','red','datos','senal-precio','lib','montana'].map(mod));
      window.libro={S,tv,red,datos,senal,chocan,monte};
      await red.cargarRed();
    });
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.waitForSelector('#lienzo .g-linea');
    const señal=id=>p.locator('#'+id+'-senal').textContent();
    assert.match(await señal('g'),/^En línea · Coinbase · hace 31 s$/);
    // 391 · Ni el estado de la conexión ni «Ampliar» deben pisar
    // las tres cifras, tampoco con texto ampliado en la vista de tableta.
    async function separar(ancho, letra = false) {
      await p.setViewportSize({width:ancho,height:873});
      await p.evaluate(grande=>{
        const raiz=document.documentElement;
        if (grande) raiz.dataset.letra='grande';
        else delete raiz.dataset.letra;
      }, letra);
      const regiones=await p.evaluate(()=>{
        const q=s=>document.querySelector(s).getBoundingClientRect();
        const estado=q('#g-senal'), lectura=q('#g-lectura'), boton=q('#g-ampliar');
        return {
          libre:estado.bottom<=lectura.top + .5,
          boton:boton.left>=lectura.right - .5 || boton.top>=lectura.bottom - .5,
          visible:estado.width>0 && lectura.height>0 && boton.width>0,
          cabe:document.documentElement.scrollWidth<=innerWidth,
        };
      });
      assert.deepEqual(regiones,{libre:true,boton:true,visible:true,cabe:true},'Gráficos a '+ancho+(letra?' ampliado':''));
    }
    for (const ancho of [1280,1024,700,390]) await separar(ancho);
    await separar(820,true);
    await separar(430);
    await p.click('#pu-red'); // 503 · la red se abre desde su puerta
    await p.click('#red-ultima summary');
    assert.match(await p.innerText('#red-ventana'),/60 minutos.*vagón/);
    await p.click('#rangos [data-r="30"]');
    await p.click('#g-ampliar');
    await p.waitForSelector('#dg-lienzo .g-linea');
    const periodo=p.locator('#dg-desplazar');
    await periodo.press('Home');
    const fechas=await p.innerText('#dg-fechas');
    assert.equal(await periodo.inputValue(),'0');

    await p.context().setOffline(true);
    await p.waitForFunction(()=>document.querySelector('#dg-senal').textContent.startsWith('Sin conexión'));
    assert.equal(await señal('dg'),await señal('g'));
    assert.match(await p.textContent('#precio-meta'),/^Sin conexión/);
    assert.equal(await p.textContent('#red-estado'),'último dato');
    assert.ok(!await p.locator('#dg-senal').evaluate(e=>e.hasAttribute('data-conectado')));
    espera=new Promise(r=>{soltar=r;});
    const petición=p.waitForRequest('**/api/precio');
    await p.context().setOffline(false);
    await petición;
    assert.match(await señal('dg'),/^Reconectando/);
    assert.match(await p.textContent('#precio-meta'),/^Reconectando/);
    ts=instante;
    soltar();
    await p.waitForFunction(()=>document.querySelector('#dg-senal').textContent.endsWith('ahora'));
    assert.match(await señal('dg'),/^En línea/);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'dg-desplazar');
    assert.equal(await p.innerText('#dg-fechas'),fechas);
    assert.equal(await periodo.inputValue(),'0');
    for (const [tipo,aviso] of [['parcial','Histórico parcial'],['error','Histórico sin actualizar'],['completo','']]) {
      historico=tipo;
      await p.evaluate(()=>window.libro.datos.cargarHistorico());
      assert.equal(await señal('dg'),'En línea · Coinbase · ahora'+(aviso?' · '+aviso:''));
      assert.equal(await p.innerText('#dg-fechas'),fechas);
    }
    viejo=true;
    await p.evaluate(()=>window.libro.datos.consultarPrecio());
    assert.match(await señal('dg'),/^Sin actualizar/);
    viejo=false;
    await p.evaluate(()=>window.libro.datos.consultarPrecio());
    await p.evaluate(()=>{
      window.libro.S.precioRecibido=Date.now()-91_000;
      window.libro.senal.pintarSenales();
    });
    assert.match(await señal('dg'),/^Sin actualizar/);
    await p.keyboard.press('Escape');
    console.log('379 · Conexión, cotización repetida, histórico y foco.');
  } finally {
    soltar?.();
    await cerrar();
  }
} finally {
  s.parar();
  await navegador.close();
}
