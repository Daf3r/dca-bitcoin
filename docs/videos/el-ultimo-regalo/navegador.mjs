// El navegador de las pruebas. En la nube viene instalado en /opt/pw-browsers; en otra máquina, el de Playwright.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
export const RAIZ = new URL('../../../', import.meta.url).pathname;
const { chromium } = createRequire(`${RAIZ}tests/`)('playwright'), YA = '/opt/pw-browsers/chromium';
export const lanza = (args = []) => chromium.launch({ args, ...(existsSync(YA) && { executablePath: YA }) });
