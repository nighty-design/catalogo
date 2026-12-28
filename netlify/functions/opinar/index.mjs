// Recibe el formulario de /opinar/ y guarda la opinión.
// Se publica al instante. Las que traen enlaces, teléfonos o insultos esperan en el panel.
import { lugar } from '../../comun/lugar.mjs';
const limpio = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max + 1);
const LINK = /https?:|www\.|\b[\w-]+\.(com|net|org|ru|io|shop|xyz)\b|(^|\s)@\w|\w@\w+\.\w|(\d[\s.-]?){8,}/i;
const MALAS = /\b(put[oa]s?|hij[oa]s? de puta|hdp|pelotud[oa]s?|bolud[oa]s?|forr[oa]s?|concha|mierda|garch\w*|cog[ei]\w*|pij[ao]s?|trol[oa]s?|mogolic[oa]s?|sorete?s?|porn\w*|casino|viagra)\b/i;
const no = (error, status = 400) => Response.json({ error }, { status });

export default async (req, context) => {
  let d;
  try { d = await req.json(); } catch { return no('No pudimos leer la opinión. Probá de nuevo.'); }
  if (d?.web) return Response.json({ ok: true }); // casilla trampa: solo la completan los robots
  const n = limpio(d?.n, 30).slice(0, 30), z = limpio(d?.z, 40).slice(0, 40), t = limpio(d?.t, 280).slice(0, 280);
  if (!n) return no('Escribí tu nombre.');
  if (!z) return no('Escribí tu localidad.');
  if (!t) return no('Escribí tu opinión.');
  // Nunca se rechaza por el texto: si trae un enlace, un teléfono o un insulto, espera en el panel a que el dueño decida
  const todo = `${n} ${z} ${t}`, publica = !LINK.test(todo) && !MALAS.test(todo.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try { await lugar(context, publica ? 'opiniones' : 'opiniones-privadas').setJSON(id, { t, n, z }); }
  catch (err) { console.error(err); return no('No se pudo guardar. Probá de nuevo en un rato.', 500); }
  return Response.json({ ok: true, publica });
};
export const config = { path: '/api/opinar', method: 'POST', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
