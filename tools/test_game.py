"""Run offline Chromium UI and asset checks. Requires Playwright and Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json
import shutil

project = Path(__file__).resolve().parents[1]
url = (project / "index.html").as_uri()
catalog_text = (project / 'catalog.js').read_text()
data = json.loads(catalog_text.removeprefix('window.GA_DATA = ').strip().removesuffix(';'))
issues = []

def choose(page, code):
    page.locator('#programme').click()
    page.locator(f'[data-task="p{code.replace(".", "")}"]').click()

def mode(page, name):
    page.locator('#settings').click()
    page.locator('#mode').select_option(label=name)
    page.locator('#options').get_by_role('button', name='Zurück').click()

def resolved(page, passed=True):
    page.locator('#finish').click()
    prefix = 'Bestanden' if passed else 'Nicht bestanden'
    assert page.locator('#report h2').inner_text().startswith(prefix), page.locator('#report').inner_text()
    page.locator('#result').get_by_role('button',name='Schließen').click()

def old_action(page, id):
    page.locator(f'#controls [data-command="{id}"]').click()

def verb(page, name):
    page.locator(f'[data-verb="{name}"]').click()

def legacy_inventory(page):
    old_action(page,'Halle')
    for group, items in [('G1',['Handschuhe','Leuchte']),('G2',['Abspannseile','Leitungsroller','Abgasschlauch']),('Regal',['Flatterband','Verbraucher'])]:
        old_action(page,group)
        verb(page,'Nimm')
        for item in items:
            old_action(page,item)
        old_action(page,'Schliessen')
    old_action(page,'Hof')
    old_action(page,'Station')

def use(page, id, item=None):
    if item: page.locator(f'[data-gear="{item}"]').click()
    else: verb(page,'Benutze')
    old_action(page,'a'+str(id))

def play_modern(page, entry):
    choose(page,entry['code'])
    assert page.locator('#room').inner_text() == entry['roomName']
    for number,(item,label) in enumerate(entry['steps']):
        if entry['room']=='leitern' and 'Anstellwinkel' in label:
            page.locator('[data-command="angle:up"]').click()
            page.locator('[data-command="angle:apply"]').click()
            continue
        page.locator(f'[data-item="item:{entry["items"].index(item)}"]').click()
        if entry['code']=='6.3.5':
            zone = ['eyes','ears','mouth','torso','hands','zip','boots'][number]
            page.locator(f'[data-command="ppe-zone:{zone}"]').click()
        if entry['code']=='6.3.4':
            for key in [['ppe'],['flange','disc','guard'],['power'],['stance','speed','cut'],['off','stop','rest']][number]:
                page.locator(f'[data-command="pipe:{key}"]').click()
        if entry['code']=='6.3.3':
            for key in [['ppe'],['metal','lock','power'],['clamp'],['square','stroke','check']][number]:
                page.locator(f'[data-command="pipe:{key}"]').click()
        if entry['code']=='6.3.2':
            for key in [['orient','tension'],['pads','clamp'],['near','stroke','stroke','stroke','check']][number]:
                page.locator(f'[data-command="pipe:{key}"]').click()
        if entry['code']=='6.3.1':
            for _ in range(3 if number==2 else 1):
                page.locator('[data-command="metal-rod:apply"]').click()
        if entry['code'] in ('8.2','8.3'):
            keys = ['anchor','couple','outlet','assist','lower','power'] if entry['code']=='8.2' else ['anchor','couple','outlet','lower','power']
            page.locator(f'[data-command="pump:{keys[number]}"]').click()
        if entry['code'] in ('6.2.1','6.2.2'):
            for key in [['ppe'],['bit'],['drill' if entry['code']=='6.2.1' else 'strike'],['place','start']][number]:
                page.locator(f'[data-command="hammer:{key}"]').click()
        if entry['code']=='6.1.6':
            for key in [['center'],['square'],['insert'],['top','bottom'],['top','bottom']][number]:
                page.locator(f'[data-command="rod:{key}"]').click()
        if entry['code']=='6.1.5':
            for key in [[],['left','right'],['nail-0','nail-1','nail-2','nail-3','explain']][number]:
                page.locator(f'[data-command="joint:{key}"]').click()
        if entry['code']=='6.1.4':
            for key in [[],['guide'],['full']*3,['square']][number]:
                page.locator(f'[data-command="wood-saw:{key}"]').click()
        if entry['code']=='4.7' and number==1:
            for key in ['anchor','guide','wrap','wrap','wrap','close']:
                page.locator(f'[data-command="head:{key}"]').click()
        if entry['code']=='4.6' and number>=1:
            action = 'tie' if number==1 else 'pull'
            for side in ['left','right']:
                page.locator(f'[data-command="foot:{action}:{side}"]').click()
        if entry['code']=='4.5':
            for key in ['90'] if number==0 else ['left','right']:
                page.locator(f'[data-command="abutment:{key}"]').click()
        if entry['code']=='3.9' and number==3:
            for key in ['tighten','back','wire']:
                page.locator(f'[data-command="shackle:{key}"]').click()
        if entry['code'] in ('3.3','3.6') and number>=2:
            keys = ['finish'] if number==3 else (
                ['forward']*3+['across']*3 if entry['code']=='3.3' else ['forward']*6)
            for key in keys:
                page.locator(f'[data-command="lash:{key}"]').click()
        if entry['code'] in ('3.4','3.5'):
            page.locator('[data-command="log:a"]').click()
        if entry['code']=='3.2':
            for key in [['loop']*3,['wrap']*3+['tight'],['long']][number]:
                page.locator(f'[data-command="coil:{key}"]').click()
        decision = page.locator('[data-command="decision:a"]')
        if decision.count():
            decision.click()
        if entry['code']=='3.1':
            for key in [['left'],['right'],['parallel','long']][number]:
                page.locator(f'[data-command="knot:{key}"]').click()
        if entry['code']=='4.8' and number==2:
            page.locator('[data-command="grip:sprosse"]').click()
        if entry['code']=='4.1' and number==2:
            for side in ['links','rechts']:
                page.locator(f'[data-command="pin:{side}"]').click()
        if entry['code']=='8.5':
            for key in {1:['hebel','tablette','patrone'],2:['verschluss'],3:['leine']}.get(number,[]):
                page.locator(f'[data-command="vest:{key}"]').click()
        if entry['code']=='8.4':
            for key in {2:['gerade'],3:['215','246']}.get(number,[]):
                page.locator(f'[data-command="cross:{key}"]').click()
        if entry['code']=='8.1':
            for key in {0:['2'],2:['land','dicht']}.get(number,[]):
                page.locator(f'[data-command="sand:{key}"]').click()
        if entry['mode']=='sequence':
            page.locator(f'#controls [data-command="step:{number}"]').click()
    resolved(page)

for file in data['sprites'].values():
    with Image.open(project/file) as im:
        alpha = im.convert('RGBA').getchannel('A')
        assert alpha.getextrema() == (0,255), file
for entry in data['tasks']:
    assert (project/'assets'/'rooms'/f'{entry["room"]}-scene.webp').exists()
    assert all(item in entry['items'] for item,_ in entry['steps'])
for person in ('helfer','ausbilder','stationshelfer'):
    for action, count in data['frames'].items():
        with Image.open(project/'assets'/'people'/f'{person}-{action}.png') as im:
            assert im.size == (count*40,48)
assert (project/'assets'/'rooms'/'schadenstelle.webp').is_file()
with Image.open(project/'assets'/'people'/'helfer-run.png') as im:
    assert im.size == (160,48)
helmet_frames = 0
for sheet in sorted((project/'assets'/'people').glob('*.png')):
    with Image.open(sheet) as image:
        for x in range(0,image.width,40):
            helmet = image.convert('RGBA').crop((x,0,x+40,13))
            yellow = sum(a>128 and r>130 and g>100 and b<g*.73 and r<g*1.52
                         for r,g,b,a in helmet.getdata())
            assert yellow >= 12, (sheet.name, x//40)
            helmet_frames += 1
print(f'Yellow helmet pixels verified in {helmet_frames} character frames')
print(f'Assets: {len(data["sprites"])} separate PNGs with alpha; 10 room backgrounds, 1 case photo; 31 animation sheets')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1366,'height':900})
    page.on('pageerror', lambda error: issues.append(str(error)))
    page.on('requestfailed', lambda request: issues.append(request.url))
    page.goto(url)
    assert page.locator('[data-task]').count()==56
    for entry in data['tasks']:
        if entry['code'] not in {'5.1','5.2'}: play_modern(page,entry)
    print('Desktop: all 54 new scenarios completed')
    choose(page,'5.1')
    legacy_inventory(page)
    for n,item in [(0,None),(1,'Leuchte'),(2,'Handschuhe'),(3,None),(4,'Abspannseile'),(5,'Flatterband')]:
        use(page,n,item)
    verb(page,'Schau an'); old_action(page,'a6')
    for n,item in [(7,'Leitungsroller'),(8,None),(9,None),(10,None)]: use(page,n,item)
    resolved(page)
    choose(page,'5.2')
    legacy_inventory(page)
    use(page,0,'Abgasschlauch')
    verb(page,'Schau an');old_action(page,'a1');old_action(page,'a2')
    for n in (3,4,5): use(page,n)
    page.wait_for_function("document.querySelector('#scene').textContent.includes('NENNDREHZAHL')")
    use(page,6,'Verbraucher');use(page,7)
    resolved(page)
    assert page.locator('#progress').inner_text()=='56/56'
    page.reload()
    assert page.locator('#progress').inner_text()=='56/56'
    print('Legacy lighting and generator completed; all 56 completion records survive reload')
    mode(page,'Prüfungsmodus')
    choose(page,'3.1')
    assert page.locator('#hint').is_disabled()
    page.locator('[data-item="item:0"]').click()
    page.locator('#controls [data-command="step:1"]').click()
    resolved(page,False)
    mode(page,'Lernmodus')
    choose(page,'3.1')
    page.locator('[data-item="item:0"]').focus()
    page.keyboard.press('Enter')
    page.locator('[data-command="knot:left"]').click()
    page.locator('#scene [data-object="work-area"]').focus()
    page.keyboard.press('Space')
    assert '1/3' in page.locator('#inventory').inner_text()
    page.locator('#verbs [data-command="practice-hof"]').click()
    assert page.locator('#room').inner_text() == 'Hof'
    old_action(page,'Station')
    assert '1/3' in page.locator('#inventory').inner_text()
    print('Keyboard and clickable SVG work area; state survives returning to the courtyard; exam failure path')
    for width,height in [(768,1024),(390,844),(320,700)]:
        mobile=browser.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True)
        mobile.on('pageerror',lambda error: issues.append(str(error)))
        mobile.goto(url)
        choose(mobile,'8.1')
        entry=next(task for task in data['tasks'] if task['code']=='8.1')
        for n,(item,_) in enumerate(entry['steps']):
            mobile.locator(f'[data-item="item:{entry["items"].index(item)}"]').tap()
            for key in {0:['2'],2:['land','dicht']}.get(n,[]):
                mobile.locator(f'[data-command="sand:{key}"]').tap()
            mobile.locator(f'#controls [data-command="step:{n}"]').tap()
        resolved(mobile)
        assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
        mobile.close()
        print(f'Touch: P 8.1 completed at {width}×{height}, no horizontal overflow')
    assert not issues, issues
    print('No JavaScript exceptions or failed asset requests')
