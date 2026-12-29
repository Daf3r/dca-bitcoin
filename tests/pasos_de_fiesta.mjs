// (787) Cada prueba usa el reloj de la reproducción donde se vio el roce.
// Se conservan juntos los cuatro cambios del Reino. Importan el orden y las puertas de entrada.
import { execFileSync } from 'node:child_process';

const cwd = new URL('../valle3d/', import.meta.url);
function cruce(mundo, pasos) {
  const env = { ...process.env, MUNDO: mundo };
  execFileSync(process.execPath, ['movimiento.mjs', '--pares', '--fino', ...pasos.split(' ')], { cwd, env, stdio: 'inherit' });
  console.log('ok', mundo || 'valle', pasos);
}
cruce('reino', 'abrepuertas leccion malabares comal malabares libros domingoreal gloria');
// Al recorrer el año quedan invitados de turnos anteriores. Las mismas parejas
// a la misma hora pueden salir por otra puerta al abrir la plaza desde cero.
const feria = 'abrepuertas,aniversario,domingoreal,feria';
const velada = `${feria},siestareal,velada`;
cruce('reino', `--antes ${feria} --desde 446.4 abrepuertas leccion`);
cruce('reino', `--antes ${velada} --desde 1228.7 aniversario posada`);
cruce('reino', `--antes ${velada} --desde 4580.7 comal velada`);
cruce('reino', `--antes ${velada} --desde 15569.8 tamales cenareal`);
cruce('reino', '--talla 2027-10-01 dulces fogata');
cruce('reino', '--diciembre villancico fogata');
cruce('', '--talla 2027-05-22 barquitos pizza');
cruce('remiendo', '--talla 2037-05-03 cruz palmas');
cruce('', '--desde 1916.7 --diciembre cumple aniversario');
cruce('', '--desde 10808.7 posada fogata');
cruce('', '--desde 4075.7 --diciembre posada fogata');
// (791) Cerca de la laguna, bajo la rama del que trepa y junto al
// circuito de Puppy. Se conserva la fase del reloj de la vuelta completa.
cruce('reino', '--desde 4121.2 canicula vuelo');
cruce('reino', '--desde 11746 nada villancico');
cruce('remiendo', '--desde 3691.8 cruz palmas');
cruce('remiendo', '--desde 9243.8 maestro siesta');
cruce('remiendo', '--desde 4734.5 --diciembre tamales cena');
// A los 61,67 s la bota derecha del osezno pisa de lado el canto de la
// rampa. La vuelta de la plaza empieza antes de la curva, sin empalme.
execFileSync(process.execPath, ['movimiento.mjs', '--fino', '--diciembre', '--talla', '2026-12-24', '--segundos', '63', 'tamales'], {
  cwd, env: { ...process.env, MUNDO: 'reino' }, stdio: 'inherit',
});
