// «Tu cuenta» (campamento 441) guarda sus ajustes por grupos. Estos ayudantes abren el que hace falta y tocan, como lo haría una persona.

/** Deja a la vista la fila `sel` de «Tu cuenta» (ya abierta): entra en su grupo o vuelve a la portada. */
export async function verAjuste(p, sel) {
  await p.waitForSelector('#d-cuenta[open]');
  const { de, en } = await p.evaluate((s) => ({
    de: document.querySelector(s)?.closest('.dc-sec')?.dataset.de ?? null,
    en: document.getElementById('dc-inicio').hidden ? document.querySelector('#dc-lista .dc-sec:not([hidden])')?.dataset.de : null,
  }), sel);
  if (de === en) return;
  if (en) await p.click('#dc-volver');
  if (de) await p.click(`#dc-grupos [data-grupo="${de}"]`);
}
/** Toca un ajuste; `opcion` es la que se elige en los que tienen varias («claro», «grande»…). */
export async function tocarAjuste(p, sel, opcion) {
  await verAjuste(p, sel);
  await p.click(opcion === undefined ? sel : `${sel} [data-op="${opcion}"]`);
}
/** ¿Esta cuenta tiene esa fila? (Su grupo puede estar cerrado.) */
export const tieneAjuste = (p, sel) => p.evaluate((s) => document.querySelector(s)?.hidden === false, sel);
