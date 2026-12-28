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
cruce('reino', '--talla 2027-10-01 dulces fogata');
cruce('reino', '--diciembre villancico fogata');
cruce('', '--talla 2027-05-22 barquitos pizza');
cruce('remiendo', '--talla 2037-05-03 cruz palmas');
cruce('', '--desde 1916.7 --diciembre cumple aniversario');
cruce('', '--desde 10808.7 posada fogata');
cruce('', '--desde 4075.7 --diciembre posada fogata');
