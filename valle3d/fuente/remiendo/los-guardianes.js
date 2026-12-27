// La entrada del archivo de los guardianes. El valle lo pide siempre, a cualquier hora, y los diez solo cuando tocan: por eso van aparte.
import { costuras } from './costuras.js';
import { vistenGuardianes } from './guardianes-gente.js';
export { guardianes } from './guardianes.js';
export const visten = (c) => vistenGuardianes({ ...c, ...costuras(c) });
