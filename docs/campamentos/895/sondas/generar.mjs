// node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895.html
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fabrica,avisos} from '../../894/sondas/generar.mjs';
import {plantilla} from '../../894/sondas/pantalla.mjs';
import {carrera895} from './carrera.mjs';
import {cuadros895} from './cuadros.mjs';
import {informe895} from './pares.mjs';

// Marcas en la copia de laboratorio que esbuild tiene en memoria.
// La primera pintura ocurre fuera de requestAnimationFrame. Las siguientes entran por unCuadro.
// Si cambia el contrato, la sonda debe detenerse en lugar de acortar el intervalo de JavaScript.
let entradas=0,conModos=0;
const marca={name:'entrada-del-cuadro',setup(b){
  b.onLoad({filter:/[/\\]montar\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    const vuelta='function unCuadro(t) {',primera='pinta(performance.now());';
    for(const q of [vuelta,primera])if(contents.split(q).length!==2)throw Error('Revisar la entrada de la pintura');
    contents=contents.replace(vuelta,vuelta+'if(window.__paso895())alumbra();').replace(primera,'window.__paso895();'+primera);
    const cuerpo=contents.includes('reflejaAntes(); r.render(e, cam);')?
      'reflejaAntes(); r.render(e, cam);':'r.render(e, cam);';
    const zona=contents.slice(contents.indexOf('function pinta(ahora) {'),contents.indexOf('fino?.mira(al * r.getPixelRatio());'));
    if(zona.split(cuerpo).length!==2)throw Error('Revisar el alcance del dibujo');
    contents=contents.replace(zona,zona.replace(cuerpo,'window.__abre895(lago);try{'+cuerpo+'}finally{window.__cierra895();}'));
    entradas++;
    if(contents.includes('op.prepara ??') && contents.includes('antesDeAbrir('))conModos++;
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const base=process.env.VILLA_895?resolve(process.env.VILLA_895):undefined;
const {biblioteca,motores,hilo}=await fabrica(undefined,[marca],base);
if(entradas!==motores.length)throw Error('Falta la entrada de un mapa');
if(conModos && conModos!==entradas)throw Error('No todos los mapas pueden compararse');
const marcaDeBase=process.env.MARCA_895 || '';
if(marcaDeBase && !/^[a-f0-9]{7,40}$/.test(marcaDeBase))throw Error('La marca debe ser una revisión de Git');
// Cada módulo parchea prototipos de Three. Una instancia limpia por mapa y vuelta impide acumular parches.
const instancias=motores.map(m=>{
  if(!m.includes('cargar(){'))throw Error('Revisar la fábrica de motores');
  return m.replace('cargar(){','cargar(Biblioteca894){');
});
const codigo='function nueva895(){'+biblioteca.text+'\nreturn Biblioteca894;}\n'+[informe895,cuadros895,carrera895].map(f=>f.toString()).join('\n')+
  '\ncarrera895(['+instancias.join(',\n')+'],'+JSON.stringify(hilo)+','+JSON.stringify(marcaDeBase)+');';
const script=codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const n=motores.length,seg=n*90;
const html=plantilla(script,hash)
  .replace('<title>Mapas · Prueba de rendimiento</title>','<title>895 · Los mapas, cuadro a cuadro</title>')
  .replace(/<section id="inicio">[\s\S]*?<\/section>/,`<section id="inicio"><div class="numero">LIBRO DCA &nbsp; / &nbsp; 895</div>
    <h1 tabindex="-1">Los mapas, cuadro a cuadro</h1>
    <p>Primero mide un minuto desde que se abre cada mapa. Después alterna el día despejado y la lluvia en seis tandas de cinco segundos.</p>
    ${conModos?'<label>Comparación<select id="serie"><option value="no">A · Comportamiento anterior</option><option value="tren">B1 · Tren por pasos</option><option value="si">B2 · Tren y programas de portada</option><option value="todos">Serie de las tres pasadas</option><option value="inversa">Serie en orden inverso</option></select></label>':''}
    <button id="iniciar" class="accion">Medir los ${n} mapas</button>
    <small><span id="duracion">Unos ${Math.floor(seg/60)} min${seg%60?' y '+seg%60+' s':''} en total.</span> Deja la ventana visible y del mismo tamaño. Funciona sin conexión y usa datos ficticios.</small></section>`)
  .replace('El dibujo se oculta para evitar destellos entre comparaciones.','Los cambios de clima se miden detrás de esta ilustración.')
  .replace('Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.',
    'Copiar incluye el resumen y los 30 peores tirones por mapa. Guardar texto conserva todos los tirones en orden.');
if(html.includes('id="modo"'))throw Error('Revisar la plantilla del recorrido');
process.stdout.write(html+'\n<!--\n'+avisos.join('\n\n').replaceAll('--','- -')+'\n-->\n');
