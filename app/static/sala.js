// Campamento 89. El mando se limita a la tele del libro. El modo de visitas
// usa un documento independiente, sin acceso a las compras o a este módulo.
import { celebracionesDe, diasDelValle } from './dias-del-valle.js';
import { foto } from './foto.js';
import { LAMINAS, LUZ, lamina, valleDeFecha } from './fondos.js';
import { aniosTronco, entero, fechaCorta, hoyISO } from './lib.js';
import { postal } from './arte-postal.js';

export function paginasSala(items, dibujos) {
  const anios = aniosTronco(items,hoyISO());
  const meses = new Map();
  for (const m of items) if (m.tipo !== 'venta') meses.set(Number(m.fecha.slice(0,4)), Number(m.fecha.slice(5,7)));
  const paginas = anios.reverse().filter(a=>a.nCompras).map(a=>({
    nombre:`El valle en ${a.anio}`, anio:a.anio, mes:meses.get(a.anio),
    texto:`${entero(a.nCompras)} ${a.nCompras === 1 ? 'compra' : 'compras'} en el libro. ${entero(a.comprados)} sats de entrada.${a.nVentas ? ` Salieron ${entero(a.vendidos)} sats.` : ''}`,
  }));
  // Alternar vistas da acceso a los dos tipos de página desde la primera vuelta.
  const lista = [];
  for (let i=0; i<Math.max(paginas.length,dibujos.length); i++) {
    if (paginas[i]) lista.push(paginas[i]);
    if (dibujos[i]) lista.push(dibujos[i]);
  }
  lista.push({ escena:'fiesta' }, { escena:'lago' });
  lista.push({ nombre:LAMINAS.azul[0], kiosco:true, texto:LAMINAS.azul[1] });
  return lista;
}

// La luz y la fiesta se resuelven al pasar la página, también después de dormir la tele.
export function escenaDeSala(tipo, cielo = window.libroCielo, h = cielo.hora()) {
  const dia = cielo.dia(), franja = cielo.franja(h);
  if (tipo === 'lago') {
    const [nombre,texto] = LAMINAS[LUZ[franja]];
    return {nombre,texto,h,franja,dia,rotulo:'El valle a esta hora'};
  }
  const a = Number(dia.slice(0,4));
  const calendario = (anio) => diasDelValle(anio,cielo.pascua(anio));
  const fiestas = calendario(a), ahora = celebracionesDe(fiestas,dia)[0];
  const e = ahora ?? fiestas.find(f=>f.desde>dia) ?? calendario(a+1)[0];
  return {nombre:e.titulo,texto:e.relato,fiesta:e.id,rotulo:ahora?'Hoy en el valle':'Próxima fiesta · '+fechaCorta(e.desde)};
}

// Las cuatro luces se resuelven en la fecha de apertura. Solo se genera
// el SVG a la vista. Ninguna de estas horas se aplica al reloj de la app.
export function lucesDeSala(pagina, dia, cielo = window.libroCielo) {
  const lista = [6,12,17.7,21].map(h => escenaDeSala('lago',cielo,h));
  return {
    tipo:'lago', lista, inicio:lista.findIndex(p=>p.franja===pagina.franja),
    origen:pagina, desc:pagina.texto, svg:laminaSala(pagina),
    dibujar:i=>valleDeFecha(dia,lista[i].h,cielo,'sl-lago').html,
  };
}

export function laminaSala(pagina,quien) {
  if (pagina.franja) return valleDeFecha(pagina.dia,pagina.h,undefined,'sl-lago').html;
  if (pagina.fiesta) return foto(`fiesta-${pagina.fiesta}`,[960,600],'sl-fiesta');
  // Separar los colores de la postal de los de Historia cuando está montada detrás.
  if (pagina.anio) return postal(pagina.anio,pagina.mes,quien)
    .replaceAll('id="po-', 'id="sala-po-').replaceAll('url(#po-', 'url(#sala-po-');
  return lamina('azul',window.libroCielo.navidad(pagina.dia ?? window.libroCielo.dia()),'sl-kiosco');
}

