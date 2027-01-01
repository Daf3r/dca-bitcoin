import {readFile} from 'node:fs/promises';
import {dirname} from 'node:path';

// El filtro se ejecuta solo en la copia de esbuild de la página de diagnóstico.
// Preserva todos los rechazos y márgenes de visible.js. Sin la bandera actúa como A.
export const cortes={name:'huecos-interiores',setup(b) {
  b.onLoad({filter:/[/\\]visible\.js$/},async({path})=>{
    const fuente=await readFile(path,'utf8');
    const punto='if (count === n) return original.apply(this, arguments);';
    if(fuente.split(punto).length!==2 || !fuente.includes('const BLOQUE = 3 * 128'))
      throw Error('Revisar los límites conservadores en visible.js');
    const extra=`
    if (globalThis.huecos894 && count>0) {
      const z=globalThis.huecos894;
      let mejor=0, desde=-1, inicio=-1;
      for(let k=primero+1;k<=ultimo;k++){
        z.evaluados++;
        if (!dentro(a,k*6)) {
          if (inicio<0) inicio=k;
        } else if (inicio>=0) {
          const ancho=(k-inicio)*BLOQUE;
          z.fuera+=ancho/3;
          if(ancho>mejor){mejor=ancho;desde=inicio*BLOQUE;}
          inicio=-1;
        }
      }
      // Como máximo una llamada adicional por objeto, sin reordenar triángulos.
      if(mejor>=z.minimo*3 && desde>start && desde+mejor<start+count){
        z.cortes++;
        z.omitidos+=mejor/3;
        ocupado=true;
        try {
          original.call(this,c,s,g,m,o,{start,count:desde-start,materialIndex:0});
          return original.call(this,c,s,g,m,o,{start:desde+mejor,count:start+count-desde-mejor,materialIndex:0});
        } finally {ocupado=false;}
      }
    }
    `;
    return {contents:fuente.replace(punto,extra+punto),loader:'js',resolveDir:dirname(path)};
  });
}};
