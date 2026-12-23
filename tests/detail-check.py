import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 page.goto('http://127.0.0.1:5173/')
 page.route('https://**/*',lambda route:route.abort())
 page.get_by_role('link',name='아줄 상세 보기').click()
 page.get_by_text('제품 사진을 불러오지 못했습니다.').wait_for()
 assert page.get_by_role('link',name='이미지 출처').get_attribute('href').startswith('https://')
 page.get_by_role('heading',name='간단한 룰').wait_for()
 assert page.locator('.rule-steps li').count()==3
 assert page.locator('.game-facts').get_by_text('2~4명').is_visible()
 assert page.locator('.rule-sources a').count()>0
 page.screenshot(path='detail-preview.png',full_page=True)
 page.get_by_role('link',name='정보 수정').click()
 page.locator('#title').wait_for()
 assert page.get_by_text('간단한 룰',exact=True).count()==0
 page.locator('#title').fill('아줄 테스트')
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('heading',name='아줄 테스트').wait_for()
 assert page.locator('.rule-steps li').count()==3
 page.reload()
 page.get_by_role('heading',name='아줄 테스트').wait_for()
 page.get_by_role('link',name='+ 게임 등록').first.click()
 page.locator('#title').fill('신규 확인')
 page.locator('#english').fill('New check')
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('link',name='신규 확인').click()
 page.get_by_text('아직 확인된 정보가 없습니다.').wait_for()
 browser.close()
 print('PASS: detail, rules, source, read-only, personal edits, new item empty detail')
