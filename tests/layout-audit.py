import base64,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.route('https://**/*',lambda route:route.abort())
    page.goto('http://127.0.0.1:5173/')
    page.locator('.painting-image').wait_for()
    games=json.load(open('/tmp/layout-audit-seed.json'))
    def install(games):
        page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games));localStorage.setItem('zozo-catalog-version','5')}",games)
        page.reload()
    def capture(n, title):
        page.get_by_role('button',name=f'제{n}폭 {title}').click()
        page.locator('.artwork-ready').wait_for()
        page.wait_for_function("Array.from(document.querySelectorAll('.painting-canvas img')).every(img=>img.complete && img.naturalWidth>0)")
        page.wait_for_timeout(200)
        im=page.locator('.painting-canvas').screenshot(type='jpeg',quality=55,scale='css')
        b64=base64.b64encode(im).decode()
        for i in range(0,len(b64),4000): print(f'AUDITIMG{n}:'+b64[i:i+4000],flush=True)
        data=page.locator('.future-box').evaluate_all("""els=>els.map(e=>{let r=e.getBoundingClientRect();let t=e.querySelector('.slim-title,.sprite-box-caption,.standing-title');let a=t?.getBoundingClientRect();return {id:e.dataset.game,x:r.x,y:r.y,w:r.width,h:r.height,title:t?.textContent,titleOverflow:a?(a.x<r.x-1||a.y<r.y-1||a.right>r.right+1||a.bottom>r.bottom+1):false}})""")
        print('AUDITRECT'+str(n)+':'+json.dumps(data,ensure_ascii=False),flush=True)
    install(games)
    capture(9,'매화 문방')
    capture(10,'쪽빛 동백')
    more=[dict(games[0],id='layout-audit-'+str(i),title='배치 검증 '+str(i+1),english='',size=['large','medium','small'][i%3],shape='rectangle',boxTemplate='auto',boxColor='original') for i in range(6)]
    install(games+more)
    capture(11,'연비취 붓꽃')
    browser.close()
