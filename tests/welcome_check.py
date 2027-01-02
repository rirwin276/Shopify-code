"""Isolated Liquid + Chromium regression check. Requires python-liquid and Playwright."""
from pathlib import Path
from liquid import Environment, DictLoader
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
section=(root/'sections/private-store-collection-catalog.liquid').read_text()
admin=(root/'sections/admin-powers-page.liquid').read_text()
env=Environment(loader=DictLoader({f.stem:f.read_text() for f in (root/'snippets').glob('ss-*welcome.liquid')} | {'ss-new-store-admin':(root/'snippets/ss-new-store-admin.liquid').read_text()}))
catalog=env.parse(section[section.index('  {% liquid\n    assign ss_building_now'):section.index('  {% if ss_building_now or ss_owner_guide or private_handle')]+'{% endif %}')
note=env.parse(admin[admin.index('      {% if is_admin_for_shop and customer and is_outreach_demo == false'):admin.index('      {%- if is_prospect_demo_candidate -%}',admin.index('ss_note_eligible'))])
def render(role,team=1,user=8):
    handle='store-'+str(team)
    customer=dict(id=user,tags={'admin':['storefront-admin--'+handle],'legacy':['b2b-admin-'+handle],'platform':['super-admin']}.get(role,[]))
    profile=dict(status=dict(value='building' if role=='building' else 'active'),owner_customer_id=dict(value='gid://shopify/Customer/8' if role=='owner' else '12'))
    collection=dict(id=team,title='Team '+str(team),products=[],published_at='2026-12-15 00:00:00 UTC' if team==0 else '2027-01-03 00:00:00 UTC')
    level='admin' if role in ('admin','legacy','owner','platform','building') else role
    context=dict(customer=customer,private_access=level,private_handle=handle,collection=collection,ss_store=profile,collections={handle:collection},collection_handle=handle,shop_handle=handle,shop_meta=profile,is_admin_for_shop=level=='admin',is_outreach_demo=False)
    html=catalog.render(context)
    assert ('ss-store-welcome' in note.render(context)) == (team>0 and role in ('admin','legacy','owner')), role
    if level in ('admin','preview') and role!='building':
        assert 'data-ss-gear-ready="'+handle+'"' in html
    if role=='building': assert 'data-ss-progress' in html
    if level=='member': assert 'Admin Powers' not in html
    return '<meta name="viewport" content="width=device-width,initial-scale=1">'+html

def run():
    import os
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
        for width in (390,1366):
            page=browser.new_page(viewport=dict(width=width,height=844))
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.route('https://test.invalid/**',lambda route:route.fulfill(content_type='text/html',body=html))
            cases=[('admin',0,8,False),('platform',1,8,False),('preview',1,8,False),('building',1,8,False),('member',0,8,True),('member',1,8,False),('member',1,9,True),('member',1,9,False),('admin',1,8,True),('admin',1,8,False),('admin',2,8,True),('owner',3,8,True),('legacy',4,8,True),('admin',1,9,True)]
            for i,(role,team,user,expected) in enumerate(cases):
                html=render(role,team,user)
                page.goto('https://test.invalid/'+str(i))
                button=page.get_by_role('button',name='Dismiss welcome')
                assert button.is_visible()==expected,(role,team,user,expected)
                if expected:
                    assert page.evaluate('document.body.scrollWidth<=innerWidth')
                    if user==9:
                        button.click()
                        assert not button.is_visible()
            page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
            html=render('member',5,22)
            page.goto('https://test.invalid/blocked')
            assert not page.locator('.ss-first-gear').is_visible()
            assert not errors,errors
            print(width,'passed',len(cases)+1,'visits')
            page.close()
        browser.close()
if __name__=='__main__':run()
