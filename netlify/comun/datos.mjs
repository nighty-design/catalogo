import { lugar } from './lugar.mjs';
import fijas from './ocultas.mjs';
// Qué opiniones están sacadas de la web: las de ocultas.mjs y las que se tocan en el panel (que mandan sobre el archivo)
export async function sacadas(context) {
  const s = new Set(fijas), { blobs } = await lugar(context, 'opiniones-ocultas').list();
  for (const { key } of blobs) { const [id, v] = key.split('.'); v === 'si' ? s.add(id) : s.delete(id); }
  return s;
}
export async function marcar(context, id, sacar) {
  const s = lugar(context, 'opiniones-ocultas');
  await s.set(`${id}.${sacar ? 'si' : 'no'}`, '1');
  await s.delete(`${id}.${sacar ? 'no' : 'si'}`);
}
export async function leer(context, nombre, ids) {
  const s = lugar(context, nombre);
  return (await Promise.all(ids.map(async id => { const o = await s.get(id, { type: 'json' }); return o && { id, ...o }; }))).filter(Boolean);
}
export const claves = async (context, nombre) => (await lugar(context, nombre).list()).blobs.map(b => b.key).sort().reverse();
export const fecha = id => parseInt(id.slice(0, -4), 36); // el código empieza con la fecha
