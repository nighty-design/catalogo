// Recibe el formulario de /opinar/ y guarda la opinión
import { lugar } from '../../comun/lugar.mjs';
const limpio = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max + 1);
const LINK = /https?:|www\.|\b[\w-]+\.(com|net|org|ar|ru|io|shop|link|xyz|info|top|me)\b|@\w|(\d[\s.-]?){8,}/i;
const MALAS = /\b(put[oa]s?|hij[oa]s? de puta|hdp|pelotud[oa]s?|bolud[oa]s?|forr[oa]s?|concha|mierda|garch\w*|cog[ei]\w*|pij[ao]s?|trol[oa]s?|mogolic[oa]s?|sorete?s?|porn\w*|casino|viagra)\b/i;
const no = (error, status = 400) => Response.json({ error }, { status });

export default async (req, context) => {
  let d;
  try { d = await req.json(); } catch { return no('No pudimos leer la opinión. Probá de nuevo.'); }
  if (d?.web) return Response.json({ ok: true }); // casilla trampa: solo la completan los robots
  const n = limpio(d?.n, 30), z = limpio(d?.z, 40), t = limpio(d?.t, 280);
  if (n.length < 2 || n.length > 30) return no('Escribí tu nombre (hasta 30 letras).');
  if (z.length < 2 || z.length > 40) return no('Escribí tu localidad (hasta 40 letras).');
  if (t.length < 10 || t.length > 280) return no('La opinión tiene que tener entre 10 y 280 letras.');
  if (d.ok !== true) return no('Falta marcar la casilla de abajo.');
  const todo = `${n} ${z} ${t}`;
  if (LINK.test(todo)) return no('No se pueden poner enlaces, teléfonos ni usuarios.');
  if (MALAS.test(todo.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return no('Revisá el texto: hay una palabra que no podemos publicar.');
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try { await lugar(context).setJSON(id, { t, n, z }); }
  catch (e) { console.error(e); return no('No se pudo guardar. Probá de nuevo en un rato.', 500); }
  return Response.json({ ok: true, id });
};
export const config = { path: '/api/opinar', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
