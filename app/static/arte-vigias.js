// 256 · 449 · Los tres vigías de la cumbre, retratados en el valle en 3D. La foto es la cornisa vacía a cada hora, con sus sombras; encima, cada
// oso en su tira: 0 quieto, 1 parpadea, 2 a medio saludo, 3-8 saluda, 9 duerme, 10 mira al cielo, 11 de espaldas (valle3d/retratos.mjs).

const dias={
  turno:['Puesto de señales','Saludar a los tres','Toca un oso para que te responda.'],
  sol:['Guardia de mediodía','Saludar a los tres','Con el sol en lo alto se ve todo el sendero.'],
  navidad:['Navidad en la cima','Saludar a los tres','Bufandas nuevas, un gorro y las luces hasta el pinar.'],
  fiesta:['Fiesta en la cima','Saludar a los tres','Desde aquí arriba se oye la plaza.'],
  lluvia:['Lluvia en la cima','Saludar a los tres','El aguacero cruza el lago y ellos lo miran pasar.'],
  espaldas:['La hora dorada','Llamar a los tres','Los vigías miran el último sol del valle.'],
  estrellas:['Noche de Gemínidas','Pedir un deseo','Están contando estrellas fugaces.'],
  duermen:['Buenas noches','Dar las buenas noches','Los tres duermen juntos en la cornisa.'],
  doce:['Las doce en la cima','Saludar a los tres','La fiesta de medianoche ya llegó a la cima.'],
};
/** De izquierda a derecha, como en la montaña. */
const quienes=['camisita','guia','chiquitin'];
const voces={
  todos:['El de la camisita te saluda con muchas ganas.','El mayor levanta la patita: todo en calma por aquí.','El chiquitín te manda un corazón.','Los tres te saludan desde la cima.'],
  espaldas:['El de la camisita se da la vuelta para saludarte.','El mayor se vuelve un momento a saludarte.','El chiquitín deja de mirar el sol y te manda un corazón.','Los tres se dan la vuelta y te saludan.'],
  estrellas:['Una estrella pasa sobre el de la camisita.','El mayor señala otra estrella sobre el lago.','El chiquitín pide un deseo.','Tres deseos, uno por cada vigía.'],
  duermen:['El de la camisita sonríe dormido.','El mayor respira despacio.','El chiquitín sigue soñando.','Los tres siguen soñando. Hasta mañana.'],
};

function momento(d) {
  if (['duermen','espaldas','estrellas'].includes(d.cumbre)) return d.cumbre;
  if (['nb-doce','f31-doce','n25-polvora','e1-polvora'].includes(d.turno)) return 'doce';
  if (d.tu?.includes('capote')) return 'lluvia';
  if (d.navidad!==undefined) return 'navidad';
  if (d.fiesta) return 'fiesta';
  return d.cumbre==='sol'?'sol':'turno';
}

/** @param {DOMStringMap} datos los de `<html>` */
export function postalCumbre(datos) {
  const escena=momento(datos), navidad=datos.navidad!==undefined;
  const [titulo,accion,frase]=dias[escena], dicen=voces[escena]??voces.todos;
  const luz=escena==='espaldas'||['atardecer','amanecer'].includes(datos.cielo)?'tarde':datos.cielo==='noche'||['doce','duermen','estrellas'].includes(escena)?'noche':escena==='lluvia'?'lluvia':'dia';
  const lugar=navidad&&luz!=='lluvia'?`navidad${luz==='dia'?'':`-${luz}`}`:luz;
  const lamina=`<div class="vg-cima" data-escena="${escena}" data-luz="${luz}" data-lugar="${lugar}"${navidad?' data-abrigados':''}>
    ${escena==='estrellas'?'<i class="vg-cometa"></i><i class="vg-cometa"></i><i class="vg-cometa"></i>':''}
    ${['guia','camisita','chiquitin'].map(q=>`<i class="vg-oso vg-${q}" data-quien="${quienes.indexOf(q)}"><b></b></i>`).join('')}
    <svg class="vg-corazon" viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.5 2 7.8 2 4.8 4.3 3 6.8 3 9 3 11 4.2 12 6.2 13 4.2 15 3 17.2 3 19.7 3 22 4.8 22 7.8 22 11.5 19 15 12 21Z"/></svg>
  </div>`;
  return {escena,titulo,accion,frase,avisos:dicen.slice(0,3),juntos:dicen[3],lamina};
}
