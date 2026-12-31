// (844) Puppy y el más chico, los de siempre, y además se puede preguntar dónde van a estar: en la tortuga el farolero les cede el paso (`CEDE_EL_PASO`, mundo.js; `iran`, tres.js).
import { compania as deSiempre } from '../compania.js';
import { JUNTOS } from './con-ellos.js';
import { deNoche } from './peluche-noche.js';
import { donde } from './peque-dia.js';
import { dentroDe } from './tres-lugares.js';

export function compania(op1) {
  const c = deSiempre(op1), { mueve } = c, [puppy, chico] = c.todos; let plan = null;
  return Object.assign(c, {
    mueve(t, op) { plan = op.plan ?? plan; mueve(t, op); },
    /** Dónde estarán en el segundo `s` del día: [x, z, cuánto miden]. */
    iran(s) {
      const hoy = JUNTOS.hoy; if (!plan || !hoy) return [];
      return [[puppy, deNoche(plan, s, hoy.desde) ?? hoy.puppy?.(s)], [chico, donde(hoy, plan, s, dentroDe)]].flatMap(([o, d]) => (d?.p?.[1] < 4 ? [[d.p[0], d.p[2], o.alto]] : []));
    },
  });
}
