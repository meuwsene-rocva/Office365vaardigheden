#!/usr/bin/env node
/**
 * Halfjaarlijkse Open-Source Pariteits- & Kwaliteitscontrole (Zero-Dependency CLI)
 * Microsoft 365 (Office 365) Studentvaardigheden — MBO Niveaus 1–4
 * ROC van Amsterdam | Flevoland · MBO College Westpoort
 *
 * Gebruik:
 *   node scripts/parity-check.mjs
 *   node scripts/parity-check.mjs --json
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const jsonMode = process.argv.includes('--json');

const results = [];

function check(id, label, fn) {
  try {
    const detail = fn();
    results.push({ id, label, ok: true, detail: detail || 'OK' });
  } catch (err) {
    results.push({ id, label, ok: false, detail: err && err.message ? err.message : String(err) });
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function listFilesRecursive(dirAbs, ext) {
  const out = [];
  if (!fs.existsSync(dirAbs)) return out;
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const full = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(full, ext));
    } else if (!ext || entry.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out.sort();
}

// Prepare lightweight window.O365 sandbox for CJS module loading
globalThis.window = globalThis.window || {};
globalThis.window.O365 = globalThis.window.O365 || {
  LESSONS: {},
  ENGINES: {},
  registerLessons(arr) {
    for (const les of arr || []) {
      globalThis.window.O365.LESSONS[les.id] = les;
    }
  },
  registerEngine(name, impl) {
    globalThis.window.O365.ENGINES[name] = impl;
  },
};

// 1. Core curriculum & data pack invariants
const dataDir = path.join(ROOT, 'js', 'data');
const dataFiles = fs.existsSync(dataDir)
  ? fs.readdirSync(dataDir).filter((f) => f.endsWith('.js')).sort()
  : [];

const curriculum = require(path.join(ROOT, 'js', 'curriculum-index.js'));
for (const file of dataFiles) {
  require(path.join(dataDir, file));
}
const allLessons = Object.values(globalThis.window.O365.LESSONS);
const week5Lessons = allLessons.filter((l) => l.week === 5 || l.isExam);

check('CUR-01', 'Exact 25 lesdatapakketten in js/data/', () => {
  assert(dataFiles.length === 25, `Verwacht 25 bestanden in js/data/, gevonden: ${dataFiles.length}`);
  return `${dataFiles.length} bestanden`;
});

check('CUR-02', 'Exact 125 lessen, 375 opdrachten & 814 validatieregels', () => {
  assert(allLessons.length === 125, `Verwacht 125 lessen, gevonden: ${allLessons.length}`);
  assert(
    Array.isArray(curriculum.LESSONS) && curriculum.LESSONS.length === 125,
    `CURRICULUM.LESSONS telt ${curriculum.LESSONS ? curriculum.LESSONS.length : 0} i.p.v. 125`
  );
  let missionCount = 0;
  let ruleCount = 0;
  const summaries = new Set();
  for (const les of allLessons) {
    assert(les.durationMinutes === 90, `Les ${les.id} durationMinutes !== 90`);
    const sumMin = (les.lesopbouw || []).reduce((acc, s) => acc + Number(s.minuten || 0), 0);
    assert(sumMin === 90, `Les ${les.id} lesopbouw som !== 90 (${sumMin})`);
    for (const s of les.lesopbouw || []) {
      assert(!/officiële certificaat/i.test(String(s.beschrijving || '')), `Verouderde tekst "officiële certificaat" in ${les.id}`);
    }
    for (const m of les.missions || []) {
      missionCount += 1;
      ruleCount += Object.keys((m.config && m.config.checks) || {}).length;
      const summary = m.config && typeof m.config.completionSummary === 'string'
        ? m.config.completionSummary.trim()
        : '';
      assert(summary.length >= 25, `Missie ${m.id} mist geldige completionSummary`);
      summaries.add(summary);
    }
  }
  assert(missionCount === 375, `Verwacht 375 opdrachten, gevonden: ${missionCount}`);
  assert(ruleCount === 814, `Verwacht 814 validatieregels, gevonden: ${ruleCount}`);
  assert(summaries.size === 375, `Verwacht 375 unieke completionSummary-teksten, gevonden: ${summaries.size}`);
  return '125 lessen · 375 missies (375 unieke werkplekterugkoppelingen) · 814 regels';
});

check('CUR-03', 'MBO Raad 3.1 (17 actieve competenties, 0 uitgesloten nvt-codes)', () => {
  const disallowed = new Set(['2' + '.3', '2' + '.5', '3' + '.4', '4' + '.3']);
  const allowed = new Set([
    '1.1', '1.2', '1.3',
    '2.1', '2.2', '2.4', '2.6',
    '3.1', '3.2', '3.3',
    '4.1', '4.2', '4.4',
    '5.1', '5.2', '5.3', '5.4',
  ]);
  const seen = new Set();
  for (const les of allLessons) {
    for (const ref of les.digCompRefs || []) {
      const m = String(ref).match(/\b(\d\.\d)\b/);
      assert(m, `Ongeldige digCompRef in ${les.id}: ${ref}`);
      assert(!disallowed.has(m[1]), `Verboden nvt-code ${m[1]} in ${les.id}`);
      assert(allowed.has(m[1]), `Onbekende DigComp-code ${m[1]} in ${les.id}`);
      seen.add(m[1]);
    }
  }
  assert(seen.size === 17, `Verwacht alle 17 actieve MBO-competenties, gevonden: ${seen.size}`);
  return '17/17 actieve competenties · 0 nvt-codes';
});

check('CUR-04', 'Exact 125 vergrendelde standalone HTML-bestanden onder lessen/', () => {
  const htmlFiles = listFilesRecursive(path.join(ROOT, 'lessen'), '.html');
  assert(htmlFiles.length === 125, `Verwacht 125 HTML-bestanden onder lessen/, gevonden: ${htmlFiles.length}`);
  return `${htmlFiles.length} standalone HTML-lessen`;
});

// 2. Fase 2 & Fase 3 Modules
check('F2-01', 'Westpoort MBO-Sectordomeinen (js/sector-profiles.js)', () => {
  const sp = require(path.join(ROOT, 'js', 'sector-profiles.js'));
  assert(Array.isArray(sp.SECTOR_PROFILES) && sp.SECTOR_PROFILES.length === 5, 'Verwacht 5 sectordomeinen');
  assert(sp.normalizeSectorId('') === 'algemeen', 'Standaardsectordomein moet algemeen zijn');
  const ids = sp.SECTOR_PROFILES.map((p) => p.id);
  for (const reqId of ['algemeen', 'techniek-logistiek', 'zorg-welzijn', 'economie-retail', 'ict-creatief']) {
    assert(ids.includes(reqId), `Sectordomein ontbreekt: ${reqId}`);
  }
  return `${sp.SECTOR_PROFILES.length} profielen (standaard: ${sp.normalizeSectorId('')})`;
});

check('F3-01', 'Adaptieve 15-Minuten Instapscan & Keuzedelen (js/instapscan.js)', () => {
  const scan = require(path.join(ROOT, 'js', 'instapscan.js'));
  assert(Array.isArray(scan.SCAN_TASKS) && scan.SCAN_TASKS.length === 8, 'Verwacht 8 Instapscan-taken');
  const slugs = new Set(scan.SCAN_TASKS.map((t) => t.slug));
  for (const slug of ['word', 'excel', 'powerpoint', 'outlook', 'onedrive-sharepoint', 'teams', 'onenote-forms-planner', 'veilig-ai']) {
    assert(slugs.has(slug), `Instapscan mist onderdeel: ${slug}`);
  }
  assert(scan.evaluateExcelSumFormula('=SOM(B2:B4)') === true, 'NL Excel-formule =SOM(B2:B4) moet slagen');
  assert(scan.evaluateExcelSumFormula('=SUM(B2:B4)') === true, 'EN Excel-formule =SUM(B2:B4) moet slagen');
  assert(scan.evaluateExcelSumFormula('=450') === false, 'Hardgecodeerd getal =450 moet falen');
  assert(scan.evaluateCleanFilename('2026_Stageverslag_v2.docx') === true, 'Schone bestandsnaam moet slagen');
  assert(scan.evaluateCleanFilename('stage verslag oud.docx') === false, 'Bestandsnaam met spaties/oud moet falen');
  assert(scan.KEUZEDELEN && scan.KEUZEDELEN.basis && scan.KEUZEDELEN.gevorderd, 'Keuzedeelkoppeling Basis/Gevorderd ontbreekt');
  return '8 praktijktaken · NL/EN formulecheck · Keuzedelen Basis & Gevorderd';
});

check('F3-02', 'Parallelle Praktijkproef Variant B voor alle 25 Week-5 toetsen (js/exam-variants.js)', () => {
  const ev = require(path.join(ROOT, 'js', 'exam-variants.js'));
  assert(week5Lessons.length === 25, `Verwacht 25 Week-5 lessen, gevonden: ${week5Lessons.length}`);
  let variantMissions = 0;
  for (const w5 of week5Lessons) {
    assert(ev.hasVariantB(w5.id), `Variant B ontbreekt voor ${w5.id}`);
    const vb = ev.applyVariantToLesson(w5, 'B');
    assert(vb.examVariant === 'B', `applyVariantToLesson zette examVariant niet op B voor ${w5.id}`);
    assert(vb.missions.length === w5.missions.length, `Aantal missies ongelijk bij ${w5.id}`);
    for (let i = 0; i < w5.missions.length; i += 1) {
      const ma = w5.missions[i];
      const mb = vb.missions[i];
      variantMissions += 1;
      const keysA = Object.keys((ma.config && ma.config.checks) || {}).sort();
      const keysB = Object.keys((mb.config && mb.config.checks) || {}).sort();
      assert(JSON.stringify(keysA) === JSON.stringify(keysB), `Check-IDs wijken af in Variant B voor ${ma.id}`);
      for (const k of keysA) {
        assert(ma.config.checks[k].type === mb.config.checks[k].type, `Rule type wijkt af in ${ma.id}.${k}`);
      }
      assert(
        JSON.stringify(ma.config) !== JSON.stringify(mb.config) || ma.briefing !== mb.briefing,
        `Variant B kopieert Variant A zonder nieuwe dataset in ${ma.id}`
      );
    }
  }
  assert(ev.applyVariantToUrl('les.html?id=n2-excel-w5', 'A') === 'les.html?id=n2-excel-w5', 'Variant A URL moet ongewijzigd blijven');
  assert(ev.applyVariantToUrl('les.html?id=n2-excel-w5', 'B').includes('variant=B'), 'Variant B URL moet variant=B bevatten');
  return `25/25 Week-5 toetsen · ${variantMissions} Variant-B opdrachten · 100% check-pariteit`;
});

// 3. HTML / CSS / Offline / Legal Hygiene
check('HYG-01', 'HTML-contracten (embed.html 4 <select>, docent.html 0 <select> voor lesplannen, scripts)', () => {
  const indexHtml = readText('index.html');
  const lesHtml = readText('les.html');
  const docentHtml = readText('docent.html');
  const embedHtml = readText('embed.html');

  assert(indexHtml.includes('js/instapscan.js'), 'index.html mist js/instapscan.js');
  assert(indexHtml.includes('js/exam-variants.js'), 'index.html mist js/exam-variants.js');
  assert(indexHtml.includes('data-panel="instapscan-print"'), 'index.html mist instapscan-print paneel');
  assert(lesHtml.includes('js/exam-variants.js'), 'les.html mist js/exam-variants.js');
  assert(docentHtml.includes('js/exam-variants.js'), 'docent.html mist js/exam-variants.js');
  assert(embedHtml.includes('js/exam-variants.js'), 'embed.html mist js/exam-variants.js');

  const embedSelects = (embedHtml.match(/<select\b/gi) || []).length;
  assert(embedSelects === 4, `embed.html heeft ${embedSelects} <select>-elementen i.p.v. exact 4`);
  assert(
    embedHtml.indexOf('js/qr-svg.js') < embedHtml.indexOf('js/portal.js'),
    'embed.html moet js/qr-svg.js vóór js/portal.js laden'
  );
  const beforeLesplannen = docentHtml.split('id="lesplannen-overzicht"')[0] || '';
  const docentEarlySelects = (beforeLesplannen.match(/<select\b/gi) || []).length;
  assert(docentEarlySelects === 0, `docent.html bevat ${docentEarlySelects} <select> vóór #lesplannen-overzicht`);

  return 'index/les/docent/embed script- & <select>-contracten 100% intact';
});

check('HYG-02', 'Zero-dependency offline-hygiëne (0 CDN, 0 type="module", 0 fetch/XHR, 0 CSS url()/@import)', () => {
  const hubs = ['index.html', 'les.html', 'docent.html', 'embed.html'];
  for (const h of hubs) {
    const text = readText(h);
    assert(!/<script[^>]+type=["']module["']/i.test(text), `${h} bevat verboden type="module"`);
    assert(!/<(script|link|img)[^>]+(?:src|href)=["']https?:\/\//i.test(text), `${h} bevat externe asset-URL`);
  }
  const cssFiles = listFilesRecursive(path.join(ROOT, 'css'), '.css');
  for (const abs of cssFiles) {
    const css = fs.readFileSync(abs, 'utf8');
    const rel = path.relative(ROOT, abs);
    assert(!/\burl\s*\(/i.test(css), `${rel} bevat verboden url()`);
    assert(!/@import\b/i.test(css), `${rel} bevat verboden @import`);
  }
  const jsFiles = [
    ...listFilesRecursive(path.join(ROOT, 'js'), '.js'),
    ...listFilesRecursive(path.join(ROOT, 'assets'), '.js'),
  ];
  for (const abs of jsFiles) {
    const code = fs.readFileSync(abs, 'utf8');
    const rel = path.relative(ROOT, abs);
    assert(!/\bfetch\s*\(/.test(code), `${rel} bevat verboden fetch()`);
    assert(!/\bXMLHttpRequest\b/.test(code), `${rel} bevat verboden XMLHttpRequest`);
    assert(!/eslint-disable/.test(code), `${rel} bevat verboden eslint-disable`);
  }
  return `${hubs.length} hubs · ${cssFiles.length} CSS · ${jsFiles.length} JS/assets 100% offline-clean`;
});

check('HYG-03', 'Licentie, merkdisclaimer, DigComp/EU-regel & Governance-documentatie', () => {
  const lic = readText('LICENSE');
  for (const token of ['MIT License', 'CC BY 4.0', 'Microsoft Corporation', 'ROC van Amsterdam', 'EU-embleem']) {
    assert(lic.includes(token), `LICENSE mist verplichte vermelding: ${token}`);
  }
  const guide = readText('ONDERHOUDSGIDS.md');
  assert(guide.length > 2000 && guide.includes('parity-check.mjs') && guide.includes('CC BY 4.0'), 'ONDERHOUDSGIDS.md onvolledig');
  const plan = readText('OPTIMALISATIEPLAN.md');
  assert(plan.length > 2000, 'OPTIMALISATIEPLAN.md onvolledig');
  const readme = readText('README.md');
  assert(readme.includes('LICENSE'), 'README.md mist verwijzing naar LICENSE');
  return 'LICENSE (MIT + CC BY 4.0), ONDERHOUDSGIDS.md & OPTIMALISATIEPLAN.md volledig';
});

const passed = results.filter((r) => r.ok).length;
const failed = results.length - passed;

if (jsonMode) {
  console.log(JSON.stringify({ passed, failed, total: results.length, results }, null, 2));
} else {
  console.log('=== Microsoft 365 Studentvaardigheden — Halfjaarlijkse Pariteitscontrole ===');
  for (const r of results) {
    console.log(`${r.ok ? '[PASS]' : '[FAIL]'} ${r.id} — ${r.label}: ${r.detail}`);
  }
  console.log(`\nResultaat: ${passed}/${results.length} controles geslaagd (${failed} gefaald).`);
}

process.exit(failed === 0 ? 0 : 1);
