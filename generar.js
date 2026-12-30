// Arma una página por categoría (/box/, /termos/…) y una por producto (/producto/ID/) a partir de index.html y products.js.
// Netlify lo ejecuta solo en cada publicación: no hay que editar esas carpetas a mano.
const fs = require('fs');
const ficha = require('./ficha.js');
const URL_BASE = 'https://mateikogh.netlify.app/';
const html = fs.readFileSync('index.html', 'utf8');
const TODOS = new Function(fs.readFileSync('products.js', 'utf8') + ';return P')();
const P = TODOS.filter(p => !p.off);
// Al publicar, las páginas ya salen con el stock y los precios de la última revisión (después se actualizan solas con /api/stock.js)
const alDia = async () => {
  if (process.env.NETLIFY) try {
    const r = await fetch(URL_BASE + 'api/stock.js?t=' + Date.now(), { signal: AbortSignal.timeout(10000) }), w = {};
    if (r.ok) new Function('window', await r.text())(w);
    if (w.MKS) for (const p of P) { if (w.MKS.p[p.id] && !p.fijo) p.p = w.MKS.p[p.id]; if (w.MKS.s.includes(p.id)) p.sin = 1; }
    console.log('stock y precios:', w.MKS ? 'al día' : 'sin datos, van los de products.js');
  } catch (e) { console.log('stock y precios: no se pudo leer, van los de products.js', e.message); }
  if (process.env.NETLIFY) fs.writeFileSync('products.js', 'const P=[\n' + TODOS.map(({ sin, ...p }) => JSON.stringify(p)).join(',\n') + '\n];\n');
  fs.writeFileSync('netlify/comun/lista.mjs', '// Generado por generar.js: no editar\nexport default ' + JSON.stringify(TODOS.map(({ id, t, p, cod, fijo, off, g, gp, img }) => ({ id, t, p, cod, fijo, off, g: gp || g[0], img }))) + ';\n');
};
// Si se cambió una foto y no se rehízo su miniatura, se descarta la vieja: la página usa la foto grande
if (fs.existsSync('img/m/lista.json')) for (const [m, [f, sha]] of Object.entries(JSON.parse(fs.readFileSync('img/m/lista.json', 'utf8')))) {
  const vale = fs.existsSync(f) && require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex') === sha;
  if (!vale && fs.existsSync('img/m/' + m)) { fs.unlinkSync('img/m/' + m); console.log('miniatura vieja, corré miniaturas.py:', f); }
}
const PAGS = [
  ['mates', 'mates', 'Mates imperiales, torpedos y camioneros', 'Mates de algarrobo, calabaza, cuero y acero. Los que quieras, con grabado láser.'],
  ['combos', 'com', 'Combos y sets materos completos', 'Mate, bombilla, canasta, yerbero y termo en un solo pedido, a mejor precio que por separado.'],
  ['box', 'box', 'Box de regalo con mate y bombilla', 'Caja de presentación, mate y bombilla, para regalar en cumpleaños, fiestas o a tu equipo de trabajo.'],
  ['termos', 'ter', 'Termos con diseño y para grabar', 'Termos media manija, bala y System, lisos o con diseños de fútbol y Argentina.'],
  ['bombillas', 'bom', 'Bombillas de acero, bronce y alpaca', 'Bombillas y bombillones de pico curvo, recto o de loro.'],
  ['canastas', 'can', 'Canastas materas y portatermos', 'Canastas de cuero y cuerina, portamates y portatermos para llevar todo tu equipo.'],
  ['vasos', 'vas', 'Vasos y ferneteros grabados', 'Ferneteros, vasos cerveceros y chops, lisos o con diseño.'],
  ['yerberos', 'yer', 'Yerberos y azucareros', 'Latas, chaulatas y juegos de yerbero y azucarero.'],
];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function cambiar(s, a, b) {
  const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a.source, 'g')) || []).length;
  if (n !== 1) throw new Error(`Esperaba 1 vez y encontré ${n}: ${a}`);
  return s.replace(a, () => b);
}
alDia().then(() => {
for (const [ruta, cat, h1, texto] of PAGS) {
  const lista = P.filter(p => p.g.includes(cat));
  if (!lista.length) throw new Error('Categoría sin productos: ' + cat);
  const url = URL_BASE + ruta + '/', titulo = `${h1} · Mateiko`;
  const desc = `${texto} Retiro en Villa Luro, Floresta y Ramos Mejía. Envíos a todo el país.`;
  let s = html;
  // Se saca la portada: arriba va el grabado y debajo el catálogo
  const a = s.indexOf('<!--HERO-->'), g = s.indexOf('<!--GRABADO-->'), c = s.indexOf('<!--CATALOGO-->'), f = s.indexOf('<!--/CATALOGO-->');
  if (!(a > 0 && g > a && c > g && f > c)) throw new Error('Faltan las marcas de sección en index.html');
  const estilosGrabado = s.slice(s.lastIndexOf('<style>', g), g);
  s = s.slice(0, a) + estilosGrabado + s.slice(g, c) + s.slice(c, f) + s.slice(f);
  s = cambiar(s, '<html lang="es">', `<html lang="es" data-root="../" data-cat="${cat}">`);
  s = cambiar(s, /<title>[^<]*<\/title>/, `<title>${esc(titulo)}</title>`);
  s = cambiar(s, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  s = cambiar(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  s = cambiar(s, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(titulo)}">`);
  s = cambiar(s, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  s = cambiar(s, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  s = cambiar(s, /<h2 id="catTitle">[^<]*<\/h2>/, `<h1 id="catTitle">${esc(h1)}</h1>`);
  s = cambiar(s, /<p class="sub" id="catSub">[^<]*<\/p>/, `<p class="sub" id="catSub">${esc(texto)}</p>`);
  s = cambiar(s, '<div class="grid" id="grid"></div>', '<div class="grid" id="grid">' + lista.map(p => ficha.tarjeta(p, '../')).join('') + '</div>');
  s = s.replace(/(src|srcset|href)="(img\/|products\.js|envios\.js|opiniones\.js|(?:mates|combos|box|termos|bombillas|canastas|vasos|yerberos)\/")/g, '$1="../$2');
  s = cambiar(s, '<img src="../img/logo-chico.webp" width="39"', '<a href="../" aria-label="Ir al inicio"><img src="../img/logo-chico.webp" width="39"');
  s = cambiar(s, 'alt="Logo Mateiko">', 'alt="Logo Mateiko"></a>');
  fs.mkdirSync(ruta, { recursive: true });
  fs.writeFileSync(ruta + '/index.html', s);
  console.log(ruta, lista.length);
}
// ---------- Una página por producto ----------
// La cabecera, el pie, los estilos y el pedido salen de index.html, así se editan en un solo lugar
const entre = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('No encontré en index.html: ' + a); return html.slice(i, j + b.length); };
const raiz = s => s.replace(/(src|href)="(?!https?:|#|\/)/g, '$1="../../').replace(/href="#(grabados|productos|taller|envios)"/g, 'href="../../#$1"');
const estilos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).filter(c => !/^\s*(\.taller|\.cats|\[hidden\])/.test(c));
fs.writeFileSync('tienda.css', '/* Generado por generar.js: no editar */\n[hidden]{display:none!important}\n' + estilos.join('\n'));
const partes = [...html.matchAll(/\/\*<tienda>\*\/([\s\S]*?)\/\*<\/tienda>\*\//g)].map(m => m[1]);
if (partes.length !== 4) throw new Error('Esperaba 4 partes <tienda> en index.html y encontré ' + partes.length);
fs.writeFileSync('tienda.js', '/* Generado por generar.js: no editar */\n{\n' + partes.join('\n') + '\nconst GIMG={};\n' + fs.readFileSync('producto.js', 'utf8') + '}\n');
let cabecera = raiz(entre('<header class="top">', '</header>')).replace(/<img src="[^"]*logo-chico[^>]*>/, m => `<a href="../../" aria-label="Ir al inicio">${m}</a>`).replace('href="../../#info"', 'href="#info"');
cabecera += '\n' + entre('<p class="aviso"', '</p>');
const pie = raiz(entre('<footer>', '</aside>')), fuentes = entre('<link rel="preconnect"', 'Rubik:wght@400;500;700;800&display=swap">');
fs.rmSync('producto', { recursive: true, force: true });
for (const p of P) {
  fs.mkdirSync('producto/' + p.id, { recursive: true });
  fs.writeFileSync(`producto/${p.id}/index.html`, ficha.pagina(p, P, { base: URL_BASE, cabecera, pie, fuentes }));
}
console.log('productos', P.length);
const hoy = new Date().toISOString().slice(0, 10);
fs.writeFileSync('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ['', ...PAGS.map(p => p[0] + '/'), ...P.map(p => `producto/${p.id}/`)].map(u => `<url><loc>${URL_BASE}${u}</loc><lastmod>${hoy}</lastmod></url>`).join('') + '</urlset>\n');
}).catch(e => { console.error(e); process.exit(1); });
