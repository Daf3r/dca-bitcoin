// La raíz de ceiba (`raizC_`, en montes/ceiba-paradas.js), sacada a util.js para que la usen todos sin pedírsela a un archivo que dependa de ellos.
const corta = (q) => { const i = q.indexOf('/** Una raíz de ceiba: un tubo'), j = q.indexOf('\n}\n', i); if (i < 0 || j < 0) throw new Error('no encuentro la raíz de las paradas'); return [i, j + 3]; };
export const RAIZ = (lee) => { const q = lee('ceiba-paradas'), [i, j] = corta(q); return `export const raizC_ = (() => { const { PI, cos, sin, hypot, min } = Math, COR_ = ['#6f5b46', '#b9a588', '#e6d9bf'].map((t) => new T.Color(t)), MUS_ = ['#5f8436', '#9db64e'].map((t) => new T.Color(t)), KC_ = new T.Color(), CB = new T.Color();\n${q.slice(i, j)}\nreturn raizC_; })();\n`; };
/** El archivo de las paradas, sin ella: la pide. */
export const SIN_RAIZ = (lee) => { const q = lee('ceiba-paradas'), [i, j] = corta(q); return `import { raizC_ } from './util.js';\n${q.slice(0, i)}${q.slice(j)}`; };
