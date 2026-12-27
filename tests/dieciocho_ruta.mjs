// 392 · La miniatura y el farol deben coincidir con el dato y con el botón,
// aunque lectura, tamaño de letra, barra reducida y ancho sean distintos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor, abrirBosque } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

// Una cantidad puede romperse en dos líneas sin producir scroll horizontal.
// Medimos las líneas de texto y verificamos que la postal sigue siendo táctil.
async function comprobarResumen(p) {
  const estado=await p.evaluate(()=>{
    const lineas=n=>{
      const rango=document.createRange();
      rango.selectNodeContents(n);
      return rango.getClientRects().length;
    };
    const botones=[...document.querySelectorAll('#t-paradas button')];
    document.querySelector('#t-paradas').scrollIntoView({block:'center',behavior:'instant'});
    return botones.map(boton=>{
      const r=boton.getBoundingClientRect(),i=boton.querySelector('.ru-lugar')?.getBoundingClientRect();
      const area=i&&document.elementFromPoint(i.x+i.width/2,i.y+i.height/2);
      return [lineas(boton.querySelector('b')??boton),!!area&&boton.contains(area),r.height>=44];
    });
  });
  // (502) La próxima parada es la foto grande; las dos siguientes son botones con su miniatura.
  assert.deepEqual(estado,Array.from({length:2},()=>[1,true,true]));
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
}

// Probar el recorte que ejecuta el navegador. Comprobar solo el atributo d
// no descubre un recorte desplazado al origen de la caja de los mares.
async function comprobarLuna(p) {
  const muestras=await p.evaluate(async()=>{
    const {luna}=await import(document.querySelector('link[href^="/montana.js"]').href);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 160 120');
    Object.assign(svg.style,{position:'fixed',left:'0',top:'0',zIndex:10000,width:'160px',height:'120px'});
    document.body.append(svg);
    try {
      return [false,true].flatMap(local=>[0,.25,.5,.75].map(fase=>{
        // El andén y la plaza dibujan en coordenadas locales. La escena
        // principal utiliza directamente las del cielo.
        svg.innerHTML=local ? '<g transform="translate(100 70)">'+luna(0,0,40,fase)+'</g>' : luna(100,70,40,fase);
        const mares=svg.querySelector('.luna-mares path');
        mares.style.pointerEvents='fill';
        return [84,117].map(x=>document.elementFromPoint(x,65)===mares);
      }));
    } finally {svg.remove();}
  });
  const ciclo=[[false,false],[false,true],[true,true],[true,false]];
  assert.deepEqual(muestras,[...ciclo,...ciclo]);
}


// La escala horizontal mide días. Si las compras se concentran en una
// semana, elegir cada enésima posición de la lista amontona las fechas.
async function comprobarFechas(p) {
  const casos=await p.evaluate(async()=>{
    const modulo=nombre=>import(document.querySelector('link[href^="/'+nombre+'.js"]').href);
    const {dibujarGrafico}=await modulo('grafico');
    const {dibujarEscalera}=await modulo('escalera');
    const {dibujarValor}=await modulo('valor');
    const caja=document.createElement('div'), leyenda=document.createElement('p');
    caja.className='lienzo';
    document.body.append(caja);
    const resultado=[];
    try {
      for (const ancho of [280,560]) for (const dias of [[0,1,2,3,380],[0,1],[0,0],[0,1,2,5],[0,7,8,9,13]]) {
        const serie=dias.map((d,i)=>({fecha:new Date(Date.UTC(2024,11,29+d)).toISOString().slice(0,10),v:i+2,p:50100+i*100,valor:i+2,inv:i+1}));
        caja.style.width=ancho+'px';
        for(const vista of ['Precio','Valor','Costo','Sats']){
          if(vista==='Precio'){
            if(!dias.at(-1))continue; // Un solo cierre por día.
            dibujarGrafico(caja,leyenda,{serie,compras:[],rango:0,hoy:serie.at(-1).fecha});
          }else if(vista==='Valor')dibujarValor(caja,leyenda,{serie});
          else dibujarEscalera(caja,leyenda,null,{puntos:serie,escalon:vista==='Sats',desdeCero:vista==='Sats',fmtEje:String,defecto:'',aria:vista});
          const etiquetas=[...caja.querySelectorAll('text.g-t:not(.v-eje,.g-eje)')];
          const textos=etiquetas.map(t=>t.textContent);
          const linea=caja.querySelector('.s-linea,.v-valor');
          if(linea) {
            const margen=linea.getBBox().x;
            const legible=[...caja.querySelectorAll('.v-eje')].every(t=>t.getBBox().x+t.getBBox().width+5<=margen);
            if(!legible)resultado.push({vista,ancho,dias,problema:'cifras dentro del trazo'});
            if(!dias.at(-1)&&margen<ancho/2)resultado.push({vista,problema:'un solo día descentrado'});
          }
          const cajas=etiquetas.map(t=>t.getBBox());
          const dentro=cajas.every((r,i)=>r.x>=0&&r.x+r.width<=ancho+1&&(!i||r.x>=cajas[i-1].x+cajas[i-1].width+5));
          if(!dentro||new Set(textos).size!==textos.length||textos.length<(dias.at(-1)?2:1))resultado.push({vista,ancho,dias,textos});
        }
      }
      return resultado;
    } finally {caja.remove();}
  });
  assert.deepEqual(casos,[],'Fechas legibles en las cuatro vistas');
}

// Un solo punto de tabulación y una sola fecha leída al cruzar de mes.
async function comprobarCalendario(p) {
  await p.click('#pestanas [data-pestana=graficos]');
  await p.click('#ob-abrir');
  const tamano=p.viewportSize();
  // La mira gira con el plazo. Incluso en apaisado, no atraviesa el cierre.
  for(const [width,height,plazo] of [[844,390,'30'],[320,640,'todo']]) {
    await p.setViewportSize({width,height});
    await p.click('#ob-rangos [data-plazo="'+plazo+'"]');
    const sitio=await p.evaluate(()=>{
      const caja=s=>document.querySelector(s).getBoundingClientRect();
      const mira=caja('#ob-lente .ob-mira');
      return mira.right+2<=caja('#ob-cerrar').left && mira.top>=caja('#ob-lente').top &&
        caja('#ob-lente .ob-astro').left>=caja('#ob-t').right &&
        document.getElementById('ob-hoja').scrollWidth<=document.getElementById('ob-hoja').clientWidth+1;
    });
    assert.ok(sitio,'Cielo del Observatorio a '+width+' px');
  }
  await p.setViewportSize(tamano);
  await p.click('#ob-rangos [data-plazo="12"]');
  const seccion=nombre=>p.click('#ob-menu [data-ob="'+nombre+'"]');
  const activa=p.locator('#ob-dias button[aria-pressed=true]');
  const fecha=()=>activa.getAttribute('data-fecha');
  const mover=async(tecla,destino)=>{
    await p.keyboard.press(tecla);
    assert.equal(await fecha(),destino,tecla);
    assert.ok(await activa.evaluate(b=>b===document.activeElement && b.tabIndex===0),tecla);
  };
  await seccion('actividad');
  const entradas=()=>p.locator('#ob-dias button').evaluateAll(bs=>bs.filter(b=>b.tabIndex===0).length);
  assert.equal(await entradas(),1);
  await p.click('#ob-dias [data-fecha="2026-12-01"]');
  await activa.focus();
  await mover('ArrowLeft','2026-11-30');
  await mover('PageUp','2026-10-30');
  await mover('Home','2026-10-26');
  await mover('End','2026-11-01');
  await mover('PageDown','2026-12-01');
  await mover('PageDown','2026-12-20');
  await mover('ArrowRight','2026-12-20');
  await mover('Shift+PageUp','2025-12-21');
  await mover('Home','2025-12-21');
  await mover('PageDown','2026-01-21');
  await mover('ArrowDown','2026-01-28');
  await mover('ArrowUp','2026-01-21');
  await p.keyboard.press('Tab');
  assert.ok(!await p.locator('#ob-dias :focus').count());
  await seccion('informe');
  await seccion('actividad');
  assert.equal(await fecha(),'2026-01-21');
  assert.equal(await entradas(),1);
  await p.click('#ob-rangos [data-plazo="30"]');
  assert.ok(await fecha()>='2026-11-21');
  await p.click('#ob-rangos [data-plazo=elegir]');
  for (const [id,dia] of [['#ob-inicio','2024-02-28'],['#ob-fin','2024-03-31']]) {
    await p.fill(id,dia);
    await p.dispatchEvent(id,'change');
  }
  await p.locator('#ob-dias [data-fecha="2024-03-31"]').focus();
  await mover('PageUp','2024-02-29');
  await mover('Home','2024-02-28');
  await mover('End','2024-03-03');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-observatorio',{state:'hidden'});
}

async function comprobarAportes(p) {
  await p.click('#pestanas [data-pestana=graficos]');
  const original=p.viewportSize();
  await p.setViewportSize({width:320,height:640});
  const abrir=async()=>{await p.click('#pu-aportes');await p.waitForFunction(()=>document.querySelector('#ap-llegada').textContent);};
  await abrir();
  const paradas=p.locator('#ap-comparar button b');
  assert.equal(await paradas.count(),3);
  const rotas=()=>paradas.evaluateAll(es=>es.filter(el=>{
    const rango=document.createRange();
    rango.selectNodeContents(el);
    return rango.getClientRects().length>1 || el.scrollWidth>el.clientWidth+1;
  }).map(e=>e.textContent));
  assert.deepEqual(await rotas(),[],'Las cantidades de las paradas deben leerse enteras');
  // Con la letra más grande no cabe todo a la vez, pero sí lo que se está cambiando junto a su resultado.
  assert.ok(await p.evaluate(()=>{
    const borde=id=>document.getElementById(id).getBoundingClientRect();
    return borde('ap-llegada').bottom-borde('ap-extra').top < borde('pestanas').top-borde('minicab').bottom;
  }),'El plazo queda a la vista con el aporte de hoy');
  const unidad=p.locator('#ap-unidad');
  const cambio=async(moneda,importe,extra)=>{
    await unidad.selectOption(moneda);
    assert.equal(await p.inputValue('#ap-aporte'),importe);
    assert.equal(await p.inputValue('#ap-extra'),extra);
  };
  await unidad.selectOption('usd');
  await p.fill('#ap-aporte','37.50');
  await p.fill('#ap-extra','9.25');
  await cambio('sats','','');
  await p.fill('#ap-aporte','50505');
  await p.fill('#ap-extra','1234');
  await cambio('usd','37.50','9.25');
  await cambio('sats','50505','1234');
  assert.deepEqual(await rotas(),[]);
  await p.click('#pu-aportes');
  assert.equal(await p.inputValue('#ap-aporte'),'');
  await abrir();
  assert.equal(await p.inputValue('#ap-extra'),'');
  assert.notEqual(await p.inputValue('#ap-aporte'),'37.50');
  await cambio('sats','','');
  await p.click('#pu-aportes');
  await p.setViewportSize(original);
}

// La ficha de consulta debe dejar a la vista el extremo elegido.
async function comprobarAlbum(p, teclado) {
  await abrirBosque(p);
  await p.locator('#dh-postal .po-llama').waitFor({state:'attached'});
  const lectura=await p.locator('#dh-postal').evaluate(el=>{
    const marco=el.getBoundingClientRect();
    const dentro=[...el.querySelectorAll('.po-llama, .po-escribe, .po-vapor')].every(pieza=>{
      const r=pieza.getBoundingClientRect();
      return r.width>0 && r.left>marco.left && r.right<marco.right && r.top>marco.top && r.bottom<marco.bottom;
    });
    const destinos=[...el.querySelectorAll('[fill^="url("],[stroke^="url("]')].every(pieza=>{
      const tinta=[pieza.getAttribute('fill'),pieza.getAttribute('stroke')].find(t=>t?.startsWith('url('));
      return !!el.querySelector(tinta.slice(4,-1));
    });
    return [dentro,destinos,el.getAnimations({subtree:true}).some(a=>a.animationName==='po-farol')];
  });
  assert.deepEqual(lectura,[true,true,false],'lámina completa, tintas locales y llama en reposo sin efectos');
  const cordillera=await p.evaluate(async()=>{
    const {R}=await import(document.querySelector('link[href^="/estado.js"]').href);
    const columnas=[...document.querySelectorAll('.dh-pico')].map(col=>{
      const n=R.items.reduce((s,c)=>s+(c.tipo!=='venta'&&c.fecha.slice(0,4)===col.dataset.anio?c.sats:0),0);
      return {n,h:col.querySelector('i').getBoundingClientRect().height};
    });
    const tope=Math.max(...columnas.map(d=>d.n)),alto=Math.max(...columnas.map(d=>d.h));
    return columnas.map(({n,h})=>({h,esperado:n?Math.max(1,n/tope*alto):0}));
  });
  assert.ok(cordillera.length>1 && cordillera.every(c=>Math.abs(c.h-c.esperado)<.2),
    'Cada pico conserva su proporción '+JSON.stringify(cordillera));
  // 488 · La forma sale de la altura, «Tú» está solo en el año en curso y las cifras no se enciman.
  const sierra=await p.evaluate(()=>{
    const picos=[...document.querySelectorAll('.dh-pico')], alto=x=>x.querySelector('i').getBoundingClientRect().height;
    const tope=Math.max(...picos.map(alto)), foto=(x,s)=>getComputedStyle(x.querySelector('i'),s).backgroundImage;
    const cifras=picos.map(x=>x.querySelector('b').getBoundingClientRect());
    return {
      formas:picos.filter(x=>alto(x)>1).every(x=>{
        const k=alto(x)/tope, forma=k>=.55?'pico':k>=.2?'cerro':'loma';
        return Math.abs(k-.55)<.01||Math.abs(k-.2)<.01||x.dataset.cerro.startsWith(forma)&&foto(x,'::before').includes(`foto-cerro-${x.dataset.cerro}-`);
      }),
      tu:picos.map(x=>foto(x,'::after').includes('foto-cerro-tu-')).join()===picos.map(x=>x.matches('.hoy')).join(),
      libres:cifras.every((a,i)=>cifras.slice(i+1).every(b=>a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))
    };
  });
  assert.deepEqual(sierra,{formas:true,tu:true,libres:true},'488 · la sierra de los años');
  await abrirBosque(p);
  await p.locator('#dh-pinos button:enabled svg').first().waitFor();
  const pinos=await p.locator('#dh-pinos button').evaluateAll(botones=>botones.every(b=>{
    const r=b.getBoundingClientRect(),i=b.querySelector('svg');
    if (b.disabled) return !i;
    const copa=i.getBoundingClientRect();
    return r.width>=44 && r.height>=44 && copa.width>0 && copa.left>=r.left && copa.right<=r.right;
  }));
  assert.ok(pinos,'las copas y el área táctil quedan en su mes');
  await p.click('#dh-bosque > summary');
  if (!teclado) return;
  const vistas=p.locator('#dh-vistas button');
  for (const [tecla,desde,hasta] of [['End',0,-1],['Home',-1,0]]) {
    await vistas.nth(desde).press(tecla);
    const borde=vistas.nth(hasta);
    await p.waitForFunction(k=>{
      const tira=document.querySelector('#dh-vistas'), r=tira.getBoundingClientRect();
      const b=[...tira.children].at(k), caja=b.getBoundingClientRect();
      return b.matches(':focus[aria-pressed=true]')&&caja.left>=r.left-1&&caja.right<=r.right+1;
    },hasta);
    assert.ok(await borde.isVisible());
  }
}

async function comprobarLibreta(p, width) {
  await p.waitForSelector('#lista .mes-sierra');
  const presentacion=await p.locator('#lista summary').evaluateAll(meses=>meses.map(mes=>{
    const caja=mes.getBoundingClientRect();
    const escena=mes.querySelector('.mes-sierra').getBoundingClientRect();
    const ocupa=texto=>{
      const rango=document.createRange();
      rango.selectNodeContents(texto);
      return [...rango.getClientRects()].some(c=>c.width>1&&c.height>1&&c.right>escena.left+1&&c.bottom>escena.top+1&&c.top<escena.bottom-1);
    };
    return {dentro:escena.left>=caja.left&&escena.right<=caja.right+1&&escena.bottom<=caja.bottom+1,
      pisa:ocupa(mes.querySelector('h3'))||ocupa(mes.querySelector('.mes-cota'))};
  }));
  assert.ok(presentacion.length&&presentacion.every(m=>m.dentro&&!m.pisa),width+' · meses sin solapar el texto '+JSON.stringify(presentacion));
  if(width<1100)return;
  await p.click('#l-tabla');
  const tabla=p.locator('#d-tabla .dt-caja');
  await tabla.waitFor();
  const orden=await tabla.evaluate(async area=>{
    const celda=s=>area.querySelector(s).getBoundingClientRect();
    const caja=area.getBoundingClientRect();
    const partida=celda('tbody th').x;
    area.scrollTo({top:area.scrollHeight,left:area.scrollWidth,behavior:'instant'});
    await new Promise(r=>requestAnimationFrame(r));
    return [area.scrollTop>0,Math.abs(celda('thead th').top-caja.top)<2,
      Math.abs(celda('tbody th').x-partida)<1,!!area.querySelector('tr[data-apunte=compra]')];
  });
  assert.deepEqual(orden,[true,true,true,true]);
  await p.click('#dt-cerrar');
}

async function comprobarGlobo(p) {
  const previo=await p.evaluate(()=>scrollY);
  const dibujo=p.locator('#lienzo');
  await dibujo.locator('.g-linea').waitFor();
  for (const tecla of ['Home','End']) {
    await dibujo.press(tecla);
    const libre=await p.evaluate(()=>{
      const punto=document.querySelector('#lienzo .gc-p').getBoundingClientRect();
      const aviso=document.querySelector('#g-tarjeta').getBoundingClientRect();
      return aviso.width>0&&punto.width>0&&(punto.right<aviso.left||punto.left>aviso.right||punto.bottom<aviso.top||punto.top>aviso.bottom);
    });
    assert.ok(libre,'Punto de precio visible al pulsar '+tecla);
  }
  await dibujo.blur();
  await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),previo);
}

// 429 · El foco inicial está en Entendido. Ni la letra grande ni una
// visita anterior a las novedades antiguas deben esconder el principio.
async function comprobarNovedades(p) {
  const abrir=async()=>{
    await p.click('#cuenta-btn');
    await p.click('#d-cuenta [data-cuenta="novedades"]');
    await p.waitForSelector('#d-cambios[open]');
    await p.waitForFunction(()=>document.activeElement===document.getElementById('cam-ok'));
  };
  const situacion=()=>p.locator('#d-cambios').evaluate(d=>{
    const caja=d.getBoundingClientRect();
    const r=id=>document.getElementById(id).getBoundingClientRect();
    const cuerpo=document.getElementById('cam-cuerpo');
    const boton=r('cam-ok');
    return {
      principio:r('cam-t').top>=caja.top && cuerpo.scrollTop===0,
      visible:boton.top>=caja.top && boton.bottom<=caja.bottom+1 && boton.bottom<=innerHeight,
      ancho:cuerpo.scrollWidth<=cuerpo.clientWidth+1 && d.scrollWidth<=d.clientWidth+1,
      plegado:!document.getElementById('cam-antes').open,
      cabe:cuerpo.scrollHeight<=cuerpo.clientHeight+1,
    };
  });
  await abrir();
  const inicio=await situacion();
  assert(inicio.principio && inicio.visible && inicio.ancho && inicio.plegado,JSON.stringify(inicio));
  if([390,844].includes(p.viewportSize().width))assert(inicio.cabe);
  const cabina=p.locator('#cam-cabina .oso-ilu'); // los tres que saludan o, si la novedad es alguien, su retrato (735)
  assert(await cabina.isVisible());
  assert.equal(await cabina.evaluate(v=>getComputedStyle(v).animationName),'none');
  const items=await p.locator('#cam-lista li').allTextContents();
  assert(items.length>=3 && items.length<=6);
  await p.click('#cam-antes summary');
  assert.equal(await p.locator('#cam-antes-c ul').count(),5);
  await p.locator('#cam-antes-c li').last().scrollIntoViewIfNeeded();
  const final=await situacion();
  assert(final.visible && final.ancho && !final.plegado);
  await p.click('#cam-ok');
  await abrir();
  assert.deepEqual(await situacion(),inicio);
  await p.keyboard.press('Escape');
  console.log('429 · Novedades desde el principio y cierre visible',p.viewportSize().width);
}

// La lista recuerda su scroll al cerrar el diálogo. La acción que se haría
// con Enter debe quedar a la vista, también después de filtrar o reabrir.
async function comprobarComandos(p,lector) {
  const comprobar=async etapa=>{
    const estado=await p.locator('#d-paleta[open]').evaluate(d=>{
      const l=d.querySelector('#pl-lista'), r=l.getBoundingClientRect();
      const a=d.querySelector('[aria-selected=true]'), b=a.getBoundingClientRect();
      const foco=document.activeElement;
      return {
        elegida:foco.id==='pl-campo' && foco.getAttribute('aria-activedescendant')===a.id,
        visible:b.top>=r.top-1 && b.bottom<=r.bottom+1,
        cabe:d.scrollWidth===d.clientWidth && l.scrollWidth===l.clientWidth &&
          d.querySelector('#pl-cerrar').getBoundingClientRect().bottom<=innerHeight+1,
        anotar:l.innerText.includes('Anotar compra'),
      };
    });
    assert.deepEqual(estado,{elegida:true,visible:true,cabe:true,anotar:!lector},etapa);
  };
  await p.keyboard.press('Control+k');
  await p.keyboard.press('End');
  await comprobar('Fin');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-paleta[open]',{state:'detached'});
  await p.keyboard.press('Control+k');
  await comprobar('Reabrir después de Fin');
  await p.keyboard.press('End');
  await p.keyboard.press('a');
  await comprobar('Filtrar después de Fin');
  await p.click('#pl-cerrar');
  console.log('403 · El resultado activo queda a la vista');
}

// La última lectura no debe confundirse con una consulta nueva cuando
// se pierde la conexión. Se puede reintentar sin salir de Tu cuenta.
async function comprobarEstado(p) {
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-sistema-btn');
  await p.waitForSelector('#sis-lista .sis-fila');
  const actuales=await p.locator('#sis-lista > li').evaluateAll(filas=>filas.map(f=>f.dataset.estado));
  assert.ok(actuales.includes('ok'));
  await p.click('#dc-volver');
  const fallar=r=>r.fulfill({status:503,json:{error:'Servicio temporalmente no disponible'}});
  await p.route('**/api/sistema',fallar);
  try {
    await tocarAjuste(p, '#dc-sistema-btn');
    await p.waitForFunction(()=>document.getElementById('sis-res').textContent.includes('No se pudo'));
    assert.match(await p.textContent('#sis-res'),/última consulta/i);
    assert.equal(await p.locator('#sis-res i').count(),0);
  } finally {await p.unroute('**/api/sistema',fallar);}
  await p.locator('#sis-reintentar').press('Enter');
  await p.waitForSelector('#sis-res i');
  const luces=await p.locator('#sis-res i').evaluateAll(items=>items.map(i=>i.dataset.estado));
  assert.deepEqual(luces,actuales);
  assert.ok(await p.locator('#sis-reintentar').isHidden());
  assert.equal(await p.evaluate(()=>document.activeElement.id),'sis-res');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta[open]',{state:'detached'});
  console.log('404 · Última lectura, reintento y estado de cada servicio');
}

// 411 · El servidor ya aceptó la primera carta, pero su respuesta todavía
// está de camino cuando comenzamos la segunda. No debe borrarla ni cerrarla.
async function comprobarEspera(p) {
  await p.click('#pestanas [data-pestana="resumen"]');
  let liberar;
  const espera=new Promise(fin=>{liberar=fin;});
  let envios=0;
  const demorar=async ruta=>{
    if(ruta.request().method()!=='POST')return ruta.continue();
    envios++;
    const response=await ruta.fetch();
    await espera;
    await ruta.fulfill({response});
  };
  await p.route('**/api/capsulas',demorar);
  await p.route('**/api/capsulas/*/sellar',demorar); // (573) Deshacer la vuelve a sellar en el servidor, sin mandar el texto
  try {
    await p.click('#cap-nueva');
    await p.fill('#cap-texto','El primer farol');
    await p.check('[name=cap-cuando][value=etapa]');
    const salida=p.waitForRequest(r=>r.url().endsWith('/api/capsulas')&&r.method()==='POST');
    await p.click('#cap-sellar');
    await salida;
    await p.locator('#f-capsula').evaluate(form=>form.requestSubmit());
    await p.keyboard.press('Escape');
    await p.click('#cap-nueva');
    await p.fill('#cap-texto','Un segundo farol');
    liberar();
    await p.waitForFunction(()=>!document.getElementById('cap-sellar').disabled);
    assert.equal(envios,1);
    assert.ok(await p.isVisible('#d-capsula[open]'),'La primera respuesta cerró la segunda carta');
    assert.equal(await p.inputValue('#cap-texto'),'Un segundo farol');
    assert.equal(await p.textContent('#cap-error'),'');
    await p.click('#cap-cancelar');

    // Dos toques antes de que llegue la respuesta equivalen a un Deshacer.
    await p.click('#cap-lista [data-anular]');
    await p.waitForFunction(()=>document.getElementById('aviso-txt').textContent==='Carta anulada.');
    await p.locator('#aviso-btn').evaluate(b=>{b.click();b.click();});
    await p.waitForFunction(()=>document.getElementById('aviso-txt').textContent==='Carta sellada otra vez.');
    assert.equal(envios,2,'Debe haber un envío inicial y otro de Deshacer');
    assert.equal(await p.locator('#cap-lista > li.sellada').count(),1);
  } finally {
    liberar();
    await p.unroute('**/api/capsulas',demorar);
    await p.unroute('**/api/capsulas/*/sellar',demorar);
  }
  // Si falla el servidor, un error anterior tampoco pertenece al nombre
  // que se está corrigiendo. La edición vigente sí debe avisar y permitir reintentos.
  const fallo='No pudimos guardar el nombre.';
  let responder;
  const pendiente=new Promise(fin=>{responder=fin;});
  const fallar=async ruta=>{
    await pendiente;
    await ruta.fulfill({status:503,json:{error:fallo}});
  };
  await p.route('**/api/montana',fallar);
  try {
    await p.click('#cuenta-btn');
    await tocarAjuste(p, '#dc-montana');
    await p.fill('#mo-nombre','La Ceiba');
    await p.press('#mo-nombre','Enter');
    await p.waitForSelector('#mo-guardar[aria-busy=true]:disabled');
    assert.equal(await p.textContent('#mo-cancelar'),'Cerrar');
    await p.fill('#mo-nombre','La Ceiba de Luna');
    responder();
    await p.waitForSelector('#mo-guardar:enabled');
    assert.equal(await p.textContent('#mo-error'),'');
    assert.equal(await p.textContent('#mo-cancelar'),'Cancelar');
    await p.click('#mo-guardar');
    await p.waitForFunction(t=>document.getElementById('mo-error').textContent===t,fallo);
    assert.equal(await p.inputValue('#mo-nombre'),'La Ceiba de Luna');
    await p.click('#mo-cancelar');
  } finally {
    responder();
    await p.unroute('**/api/montana',fallar);
  }
  console.log('411 · Borradores, respuesta tardía y reintento sin duplicar');
}

// Una noche en El Salvador puede ser mañana en UTC. Ni el día de la
// portada ni el principio de la carta deben depender del botón del final.
async function comprobarCorreo(navegador,url) {
  const {p,abrir,cerrar}=await pagina(navegador,url,{
    width:320,height:640,muestra:true,efectos:'ninguno',tema:'claro',dia:'2026-12-20',
    config:{letra:'muy-grande',pestanas:'si'},
  });
  try {
    const texto='Desde la cumbre\n\n'+('Te escribo desde el valle.\n'.repeat(30))+'Fin.';
    const creado=Date.parse('2026-12-13T03:30:00Z')/1000;
    const carta={id:83,autor:'Luna',creado,texto,abierta:true,abre_fecha:'2026-12-15',abierta_ts:creado+3*86400};
    await p.route('**/api/capsulas',r=>r.fulfill({json:[carta]}));
    await abrir();
    for(const [width,height] of [[320,640],[844,390]]){
      await p.setViewportSize({width,height});
      // 502 · Leída, la carta se guarda tras el botón «Cartas» del Diario, y el foco va a ese botón.
      if(width!==320)await p.click('#dia-cartas');
      await p.click('#cap-lista [data-leer="83"]');
      const situacion=await p.locator('#d-carta').evaluate(d=>{
        const b=document.getElementById('carta-ok').getBoundingClientRect();
        return [d.scrollTop, d.scrollWidth<=d.clientWidth, b.bottom<=innerHeight, document.activeElement.id];
      });
      assert.deepEqual(situacion,[0,true,true,'carta-t']);
      for(const id of ['#cap-lista','#carta-de'])assert.match(await p.textContent(id),/12 dic 2026/);
      assert.equal(await p.textContent('#carta-texto'),texto);
      await p.locator('#d-carta').evaluate(d=>{d.scrollTop=d.scrollHeight;});
      await p.click('#carta-ok');
      await p.waitForFunction(()=>!document.getElementById('carta-texto').textContent);
      if(width===320)assert.equal(await p.evaluate(()=>document.activeElement.id),'dia-cartas');
      else assert.equal(await p.evaluate(()=>document.activeElement.dataset.leer),'83');
    }
    console.log('412 · Una carta larga desde la primera línea y con fecha local');
  } finally {await cerrar();}
}

// Cambiar de campamento mientras se sella la firma. El aviso corresponde
// a la primera cumbre y un fallo de lectura no invalida el recibo de escritura.
async function comprobarFirmas(p) {
  const cumbre=(hito,alcanzado=true)=>p.evaluate(detail=>{
    document.dispatchEvent(new CustomEvent('libro:firmas',{detail}));
  },{hito,alcanzado});
  let liberar;
  const espera=new Promise(fin=>{liberar=fin;});
  const demorar=async ruta=>{
    const response=await ruta.fetch();
    await espera;
    await ruta.fulfill({response});
  };
  const fallar=r=>r.fulfill({status:503,json:{error:'No hay lectura'}});
  await p.route('**/api/firmas/100000',demorar);
  await p.route('**/api/firmas',fallar);
  try {
    await cumbre(100000);
    await p.fill('#fi-texto','Al pie de los pinos');
    await p.click('#fi-guardar');
    await p.keyboard.press('Escape');
    await cumbre(1000000);
    await p.fill('#fi-texto','Junto al lago');
    liberar();
    await p.waitForSelector('#fi-guardar:enabled',{state:'attached'});
    assert.ok(await p.isVisible('#d-firmas[open]'),'Otra firma cerró el mirador');
    assert.equal(await p.inputValue('#fi-texto'),'Junto al lago');
    assert.equal(await p.locator('#fi-vista').getAttribute('data-refugio'),'mirador');
    await p.click('#fi-cerrar');
    await cumbre(100000);
    assert.equal(await p.locator('#fi-vista').getAttribute('data-refugio'),'cabana');
    assert.equal(await p.inputValue('#fi-texto'),'Al pie de los pinos');
    await p.click('#fi-borrar');
    await p.waitForSelector('#d-firmas[open]',{state:'detached'});
    await cumbre(100000);
    assert.equal(await p.inputValue('#fi-texto'),'');
    await p.click('#fi-cerrar');
    await cumbre(10000000,false);
    assert.equal(await p.locator('#fi-vista').getAttribute('data-refugio'),'observatorio');
    assert.equal(await p.isVisible('#fi-guardar'),false);
    assert.equal(await p.locator('#d-firmas').evaluate(d=>d.scrollWidth-d.clientWidth),0);
    await p.click('#fi-cerrar');
    console.log('413 · Los refugios conservan su identidad y sus firmas');
  } finally {
    liberar();
    await p.unroute('**/api/firmas/100000',demorar);
    await p.unroute('**/api/firmas',fallar);
  }
}

// La figura ocupa el hueco que deja el texto. Medimos también el título
// partido en dos líneas porque la hoja puede caber aunque lo tape la X.
async function comprobarAnotar(p) {
  for (const [width, letra] of [[320,'muy-grande'],[390,'']]) {
    await p.setViewportSize({width,height:844});
    await p.evaluate(valor=>window.libroAcc.fijarLetra(valor),letra);
    await p.click('#anotar');
    await p.waitForSelector('#hoja.abierta');
    for (const tipo of ['compra','venta','traslado']) {
      const opcion=p.locator('#h-tipo [data-tipo="'+tipo+'"]');
      if(tipo!=='compra') await opcion.click();
      assert.equal(await opcion.getAttribute('aria-pressed'),'true');
      const datos=await p.evaluate(()=>{
        const el=selector=>document.querySelector(selector);
        const rango=document.createRange();
        rango.selectNodeContents(el('#hoja-t'));
        // El destino del traslado también forma parte del nombre accesible.
        // Solo el título impreso ocupa sitio delante de la X.
        const recorrido=el('#hoja-t .sr');
        if(recorrido)rango.setEndBefore(recorrido);
        const cerrar=el('#hoja-cerrar').getBoundingClientRect();
        const oso=el('#h-emblema').getBoundingClientRect();
        const panel=el('.hoja-panel');
        const titulo=[...rango.getClientRects()].every(c=>c.left>=oso.right && c.right<=cerrar.left);
        const destino=[...panel.querySelectorAll('.h-ficha')].every(b=>{
          const marca=b.querySelector('.ico')?.getBoundingClientRect();
          return !marca?.width || marca.right<=b.querySelector('.h-ficha-datos').getBoundingClientRect().left;
        });
        return {titulo,destino,cierre:cerrar.width>=44 && cerrar.right<=innerWidth,
          desborde:panel.scrollWidth-panel.clientWidth,quieto:el('.hoja-cab').getAnimations({subtree:true}).length};
      });
      assert.deepEqual(datos,{titulo:true,destino:true,cierre:true,desborde:0,quieto:0},width+' / '+tipo);
    }
    await p.click('#hoja-cerrar');
    await p.waitForSelector('#hoja.abierta',{state:'detached'});
  }
  console.log('400 · Anotar, los tres títulos y el espacio del cierre');
}

// La cordillera queda bajo el primer pliegue en este libro. Usamos los
// eventos reales de cada pico para distinguir el final de una cancelación.
// 430 · Cada recurso de la entrada se baja una sola vez.
async function comprobarAcceso(navegador, url) {
  for(const [width,height,tema] of [[390,844,'oscuro'],[844,390,'claro']]) {
    const p=await navegador.newPage({viewport:{width,height}});
    const pedidos=[];
    p.on('request',solicitud=>pedidos.push(new URL(solicitud.url())));
    try {
      await p.addInitScript(valor=>localStorage.setItem('libro.tema',valor),tema);
      await p.goto(url+'/login');
      await p.locator('#l-oso b').waitFor({state:'attached'});
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>/foto-porton-/.test(getComputedStyle(document.querySelector('.escena'),'::before').backgroundImage)));
      for(const nombre of ['/relieve.svg',width===390?'foto-porton-alta-':'foto-porton-']) {
        const recursos=pedidos.filter(u=>u.pathname.includes(nombre));
        assert.ok(recursos.length<=1&&recursos.every(u=>u.searchParams.has('v')),nombre+' se transfiere una sola vez, con su versión');
      }
      for(const fuente of ['bricolage','fraunces']) {
        assert.equal(pedidos.filter(u=>u.pathname==='/fonts/'+fuente+'.woff2').length,1);
      }
      console.log('430 · Una petición por recurso visible',width,height);
    } finally {await p.close();}
  }
}

async function comprobarEntrada(navegador) {
  const srv=await servidor('mil');
  try {
    const {p,abrir,cerrar}=await pagina(navegador,srv.url,{
      width:390,height:660,tema:'oscuro',efectos:'todos',config:{pestanas:'si'},
    });
    try {
      p.setDefaultTimeout(35_000);
      await p.emulateMedia({reducedMotion:'no-preference'});
      await abrir();
      const cordillera=p.locator('#dh-cordillera');
      await cordillera.evaluate(el=>{
        for(const tipo of ['animationstart','animationcancel','animationend']) {
          el.addEventListener(tipo,e=>{
            if(e.animationName==='dh-sube')e.target.dataset[tipo]='';
          });
        }
      });
      await p.click('#pestanas [data-pestana="historia"]');
      await cordillera.locator('.dh-pico i').first().waitFor();
      await p.waitForSelector('#principal[data-pestana="historia"]:not([data-entra])');
      const n=await cordillera.locator('.dh-pico i').count();
      assert.ok(n>=2);
      assert.ok(await cordillera.evaluate(el=>el.getBoundingClientRect().top>innerHeight));
      assert.equal(await cordillera.locator('[data-animationstart],[data-animationcancel]').count(),0);
      await cordillera.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForFunction(total=>document.querySelectorAll(
        '#dh-cordillera [data-animationend],#dh-cordillera [data-animationcancel]'
      ).length===total,n);
      assert.equal(await cordillera.locator('[data-animationend]').count(),n);
      assert.equal(await cordillera.locator('[data-animationcancel]').count(),0);
      await p.waitForSelector('#dh-cordillera:not([data-aparece])');
      console.log('402 · Terminaron los',n,'picos al entrar en pantalla');
    } finally {await cerrar();}
  } finally {srv.parar();}
}

// 405 · En escritorio la tarjeta vive en una columna estrecha. Las extras
// cuentan para llegar, pero no deben convertirse en la referencia habitual.
async function comprobarPrimeras(navegador) {
  const srv=await servidor('hoy');
  try {
    const {p,abrir,cerrar}=await pagina(navegador,srv.url,{
      width:1280,height:800,efectos:'ninguno',config:{pestanas:'si'},
    });
    try {
      p.setDefaultTimeout(40_000);
      let segunda=false;
      await p.route('**/api/compras',async ruta=>{
        const respuesta=await ruta.fetch(), [una]=await respuesta.json();
        // Con la extra quedará un solo sat. La compra habitual vale 100 sats.
        const extra={...una,extra:true,sats:segunda?49_899:49_999};
        const json=segunda?[extra,{...una,id:una.id+1,extra:false,sats:100}]:[extra];
        await ruta.fulfill({response:respuesta,json});
      });
      await abrir();
      await p.waitForSelector('#com-cantidad:not(:empty)');
      assert.equal(await p.textContent('#com-aporte'),'Solo extras');
      assert.match(await p.textContent('#dia-clasif'),/SE BUSCA 1 sat para llegar a 50k sats/);
      assert.match(await p.innerText('#com-txt'),/^Falta 1 sat$/);
      assert.doesNotMatch(await p.innerText('#com-estimacion'),/cubriría|faltarían/);
      assert.ok(await p.locator('#t-comienzo').evaluate(el=>{
        const palabra=document.createRange();
        palabra.setStart(el.firstChild,0);
        palabra.setEnd(el.firstChild,'Rumbo'.length);
        return palabra.getClientRects().length===1 && el.scrollWidth<=el.clientWidth;
      }), 'Rumbo cabe entero en la columna de escritorio');
      segunda=true;
      await p.setViewportSize({width:320,height:680});
      await abrir();
      await p.waitForSelector('#com-cantidad:not(:empty)');
      assert.equal(await p.innerText('#com-cantidad'),'100 sats');
      assert.match(await p.innerText('#com-txt'),/^Falta 1 sat$/);
      assert.match(await p.innerText('#com-estimacion'),/Una compra igual/);
      assert.ok(await p.locator('#comienzo').evaluate(el=>el.scrollWidth<=el.clientWidth));
      console.log('405 · Primeras compras y extras en dos anchos');
    } finally {await cerrar();}
  } finally {srv.parar();}
}

// 406 · Sin conexión no sabemos si el libro está vacío. Un reintento
// recupera la página sin ofrecer escribir en el libro a quien solo lee.
async function comprobarInicio(navegador) {
  const srv=await servidor('vacio');
  try {
    for (const lector of [false,true]) {
      const {p,cerrar}=await pagina(navegador,srv.url,{
        width:320,height:680,efectos:'ninguno',lector,config:{pestanas:'si',letra:'muy-grande'},
      });
      try {
        p.setDefaultTimeout(30_000);
        await p.route('**/api/compras',ruta=>ruta.fulfill({status:503,json:{}}));
        await p.goto(srv.url+'/?motor=svg');
        await p.waitForSelector('#sk-cards[hidden]',{state:'attached'});
        for (let i=0;i<4 && await p.locator('dialog[open]').count();i++) await p.keyboard.press('Escape');
        await p.click('#pestanas [data-pestana="historia"]');
        await p.waitForSelector('#dh-vacio:not([hidden])');
        assert.doesNotMatch(await p.innerText('#dh-vacio'),/primera compra/i);
        assert.equal(await p.locator('#dh-iniciar').count(),0);
        await p.unroute('**/api/compras');
        await p.press('#dh-reintentar','Enter');
        await p.waitForSelector('#dh-vacio .oso-pose-mochila');
        assert.equal(await p.locator('#dh-iniciar').isVisible(),!lector);
        if (!lector) {
          await p.press('#dh-iniciar','Enter');
          await p.waitForSelector('#hoja');
          await p.keyboard.press('Escape');
          await p.waitForSelector('#hoja',{state:'hidden'});
          await p.waitForSelector('#dh-iniciar:focus');
        }
        await p.press('#pestanas [data-pestana="movimientos"]','Enter');
        await p.waitForSelector('#lista .ar-vivero');
        assert.equal(await p.locator('#l-iniciar').isVisible(),!lector);
        assert.equal(await p.locator('.ar-paisaje[aria-hidden=true]').count(),2);
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        console.log('406 · Historia recuperada, libro vacío y permisos',lector?'lectura':'escritura');
      } finally {await cerrar();}
    }
  } finally {srv.parar();}
}

const nav = await chromium.launch(), libro = await servidor('portafolio');
try {
  for (const [lector, tema, letra, medidas] of [
    [true, 'claro', 'muy-grande', [[320,640],[760,840]]],
    [false, 'oscuro', '', [[390,844],[320,660],[844,390],[1280,800]]],
  ]) {
    const {p, abrir, cerrar, foto} = await pagina(nav, libro.url, {
      width:medidas[0][0],height:medidas[0][1],lector,muestra:true,tema,
      efectos:'ninguno',config:{letra,pestanas:'si'},dia:'2026-12-20',hora:17,
    });
    try {
      p.setDefaultTimeout(40_000);
      await p.clock.setFixedTime(new Date('2026-12-20T17:00:00-06:00'));
      await abrir();
      if (!lector) {
        await comprobarLuna(p);
        await comprobarEstado(p);
      }
      assert.equal(await p.locator('#anotar').isVisible(),!lector);
      for (const [width,height] of medidas) {
        await p.setViewportSize({width,height});
        await p.evaluate(()=>document.fonts.ready);
        await p.click('#pestanas [data-pestana="resumen"]');
        await p.waitForSelector('#tramo');
        await comprobarResumen(p);
        if(width===320 || width===390 || width===844)await comprobarNovedades(p);
        if(width===320 || width===844 || width===1280)await comprobarComandos(p,lector);
        const movil=width<1100;
        for (const tab of ['graficos','historia','movimientos']) {
          await p.click('#pestanas [data-pestana="'+tab+'"]');
          await p.waitForSelector('#principal[data-pestana="'+tab+'"]');
          await p.waitForSelector('#minicab:visible');
          await p.evaluate(()=>new Promise(fin=>requestAnimationFrame(()=>requestAnimationFrame(()=>fin()))));
          const geometria = await p.evaluate(()=>{
            const el=s=>document.querySelector(s), caja=s=>el(s).getBoundingClientRect();
            const mini=caja('#minicab'), alt=caja('#minicab-alt'), punto=caja('.mc-punto');
            const precio=caja('#minicab-precio'), saldo=caja('#minicab-saldo');
            const avance=Number(el('#minicab-alt').style.getPropertyValue('--p'));
            const boton=caja('#pestanas [aria-current="true"]'), barra=caja('#pestanas');
            const luz=getComputedStyle(el('#pestanas'),'::before');
            const foco=barra.left + el('#pestanas').clientLeft + parseFloat(luz.left)
              + parseFloat(luz.width)/2 + new DOMMatrixReadOnly(luz.transform).m41;
            return {
              desborde:document.documentElement.scrollWidth-innerWidth,
              margen:caja('#principal').top - mini.bottom,
              cabe:saldo.left>=0 && saldo.right<=alt.left && alt.right<=precio.left && precio.right<=innerWidth,
              avance:avance>=0 && avance<=1 && punto.width>0 && Math.abs(punto.left+punto.width/2 - (alt.left+avance*alt.width))<1,
              farol:luz.display==='none' || luz.content==='none'?null:Math.abs(foco-boton.left-boton.width/2),
              indicador:parseFloat(luz.width)<=boton.width+1,
              quieta:el('.mc-punto').getAnimations().length===0,
            };
          });
          const aviso=[lector,width,tab,JSON.stringify(geometria)].join(' ');
          assert.ok(geometria.desborde<=0 && geometria.cabe && geometria.avance && geometria.quieta,aviso);
          if(movil)assert.ok(Math.abs(geometria.margen)<2,aviso);
          if(!movil || height>520)assert.ok(geometria.farol!==null && geometria.farol<=1.5 && geometria.indicador,aviso);
          else assert.equal(geometria.farol,null,aviso);
          if(tab==='graficos')await comprobarGlobo(p);
          if(tab==='historia'){
            // Al volver, la pestaña conserva la tarjeta que estábamos leyendo.
            const y=await p.evaluate(()=>scrollY);
            await comprobarAlbum(p,width===320);
            await p.evaluate(top=>window.scrollTo({top,behavior:'instant'}),y);
          }
          if(tab==='movimientos'){
            await comprobarLibreta(p,width);
            await foto('ruta-'+width+'-'+tema);
          }
        }
        await p.locator('#minicab').click();
        await p.waitForFunction(()=>scrollY<1);
        console.log('392 ·',tema,width,'altitud, lectura, farol y vuelta a la cima');
      }
      await comprobarCalendario(p);
      await comprobarAportes(p);
      if(lector)await comprobarFechas(p);
      else {
        await comprobarAnotar(p);
        await comprobarEspera(p);
        await comprobarFirmas(p);
      }
    } finally {await cerrar();}
  }
  await comprobarCorreo(nav,libro.url);
  await comprobarPrimeras(nav);
  await comprobarInicio(nav);
  await comprobarAcceso(nav,libro.url);
  await comprobarEntrada(nav);
} finally {
  await nav.close();
  libro.parar();
}
