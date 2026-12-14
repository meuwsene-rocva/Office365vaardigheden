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






