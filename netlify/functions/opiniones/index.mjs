// Devuelve las últimas opiniones para la portada
import { lugar } from '../../comun/lugar.mjs';
import ocultas from '../../comun/ocultas.mjs';
export default async (req, context) => {
  try {
    const s = lugar(context), { blobs } = await s.list();
    const ids = blobs.map(b => b.key).filter(k => !ocultas.includes(k)).sort().reverse().slice(0, 40);
    const l = (await Promise.all(ids.map(async id => { const o = await s.get(id, { type: 'json' }); return o && { id, t: o.t, n: o.n, z: o.z }; }))).filter(Boolean);
    return Response.json(l, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, s-maxage=30' } });
  } catch (e) { console.error(e); return Response.json([], { status: 500 }); }
};
export const config = { path: '/api/opiniones', method: 'GET' };
