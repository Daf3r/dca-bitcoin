// 142 · Las fechas de una pieza solo sustituyen temporalmente la consulta anterior.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for (const [width,corto,lector] of [[390,true,false],[1440,false,true],[320,false,false]]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,muestra:true,lector,efectos:'ninguno'});
    await abrir();
    if(corto)await p.evaluate(async()=>{
      const modulo=nombre=>import(document.querySelector('link[href*="/'+nombre+'.js"]').href);
      const {S}=await modulo('estado');
      S.compras=S.compras.filter(x=>x.tipo!=='venta').slice(0,5);
      S.traslados=[];
      (await modulo('pintar')).pintar();
    });
    const ir=v=>p.click('#pestanas [data-pestana="'+v+'"]');
    const consultar=()=>p.evaluate(()=>{
      const v=x=>document.getElementById(x).value;
      return {texto:v('l-buscar'),desde:v('l-desde'),hasta:v('l-hasta'),orden:v('l-orden'),
        filtro:document.querySelector('#l-ctl [data-f][aria-pressed=true]').dataset.f,mes:v('l-mes')};
    });
    await ir('movimientos');
    if(!corto)await p.evaluate(()=>{
      const q=id=>document.getElementById(id);
      q('l-orden').value='antiguas';
      q('l-orden').dispatchEvent(new Event('change'));
      q('l-mes').selectedIndex=1;
      q('l-mes').dispatchEvent(new Event('change'));
      q('l-buscar').value='texto de prueba';
      q('l-buscar').dispatchEvent(new Event('input'));
    });
    const previa=await consultar();
    await ir('historia');
    await p.click('[data-vh="partitura"][aria-pressed]');
    await p.click('#dh-sig');
    for(const editar of [false,true]){
      await p.click('#dh-ver');
      await p.waitForSelector('#db-volver');
      const r=await consultar();
      assert.equal(r.filtro,'compra');
      assert.ok(r.desde && r.desde===r.hasta && !r.texto,JSON.stringify(r));
      assert.equal(await p.locator('#lista .fila').count(),1);
      if(editar)await p.fill('#l-buscar','otra consulta');
      const esperada=editar?await consultar():previa;
      await p.click('#db-volver');
      await p.waitForSelector('#dh-ver:focus');
      await ir('movimientos');
      assert.deepEqual(await consultar(),esperada);
      await ir('historia');
    }
    await ir('movimientos');
    const fin=await p.evaluate(async()=>{
      const modulo=nombre=>import(document.querySelector('link[href*="/'+nombre+'.js"]').href);
      const {S}=await modulo('estado');
      const {verComprasEntre}=await modulo('lista');
      const simular=(clave,valor)=>{
        const previa=S[clave],campo=document.getElementById('l-buscar');
        campo.value='solo de este libro';
        campo.dispatchEvent(new Event('input'));
        const volver=verComprasEntre('2026-05-01','2026-05-31');
        S[clave]=valor;
        volver();
        S[clave]=previa;
        return ['l-buscar','l-desde','l-hasta'].map(x=>document.getElementById(x).value);
      };
      return [simular('usuario','Otro libro'),simular('rol',S.rol==='admin'?'lector':'admin')];
    });
    assert.deepEqual(fin,[['','',''],['','','']]);
    await cerrar();
    console.log('OK 142',width,corto?'cinco compras':'un año',lector?'lector':'administrador');
  }
} finally {s.parar();await b.close()}
