"""Generates the portable single-file edition. No third-party Python modules."""
import base64
import json
from pathlib import Path
base = Path(__file__).resolve().parent
def read(name):
    return (base / name).read_text(encoding="utf-8")
def uri(name, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode((base / name).read_bytes()).decode('ascii')
css = read('style.css') + '\n' + read('hud.css')
for key, font in [('BARLOWC','BarlowCondensed'),('BARLOW','Barlow'),('TEKO','Teko')]:
    css = css.replace('url('+key+')', 'url('+uri('vendor/'+font+'.woff2','font/woff2')+')')
modules = 'core materials rider render route world simulation chase audio interface game'.split()
js = '\n'.join('\n/* ' + n + ' */\n'+read('src/'+n+'.js') for n in modules)
skies = [uri('scenery/sky'+str(i)+'.webp','image/webp') for i in range(4)]
page = read('page.html').replace('/*STYLE*/',css).replace('/*THREE*/',read('vendor/three.min.js')).replace('/*SKY*/',json.dumps(skies)).replace('/*GAME*/',js)
licences = '\n\n'.join(p.read_text(encoding='utf-8') for p in sorted((base / 'vendor').glob('*LICENSE.txt')))
page = page.replace('</body>', '<script id="third-party-licenses" type="text/plain">\n' + licences + '\n</script>\n</body>')
(base.parent / 'index.html').write_text(page,encoding="utf-8")
print('index.html',len(page.encode('utf-8')),'bytes')
