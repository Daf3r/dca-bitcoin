// El punto es el apoyo del pie, el asiento o el centro del lecho. +Z local mira al frente.
function puesto(rincon,x,y,z,ry,postura,talla,mano,oficio,pivote) {
  return { rincon,x,y,z,ry,postura,talla,mano,oficio,pivote };
}
/** @type {{rincon:string,x:number,y:number,z:number,ry:number,postura:'pie'|'sentado'|'acostado'|'agachado',talla:number,mano?:string,oficio?:string,pivote?:string}[]} */
export const PUESTOS = [
  puesto('proa',58.98,42.03,-6.32,.41,'pie',2.85,'mirador','capitán'),
  puesto('timon',36.73,47.47,-10.14,.08,'pie',3.5,'rueda','timonel'),
  puesto('timon',35.93,44.9,-13.56,1.19,'pie',2.85,'mapa','navegante'),
  puesto('cocina',49.18,41.8,-3.82,.22,'pie',2.85,'mostrador','cocinero'),
  puesto('cocina',51.57,41.8,-3.69,-.42,'pie',2.85,'horno'),
  ...[47.4,49.4,51.4,53.4].map((x,i) => puesto('cocina',x,41.75,.71,(1.5-i)*.1,'sentado',i%3 ? 2.4 : 2.85,'plato')),
  puesto('cocina',45.52,41.75,2.45,.83,'sentado',2.85,'jarra'),
  puesto('cocina',55.28,41.75,2.45,-.83,'sentado',2.85,'panera'),
  puesto('cocina',47.4,41.75,4.34,.805,'sentado',2.4,'taza'),
  puesto('cocina',53.4,41.75,4.34,-.805,'sentado',2.4,'taza'),
  puesto('biblioteca',45.32,43.68,-9.47,.35,'sentado',2.85,'libro','arqueóloga'),
  puesto('biblioteca',47.52,43,-8.52,-.53,'sentado',2.4,'lámina'),
  puesto('biblioteca',49.55,43,-8.52,-.76,'sentado',2.4,'atlas'),
  puesto('huerto',35.56,40.1,4.98,.94,'pie',2.85,'mandarinas','médico'),
  puesto('patio',20.95,44.7,-13.58,.1,'sentado',2.4,'cuerdas',null,'columpio'),
  puesto('patio',24.05,43.8,-11.65,-.42,'pie',2.4,'duela'),
  puesto('popa',15.4,40,-18.1,.38,'pie',3.5,'pesas','espadachín'),
  puesto('popa',14,43.44,-7.65,Math.PI/2,'acostado',2.85,'hamaca','músico','hamaca'),
  puesto('cofa',29.6,54,-12.94,.33,'pie',2.85,'catalejo','vigía'),
  puesto('bodega',25.52,31,2.42,.28,'pie',3.5,'caja'),
  puesto('bodega',30.682,31,1.07,-.24,'pie',2.85,'barril'),
  puesto('bodega',32.84,31,2.58,-.34,'agachado',2.4,'cabo'),
  puesto('taller',16.2,9.9,28.1,.55,'pie',3.5,'bote','carpintero'),
  puesto('taller',18.86,9.9,27.67,-.6,'agachado',2.4,'martillo'),
];
