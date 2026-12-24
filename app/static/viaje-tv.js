// El paseo no recibe el libro. Solo se carga a petición desde el álbum.
import { LAMINAS, lamina } from './fondos.js';
import { proyectar } from './proyeccion.js';
import { programasDelValle } from './estaciones-tv.js';
import { conBorde } from './postal-llegada.js';
import { animarPostal } from './ritmo-postal.js';

function laminasPaseo(incursion, dia) {
  const navidad=window.libroCielo.navidad(dia);
  const vistas=Object.entries(LAMINAS).map(([luz,[titulo]])=>()=>({titulo,svg:lamina(luz,navidad)}));
  if(incursion) vistas.push(()=>({titulo:'Doomsday',svg:lamina('portal')}));
  return vistas;
}

export function pasear(incursion,alSalir) {
  const dia=window.libroCielo.dia(),vistas=laminasPaseo(incursion,dia);
  const programas=[{id:'paseo',nombre:'Paseo',demora:12000,vistas},...programasDelValle(dia)];
  async function guardar(escena){
    if(!escena?.postal)return;
    const lienzo=document.createElement('canvas');
    try{await conBorde(lienzo,escena.foto);}catch{return;}
    const datos=await new Promise(listo=>lienzo.toBlob(listo,'image/jpeg',.92));
    if(!datos)return;
    const url=URL.createObjectURL(datos);
    const enlace=document.createElement('a');
    enlace.download=`valle-${escena.dia}.jpg`;
    enlace.href=url;
    enlace.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return proyectar({n:vistas.length,alSalir,sala:{programas,guardar,animar:animarPostal}});
}
