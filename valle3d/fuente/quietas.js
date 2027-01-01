// (920) Dónde está cada pieza se calcula una vez, y otra vez solo si algo se movió. Three rehace la cuenta de todo el valle en cada dibujo, y con el reflejo del agua, dos veces: unas seis mil matrices
// por cuadro, cuando se mueven unas quinientas piezas. Aquí cada pieza recuerda su sitio, su giro y su tamaño; si son los mismos y ni ella ni lo que la lleva se movieron, su matriz se queda.
// El resultado es el mismo número por número: lo comprueba tests/cuentas_del_valle.mjs, pieza por pieza y hueso por hueso, contra la cuenta entera.
//
// Nadie tiene que avisar de nada mientras mueva `position`, `quaternion`, `rotation` o `scale`. Quien escriba a mano en `matrix` pone `matrixAutoUpdate = false` y `matrixWorldNeedsUpdate = true`.
// Lo escondido también se mira: los osos que se dibujan juntos (una-pieza.js) usan los huesos de cuerpos ocultos, y saltárselos los dejaba atrás.
import { Object3D } from 'three';

const P = Object3D.prototype, deThree = P.updateMatrix, quita = P.remove, copia = P.copy;

P.updateMatrix = function updateMatrix() {
  if (this.pivot) { deThree.call(this); return; } // con un eje corrido la cuenta es otra: se deja la de Three
  const p = this.position, q = this.quaternion, s = this.scale;
  let v = this.sitioYa;
  if (v === undefined) v = this.sitioYa = new Float64Array(10).fill(NaN);
  else if (v[0] === p.x && v[1] === p.y && v[2] === p.z && v[3] === q.x && v[4] === q.y && v[5] === q.z && v[6] === q.w && v[7] === s.x && v[8] === s.y && v[9] === s.z) return;
  v[0] = p.x; v[1] = p.y; v[2] = p.z;
  v[3] = q.x; v[4] = q.y; v[5] = q.z; v[6] = q.w;
  v[7] = s.x; v[8] = s.y; v[9] = s.z;
  this.matrix.compose(p, q, s);
  this.matrixWorldNeedsUpdate = true;
};

/** Su sitio en el mundo, si cambió el suyo o el de quien la lleva; también si quien la lleva se movió al contestar por otra pieza y esta todavía no lo sabe. Dice si la rehízo. */
const enElMundo = (/** @type {any} */ o, /** @type {boolean} */ fuerza) => {
  const padre = o.parent;
  if (!fuerza && !o.matrixWorldNeedsUpdate && o.llevaYa === padre && (padre === null || padre.faltanHijos !== true)) return false; // (cambiar de quien la lleva también la mueve)
  if (o.matrixWorldAutoUpdate === true) { if (padre === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(padre.matrixWorld, o.matrix); }
  o.matrixWorldNeedsUpdate = false;
  o.llevaYa = padre;
  return true;
};

/** Lo que se quita y vuelve al mismo sitio pudo perderse un movimiento de quien lo lleva: se rehace al volver. */
P.remove = function remove(/** @type {any[]} */ ...l) { for (const o of l) if (o) o.llevaYa = undefined; return quita.apply(this, l); };

/** Copiada de otra, trae la matriz de la otra: lo que recordaba ya no vale. */
P.copy = function copy(/** @type {any} */ de, /** @type {boolean} */ hijos) { copia.call(this, de, hijos); this.sitioYa = this.llevaYa = undefined; return this; };

P.updateMatrixWorld = function updateMatrixWorld(/** @type {boolean} */ fuerza) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  const otra = enElMundo(this, fuerza) || this.faltanHijos === true;
  this.faltanHijos = false;
  const l = this.children;
  for (let i = 0; i < l.length; i++) l[i].updateMatrixWorld(otra);
};

P.updateWorldMatrix = function updateWorldMatrix(/** @type {boolean} */ padres, /** @type {boolean} */ hijos, fuerza = false) {
  const padre = this.parent, sube = padres === true && padre !== null && padre.updateWorldMatrix(true, false) === true;
  if (this.matrixAutoUpdate) this.updateMatrix();
  const otra = enElMundo(this, fuerza || sube);
  if (otra) this.faltanHijos = true; // lo que ella lleva todavía no lo sabe: lo sabrá si alguien pregunta por ello, y si no, en la próxima vuelta entera
  if (hijos === true) {
    const l = this.children, suyas = this.faltanHijos === true;
    for (let i = 0; i < l.length; i++) l[i].updateWorldMatrix(false, true, suyas);
    this.faltanHijos = false;
  }
  return otra;
};
