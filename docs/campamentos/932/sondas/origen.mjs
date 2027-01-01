// La URL solo da un origen a los módulos. Playwright responde a la única
// navegación desde memoria. El perfil sigue sin red y sin servidor.
import assert from 'node:assert/strict';

export async function origen(p){
  const url='http://127.0.0.1/ensayo-local';
  await p.context().setOffline(true);
  await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'}));
  await p.goto(url);
  await p.unroute(url);
  assert.equal(await p.evaluate(()=>location.origin),'http://127.0.0.1');
}

// Contar sin sujetar el ayudante, los mensajes ni los datos. Una prueba
// habitual no debe seguir en silencio si el navegador rechaza el módulo.
export async function compruebaHilo(p){
  await p.evaluate(()=>{
    const lista=window.__detalle932=[];
    window.Worker=class extends Worker {
      constructor(...args){
        super(...args);
        const u=this.__cuenta932={tipo:args[1]?.type,pedidos:0,respuestas:0,errores:0,cierres:0};
        lista.push(u);
        const fallo=()=>{u.errores++;};
        this.addEventListener('error',fallo);
        this.addEventListener('messageerror',fallo);
        this.addEventListener('message',({data})=>{
          if(!Array.isArray(data)||data[0]!==u.respuestas+1||data[0]>u.pedidos)fallo();
          else u.respuestas++;
        });
      }
      postMessage(...args){this.__cuenta932.pedidos++;super.postMessage(...args);}
      terminate(){this.__cuenta932.cierres++;super.terminate();}
    };
  });
  return async({exige=true}={})=>{
    const turnos=await p.evaluate(()=>__detalle932.splice(0));
    for(const t of turnos){
      assert.equal(t.tipo,'module');
      assert.equal(t.errores,0,'El ayudante del detalle falló');
      assert.equal(t.cierres,1,'Falta cerrar el ayudante');
      assert(t.pedidos>=t.respuestas,'Respuesta inesperada del ayudante');
    }
    if(exige)assert(turnos.length===1&&turnos[0].respuestas>0,'Faltan respuestas del ayudante');
    return turnos;
  };
}
