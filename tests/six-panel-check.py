import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
games=json.loads((root/'public/games.json').read_text())
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
    page=b.new_page(viewport={'width':1440,'height':1000})
    page.route('https://**/*',lambda route:route.abort())
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:5173/')
    page.get_by_text('132종의 소장품',exact=False).wait_for()
    all_links=[]
    for k in range(1,7):
        assert page.get_by_text(f'{k} / 6폭',exact=False).is_visible()
        loc=page.locator('.painted-game')
        loc.first.wait_for()
        assert loc.count()==22
        page.wait_for_function("()=>{const e=document.querySelector('.painting-image');return e&&e.complete&&e.naturalWidth>0}")
        links=loc.evaluate_all('(es)=>es.map(e=>e.getAttribute("href"))')
        all_links+=links
        # Every box center belongs to its own clickable surface.
        bad=loc.evaluate_all('''es=>es.filter(e=>{const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const top=document.elementFromPoint(x,y);return top&&!e.contains(top)}).map(e=>e.getAttribute('aria-label'))''')
        assert not bad,bad
        if k>=4:
            page.screenshot(path=str(root/'design-review'/f'runtime-panel-{k}.png'),full_page=True)
        if k<6: page.get_by_role('button',name='다음 폭').click()
    assert len(set(all_links))==132
    assert page.get_by_role('button',name='다음 폭').is_disabled()
    page.get_by_role('link',name='고피쉬한자 7급 2 상세 보기').click()
    page.get_by_role('heading',name='고피쉬한자 7급 2').wait_for()
    page.get_by_text('아직 확인된 정보가 없습니다.').wait_for()
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='검색',exact=True).click()
    page.get_by_role('searchbox').fill('Drecksau')
    assert page.locator('.game-box').count()==1
    page.get_by_role('button',name='초기화').click()
    page.locator('.painted-game').first.wait_for()
    assert page.locator('.painted-game').count()==22
    # Simulate previous version on another browser preserving an edit and deletion.
    page.evaluate("""async()=>{const g=await fetch('./games.json').then(r=>r.json());const old=g.slice(1,66);old[0].title='스플렌더 보유판';localStorage.setItem('zozo-games-v1',JSON.stringify(old));localStorage.setItem('zozo-catalog-version','4')}""")
    page.reload()
    page.get_by_text('131종의 소장품',exact=False).wait_for()
    assert page.evaluate("""()=>{const g=JSON.parse(localStorage.getItem('zozo-games-v1'));return g.length===131&&g.some(x=>x.title==='스플렌더 보유판')&&!g.some(x=>x.id==='azul')&&g.some(x=>x.id==='gofish-hanja-2')}""")
    assert not errors,errors
    b.close()
    print('PASS: 6 panels, 132 unique routes, clickable box centers, new detail, search, prior localStorage migration.')
