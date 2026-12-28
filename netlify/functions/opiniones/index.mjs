// Devuelve las últimas opiniones publicadas: para la portada y, en /api/opiniones.csv, para la planilla de Drive
import { sacadas, leer, claves, fecha } from '../../comun/datos.mjs';
const celda = v => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
export default async (req, context) => {
  const csv = new URL(req.url).pathname.endsWith('.csv');
  const h = { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, s-maxage=15' };
  try {
    const fuera = await sacadas(context), ids = (await claves(context, 'opiniones')).filter(k => !fuera.has(k));
    const l = await leer(context, 'opiniones', ids.slice(0, csv ? 500 : 40));
    if (!csv) return Response.json(l.map(({ id, t, n, z }) => ({ id, t, n, z })), { headers: h });
    const f = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const filas = l.map(o => [f.format(fecha(o.id)).replace(',', ''), o.n, o.z, o.t].map(celda).join(','));
    return new Response(['Fecha,Nombre,Localidad,Opinión', ...filas].join('\n'), { headers: { ...h, 'Content-Type': 'text/csv; charset=utf-8' } });
  } catch (e) { console.error(e); return csv ? new Response('', { status: 500 }) : Response.json([], { status: 500 }); }
};
export const config = { path: ['/api/opiniones', '/api/opiniones.csv'], method: 'GET' };
