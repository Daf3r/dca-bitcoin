// 771 · Dos navegadores sobre la misma base temporal. Ninguna edición automática.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('vacio'), b = await chromium.launch();
try {
  const opciones = { width:1440, height:960, efectos:'ninguno' };
  const a = await pagina(b,srv.url,opciones), otra = await pagina(b,srv.url,opciones);
  const p = a.p, q = otra.p;
  const op = async (ruta, method = 'GET', data) => {
    const res = await q.context().request.fetch(srv.url + '/api/' + ruta, { method, headers:{ Origin:srv.url, 'X-Libro':'1' }, data });
    assert.ok(res.ok(),await res.text());
    return res.status() === 204 ? null : res.json();
  };
  const crear = (fecha, nota) => op('compras','POST',{ fecha, sats:30000, monto:30, nota, tipo:'compra' });
  const original = await crear('2026-10-10','Texto anterior');
  const ruta = 'compras/'+original.id;
  const actual = async () => (await op('compras')).find(x => x.id === original.id);
  const abrir = async x => {
    await x.abrir();
    await x.p.click('#pestanas [data-pestana="movimientos"]');
    await x.p.waitForSelector('#lista .f-nota-b');
  };
  const editar = async pagina => {
    await pagina.locator('#lista .fila').first().click();
    await pagina.click('#cp-editar');
    await pagina.waitForSelector('#hoja.abierta');
  };
  const esperar = (pagina,metodo,ruta) => pagina.waitForResponse(r => r.url().endsWith('/api/'+ruta) && r.request().method() === metodo);
  await abrir(a);
  await p.locator('#lista .f-nota-b').first().click();
  await p.fill('#lista .f-notaed input','Apunte de casa');
  const corregida = await op(ruta,'PUT',{ ...original, monto:33, sats:33000 });
  const [nota] = await Promise.all([esperar(p,'PATCH',ruta), p.keyboard.press('Enter')]);
  assert.deepEqual(nota.request().postDataJSON(),{ nota:'Apunte de casa', nota_anterior:'Texto anterior' });
  await p.waitForSelector('.f-notaed',{state:'detached'});
  const conNota = await actual();
  assert.deepEqual([conNota.monto, conNota.sats, conNota.nota], [33,33000,'Apunte de casa']);
  assert.ok(conNota.revision > corregida.revision);
  await editar(p);
  await p.fill('#h-nota','Texto pendiente');
  const nueva = await op(ruta,'PUT',{ ...conNota, monto:36 });
  const [conflicto] = await Promise.all([esperar(p,'PUT',ruta), p.click('#guardar')]);
  assert.equal(conflicto.status(),409);
  assert.equal(conflicto.request().postDataJSON().revision,conNota.revision);
  assert.equal(await p.inputValue('#h-nota'),'Texto pendiente');
  assert.equal((await actual()).monto,36);
  await p.waitForFunction(() => document.querySelector('#hoja-error').textContent.includes('otro dispositivo'));
  await a.foto('771-conflicto');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja',{state:'hidden'});

  // Volvemos a la misma versión antes de abrir las dos confirmaciones.
  await p.reload({waitUntil:'domcontentloaded'});
  await p.click('#pestanas [data-pestana="movimientos"]');
  await abrir(otra);
  for (const x of [p,q]) {
    await editar(x);
    await x.click('#h-borrar');
    await x.waitForSelector('#d-borrar[open]');
  }
  const confirmar = x => Promise.all([esperar(x,'DELETE',ruta), x.click('#d-borrar button[value="si"]')]).then(r => r[0]);
  const eliminada = await confirmar(p);
  assert.equal(eliminada.request().postDataJSON().revision,nueva.revision);
  assert.ok(eliminada.ok());
  assert.equal((await confirmar(q)).status(),404);
  await q.waitForFunction(() => document.querySelector('#aviso-txt').textContent.includes('ya se había anulado'));
  assert.equal(await q.isVisible('#aviso-btn'),false,'Solo la sesión que anuló puede deshacer');
  const [repuesta] = await Promise.all([esperar(p,'POST','compras'), p.click('#aviso-btn')]);
  assert.equal(repuesta.request().postDataJSON().reponer_de,original.id);
  assert.equal(repuesta.status(),201);
  const lista = await op('compras');
  assert.deepEqual(lista.map(x => [x.monto,x.nota]),[[36,'Apunte de casa']]);
  // Una edición ya no puede dejar el farol de un cruce que desapareció.
  const tope = await op('compras','POST',{ fecha:'2026-11-08', sats:80000, monto:80, nota:'Primera meta' });
  await p.reload({waitUntil:'domcontentloaded'});
  await p.click('#pestanas [data-pestana="movimientos"]');
  const farol = meta => p.waitForFunction(async m => {
    const { S } = await import(document.querySelector('link[href^="/estado.js"]').href);
    return S.fiesta && (S.fiesta.hito?.meta ?? null) === m;
  }, meta);
  await farol(100000);
  await editar(p);
  await p.fill('#h-sats','10000');
  await p.fill('#h-usd','10');
  const [ajuste] = await Promise.all([esperar(p,'PUT','compras/'+tope.id),p.click('#guardar')]);
  assert.ok(ajuste.ok());
  await farol(null);
  assert.equal((await op('fiesta')).hito,null);
  await otra.cerrar();
  await a.cerrar();
  console.log('OK · 771 · dos sesiones, una nota, una edición en conflicto y una sola reposición.');
} finally { await b.close(); srv.parar(); }
