// Crea una página aislada con el cronómetro existente. No hace falta instalar nada donde se ejecuta.
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {conTramos} from './tramos.mjs';
import {opciones895,preparar895} from './recorrido.mjs';
import {tramos895,muestra895} from './resultados.mjs';
import {informe895,sesion895} from './pagina.mjs';

const base=resolve(process.env.VILLA_938||fileURLToPath(new URL('../../../../',import.meta.url)));
const origen=process.env.SONDAS_895?resolve(process.env.SONDAS_895):base;
const lee=(n,s)=>import(pathToFileURL(join(origen,'docs','campamentos',String(n),'sondas',s+'.mjs')).href);
const {fabrica,avisos}=await lee(894,'generar'),{plantilla}=await lee(894,'pantalla');
const {cuadros895,clasico895,confirma895}=await lee(895,'cuadros'),{informe895:original}=await lee(895,'pares');
const marca=process.env.MARCA_895||'';
assert(/^[a-f0-9]{7,40}$/.test(marca),'Indicar la revisión de la referencia en MARCA_895');
const ensayo=conTramos();
const {biblioteca,motores,hilo}=await fabrica(undefined,[ensayo.marca],base);
ensayo.verifica(motores.length);
const instancias=motores.map(x=>{
 assert.equal(x.split('cargar(){').length,2);
 return x.replace('cargar(){','cargar(Biblioteca894){');
});
const fuentes=[confirma895,cuadros895,opciones895,preparar895,tramos895,muestra895,informe895,sesion895];
const codigo='function nueva895(){'+biblioteca.text+'\nreturn Biblioteca894;}\n'+
  'const informeOriginal='+original.toString()+';\n'+fuentes.map(f=>f.toString()).join('\n')+
  '\nsesion895(['+instancias.join(',\n')+'],'+JSON.stringify(clasico895(hilo))+','+JSON.stringify(marca)+');';
const script=codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const baseHTML=plantilla(script,hash);
const viejo=baseHTML.match(/<style>([\s\S]+?)<\/style>/)[1];
const nuevo=viejo+`
  #inverso{accent-color:#167366;width:18px;height:18px;vertical-align:middle;margin:0 6px 0 0}
  .paisaje canvas{z-index:0}
  .paisaje #motor{z-index:0}
  .paisaje main{position:relative;z-index:1;align-items:end;padding:14px}
  .paisaje .fondo{visibility:hidden}
  .paisaje #midiendo{max-width:300px;margin:0;padding:14px 18px;border-radius:15px}
  .paisaje #midiendo h1{font-size:22px;margin:5px 0}
  .paisaje #midiendo progress{height:6px;margin:8px 0}
  .paisaje #midiendo p{display:none}
  .paisaje #midiendo button{padding:4px;min-height:35px;font-size:14px}
  @media(max-height:780px){main{padding:16px clamp(16px,6vw,90px)}section{padding:20px 24px}h1{font-size:30px}p{margin-bottom:10px}}
`;
const html=baseHTML.replace(hash(viejo),hash(nuevo)).replace(viejo,nuevo)
 .replace('<title>Mapas · Prueba de rendimiento</title>','<title>895 · El mapa durante el día</title>')
 .replace(/<section id="inicio">[\s\S]*?<\/section>/,`<section id="inicio">
   <div class="numero">LIBRO DCA &nbsp; / &nbsp; 895 &nbsp; / &nbsp; DURANTE EL DÍA</div>
   <h1 tabindex="-1">El mapa en movimiento</h1>
   <p>Compara la versión actual (A) y una sola propuesta (B). Los datos son ficticios y la prueba funciona sin conexión.</p>
   <label>Recorrido<select id="tipo">
     <option value="lluvia">Primera lluvia · entrada gradual</option>
     <option value="golpe">Primera lluvia · entrada brusca</option>
     <option value="larga">Transición completa · un par por mapa</option>
     <option value="temporada">Fiesta · visita, nieve y cohetes</option>
     <option value="pulso">Ritmo · portada y cámara de TV en vivo</option>
   </select></label>
   <label>Escenario<select id="elegir"><option value="">Todos los mapas</option></select></label>
   <label><input type="checkbox" id="inverso">Invertir el orden de las versiones</label>
   <button id="iniciar" class="accion">Comparar</button>
   <small id="duracion"></small></section>`)
 .replace('Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.',
  'El resumen incluye los 30 peores tirones visibles por mapa. Guardar texto incluye el detalle de cada recorrido.');
assert(html.includes(hash(script))&&html.includes(hash(nuevo))&&!html.includes('id="modo"'));
process.stdout.write(html+'\n<!--\n'+avisos.join('\n\n').replaceAll('--','- -')+'\n-->\n');
