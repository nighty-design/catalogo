// Panel privado de /opinar/panel/: todas las opiniones, y sacarlas o volver a mostrarlas.
// Acá solo está la huella de la clave (SHA-256): con esto no se puede averiguar la clave.
import { createHash, timingSafeEqual } from 'node:crypto';
import { sacadas, marcar, leer, claves, fecha } from '../../comun/datos.mjs';
const HUELLA = Buffer.from('df3ba4426f159cbc07db576505a8c528e41f02d07c2b861b8dfd97c1bdb7733b', 'hex');
const pasa = k => timingSafeEqual(createHash('sha256').update(k || '').digest(), HUELLA);
const j = (d, status = 200) => Response.json(d, { status, headers: { 'Cache-Control': 'private, no-store' } });

export default async (req, context) => {
  if (!pasa(req.headers.get('x-clave'))) return j({ error: 'clave' }, 401);
  try {
    if (req.method === 'POST') {
      const d = await req.json().catch(() => null);
      if (!d || !/^[a-z0-9]{10,16}$/.test(d.id) || typeof d.sacar !== 'boolean') return j({ error: 'datos' }, 400);
      const [a, b] = await Promise.all([claves(context, 'opiniones'), claves(context, 'opiniones-privadas')]);
      if (!a.includes(d.id) && !b.includes(d.id)) return j({ error: 'no existe' }, 404);
      await marcar(context, d.id, d.sacar);
      return j({ ok: true });
    }
    const [fuera, a, b] = await Promise.all([sacadas(context), claves(context, 'opiniones'), claves(context, 'opiniones-privadas')]);
    const [pub, priv] = await Promise.all([leer(context, 'opiniones', a.slice(0, 1000)), leer(context, 'opiniones-privadas', b.slice(0, 1000))]);
    const l = [...pub.map(o => ({ ...o, privada: false })), ...priv.map(o => ({ ...o, privada: true }))]
      .map(({ id, t, n, z, e, privada }) => ({ id, t, n, z, e: e || null, privada: privada && !fuera.mostrar.has(id), sacada: fuera.has(id), f: fecha(id) })).sort((x, y) => y.f - x.f);
    return j(l);
  } catch (e) { console.error(e); return j({ error: 'servidor' }, 500); }
};
export const config = { path: '/api/panel', method: ['GET', 'POST'], rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
