// node docs/campamentos/895/sondas/generar.mjs > ../Mapas-895.html
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
import {fabrica,avisos} from '../../894/sondas/generar.mjs';
import {plantilla} from '../../894/sondas/pantalla.mjs';
import {carrera895,cotejo895} from './carrera.mjs';
import {cuadros895,clasico895,confirma895} from './cuadros.mjs';
import {informe895} from './pares.mjs';
import {mideTren,midePatios} from './tren.mjs';

const tren=process.env.TREN_895==='1'?mideTren():null;

// Marcas en la copia de laboratorio que esbuild tiene en memoria.
// La primera pintura ocurre fuera de requestAnimationFrame. Las siguientes entran por unCuadro.
// Si cambia el contrato, la sonda debe detenerse en lugar de acortar el intervalo de JavaScript.
let entradas=0,conModos=0,conCalle=0;
const marca={name:'entrada-del-cuadro',setup(b){
  b.onLoad({filter:/[/\\]montar\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    if(tren)contents=midePatios(contents);
    const vuelta='function unCuadro(t) {',primera='pinta(performance.now());';
    for(const q of [vuelta,primera])if(contents.split(q).length!==2)throw Error('Revisar la entrada de la pintura');
    contents=contents.replace(vuelta,vuelta+'if(window.__paso895())alumbra();').replace(primera,'window.__paso895();'+primera);
    const cuerpo=contents.includes('reflejaAntes(); r.render(e, cam);')?
      'reflejaAntes(); r.render(e, cam);':'r.render(e, cam);';
    const zona=contents.slice(contents.indexOf('function pinta(ahora) {'),contents.indexOf('fino?.mira(al * r.getPixelRatio());'));
    if(zona.split(cuerpo).length!==2)throw Error('Revisar el alcance del dibujo');
    contents=contents.replace(zona,zona.replace(cuerpo,'window.__abre895(lago);try{'+cuerpo+'}finally{window.__cierra895();}'));
    entradas++;
    if(contents.includes('await abreCalle(') && contents.includes('op.prepara ??'))conCalle++;
    if(contents.includes('op.prepara ??') && contents.includes('antesDeAbrir('))conModos++;
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const base=process.env.VILLA_895?resolve(process.env.VILLA_895):undefined;
const sondas=tren?[marca,tren.sonda]:[marca];
const {biblioteca,motores,hilo}=await fabrica(undefined,sondas,base);
if(entradas!==motores.length)throw Error('Falta la entrada de un mapa');
if(conModos && conModos!==entradas)throw Error('No todos los mapas pueden compararse');
// Con otra revisión como referencia, A se toma de sus archivos sin pasar por un interruptor del candidato.
const origen=process.env.ORIGEN_895;
let control;
if(tren&&!origen)throw Error('El recorrido del tren requiere una referencia independiente.');
if(origen){
  if(tren){
    if(!base || base===resolve(origen))throw Error('Usa dos carpetas independientes para el recorrido del tren.');
    const leer=raiz=>readFile(resolve(raiz,'valle3d/fuente/una-pieza.js'),'utf8');
    const [a,b]=await Promise.all([leer(origen),leer(base)]);
    if(!a.includes('const j = funde(l);')||!b.includes('const j = igual ? antes : funde(l);'))
      throw Error('Revisar el orden de las dos versiones del tren.');
  }
  const calles=tren?0:motores.length;
  if(!base || conCalle!==calles || conModos)throw Error('Revisar las opciones de la calle y la referencia.');
  control=await fabrica(undefined,sondas,resolve(origen));
  tren?.verifica(motores.length*2);
  if(entradas!==2*motores.length || control.motores.length!==motores.length || conCalle!==calles || conModos ||
    hilo!==control.hilo || biblioteca.text!==control.biblioteca.text)throw Error('No coinciden las revisiones de partida.');
}
const marcaDeBase=process.env.MARCA_895 || '';
if(marcaDeBase && !/^[a-f0-9]{7,40}$/.test(marcaDeBase))throw Error('La marca debe ser una revisión de Git');
// Cada módulo parchea prototipos de Three. Una instancia limpia por mapa y vuelta impide acumular parches.
const instancias=motores.map((m,i)=>{
  if(!m.includes('cargar(){'))throw Error('Revisar la fábrica de motores');
  if(control){
    const a=control.motores[i];
    if(tren && a===m)throw Error('Falta la intervención del tren en el candidato.');
    if(a.split('cargar(){')[0]!==m.split('cargar(){')[0])throw Error('Los mapas o el orden de las revisiones difieren.');
    const previo=a.replace('cargar(){','cargar(Biblioteca894){');
    return m.replace('cargar(){',()=>'cargar(Biblioteca894,modo){if(modo==="base")return ('+previo+').cargar(Biblioteca894);');
  }
  return m.replace('cargar(){','cargar(Biblioteca894){');
});
const codigo='function nueva895(){'+biblioteca.text+'\nreturn Biblioteca894;}\n'+[informe895,confirma895,cuadros895,...(control?[cotejo895]:[]),carrera895].map(f=>f.toString()).join('\n')+
  '\ncarrera895(['+instancias.join(',\n')+'],'+JSON.stringify(clasico895(hilo))+','+JSON.stringify(marcaDeBase)+','+Boolean(control)+','+Boolean(tren)+');';
const script=codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const n=motores.length,seg=n*90;
const html=plantilla(script,hash)
  .replace('<title>Mapas · Prueba de rendimiento</title>','<title>895 · Los mapas, cuadro a cuadro</title>')
  .replace(/<section id="inicio">[\s\S]*?<\/section>/,`<section id="inicio"><div class="numero">LIBRO DCA &nbsp; / &nbsp; 895</div>
    <h1 tabindex="-1">Los mapas, cuadro a cuadro</h1>
    <p>${tren?'El tren en la portada, con el ayudante de detalle verificado en cada vuelta. Una primera apertura por mapa mide la entrada. Después compara dos veces el montaje habitual (A) y el que reutiliza las piezas opacas de lejos (B6).':control?'Compara cada mapa con la versión original. Mide la preparación y los primeros ocho segundos tras quitar la foto, dos veces por variante. La prueba completa de 90 segundos sigue disponible para cada opción.':'Primero mide un minuto desde que se abre cada mapa. Después alterna el día despejado y la lluvia en seis tandas de cinco segundos.'}</p>
    ${tren?'<label>Recorrido<select id="serie"><option value="cotejo">895 · Tren · ida y vuelta</option><option value="base">A · Original · 90 s</option><option value="ruedas">B6 · Ruedas · 90 s</option></select></label>':control?'<label>Recorrido<select id="serie"><option value="cotejo">Arranque · ida y vuelta</option><option value="base">A · Original · 90 s</option><option value="no">B3 · Uniones · 90 s</option><option value="si">B4 · Uniones y calle por pasos · 90 s</option></select></label>':''}
    ${conModos?'<label>Comparación<select id="serie"><option value="no">A · Comportamiento anterior</option><option value="tren">B1 · Tren por pasos</option><option value="si">B2 · Tren y programas de portada</option><option value="todos">Serie de las tres pasadas</option><option value="inversa">Serie en orden inverso</option></select></label>':''}
    <button id="iniciar" class="accion">Medir los ${n} mapas</button>
    <small><span id="duracion">Unos ${Math.floor(seg/60)} min${seg%60?' y '+seg%60+' s':''} en total.</span> Deja la ventana visible y del mismo tamaño. Funciona sin conexión y usa datos ficticios.</small></section>`)
  .replace('El dibujo se oculta para evitar destellos entre comparaciones.','Los cambios de clima se miden detrás de esta ilustración.')
  .replace('Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.',
    'Copiar incluye el resumen y los 30 peores tirones por mapa. Guardar texto conserva todos los tirones en orden.');
if(html.includes('id="modo"'))throw Error('Revisar la plantilla del recorrido');
process.stdout.write(html+'\n<!--\n'+avisos.join('\n\n').replaceAll('--','- -')+'\n-->\n');
