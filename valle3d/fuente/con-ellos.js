// (766) Donde se encuentran los archivos que se piden aparte: lo que pone los-juegos.js y leen los tres hermanos, Puppy y el más chico. Mientras no llega está vacío, y cada quien sigue en lo suyo.
export const JUNTOS = {};
const DE_SIEMPRE = new WeakMap();
/** (812) Cada valle pone aquí, y en los ratos de todos, sus propios gestos, que saben de sus osos. Se arman siempre sobre los de siempre, nunca sobre los del valle de antes, y al apagarse se retira lo suyo: si no, el valle entero se queda
 * colgado de ellos. Si otro ya puso lo suyo, no se toca. */
export function prestados() {
  const l = [];
  /** `hace` recibe lo de siempre y devuelve lo de este valle. */
  const pone = (o, k, hace) => {
    const suyos = DE_SIEMPRE.get(o) ?? DE_SIEMPRE.set(o, {}).get(o), mio = hace(k in suyos ? suyos[k] : (suyos[k] = o[k]));
    o[k] = mio;
    l.push(() => { if (o[k] === mio) o[k] = suyos[k]; });
  };
  return Object.assign(pone, {
    /** Lo que hace cada uno en ese rato: `hace` recibe quién es y lo suyo de siempre. */
    acada: (rato, hace) => pone(rato, 'hace', (suyo) => Object.fromEntries(Object.entries(suyo).map(([q, f]) => [q, hace(q, f)]))),
    retira() { for (const f of l.splice(0)) f(); },
  });
}
