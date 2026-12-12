const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const nodes = new Map();
const get = id => {
    if (!nodes.has(id)) nodes.set(id, {
        value: id === 'mode' ? 'Lernmodus' : '',
        textContent:'', innerHTML:'', dataset:{}, classList:{add(){},remove(){}},
        querySelector(selector){return id==='scene' && selector==='svg' ? {innerHTML:''} : null}, querySelectorAll(){return []},
        addEventListener(){},showModal(){this.open=true},close(){this.open=false}
    });
    return nodes.get(id);
};
const saved = new Map();
const context = vm.createContext({
    document:{getElementById:get,addEventListener(){}},
    localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},
    setTimeout: fn=>{fn();return 0}, clearTimeout(){}, queueMicrotask:fn=>fn(),
});
context.window = context;
for (const file of ['catalog.js','practice-decisions.js','adventure.js','base.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file});
}
const run = expression => vm.runInContext(expression,context);
const result = () => get('report').innerHTML;
const click = id => run('clickObject('+JSON.stringify(id)+')');
const select = code => {
    get('station').value = 'p'+code.replaceAll('.','');
    run('reset()');
};
for (const entry of context.GA_DATA.tasks) {
    if (['5.1','5.2'].includes(entry.code)) continue;
    select(entry.code);
    click('Station');
    assert.equal(get('room').textContent,entry.roomName);
    assert.ok(get('scene').innerHTML.includes(entry.room+'-scene.webp'));
    for (const [index,[item,label]] of entry.steps.entries()) {
        if (entry.room==='leitern' && /Anstellwinkel/.test(label)) {
            assert.match(get('controls').innerHTML,/60°/);
            click('angle:apply');
            assert.match(get('message').textContent,/passt/);
            click('angle:up');click('angle:up');click('angle:apply');
            continue;
        }
        click('item:'+entry.items.indexOf(item));
        if (context.logKnots[entry.code]) {
            click('log:b');click('step:'+index);
            assert.match(get('message').textContent,/Handgriff am Rundholz/);
            click('log:a');click('step:'+index);
            if (index>0) assert.ok(get('scene').innerHTML.includes(context.logKnots[entry.code][index][2]));
            continue;
        }
        if (entry.code==='3.2') {
            const actions = [
                ['twist','undo','loop','loop','loop'], ['wrap','wrap','wrap','tight'], ['short','long']
            ][index];
            for (const action of actions.slice(0,1)) click('coil:'+action);
            click('step:'+index);
            assert.match(get('message').textContent,/drallfreie|straff|Überhang/);
            for (const action of actions.slice(1)) click('coil:'+action);
        }
        if (['3.3','3.6'].includes(entry.code) && index>=2) {
            click('step:'+index);
            assert.match(get('message').textContent,/mindestens|passenden Abschluss/);
            if (index===2) {
                for (let i=0;i<(entry.code==='3.3'?3:6);i++) click('lash:forward');
                if (entry.code==='3.3') for (let i=0;i<3;i++) click('lash:across');
            } else click('lash:finish');
        }
        if (entry.code==='3.9' && index===3) {
            click('shackle:tighten');click('shackle:wire');click('step:3');
            assert.match(get('message').textContent,/Drahtsicherung/);
            click('shackle:back');click('shackle:wire');
            assert.match(get('scene').innerHTML,/#ee9b51/);
        }
        if (entry.code==='4.5') {
            click('step:'+index);
            assert.match(get('message').textContent,/rechtwinklig|Klammer/);
            if (index===0) click('abutment:90');
            else { click('abutment:left');click('abutment:right'); }
        }
        if (entry.code==='4.6' && index>=1) {
            const action = index===1 ? 'tie' : 'pull';
            click('foot:'+action+':left');click('step:'+index);
            assert.match(get('message').textContent,/beide Seiten|gleichmäßig/);
            click('foot:'+action+':right');
        }
        if (entry.code==='4.7' && index===1) {
            click('head:close');
            assert.match(get('message').textContent,/passt noch nicht/);
            for (const action of ['anchor','guide','wrap','wrap']) click('head:'+action);
            click('step:1');
            assert.match(get('message').textContent,/nicht vollständig/);
            click('head:wrap');click('head:close');
            assert.match(get('scene').innerHTML,/M338 145/);
        }
        if (entry.code==='6.1.4' && index>0) {
            click('step:'+index);
            assert.match(get('message').textContent,/Fixiere|volle Hübe|Kontrolliere/);
            if (index===2) {
                click('wood-saw:short');
                assert.match(get('message').textContent,/Blattlänge/);
            }
            for (const action of [[],['guide'],['full','full','full'],['square']][index]) click('wood-saw:'+action);
        }
        if (entry.code==='6.1.5' && index>0) {
            const actions = index===1 ? ['left','right'] : ['nail-0','nail-1','nail-2','nail-3','explain'];
            click('joint:'+actions[0]);click('joint:'+actions[0]);click('step:'+index);
            assert.match(get('message').textContent,/beide Winkel|vier Nägel/);
            for (const action of actions.slice(1)) click('joint:'+action);
        }
        if (entry.code==='6.1.6') {
            click('rod:'+['edge','slanted','single','round','top'][index]);
            click('step:'+index);
            assert.match(get('message').textContent,/Ausrichtung|Verbindungsteile/);
            for (const action of [['center'],['square'],['insert'],['top','bottom'],['top','bottom']][index]) click('rod:'+action);
        }
        if (['6.2.1','6.2.2'].includes(entry.code)) {
            const drill = entry.code==='6.2.1';
            if (index===2) click('hammer:'+(drill?'strike':'drill'));
            if (index===3) {
                click('hammer:start');
                assert.match(get('message').textContent,/zuerst am Übungsblock/);
            }
            click('step:'+index);
            assert.match(get('message').textContent,/Arretierung/);
            for (const action of [['ppe'],['bit'],[drill?'drill':'strike'],['place','start']][index]) click('hammer:'+action);
        }
        if (['8.2','8.3'].includes(entry.code)) {
            const actions = entry.code==='8.2' ? ['anchor','couple','outlet','assist','lower','power']
                : ['anchor','couple','outlet','lower','power'];
            click('pump:wrong');click('step:'+index);
            assert.match(get('message').textContent,/Pumpenaufbau/);
            click('pump:'+actions[index]);
        }
        if (entry.code==='6.3.5') {
            const zones = ['eyes','ears','mouth','torso','hands','zip','boots'];
            click('ppe-zone:'+zones[(index+1)%zones.length]);click('step:'+index);
            assert.match(get('message').textContent,/passende Stelle/);
            click('ppe-zone:'+zones[index]);
        }
        if (entry.code==='6.3.4') {
            const actions = [['ppe'],['flange','disc','guard'],['power'],['stance','speed','cut'],['off','stop','rest']][index];
            if (index===3 || index===4) {
                click('pipe:'+actions.at(-1));
                assert.match(get('message').textContent,/passt noch nicht/);
            }
            click('step:'+index);
            assert.match(get('message').textContent,/Reihenfolge/);
            for (const action of actions) click('pipe:'+action);
        }
        if (entry.code==='6.3.3') {
            const actions = [['ppe'],['metal','lock','power'],['clamp'],['square','stroke','check']][index];
            if (index===1) {
                click('pipe:power');
                assert.match(get('message').textContent,/passt noch nicht/);
            }
            click('step:'+index);
            assert.match(get('message').textContent,/Reihenfolge/);
            for (const action of actions) click('pipe:'+action);
        }
        if (entry.code==='6.3.2') {
            const actions = [['orient','tension'],['pads','clamp'],['near','stroke','stroke','stroke','check']][index];
            click('pipe:'+actions.at(-1));
            assert.match(get('message').textContent,/passt noch nicht/);
            click('step:'+index);
            assert.match(get('message').textContent,/Reihenfolge/);
            for (const action of actions) click('pipe:'+action);
        }
        if (entry.code==='6.3.1') {
            click('metal-rod:wrong');click('step:'+index);
            assert.match(get('message').textContent,/vollständig/);
            for (let i=0;i<(index===2?3:1);i++) click('metal-rod:apply');
        }
        const decision = context.practiceDecisions[entry.code];
        if (decision?.[0] === index) {
            click('decision:b');click('step:'+index);
            assert.match(get('message').textContent,/gewählte Ausführung/);
            click('decision:a');click('step:'+index);
            assert.ok(get('scene').innerHTML.includes(decision[3]),entry.code);
            continue;
        }
        if (entry.code==='3.1') {
            if (index===1) {
                click('knot:left');click('step:1');
                assert.match(get('message').textContent,/entgegengesetzt/);
            }
            if (index===2) {
                click('knot:parallel');click('knot:short');click('step:2');
                assert.match(get('message').textContent,/ausreichend lange/);
                click('knot:long');
            }
            if (index<2) click(index===0 ? 'knot:left' : 'knot:right');
        }
        if (entry.code==='4.8' && index===2) {
            assert.match(get('scene').innerHTML,/Fußpunkt gesichert/);
            click('grip:holm');click('step:2');
            assert.match(get('message').textContent,/festhältst/);
            click('grip:sprosse');
        }
        if (entry.code==='4.1' && index===2) {
            click('pin:links');click('pin:links');click('step:2');
            assert.match(get('message').textContent,/beide Federsperrbolzen/);
            click('pin:rechts');
            assert.equal((get('scene').innerHTML.match(/#91bd7f/g) || []).length,2);
        }
        if (entry.code==='8.5' && index>0) {
            click('step:'+index);
            assert.match(get('message').textContent,/Handgriff/);
            for (const id of [[],['hebel','tablette','patrone'],['verschluss'],['leine']][index]) click('vest:'+id);
            if (index===1) assert.match(get('scene').innerHTML,/3\/3 geprüft/);
        }
        if (entry.code==='8.4' && index===2) {
            click('cross:knick');click('step:2');
            assert.match(get('message').textContent,/Knicke/);
            click('cross:gerade');
        }
        if (entry.code==='8.4' && index===3) {
            click('cross:215');click('step:3');
            assert.match(get('message').textContent,/beiden Fahrspuren/);
            click('cross:246');
        }
        if (entry.code==='8.1' && index===0) {
            click('sand:3');click('step:0');
            assert.match(get('message').textContent,/Füllmenge/);
            click('sand:2');
        }
        if (entry.code==='8.1' && index===2) {
            click('sand:wasser');click('sand:lücke');click('step:2');
            assert.match(get('message').textContent,/Ausrichtung/);
            click('sand:land');click('sand:dicht');
        }
        if (entry.mode==='sequence') click('step:'+index);
    }
    get('finish').onclick();
    assert.match(result(),/<h2>Bestanden/,entry.code);
}
const use = (id,item) => {
    run('verb="Benutze"; selected='+JSON.stringify(item||''));
    click('a'+id);
};
select('5.1');
click('Station');
for(const [id,item] of [[0],[1,'Leuchte'],[2,'Handschuhe'],[3],[4,'Abspannseile'],[5,'Flatterband'],[7,'Leitungsroller'],[8],[9],[10]]) use(id,item);
run('verb="Schau an"');click('a6');
get('finish').onclick();
assert.match(result(),/<h2>Bestanden/);
select('5.2');
click('Station');
use(0,'Abgasschlauch');
run('verb="Schau an"');click('a1');click('a2');
for(const [id,item] of [[3],[4],[5],[6,'Verbraucher'],[7]]) use(id,item);
get('finish').onclick();
assert.match(result(),/<h2>Bestanden/);
assert.equal(get('progress').textContent,'56/56');
assert.equal(JSON.parse([...saved.values()][0]).length,56);
select('9.2');
click('Station');
const reportTask = context.GA_DATA.tasks.find(entry => entry.code === '9.2');
const reportItem = name => click('item:'+reportTask.items.indexOf(name));
reportItem('Schadenfoto');click('step:0');
assert.match(get('scene').innerHTML,/schadenstelle\.webp/);
assert.match(get('controls').innerHTML,/vorbeigehende Person/);
reportItem('Ansprechpartnertafel');click('step:-1');
assert.match(get('message').textContent,/passt/);
click('step:1');reportItem('Stationshelfer');click('step:2');
get('finish').onclick();
assert.match(result(),/3\/3 Schritte · 1 Fehlversuch/);
get('equipment-filter').value='schraubstock';
get('equipment').onclick();
assert.equal(get('equipment-count').textContent,'3 Gegenstände');
assert.match(get('equipment-list').innerHTML,/rohrschraubstock\.png/);
select('3.1');
click('Station');
click('verb:look');click('item:0');
assert.match(get('message').textContent,/Material an der Station/);
click('work-area');
assert.match(get('inventory').textContent,/0\/3/);
click('verb:talk');click('station-instructor');
assert.match(get('message').textContent,/Ausbilder:/);
click('verb:use');click('item:0');
assert.match(get('inventory').textContent,/Benutze .* mit/);
click('knot:left');click('work-area');
assert.match(get('inventory').textContent,/1\/3/);
select('3.1');click('Station');
click('verb:talk');click('station-instructor');
assert.match(get('controls').innerHTML,/dialogue:joke/);
click('dialogue:joke');
assert.match(get('message').textContent,/funkt er nicht zurück/);
click('dialogue:close');
click('verb:use');click('item:0');click('rope-board');
assert.match(get('message').textContent,/Schau erst/);
click('verb:look');click('rope-board');
click('verb:use');click('item:0');click('rope-board');
assert.match(get('message').textContent,/Leinenmuster/);
assert.match(get('inventory').textContent,/0\/3/);
get('mode').value = 'Prüfungsmodus';
select('3.1');
click('Station');
assert.equal(get('hint').disabled,true);
click('item:0');click('step:1');get('finish').onclick();
assert.match(result(),/<h2>Nicht bestanden/);
console.log('56 Aufgaben bestanden, 56 Ergebnisse gespeichert, Prüfungsfehler erkannt.');
