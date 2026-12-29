// (781) La bota, la pata descalza y la planta de felpa de Puppy sobre una losa horizontal.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const { hay, llegan, MIDE, oso, Vector3 } = await piezasDelMapa('', `
  export { llegan, oso } from './osos.js';
  export { hay } from './aparte.js';
  export { MIDE } from './peluche-lugares.js';
  export { Vector3 } from 'three';
`);
llegan(hay('peluche').visten);
const v = new Vector3(),
  gestos = ['anda', 'corre', 'gira', 'prepara', 'brinca', 'bota'];
let vistas = 0;
const modelos = [
  ['osezna', 2.6], ['osezno', 2.6], ['cartero', 3.55], ['guiaPie', 2.6], ['camisitaPie', 2.6],
  ['peluche', MIDE.arriba], ['peluche', MIDE.abajo],
];
for (const [quien, talla] of modelos) {
  const s = oso(quien, { alto: talla });
  const piel = s.obj.children.find(h => h.isSkinnedMesh && h.geometry.attributes.color);
  // Las dos plantas completas, con la piel ya deformada. El tobillo solo no avisa si se hunde la punta.
  const { position, skinIndex, skinWeight } = piel.geometry.attributes;
  const pies = [13, 14].map(i => {
    const indices = [];
    for (let j = 0; j < position.count; j++) if (skinIndex.getX(j) === i && skinWeight.getX(j) > 0.99) indices.push(j);
    assert.ok(indices.length > 100, quien);
    return indices;
  });
  for (const [n, gesto] of gestos.entries()) {
    const z = gesto === 'corre' ? 82 : 60,
      rumbo = gesto === 'gira' ? Math.PI / 2 : 0;
    const andando = ['anda', 'corre', 'gira'].includes(gesto);
    let bajo = Infinity,
      alto = -Infinity;
    for (let i = 0; i <= 120; i++) {
      const u = i / 60,
        t = andando ? u : 0;
      s.obj.position.set(0, 0, t * s.obj.scale.x * z);
      s.obj.rotation.y = rumbo * t;
      s.anima(100 + n * 4 + u, andando ? { anda: 1, zanco: t } : { [gesto]: gesto === 'brinca' ? u % 1 : Math.sin(u * Math.PI) ** 2 });
      s.obj.updateMatrixWorld(true);
      let suelo = Infinity;
      for (const pie of pies) for (const j of pie) suelo = Math.min(suelo, piel.getVertexPosition(j, v).applyMatrix4(piel.matrixWorld).y);
      bajo = Math.min(suelo, bajo);
      alto = Math.max(suelo, alto);
      vistas++;
    }
    const aviso = quien + ' de ' + talla + ' m al hacer ' + gesto;
    assert.ok(bajo >= -0.0001, aviso + ' mete la planta ' + -bajo + ' m en el piso');
    assert.ok(bajo < 0.001, aviso + ' nunca pisa');
    if (gesto === 'brinca') assert.ok(alto > 0.04, aviso + ' no despega');
    if (gesto === 'prepara' || gesto === 'bota') assert.ok(alto < 0.001, aviso + ' pierde el apoyo');
  }
}
console.log(vistas, 'posturas con bota, falda, pata descalza y pata de felpa en la losa');
