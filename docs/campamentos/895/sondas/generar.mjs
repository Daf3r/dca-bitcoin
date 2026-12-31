// node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895.html
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import {fabrica,avisos} from '../../894/sondas/generar.mjs';
import {plantilla} from '../../894/sondas/pantalla.mjs';
import {carrera895} from './carrera.mjs';
import {cuadros895} from './cuadros.mjs';
import {informe895} from './pares.mjs';

// Dos marcas en la copia de laboratorio que esbuild tiene en memoria.
// La primera pintura ocurre fuera de requestAnimationFrame. Las siguientes entran por unCuadro.
// Si cambia el contrato, la sonda debe detenerse en lugar de acortar el intervalo de JavaScript.
let entradas=0;
const marca={name:'entrada-del-cuadro',setup(b){
  b.onLoad({filter:/[/\\]montar\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    const vuelta='function unCuadro(t) {',primera='pinta(performance.now());';
    for(const q of [vuelta,primera])if(contents.split(q).length!==2)throw Error('Revisar la entrada de la pintura');
    contents=contents.replace(vuelta,vuelta+'if(window.__paso895())alumbra();').replace(primera,'window.__paso895();'+primera);
    entradas++;
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const {biblioteca,motores,hilo}=await fabrica(undefined,[marca]);
if(entradas!==motores.length)throw Error('Falta la entrada de un mapa');
const codigo=biblioteca.text+'\n'+[informe895,cuadros895,carrera895].map(f=>f.toString()).join('\n')+
  '\ncarrera895(['+motores.join(',\n')+'],'+JSON.stringify(hilo)+');';
const script=codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const n=motores.length,seg=n*90;
const html=plantilla(script,hash)
  .replace('<title>Mapas · Prueba de rendimiento</title>','<title>895 · Los mapas, cuadro a cuadro</title>')
  .replace(/<section id="inicio">[\s\S]*?<\/section>/,`<section id="inicio"><div class="numero">LIBRO DCA &nbsp; / &nbsp; 895</div>
    <h1 tabindex="-1">Los mapas, cuadro a cuadro</h1>
    <p>Primero mide un minuto desde que se abre cada mapa. Después alterna el día despejado y la lluvia en seis tandas de cinco segundos.</p>
    <button id="iniciar" class="accion">Medir los ${n} mapas</button>
    <small>Unos ${Math.floor(seg/60)} min${seg%60?' y '+seg%60+' s':''} en total. Deja la ventana visible y del mismo tamaño. Funciona sin conexión y usa datos ficticios.</small></section>`)
  .replace('El dibujo se oculta para evitar destellos entre comparaciones.','Los cambios de clima se miden detrás de esta ilustración.')
  .replace('Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.',
    'Copiar incluye el resumen y los 30 peores tirones por mapa. Guardar texto conserva todos los tirones en orden.');
if(html.includes('id="modo"'))throw Error('Revisar la plantilla del recorrido');
process.stdout.write(html+'\n<!--\n'+avisos.join('\n\n').replaceAll('--','- -')+'\n-->\n');
