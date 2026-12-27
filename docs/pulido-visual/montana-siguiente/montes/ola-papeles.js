// ── Las fiestas las hace la gente del puerto. Este texto entra al final de vida.js. ──
/** Quién del puerto hace el papel de quién en cada momento: mismo sitio, mismas manos y mismo guion; solo cambia quién lo hace. Los que no están aquí son los de siempre. */
export const PAPELES = {
  cena: { globero: 'timonel', maestra: 'velera', pescador: 'hoyero', cartero: 'gaviera', osezno: 'grumete' },
  finde: { panadera: 'caldera', maestra: 'trineera', globero: 'calafate', cartero: 'boyera', pescador: 'timonel', osezno: 'grumete' },
  silencio: { panadera: 'velera', cartero: 'timonel', maestra: 'gaviera' },
  pascua: { panadera: 'hielera', globero: 'timonel', maestra: 'velera', cartero: 'trineera', osezno: 'grumete' },
  baile: { cartero: 'timonel', maestra: 'velera', pescador: 'hoyero', panadera: 'trineera', osezno: 'grumete' },
  farolitos: { panadera: 'boyera', cartero: 'calafate', maestra: 'gaviera', abuela: 'caldera', osezno: 'grumete' },
  calabiuza: { globero: 'timonel', cartero: 'hoyero', maestra: 'velera', panadera: 'caldera', osezno: 'grumete' },
  meta: { panadera: 'caldera', globero: 'timonel', cartero: 'gaviera', pescador: 'calafate', maestra: 'boyera', osezno: 'grumete' },
  boda: { globero: 'timonel', cartero: 'calafate', maestra: 'velera', panadera: 'hielera', osezno: 'grumete' },
  cruz: { cartero: 'hoyero', globero: 'trineera', panadera: 'caldera', maestra: 'gaviera', osezno: 'grumete' },
  cumple: { cartero: 'timonel', maestra: 'velera', globero: 'calafate', panadera: 'caldera', osezno: 'grumete' },
  mercado: { panadera: 'hielera', maestra: 'trineera', cartero: 'hoyero', globero: 'boyera', osezno: 'grumete' },
  fogata: { panadera: 'caldera', maestra: 'velera', cartero: 'timonel', osezno: 'grumete' },
  funcion: { panadera: 'trineera', abuela: 'timonel', cartero: 'gaviera', maestra: 'boyera' },
  cine: { panadera: 'caldera', abuela: 'timonel', cartero: 'hoyero', maestra: 'velera', globero: 'gaviera' },
};
const TALLA_P = { timonel: 3.5, gaviera: 3.35, hoyero: 3.4, trineera: 3.35, velera: 3.35, calafate: 3.45, boyera: 3.35, hielera: 3.45, caldera: 3.35 }, CUERPOS_DE = new WeakMap(), DEL_CUERPO = ['anima', 'viste', 'guarda', 'suelta', 'da', 'cambia', 'suelto', 'huesos', 'alto'];
/** Reparte los papeles de un momento. El puesto (`s`) es el mismo; se le cambia el cuerpo, que se cose la primera vez que hace falta. */
export function papelesDe(gente, momento) {
  if (!CUERPOS_DE.has(gente)) CUERPOS_DE.set(gente, new Map()); // de cada valle: si se arma otro, nadie llega con lo que tenía en la mano
  const T_ = PAPELES[momento] ?? {}, CUERPOS_P = CUERPOS_DE.get(gente);
  gente.todos.forEach((s, i) => {
    const quien = T_[s.quien], va = quien ? quien + (momento === 'pascua' ? '' : '~libre') : s.quien, era = s.cuerpo ?? s.quien;
    if (va === era) return;
    const k0 = `${s.quien} ${era}`;
    if (!CUERPOS_P.has(k0)) CUERPOS_P.set(k0, Object.fromEntries(DEL_CUERPO.map((k) => [k, s[k]])));
    CUERPOS_P.get(k0).hijos = [...s.obj.children];
    let n = CUERPOS_P.get(`${s.quien} ${va}`);
    if (!n) { const o = oso(va, { alto: TALLA_P[quien] ?? s.alto, fase: i * 1.37 + 0.4 }); n = { ...Object.fromEntries(DEL_CUERPO.map((k) => [k, o[k]])), hijos: [...o.obj.children] }; CUERPOS_P.set(`${s.quien} ${va}`, n); }
    const alto = quien && !TALLA_P[quien] || s.alto < 3 ? s.alto : n.alto; // los pequeños, de la talla que tienen ese día
    s.obj.remove(...s.obj.children); s.obj.add(...n.hijos); Object.assign(s, n, { alto, cuerpo: va }); delete s.hijos;
    if (va.endsWith('~libre')) s.guarda = s.suelta = () => n.suelta(0); // con las manos en la fiesta, lo de su oficio se queda en casa
    s.obj.scale.setScalar(alto / 100);
  });
}
