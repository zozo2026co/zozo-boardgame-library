"""Check a brand-new, isolated anonymous visitor against the real Supabase project."""
from playwright.sync_api import sync_playwright, expect
import re

with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':900})
    page=context.new_page()
    page.goto('http://127.0.0.1:4173/')
    try:
        expect(page.locator('.gallery-title span')).to_have_text(re.compile(r"220\s*종의 소장품"), timeout=60000)
    except Exception:
        print("Visible headings:", page.locator('h1,h2').all_text_contents())
        print("Gallery count:", page.locator('.gallery-title span').all_text_contents())
        print("Visible alerts:", page.get_by_role('alert').all_text_contents())
        print("Footer:", page.locator('footer').all_text_contents())
        raise
    page.get_by_role('button',name='제9폭 매화 문방').wait_for()
    for number, title, n in [(1,'채색 화조',22),(2,'석록 청화',22),(3,'청금 모란',22),(4,'진홍 금채',22),(5,'자운 화초',22),(6,'비취 매화',22),(7,'황갈빛 연화 청자',29),(8,'모란 청화',30),(9,'매화 문방',29)]:
        page.get_by_role('button',name=f'제{number}폭 {title}').click()
        page.locator('.artwork-ready').wait_for()
        selector='.painted-game' if number<=6 else '.future-box'
        assert page.locator(selector).count()==n
        assert page.locator('.painted-vacancy').count()==0
        page.wait_for_function("Array.from(document.querySelectorAll('.painting-canvas img')).every(img=>img.complete && img.naturalWidth>0)")
    page.reload()
    try:
        expect(page.locator('.gallery-title span')).to_have_text(re.compile(r"220\s*종의 소장품"), timeout=60000)
    except Exception:
        print("Visible headings:", page.locator('h1,h2').all_text_contents())
        print("Gallery count:", page.locator('.gallery-title span').all_text_contents())
        print("Visible alerts:", page.get_by_role('alert').all_text_contents())
        print("Footer:", page.locator('footer').all_text_contents())
        raise
    page.get_by_role('button',name='제9폭 매화 문방').wait_for()
    context.close()
    browser.close()
    print('PASS: fresh real Supabase guest automatically sees 220 games and panels 1–9; reload preserves the collection.')
