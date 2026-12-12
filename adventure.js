'use strict';

const GA = (() => {
    const {tasks, sprites, frames} = GA_DATA;
    const key = code => 'p' + code.replaceAll('.', '');
    const lookup = new Map(tasks.map(entry => [key(entry.code), entry]));
    const allEquipment = new Map(Object.keys(sprites).sort((a,b) => a.localeCompare(b,'de'))
        .map(item => [item, tasks.filter(entry => entry.items.includes(item))]));
    const current = () => lookup.get($('station').value);
    const legacy = () => ['5.1', '5.2'].includes(current().code);
    const storageKey = 'thw-ga-adventure:v07:completed';
    const escape = value => String(value).replace(/[&<>"']/g, c =>
        ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
    let completed = new Set();
    try {
        completed = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')
            .filter(code => lookup.has(code)));
    } catch {}
    let step = 0;
    let chosen = '';
    let attempts = 0;
    let activity = 'idle';
    let animation;
    let stand = [130, 300];
    let staged = [];
    let ladderAngle = 60;
    let sandFill = 0;
    let sandSide = '';
    let sandLayout = '';
    const ladderClimb = () => current().code === '4.8';
    const stationVerbs = {use:'Benutze', look:'Schau an', talk:'Rede mit', walk:'Gehe zu'};
    let stationVerb = 'use';
    const exerciseDecision = () => window.practiceDecisions[current().code];
    const logKnot = () => window.logKnots[current().code];
    let logChoice = '';
    let decisionChoice = '';
    const coilPractice = () => current().code === '3.2';
    let coilLoops = 0;
    let coilWraps = 0;
    let coilTwist = false;
    let coilTight = false;
    let coilTail = '';
    const lashing = () => ['3.3','3.6'].includes(current().code);
    let wrapsForward = 0;
    let wrapsAcross = 0;
    let lashingFinish = '';
    const shacklePractice = () => current().code === '3.9';
    let shacklePin = 0;
    let shackleWire = false;
    const abutment = () => current().code === '4.5';
    let abutmentAngle = 45;
    const abutmentClips = new Set();
    const drivenClips = new Set();
    const footTie = () => current().code === '4.6';
    const footKnots = new Set();
    const footTension = {left:0,right:0};
    const headTie = () => current().code === '4.7';
    let headRoute = 0;
    let headWraps = 0;
    const headActions = [
        ['anchor','Mastwurf am Querriegel ansetzen'],
        ['guide','Um ersten Holm und über Sprosse zurückführen'],
        ['wrap','Sprosse und Querriegel umwickeln'],
        ['close','Zweiten Holm einbinden und mit Mastwurf und Halbschlag sichern']
    ];
    const woodSaw = () => current().code === '6.1.4';
    let sawGuide = false;
    let sawStrokes = 0;
    let sawSquare = false;
    const woodJoint = () => current().code === '6.1.5';
    const jointPlates = new Set();
    const jointNails = new Set();
    let jointExplained = false;
    const rodJoint = () => current().code === '6.1.6';
    const rodSelections = new Set();
    const rodChoices = [
        [['center','Mitte anreißen'],['edge','Am Rand anreißen']],
        [['square','Rechtwinklig bohren'],['slanted','Schräg bohren']],
        [['insert','Gewindestange durch beide Hölzer führen'],['single','Nur ein Kantholz erfassen']],
        [['top','Obere quadratische Scheibe auflegen'],['bottom','Untere quadratische Scheibe auflegen'],['round','Runde Scheibe auswählen']],
        [['top','Obere Mutter anziehen'],['bottom','Untere Mutter anziehen']]
    ];
    const rodRequired = [['center'],['square'],['insert'],['top','bottom'],['top','bottom']];
    const hammerPractice = () => ['6.2.1','6.2.2'].includes(current().code);
    const hammerMode = () => current().code === '6.2.1' ? 'drill' : 'strike';
    let hammerPpe, hammerBit, hammerSetting, hammerPlaced, hammerResult;
    const pumpPractice = () => ['8.2','8.3'].includes(current().code);
    const pumpNozzle = () => current().code === '8.2';
    let pumpPrepared = false;
    const pumpActions = () => [
        ['anchor','Arbeitsleine am Pumpengriff befestigen','Am Anschlusskabel befestigen'],
        ['couple','Schlauch mit Pumpenausgang kuppeln','Schlauch lose neben die Pumpe legen'],
        pumpNozzle() ? ['outlet','Strahlrohr mit Schlauch kuppeln','Strahlrohr lose ablegen']
            : ['outlet','Schlauchende zum freien Auslauf festlegen','Auslauf zustellen'],
        ...(pumpNozzle() ? [['assist','Stationshelfer am Strahlrohr einteilen','Strahlrohr unbeaufsichtigt lassen']] : []),
        ['lower','Pumpe an der Arbeitsleine ablassen','Pumpe am Anschlusskabel ablassen'],
        ['power','Pumpbetrieb freigeben','Pumpe trocken betreiben']
    ];
    const metalRod = () => current().code === '6.3.1';
    let metalWork = 0;
    const metalActions = [
        ['Mit Gewindeschutz einspannen','Direkt auf dem Gewinde klemmen'],
        ['Schnittmaß an der Markierung prüfen','Ohne Kontrolle weitermachen'],
        ['Sägezug ausführen','Säge seitlich verkanten'],
        ['Schnittfläche feilen und entgraten','Grat stehen lassen'],
        ['Probemutter aufdrehen','Nur von außen ansehen']
    ];
    const poweredSaw = () => current().code === '6.3.3';
    const grinder = () => current().code === '6.3.4';
    const metalPipe = () => current().code === '6.3.2' || poweredSaw() || grinder();
    let pipeProgress = 0;
    const pipeActions = [
        [['orient','Zähne vom Griff weg ausrichten'],['tension','Blatt von Hand spannen']],
        [['pads','Schutzbacken einsetzen'],['clamp','Rohr einspannen']],
        [['near','Schnitt nahe der Spannbacken ansetzen'],['stroke','Ganzen Sägezug ausführen'],['check','Schnittfläche prüfen']]
    ];
    const poweredActions = [
        [['ppe','Handschuhe, Gehör- und Augenschutz prüfen']],
        [['metal','Metallsägeblatt einsetzen'],['lock','Blatt verriegeln'],['power','Strom verbinden']],
        [['clamp','Rohr einspannen']],
        [['square','Säge rechtwinklig ansetzen'],['stroke','Rohr durchtrennen'],['check','Schnittfläche kontrollieren']]
    ];
    const poweredSequence = [['ppe'],['metal','lock','power'],['clamp'],['square','stroke','check']];
    const grinderActions = [
        [['ppe','Schutzausstattung kontrollieren']],
        [['flange','Flansch einsetzen'],['disc','Metallscheibe zentrieren und festziehen'],['guard','Schutzhaube ausrichten']],
        [['power','Anschluss herstellen']],
        [['stance','Seitliche Arbeitsposition einnehmen'],['speed','Drehzahl abwarten'],['cut','Rohr durchtrennen']],
        [['off','Gerät ausschalten'],['stop','Scheibenstillstand abwarten'],['rest','Gerät ablegen']]
    ];
    const grinderSequence = [['ppe'],['flange','disc','guard'],['power'],['stance','speed','cut'],['off','stop','rest']];
    const sawSequence = () => grinder() ? grinderSequence : poweredSaw() ? poweredSequence : pipeSequence;
    const pipeSequence = [['orient','tension'],['pads','clamp'],['near','stroke','stroke','stroke','check']];
    const grinderPpe = () => current().code === '6.3.5';
    let ppeTarget = '';
    const ppeZones = [
        ['eyes','Augen'],['ears','Ohren'],['mouth','Mund und Nase'],['torso','Oberkörper'],
        ['hands','Hände'],['zip','Jackenverschluss'],['boots','Hosenbeine über den Stiefeln']
    ];
    let dialogue = false;
    const knotPractice = () => current().code === '3.1';
    let knotChoice = '';
    let knotTail = '';
    let firstCross = '';

    let boardExamined = false;
    let boardSolved = false;
    const ropeBoard = () => current().code === '3.1' && !exam();
    let ladderGrip = '';
    const ladderAssembly = () => current().code === '4.1';
    const ladderPins = new Set();
    const vest = () => current().code === '8.5';
    const vestChecks = new Set();
    const vestOptions = {
        1: [['hebel','Handauslösehebel prüfen'],['tablette','Automatiktablette prüfen'],['patrone','Patrone prüfen']],
        2: [['verschluss','Verschluss schließen']],
        3: [['leine','Griff nach außen führen']]
    };
    let crossingRoute = '';
    let bridgeLane = new Set();
    const crossing = () => current().code === '8.4';
    const sandStation = () => current().code === '8.1';
    const ladderChecks = new Set(['4.2','4.3','4.4','4.8']);
    const needsAngle = () => ladderChecks.has(current().code) && /Anstellwinkel/.test(next()?.[1] || '');
    const uses = {
        leinen:'bind', leitern:'climb', holz:'saw', stein:'saw', metall:'saw',
        last:'lift', wasser:'pump', verkehr:'signal', rettung:'lift'
    };

    function record(pass) {
        if (pass) {
            completed.add(key(current().code));
            try { localStorage.setItem(storageKey, JSON.stringify([...completed])); } catch {}
        }
        $('progress').textContent = completed.size + '/' + tasks.length;
        $('task-list').querySelectorAll('[data-task]').forEach(button => {
            const status = button.querySelector('small');
            status.textContent = completed.has(button.dataset.task) ? 'Erledigt' : '';
        });
    }

    function enterTask(code) {
        $('station').value = code;
        reset();
        $('programme-dialog').close();
        if (!legacy()) {
            enter('Station');
            remind();
        }
    }

    function init() {
        const groups = new Map();
        for (const entry of tasks) {
            if (!groups.has(entry.roomName)) groups.set(entry.roomName, []);
            groups.get(entry.roomName).push(entry);
        }
        $('station').innerHTML = [...groups].map(([name, entries]) =>
            `<optgroup label="${escape(name)}">${entries.map(entry =>
                `<option value="${key(entry.code)}">P ${entry.code} · ${escape(entry.title)}</option>`).join('')}</optgroup>`
        ).join('');
        $('station').value = 'p51';
        $('task-list').innerHTML = [...groups].map(([name, entries]) =>
            `<section><h3>${escape(name)}</h3>${entries.map(entry =>
                `<button data-task="${key(entry.code)}"><b>P ${entry.code}</b><span>${escape(entry.title)}</span><small></small></button>`
            ).join('')}</section>`).join('');
        $('programme').onclick = () => $('programme-dialog').showModal();
        $('equipment').onclick = () => {
            renderEquipment();
            $('equipment-dialog').showModal();
        };
        $('equipment-filter').oninput = renderEquipment;
        $('equipment-list').onclick = event => {
            const button = event.target.closest('[data-task]');
            if (!button) return;
            $('equipment-dialog').close();
            enterTask(button.dataset.task);
        };
        $('task-list').onclick = event => {
            const button = event.target.closest('[data-task]');
            if (button) enterTask(button.dataset.task);
        };
        $('retry').onclick = () => {
            $('result').close();
            enterTask($('station').value);
        };
        $('controls').onclick = event => {
            const button = event.target.closest('button');
            if (!button) return;
            const key = button.dataset.item || button.dataset.command;
            window.clickObject(key);
            const options = [...$('controls').querySelectorAll('button')];
            const same = options.find(next => next.dataset.item === key || next.dataset.command === key);
            (same || (next() ? options[0] : $('finish')))?.focus({preventScroll:true});
        };
        $('inventory').addEventListener('keydown', event => {
            if (event.key === 'Escape' && !legacy()) {
                chosen = '';
                render();
            }
        });
        record(false);
    }

    function renderEquipment() {
        const query = $('equipment-filter').value.trim().toLocaleLowerCase('de');
        const entries = [...allEquipment].filter(([item]) => item.toLocaleLowerCase('de').includes(query));
        $('equipment-count').textContent = entries.length + ' Gegenstände';
        $('equipment-list').innerHTML = entries.map(([item, stations]) => `<article>
            <img src="${sprites[item]}" alt="" loading="lazy"><b>${escape(item)}</b>
            <div>${stations.map(entry => `<button data-task="${key(entry.code)}"
            aria-label="P ${entry.code} · ${escape(entry.title)}">P ${entry.code}</button>`).join('')}</div>
        </article>`).join('');
    }

    function clear() {
        step = attempts = 0;
        sandFill = 0;
        ladderAngle = 60;
        sandSide = sandLayout = '';
        crossingRoute = '';
        bridgeLane.clear();
        vestChecks.clear();
        ladderPins.clear();
        stationVerb = 'use';
        decisionChoice = '';
        logChoice = '';
        wrapsForward = wrapsAcross = 0;
        lashingFinish = '';
        shacklePin = 0;
        abutmentAngle = 45;
        abutmentClips.clear();
        footKnots.clear();
        headRoute = headWraps = 0;
        sawGuide = sawSquare = false;
        sawStrokes = 0;
        jointPlates.clear();
        metalWork = 0;
        pipeProgress = 0;
        ppeTarget = '';
        pumpPrepared = false;
        hammerPpe = hammerBit = hammerPlaced = hammerResult = false;
        hammerSetting = '';
        rodSelections.clear();
        jointNails.clear();
        jointExplained = false;
        footTension.left = footTension.right = 0;
        drivenClips.clear();
        shackleWire = false;
        coilLoops = coilWraps = 0;
        coilTwist = coilTight = false;
        coilTail = '';
        dialogue = boardExamined = boardSolved = false;
        knotChoice = knotTail = firstCross = '';
        ladderGrip = '';
        chosen = '';
        staged = [];
        activity = 'idle';
        stand = [130, 300];
        clearTimeout(animation);
        $('controls').hidden = true;
        $('controls').textContent = '';
        $('game').classList.remove('practice');
    }

    function actor(person, action, x, y, id = '') {
        const count = action === 'run' ? 4 : frames[action];
        return `<g ${id ? `id="${id}"` : ''} transform="translate(${x} ${y})" pointer-events="none">
            ${person !== 'helfer' ? '<ellipse cy="-3" rx="14" ry="3" fill="#121d28" opacity=".34"/>' : ''}
            <svg x="-32" y="-75" width="64" height="76" viewBox="0 0 40 48">
                <image class="${count > 1 ? 'flipbook' : ''}" href="assets/people/${person}-${action}.png"
                    width="${40*count}" height="48"/>
            </svg></g>`;
    }

    function walk(run = false) {
        const player = $('player');
        if (!player) return;
        const img = player.querySelector('image');
        if (!img) return;
        clearTimeout(animation);
        img.setAttribute('href',run === true ? 'assets/people/helfer-run.png' : 'assets/people/helfer-walk.png');
        img.setAttribute('width',160);
        img.classList.add('flipbook');
        animation = setTimeout(() => {
            if (!img.isConnected) return;
            img.setAttribute('href','assets/people/helfer-idle.png');
            img.setAttribute('width',40);
            img.classList.remove('flipbook');
        }, 650);
    }

    function move(point, fast) {
        if (!legacy() && room === 'Station') stand = point;
        const player = $('player');
        if (!player) return;
        player.setAttribute('transform', `translate(${point[0]} ${point[1]})`);
        walk(fast);
    }

    function next() { return current().steps[step]; }

    function remind() {
        if (!next()) {
            say('Übung abgeschlossen. Lass sie bewerten.');
            return;
        }
        const [item, target] = next();
        const kind = current().mode;
        if (needsAngle() && !exam()) {
            say('Stelle den Anstellwinkel ein und bestätige ihn.');
            return;
        }
        if (kind === 'identify') say('Zeige ' + item + '.');
        else if (kind === 'name') say('Wähle die Bezeichnung für das abgebildete Werkzeug.');
        else if (kind === 'match') say('Welches Löschmittel gehört im Aufgabenkatalog zu „' + target + '“?');
        else if (current().code==='9.2' && step===1) say('Wer ist vor Ort dein Meldeempfänger?');
        else if (current().code==='9.2' && step===2) say('Wähle die kurze und sachliche Meldung zum Bild.');
        else if ($('mode').value === 'Lernmodus') say(target + '. Wähle Material und Aktion.');
        else say('Wähle Material und den nächsten Arbeitsschritt.');
    }

    function orderedItems(items) {
        return [...items].sort((a,b) => a.localeCompare(b,'de'));
    }

    function practiceScene(entry) {
        let scene = `<image href="assets/rooms/${entry.room}-scene.webp" width="640" height="340" preserveAspectRatio="none"/>`;
        if (current().mode === 'name' && next()) {
            scene += `<rect x="248" y="106" width="144" height="118" fill="#192b42" stroke="#cfbb77" stroke-width="2"/>
                <image href="${sprites[next()[0]]}" x="268" y="114" width="104" height="100"/>`;
        } else {
            // Keep the visual result of each distinct item until the station restarts.
            const visible = staged.slice(-5);
            for (const [i, item] of visible.entries()) {
                const x = 278 + i * 32;
                const y = 257 - (i % 2) * 13;
                scene += `<ellipse cx="${x+24}" cy="${y+44}" rx="20" ry="4" fill="#151d2b88"/>
                    <image href="${sprites[item]}" x="${x}" y="${y}" width="48" height="45"/>`;
            }
            if (chosen) scene += `<image href="${sprites[chosen]}" x="283" y="208" width="58" height="50"/>`;
        }
        if (entry.mode === 'sequence' && !finished && next() && !needsAngle() && !exam() && $('mode').value === 'Lernmodus' && !(entry.code==='9.2' && step>0)) {
            scene += hotspot('work-area', 278, 201, 111, 99, 'Arbeitsbereich');
        }
        if (entry.code==='9.2' && step>0) {
            scene += '<rect x="203" y="46" width="234" height="138" fill="#121d30" stroke="#cfbb77" stroke-width="2"/>'
                + '<image href="assets/rooms/schadenstelle.webp" x="209" y="52" width="222" height="126" />';
        }
        const decision = exerciseDecision();
        if (decision && step > decision[0]) {
            const item = entry.steps[decision[0]][0];
            scene += `<g><rect x="14" y="12" width="246" height="43" rx="3" fill="#16293a" stroke="#ad9374"/>
                <image href="${sprites[item]}" x="20" y="17" width="32" height="32"/>
                <text x="58" y="38" fill="#eedab7" font-size="12">${escape(decision[3])}</text></g>`;
        }
        if (logKnot()) {
            const paths = logKnot().slice(1,step).map(([, , path]) =>
                `<path d="${path}" fill="none" stroke="#e0b66f" stroke-width="4" stroke-linecap="round"/>`).join('');
            scene += '<rect x="260" y="94" width="134" height="76" rx="3" fill="#16293a" stroke="#ad9374"/>'
                + (step ? '<path d="M288 128H371" stroke="#a06c40" stroke-width="20" stroke-linecap="round"/>' : '')
                + paths;
        }
        if (grinderPpe()) {
            const overlays = [
                '<path d="M321 119h18" stroke="#90d5e6" stroke-width="4"/>',
                '<path d="M318 119v8m24-8v8" stroke="#e1ae47" stroke-width="4"/>',
                '<path d="M324 127h12v6h-12z" fill="#d7ddc7"/>',
                '<path d="M320 137h20v19h-20z" fill="#a77449"/>',
                '<path d="M311 148h6v7h-6zm32 0h6v7h-6z" fill="#a77449"/>',
                '<path d="M330 134v17" stroke="#f4dc9e" stroke-width="2"/>',
                '<path d="M322 158v7m16-7v7" stroke="#4787a4" stroke-width="5"/>'
            ];
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M317 115q13-19 26 0z" fill="#efcf4c"/>'
                + '<circle cx="330" cy="122" r="10" fill="#cfaa7b"/>'
                + '<path d="M319 133h22v24h-22zM322 156v11m16-11v11m-20-32-4 16m28-16 4 16" stroke="#4787a4" fill="#4787a4" stroke-width="5"/>'
                + overlays.slice(0,step).join('');
        }
        if (grinder()) {
            const mounted = step>=2 || (step===1 && pipeProgress>=2);
            const guarded = step>=2 || (step===1 && pipeProgress>=3);
            const running = (step===3 && pipeProgress>=2) || (step===4 && pipeProgress<2);
            const cut = step>=4 || (step===3 && pipeProgress>=3);
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M276 148h108" stroke="#9eb8c9" stroke-width="12"/>'
                + '<rect x="290" y="116" width="40" height="13" rx="3" fill="#438099"/>'
                + (mounted ? '<circle cx="335" cy="128" r="13" fill="#819ca8"/>' : '')
                + (guarded ? '<path d="M322 128a13 13 0 0 1 26 0" fill="none" stroke="#d6ddcd" stroke-width="4"/>' : '')
                + (step>=3 || (step===2 && pipeProgress) ? '<path d="M290 123q-12-2-14 14" fill="none" stroke="#d6ab66" stroke-width="2"/>' : '')
                + (running ? '<path d="M348 133l9 4m-9-1 6 6" stroke="#f4cc81" stroke-width="2"/>' : '')
                + (cut ? '<path d="M335 142v12" stroke="#16293a" stroke-width="4"/>' : '');
        }
        if (metalPipe() && !grinder()) {
            const clamped = poweredSaw() ? step >= 3 || (step === 2 && pipeProgress >= 1)
                : step >= 2 || (step === 1 && pipeProgress >= 1);
            const cut = poweredSaw() ? (step >= 4 || (step === 3 && pipeProgress >= 2) ? 15 : 0)
                : step >= 3 ? 15 : step === 2 ? Math.min(15,Math.max(0,pipeProgress-1)*5) : 0;
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M276 140h108" stroke="#9eb8c9" stroke-width="14"/>'
                + (clamped ? '<path d="M309 128v24m12-24v24" stroke="#be8557" stroke-width="5"/>' : '')
                + (poweredSaw() ? `<rect x="292" y="108" width="32" height="12" rx="3" fill="#438099"/>
                    ${step>=2 || (step===1 && pipeProgress>=1) ? '<path d="M324 115h20" stroke="#d6ddcd" stroke-width="3"/>' : ''}
                    ${step>=2 || (step===1 && pipeProgress>=3) ? '<path d="M292 118q-14 3-10 15" fill="none" stroke="#d6ab66" stroke-width="2"/>' : ''}`
                    : step || pipeProgress ? '<path d="M288 122q32-32 64 0h-64" fill="none" stroke="#d6ddcd" stroke-width="2"/>' : '')
                + (cut ? `<path d="M329 133v${cut}" stroke="#16293a" stroke-width="3"/>` : '');
        }
        if (metalRod()) {
            const cut = step >= 3 ? 12 : step === 2 ? metalWork*4 : 0;
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M278 135h109" stroke="#a9bfcb" stroke-width="9" stroke-dasharray="3 1"/>'
                + (step >= 1 ? '<path d="M287 123v25m11-25v25" stroke="#c88957" stroke-width="5"/>' : '')
                + (step >= 2 ? '<path d="M349 124v22" stroke="#ffdaa0" stroke-dasharray="2 2"/>' : '')
                + (cut ? `<path d="M349 130v${cut}" stroke="#16293a" stroke-width="3"/>` : '')
                + (step >= 4 ? '<path d="M345 130v10" stroke="#d7e5df" stroke-width="2"/>' : '')
                + (step >= 5 ? '<path d="M330 128h10v14h-10z" fill="#7893a3"/>' : '');
        }
        if (pumpPractice()) {
            const lowered = step >= pumpActions().length-1;
            const running = step >= pumpActions().length;
            const y = lowered ? 143 : 116;
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M274 143v21h65v-21" fill="#41738b" stroke="#7798a9" stroke-width="2"/>'
                + `<rect x="297" y="${y}" width="19" height="13" rx="2" fill="#b9c9b0"/>`
                + (step >= 1 ? `<path d="M283 103q17 0 23 ${y-103}" fill="none" stroke="#f2d189" stroke-width="2"/>` : '')
                + (step >= 2 ? `<path d="M316 ${y+5}Q330 116 345 124T387 125" fill="none" stroke="#cd845b" stroke-width="4"/>` : '')
                + (step >= 3 && pumpNozzle() ? '<path d="M380 125h15" stroke="#d7ddc7" stroke-width="5"/>' : '')
                + (step >= 4 && pumpNozzle() ? '<circle cx="380" cy="115" r="4" fill="#ecd85a"/>' : '')
                + (step >= 3 && !pumpNozzle() ? '<path d="M376 132h20" stroke="#badd94" stroke-width="3"/>' : '')
                + (running ? '<path d="M390 122l9-4m-9 7h10m-10 3 9 5" stroke="#a9ddf1" stroke-width="2"/>' : '');
        }
        if (hammerPractice()) {
            const result = hammerMode() === 'drill'
                ? '<ellipse cx="329" cy="146" rx="6" ry="3" fill="#263540"/>'
                : '<path d="M317 149l12-5 10 5 7-3" fill="none" stroke="#293942" stroke-width="3"/>';
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M280 151h104" stroke="#8c9da3" stroke-width="14"/>'
                + `<g transform="translate(0 ${hammerPlaced ? 9 : 0})">
                    <rect x="315" y="113" width="28" height="15" rx="2" fill="#3c7895"/>
                    ${hammerBit ? '<path d="M329 128v10" stroke="#d3e2e8" stroke-width="3"/>' : ''}
                </g>`
                + (hammerResult ? result : '')
                + (hammerSetting ? `<text x="275" y="108" fill="#ffe2a1" font-size="10">${hammerSetting==='drill'?'Bohren':'Schlagen'}</text>` : '')
                + (hammerPpe ? '<path d="M363 113l5 4 8-8" fill="none" stroke="#badd94" stroke-width="2"/>' : '');
        }
        if (rodJoint()) {
            const x = step === 0 && rodSelections.has('edge') ? 305 : 332;
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M279 138h105M332 111v49" stroke="#b48150" stroke-width="18"/>'
                + (step || rodSelections.size ? `<path d="M${x-4} 128l8 8m-8 0 8-8" stroke="#e9cfaa" stroke-width="2"/>` : '')
                + (step >= 2 ? '<circle cx="332" cy="132" r="5" fill="#352a24"/>' : '')
                + (step >= 3 ? '<path d="M332 112v44" stroke="#8dadbc" stroke-width="4"/>' : '')
                + [113,151].map((y,i) => {
                    const side = i ? 'bottom' : 'top';
                    const washer = step>=4 || (step===3 && rodSelections.has(side));
                    const nut = step>=5 || (step===4 && rodSelections.has(side));
                    return (washer ? `<rect x="324" y="${y}" width="16" height="5" fill="#c7dae3"/>` : '')
                        + (nut ? `<rect x="327" y="${y-4}" width="10" height="5" fill="#6c8797"/>` : '');
                }).join('');
        }
        if (woodJoint()) {
            const plates = ['left','right'].map((side,i) => jointPlates.has(side)
                ? `<path d="M${296+i*53} 120v18h17" fill="none" stroke="#aabfca" stroke-width="8"/>`
                : '').join('');
            const nails = [...jointNails].map(index =>
                `<circle cx="${[296,308,349,361][index]}" cy="${index%2 ? 138 : 126}" r="2" fill="#26353e"/>`).join('');
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M279 138h105M331 111v49" stroke="#b48150" stroke-width="18"/>' + plates + nails;
        }
        if (woodSaw()) {
            const cut = Math.min(20,sawStrokes*7);
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M275 145h115" stroke="#b48150" stroke-width="21"/>'
                + '<path d="M331 133v23" stroke="#e9cfaa" stroke-dasharray="2 2"/>'
                + (sawGuide ? '<path d="M324 119v39" stroke="#8dadbc" stroke-width="5"/>' : '')
                + (cut ? `<path d="M331 134v${cut}" stroke="#432e22" stroke-width="3"/>` : '')
                + (sawSquare ? '<path d="M337 137h17m-17 0v19" stroke="#d4e4ae" stroke-width="4"/>' : '');
        }
        if (headTie() && step >= 1) {
            const rope = path => `<path d="${path}" fill="none" stroke="#f4d182" stroke-width="2.5"/>`;
            scene += '<rect x="260" y="95" width="145" height="82" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M296 106v58m66-58v58m-66-47h66" stroke="#95acb8" stroke-width="5"/>'
                + '<path d="M274 144h117" stroke="#b48150" stroke-width="8"/>'
                + (headRoute >= 1 ? rope('M278 153q14-21 26-10t-18 2') : '')
                + (headRoute >= 2 ? rope('M301 145q-18-23-6-33t12 21l27 12') : '')
                + Array.from({length:headWraps},(_,i) => rope(`M${322+5*i} 116q-3 15 0 29`)).join('')
                + (headRoute === 4 ? rope('M338 145q32-6 28-23t-14 3l20 20q10 8 15-1') : '');
        }
        if (footTie() && step >= 1) {
            const sides = ['left','right'].map((side,i) => {
                if (!footKnots.has(side)) return '';
                const x = 306+i*47;
                const end = x+(i ? 12 : -12);
                const slack = (2-footTension[side])*7;
                return `<path d="M${x} 125q0 ${15+slack} ${end-x} 28" fill="none" stroke="#f4d182" stroke-width="3"/>`;
            }).join('');
            scene += '<rect x="260" y="95" width="145" height="79" fill="#16293a" stroke="#ad9374"/>'
                + '<path d="M306 110v28m47-28v28m-47-13h47" stroke="#95acb8" stroke-width="5"/>'
                + '<path d="M280 153h97" stroke="#b48150" stroke-width="8"/>' + sides;
        }
        if (abutment()) {
            const clips = ['left','right'].map((side,i) => abutmentClips.has(side)
                ? `<path d="M${300+i*45} 139v-9h9v9" fill="none" stroke="${drivenClips.has(side) ? '#c1d69e' : '#f1b458'}" stroke-width="3"/>`
                : '').join('');
            scene += `<rect x="260" y="95" width="145" height="80" fill="#16293a" stroke="#ad9374"/>
                <path d="M276 108h111" stroke="#7d94a6" stroke-width="7"/>
                <g transform="rotate(${90-abutmentAngle} 328 130)">
                    <path d="M305 109v47m45-47v47M292 137h71" stroke="#b48150" stroke-width="8"/>${clips}
                </g><text x="370" y="167" fill="#fff1bc" font-size="12">${abutmentAngle}°</text>`;
        }
        if (shacklePractice() && step >= 2) {
            const links = [282,298,314,356,372,388].map((x,i) =>
                `<ellipse cx="${x}" cy="130" rx="9" ry="${i%2 ? 3 : 6}" fill="none" stroke="#a1b3c0" stroke-width="3"/>`).join('');
            scene += '<rect x="266" y="95" width="136" height="74" rx="3" fill="#16293a" stroke="#ad9374"/>'
                + links + (step >= 3 ? '<path d="M321 141v-17q0-12 15-12t15 12v17" fill="none" stroke="#e1aa62" stroke-width="5"/>' : '')
                + (shacklePin ? `<path d="M${shacklePin===2 ? 307 : 311} 142h42" stroke="#ded8ad" stroke-width="4"/>` : '')
                + (shackleWire ? '<path d="M310 143q-9-9 5-13t8 11q-5 7-13 2" fill="none" stroke="#ee9b51" stroke-width="2"/>' : '');
        }
        if (lashing() && step > 0) {
            const tripod = entry.code === '3.6';
            const stroke = (path,color,width) =>
                `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
            const wood = tripod ? 'M296 109v48 M326 109v48 M356 109v48' : 'M286 132h80 M326 107v50';
            scene += '<rect x="270" y="95" width="116" height="74" rx="3" fill="#16293a" stroke="#ad9374"/>'
                + stroke(wood,'#a77449',15)
                + (step >= 2 ? stroke('M315 122q12 11 22 0m-22 0 22 8','#fbce8b',2) : '')
                + Array.from({length:wrapsForward},(_,i) => tripod
                    ? stroke(`M287 ${116+i*5}q18-8 39 0t39 0`,'#e3ac60',2)
                    : stroke(`M${312+i*6} 118v28`,'#e3ac60',2)).join('')
                + Array.from({length:wrapsAcross},(_,i) => stroke(`M313 ${123+i*5}h26`,'#f8e4ae',2)).join('')
                + (step >= 4 ? stroke('M339 148q10-8 14 2t-13 6','#fff0ad',3) : '');
        }
        if (coilPractice()) {
            const loops = Array.from({length:coilLoops},(_,i) =>
                `<ellipse cx="327" cy="135" rx="${42-i*2}" ry="${23-i*2}" fill="none" stroke="#ddae65" stroke-width="2"/>`).join('');
            const wraps = Array.from({length:coilWraps},(_,i) =>
                `<path d="M${319+i*4} 114q-4 22 0 42" fill="none" stroke="${coilTight ? '#fff0b0' : '#a58552'}" stroke-width="3"/>`).join('');
            const detail = coilTwist ? '<text x="271" y="106" fill="#ffc48b" font-size="10">Drall in der Leine</text>' : '';
            const tail = coilTail ? `<path d="M339 148q10 8 ${coilTail==='long' ? 43 : 14} 13"
                fill="none" stroke="#ddae65" stroke-width="2"/>` : '';
            scene += '<rect x="260" y="94" width="134" height="76" rx="3" fill="#16293a" stroke="#ad9374"/>'
                + loops + wraps + detail + tail;
        }
        if (knotPractice()) {
            const colors = firstCross === 'left' || (!firstCross && knotChoice === 'left')
                ? ['#e1a559','#a6cbdd'] : ['#a6cbdd','#e1a559'];
            const crossed = step >= 1 || knotChoice;
            const joined = step >= 2 || (step === 1 && knotChoice);
            const left = !crossed ? 'M260 132H350' : joined
                ? 'M260 143C310 143 308 104 334 104S359 141 393 141' : 'M260 139Q310 139 330 124T393 115';
            const right = !crossed ? 'M301 153H393' : joined
                ? 'M260 119C302 119 310 152 334 152S355 117 393 117' : 'M260 115Q310 115 330 130T393 139';
            scene += `<rect x="250" y="94" width="154" height="70" rx="3" fill="#16293a" stroke="#ad9374"/>
                <path d="${left}" fill="none" stroke="${colors[0]}" stroke-width="4" stroke-linecap="round"/>
                <path d="${right}" fill="none" stroke="${colors[1]}" stroke-width="4" stroke-linecap="round"/>`;
        }
        if (!knotPractice() && !coilPractice() && !logKnot() && !lashing() && !shacklePractice()) scene += situation(entry);
        if (ropeBoard()) {
            scene += '<rect x="163" y="146" width="79" height="43" fill="#573e2a" stroke="#cfac76" stroke-width="2"/>';
            if (boardSolved) scene += '<path d="M173 166h19q8-15 17 0t21 0M173 173h19q8-15 17 0t21 0" fill="none" stroke="#eac88c" stroke-width="2"/>';
            scene += hotspot('rope-board',162,143,82,49,'Knotenbrett');
        }
        scene += actor('ausbilder','idle',545,278);
        scene += hotspot('station-instructor',515,215,59,64,'Ausbilder');
        scene += actor('stationshelfer', activity === 'signal' ? 'signal' : 'idle', 455, 292, 'trainee');
        scene += actor('helfer',activity,...stand,'player');
        return scene;
    }

    function situation(entry) {
        if ((!step && !needsAngle() && !sandStation() && !crossing() && !vest() && !ladderAssembly()) || entry.mode !== 'sequence') return '';
        const compact = (item,x,y,w,h) => `<image href="${sprites[item]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
        switch (entry.room) {
            case 'leinen': {
                if (!staged.includes('Arbeitsleine') && !staged.includes('Anschlagkette')) return '';
                const length = Math.min(7,step+1);
                const wraps = Array.from({length}, (_,i) =>
                    `<path d="M${300+i*5} 181 q-15 17 2 28" fill="none" stroke="#dac77b" stroke-width="3"/>`).join('');
                return `<g transform="translate(0 10)"><path d="M276 199h103" stroke="#5a3826" stroke-width="12"/>${wraps}</g>`;
            }
            case 'leitern': {
                if (ladderAssembly()) {
                    const section = x => `<g transform="translate(${x} 0)">
                        <path d="M0 195h110 M0 223h110" stroke="#cec0a3" stroke-width="5"/>
                        <path d="M12 195v28 M32 195v28 M52 195v28 M72 195v28 M92 195v28" stroke="#a9a290" stroke-width="3"/>
                    </g>`;
                    return section(220) + section(step >= 2 ? 315 : 367)
                        + (step >= 2 ? ['links','rechts'].map((side,i) =>
                            `<rect x="320" y="${190+i*28}" width="12" height="10" stroke="#202832"
                            fill="${ladderPins.has(side) ? '#91bd7f' : '#f1b458'}"/>`).join('') : '');
                }
                if (!staged.includes('Steckleiterteil B') && !needsAngle()) return '';
                const degrees = entry.code==='4.1' ? 13 : ladderAngle;
                const origin = [377,245];
                const radius = 38;
                const theta = degrees * Math.PI / 180;
                const top = length => [origin[0]-length*Math.cos(theta), origin[1]-length*Math.sin(theta)];
                const ladder = `<g transform="rotate(${degrees-90} ${origin.join(' ')})">
                    <path d="M365 245V125 M389 245V125" stroke="#cec0a3" stroke-width="5"/>
                    <path d="M365 135H389 M365 148H389 M365 161H389 M365 174H389 M365 187H389
                      M365 200H389 M365 213H389 M365 226H389 M365 239H389" stroke="#a9a290" stroke-width="3"/>
                </g>`;
                if (ladderClimb() && step >= 2) {
                    const [x,y] = top(53);
                    return ladder + `<rect x="377" y="235" width="13" height="10" fill="#e1ae47"/>
                        <text x="400" y="243" fill="#fff1bc" font-size="12">Fußpunkt gesichert</text>`
                        + (ladderGrip ? `<rect x="${x+(ladderGrip==='sprosse' ? -4 : 8)}" y="${y-3}" width="8" height="6" fill="#ffda50"/>` : '');
                }
                if (!needsAngle() || finished) return ladder;
                return ladder + `<g><line x1="301" x2="397" y1="245" y2="245" stroke="#fff1bc" stroke-width="1"/>
                    <path d="M${origin[0]-radius} ${origin[1]} A${radius} ${radius} 0 0 1 ${top(radius).join(' ')}"
                        fill="none" stroke="#ffda50" stroke-width="3"/><text x="311" y="236" fill="#fff1bc"
                        stroke="#162636" stroke-width="3" paint-order="stroke" font-size="16">${degrees}°</text></g>`;
            }
            case 'last':
                return `<g transform="translate(0 ${activity==='lift' ? -step*4 : 0})">${compact('Betonplatte',348,204,86,44)}</g>`
                    + (staged.includes('Unterlegholz') ? compact('Unterlegholz',351,238,57,32) : '');
            case 'wasser':
                if (vest()) {
                    return `<rect x="280" y="146" width="154" height="113" fill="#192c40" stroke="#90a5a9" stroke-width="2"/>`
                        + compact('THW-Rettungsweste',295,165,83,81)
                        + (step >= 1 ? compact('Aufblasvorrichtung',374,154,42,39) : '')
                        + (vestChecks.has('verschluss') ? '<rect x="329" y="210" width="19" height="6" fill="#d3d8c6"/>' : '')
                        + (vestChecks.has('leine') ? '<path d="M346 206l13 17v12" fill="none" stroke="#ffe0a2" stroke-width="3"/><rect x="354" y="235" width="11" height="6" fill="#ffbf43"/>' : '')
                        + (step >= 1 ? `<text x="371" y="213" fill="#ffdf91" font-size="12">${['hebel','tablette','patrone'].filter(id => vestChecks.has(id)).length}/3 geprüft</text>` : '');
                }
                if (crossing()) {
                    const route = crossingRoute === 'gerade'
                        ? 'M277 208L277 282' : 'M277 208L277 235L305 235L305 282';
                    return `<rect x="187" y="214" width="270" height="62" fill="#303744" stroke="#aab3af" stroke-width="2"/>
                        <path d="M190 245H454" stroke="#e6dcb1" stroke-width="2" stroke-dasharray="17 10"/>`
                        + (step >= 2 ? compact('Verkehrsleitkegel',213,211,27,27) + compact('Verkehrsleitkegel',404,252,27,27) : '')
                        + (crossingRoute ? `<path d="${route}" stroke="#cdb377" stroke-width="5" fill="none"/>` : '')
                        + [...bridgeLane].map(y => compact('Schlauchbrücke',258,y,38,27)).join('');
                }
                if (sandStation()) {
                    if (step === 2 || step === 3) {
                        const gap = sandLayout === 'dicht' ? 28 : 54;
                        return `<text x="284" y="185" fill="#fff1bc" stroke="#13223a" paint-order="stroke"
                            stroke-width="4" font-size="15">Landseite ↑</text>`
                            + [0,1,2].map(i => {
                                const x = 278+i*gap;
                                return compact('Sandsack (gefüllt)',x,207,48,31)
                                    + `<rect x="${x+24}" y="${sandSide==='land' ? 214 : 229}" width="5" height="3" fill="#fff1bc"/>`;
                            }).join('');
                    }
                    return `<rect x="302" y="188" width="72" height="49" fill="#1e2d38" stroke="#dcbe79" stroke-width="2"/>
                        <rect x="306" y="${233-sandFill*13}" width="64" height="${sandFill*13}" fill="#b68e59"/>
                        <text x="318" y="218" fill="white" font-size="14">${sandFill}/3</text>`;
                }
                if (!staged.includes('Druckschlauch')) return '';
                return `<path d="M362 214 Q421 234 436 196 T518 183" fill="none" stroke="#623f30" stroke-width="6"/>`
                    + (staged.includes('Stromanschluss') ? '<path d="M518 183q18 -13 40 8" stroke="#8fdbe5" stroke-width="4" fill="none"/>' : '');
            case 'verkehr':
                if (!staged.includes('Verkehrsleitkegel')) return '';
                return [0,1,2].map(i=>compact('Verkehrsleitkegel',328+i*35,197-i*5,36,47)).join('');
            case 'holz':
            case 'stein':
            case 'metall': {
                if (activity!=='saw') return '';
                const dust = entry.room==='metall' ? '#ffd37e' : '#cbb89c';
                return `<g class="work-dust" fill="${dust}"><rect x="320" y="221" width="4" height="4"/>
                    <rect x="331" y="215" width="3" height="3"/><rect x="342" y="219" width="4" height="3"/></g>`;
            }
            default:
                return '';
        }
    }

    function itemButtons(entry) {
        return orderedItems(entry.items).map((item) => {
            const index = entry.items.indexOf(item);
            const label = escape(item);
            const nameMode = entry.mode === 'name';
            return `<button type="button" class="supply ${chosen === item ? 'active' : ''}"
                data-item="item:${index}" ${finished ? "disabled" : ""} aria-label="${label}" aria-pressed="${chosen === item}">
                ${nameMode ? '' : `<img src="${sprites[item]}" alt="" draggable="false">`}
                ${entry.mode === 'identify' && !finished ? '' : `<span>${label}</span>`}
            </button>`;
        }).join('');
    }

    function renderPractice() {
        const entry = current();
        $('game').classList.add('practice');
        $('room').textContent = entry.roomName;
        $('title').textContent = 'P ' + entry.code + ' · ' + entry.title;
        $('hint').disabled = exam() || finished;
        $('finish').disabled = !exam() && Boolean(next()) && !finished;
        $('scene').innerHTML = `<svg viewBox="0 0 640 340" aria-label="${escape(entry.roomName)}">${practiceScene(entry)}</svg>`;
        let upcoming = entry.steps.map(([,label],index) => ({label,index}))
            .filter(({index}) => index >= step);
        if (entry.code==='9.2' && next()) {
            upcoming = [{label:next()[1],index:step}];
            const alternatives = [
                [],
                ['Eine vorbeigehende Person informieren', 'Eine beliebige Führungskraft am Sammelplatz ansprechen'],
                ['Zug an der Schadenstelle. Gebäude unbeschädigt.', 'Zug in Gebäude. Alle Personen sind sicher.']
            ];
            upcoming.push(...alternatives[step].map((label,i)=>({label,index:-i-1})));
        }
        upcoming.sort((a,b) => a.label.localeCompare(b.label,'de'));
        let commands = entry.mode === 'sequence' && upcoming.length
            ? `<section><h2>Aktionen</h2><div class="action-grid">${upcoming.map(({label,index}) =>
                `<button data-command="step:${index}" ${finished ? 'disabled' : ''}>${escape(label)}</button>`
            ).join('')}</div></section>` : '';
        if (sandStation() && !finished && (step === 0 || step === 2)) {
            const option = (id, label, active) => `<button data-command="sand:${id}"
                aria-pressed="${active}" class="${active ? 'active' : ''}">${label}</button>`;
            const choices = step === 0
                ? [1,2,3].map(value=>option(value,value+'/3',value===sandFill)).join('')
                : option('land','Öffnung landwärts',sandSide==='land') + option('wasser','Öffnung wasserseitig',sandSide==='wasser')
                  + option('dicht','Flach und dicht legen',sandLayout==='dicht') + option('lücke','Mit Lücken legen',sandLayout==='lücke');
            commands = `<section><h2>${step===0 ? 'Füllmenge' : 'Sandsackverbund'}</h2><div class="action-grid">
                ${choices}<button data-command="step:${step}">${escape(next()[1])}</button></div></section>`;
        }
        if (crossing() && !finished && (step === 2 || step === 3)) {
            const choices = step === 2
                ? [['gerade','Gerade über beide Fahrspuren',crossingRoute==='gerade'],['knick','Mit Knick über die Straße',crossingRoute==='knick']]
                : [[215,'Brücke auf der oberen Fahrspur',bridgeLane.has(215)],[246,'Brücke auf der unteren Fahrspur',bridgeLane.has(246)]];
            commands = `<section><h2>Straßenquerung</h2><div class="action-grid">
                ${choices.map(([id,label,active]) => `<button data-command="cross:${id}" aria-pressed="${active}"
                    class="${active ? 'active' : ''}">${label}</button>`).join('')}
                <button data-command="step:${step}">${escape(next()[1])}</button></div></section>`;
        }
        if (vest() && !finished && vestOptions[step]) {
            commands = `<section><h2>Rettungsweste</h2><div class="action-grid">
                ${vestOptions[step].map(([id,label]) => `<button data-command="vest:${id}"
                    aria-pressed="${vestChecks.has(id)}" class="${vestChecks.has(id) ? 'active' : ''}">${label}</button>`).join('')}
                <button data-command="step:${step}">${escape(next()[1])}</button></div></section>`;
        }
        if (ladderClimb() && step === 2 && !finished) {
            commands = `<section><h2>Griff beim Aufstieg</h2><div class="action-grid">
                <button data-command="grip:sprosse" aria-pressed="${ladderGrip==='sprosse'}">An den Sprossen halten</button>
                <button data-command="grip:holm" aria-pressed="${ladderGrip==='holm'}">An den Holmen halten</button>
                <button data-command="step:2">Aufsteigen</button></div></section>`;
        }
        if (ladderAssembly() && step === 2 && !finished) {
            commands = `<section><h2>Federsperrbolzen</h2><div class="action-grid">
                ${['links','rechts'].map(side => `<button data-command="pin:${side}"
                    aria-pressed="${ladderPins.has(side)}" class="${ladderPins.has(side) ? 'active' : ''}">Bolzen ${side} prüfen</button>`).join('')}
                <button data-command="step:2">Zugprobe durchführen</button></div></section>`;
        }
        if (needsAngle() && !finished) {
            commands = `<section><h2>Anstellwinkel</h2><div class="action-grid">
                <button data-command="angle:down" ${ladderAngle<=50 ? 'disabled' : ''}>−5°</button>
                <output aria-live="polite">${ladderAngle}°</output>
                <button data-command="angle:up" ${ladderAngle>=85 ? 'disabled' : ''}>+5°</button>
                <button data-command="angle:apply">Winkel bestätigen</button>
            </div></section>`;
        }
        if (knotPractice() && next() && !finished) {
            const option = (id,label,active) => `<button data-command="knot:${id}"
                aria-pressed="${active}" class="${active ? 'active' : ''}">${label}</button>`;
            const choices = step < 2
                ? option('left','Linkes Ende über rechts und durch',knotChoice==='left')
                    + option('right','Rechtes Ende über links und durch',knotChoice==='right')
                : option('parallel','Stränge parallel führen',knotChoice==='parallel')
                    + option('crossed','Stränge verdreht lassen',knotChoice==='crossed')
                    + option('long','Freie Enden mindestens 10 × Leinendurchmesser',knotTail==='long')
                    + option('short','Freie Enden kürzer lassen',knotTail==='short');
            commands = `<section><h2>${['Erster Halbknoten','Zweiter Halbknoten','Knoten prüfen'][step]}</h2>
                <div class="action-grid">${choices}<button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        const decision = exerciseDecision();
        if (decision?.[0] === step && !finished) {
            const options = [['a',decision[1]],['b',decision[2]]].sort((a,b) => a[1].localeCompare(b[1],'de'));
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${options.map(([id,label]) => `<button data-command="decision:${id}"
                    aria-pressed="${decisionChoice===id}" class="${decisionChoice===id ? 'active' : ''}">${escape(label)}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (coilPractice() && next() && !finished) {
            const choices = [
                [['loop','Drallfreien Schlag legen'],['twist','Verdrehten Schlag legen'],['undo','Letzten verdrehten Schlag lösen']],
                [['wrap','Querwicklung hinzufügen'],['tight','Wicklungen straff ziehen']],
                [['long','Überhang: mindestens 10 × Leinendurchmesser'],['short','Überhang: kürzer als 10 × Leinendurchmesser']]
            ][step];
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${choices.map(([id,label]) => `<button data-command="coil:${id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (logKnot() && next() && !finished) {
            const [accepted,alternative] = logKnot()[step];
            const options = [['a',accepted],['b',alternative]].sort((a,b) => a[1].localeCompare(b[1],'de'));
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${options.map(([id,label]) => `<button data-command="log:${id}"
                    aria-pressed="${logChoice===id}" class="${logChoice===id ? 'active' : ''}">${escape(label)}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (lashing() && (step === 2 || step === 3) && !finished) {
            const tripod = entry.code === '3.6';
            const button = (id,label) => `<button data-command="lash:${id}">${label}</button>`;
            const options = step === 2
                ? button('forward',tripod ? `Achterschlag legen (${wrapsForward})` : `Schlag längs legen (${wrapsForward})`)
                    + (tripod ? '' : button('across',`Schlag quer legen (${wrapsAcross})`))
                    + button('reset','Wicklung zurücknehmen')
                : button('finish',tripod ? 'Würgeschlag ausführen' : 'Mit Rosette festziehen')
                    + button('loose','Lose lassen');
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">${options}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (shacklePractice() && step === 3 && !finished) {
            commands = `<section><h2>Schäkelbolzen sichern</h2><div class="action-grid">
                <button data-command="shackle:tighten">Bolzen ganz eindrehen</button>
                <button data-command="shackle:back">Eine halbe Umdrehung zurück</button>
                <button data-command="shackle:wire">Mit Bindedraht sichern</button>
                <button data-command="step:3">Verbindung prüfen</button></div></section>`;
        }
        if (abutment() && next() && !finished) {
            const button = (id,label,active) => `<button data-command="abutment:${id}"
                aria-pressed="${active}">${label}</button>`;
            const options = step === 0
                ? button('45','45° zur Wand',abutmentAngle===45) + button('90','90° zur Wand',abutmentAngle===90)
                : ['left','right'].map((side,i)=>button(side,
                    (step===1 ? 'Klammer ansetzen · ' : 'Klammer eintreiben · ') + ['links','rechts'][i],
                    (step===1 ? abutmentClips : drivenClips).has(side))).join('');
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">${options}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (footTie() && step >= 1 && next() && !finished) {
            const options = ['left','right'].map((side,i) => {
                const label = ['Links','Rechts'][i];
                return step === 1
                    ? `<button data-command="foot:tie:${side}" aria-pressed="${footKnots.has(side)}">${label}: Holm und Sprosse einbinden</button>`
                    : `<button data-command="foot:pull:${side}">${label} spannen (${footTension[side]}/2)</button>
                       <button data-command="foot:slack:${side}">${label} lockern</button>`;
            }).join('');
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">${options}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (headTie() && step === 1 && !finished) {
            commands = `<section><h2>Leinenführung am Leiterkopf</h2><div class="action-grid">
                ${headActions.map(([id,label]) => `<button data-command="head:${id}">${label}
                    ${id==='wrap' ? '('+headWraps+'/3)' : ''}</button>`).join('')}
                <button data-command="head:reset">Leine neu legen</button>
                <button data-command="step:1">Verbindung prüfen</button></div></section>`;
        }
        if (woodSaw() && step > 0 && next() && !finished) {
            const options = [[],[['guide','Führungsholz mit der Zwinge fixieren']],
                [['full','Säge über die ganze Blattlänge führen'],['short','Kurzen Hub ausführen']],
                [['square','Winkel am Sägeschnitt anlegen']]][step];
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${options.map(([id,label]) => `<button data-command="wood-saw:${id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (woodJoint() && step > 0 && next() && !finished) {
            const options = step === 1
                ? [['left','Linken Winkel mittig ansetzen'],['right','Rechten Winkel mittig ansetzen']]
                : [0,1,2,3].map(index=>['nail-'+index,'Nagel '+(index+1)+' setzen'])
                    .concat([['explain','Weitere Ausführung erklären']]);
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${options.map(([id,label]) => `<button data-command="joint:${id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (rodJoint() && next() && !finished) {
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${rodChoices[step].map(([id,label]) => `<button data-command="rod:${id}"
                    aria-pressed="${rodSelections.has(id)}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (hammerPractice() && next() && !finished) {
            const actions = [
                [['ppe','Augen- und Gehörschutz sowie Handschuhe prüfen']],
                [['bit','Aufsatz einsetzen und Arretierung prüfen']],
                [['drill','Wahlschalter auf Bohren'],['strike','Wahlschalter auf Schlagen']],
                [['place','Gerät am Übungsblock ansetzen'],['start','Gerät betätigen']]
            ][step];
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${actions.map(([id,label]) => `<button data-command="hammer:${id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (pumpPractice() && next() && !finished) {
            const [action,accepted,alternative] = pumpActions()[step];
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                <button data-command="pump:${action}" aria-pressed="${pumpPrepared}">${accepted}</button>
                <button data-command="pump:wrong">${alternative}</button>
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (metalRod() && next() && !finished) {
            const [action,alternative] = metalActions[step];
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                <button data-command="metal-rod:apply">${action}${step===2 ? ' ('+metalWork+'/3)' : ''}</button>
                <button data-command="metal-rod:wrong">${alternative}</button>
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (metalPipe() && next() && !finished) {
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${(grinder() ? grinderActions : poweredSaw() ? poweredActions : pipeActions)[step].map(([id,label]) => `<button data-command="pipe:${id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Bestätigen</button></div></section>`;
        }
        if (grinderPpe() && next() && !finished) {
            commands = `<section><h2>${escape(next()[1])}</h2><div class="action-grid">
                ${ppeZones.map(([id,label]) => `<button data-command="ppe-zone:${id}"
                    aria-pressed="${ppeTarget===id}">${label}</button>`).join('')}
                <button data-command="step:${step}">Ausrüstung anlegen oder richten</button></div></section>`;
        }
        $('controls').hidden = false;
        $('controls').innerHTML = `<section><h2>${entry.mode === 'name' ? 'Bezeichnungen' : 'Material'}</h2><div class="supply-grid">${itemButtons(entry)}</div></section>${dialogue ? `<section><h2>Gespräch am Knotenbrett</h2><div class="action-grid">
            <button data-command="dialogue:board">Wofür ist das Brett?</button>
            <button data-command="dialogue:joke">Kann ich den Knoten auch per Funk melden?</button>
            <button data-command="dialogue:close">Ich probiere es aus.</button></div></section>` : commands}`;
        $('verbs').innerHTML = Object.entries(stationVerbs).map(([id,label]) =>
            `<button data-command="verb:${id}" class="${stationVerb===id ? 'active' : ''}"
                aria-pressed="${stationVerb===id}">${label}</button>`
        ).join('') + '<button data-command="station-instructor">Ausbilder</button><button data-command="practice-hof">Zum Hof</button>';
        $('inventory').textContent = stationVerb==='use' && chosen
            ? 'Benutze ' + chosen + ' mit …'
            : stationVerbs[stationVerb] + ' … · Arbeitsschritte ' + step + '/' + entry.steps.length;
        return true;
    }

    function render() {
        if (!legacy() && room === 'Station') return renderPractice();
        $('game').classList.remove('practice');
        $('finish').disabled = !legacy();
        $('controls').hidden = !legacy();
        $('controls').textContent = '';
        $('controls').hidden = false;
        $('controls').innerHTML = '<div class="fallback-grid" aria-label="Szenenaktionen"></div>';
        queueMicrotask(() => {
            const grid = $('controls').querySelector('.fallback-grid');
            if (grid) grid.dataset.mode = legacy() ? 'legacy' : 'practice-nav';
            if (!grid) return;
            for (const node of $('scene').querySelectorAll('[data-object]')) {
                const button = document.createElement('button');
                button.dataset.command = node.dataset.object;
                button.textContent = node.getAttribute('aria-label');
                grid.append(button);
            }
        });
        return false;
    }

    function respond(correct) {
        if (finished || !next()) return;
        if (!correct) {
            attempts++;
            say(exam() ? 'Aktion erfasst.' : 'Das passt zu diesem Zeitpunkt nicht. Prüfe Material und Reihenfolge.');
            return;
        }
        const [item, label] = next();
        if (!staged.includes(item)) staged.push(item);
        activity = uses[current().room] || 'inspect';
        if (/prüfen|kontrollieren|schützen/i.test(label)) activity = 'inspect';
        if (/legen|bereitstellen|positionieren/i.test(label)) activity = 'carry';
        if (item === 'Stationshelfer') activity = 'signal';
        stand = [252,299];
        clearTimeout(animation);
        animation = setTimeout(() => {
            activity = 'idle';
            if (!legacy() && room === 'Station') {
                $('scene').querySelector('svg').innerHTML = practiceScene(current());
            }
        }, 860);
        step++;
        chosen = '';
        renderPractice();
        if (exam() && next() && current().mode === 'sequence') say('Aktion erfasst.');
        else remind();
    }

    function click(id) {
        if (legacy()) return false;
        if (id.startsWith('verb:') && room === 'Station') {
            const verb = id.slice(5);
            if (Object.hasOwn(stationVerbs,verb)) {
                stationVerb = verb;
                dialogue = false;
                renderPractice();
                say({use:'Wähle Material und ein Ziel.',look:'Wähle Material oder schau dir den Arbeitsbereich an.',
                    talk:'Klicke den Ausbilder an.',walk:'Klicke auf eine freie Stelle in der Szene.'}[verb]);
                const buttons = $('verbs').querySelectorAll('button');
                [...buttons].find(button => button.dataset.command === id)?.focus();
            }
            return true;
        }
        if (id.startsWith('dialogue:') && dialogue && ropeBoard()) {
            const topic = id.slice(9);
            if (topic === 'close') {
                dialogue = false;
                renderPractice();
                say('Der Ausbilder rückt das Knotenbrett zurecht.');
            } else if (topic === 'board') {
                say(boardSolved ? 'Ausbilder: Das Muster sitzt. Jetzt bist du am Arbeitsbereich dran.'
                    : 'Ausbilder: Schau dir die Kerben an. Eine Arbeitsleine hat hier deutlich mehr zu sagen als ich.');
            } else if (topic === 'joke') {
                say('Ausbilder: Klar. Aber wenn er sich löst, funkt er nicht zurück.');
            }
            return true;
        }
        if (id === 'rope-board' && ropeBoard()) {
            if (stationVerb === 'look') {
                boardExamined = true;
                say(boardSolved ? 'Das Leinenmuster hängt am Brett.' : 'Zwei Kerben für Leinen. Das Muster fehlt.');
            } else if (stationVerb === 'use') {
                if (chosen !== 'Arbeitsleine') say('Das Brett hat zwei Kerben für eine Leine.');
                else if (!boardExamined) say('Schau erst nach, wofür die Kerben da sind.');
                else {
                    boardSolved = true;
                    chosen = '';
                    renderPractice();
                    say('Das Brett zeigt jetzt ein Leinenmuster. Der Ausbilder nickt.');
                }
            }
            return true;
        }
        if (id === 'station-instructor') {
            if (stationVerb === 'talk') {
                if (ropeBoard() && !finished) {
                    dialogue = true;
                    renderPractice();
                    say('Ausbilder: Na, was möchtest du wissen?');
                    return true;
                }
                say(finished ? 'Ausbilder: Die Station ist ausgewertet.'
                    : exam() ? 'Ausbilder: Im Prüfungsmodus arbeitest du selbstständig.'
                    : 'Ausbilder: ' + current().title);
            } else say('Der Ausbilder wartet am Rand der Station.');
            return true;
        }
        if (id === 'work-area') {
            if (stationVerb === 'look') say('Hier führst du den aktuellen Arbeitsschritt aus.');
            if (stationVerb === 'use') return click('step:' + step);
            return true;
        }
        if (id === 'Ausbilder') {
            say('Wähle eine Praxisaufgabe oder beginne an der Übungsstation.');
            return true;
        }
        if (id === 'Station') {
            enter('Station');
            remind();
            return true;
        }
        if (id === 'practice-hof') {
            enter('Hof');
            return true;
        }
        if (id.startsWith('ppe-zone:')) {
            if (room !== 'Station' || finished || !grinderPpe() || !next() || stationVerb !== 'use') return true;
            const target = id.slice(9);
            if (ppeZones.some(([zone]) => zone === target)) ppeTarget = target;
            renderPractice();
            return true;
        }
        if (id.startsWith('pipe:')) {
            if (room !== 'Station' || finished || !metalPipe() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug.'); return true; }
            if (id.slice(5) === sawSequence()[step][pipeProgress]) {
                pipeProgress++;
                renderPractice();
            } else if (!exam()) say('Der Handgriff passt noch nicht zum Zustand des Werkstücks.');
            return true;
        }
        if (id.startsWith('metal-rod:')) {
            if (room !== 'Station' || finished || !metalRod() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug.'); return true; }
            if (id === 'metal-rod:apply') metalWork = Math.min(step === 2 ? 3 : 1, metalWork+1);
            else if (!exam()) say('Der Handgriff passt nicht zum Werkstück.');
            renderPractice();
            return true;
        }
        if (id.startsWith('pump:')) {
            if (room !== 'Station' || finished || !pumpPractice() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug oder Material.'); return true; }
            pumpPrepared = id === 'pump:'+pumpActions()[step][0];
            renderPractice();
            if (!pumpPrepared && !exam()) say('Der gewählte Handgriff passt nicht zum Pumpenaufbau.');
            return true;
        }
        if (id.startsWith('hammer:')) {
            if (room !== 'Station' || finished || !hammerPractice() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug oder Material.'); return true; }
            const action = id.slice(7);
            if (step === 0 && action === 'ppe') hammerPpe = true;
            if (step === 1 && action === 'bit') hammerBit = true;
            if (step === 2 && ['drill','strike'].includes(action)) hammerSetting = action;
            if (step === 3 && action === 'place') hammerPlaced = true;
            if (step === 3 && action === 'start') {
                if (!hammerPlaced) { if (!exam()) say('Setze das Gerät zuerst am Übungsblock an.'); return true; }
                hammerResult = true;
            }
            renderPractice();
            return true;
        }
        if (id.startsWith('rod:')) {
            if (room !== 'Station' || finished || !rodJoint() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug oder Material.'); return true; }
            const action = id.slice(4);
            if (!rodChoices[step].some(([key]) => key === action)) return true;
            if (step < 3 || action === 'round') rodSelections.clear();
            else rodSelections.delete('round');
            rodSelections.add(action);
            renderPractice();
            return true;
        }
        if (id.startsWith('joint:')) {
            if (room !== 'Station' || finished || !woodJoint() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug.'); return true; }
            const action = id.slice(6);
            if (step === 1 && ['left','right'].includes(action)) jointPlates.add(action);
            if (step === 2 && /^nail-[0-3]$/.test(action)) jointNails.add(Number(action.slice(-1)));
            if (step === 2 && action === 'explain') {
                jointExplained = jointNails.size === 4;
                if (!exam()) say(jointExplained ? 'Die weiteren Befestigungspunkte sind am zweiten Winkel erklärt.'
                    : 'Setze zuerst die vier Nägel an den vorgesehenen Positionen.');
            }
            renderPractice();
            return true;
        }
        if (id.startsWith('wood-saw:')) {
            if (room !== 'Station' || finished || !woodSaw() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Werkzeug.'); return true; }
            const action = id.slice(9);
            if (step === 1 && action === 'guide') sawGuide = true;
            if (step === 2 && action === 'full') sawStrokes = Math.min(3,sawStrokes+1);
            if (step === 2 && action === 'short') { if (!exam()) say('Nutze die ganze Blattlänge.'); return true; }
            if (step === 3 && action === 'square') sawSquare = true;
            renderPractice();
            return true;
        }
        if (id.startsWith('head:')) {
            if (room !== 'Station' || finished || !headTie() || step !== 1 || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst die Arbeitsleine.'); return true; }
            const action = id.slice(5);
            if (action === 'reset') headRoute = headWraps = 0;
            else if (headActions[headRoute]?.[0] !== action) {
                if (!exam()) say('Der Handgriff passt noch nicht zum Verlauf der Leine.');
                return true;
            } else if (action === 'wrap') {
                headWraps++;
                if (headWraps === 3) headRoute++;
            } else headRoute++;
            renderPractice();
            return true;
        }
        if (id.startsWith('foot:')) {
            if (room !== 'Station' || finished || !footTie() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst die Arbeitsleine.'); return true; }
            const [,action,side] = id.split(':');
            if (!Object.hasOwn(footTension,side)) return true;
            if (action === 'tie' && step === 1) footKnots.add(side);
            if (action === 'pull' && step === 2) footTension[side] = Math.min(2,footTension[side]+1);
            if (action === 'slack' && step === 2) footTension[side] = Math.max(0,footTension[side]-1);
            renderPractice();
            return true;
        }
        if (id.startsWith('abutment:')) {
            if (room !== 'Station' || finished || !abutment() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst das passende Material.'); return true; }
            const value = id.slice(9);
            if (step === 0 && ['45','90'].includes(value)) abutmentAngle = Number(value);
            if (['left','right'].includes(value)) {
                if (step === 1) abutmentClips.add(value);
                if (step === 2 && abutmentClips.has(value)) drivenClips.add(value);
            }
            renderPractice();
            return true;
        }
        if (id.startsWith('shackle:')) {
            if (room !== 'Station' || finished || !shacklePractice() || step !== 3 || stationVerb !== 'use') return true;
            if (id === 'shackle:tighten') {
                shacklePin = 1;
                shackleWire = false;
            } else if (id === 'shackle:back' && shacklePin === 1) {
                shacklePin = 2;
            } else if (id === 'shackle:wire' && shacklePin === 2 && chosen === 'Bindedraht') {
                shackleWire = true;
            } else {
                if (!exam()) say('Prüfe Bolzenstellung und ausgewähltes Material.');
                return true;
            }
            renderPractice();
            return true;
        }
        if (id.startsWith('lash:')) {
            if (room !== 'Station' || finished || !lashing() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst die Arbeitsleine.'); return true; }
            const action = id.slice(5);
            if (step === 2) {
                if (action === 'forward') wrapsForward = Math.min(7,wrapsForward+1);
                if (action === 'across' && current().code === '3.3') wrapsAcross = Math.min(4,wrapsAcross+1);
                if (action === 'reset') wrapsForward = wrapsAcross = 0;
            }
            if (step === 3 && ['finish','loose'].includes(action)) lashingFinish = action;
            renderPractice();
            return true;
        }
        if (id === 'log:a' || id === 'log:b') {
            if (room === 'Station' && !finished && logKnot() && next() && stationVerb === 'use') {
                logChoice = id.slice(-1);
                renderPractice();
            }
            return true;
        }
        if (id.startsWith('coil:')) {
            if (room !== 'Station' || finished || !coilPractice() || !next() || stationVerb !== 'use') return true;
            if (chosen !== next()[0]) { say('Wähle zuerst die Arbeitsleine.'); return true; }
            const action = id.slice(5);
            if (step === 0) {
                if (action === 'loop' && !coilTwist) coilLoops = Math.min(7,coilLoops+1);
                if (action === 'twist' && !coilTwist) coilTwist = true;
                if (action === 'undo') coilTwist = false;
            }
            if (step === 1 && action === 'wrap' && coilWraps < 5) { coilWraps++; coilTight = false; }
            if (step === 1 && action === 'tight' && coilWraps) coilTight = true;
            if (step === 2 && ['long','short'].includes(action)) coilTail = action;
            renderPractice();
            return true;
        }
        if (id === 'decision:a' || id === 'decision:b') {
            if (room === 'Station' && !finished && stationVerb === 'use' && exerciseDecision()?.[0] === step) {
                decisionChoice = id.slice(-1);
                renderPractice();
            }
            return true;
        }
        if (id.startsWith('knot:')) {
            if (room !== 'Station' || finished || !knotPractice() || !next() || stationVerb !== 'use') return true;
            const selection = id.slice(5);
            if (step < 2 && ['left','right'].includes(selection)) knotChoice = selection;
            if (step === 2 && ['parallel','crossed'].includes(selection)) knotChoice = selection;
            if (step === 2 && ['long','short'].includes(selection)) knotTail = selection;
            renderPractice();
            return true;
        }
        if (id.startsWith('grip:')) {
            if (room === 'Station' && !finished && ladderClimb() && step === 2) {
                ladderGrip = id === 'grip:sprosse' ? 'sprosse' : 'holm';
                renderPractice();
            }
            return true;
        }
        if (id.startsWith('pin:')) {
            if (room === 'Station' && !finished && ladderAssembly() && step === 2) {
                const side = id.slice(4);
                if (side === 'links' || side === 'rechts') ladderPins.add(side);
                renderPractice();
            }
            return true;
        }
        if (id.startsWith('vest:')) {
            if (room !== 'Station' || finished || !vest()) return true;
            const key = id.slice(5);
            if (vestOptions[step]?.some(([option]) => option === key)) {
                if (vestChecks.has(key)) vestChecks.delete(key);
                else vestChecks.add(key);
                renderPractice();
            }
            return true;
        }
        if (id.startsWith('cross:')) {
            if (room !== 'Station' || finished || !crossing()) return true;
            const value = id.slice(6);
            if (step === 2 && ['gerade','knick'].includes(value)) crossingRoute = value;
            const lane = Number(value);
            if (step === 3 && [215,246].includes(lane)) {
                if (bridgeLane.has(lane)) bridgeLane.delete(lane);
                else bridgeLane.add(lane);
            }
            renderPractice();
            return true;
        }
        if (id.startsWith('sand:')) {
            if (room !== 'Station' || finished || !sandStation()) return true;
            const value = id.slice(5);
            if (step === 0 && /^[123]$/.test(value)) sandFill = Number(value);
            if (step === 2 && ['land','wasser'].includes(value)) sandSide = value;
            if (step === 2 && ['dicht','lücke'].includes(value)) sandLayout = value;
            renderPractice();
            return true;
        }
        if (id.startsWith('angle:')) {
            if (room !== 'Station' || finished || !needsAngle()) return true;
            if (id === 'angle:apply') {
                respond(ladderAngle >= 65 && ladderAngle <= 75);
            } else {
                ladderAngle = Math.min(85,Math.max(50,ladderAngle + (id === 'angle:up' ? 5 : -5)));
                renderPractice();
            }
            return true;
        }
        if (!id.startsWith('item:') && !id.startsWith('step:')) return false;
        if (room !== 'Station' || finished || !next()) return true;
        const entry = current();
        const index = Number(id.split(':')[1]);
        if (id.startsWith('step:')) {
            if (stationVerb !== 'use') { say('Wähle Benutze, um den Arbeitsschritt auszuführen.'); return true; }
            if (needsAngle()) return true;
            if (!chosen) say('Wähle zuerst einen Gegenstand.');
            else if (index !== step || chosen !== next()[0]) respond(false);
            else if (grinderPpe()) {
                const fits = ppeTarget === ppeZones[step][0];
                if (fits) ppeTarget = '';
                respond(fits);
                if (!fits && !exam()) say('Wähle die passende Stelle an der Schutzausstattung.');
            }
            else if (metalPipe()) {
                const complete = pipeProgress === sawSequence()[step].length;
                if (complete) pipeProgress = 0;
                respond(complete);
                if (!complete && !exam()) say('Führe die Handgriffe in der passenden Reihenfolge aus.');
            }
            else if (metalRod()) {
                const complete = metalWork === (step === 2 ? 3 : 1);
                if (complete) metalWork = 0;
                respond(complete);
                if (!complete && !exam()) say('Führe den Arbeitsschritt am Werkstück vollständig aus.');
            }
            else if (pumpPractice()) {
                const correct = pumpPrepared;
                pumpPrepared = false;
                respond(correct);
                if (!correct && !exam()) say('Prüfe den gewählten Handgriff am Pumpenaufbau.');
            }
            else if (hammerPractice()) {
                const correct = [hammerPpe,hammerBit,hammerSetting === hammerMode(),hammerResult][step];
                respond(correct);
                if (!correct && !exam()) say('Prüfe Schutz, Arretierung, Betriebsart oder Geräteposition.');
            }
            else if (rodJoint()) {
                const correct = rodRequired[step].every(key => rodSelections.has(key));
                if (correct) rodSelections.clear();
                respond(correct);
                if (!correct && !exam()) say('Prüfe die Ausrichtung oder die fehlenden Verbindungsteile.');
            }
            else if (woodJoint() && step > 0) {
                const correct = step === 1 ? jointPlates.size===2 : jointNails.size===4 && jointExplained;
                respond(correct);
                if (!correct && !exam()) say(step === 1 ? 'Setze beide Winkel mittig an.'
                    : 'Setze vier Nägel und erkläre anschließend die weitere Befestigung.');
            }
            else if (woodSaw() && step > 0) {
                const correct = [true,sawGuide,sawStrokes===3,sawSquare][step];
                respond(correct);
                if (!correct && !exam()) say(['','Fixiere das Führungsholz.',
                    'Führe drei volle Hübe am Modell aus.','Kontrolliere den Schnitt mit dem Winkel.'][step]);
            }
            else if (headTie() && step === 1) {
                respond(headRoute === 4);
                if (step === 1 && !exam()) say('Leinenführung und Sicherung sind noch nicht vollständig.');
            }
            else if (footTie() && step >= 1) {
                const correct = step === 1 ? footKnots.size === 2
                    : footTension.left > 0 && footTension.left === footTension.right;
                respond(correct);
                if (!correct && !exam()) say(step === 1 ? 'Binde beide Seiten ein.'
                    : 'Spanne die Sicherungsleine auf beiden Seiten gleichmäßig.');
            }
            else if (abutment()) {
                const correct = [abutmentAngle===90,abutmentClips.size===2,drivenClips.size===2][step];
                respond(correct);
                if (!correct && !exam()) say(['Richte das Widerlager rechtwinklig aus.',
                    'Setze auf beiden Seiten eine Klammer an.','Befestige beide Klammern.'][step]);
            }
            else if (shacklePractice() && step === 3) {
                respond(shacklePin === 2 && shackleWire);
                if (step === 3 && !exam()) say('Bolzenstellung und Drahtsicherung müssen stimmen.');
            }
            else if (lashing() && (step === 2 || step === 3)) {
                const tripod = current().code === '3.6';
                const correct = step === 3 ? lashingFinish === 'finish'
                    : tripod ? wrapsForward >= 6 : wrapsForward >= 3 && wrapsAcross >= 3;
                respond(correct);
                if (!correct && !exam()) say(step === 3 ? 'Sichere den Bund mit dem passenden Abschluss.'
                    : tripod ? 'Lege mindestens sechs Achterschläge.' : 'Lege mindestens drei Schläge je Richtung.');
            }
            else if (logKnot()) {
                const correct = logChoice === 'a';
                logChoice = '';
                respond(correct);
                if (!correct && !exam()) say('Prüfe den gewählten Handgriff am Rundholz.');
            }
            else if (coilPractice()) {
                const correct = [coilLoops >= 3 && !coilTwist, coilWraps >= 3 && coilTight, coilTail === 'long'][step];
                respond(correct);
                if (!correct && !exam()) say([
                    'Lege für dieses Modell mindestens drei drallfreie Schläge.',
                    'Wickle mindestens dreimal quer und ziehe die Wicklungen straff.',
                    'Lass am freien Ende mindestens zehn Leinendurchmesser Überhang.'
                ][step]);
            }
            else if (exerciseDecision()?.[0] === step && decisionChoice !== 'a') {
                respond(false);
                if (!exam()) say(decisionChoice ? 'Prüfe die gewählte Ausführung und versuche es erneut.'
                    : 'Wähle zuerst eine Ausführung.');
            }
            else if (knotPractice()) {
                const correct = step === 0 ? Boolean(knotChoice)
                    : step === 1 ? Boolean(knotChoice) && knotChoice !== firstCross
                    : knotChoice === 'parallel' && knotTail === 'long';
                if (correct) {
                    if (step === 0) firstCross = knotChoice;
                    knotChoice = '';
                }
                respond(correct);
                if (!correct && !exam()) say(
                    ['Wähle die Richtung des ersten Halbknotens.',
                     'Führe den zweiten Halbknoten entgegengesetzt zum ersten.',
                     'Prüfe parallele Stränge und ausreichend lange freie Enden.'][step]
                );
            }
            else if (sandStation() && step === 0 && sandFill !== 2) {
                respond(false);
                if (!exam()) say('Die Füllmenge passt noch nicht. Stelle sie ein und bestätige erneut.');
            } else if (sandStation() && step === 2 && (sandSide !== 'land' || sandLayout !== 'dicht')) {
                respond(false);
                if (!exam()) say('Prüfe die Ausrichtung der Öffnung und den Abstand der Säcke.');
            } else if (crossing() && ((step === 2 && crossingRoute !== 'gerade') || (step === 3 && bridgeLane.size !== 2))) {
                respond(false);
                if (!exam()) say(step === 2 ? 'Prüfe den Schlauchverlauf auf Knicke.' : 'Schütze den Schlauch auf beiden Fahrspuren.');
            } else if (vest() && vestOptions[step]?.some(([key]) => !vestChecks.has(key))) {
                respond(false);
                if (!exam()) say('Führe die Kontrolle oder den Handgriff an der Weste zuerst aus.');
            } else if (ladderAssembly() && step === 2 && ladderPins.size !== 2) {
                respond(false);
                if (!exam()) say('Prüfe beide Federsperrbolzen, bevor du die Zugprobe durchführst.');
            } else if (ladderClimb() && step === 2 && ladderGrip !== 'sprosse') {
                respond(false);
                if (!exam()) say('Prüfe, wo du dich beim Aufsteigen festhältst.');
            } else respond(true);
            return true;
        }
        const item = entry.items[index];
        if (!item) return true;
        if (stationVerb === 'look') {
            say(entry.mode === 'identify' && exam() ? 'Du betrachtest das Werkzeug.' : item + ' · Material an der Station');
            return true;
        }
        if (stationVerb !== 'use') return true;
        if (entry.mode === 'sequence') {
            chosen = item;
            renderPractice();
            if (exam()) say('Material ausgewählt.');
            else if (entry.code==='9.2' && step>0) remind();
            else say('Ausgewählt · ' + chosen);
        } else respond(item === next()[0]);
        return true;
    }

    function hint() {
        if (legacy()) return false;
        if (crossing() && step === 2) say('Wähle den Druckschlauch und einen knickfreien Verlauf.');
        else if (crossing() && step === 3) say('Wähle die Schlauchbrücke und schütze beide Fahrspuren.');
        else if (sandStation() && step === 0) say('Wähle die Sandschaufel und fülle den Sack zu etwa zwei Dritteln.');
        else if (sandStation() && step === 2) say('Lege die Säcke flach und dicht. Die Öffnungen zeigen landwärts.');
        else if (needsAngle()) say('Stelle den Winkel zwischen 65° und 75° ein.');
        else if (next()) say('Nächster Schritt · ' + next()[1] + ' · ' + next()[0]);
        else remind();
        return true;
    }

    function finish() {
        if (legacy()) return false;
        const entry = current();
        finished = true;
        const pass = step === entry.steps.length && (!exam() || attempts === 0);
        const summary = entry.steps.map(([, label], i) =>
            `<li>${i < step ? '✓' : '○'} ${escape(label)}</li>`).join('');
        $('report').innerHTML = `<h2>${pass ? 'Bestanden' : 'Nicht bestanden'} · Simulation</h2>
            <p>P ${entry.code} · ${step}/${entry.steps.length} Schritte · ${attempts} ${attempts === 1 ? 'Fehlversuch' : 'Fehlversuche'}</p>
            <ul>${summary}</ul><p>Aufgabengrundlage · GA-Praxisaufgaben, PDF-Seite ${entry.page}</p>`;
        renderPractice();
        record(pass);
        $('result').showModal();
        return true;
    }

    return {key,init,reset:clear,render,click,hint,finish,record,actor,walk,move};
})();
