/** Las que cruzan en octubre y en abril son aquí golondrinas de mar: blancas, de boina negra, pico rojo, ala larga y cola de horquilla. */
function azacuan() {
  const m = new Modelo(), B = ['#dfe9ee', '#ffffff'];
  m.esfera(1, B, { sx: 0.15, sy: 0.14, sz: 0.5, n: 12 }).esfera(0.14, '#ffffff', { z: 0.5, y: 0.02, n: 10 }).esfera(0.145, '#22303a', { z: 0.485, y: 0.06, sy: 0.72, n: 10 });
  m.cil(0.045, 0.006, 0.26, '#d2452f', { z: 0.74, y: 0.01, rx: Math.PI / 2, n: 7 });
  for (const l of [-1, 1]) {
    hoja(m, 0.95, [[0, 0.09], [0.4, 0.08], [1, 0.01]], 0.02, B, { x: l * 0.05, z: -0.36, rx: -1.57, rz: l * 0.2, lleno: 0.1, n: 6 });
    hoja(m, 1.75, [[0, 0.17], [0.3, 0.22], [0.62, 0.15], [1, 0.015]], 0.02, ['#ffffff', '#aebfca'], { x: l * 0.08, y: 0.03, z: 0.08, rz: -l * 1.2, ry: l * 0.3, lleno: 0.1, n: 9 });
  }
  return m.geometria();
}
