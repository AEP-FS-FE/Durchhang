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

test('Schalter «Zugkraft über Temperatur»: ein und aus verschiebt weder Seite noch Übersicht (v7.5.1)', async () => {
  // Das unsichtbare Kästchen des Schalters lag ausserhalb des Fensters; beim Anwählen rutschte die ganze App nach oben.
  for (const viewport of [{ width: 1920, height: 1080 }, { width: 1920, height: 700 }]) {
    const { seite, fehler, kontext } = await appOeffnen(browser, url, { viewport });
    await prueffall(seite, 80);
    const lage = () => seite.evaluate(() => {
      const r = document.querySelector('.zt-kopf .schalter').getBoundingClientRect();
      const k = document.getElementById('zt-schalter').getBoundingClientRect();
      return { fenster: Math.round(scrollY), uebersicht: Math.round(document.querySelector('.info-scroll').scrollTop), y: Math.round(r.y),
               kaestchenBeimSchalter: Math.abs(k.y - r.y) < 25, an: document.getElementById('zt-schalter').checked,
               fokus: document.activeElement?.id, svg: !!document.querySelector('.zt-svg') };
    });
    await seite.locator('.zt-kopf .schalter').scrollIntoViewIfNeeded();
    const vorher = await lage();
    assert.equal(vorher.fenster, 0);
    assert.equal(vorher.kaestchenBeimSchalter, true, 'Kästchen liegt beim sichtbaren Schalter');
    for (const an of [true, false, true, false]) {
      await seite.click('.zt-kopf .schalter');
      await seite.waitForTimeout(100);
      assert.deepEqual(await lage(), { ...vorher, an, svg: an, fokus: 'zt-schalter' }, `${viewport.height} px, ${an ? 'ein' : 'aus'}`);
    }
    assert.deepEqual(fehler, []);
    await kontext.close();
  }
});

test('Diagramm «Zugkraft über Temperatur»: T₁ / T₂ am linken Rand (−20 °C) nicht auf den Achsenzahlen', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await prueffall(seite, -20);
  await seite.click('.zt-kopf .schalter-zeile');
  const treffer = await seite.evaluate(() => {
    const tx = [...document.querySelectorAll('.zt-svg text')].map(e => ({ t: e.textContent, r: e.getBoundingClientRect() }));
    const marken = tx.filter(e => /^T[₁₂]$/.test(e.t)), zahlen = tx.filter(e => /^[−\d.]+$/.test(e.t));
    return { n: marken.length, ueber: marken.flatMap(m => zahlen.filter(z => m.r.left < z.r.right && z.r.left < m.r.right && m.r.top < z.r.bottom && z.r.top < m.r.bottom).map(z => `${m.t} auf ${z.t}`)) };
  });
  assert.deepEqual(treffer, { n: 2, ueber: [] });
  assert.deepEqual(fehler, []);
  await kontext.close();
});

test('Diagramm «Zugkraft über Temperatur»: feine Linie für die andere Abnutzung, Eis beschriftet, ohne Überlappung (v7.5.1)', async () => {
  const { seite, fehler, kontext } = await appOeffnen(browser, url);
  await prueffall(seite, 80);
  await seite.click('.zt-kopf .schalter-zeile');
  for (const sprache of ['de', 'fr', 'it']) for (const L of [25, 30, 45, 60]) for (const abn of [0, 25]) for (const T2 of [-20, 80]) {
    const r = await seite.evaluate(([sprache, L, abn, T2]) => {
      setLang(sprache); setBerechnungsart('ausgleichend'); setWear(abn);
      document.getElementById('span').value = L; document.getElementById('temp2').value = T2; berechnen();
      const svg = document.querySelector('.zt-svg'), rand = svg.getBoundingClientRect();
      const tx = [...svg.querySelectorAll('text')].map(e => ({ t: e.textContent, m: e.classList.contains('zt-marke'), r: e.getBoundingClientRect() }));
      const marken = tx.filter(e => e.m), ueber = [];
      for (const m of marken) {
        if (m.r.left < rand.left || m.r.right > rand.right + 1) ueber.push(`${m.t} abgeschnitten`);
        // Schriftkasten oben/unten 2 px enger: Zeilenabstand zählt nicht als Überlappung
        for (const a of tx) if (a !== m && m.r.left < a.r.right && a.r.left < m.r.right && m.r.top + 2 < a.r.bottom - 2 && a.r.top + 2 < m.r.bottom - 2) ueber.push(`${m.t} auf ${a.t}`);
      }
      // Lastfall-Punkte dürfen T₁ / T₂ nicht zudecken
      for (const a of tx.filter(e => /^T[₁₂]$/.test(e.t))) for (const p of svg.querySelectorAll('.zt-lf')) {
        const q = p.getBoundingClientRect();
        if (q.left + 1 < a.r.right && a.r.left < q.right - 1 && q.top + 1 < a.r.bottom - 3 && a.r.top + 3 < q.bottom - 1) ueber.push(`Punkt auf ${a.t}`);
      }
      // Keine Kurve läuft durch eine Beschriftung (Schriftkasten in SVG-Einheiten, oben/unten enger wegen Zeilenhöhe)
      for (const m of svg.querySelectorAll('.zt-marke')) {
        const k = m.getBBox();
        for (const kurve of ['zt-bel', 'zt-ub', 'zt-mass', 'zt-andere']) {
          const pf = svg.querySelector('.' + kurve), n = pf.getTotalLength();
          for (let s = 0; s <= n; s += 1) { const q = pf.getPointAtLength(s);
            if (q.x > k.x + 2 && q.x < k.x + k.width - 2 && q.y > k.y + 2.5 && q.y < k.y + k.height - 2.5) { ueber.push(`${kurve} durch ${m.textContent}`); break; } }
        }
      }
      // Hinweislinien laufen nicht durch andere Texte
      for (const l of svg.querySelectorAll('.zt-marke-linie')) { const q = l.getBoundingClientRect();
        for (const a of tx) if (q.left < a.r.right && a.r.left < q.right + 0.1 && q.top < a.r.bottom - 4 && a.r.top + 4 < q.bottom) ueber.push(`Hinweislinie durch ${a.t}`); }
      const andere = zugkraftVerlauf().andere[0];
      const abweichung = _zugkraftPunkte().filter(p => p.art === 'lf' && p.marke && !p.marke.includes('N/m')).map(p => Math.abs(p.H - _zugkraftWert(andere.kurve, p.T)));
      return { linien: svg.querySelectorAll('.zt-andere').length, abweichung, marken: marken.map(m => m.t), soll: _zugkraftPunkte().filter(p => p.art === 'lf' && p.marke.includes('N/m')).length, ueber };
    }, [sprache, L, abn, T2]);
    const fall = `${sprache}, ${L} m, ${abn} %, T₂ ${T2}`;
    assert.deepEqual(r.ueber, [], fall);
    assert.equal(r.marken.filter(m => m.includes('N/m')).length, r.soll, `${fall}: alle Eis-Fälle beschriftet`);
    // Feine Linie: genau einmal bezeichnet, und sie geht durch die Lastfall-Punkte der anderen Abnutzung
    assert.equal(r.linien, 1, fall);
    assert.equal(r.marken.filter(m => !m.includes('N/m')).length, 1, `${fall}: ${r.marken}`);
    assert.ok(r.abweichung.length >= 2 && r.abweichung.every(d => d <= 5), `${fall}: Punkte auf der Linie, Abweichung ${r.abweichung} N`);
    if (sprache === 'de') assert.ok(r.marken.includes(abn ? 'neu' : '25 % abgenutzt'), `${fall}: ${r.marken}`);
  }
  // Lastfälle ausgeschaltet: keine feine Linie
  assert.equal(await seite.evaluate(() => { setLastfaelleAktiv(false); return document.querySelectorAll('.zt-andere').length; }), 0);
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
