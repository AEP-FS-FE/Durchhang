// Zeichnung (massstäblich): Lesbarkeit, Legende, Lotlinien, T₃ = T₂, Mastangaben,
// Hänger, Massstab, Messpunkt-Tabelle, Zeichnungs-PDF mit Datenstreifen; Start-Hinweis.
'use strict';
const { TESTDATEN } = require('../testdaten.js');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { serverStarten, browserStarten, appOeffnen } = require('./hilfe.js');

let server, url, browser;
before(async () => { ({ server, url } = await serverStarten()); browser = await browserStarten(); });
after(async () => { await browser?.close(); server?.close(); });

// Fall mit SOK, drei Feldern, Messpunkt, Hindernis und T₃ = T₂
async function fall(seite, { extent = 'catenary', vex = 10 } = {}) {
  await seite.evaluate(async ({ extent, vex }) => {
    const w = ms => new Promise(r => setTimeout(r, ms));
    const setze = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    setSpanMode('ruling'); changeSpanCount(+1);
    setze('span-0', '50'); setze('span-1', '45'); setze('span-2', '40');
    setze('h1', '7.00'); setze('h2', '6.80');
    setze('sok-mum-left', '1.00'); onSokMumLeftInput();
    setze('mast-num-left', '101'); setze('mast-km-left', '012.300');
    setze('temp2', '80'); setze('temp3', '80');
    if (!showT3) toggleT3();
    _mpSetzen({ x: [15.5, null, null, null], h: [7.8, null, null, null], verbinden: false });
    berechnen(); await w(50);
    setCanvasView('zeichnung'); await w(200);
    setDrawingVEx(vex); setDrawingExtent(extent); await w(200);
    document.getAnimations().forEach(a => a.finish());
  }, { extent, vex });
}

// Messungen in der angezeigten Zeichnung
const messen = seite => seite.evaluate(() => {
  const svg = document.querySelector('#scale-svg-container svg');
  const sr = svg.getBoundingClientRect();
  const texte = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && t.getClientRects().length)
    .map(t => ({ t: t.textContent.trim(), r: t.getBoundingClientRect() }));
  const ueber = [];
  for (let i = 0; i < texte.length; i++) for (let j = i + 1; j < texte.length; j++) {
    const a = texte[i].r, b = texte[j].r;
    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ueber.push(`${texte[i].t} ↔ ${texte[j].t}`);
  }
  const leg = document.getElementById('drawing-legend-overlay').getBoundingClientRect();
  return {
    kleinste: Math.min(...texte.map(x => x.r.height)),
    ueber,
    legendeUnter: leg.top >= sr.bottom - 1,
    legende: document.getElementById('drawing-legend-overlay').innerText,
    abgeschnitten: texte.filter(x => x.r.left < sr.left - 1 || x.r.right > sr.right + 1).map(x => x.t),
    tabelle: [...document.querySelectorAll('#scale-data-strip .strip-label')].map(e => e.textContent),
    werteSichtbar: [...document.querySelectorAll('#scale-data-strip .strip-row')].every(z => {
      const l = z.querySelector('.strip-label').getBoundingClientRect();
      return [...z.querySelectorAll('.strip-val')].every(v => v.getBoundingClientRect().left >= l.right - 1);
    }),
    texteAlle: texte.map(x => x.t),
  };
});

for (const [name, opt] of [
  ['PC', { viewport: { width: 1440, height: 900 } }],
  ['Handy', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
]) {
  test(`Zeichnung ${name}: Schrift lesbar, keine Überlappung, Legende darunter, Werte sichtbar`, async () => {
    const { seite, fehler, kontext } = await appOeffnen(browser, url, opt);
    await fall(seite);
    const m = await messen(seite);
    assert.ok(m.kleinste >= 10, `kleinste Schrift ${m.kleinste.toFixed(1)} px`);
    assert.deepEqual(m.ueber, [], 'Beschriftungen überlappen sich');
    assert.deepEqual(m.abgeschnitten, [], 'Beschriftung abgeschnitten');
    assert.equal(m.legendeUnter, true, 'Legende unter der Zeichnung');
    assert.equal(m.werteSichtbar, true, 'Tabellenwerte nicht hinter der Bezeichnungsspalte');
    assert.deepEqual(fehler, []);
    await kontext.close();
  });
}

test('Zeichnung: T₃ = T₂ nicht doppelt; Mastangaben, Hänger, Massstab, klare Tabellenzeilen', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await fall(seite);
  const m = await messen(seite);
  const r = await seite.evaluate(() => {
    const svg = document.querySelector('#scale-svg-container svg');
    const haenger = svg.querySelectorAll('line.haenger').length;
    return { haenger, L: calcState.L };
  });
  assert.ok(m.texteAlle.includes('101 · km 012.300'), 'Mastname und KM über dem Mast');
  assert.match(m.legende, /deckungsgleich mit T₂/);
  assert.match(m.legende, /Massstab H 1:\d+ · V 1:\d+ \(Überhöhung 10×\)/);
  assert.ok(!m.tabelle.some(l => /T₃/.test(l)), 'keine doppelten T₃-Zeilen');
  assert.ok(m.tabelle.includes('T₂ über SOK [m]'));
  assert.equal(r.haenger, Math.ceil(r.L / 5) - 1, 'Hänger höchstens alle 5 m');
  // T₃ verschieden von T₂: Zeilen und Kurve erscheinen wieder
  await seite.evaluate(() => { const e = document.getElementById('temp3'); e.value = '-20'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); berechnen(); });
  const m2 = await messen(seite);
  assert.ok(m2.tabelle.some(l => /T₃/.test(l)));
  assert.doesNotMatch(m2.legende, /deckungsgleich/);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnung: Lotlinie endet an der SOK bzw. am Ausschnitt; Mindestabstand als Band', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await fall(seite, { extent: 'sok', vex: 5 });
  const r = await seite.evaluate(() => {
    setMindestabstand('0.5');
    const svg = document.querySelector('#scale-svg-container svg');
    // Lotlinie des Messpunkts: gestrichelt, senkrecht bei M1
    const lote = [...svg.querySelectorAll('line[stroke-dasharray]')].filter(l => l.getAttribute('x1') === l.getAttribute('x2') && +l.getAttribute('opacity') === 0.45);
    // Masten: senkrechte, durchgezogene Linien bis zur SOK
    const masten = [...svg.querySelectorAll('line')].filter(l => !l.getAttribute('stroke-dasharray') && !l.getAttribute('opacity')
      && l.getAttribute('x1') === l.getAttribute('x2') && Math.abs(+l.getAttribute('y2') - +l.getAttribute('y1')) > 20);
    const unten = Math.max(...masten.map(l => Math.max(+l.getAttribute('y1'), +l.getAttribute('y2'))));
    // Schraffur: Pfade mit Muster — Höhe (Ausdehnung) deutlich kleiner als bis zur SOK
    const band = [...svg.querySelectorAll('path[fill^="url(#mcp"]')].map(p => p.getBBox().height);
    return { lotEnde: lote.map(l => Math.max(+l.getAttribute('y1'), +l.getAttribute('y2'))), unten, band, feldHoehe: unten - svg.querySelector('path').getBBox().y };
  });
  assert.ok(r.lotEnde.length >= 1);
  for (const y of r.lotEnde) assert.ok(y <= r.unten + 0.5, `Lotlinie ragt unter die SOK (${y} > ${r.unten})`);
  assert.ok(r.band.length >= 1 && r.band.every(h => h < r.feldHoehe * 0.6), 'Mindestabstand als schmales Band');
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnungs-PDF «Kettenwerk»: Fahrdraht über dem Datenstreifen, Massstäbe überlappen nicht', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await fall(seite);
  const html = await seite.evaluate(() => {
    let h = '';
    window.open = () => ({ document: { write: x => { h += x; }, open() {}, close() {} }, focus() {}, print() {}, addEventListener() {} });
    pdfExportDrawing();
    return h;
  });
  const p2 = await kontext.newPage();
  await p2.setContent(html.replace(/window\.print\(\)/g, ''), { waitUntil: 'load' });
  const r = await p2.evaluate(() => {
    const svg = document.querySelector('svg');
    const rects = [...svg.querySelectorAll('rect')].filter(r => r.getAttribute('fill') === '#f7f7f7');
    const streifenOben = Math.min(...rects.map(r => +r.getAttribute('y')));
    // Fahrdraht: dünner grauer Pfad — unterste Stelle
    const pfade = [...svg.querySelectorAll('path')].filter(p => !p.getAttribute('stroke-dasharray') && p.getAttribute('fill') === 'none');
    const unterste = Math.max(...pfade.map(p => { const b = p.getBBox(); return b.y + b.height; }));
    const masstab = [...svg.querySelectorAll('text')].filter(t => /^(Massstab|Massstab) [HV]/.test(t.textContent.trim())).map(t => t.getBBox());
    const ueber = masstab.length === 2 && masstab[0].x + masstab[0].width > masstab[1].x && masstab[1].x + masstab[1].width > masstab[0].x;
    return { streifenOben, unterste, anzahl: masstab.length, ueber };
  });
  assert.ok(r.unterste < r.streifenOben, `Zeichnung (${r.unterste.toFixed(1)}) reicht in den Datenstreifen (${r.streifenOben.toFixed(1)})`);
  assert.equal(r.anzahl, 2);
  assert.equal(r.ueber, false, 'Massstab H und V überlappen');
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Start ohne Betreiberdaten: Hinweis auf das Datenpaket einmal je Gerät, Hinweiszeile bleibt', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { bdHinweis: true });
  await seite.waitForFunction(() => document.getElementById('rueckfrage').classList.contains('open'), null, { timeout: 5000 });
  const text = await seite.evaluate(() => document.getElementById('rf-text').textContent);
  assert.match(text, /SharePoint in der Anlagedokumentation/);
  await seite.click('#rf-ok');
  assert.equal(await seite.evaluate(() => document.getElementById('bd-modal').classList.contains('open')), true, '«Betreiberdaten öffnen» öffnet das Fenster');
  assert.match(await seite.evaluate(() => document.getElementById('bd-hinweis').innerText), /SharePoint – Anlagedokumentation/);
  // Neu laden: kein zweites Mal
  await seite.reload({ waitUntil: 'load' });
  await seite.waitForTimeout(900);
  assert.equal(await seite.evaluate(() => document.getElementById('rueckfrage').classList.contains('open')), false);
  assert.deepEqual(fehler, []);
  await kontext.close();
  // Mit geladenen Daten: kein Hinweis
  const BD = require('../../betreiberdaten.js');
  const d = JSON.parse(JSON.stringify(TESTDATEN)); d.beispiel = false; d.titel = 'Testdaten';
  const b = await appOeffnen(browser, url, { bdHinweis: true, daten: d });
  await b.seite.waitForTimeout(900);
  assert.equal(await b.seite.evaluate(() => document.getElementById('rueckfrage').classList.contains('open')), false);
  await b.kontext.close();
});

test('Zeichnung: Überhöhung — passt sie nicht aufs Blatt, nennen Hinweis, Legende und Massstab V die wirksame (runde) Überhöhung', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await seite.evaluate(() => { const e = document.getElementById('sok-mum-left'); e.value = '540'; e.dispatchEvent(new Event('input', { bubbles: true })); setCanvasView('zeichnung'); });
  const lies = async (ext, v) => {
    await seite.evaluate(e => setDrawingExtent(e), ext); await seite.selectOption('#vex-select', v); await seite.waitForTimeout(250);
    return seite.evaluate(() => ({ hinweis: document.getElementById('vex-wirksam').hidden ? '' : document.getElementById('vex-wirksam').textContent,
      legende: document.querySelector('.dl-massstab').textContent }));
  };
  const s20 = await lies('sok', '20'), k5 = await lies('kettenwerk', '5'), k20 = await lies('kettenwerk', '20');
  const faktor = txt => +(/Überhöhung ([\d.]+)×/.exec(txt) || [])[1];
  const massstab = txt => /H 1:(\d+) · V 1:(\d+)/.exec(txt).slice(1).map(Number);
  // bis SOK: 20× passt nicht → wirksamer Faktor < 20, im Hinweis wie in der Legende
  assert.ok(faktor(s20.legende) < 20, s20.legende);
  assert.equal(s20.hinweis, `wirksam ${faktor(s20.legende)}×`);
  // Massstab V = H / Faktor, ganzzahlig
  for (const r of [s20, k5, k20]) { const [h, v] = massstab(r.legende); assert.equal(v, h / faktor(r.legende), r.legende); }
  // Kettenwerk: 5× passt ohne Hinweis
  assert.equal(k5.hinweis, ''); assert.equal(faktor(k5.legende), 5);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Erste Schritte: Willkommen einmal je Gerät, Fenster mit 6 Schritten DE/FR/IT, Menü, Drucken; Datenpaket-Hinweis beim nächsten Start', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { esHinweis: true, bdHinweis: true });
  await seite.waitForFunction(() => document.getElementById('rueckfrage').classList.contains('open'), null, { timeout: 5000 });
  assert.match(await seite.evaluate(() => document.getElementById('rf-text').textContent), /Erste/);
  await seite.click('#rf-ok');
  const r = await seite.evaluate(async () => {
    const m = document.getElementById('es-modal');
    const de = { offen: m.classList.contains('open'), schritte: m.querySelectorAll('.es-liste li').length, bild: !!m.querySelector('svg.us-bild'), nummern: m.querySelectorAll('.us-legende .us-nr').length,
      text: m.innerText, rueckfrage: document.getElementById('rueckfrage').classList.contains('open') };
    m.classList.remove('open');
    const aus = {};
    for (const l of ['fr', 'it']) { setLang(l); ersteSchritteOeffnen(); aus[l] = document.getElementById('es-modal').innerText; document.getElementById('es-modal').classList.remove('open'); }
    setLang('de');
    // Menü «Mehr»
    toggleMehrMenu({ stopPropagation() {} }); document.getElementById('es-menu-btn').click();
    const ausMenue = document.getElementById('es-modal').classList.contains('open');
    // Drucken: Druckfenster abfangen
    let html = ''; window.open = () => ({ document: { write(h) { html += h; }, close() {} }, focus() {}, print() {} });
    ersteSchritteDrucken();
    return { de, aus, ausMenue, druck: html };
  });
  assert.equal(r.de.offen, true, 'Willkommen → Fenster öffnet');
  assert.equal(r.de.schritte, 6);
  assert.ok(r.de.bild, 'Schema der App');
  assert.equal(r.de.nummern, 26, 'Haupt- und Unternummern 1–5, 1.1–4.4');
  assert.match(r.de.text, /von links nach rechts/); assert.match(r.de.text, /Markierte Startwerte/);
  assert.match(r.de.text, /Betreiberdaten laden/);
  assert.match(r.aus.fr, /Premiers pas/); assert.match(r.aus.it, /Primi passi/);
  assert.doesNotMatch(r.aus.fr + r.aus.it, /es\.s\d|es\.titel/, 'keine fehlenden Übersetzungen');
  assert.equal(r.ausMenue, true, 'über das Menü «Mehr» erreichbar');
  assert.match(r.druck, /Erste Schritte — Durchhang v\d/); assert.doesNotMatch(r.druck, /es-link/, 'ohne Knopf im Druck');
  // Neu laden: kein Willkommen mehr, dafür jetzt der Datenpaket-Hinweis (wurde beim ersten Start zurückgestellt)
  await seite.reload({ waitUntil: 'load' });
  await seite.waitForFunction(() => document.getElementById('rueckfrage').classList.contains('open'), null, { timeout: 5000 });
  assert.match(await seite.evaluate(() => document.getElementById('rf-text').textContent), /SharePoint/);
  await seite.click('#rf-abbrechen');
  await seite.reload({ waitUntil: 'load' }); await seite.waitForTimeout(900);
  assert.equal(await seite.evaluate(() => document.getElementById('rueckfrage').classList.contains('open')), false, 'danach Ruhe');
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnung: Durchhang-Vermassung nach Bezug wie im Diagramm; Auswahl gekoppelt; Tiefpunkt bei steigender SOK', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await seite.evaluate(() => {
    setSysMode('el');
    const setze = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    setze('span', '60'); setze('sok-mum-left', '500'); onSokMumLeftInput();
    setze('sok-mum-right', '503'); document.getElementById('sok-mum-right').dataset.userEdited = '1'; onSokMumRightInput();
    berechnen(); setCanvasView('zeichnung');
  });
  const lies = () => seite.evaluate(() => ({
    mass: [...document.querySelectorAll('#scale-svg-container text')].map(t => t.textContent).filter(t => /^(Δh|f) =/.test(t)),
    diagramm: document.getElementById('mp-bezug').value,
    f: calcState.c2.sag,
  }));
  const r = {};
  // v7: die Auswahl «Bezug» steht nur noch unter dem Diagramm und gilt auch für die Zeichnung
  const bezug = async b => { await seite.evaluate(w => { const e = document.getElementById('mp-bezug'); e.value = w; e.dispatchEvent(new Event('change')); refreshScaleViewIfActive(); }, b); await seite.waitForTimeout(250); };
  for (const b of ['sehne', 'links', 'hoch']) { await bezug(b); r[b] = await lies(); }
  assert.deepEqual(r.sehne.mass, [`f = ${r.sehne.f.toFixed(2)} m`], 'Sehne: f wie gerechnet');
  assert.equal(r.links.diagramm, 'links', 'Auswahl unter dem Diagramm gilt für die Zeichnung');
  // Linker Punkt: Tiefpunkt liegt (wegen steigender SOK) nahe am linken Mast → Δh klein und ≥ 0
  const dhL = parseFloat(r.links.mass[0]?.split('= ')[1]);
  assert.ok(r.links.mass.length === 0 || (dhL >= 0 && dhL < 0.2), `Δh links ${r.links.mass}`);
  const dhH = parseFloat(r.hoch.mass[0].split('= ')[1]);
  assert.ok(dhH > 2.9, 'höchster Punkt: Δh zur Horizontalen durch den rechten (höheren) Aufhängepunkt');
  // Ohne SOK-Anstieg: Δh links = Durchhang bei gleich hohen Aufhängepunkten
  await seite.evaluate(() => { const e = document.getElementById('sok-mum-right'); e.value = '500'; onSokMumRightInput(); berechnen(); });
  await bezug('links');
  const eben = await lies();
  assert.deepEqual(eben.mass, [`Δh = ${eben.f.toFixed(2)} m`]);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnung: H-Punkte wie im Diagramm — Bereich Lastfälle, Masslinie zum massgebenden Lastfall', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  const r = await seite.evaluate(async () => {
    const w = ms => new Promise(res => setTimeout(res, ms));
    setSysMode('el');
    const setze = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    setze('span', '60'); setze('sok-mum-left', '500'); onSokMumLeftInput();
    setze('sok-mum-right', '503'); document.getElementById('sok-mum-right').dataset.userEdited = '1'; onSokMumRightInput();
    _mpSetzen({ x: [20, 40, null, null], h: [505.5, 506.2, null, null], verbinden: true }); berechnen();
    setCanvasView('zeichnung'); await w(300);
    const svg = document.querySelector('#scale-svg-container svg');
    const n = _nachweis[0];
    // v7: Nachweis als Schild (mehrere Zeilen in einer Gruppe)
    const label = svg.querySelector('.nw-schild')?.textContent || '';
    // Punkt am Leiter des massgebenden Lastfalls liegt auf dem Rand des Bands
    const band = svg.querySelector('polygon.lastfall-band');
    const legende = document.getElementById('drawing-legend-overlay').innerText;
    setLastfaelleAktiv(false); await w(200);
    const ohne = { band: !!document.querySelector('#scale-svg-container polygon.lastfall-band'),
      label: document.querySelector('#scale-svg-container .nw-schild')?.textContent || '' };
    setLastfaelleAktiv(true);
    return { label, band: !!band, legende, fall: _lastfallText(n.best.fall), a: n.best.abstand, ohne };
  });
  assert.equal(r.band, true, 'Bereich Lastfälle als Band');
  assert.match(r.legende, /Bereich Lastfälle/);
  assert.ok(r.label.includes(`a = ${r.a.toFixed(2)} m`) && r.label.includes(r.fall), `Beschriftung mit Abstand und Lastfall: ${r.label}`);
  assert.match(r.fall, /\+80 °C/, 'Einzelleiter über Hindernis: Wärme massgebend');
  assert.equal(r.ohne.band, false, 'ohne Lastfälle kein Band');
  assert.match(r.ohne.label, /aktuell/);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnung: Δh bzw. f an jedem Messpunkt wie im Diagramm, Werte gleich wie in der Tabelle', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  const lies = () => seite.evaluate(() => ({
    // seit v7.5.2: Masslinie mit Wert (Entscheid des Nutzers: «Vermassung ohne Zahl»); Wert = Tabelle
    mass: document.querySelectorAll('#scale-svg-container line.mp-mass').length,
    texte: [...document.querySelectorAll('#scale-svg-container text.mp-mass-text')].map(t => t.textContent),
    tabelle: [...document.querySelectorAll('#scale-data-strip .strip-row')][2].innerText.split(/\s+/).filter(x => /^-?\d+\.\d\d$/.test(x)),
    tiefpunktBeschriftet: [...document.querySelectorAll('#scale-svg-container text')].some(t => /^(Δh|f) =/.test(t.textContent) && !t.classList.contains('mp-mass-text')),
  }));
  await seite.evaluate(() => {
    const s = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    s('span', '45'); s('h1', '7.00'); s('h2', '6.50');
    _mpSetzen({ x: [13.2, 19.87, 28.09, 33.29], h: [null, null, null, null], verbinden: false }); berechnen();
    setCanvasView('zeichnung');
  });
  await seite.waitForTimeout(300);
  for (const b of ['hoch', 'sehne']) {
    // v7: Bezug nur noch unter dem Diagramm, gilt auch für die Zeichnung
    await seite.evaluate(w => { const e = document.getElementById('mp-bezug'); e.value = w; e.dispatchEvent(new Event('change')); refreshScaleViewIfActive(); }, b); await seite.waitForTimeout(250);
    const r = await lies();
    assert.equal(r.mass, 4, `${b}: vier Masslinien`);
    assert.equal(r.tabelle.length, 4, `${b}: vier Werte in der Tabelle`);
    assert.equal(r.tiefpunktBeschriftet, false, 'mit Messpunkten Tiefpunkt ohne Beschriftung (wie Diagramm)');
    assert.equal(r.texte.length, 4, `${b}: jede Masslinie beschriftet`);
    const zeichen = b === 'sehne' ? 'f' : 'Δh';
    r.texte.forEach((tx, i) => assert.equal(tx, `${zeichen} = ${r.tabelle[i]} m`, `${b}: Beschriftung M${i + 1} = Tabelle`));
  }
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Zeichnung: Zoom-Tasten + / − / ↺ wirken (ohne Skriptfehler); Schrift bleibt beim Zoom gleich gross', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport: { width: 1440, height: 900 } });
  await seite.waitForTimeout(900);   // v7: Seiten gleiten beim Start ein — Breite erst danach fest
  await seite.evaluate(() => setCanvasView('zeichnung'));
  await seite.waitForTimeout(600);
  const stand = () => seite.evaluate(() => {
    const t = [...document.querySelectorAll('#scale-svg-container svg text')].filter(e => e.getClientRects().length && e.textContent.trim() && !e.getAttribute('transform'));
    const h = t.map(e => e.getBoundingClientRect().height).sort((a, b) => a - b);
    return { zoom: parseInt(document.getElementById('drawing-zoom-label').textContent, 10), schrift: Math.round(h[Math.floor(h.length / 2)]) };
  });
  const knopf = i => seite.locator('#scale-toolbar .zoom-controls button').nth(i);
  const start = await stand();
  await knopf(1).click(); await seite.waitForTimeout(200); await knopf(1).click(); await seite.waitForTimeout(200);
  const gross = await stand();
  assert.ok(gross.zoom > start.zoom, `+ vergrössert: ${start.zoom} → ${gross.zoom}`);
  // v7: Schrift wächst beim Zoomen höchstens bis zur Grenze (15 px Schriftgrösse ≈ 20 px Zeilenhöhe)
  assert.ok(gross.schrift <= Math.max(start.schrift, 20) + 1, `Schrift begrenzt: ${start.schrift} / ${gross.schrift} px`);
  await knopf(0).click(); await seite.waitForTimeout(200);
  assert.ok((await stand()).zoom < gross.zoom, '− verkleinert');
  await knopf(2).click(); await seite.waitForTimeout(300);
  const zurueck = (await stand()).zoom;
  assert.ok(Math.abs(zurueck - start.zoom) <= 6, `↺ passt wieder ein: ${start.zoom} → ${zurueck} (± 6 %: das Nachweis-Schild kann ausweichen)`);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Übersicht rechts bleibt beim Wechsel Diagramm → Zeichnung gleich (Ergebnis, Eingabeparameter, Werte)', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  const lies = () => seite.evaluate(() => document.getElementById('info-seite').innerText);
  const diagramm = await lies();
  await seite.evaluate(() => setCanvasView('zeichnung')); await seite.waitForTimeout(300);
  const zeichnung = await lies();
  await seite.evaluate(() => setCanvasView('diagramm'));
  assert.match(diagramm, /EINGABEPARAMETER/i);
  assert.equal(zeichnung, diagramm);
  assert.deepEqual(fehler, []);
  await kontext.close();
});
