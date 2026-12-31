"""python3 tools/export_assets.py : writes every drawing in js/art.js to assets/svg and assets/png (transparent)."""
import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
JS = """()=>{const o={};for(const id of [...STARS,'fact'])for(const m of ['idle','hear','tell','laugh'])o[`characters/${id}-${m}`]=Art.portrait(id,m);
for(const id in EXTRAS)o[`characters/${id}`]=Art.portrait(id);o['characters/chiku']=Art.portrait('chiku');for(const m of ['calm','side','squint','glare','shock','laugh','angry'])o[`mummy/mummy-${m}`]=Art.mummy(m);
o['scenery/auto-rickshaw']=Art.auto();o['scenery/water-tank']=Art.tank();o['scenery/dish']=Art.dish();o['scenery/crow']=Art.crow();o['scenery/tree']=Art.tree();o['ui/star-on']=Art.starSvg(true);o['ui/star-off']=Art.starSvg(false);o['ui/timer-cooker']=Art.cooker();o['ui/logo']=Art.logo();return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 900, 'height': 700}); pg.goto(f'file://{root}/index.html'); pg.wait_for_timeout(800)
    pg.add_style_tag(content='*{transition:none!important}')
    for name, svg in pg.evaluate(JS).items():
        if 'xmlns=' not in svg[:200]: svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
        f = root / 'assets/svg' / (name + '.svg'); f.parent.mkdir(parents=True, exist_ok=True); f.write_text(svg)
        g = root / 'assets/png' / (name + '.png'); g.parent.mkdir(parents=True, exist_ok=True)
        pg.evaluate("s=>{document.body.style.background='transparent';document.body.innerHTML='<style>html,body{background:transparent!important}*{animation:none!important;transition:none!important}#x svg{display:block;width:auto;height:512px;overflow:visible}</style><div id=x style=\"width:max-content;padding:40px\">'+s+'</div>'}", svg)
        pg.locator('#x').screenshot(path=str(g), omit_background=True)
    b.close()
