// Panel privado de /opinar/panel/stock/: ver novedades, revisar en el momento y confirmar precios frenados.
import { pasa } from '../../comun/clave.mjs';
import { leerEstado, revisar, aceptar, tengo, lista, precio } from '../../comun/stock.mjs';
const j = (d, status = 200) => Response.json(d, { status, headers: { 'Cache-Control': 'private, no-store' } });
const ver = e => {
  if (!e) return { t: null };
  const P = new Map(lista.map(p => [p.id, p])), ok = x => P.has(x.id ?? x) && !P.get(x.id ?? x).off, con = x => ({ ...x, n: P.get(x.id).t, img: P.get(x.id).img });
  return { t: e.t, error: e.error, total: lista.filter(p => !p.off).length, sinCod: lista.filter(p => !p.off && p.cod == null).map(p => ({ id: p.id, n: p.t, img: p.img })),
    sin: e.sin.filter(ok).map(id => con({ id, ido: e.idos.includes(id) })), ocultos: lista.filter(p => p.off && p.cod && !e.sin.includes(p.id)).map(p => ({ id: p.id, n: p.t, img: p.img })),
    tengo: (e.tengo || []).filter(ok).map(id => con({ id })), frenados: e.frenados.filter(ok).map(con), cambios: e.cambios.filter(ok).slice(0, 150).map(con),
    nuevos: e.nuevos.map(x => ({ c: x.c, n: x.n, s: x.s, t: x.t, f: x.f, u: x.u, costo: x.costo, venta: precio(x.costo, /termo/i.test(x.n) && !/portatermo/i.test(x.n) ? 'ter' : '') })) };
};
export default async (req, context) => {
  if (!pasa(req)) return j({ error: 'clave' }, 401);
  try {
    if (req.method === 'GET') return j(ver(await leerEstado(context)));
    const d = await req.json().catch(() => null) || {};
    if (d.que === 'revisar') return j(ver(await revisar(context)));
    if (d.que === 'aceptar' && P(d.id)) { const e = await aceptar(context, d.id); return e ? j(ver(e)) : j({ error: 'no existe' }, 404); }
    if (d.que === 'tengo' && P(d.id) && typeof d.si === 'boolean') { const e = await tengo(context, d.id, d.si); return e ? j(ver(e)) : j({ error: 'no existe' }, 404); }
    return j({ error: 'datos' }, 400);
  } catch (e) { console.error(e); return j({ error: String(e.message || 'servidor') }, 500); }
};
const P = id => typeof id === 'string' && lista.some(p => p.id === id);
export const config = { path: '/api/panel-stock', method: ['GET', 'POST'], rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
