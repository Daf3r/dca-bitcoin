// 233 · El reparto de la vista a pie de calle; a cada uno lo pone `arte-paseo.js`, con su foto. El reloj y las costumbres
// se leen del valle. La clave solo cambia si entra alguien distinto.
export function oficioDeCalle(calle, turno, hora, lluvia, fase = '') {
  if (['duerme','ss-silencio','d-vacio','d-velitas'].includes(turno)) return '';
  if (lluvia) return calle === 1 && hora >= 6 && hora < 20 ? 'comal' : '';
  if (calle === 0) {
    if (fase && fase !== 'mercado' && (fase !== 'reyes' || hora >= 6)) return fase;
    if (turno === 'desfile') return 'banda';
    if (['ag-plaza','ag-elotes','n1-plaza','n1-pinata'].includes(turno)) return 'musica';
    if (['misa','ag-misa','d-flores'].includes(turno)) return 'ramo';
    if (hora < 6 || hora >= 20) return '';
    if (hora < 12) return 'flores';
    if (hora < 15) return 'pintor';
    return hora < 18 ? 'pompas' : 'musica';
  }
  if (calle === 1) {
    if (hora < 6 || hora >= 20) return '';
    return hora >= 11.5 || turno === 'tortillas' ? 'comal' : 'fruta';
  }
  if (calle === 2) {
    if (turno === 'tp-cuentos') return 'cuentos';
    if (hora < 7 || hora >= 18) return '';
    return turno === 'desfile' ? 'banda' : hora < 13 && !['mananaLibre','mercado','misa'].includes(turno) ? 'maestra' : 'cuentos';
  }
  return hora < 7 || hora >= 18 ? '' : hora < 13 ? 'correo' : 'riego';
}

const relatos = {
  flores:'La florista prepara un ramo.',
  ramo:'La florista lleva un ramo al atrio.',
  pintor:'Un pintor retrata el volcán.',
  pompas:'Un osezno sopla burbujas junto al agua.',
  banda:'Redobla el tambor de la banda.',
  musica:'Un guitarrista toca en la plaza.',
  fruta:'La vendedora acomoda los mangos de la tienda.',
  comal:'La pupusera le da vuelta a la masa sobre el comal.',
  maestra:'La maestra ayuda al pequeño a leer bajo el molino.',
  cuentos:'La abuela comparte un cuento en el patio.',
  correo:'El cartero recoge la carta del buzón.',
  riego:'La jardinera riega las plantas junto al buzón.',
};
export const relatoDeOficio = (oficio) => relatos[oficio] || '';
