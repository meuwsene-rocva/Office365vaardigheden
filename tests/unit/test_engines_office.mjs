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

test('ExcelEngine: toggleCellRefAbsolute cycles B2 -> $B$2 -> B$2 -> $B2 -> B2', () => {
  const s1 = ExcelEngine.toggleCellRefAbsolute('=B2*C3', 2);
  assert.equal(s1.changed, true);
  assert.equal(s1.text, '=$B$2*C3');

  const s2 = ExcelEngine.toggleCellRefAbsolute(s1.text, s1.caretPos);
  assert.equal(s2.changed, true);
  assert.equal(s2.text, '=B$2*C3');

  const s3 = ExcelEngine.toggleCellRefAbsolute(s2.text, s2.caretPos);
  assert.equal(s3.changed, true);
  assert.equal(s3.text, '=$B2*C3');

  const s4 = ExcelEngine.toggleCellRefAbsolute(s3.text, s3.caretPos);
  assert.equal(s4.changed, true);
  assert.equal(s4.text, '=B2*C3');

  const none = ExcelEngine.toggleCellRefAbsolute('=SOM()', 3);
  assert.equal(none.changed, false);
  assert.equal(none.text, '=SOM()');
});

test('ExcelEngine: buildChartSvgMarkup renders distinct bar, line, and pie SVGs', () => {
  const items = [
    { label: 'Jan', val: 40 },
    { label: 'Feb', val: 60 },
  ];
  const barSvg = ExcelEngine.buildChartSvgMarkup({ type: 'bar', title: 'Omzet', altText: 'Staafgrafiek omzet' }, items);
  assert.match(barSvg, /data-chart-type="bar"/);
  assert.match(barSvg, /<rect /);
  assert.match(barSvg, /aria-label="Staafgrafiek omzet"/);

  const lineSvg = ExcelEngine.buildChartSvgMarkup({ type: 'line', title: 'Trend', altText: 'Lijngrafiek trend' }, items);
  assert.match(lineSvg, /data-chart-type="line"/);
  assert.match(lineSvg, /<polyline /);
  assert.match(lineSvg, /<circle /);

  const pieSvg = ExcelEngine.buildChartSvgMarkup({ type: 'pie', title: 'Verdeling', altText: 'Cirkelgrafiek' }, items);
  assert.match(pieSvg, /data-chart-type="pie"/);
  assert.match(pieSvg, /<path /);
  assert.match(pieSvg, /40%/);
  assert.match(pieSvg, /60%/);
});

test('OutlookEngine: checkAvgBccViolation catches multiple visible recipients across Aan and CC', () => {
  // 1 in Aan + 1 in CC without BCC -> AVG violation
  assert.equal(OutlookEngine.checkAvgBccViolation('a@klant.nl', 'b@klant.nl', ''), true);
  // 2 in CC without BCC -> AVG violation
  assert.equal(OutlookEngine.checkAvgBccViolation('', 'a@klant.nl; b@klant.nl', ''), true);
  // 2 in Aan without BCC -> AVG violation
  assert.equal(OutlookEngine.checkAvgBccViolation('a@klant.nl, b@klant.nl', '', ''), true);
  // 1 in Aan only -> OK
  assert.equal(OutlookEngine.checkAvgBccViolation('a@klant.nl', '', ''), false);
  // Multiple in BCC -> OK
  assert.equal(OutlookEngine.checkAvgBccViolation('eigen@rocva.nl', '', 'a@klant.nl; b@klant.nl'), false);
});

test('WordEngine & PowerPointEngine: preserve page/find-replace and slide subtitle/master-logo contracts', () => {
  const wCfg = {
    checks: {
      c1: { type: 'layout', pageNumbers: true, hasPageBreak: true },
      c2: { type: 'findReplace', minCount: 1 },
    },
  };
  const wSt = WordEngine.createInitialState(wCfg);
  assert.equal(WordEngine.evaluateMission(wSt, wCfg).allPassed, false);
  wSt.pageNumbers = true;
  wSt.hasPageBreak = true;
  wSt.findReplaceCount = 2;
  assert.equal(WordEngine.evaluateMission(wSt, wCfg).allPassed, true);

  const pCfg = {
    checks: {
      c1: { type: 'masterConfig', logoAdded: true },
    },
  };
  const pSt = PowerPointEngine.createInitialState(pCfg);
  assert.equal(typeof pSt.slides[0].subtitle, 'string');
  assert.equal(PowerPointEngine.evaluateMission(pSt, pCfg).allPassed, false);
  pSt.master.logoAdded = true;
  assert.equal(PowerPointEngine.evaluateMission(pSt, pCfg).allPassed, true);
});

function createOfficeMockContainer() {
  let rawHtml = '';
  let nodes = [];
  let lastFocused = null;

  function parseAttributes(attrStr) {
    const attrs = {};
    const rx = /([a-zA-Z0-9_-]+)(?:="([^"]*)")?/g;
    let m;
    while ((m = rx.exec(attrStr)) !== null) {
      attrs[m[1]] = m[2] !== undefined ? m[2] : '';
    }
    return attrs;
  }

  function makeNode(tag, attrs, innerText) {
    const listeners = {};
    const classSet = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
    const node = {
      tagName: tag.toUpperCase(),
      attrs,
      value: attrs.value !== undefined ? attrs.value : (innerText || ''),
      textContent: innerText || '',
      style: {},
      classList: {
        add(c) { classSet.add(c); },
        remove(c) { classSet.delete(c); },
        contains(c) { return classSet.has(c); },
        toggle(c, force) {
          const next = force !== undefined ? Boolean(force) : !classSet.has(c);
          if (next) classSet.add(c);
          else classSet.delete(c);
          return next;
        },
      },
      getAttribute(name) {
        return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
      },
      setAttribute(name, val) {
        attrs[name] = String(val);
      },
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      dispatchEvent(ev) {
        const list = listeners[ev.type] || [];
        const eventObj = Object.assign({
          target: node,
          defaultPrevented: false,
          preventDefault() { this.defaultPrevented = true; },
          stopPropagation() {},
        }, ev);
        list.forEach((fn) => fn.call(node, eventObj));
      },
      click() {
        node.dispatchEvent({ type: 'click' });
      },
      focus() {
        lastFocused = node;
      },
      select() {},
      setSelectionRange() {},
      getBoundingClientRect() {
        return { left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 };
      },
    };
    return node;
  }

  function rebuildNodes(html) {
    nodes = [];
    const tagRx = /<([a-zA-Z0-9]+)([^>]*)>/g;
    let m;
    while ((m = tagRx.exec(html)) !== null) {
      const tag = m[1].toLowerCase();
      if (tag === 'svg' || tag === 'path' || tag === 'rect' || tag === 'circle' || tag === 'text' || tag === 'br') {
        continue;
      }
      nodes.push(makeNode(tag, parseAttributes(m[2] || ''), ''));
    }
  }

  function matchesSelector(node, sel) {
    const trimmed = sel.trim();
    if (trimmed.startsWith('.')) return node.classList.contains(trimmed.slice(1));
    const attrParts = [...trimmed.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)];
    if (attrParts.length > 0) {
      return attrParts.every(([, key, val]) => {
        const got = node.getAttribute(key);
        if (got === null) return false;
        return val === undefined ? true : got === val;
      });
    }
    return false;
  }

  return {
    isConnected: true,
    get innerHTML() { return rawHtml; },
    set innerHTML(val) {
      rawHtml = String(val || '');
      rebuildNodes(rawHtml);
    },
    get lastFocused() { return lastFocused; },
    querySelectorAll(sel) { return nodes.filter((n) => matchesSelector(n, sel)); },
    querySelector(sel) { return nodes.find((n) => matchesSelector(n, sel)) || null; },
    contains(el) { return nodes.includes(el); },
  };
}

test('PowerPointEngine (OPT-4): Presenter View navigates slides via document keydown and cleans up listener on destroy', () => {
  const docListeners = {};
  const prevDoc = globalThis.document;
  globalThis.document = {
    addEventListener(type, fn) {
      docListeners[type] = docListeners[type] || [];
      docListeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      if (!docListeners[type]) return;
      docListeners[type] = docListeners[type].filter((f) => f !== fn);
    },
  };

  try {
    const container = createOfficeMockContainer();
    const ctrl = PowerPointEngine.mount(container, { config: {} }, {
      updateChecklist() {},
      showFeedback() {},
      recordError() {},
      completeMission() {},
    });

    // Open Diavoorstelling tab & click Presenter View
    const slideShowTab = container.querySelector('[data-ptab="presenteren"]');
    assert.ok(slideShowTab, 'Diavoorstelling tab should exist');
    slideShowTab.click();
    const presBtn = container.querySelector('[data-pact="presenter-view"]');
    assert.ok(presBtn, 'presenter-view button should exist');
    presBtn.click();

    assert.ok(container.innerHTML.includes('Dia 1 van 2'), 'Presenter View should start on Dia 1 van 2');
    assert.ok(container.lastFocused && container.lastFocused.classList.contains('ppt-presenter-overlay'), 'Presenter overlay should receive focus');

    const fireDocKey = (key) => {
      const ev = { type: 'keydown', key, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      (docListeners.keydown || []).slice().forEach((fn) => fn(ev));
      return ev;
    };

    fireDocKey('ArrowRight');
    assert.ok(container.innerHTML.includes('Dia 2 van 2'), 'ArrowRight via document should advance to Dia 2 van 2');
    fireDocKey('ArrowLeft');
    assert.ok(container.innerHTML.includes('Dia 1 van 2'), 'ArrowLeft via document should return to Dia 1 van 2');
    fireDocKey('Escape');
    assert.equal(container.querySelector('.ppt-presenter-overlay'), null, 'Escape via document should close Presenter View');

    ctrl.destroy();
    assert.equal((docListeners.keydown || []).length, 0, 'destroy() must remove document keydown listener');
  } finally {
    globalThis.document = prevDoc;
  }
});

test('OutlookEngine (OPT-4): Ctrl+E via document focuses mail-search after Inbox click and cleans up listener on destroy', () => {
  const docListeners = {};
  const prevDoc = globalThis.document;
  globalThis.document = {
    addEventListener(type, fn) {
      docListeners[type] = docListeners[type] || [];
      docListeners[type].push(fn);
    },
    removeEventListener(type, fn) {
      if (!docListeners[type]) return;
      docListeners[type] = docListeners[type].filter((f) => f !== fn);
    },
  };

  try {
    const container = createOfficeMockContainer();
    const ctrl = OutlookEngine.mount(container, { config: { initialView: 'mail' } }, {
      updateChecklist() {},
      showFeedback() {},
      recordError() {},
      completeMission() {},
    });

    // Simulate clicking Inbox pivot (triggers render(), dropping focus in browser)
    const focusedBtn = container.querySelector('[data-oact="inbox-pivot"][data-val="focused"]');
    assert.ok(focusedBtn, 'focused pivot button should exist');
    focusedBtn.click();

    // Press Ctrl+E at document level (target = BODY)
    const ev = {
      type: 'keydown',
      key: 'e',
      ctrlKey: true,
      altKey: false,
      target: { tagName: 'BODY' },
      defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; },
    };
    (docListeners.keydown || []).slice().forEach((fn) => fn(ev));

    assert.equal(ev.defaultPrevented, true, 'Ctrl+E should preventDefault');
    assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-oinput'), 'mail-search', 'Ctrl+E should focus mail-search');

    ctrl.destroy();
    assert.equal((docListeners.keydown || []).length, 0, 'destroy() must remove document keydown listener');
  } finally {
    globalThis.document = prevDoc;
  }
});

test('Core Office Engines (R-04): translate all internal enum keys to official Dutch M365 terms', () => {
  // Word
  assert.equal(WordEngine.formatWordLabel('style', 'heading1'), 'Kop 1');
  assert.equal(WordEngine.formatWordLabel('style', 'heading2'), 'Kop 2');
  assert.equal(WordEngine.formatWordLabel('style', 'normal'), 'Standaard');
  assert.equal(WordEngine.formatWordLabel('margins', 'narrow'), 'Smal');
  assert.equal(WordEngine.formatWordLabel('margins', 'wide'), 'Breed');
  assert.equal(WordEngine.formatWordLabel('orientation', 'portrait'), 'Staand');
  assert.equal(WordEngine.formatWordLabel('orientation', 'landscape'), 'Liggend');

  // Excel
  assert.equal(ExcelEngine.formatExcelLabel('format', 'currency'), 'Valuta');
  assert.equal(ExcelEngine.formatExcelLabel('format', 'percent'), 'Percentage');
  assert.equal(ExcelEngine.formatExcelLabel('format', 'number'), 'Getal');
  assert.equal(ExcelEngine.formatExcelLabel('format', 'date'), 'Datum');
  assert.equal(ExcelEngine.formatExcelLabel('agg', 'SUM'), 'Som');
  assert.equal(ExcelEngine.formatExcelLabel('agg', 'AVERAGE'), 'Gemiddelde');
  assert.equal(ExcelEngine.formatExcelLabel('agg', 'COUNT'), 'Aantal');

  // PowerPoint
  assert.equal(PowerPointEngine.formatPptLabel('theme', 'default'), 'Standaard');
  assert.equal(PowerPointEngine.formatPptLabel('transition', 'fade'), 'Vervagen');
  assert.equal(PowerPointEngine.formatPptLabel('transition', 'push'), 'Duwen');
  assert.equal(PowerPointEngine.formatPptLabel('transition', 'wipe'), 'Vegen');
  assert.equal(PowerPointEngine.formatPptLabel('layout', 'two-column'), 'Twee kolommen');
  assert.equal(PowerPointEngine.formatPptLabel('layout', 'title'), 'Titeldia');
  assert.equal(PowerPointEngine.formatPptLabel('layout', 'content'), 'Titel en inhoud');
  assert.equal(PowerPointEngine.formatPptLabel('animation', 'motion-path'), 'Animatiepad');

  // Outlook
  assert.equal(OutlookEngine.folderDisplayLabel('inbox'), 'Postvak IN');
  assert.equal(OutlookEngine.folderDisplayLabel('sent'), 'Verzonden items');
  assert.equal(OutlookEngine.formatOutlookLabel('calAccess', 'busy'), 'Alleen beschikbaarheid');
});

test('ExcelEngine (R-01, R-02, R-05, R-07, R-08): interactive Search, inline Share, dynamic AutoSum, Fluent SVGs, no .sim-winctl', () => {
  // Dynamic AutoSum range detection (column above & row left)
  const computed = {
    C2: { value: 10 },
    C3: { value: 20 },
    C4: { value: 30 },
    A6: { value: 5 },
    B6: { value: 7 },
  };
  assert.equal(ExcelEngine.detectAutoRange('C5', computed), 'C2:C4');
  assert.equal(ExcelEngine.detectAutoRange('D6', computed), 'A6:B6');
  assert.equal(ExcelEngine.detectAutoRange('F9', computed), null);

  const feedbackLog = [];
  const container = createOfficeMockContainer();
  const ctrl = ExcelEngine.mount(container, {
    config: {
      cells: {
        A1: { raw: 'Product' }, B1: { raw: 'Prijs' },
        A2: { raw: 'Laptop' }, B2: { raw: 800 },
        A3: { raw: 'Muis' }, B3: { raw: 25 },
      },
      checks: {
        c1: { type: 'chart', chartType: 'bar' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg) { feedbackLog.push(msg); },
    recordError() {},
    completeMission() {},
  });

  // No duplicate .sim-winctl and no Unicode emojis in ribbon
  assert.equal(container.innerHTML.includes('sim-winctl'), false);
  assert.equal(/[📊❄▦▤⬇⇅]/.test(container.innerHTML), false);

  // Subtle open-step route indicator on Invoegen tab for open chart check
  const invTab = container.querySelector('[data-xtab="invoegen"]');
  assert.ok(invTab, 'Invoegen tab should exist');
  assert.equal(invTab.getAttribute('data-has-open-step'), 'true');

  // Clicking inactive tab switches directly without opening topbar dropdown over toolbar
  invTab.click();
  assert.equal(container.querySelector('.ribbon-menu--topbar'), null);
  // Clicking already active tab toggles its topbar dropdown
  container.querySelector('[data-xtab="invoegen"]').click();
  assert.ok(container.querySelector('.ribbon-menu--topbar'));

  // Interactive Search finds "Muis" in A3
  container.querySelector('[data-xact="toggle-find"]').click();
  const findInp = container.querySelector('[data-xinput="find-query"]');
  assert.ok(findInp, 'Excel find input should open');
  findInp.value = 'Muis';
  findInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-xact="find-next"]').click();
  assert.equal(ctrl.getState().selectedCell, 'A3');
  assert.ok(feedbackLog.some((m) => m.includes('A3')));

  // Inline Share dialog opens and copies link with checkmark
  container.querySelector('[data-xact="share"]').click();
  assert.ok(container.innerHTML.includes('ROC van Amsterdam'));
  container.querySelector('[data-xact="share-copy"]').click();
  assert.ok(container.innerHTML.includes('✓ Koppeling gekopieerd'));

  ctrl.destroy();
});

test('PowerPointEngine (R-01, R-02, R-04, R-05): interactive Search, inline Share, Dutch UI labels, no .sim-winctl', () => {
  const feedbackLog = [];
  const container = createOfficeMockContainer();
  const ctrl = PowerPointEngine.mount(container, {
    config: {
      slides: [
        { id: 's1', title: 'Welkom', subtitle: 'ROCvA', layout: 'title', section: 'Start', transition: 'none', notes: '', objects: [] },
        { id: 's2', title: 'Stageplan', subtitle: '', layout: 'two-column', section: 'Inhoud', transition: 'fade', notes: 'Bespreek veiligheid', objects: [] },
      ],
      checks: {
        c1: { type: 'transitionApplied', allSlides: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg) { feedbackLog.push(msg); },
    recordError() {},
    completeMission() {},
  });

  // No duplicate .sim-winctl and Dutch labels instead of raw English keys
  assert.equal(container.innerHTML.includes('sim-winctl'), false);
  assert.ok(container.innerHTML.includes('Thema: Standaard'));
  assert.ok(container.innerHTML.includes('Vervagen'));
  assert.equal(container.innerHTML.includes('Thema: default'), false);

  // Subtle open-step route indicator on Overgangen tab
  const transTab = container.querySelector('[data-ptab="overgangen"]');
  assert.equal(transTab.getAttribute('data-has-open-step'), 'true');

  // Interactive Search jumps to slide 2 via notes match
  container.querySelector('[data-pact="toggle-find"]').click();
  const findInp = container.querySelector('[data-pinput="find-query"]');
  assert.ok(findInp, 'PowerPoint find input should open');
  findInp.value = 'veiligheid';
  findInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-pact="find-next"]').click();
  assert.equal(ctrl.getState().selectedSlideIndex, 1);
  assert.ok(feedbackLog.some((m) => m.includes('dia 2')));

  // Inline Share dialog opens and copies link
  container.querySelector('[data-pact="share-deck"]').click();
  assert.ok(container.innerHTML.includes('ROC van Amsterdam'));
  container.querySelector('[data-pact="share-copy"]').click();
  assert.ok(container.innerHTML.includes('✓ Koppeling gekopieerd'));

  ctrl.destroy();
});

test('OutlookEngine (R-01, R-04, R-06): B/I/U toggles rich formatting without injecting raw Markdown and no .sim-winctl', () => {
  const feedbackLog = [];
  const container = createOfficeMockContainer();
  const ctrl = OutlookEngine.mount(container, {
    config: { initialView: 'compose' },
  }, {
    updateChecklist() {},
    showFeedback(msg) { feedbackLog.push(msg); },
    recordError() {},
    completeMission() {},
  });

  assert.equal(container.innerHTML.includes('sim-winctl'), false);

  const bodyBefore = container.querySelector('[data-oinput="body"]');
  assert.ok(bodyBefore, 'textarea[data-oinput="body"] must remain present for E2E compatibility');
  bodyBefore.value = 'Geachte mevrouw De Vries,';
  bodyBefore.dispatchEvent({ type: 'input' });

  // Toggle Bold, Italic, Underline
  container.querySelector('[data-oact="fmt-body"][data-val="bold"]').click();
  container.querySelector('[data-oact="fmt-body"][data-val="italic"]').click();
  container.querySelector('[data-oact="fmt-body"][data-val="underline"]').click();

  // Body text must NOT contain raw Markdown markers
  const bodyAfter = ctrl.getState().compose.body;
  assert.equal(bodyAfter.includes('**'), false);
  assert.equal(bodyAfter.includes('*cursief*'), false);
  assert.equal(bodyAfter.includes('_onderstreept_'), false);

  // Active button state and visual classes must be applied
  assert.equal(container.querySelector('[data-oact="fmt-body"][data-val="bold"]').getAttribute('aria-pressed'), 'true');
  const bodyEl = container.querySelector('[data-oinput="body"]');
  assert.equal(bodyEl.classList.contains('is-bold'), true);
  assert.equal(bodyEl.classList.contains('is-italic'), true);
  assert.equal(bodyEl.classList.contains('is-underline'), true);
  assert.ok(container.innerHTML.includes('Vet · Cursief · Onderstreept'));

  ctrl.destroy();
});

test('ExcelEngine (R5-2): explainExcelError maps all 5 error codes and getExcelSyntaxHint provides Dutch syntax pills', () => {
  const errNaam = ExcelEngine.explainExcelError('#NAAM?', '=SOOM(B2:B4)', 'B5');
  assert.match(errNaam, /#NAAM\?/);
  assert.match(errNaam, /functienaam|aanhalingstekens/i);

  const errDiv = ExcelEngine.explainExcelError('#DEEL/0!', '=B2/C2', 'D2');
  assert.match(errDiv, /#DEEL\/0!/);
  assert.match(errDiv, /nul|lege cel/i);

  const errVal = ExcelEngine.explainExcelError('#WAARDE!', '="abc"*2', 'C2');
  assert.match(errVal, /#WAARDE!/);
  assert.match(errVal, /tekst/i);

  const errRef = ExcelEngine.explainExcelError('#VERW!', '=VERT.ZOEKEN("A";A1:B2;9;ONWAAR)', 'C2');
  assert.match(errRef, /#VERW!/);
  assert.match(errRef, /verwijzing|bereik|kolom/i);

  const errNb = ExcelEngine.explainExcelError('#N/B', '=VERT.ZOEKEN("X";A1:B2;2;ONWAAR)', 'C2');
  assert.match(errNb, /#N\/B/);
  assert.match(errNb, /zoekwaarde|niet gevonden/i);

  // Distinct explanations for all 5 error codes
  assert.equal(new Set([errNaam, errDiv, errVal, errRef, errNb]).size, 5);

  // Live Dutch syntax hints (NL & EN equivalents)
  assert.match(ExcelEngine.getExcelSyntaxHint('=SOM('), /SOM\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=SUM(B2:'), /SOM\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=ALS(C2>5;'), /ALS\(logische_test/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=VLOOKUP("P01";'), /VERT\.ZOEKEN\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=X.ZOEKEN('), /X\.ZOEKEN\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=AANTAL.ALS('), /AANTAL\.ALS\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=SOM.ALS('), /SOM\.ALS\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=INDEX('), /INDEX\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=GEMIDDELDE('), /GEMIDDELDE\(/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=ALS(SOM(B2:B4)>10;'), /ALS\(logische_test/);
  assert.match(ExcelEngine.getExcelSyntaxHint('=ALS(SOM(B2:B4'), /SOM\(/);
  assert.equal(ExcelEngine.getExcelSyntaxHint('=ALS(SOM(B2:B4)>10;"Ja";"Nee")'), '');
  assert.equal(ExcelEngine.getExcelSyntaxHint('gewone tekst'), '');
});

test('ExcelEngine (R5-2): Auto-Fill Down warns on missing $ and live syntax hint pill updates on formula input', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const ctrl = ExcelEngine.mount(container, {
    config: {
      selectedCell: 'C2',
      cells: {
        A1: { raw: 'Product' }, B1: { raw: 'Bedrag' }, C1: { raw: 'Met BTW' }, E1: { raw: 1.21 },
        A2: { raw: 'Pen' }, B2: { raw: 10 }, C2: { raw: '=B2*E1' },
        A3: { raw: 'Boek' }, B3: { raw: 20 }, C3: { raw: '' },
      },
      checks: {
        c1: { type: 'cellFormula', cell: 'C2', requireAbsoluteRef: true, expectedValue: 12.1 },
        c2: { type: 'cellFormula', cell: 'C3', requireAbsoluteRef: true, expectedValue: 24.2 },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Auto-Fill Down from C2 (=B2*E1 without $) must warn instead of reporting success
  const fillBtn = container.querySelector('[data-xfill-handle="true"]');
  assert.ok(fillBtn, 'fill handle should exist on active cell');
  fillBtn.click();
  assert.ok(errors.some((e) => e.includes('$') && e.includes('F4')), 'Missing $ on Auto-Fill Down should record diagnostic F4/$ warning');
  assert.equal(feedbacks.some((f) => f.type === 'success'), false, 'Missing $ Auto-Fill Down must not emit success');

  // Typing =ALS( in formula bar reveals [data-role="excel-syntax-hint"]
  const fInput = container.querySelector('[data-xinput="formula"]');
  const hintPill = container.querySelector('[data-role="excel-syntax-hint"]');
  const hintText = container.querySelector('[data-role="excel-syntax-hint-text"]');
  assert.ok(fInput && hintPill && hintText, 'Formula input and syntax hint pill should exist');
  fInput.value = '=ALS(B2>5;';
  fInput.dispatchEvent({ type: 'input' });
  assert.equal(hintPill.style.display, 'flex');
  assert.match(hintText.textContent, /ALS\(logische_test/);

  ctrl.destroy();
});

test('OutlookEngine (R5-2): reply-all warning on mode:reply, requireBcc AVG guard, and Ctrl+B in compose textarea', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const ctrl = OutlookEngine.mount(container, {
    config: {
      initialView: 'mail',
      checks: {
        c1: { type: 'emailReplied', emailId: 'm1', mode: 'reply' },
        c2: { type: 'sentEmail', requireBcc: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Click Allen beantwoorden when check expects single reply
  const replyAllBtn = container.querySelector('[data-oact="reply"][data-val="reply-all"]');
  assert.ok(replyAllBtn, 'reply-all button should exist');
  replyAllBtn.click();
  assert.ok(errors.some((e) => /Allen beantwoorden/i.test(e) && /reply-all|lekken/i.test(e)), 'reply-all must trigger diagnostic error when mode:reply is expected');

  // Switch to compose and test Ctrl+B inside textarea
  const composeNav = container.querySelector('[data-oview="compose"]');
  assert.ok(composeNav, 'compose nav button should exist');
  composeNav.click();
  const rootApp = container.querySelector('.sim-app');
  const bodyEl = container.querySelector('[data-oinput="body"]');
  assert.ok(rootApp && bodyEl, 'rootApp and compose body textarea should exist');

  let ctrlBPrevented = false;
  rootApp.dispatchEvent({
    type: 'keydown',
    key: 'b',
    ctrlKey: true,
    altKey: false,
    target: bodyEl,
    preventDefault() { ctrlBPrevented = true; },
  });
  assert.equal(ctrlBPrevented, true, 'Ctrl+B in compose textarea should preventDefault');
  assert.equal(container.querySelector('[data-oinput="body"]').classList.contains('is-bold'), true, 'Ctrl+B should toggle bold on compose body');

  // AVG BCC guard fires via requireBcc: true even without enforceBccForExternal
  const toEl = container.querySelector('[data-oinput="to"]');
  const subjEl = container.querySelector('[data-oinput="subject"]');
  toEl.value = 'klant1@extern.nl; klant2@extern.nl';
  toEl.dispatchEvent({ type: 'input' });
  subjEl.value = 'Uitnodiging';
  subjEl.dispatchEvent({ type: 'input' });
  container.querySelector('[data-oact="send-mail"]').click();
  assert.ok(errors.some((e) => /AVG-waarschuwing/i.test(e) && /BCC/.test(e)), 'requireBcc check must trigger AVG BCC guard');

  ctrl.destroy();
});

test('WordEngine (R5-2): direct formatting vs Heading Styles info tip and PDF alt-text warning', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const ctrl = WordEngine.mount(container, {
    config: {
      blocks: [
        { id: 'b1', text: 'Inleiding', style: 'normal' },
      ],
      images: [
        { id: 'img1', caption: 'Figuur 1', altText: '', wrap: 'inline' },
      ],
      checks: {
        c1: { type: 'blockStyle', blockId: 'b1', style: 'heading1' },
        c2: { type: 'imageAltText', minLength: 8 },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Toggling Bold on normal block expecting heading1 shows info tip (not an error)
  const boldBtn = container.querySelector('[data-wact="toggle"][data-prop="bold"]');
  assert.ok(boldBtn, 'Bold button should exist');
  boldBtn.click();
  assert.equal(errors.length, 0, 'Direct formatting tip must NOT penalize via recordError');
  assert.ok(feedbacks.some((f) => f.type === 'info' && /Kop 1/i.test(f.msg) && /Inhoudsopgave/i.test(f.msg)), 'Bold on heading1 block should show Kopstijlen info tip');

  // Exporting PDF via Bestand menu with missing image alt-text triggers accessibility warning
  container.querySelector('[data-wdrop="top-file"]').click();
  const pdfBtn = container.querySelector('[data-wact="export-pdf"]');
  assert.ok(pdfBtn, 'export-pdf button should exist');
  pdfBtn.click();
  assert.ok(errors.some((e) => /Toegankelijkheidswaarschuwing/i.test(e) && /alt-tekst/i.test(e)), 'export-pdf must warn when image altText is missing');

  ctrl.destroy();
});

test('PowerPointEngine (R5-2): non-silent align/animate on empty slide and accurate a11y copy', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const ctrl = PowerPointEngine.mount(container, {
    config: {
      slides: [
        { id: 's1', title: '', subtitle: '', layout: 'content', section: 'Start', transition: 'none', notes: '', objects: [] },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Clicking align-obj on slide with no objects gives guidance instead of silent return
  container.querySelector('[data-ptab="invoegen"]').click();
  container.querySelector('[data-pdrop="arrange"]').click();
  const alignBtn = container.querySelector('[data-pact="align-obj"]');
  assert.ok(alignBtn, 'align-obj button should exist');
  alignBtn.click();
  assert.ok(feedbacks.some((f) => /Selecteer of voeg eerst een object/i.test(f.msg)), 'align-obj with no object must show guidance');

  // Clicking animate on slide with no objects gives guidance instead of silent return
  container.querySelector('[data-ptab="animaties"]').click();
  container.querySelector('[data-pdrop="anim"]').click();
  const animBtn = container.querySelector('[data-pact="animate"]');
  assert.ok(animBtn, 'animate button should exist');
  animBtn.click();
  assert.ok(feedbacks.some((f) => /animatie/i.test(f.msg) && /object/i.test(f.msg)), 'animate with no object must show guidance');

  // Clear slide title so ONLY title is missing, then verify check-a11y reports missing title (not missing alt-text)
  const titleInp = container.querySelector('[data-pinput="slide-title"]');
  assert.ok(titleInp, 'slide-title input should exist');
  titleInp.value = '';
  titleInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-ptab="presenteren"]').click();
  const a11yBtn = container.querySelector('[data-pact="check-a11y"]');
  assert.ok(a11yBtn, 'check-a11y button should exist');
  a11yBtn.click();
  assert.ok(errors.some((e) => /diatitel/i.test(e) && !/afbeelding zonder/i.test(e)), 'check-a11y should report missing slide title accurately');

  ctrl.destroy();
});

test('WordEngine (R6-1): minResolvedComments review rule and Opmaak kopiëren button label', () => {
  const cfg = {
    blocks: [{ id: 'b1', text: 'Inleiding stageverslag', style: 'normal' }],
    comments: [{ id: 'cm1', blockId: 'b1', author: 'Collega', text: 'Check spelling', resolved: false }],
    checks: {
      c1: { type: 'review', minComments: 2 },
      c2: { type: 'review', minResolvedComments: 1 },
    },
  };
  const st = WordEngine.createInitialState(cfg);
  assert.equal(WordEngine.evaluateMission(st, cfg).allPassed, false);

  // Resolve existing comment AND add a new unresolved comment (like n3-word-w4-m2)
  st.comments[0].resolved = true;
  st.comments.push({ id: 'cm2', blockId: 'b1', author: 'Student', text: 'Nieuwe opmerking', resolved: false });
  assert.equal(WordEngine.evaluateMission(st, cfg).allPassed, true, 'minResolvedComments: 1 must pass even with a new unresolved comment');

  // Verify Start tab renders "Opmaak kopiëren" button
  const container = createOfficeMockContainer();
  const ctrl = WordEngine.mount(container, { config: cfg }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });
  const painterBtn = container.querySelector('[data-wact="painter"]');
  assert.ok(painterBtn, 'painter button should exist on Start tab');
  assert.match(container.innerHTML, /data-wact="painter"[^>]*>.*?Opmaak kopiëren<\/button>/, 'Button label must be Opmaak kopiëren');
  ctrl.destroy();
});

test('ExcelEngine (R6-1): Gegevens split into Gegevensvalidatie & Wat-als-analyse and Start Bold toggle', () => {
  const container = createOfficeMockContainer();
  const ctrl = ExcelEngine.mount(container, {
    config: {
      cells: { A1: { raw: 'Product' }, B1: { raw: 'Prijs' }, A2: { raw: 'Pen' }, B2: { raw: 5 } },
    },
  }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });

  // Start -> Lettertype has Bold (B) button that toggles bold on active cell
  const activeRef = ctrl.getState().selectedCell;
  const boldBtn = container.querySelector('[data-xact="toggle-bold"]');
  assert.ok(boldBtn, 'Bold (B) button should exist in Start -> Lettertype');
  assert.equal(boldBtn.getAttribute('aria-pressed'), 'false');
  boldBtn.click();
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'true');
  assert.equal(container.querySelector('[data-cell-ref="' + activeRef + '"]').classList.contains('excel-cell-btn--bold'), true, 'Active cell should get bold class');

  // Switch to Gegevens tab and verify Gegevensvalidatie + Wat-als-analyse -> Doelzoeken
  container.querySelector('[data-xtab="gegevens"]').click();
  const valBtn = container.querySelector('[data-xact="data-validation"]');
  assert.ok(valBtn, 'Gegevensvalidatie button should exist on Gegevens tab');
  assert.match(container.innerHTML, /data-xact="data-validation"[^>]*>Gegevensvalidatie<\/button>/);

  const whatIfDrop = container.querySelector('[data-xdrop="whatif"]');
  assert.ok(whatIfDrop, 'Wat-als-analyse dropdown should exist on Gegevens tab');
  assert.match(container.innerHTML, /data-xdrop="whatif"[^>]*>.*?Wat-als-analyse/);
  whatIfDrop.click();
  const goalSeekItem = container.querySelector('[data-xact="goal-seek"]');
  assert.ok(goalSeekItem, 'Doelzoeken item should exist inside Wat-als-analyse menu');
  assert.match(container.innerHTML, /data-xact="goal-seek"[^>]*>.*?Doelzoeken/);

  ctrl.destroy();
});

test('PowerPointEngine (R6-1): clean Title Slide, Start Schikken, Controleren tab, and Ctrl+G/Shift+G/K/D shortcuts', () => {
  const container = createOfficeMockContainer();
  const ctrl = PowerPointEngine.mount(container, {
    config: {
      slides: [
        {
          id: 's1',
          title: 'Stagepresentatie',
          subtitle: '',
          layout: 'title',
          section: 'Start',
          transition: 'none',
          notes: '',
          objects: [
            { id: 'o1', type: 'text', label: 'Ondertitel', content: 'MBO Niveau 2', altText: '' },
            { id: 'o2', type: 'image', label: 'Afbeelding', content: 'Logo', altText: '' },
          ],
        },
      ],
    },
  }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });

  // Title Slide with Ondertitel object must NOT render duplicate subtitle input
  assert.equal(container.querySelector('[data-pinput="slide-subtitle"]'), null, 'No duplicate subtitle input when Ondertitel object exists');

  // Plain textbox must NOT show "Geen alt-tekst", whereas image object MUST show "Geen alt-tekst"
  const o1Idx = container.innerHTML.indexOf('data-obj-id="o1"');
  const o2Idx = container.innerHTML.indexOf('data-obj-id="o2"');
  assert.ok(o1Idx !== -1 && o2Idx > o1Idx, 'Both objects must render');
  const o1Html = container.innerHTML.slice(o1Idx, o2Idx);
  const o2Html = container.innerHTML.slice(o2Idx, o2Idx + 900);
  assert.ok(!/Geen alt-tekst/.test(o1Html), 'Plain textbox must not show Geen alt-tekst warning');
  assert.ok(/Geen alt-tekst/.test(o2Html), 'Image object without altText must still show Geen alt-tekst');

  // Schikken exists on Start tab
  assert.ok(container.querySelector('[data-pdrop="start-arrange"]'), 'Schikken dropdown must exist on Start tab');

  // Controleren tab exists with Toegankelijkheid controleren
  const revTab = container.querySelector('[data-ptab="controleren"]');
  assert.ok(revTab, 'Controleren tab must exist');
  revTab.click();
  const a11yBtn = container.querySelector('[data-pact="check-a11y"]');
  assert.ok(a11yBtn && /Toegankelijkheid controleren/.test(container.innerHTML), 'Toegankelijkheid controleren must exist on Controleren tab');

  // Shortcuts: Ctrl+G (group), Ctrl+Shift+G (ungroup), Ctrl+K (hyperlink/zoom), Ctrl+D (duplicate object)
  const root = container.querySelector('[data-ppt-root="true"]');
  root.dispatchEvent({ type: 'keydown', key: 'g', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
  assert.equal(ctrl.getState().slides[0].objects.every((o) => o.grouped), true, 'Ctrl+G must group slide objects');

  container.querySelector('[data-ppt-root="true"]').dispatchEvent({ type: 'keydown', key: 'g', ctrlKey: true, shiftKey: true, altKey: false, target: root, preventDefault() {} });
  assert.equal(ctrl.getState().slides[0].objects.every((o) => !o.grouped), true, 'Ctrl+Shift+G must ungroup slide objects');

  container.querySelector('[data-ppt-root="true"]').dispatchEvent({ type: 'keydown', key: 'k', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
  assert.equal(ctrl.getState().slides[0].hasZoom, true, 'Ctrl+K must add hyperlink/zoom to current slide');

  const countBeforeD = ctrl.getState().slides[0].objects.length;
  container.querySelector('[data-ppt-root="true"]').dispatchEvent({ type: 'keydown', key: 'd', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
  assert.equal(ctrl.getState().slides[0].objects.length, countBeforeD + 1, 'Ctrl+D with selected object must duplicate the object');
  assert.equal(ctrl.getState().slides.length, 1, 'Ctrl+D with selected object must not duplicate the whole slide');

  // When no object is selected (slide with 0 objects), Ctrl+D duplicates the slide
  const emptyContainer = createOfficeMockContainer();
  const emptyCtrl = PowerPointEngine.mount(emptyContainer, {
    config: { slides: [{ id: 's1', title: 'Leeg', layout: 'content', objects: [] }] },
  }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });
  const emptyRoot = emptyContainer.querySelector('[data-ppt-root="true"]');
  emptyRoot.dispatchEvent({ type: 'keydown', key: 'd', ctrlKey: true, shiftKey: false, altKey: false, target: emptyRoot, preventDefault() {} });
  assert.equal(emptyCtrl.getState().slides.length, 2, 'Ctrl+D with no selected object must duplicate the slide');

  ctrl.destroy();
  emptyCtrl.destroy();
});

test('OutlookEngine (R6-1): Ctrl+1/2/3 view switching and Insert follow-up flag toggle', () => {
  const container = createOfficeMockContainer();
  const ctrl = OutlookEngine.mount(container, {
    config: {
      emails: [
        { id: 'e1', from: 'docent@rocva.nl', subject: 'Stagebezoek', body: 'Planning volgende week.', folder: 'Inbox', flagged: false },
      ],
    },
  }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });

  // Insert toggles follow-up flag on selected email
  const root1 = container.querySelector('[data-outlook-root="true"]');
  root1.dispatchEvent({ type: 'keydown', key: 'Insert', ctrlKey: false, metaKey: false, altKey: false, target: root1, preventDefault() {} });
  assert.equal(ctrl.getState().emails[0].flagged, true, 'Insert must toggle follow-up flag ON');

  const root2 = container.querySelector('[data-outlook-root="true"]');
  root2.dispatchEvent({ type: 'keydown', key: 'Insert', ctrlKey: false, metaKey: false, altKey: false, target: root2, preventDefault() {} });
  assert.equal(ctrl.getState().emails[0].flagged, false, 'Second Insert must toggle follow-up flag OFF');

  // Ctrl+2 -> calendar, Ctrl+3 -> contacts, Ctrl+1 -> mail
  const root3 = container.querySelector('[data-outlook-root="true"]');
  root3.dispatchEvent({ type: 'keydown', key: '2', ctrlKey: true, altKey: false, target: root3, preventDefault() {} });
  assert.equal(ctrl.getState().activeView, 'calendar', 'Ctrl+2 must switch to calendar');

  const root4 = container.querySelector('[data-outlook-root="true"]');
  root4.dispatchEvent({ type: 'keydown', key: '3', ctrlKey: true, altKey: false, target: root4, preventDefault() {} });
  assert.equal(ctrl.getState().activeView, 'contacts', 'Ctrl+3 must switch to contacts');

  const root5 = container.querySelector('[data-outlook-root="true"]');
  root5.dispatchEvent({ type: 'keydown', key: '1', ctrlKey: true, altKey: false, target: root5, preventDefault() {} });
  assert.equal(ctrl.getState().activeView, 'mail', 'Ctrl+1 must switch back to mail');

  ctrl.destroy();
});

test('ExcelEngine (R6-Iter2): chained formulas evaluate accurately (n2-excel-w5-m1, n3-excel-w3-m3) while circular refs still return #VERW!', () => {
  // 1. n2-excel-w5-m1 (Praktijkproef): D2:D4 =B2*C2..B4*C4, D5 =SOM(D2:D4) -> 220, format: currency
  const n2Excel = require('../../js/data/n2-excel.js');
  const m1 = n2Excel[4].missions[0];
  assert.equal(m1.id, 'n2-excel-w5-m1');
  const s1 = ExcelEngine.createInitialState(m1.config);
  s1.cells.D2.raw = '=B2*C2';
  s1.cells.D3.raw = '=B3*C3';
  s1.cells.D4.raw = '=B4*C4';
  s1.cells.D5.raw = '=SOM(D2:D4)';
  s1.cells.D5.format = 'currency';
  const r1 = ExcelEngine.evaluateMission(s1, m1.config);
  assert.equal(r1.computed.D2.value, 80);
  assert.equal(r1.computed.D3.value, 60);
  assert.equal(r1.computed.D4.value, 80);
  assert.equal(r1.computed.D5.error, null);
  assert.equal(r1.computed.D5.value, 220);
  assert.equal(r1.allPassed, true, 'n2-excel-w5-m1 must pass with chained SOM(D2:D4)');

  // 2. n3-excel-w3-m3: C2 =LINKS(A2;3), D2 =TEKST.SAMENV(C2;"-";B2) -> "Log-2026"
  const n3Excel = require('../../js/data/n3-excel.js');
  const m2 = n3Excel[2].missions[2];
  assert.equal(m2.id, 'n3-excel-w3-m3');
  const s2 = ExcelEngine.createInitialState(m2.config);
  s2.cells.C2 = { raw: '=LINKS(A2;3)', format: 'general' };
  s2.cells.D2 = { raw: '=TEKST.SAMENV(C2;"-";B2)', format: 'general' };
  const r2 = ExcelEngine.evaluateMission(s2, m2.config);
  assert.equal(r2.computed.C2.value, 'Log');
  assert.equal(r2.computed.D2.error, null);
  assert.equal(r2.computed.D2.value, 'Log-2026');
  assert.equal(r2.allPassed, true, 'n3-excel-w3-m3 must pass with chained TEKST.SAMENV');

  // 3. True circular references must still return #VERW!
  const s3 = ExcelEngine.createInitialState({ rows: 2, cols: 3 });
  s3.cells.A1 = { raw: '=B1', format: 'general' };
  s3.cells.B1 = { raw: '=A1', format: 'general' };
  s3.cells.C1 = { raw: '=C1+1', format: 'general' };
  const comp3 = ExcelEngine.computeSheet(s3);
  assert.equal(comp3.A1.error, '#VERW!', 'Mutual circular ref A1->B1->A1 must return #VERW!');
  assert.equal(comp3.B1.error, '#VERW!', 'Mutual circular ref B1->A1->B1 must return #VERW!');
  assert.equal(comp3.C1.error, '#VERW!', 'Self-reference C1->C1 must return #VERW!');
});

test('ExcelEngine (R6-Iter2): Ctrl+B shortcut toggles bold on active cell with undo/redo and respects inField guard', () => {
  const container = createOfficeMockContainer();
  const ctrl = ExcelEngine.mount(container, {
    config: {
      cells: { A1: { raw: 'Product' }, B1: { raw: 'Prijs' }, A2: { raw: 'Pen' }, B2: { raw: 5 } },
    },
  }, {
    updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {},
  });

  const activeRef = ctrl.getState().selectedCell;
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'false');

  // Ctrl+B toggles bold ON
  let prevented = false;
  const root1 = container.querySelector('[data-excel-root="true"]');
  root1.dispatchEvent({
    type: 'keydown', key: 'b', ctrlKey: true, shiftKey: false, altKey: false,
    target: root1, preventDefault() { prevented = true; },
  });
  assert.equal(prevented, true, 'Ctrl+B outside input field must preventDefault');
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'true');
  assert.equal(container.querySelector('[data-cell-ref="' + activeRef + '"]').classList.contains('excel-cell-btn--bold'), true);

  // Ctrl+Z undoes bold
  const root2 = container.querySelector('[data-excel-root="true"]');
  root2.dispatchEvent({
    type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false, altKey: false,
    target: root2, preventDefault() {},
  });
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'false');
  assert.equal(container.querySelector('[data-cell-ref="' + activeRef + '"]').classList.contains('excel-cell-btn--bold'), false);

  // Ctrl+Y redoes bold
  const root3 = container.querySelector('[data-excel-root="true"]');
  root3.dispatchEvent({
    type: 'keydown', key: 'y', ctrlKey: true, shiftKey: false, altKey: false,
    target: root3, preventDefault() {},
  });
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'true');

  // Ctrl+B toggles bold OFF
  const root4 = container.querySelector('[data-excel-root="true"]');
  root4.dispatchEvent({
    type: 'keydown', key: 'b', ctrlKey: true, shiftKey: false, altKey: false,
    target: root4, preventDefault() {},
  });
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'false');

  // Ctrl+B inside an INPUT field must NOT toggle bold
  let inFieldPrevented = false;
  const root5 = container.querySelector('[data-excel-root="true"]');
  root5.dispatchEvent({
    type: 'keydown', key: 'b', ctrlKey: true, shiftKey: false, altKey: false,
    target: { tagName: 'INPUT' }, preventDefault() { inFieldPrevented = true; },
  });
  assert.equal(inFieldPrevented, false, 'Ctrl+B inside INPUT field must not be intercepted');
  assert.equal(container.querySelector('[data-xact="toggle-bold"]').getAttribute('aria-pressed'), 'false');

  ctrl.destroy();
});







test('PowerPointEngine (R7-2): Theme Gallery, highcontrast light logo, thumbnail themes, Tekstvak, textAnyOf, dynamic alt-text, undoable objFmt, and animations', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const cfg = {
    slides: [
      {
        id: 's1',
        title: 'Introductie',
        subtitle: '',
        layout: 'content',
        section: 'Start',
        transition: 'fade',
        notes: 'Welkom heten',
        objects: [
          { id: 'o1', type: 'text', label: 'Kernpunten', content: 'Punt A', altText: '' },
          { id: 'o2', type: 'image', label: 'Werkplekfoto', content: 'Foto', altText: '' },
        ],
      },
      {
        id: 's2',
        title: 'Werkproces',
        subtitle: '',
        layout: 'content',
        section: 'Inhoud',
        transition: 'none',
        notes: '',
        objects: [
          { id: 'o3', type: 'smartart', label: 'Proces', content: 'Inkoop → Opslag → Verkoop', altText: '' },
          { id: 'o4', type: 'table', label: 'Cijfers', content: 'Kwartaal | Omzet\nQ1 | 1200', altText: '' },
        ],
      },
    ],
    checks: {
      c1: { type: 'slideTitleIncludes', slideIndex: 0, textAnyOf: ['stage', 'lunch'] },
      c2: { type: 'objectAltText', objectType: 'image', minLength: 12 },
    },
  };
  const ctrl = PowerPointEngine.mount(container, { config: cfg }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // 1. slideTitleIncludes textAnyOf supports either 'stage' or 'lunch'
  const stTitle = PowerPointEngine.createInitialState(cfg);
  assert.equal(PowerPointEngine.evaluateMission(stTitle, cfg).statusMap.c1, false);
  stTitle.slides[0].title = 'Gezamenlijke Lunch met team';
  assert.equal(PowerPointEngine.evaluateMission(stTitle, cfg).statusMap.c1, true, 'textAnyOf must match lunch');
  stTitle.slides[0].title = 'Mijn Stage bij Westpoort';
  assert.equal(PowerPointEngine.evaluateMission(stTitle, cfg).statusMap.c1, true, 'textAnyOf must match stage');

  // 2. Theme labels + Theme Gallery cards work and cascade to thumbnails + highcontrast uses dark-ink (light variant) logo
  assert.equal(PowerPointEngine.formatPptLabel('theme', 'highcontrast'), 'Hoog Contrast (WCAG)');
  assert.equal(PowerPointEngine.formatPptLabel('theme', 'corporate'), 'Zakelijk');
  container.querySelector('[data-ptab="diamodel"]').click();
  const darkSwatch = container.querySelector('[data-pact="set-theme"][data-val="dark"]');
  assert.ok(darkSwatch, 'Dark theme swatch must exist with data-pact="set-theme"');
  darkSwatch.click();
  assert.equal(ctrl.getState().master.theme, 'dark');
  assert.match(container.innerHTML, /ppt-thumb__preview--dark/, 'Thumbnail strip must receive dark theme class');

  const hcSwatch = container.querySelector('[data-pact="set-theme"][data-val="highcontrast"]');
  assert.ok(hcSwatch, 'Highcontrast theme swatch must exist');
  hcSwatch.click();
  assert.equal(ctrl.getState().master.theme, 'highcontrast');
  assert.match(container.innerHTML, /ppt-thumb__preview--highcontrast/, 'Thumbnail strip must receive highcontrast theme class');
  assert.ok(!/Thema: highcontrast/.test(container.innerHTML), 'Must not print raw English theme key');

  // 3. Filmstrip renders section headers when multiple sections exist
  assert.ok(container.querySelectorAll('.ppt-section-header').length >= 2, 'Filmstrip must render section headers');

  // 4. Tekstvak insertion must NOT output "undefined"
  container.querySelector('[data-ptab="invoegen"]').click();
  const addTextBtn = container.querySelector('[data-pact="add-obj"][data-val="text"]');
  assert.ok(addTextBtn, 'Tekstvak button must exist');
  addTextBtn.click();
  assert.ok(feedbacks.some((f) => /Tekstvak toegevoegd/i.test(f.msg)), 'Tekstvak feedback must name Tekstvak');
  assert.equal(feedbacks.some((f) => /undefined/i.test(f.msg)), false, 'Must never output undefined on add-obj');

  // 5. Object formatting (B/I/U) stored in state and undoable via Undo
  container.querySelector('[data-ptab="start"]').click();
  const boldObjBtn = container.querySelector('[data-pact="obj-fmt"][data-val="bold"]');
  assert.ok(boldObjBtn, 'Object Bold button must exist');
  boldObjBtn.click();
  const addedObjId = ctrl.getState().selectedObjectId;
  const addedObj = ctrl.getState().slides[0].objects.find((o) => o.id === addedObjId);
  assert.equal(addedObj.bold, true, 'Object bold must be stored on state object');
  container.querySelector('[data-pact="qat-undo"]').click();
  const afterUndo = ctrl.getState().slides[0].objects.find((o) => o.id === addedObjId);
  assert.equal(afterUndo.bold, false, 'Undo must revert object bold formatting');

  // 6. Dynamic alt-text threshold (12 chars from cfg.checks) rejects 8-char alt-text
  const imgObjEl = container.querySelector('[data-obj-id="o2"]');
  assert.ok(imgObjEl, 'Image object should exist');
  imgObjEl.click();
  const altInp = container.querySelector('[data-pinput="obj-alt"]');
  altInp.value = 'Korte 8c';
  container.querySelector('[data-pact="save-obj"]').click();
  assert.ok(errors.some((e) => /12 tekens/.test(e)), 'save-obj must enforce dynamic mission minLength of 12');

  // 7. Rich SmartArt pills & mini-table render on slide 2 + animation order badge
  container.querySelector('[data-slide-idx="1"]').click();
  assert.match(container.innerHTML, /ppt-smartart-pills/, 'SmartArt object must render stepped pills');
  assert.match(container.innerHTML, /ppt-mini-table/, 'Table object must render mini-table');
  container.querySelector('[data-ptab="animaties"]').click();
  container.querySelector('[data-pact="animate"][data-val="fly-in"]').click();
  assert.ok(container.querySelector('.ppt-anim-badge'), 'Animated object must show numbered order badge');
  container.querySelector('[data-pact="preview-effect"][data-val="animation"]').click();
  assert.ok(feedbacks.some((f) => /Voorbeeld van animatie/i.test(f.msg)), 'Preview button must play animation preview feedback');

  ctrl.destroy();
});

test('OutlookEngine (R7-2): sentMail AVG-BCC & openTabs, editor calAccess, defaultAttachment, draft coaching, calendar slots, categories, neutral chips, and phishing link inspector', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const cfg = {
    defaultAttachment: 'Stageplan_Westpoort.pdf',
    emails: [
      { id: 'm1', from: 'docent@rocva.nl', subject: 'Planning week 3', body: 'Zie bijlage voor het rooster.', attachment: 'Rooster.pdf', folder: 'Inbox', isPhishing: false },
      { id: 'm2', from: 'beveiliging@fake-bank.invalid', subject: 'Direct inloggen', body: 'Bevestig account via fake-bank.invalid/login', attachment: 'Factuur.exe', phishingLink: 'fake-bank.invalid/login', folder: 'Inbox', isPhishing: true },
    ],
    events: [
      { id: 'ev1', title: 'Ochtendoverleg', date: '2026-07-02', time: '09:00', room: 'Lokaal B2.04', teamsLink: false, recurring: false },
    ],
    checks: {
      c1: { type: 'sentMail', toIncludes: 'docent@rocva.nl', requireBcc: true, requireAttachment: true },
      c2: { type: 'signatureConfigured', minLength: 8 },
    },
  };
  const st0 = OutlookEngine.createInitialState(cfg);
  const openTabs = OutlookEngine.getOpenTabsForMission(st0, cfg);
  assert.equal(openTabs.start, true, 'getOpenTabsForMission must activate start tab for sentMail and signatureConfigured');
  assert.equal(OutlookEngine.formatOutlookLabel('calAccess', 'editor'), 'Bewerker (gedeeld)');

  const ctrl = OutlookEngine.mount(container, { config: cfg }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // 1. Neutral attachment chip (no sim-btn--danger spoiling phishing) + multi-category picker
  assert.ok(container.querySelector('.outlook-att-chip'), 'Reading pane attachment must use neutral .outlook-att-chip');
  assert.ok(!/data-oact="open-att"[^>]*sim-btn--danger|sim-btn--danger[^>]*data-oact="open-att"/.test(container.innerHTML), 'Attachment chip must not use sim-btn--danger');
  const projCatBtn = container.querySelector('[data-oact="category"][data-val="Project"]');
  assert.ok(projCatBtn, 'Multi-category picker must include Project');
  projCatBtn.click();
  assert.equal(ctrl.getState().emails[0].category, 'Project');

  // 2. Escalating legitimate email in a phishing mission must trigger recordError
  container.querySelector('[data-oact="escalate"]').click();
  assert.ok(errors.some((e) => /legitieme zakelijke e-mail/i.test(e)), 'Escalating legitimate mail must warn via recordError');
  assert.equal(ctrl.getState().escalatedIncidents.length, 0);

  // 3. Clicking phishing link inspector on phishing mail records error with actual URL
  container.querySelector('[data-email-id="m2"]').click();
  const phishLinkBtn = container.querySelector('[data-oact="inspect-link"]');
  assert.ok(phishLinkBtn, 'Phishing email must render safe inspectable link button');
  phishLinkBtn.click();
  assert.ok(errors.some((e) => /fake-bank\.invalid\/login/.test(e)), 'Clicking phishing link must record error with destination URL');

  // 4. Case-insensitive Inbox matching in add-rule
  container.querySelector('[data-oview="rules"]').click();
  const condInp = container.querySelector('[data-oinput="rule-cond"]');
  const foldSel = container.querySelector('[data-oinput="rule-folder"]');
  condInp.value = 'Planning';
  foldSel.value = 'Stage';
  container.querySelector('[data-oact="add-rule"]').click();
  assert.equal(ctrl.getState().emails[0].folder, 'Stage', 'add-rule must match Inbox case-insensitively');

  // 5. Compose respects defaultAttachment, sentMail AVG-BCC guard, and missing-item coaching + draft retention
  container.querySelector('[data-oview="compose"]').click();
  assert.match(container.innerHTML, /Stageplan_Westpoort\.pdf/, 'Compose attach button must show cfg.defaultAttachment');
  const toEl = container.querySelector('[data-oinput="to"]');
  const subjEl = container.querySelector('[data-oinput="subject"]');
  const bodyEl = container.querySelector('[data-oinput="body"]');
  toEl.value = 'klant1@extern.nl; klant2@extern.nl';
  toEl.dispatchEvent({ type: 'input' });
  subjEl.value = 'Update';
  subjEl.dispatchEvent({ type: 'input' });
  bodyEl.value = 'Beste collega, hierbij een update.';
  bodyEl.dispatchEvent({ type: 'input' });
  container.querySelector('[data-oact="send-mail"]').click();
  assert.ok(errors.some((e) => /AVG-waarschuwing/i.test(e) && /BCC/.test(e)), 'sentMail with requireBcc must trigger AVG BCC guard');

  // Send single-recipient email missing attachment & BCC -> diagnostic coaching (info) & draft preserved
  toEl.value = 'docent@rocva.nl';
  toEl.dispatchEvent({ type: 'input' });
  feedbacks.length = 0;
  container.querySelector('[data-oact="send-mail"]').click();
  assert.ok(feedbacks.some((f) => f.type === 'info' && /mist nog/i.test(f.msg) && /bijlage/i.test(f.msg)), 'Incomplete sentMail must coach specifically what is missing');
  assert.equal(ctrl.getState().compose.subject, 'Update', 'Compose draft must remain preserved for immediate correction');

  // 6. Calendar interactive clickable slots (08:00-17:00), dynamic Dutch date, and typed title preservation
  container.querySelector('[data-oview="calendar"]').click();
  assert.match(container.innerHTML, /Donderdag 2 juli 2026/, 'Calendar header must derive Dutch date from events');
  assert.ok(container.querySelector('[data-oact="pick-slot"][data-val="16:00"]'), 'Calendar timeline must include 16:00 slot');
  const evTitle = container.querySelector('[data-oinput="ev-title"]');
  evTitle.value = 'BPV Evaluatie';
  evTitle.dispatchEvent({ type: 'input' });
  container.querySelector('[data-oact="pick-slot"][data-val="11:00"]').click();
  assert.equal(container.querySelector('[data-oinput="ev-time"]').value, '11:00', 'Clicking free slot must set ev-time');
  assert.equal(container.querySelector('[data-oinput="ev-title"]').value, 'BPV Evaluatie', 'Clicking free slot must preserve typed event title');

  ctrl.destroy();
});

test('WordEngine (R7-2): live styleSet CSS & labels, File Documentcontrole, inspector PDF guard, minLength:0 wrap check, revisionStatuses, TOC, contextual Mail Merge, and F7 spelling', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();
  const cfg = {
    blocks: [
      { id: 'b1', text: 'Aanvraag  servicecontract voor «Bedrijf»', style: 'heading1' },
      { id: 'b2', text: '1.1 Voorwaarden voor de de afdeling met TMP-01', style: 'heading2' },
    ],
    images: [
      { id: 'img1', caption: 'Schema', altText: '', wrap: 'inline' },
    ],
    revisions: [
      { id: 'rev1', author: 'Docent', text: 'Correctie 1', status: 'pending' },
      { id: 'rev2', author: 'Collega', text: 'Onjuiste wijziging', status: 'pending' },
    ],
    inspectorIssues: [
      { id: 'ins1', label: 'Persoonsgegevens in auteurseigenschappen', fixed: false },
    ],
    mailMerge: {
      recipients: [
        { name: 'B. Jansen', company: 'TechService West', startDate: '1 oktober 2026' },
      ],
      fieldsInserted: ['Voornaam', 'Bedrijf'],
      merged: true,
    },
    hasToc: true,
    checks: {
      c1: { type: 'imageAltText', imageId: 'img1', minLength: 0, wrap: 'square' },
      c2: { type: 'review', allRevisionsHandled: true, revisionStatuses: { rev1: 'accepted', rev2: 'rejected' } },
      c3: { type: 'inspector', allFixed: true },
    },
  };

  // 1. formatWordLabel styleSet 'rocva' + minLength: 0 wrap-only check + revisionStatuses contract
  assert.equal(WordEngine.formatWordLabel('styleSet', 'rocva'), 'ROCvA Huisstijl');
  const st = WordEngine.createInitialState(cfg);
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.c1, false);
  st.images[0].wrap = 'square';
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.c1, true, 'minLength: 0 must allow wrap-only check to pass without altText');

  // Rejecting BOTH revisions must FAIL revisionStatuses { rev1: accepted, rev2: rejected }
  st.revisions[0].status = 'rejected';
  st.revisions[1].status = 'rejected';
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.c2, false, 'Rejecting both revisions must fail revisionStatuses');
  st.revisions[0].status = 'accepted';
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.c2, true, 'Exact revisionStatuses match must pass');

  // 2. Mount & verify live styleSet class, multi-line TOC, contextual Mail Merge, File Documentcontrole, inspector PDF guard, and F7 spellcheck
  const ctrl = WordEngine.mount(container, { config: cfg }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Contextual Mail Merge renders custom recipient & document block (not hardcoded stageplaats)
  assert.match(container.innerHTML, /TechService West/, 'Mail Merge preview must use custom recipient company');
  assert.ok(!/hartelijk dank voor de stageplaats/i.test(container.innerHTML), 'Mail Merge preview must not hardcode stageplaats copy');

  // Authentic multi-line TOC renders heading1 + indented heading2 + refresh button
  assert.ok(container.querySelector('.word-toc-box'), 'TOC must render .word-toc-box');
  assert.ok(container.querySelector('.word-toc-row--heading1'), 'TOC must render Kop 1 row');
  assert.ok(container.querySelector('.word-toc-row--heading2'), 'TOC must render indented Kop 2 row');
  assert.ok(container.querySelector('[data-wact="refresh-toc"]'), 'TOC must include Inhoudsopgave bijwerken button');

  // StyleSet adds live page class word-page--styleset-rocva
  container.querySelector('[data-wtab="ontwerpen"]').click();
  container.querySelector('[data-wdrop="styleset"]').click();
  container.querySelector('[data-wact="styleset"][data-val="rocva"]').click();
  assert.match(container.innerHTML, /word-page--styleset-rocva/, 'Page must receive word-page--styleset-rocva class');
  assert.match(container.innerHTML, /Stijlset: ROCvA Huisstijl/, 'Ribbon must display formatted styleSet label');

  // File menu contains Documentcontrole + export-pdf enforces inspector rule
  container.querySelector('[data-wdrop="top-file"]').click();
  assert.ok(container.querySelector('[data-wact="focus-inspector"]'), 'Bestand menu must expose Documentcontrole item');
  container.querySelector('[data-wact="export-pdf"]').click();
  assert.ok(errors.some((e) => /Toegankelijkheidswaarschuwing/i.test(e)), 'export-pdf must trigger accessibility warning for inspector rule when image altText is missing');

  // Share dialog icons do not emit class="15"
  container.querySelector('[data-wshare="true"]').click();
  assert.ok(!/class="15"/.test(container.innerHTML), 'Share dialog SVG icons must not emit class="15"');

  // F7 / Spelling check detects double space, repeated word, and TMP-01
  feedbacks.length = 0;
  const root = container.querySelector('[data-word-root="true"]');
  root.dispatchEvent({ type: 'keydown', key: 'F7', ctrlKey: false, metaKey: false, altKey: false, target: root, preventDefault() {} });
  assert.ok(feedbacks.some((f) => /dubbele spatie/i.test(f.msg) && /herhaald woord/i.test(f.msg)), 'F7 spell check must detect real spelling/spacing issues');

  // Track Changes adds .word-block--tracked-edit when editing with trackChangesEnabled
  container.querySelector('[data-wtab="controleren"]').click();
  container.querySelector('[data-wact="toggle-track"]').click();
  container.querySelector('[data-wtab="start"]').click();
  container.querySelector('[data-wact="toggle"][data-prop="italic"]').click();
  assert.match(container.innerHTML, /word-block--tracked-edit/, 'Editing block with Track Changes on must add .word-block--tracked-edit');

  ctrl.destroy();
});

test('ExcelEngine (R7-2): full formatting Undo/Redo, Ctrl+I/U, all 35 syntax hints, formula coaching, PivotTable field chooser, all-col filter, CondFmt totals skip, Goal Seek validation, and unclosed-paren guard', () => {
  const errors = [];
  const feedbacks = [];
  const container = createOfficeMockContainer();

  // 1. All 35 canonical NL & EN functions (+ ALS.FOUT/IFERROR) exist in getExcelSyntaxHint
  const all35Pairs = [
    ['SOM', 'SUM'], ['GEMIDDELDE', 'AVERAGE'], ['ALS', 'IF'], ['AANTAL', 'COUNT'],
    ['AANTALARG', 'COUNTA'], ['AANTAL.LEEG', 'COUNTBLANK'], ['AANTAL.ALS', 'COUNTIF'],
    ['AANTAL.ALS.VOORWAARDEN', 'COUNTIFS'], ['SOM.ALS', 'SUMIF'], ['SOM.ALS.VOORWAARDEN', 'SUMIFS'],
    ['GEMIDDELDE.ALS', 'AVERAGEIF'], ['ALS.VOORWAARDEN', 'IFS'], ['EN', 'AND'], ['OF', 'OR'],
    ['NIET', 'NOT'], ['VERT.ZOEKEN', 'VLOOKUP'], ['X.ZOEKEN', 'XLOOKUP'], ['INDEX', 'INDEX'],
    ['VERGELIJKEN', 'MATCH'], ['LINKS', 'LEFT'], ['RECHTS', 'RIGHT'], ['DEEL', 'MID'],
    ['HOOFDLETTERS', 'UPPER'], ['KLEINE.LETTERS', 'LOWER'], ['LENGTE', 'LEN'],
    ['TEKST.SAMENV', 'CONCAT'], ['TEKST.COMBINEREN', 'TEXTJOIN'], ['UNIEK', 'UNIQUE'],
    ['SORTEREN', 'SORT'], ['FILTER', 'FILTER'], ['VANDAAG', 'TODAY'], ['AFRONDEN', 'ROUND'],
    ['BET', 'PMT'], ['MIN', 'MIN'], ['MAX', 'MAX'], ['ALS.FOUT', 'IFERROR'],
  ];
  for (const [nl, en] of all35Pairs) {
    assert.ok(ExcelEngine.getExcelSyntaxHint('=' + nl + '(').length > 5, 'Syntax hint missing for NL ' + nl);
    assert.ok(ExcelEngine.getExcelSyntaxHint('=' + en + '(').length > 5, 'Syntax hint missing for EN ' + en);
  }

  // 2. goalSeek rule validates optional targetCell & targetValue (tolerance 0.5)
  const gsCfg = {
    cells: {
      A1: { raw: 'Post', header: true }, B1: { raw: 'Bedrag', header: true },
      A2: { raw: 'Uren' }, B2: { raw: 60 },
      A3: { raw: 'Materiaal' }, B3: { raw: 110 },
      A4: { raw: 'Overig' }, B4: { raw: 60 },
      A5: { raw: 'Totaal', header: true }, B5: { raw: '=SOM(B2:B4)' },
    },
    goalSeekConfig: { targetCell: 'B5', targetValue: 250, changingCell: 'B2' },
    checks: {
      c1: { type: 'goalSeek', targetCell: 'B5', targetValue: 250 },
    },
  };
  const gsSt = ExcelEngine.createInitialState(gsCfg);
  gsSt.goalSeek = { targetCell: 'B5', targetValue: 999, changingCell: 'B2', solved: true };
  assert.equal(ExcelEngine.evaluateMission(gsSt, gsCfg).statusMap.c1, false, 'goalSeek must fail if B5 does not equal targetValue 250');
  gsSt.cells.B2.raw = 80;
  gsSt.goalSeek = { targetCell: 'B5', targetValue: 250, changingCell: 'B2', solved: true };
  assert.equal(ExcelEngine.evaluateMission(gsSt, gsCfg).statusMap.c1, true, 'goalSeek must pass once B5 computes 250');

  // 3. Mount rich 4-column worksheet for interactive UI checks
  const uiCfg = {
    rows: 5,
    cols: 4,
    selectedCell: 'B2',
    cells: {
      A1: { raw: 'Regio', header: true }, B1: { raw: 'Afdeling', header: true }, C1: { raw: 'Omzet', header: true }, D1: { raw: 'Status', header: true },
      A2: { raw: 'West' }, B2: { raw: 'Logistiek' }, C2: { raw: 120 }, D2: { raw: 'Goedgekeurd' },
      A3: { raw: 'Noord' }, B3: { raw: 'Retail' }, C3: { raw: 40 }, D3: { raw: 'Open' },
      A4: { raw: 'West' }, B4: { raw: 'Retail' }, C4: { raw: 80 }, D4: { raw: 'Open' },
      A5: { raw: 'Totaal', header: true }, B5: { raw: '' }, C5: { raw: '=SOM(C2:C4)' }, D5: { raw: '' },
    },
    defaultCondThreshold: 100,
    goalSeekConfig: { targetCell: 'C5', targetValue: 300, changingCell: 'C2' },
    checks: {
      c1: { type: 'cellFormula', cell: 'C5', requiredFunctions: ['SUM'], expectedValue: 240 },
    },
  };
  const ctrl = ExcelEngine.mount(container, { config: uiCfg }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Ctrl+I & Ctrl+U toggle italic/underline with Undo/Redo + !inField guard
  const root1 = container.querySelector('[data-excel-root="true"]');
  root1.dispatchEvent({ type: 'keydown', key: 'i', ctrlKey: true, shiftKey: false, altKey: false, target: root1, preventDefault() {} });
  assert.equal(container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--italic'), true, 'Ctrl+I must apply italic');
  const root2 = container.querySelector('[data-excel-root="true"]');
  root2.dispatchEvent({ type: 'keydown', key: 'u', ctrlKey: true, shiftKey: false, altKey: false, target: root2, preventDefault() {} });
  assert.equal(container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--underline'), true, 'Ctrl+U must apply underline');

  // Ctrl+Z undoes underline, second Ctrl+Z undoes italic; Ctrl+Y redoes italic
  const root3 = container.querySelector('[data-excel-root="true"]');
  root3.dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false, altKey: false, target: root3, preventDefault() {} });
  assert.equal(container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--underline'), false, 'Ctrl+Z must undo underline');
  const root4 = container.querySelector('[data-excel-root="true"]');
  root4.dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false, altKey: false, target: root4, preventDefault() {} });
  assert.equal(container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--italic'), false, 'Second Ctrl+Z must undo italic');
  const root5 = container.querySelector('[data-excel-root="true"]');
  root5.dispatchEvent({ type: 'keydown', key: 'y', ctrlKey: true, shiftKey: false, altKey: false, target: root5, preventDefault() {} });
  assert.equal(container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--italic'), true, 'Ctrl+Y must redo italic');

  // Ctrl+I inside INPUT must be ignored
  let inFieldPrevented = false;
  const root6 = container.querySelector('[data-excel-root="true"]');
  root6.dispatchEvent({ type: 'keydown', key: 'i', ctrlKey: true, shiftKey: false, altKey: false, target: { tagName: 'INPUT' }, preventDefault() { inFieldPrevented = true; } });
  assert.equal(inFieldPrevented, false, 'Ctrl+I inside INPUT must respect !inField guard');

  // Targeted formula-result coaching in commitCellValue (wrong range =SOM(C2:C3) -> info coaching, 0 errors)
  container.querySelector('[data-cell-ref="C5"]').click();
  const fInp = container.querySelector('[data-xinput="formula"]');
  errors.length = 0;
  feedbacks.length = 0;
  fInp.value = '=SOM(C2:C3)';
  container.querySelector('[data-xact="commit-formula"]').click();
  assert.equal(errors.length, 0, 'Formula-result coaching must NOT penalize via recordError');
  assert.ok(feedbacks.some((f) => f.type === 'info' && /160/.test(f.msg) && /celbereik/i.test(f.msg)), 'Formula-result coaching must explain computed value vs range');

  // Active-arg syntax hint tracking + unclosed-paren click guard (Shift+click builds range =SOM(C2:C4 without committing)
  const fInp2 = container.querySelector('[data-xinput="formula"]');
  fInp2.value = '=ALS(C2>50;"Hoog";';
  fInp2.dispatchEvent({ type: 'input' });
  assert.equal(container.querySelector('[data-role="excel-syntax-hint"]').getAttribute('data-active-arg'), '2', 'Active parameter index must be 2 after two semicolons');

  fInp2.value = '=SOM(C2';
  fInp2.dispatchEvent({ type: 'input' });
  errors.length = 0;
  const c4Btn = container.querySelector('[data-cell-ref="C4"]');
  c4Btn.dispatchEvent({ type: 'click', shiftKey: true });
  assert.equal(errors.length, 0, 'Clicking C4 with unclosed paren must NOT commit broken formula');
  assert.equal(container.querySelector('[data-xinput="formula"]').value, '=SOM(C2:C4', 'Shift+clicking C4 with =SOM(C2 must extend range to =SOM(C2:C4');
  // Cancel draft before next steps
  container.querySelector('[data-xact="cancel-formula"]').click();

  // Conditional Formatting skips Totals row (C5) and supports live threshold adjustment
  container.querySelector('[data-xdrop="condfmt"]').click();
  container.querySelector('[data-xact="cond-fmt"]').click();
  assert.equal(container.querySelector('[data-cell-ref="C2"]').classList.contains('is-cond-pass'), true, 'Data cell C2 (120 >= 100) must get is-cond-pass');
  assert.equal(container.querySelector('[data-cell-ref="C5"]').classList.contains('is-cond-pass'), false, 'Totals row C5 must be excluded from Conditional Formatting');
  assert.equal(container.querySelector('[data-cell-ref="C5"]').classList.contains('is-cond-warn'), false, 'Totals row C5 must not get is-cond-warn');
  const thrInp = container.querySelector('[data-xinput="cond-threshold"]');
  thrInp.value = '150';
  container.querySelector('[data-xact="apply-cond-threshold"]').click();
  assert.equal(container.querySelector('[data-cell-ref="C2"]').classList.contains('is-cond-warn'), true, 'Updating threshold to 150 must re-evaluate C2 (120) as is-cond-warn');

  // All-column Filter matches Column D ("Goedgekeurd") + AutoFilter chevrons + status bar count
  container.querySelector('[data-xtab="gegevens"]').click();
  const filterInp = container.querySelector('[data-xinput="filter-val"]');
  filterInp.value = 'Goedgekeurd';
  container.querySelector('[data-xact="apply-filter"]').click();
  assert.ok(container.querySelector('[data-cell-ref="A2"]'), 'Row 2 matching column D must remain visible');
  assert.equal(container.querySelector('[data-cell-ref="A3"]'), null, 'Row 3 not matching filter must be hidden');
  assert.match(container.innerHTML, /excel-autofilter-caret/, 'Row 1 headers must show AutoFilter chevrons');
  assert.match(container.innerHTML, /1 van 3 rijen zichtbaar/, 'Status bar must show visible vs total filtered rows');

  // Goal Seek dialog leaves target value blank, rejects empty submit, and solves entered value
  container.querySelector('[data-xdrop="whatif"]').click();
  container.querySelector('[data-xact="goal-seek"]').click();
  assert.equal(container.querySelector('[data-xinput="gs-target-val"]').value, '', 'Goal Seek Op waarde must not pre-fill the answer');
  errors.length = 0;
  container.querySelector('[data-xact="run-goal-seek"]').click();
  assert.ok(errors.some((e) => /Op waarde/i.test(e)), 'Submitting empty Goal Seek value must record error');
  // Restore C5 formula to =SOM(C2:C4) and run Goal Seek to 300
  ctrl.getState(); // ensure readable
  container.querySelector('[data-xinput="gs-target-val"]').value = '300';
  container.querySelector('[data-xact="run-goal-seek"]').click();
  assert.equal(ctrl.getState().goalSeek.solved, true, 'Goal Seek must solve valid entered target value');

  // Interactive PivotTable Draaitabelvelden field chooser switches rowField, valueField, and agg
  container.querySelector('[data-xtab="invoegen"]').click();
  container.querySelector('[data-xdrop="pivot"]').click();
  container.querySelector('[data-xact="pivot"][data-val="SUM"]').click();
  const rowSel = container.querySelector('[data-xinput="pivot-row"]');
  const aggSel = container.querySelector('[data-xinput="pivot-agg"]');
  assert.ok(rowSel && aggSel, 'PivotTable must render Draaitabelvelden selects');
  rowSel.value = 'B';
  rowSel.dispatchEvent({ type: 'change' });
  assert.equal(ctrl.getState().pivot.rowField, 'B', 'Changing Rijen select must update pivot.rowField');
  aggSel.value = 'AVERAGE';
  aggSel.dispatchEvent({ type: 'change' });
  assert.equal(ctrl.getState().pivot.agg, 'AVERAGE', 'Changing Berekening select must update pivot.agg');
  assert.match(container.innerHTML, /Eindtotaal/, 'PivotTable must render Eindtotaal row');

  ctrl.destroy();
});

function createOfficeMockContainerR8() {
  const base = createOfficeMockContainer();
  const enhanced = new WeakSet();
  function enhanceNode(node) {
    if (!node || enhanced.has(node)) return node;
    enhanced.add(node);
    if (node.disabled === undefined) {
      node.disabled = Object.prototype.hasOwnProperty.call(node.attrs || {}, 'disabled');
    }
    node.setSelectionRange = function setSelectionRange(start, end) {
      node.selectionStart = start;
      node.selectionEnd = end;
    };
    return node;
  }
  return {
    get isConnected() { return base.isConnected; },
    set isConnected(val) { base.isConnected = val; },
    get innerHTML() { return base.innerHTML; },
    set innerHTML(val) { base.innerHTML = val; },
    get lastFocused() { return base.lastFocused; },
    querySelectorAll(sel) { return base.querySelectorAll(sel).map(enhanceNode); },
    querySelector(sel) { return enhanceNode(base.querySelector(sel)); },
    contains(el) { return base.contains(el); },
  };
}

test('ExcelFormula (R8-2): parenStack Dutch decimals, 2D FILTER/SORT, blank comparisons, Dutch/ISO dates, <> wildcards, INDEX(0), and scientific shiftReferences', () => {
  const sheet = {
    A2: 'ORD-1', B2: 200, C2: 'Oost',
    A3: 'ORD-2', B3: 520, C3: 'West',
    A4: 'ORD-3', B4: 450, C4: 'Noord',
    A5: 'ORD-4', B5: 150, C5: 'Zuid',
    D2: '',
    E2: 'Stagebezoek', E3: 'Stageverslag', E4: 'Rooster',
  };
  const getter = (ref) => sheet[ref] ?? '';

  // Dutch decimal commas inside grouping parens and 1-arg functions while preserving EN SUM(1,5)
  assert.equal(ExcelFormula.evaluate('=(1,21*B2)', getter).value, 242);
  assert.equal(ExcelFormula.evaluate('=(B2*1,21)+10', getter).value, 252);
  assert.equal(ExcelFormula.evaluate('=ABS(-12,5)', getter).value, 12.5);
  assert.equal(ExcelFormula.evaluate('=WORTEL(2,25)', getter).value, 1.5);
  assert.equal(ExcelFormula.evaluate('=SUM(1,5)', getter).value, 6);

  // 2D row-preserving FILTER and 2D SORT(range, sort_index, order)
  const filt2d = ExcelFormula.evaluate('=FILTER(A2:C5; B2:B5>=400)', getter);
  assert.equal(filt2d.error, null);
  assert.deepEqual(filt2d.value, [['ORD-2', 520, 'West'], ['ORD-3', 450, 'Noord']]);

  const sort2d = ExcelFormula.evaluate('=SORTEREN(A2:C5; 2; -1)', getter);
  assert.equal(sort2d.error, null);
  assert.deepEqual(sort2d.value.map((r) => r[0]), ['ORD-2', 'ORD-3', 'ORD-1', 'ORD-4']);

  const nestedSortFilter = ExcelFormula.evaluate('=SORTEREN(FILTER(A2:C5; B2:B5>=400); 2; 1)', getter);
  assert.equal(nestedSortFilter.error, null);
  assert.deepEqual(nestedSortFilter.value.map((r) => r[0]), ['ORD-3', 'ORD-2']);

  // Excel-authentic blank comparisons against numbers
  assert.equal(ExcelFormula.evaluate('=ALS(D2>=-10; "OK"; "NO")', getter).value, 'OK');
  assert.equal(ExcelFormula.evaluate('=D2=0', getter).value, true);

  // Timezone-safe ISO & Dutch DD-MM-YYYY date parsing + #WAARDE! on invalid dates
  assert.equal(ExcelFormula.evaluate('=JAAR("2026-01-01")', getter).value, 2026);
  assert.equal(ExcelFormula.evaluate('=MAAND("2026-01-01")', getter).value, 1);
  assert.equal(ExcelFormula.evaluate('=DAG("2026-01-01")', getter).value, 1);
  assert.equal(ExcelFormula.evaluate('=DAG("15-06-2026")', getter).value, 15);
  assert.equal(ExcelFormula.evaluate('=MAAND("5-3-2026")', getter).value, 3);
  assert.equal(ExcelFormula.evaluate('=JAAR("15-06-2026")', getter).value, 2026);
  assert.equal(ExcelFormula.evaluate('=DAG("geen datum")', getter).error, '#WAARDE!');
  assert.equal(ExcelFormula.evaluate('=DAG("31-02-2026")', getter).error, '#WAARDE!');

  // Wildcards after = / <> in COUNTIF / AANTAL.ALS
  assert.equal(ExcelFormula.evaluate('=AANTAL.ALS(E2:E4; "<>*Stage*")', getter).value, 1);
  assert.equal(ExcelFormula.evaluate('=AANTAL.ALS(E2:E4; "=*Stage*")', getter).value, 2);

  // INDEX(mat, 0, col) & INDEX(mat, row, 0) whole-vector slices
  assert.equal(ExcelFormula.evaluate('=SOM(INDEX(A2:C5; 0; 2))', getter).value, 1320);
  assert.deepEqual(ExcelFormula.evaluate('=INDEX(A2:C5; 2; 0)', getter).value, ['ORD-2', 520, 'West']);

  // Scientific notation preserved by shiftReferences
  assert.equal(ExcelFormula.shiftReferences('=A1*1E2', 1, 0), '=A2*1E2');
  assert.equal(ExcelFormula.shiftReferences('=A1*1.5e-2+E2', 1, 0), '=A2*1.5e-2+E3');
});

test('OutlookEngine (R8-2): syncSelectedEmail, isExisting events, hour-overlap conflict, macro att, case-insensitive folders, search caret, toggle-sig guard, and compose persistence', () => {
  const container = createOfficeMockContainerR8();
  const errors = [];
  const feedbacks = [];

  const mission = {
    config: {
      emails: [
        { id: 'm1', folder: 'inbox', from: 'collega@rocva.nl', subject: 'Planning week 3', body: 'Stuur je verslag.', attachment: 'Macro_factuur.xlsm', isPhishing: false },
        { id: 'm2', folder: 'inbox', from: 'evil@fake.ru', subject: 'Spoed', body: 'Klik', attachment: 'Factuur.docm', isPhishing: true },
      ],
      events: [
        { id: 'ev1', title: 'Weekstart', date: '2026-06-15', time: '09:00', room: 'Lokaal B2.04', teamsLink: false, recurring: false },
        { id: 'ev2', title: 'Bestaande afspraak', date: '2026-06-15', time: '14:00', room: 'Vergaderruimte IJ', teamsLink: true, recurring: false },
      ],
      checks: {
        cSig: { type: 'signatureConfigured', minLength: 10 },
        cEv: { type: 'eventScheduled', requireRoom: true },
        cMail: { type: 'sentMail', requireAttachment: true },
      },
    },
  };

  const ctrl = OutlookEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Initial ev2 must NOT pre-satisfy eventScheduled (isExisting: true on all initial events)
  assert.equal(ctrl.evaluate().statusMap.cEv, false, 'Pre-existing ev2 must not satisfy eventScheduled');
  assert.match(container.innerHTML, /\+ Nieuwe e-mail \(of Ctrl\+N in desktop-Outlook\)/, 'Statusbar must show browser-safe Ctrl+N copy');

  // Macro attachment (.xlsm) blocked even on non-phishing message
  errors.length = 0;
  container.querySelector('[data-oact="open-att"]').click();
  assert.ok(errors.some((e) => /macro/i.test(e) && /\.xlsm/i.test(e)), 'Macro attachment .xlsm must trigger Dutch macro warning');

  // syncSelectedEmail after report-phishing advances selection to remaining visible Inbox email
  container.querySelector('[data-email-id="m2"]').click();
  assert.equal(ctrl.getState().selectedEmailId, 'm2');
  container.querySelector('[data-oact="report-phishing"]').click();
  assert.equal(ctrl.getState().selectedEmailId, 'm1', 'Reporting phishing must advance selectedEmailId to visible Inbox email m1');

  // Case-insensitive add-folder deduplication
  const newFolderInp = container.querySelector('[data-oinput="new-folder"]');
  newFolderInp.value = 'stage';
  const beforeFolderCount = ctrl.getState().folders.length;
  container.querySelector('[data-oact="add-folder"]').click();
  assert.equal(ctrl.getState().folders.length, beforeFolderCount, 'Case-insensitive duplicate folder "stage" must not be added');

  // Caret selectionStart/End preserved on mail-search mid-string edit
  const srch = container.querySelector('[data-oinput="mail-search"]');
  srch.value = 'Plan';
  srch.selectionStart = 2;
  srch.selectionEnd = 2;
  srch.dispatchEvent({ type: 'input' });
  const srchAfter = container.querySelector('[data-oinput="mail-search"]');
  assert.equal(srchAfter.selectionStart, 2, 'mail-search must preserve mid-string selectionStart');
  assert.equal(srchAfter.selectionEnd, 2, 'mail-search must preserve mid-string selectionEnd');
  srchAfter.value = '';
  srchAfter.dispatchEvent({ type: 'input' });

  // toggle-sig must NOT auto-fill passing signature when signatureConfigured check exists
  container.querySelector('[data-oview="compose"]').click();
  feedbacks.length = 0;
  container.querySelector('[data-oact="toggle-sig"]').click();
  assert.equal(ctrl.getState().signature, '', 'toggle-sig must not silently auto-fill signatureConfigured');
  assert.equal(ctrl.evaluate().statusMap.cSig, false, 'cSig must remain false until student enters signature');
  assert.ok(feedbacks.some((f) => /eigen zakelijke handtekening/i.test(f.msg)), 'toggle-sig must coach student to enter own signature');

  // Incomplete send-mail keeps compose view open so student can fix immediately
  const toInp = container.querySelector('[data-oinput="to"]');
  const subjInp = container.querySelector('[data-oinput="subject"]');
  toInp.value = 'docent@rocva.nl';
  toInp.dispatchEvent({ type: 'input' });
  subjInp.value = 'Stageverslag';
  subjInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-oact="send-mail"]').click();
  assert.equal(ctrl.getState().activeView, 'compose', 'Incomplete send-mail must keep compose view open');

  // Calendar defaults to 10:00 (free slot) and catches same-hour overlap (09:30 overlaps 09:00)
  container.querySelector('[data-oview="calendar"]').click();
  assert.equal(container.querySelector('[data-oinput="ev-time"]').value, '10:00', 'Default evTime must match free hour slot 10:00');
  errors.length = 0;
  container.querySelector('[data-oinput="ev-title"]').value = 'Overleg';
  container.querySelector('[data-oinput="ev-time"]').value = '09:30';
  container.querySelector('[data-oact="add-event"]').click();
  assert.ok(errors.some((e) => /overlapt/i.test(e)), '09:30 must trigger same-hour conflict with 09:00 event');

  ctrl.destroy();
});

test('ExcelEngine (R8-2): error-commit Undo/checklist, Ctrl+Enter, smart AutoFill, formula-safe sort, dynamic 8-bar SVG, DataVal bar, quote-safe refs, stats, and 13 MOS hints', () => {
  const container = createOfficeMockContainerR8();
  const errors = [];
  const feedbacks = [];
  let lastChecklist = {};

  // All 13 extra MOS NL/EN aliases have syntax hints
  for (const fn of ['SOMPRODUCT', 'SUMPRODUCT', 'HORIZ.ZOEKEN', 'HLOOKUP', 'SPATIES.WISSEN', 'TRIM', 'BEGINLETTERS', 'PROPER', 'AFRONDEN.NAAR.BOVEN', 'ROUNDUP', 'AFRONDEN.NAAR.BENEDEN', 'ROUNDDOWN', 'ABS', 'WORTEL', 'SQRT', 'REST', 'MOD', 'JAAR', 'YEAR', 'MAAND', 'MONTH', 'DAG', 'DAY', 'ISFOUT', 'ISERROR']) {
    assert.ok(ExcelEngine.getExcelSyntaxHint('=' + fn + '(').length > 5, 'Syntax hint must exist for ' + fn);
  }

  // Dynamic 8-item bar and pie SVGs stay cleanly inside viewBox="0 0 360 165"
  const eightItems = Array.from({ length: 8 }, (_, idx) => ({ label: 'Item ' + (idx + 1), val: (idx + 1) * 15 }));
  const barSvg = ExcelEngine.buildChartSvgMarkup({ type: 'bar', title: '8 bars' }, eightItems);
  const rectXs = [...barSvg.matchAll(/<rect x="(\d+)"[^>]*width="(\d+)"/g)].map((m) => Number(m[1]) + Number(m[2]));
  assert.equal(rectXs.length, 8);
  assert.ok(Math.max(...rectXs) <= 350, 'All 8 bars must fit inside viewBox width 360');
  const pieSvg = ExcelEngine.buildChartSvgMarkup({ type: 'pie', title: '8 slices' }, eightItems);
  const legendYs = [...pieSvg.matchAll(/<text x="191" y="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(legendYs.length, 8);
  assert.ok(Math.max(...legendYs) <= 155, 'All 8 pie legend entries must fit inside viewBox height 165');

  const mission = {
    config: {
      rows: 6,
      cols: 4,
      selectedCell: 'D2',
      validationMin: 5,
      validationMax: 50,
      cells: {
        A1: { raw: 'Product', header: true }, B1: { raw: 'Aantal', header: true }, C1: { raw: 'Prijs', header: true }, D1: { raw: 'Subtotaal', header: true },
        A2: { raw: 'Pen' }, B2: { raw: 2 }, C2: { raw: 10 }, D2: { raw: '' },
        A3: { raw: 'Boek' }, B3: { raw: 5 }, C3: { raw: 20 }, D3: { raw: '' },
        A4: { raw: 'Tas' }, B4: { raw: 3 }, C4: { raw: 30 }, D4: { raw: '' },
        A5: { raw: 'Totaal', header: true }, B5: { raw: '' }, C5: { raw: '' }, D5: { raw: '=SOM(D2:D4)' },
      },
      checks: {
        c1: { type: 'cellFormula', cell: 'D2', expectedValue: 20 },
        c2: { type: 'cellFormula', cell: 'D3', expectedValue: 100 },
        c3: { type: 'cellFormula', cell: 'D4', expectedValue: 90 },
      },
    },
  };

  const ctrl = ExcelEngine.mount(container, mission, {
    updateChecklist(map) { lastChecklist = map; },
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Ctrl+Enter in formula bar commits without moving selection down
  const fBar = container.querySelector('[data-xinput="formula"]');
  fBar.value = '=B2*C2';
  fBar.dispatchEvent({ type: 'keydown', key: 'Enter', ctrlKey: true });
  assert.equal(ctrl.getState().selectedCell, 'D2', 'Ctrl+Enter must keep selectedCell on D2');
  assert.equal(lastChecklist.c1, true, 'D2 valid formula must pass c1');

  // Breaking D2 with #NAAM? immediately updates checklist back to false AND is Undoable
  const fBar2 = container.querySelector('[data-xinput="formula"]');
  fBar2.value = '=ONGELDIG(B2)';
  fBar2.dispatchEvent({ type: 'keydown', key: 'Enter', ctrlKey: true });
  assert.equal(lastChecklist.c1, false, 'Formula error must immediately flip c1 back to false');
  container.querySelector('[data-xact="undo"]').click();
  assert.equal(ctrl.getState().cells.D2.raw, '=B2*C2', 'Undo must restore prior valid formula after error commit');
  assert.equal(lastChecklist.c1, true, 'Undo must restore c1 to true');

  // Plain Enter moves down to empty D3, then smart AutoFill recovers from D2 above with info tip (no error!)
  const fBar3 = container.querySelector('[data-xinput="formula"]');
  fBar3.value = '=B2*C2';
  fBar3.dispatchEvent({ type: 'keydown', key: 'Enter' });
  assert.equal(ctrl.getState().selectedCell, 'D3');
  errors.length = 0;
  feedbacks.length = 0;
  container.querySelector('[data-xdrop="fill"]').click();
  container.querySelector('[data-xact="autofill"]').click();
  assert.equal(errors.length, 0, 'Smart AutoFill recovery from cell above must not record error');
  assert.equal(ctrl.getState().cells.D3.raw, '=B3*C3');
  assert.equal(ctrl.getState().cells.D4.raw, '=B4*C4');
  assert.ok(feedbacks.some((f) => f.type === 'info' && /Ctrl\+Enter/i.test(f.msg)), 'Recovery must coach Ctrl+Enter as info tip');

  // Statusbar Som does NOT double-count summary row D5 (=SOM(D2:D4) = 210)
  // Data nums: B2..B4 (10) + C2..C4 (60) + D2..D4 (210) = 280 (NOT 490!)
  assert.match(container.innerHTML, /Som: <strong>280<\/strong>/, 'Statusbar Som must exclude Totaal summary row');

  // Formula-safe & format-preserving sortDataRows shifts relative formulas cleanly
  container.querySelector('[data-cell-ref="A2"]').click();
  container.querySelector('[data-xact="toggle-bold"]').click(); // Pen row bold
  container.querySelector('[data-xtab="gegevens"]').click();
  container.querySelector('[data-xdrop="sort"]').click();
  container.querySelector('[data-xact="sort"][data-val="B:desc"]').click();
  const sorted = ctrl.getState();
  assert.equal(sorted.cells.A2.raw, 'Boek', 'Highest B (5) must sort to row 2');
  assert.equal(sorted.cells.D2.raw, '=B2*C2', 'Sorted row 2 formula must shift relative refs to row 2');
  assert.equal(sorted.cells.A4.raw, 'Pen', 'Lowest B (2) must sort to row 4');
  assert.ok(container.querySelector('[data-cell-ref="A4"]').classList.contains('excel-cell-btn--bold'), 'Bold formatting must move with sorted Pen row to A4');

  // Gegevensvalidatie dynamic tooltip & .excel-dataval-bar bounds editor
  assert.match(container.innerHTML, /title="Gegevensvalidatie \(5–50\)"/, 'Gegevensvalidatie tooltip must reflect config validationMin/Max');
  container.querySelector('[data-xact="data-validation"]').click();
  assert.ok(container.querySelector('.excel-dataval-bar'), 'Active dataValidation must render .excel-dataval-bar');
  container.querySelector('[data-xinput="dv-min"]').value = '10';
  container.querySelector('[data-xinput="dv-max"]').value = '80';
  container.querySelector('[data-xact="apply-data-validation"]').click();
  assert.equal(ctrl.getState().dataValidation.min, 10);
  assert.equal(ctrl.getState().dataValidation.max, 80);

  // Goal Seek neutral placeholder & auto-focus
  container.querySelector('[data-xdrop="whatif"]').click();
  container.querySelector('[data-xact="goal-seek"]').click();
  const gsValInp = container.querySelector('[data-xinput="gs-target-val"]');
  assert.equal(gsValInp.getAttribute('placeholder'), 'Doelwaarde...', 'Goal Seek placeholder must be neutral');
  assert.equal(container.lastFocused, gsValInp, 'Opening Goal Seek must auto-focus gs-target-val');

  // Quote-safe extractReferencedCells must NOT highlight "B2" inside string literal
  const fBarQ = container.querySelector('[data-xinput="formula"]');
  fBarQ.value = '=ALS(A2="B2";1;0)';
  fBarQ.dispatchEvent({ type: 'input' });
  assert.ok(container.querySelector('[data-cell-ref="A2"]').classList.contains('excel-cell-btn--ref'), 'Real cell ref A2 must highlight');
  assert.ok(!container.querySelector('[data-cell-ref="B2"]').classList.contains('excel-cell-btn--ref'), 'Quoted string "B2" must NOT highlight as cell ref');

  ctrl.destroy();
});

test('WordEngine (R8-2): wildcard find-next offset, Enter split schema, Ctrl+B heading tip, dynamic a11yStatus, ribbon Enter/sync, QAT table/img, unified PDF label, and fillable form fields', () => {
  const container = createOfficeMockContainerR8();
  const feedbacks = [];

  const mission = {
    config: {
      blocks: [
        { id: 'b1', text: 'Inleiding hoofdstuk', style: 'normal' },
        { id: 'b2', text: 'Document bevat code TMP-099 in alinea twee.', style: 'normal' },
      ],
      images: [{ id: 'img1', caption: 'Figuur 1', altText: 'Kort', wrap: 'inline' }],
      tables: [{ id: 't1', headers: ['Kolom 1'], rows: [['Cel 1']] }],
      checks: {
        cHead: { type: 'blockStyle', blockId: 'b1', style: 'heading1' },
        cAlt: { type: 'imageAltText', minLength: 10 },
      },
    },
  };

  const ctrl = WordEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  // Dynamic a11yStatus reflects requiredAltMinLen=10 (4-char "Kort" still shows onderzoeken)
  assert.match(container.innerHTML, /Toegankelijkheid: onderzoeken/, 'Short altText below requiredAltMinLen must show onderzoeken');

  // Ctrl+B on b1 fires Heading Styles info tip + marks trackedEdit when Track Changes active
  container.querySelector('[data-wtab="controleren"]').click();
  container.querySelector('[data-wact="toggle-track"]').click();
  feedbacks.length = 0;
  const b1Edit = container.querySelector('[data-wedit="b1"]');
  b1Edit.textContent = 'Inleiding hoofdstuk';
  b1Edit.dispatchEvent({ type: 'keydown', key: 'b', ctrlKey: true });
  assert.ok(feedbacks.some((f) => /Kopstijlen/i.test(f.msg)), 'Ctrl+B on heading target must fire Kopstijlen info tip');
  assert.equal(ctrl.getState().blocks[0].trackedEdit, true, 'Ctrl+B under Track Changes must set trackedEdit');

  // Enter split preserves strike/highlight/trackedEdit fields
  const b1After = container.querySelector('[data-wedit="b1"]');
  b1After.textContent = 'Inleiding hoofdstuk';
  b1After.dispatchEvent({ type: 'keydown', key: 'Enter' });
  const splitBlock = ctrl.getState().blocks[1];
  assert.equal(splitBlock.strike, false);
  assert.equal(splitBlock.highlight, false);
  assert.equal(splitBlock.trackedEdit, true);

  // Wildcard find-next locates b2 cleanly
  container.querySelector('[data-wtab="start"]').click();
  container.querySelector('[data-wact="toggle-findbar"]').click();
  const findInp = container.querySelector('[data-winput="find"]');
  const wcChk = container.querySelector('[data-winput="wildcard"]');
  findInp.value = 'TMP-*';
  wcChk.checked = true;
  container.querySelector('[data-wact="find-next"]').click();
  assert.equal(ctrl.getState().selectedBlockId, 'b2', 'Wildcard find-next must select matching block b2');

  // Ribbon header live-sync across tab switches
  container.querySelector('[data-wtab="invoegen"]').click();
  const hdrInp = container.querySelector('[data-winput="header"]');
  hdrInp.value = 'BPV Rapportage';
  hdrInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-wtab="start"]').click();
  assert.equal(ctrl.getState().headerText, 'BPV Rapportage', 'Header input must persist across tab switches');

  // Fillable .word-form-control input
  container.querySelector('[data-wtab="invoegen"]').click();
  container.querySelector('[data-wact="add-formfield"]').click();
  const ffInp = container.querySelector('[data-wform-idx="0"]');
  assert.ok(ffInp, 'Inserted form field must render fillable input');
  ffInp.value = 'Jan Jansen';
  ffInp.dispatchEvent({ type: 'input' });
  assert.equal(ctrl.getState().formFields[0].value, 'Jan Jansen');

  // Unified Verzendlijsten PDF menu label
  container.querySelector('[data-wtab="verzendlijsten"]').click();
  container.querySelector('[data-wdrop="save-as"]').click();
  assert.match(container.innerHTML, /Exporteren als PDF/, 'Verzendlijsten menu must use unified Exporteren als PDF');

  // Table cell input enables QAT undo via updateQatInPlace
  const tblCell = container.querySelector('[data-table-cell="0:0:0"]');
  tblCell.value = 'Aangepast';
  tblCell.dispatchEvent({ type: 'input' });
  assert.equal(container.querySelector('[data-wqat="undo"]').disabled, false, 'Table edit must enable QAT Undo button');

  ctrl.destroy();
});

test('PowerPointEngine (R8-2): valid ARIA roles, aligned alt-text/check-a11y, live alt badge, Dutch menus, slideHidden openTabs, interactive comments, and z-order layer-obj', () => {
  const container = createOfficeMockContainerR8();
  const errors = [];

  const mission = {
    config: {
      slides: [
        {
          id: 's1',
          title: 'Overzicht',
          layout: 'content',
          objects: [
            { id: 'o1', type: 'chart', label: 'Omzetgrafiek', content: 'Q1-Q4', altText: '' },
            { id: 'o2', type: 'image', label: 'Teamfoto', content: 'Foto', altText: '' },
          ],
        },
        { id: 's2', title: 'Slot', layout: 'content', objects: [] },
      ],
      checks: {
        cHide: { type: 'slideHidden', slideIndex: 2, value: true },
        cAlt: { type: 'objectAltText', objectType: 'image', minLength: 8 },
      },
    },
  };

  const ctrl = PowerPointEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Valid ARIA: navigation on thumbs, region on sorter, zero invalid role="listbox"
  assert.ok(!/role="listbox"/.test(container.innerHTML), 'PPT must not use invalid role="listbox" on thumbs/sorter');
  assert.match(container.innerHTML, /class="ppt-thumbs" role="navigation"/, 'Thumbnails must use role="navigation"');
  assert.match(container.innerHTML, /aria-current="true"/, 'Active slide thumbnail must carry aria-current="true"');

  // getOpenTabsForMission highlights Start tab too when slideHidden targets slideIndex >= slides.length
  const openTabs = PowerPointEngine.getOpenTabsForMission(ctrl.getState(), mission.config);
  assert.equal(openTabs.start, true, 'slideHidden on missing slide 3 must highlight Start tab');
  assert.equal(openTabs.presenteren, true, 'slideHidden must also highlight Presenteren tab');

  // Canvas badge aligns with check-a11y: chart (not in objectAltText rule) does NOT show Geen alt-tekst, image o2 DOES
  assert.equal(container.querySelector('[data-pobj-badge="o1"]'), null, 'Non-required chart must not show misleading Geen alt-tekst badge');
  assert.match(container.innerHTML, /data-pobj-badge="o2">Geen alt-tekst/, 'Image o2 must show Geen alt-tekst');

  // Live alt-text input updates badge immediately; empty save-obj on image records error
  container.querySelector('[data-pedit-obj="o2"]').dispatchEvent({ type: 'focus' });
  errors.length = 0;
  container.querySelector('[data-pact="save-obj"]').click();
  assert.ok(errors.some((e) => /alt-tekst/i.test(e)), 'Saving empty alt-text on image must record error');
  const altInp = container.querySelector('[data-pinput="obj-alt"]');
  altInp.value = 'Teamfoto op de werkplek';
  altInp.dispatchEvent({ type: 'input' });
  assert.match(container.querySelector('[data-pobj-badge="o2"]').textContent, /Alt-tekst OK/, 'Live alt-text input must update badge in-place');

  // Schikken Naar voorgrond / Naar achtergrond updates zIndex and object order
  container.querySelector('[data-pdrop="start-arrange"]').click();
  container.querySelector('[data-pact="layer-obj"][data-val="back"]').click();
  assert.equal(ctrl.getState().slides[0].objects[0].id, 'o2', 'Naar achtergrond must move o2 to back of layer stack');

  // Complete animMenu (Vervagen, Binnenvliegen) and transMenu (Duwen)
  container.querySelector('[data-ptab="animaties"]').click();
  container.querySelector('[data-pdrop="anim"]').click();
  assert.match(container.innerHTML, /Binnenvliegen/, 'animMenu must include Binnenvliegen');
  assert.match(container.innerHTML, /Bewegingspad/, 'animMenu must include Bewegingspad');
  container.querySelector('[data-ptab="overgangen"]').click();
  container.querySelector('[data-pdrop="trans"]').click();
  assert.match(container.innerHTML, /Duwen/, 'transMenu must include Duwen');

  // Interactive Controleren -> Opmerkingen adds & resolves per-slide comments
  container.querySelector('[data-ptab="controleren"]').click();
  container.querySelector('[data-pact="toggle-comments"]').click();
  const cmInp = container.querySelector('[data-pinput="slide-comment"]');
  cmInp.value = 'Controleer contrast op grafiek';
  container.querySelector('[data-pact="add-comment"]').click();
  assert.equal(ctrl.getState().slides[0].comments.length, 1);
  container.querySelector('[data-pact="resolve-comment"]').click();
  assert.equal(ctrl.getState().slides[0].comments[0].resolved, true);

  ctrl.destroy();
});

test('OutlookEngine (R8 Iter 2): n3-outlook-w4-m1 is solvable in top-to-bottom briefing/checklist order without penalty', () => {
  const n3OutlookLessons = require('../../js/data/n3-outlook.js');
  const w4 = n3OutlookLessons.find((l) => l.id === 'n3-outlook-w4');
  assert.ok(w4, 'n3-outlook-w4 lesson must exist');
  const mission = w4.missions.find((m) => m.id === 'n3-outlook-w4-m1');
  assert.ok(mission, 'n3-outlook-w4-m1 mission must exist');

  assert.deepEqual(
    mission.checklist.map((c) => c.id),
    ['c1', 'c2', 'c3'],
    'n3-outlook-w4-m1 checklist must order c1 -> c2 -> c3'
  );
  assert.equal(mission.config.checks.c1.type, 'headersInspected');
  assert.equal(mission.config.checks.c2.type, 'incidentEscalated');
  assert.equal(mission.config.checks.c3.type, 'phishingReported');

  const container = createOfficeMockContainerR8();
  const errors = [];
  const ctrl = OutlookEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  container.querySelector('[data-email-id="m2"]').click();
  container.querySelector('[data-oact="headers"]').click();
  container.querySelector('[data-oact="escalate"]').click();
  container.querySelector('[data-oact="report-phishing"]').click();

  assert.equal(errors.length, 0, 'Following displayed checklist order must record 0 errors');
  assert.equal(ctrl.evaluate().allPassed, true, 'All checks must pass in top-to-bottom order');
  ctrl.destroy();
});

test('ExcelEngine (R8 Iter 2): sheetProtected blocks AutoFill and Sort over locked cells atomically', () => {
  const container = createOfficeMockContainerR8();
  const errors = [];
  const mission = {
    config: {
      rows: 4,
      cols: 2,
      selectedCell: 'B2',
      sheetProtected: true,
      cells: {
        A1: { raw: 'Product', header: true, locked: true },
        B1: { raw: 'Aantal', header: true, locked: true },
        A2: { raw: 'Pen', locked: false },
        B2: { raw: 5, locked: false },
        A3: { raw: 'Boek', locked: true },
        B3: { raw: 10, locked: true },
      },
      checks: {
        c1: { type: 'sheetProtected' },
      },
    },
  };

  const ctrl = ExcelEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  container.querySelector('[data-xdrop="fill"]').click();
  container.querySelector('[data-xact="autofill"]').click();
  assert.ok(errors.length >= 1, 'AutoFill over locked B3 under sheetProtected must record an error');
  assert.match(errors[0], /beveiligd/i, 'AutoFill error must mention protected/locked cell');
  assert.equal(ctrl.getState().cells.B3.raw, 10, 'Locked cell B3 must remain untouched after blocked AutoFill');

  const beforeSortErrs = errors.length;
  container.querySelector('[data-xtab="gegevens"]').click();
  container.querySelector('[data-xdrop="sort"]').click();
  container.querySelector('[data-xact="sort"][data-val="B:desc"]').click();
  assert.ok(errors.length > beforeSortErrs, 'Sort over locked range under sheetProtected must record an error');
  assert.match(errors[errors.length - 1], /beveiligd/i, 'Sort error must mention protected/locked cells');
  assert.equal(ctrl.getState().sortState, null, 'sortState must remain null when sort is blocked');
  assert.equal(ctrl.getState().cells.A2.raw, 'Pen', 'Row 2 must remain unchanged after blocked Sort');
  assert.equal(ctrl.getState().cells.A3.raw, 'Boek', 'Row 3 must remain unchanged after blocked Sort');

  // Unprotecting sheet restores AutoFill over B3
  container.querySelector('[data-xtab="controleren"]').click();
  container.querySelector('[data-xact="protect-sheet"]').click();
  assert.equal(ctrl.getState().sheetProtected, false);
  container.querySelector('[data-xtab="start"]').click();
  container.querySelector('[data-xdrop="fill"]').click();
  container.querySelector('[data-xact="autofill"]').click();
  assert.equal(ctrl.getState().cells.B3.raw, 6, 'AutoFill must succeed once sheet protection is lifted');

  ctrl.destroy();
});

test('WordEngine (R8 Iter 2): alt-text input updates live [data-word-a11y] statusbar readout', () => {
  const container = createOfficeMockContainerR8();
  const mission = {
    config: {
      blocks: [{ id: 'b1', text: 'Kwartaalrapport', style: 'heading1' }],
      images: [{ id: 'img1', caption: 'Grafiek 1', altText: 'Kort', wrap: 'inline' }],
      checks: {
        cAlt: { type: 'imageAltText', minLength: 10 },
      },
    },
  };

  const ctrl = WordEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  assert.match(
    container.innerHTML,
    /data-word-a11y="true">Toegankelijkheid: onderzoeken</,
    'Short altText below minLength must render onderzoeken initially'
  );
  const altInp = container.querySelector('[data-img-alt="0"]');
  altInp.value = 'Overzichtsgrafiek kwartaalcijfers';
  altInp.dispatchEvent({ type: 'input' });
  assert.equal(
    container.querySelector('[data-word-a11y]').textContent,
    'Toegankelijkheid: alles in orde',
    'Valid alt-text input must update live [data-word-a11y] statusbar readout'
  );
  altInp.value = '';
  altInp.dispatchEvent({ type: 'input' });
  assert.equal(
    container.querySelector('[data-word-a11y]').textContent,
    'Toegankelijkheid: onderzoeken',
    'Clearing alt-text must flip live [data-word-a11y] statusbar readout back to onderzoeken'
  );

  ctrl.destroy();
});

test('ExcelFormula (R8 Iter 2): shiftReferences preserves trailing-dot scientific notation and valid comma/sheet refs', () => {
  assert.equal(ExcelFormula.shiftReferences('=A1*1.E2', 1, 0), '=A2*1.E2');
  assert.equal(ExcelFormula.shiftReferences('=A1*1.e-2+E2', 1, 0), '=A2*1.e-2+E3');
  assert.equal(ExcelFormula.shiftReferences('=SUM(1,E2)', 1, 0), '=SUM(1,E3)');
  assert.equal(ExcelFormula.shiftReferences('=Sheet1!A1', 1, 0), '=Sheet1!A2');
  assert.equal(ExcelFormula.shiftReferences("='Q1.2'!A1", 1, 0), "='Q1.2'!A2");
});

test('Office CSS (R9-1C): dark PPT thumbnail mini-bar and Excel title-orient meet WCAG AA/AAA contrast with zero url() or @import', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { fileURLToPath } = require('node:url');
  const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../css/engines-office.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.equal(/url\s*\(/i.test(css), false, 'css/engines-office.css must contain zero url() references');
  assert.equal(/@import/i.test(css), false, 'css/engines-office.css must contain zero @import directives');

  const darkBarMatch = /\.ppt-thumb__preview--dark\s+\.ppt-thumb__mini-bar\s*\{([^}]*)\}/.exec(css);
  assert.ok(darkBarMatch, '.ppt-thumb__preview--dark .ppt-thumb__mini-bar must have its own dedicated CSS block');
  const darkBarBody = darkBarMatch[1];
  const barBg = /background\s*:\s*(#[0-9a-f]{6})/i.exec(darkBarBody);
  const barFg = /(?:^|[\s;])color\s*:\s*(#[0-9a-f]{6})/i.exec(darkBarBody);
  assert.ok(barBg, 'dark mini-bar must explicitly override light background');
  assert.ok(barFg, 'dark mini-bar must explicitly declare foreground color');
  assert.equal(barBg[1].toLowerCase(), '#334155');
  assert.equal(barFg[1].toLowerCase(), '#f1f5f9');

  const darkMetaMatch = /\.ppt-thumb__preview--dark\s+\.ppt-thumb__mini-meta\s*\{([^}]*)\}/.exec(css);
  assert.ok(darkMetaMatch, '.ppt-thumb__preview--dark .ppt-thumb__mini-meta must keep its own CSS block');
  const metaFg = /(?:^|[\s;])color\s*:\s*(#[0-9a-f]{6})/i.exec(darkMetaMatch[1]);
  assert.ok(metaFg, 'dark mini-meta must declare foreground color');
  assert.equal(metaFg[1].toLowerCase(), '#cbd5e1');

  const orientMatch = /\.excel-title-orient\s*\{([^}]*)\}/.exec(css);
  assert.ok(orientMatch, '.excel-title-orient rule must exist');
  assert.match(orientMatch[1], /opacity\s*:\s*1\s*;/, '.excel-title-orient must set opacity: 1 for >= 4.5:1 contrast');
  assert.doesNotMatch(orientMatch[1], /opacity\s*:\s*0\./, '.excel-title-orient must not dim text below opacity 1');

  function hexLuminance(hex) {
    const clean = String(hex).replace(/^#/, '');
    const rgb = [0, 2, 4].map((idx) => {
      const c = parseInt(clean.slice(idx, idx + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function contrastRatio(hexA, hexB) {
    const l1 = hexLuminance(hexA);
    const l2 = hexLuminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  assert.ok(contrastRatio(barFg[1], barBg[1]) >= 7.0, 'dark PPT mini-bar contrast must pass WCAG AAA (>= 7.0:1)');
  assert.ok(contrastRatio(metaFg[1], '#1e252d') >= 7.0, 'dark PPT mini-meta on #1e252d must pass WCAG AAA (>= 7.0:1)');
  assert.ok(contrastRatio('#ffffff', ExcelEngine.accentColor) >= 4.5, 'Excel title-orient #ffffff on accentColor must pass WCAG AA (>= 4.5:1)');
});

test('ExcelEngine (R9-1C): gridcell keydown lets ? bubble without entering inline edit while normal characters and inputs still work', () => {
  const container = createOfficeMockContainerR8();
  const mission = {
    config: {
      rows: 3,
      cols: 2,
      selectedCell: 'B2',
      cells: {
        A1: { raw: 'Product', header: true },
        B1: { raw: 'Aantal', header: true },
        A2: { raw: 'Pen' },
        B2: { raw: 42 },
      },
      checks: {
        c1: { type: 'cellValue', cell: 'B2', expectedValue: 42 },
      },
    },
  };

  const ctrl = ExcelEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // Pressing '?' (both with and without shiftKey) on a focused gridcell must NOT preventDefault or enter inline edit
  for (const shiftKey of [true, false]) {
    let prevented = false;
    const cellBtn = container.querySelector('[data-cell-ref="B2"]');
    assert.ok(cellBtn, 'Gridcell button B2 must exist');
    cellBtn.dispatchEvent({
      type: 'keydown',
      key: '?',
      shiftKey,
      preventDefault() { prevented = true; },
    });
    assert.equal(prevented, false, `Gridcell '?' keydown (shiftKey=${shiftKey}) must not call preventDefault`);
    assert.equal(container.querySelector('[data-xinput="inline-cell"]'), null, 'Pressing ? on gridcell must not enter inline edit mode');
    assert.equal(ctrl.getState().cells.B2.raw, 42, 'Pressing ? on gridcell must not overwrite cell B2');
  }

  // Pressing a normal character like '5' still enters inline edit mode
  let preventedFive = false;
  container.querySelector('[data-cell-ref="B2"]').dispatchEvent({
    type: 'keydown',
    key: '5',
    preventDefault() { preventedFive = true; },
  });
  assert.equal(preventedFive, true, "Gridcell '5' keydown must call preventDefault and enter inline edit");
  const inlineInp = container.querySelector('[data-xinput="inline-cell"]');
  assert.ok(inlineInp, "Pressing '5' on gridcell must render [data-xinput=\"inline-cell\"]");
  assert.equal(inlineInp.value, '5', "Inline editor must start with typed character '5'");

  // Typing '?' inside inline-cell input still works normally
  let preventedInlineQ = false;
  inlineInp.dispatchEvent({
    type: 'keydown',
    key: '?',
    shiftKey: true,
    preventDefault() { preventedInlineQ = true; },
  });
  assert.equal(preventedInlineQ, false, "Typing '?' inside inline-cell input must not be blocked");
  inlineInp.value = '5?';
  inlineInp.dispatchEvent({ type: 'input' });
  inlineInp.dispatchEvent({ type: 'keydown', key: 'Enter' });
  assert.equal(ctrl.getState().cells.B2.raw, '5?', "Committing '?' inside inline-cell input must persist value");

  // Typing '?' inside formula bar input still works normally
  container.querySelector('[data-cell-ref="B2"]').click();
  const formulaInp = container.querySelector('[data-xinput="formula"]');
  assert.ok(formulaInp, 'Formula bar input must exist');
  let preventedFormulaQ = false;
  formulaInp.dispatchEvent({
    type: 'keydown',
    key: '?',
    shiftKey: true,
    preventDefault() { preventedFormulaQ = true; },
  });
  assert.equal(preventedFormulaQ, false, "Typing '?' inside formula bar input must not be blocked");
  formulaInp.value = 'Vraag?';
  formulaInp.dispatchEvent({ type: 'input' });
  formulaInp.dispatchEvent({ type: 'keydown', key: 'Enter' });
  assert.equal(ctrl.getState().cells.B2.raw, 'Vraag?', "Committing '?' inside formula bar input must persist value");

  ctrl.destroy();
});

test('WordEngine (R9-1C): getOpenTabsForMission maps formsProtection minFormFields to invoegen and restrictEditing to controleren', () => {
  const baseState = WordEngine.createInitialState({
    blocks: [{ id: 'b1', text: 'Intakeformulier', style: 'heading1' }],
  });

  const ffOnlyTabs = WordEngine.getOpenTabsForMission(baseState, {
    checks: { c1: { type: 'formsProtection', minFormFields: 2 } },
  });
  assert.equal(ffOnlyTabs.invoegen, true, 'minFormFields must highlight invoegen tab where add-formfield lives');
  assert.equal(ffOnlyTabs.controleren, undefined, 'minFormFields alone must not highlight controleren tab');
  assert.equal(ffOnlyTabs.file, undefined, 'minFormFields alone must not highlight file tab');

  const restrictOnlyTabs = WordEngine.getOpenTabsForMission(baseState, {
    checks: { c1: { type: 'formsProtection', restrictEditing: true } },
  });
  assert.equal(restrictOnlyTabs.controleren, true, 'restrictEditing must highlight controleren tab');
  assert.equal(restrictOnlyTabs.invoegen, undefined, 'restrictEditing alone must not highlight invoegen tab');

  const fileOnlyTabs = WordEngine.getOpenTabsForMission(baseState, {
    checks: { c1: { type: 'formsProtection', exportedPdf: true } },
  });
  assert.equal(fileOnlyTabs.file, true, 'exportedPdf must preserve file tab mapping');
  assert.equal(fileOnlyTabs.invoegen, undefined);
  assert.equal(fileOnlyTabs.controleren, undefined);

  const combinedTabs = WordEngine.getOpenTabsForMission(baseState, {
    checks: {
      c1: { type: 'formsProtection', minFormFields: 1, restrictEditing: true, savedAsTemplate: true },
    },
  });
  assert.equal(combinedTabs.invoegen, true);
  assert.equal(combinedTabs.controleren, true);
  assert.equal(combinedTabs.file, true);

  // Verify live mounted Word ribbon tab indicator + add-formfield completion on Invoegen tab
  const container = createOfficeMockContainerR8();
  const mission = {
    config: {
      blocks: [{ id: 'b1', text: 'Aanvraagformulier', style: 'heading1' }],
      checks: {
        c1: { type: 'formsProtection', minFormFields: 1 },
      },
    },
  };
  const ctrl = WordEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  assert.equal(
    container.querySelector('[data-wtab="invoegen"]').getAttribute('data-has-open-step'),
    'true',
    'Mounted Word ribbon must mark Invoegen tab as open step for minFormFields'
  );
  assert.notEqual(
    container.querySelector('[data-wtab="controleren"]').getAttribute('data-has-open-step'),
    'true',
    'Mounted Word ribbon must not mark Controleren tab as open step for minFormFields alone'
  );
  container.querySelector('[data-wtab="invoegen"]').click();
  const addFieldBtn = container.querySelector('[data-wact="add-formfield"]');
  assert.ok(addFieldBtn, 'add-formfield button must be rendered on the Invoegen tab');
  addFieldBtn.click();
  assert.equal(ctrl.evaluate().allPassed, true, 'Clicking add-formfield on Invoegen must satisfy minFormFields: 1');
  assert.notEqual(
    container.querySelector('[data-wtab="invoegen"]').getAttribute('data-has-open-step'),
    'true',
    'Completed minFormFields check must clear open-step dot from Invoegen tab'
  );

  ctrl.destroy();
});

test('ExcelEngine (R10): Formula IntelliSense, fx Function Arguments panel, multi-sheet tabs, and sheetProtected Goal Seek guard', () => {
  const container = createOfficeMockContainerR8();
  const warnings = [];
  const ctrl = ExcelEngine.mount(container, {
    config: {
      cols: ['A', 'B'],
      rowCount: 5,
      cells: {
        A1: { raw: 'Post', header: true },
        B1: { raw: 'Bedrag', header: true },
        A2: { raw: 'Huur' },
        B2: { raw: 100 },
        A3: { raw: 'Stroom' },
        B3: { raw: 50 },
        A5: { raw: 'Totaal' },
        B5: { raw: '=B2+B3' },
      },
      goalSeekConfig: { targetCell: 'B5', targetValue: 250, changingCell: 'B2' },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg) { warnings.push(String(msg || '')); },
    recordError(msg) { warnings.push(String(msg || '')); },
    completeMission() {},
  });

  try {
    // 1. Formula IntelliSense listbox renders and opens when typing '=SO'
    const fbInput = container.querySelector('[data-xinput="formula"]');
    assert.ok(fbInput, 'Excel formula bar input must exist');
    fbInput.value = '=SO';
    fbInput.dispatchEvent({ type: 'input', target: fbInput, bubbles: true });
    const intelli = container.querySelector('[data-role="excel-intellisense"]');
    assert.ok(intelli, 'Excel must render Formula IntelliSense listbox');
    assert.ok(intelli.innerHTML.includes('SOM'), 'Formula IntelliSense must suggest SOM for =SO');

    // 2. fx Function Arguments panel opens and commits formula into active cell
    container.querySelector('[data-cell-ref="B4"]').click();
    const openFxBtn = container.querySelector('[data-xact="open-fx"]');
    assert.ok(openFxBtn, 'Excel formula bar must render clickable fx button');
    openFxBtn.click();
    assert.ok(container.querySelector('[data-xact="insert-fx-commit"]'), 'Opening fx panel must render Invoegen commit button');
    container.querySelector('[data-xact="close-fx"]').click();

    // 3. Multi-sheet '+' button creates a new worksheet tab and allows switching back
    const addSheetBtn = container.querySelector('[data-xact="add-sheet"]');
    assert.ok(addSheetBtn, 'Excel sheet bar must render + add-sheet button');
    addSheetBtn.click();
    const switchBtns = container.querySelectorAll('[data-xact="switch-sheet"]');
    assert.ok(switchBtns.length >= 1, 'Adding a worksheet must render inactive sheet switch tab');
    switchBtns[0].click();

    // 4. Audit Polish Fix #3a: sheetProtected blocks run-goal-seek on locked cells
    container.querySelector('[data-xtab="controleren"]').click();
    container.querySelector('[data-xact="protect-sheet"]').click();
    const origB2 = ctrl.getState().cells.B2.raw;
    container.querySelector('[data-xtab="gegevens"]').click();
    container.querySelector('[data-xdrop="whatif"]').click();
    container.querySelector('[data-xact="goal-seek"]').click();
    const gsVal = container.querySelector('[data-xinput="gs-target-val"]');
    assert.ok(gsVal, 'Goal Seek dialog target value input must render');
    gsVal.value = '250';
    gsVal.dispatchEvent({ type: 'input', target: gsVal, bubbles: true });
    container.querySelector('[data-xact="run-goal-seek"]').click();
    assert.equal(ctrl.getState().cells.B2.raw, origB2, 'Protected worksheet must block Goal Seek from mutating locked cell B2');
    assert.ok(warnings.some((m) => m.toLowerCase().includes('beveiligd')), 'Blocked Goal Seek must show worksheet protection warning');
  } finally {
    ctrl.destroy();
  }
});

test('WordEngine (R10): Floating Mini-Toolbar, interactive Ruler indent, inline wavy spelling fix, A4 page break, and live alt-text uncheck', () => {
  const container = createOfficeMockContainerR8();
  let lastChecklist = {};
  const ctrl = WordEngine.mount(container, {
    config: {
      blocks: [
        { id: 'b1', text: 'Stageverslag MBO College Westpoort', style: 'heading1' },
        { id: 'b2', text: 'Dit is een afpsraak met de begeleidng op de stage.', style: 'normal' },
        { id: 'b3', text: '[Pagina-einde] Bijlage en evaluatie op pagina twee.', style: 'normal' },
      ],
      images: [
        { id: 'img1', label: 'Foto werkplek', altText: '', wrap: 'inline', caption: '' },
      ],
      checks: {
        cAlt: { type: 'imageAltText', minLength: 10 },
      },
    },
  }, {
    updateChecklist(map) { lastChecklist = Object.assign({}, map); },
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    // 1. Floating Mini-Toolbar & visible 2-sheet A4 page break
    assert.ok(container.querySelector('[data-role="word-mini-toolbar"]'), 'Word must render floating Mini-Toolbar');
    assert.ok(container.innerHTML.includes('word-a4-break'), 'Multi-page Word document must render visible 2-sheet A4 page break');

    // 2. Interactive horizontal Ruler indent button increments paragraph indent
    const rulerBtn = container.querySelector('[data-wact="ruler-indent"]');
    assert.ok(rulerBtn, 'Word horizontal ruler must render interactive indent button');
    const beforeIndent = Number(ctrl.getState().blocks[0].indent || 0);
    rulerBtn.click();
    assert.notEqual(Number(ctrl.getState().blocks[0].indent || 0), beforeIndent, 'Clicking ruler indent marker must update active block indent');

    // 3. Inline wavy spelling pill opens suggestion card and fixes Dutch typo
    const spellPill = container.querySelector('[data-wspell-open]');
    assert.ok(spellPill, 'Word must detect Dutch spelling error and render inline wavy pill');
    spellPill.click();
    const fixBtn = container.querySelector('[data-wact="spell-fix"]');
    assert.ok(fixBtn, 'Clicking wavy spelling pill must render spell-fix button');
    fixBtn.click();
    assert.ok(
      ctrl.getState().blocks[1].text.includes('afspraak'),
      'Clicking spell-fix must replace misspelled word with correct Dutch spelling'
    );

    // 4. Audit Polish Fix #3b: shortening [data-img-alt] below minLength live-updates checklist back to false
    const altInput = container.querySelector('[data-img-alt="0"]');
    assert.ok(altInput, 'Image alt-text input must render');
    altInput.value = 'Student achter balie bij Westpoort';
    altInput.dispatchEvent({ type: 'input', target: altInput, bubbles: true });
    assert.equal(lastChecklist.cAlt, true, 'Descriptive alt-text (>= 10 chars) must mark cAlt true');

    altInput.value = 'Kort';
    altInput.dispatchEvent({ type: 'input', target: altInput, bubbles: true });
    assert.equal(lastChecklist.cAlt, false, 'Shortening alt-text below minLength must immediately revert cAlt to false');
  } finally {
    ctrl.destroy();
  }
});

test('PowerPointEngine (R10): Smart Guides, draggable slide thumbnails, and F5 Slideshow animation steps + Laser Pointer', () => {
  const container = createOfficeMockContainerR8();
  const ctrl = PowerPointEngine.mount(container, {
    config: {
      slides: [
        {
          id: 's1',
          title: 'Pitch Duurzame Campus',
          layout: 'title-content',
          section: 'Intro',
          transition: 'fade',
          notes: 'Welkom heten',
          objects: [
            { id: 'o1', type: 'text', content: 'Kernpunt 1', animation: 'fade' },
          ],
        },
        {
          id: 's2',
          title: 'Begroting & Planning',
          layout: 'title-content',
          section: 'Kern',
          transition: 'none',
          notes: '',
          objects: [],
        },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    assert.ok(container.querySelector('[data-role="ppt-guide-v"]'), 'Canvas must render vertical Smart Guide');
    assert.ok(container.querySelector('[data-role="ppt-guide-h"]'), 'Canvas must render horizontal Smart Guide');
    const thumb = container.querySelector('[data-slide-idx="0"]');
    assert.ok(thumb && thumb.getAttribute('draggable') === 'true', 'Slide thumbnails must be draggable to reorder');

    // Enter F5 Slideshow view -> step animation, toggle Laser Pointer, jump via Overzichtszoom
    container.querySelector('[data-ptab="presenteren"]').click();
    container.querySelector('[data-pact="presenter-view"]').click();
    const stepBtn = container.querySelector('[data-pact="slideshow-step"]');
    assert.ok(stepBtn, 'Slideshow presenter view must render Volgende animatiestap button');
    stepBtn.click();

    const laserBtn = container.querySelector('[data-pact="toggle-laser"]');
    assert.ok(laserBtn, 'Slideshow presenter view must render Laserpointer toggle');
    laserBtn.click();
    assert.equal(container.querySelector('[data-pact="toggle-laser"]').getAttribute('aria-pressed'), 'true');
    assert.ok(container.querySelector('[data-role="ppt-laser-dot"]'), 'Slideshow slide must render laser pointer dot element');

    const zoomJump = container.querySelector('[data-pact="slideshow-zoom-jump"][data-val="1"]');
    if (zoomJump) {
      zoomJump.click();
    }
  } finally {
    ctrl.destroy();
  }
});

test('OutlookEngine (R10): [Extern] badge + MailTip, address autocomplete, Planningsassistent matrix, and SmartScreen attachment preview', () => {
  const container = createOfficeMockContainerR8();
  const ctrl = OutlookEngine.mount(container, {
    config: {
      emails: [
        {
          id: 'e1',
          from: 'facturen@externe-leverancier.biz',
          subject: 'Spoedfactuur met macro',
          body: 'Open direct het bijgevoegde bestand.',
          attachment: 'Factuur_Macro.xlsm',
          folder: 'inbox',
          unread: true,
        },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    // 1. External sender displays [Extern] badge & dangerous .xlsm attachment triggers SmartScreen preview warning
    assert.ok(container.innerHTML.includes('ol-extern-badge'), 'External sender must display [Extern] badge');
    const attChip = container.querySelector('[data-oact="preview-att"]');
    assert.ok(attChip, 'Email with attachment must render clickable attachment preview chip');
    attChip.click();
    assert.ok(
      container.innerHTML.includes('SmartScreen'),
      'Dangerous .xlsm macro attachment preview must display Microsoft Defender SmartScreen warning'
    );

    // 2. Compose renders address book autocomplete and external recipient MailTip
    container.querySelector('[data-oview="compose"]').click();
    assert.ok(container.querySelector('[data-role="ol-autocomplete-to"]'), 'Compose must render Aan autocomplete listbox');
    const toInp = container.querySelector('[data-oinput="to"]');
    toInp.value = 'klant@externbedrijf.nl';
    toInp.dispatchEvent({ type: 'input', target: toInp, bubbles: true });
    const mailTip = container.querySelector('[data-role="ol-compose-mailtip"]');
    assert.ok(mailTip, 'Compose must render external MailTip banner');

    // 3. Calendar Planningsassistent toggles visual availability matrix and picks a free slot
    container.querySelector('[data-oview="calendar"]').click();
    const schedBtn = container.querySelector('[data-oact="toggle-sched-assist"]');
    assert.ok(schedBtn, 'Calendar view must render Planningsassistent toggle button');
    schedBtn.click();
    const freeSlot = container.querySelector('[data-oact="pick-slot"]');
    assert.ok(freeSlot, 'Opening Planningsassistent must render clickable availability slots');
    freeSlot.click();
  } finally {
    ctrl.destroy();
  }
});

test('WordEngine (R10-1 / F49): findReplace validator honors optional docTextIncludes case-insensitively and blocks empty replacement bypass', () => {
  const cfg = {
    blocks: [
      { id: 'b1', text: 'Conceptrapport [CONCEPT-01] voor Westpoort.', style: 'normal' },
      { id: 'b2', text: 'Bijlage [CONCEPT-02] ter goedkeuring.', style: 'normal' },
    ],
    checks: {
      cLegacy: { type: 'findReplace', minReplacements: 2 },
      cStrict: { type: 'findReplace', minReplacements: 2, wildcardUsed: true, docTextIncludes: '[DEFINITIEF]' },
    },
  };

  const st = WordEngine.createInitialState(cfg);
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.cLegacy, false);
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.cStrict, false);

  // Simulating empty replacement (codes deleted, replacement omitted)
  st.blocks[0].text = 'Conceptrapport  voor Westpoort.';
  st.blocks[1].text = 'Bijlage  ter goedkeuring.';
  st.findReplaceCount = 2;
  st.wildcardUsed = true;
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.cLegacy, true, 'Legacy rule without docTextIncludes remains backwards-compatible');
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.cStrict, false, 'docTextIncludes must reject empty replacement when target text is absent');

  // Case-insensitive match passes once replacement text appears in any block
  st.blocks[0].text = 'Conceptrapport [definitief] voor Westpoort.';
  assert.equal(WordEngine.evaluateMission(st, cfg).statusMap.cStrict, true, 'docTextIncludes must match replacement substring case-insensitively');
});

test('ExcelEngine (R10-1 / F49): cellFormula supports rule.fn, NL/EN function canonicalization, and alsoRequireFormulaCells intermediate auto-fill verification', () => {
  const cfg = {
    rows: 6,
    cols: 4,
    cells: {
      A1: { raw: 'Item', header: true }, B1: { raw: 'Aantal', header: true }, C1: { raw: 'Prijs', header: true }, D1: { raw: 'Totaal', header: true },
      A2: { raw: 'Pen' }, B2: { raw: 5 }, C2: { raw: 10 }, D2: { raw: '=B2*C2' },
      A3: { raw: 'Map' }, B3: { raw: 3 }, C3: { raw: 15 }, D3: { raw: '' },
      A4: { raw: 'Boek' }, B4: { raw: 2 }, C4: { raw: 30 }, D4: { raw: '=B4*C4' },
      A5: { raw: 'Som', header: true }, B5: { raw: '' }, C5: { raw: '' }, D5: { raw: '=1+1' },
    },
    checks: {
      cFnNl: { type: 'cellFormula', cell: 'D5', fn: 'SOM' },
      cReqNl: { type: 'cellFormula', cell: 'D5', requiredFunctions: ['SOM'], expectedValue: 155 },
      cAutofill: { type: 'cellFormula', cell: 'D4', requiredRefs: ['B4', 'C4'], alsoRequireFormulaCells: ['D2', 'D3'], expectedValue: 60 },
    },
  };

  const st = ExcelEngine.createInitialState(cfg);
  // 1. =1+1 in D5 must NOT pass fn: 'SOM'
  let res = ExcelEngine.evaluateMission(st, cfg);
  assert.equal(res.statusMap.cFnNl, false, 'cellFormula with fn: "SOM" must reject =1+1 without SUM/SOM');
  assert.equal(res.statusMap.cAutofill, false, 'alsoRequireFormulaCells must reject when intermediate cell D3 is empty');

  // 2. Hardcoded scalar 45 or formula error in D3 must still fail alsoRequireFormulaCells
  st.cells.D3 = { raw: 45, format: 'general', header: false, locked: false };
  assert.equal(ExcelEngine.evaluateMission(st, cfg).statusMap.cAutofill, false, 'alsoRequireFormulaCells must reject non-formula literal in D3');
  st.cells.D3 = { raw: '=1/0', format: 'general', header: false, locked: false };
  assert.equal(ExcelEngine.evaluateMission(st, cfg).statusMap.cAutofill, false, 'alsoRequireFormulaCells must reject formula with error in D3');

  // 3. Valid formula in D3 passes cAutofill; both =SOM(...) and =SUM(...) pass fn: 'SOM' & requiredFunctions: ['SOM']
  st.cells.D3 = { raw: '=B3*C3', format: 'general', header: false, locked: false };
  st.cells.D5 = { raw: '=SOM(D2:D4)', format: 'general', header: false, locked: false };
  res = ExcelEngine.evaluateMission(st, cfg);
  assert.equal(res.statusMap.cAutofill, true, 'alsoRequireFormulaCells must pass when D2 and D3 hold valid formulas');
  assert.equal(res.statusMap.cFnNl, true, 'fn: "SOM" must match Dutch =SOM(...)');
  assert.equal(res.statusMap.cReqNl, true, 'requiredFunctions: ["SOM"] must canonicalize to SUM and pass');

  st.cells.D5 = { raw: '=SUM(D2:D4)', format: 'general', header: false, locked: false };
  res = ExcelEngine.evaluateMission(st, cfg);
  assert.equal(res.statusMap.cFnNl, true, 'fn: "SOM" must also match English =SUM(...)');
  assert.equal(res.statusMap.cReqNl, true, 'requiredFunctions: ["SOM"] must also match English =SUM(...)');
});

test('ExcelEngine (R10-1 / F49): bi-directional Ctrl+C / Ctrl+V gridcell WorkplaceClipboard sync, Undo history, sheetProtected guard, and !inField guard', () => {
  const prevO365 = globalThis.O365;
  const clipStore = [];
  globalThis.O365 = Object.assign({}, prevO365, {
    WorkplaceClipboard: {
      copy(text, sourceLabel) {
        const entry = { id: 'clip-' + (clipStore.length + 1), text: String(text).trim(), sourceLabel };
        clipStore.unshift(entry);
        return entry;
      },
      getItems() {
        return clipStore.slice();
      },
    },
  });

  const container = createOfficeMockContainerR8();
  const feedbacks = [];
  const errors = [];
  let lastChecklist = {};
  const ctrl = ExcelEngine.mount(container, {
    config: {
      rows: 5,
      cols: 4,
      selectedCell: 'C5',
      cells: {
        A1: { raw: 'Post', header: true }, B1: { raw: 'Afdeling', header: true }, C1: { raw: 'Bedrag', header: true }, D1: { raw: 'Kopie', header: true },
        A2: { raw: 'Rij 1' }, B2: { raw: 'Logistiek', locked: true }, C2: { raw: 100 }, D2: { raw: '' },
        A3: { raw: 'Rij 2' }, B3: { raw: 'ICT' }, C3: { raw: 140 }, D3: { raw: '' },
        A5: { raw: 'Totaal', header: true }, B5: { raw: '' }, C5: { raw: '=SOM(C2:C3)' }, D5: { raw: '' },
      },
      checks: {
        cPaste: { type: 'cellValue', cell: 'D2', expectedValue: 240 },
      },
    },
  }, {
    updateChecklist(map) { lastChecklist = Object.assign({}, map); },
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  try {
    // 1. Ctrl+C on formula cell C5 copies computed value "240" to WorkplaceClipboard
    let root = container.querySelector('[data-excel-root="true"]');
    let prevented = false;
    root.dispatchEvent({
      type: 'keydown',
      key: 'c',
      ctrlKey: true,
      shiftKey: false,
      altKey: false,
      target: root,
      preventDefault() { prevented = true; },
    });
    assert.equal(prevented, true, 'Ctrl+C on grid must call preventDefault');
    assert.equal(clipStore[0]?.text, '240', 'Ctrl+C on formula cell must push computed value to WorkplaceClipboard');
    assert.equal(clipStore[0]?.sourceLabel, 'Excel');

    // 2. Select D2 and press Ctrl+V -> commits numeric 240, updates checklist, and supports Ctrl+Z Undo
    container.querySelector('[data-cell-ref="D2"]').click();
    root = container.querySelector('[data-excel-root="true"]');
    root.dispatchEvent({ type: 'keydown', key: 'v', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
    assert.equal(ctrl.getState().cells.D2.raw, 240, 'Ctrl+V must commit pasted numeric value into D2');
    assert.equal(lastChecklist.cPaste, true, 'Ctrl+V commit must evaluate mission checklist');

    root = container.querySelector('[data-excel-root="true"]');
    root.dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
    assert.equal(ctrl.getState().cells.D2.raw, '', 'Ctrl+Z must undo Ctrl+V cell paste');

    // 3. External app copies to WorkplaceClipboard -> Ctrl+V in Excel pastes the newer cross-app item
    globalThis.O365.WorkplaceClipboard.copy('Advies Westpoort', 'Copilot');
    container.querySelector('[data-cell-ref="D3"]').click();
    root = container.querySelector('[data-excel-root="true"]');
    root.dispatchEvent({ type: 'keydown', key: 'v', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
    assert.equal(ctrl.getState().cells.D3.raw, 'Advies Westpoort', 'Ctrl+V must paste latest cross-app WorkplaceClipboard entry');

    // 4. !inField guard ignores Ctrl+C / Ctrl+V inside INPUT elements
    let inFieldPrevented = false;
    root = container.querySelector('[data-excel-root="true"]');
    root.dispatchEvent({
      type: 'keydown',
      key: 'v',
      ctrlKey: true,
      shiftKey: false,
      altKey: false,
      target: { tagName: 'INPUT' },
      preventDefault() { inFieldPrevented = true; },
    });
    assert.equal(inFieldPrevented, false, 'Ctrl+V inside INPUT must not be hijacked by grid handler');

    // 5. sheetProtected blocks Ctrl+V into locked cell B2
    container.querySelector('[data-xtab="controleren"]').click();
    container.querySelector('[data-xact="protect-sheet"]').click();
    container.querySelector('[data-cell-ref="B2"]').click();
    errors.length = 0;
    root = container.querySelector('[data-excel-root="true"]');
    root.dispatchEvent({ type: 'keydown', key: 'v', ctrlKey: true, shiftKey: false, altKey: false, target: root, preventDefault() {} });
    assert.equal(ctrl.getState().cells.B2.raw, 'Logistiek', 'Protected locked cell B2 must not be overwritten by Ctrl+V');
    assert.ok(errors.some((e) => /beveiligd/i.test(e)), 'Ctrl+V on protected locked cell must record Dutch protection error');
  } finally {
    ctrl.destroy();
    globalThis.O365 = prevO365;
  }
});

test('Office CSS (R10-1 / F49): Word .word-hf-edit and .word-block__text enforce >=44px hit areas with zero url() or @import', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const cssPath = path.resolve(process.cwd(), 'css/engines-office.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.equal(/url\s*\(|@import/i.test(css), false, 'css/engines-office.css must contain zero url() or @import');
  const hfBlock = /\.word-hf-edit\s*\{([^}]*)\}/.exec(css);
  assert.ok(hfBlock, '.word-hf-edit rule must exist');
  assert.match(hfBlock[1], /display\s*:\s*inline-flex/, '.word-hf-edit must use inline-flex');
  assert.match(hfBlock[1], /min-height\s*:\s*44px/, '.word-hf-edit must enforce min-height: 44px');
  assert.match(hfBlock[1], /box-sizing\s*:\s*border-box/, '.word-hf-edit must set box-sizing: border-box');

  const textBlock = /\.word-block__text\s*\{([^}]*)\}/.exec(css);
  assert.ok(textBlock, '.word-block__text rule must exist');
  assert.match(textBlock[1], /min-height\s*:\s*44px/, '.word-block__text must enforce min-height: 44px');
  assert.match(textBlock[1], /box-sizing\s*:\s*border-box/, '.word-block__text must set box-sizing: border-box');
});
