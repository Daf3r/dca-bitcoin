// Calcula con lib.js lo que el servidor debe cuadrar: saldo, invertido neto y dónde están los sats (wallet y exchange).
// Las compras con destino billetera cuentan en la wallet como un traslado virtual (`trasladosEfectivos`), igual que en el servidor;
// desde la migración 23, también las ventas desde una wallet (restan de ella) y cada una en su `wallet_id`.
// Entrada (stdin): [{ compras: [...], traslados: [...] }]   Salida: [{ sats, inv, wallet, exchange }]
// (70) También los movimientos entre wallets (con su comisión): `netos` es lo de cada wallet (`walletNetoDe`), para compararlo con
// `server.saldos_wallets` wallet por wallet.
import { resumen, trasladosEfectivos, ubicacionSats, walletNetoDe } from '../app/static/lib.js';

const entrada = JSON.parse(await new Promise((res) => { let s = ''; process.stdin.on('data', (d) => (s += d)).on('end', () => res(s)); }));
const salida = entrada.map(({ compras, traslados, wallets = [] }) => {
  const R = resumen(compras, null, '2026-11-06');
  const efectivos = trasladosEfectivos(traslados, compras);
  const u = ubicacionSats(efectivos, R.sats);
  const netos = Object.fromEntries([0, ...wallets].map((id) => [id, walletNetoDe(efectivos, id)]));
  return { sats: R.sats, inv: R.inv, wallet: u.wallet, exchange: u.exchange, netos };
});
process.stdout.write(JSON.stringify(salida));
