"""Check a brand-new, isolated anonymous visitor against the real Supabase project."""
from playwright.sync_api import sync_playwright, expect
import re

with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':900})
    page=context.new_page()
    page.goto('http://127.0.0.1:4173/')
    try:
        expect(page.locator('.gallery-title span')).to_have_text(re.compile(r"222\s*종의 소장품"), timeout=60000)
    except Exception:
        print("Visible headings:", page.locator('h1,h2').all_text_contents())
        print("Gallery count:", page.locator('.gallery-title span').all_text_contents())
        print("Visible alerts:", page.get_by_role('alert').all_text_contents())
        print("Footer:", page.locator('footer').all_text_contents())
        raise
    page.get_by_role('button',name='제9폭 매화 문방').wait_for()
    for number, title, n in [(1,'채색 화조',22),(2,'석록 청화',22),(3,'청금 모란',22),(4,'진홍 금채',22),(5,'자운 화초',22),(6,'비취 매화',22),(7,'황갈빛 연화 청자',29),(8,'모란 청화',30),(9,'매화 문방',29),(10,'쪽빛 동백',2)]:
        page.get_by_role('button',name=f'제{number}폭 {title}').click()
        page.locator('.artwork-ready').wait_for()
        selector='.painted-game' if number<=6 else '.future-box'
        assert page.locator(selector).count()==n
        assert page.locator('.painted-vacancy').count()==0
        if 7<=number<=9:
            expected_dividers={7:5,8:7,9:5}[number]
            posts=page.locator('.draft-divider .wood-post')
            assert posts.count()==expected_dividers
            assert all(r['w']>0 and r['h']>0 for r in posts.evaluate_all("els=>els.map(e=>({w:e.offsetWidth,h:e.offsetHeight}))"))
            assert all(r['w']>0 and r['h']>0 for r in page.locator('.draft-divider .wood-cap').evaluate_all("els=>els.map(e=>({w:e.offsetWidth,h:e.offsetHeight}))"))
            print(f'PASS: panel {number}, {expected_dividers} restored vertical dividers.')
            stats=page.locator('.draft-box[data-size=small] .compact-title').evaluate_all("""els=>els.map(e=>{
              const s=getComputedStyle(e), parent=e.closest('.standing-art,.slim-art,.sprite-box-face,.vessel');
              return {actual:parseFloat(s.fontSize),expected:parseFloat(s.getPropertyValue('--compact-font'))*1.18*parent.clientWidth/100,width:e.getBoundingClientRect().width/parent.getBoundingClientRect().width};
            })""")
            assert stats and all(abs(s['actual']-s['expected'])<1.1 and s['width']<=.83 for s in stats),stats

        page.wait_for_function("Array.from(document.querySelectorAll('.painting-canvas img')).every(img=>img.complete && img.naturalWidth>0)")
    page.get_by_role('button',name='제9폭 매화 문방').click()
    expect(page.locator('[data-game="ticket-ride-10th"]')).to_be_visible()
    for width,height in [(1440,900),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        label=page.locator('[data-game="candidate-76"] .standing-title')
        expect(label).to_have_text('카멜레온')
        assert label.evaluate("e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length===1 && e.scrollWidth<=e.clientWidth+1}")
    page.set_viewport_size({'width':1440,'height':900})
    page.reload()
    try:
        expect(page.locator('.gallery-title span')).to_have_text(re.compile(r"222\s*종의 소장품"), timeout=60000)
    except Exception:
        print("Visible headings:", page.locator('h1,h2').all_text_contents())
        print("Gallery count:", page.locator('.gallery-title span').all_text_contents())
        print("Visible alerts:", page.get_by_role('alert').all_text_contents())
        print("Footer:", page.locator('footer').all_text_contents())
        raise
    page.get_by_role('button',name='제9폭 매화 문방').wait_for()
    # Record the live external image availability separately from core CRUD.
    # A temporary reference-host outage must not prevent the SPA from deploying.
    page.goto('http://127.0.0.1:4173/#/games')
    page.get_by_text('222 / 222종',exact=True).wait_for(timeout=60000)
    print('PHOTO AUDIT:',page.evaluate("""async () => {
      const cards = [...document.querySelectorAll('.game-card')].filter(c=>c.getAttribute('href')?.includes('candidate-')||['#/games/gravitrax','#/games/forbidden-city','#/games/heckmeck','#/games/terraforming-mars-amazonis','#/games/streams-metro','#/games/ticket-ride-10th'].includes(c.getAttribute('href')));
      const entries=cards.map(c=>({title:c.querySelector('h2')?.textContent,src:c.querySelector('img')?.src}));
      let loaded=[],unavailable=[],missing=[];
      for(let i=0;i<entries.length;i+=15){
        await Promise.all(entries.slice(i,i+15).map(e=>{if(!e.src){missing.push(e.title);return;}return new Promise(resolve=>{const img=new Image();img.referrerPolicy='no-referrer';let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);(ok?loaded:unavailable).push(e.title);resolve();};const timer=setTimeout(()=>finish(false),7000);img.onload=()=>finish(img.naturalWidth>0);img.onerror=()=>finish(false);img.src=e.src;});}));
      }
      return {checked:entries.length,loaded:loaded.length,unavailable,missing};
    }"""))
    page.goto('http://127.0.0.1:4173/#/games/catan')
    expect(page.get_by_role('heading',name='카탄',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/catan\.webp$'))
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1536")
    page.goto('http://127.0.0.1:4173/#/games/ticket-ride-10th')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/ticket-ride-10th\.jpg
    expect(page.get_by_role('heading',name='트렌스 유로파',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/trans-europa\.webp$'))
    expect(page.get_by_text('약 30분',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/candidate-25')
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible(timeout=60000)
    # Verify series navigation and corrected title actually render in the SPA.
    page.goto('http://127.0.0.1:4173/#/games/terraforming-mars')
    expect(page.get_by_role('heading',name='보유 확장판 (4)')).to_be_visible(timeout=60000)
    page.get_by_role('link',name='테라포밍 마스: 격동',exact=True).click()
    expect(page.get_by_role('heading',name='테라포밍 마스: 격동',exact=True)).to_be_visible()
    expect(page.locator('.game-series').get_by_role('link',name='테라포밍 마스',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/haenyeo')
    expect(page.get_by_role('heading',name='보유 확장판 (1)')).to_be_visible(timeout=60000)
    page.goto('http://127.0.0.1:4173/#/games/candidate-51')
    expect(page.get_by_role('heading',name='사냥꾼과 채집가',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('Jäger und Sammler')
    page.goto('http://127.0.0.1:4173/#/games/candidate-60')
    expect(page.get_by_role('heading',name='진년',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('In the Year of the Dragon')
    page.goto('http://127.0.0.1:4173/#/games/candidate-127')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/buffalo-chess\.webp$'),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1229")
    print('PASS: owner-provided Buffalo Chess photo is rendered.')
    print('PASS: corrected Korean titles and owned expansion links.')
    context.close()
    browser.close()
    print('PASS: fresh real Supabase guest automatically sees 222 games and panels 1–10; reload preserves the collection.')
),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth > 0")
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/princes-florence')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/princes-florence\.webp
    expect(page.get_by_role('heading',name='트렌스 유로파',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/trans-europa\.webp$'))
    expect(page.get_by_text('약 30분',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/candidate-25')
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible(timeout=60000)
    # Verify series navigation and corrected title actually render in the SPA.
    page.goto('http://127.0.0.1:4173/#/games/terraforming-mars')
    expect(page.get_by_role('heading',name='보유 확장판 (4)')).to_be_visible(timeout=60000)
    page.get_by_role('link',name='테라포밍 마스: 격동',exact=True).click()
    expect(page.get_by_role('heading',name='테라포밍 마스: 격동',exact=True)).to_be_visible()
    expect(page.locator('.game-series').get_by_role('link',name='테라포밍 마스',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/haenyeo')
    expect(page.get_by_role('heading',name='보유 확장판 (1)')).to_be_visible(timeout=60000)
    page.goto('http://127.0.0.1:4173/#/games/candidate-51')
    expect(page.get_by_role('heading',name='사냥꾼과 채집가',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('Jäger und Sammler')
    page.goto('http://127.0.0.1:4173/#/games/candidate-60')
    expect(page.get_by_role('heading',name='진년',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('In the Year of the Dragon')
    page.goto('http://127.0.0.1:4173/#/games/candidate-127')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/buffalo-chess\.webp$'),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1229")
    print('PASS: owner-provided Buffalo Chess photo is rendered.')
    print('PASS: corrected Korean titles and owned expansion links.')
    context.close()
    browser.close()
    print('PASS: fresh real Supabase guest automatically sees 222 games and panels 1–10; reload preserves the collection.')
),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1083")
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/tweegles')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/tweegles\.png
    expect(page.get_by_role('heading',name='트렌스 유로파',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/trans-europa\.webp$'))
    expect(page.get_by_text('약 30분',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/candidate-25')
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible(timeout=60000)
    # Verify series navigation and corrected title actually render in the SPA.
    page.goto('http://127.0.0.1:4173/#/games/terraforming-mars')
    expect(page.get_by_role('heading',name='보유 확장판 (4)')).to_be_visible(timeout=60000)
    page.get_by_role('link',name='테라포밍 마스: 격동',exact=True).click()
    expect(page.get_by_role('heading',name='테라포밍 마스: 격동',exact=True)).to_be_visible()
    expect(page.locator('.game-series').get_by_role('link',name='테라포밍 마스',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/haenyeo')
    expect(page.get_by_role('heading',name='보유 확장판 (1)')).to_be_visible(timeout=60000)
    page.goto('http://127.0.0.1:4173/#/games/candidate-51')
    expect(page.get_by_role('heading',name='사냥꾼과 채집가',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('Jäger und Sammler')
    page.goto('http://127.0.0.1:4173/#/games/candidate-60')
    expect(page.get_by_role('heading',name='진년',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('In the Year of the Dragon')
    page.goto('http://127.0.0.1:4173/#/games/candidate-127')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/buffalo-chess\.webp$'),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1229")
    print('PASS: owner-provided Buffalo Chess photo is rendered.')
    print('PASS: corrected Korean titles and owned expansion links.')
    context.close()
    browser.close()
    print('PASS: fresh real Supabase guest automatically sees 222 games and panels 1–10; reload preserves the collection.')
),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth > 0")
    assert page.locator('.product-photo-link').evaluate("e=>parseFloat(getComputedStyle(e).getPropertyValue('--photo-zoom'))===2.65 && getComputedStyle(e).overflow==='hidden'")
    print('PASS: anniversary and Florence photos, Tweegles crop zoom and details.')
    page.goto('http://127.0.0.1:4173/#/games/trans-europa')
    expect(page.get_by_role('heading',name='트렌스 유로파',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/trans-europa\.webp$'))
    expect(page.get_by_text('약 30분',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/candidate-25')
    expect(page.get_by_role('heading',name='간단한 룰')).to_be_visible(timeout=60000)
    # Verify series navigation and corrected title actually render in the SPA.
    page.goto('http://127.0.0.1:4173/#/games/terraforming-mars')
    expect(page.get_by_role('heading',name='보유 확장판 (4)')).to_be_visible(timeout=60000)
    page.get_by_role('link',name='테라포밍 마스: 격동',exact=True).click()
    expect(page.get_by_role('heading',name='테라포밍 마스: 격동',exact=True)).to_be_visible()
    expect(page.locator('.game-series').get_by_role('link',name='테라포밍 마스',exact=True)).to_be_visible()
    page.goto('http://127.0.0.1:4173/#/games/haenyeo')
    expect(page.get_by_role('heading',name='보유 확장판 (1)')).to_be_visible(timeout=60000)
    page.goto('http://127.0.0.1:4173/#/games/candidate-51')
    expect(page.get_by_role('heading',name='사냥꾼과 채집가',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('Jäger und Sammler')
    page.goto('http://127.0.0.1:4173/#/games/candidate-60')
    expect(page.get_by_role('heading',name='진년',exact=True)).to_be_visible(timeout=60000)
    expect(page.locator('.detail-english')).to_have_text('In the Year of the Dragon')
    page.goto('http://127.0.0.1:4173/#/games/candidate-127')
    expect(page.locator('.product-box-image')).to_have_attribute('src',re.compile(r'/images/products/buffalo-chess\.webp$'),timeout=60000)
    page.wait_for_function("document.querySelector('.product-box-image').naturalWidth === 1229")
    print('PASS: owner-provided Buffalo Chess photo is rendered.')
    print('PASS: corrected Korean titles and owned expansion links.')
    context.close()
    browser.close()
    print('PASS: fresh real Supabase guest automatically sees 222 games and panels 1–10; reload preserves the collection.')
