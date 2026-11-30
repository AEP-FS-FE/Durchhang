// Lizenzhinweis (v7.4.1): öffentlich einsehbar, aber keine Open-Source-Lizenz
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const W = path.join(__dirname, '..');

test('Lizenz: LICENSE «alle Rechte vorbehalten», package.json UNLICENSED, Hinweis in Fusszeile und drei Sprachen', () => {
  const lic = fs.readFileSync(path.join(W, 'LICENSE'), 'utf8');
  assert.match(lic, /© 2026 SBB AG/);
  assert.match(lic, /Alle Rechte vorbehalten/);
  assert.match(lic, /keine\s+Open-Source-Lizenz/);
  assert.match(lic, /unveränderten Form/, 'andere Bahnunternehmen: nur unverändert');
  assert.match(lic, /veränderte Fassungen/, 'Veröffentlichen veränderter Fassungen nicht erlaubt');
  assert.match(lic, /Schweizer Recht/);
  assert.match(lic, /SIL Open Font License/, 'Schrift Inter (Dritte) genannt');
  assert.equal(JSON.parse(fs.readFileSync(path.join(W, 'package.json'), 'utf8')).license, 'UNLICENSED');
  assert.match(fs.readFileSync(path.join(W, 'index.html'), 'utf8'), /© 2026 SBB AG[^<]*<span data-i18n="lizenz\.kurz">/);
  const i18n = fs.readFileSync(path.join(W, 'i18n.js'), 'utf8');
  assert.equal((i18n.match(/'lizenz\.text':/g) || []).length, 3, 'DE/FR/IT');
});
