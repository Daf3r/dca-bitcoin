// Marcas de diagnóstico en paquetes efímeros. Los archivos originales no se escriben.
import {readFile} from 'node:fs/promises';
import {dirname} from 'node:path';

function cambia(s,firma,antes,luego){
  if(s.split(antes).length!==2)throw Error('Revisar la marca de '+firma);
  return s.replace(antes,luego);
}

export function mideTren(){
  let maquinas=0,piezas=0;
  const sonda={name:'preparacion-tren',setup(b){
    // Algunos mapas reexportan el tren desde su carpeta y cambian solo el puente.
    // La marca se aplica al archivo que arma los vagones, una vez por motor.
    b.onLoad({filter:/[/\\]fuente[/\\](tren|una-pieza)\.js$/},async({path})=>{
      let contents=await readFile(path,'utf8');
      if(path.endsWith('tren.js')){
        const haz='haz(i, false); falta = 14;';
        contents=cambia(contents,'cada vagón',haz,
          "const fin895=window.__tarea895('pieza',i);haz(i, false);fin895(); falta = 14;");
        maquinas++;
      }else{
        const variante=contents.includes('const j = igual ? antes : funde(l);');
        const une=variante?'const j = igual ? antes : funde(l);':'const j = funde(l);';
        const empieza=variante?'const igual = antes &&':une;
        const reloj="const fin895=l[0].userData.tanda==='lejos'&&window.__tarea895('une',l.length);";
        contents=cambia(contents,'el inicio de la unión de lejos',empieza,reloj+empieza);
        contents=cambia(contents,'el final de la unión de lejos',une,
          une+"if(fin895)fin895("+(variante?'igual':'false')+");");
        piezas++;
      }
      return {contents,loader:'js',resolveDir:dirname(path)};
    });
  }};
  return {sonda,verifica(n){
    if(maquinas!==n||piezas!==n)throw Error('Faltan marcas de vagones en el paquete');
  }};
}

export function midePatios(contents){
  const arma='juguetes = m.oficiosCasa({',listo='juguetes.ponOrilla(paseo.d);';
  return cambia(cambia(contents,'el inicio de los patios',arma,"const fin895=window.__tarea895('patios',0);"+arma),
    'el final de los patios',listo,listo+'fin895();');
}
