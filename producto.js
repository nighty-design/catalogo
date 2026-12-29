/* Página de producto: compra, fotos y zoom. generar.js lo suma al final de tienda.js */
const PID=document.querySelector('.pp').dataset.id,PR=P.find(p=>p.id===PID),RUTAS={mates:'mates',ter:'termos',vas:'vasos'};
function setCat(c){location.href=ROOT+(RUTAS[c]||'')+'/'}
function pintar(){$('c_'+PID).innerHTML=ctrl(PID).replace('>Agregar<','>Agregar al pedido<');$('precioP').textContent=money(unit(keyOf(PID)))}
if(PR){
 $('foto').classList.toggle('sinst',!!PR.sin);
 document.querySelectorAll('.otros .card[data-p]').forEach(c=>{const o=P.find(p=>p.id===c.dataset.p);if(!o)return;c.classList.toggle('sinst',!!o.sin);c.querySelector('.price').textContent=money(o.p)});
 $('extrasP').innerHTML=extras(PR);pintar();
 document.addEventListener('click',e=>{if(e.target.closest('[data-a]'))pintar()});
 document.addEventListener('change',e=>{if(e.target.closest('input[data-x]'))pintar()});
 document.addEventListener('mk:pedido',pintar);
}
drawCart();
$('comp').onclick=async()=>{const b=$('comp'),d={title:document.title,url:location.href.split('#')[0]};
 if(navigator.share){try{await navigator.share(d)}catch(e){}return}
 try{await navigator.clipboard.writeText(d.url);b.textContent='¡Enlace copiado!'}catch(e){b.textContent='Copiá el enlace de arriba'}
 setTimeout(()=>b.textContent='Compartir',2200)};
/* fotos */
let fi=0;const FT=PR?PR.imgs:[$('foto').querySelector('img').getAttribute('src')],fimg=$('foto').querySelector('img');
function verFoto(i){fi=(i+FT.length)%FT.length;fimg.src=FT[fi];$('grande').src=FT[fi];document.querySelectorAll('#minis button').forEach((b,j)=>b.setAttribute('aria-pressed',j===fi))}
if($('minis'))$('minis').addEventListener('click',e=>{const b=e.target.closest('button');if(b)verFoto(+b.dataset.i)});
/* lupa con el mouse */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 $('foto').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=$('foto').getBoundingClientRect();$('foto').classList.add('cerca');fimg.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;fimg.style.transform='scale(2)'});
 $('foto').addEventListener('pointerleave',()=>{$('foto').classList.remove('cerca');fimg.style.transform=''});
}
/* visor a pantalla completa: pellizcar, doble toque, rueda, botones y arrastrar */
{const V=$('visor'),L=$('lienzo'),I=$('grande'),MAX=4;let z=1,x=0,y=0,pts=new Map(),g=null,mov=0,ult=0,toque=0;
 const pone=()=>{const w=L.clientWidth,h=L.clientHeight,lado=Math.min(w,h),mx=Math.max(0,(lado*z-w)/2),my=Math.max(0,(lado*z-h)/2);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));I.style.transform=`translate(${x}px,${y}px) scale(${z})`;L.classList.toggle('on',z>1);$('vMenos').disabled=z<=1;$('vMas').disabled=z>=MAX};
 const zoom=(n,cx,cy)=>{n=Math.max(1,Math.min(MAX,n));const r=L.getBoundingClientRect(),px=(cx==null?r.width/2:cx-r.left)-r.width/2,py=(cy==null?r.height/2:cy-r.top)-r.height/2;x=px-(px-x)*n/z;y=py-(py-y)*n/z;z=n;pone()};
 const cero=()=>{z=1;x=y=0;pone()};
 const abrir=()=>{I.src=FT[fi];V.hidden=false;document.documentElement.style.overflow='hidden';cero();$('vCerrar').focus();history.pushState({visor:1},'')};
 const cerrar=()=>{if(V.hidden)return;V.hidden=true;document.documentElement.style.overflow='';pts.clear();g=null;$('foto').focus()};
 const salir=()=>{if(history.state&&history.state.visor)history.back();else cerrar()};
 addEventListener('popstate',cerrar);if(history.state&&history.state.visor)history.replaceState(null,'');
 $('foto').onclick=abrir;$('vCerrar').onclick=salir;$('vMas').onclick=()=>zoom(z*1.6);$('vMenos').onclick=()=>zoom(z/1.6);
 const pasa=n=>{verFoto(fi+n);cero()};if($('vAnt')){$('vAnt').onclick=()=>pasa(-1);$('vSig').onclick=()=>pasa(1)}
 document.addEventListener('keydown',e=>{if(V.hidden)return;if(e.key==='Escape')salir();else if(e.key==='+')zoom(z*1.6);else if(e.key==='-')zoom(z/1.6);else if(e.key==='ArrowRight'&&FT.length>1)pasa(1);else if(e.key==='ArrowLeft'&&FT.length>1)pasa(-1);
  else if(e.key==='Tab'){const b=[...V.querySelectorAll('button:not(:disabled)')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});
 L.addEventListener('wheel',e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)},{passive:false});
 const ini=()=>{const a=[...pts.values()];g=a.length>1?{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),z,cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2}:a.length?{px:a[0].x,py:a[0].y,x,y}:null};
 L.addEventListener('pointerdown',e=>{if(e.button)return;L.setPointerCapture(e.pointerId);if(!pts.size){mov=0;toque=1}pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX});toque=Math.max(toque,pts.size);ini()});
 L.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p||!g)return;mov+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y);p.x=e.clientX;p.y=e.clientY;const a=[...pts.values()];
  if(a.length>1&&g.d){const cx=(a[0].x+a[1].x)/2,cy=(a[0].y+a[1].y)/2;x+=cx-g.cx;y+=cy-g.cy;g.cx=cx;g.cy=cy;zoom(g.z*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/g.d,cx,cy)}
  else if(z>1&&g.px!=null){x=g.x+p.x-g.px;y=g.y+p.y-g.py;pone()}});
 const fin=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);
  if(!pts.size&&toque===1&&e.type==='pointerup'){const dx=e.clientX-p.x0;
   if(mov<10){const doble=Date.now()-ult<320;if(e.pointerType==='mouse'||doble){z>1?cero():zoom(2.6,e.clientX,e.clientY);ult=0}else ult=Date.now()}
   else if(z===1&&FT.length>1&&Math.abs(dx)>60)pasa(dx<0?1:-1)}
  ini()};
 L.addEventListener('pointerup',fin);L.addEventListener('pointercancel',fin);addEventListener('resize',()=>{if(!V.hidden)pone()});
}
