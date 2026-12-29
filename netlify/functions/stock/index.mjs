// /api/stock.js: lo que la web necesita para mostrar precios y "Sin stock". /api/novedades: resumen para el aviso diario.
import { leerEstado, nombre, lista, precio } from '../../comun/stock.mjs';
const js = (s, max) => new Response(s, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': max } });
export default async (req, context) => {
  const nov = new URL(req.url).pathname.endsWith('novedades');
  try {
    const e = await leerEstado(context);
    if (!nov) {
      if (!e) return js('window.MKS=null;', 'public, s-maxage=60');
      const vis = lista.filter(p => !p.off), p = {}; // solo lo que cambia respecto de products.js
      for (const x of vis) if (!x.fijo && e.p[x.id] && e.p[x.id] !== x.p) p[x.id] = e.p[x.id];
      return js(`window.MKS=${JSON.stringify({ t: e.t, s: vis.filter(x => e.sin.includes(x.id)).map(x => x.id), p })};`, 'public, durable, s-maxage=120, stale-while-revalidate=86400');
    }
    const hs = x => Math.round((Date.now() - x) / 36e4) / 10, dia = 24 * 36e5, off = new Set(lista.filter(p => p.off).map(p => p.id));
    if (!e) return Response.json({ estado: 'todavía no se hizo ninguna revisión' }, { headers: { 'Cache-Control': 'no-store' } });
    const c = e.cambios.filter(x => Date.now() - x.t < dia && !off.has(x.id));
    return Response.json({
      ultimaRevisionHaceHoras: hs(e.t), problema: e.error ? e.error.m : null,
      productosNuevosUltimas24h: e.nuevos.filter(x => Date.now() - x.t < dia).map(x => ({ nombre: x.n, hayStock: x.s, precioDeVentaSugerido: precio(x.costo, /termo/i.test(x.n) && !/portatermo/i.test(x.n) ? 'ter' : '') })),
      seQuedaronSinStock: c.filter(x => x.k === 'sin').map(x => nombre(x.id)), volvieronATenerStock: c.filter(x => x.k === 'vuelve').map(x => nombre(x.id)),
      cambiosDePrecio: c.filter(x => x.k === 'precio').map(x => ({ producto: nombre(x.id), antes: x.de, ahora: x.a })),
      preciosParaConfirmar: e.frenados.filter(x => !off.has(x.id)).map(x => ({ producto: nombre(x.id), actual: x.de, sugerido: x.a })),
    }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  } catch (err) { console.error(err); return nov ? Response.json({ problema: 'servidor' }, { status: 500 }) : js('window.MKS=null;', 'no-store'); }
};
export const config = { path: ['/api/stock.js', '/api/novedades'], method: 'GET' };
