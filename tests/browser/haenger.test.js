// Hänger-Kontrolle «Hänger entlastet» und Diagramm «Zugkraft über Temperatur» (v7.5.0)
// durch die ganze App: Eingabe → Rechnung → Übersicht, Lastfälle, PDF.
// Prüffall (neutrale Testdaten): N-FL starr, StCu 92 + Cu 150, H_ub = 3'400 N bei 10 °C,
// H_Fd = 10'000 N, c = 25 m, Δh = 0, neuer Fahrdraht.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { serverStarten, browserStarten, appOeffnen } = require('./hilfe.js');

let server, url, browser;
before(async () => { ({ server, url } = await serverStarten()); browser = await browserStarten(); });
after(async () => { await browser?.close(); server?.close(); });

async function fensterAbfangen(seite) {
  await seite.evaluate(() => {
    window.__fenster = [];
    window.open = () => { const f = { html: '', document: { write(h) { f.html += h; }, open() {}, close() {} }, focus() {}, print() {}, addEventListener() {} }; window.__fenster.push(f); return f; };
  });
}
// Prüffall einstellen; T2 in °C
async function prueffall(seite, T2, H_ub = 3400) {
  return seite.evaluate(([T2, H_ub]) => {
    setSysMode('nfl');
    const sel = document.getElementById('preset-select');
    sel.value = [...sel.options].find(o => o.value.includes('stcu92_cu150')).value; applyPreset();
    setBerechnungsart('starr');
    setWear(0);
    document.getElementById('span').value = 25;
    document.getElementById('h1').value = 7; document.getElementById('h2').value = 7;
    document.getElementById('temp1').value = 10;
    document.getElementById('tension').value = H_ub;
    document.getElementById('temp2').value = T2;
    berechnen();
    const c = calcState;
    return { H: c?.c2?.H, dh: c?.c2_vem ? 7 - kettenY(c.c2_vem, 12.5) : null, hg: c?.haenger2,
             warn: document.getElementById('warn-box').innerText, fehler: document.getElementById('error-box')?.innerText || '',
             info: document.getElementById('info-inhalt').innerText };
  }, [T2, H_ub]);
}

test('Prüffall 60 / 70 / 80 °C: H = H_ub(ϑ), Δh in Feldmitte, Hinweis in der Übersicht', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  for (const [T2, H, dh] of [[60, 1485, 0.410], [70, 1365, 0.415], [80, 1265, 0.418]]) {
    const r = await prueffall(seite, T2);
    assert.equal(r.H, H, `${T2} °C: H`);
    assert.ok(Math.abs(r.dh - dh) <= 0.001, `${T2} °C: Δh ${r.dh}, soll ${dh}`);
    assert.equal(r.hg.grenzfall, true);
    assert.match(r.warn, new RegExp(`Hänger entlastet bei T2 = \\+${T2} °C`));
    assert.match(r.info, /Hänger entlastet bei T2/, 'Hinweis in der Übersicht');
  }
  const unten = await prueffall(seite, 40);
  assert.equal(unten.hg.grenzfall, false);
  assert.doesNotMatch(unten.info, /Hänger entlastet bei T2/);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Lastfall-Tabelle: Fall +80 °C mit Stern «Hänger entlastet»', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await prueffall(seite, 80);
  const r = await seite.evaluate(() => ({
    sterne: document.querySelectorAll('.lf-tab .lf-haenger').length,
    legende: document.querySelector('.lf-haenger-leg')?.innerText || '',
  }));
  assert.ok(r.sterne >= 1, 'Stern in der Lastfall-Tabelle');
  assert.match(r.legende, /Hänger entlastet/);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Diagramm «Zugkraft über Temperatur»: Schalter in der Übersicht, nur N-FL, bleibt eingeschaltet', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await prueffall(seite, 80);
  let r = await seite.evaluate(() => ({ schalter: !!document.getElementById('zt-schalter'), svg: !!document.querySelector('.zt-svg') }));
  assert.deepEqual(r, { schalter: true, svg: false }, 'Vorgabe: ausgeschaltet');
  await seite.click('.zt-kopf .schalter-zeile');
  r = await seite.evaluate(() => ({
    svg: !!document.querySelector('.zt-svg'), entlastet: !!document.querySelector('.zt-entlastet'),
    grenz: !!document.querySelector('.zt-grenz'), t: document.querySelectorAll('.zt-t').length,
    lf: document.querySelectorAll('.zt-lf').length, text: document.querySelector('.zt-abschnitt').innerText,
    gespeichert: localStorage.getItem('dh_zugdiagramm'),
  }));
  assert.equal(r.svg, true); assert.equal(r.entlastet, true); assert.equal(r.grenz, true);
  assert.equal(r.t, 2, 'T₁ und T₂'); assert.ok(r.lf >= 2, 'Lastfälle');
  assert.match(r.text, /Hänger entlastet ab rund \+5[345] °C/);
  assert.equal(r.gespeichert, '1');
  // Lange Spannweite: kein Grenzfall im Bereich
  const lang = await seite.evaluate(() => { setBerechnungsart('ausgleichend'); document.getElementById('span').value = 60; berechnen();
    return { entlastet: !!document.querySelector('.zt-entlastet'), text: document.querySelector('.zt-abschnitt').innerText }; });
  assert.equal(lang.entlastet, false);
  assert.match(lang.text, /tragen im ganzen Bereich/);
  // R-FL und Einzelleiter: kein Diagramm
  for (const sys of ['rfl', 'el']) {
    const da = await seite.evaluate(s => { setSysMode(s); berechnen(); return !!document.querySelector('.zt-abschnitt'); }, sys);
    assert.equal(da, false, `${sys}: kein Abschnitt`);
  }
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Berechnungs-PDF: Hänger-Kontrolle, Diagramm und Tabelle −20 … +80 °C (DE und FR)', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await fensterAbfangen(seite);
  await prueffall(seite, 80);
  const de = await seite.evaluate(() => { pdfExport(); return window.__fenster.pop().html; });
  assert.match(de, /Hänger-Kontrolle/);
  assert.match(de, /Zugkraft über Temperatur/);
  assert.match(de, /class="zt-svg"/);
  const tab = de.slice(de.indexOf('class="cmp zt-tab"'));
  assert.equal((tab.match(/<tr/g) || []).length >= 12, true, 'Kopf + 11 Zeilen');
  assert.match(tab, /<td>[−-]150<\/td>/, 'H_bel bei +80 °C');
  assert.match(de, /H = <strong class="r">1'265 N<\/strong> &nbsp;<strong class="pdf-haenger"/);
  await seite.evaluate(() => setLang('fr'));
  const fr = await seite.evaluate(() => { pdfExport(); return window.__fenster.pop().html.replace(/<[^>]+>/g, ' '); });
  assert.match(fr, /Contrôle des pendules/);
  assert.match(fr, /Pendules déchargés/);
  for (const satz of ['Hänger-Kontrolle', 'Hänger entlastet', 'Zugkraft über', 'Tragseil belastet', 'massgebend'])
    assert.ok(!fr.includes(satz), `deutsch im FR-PDF: ${satz}`);
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Notbremse: viel zu kleine Zugkraft → Meldung statt Ergebnis', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  const r = await prueffall(seite, 80, 2);
  assert.match(r.fehler, /zu klein .* kein gültiges Ergebnis/);
  const veraltet = await seite.evaluate(() => document.body.innerText.includes('NaN'));
  assert.equal(veraltet, false);
  assert.deepEqual(fehler, []);
  await kontext.close();
});
