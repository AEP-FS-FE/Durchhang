// Quersaite (v7.6.0): Berechnungsart beim Einzelleiter, nur mit Datenpaket-Teil «quersaiten»
// und eingeschalteter Option. Werte aus tests/testdaten.js (neutrale Beispielwerte).
'use strict';
const { TESTDATEN } = require('../testdaten.js');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { serverStarten, browserStarten, appOeffnen } = require('./hilfe.js');

let server, url, browser;
before(async () => { ({ server, url } = await serverStarten()); browser = await browserStarten(); });
after(async () => { await browser?.close(); server?.close(); });

const sichtbar = (seite, id) => seite.evaluate(i => { const e = document.getElementById(i); return !!e && getComputedStyle(e).display !== 'none'; }, id);
async function einzelleiter(seite, leiter = 'cu95', L = 30) {
  await seite.evaluate(([k, l]) => {
    setSysMode('el');
    const s = document.getElementById('el-material-select'); s.value = k; elMaterialChanged();
    const sp = document.getElementById('span'); sp.value = String(l); sp.dispatchEvent(new Event('input', { bubbles: true }));
    const t1 = document.getElementById('temp1'); t1.value = '10'; t1.dispatchEvent(new Event('input', { bubbles: true }));
    berechnen();
  }, [leiter, L]);
}

test('Quersaite: Knopf nur mit Option; Option ohne Datenpaket-Teil gesperrt', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await einzelleiter(seite);
  assert.equal(await sichtbar(seite, 'seg-ba-qs'), false, 'ohne Option kein Knopf');
  await seite.evaluate(() => optionenOeffnen());
  const schalter = seite.locator('#opt-modal input[aria-label="Berechnungsart «Quersaite»"]');
  assert.equal(await schalter.isDisabled(), false);
  await schalter.locator('xpath=..').click();   // Schalter wie von Hand antippen
  assert.equal(await schalter.isChecked(), true);
  assert.equal(await sichtbar(seite, 'seg-ba-qs'), true, 'Option an → Knopf');
  // N-FL: kein Quersaite-Knopf
  await seite.evaluate(() => setSysMode('nfl'));
  assert.equal(await sichtbar(seite, 'seg-ba-qs'), false);
  assert.deepEqual(fehler, []);
  await kontext.close();

  // Datenpaket ohne Quersaiten: Option gesperrt, Knopf bleibt weg
  const ohne = JSON.parse(JSON.stringify(TESTDATEN)); delete ohne.quersaiten;
  const b = await appOeffnen(browser, url, { daten: ohne });
  await b.seite.evaluate(() => localStorage.setItem('dh_quersaite', 'an'));
  await einzelleiter(b.seite);
  assert.equal(await sichtbar(b.seite, 'seg-ba-qs'), false);
  await b.seite.evaluate(() => optionenOeffnen());
  assert.equal(await b.seite.locator('#opt-modal input[aria-label="Berechnungsart «Quersaite»"]').isDisabled(), true);
  await b.kontext.close();
});

test('Quersaite: H aus H(−20 °C) und Spannweite, Tabelle, Abstand, Hinweis T₁, PDF, Projekt', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await seite.evaluate(() => localStorage.setItem('dh_quersaite', 'an'));
  await einzelleiter(seite, 'cu95', 30);
  await seite.click('#seg-ba-qs');
  const soll = L => seite.evaluate(l => { const m = MATERIALS.cu95; return Math.round(solveStateEq(m.q, l, 1200, m.E * m.AK, m.alpha, 30)); }, L);
  let r = await seite.evaluate(() => ({ H: +document.getElementById('tension').value, art: elBerechnungsart,
    box: document.getElementById('el-reglage-title').textContent, basis: getComputedStyle(document.getElementById('el-basis-row')).display,
    ruling: getComputedStyle(document.getElementById('seg-ruling')).display }));
  assert.equal(r.art, 'quersaite');
  assert.equal(r.H, await soll(30), 'H bei +10 °C aus der Zustandsgleichung (Bezug = Spannweite)');
  assert.match(r.box, /Quersaite: H\(−20 °C\) = 1'200 N/);
  assert.equal(r.basis, 'none', 'keine Basiskraft-Knöpfe');
  assert.equal(r.ruling, 'none', 'keine Mittelspannweite');
  // Spannweite ändern → H folgt
  await seite.evaluate(() => { const e = document.getElementById('span'); e.value = '40'; e.dispatchEvent(new Event('input', { bubbles: true })); berechnen(); });
  assert.equal(+await seite.inputValue('#tension'), await soll(40));
  // Übersicht: Tabelle mit −20 °C = 1'200 N, Schnee-Lastfälle und Leiterabstand (30/38/55/85 cm bei 5/10/20/40 m → 85 cm)
  const qs = await seite.evaluate(() => { infoSeiteAktualisieren(); return [...document.querySelectorAll('.qs-abschnitt tr')].map(z => [...z.cells].map(c => c.textContent)); });
  assert.deepEqual(qs.find(z => z[0] === '−20 °C')?.[2], "1'200");
  assert.ok(qs.some(z => z[0] === '0 °C, Schnee 6 N/m'), 'Schnee-Lastfall ohne Text (Schneeklasse)');
  assert.ok(!qs.some(z => /Schneeklasse/.test(z[0])));
  assert.ok(qs.some(z => /Schnee 14 N\/m/.test(z[0])));
  assert.deepEqual(qs.find(z => z[0] === 'Einfach / Einfach'), ['Einfach / Einfach', '85']);
  assert.deepEqual(qs.find(z => z[0] === 'Einfach / Bündel'), ['Einfach / Bündel', '95']);
  assert.deepEqual(qs.find(z => z[0] === 'Bündel / Bündel'), ['Bündel / Bündel', '105']);
  // Seilkraft mit Schnee = Zustandsgleichung mit Zusatzlast
  const schnee = await seite.evaluate(() => { const c = calcState; return Math.round(solveStateEq(c.q_Ts + 6, c.L, c.H_Ts, c.EA, c.alpha, 0 - c.T1, c.q_Ts)); });
  assert.equal(qs.find(z => /Schnee 6 N\/m/.test(z[0]))[2], schnee.toLocaleString('de-CH'));
  // T₁ unter «regulieren ab» (+4 °C) → Hinweis
  await seite.evaluate(() => { const t1 = document.getElementById('temp1'); t1.value = '0'; t1.dispatchEvent(new Event('input', { bubbles: true })); berechnen(); infoSeiteAktualisieren(); });
  assert.match(await seite.locator('.qs-abschnitt .qs-warn').textContent(), /Regulieren erst ab \+4\s°C/);
  // PDF enthält den Abschnitt
  await seite.evaluate(() => { window.__f = []; window.open = () => { const f = { html: '', document: { write(h) { f.html += h; }, open() {}, close() {} }, focus() {}, print() {}, addEventListener() {} }; window.__f.push(f); return f; }; });
  const pdf = await seite.evaluate(() => { pdfExport(); return window.__f.pop().html; });
  assert.match(pdf, /Quersaite/);
  assert.match(pdf, /Mindest-Leiterabstand/);
  // Projekt speichern und laden
  const zustand = await seite.evaluate(() => JSON.stringify(getProjectState()));
  await seite.evaluate(() => { setBerechnungsart('ausgleichend'); });
  await seite.evaluate(z => setProjectState(JSON.parse(z)), zustand);
  assert.equal(await seite.evaluate(() => elBerechnungsart), 'quersaite');
  // Leiter ohne Quersaiten-Vorgabe → zurück auf «Ausgleichend», Knopf gesperrt
  const ohne = await seite.evaluate(() => Object.keys(MATERIALS).find(k => !qsSeiltyp(k) && [...document.getElementById('el-material-select').options].some(o => o.value === k)));
  if (ohne) {
    await seite.evaluate(k => { const s = document.getElementById('el-material-select'); s.value = k; elMaterialChanged(); }, ohne);
    assert.equal(await seite.evaluate(() => elBerechnungsart), 'ausgleichend');
    assert.equal(await seite.locator('#seg-ba-qs').isDisabled(), true);
  }
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Quersaite: H von Hand bleibt bei Spannweitenänderung; Reglage-Box durchgestrichen', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await seite.evaluate(() => localStorage.setItem('dh_quersaite', 'an'));
  await einzelleiter(seite, 'cu150', 25);
  await seite.click('#seg-ba-qs');
  await seite.fill('#tension', '2500');
  await seite.locator('#tension').dispatchEvent('input');
  await seite.locator('#tension').dispatchEvent('change');
  await seite.evaluate(() => { const e = document.getElementById('span'); e.value = '35'; e.dispatchEvent(new Event('input', { bubbles: true })); berechnen(); });
  assert.equal(await seite.inputValue('#tension'), '2500');
  assert.equal(await seite.evaluate(() => document.getElementById('el-reglage-info').classList.contains('inaktiv')), true);
  assert.match(await seite.locator('#el-reglage-inaktiv').textContent(), /H von Hand: 2'500 N/);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Quersaiten als eigene Datei laden: wird nach Rückfrage zum aktiven Datenpaket hinzugefügt (v7.6.1)', async () => {
  const BD = require('../../betreiberdaten.js');
  const { xlsxSchreiben } = require('../../xlsx.js');
  const ohne = JSON.parse(JSON.stringify(TESTDATEN)); delete ohne.quersaiten;
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { daten: ohne });
  assert.equal(await seite.evaluate(() => !!betreiberDaten.quersaiten), false);
  const vorher = await seite.evaluate(() => ({ kw: betreiberDaten.kettenwerke.length, titel: betreiberDaten.titel }));
  const alle = BD.bdZuBlaettern(BD.bdPruefen(TESTDATEN, { leiter: () => true, kombination: () => true }).daten);
  const xlsx = Buffer.from(xlsxSchreiben({ Quersaiten: alle.Quersaiten, 'Quersaiten-Abstand': alle['Quersaiten-Abstand'] }));
  await seite.evaluate(() => openBetreiberdaten());
  await seite.setInputFiles('#bd-datei', { name: 'quersaiten.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: xlsx });
  await seite.waitForSelector('#rf-ok', { state: 'visible' });
  assert.match(await seite.locator('#rf-text').textContent(), /nur die Quersaiten/);
  await seite.click('#rf-ok');
  await seite.waitForFunction(() => !!betreiberDaten.quersaiten);
  const nachher = await seite.evaluate(() => ({ kw: betreiberDaten.kettenwerke.length, titel: betreiberDaten.titel,
    st: betreiberDaten.quersaiten.seiltypen.length, gespeichert: !!JSON.parse(localStorage.getItem('dh_betreiberdaten')).quersaiten }));
  assert.deepEqual({ kw: nachher.kw, titel: nachher.titel }, vorher, 'Rest des Pakets unverändert');
  assert.equal(nachher.st, 3);
  assert.equal(nachher.gespeichert, true, 'im Gerät gespeichert');
  // Option lässt sich jetzt einschalten
  await seite.evaluate(() => optionenOeffnen());
  assert.equal(await seite.locator('#opt-modal input[aria-label="Berechnungsart «Quersaite»"]').isDisabled(), false);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Quersaiten als eigene Datei ohne geladenes Datenpaket: verständlicher Hinweis, nichts geändert', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url, { daten: false });
  await seite.evaluate(() => openBetreiberdaten());
  await seite.setInputFiles('#bd-datei', { name: 'quersaiten.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ quersaiten: TESTDATEN.quersaiten })) });
  await seite.waitForFunction(() => /vollständiges Datenpaket/.test(document.getElementById('bd-fehler')?.textContent || ''));
  assert.equal(await seite.evaluate(() => !!betreiberDaten.quersaiten), false);
  assert.deepEqual(fehler, []);
  await kontext.close();
});
