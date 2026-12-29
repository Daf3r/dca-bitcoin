// La hoja de piezas de las fiestas, cada una suelta. Para pieza.mjs.
import * as T from 'three';
import './enseres.js';
import { DE_FIESTA } from './fiestas-mano.js';
import { arbolDeRed, collar, nacimientoDeConcha, pascuaDeMar } from './fiestas-navidad.js';
import { oroVivo } from './navidad.js';
import { lanchaDeFiesta } from './fiestas-agosto.js';
import { velero } from './fiestas-resto.js';
import { arma, mallaDeTela, Modelo, perlas } from './fiestas-comun.js';
const con = (f) => () => { const m = new Modelo(), v = new Modelo(), o = new Modelo(), t = new Modelo(), lu = []; f(m, v, o, t, lu); const G = arma(m, v); if (o.partes.length) G.add(new T.Mesh(o.geometria(), oroVivo())); if (t.partes.length) G.add(mallaDeTela(t)); if (lu.length) G.add(perlas(lu)); return G; }, mano = (k, ...c) => () => { const o = DE_FIESTA[k](...c), q = typeof o === 'function' ? o(1) : o; q.scale.setScalar(0.035); const G = new T.Group(); G.add(q); return G; };
export const PIEZAS = {
  arbolDeRed: con((m, v, o, t, lu) => arbolDeRed(m, o, lu, [0, 0, 0], 9.4)), nacimiento: con((m, v, o) => nacimientoDeConcha(m, v, o, 0, 0, 0, 0, 0.78)), pascua: con((m) => pascuaDeMar(m, 0, 0, 0, 1, 7)), collar: con((m, v, o, t, lu) => m.en({ y: 10.4 }, () => collar(m, lu))),
  farolDeBoya: mano('farolDeBoya'), alfombra: () => DE_FIESTA.alfombraDeArena(), velaDeConcha: mano('velaDeConcha'), guacal: mano('guacal'), carroza: () => DE_FIESTA.carroza(), rueda: () => DE_FIESTA.rueda(), lanchaDeFiesta: con((m, v, o, t, lu) => lanchaDeFiesta(m, t, lu, [0, 0.4, 0], 0.4, 1, 0)),
  arcoDeMeta: () => DE_FIESTA.arcoDeMeta(), doceUvas: mano('doceUvas'), corral: () => DE_FIESTA.corralDeNidos(), recien: () => DE_FIESTA.recien(1), velero: con((m, v, o, t, lu) => velero(m, t, lu, [0, 0.4, 0], 0.4, 1)), cruz: () => DE_FIESTA.cruzDeMar(), manojo: mano('manojo', '#ff9420', '#8a52c0', '#ffcf5a'),
};
