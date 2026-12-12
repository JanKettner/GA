"""Build the offline PNG assets and station manifest. Requires Pillow."""
from collections import defaultdict
import json
from pathlib import Path
import random
import re
import shutil
import unicodedata
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
tools = root / 'tools'
assets = root / 'assets'
for directory in ('items', 'rooms', 'people'):
    (assets / directory).mkdir(parents=True, exist_ok=True)

def read_table(filename):
    return {code: text.split(';') if text else []
            for code, text in (line.split('|', 1) for line in (tools / filename).read_text().splitlines())}

stations = read_table('stations.txt')
material = read_table('material.txt')
catalog = json.loads((tools / 'catalog.json').read_text())
assert len(catalog) == len(stations) == len(material) == 56
rooms = {
    '3': ('leinen', 'Leinenwerkstatt'), '4': ('leitern', 'Leiterturm'),
    '5': ('strom', 'Strom- und Lichthof'), '6.1': ('holz', 'Holzwerkstatt'),
    '6.2': ('stein', 'Steinwerkstatt'), '6.3': ('metall', 'Metallwerkstatt'),
    '7': ('last', 'Lastenhof'), '8': ('wasser', 'Wasserübungsplatz'),
    '9': ('verkehr', 'Verkehrsübungsplatz'), '10': ('rettung', 'Rettungshalle'),
}
all_items = set()
for task in catalog:
    code = task['code']
    part = re.match(r'^6\.\d|^\d+', code)[0]
    task['room'], task['roomName'] = rooms[part]
    mode = {'6.1.1':'identify', '6.1.2':'name', '6.1.3':'identify', '10.2':'match'}
    task['mode'] = mode.get(code, 'sequence')
    task['steps'] = [step.split('>', 1) if '>' in step else [step, step] for step in stations[code]]
    task['items'] = list(dict.fromkeys(material[code] + [item for item, _ in task['steps']]))
    all_items.update(task['items'])
del material
originals = {'Einsatzhandschuhe':0, 'Flutlichtleuchte':1, 'Abspannseil':2, 'Flatterband':3,
             'Leitungsroller':4, 'Abgasschlauch':5, 'Verbraucher':6, 'Fäustel':7}

def slug(name):
    name = unicodedata.normalize('NFKD', name.casefold()).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', name).strip('-')

ink = '#172234'
steel = '#809aa5'
glint = '#d1d9cc'
blue = '#356aa1'
wood = '#b27c47'
orange = '#e28d42'
yellow = '#e5c558'
item_paths = {}
for item in sorted(all_items):
    dst = assets / 'items' / (slug(item) + '.png')
    item_paths[item] = dst.relative_to(root).as_posix()
    if item in originals:
        shutil.copyfile(root / f'item{originals[item]}.png', dst)
        continue
    pic = Image.new('RGBA', (48, 48))
    d = ImageDraw.Draw(pic)
    c = [blue, orange, steel, wood, yellow][sum(map(ord, item)) % 5]
    def box(b, color=c):
        d.rectangle(b, fill=color, outline=ink, width=2)
        x,y,X,Y=b
        if Y-y > 6 and X-x>6:
            d.line((x+3,y+3,X-3,y+3),fill=glint,width=2)
    def line(points, color=c, width=5):
        d.line(points, fill=ink, width=width+4, joint='curve')
        d.line(points, fill=color, width=width, joint='curve')
    def oval(b, color=c):
        d.ellipse(b, fill=color, outline=ink, width=2)
    def poly(points, color=c):
        d.polygon(points, fill=color, outline=ink, width=2)
    name = item.lower()
    if name == 'fuchsschwanz':
        poly([(16,11),(42,28),(39,34),(12,23)],steel)
        for i in range(7):
            x=15+i*4
            d.polygon([(x,23+i*2),(x+3,23+i*2),(x+1,26+i*2)],fill=ink)
        poly([(6,11),(17,9),(20,21),(11,30),(5,26)],wood)
        oval((8,14,14,22),ink)
    elif name == 'stichsäge':
        box((9,18,37,35),blue)
        line([(14,19),(14,9),(33,9),(36,19)],blue,5)
        line([(19,34),(19,44)],steel,2)
        box((6,34,41,38),steel)
    elif name == 'bohrsäge':
        line([(7,39),(19,29)],wood,10)
        poly([(17,30),(20,25),(43,7),(27,29),(22,34)],steel)
        d.line((22,28,40,11),fill=glint,width=1)
    elif name == 'kistenbeitel':
        line([(9,37),(34,13)],steel,5)
        poly([(30,13),(37,5),(44,7),(40,16),(35,18)],steel)
        line([(7,39),(10,32)],orange,5)
    elif name == 'lochbeitel':
        line([(8,34),(20,25)],wood,9)
        poly([(19,24),(36,8),(41,12),(24,30)],steel)
        d.line((36,9,39,12),fill=glint,width=2)
    elif name == 'zugmesser':
        line([(7,34),(12,27),(34,19),(39,13)],wood,7)
        poly([(12,26),(33,17),(36,23),(15,32)],steel)
    elif name == 'schreinerklüpfel':
        line([(13,42),(26,16)],wood,6)
        poly([(13,9),(31,5),(42,12),(37,25),(19,29),(12,22)],wood)
        d.line((16,12,30,9,38,13),fill=glint,width=2)
    elif name == 'schlegel':
        line([(13,41),(25,16)],wood,6)
        oval((14,6,40,24),'#343b3c'); box((18,8,35,21),'#546060')
    elif name == 'latthammer':
        line([(13,39),(26,17)],wood,6)
        poly([(12,8),(28,8),(42,15),(41,20),(29,15),(27,23),(15,20)],steel)
    elif name == 'halbrundraspel':
        line([(9,38),(20,28)],wood,7)
        poly([(17,27),(35,7),(42,10),(40,17),(23,33)],steel)
        for i in range(6): d.line((21+3*i,27-3*i,25+3*i,29-3*i),fill=ink,width=1)
    elif name == 'stangen-schlangenbohrer':
        line([(10,12),(25,4)],wood,6)
        line([(17,9),(38,38)],steel,4)
        for i in range(6): d.line((22+i*3,12+i*4,17+i*3,18+i*4),fill=ink)
    elif name == 'gliedermaßstab':
        line([(9,32),(36,32),(19,22),(37,13)],yellow,5)
        for x in range(12,36,4): d.line((x,30,x,33),fill=ink)
    elif name == 'bandmaß':
        oval((8,10,35,35),yellow); oval((13,16,30,33),ink)
        line([(22,33),(40,38),(44,34)],yellow,4)
        d.line((31,33,30,36),fill=ink)
    elif name == 'stellwinkel':
        line([(7,36),(27,17)],wood,8)
        line([(23,21),(41,11)],steel,4)
        oval((23,17,29,23),yellow)
    elif name == 'zimmermannswinkel':
        poly([(6,36),(6,12),(13,12),(13,28),(40,28),(40,36)],steel)
        for x in range(17,40,4): d.line((x,29,x,32),fill=ink)
    elif name == 'wasserwaage':
        box((5,18,43,29),yellow)
        for x in (11,23,35):
            oval((x-3,20,x+4,27),'#90c950')
            d.line((x,21,x,25),fill=ink)
    elif name == 'auffanggurt':
        for x in (12,30): oval((x-4,9,x+9,27),'#bc7f38')
        line([(17,16),(24,27),(33,16)],orange,3)
        line([(13,29),(37,29)],yellow,4)
        for x in (12,30): oval((x-4,31,x+9,42),'#bc7f38')
        box((20,25,30,33),steel)
    elif name == 'schäkel':
        d.arc((10,5,39,38),0,180,fill=ink,width=10)
        d.arc((11,5,38,36),0,180,fill=steel,width=6)
        line([(11,23),(39,23)],glint,5)
        box((36,18,43,29),steel)
    elif name == 'bauklammer':
        line([(8,37),(12,17),(37,10),(41,27)],steel,4)
        d.line((12,17,37,10),fill=glint,width=1)
    elif name == 'schraubzwinge':
        line([(35,8),(11,8),(11,38),(35,38)],steel,6)
        line([(31,44),(31,23)],steel,3)
        line([(23,43),(39,43)],orange,3)
        box((25,19,37,24),steel)
    elif name in ('kombinationszange','hydraulische schere','hydraulischer spreizer'):
        if name == 'kombinationszange':
            line([(8,39),(23,22),(17,11)],orange,5)
            line([(33,39),(23,22),(30,9)],steel,5)
            oval((20,19,26,25),glint)
        else:
            box((14,23,36,37),blue)
            if name.endswith('schere'):
                d.arc((11,4,35,29),95,280,fill=steel,width=5)
                d.arc((18,4,41,29),260,90,fill=glint,width=5)
            else:
                line([(23,24),(15,12),(10,9)],steel,5)
                line([(29,24),(35,12),(40,9)],steel,5)
            line([(22,40),(22,44),(37,44)],orange,3)
    elif name == 'schraubenschlüssel':
        line([(10,39),(32,16)],steel,5)
        d.arc((25,6,43,24),20,285,fill=ink,width=7)
        d.arc((26,7,42,23),20,285,fill=steel,width=5)
    elif name == 'kupplungsschlüssel':
        line([(8,39),(32,25)],steel,4)
        d.arc((22,6,42,29),10,240,fill=steel,width=5)
        d.line((38,8,41,13),fill=glint,width=3)
    elif name == 'warnblitzleuchte':
        box((12,34,36,41),blue)
        oval((12,9,36,37),orange); oval((17,14,31,32),yellow)
        for x,y in [(8,12),(37,12),(7,29),(39,29)]: d.line((x,y,x+2,y-2),fill=yellow,width=2)
    elif name == 'warnweste':
        poly([(7,14),(17,8),(24,19),(31,8),(40,14),(36,42),(11,42)],'#dc7b3b')
        for y in (28,34): d.line((11,y,36,y),fill=glint,width=3)
    elif name == 'thw-rettungsweste':
        poly([(8,13),(17,7),(24,13),(31,7),(40,13),(37,35),(30,42),(18,42),(11,35)],orange)
        line([(20,10),(24,17),(27,10)],glint,2)
        d.line((24,17,24,39),fill=ink,width=2)
        oval((27,31,32,36),yellow)
    elif name == 'brechstange':
        line([(7,36),(10,39),(32,15),(40,8),(44,9)],steel,4)
    elif name == 'brett':
        poly([(5,28),(37,17),(44,21),(44,27),(12,38),(5,35)],wood)
        d.line((8,29,41,20),fill=glint,width=1)
    elif name == 'keil':
        poly([(6,34),(39,12),(42,31),(12,38)],wood)
        d.line((10,33,37,15),fill=glint,width=2)
    elif name == 'hebekissen':
        poly([(5,29),(12,17),(32,16),(42,25),(40,35),(33,39),(11,39)],'#343b42')
        d.line((10,27,34,23,39,26),fill=steel,width=2)
        line([(39,31),(45,32)],yellow,2)
    elif name == 'gummimatte':
        poly([(5,27),(32,16),(43,21),(43,28),(16,41),(5,34)],'#38434b')
        for i in range(5): d.line((9+i*3,30+i,32+i*2,20+i),fill='#66777e')
    elif name == 'baustahlmatte':
        for i in range(5):
            line([(7+i*6,33),(12+i*6,13)],steel,2)
            line([(6,33-i*4),(38,33-i*4)],steel,2)
    elif name == 'wasser':
        poly([(18,9),(26,9),(29,17),(31,35),(28,40),(16,40),(14,36),(16,17)],'#6da5c4')
        box((16,7,29,12),blue)
        d.line((18,20,18,34),fill=glint,width=2)
    elif name == 'handbeil':
        line([(10,40),(30,14)],wood,5)
        poly([(25,10),(32,9),(42,14),(40,25),(29,22)],steel)
    elif name == 'holzaxt':
        line([(7,42),(29,12)],wood,5)
        poly([(22,7),(32,6),(44,11),(43,24),(31,23),(28,16),(22,17)],steel)
    elif name == 'sandschaufel':
        line([(12,39),(30,17)],wood,4)
        poly([(24,12),(30,5),(43,13),(40,20),(32,26),(23,20)],steel)
    elif name == 'dreibeinstativ':
        line([(24,12),(24,35)],steel,4)
        line([(24,25),(9,42)],yellow,3)
        line([(24,25),(40,42)],yellow,3)
        line([(24,25),(24,44)],yellow,3)
        box((20,6,28,13),steel)
    elif name == 'schlauchbrücke':
        poly([(4,35),(14,21),(36,21),(44,32),(40,38),(7,38)],ink)
        d.line((14,22,36,22),fill=yellow,width=4)
        d.line((14,29,5,36),fill=yellow,width=2)
        d.line((32,29,40,36),fill=yellow,width=2)
    elif name == 'schutzbrille':
        oval((5,17,24,32),'#8fbdcc'); oval((24,17,43,32),'#8fbdcc')
        line([(21,23),(27,23)],ink,2)
        d.line((10,20,18,20),fill=glint,width=2)
    elif name == 'helmvisier':
        oval((9,8,39,32),yellow)
        poly([(11,20),(38,20),(37,36),(29,42),(16,35)],'#80aab8')
        d.line((16,23,32,23),fill=glint,width=2)
    elif name == 'visier':
        poly([(8,11),(40,11),(38,35),(30,42),(16,39),(9,30)],'#80aab8')
        line([(9,14),(38,14)],blue,4)
        d.line((13,17,15,32),fill=glint,width=2)
    elif name in ('schadenfoto','ansprechpartnertafel'):
        box((6,8,42,40),glint)
        if name=='schadenfoto':
            box((10,13,38,34),blue)
            poly([(12,30),(23,17),(34,28),(37,34),(11,34)],wood)
        else:
            oval((12,14,22,24),wood); box((12,24,22,33),blue)
            for y in (15,21,28): d.line((26,y,36,y),fill=blue,width=2)
    elif re.search('leiterteil|z-teil',name):
        line([(14,6),(8,42)],steel,4)
        line([(35,6),(29,42)],steel,4)
        for i in range(5): line([(14-i,9+i*7),(34-i,9+i*7)],glint,2)
        if ' a' in name: line([(8,41),(29,41)],orange,3)
    elif re.search('leine|seil|schlauch|draht|ketten|anschlagmittel',name) and 'brücke' not in name:
        for i in range(3):
            d.ellipse((6+i*4,11+i*4,41-i*4,37-i*4),outline=ink,width=4)
            d.ellipse((7+i*4,12+i*4,40-i*4,36-i*4),outline=c,width=2)
        line([(36,30),(38,37),(43,38)],c,3)
        if 'kette' in name:
            for x,y in [(9,28),(16,33),(28,35),(36,31)]: oval((x-3,y-3,x+4,y+3),steel)
    elif re.search('kantholz|rundholz|baumstamm|führungsholz|unterlegholz|brett|widerlager|keil|steckerunterlage',name):
        poly([(5,22),(35,11),(43,18),(43,29),(14,39),(5,32)],wood)
        d.line((8,24,34,14,39,17),fill='#e8b675',width=2)
        if re.search('rund|stamm',name):
            oval((3,21,17,37),'#dfa973')
            d.ellipse((7,25,13,33),outline=wood)
        else:
            d.line((14,38,14,26,42,18),fill=ink,width=2)
    elif re.search('bügelsäge|fuchsschwanz|stichsäge|säbelsäge|bohrsäge|sägeblatt',name):
        poly([(7,31),(40,20),(40,26),(12,37)],steel)
        for x in range(12,40,4): d.point((x,36-(x-12)//3),fill=ink)
        if 'bügel' in name:
            line([(8,30),(10,13),(32,7),(39,21)],c,4)
        if 'blatt' not in name: box((4,26,14,36),orange)
    elif re.search('hammer|schlegel|klüpfel|beil|axt|schaufel',name):
        line([(12,39),(29,15)],wood,6)
        if re.search('beil|axt|schaufel',name):
            poly([(25,15),(35,6),(43,12),(36,23),(27,22)],steel)
        else: box((19,8,39,19),steel if 'klüpfel' not in name else wood)
    elif re.search('bohrmaschine|aufbrechhammer|trennschleifer|pumpe|gerät|winde|heber|rettungssatz',name):
        box((9,13,37,33),c); box((13,8,30,15),ink)
        box((14,18,23,25),steel)
        d.line((28,20,34,20,34,27,28,27),fill=glint,width=2)
        if 'schleifer' in name: oval((29,21,46,38),steel)
        elif 'bohr' in name: line([(35,22),(45,22)],steel,3)
        elif 'pumpe' in name: line([(29,14),(29,6),(42,6)],steel,4)
        else: box((6,32,41,38),steel)
    elif re.search('bohrer|meißel|raspel|beitel|feile|messer|stange|nagel|bleistift|rohr|ventil',name):
        line([(9,38),(37,10)],steel,6 if 'rohr' in name else 4)
        line([(9,38),(18,29)],c,7)
        if 'bohrer' in name or 'gewinde' in name:
            for i in range(5): d.line((22+i*3,27-i*3,20+i*3,21-i*3),fill=ink,width=2)
    elif re.search('schraubenschlüssel|kupplungsschlüssel|zange|spreizer|schere|schäkel|bauklammer|schraubzwinge|auffanggurt',name):
        line([(13,36),(32,15),(39,14)],steel,5)
        line([(18,39),(30,24),(36,30),(42,25)],orange,4)
        oval((27,17,35,25),glint)
    elif re.search('trennscheibe|trommel|mutter|scheibe|kupplung|druckminderer',name):
        oval((7,7,41,41),c)
        oval((11,11,37,37),steel)
        oval((19,19,29,29),ink)
        for x,y in [(14,15),(33,15),(34,31),(15,33)]: oval((x,y,x+2,y+2),glint)
    elif re.search('brille|visier|gehörschutz|maske',name):
        line([(7,28),(8,14),(16,8),(33,8),(40,14),(41,28)],ink,3)
        oval((5,21,22,34),'#7fb9c2')
        oval((26,21,43,34),'#7fb9c2')
        line([(20,26),(28,26)],steel,2)
        if 'gehör' in name: box((5,21,14,35),orange); box((34,21,43,35),orange)
        if 'maske' in name: poly([(12,26),(24,17),(36,26),(34,38),(14,38)],glint)
    elif re.search('weste|schürze|jacke|hose|handschuhe',name):
        poly([(8,12),(17,7),(23,19),(30,7),(39,12),(35,25),(37,41),(11,41),(13,25)],orange if 'weste' in name else c)
        d.line((12,31,36,31),fill=yellow,width=4)
        d.line((24,20,24,39),fill=ink,width=2)
        if 'handschuhe' in name: poly([(10,39),(8,23),(11,14),(16,22),(16,10),(25,7),(31,12),(33,26),(29,40)],wood)
    elif re.search('warn|leitkegel',name):
        poly([(9,36),(24,8),(39,36)],orange)
        d.line((16,28,32,28),fill=glint,width=4)
        box((6,36,42,41),ink)
        if 'schild' in name: poly([(5,34),(24,5),(43,34)],glint); d.line((24,16,24,25),fill=ink,width=3)
    elif re.search('gkw|fahrzeug|krankentrage|werkbank|arbeitsbock|schraubstock|stativ|gitterbox|palette',name):
        line([(8,36),(17,24),(35,24),(41,37)],steel,5)
        box((6,16,42,29),c)
        if 'gkw' in name or 'fahrzeug' in name:
            box((31,20,44,32),blue); oval((9,29,20,41),ink); oval((31,29,42,41),ink)
        if 'gitter' in name:
            for x in range(10,41,5): d.line((x,19,x,27),fill=glint)
        if 'trage' in name: box((7,17,41,24),'#61a792')
    elif re.search('löscher|lös(chmittel|chpulver)|flasche|regentonne',name):
        box((14,11,34,40), '#ba483d' if 'lösch' in name or 'löscher' in name else blue)
        box((19,7,29,13),steel); d.line((23,17,30,17),fill=glint,width=3)
    elif re.search('foto|tafel|tabelle',name):
        box((6,7,42,40),glint)
        for y in range(13,36,6): d.line((11,y,35-(y%4)*2,y),fill=blue,width=2)
    elif re.search('kissen|sack|sand|decke|matte|wasser|platte|ziegel|block',name):
        poly([(5,25),(13,15),(34,14),(43,25),(42,34),(34,39),(8,37)],c)
        d.line((9,26,16,20,33,19,39,24),fill=glint,width=2)
        for i in range(7):
            x=11+i*4
            d.point((x,30+(i*3)%5),fill=ink)
        if 'leer' in name: d.line((10,26,37,27),fill=ink,width=2)
    elif re.search('maß|winkel|wasserwaage|schmiege',name):
        line([(8,34),(38,12)],yellow,7)
        for i in range(6): d.line((11+i*4,31-i*3,14+i*4,34-i*3),fill=ink,width=1)
        if 'winkel' in name: line([(9,33),(17,41),(32,29)],steel,4)
    elif 'stromanschluss' in name:
        box((10,8,38,40),blue); oval((15,15,33,33),ink)
        for x in (20,27): oval((x,22,x+2,24),glint)
    elif 'stationshelfer' in name or 'übungspuppe' in name:
        oval((17,6,31,19),wood); box((12,19,35,35),blue); line([(17,34),(14,42)],steel); line([(28,34),(32,42)],steel)
    else:
        box((7,15,39,35),c); box((17,11,31,37),steel)
        d.line((10,30,36,19),fill=glint,width=2)
    pic.save(dst)

for code, (room, _) in rooms.items():
    bg = Image.new('RGB',(320,170))
    d = ImageDraw.Draw(bg)
    outdoor = room in {'leitern','strom','last','wasser','verkehr'}
    d.rectangle((0,0,320,170),fill='#668894' if outdoor else '#263e51')
    d.rectangle((0,111,320,170),fill='#4e5658' if outdoor else '#48525d')
    rng = random.Random(room)
    for _ in range(230):
        x,y=rng.randrange(320),rng.randrange(112,170)
        d.line((x,y,x+rng.randrange(1,8),y),fill=rng.choice(['#565e60','#485156','#505b60']))
    for y in (119,137,160): d.line((0,y,320,y),fill='#707472')
    if outdoor:
        for x in range(0,320,10):
            h=rng.randint(17,44)
            d.polygon([(x-12,106),(x,106-h),(x+12,106)],fill='#395c5a')
        d.rectangle((0,106,320,111),fill='#294750')
        if room=='wasser':
            d.polygon([(154,121),(319,104),(319,170),(90,170)],fill='#326f82')
            for n in range(26):
                x,y=rng.randrange(165,315),rng.randrange(124,169)
                d.line((x,y,min(319,x+rng.randrange(6,22)),y),fill='#61a0a4')
        if room=='verkehr':
            d.polygon([(109,111),(238,111),(312,170),(55,170)],fill='#313b45')
            for x,y in [(172,116),(172,129),(172,149)]: d.line((x,y,x,y+6),fill='#ded0a0',width=2)
        if room=='leitern':
            d.rectangle((145,1,250,109),fill='#899394',outline='#40515a',width=3)
            for y in (21,47,72,97): d.line((146,y,247,y),fill='#a8a99d')
            d.line((171,10,148,121),fill='#d4bb73',width=3)
            d.line((184,10,161,121),fill='#d4bb73',width=3)
            for i in range(10): d.line((170-i*2,15+i*11,182-i*2,15+i*11),fill='#8f7752',width=2)
    else:
        for x in range(0,320,19): d.line((x,0,x,111),fill='#30485b')
        for x in (13,102,211):
            d.rectangle((x,15,x+62,44),fill='#162a40',outline='#667e88',width=2)
            d.rectangle((x+4,19,x+57,39),fill='#75a0a9')
            d.line((x+30,17,x+30,41),fill='#344e60',width=3)
        d.rectangle((0,104,320,109),fill='#182c3f')
    fixtures = {
        'leinen':['Arbeitsleine','Rundholz','Arbeitsbock','Anschlagkette'],
        'leitern':['Steckleiterteil B','Widerlager','Verkehrsleitkegel'],
        'strom':['Stromerzeuger','Dreibeinstativ','Flutlichtleuchte'],
        'holz':['Arbeitsbock','Kantholz','Werkbank','Bügelsäge'],
        'stein':['Übungsblock','Steinzeugrohr','Trennschleifer (Benzin)'],
        'metall':['Werkbank','Metallrohr','Parallelschraubstock'],
        'last':['GKW','Gitterbox','Palette','Betonplatte'],
        'wasser':['Regentonne','Tauchpumpe','Sandsack (gefüllt)'],
        'verkehr':['Fahrzeug','Warnschild','Verkehrsleitkegel'],
        'rettung':['Krankentrage','Werkbank','Hydraulischer Rettungssatz']
    }
    for i, item in enumerate(fixtures[room]):
        img = Image.open(root / item_paths[item]).convert('RGBA')
        img.thumbnail((54,50), Image.Resampling.NEAREST)
        x,y=18+i*68,87+i%2*8
        d.ellipse((x,y+24,x+46,y+31),fill='#303c43')
        bg.paste(img,(x,y-20),img)
    bg.save(assets/'rooms'/f'{room}.png')

actions = dict(idle=[(0,0)], walk=[(-3,4),(0,1),(4,-3),(1,0)],
               carry=[(-2,3),(1,0),(3,-2),(0,1)],
               bind=[(-2,1),(0,0),(2,-1),(0,0)], climb=[(-3,4),(0,0),(4,-3),(0,0)],
               saw=[(-4,0),(0,0),(5,0),(0,0)], lift=[(0,3),(0,0),(0,-3),(0,0)],
               pump=[(0,-3),(0,1),(0,4),(0,1)], signal=[(-2,-9),(0,-12),(2,-9),(0,-12)],
               inspect=[(0,0),(1,1),(0,2),(0,0)])
for person, uniform, helmet, skin in [
    ('helfer', '#285c97', '#e7cc58','#d79d74'),
    ('ausbilder', '#204c77', '#e7cc58','#b27d5c'),
    ('stationshelfer', '#316eae', '#e7cc58','#845c4a'),
]:
    for action, frames in actions.items():
        sheet = Image.new('RGBA',(40*len(frames),48))
        for i,(left,right) in enumerate(frames):
            d = ImageDraw.Draw(sheet)
            x = i*40
            y = -2 if i%2 else 0
            d.ellipse((x+9,43,x+31,47),fill='#20273188')
            d.rectangle((x+13+left,30,x+18+left,42),fill='#183450',outline=ink)
            d.rectangle((x+21+right,30,x+26+right,42),fill='#24476b',outline=ink)
            d.rectangle((x+12+left,41,x+20+left,44),fill=ink)
            d.rectangle((x+20+right,41,x+28+right,44),fill=ink)
            d.rectangle((x+12,16+y,x+27,33+y),fill=uniform,outline=ink)
            d.rectangle((x+13,26+y,x+26,28+y),fill='#e3c855')
            d.rectangle((x+15,8+y,x+24,16+y),fill=skin,outline=ink)
            d.rectangle((x+13,4+y,x+26,10+y),fill=helmet,outline=ink)
            d.line((x+12,10+y,x+27,10+y),fill=helmet,width=2)
            d.point((x+22,12+y),fill=ink)
            d.line((x+13,19+y,x+8+left,26+y),fill=uniform,width=5)
            d.line((x+26,19+y,x+30+left,25+y+right//2),fill=uniform,width=5)
            d.rectangle((x+28+left,24+y+right//2,x+31+left,27+y+right//2),fill=skin)
            if action=='carry': d.rectangle((x+14,21,x+29,31),fill=wood,outline=ink)
        sheet.save(assets/'people'/f'{person}-{action}.png')

(root/'catalog.js').write_text('window.GA_DATA = '+json.dumps({'tasks':catalog,'sprites':item_paths,
    'frames':{a:len(f) for a,f in actions.items()}}, ensure_ascii=False,indent=2)+';\n')
print(f'{len(catalog)} tasks, {len(all_items)} item sprites, {len(rooms)} rooms, 30 animation sheets')
