"""Pictures of the built globe at several years, in one image.
   npm run build && npx vite preview --port 4173 &
   python3 scripts/globe-shots.py out.png 900,1100,1300,1450,1650,1810 '42,12.5,0.25'      (latitude,longitude,height)
Needs Python's playwright and pillow, and Chrome (CHROME=/path/to/chrome if it isn't at /usr/bin/google-chrome).
"""
import os
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import sys
Y=[int(a) for a in sys.argv[2].split(',')]; V=sys.argv[3:] or ['40,15,1.3','15,-80,1.5']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':1000,'height':640}).new_page(); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    o=Image.new('RGB',(505*len(Y) if len(Y)<4 else 505*3,340*len(V)*((len(Y)+2)//3)))
    n=0
    for v in V:
        for i,y in enumerate(Y):
            pg.goto('about:blank'); pg.goto(f'http://localhost:4173/?view=globe&year={y}&at={v}&events=0&cities=0'); pg.wait_for_timeout(11000)
            pg.screenshot(path='/tmp/s.png'); o.paste(Image.open('/tmp/s.png').convert('RGB').resize((500,320)),((n%3)*505,(n//3)*340)); n+=1
        while n%3: n+=1
    o.save(sys.argv[1]); b.close()
