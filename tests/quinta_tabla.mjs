// 144 · Comparación reproducible al ancho mínimo de la tabla. Las cifras son
// muestras del heap de JS de Chromium, no del proceso completo ni de la GPU.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const b=await chromium.launch({args:['--enable-precise-memory-info']});
const rondas=Number(process.env.RONDAS||1);
const ramas=process.env.REFERENCIA?['cuarta','quinta']:['quinta'];
const libros=new Map();
try {
  for(const rama of ramas) libros.set(rama,await servidor('miles5000',rama==='cuarta'?process.env.REFERENCIA:undefined));
  console.log('version,ronda,paso,vuelta,controlador_ms,total_ms,heap_mib,nodos_documento,filas,editores');
  for(let ronda=1;ronda<=rondas;ronda++) for(const rama of ronda%2?ramas:ramas.slice().reverse()) {
    const {p,abrir,cerrar}=await pagina(b,libros.get(rama).url,{width:1100,height:720,dia:'2026-12-12'});
    p.setDefaultTimeout(45000);
    await abrir();
    await p.click('#pestanas [data-pestana="movimientos"]');
    await p.waitForSelector('#l-tabla:visible');
    await p.waitForTimeout(850);
    const r=await p.evaluate(async()=>{
      const q=s=>document.querySelector(s);
      const contar=s=>document.querySelectorAll(s).length;
      const modulo=nombre=>import(q('link[href*="/'+nombre+'.js"]').href);
      const {S}=await modulo('estado'),{pintar}=await modulo('pintar');
      const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
      const datos=[];
      const medir=async(paso,vuelta,accion)=>{
        await cuadro();
        const t=performance.now();
        accion();
        const sync=performance.now()-t;
        await cuadro(); await cuadro();
        const total=performance.now()-t;
        datos.push([paso,vuelta,Math.round(sync),Math.round(total),Math.round(performance.memory.usedJSHeapSize/1048576*100)/100,
          contar('*'),contar('#dt tbody tr'),contar('#dt .dt-edit')]);
        await new Promise(r=>setTimeout(r,400));
      };
      const abrir=()=>q('#l-tabla').click(), cerrar=()=>q('#dt-cerrar').click();
      const cabeceras=()=>contar('#dt thead th[scope=col]')===8 && contar('#dt tbody th[scope=row]')===600;
      await medir('lista',0,()=>{});
      for(let i=1;i<=3;i++){
        await medir('abrir',i,abrir);
        if(!cabeceras()||!q('#dt .dt-edit')||!q('#d-tabla').open) throw Error('Tabla incompleta');
        await medir('cerrar',i,cerrar);
      }
      await medir('perfil',0,()=>{S.usuario='Ana'; S.rol='lector'; pintar()});
      if(q('#dt tr')) throw Error('Quedaron filas después de cambiar de perfil');
      await medir('lector',1,abrir);
      if(!cabeceras()||q('#dt .dt-edit')||!q('#dt caption').textContent.includes('del libro')) throw Error('Vista de lectura incorrecta');
      await medir('cerrar_lector',1,cerrar);
      return datos;
    });
    for(const linea of r) console.log([rama,ronda,...linea].join(','));
    // Cambiar de perfil puede abrir el aviso de actividad compartida.
    if(await p.locator('#d-novedades[open]').count()) await p.keyboard.press('Escape');
    await p.click('#l-tabla');
    assert.equal(await p.getByRole('columnheader').count(),8);
    assert.equal(await p.getByRole('rowheader').count(),600);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#l-tabla:focus');
    await cerrar();
  }
}finally {for(const s of libros.values())s.parar();await b.close()}
