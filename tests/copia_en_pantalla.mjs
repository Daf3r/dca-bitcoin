// 771 · La copia de una wallet que se vació en un traslado necesita los dos archivos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

const b = await chromium.launch(), original = await servidor('vacio');
let compras, traslados;
try {
  const { p, cerrar } = await pagina(b,original.url);
  const op = async (ruta, method, data) => {
    const res = await p.context().request.fetch(original.url+'/api/'+ruta,{ method, data, headers:{ Origin:original.url, 'X-Libro':'1' } });
    assert.ok(res.ok(), (await res.text()).slice(0,150));
    return res;
  };
  const w = await (await op('wallets','POST',{ nombre:'Viajes' })).json();
  const c = { fecha:'2026-01-10', sats:25000, monto:25, tipo:'compra' };
  await op('compras','POST',{ ...c, destino:'billetera', wallet_id:w.id });
  await op('compras','POST',{ ...c, nota:'En el exchange' });
  await op('traslados','POST',{ fecha:'2026-01-15', sats:c.sats, sentido:'a_exchange', wallet_id:w.id });
  await op('wallets/'+w.id,'DELETE');
  compras = await (await op('export.csv','GET')).body();
  traslados = await (await op('traslados.csv','GET')).body();
  await cerrar();
} catch (e) { await b.close(); throw e; }
finally { original.parar(); }

const destino = await servidor('vacio');
try {
  const { p, abrir, cerrar, foto } = await pagina(b,destino.url,{ efectos:'ninguno', width:320, height:640 });
  await abrir();
  const estado = () => p.evaluate(async () => {
    const { S, R } = await import(document.querySelector('link[href^="/estado.js"]').href);
    return [S.compras.length,R.sats,S.traslados.length,S.wallets.map(w => [w.nombre,w.archivada])];
  });
  async function importar(selector, buffer, esperado) {
    await p.click('#cuenta-btn');
    await tocarAjuste(p,'#dc-datos-btn');
    await p.setInputFiles(selector,{ name:'libro.csv',mimeType:'text/csv',buffer });
    await p.waitForFunction(s => document.getElementById('aviso-txt').textContent.includes(s), esperado);
  }
  await importar('#csv-in',compras,'Revisa los traslados');
  assert.match(await p.innerText('#aviso-txt'),/Viajes/);
  assert.deepEqual(await estado(),[2,50000,0,[['Viajes',false]]]);
  await foto('771-importacion-parcial');
  await importar('#tras-in',traslados,'Se archivaron');
  const completa = [2,50000,1,[['Viajes',true]]];
  assert.deepEqual(await estado(),completa);
  await importar('#csv-in',compras,'repetidas: 2');
  await importar('#tras-in',traslados,'repetidos: 1');
  assert.deepEqual(await estado(),completa);
  await p.click('#cuenta-btn');
  await tocarAjuste(p,'#dc-datos-btn');
  const reactivar = p.getByRole('button',{ name:'Reactivar la wallet Viajes' });
  await reactivar.scrollIntoViewIfNeeded();
  const rect = await reactivar.boundingBox();
  assert.ok(rect.x >= 0 && rect.x+rect.width <= 320 && rect.height >= 44);
  await foto('771-wallet-estrecha');
  await cerrar();
  console.log('OK · 771 · dos libros, dos CSV, una wallet archivada y dos cargas sin duplicados a 320 px.');
} finally { await b.close(); destino.parar(); }
