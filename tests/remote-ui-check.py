"""Browser integration against intercepted Supabase HTTP; NOT a live DB test."""
import os,json,base64,time
from pathlib import Path
from urllib.parse import parse_qs,urlparse
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
seed=json.loads((root/'public/games.json').read_text())
uid='11111111-1111-4111-8111-111111111111'
def b64(obj):return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip('=')
token=b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':uid,'aud':'authenticated','role':'authenticated','exp':int(time.time())+3600})+'.test'
user={'id':uid,'aud':'authenticated','role':'authenticated','is_anonymous':True,'app_metadata':{},'user_metadata':{},'created_at':'2026-12-23T00:00:00Z'}
session={'access_token':token,'token_type':'bearer','expires_in':3600,'expires_at':int(time.time())+3600,'refresh_token':'test-refresh-token','user':user}
db={}; initialized=False; fail_next=False; fail_reads=False; calls=[]
def handler(route):
 global initialized,fail_next
 request=route.request
 parsed=urlparse(request.url)
 path=parsed.path
 method=request.method
 calls.append((method,path))
 headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-expose-headers':'content-range'}
 def respond(obj,status=200):route.fulfill(status=status,headers=headers,content_type='application/json',body=json.dumps(obj,ensure_ascii=False))
 if method=='OPTIONS':respond({});return
 if path.endswith('/auth/v1/signup'):respond(session);return
 if path.endswith('/auth/v1/user'):respond(user);return
 if path.endswith('/rpc/zozo_initialize'):
  if not initialized:
   db.update({g['id']:g for g in json.loads(request.post_data)['p_games']});initialized=True
  respond(None);return
 if path.endswith('/rpc/zozo_replace'):
  db.clear();db.update({g['id']:g for g in json.loads(request.post_data)['p_games']});respond(None);return
 if path.endswith('/zozo_games'):
  if fail_reads and method=='GET':respond({"message":"테스트 조회 오류","code":"P0001"},400);return
  if fail_next:
   fail_next=False;respond({'message':'테스트 원격 요청 오류','code':'P0001'},400);return
  if method=='GET':respond([{'game':g} for g in db.values()]);return
  if method=='POST':
   game=json.loads(request.post_data)['game'];db[game['id']]=game;respond({'game':game},201);return
  id=parse_qs(parsed.query)['game_id'][0][3:]
  if method=='PATCH':
   game=json.loads(request.post_data)['game'];db[id]=game;respond({'game':game});return
  if method=='DELETE':db.pop(id);respond({'game_id':id});return
 respond({'message':'Unexpected test request'},404)

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page()
 page.route('https://zozo-test.supabase.co/**',handler)
 page.goto('http://127.0.0.1:5173/#/games')
 page.get_by_text('130 / 130종').wait_for()
 assert len(db)==130
 page.get_by_role('link',name='+ 게임 등록').first.click()
 page.locator('#title').fill('다다다')
 page.locator('#boxColor').select_option('ink')
 # Korean-only game: leave the original title blank.
 fail_next=True
 page.get_by_role('button',name='저장하기').click()
 page.get_by_text('저장하지 못했습니다. 테스트 원격 요청 오류').wait_for()
 assert len(db)==130
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('link',name='다다다').wait_for()
 assert len(db)==131
 assert next(g for g in db.values() if g['title']=='다다다')['boxColor']=='ink'
 page.goto('http://127.0.0.1:5173/')
 page.get_by_role('button',name='제7폭 연화 청자').click()
 page.get_by_role('link',name='다다다 상세 보기').click()
 page.get_by_role('link',name='정보 수정').click()
 assert page.locator('#boxColor').input_value()=='ink'
 page.locator('#boxColor').select_option('accent')
 page.locator('#title').fill('원격 수정')
 page.get_by_role('button',name='저장하기').click()
 page.get_by_role('heading',name='원격 수정').wait_for()
 page.reload()
 page.get_by_role('heading',name='원격 수정').wait_for()
 assert next(g for g in db.values() if g['title']=='원격 수정')['boxColor']=='accent'
 page.get_by_role('button',name='목록에서 삭제').click()
 page.get_by_role('button',name='계속').click()
 page.get_by_role('button',name='최종 삭제').click()
 page.get_by_text('130 / 130종').wait_for()
 assert len(db)==130
 fail_reads=True
 page.reload()
 page.get_by_role('heading',name='목록을 불러올 수 없습니다').wait_for()
 fail_reads=False
 page.get_by_role('button',name='다시 시도').click()
 page.get_by_text('130 / 130종').wait_for()
 page.goto('http://127.0.0.1:5173/#/not-found')
 page.get_by_text('페이지를 찾을 수 없습니다.').wait_for()
 assert {'GET','POST','PATCH','DELETE'} <= {m for m,path in calls if path.endswith('/zozo_games')}
 assert page.evaluate("localStorage.getItem('zozo-games-v1')") is None
 browser.close()
 print('PASS: simulated Supabase HTTP (remote list/create/update/delete, reload, failure/retry, 404; no local CRUD fallback)')
