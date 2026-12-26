// (651, 660) Las mallas de un mundo esculpido, que pesan como una foto y viajan aparte: se bajan antes de armarlo. Si no llegan, montar falla y la app se queda con lo que tenía: nunca
// un valle sin su montaña. En las herramientas y en las pruebas, mundos.mjs pone en lugar de este archivo uno que ya las trae.
let l = null;
export async function trae(mundo) {
  if (l) return;
  const de = new URL(`./${mundo}.bin`, import.meta.url), r = await fetch(`${de.href.split('?')[0]}${new URL(import.meta.url).search}`);
  if (!r.ok) throw new Error(`${mundo}.bin: ${r.status}`);
  l = await r.arrayBuffer();
}
export const mallas = () => l;
