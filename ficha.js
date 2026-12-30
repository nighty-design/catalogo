// Textos y plantilla de la página de cada producto (/producto/ID/). La usa generar.js.
// La descripción se arma sola con los datos del producto. Para escribir una a mano,
// agregale "dl":"Tu texto" en products.js (con \n\n entre párrafos).
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const RUTA = { mates: 'mates', com: 'combos', box: 'box', ter: 'termos', bom: 'bombillas', can: 'canastas', vas: 'vasos', yer: 'yerberos' };
const NOMBRE = { mates: 'Mates', com: 'Combos', box: 'Box de regalo', ter: 'Termos', bom: 'Bombillas', can: 'Canastas', vas: 'Vasos y ferneteros', yer: 'Yerberos' };
const fs = require('fs');
// Foto chica, si existe y corresponde a la foto actual; si no, la grande
const mini = f => { const m = f.replace(/img\/([^/]+)\.\w+$/, 'img/m/$1.webp'); return fs.existsSync(m) ? m : f; };
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
const may = s => s.charAt(0).toUpperCase() + s.slice(1);
const todo = p => [p.t, p.d, ...(p.inc || [])].join(' · ');
const natural = p => (p.g.includes('mates') || p.g[0] === 'com') && /calabaza|algarrobo/i.test(todo(p)) && !/laquead|recubiert|brillos|barnizad|térmico|interior (de )?acero/i.test(todo(p));
const esQuencher = p => /quencher/i.test(p.t);

function parrafos(p) {
  if (p.dl) return p.dl.split(/\n\n+/);
  const c = p.g[0], s = p.g[1], x = todo(p), a = [], b = [];
  const si = (re, t) => { if (re.test(x)) b.push(t); };
  if (c === 'mates') {
    if (esQuencher(p)) a.push('Un vaso grande para llevar encima todo el día, con bombilla incluida.');
    else if (s === 'imp') a.push('El imperial es el clásico argentino, con su virola ancha de metal en la boca.');
    else if (s === 'tor') a.push('El torpedo tiene forma redondeada y compacta, con gran capacidad.');
    else if (s === 'cam') a.push('El camionero tiene boca ancha y base firme, para cebar cómodo.');
    else if (s === 'cri') a.push('Es de estilo criollo, bien tradicional.');
    else if (s === 'tmc') a.push('Al ser térmico no hace falta curarlo: lo enjuagás y ya está listo para la próxima ronda.');
    if (s !== 'tmc') {
      si(/calabaza/i, 'La calabaza es natural, así que cada mate tiene su propia forma y puede variar un poco respecto de la foto.');
      si(/algarrobo/i, 'El algarrobo es una madera dura y cada pieza tiene su propia veta, así que el tuyo puede variar un poco respecto de la foto.');
    }
    si(/ideal para grabar/i, 'Es una linda base para sumarle un nombre, una frase o tu logo.');
  } else if (c === 'com') {
    a.push(p.g.includes('box') ? 'Viene listo para regalar: el mate y la bombilla van adentro de su caja de presentación.' : 'Es el equipo ya armado: lo recibís todo junto y te sale menos que comprando cada cosa por separado.');
    si(/calabaza/i, 'La calabaza es natural, así que cada mate puede variar un poco respecto de la foto.');
    si(/algarrobo/i, 'El algarrobo tiene su propia veta, así que el tuyo puede variar un poco respecto de la foto.');
  } else if (c === 'box') {
    a.push('Viene listo para regalar: el mate y la bombilla van adentro de su caja de presentación.');
    if (!/empresarial/i.test(p.t)) a.push('¿Buscás otro diseño o lo querés con un nombre? Escribinos y lo vemos.');
  } else if (c === 'ter') {
    si(/media manija/i, 'La media manija te deja agarrarlo firme para cebar con una mano.');
    si(/bala/i, 'El formato bala es angosto y fácil de llevar en la mochila o la canasta.');
    si(/pico cebador/i, 'El pico cebador ayuda a servir con un chorro parejo.');
    si(/360/, 'El grabado da toda la vuelta al termo.');
    si(/autocebante/i, 'Es un 2 en 1 práctico para el trabajo, la facu o el viaje.');
    if (!b.length) b.push('Para tener el agua a punto en casa, en el trabajo o de viaje.');
  } else if (c === 'bom') {
    if (!/\bmini\b/i.test(x)) si(/bombillón/i, 'El bombillón es más grueso que una bombilla común y se luce en mates de boca ancha.');
    si(/bocha/i, 'La bocha adorna el caño y le da un toque artesanal.');
    si(/pico (de )?loro/i, 'El pico de loro es bien curvo y queda cómodo para tomar.');
    si(/pico curvo/i, 'El pico curvo queda cómodo para tomar.');
    si(/recto/i, 'El pico recto es el de línea más clásica.');
    si(/removible/i, 'El filtro se desenrosca, así la podés limpiar a fondo.');
    si(/\bmini\b|\bcorta\b/i, 'Por su tamaño, va mejor con mates chicos o medianos.');
    if (/alpaca/i.test(x) && /cincelad|labrad/i.test(x)) b.push('El cincelado le da relieve y brillo al caño.');
  } else if (c === 'can') {
    if (/portamate/i.test(p.t)) a.push('Protege tu mate en la mochila o en el viaje.');
    else if (/portatermo/i.test(p.t)) a.push('Para llevar el termo protegido y a mano.');
    else if (/media canasta/i.test(p.t)) a.push('La media canasta es una opción más compacta para llevar lo justo y necesario a la plaza, al trabajo o de viaje.');
    else a.push('Para llevar todo tu equipo de mate junto a la plaza, al trabajo o de viaje.');
    si(/división/i, 'La división interna ayuda a que cada cosa quede en su lugar.');
    si(/mango rígido/i, 'El mango rígido la hace cómoda de agarrar aunque vaya cargada.');
  } else if (c === 'vas') {
    si(/fernetero/i, 'Para el fernet, un trago o lo que pida la juntada.');
    si(/fernetero.*1 L/i, 'Con 1 litro de capacidad, es para compartir.');
    si(/cervecero/i, 'Para disfrutar la cerveza en cada juntada.');
    si(/360/, 'El grabado da toda la vuelta al vaso.');
  } else if (c === 'yer') {
    if (/azucarero/i.test(x)) a.push('Son dos piezas a tono, una para la yerba y otra para el azúcar.');
    else a.push('Para tener la yerba guardada y siempre a mano.');
  }
  if (/empresarial/i.test(p.t)) b.push('Mandanos tu logo por WhatsApp y te pasamos el diseño para que lo apruebes antes de grabar. Si necesitás varias unidades, contanos cuántas.');
  if (/colores? (combinados )?surtidos|colores en/i.test(p.d) && !/tapa en colores/i.test(p.d)) b.push('Los colores son surtidos: decinos cuál preferís y te confirmamos cuáles hay.');
  if (/diseños surtidos/i.test(x)) b.push('Los diseños son surtidos: consultanos cuáles hay.');
  if (/tapa surtida/i.test(p.t)) b.push('El color de la tapa puede variar.');
  if (/tamaños? (surtid|variad)/i.test(x)) b.push('Los tamaños varían de una pieza a otra: si buscás uno en particular, avisanos.');
  return [p.d, [...a, ...b].join(' ')].filter(Boolean);
}

const COLORES = [[/\bnegr[oa]s?\b/i, 'negro'], [/marrón/i, 'marrón'], [/\bblanc[oa]s?\b/i, 'blanco'], [/bordó/i, 'bordó'], [/\brosas?\b/i, 'rosa'], [/\brojo\b/i, 'rojo'], [/\bazul\b/i, 'azul'], [/celeste/i, 'celeste'], [/fucsia/i, 'fucsia'], [/turquesa/i, 'turquesa'], [/violeta/i, 'violeta'], [/\bgris(es)?\b/i, 'gris'], [/verde petróleo/i, 'verde petróleo'], [/verde(?! petróleo)/i, 'verde'], [/\bsuela\b/i, 'suela'], [/chocolate/i, 'chocolate'], [/canela/i, 'canela'], [/amaderado/i, 'amaderado'], [/avejentado/i, 'avejentado'], [/color acero/i, 'acero']];
const MATERIALES = [[/algarrobo/i, 'algarrobo'], [/\bmadera (laqueada|brillosa)/i, 'madera'], [/calabaza/i, 'calabaza'], [/\bPVC\b/, 'PVC'], [/\bgoma\b/i, 'goma'], [/cuerina/i, 'cuerina'], [/\bcuero\b/i, 'cuero'], [/gamuza/i, 'gamuza'], [/\btela\b/i, 'tela'], [/alpaca/i, 'alpaca'], [/acero inox/i, 'acero inoxidable'], [/\bacero\b(?! inox)/i, 'acero'], [/aluminio/i, 'aluminio'], [/bronce/i, 'bronce']];
function detalles(p) {
  const c = p.g[0], x = todo(p), f = [];
  if (p.inc) return [['Incluye', p.inc.join(' · ')]];
  if (c === 'box') f.push(['Incluye', 'Mate camionero, bombilla y caja de presentación']);
  if (c === 'mates' && !esQuencher(p)) {
    const t = /imperial/i.test(x) ? 'imperial' : /torpedo/i.test(x) ? 'torpedo' : /camionero/i.test(x) ? 'camionero' : /ranchero/i.test(x) ? 'ranchero' : /pampa/i.test(x) ? 'Pampa' : '';
    f.push(['Tipo', 'Mate ' + (t || (p.g[1] === 'tmc' ? 'térmico' : 'criollo')) + (t && p.g[1] === 'tmc' ? ' térmico' : t && p.g[1] === 'cri' ? ' criollo' : '')]);
  }
  if (c !== 'box') {
    let m = MATERIALES.filter(([r]) => r.test(x)).map(z => z[1]);
    if (m.includes('cuerina')) m = m.filter(z => z !== 'cuero');
    if (m.includes('acero inoxidable')) m = m.filter(z => z !== 'acero');
    if (/color acero/i.test(x)) m = m.filter(z => z !== 'acero');
    // Si solo se nombra un metal de adorno o de la virola, no alcanza para decir de qué es la pieza
    const adorno = c === 'mates' && p.g[1] !== 'tmc' ? ['alpaca', 'bronce', 'acero', 'aluminio'] : ['bronce'];
    if (m.every(z => adorno.includes(z)) && !/full alpaca/i.test(x)) m = [];
    if (m.length) f.push([m.length > 1 ? 'Materiales' : 'Material', may(lista(m))]);
  }
  if (c !== 'box' && c !== 'bom') {
    const col = p.id === 'ran2' ? 'Blanco o negro' : /colores (combinados )?surtidos/i.test(p.d) && !/tapa en colores/i.test(p.d) ? 'Surtidos' : may(lista(COLORES.filter(([r]) => r.test(p.d)).map(z => z[1])));
    if (col) f.push(['Color', col]);
  }
  const cap = p.t.match(/(\d+(?:,\d+)?) ?(L|ml|cc|g)(?![\wáéíóúñ])/);
  if (cap) f.push([/portatermo/i.test(p.t) ? 'Para termos de' : 'Capacidad', cap[2] === 'L' ? cap[1] + (cap[1] === '1' ? ' litro' : ' litros') : cap[1] + ' ' + cap[2]]);
  const cm = p.t.match(/(\d+) cm/); if (cm) f.push(['Largo', cm[1] + ' cm']);
  if (/tamaños? (surtid|variad)/i.test(x)) f.push(['Tamaño', 'Variado']); else if (/tamaño mediano/i.test(x)) f.push(['Tamaño', 'Mediano']);
  return f;
}
function cuidados(p) {
  const c = p.g[0], x = todo(p), a = [];
  if (c === 'mates' || c === 'box' || c === 'com') {
    if (natural(p)) a.push('Antes del primer uso, curalo: llenalo con yerba húmeda ya usada, dejalo un día, vacialo y repetí una vez más.');
    a.push(esQuencher(p) ? 'Lavalo a mano con esponja suave.' : 'Cuando termines, vaciá la yerba, ' + (c === 'com' ? 'enjuagá el mate' : 'enjuagalo') + ' sin detergente y dejalo secar bien. No lo dejes en remojo.');
  } else if (c === 'ter') a.push('Enjuagalo antes del primer uso y lavalo a mano, sin lavavajillas.');
  else if (c === 'bom') a.push('Enjuagala bien después de cada uso y cada tanto pasale un cepillito por dentro.');
  else if (c === 'vas') a.push('Lavalo a mano con esponja suave, sin lavavajillas, para cuidar el color' + (/grabad/i.test(x) ? ' y el grabado.' : '.'));
  else if (c === 'yer') a.push('Limpialo con un paño y fijate que esté bien seco antes de cargarlo.');
  if (/\bcuero\b|cuerina|gamuza/i.test(x)) a.push((/cuerina/i.test(x) ? 'La cuerina' : /gamuza/i.test(x) ? 'La gamuza' : 'El cuero') + ' se limpia con un paño apenas húmedo. Evitá mojarl' + (/cuerina|gamuza/i.test(x) ? 'a' : 'o') + ' y dejarl' + (/cuerina|gamuza/i.test(x) ? 'a' : 'o') + ' al sol.');
  if (/alpaca|bronce/i.test(x)) a.push('Para que los metales mantengan el brillo, repasalos con un paño seco.');
  return a;
}
// Se ofrece grabado en mates, termos y vasos que todavía no vienen grabados
const grabable = p => ['mates', 'ter', 'vas'].includes(p.g[0]) && !(/goma/i.test(p.t) && !/virola/i.test(p.t)) && !/grabad|diseño|empresarial|sin virola|pintado a mano|edición|bandera|leyenda/i.test(todo(p).replace(/ideal para grabar/gi, ''));
function parecidos(p, P) {
  const k = p.g[p.g.length - 1], i = P.indexOf(p);
  P = P.filter(o => !o.sin || o === p);
  return P.filter(o => o !== p && o.g.includes(k)).concat(P.filter(o => o !== p && !o.g.includes(k) && o.g[0] === p.g[0]))
    .map(o => [o, (o.g.includes(k) ? 0 : 1e9) + Math.abs(o.p - p.p) + Math.abs(P.indexOf(o) - i) / 1000]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(z => z[0]);
}
const tarjeta = (p, raiz) => `<article class="card${p.sin ? ' sinst' : ''}" data-p="${p.id}"><div class="ph"><img loading="lazy" width="480" height="480" decoding="async" src="${raiz}${mini(p.img)}" alt="${esc(p.t)}"></div><div class="bd"><h3><a href="${raiz}producto/${p.id}/">${esc(p.t)}</a></h3><p>${esc(p.d)}</p><div class="row"><span class="price">${money(p.p)}</span></div></div></article>`;

const WSP = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2Z"/></svg>';

function pagina(p, P, { base, cabecera, pie, fuentes }) {
  const c = p.g[0], url = `${base}producto/${p.id}/`, fotos = p.imgs && p.imgs.length ? p.imgs : [p.img], R = '../../';
  const parr = parrafos(p), det = detalles(p), cui = cuidados(p);
  const meta = `${p.d} ${money(p.p)}. Retiro en Villa Luro, Floresta y Ramos Mejía. Envíos a todo el país.`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Product', name: p.t, description: parr.join(' '), image: fotos.map(f => base + f), sku: p.id, url, offers: { '@type': 'Offer', price: p.p, priceCurrency: 'ARS', availability: 'https://schema.org/' + (p.sin ? 'OutOfStock' : 'InStock'), url, seller: { '@type': 'Organization', name: 'Mateiko' } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Inicio', base], [NOMBRE[c], base + RUTA[c] + '/'], [p.t, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const consulta = `https://wa.me/5491151125106?text=${encodeURIComponent(`¡Hola Mateiko! Quiero consultar por este producto: ${p.t}\n${url}`)}`;
  return `<!DOCTYPE html>
<html lang="es" data-root="${R}" data-cat="${c}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.t)} · Mateiko</title>
<meta name="description" content="${esc(meta)}">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="${R}img/icono.png">
<link rel="apple-touch-icon" href="${R}img/icono.png">
<meta name="theme-color" content="#14275c">
<meta property="og:type" content="product">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="Mateiko">
<meta property="og:title" content="${esc(p.t)}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}${fotos[0]}">
<meta property="product:price:amount" content="${p.p}">
<meta property="product:price:currency" content="ARS">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${fuentes}
<link rel="stylesheet" href="${R}tienda.css">
<link rel="stylesheet" href="${R}producto.css">
</head>
<body>
${cabecera}
<main class="wrap pp" data-id="${p.id}">
<nav class="miga" aria-label="Estás en"><a href="${R}">Inicio</a><span aria-hidden="true">›</span><a href="${R}${RUTA[c]}/">${NOMBRE[c]}</a></nav>
<div class="pp2">
<div class="gal">
<button type="button" class="foto${p.sin ? ' sinst' : ''}" id="foto" aria-label="Ampliar la foto" style="background:#fff url(${R}${mini(fotos[0])}) center/cover"><img src="${R}${fotos[0]}" width="1024" height="1024" fetchpriority="high" alt="${esc(p.t)}"><span class="lupa"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15.500 15.500 21 21M10 7v6M7 10h6"/></svg>Ampliar</span></button>
${fotos.length > 1 ? `<div class="minis" id="minis">${fotos.map((f, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="Ver foto ${i + 1} de ${fotos.length}"><img src="${R}${mini(f)}" alt=""></button>`).join('')}</div>` : ''}
</div>
<div class="datos">
<h1>${esc(p.t)}</h1>
<div class="compra"><span class="price" id="precioP">${money(p.p)}</span><span id="c_${p.id}"></span></div>
<div id="extrasP"></div>
<div class="acc"><a class="chat2" href="${consulta}">${WSP}Consultar por este producto</a><button type="button" class="comp" id="comp">Compartir</button></div>
${grabable(p) ? `<a class="grabalo" href="${R}#grabados"><b>¿Lo querés grabado? + $7.000</b><span>Un nombre, una frase o tu logo. Probá cómo queda antes de pedirlo ›</span></a>` : ''}
<section><h2>Descripción</h2>${parr.map(t => `<p>${esc(t)}</p>`).join('')}</section>
${det.length ? `<section><h2>Detalles</h2><dl>${det.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>` : ''}
${cui.length ? `<section><h2>Cómo cuidarlo</h2>${cui.length > 1 ? `<ul>${cui.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${esc(cui[0])}</p>`}</section>` : ''}
</div>
</div>
</main>
<section class="info" id="info"><div class="wrap">
<div class="box"><h3>Envíos</h3><p>Hacemos envíos a todo el país por Correo Argentino o Andreani. Si lo necesitás para una fecha justa, te conviene retirarlo. <a href="${R}#envios">Calculá tu envío</a></p></div>
<div class="box"><h3>Puntos de retiro</h3><p>Villa Luro (CABA), Floresta (CABA) y Ramos Mejía (Prov. de Buenos Aires).</p></div>
<div class="box"><h3>Cómo comprar</h3><ol><li>Agregás el producto a tu pedido y lo mandás por WhatsApp.</li><li>Te confirmamos disponibilidad, fecha y forma de pago.</li><li>Lo retirás o te lo enviamos.</li></ol></div>
</div></section>
<section class="wrap otros"><h2>También te puede gustar</h2><div class="grid">${parecidos(p, P).map(o => tarjeta(o, R)).join('')}</div><a class="stamp" href="${R}${RUTA[c]}/">Ver todo en ${NOMBRE[c]}</a></section>
${pie}
<div class="visor" id="visor" role="dialog" aria-modal="true" aria-label="Foto ampliada" hidden>
<div class="lienzo" id="lienzo"><img id="grande" alt="${esc(p.t)}" draggable="false"></div>
<button type="button" class="vb cerrar" id="vCerrar" aria-label="Cerrar la foto">×</button>
<div class="vz"><button type="button" class="vb" id="vMenos" aria-label="Alejar">−</button><button type="button" class="vb" id="vMas" aria-label="Acercar">+</button></div>
${fotos.length > 1 ? '<button type="button" class="vb ant" id="vAnt" aria-label="Foto anterior">‹</button><button type="button" class="vb sig" id="vSig" aria-label="Foto siguiente">›</button>' : ''}
</div>
<script src="${R}products.js"></script>
<script src="/api/stock.js"></script>
<script src="${R}envios.js"></script>
<script src="${R}tienda.js"></script>
<script type="speculationrules">{"prefetch":[{"where":{"selector_matches":".card h3 a"},"eagerness":"moderate"}]}</script>
</body>
</html>
`;
}
module.exports = { pagina, tarjeta, parrafos, detalles, cuidados, grabable };
