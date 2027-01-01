// (813) ¿Se puede ir por ahí sin toparse con nadie? Cada vecino sabe dónde estará en cualquier segundo: se le pregunta y se deja como estaba. Lo usan el cartero de la tele (cartero-tele.js) y quienes van a
// oír una canción (de-visita.js).

const { hypot, min } = Math;

/** @param {any} s quien camina @param {{ osos: any, otros: (u: number) => { x: number, z: number, r: number }[], ahora: () => number }} m `otros`: dónde estarán los animales y los vecinos del barrio */
export function pasoLibre(s, { osos, otros, ahora }) {
  /** Lo pone como estará en el segundo `u`: por su guion o, si anda de visita, por su camino. */
  const pon = (/** @type {any} */ q, /** @type {number} */ u) => (q.visita ? q.visita(u) : q.hace(u, q));
  /** Pregunta por un segundo que aún no llega: los mueve su guion, se apunta dónde quedan y se dejan como estaban. @template R @param {any[]} quienes @param {() => R} pregunta @returns {R} */
  function asoma(quienes, pregunta) {
    const antes = quienes.map((q) => [q, q.obj.position.clone(), q.obj.rotation.clone()]), r = pregunta();
    for (const [q, p, o] of antes) { q.hace(ahora(), q); q.obj.position.copy(p); q.obj.rotation.copy(o); }
    return r;
  }
  const sitio = () => [s.obj.position.x, s.obj.position.z];
  /** Los que están en la plaza, menos él; y dónde estará cada uno en ese segundo, con lo que hay que dejarle. */
  const ellos = () => osos.todos.filter((/** @type {any} */ q) => q !== s && q.obj.visible && q.obj.position.y < 3 && q.obj.position.x < -8);
  /** (819) Los animales que tiene pegados en ese segundo: cuáles son. */
  const alLado = (/** @type {number} */ u, /** @type {number} */ x, /** @type {number} */ z) => otros(u).flatMap((o, i) => (o.r < 2 && hypot(o.x - x, o.z - z) < 4 ? [i] : []));
  return {
    asoma, sitio,
    /** (819) Y dónde los tiene, para salir por un lado. */
    pegados: (/** @type {number} */ u, /** @type {number[]} */ [x, z]) => { const l = otros(u); return alLado(u, x, z).map((i) => [l[i].x, l[i].z, 1.5]); },
    /** Dónde lo tiene su guion en ese segundo. */
    loSuyo: (/** @type {number} */ u) => asoma([s], () => { s.hace(u, s); return sitio(); }),
    estaran: (/** @type {number} */ u) => { const l = ellos(); return asoma(l, () => l.map((/** @type {any} */ q) => { pon(q, u); return [q.obj.position.x, q.obj.position.z, 2.3]; })); },
    /** (819) Lo mismo, con nombre: quién y dónde. */
    quienes: (/** @type {number} */ u) => { const l = ellos(); return asoma(l, () => l.map((/** @type {any} */ q) => { pon(q, u); return { s: q, x: q.obj.position.x, z: q.obj.position.z }; })); },
    /** ¿Llega por ese camino, saliendo en el segundo `u0`, sin toparse con nadie? Mira dónde estará cada quien cuando él pase. A quien ya tiene al lado al salir, o al llegar, no lo cuenta por eso. */
    libre(/** @type {any} */ camino, /** @type {number} */ u0) {
      const l = ellos();
      return asoma(l, () => {
        const hay = l.map((/** @type {any} */ q) => min(2.15, ...[0, camino.dura].map((w) => { pon(q, u0 + w); const [x, z] = camino.donde(w); return hypot(q.obj.position.x - x, q.obj.position.z - z) - 0.12; })));
        const [x0, z0] = camino.donde(0), suyos = alLado(u0, x0, z0); // (819) y el perro que lo viene siguiendo se va con él
        for (let w = 0.8; w < camino.dura - 0.8; w += 0.35) {
          const [x, z] = camino.donde(w);
          if (x > -8 || z > 119) continue;
          if (l.some((/** @type {any} */ q, /** @type {number} */ i) => { pon(q, u0 + w); return hypot(q.obj.position.x - x, q.obj.position.z - z) < hay[i]; })) return false;
          if (otros(u0 + w).some((o, i) => hypot(o.x - x, o.z - z) < o.r && !suyos.includes(i))) return false;
        }
        return true;
      });
    },
  };
}
