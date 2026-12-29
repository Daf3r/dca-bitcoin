// (777) El cielo de latón del mirador y un pequeño teatrillo de sombras en la velada.
import { candil, esfera } from './moldes-del-pueblo.js';
import { mecanismo, montaPiezas, PI, taller } from './moldes-de-casa.js';
import { TALLER_ORILLA } from './mundo.js';
import { paso } from './util.js';

function estrellas({ materia }) {
  const molde = esfera();
  const { grupo, partes: [, cielo] } = montaPiezas(molde, [molde.getObjectByName('Mapa de estrellas · giro Y')], materia);
  let cara = 0;
  const instrumento = mecanismo(grupo, 1.68, () => { cara = 1 - cara; }, (u) => {
    cielo.rotation.y = .1 + (1 - cara + paso(0, 1, u)) * PI;
  }, () => cara ? 'La luna creciente del juguete.' : 'Siete estrellas de la Osa.');
  return { instrumento };
}

const cuentos = [
  'El castillo de oro', 'El valle del río', 'El árbol de coral', 'El castillo de agua',
  'El sol de la montaña', 'El árbol de menta', 'La torre del ocaso', 'El último cerro',
];

// El paño de cal tiene su propio pie y está dentro del puesto. Las siluetas
// salen del relieve original y solo se dibujan dentro del marco, lejos de ojos,
// letreros y ventanas. El vidrio aporta luz propia sin encender otra lámpara.
function muro(molde) {
  const { root, tabla, placa, pie, palo, mat, grupo, forma, bronce, estrella } = taller('Muro de los cuentos');
  const color = mat('#ffdc9c', 0, .21), oscuro = '#442438';
  root.position.set(1.13, 0, -.89);
  root.rotation.y = -.15;
  pie('Plinto de piedra', [0, .102, 0], [1.45, .221, .59], '#7c584b');
  pie('Zócalo de cal', [0, .24, 0], [1.31, .16, .42], '#d7885c');
  placa('Paño del teatrillo', [0, 0, 0], [[-.6,.3],[-.6,2.11],[-.54,2.23],[0,2.55],[.54,2.23],[.6,2.11],[.6,.3]], .29, '#edb576');
  for (const lado of [-1, 1]) {
    tabla('Pilastra', [lado * .555, 1.24, .145], [.115, 1.88, .106], '#ae5743');
    palo('Albardilla', [lado * .65, 2.17, 0], [0, 2.563, 0], .084, '#be6645', root, .084, 7);
  }
  tabla('Marco de la sombra', [0, 1.285, .158], [1.049, 1.789, .081], bronce);
  tabla('Luz sobre el paño', [0, 1.285, .202], [.955, 1.693, .034], color);
  estrella('Lucero del frontón', [0, 2.294, .154], .137, bronce, root, null, .39, 4, .04);
  const siluetas = [];
  for (let i = 0; i < 3; i++) {
    const s = grupo('Silueta ' + i, [0, 1.29, .231]);
    for (const p of molde.getObjectByName('Lámina ' + (i + 1)).children) {
      if (['Vidrio de leche', 'Arco', 'Remache'].includes(p.name)) continue;
      const q = forma('Sombra de ' + p.name, p.geometry.clone(), ['Ventana', 'Portal'].includes(p.name) ? color : oscuro, p.position.toArray(), s);
      q.position.z -= .55;
      q.quaternion.copy(p.quaternion);
      q.scale.copy(p.scale);
    }
    s.scale.set(1.99, 1.47, .21);
    siluetas.push(s);
  }
  molde.add(root);
  return siluetas;
}

function velada({ materia }) {
  const molde = candil(), sombras = muro(molde);
  const { grupo, partes: [, tambor, ...caras] } = montaPiezas(molde, [molde.getObjectByName('Tambor de cuentos · eje Y'), ...sombras], materia);
  for (const silueta of caras) silueta.castShadow = silueta.receiveShadow = false;
  let cara = 0;
  const muestra = (k) => { for (let i = 0; i < caras.length; i++) caras[i].visible = k >= 0 && i === k % 3; };
  muestra(0);
  const instrumento = mecanismo(grupo, 1.27, () => { cara = (cara + 1) % 8; }, (u) => {
    tambor.rotation.y = -(cara - 1 + paso(0, 1, u)) * PI / 4;
    muestra(u < .37 ? (cara + 7) % 8 : u > .63 ? cara : -1);
  }, () => cuentos[cara] + '. Lámina ' + (cara + 1) + ' de ocho.');
  return { instrumento };
}

export const talleres = [
  { id: 'velada', titulo: 'El candil de los cuentos', tocar: 'Otra lámina', crea: velada, x: -27.87, z: 95.64, y: .393, s: .754, alto: 1.33, centro: .49, perfil: .246, eleva: 1.62 },
  { id: 'cielo', titulo: 'El cielo de latón', tocar: 'Girar el cielo', crea: estrellas, ...TALLER_ORILLA, y: -.036, giro: .59, s: .916, alto: 1.54 },
];
