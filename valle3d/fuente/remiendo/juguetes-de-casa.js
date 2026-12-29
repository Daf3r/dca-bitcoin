// (777) En los dos extremos del taller, el derecho y el revés de una labor
// y la lluvia dentro de una caña con tapas bordadas.
import { bastidor, lluvia } from './moldes-del-pueblo.js';
import { mecanismo, montaPiezas, PI } from './moldes-de-casa.js';
import { DURACION, instalaCaña, vaciaCaña } from './semillas-lluvia.js';
import { paso } from './util.js';

function bordado({ materia }) {
  const molde = bastidor();
  const { grupo, partes: [, aro] } = montaPiezas(molde, [molde.getObjectByName('Aro reversible · eje X')], materia);
  let cara = 0;
  const instrumento = mecanismo(grupo, 1.53, () => { cara = 1 - cara; }, (u) => {
    aro.rotation.x = (1 - cara + paso(0, 1, u)) * PI;
  }, () => cara ? 'Al revés, el camino de casa.' : 'Al derecho, el torogoz.');
  return { instrumento };
}

function semillas({ materia, suena }) {
  const molde = lluvia(), caña = molde.getObjectByName('Palo de lluvia · eje X'), contenido = vaciaCaña(caña);
  const { grupo, partes: [, tubo] } = montaPiezas(molde, [caña], materia);
  const { empieza, cuadro } = instalaCaña(tubo, contenido, suena);
  const instrumento = mecanismo(grupo, DURACION, empieza, cuadro,
    () => instrumento.ocupado ? 'Bajan las semillas por los travesaños.'
      : tubo.rotation.x > 1 ? 'Las semillas llegaron a la otra tapa.' : 'Las veinticinco semillas descansan.');
  return { instrumento };
}

export const talleres = [
  { id: 'bordado', titulo: 'El derecho y el revés', tocar: 'Voltear el aro', crea: bordado, x: 4.11, z: 96.42, y: -.021, suelo: true, giro: .16, s: .91, alto: 1.36, perfil: -.25, eleva: 2.27, largo: 4.8 },
  { id: 'lluvia', titulo: 'Semillas de lluvia', tocar: 'Voltear el tubo', crea: semillas, x: 1.62, z: 91.7, y: .062, suelo: true, giro: -.32, s: .85, alto: 1.52, perfil: .33, eleva: 2.28, largo: 5.35 },
];
