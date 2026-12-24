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
    await p.click('#pestanas [data-pestana="resumen"]');
    await p.setViewportSize({width:1440,height:900});
    await p.evaluate(async()=>{
      const {tv,red,datos}=window.libro;
      await datos.consultarPrecio();
      await red.cargarRed();
      await tv.entrarTV({pantallaCompleta:false});
    });
    await p.clock.setFixedTime(new Date(instante+30_000));
    ts+=30_000;
    await p.evaluate(async()=>{
      const {tv,red,datos}=window.libro;
      await datos.consultarPrecio();
      // Repetir la consulta en el momento que antes sustituía la tanda.
      await red.cargarRed();
      tv.colocarTarjetas();
    });
    await p.waitForSelector('#tv-sismo[data-sitio="1"] .sm-svg');
    assert.match(await señal('sm'),/^En línea/);
    assert.match(await p.textContent('.tv-camino .tc-rotulo'),/^19 bloques en 60 min/);
    assert.equal(await p.locator('.tv-camino').getAttribute('aria-label'),'19 bloques en la última hora');
    assert.ok(await p.locator('.tv-camino use').count()<19);
    console.log('379 · Conexión, cotización repetida, histórico, foco y bloques agrupados.');

    // En el instante de llegada el navegador recibe de nuevo los textos.
    // Reproducir el reloj en el hueco de la cima y mirar antes de un frame,
    // sin pedir al módulo que recalcule las posiciones.
    assert.equal(await p.evaluate(async()=>{
      const caja=document.querySelector('#m-etiquetas');
      const reloj=document.querySelector('#tv-reloj');
      const rotulos=[...caja.children];
      const alto=rotulos.filter(e=>e.getBoundingClientRect().width)
        .sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0];
      const r=alto.getBoundingClientRect();
      caja.replaceChildren();
      delete reloj.dataset.asentada;
      reloj.style.translate=Math.round(r.x)+'px '+Math.round(r.y)+'px';
      const cruza=()=>{const b=reloj.getBoundingClientRect();return b.x<r.right && b.right>r.x && b.y<r.bottom && b.bottom>r.y;};
      const antes=cruza();
      caja.replaceChildren(...rotulos);
      await Promise.resolve();
      return antes && reloj.dataset.sitio==='1' && !cruza();
    }),true,'el reloj cede la cima antes de presentar los rótulos');
    for (const [width,height] of [[1440,900],[1280,720],[1024,570],[960,600],[844,390],[600,380],[430,873],[390,670],[320,640]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>document.querySelector('#montana > svg[role="img"]')?.viewBox.baseVal.width===w,width);
      const errores=await p.evaluate(()=>{
        const {tv,red,S,chocan,monte}=window.libro;
        const q=s=>document.querySelector(s);
        const caja=e=>{const {x,y,width:w,height:h}=e.getBoundingClientRect();return {x,y,w,h};};
        const fallos=new Set(), vistos=new Set();
        for(const i of [0,3,6]){
          for (const segundos of [0,20,40,60,80]){
            tv.latir(Date.now()+i*600_000+segundos*1000);
            tv.colocarTarjetas();
            const evitar=Array.from(document.querySelectorAll('.lago,.lago-invierno,#m-yo .oso-tu,.v-ig-campana,#m-etiquetas > *'),caja)
              .filter(b=>b.w&&b.h);
            const via=monte.franjaDelTren(q('#montana'));
            if(via) evitar.push(via);
            const precio=caja(q('#cotizacion'));
            if(chocan(precio,caja(q('#s-saldo-v')),1))fallos.add('precio y saldo');
            evitar.push(precio);
            for(const el of document.querySelectorAll('.tv-tarjeta[data-sitio="1"]:not([hidden])')){
              const r=caja(el);
              if(!r.w||!r.h)continue;
              vistos.add(el.id);
              if(evitar.some(o=>chocan(r,o,0)))fallos.add(el.id+' sobre el paisaje u otra tarjeta');
              evitar.push(r);
            }
            const tren=caja(q('#tvred-via')),cuenta=caja(q('#tvred-cuenta'));
            if(tren.w && cuenta.w && chocan(tren,cuenta,0))fallos.add('vagones sobre la cuenta');
          }
        }
        for(const id of ['tv-ultimo','tv-reloj','tv-red'])if(!vistos.has(id))fallos.add('sin turno para '+id);
        if(innerWidth>=960 && !vistos.has('tv-sismo'))fallos.add('sin gráfica');
        S.redRecibida=Date.now();
        red.girarFechaTV();
        return [...fallos];
      });
      assert.deepEqual(errores,[],width+'×'+height+' '+errores.join(', '));
    }
    await p.context().setOffline(true);
    await p.waitForFunction(()=>document.querySelector('#sm-senal').textContent.startsWith('Sin conexión'));
    assert.match(await p.getAttribute('#tv-sismo','aria-label'),/último dato/);
    assert.equal(await p.textContent('#tvred-t'),'Sin conexión');
    await p.evaluate(()=>{
      const {S,red,tv}=window.libro;
      S.redRecibida=Date.now()-181_000;
      red.pintarRed();
      tv.colocarTarjetas();
    });
    assert.ok(await p.locator('#tv-red').isHidden());
    assert.ok(await p.locator('#tvred-via').isHidden());
    console.log('379 · Tarjetas, orilla y reloj en nueve tamaños. La vía caduca al perder la red.');
  } finally {
    soltar?.();
    await cerrar();
  }
} finally {
  s.parar();
  await navegador.close();
}
