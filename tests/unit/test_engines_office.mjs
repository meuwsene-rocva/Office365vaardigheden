import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ExcelFormula = require('../../js/engines/excel-formula.js');
const WordEngine = require('../../js/engines/engine-word.js');
const ExcelEngine = require('../../js/engines/engine-excel.js');
const PowerPointEngine = require('../../js/engines/engine-powerpoint.js');
const OutlookEngine = require('../../js/engines/engine-outlook.js');

test('ExcelFormula: canonicalizes all 35 Dutch & English functions', () => {
  const expected = {
    SOM: 'SUM', GEMIDDELDE: 'AVERAGE', ALS: 'IF', AANTAL: 'COUNT', AANTALARG: 'COUNTA',
    'AANTAL.LEEG': 'COUNTBLANK', 'AANTAL.ALS': 'COUNTIF', 'AANTAL.ALS.VOORWAARDEN': 'COUNTIFS',
    'SOM.ALS': 'SUMIF', 'SOM.ALS.VOORWAARDEN': 'SUMIFS', 'GEMIDDELDE.ALS': 'AVERAGEIF',
    'ALS.VOORWAARDEN': 'IFS', EN: 'AND', OF: 'OR', NIET: 'NOT',
    'VERT.ZOEKEN': 'VLOOKUP', 'X.ZOEKEN': 'XLOOKUP', INDEX: 'INDEX', VERGELIJKEN: 'MATCH',
    LINKS: 'LEFT', RECHTS: 'RIGHT', DEEL: 'MID', HOOFDLETTERS: 'UPPER',
    'KLEINE.LETTERS': 'LOWER', LENGTE: 'LEN', 'TEKST.SAMENV': 'CONCAT',
    'TEKST.COMBINEREN': 'TEXTJOIN', UNIEK: 'UNIQUE', SORTEREN: 'SORT', FILTER: 'FILTER',
    VANDAAG: 'TODAY', AFRONDEN: 'ROUND', BET: 'PMT', MIN: 'MIN', MAX: 'MAX',
  };
  assert.equal(Object.keys(expected).length, 35);
  for (const [nl, en] of Object.entries(expected)) {
    assert.equal(ExcelFormula.canonicalizeFunctionName(nl), en);
    assert.equal(ExcelFormula.canonicalizeFunctionName(nl.toLowerCase()), en);
    assert.equal(ExcelFormula.canonicalizeFunctionName(en), en);
  }
});

test('ExcelFormula: evaluates NL & EN formulas, decimals, lookups, and errors', () => {
  const table = {
    A1: 'P01', B1: 'Laptop', C1: 650, D1: 0, E1: '#VERW!', F1: 'appel',
    A2: 'P02', B2: 'Monitor', C2: 320, D2: 10,
    A3: 'P03', B3: 'Dock', C3: 140, D3: 20,
    G2: 5.5,
  };
  const getCell = (ref) => table[String(ref).replace(/\$/g, '').toUpperCase()] ?? '';

  assert.equal(ExcelFormula.evaluate('=SOM(C1:C3)', getCell).value, 1110);
  assert.equal(ExcelFormula.evaluate('=SUM(C1:C3)', getCell).value, 1110);
  assert.equal(ExcelFormula.evaluate('=ALS(G2>=5,5;"Voldoende";"Onvoldoende")', getCell).value, 'Voldoende');
  assert.equal(ExcelFormula.evaluate('=AFRONDEN(2,345;2)', getCell).value, 2.35);
  assert.equal(ExcelFormula.evaluate('=VERT.ZOEKEN("P02";A1:C3;3;ONWAAR)', getCell).value, 320);
  assert.equal(ExcelFormula.evaluate('=X.ZOEKEN("P03";A1:A3;C1:C3)', getCell).value, 140);
  assert.equal(ExcelFormula.evaluate('=INDEX(C1:C3;VERGELIJKEN("P01";A1:A3;0))', getCell).value, 650);

  // All 5 structured error codes
  assert.equal(ExcelFormula.evaluate('=10/0', getCell).error, '#DEEL/0!');
  assert.equal(ExcelFormula.evaluate('=ONBEKEND(1;2)', getCell).error, '#NAAM?');
  assert.equal(ExcelFormula.evaluate('="tekst"*5', getCell).error, '#WAARDE!');
  assert.equal(ExcelFormula.evaluate('=VERT.ZOEKEN("P99";A1:C3;3;ONWAAR)', getCell).error, '#N/B');
  assert.equal(ExcelFormula.evaluate('=VERT.ZOEKEN("P01";A1:C3;9;ONWAAR)', getCell).error, '#VERW!');
  assert.equal(ExcelFormula.evaluate('=E1+1', getCell).error, '#VERW!');

  // Circular ref vs diamond DAG
  assert.equal(ExcelFormula.evaluate('=A1+1', getCell, new Set(['A1'])).error, '#VERW!');
  assert.equal(ExcelFormula.evaluate('=D2+D2', getCell, new Set(['A1'])).value, 20);

  // shiftReferences
  assert.equal(ExcelFormula.shiftReferences('=B2*$E$1', 3, 0), '=B5*$E$1');
  assert.equal(ExcelFormula.shiftReferences('=$A2*B$1', 2, 1), '=$A4*C$1');
  assert.equal(ExcelFormula.shiftReferences('=SOM($A$1:A2)', 2, 0), '=SOM($A$1:A4)');
});

test('WordEngine: state creation, non-autocomplete initial checks, and state mutation pass', () => {
  const cfg = {
    blocks: [
      { id: 'b1', text: 'Titel verslag', style: 'normal' },
      { id: 'b2', text: 'Hoofdstuk 1', style: 'normal' },
    ],
    checks: {
      c1: { type: 'blockStyle', blockId: 'b1', style: 'title' },
      c2: { type: 'blockStyle', blockId: 'b2', style: 'heading1' },
      c3: { type: 'references', hasToc: true },
    },
  };
  const st = WordEngine.createInitialState(cfg);
  assert.equal(WordEngine.evaluateMission(st, cfg).allPassed, false);
  st.blocks[0].style = 'title';
  st.blocks[1].style = 'heading1';
  st.hasToc = true;
  assert.equal(WordEngine.evaluateMission(st, cfg).allPassed, true);
});

test('ExcelEngine: rejects hardcoded number and accepts genuine NL/EN formula', () => {
  const cfg = {
    cells: { A1: { raw: 'Item' }, B1: { raw: 'Prijs' }, A2: { raw: 'Boek' }, B2: { raw: 25 }, A3: { raw: 'Pen' }, B3: { raw: 15 }, A4: { raw: 'Totaal' }, B4: { raw: '' } },
    checks: {
      c1: { type: 'cellFormula', cell: 'B4', requiredFunctions: ['SUM'], expectedValue: 40 },
    },
  };
  const st = ExcelEngine.createInitialState(cfg);
  assert.equal(ExcelEngine.evaluateMission(st, cfg).allPassed, false);
  // Hardcoded value must NOT pass
  st.cells.B4.raw = 40;
  assert.equal(ExcelEngine.evaluateMission(st, cfg).allPassed, false);
  // Genuine Dutch formula passes
  st.cells.B4.raw = '=SOM(B2:B3)';
  assert.equal(ExcelEngine.evaluateMission(st, cfg).allPassed, true);
});

test('PowerPointEngine: evaluates slide, master, and alt-text rules cleanly', () => {
  const cfg = {
    checks: {
      c1: { type: 'minSlides', count: 3 },
      c2: { type: 'masterConfig', theme: 'rocva', showSlideNumbers: true },
      c3: { type: 'objectAltText', objectType: 'image', minLength: 8 },
    },
  };
  const st = PowerPointEngine.createInitialState(cfg);
  assert.equal(PowerPointEngine.evaluateMission(st, cfg).allPassed, false);
  st.slides.push({ id: 's3', title: 'Slot', subtitle: '', layout: 'content', section: 'Slot', hidden: false, transition: 'fade', notes: '', objects: [] });
  st.master.theme = 'rocva';
  st.master.showSlideNumbers = true;
  st.slides[1].objects[0].altText = 'Foto van de ontvangstbalie';
  assert.equal(PowerPointEngine.evaluateMission(st, cfg).allPassed, true);
});

test('OutlookEngine: evaluates phishing reporting, rules, and calendar scheduling', () => {
  const cfg = {
    checks: {
      c1: { type: 'phishingReported', emailId: 'm2' },
      c2: { type: 'ruleCreated', contains: 'stage', targetFolder: 'Stage' },
      c3: { type: 'eventScheduled', titleIncludes: 'BPV', requireTeamsLink: true },
    },
  };
  const st = OutlookEngine.createInitialState(cfg);
  assert.equal(OutlookEngine.evaluateMission(st, cfg).allPassed, false);
  st.emails[1].phishingReported = true;
  st.rules.push({ condition: 'stage', targetFolder: 'Stage' });
  st.events.push({ id: 'ev2', title: 'BPV Voortgang', date: '2026-06-15', time: '11:00', room: 'Online', teamsLink: true, recurring: false });
  assert.equal(OutlookEngine.evaluateMission(st, cfg).allPassed, true);
});
