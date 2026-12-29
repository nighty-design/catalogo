import { createHash } from 'node:crypto';
import semilla from './semilla.mjs';
import { origen } from '../../comun/stock.mjs';
const N = s => s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
export default async () => { const t0 = Date.now(), m = await origen(), h = new Map(), dob = [];
  for (const x of m.values()) { const k = createHash('sha256').update(N(x.n)).digest('hex').slice(0, 10); if (h.has(k)) dob.push([x.c, h.get(k), x.n]); else h.set(k, x.c); }
  const ok = [], no = []; for (const [id, k] of Object.entries(semilla)) h.has(k) ? ok.push(id + ':' + h.get(k)) : no.push(id);
  const s = ok.join(' '); return new Response(`${m.size} productos, ${Date.now() - t0} ms\nsha ${createHash('sha256').update(s).digest('hex').slice(0, 16)}\nok ${ok.length}\nno: ${no.join(' ')}\ndobles: ${JSON.stringify(dob)}\n${s}`); };
export const config = { path: '/api/vincular' };
