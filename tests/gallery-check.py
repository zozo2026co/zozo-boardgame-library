"""Responsive gallery smoke test using local seed mode, without changing remote data."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    executable=os.environ.get('CHROMIUM_PATH')
    browser=p.chromium.launch(**({'executable_path':executable} if executable else {}),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.route('https://**/*',lambda route:route.abort())
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:5173/')
    page.locator('.painted-game').first.wait_for()
    all_links=[]
    def check_fit(width,height):
        page.set_viewport_size({'width':width,'height':height})
        page.locator('.artwork-ready').wait_for()
        box=page.locator('.painting-image').bounding_box()
        assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=width+1 and box['y']+box['height']<=height+1,(width,height,box)
        assert abs(box['width']/box['height']-1.5)<0.02,box
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print('FIT',width,height,box)
    for i in range(6):
        page.locator('.artwork-ready').wait_for()
        assert page.locator('.painted-game').count()==22
        all_links+=page.locator('.painted-game').evaluate_all("els=>els.map(x=>x.getAttribute('href'))")
        check_fit(1440,900)
        if i<5: page.get_by_role('button',name='다음 폭').click()
    assert len(set(all_links))==132
    page.get_by_role('button',name='다음 폭').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.future-box.blank').count()==22
    assert page.locator('.future-box.blank').evaluate_all("els=>els.every(e=>!e.textContent.trim())")
    assert page.get_by_role('button',name='다음 폭').is_disabled()
    check_fit(1440,900)
    check_fit(390,844)
    page.set_viewport_size({'width':1440,'height':900})
    page.goto('http://127.0.0.1:5173/#/games/new')
    page.locator('#title').fill('제7폭 검증 게임')
    page.locator('#english').fill('Gallery Test')
    page.get_by_role('button',name='저장하기').click()
    page.get_by_role('link',name='제7폭 검증 게임',exact=False).wait_for()
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='제7폭 연화 청자').click()
    page.locator('.future-box.filled').wait_for()
    assert page.locator('.future-box.blank').count()==21
    page.get_by_role('link',name='제7폭 검증 게임 상세 보기').click()
    page.get_by_role('heading',name='제7폭 검증 게임',exact=True).wait_for()
    page.get_by_role('link',name='정보 수정').click()
    page.locator('#title').fill('제7폭 수정 게임')
    page.get_by_role('button',name='저장하기').click()
    page.get_by_role('heading',name='제7폭 수정 게임',exact=True).wait_for()
    page.get_by_role('button',name='목록에서 삭제').click()
    page.get_by_role('button',name='계속').click()
    page.get_by_role('button',name='최종 삭제').click()
    page.get_by_text('132 / 132종').wait_for()
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='제7폭 연화 청자').click()
    page.locator('.future-box.blank').first.wait_for()
    assert page.locator('.future-box.blank').count()==22
    page.get_by_role('button',name='제1폭 채색 화조').click()
    check_fit(1366,768)
    check_fit(390,844)
    check_fit(844,390)
    check_fit(768,1024)
    check_fit(390,844)
    page.get_by_role('button',name='확대해서 보기').click()
    assert page.locator('.painting-canvas').evaluate('(e)=>e.clientWidth>=900')
    assert page.locator('.gallery-viewport').evaluate('(e)=>e.scrollWidth>e.clientWidth')
    page.get_by_role('button',name='전체 그림 보기').click()
    check_fit(390,844)
    page.get_by_role('button',name='메뉴 열기').click()
    assert page.get_by_role('navigation',name='주 메뉴').is_visible()
    page.get_by_role('button',name='메뉴 닫기').click()
    page.get_by_role('button',name='검색',exact=True).click()
    page.get_by_role('searchbox').fill('카르카손')
    assert page.locator('.filtered-display .game-box').count()==1
    page.get_by_role('button',name='작품으로 돌아가기').click()
    page.locator('.painted-game').first.wait_for()
    page.get_by_role('link',name='아줄 상세 보기').click()
    page.get_by_role('heading',name='아줄',exact=True).wait_for()
    assert not errors,errors
    browser.close()
    print('PASS: seven panels, 132 unique links, blank box registration/edit/delete, fit at five viewport sizes, zoom, mobile menu, filter, detail')
