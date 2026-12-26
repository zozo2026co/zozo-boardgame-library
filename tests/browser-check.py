import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:5173/')
 page.locator('.game-box').first.wait_for()
 print('game boxes:',page.locator('.game-box').count())
 page.screenshot(path='desktop-preview.png',full_page=True)
 page.get_by_role('button',name='다음 폭').click()
 page.locator('.game-box').first.wait_for()
 assert page.locator('.game-box').count()==22
 assert 'minhwa-chaekgado-2-v18.png' in page.locator('.painting-image').get_attribute('src')
 page.screenshot(path='second-preview.png',full_page=True)
 for name in ['해녀','트렌스 유로파']:
  page.get_by_role('link',name=name+' 상세 보기').click()
  page.get_by_role('heading',name=name,exact=True).wait_for()
  page.go_back()
  page.get_by_role('button',name='다음 폭').click()
 page.get_by_role('button',name='다음 폭').click()
 page.locator('.game-box').first.wait_for()
 assert page.locator('.game-box').count()==22
 assert 'minhwa-chaekgado-3-v18.png' in page.locator('.painting-image').get_attribute('src')
 page.screenshot(path='third-preview.png',full_page=True)
 for name in ['사그라다','돌팔이 약장수','도블 동물원']:
  page.get_by_role('link',name=name+' 상세 보기').click()
  page.get_by_role('heading',name=name,exact=True).wait_for()
  assert page.locator('.rule-steps li').count()==3
  page.go_back()
  page.get_by_role('button',name='다음 폭').click()
  page.get_by_role('button',name='다음 폭').click()
 page.get_by_role('button',name='이전 폭').click()
 page.get_by_role('button',name='이전 폭').click()
 for name in ['테라포밍 마스','스트림스']:
  page.get_by_role('link',name=name+' 상세 보기').click()
  page.get_by_role('heading',name=name,exact=True).wait_for()
  page.go_back()
 assert page.get_by_role('link',name='도블 상세 보기').get_attribute('data-shape')=='round-tin'
 assert page.get_by_role('link',name='하나비 상세 보기').get_attribute('data-shape')=='square-tin'
 page.get_by_role('button',name='검색',exact=True).click()
 page.get_by_role('searchbox').fill('포트레이얼')
 assert page.locator('.game-box').count()==1
 page.get_by_role('button',name='초기화').click()
 page.locator('.game-box').first.wait_for()
 assert page.locator('.game-box').count()==22
 page.get_by_role('link',name='+ 게임 등록').first.click()
 page.get_by_role('button',name='저장하기').click()
 assert page.get_by_text('한글 게임명을 입력해 주세요.').is_visible()
 page.locator('#title').fill('테스트 게임')
 page.locator('#english').fill('Test Game')
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('link',name='테스트 게임').click()
 page.get_by_role('link',name='정보 수정').click()
 page.locator('#title').fill('테스트 수정')
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('heading',name='테스트 수정').wait_for()
 page.reload()
 page.get_by_role('heading',name='테스트 수정').wait_for()
 page.get_by_role('button',name='목록에서 삭제').click()
 page.get_by_role('button',name='계속').click()
 page.get_by_role('button',name='최종 삭제').click()
 page.get_by_text('132 / 132종').wait_for()
 page.get_by_role('searchbox').fill('no-such-game')
 page.get_by_text('조건에 맞는 게임이 없습니다.').wait_for()
 page.get_by_role('link',name='책가도',exact=True).click()
 page.get_by_role('button',name='어두운 테마로 전환').click()
 page.screenshot(path='dark-preview.png',full_page=True)
 page.get_by_role('button',name='밝은 테마로 전환').click()
 page.set_viewport_size({'width':390,'height':844})
 page.screenshot(path='mobile-preview.png',full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 page.evaluate("localStorage.setItem('zozo-games-v1','broken')")
 page.reload()
 page.get_by_text('목록을 불러올 수 없습니다').wait_for()
 page.get_by_role('button',name='초기 목록 복구').click()
 page.get_by_role('button',name='복구 확인').click()
 page.locator('.game-box').first.wait_for()
 page.locator('.game-box').first.wait_for()
 assert page.locator('.game-box').count()==22
 assert not errors,errors
 print('PASS: search, validation, create, read, edit, persistence, two-step delete, empty, theme, mobile, error recovery')
 browser.close()
