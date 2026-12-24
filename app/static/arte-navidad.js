// 235 · Las fechas, la hora y las costumbres se deciden en cielo.js.
// Ningún temporizador propio. La clave identifica el cuadro, no cada hora.
const fiestas = {
  'tp-posada':'posada', 'nb-tamales':'tamales', 'nb-cena':'cena',
  'nb-misa':'misa', 'nb-doce':'abrazo', 'n25-estrena':'regalos',
  'n25-recalentado':'cena', 'n25-paseo':'regalos', 'n25-fresca':'regalos',
  'f31-cena':'fiesta', 'f31-espera':'espera', 'f31-doce':'nuevo',
  'e1-visitas':'visitas', 'e1-fresca':'visitas', 'e6-guarda':'reyes',
};
export function escenaNavidena(turno,md,navidad) {
  if (!navidad) return '';
  return fiestas[turno] || (md==='01-06' ? 'reyes' : 'mercado');
}

const relatos = {
  mercado:'El pino preside la plaza.',
  posada:'Los farolitos acompañan la posada.',
  tamales:'Las hojas de los tamales ya están listas.',
  cena:'La mesa de la plaza se llena de tamales.',
  misa:'Los vecinos llevan velas al atrio.',
  abrazo:'Es la hora del abrazo de Navidad.',
  regalos:'Los pequeños estrenan el tren de madera.',
  fiesta:'Todo listo para despedir el año.',
  espera:'El reloj se acerca a la medianoche.',
  nuevo:'La plaza recibe el año nuevo.',
  visitas:'Llegan los primeros saludos del año.',
  reyes:'Tres coronas bajo la luz de la estrella.',
};

export function mesaDePlaza(fase,acto) {
  return Boolean(fase && (!acto || acto==='mercado' || acto==='nuevo'));
}

export function detalleNavideno(fase,calle,acto) {
  if (calle===0 && fase && !mesaDePlaza(fase,acto?.id)) return 'Hoy en la plaza, '+acto.titulo+'.';
  if (!fase) return '';
  return [relatos[fase], 'Hay chocolate caliente junto al café.',
    'Los pequeños decoraron el patio con estrellas de papel.',
    'El tren de madera espera junto a los regalos.'][calle];
}
