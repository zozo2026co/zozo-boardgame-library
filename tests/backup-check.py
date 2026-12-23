import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://127.0.0.1:5173/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
    context=b.new_context(accept_downloads=True,viewport={'width':1440,'height':1000})
    page=context.new_page()
    page.goto(url)
    page.get_by_role('link',name='소장 목록',exact=True).click()
    page.get_by_role('link',name='백업·복원').click()
    page.get_by_role('heading',name='자료 백업 및 복원').wait_for()
    with page.expect_download() as dl:
        page.get_by_role('button',name='JSON 백업 저장').click()
    path=dl.value.path();data=json.loads(path.read_text())
    assert len(data['games'])==132 and data['format']=='zozo-boardgame-library'
    page.locator('#backup-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'not json'})
    page.get_by_role('alert').wait_for()
    assert '올바른 JSON' in page.get_by_role('alert').inner_text()
    data['games'][0]['title']='변경된 아줄'
    new={**data['games'][0],'id':'new-from-backup','title':'다른 컴퓨터에서 등록','english':'Backup Test','image':''}
    data['games'].append(new)
    payload=json.dumps(data,ensure_ascii=False).encode('utf-8')
    page.locator('#backup-file').set_input_files({'name':'incoming.json','mimeType':'application/json','buffer':payload})
    page.get_by_role('heading',name='백업 검토').wait_for()
    page.get_by_role('button',name='새 게임만 추가').click()
    assert page.evaluate("""()=>{const g=JSON.parse(localStorage.getItem('zozo-games-v1'));return g.length===133&&g[0].title==='아줄'&&g.some(x=>x.id==='new-from-backup')}""")
    # Different (fresh) computer: full restore requires exporting current list and explicit confirmation.
    context2=b.new_context(accept_downloads=True,viewport={'width':1440,'height':1000})
    second=context2.new_page();second.goto(url+'#/backup')
    second.get_by_role('heading',name='자료 백업 및 복원').wait_for()
    second.locator('#backup-file').set_input_files({'name':'incoming.json','mimeType':'application/json','buffer':payload})
    second.get_by_role('button',name='백업 전체 복원').click()
    assert second.get_by_role('button',name='확인 후 전체 복원').is_disabled()
    with second.expect_download() as current:
        second.get_by_role('button',name='현재 목록 먼저 백업').click()
    assert len(json.loads(current.value.path().read_text())['games'])==132
    assert second.get_by_role('button',name='확인 후 전체 복원').is_disabled()
    second.get_by_role('checkbox').check()
    second.screenshot(path=str(root/'design-review'/'backup-screen.png'),full_page=True)
    second.get_by_role('button',name='확인 후 전체 복원').click()
    second.reload();second.get_by_text('현재 소장 목록 133종을 백업합니다.').wait_for()
    assert second.evaluate("""()=>{const g=JSON.parse(localStorage.getItem('zozo-games-v1'));return g.length===133&&g[0].title==='변경된 아줄'&&g.some(x=>x.id==='new-from-backup')}""")
    assert not second.get_by_role('alert').count()
    b.close()
    print('PASS: JSON download, malformed import rejection, non-overwriting merge, fresh browser restore, pre-restore backup, explicit confirmation, reload.')
