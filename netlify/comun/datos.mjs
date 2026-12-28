import { lugar } from './lugar.mjs';
import fijas from './ocultas.mjs';
// Qué opiniones están sacadas de la web: las de ocultas.mjs y las que se tocan en el panel (que mandan sobre el archivo)
export async function sacadas(context) {
  const s = new Set(fijas), mostrar = new Set(), { blobs } = await lugar(context, 'opiniones-ocultas').list();
  for (const { key } of blobs) { const [id, v] = key.split('.'); if (v === 'si') s.add(id); else { s.delete(id); mostrar.add(id); } }
  s.mostrar = mostrar; // las que se eligió publicar a mano desde el panel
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
// Todo lo que se ve en la web: las que salen solas y las que estaban en espera y se publicaron desde el panel
export async function publicadas(context, max) {
  const [fuera, a, b] = await Promise.all([sacadas(context), claves(context, 'opiniones'), claves(context, 'opiniones-privadas')]);
  const ids = [...a.filter(k => !fuera.has(k)).map(id => [id, 'opiniones']), ...b.filter(k => fuera.mostrar.has(k)).map(id => [id, 'opiniones-privadas'])].sort((x, y) => (x[0] < y[0] ? 1 : -1)).slice(0, max);
  return (await Promise.all(ids.map(([id, s]) => leer(context, s, [id])))).flat();
}
