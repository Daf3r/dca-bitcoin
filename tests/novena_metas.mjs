// 189 · Un libro ficticio cruza el millón, vende y corrige la salida.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:430,height:888,muestra:true,tema:'oscuro',efectos:'ninguno'});
  p.setDefaultTimeout(24000);
  await abrir();
  const guardar=async(id)=>p.evaluate(async id=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {api}=await modulo('estado');
    const {cargarCompras}=await modulo('datos');
    const r=id ? await api('/api/compras/'+id,{metodo:'DELETE'})
      : await api('/api/compras',{metodo:'POST',cuerpo:{fecha:'2026-12-12',tipo:'venta',sats:300000,monto:225}});
    await cargarCompras();
    return r?.id;
  },id);
  const mapa=async()=>{
    await p.click('#t-ruta');
    await p.click('#ru-cumbres');
    await p.waitForSelector('#cm-lista');
  };
  const bandera=p.locator('.m-bandera[data-m="1000000"]');
  await mapa();
  await p.click('[data-editar="personal"]');
  await p.fill('#cm-nombre','Bosque de prueba');
  await p.fill('#cm-sats','1000000');
  await p.click('#cm-guardar');
  const meta=p.locator('[data-cumbre=personal] .cm-progreso');
  await meta.waitFor();
  assert.equal(await meta.getAttribute('data-estado'),'alcanzada');
  const venta=await guardar();
  assert.ok(venta);
  await p.waitForSelector('.cm-progreso[data-estado=regreso]');
  assert.match(await p.innerText('[data-cumbre=personal] .cm-obra'),/para volver/);
  await foto('meta-vuelta');
  await p.click('#ru-cerrar');
  await p.waitForSelector('#montana .campo.visitado:not(.alcanzado)[data-m="1000000"]');
  await bandera.press('Enter');
  assert.match(await p.innerText('#m-tarjeta-p'),/Primera llegada/);
  await p.click('#m-interior');
  assert.ok(await p.isVisible('#rf-llegada'));
  await p.click('#rf-cerrar');
  await p.keyboard.press('Escape');
  await guardar(venta);
  await p.waitForSelector('#montana .campo.alcanzado[data-m="1000000"]');
  assert.equal(await p.locator('#montana .campo.visitado:not(.alcanzado)').count(),0);
  await cerrar();
  console.log('OK · meta, salida y corrección');
}finally{await b.close();s.parar()}
