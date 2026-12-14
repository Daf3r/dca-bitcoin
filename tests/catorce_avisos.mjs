// El importe sigue al control en el acto, incluso si la preferencia
// tarda en guardarse. Nunca se registra un dispositivo real.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:390,height:844,muestra:true});
  p.setDefaultTimeout(30000);
  await p.addInitScript(()=>{
    const sub={endpoint:'https://example.invalid/dispositivo'};
    const reg={pushManager:{getSubscription:async()=>sub}};
    Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{getRegistration:async()=>reg}});
    Object.defineProperty(Notification,'permission',{configurable:true,get:()=>'granted'});
  });
  let activo=true;
  const estado=()=>({suscrito:true,umbral_wallet:37000,
    categorias:[{id:'wallet',activo,nombre:'Retiro',ayuda:'Al alcanzar el monto'}]});
  await p.route('**/api/push/estado',r=>r.fulfill({json:estado()}));
  const cola=[];
  let soltar,fallar=false;
  const detener=()=>new Promise(resolve=>{soltar=resolve;});
  await p.route('**/api/push/prefs',async r=>{
    const valor=r.request().postDataJSON().prefs.wallet;
    cola.push(valor);
    await detener();
    if(fallar)return r.fulfill({status:503,json:{error:'Fuera de línea'}});
    activo=valor;
    await r.fulfill({json:estado()});
  });
  await abrir();
  await p.click('#cuenta-btn');
  await p.click('#dc-avisos-btn');
  const cb=p.locator('#av-lista input[data-cat="wallet"]');
  const wallet=p.locator('#av-wallet'),monto=p.locator('#av-w-monto');
  await wallet.waitFor();
  assert.equal(await monto.inputValue(),'37,000');
  const listo=()=>p.waitForFunction(()=>!document.querySelector('#av-lista [aria-busy="true"]'));
  await cb.focus();
  await p.keyboard.press('Space');
  assert.ok(!await wallet.isVisible(),'el monto se esconde con la casilla aun con la petición en vuelo');
  assert.equal(await cb.getAttribute('aria-busy'),'true');
  assert.ok(await cb.evaluate(e=>e===document.activeElement));
  for(let i=0;i<2;i++) {
    await p.keyboard.press('Space');
    assert.equal(await wallet.isVisible(),i===0);
  }
  const esperar=async n=>{
    const fin=Date.now()+10000;
    while(cola.length<n&&Date.now()<fin)await p.waitForTimeout(20);
    assert.equal(cola.length,n);
  };
  await esperar(1);
  soltar();
  await esperar(2);
  assert.ok(!await wallet.isVisible());
  soltar();
  await esperar(3);
  assert.ok(!await wallet.isVisible(),'no vuelve por una respuesta anterior');
  soltar();
  await listo();
  assert.deepEqual(cola,[false,true,false]);
  assert.ok(!await cb.isChecked()&&!await wallet.isVisible()&&!activo);
  fallar=true;
  await p.keyboard.press('Space');
  await esperar(4);
  assert.ok(await wallet.isVisible());
  soltar();
  await listo();
  assert.ok(!await cb.isChecked()&&!await wallet.isVisible(),'si falla se restaura la última elección confirmada');
  assert.ok((await p.locator('#av-error').innerText()).trim().length>0);
  fallar=false;
  await p.keyboard.press('Space');
  await esperar(5);
  soltar();
  await listo();
  assert.ok(await cb.isChecked()&&await wallet.isVisible()&&activo);
  assert.equal(await monto.inputValue(),'37,000');
  await cerrar();
  console.log('Avisos · red lenta, tres cambios, error y recuperación con teclado');
}finally{await b.close();s.parar();}
