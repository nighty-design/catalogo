// Stock y precios: una vez por día se compara cada producto (su "cod" en products.js) con el listado de reposición.
// De dónde se lee y con qué margen se calcula está en Netlify, en las variables STOCK_ORIGEN y STOCK_GANANCIA: este repositorio es público.
import { lugar } from './lugar.mjs';
import lista from './lista.mjs'; // la escribe generar.js en cada publicación, a partir de products.js
const CAMPOS = 'id,name,is_in_stock,prices';
const DESDE = 88790; // los códigos más nuevos que este se avisan como productos nuevos en la primera revisión
const TOPE = 0.4;    // un cambio de precio mayor al 40% no se aplica solo: queda para confirmar en el panel
const texto = s => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const cods = p => [].concat(p.cod ?? []); // "cod":0 = no está en el listado: queda sin stock

export function precio(costo, g, ganancia = Netlify.env.get('STOCK_GANANCIA') || '') {
  const [gral, ...otras] = ganancia.split(','), propia = otras.map(x => x.split(':')).find(x => x[0] === g);
  const m = Number(propia ? propia[1] : gral);
  if (!(m > 0) || !(costo > 0)) throw new Error('Falta el margen o el costo');
  return Math.ceil((costo * (1 + m / 100) - 990) / 1000 - 1e-9) * 1000 + 990;
}
async function pedir(q) {
  const base = Netlify.env.get('STOCK_ORIGEN'); if (!base) throw new Error('Falta STOCK_ORIGEN');
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`${base}/wp-json/wc/store/v1/products?${q}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
      if (!r.ok) throw new Error('Respuesta ' + r.status);
      const d = await r.json(); if (!Array.isArray(d)) throw new Error('Respuesta rara');
      return [d, +r.headers.get('x-wp-totalpages') || 1];
    } catch (e) { if (i) throw e; }
  }
}
async function todas(extra) {
  const q = n => `per_page=100&page=${n}&_fields=${CAMPOS}${extra}`, [a, t] = await pedir(q(1));
  const r = await Promise.all(Array.from({ length: Math.min(t, 30) - 1 }, (_, i) => pedir(q(i + 2))));
  return [a, ...r.map(x => x[0])].flat();
}
// El listado normal esconde los agotados: se piden aparte
export async function origen() {
  const [hay, no] = await Promise.all([todas(''), todas('&stock_status=outofstock')]), m = new Map();
  for (const x of [...hay, ...no]) m.set(x.id, { c: x.id, n: texto(x.name), s: x.is_in_stock === true && !no.some(y => y.id === x.id), p: Number(x.prices.price) / 10 ** (x.prices.currency_minor_unit || 0) });
  return m;
}
const caja = context => lugar(context, 'stock');
export const leerEstado = async context => (await caja(context).get('estado', { type: 'json' })) || null;
const guardar = (context, e) => caja(context).setJSON('estado', e);

// Compara y devuelve el estado nuevo. No toca nada: así se puede probar aparte.
export function comparar(antes, m, l, ahora, ganancia) {
  const e = antes || { sin: [], p: {}, vistos: null, nuevos: [], cambios: [], frenados: [], total: 0 };
  if (m.size < 200 || m.size < e.total * 0.7) throw new Error(`El listado vino incompleto (${m.size})`);
  const con = l.filter(p => cods(p).length), idos = con.filter(p => cods(p).every(c => !m.has(c))).map(p => p.id);
  if (idos.length > 60 && idos.length > (e.idos || []).length + 40) throw new Error('Faltan demasiados productos en el listado');
  const eraSin = new Set(e.sin), tengo = new Set(e.tengo || []), sin = [], p2 = {}, frenados = [], cambios = [];
  for (const p of con) {
    const x = cods(p).map(c => m.get(c)).filter(Boolean), hay = x.some(y => y.s) || tengo.has(p.id);
    if (!hay) sin.push(p.id);
    if (antes && hay === eraSin.has(p.id)) cambios.push({ t: ahora, id: p.id, k: hay ? 'vuelve' : 'sin' });
    if (!antes && !hay) cambios.push({ t: ahora, id: p.id, k: 'sin' });
    const de = e.p[p.id] ?? p.p; let q = de;
    if (!p.fijo && x.length) {
      const a = precio(Math.min(...x.map(y => y.p)), p.g, ganancia);
      if (Math.abs(a / de - 1) > TOPE) frenados.push({ id: p.id, de, a }); else q = a;
      if (q !== de) cambios.push({ t: ahora, id: p.id, k: 'precio', de, a: q });
    }
    if (!p.fijo) p2[p.id] = q;
  }
  const nuestros = new Set(l.flatMap(cods)), vistos = new Set(e.vistos || [...m.keys()].filter(c => c < DESDE));
  const nuevos = [...m.values()].filter(x => !vistos.has(x.c) && !nuestros.has(x.c)).map(x => ({ c: x.c, n: x.n, s: x.s, costo: x.p, t: ahora }));
  // Los que ya se avisaron: se les actualiza el stock y el costo, y se sacan los que ya se sumaron a la web
  const previos = e.nuevos.filter(x => !nuestros.has(x.c)).map(x => { const y = m.get(x.c); return { ...x, s: !!y && y.s, costo: y ? y.p : x.costo }; });
  for (const c of m.keys()) vistos.add(c);
  return { t: ahora, error: null, tengo: [...tengo], total: m.size, sin, p: p2, idos, frenados, vistos: [...vistos], nuevos: [...nuevos, ...previos].slice(0, 300), cambios: [...cambios, ...e.cambios].slice(0, 400) };
}
export async function revisar(context) {
  const antes = await leerEstado(context), ahora = Date.now();
  try {
    const m = await origen(), e = comparar(antes, m, lista, ahora);
    const faltan = e.nuevos.filter(x => !x.f).slice(0, 50);
    if (faltan.length) try { // foto y enlace de los nuevos, para el panel
      const [d] = await pedir(`per_page=50&include=${faltan.map(x => x.c).join(',')}&_fields=id,images,permalink`), [d2] = await pedir(`per_page=50&stock_status=outofstock&include=${faltan.map(x => x.c).join(',')}&_fields=id,images,permalink`);
      for (const y of [...d, ...d2]) { const x = e.nuevos.find(z => z.c === y.id); if (x) { x.f = y.images?.[0]?.thumbnail || y.images?.[0]?.src || ''; x.u = y.permalink; } }
    } catch (err) { console.error('fotos', err); }
    await guardar(context, e); return e;
  } catch (err) {
    console.error(err);
    if (antes) await guardar(context, { ...antes, error: { t: ahora, m: String(err.message || err).slice(0, 200) } });
    throw err;
  }
}
export async function aceptar(context, id) {
  const e = await leerEstado(context), f = e && e.frenados.find(x => x.id === id); if (!f) return null;
  e.p[id] = f.a; e.frenados = e.frenados.filter(x => x !== f); e.cambios.unshift({ t: Date.now(), id, k: 'precio', de: f.de, a: f.a });
  await guardar(context, e); return e;
}
// "Lo tengo igual": se vende aunque no figure con stock
export async function tengo(context, id, si) {
  const e = await leerEstado(context); if (!e) return null;
  e.tengo = (e.tengo || []).filter(x => x !== id); e.sin = e.sin.filter(x => x !== id); if (si) e.tengo.push(id); else e.sin.push(id);
  await guardar(context, e); return e;
}
export const nombre = id => (lista.find(p => p.id === id) || {}).t || id;
export { lista };
