import json, base64, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect

uid='11111111-1111-4111-8111-111111111111'
def b64(obj): return base64.urlsafe_b64encode(json.dumps(obj).encode()).decode().rstrip('=')
token=b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':uid,'aud':'authenticated','role':'authenticated','exp':int(time.time())+3600})+'.test'
user={'id':uid,'aud':'authenticated','role':'authenticated','is_anonymous':True,'app_metadata':{},'user_metadata':{},'created_at':'2026-12-29T00:00:00Z'}
session={'access_token':token,'token_type':'bearer','expires_in':3600,'expires_at':int(time.time())+3600,'refresh_token':'fake-test-token','user':user}
db={}; initialized=False; fail_reads=True; fail_write=False; empty=False; calls=[]
def handler(route):
 global initialized
 req=route.request; u=urlparse(req.url); path=u.path; method=req.method
 if u.hostname=='127.0.0.1': return route.continue_()
 # All nonlocal requests are intercepted: never contact production DB, auth or image host.
 headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-expose-headers':'content-range'}
 def respond(obj,status=200): route.fulfill(status=status,headers=headers,content_type='application/json',body=json.dumps(obj,ensure_ascii=False))
 if not ('/auth/v1/' in path or '/rest/v1/' in path): return route.abort()
 calls.append((method,path))
 if method=='OPTIONS': return respond({})
 if path.endswith('/auth/v1/signup') or path.endswith('/auth/v1/token'): return respond(session)
 if path.endswith('/auth/v1/user'): return respond(user)
 if path.endswith('/rpc/zozo_initialize'):
  if not initialized:
   db.update({g['id']:g for g in json.loads(req.post_data)['p_games']});initialized=True
  return respond(None)
 if path.endswith('/zozo_games'):
  if method=='GET':
   if fail_reads:
    time.sleep(.35);return respond({'message':'검증용 조회 실패','code':'P0001'},400)
   return respond([] if empty else [{'game':g} for g in db.values()])
  if fail_write and method=='POST':return respond({'message':'검증용 저장 실패','code':'P0001'},400)
  if method=='POST':
   payload=json.loads(req.post_data)
   if isinstance(payload,list):
    for row in payload: db.setdefault(row['game_id'],row['game'])
    return respond(None,201)
   game=payload['game'];db[game['id']]=game;return respond({'game':game},201)
  gid=parse_qs(u.query).get('game_id',['eq.'])[0][3:]
  if method=='PATCH':
   if gid in db:db[gid]=json.loads(req.post_data)['game']
   return respond([{'game_id':gid}])
  if method=='DELETE':
   db.pop(gid,None);return respond([{'game_id':gid}])
 return respond({'message':'Unexpected test request'},404)

url='http://127.0.0.1:4173/'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(service_workers='block');page=c.new_page()
 page.route('**/*',handler)
 page.goto(url+'#/games',wait_until='domcontentloaded')
 expect(page.get_by_text('게임 목록을 불러오는 중입니다.',exact=True)).to_be_visible()
 print('PASS: loading UI while request pending',flush=True)
 expect(page.get_by_role('heading',name='목록을 불러올 수 없습니다')).to_be_visible()
 expect(page.get_by_text('검증용 조회 실패',exact=True)).to_be_visible()
 assert page.get_by_role('button',name='다시 시도').is_visible()
 for path in ['#/','#/games/new','#/games/azul','#/games/azul/edit','#/backup']:
  page.goto(url+path)
  expect(page.get_by_role('heading',name='목록을 불러올 수 없습니다')).to_be_visible()
 print('PASS: common error UI for six data routes; error text and retry button',flush=True)
 fail_reads=False
 page.get_by_role('button',name='다시 시도').click()
 expect(page.get_by_role('heading',name='자료 백업 및 복원')).to_be_visible(timeout=20000)
 page.goto(url+'#/games')
 expect(page.get_by_role('heading',name='소장 목록',exact=True)).to_be_visible()
 n=len(db);assert n>0
 print('PASS: retry restored successful list, mock count',n,flush=True)
 page.get_by_role('searchbox').fill('ZZZ-검증용-없음')
 expect(page.get_by_role('heading',name='조건에 맞는 게임이 없습니다.')).to_be_visible()
 page.get_by_role('button',name='전체 보기').click()
 expect(page.get_by_text(f'{n} / {n}종',exact=True)).to_be_visible()
 print('PASS: empty search and reset',flush=True)
 page.goto(url+'#/games/new')
 page.locator('#title').fill('검증용 오류 처리 게임')
 fail_write=True
 page.get_by_role('button',name='저장하기').click()
 expect(page.get_by_role('alert')).to_contain_text('저장하지 못했습니다. 검증용 저장 실패')
 expect(page.get_by_role('button',name='저장하기')).to_be_enabled()
 expect(page.locator('#title')).to_have_value('검증용 오류 처리 게임')
 assert len(db)==n
 print('PASS: save error visible, input preserved, submit re-enabled, no record added',flush=True)
 fail_write=False
 page.goto(url+'#/games/absent-test-id')
 expect(page.get_by_role('heading',name='등록된 게임을 찾을 수 없습니다.')).to_be_visible()
 print('PASS: missing detail empty state',flush=True)
 empty=True
 page.goto(url+'#/games');page.reload()
 expect(page.get_by_text('0 / 0종',exact=True)).to_be_visible(timeout=20000)
 expect(page.get_by_role('heading',name='조건에 맞는 게임이 없습니다.')).to_be_visible()
 print('PASS: empty collection successful response',flush=True)
 assert len(db)==n
 c.close();b.close()
 print('ALL STATE TESTS PASS; production requests blocked; test DB in memory only',flush=True)
