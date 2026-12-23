# Crea las fotos chicas del catálogo (img/m/*.webp) a partir de img/*.jpg.
# Correlo al sumar o cambiar fotos: python3 miniaturas.py   (necesita: pip install pillow)
# Si no lo corrés, la página usa la foto grande y todo sigue andando.
import hashlib, json, os, re
from PIL import Image
P = json.loads(re.search(r'const P=(\[.*\]);', open('products.js', encoding='utf8').read(), re.S).group(1))
os.makedirs('img/m', exist_ok=True)
lista = {}
for f in sorted({f for p in P for f in [p['img'], *p.get('imgs', [])]}):
    n = os.path.splitext(os.path.basename(f))[0] + '.webp'
    im = Image.open(f).convert('RGB')
    im.thumbnail((480, 480), Image.LANCZOS)
    im.save('img/m/' + n, quality=74, method=6)
    lista[n] = [f, hashlib.sha1(open(f, 'rb').read()).hexdigest()]
json.dump(lista, open('img/m/lista.json', 'w'), indent=0)
print(len(lista), 'miniaturas')
