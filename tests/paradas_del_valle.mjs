// 258–262, 522 · Las paradas, sus llegadas y la simulación de aportes, cada una en su sitio, con movimientos solo en memoria.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const habitual = Array.from({length:9},(_,i)=>({
  id:i+1,fecha:new Date(Date.UTC(2026,9,17+i*7)).toISOString().slice(0,10),
  monto:50,sats:76923,precio:65000,tipo:'compra',creado:i+100,destino:'exchange',
}));
const apertura={...habitual[0],id:10,fecha:'2026-10-05',sats:2280000,monto:1140,precio:50000,extra:true};
const libro=[apertura,...habitual];

// El servidor actualiza el precio cada 30 s. También los refrescos deben
// leer la cotización del escenario, aunque una pasada tarde más de 30 s.
// La consulta del minuto puede coincidir con el cambio de álbum en una
// máquina lenta. El servidor de prueba debe devolver el mismo libro de
// escenario que acaba de pintar la página, incluso para una lista vacía.
const precios=new WeakMap(), librosDePrueba=new WeakMap();
async function mostrar(p,datos) {
  if(datos.compras)librosDePrueba.set(p,datos.compras);
  const previa=precios.get(p)??{precio:65000,viejo:false};
  precios.set(p,{precio:'precio' in datos?datos.precio:previa.precio,viejo:datos.viejo??previa.viejo});
  return p.evaluate(async datos=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const estado=await modulo('estado'),{pintar}=await modulo('pintar');
    Object.assign(estado.S,{precioTs:Date.now(),fuente:'Coinbase'},datos);
    pintar({montana:true});
    return {sats:estado.R.sats,paradas:estado.rutaCercana().paradas};
  },datos);
}

/** Al salir de la orilla, el foco regresa a quien la abrió. Falló una vez en GitHub (25 dic 2026) y no se supo por qué: si vuelve a pasar, dice quién lo tenía. */
async function vuelveElFoco(p,selector) {
  await p.waitForFunction(s=>document.activeElement===document.querySelector(s),selector).catch(async e=>{
    const estaba=await p.evaluate(s=>{
      const b=document.querySelector(s);
      return {foco:document.activeElement?.outerHTML.slice(0,140),abiertas:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),boton:b?.outerHTML.slice(0,140),seVe:b?.checkVisibility({visibilityProperty:true}),orilla:document.documentElement.dataset.enOrilla,hoja:!document.getElementById('hoja').hidden};
    },selector);
    throw new Error(`El foco no volvió a ${selector}: ${JSON.stringify(estaba)}`,{cause:e});
  });
}

async function revisar(p,selector='#d-ruta') {
  const errores=await p.locator(selector).evaluate(async e=>{
    const {violations}=await axe.run(e,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    const anchos=[document.documentElement,e,...e.querySelectorAll('#ru-contenido,#ru-plan,#ru-estimacion,.ap-cuerpo,#ap-ajustes,#ap-comparar,#ll-hoja,#dh-lugares')];
    return {infracciones:violations.map(r=>[r.id,r.nodes.map(n=>n.target)]),
      desbordes:anchos.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.id||n.nodeName)};
  });
  assert.deepEqual(errores,{infracciones:[],desbordes:[]});
}


const irA=(p,cual)=>p.evaluate(async cual=>{
  const {irAPestana}=await import(document.querySelector('link[href^="/pestanas.js"]').href);
  irAPestana(cual,{desplazar:false});
},cual);

// (522) Las llegadas están en Historia: la postal de cada lugar en su pliego y la de cada etapa en la línea del tiempo, junto a su película.
async function album(p) {
  const ciento=Array.from({length:100},(_,i)=>({...habitual[0],id:i+1,sats:3200,monto:2,
    fecha:new Date(Date.UTC(2026,11,12-7*(99-i))).toISOString().slice(0,10)}));
  await mostrar(p,{compras:ciento});
  await irA(p,'historia');
  await p.locator('#dh-llegadas > summary').press('Enter');
  const lugares=p.locator('#dh-lugares button'),canvas=p.locator('#ll-lamina canvas');
  assert.equal(await lugares.count(),6);
  assert.match(await p.innerText('#dh-llegadas > summary'),/Llegadas\s+6/);
  await revisar(p,'#dh-llegadas');
  const leer=()=>canvas.getAttribute('aria-label');
  // La postal espera su foto: hasta entonces no hay nada que comparar ni que guardar.
  const firma=async()=>{await p.waitForSelector('#ll-lamina canvas:not([aria-busy])');return canvas.evaluate(c=>[c.width,c.height,c.toDataURL().length]);};
  await lugares.first().press('Enter');
  const dibujo=await firma();
  assert.deepEqual(dibujo.slice(0,2),[1600,1000]);
  assert.doesNotMatch(await leer(),/sats|BTC|20\d\d/);
  await p.check('#ll-incluir');
  assert.match(await leer(),/sats/);
  assert.notDeepEqual(await firma(),dibujo);
  await p.uncheck('#ll-incluir');
  await revisar(p,'#d-llegada');
  // El último va primero en el pliego; las flechas de la postal van en el orden en que se llegó.
  assert.equal(await p.isDisabled('#ll-sig'),true);
  const nombres=new Set(), impresos=new Set();
  for(let i=0;i<6;i++){
    const lugar=await lugares.nth(i).locator('b').textContent();
    assert.equal(await p.innerText('#ll-dia strong'),lugar);
    nombres.add(lugar);
    assert.ok((await leer()).includes(lugar));
    impresos.add((await firma())[2]);
    if(i<5) await p.click('#ll-ant');
  }
  assert.equal(nombres.size,6);
  assert.equal(impresos.size,6);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'ll-sig','en la punta, el foco pasa a la otra flecha');
  assert.equal(await p.isEnabled('#ll-guardar'),true);
  const [png]=await Promise.all([p.waitForEvent('download'),p.click('#ll-guardar')]);
  assert.equal(png.suggestedFilename(),'postal-del-valle.png');
  const bytes=await readFile(await png.path());
  assert.equal(bytes.readUInt32BE(16),1600);
  assert.equal(bytes.readUInt32BE(20),1000);
  const igual=await canvas.evaluate(async(c,base64)=>{
    const datos=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const img=await createImageBitmap(new Blob([datos],{type:'image/png'}));
    const copia=document.createElement('canvas');
    copia.width=c.width;copia.height=c.height;
    copia.getContext('2d').drawImage(img,0,0);
    img.close();
    return copia.toDataURL()===c.toDataURL();
  },bytes.toString('base64'));
  assert.ok(igual,'La descarga coincide con el dibujo sin meta ni fecha');
  await p.check('#ll-incluir');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#ll-lamina canvas'));
  assert.ok(await lugares.first().evaluate(b=>b===document.activeElement),'el foco vuelve al lugar que la abrió');
  // Una etapa: su postal está junto a «Ver ese día», en la línea del tiempo.
  await p.evaluate(()=>{document.querySelector('#dh-sec-linea').open=true;});
  const etapa=p.locator('#dh-linea .h-hito [data-postal]').first();
  await etapa.press('Enter');
  await firma();
  assert.equal(await p.isChecked('#ll-incluir'),false,'Cada postal empieza sin meta ni fecha');
  assert.match(await p.innerText('#ll-dia strong'),/100k sats/);
  assert.match(await p.innerText('#ll-cruces'),/Saldo al cierre/);
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#ll-lamina canvas'));
  assert.ok(await etapa.evaluate(b=>b===document.activeElement));
  const pocas=[{...habitual[0],sats:1500},{...habitual[1],sats:8500}];
  await mostrar(p,{compras:pocas});
  assert.equal(await lugares.count(),1,'También hay un recuerdo sin llegar a 100k');
  assert.equal(await p.locator('#dh-linea [data-postal]').count(),0);
  await lugares.first().press('Enter');
  await firma();
  assert.match(await leer(),/Mirador del faro/);
  assert.equal(await p.isChecked('#ll-incluir'),false);
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('#ll-lamina canvas'));
  await irA(p,'resumen');
  await mostrar(p,{compras:libro});
}

async function anotar(p) {
  const compras=[{...apertura,sats:2363300},...habitual];
  await mostrar(p,{compras,precio:65000,viejo:false});
  const post=[];
  // Al probar el guardado se contesta aquí a la petición de la hoja.
  // Se observa el flujo completo sin escribir en el servidor.
  await p.route('**/api/compras',async r=>{
    if (r.request().method()!=='POST') return r.fallback();
    const datos=r.request().postDataJSON();
    post.push(datos.sats);
    const nueva={...datos,id:50,precio:65000,creado:600};
    librosDePrueba.set(p,[...compras,nueva]);
    await r.fulfill({json:nueva});
  });
  await p.locator('#anotar').press('Enter');
  await p.fill('#h-sats','50000');
  await p.locator('#h-cambia').evaluate(e=>{e.open=true});
  const texto=p.locator('#hoja-calc .ruta-txt');
  assert.equal(await texto.textContent(),'Parada de 3.15M sats · quedarías al 70%.');
  assert.deepEqual(await p.locator('#h-ruta').evaluate(e=>['--p','--q'].map(x=>e.style.getPropertyValue(x))),['0.371','0.704']);
  await p.fill('#h-sats','100000');
  await p.fill('#h-usd','65');
  await p.locator('#h-avanzado').evaluate(e=>{e.open=true});
  await p.check('#h-extra');
  assert.equal(await texto.textContent(),'Llegarías a 3.15M sats.');
  await p.click('#guardar');
  await p.waitForSelector('#hito-cel.hito-parada:not([hidden])',{timeout:8000});
  assert.deepEqual(post,[100000]);
  assert.equal(await p.textContent('#hc-k'),'Molino del río');
  assert.equal(await p.textContent('#hc-txt'),'3.15M sats');
  assert.equal(await p.locator('#hc-lacre .pa-molino').count(),1);
  assert.equal(await p.textContent('#t-meta'),'3.3M sats');
  const lectura=await p.evaluate(async()=>(await fetch('/api/compras')).json());
  assert.deepEqual(lectura.map(c=>c.sats),[...compras.map(c=>c.sats),...post],'el refresco conserva el movimiento local');
  assert.equal(await p.locator('#hito-cel p').evaluate(e=>e.getBoundingClientRect().right<=innerWidth),true);
}

async function senal(p) {
  const b=p.locator('#m-parada');
  await p.waitForSelector('#m-parada:visible',{timeout:4500});
  const problema=await b.evaluate(e=>{
    const r=e.getBoundingClientRect();
    const pisa=q=>r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;
    const cruce=[...document.querySelectorAll('.cima,.saldo,.m-bandera,#m-etiquetas text,#m-osos .oso,#m-yo .oso-tu')]
      .find(el=>pisa(el.getBoundingClientRect()));
    if (cruce) return cruce.getAttribute('class');
    if (r.width<44||r.height<44||r.left<0||r.right>innerWidth) return 'tamaño de la señal';
    if (!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) return 'tapada';
    return null;
  });
  assert.equal(problema,null);
  assert.match(await b.getAttribute('aria-label'),/Molino del río/);
  // (520) El letrero del prado dice adónde y cuánto falta, y no abre ningún menú: lleva a la orilla.
  if (await b.locator('b').isVisible()) assert.match(await b.innerText(),/^Molino\s+del río\s+faltan 94,393$/);
  assert.match(await b.getAttribute('aria-label'),/faltan 94,393 sats para llegar a 3,150,000 sats\. Próxima parada: ir a la orilla$/);
  await b.click();
  await p.waitForSelector('#d-orilla[open]');
  assert.equal(await p.locator('#d-ruta').evaluate(d=>d.open),false);
  assert.match(await p.getAttribute('.or-letrero','aria-label'),/Molino del río, 3,150,000 sats/);
  await p.keyboard.press('Escape');
  await vuelveElFoco(p,'#m-parada');
}

async function sendero(p,lector) {
  const actual=async()=>p.evaluate(()=>['t-meta','t-pct','t-desde','t-pct-total'].map(id=>document.getElementById(id).textContent));
  const cercanas=p.locator('#t-paradas button');
  const cambiar=p.locator('#t-intercambiar');
  const muestra=[{...apertura,sats:2363300},...habitual];
  const pintar=async(compras=muestra)=>mostrar(p,{compras,precio:65000,viejo:false});
  await pintar();
  await senal(p);
  assert.deepEqual(await actual(),['3.15M sats','37%','Desde 3,000,000 sats','97%']);
  if(!lector)assert.match(await p.innerText('#prox'),/94,393 sats para 3.15M/);
  assert.match(await p.innerText('#t-ritmo'),/2 semanas/);
  assert.match(await p.innerText('#t-pasos-t'),/Molino del río/);
  // (502) La parada va en la foto grande del sendero, con su medallón, y las dos que siguen llevan su miniatura.
  assert.ok(await p.locator('#t-montana .ru-medallon').evaluate(n=>/navidad/.test(getComputedStyle(n).backgroundImage)),'la parada tiene sus luces');
  assert.equal(await p.locator('#t-paradas .ru-lugar').count(),2);
  assert.ok(await p.locator('#t-paradas .ru-lugar').evaluateAll(l=>l.every(n=>/navidad/.test(getComputedStyle(n).backgroundImage))),'y las dos siguientes también');
  assert.equal(await cercanas.count(),2);
  await p.locator('#tramo').scrollIntoViewIfNeeded();
  await revisar(p,'#tramo');
  // (522) Cada una lleva a su lugar en la orilla.
  await cercanas.last().press('Enter');
  await p.waitForSelector('#d-orilla[open]');
  assert.match(await p.getAttribute('.or-letrero','aria-label'),/3,500,000 sats/);
  // Con la orilla abierta llega otra compra y las paradas son otras: el foco vuelve igual a su sitio.
  const eran=await cercanas.evaluateAll(l=>l.map(b=>b.value));
  await pintar([{...apertura,sats:2563300},...habitual]);
  assert.notDeepEqual(await cercanas.evaluateAll(l=>l.map(b=>b.value)),eran,'las paradas ya son otras');
  await p.keyboard.press('Escape');
  await vuelveElFoco(p,'#t-paradas button:last-child');
  await pintar();
  // El ritmo y cómo se calcula, junto a la parada que se mide con él.
  await p.locator('#t-ritmo').press('Enter');
  await p.waitForFunction(()=>document.querySelector('#t-media').innerText);
  assert.match(await p.innerText('#t-media'),/76,923 sats netos por semana · 9 de 9 semanas/);
  assert.match(await p.innerText('#t-calculo'),/182 días/);
  await revisar(p,'#tramo');
  await p.locator('#t-ritmo').press('Enter');
  await cambiar.press('Enter');
  assert.equal(await cercanas.first().isVisible(),false);
  assert.deepEqual(await actual(),['3.5M sats','11%','Desde 3,000,000 sats','87%']);
  assert.equal(await p.locator('#t-esc i').count(),5);
  await mostrar(p,{precio:61000});
  assert.deepEqual(await actual(),['3.5M sats','11%','Desde 3,000,000 sats','87%']);
  if(!lector) {
    await p.click('#prox button');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'t-ritmo');
    assert.equal(await p.locator('#t-progreso').evaluate(e=>e.open),true);
    await p.locator('#t-ritmo').press('Enter');
  } else await cambiar.press('Enter');
  assert.equal(await p.innerText('#t-meta'),'3.15M sats');
  await pintar([{...habitual[0],sats:3600}]);
  assert.equal(await p.innerText('#t-meta'),'10k sats');
  assert.equal(await p.innerText('#t-pct'),'36%');
  assert.doesNotMatch(await p.innerText('#t-ritmo'),/semanas/);
  await pintar([{...habitual[0],sats:270000}]);
  assert.equal(await p.innerText('#t-meta'),'500k sats');
  assert.equal(await cambiar.isVisible(),false);
  assert.equal(await p.isVisible('#m-parada'),false);
  const gigante=await pintar([{...apertura,sats:2134567080003-9*76923},...habitual]);
  const m=String(gigante.paradas[0].m);
  const poste=p.locator('#m-parada');
  assert.equal(await poste.evaluate(el=>el.value),m);
  assert.ok((await poste.getAttribute('aria-label')).includes(Number(m).toLocaleString('en-US')),'con un saldo enorme, la cifra exacta');
  await poste.press('Enter');
  await p.waitForSelector('#d-orilla[open]');
  assert.ok((await p.getAttribute('.or-letrero','aria-label')).includes(Number(m).toLocaleString('en-US')));
  await p.keyboard.press('Escape');
  await vuelveElFoco(p,'#m-parada');
  await metas(p);
  await revisar(p);
  // Quien cierra y pasa enseguida a otro botón se queda en él: el aviso de cierre llega después y no le quita el foco.
  assert.equal(await p.evaluate(async()=>{
    const d=document.getElementById('d-ruta'),cerrado=new Promise(r=>d.addEventListener('close',()=>setTimeout(r),{once:true}));
    d.close();
    document.getElementById('t-ritmo').focus({preventScroll:true});
    await cerrado;
    return document.activeElement.id;
  }),'t-ritmo');
  await pintar(libro);
}

const metas=async p=>{await p.locator('#t-ruta').press('Enter');await p.waitForSelector('#cm-lista:not([hidden])');};
const puerta=async p=>{
  await irA(p,'graficos');
  await p.locator('#pu-aportes').press('Enter');
  // El texto de la vez anterior sigue ahí: lo que dice que ya abrió es el destino, que se vacía al cerrar.
  await p.waitForFunction(()=>document.querySelector('#ap-destino').value);
};
const cerrarPuerta=async p=>{
  await p.locator('#pu-aportes').press('Enter');
  await p.waitForSelector('#aportes',{state:'hidden'});
};

// (522) «Tus metas»: las cumbres y las etapas de la montaña. Las paradas ya no se eligen aquí.
async function lejos(p,lector) {
  await metas(p);
  const destino=p.locator('#ru-destino');
  assert.equal(await p.locator('#cm-pareja article').count(),2);
  const lista=await destino.locator('option').evaluateAll(l=>l.map(o=>Number(o.value)));
  assert.equal(lista[0],3000000);
  assert.ok(!lista.includes(3150000)&&lista.includes(5e6)&&lista.includes(1e8),'las paradas están en la orilla');
  assert.match(await p.innerText('#ru-saldo'),/2,972,307 de 3,000,000/);
  assert.match(await p.innerText('#ru-llegada'),/Alrededor de una semana/);
  await p.selectOption('#ru-destino','5000000');
  assert.match(await p.innerText('#ru-llegada'),/Unos 7 meses/);
  assert.match(await p.innerText('#ru-rango'),/Etapa futura/);
  assert.ok(await p.isVisible('#ru-carta')); // (573) cada quien escribe la suya
  if(!lector){
    await p.click('#ru-carta');
    assert.equal(await p.inputValue('#cap-etapa'),'5000000');
    // 410 · La carta ofrece también las tres paradas y respeta el destino elegido.
    const destinos=await p.locator('#cap-etapa option').evaluateAll(opciones=>opciones.map(o=>Number(o.value)));
    assert.deepEqual(destinos.slice(0,3),[3000000,3150000,3300000]);
    assert.equal(new Set(destinos).size,destinos.length);
    assert.ok(destinos.includes(5e6));
    assert.equal(await p.isVisible('#cap-fecha'),false);
    await p.locator('#d-capsula input[value="fecha"]').check();
    assert.equal(await p.isVisible('#cap-fecha'),true);
    assert.equal(await p.isVisible('#cap-etapa'),false);
    await p.locator('#d-capsula input[value="etapa"]').check();
    assert.equal(await p.inputValue('#cap-etapa'),'5000000');
    await p.click('#cap-cancelar');
  }
  await mostrar(p,{compras:[{...apertura,sats:2363300},...habitual]});
  assert.equal(await destino.inputValue(),'5000000','Un cambio de saldo conserva la meta elegida');
  assert.match(await p.innerText('#ru-saldo'),/3,055,607 de 5,000,000/);
  await mostrar(p,{compras:libro});
  await p.click('[data-editar=personal]');
  assert.equal(await p.inputValue('#cm-sats'),'3,000,000');
  assert.equal(await p.isVisible('#ru-plan'),false,'Al escribir una cumbre, las etapas se apartan');
  await p.click('#cm-cancelar');
  assert.equal(await p.isVisible('#ru-plan'),true);
  // De una etapa a simular los aportes que pide.
  await p.locator('#ru-simular').press('Enter');
  await p.waitForFunction(()=>document.querySelector('#ap-destino').value==='5000000');
  assert.equal(await p.locator('#d-ruta').evaluate(d=>d.open),false);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'aportes');
  assert.equal(await p.getAttribute('#pu-aportes','aria-expanded'),'true');
  await cerrarPuerta(p);
}

async function visitar(p) {
  await puerta(p);
  const botones=p.locator('#ap-comparar button'), destino=p.locator('#ap-destino');
  const n=()=>botones.evaluateAll(xs=>xs.map(b=>Number(b.value)));
  const activo=()=>p.locator('#ap-comparar [aria-pressed="true"]').getAttribute('value');
  const datos=()=>botones.locator('.ap-plazo').allTextContents();
  assert.deepEqual(await n(),[3000000,3150000,3300000]);
  assert.deepEqual(await datos(),['1 aporte','3 aportes','5 aportes']);
  assert.equal(await activo(),'3000000');
  assert.match(await p.innerText('#ap-razon'),/76,923/);
  const sitios=new Set();
  for (const i of [1,0,2]) {
    await botones.nth(i).press('Enter');
    assert.ok(await botones.nth(i).evaluate(b=>document.activeElement===b),'Se conserva el foco al elegir el destino');
    assert.equal(await activo(),await destino.inputValue());
    sitios.add(await p.innerText('#ap-meta'));
  }
  assert.equal(sitios.size,3);
  assert.equal(await destino.inputValue(),'3300000');
  await revisar(p,'#aportes');
  await p.click('#ap-doble');
  assert.deepEqual(await datos(),['1 → 0','3 → 1','5 → 3']);
  assert.match(await botones.first().getAttribute('aria-label'),/hoy/);
  await botones.nth(1).press('Enter');
  assert.match(await p.innerText('#ap-razon'),/1 aporte de 76,923/);
  assert.equal(await p.inputValue('#ap-extra'),'100');
  await p.selectOption('#ap-destino','100000000');
  assert.equal(await p.locator('#ap-comparar [aria-pressed=true]').count(),0);
  const sig={...apertura,sats:2363300};
  await mostrar(p,{compras:[sig,...habitual]});
  assert.deepEqual(await n(),[3150000,3300000,3500000]);
  assert.equal(await destino.inputValue(),'100000000','Un cambio de saldo conserva la meta válida elegida');
  await cerrarPuerta(p);
  assert.equal(await botones.count(),0);
  await p.locator('#pu-aportes').press('Enter');
  await p.waitForFunction(()=>document.querySelector('#ap-destino').value);
  assert.equal(await destino.inputValue(),'3150000','Al volver se ofrece la parada más próxima');
  await cerrarPuerta(p);
  await mostrar(p,{compras:libro});
}

const simular=async(p)=>{
  const importe=p.locator('#ap-aporte'), extra=p.locator('#ap-extra');
  const valor=async()=>Promise.all(['aporte','unidad','cada','extra'].map(id=>p.inputValue('#ap-'+id)));
  await puerta(p);
  await p.selectOption('#ap-destino','3500000');
  assert.deepEqual(await valor(),['50','usd','semana','']);
  await p.locator('#ap-doble').press('Enter');
  assert.equal(await extra.inputValue(),'100');
  assert.equal(await p.getAttribute('#ap-doble','aria-pressed'),'true');
  assert.match(await p.innerText('#ap-razon'),/5 aportes/);
  await mostrar(p,{precio:78000});
  assert.match(await p.innerText('#ap-razon'),/7 aportes/);
  assert.equal(await p.inputValue('#ap-destino'),'3500000');
  assert.equal(await p.textContent('#t-meta'),'3M sats');
  await mostrar(p,{precio:65000});
  assert.match(await p.innerText('#ap-razon'),/5 aportes/);
  await p.click('#ap-detalle summary');
  assert.match(await p.innerText('#ap-supuesto'),/no se guarda/i);
  await revisar(p,'#aportes');
  await extra.fill('500');
  assert.match(await p.innerText('#ap-llegada'),/hoy/i);
  await extra.fill('2.011');
  assert.equal(await p.innerText('#ap-llegada'),'Revisa la extra');
  await extra.fill('-15');
  assert.equal(await p.innerText('#ap-llegada'),'Revisa la extra');
  await p.click('#ap-sin-extra');
  assert.equal(await extra.inputValue(),'');
  assert.match(await p.innerText('#ap-razon'),/7 aportes/);
  await p.click('#ap-igual');
  await p.selectOption('#ap-unidad','sats');
  assert.deepEqual(await valor(),['','sats','semana','']);
  await importe.fill('45000');
  await extra.fill('21500');
  await p.selectOption('#ap-cada','dos-semanas');
  assert.match(await p.innerText('#ap-razon'),/12 aportes/);
  await mostrar(p,{precio:null});
  assert.match(await p.innerText('#ap-razon'),/12 aportes/);
  await p.selectOption('#ap-unidad','usd');
  assert.equal(await p.innerText('#ap-llegada'),'Dólares sin cotización');
  await mostrar(p,{precio:60000,viejo:true});
  await importe.fill('50');
  await extra.fill('100');
  assert.match(await p.innerText('#ap-supuesto'),/sin actualizar/);
  await revisar(p,'#aportes');
  await cerrarPuerta(p);
  assert.equal(await extra.inputValue(),'');
  assert.equal(await importe.inputValue(),'');
  await irA(p,'resumen');
  await metas(p);
  assert.match(await p.innerText('#ru-precio'),/sin actualizar/);
  await p.keyboard.press('Escape');
  await mostrar(p,{precio:65000,viejo:false});
  await puerta(p);
  assert.deepEqual(await valor(),['50','usd','semana','']);
  await cerrarPuerta(p);
  await irA(p,'resumen');
};

const browser=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,height,lector] of [[390,844,false],[320,685,true],[1360,898,false]]){
    const {p,abrir,cerrar}=await pagina(browser,s.url,{width,height,lector,muestra:true,
      tema:lector?'claro':'oscuro',dia:'2026-12-13',efectos:lector?'ninguno':'todos',config:lector?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(18000);
    try {
      await p.clock.setFixedTime(new Date('2026-12-13T18:00:00Z'));
      await p.route('**/api/compras',r=>r.request().method()==='GET' && librosDePrueba.has(p)
        ?r.fulfill({json:librosDePrueba.get(p)}):r.continue());
      await p.route('**/api/precio',r=>r.fulfill({json:{precio:65000,viejo:false,ts:Date.UTC(2026,11,13,18),fuente:'Coinbase',...precios.get(p)}}));
      await abrir();
      await p.evaluate(axe.source);
      const peticiones=[];
      p.on('request',r=>{if (r.method()!=='GET')peticiones.push(r.method())});
      const {sats}=await mostrar(p,{compras:libro,traslados:[],precio:65000,viejo:false,errorPrecio:false});
      assert.equal(sats,2972307);
      await sendero(p,lector);
      await lejos(p,lector);
      await visitar(p);
      await simular(p);
      await album(p);
      assert.deepEqual(peticiones,[],'La prueba de aportes no escribe en el servidor');
      const final=await p.evaluate(async()=>{
        const {R,S}=await import(document.querySelector('link[href^="/estado.js"]').href);
        return [R.sats,S.compras,Object.keys(localStorage).filter(k=>/ap-extra|ap-aporte/.test(k))];
      });
      assert.deepEqual(final,[sats,libro,[]]);
      if (!lector) await anotar(p);
      console.log('OK · metas, simulación y llegadas',width,lector?'lectura':'administración');
    }finally{await cerrar()}
  }
}finally{await browser.close();s.parar()}
