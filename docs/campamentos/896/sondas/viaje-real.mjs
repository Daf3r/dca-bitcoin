// Tiempo real en el documento de prueba. Ningún observador de geometrías.
// La escena se monta otra vez después de cada visita.
import assert from 'node:assert/strict';

export async function idaYVuelta({p,listo,mide,vueltas,primero,l}){
 const destino=process.env.VISTA_896||'orilla', tv=process.env.TELE_896!=='0';
 assert(['orilla','portada'].includes(destino));
 const puerto=process.env.PUERTO_896==='1';
 if(puerto)assert(primero==='islas'&&destino==='orilla','El grupo del puerto pertenece a las Islas');
 l({fase:'condiciones',tv,destino,puerto});
 for(let i=1;i<=vueltas;i++){
   if(tv){
     await p.evaluate(()=>{location.hash='tv';});
     await listo(true);
   }
   await p.evaluate(d=>{
     const v=relevos.motor();
     if(d==='orilla'&&!v.hayOrilla)throw Error('La muestra necesita orilla');
     v.ve(d,0,.3);
   },destino);
   await p.waitForFunction(d=>{
     const v=relevos.motor();
     return v?.llego&&v.vista===d&&!!v.orilla?.grupo.visible===(d==='orilla');
   },destino);
   const vista=await mide('vista',i,primero,true);
   assert.equal(vista.tele,tv);
   await p.evaluate(()=>relevos.recuerda());
   if(puerto)await p.evaluate(()=>{
     const e=relevos.motor().tele.presta.e;
     const m=e.getObjectsByProperty('name','El puerto al viento');
     if(m.length!==1||!m[0].parent)throw Error('No hay un único puerto en este mapa');
     relevos.puerto=new WeakRef(m[0]);
   });
   if(tv){
     await p.evaluate(()=>{location.hash='';});
     await p.waitForFunction(()=>!('tv'in document.documentElement.dataset));
     await listo(false);
   }
   await p.evaluate(()=>relevos.fija(false));
   await p.waitForFunction(()=>!relevos.motor()&&!document.querySelector('canvas.valle-3d'));
   // Diagnóstico de un enlace entre objetos ya retirados. Se hace en el
   // navegador de prueba, solo una vez apagado el 3D y después del desmontaje.
   if(puerto)await p.evaluate(()=>{
     if(relevos.motor()||document.querySelector('canvas.valle-3d'))throw Error('El mapa sigue activo');
     const m=relevos.puerto.deref();
     if(!m?.parent)throw Error('El puerto ya estaba separado');
     m.removeFromParent();
   });
   for(const [fase,ms] of [['apagado',1800],['espera',5000]]){
     await p.waitForTimeout(ms);
     const z=await mide(fase,i,primero,false);
     assert.equal(z.anteriores.length,i);
     assert.equal(z.bajas,z.altas);
   }
   await p.evaluate(()=>relevos.fija(true));
   await listo(false);
   const z=await mide('reinicio',i,primero,true);
   assert.equal(z.anteriores.length,i);
 }
}
