// La sombra ligera: lo que mide menos de lo que se nota en la sombra (un botón, un geranio, el relieve de las tejas) se sigue dibujando igual, pero ya no se dibuja otra vez para la sombra.
// No suma llamadas ni mallas: en cada malla, lo chico va al final del orden de los triángulos, y al pintar la sombra se para antes. Sirve para cualquier mapa; se escribe una vez, en util.js.
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
export const SOMBRA_LIGERA = {
  'util.js': [(t) => cambia(cambia(t, `    for (const { attributes: a, index: { array: x } } of de) {
      for (let i = 0; i < x.length; i++) orden[v++] = x[i] + base;
      base += a.position.count;
    }`, `    // Primero lo grande y al final lo chico, que no hace sombra. Los vértices no se mueven: solo el orden de los triángulos. Un oso mide unas 130 unidades; lo demás va en metros.
    const chica = esChica(de);
    for (const vuelta of [false, true]) {
      base = 0;
      for (const [k, { attributes: a, index: { array: x } }] of de.entries()) {
        if (chica[k] === vuelta) for (let i = 0; i < x.length; i++) orden[v++] = x[i] + base;
        base += a.position.count;
      }
      if (!vuelta && v && v < m) junta.userData.grandes = v;
    }`), '\nexport class Modelo {', `
/** Qué piezas no hacen sombra: las que miden menos de 40 cm (en un oso, 17 unidades de las 130 que mide) de punta a punta, y las que su autor marca con \`sinSombra\`, porque debajo tienen otra que la hace. */
const esChica = (de) => {
  const oso = de.some((g) => g.attributes.hueso.array[0] > 0), tope = (oso ? 17 : 0.4) ** 2;
  return de.map((g) => {
    if (g.sinSombra) return true;
    const P = g.attributes.position.array, a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < P.length; i++) { const j = i % 3; if (P[i] < a[j]) a[j] = P[i]; if (P[i] > b[j]) b[j] = P[i]; }
    return (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2 < tope;
  });
};
T.Mesh.prototype.onBeforeShadow = (_r, _o, _c, _s, g) => { if (g.userData.grandes) g.setDrawRange(0, g.userData.grandes); };
T.Mesh.prototype.onAfterShadow = (_r, _o, _c, _s, g) => { if (g.userData.grandes) g.setDrawRange(0, Infinity); };
export class Modelo {`)],
  // La app cambia lo lejano por una forma con menos puntos (detalle.js), y esa también tiene que saber cuál es lo chico. Usa los mismos vértices, así que basta con mirar de cuál mitad es cada triángulo.
  'detalle.js': [(t) => cambia(t, `    l.setIndex(new T.BufferAttribute(q.g.attributes.position.count < 65536 ? Uint16Array.from(I) : I, 1));`, `    const grandes = q.g.userData.grandes;
    if (grandes) {
      const x = q.g.index.array, es = new Uint8Array(q.g.attributes.position.count), chicos = [];
      for (let i = 0; i < grandes; i++) es[x[i]] = 1;
      let v = 0;
      for (let i = 0; i < I.length; i += 3) if (es[I[i]]) { I[v++] = I[i]; I[v++] = I[i + 1]; I[v++] = I[i + 2]; } else chicos.push(I[i], I[i + 1], I[i + 2]);
      if (v && v < I.length) l.userData.grandes = v;
      I.set(chicos, v);
    }
    l.setIndex(new T.BufferAttribute(q.g.attributes.position.count < 65536 ? Uint16Array.from(I) : I, 1));`)],
  'pueblo.js': [(t) => cambia(t, 'm.en({ y: baja + 0.06, ry: s > 0 ? 0 : Math.PI }, () => m.pon(g, new Float32Array(col)));', 'm.en({ y: baja + 0.06, ry: s > 0 ? 0 : Math.PI }, () => { m.pon(g, new Float32Array(col)); m.partes.at(-1).sinSombra = true; }); // la sombra la hace la losa de debajo')],
};
/** Los mapas con la sombra ligera, para comparar: `<mapa>+s`. */
export const conSombraLigera = (V) => { for (const m of ['', 'm-hoy', 'm-reino-b', 'm-remiendo-a']) { V[`${m || 'siempre'}+s`] = { ...V[m] }; for (const [f, l] of Object.entries(SOMBRA_LIGERA)) V[`${m || 'siempre'}+s`][f] = [...(V[m]?.[f] ?? []), ...l]; } };
