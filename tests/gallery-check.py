"""Responsive gallery smoke test using local seed mode, without changing remote data."""
import os,json
from pathlib import Path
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
    assert page.locator('.future-box').count()==0
    assert page.get_by_role('button',name='다음 폭').is_disabled()
    check_fit(1440,900)
    check_fit(390,844)
    page.set_viewport_size({'width':1440,'height':900})
    page.goto('http://127.0.0.1:5173/#/games/new')
    page.locator('#title').fill('제7폭 검증 게임')
    page.locator('#boxTemplate').select_option('coral-plum')
    assert page.locator('.sprite-box-face[data-template=coral-plum]').count()==1
    page.locator('#boxColor').select_option('ink')
    assert page.locator('.sprite-box-face[data-color=ink] img').get_attribute('src').endswith('minhwa-box-ink.webp')
    page.wait_for_function("document.querySelector('.sprite-box-face img').naturalWidth > 0")
    page.locator('#boxColor').select_option('accent')
    assert page.locator('.sprite-box-face[data-color=accent] img').get_attribute('src').endswith('minhwa-box-accent.webp')
    page.locator('#boxColor').select_option('ink')
    # Korean-only games must be saved without a romanized title.
    page.get_by_role('button',name='저장하기').click()
    page.get_by_role('link',name='제7폭 검증 게임',exact=False).wait_for()
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='제7폭 연화 청자').click()
    page.locator('.future-box.filled').wait_for()
    assert page.locator('.future-box').count()==1
    assert page.locator('.sprite-gallery-box .sprite-box-face[data-template=coral-plum]').count()==1
    assert page.locator('.sprite-gallery-box .sprite-box-english').count()==0
    assert page.locator('.sprite-gallery-box .sprite-box-face[data-color=ink] img').get_attribute('src').endswith('minhwa-box-ink.webp')
    page.wait_for_function("document.querySelector('.sprite-gallery-box img').naturalWidth > 0")
    page.get_by_role('link',name='제7폭 검증 게임 상세 보기').click()
    page.get_by_role('heading',name='제7폭 검증 게임',exact=True).wait_for()
    page.get_by_role('link',name='정보 수정').click()
    assert page.locator('#boxColor').input_value()=='ink'
    page.locator('#boxColor').select_option('accent')
    page.locator('#title').fill('제7폭 수정 게임')
    page.get_by_role('button',name='저장하기').click()
    page.get_by_role('heading',name='제7폭 수정 게임',exact=True).wait_for()
    page.get_by_role('button',name='목록에서 삭제').click()
    page.get_by_role('button',name='계속').click()
    page.get_by_role('button',name='최종 삭제').click()
    page.get_by_text('132 / 132종').wait_for()
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='제7폭 연화 청자').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.future-box').count()==0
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
    # Context state is shared across route changes and remembered on reload.
    page.get_by_role('button',name='어두운 테마로 전환').click()
    page.wait_for_function("document.documentElement.dataset.theme === 'dark'")
    assert page.evaluate("localStorage.getItem('zozo-theme')")=='dark'
    page.set_viewport_size({'width':1440,'height':900})
    page.get_by_role('navigation',name='주 메뉴').get_by_role('link',name='소장 목록').click()
    page.get_by_role('heading',name='소장 목록',exact=True).wait_for()
    assert page.get_by_role('button',name='밝은 테마로 전환').is_visible()
    page.reload()
    page.get_by_role('heading',name='소장 목록',exact=True).wait_for()
    page.wait_for_function("document.documentElement.dataset.theme === 'dark'")
    assert page.get_by_role('button',name='밝은 테마로 전환').is_visible()
    page.get_by_role('button',name='밝은 테마로 전환').click()
    page.wait_for_function("document.documentElement.dataset.theme === 'light'")
    assert page.evaluate("localStorage.getItem('zozo-theme')")=='light'
    # All seven supplied photos must load without an external network request.
    for game_id in ['portrayal','layers','great-western','clue','survive','noah','akkilantis']:
        page.goto('http://127.0.0.1:5173/#/games/'+game_id)
        photo=page.locator('.product-box-image')
        photo.wait_for()
        page.wait_for_function("img => img.complete && img.naturalWidth > 0",arg=photo.element_handle())
        assert photo.get_attribute('src').endswith('/images/products/'+game_id+'.webp')
        assert page.get_by_text('사용자 제공 제품 참고 사진').is_visible()
    # Keep test navigation independent of the owner's actual collection.
    page.goto('http://127.0.0.1:5173/#/missing-test-route')
    page.get_by_role('heading',name='페이지를 찾을 수 없습니다.').wait_for()
    # Simulate a filled collection in the test browser only; no Supabase records touched.
    seed=json.loads((Path(__file__).resolve().parents[1]/'public/games.json').read_text())
    shapes=['rectangle','square','rectangle','rectangle','round-tin','square-tin']
    sizes=['large','large','medium','small','small','small']
    extra=[dict(seed[0],id='future-test-'+str(i),title='테스트 '+str(i),english='',shape=shapes[i%6],size='small') for i in range(67)]
    page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games));localStorage.setItem('zozo-catalog-version','5')}",seed+extra)
    page.goto('http://127.0.0.1:5173/')
    page.set_viewport_size({'width':1440,'height':900})
    for number,title,count in [(7,'연화 청자',22),(8,'모란 청화',22),(9,'매화 문방',22),(10,'국화 금채',1)]:
        page.get_by_role('button',name=f'제{number}폭 {title}').click()
        page.locator('.artwork-ready').wait_for()
        assert page.locator('.sprite-gallery-box').count()==count
        assert page.locator('.painting-image').get_attribute('src').endswith('minhwa-chaekgado-'+ ('7-v22.png' if number==7 else str(number)+'.webp'))
        page.wait_for_function("document.querySelector('.sprite-gallery-box img').naturalWidth > 0")
        check_fit(1440,900)
    assert page.get_by_role('button',name='다음 폭').is_disabled()
    large=[dict(seed[0],id='large-test-'+str(i),title='대형 '+str(i),english='',shape='square',size='large') for i in range(19)]
    page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games))}",seed+large)
    page.reload()
    page.get_by_role('button',name='제7폭 연화 청자').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.sprite-gallery-box').count()==18
    page.get_by_role('button',name='제8폭 모란 청화').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.sprite-gallery-box').count()==1
    # Approved expansion uses actual independent collection records; no remote writes.
    candidates=json.loads((Path(__file__).resolve().parents[1]/'public/expansion-games.json').read_text())
    clean=[g for g in seed if g['id'] not in ('neofix','gofish-hanja-2')]
    page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games))}",clean+candidates)
    page.reload()
    page.get_by_role('button',name='제6폭 비취 매화').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.painted-game').count()==22
    assert page.locator('.painted-vacancy').count()==0
    assert page.get_by_role('link',name='픽셔너리 패밀리 상세 보기').count()==1
    for number,title,n in [(7,'황갈빛 연화 청자',29),(8,'모란 청화',29),(9,'매화 문방',28)]:
        page.get_by_role('button',name=f'제{number}폭 {title}').click()
        page.locator('.artwork-ready').wait_for()
        assert page.locator('.future-box').count()==n, (number, page.locator('.future-box').count(), n)
        page.wait_for_function("Array.from(document.querySelectorAll('.painting-canvas img')).every(img=>img.complete && img.naturalWidth>0)")
        check_fit(1440,900)
        check_fit(390,844)
        page.set_viewport_size({'width':1440,'height':900})
    page.get_by_role('link',name='200가지 게임 모음 상세 보기').click()
    page.get_by_role('heading',name='200가지 게임 모음',exact=True).wait_for()
    more=[dict(seed[0],id='reserve-test-'+str(i),title='예비 '+str(i),english='',shape='square',size='large') for i in range(65)]
    page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games))}",clean+candidates+more)
    page.goto('http://127.0.0.1:5173/')
    page.get_by_role('button',name='제10폭 쪽빛 동백').click()
    page.locator('.artwork-ready').wait_for()
    assert page.locator('.future-box').count()>0
    page.locator('[data-game="ticket-ride-10th"]').wait_for(state='visible')
    assert page.locator('.future-box .sprite-box-english:visible').count()==0
    page.wait_for_function("document.querySelector('.painting-image').naturalWidth>0")
    check_fit(390,844)
    # Product references are shared by list/detail, with explicit fallback.
    ref_url='https://cdn.svc.asmodee.net/production-nextmove/uploads/sites/4/2024/06/EN_Azul2_3d_box-1024x1024.jpg'
    photo_fixture=Path(__file__).resolve().parents[1]/'public/images/products/portrayal.webp'
    page.route(ref_url,lambda route:route.fulfill(path=str(photo_fixture),content_type='image/webp'))
    page.goto('http://127.0.0.1:5173/#/games')
    card=page.locator('.game-card').filter(has=page.get_by_role('heading',name='아줄 신트라의 스테인드글라스',exact=True))
    card.locator('img').scroll_into_view_if_needed()
    page.wait_for_function("(url)=>Array.from(document.querySelectorAll('.mini-cover img')).some(img=>img.src===url&&img.complete&&img.naturalWidth>0)",arg=ref_url)
    assert card.locator('img').get_attribute('src')==ref_url
    card.click()
    page.locator('.product-box-image').wait_for()
    assert page.locator('.product-box-image').get_attribute('src')==ref_url
    assert page.get_by_role('link',name='이미지 출처').is_visible()
    # Exercise the exact owner-confirmed UUID with an intentionally ambiguous title.
    manual=dict(seed[0],id='7d4b3de8-f83a-4460-afdf-17ca226f461f',title='티켓투라이드',english='')
    page.evaluate("(games)=>{localStorage.setItem('zozo-games-v1',JSON.stringify(games))}",clean+[manual])
    page.goto('http://127.0.0.1:5173/')
    page.goto('http://127.0.0.1:5173/#/games/'+manual['id'])
    page.wait_for_function("document.querySelector('.product-box-image')?.naturalWidth > 0")
    assert page.locator('.product-box-image').get_attribute('src').startswith('data:image/webp;base64,')
    assert not errors,errors
    browser.close()
    print('PASS: seven panels, 132 unique links, empty shelf registration/edit/delete, fit at five viewport sizes, zoom, mobile menu, filter, detail, Context theme persistence, not found')

