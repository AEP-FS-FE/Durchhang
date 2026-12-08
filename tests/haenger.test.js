// N-FL: Hänger-Kontrolle «Hänger entlastet» (v7.5.0, Variante A)
// Ausführen:  npm test
//
// Bei hohen Temperaturen und kurzen Feldern liefert die Zustandsgleichung des
// Kettenwerks einen kleineren Zug als das unbelastete Tragseil allein (im
// Extremfall einen negativen). Dann tragen die Hänger nicht mehr; gerechnet wird
// wie im bisherigen Excel-Tool mit H = max(H_bel, H_ub(ϑ)), Durchhang weiter
// nach VEM 7.66 / 7.82 (q_vem, L_T1).
//
// Prüffall (neutrale Leiterdaten, keine Betreiberdaten): N-FL starr,
// StCu 92 + Cu 150, H_ub = 3'400 N bei 10 °C, H_Fd = 10'000 N, c = 25 m, Δh = 0,
// neuer Fahrdraht. Sollwerte aus dem nachgebauten Rechengang (Tab. 16 V&V-Bericht).
'use strict';
const test   = require('node:test');
const assert = require('node:assert/strict');
const K      = require('../rechenkern.js');
const HF     = require('../fahrdrahthoehe.js');

const nahe = (ist, soll, tol, text) =>
  assert.ok(Math.abs(ist - soll) <= tol, `${text}: ist ${ist}, soll ${soll} (±${tol})`);

// Physikalische Leiterdaten (wie FL_COMBINATIONS in app.js)
const KOMBI = {
  stcu50_cu107: { MFL: 13.87640975, MTS: 4.0109198, E: 1.59e11, AL: 11.5e-6, AK: 4.9450e-5, qFdAbnutzung: 9.1594111 },
  stcu92_cu107: { MFL: 18.0834626,  MTS: 8.2179727, E: 1.24e11, AL: 16.2e-6, AK: 9.241e-5,  qFdAbnutzung: 9.1594111 },
  stcu92_cu150: { MFL: 22.4572285,  MTS: 8.2179727, E: 1.24e11, AL: 16.2e-6, AK: 9.240e-5,  qFdAbnutzung: 13.533177 },
};

// Eingaben wie readInputs() in app.js sie an berechneZustaende() gibt
function eingabe({ kombi = 'stcu92_cu150', L = 25, H_ub = 3400, T1 = 10, T2 = 10, H_Fd = 10000,
                   h1 = 6.5, h2 = 6.5, ZL = 0, wearPct = 0, T3 = null, mitHub = true } = {}) {
  const fc = KOMBI[kombi];
  const q_ges = K.mflAbgenutzt(fc, wearPct, fc.qFdAbnutzung);
  const e = { sysMode: 'nfl', L, Lm: L, H_Ts: K.nflBezugszustand(H_ub, T1, fc, L), H_Fd, h1, h2, T1,
              q_ges, EA: fc.E * fc.AK, alpha: fc.AL, deltaT: T2 - T1, flCombo: fc, ZL, wearPct, T3 };
  if (mitHub) e.H_Ts_ub = H_ub;
  return e;
}

// Höhe der Kettenlinie an der Stelle x
const hoehe = (c, x) => c.a * Math.cosh((x - c.x_low) / c.a) + c.C;

const SOLL = [
  { T: 60, H: 1485, dh: 0.410 },
  { T: 70, H: 1365, dh: 0.415 },
  { T: 80, H: 1265, dh: 0.418 },
];

for (const s of SOLL) {
  test(`Prüffall StCu 92 + Cu 150, c = 25 m, ${s.T} °C: Hänger entlastet, H = H_ub(ϑ)`, () => {
    const r = K.berechneZustaende(eingabe({ T2: s.T }));
    assert.equal(r.haenger2.grenzfall, true, 'Grenzfall erkannt');
    assert.equal(r.c2.H, s.H, 'Zugkraft = H_ub(ϑ)');
    assert.equal(r.haenger2.H_ub, s.H, 'H_ub(ϑ)');
    assert.ok(r.haenger2.H_bel < s.H, 'H_bel kleiner als H_ub');
    // Durchhang nach VEM 7.66 / 7.82 und Δh am Messpunkt x = 12.5 m (kombiniertes System)
    nahe(r.c2.sag, s.dh, 0.0005, 'Durchhang f');
    nahe(6.5 - hoehe(r.c2_vem, 12.5), s.dh, 0.001, 'Δh in Feldmitte');
  });
}

test('Prüffall: unterhalb des Grenzfalls bleibt alles wie bisher', () => {
  for (const T of [-20, -5, 10, 25, 40, 50]) {
    const e = eingabe({ T2: T });
    const r = K.berechneZustaende(e);
    assert.equal(r.haenger2.grenzfall, false, `${T} °C: kein Grenzfall`);
    assert.equal(r.c2.H, K.nflZugkraftBei(e.H_Ts, T, 0, e), `${T} °C: H wie bisher`);
  }
});

test('Prüffall: Werte wie Tab. 16 (H_bel, H_ub, massgebend)', () => {
  const tab = [[-20, 9950, 7575], [-5, 7845, 5190], [10, 5930, 3400], [40, 2755, 1865], [55, 1505, 1560],
               [60, 1130, 1485], [80, -150, 1265]];
  for (const [T, Hbel, Hub] of tab) {
    const r = K.berechneZustaende(eingabe({ T2: T }));
    nahe(r.haenger2.H_bel, Hbel, 5, `${T} °C H_bel`);
    nahe(r.haenger2.H_ub, Hub, 5, `${T} °C H_ub`);
    assert.equal(r.c2.H, Math.max(r.haenger2.H_bel, r.haenger2.H_ub), `${T} °C massgebend`);
  }
});

test('Ohne angegebenes H_ub wird es aus dem Bezugszustand zurückgerechnet', () => {
  for (const T of [40, 60, 80]) {
    const mit  = K.berechneZustaende(eingabe({ T2: T }));
    const ohne = K.berechneZustaende(eingabe({ T2: T, mitHub: false }));
    nahe(ohne.c2.H, mit.c2.H, 5, `${T} °C Zugkraft`);
    assert.equal(ohne.haenger2.grenzfall, mit.haenger2.grenzfall, `${T} °C Grenzfall`);
  }
});

test('Vergleichskurve T3 = 80 °C: Hänger-Kontrolle wirkt auch dort', () => {
  const r = K.berechneZustaende(eingabe({ T2: 10, T3: 80 }));
  assert.equal(r.haenger3.grenzfall, true);
  assert.equal(r.c3.H, 1265);
  nahe(r.c3_zeichnung.sag, 0.418, 0.001, 'Durchhang T3');
});

test('Zugkraftverlauf −20 … +80 °C und Grenztemperatur (Abb. 6)', () => {
  const e = eingabe();
  const v = K.nflZugkraftVerlauf(e);
  assert.deepEqual(v.punkte.map(p => p.T), [-20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80]);
  const p80 = v.punkte.at(-1);
  nahe(p80.H_bel, -150, 10, 'H_bel bei 80 °C (ohne Klemme, negativ)');
  assert.equal(p80.H, 1265);
  assert.equal(p80.grenzfall, true);
  assert.equal(v.punkte[0].grenzfall, false);
  assert.ok(v.T_grenz > 53 && v.T_grenz < 56, `Grenztemperatur ${v.T_grenz} ≈ 54 °C`);
  // Feine Kurve für das Diagramm: H stetig, H = max(H_bel, H_ub)
  for (const p of v.kurve) assert.ok(Math.abs(p.H - Math.max(p.H_bel, p.H_ub)) < 1e-9);
});

test('Zugkraftverlauf: lange Felder ohne Grenzfall → keine Grenztemperatur', () => {
  const v = K.nflZugkraftVerlauf(eingabe({ kombi: 'stcu92_cu107', L: 60, H_ub: 8000 }));
  assert.equal(v.T_grenz, null);
  assert.ok(v.punkte.every(p => !p.grenzfall));
});

test('Notbremse: Zugkraft unter 1 N oder Seillänge über 2 × Spannweite → Fehlermeldung statt Ergebnis', () => {
  // 0.5 N: Zug fällt unter 1 N; 2 … 50 N: Zug knapp über 1 N, Seil länger als die doppelte Spannweite
  for (const H_ub of [0.5, 2, 5, 50])
    assert.throws(() => K.berechneZustaende(eingabe({ T2: 80, H_ub })),
      err => /err\.haenger\.notbremse/.test(err.message), `H_ub = ${H_ub} N`);
});

test('Plausibel in allen Fällen: Seillänge ≤ 2 × Spannweite, Seilkraft ≤ 100 kN', () => {
  for (const kombi of Object.keys(KOMBI))
    for (const L of [8, 12, 16, 20, 25, 30, 40, 50, 60, 70])
      for (const H_ub of [1500, 3400, 8000])
        for (const T2 of [-20, -5, 10, 40, 60, 70, 80])
          for (const ZL of (T2 === -5 ? [0, 15] : [0]))
            for (const wearPct of [0, 30]) {
              const r = K.berechneZustaende(eingabe({ kombi, L, H_ub, T2, ZL, wearPct, T3: 80 }));
              const txt = `${kombi} L=${L} H_ub=${H_ub} T2=${T2} ZL=${ZL} Abn=${wearPct}`;
              for (const c of [r.c1, r.c2, r.c3, r.c2_vem]) {
                assert.ok(c.H > 1, `${txt}: H > 1 N`);
                assert.ok(c.s <= 2 * L, `${txt}: Seillänge ${c.s}`);
                assert.ok(c.T_max <= 100000, `${txt}: Seilkraft ${c.T_max}`);
                assert.ok(c.sag < 0.2 * L, `${txt}: Durchhang ${c.sag}`);
              }
            }
});

test('hf_min / hf_max: Zugkraft bei T_max mit Hänger-Kontrolle', () => {
  const fc = KOMBI.stcu92_cu150;
  const nfl = HF.hfNflZugkraefte(K, { flCombo: fc, Lm: 25, H_ub: 3400, T_montage: 10, H_Fd: 10000,
    Tmin: -20, zlMin: 0, Tmax: 80, zlMax: 0 });
  assert.equal(nfl.H_Tmax, 1265);
  assert.equal(nfl.H_Tmin, 9950);
});
