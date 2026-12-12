// 134 · Cambio de filtro, corrección, anulación y cambio de perfil con la tabla ya abierta.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const navegador = await chromium.launch(), srv = await servidor('miles1000');
try {
  const {p, abrir, cerrar} = await pagina(navegador, srv.url, {width:1440, height:920, dia:'2026-12-12'});
  await abrir();
  await p.click('#pestanas [data-pestana="movimientos"]');
  await p.waitForSelector('#lista .fila');
  const r = await p.evaluate(async () => {
    const q = s => document.querySelector(s);
    const modulo = nombre => import(q('link[href*="/'+nombre+'.js"]').href);
    const { S } = await modulo('estado');
    const { pintar } = await modulo('pintar');
    const abrir = () => q('#l-tabla').click();
    const cerrar = () => q('#d-tabla').close();
    const filas = () => q('#dt').tBodies[0].rows.length;
    abrir();
    const primera=q('#dt tbody tr'), n=filas();
    cerrar();
    abrir();
    const misma = primera === q('#dt tbody tr');
    cerrar();
    const mes=q('#l-mes');
    mes.value=Array.from(mes.options).find(o=>o.value).value;
    mes.dispatchEvent(new Event('change'));
    abrir();
    const filtradas=filas();
    cerrar();
    mes.value='';
    mes.dispatchEvent(new Event('change'));
    abrir();
    const id=Number(q('#dt .dt-edit').dataset.id);
    const unico='Cambio privado del libro de prueba';
    S.compras=S.compras.map(m=>m.id===id ? {...m,nota:unico}:m);
    pintar();
    const editada=q('#dt').textContent.includes(unico);
    cerrar();
    S.compras=S.compras.filter(m=>m.id!==id);
    pintar();
    const vacia=!q('#dt tr');
    abrir();
    const anulada=!q('#dt').textContent.includes(unico) && !q('#dt .dt-edit[data-id="'+id+'"]');
    cerrar();
    S.usuario='Ana'; S.rol='lector';
    pintar();
    abrir();
    const lectura=!q('#dt .dt-edit') && filas()===n && q('#dt caption').textContent.includes('del libro');
    cerrar();
    return {n,misma,filtradas,editada,vacia,anulada,lectura};
  });
  assert.ok(r.filtradas>0 && r.filtradas<r.n);
  assert.deepEqual({...r, filtradas:0},{n:600,misma:true,filtradas:0,editada:true,vacia:true,anulada:true,lectura:true});
  console.log(r);
  await cerrar();
} finally { await navegador.close(); srv.parar(); }
