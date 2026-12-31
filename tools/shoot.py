"""python3 tools/shoot.py OUTDIR : renders every screen at desktop, chat-pane and phone size."""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
sizes = {'desktop': (1280, 760), 'pane': (720, 800), 'phone': (390, 844)}
with sync_playwright() as p:
    b = p.chromium.launch()
    for n, (w, h) in sizes.items():
        if only and n not in only: continue
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: print(n, 'ERR', e)); pg.on('console', lambda m: m.type == 'error' and print(n, m.text))
        def shot(k, full=False):
            if pg.evaluate('document.documentElement.scrollWidth>innerWidth'): print('OVERFLOW', n, k)
            pg.screenshot(path=str(out / f'{k}-{n}.png'), full_page=full)
        def go(x): pg.goto('about:blank'); pg.goto(f'file://{root}/index.html#{x}'); pg.wait_for_timeout(1500)
        go('menu'); pg.wait_for_timeout(1500); shot('1-menu')
        go('modes'); shot('2-modes', True)
        go('play'); shot('3-play-start', True)
        pg.keyboard.press('1'); pg.wait_for_timeout(900); shot('4-reveal'); pg.click('[data-act=spread]')
        for i in range(3):
            pg.wait_for_selector('.board:not(.busy) .twist', timeout=20000); pg.wait_for_timeout(600); pg.keyboard.press('2'); pg.wait_for_timeout(700)
            if pg.query_selector('[data-act=spread]'): pg.click('[data-act=spread]')
            pg.wait_for_timeout(300)
        pg.wait_for_selector('.board:not(.busy) .twist', timeout=20000); pg.wait_for_timeout(900); shot('3-play-mid', True)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(700); shot('5-pause')
        for r in ('win', 'suspicious', 'trouble'): go('result-' + r); shot('6-result-' + r, True)
        go('how'); shot('7-how', True); go('cast'); shot('8-neighbours', True)
    b.close()
