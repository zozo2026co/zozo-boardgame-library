import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1440,'height':1000})
 page.goto('http://127.0.0.1:5173/')
 page.locator('.painted-game').first.wait_for()
 page.locator('.painted-game').first.click()
 page.get_by_role('heading',name='그래비티 메이즈').wait_for()
 page.goto('http://127.0.0.1:5173/')
 page.evaluate("""async()=>{const games=await fetch('./games.json').then(r=>r.json());const sample=games[0];for(let i=games.length;i<200;i++)games.push({...sample,id:'scale-'+i,title:'검증용 게임 '+i,english:'Scale '+i});localStorage.setItem('zozo-games-v1',JSON.stringify(games))}""")
 page.reload()
 page.get_by_text('200종의 소장품',exact=False).wait_for()
 page.locator('.painted-game').first.wait_for()
 assert page.locator('.painted-game').count()==22
 for i in range(9): page.get_by_role('button',name='다음 폭').click()
 assert page.get_by_text('10 / 10폭',exact=False).is_visible()
 assert page.locator('.expansion-shelf .game-box').count()==6
 assert page.get_by_role('button',name='다음 폭').is_disabled()
 page.get_by_role('button',name='검색',exact=True).click()
 page.get_by_role('searchbox').fill('검증용 게임 199')
 assert page.locator('.game-box').count()==1
 page.get_by_role('button',name='초기화').click()
 page.set_viewport_size({'width':390,'height':844})
 page.locator('.painting-image').wait_for()
 page.get_by_role('button',name='확대해서 보기').click()
 assert page.locator('.painting-canvas').evaluate('(e)=>e.clientWidth>=900')
 page.get_by_role('button',name='전체 그림 보기').click()
 assert page.locator('.painting-canvas').evaluate('(e)=>e.clientWidth<400')
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 browser.close()
 print('PASS: 200 entries, 10 pages, last item search, click, mobile art overview')
