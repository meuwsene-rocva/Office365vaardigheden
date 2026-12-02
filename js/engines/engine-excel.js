(function (global) {
  'use strict';

  const ENGINE_NAME = 'excel';
  const DISPLAY_NAME = 'Microsoft Excel';
  const ACCENT_COLOR = '#107C41';

  function getFormulaLib() {
    if (global.O365 && global.O365.ExcelFormula) {
      return global.O365.ExcelFormula;
    }
    if (typeof require === 'function') {
      try {
        return require('./excel-formula.js');
      } catch (_err) {}
    }
    return null;
  }

  function escapeHtml(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function colIdxToLetter(idx) {
    let n = idx + 1;
    let out = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rows = Math.max(4, Math.min(12, Number(cfg.rows) || 7));
    const cols = Math.max(3, Math.min(8, Number(cfg.cols) || 5));
    const cells = {};

    const rawCells = cfg.cells && typeof cfg.cells === 'object' ? cfg.cells : {
      A1: { raw: 'Post', header: true },
      B1: { raw: 'Bedrag', header: true },
      A2: { raw: 'Reiskosten' },
      B2: { raw: 45 },
      A3: { raw: 'Materialen' },
      B3: { raw: 85 },
      A4: { raw: 'Lunch overleg' },
      B4: { raw: 30 },
      A5: { raw: 'Totaal', header: true },
      B5: { raw: '' },
    };

    const keys = Object.keys(rawCells);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i].toUpperCase();
      const entry = rawCells[keys[i]];
      if (entry && typeof entry === 'object') {
        cells[k] = {
          raw: entry.raw !== undefined ? entry.raw : '',
          format: String(entry.format || 'general'),
          header: Boolean(entry.header),
          locked: Boolean(entry.locked),
        };
      } else {
        cells[k] = { raw: entry, format: 'general', header: false, locked: false };
      }
    }

    return {
      sheetName: String(cfg.sheetName || 'Blad1'),
      activeTab: String(cfg.initialTab || 'start'),
      rows,
      cols,
      cells,
      selectedCell: String(cfg.selectedCell || 'B5').toUpperCase(),
      tableFormatted: Boolean(cfg.tableFormatted),
      sortState: cfg.sortState ? cloneDeep(cfg.sortState) : null,
      filterState: cfg.filterState ? cloneDeep(cfg.filterState) : null,
      conditionalFormat: cfg.conditionalFormat ? cloneDeep(cfg.conditionalFormat) : null,
      dataValidation: cfg.dataValidation ? cloneDeep(cfg.dataValidation) : null,
      chart: cfg.chart ? cloneDeep(cfg.chart) : null,
      pivot: cfg.pivot ? cloneDeep(cfg.pivot) : null,
      goalSeek: cfg.goalSeek ? cloneDeep(cfg.goalSeek) : null,
      sheetProtected: Boolean(cfg.sheetProtected),
      frozenTopRow: Boolean(cfg.frozenTopRow),
      autoFilledCells: [],
    };
  }

  function parseRawScalar(input) {
    if (typeof input === 'number') {
      return input;
    }
    const str = String(input === null || input === undefined ? '' : input).trim();
    if (str === '' || str.startsWith('=')) {
      return str;
    }
    const normalized = str.replace(',', '.');
    if (/^[+-]?\d+(?:\.\d+)?$/.test(normalized)) {
      return Number(normalized);
    }
    return str;
  }

  function computeSheet(state) {
    const EF = getFormulaLib();
    const computed = {};

    function evalCell(ref, visited) {
      const key = String(ref || '').replace(/\$/g, '').toUpperCase();
      if (computed[key] && !visited.has(key)) {
        return computed[key];
      }
      const cell = state.cells[key];
      if (!cell || cell.raw === '' || cell.raw === null || cell.raw === undefined) {
        return { value: '', error: null, isFormula: false, usedFunctions: [], referencedCells: [], ast: null };
      }
      const raw = cell.raw;
      if (typeof raw === 'string' && raw.trim().startsWith('=')) {
        if (!EF) {
          return { value: '#NAAM?', error: '#NAAM?', isFormula: true, usedFunctions: [], referencedCells: [], ast: null };
        }
        if (visited.has(key)) {
          return { value: '#VERW!', error: '#VERW!', isFormula: true, usedFunctions: [], referencedCells: [], ast: null };
        }
        const nextVisited = new Set(visited);
        nextVisited.add(key);
        const res = EF.evaluate(
          raw.trim(),
          function (depRef, childVis) {
            const dep = evalCell(depRef, childVis || nextVisited);
            return dep.error ? dep.error : dep.value;
          },
          nextVisited
        );
        return {
          value: res.error ? res.error : res.value,
          error: res.error,
          isFormula: true,
          usedFunctions: res.usedFunctions || [],
          referencedCells: res.referencedCells || [],
          ast: res.ast,
        };
      }
      const parsedVal = parseRawScalar(raw);
      return { value: parsedVal, error: null, isFormula: false, usedFunctions: [], referencedCells: [], ast: null };
    }

    for (let r = 1; r <= state.rows; r += 1) {
      for (let c = 0; c < state.cols; c += 1) {
        const ref = colIdxToLetter(c) + String(r);
        computed[ref] = evalCell(ref, new Set());
      }
    }
    return computed;
  }

  function formatDisplayValue(val, fmt) {
    if (Array.isArray(val)) {
      return val.slice(0, 4).join(', ') + (val.length > 4 ? '…' : '');
    }
    if (val === '' || val === null || val === undefined) {
      return '';
    }
    if (typeof val === 'boolean') {
      return val ? 'WAAR' : 'ONWAAR';
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      if (fmt === 'currency') {
        return '€ ' + val.toFixed(2).replace('.', ',');
      }
      if (fmt === 'percent') {
        return (val * 100).toFixed(1).replace('.', ',') + '%';
      }
      if (fmt === 'integer') {
        return String(Math.round(val));
      }
      return Number.isInteger(val) ? String(val) : String(Math.round(val * 100) / 100).replace('.', ',');
    }
    return String(val);
  }

  function valueMatches(actual, expected, tolerance) {
    if (expected === undefined) return true;
    const tol = Number.isFinite(tolerance) ? tolerance : 0.05;
    if (typeof expected === 'number') {
      return typeof actual === 'number' && Number.isFinite(actual) && Math.abs(actual - expected) <= tol;
    }
    if (Array.isArray(actual)) {
      return actual.join(', ').toLowerCase().indexOf(String(expected).toLowerCase()) !== -1;
    }
    return String(actual === null || actual === undefined ? '' : actual).trim().toLowerCase() === String(expected).trim().toLowerCase();
  }

  function evaluateSingleRule(state, computed, rule) {
    if (!rule || typeof rule !== 'object') {
      return false;
    }
    switch (rule.type) {
      case 'cellFormula': {
        const ref = String(rule.cell || '').toUpperCase();
        const cell = state.cells[ref];
        const comp = computed[ref];
        if (!cell || !comp || comp.error) return false;
        if (rule.mustBeFormula !== false && !comp.isFormula) return false;
        if (Array.isArray(rule.requiredFunctions) && rule.requiredFunctions.length > 0) {
          const allUsed = rule.requiredFunctions.every(function (fn) {
            return comp.usedFunctions.indexOf(String(fn).toUpperCase()) !== -1;
          });
          if (!allUsed) return false;
        }
        if (Array.isArray(rule.anyFunctionOf) && rule.anyFunctionOf.length > 0) {
          const anyUsed = rule.anyFunctionOf.some(function (fn) {
            return comp.usedFunctions.indexOf(String(fn).toUpperCase()) !== -1;
          });
          if (!anyUsed) return false;
        }
        if (Array.isArray(rule.requiredRefs) && rule.requiredRefs.length > 0) {
          const allRefs = rule.requiredRefs.every(function (r) {
            return comp.referencedCells.indexOf(String(r).toUpperCase()) !== -1;
          });
          if (!allRefs) return false;
        }
        if (rule.requireAbsoluteRef && String(cell.raw || '').indexOf('$') === -1) {
          return false;
        }
        return valueMatches(comp.value, rule.expectedValue, rule.tolerance);
      }
      case 'cellValue': {
        const ref = String(rule.cell || '').toUpperCase();
        const comp = computed[ref];
        if (!comp || comp.error) return false;
        return valueMatches(comp.value, rule.expectedValue, rule.tolerance);
      }
      case 'cellNoError': {
        const ref = String(rule.cell || '').toUpperCase();
        const comp = computed[ref];
        return Boolean(comp && !comp.error && comp.value !== '');
      }
      case 'cellFormat': {
        const targets = Array.isArray(rule.cells) ? rule.cells : [rule.cell];
        return targets.length > 0 && targets.every(function (r) {
          const c = state.cells[String(r || '').toUpperCase()];
          return Boolean(c && c.format === rule.format);
        });
      }
      case 'tableFormatted':
        return state.tableFormatted === true;
      case 'sorted':
        return Boolean(state.sortState && (!rule.col || state.sortState.col === rule.col) && (!rule.dir || state.sortState.dir === rule.dir));
      case 'filtered':
        return Boolean(state.filterState && state.filterState.value && (!rule.value || state.filterState.value.toLowerCase() === String(rule.value).toLowerCase()));
      case 'conditionalFormat':
        return Boolean(state.conditionalFormat && (!rule.op || state.conditionalFormat.op === rule.op));
      case 'dataValidation':
        return Boolean(state.dataValidation && (!rule.validationType || state.dataValidation.type === rule.validationType));
      case 'chart': {
        if (!state.chart) return false;
        const tOk = !rule.chartType || state.chart.type === rule.chartType;
        const titleOk = !rule.titleIncludes || String(state.chart.title || '').toLowerCase().indexOf(String(rule.titleIncludes).toLowerCase()) !== -1;
        const altOk = !rule.altTextMinLength || String(state.chart.altText || '').trim().length >= Number(rule.altTextMinLength);
        return tOk && titleOk && altOk;
      }
      case 'pivot': {
        if (!state.pivot) return false;
        const rOk = !rule.rowField || state.pivot.rowField === rule.rowField;
        const aOk = !rule.agg || state.pivot.agg === rule.agg;
        const sOk = !rule.slicerValue || String(state.pivot.slicerValue || '').toLowerCase() === String(rule.slicerValue).toLowerCase();
        return rOk && aOk && sOk;
      }
      case 'goalSeek':
        return Boolean(state.goalSeek && state.goalSeek.solved === true);
      case 'sheetProtected':
        return state.sheetProtected === true;
      case 'frozenTopRow':
        return state.frozenTopRow === true;
      case 'sheetRenamed':
        return state.sheetName.toLowerCase().indexOf(String(rule.includes || '').toLowerCase()) !== -1;
      default:
        return false;
    }
  }

  function evaluateMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const computed = computeSheet(state);
    const statusMap = {};
    const keys = Object.keys(rules);
    let allPassed = keys.length > 0;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const ok = evaluateSingleRule(state, computed, rules[k]);
      statusMap[k] = ok;
      if (!ok) {
        allPassed = false;
      }
    }
    return { statusMap, allPassed, computed };
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;

    function sync(feedbackMsg, feedbackType) {
      if (destroyed) return;
      render();
      const res = evaluateMission(state, cfg);
      if (api && typeof api.updateChecklist === 'function') {
        api.updateChecklist(res.statusMap);
      }
      if (feedbackMsg && api && typeof api.showFeedback === 'function') {
        api.showFeedback(feedbackMsg, feedbackType || 'info');
      }
      if (res.allPassed && !completed) {
        completed = true;
        if (api && typeof api.completeMission === 'function') {
          api.completeMission({
            summary: cfg.completionSummary || 'Top gedaan in Microsoft Excel! Alle formules en analyses kloppen.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function commitCellValue(ref, rawInput) {
      const key = String(ref || state.selectedCell).toUpperCase();
      if (state.sheetProtected && state.cells[key] && state.cells[key].locked) {
        recordErr('Deze cel is beveiligd (werkbladbeveiliging actief). Hef eerst de beveiliging op of bewerk een ontgrendelde cel.');
        return;
      }
      const trimmed = String(rawInput === null || rawInput === undefined ? '' : rawInput).trim();
      // Check data validation if active
      if (state.dataValidation && !trimmed.startsWith('=') && trimmed !== '') {
        const dv = state.dataValidation;
        if (dv.type === 'number') {
          const num = Number(trimmed.replace(',', '.'));
          if (!Number.isFinite(num) || (dv.min !== undefined && num < dv.min) || (dv.max !== undefined && num > dv.max)) {
            recordErr('Gegevensvalidatie geweigerd: voer een geldig getal in tussen ' + dv.min + ' en ' + dv.max + '.');
            return;
          }
        }
      }

      const prev = state.cells[key] || { format: 'general', header: false, locked: false };
      state.cells[key] = Object.assign({}, prev, { raw: parseRawScalar(trimmed) });

      // Check anti-hardcoding feedback if rule demands formula on this cell
      const checks = (cfg && cfg.checks) || {};
      const checkKeys = Object.keys(checks);
      for (let i = 0; i < checkKeys.length; i += 1) {
        const rule = checks[checkKeys[i]];
        if (rule && rule.type === 'cellFormula' && String(rule.cell || '').toUpperCase() === key && rule.mustBeFormula !== false) {
          if (trimmed !== '' && !trimmed.startsWith('=')) {
            recordErr('Let op: typ geen los getal over, maar gebruik een echte Excel-formule die begint met "=" (bijvoorbeeld =SOM(...) of =ALS(...)).');
            render();
            return;
          }
        }
      }

      const computed = computeSheet(state);
      const cellRes = computed[key];
      if (cellRes && cellRes.error) {
        recordErr('Formulefout in ' + key + ': ' + cellRes.error + '. Controleer je functienaam, celverwijzingen en scheidingstekens (; of ,).');
        render();
        return;
      }
      sync('Cel ' + key + ' bijgewerkt.');
    }

    function applyAutoFillDown() {
      const EF = getFormulaLib();
      const match = /^([A-Z]+)(\d+)$/.exec(state.selectedCell);
      if (!match) return;
      const col = match[1];
      const startRow = parseInt(match[2], 10);
      const srcCell = state.cells[state.selectedCell];
      if (!srcCell || !String(srcCell.raw || '').trim().startsWith('=')) {
        recordErr('Selecteer eerst een cel met een formule (met "=") voordat je Doorvoeren gebruikt.');
        return;
      }
      let filled = 0;
      for (let r = startRow + 1; r <= state.rows; r += 1) {
        const labelCell = state.cells['A' + r];
        if (!labelCell || !labelCell.raw || String(labelCell.raw).toLowerCase().indexOf('totaal') !== -1) {
          break;
        }
        const targetRef = col + String(r);
        const shifted = EF ? EF.shiftReferences(String(srcCell.raw), r - startRow, 0) : String(srcCell.raw);
        const prev = state.cells[targetRef] || { format: srcCell.format, header: false, locked: false };
        state.cells[targetRef] = Object.assign({}, prev, { raw: shifted, format: srcCell.format });
        state.autoFilledCells.push(targetRef);
        filled += 1;
      }
      if (filled === 0) {
        recordErr('Er zijn geen onderliggende gegevensrijen gevonden om door te voeren.');
        return;
      }
      sync('Vulgreep uitgevoerd: formule doorgevoerd naar ' + filled + ' onderliggende cel(len).', 'success');
    }

    function sortDataRows(colLetter, dir) {
      const dataRows = [];
      for (let r = 2; r <= state.rows; r += 1) {
        const aVal = state.cells['A' + r] ? state.cells['A' + r].raw : '';
        if (!aVal || String(aVal).toLowerCase().indexOf('totaal') !== -1 || String(aVal).toLowerCase().indexOf('gemiddelde') !== -1) {
          continue;
        }
        const rowObj = { rowNum: r, cells: [] };
        for (let c = 0; c < state.cols; c += 1) {
          const ref = colIdxToLetter(c) + String(r);
          rowObj.cells.push(state.cells[ref] ? cloneDeep(state.cells[ref]) : { raw: '', format: 'general', header: false, locked: false });
        }
        dataRows.push(rowObj);
      }
      const computed = computeSheet(state);
      const sortColIdx = colLetter.charCodeAt(0) - 65;
      dataRows.sort(function (ra, rb) {
        const va = computed[colLetter + ra.rowNum] ? computed[colLetter + ra.rowNum].value : ra.cells[sortColIdx].raw;
        const vb = computed[colLetter + rb.rowNum] ? computed[colLetter + rb.rowNum].value : rb.cells[sortColIdx].raw;
        const cmp = (typeof va === 'number' && typeof vb === 'number')
          ? va - vb
          : String(va).localeCompare(String(vb), 'nl');
        return dir === 'desc' ? -cmp : cmp;
      });
      for (let i = 0; i < dataRows.length; i += 1) {
        const targetRow = dataRows[i].rowNum;
        // Write back in sequential order of original data row indices
        const destRow = i + 2;
        for (let c = 0; c < state.cols; c += 1) {
          state.cells[colIdxToLetter(c) + String(destRow)] = dataRows[i].cells[c];
        }
        void targetRow;
      }
      state.sortState = { col: colLetter, dir };
      sync('Gegevens gesorteerd op kolom ' + colLetter + ' (' + (dir === 'desc' ? 'hoog → laag' : 'laag → hoog') + ').');
    }

    function renderSvgChart(computed) {
      if (!state.chart) return '';
      const items = [];
      for (let r = 2; r <= state.rows; r += 1) {
        const lbl = computed['A' + r] ? String(computed['A' + r].value || '') : '';
        if (!lbl || lbl.toLowerCase().indexOf('totaal') !== -1 || lbl.toLowerCase().indexOf('gemiddelde') !== -1) continue;
        // Pick first numeric column B..E
        let numVal = null;
        for (let c = 1; c < state.cols; c += 1) {
          const v = computed[colIdxToLetter(c) + r] ? computed[colIdxToLetter(c) + r].value : null;
          if (typeof v === 'number' && Number.isFinite(v)) {
            numVal = v;
            break;
          }
        }
        if (numVal !== null) {
          items.push({ label: lbl.slice(0, 12), val: Math.max(0, numVal) });
        }
      }
      const maxV = Math.max.apply(null, items.map(function (it) { return it.val; }).concat([10]));
      const bars = items.map(function (it, idx) {
        const x = 30 + idx * 64;
        const h = Math.round((it.val / maxV) * 110);
        const y = 135 - h;
        return (
          '<rect x="' + x + '" y="' + y + '" width="40" height="' + h + '" rx="4" fill="#107C41"/>' +
          '<text x="' + (x + 20) + '" y="152" text-anchor="middle" font-size="10" fill="#2B3440">' + escapeHtml(it.label) + '</text>' +
          '<text x="' + (x + 20) + '" y="' + Math.max(12, y - 4) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#107C41">' + Math.round(it.val) + '</text>'
        );
      }).join('');

      return (
        '<div class="excel-card">' +
          '<strong>Grafiek (' + escapeHtml(state.chart.type) + '): ' + escapeHtml(state.chart.title || 'Grafiektitel') + '</strong>' +
          '<svg class="excel-chart-svg" viewBox="0 0 360 165" role="img" aria-label="' + escapeHtml(state.chart.altText || state.chart.title || 'Excel-grafiek') + '">' +
            '<line x1="20" y1="135" x2="345" y2="135" stroke="#C2CCD8" stroke-width="1"/>' +
            bars +
          '</svg>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<input type="text" class="sim-input" data-xinput="chart-title" value="' + escapeHtml(state.chart.title || '') + '" placeholder="Grafiektitel..." aria-label="Grafiektitel">' +
            '<input type="text" class="sim-input" data-xinput="chart-alt" value="' + escapeHtml(state.chart.altText || '') + '" placeholder="Alt-tekst grafiek..." aria-label="Alt-tekst grafiek">' +
          '</div>' +
        '</div>'
      );
    }

    function renderPivotCard(computed) {
      if (!state.pivot) return '';
      const groups = Object.create(null);
      const uniqueGroups = [];
      for (let r = 2; r <= state.rows; r += 1) {
        const gKey = computed['A' + r] ? String(computed['A' + r].value || '') : '';
        if (!gKey || gKey.toLowerCase().indexOf('totaal') !== -1) continue;
        if (uniqueGroups.indexOf(gKey) === -1) uniqueGroups.push(gKey);
        if (state.pivot.slicerValue && gKey.toLowerCase() !== state.pivot.slicerValue.toLowerCase()) continue;
        const valCell = computed['B' + r] && typeof computed['B' + r].value === 'number'
          ? computed['B' + r].value
          : (computed['C' + r] && typeof computed['C' + r].value === 'number' ? computed['C' + r].value : 0);
        if (!groups[gKey]) groups[gKey] = { sum: 0, count: 0 };
        groups[gKey].sum += valCell;
        groups[gKey].count += 1;
      }
      const rowsHtml = Object.keys(groups).map(function (k) {
        const g = groups[k];
        const outVal = state.pivot.agg === 'AVERAGE' ? (g.sum / g.count).toFixed(1) : state.pivot.agg === 'COUNT' ? g.count : g.sum;
        return '<tr><td>' + escapeHtml(k) + '</td><td>' + escapeHtml(outVal) + '</td></tr>';
      }).join('');

      const slicerBtns = uniqueGroups.map(function (ug) {
        const active = state.pivot.slicerValue && state.pivot.slicerValue.toLowerCase() === ug.toLowerCase();
        return '<button type="button" class="sim-btn" data-xact="pivot-slicer" data-val="' + escapeHtml(ug) + '" aria-pressed="' + Boolean(active) + '">' + escapeHtml(ug) + '</button>';
      }).join('');

      return (
        '<div class="excel-card">' +
          '<strong>Draaitabel (' + escapeHtml(state.pivot.agg) + ') + Slicer</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" class="sim-btn" data-xact="pivot-slicer" data-val="" aria-pressed="' + (!state.pivot.slicerValue) + '">Alle</button>' +
            slicerBtns +
          '</div>' +
          '<table class="word-table"><thead><tr><th>Rijlabel</th><th>Waarde (' + escapeHtml(state.pivot.agg) + ')</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
        '</div>'
      );
    }

    function renderToolbar() {
      switch (state.activeTab) {
        case 'start':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Excel Start-werkbalk">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="format" data-val="currency">€ Valuta</button>' +
                '<button type="button" class="sim-btn" data-xact="format" data-val="percent">% Procent</button>' +
                '<button type="button" class="sim-btn" data-xact="format" data-val="general">Standaard</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="autofill">Doorvoeren (Vulgreep)</button>' +
                '<button type="button" class="sim-btn" data-xact="format-table" aria-pressed="' + state.tableFormatted + '">Opmaken als tabel</button>' +
                '<button type="button" class="sim-btn" data-xact="cond-fmt" aria-pressed="' + Boolean(state.conditionalFormat) + '">Voorwaardelijke opmaak</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="freeze-top" aria-pressed="' + state.frozenTopRow + '">Bovenste rij blokkeren</button>' +
              '</div>' +
            '</div>'
          );

        case 'invoegen':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Excel Invoegen-werkbalk">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-xact="chart" data-val="bar">Kolomgrafiek</button>' +
                '<button type="button" class="sim-btn" data-xact="chart" data-val="line">Lijngrafiek</button>' +
                '<button type="button" class="sim-btn" data-xact="chart" data-val="pie">Cirkelgrafiek</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="pivot" data-val="SUM">Draaitabel (SOM)</button>' +
                '<button type="button" class="sim-btn" data-xact="pivot" data-val="AVERAGE">Draaitabel (GEMIDDELDE)</button>' +
                '<button type="button" class="sim-btn" data-xact="pivot" data-val="COUNT">Draaitabel (AANTAL)</button>' +
              '</div>' +
            '</div>'
          );

        case 'gegevens':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Excel Gegevens-werkbalk">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="sort" data-val="B:asc">Sorteer B (A-Z / 0-9)</button>' +
                '<button type="button" class="sim-btn" data-xact="sort" data-val="B:desc">Sorteer B (Z-A / 9-0)</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<input type="text" class="sim-input" data-xinput="filter-val" value="' + escapeHtml((state.filterState && state.filterState.value) || '') + '" placeholder="Filter op tekst in A/B..." aria-label="Filterwaarde">' +
                '<button type="button" class="sim-btn" data-xact="apply-filter">Filter toepassen</button>' +
                '<button type="button" class="sim-btn" data-xact="clear-filter">Filter wissen</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="data-validation" aria-pressed="' + Boolean(state.dataValidation) + '">Gegevensvalidatie (1–100)</button>' +
                '<button type="button" class="sim-btn" data-xact="goal-seek">Doelzoeken uitvoeren</button>' +
              '</div>' +
            '</div>'
          );

        case 'controleren':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Excel Controleren en Werkblad">' +
              '<div class="sim-toolbar-group">' +
                '<input type="text" class="sim-input" data-xinput="sheet-name" value="' + escapeHtml(state.sheetName) + '" aria-label="Werkbladnaam">' +
                '<button type="button" class="sim-btn" data-xact="rename-sheet">Tabblad hernoemen</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-xact="protect-sheet" aria-pressed="' + state.sheetProtected + '">Blad beveiligen</button>' +
              '</div>' +
            '</div>'
          );

        default:
          return '';
      }
    }

    function render() {
      const computed = computeSheet(state);
      const selCellObj = state.cells[state.selectedCell] || { raw: '', format: 'general' };
      const tabs = [
        { id: 'start', label: 'Start' },
        { id: 'invoegen', label: 'Invoegen' },
        { id: 'gegevens', label: 'Gegevens' },
        { id: 'controleren', label: 'Controleren & Blad' },
      ];
      const tabsHtml = tabs.map(function (t) {
        return '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (state.activeTab === t.id) + '" data-xtab="' + t.id + '">' + t.label + '</button>';
      }).join('');

      let headerCols = '<th></th>';
      for (let c = 0; c < state.cols; c += 1) {
        headerCols += '<th scope="col">' + colIdxToLetter(c) + '</th>';
      }

      let bodyRows = '';
      for (let r = 1; r <= state.rows; r += 1) {
        // Optional row filter (keep row 1 header & totals)
        if (state.filterState && state.filterState.value && r > 1) {
          const needle = state.filterState.value.toLowerCase();
          const aText = String((computed['A' + r] && computed['A' + r].value) || '').toLowerCase();
          const bText = String((computed['B' + r] && computed['B' + r].value) || '').toLowerCase();
          const cText = String((computed['C' + r] && computed['C' + r].value) || '').toLowerCase();
          if (aText.indexOf('totaal') === -1 && aText.indexOf(needle) === -1 && bText.indexOf(needle) === -1 && cText.indexOf(needle) === -1) {
            continue;
          }
        }
        let rowCells = '<th scope="row">' + r + '</th>';
        for (let c = 0; c < state.cols; c += 1) {
          const ref = colIdxToLetter(c) + String(r);
          const cellObj = state.cells[ref] || { raw: '', format: 'general', header: false };
          const comp = computed[ref] || { value: '', error: null };
          const disp = comp.error ? comp.error : formatDisplayValue(comp.value, cellObj.format);
          const classes = ['excel-cell-btn'];
          if (ref === state.selectedCell) classes.push('is-selected');
          if (cellObj.header || r === 1) classes.push('is-header');
          if (state.tableFormatted && r > 1 && r % 2 === 0) classes.push('is-table-styled');
          if (typeof comp.value === 'number') classes.push('is-num');
          if (comp.error) classes.push('is-error');
          if (state.conditionalFormat && typeof comp.value === 'number' && r > 1) {
            const thr = Number(state.conditionalFormat.threshold);
            if (comp.value >= thr) classes.push('is-cond-pass');
            else classes.push('is-cond-warn');
          }
          rowCells += '<td><button type="button" class="' + classes.join(' ') + '" role="gridcell" data-cell-ref="' + ref + '" aria-selected="' + (ref === state.selectedCell) + '">' + escapeHtml(disp) + '</button></td>';
        }
        bodyRows += '<tr>' + rowCells + '</tr>';
      }

      const extrasHtml = [renderSvgChart(computed), renderPivotCard(computed)].filter(Boolean).join('');

      containerEl.innerHTML =
        '<div class="sim-app" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar">' +
            '<span class="sim-titlebar__title">' + DISPLAY_NAME + ' — ' + escapeHtml(state.sheetName) + '.xlsx</span>' +
            '<span class="sim-titlebar__meta">Ondersteunt NL &amp; EN formules (=SOM / =SUM, ; of ,)' + (state.sheetProtected ? ' · Beveiligd' : '') + '</span>' +
          '</div>' +
          '<div class="sim-ribbon-tabs" role="tablist" aria-label="Excel-lint">' + tabsHtml + '</div>' +
          renderToolbar() +
          '<div class="excel-formulabar">' +
            '<span class="excel-namebox" aria-label="Geselecteerde cel">' + escapeHtml(state.selectedCell) + '</span>' +
            '<span class="excel-fx" aria-hidden="true">fx</span>' +
            '<input type="text" class="sim-input excel-formula-input" data-xinput="formula" value="' + escapeHtml(selCellObj.raw) + '" placeholder="Typ een getal of formule, bijv. =SOM(B2:B4)" aria-label="Formulebalk voor cel ' + escapeHtml(state.selectedCell) + '">' +
            '<button type="button" class="sim-btn sim-btn--primary" data-xact="commit-formula">Invoeren</button>' +
          '</div>' +
          '<div class="excel-grid-scroll">' +
            '<table class="excel-grid" role="grid" aria-label="Excel werkblad ' + escapeHtml(state.sheetName) + '">' +
              '<thead><tr>' + headerCols + '</tr></thead>' +
              '<tbody>' + bodyRows + '</tbody>' +
            '</table>' +
          '</div>' +
          (extrasHtml ? '<div class="excel-extras">' + extrasHtml + '</div>' : '') +
          '<div class="sim-statusbar">' +
            '<span>Tabblad: <strong>' + escapeHtml(state.sheetName) + '</strong>' + (state.frozenTopRow ? ' · Rij 1 geblokkeerd' : '') + (state.dataValidation ? ' · Validatie actief' : '') + '</span>' +
            '<span>' + (state.goalSeek && state.goalSeek.solved ? 'Doelzoeken opgelost' : 'Selecteer een cel en voer een formule in via de formulebalk') + '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const tabBtns = containerEl.querySelectorAll('[data-xtab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function () {
          state.activeTab = this.getAttribute('data-xtab');
          render();
        });
      }

      const cellBtns = containerEl.querySelectorAll('[data-cell-ref]');
      for (let i = 0; i < cellBtns.length; i += 1) {
        cellBtns[i].addEventListener('click', function () {
          state.selectedCell = this.getAttribute('data-cell-ref');
          render();
          const fInput = containerEl.querySelector('[data-xinput="formula"]');
          if (fInput) fInput.focus();
        });
      }

      const fInput = containerEl.querySelector('[data-xinput="formula"]');
      if (fInput) {
        fInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            commitCellValue(state.selectedCell, this.value);
          }
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-xact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function () {
          const act = this.getAttribute('data-xact');
          const val = this.getAttribute('data-val');
          if (act === 'commit-formula') {
            const inp = containerEl.querySelector('[data-xinput="formula"]');
            commitCellValue(state.selectedCell, inp ? inp.value : '');
          } else if (act === 'format') {
            const cell = state.cells[state.selectedCell] || { raw: '', format: 'general', header: false, locked: false };
            cell.format = val;
            state.cells[state.selectedCell] = cell;
            sync('Getalnotatie van ' + state.selectedCell + ' ingesteld op ' + val + '.');
          } else if (act === 'autofill') {
            applyAutoFillDown();
          } else if (act === 'format-table') {
            state.tableFormatted = !state.tableFormatted;
            sync(state.tableFormatted ? 'Gegevensbereik opgemaakt als officiële Excel-tabel.' : 'Tabelopmaak verwijderd.');
          } else if (act === 'cond-fmt') {
            const thr = (cfg.defaultCondThreshold !== undefined) ? Number(cfg.defaultCondThreshold) : 5.5;
            state.conditionalFormat = state.conditionalFormat ? null : { op: '>=', threshold: thr };
            sync(state.conditionalFormat ? 'Voorwaardelijke opmaak toegepast (groen bij ≥ ' + thr + ').' : 'Voorwaardelijke opmaak verwijderd.');
          } else if (act === 'freeze-top') {
            state.frozenTopRow = !state.frozenTopRow;
            sync(state.frozenTopRow ? 'Bovenste koprij geblokkeerd.' : 'Blokkering opgeheven.');
          } else if (act === 'chart') {
            state.chart = {
              type: val || 'bar',
              title: (state.chart && state.chart.title) || 'Overzicht ' + state.sheetName,
              altText: (state.chart && state.chart.altText) || '',
            };
            sync('Grafiek ingevoegd. Pas eventueel de titel en alt-tekst aan.');
          } else if (act === 'pivot') {
            state.pivot = { rowField: 'A', valueField: 'B', agg: val || 'SUM', slicerValue: '' };
            sync('Draaitabel aangemaakt met aggregatie ' + (val || 'SUM') + '.');
          } else if (act === 'pivot-slicer') {
            if (state.pivot) {
              state.pivot.slicerValue = val || '';
              sync(val ? 'Slicer gefilterd op: ' + val : 'Slicer-filter gewist.');
            }
          } else if (act === 'sort') {
            const parts = String(val || 'B:desc').split(':');
            sortDataRows(parts[0], parts[1]);
          } else if (act === 'apply-filter') {
            const inp = containerEl.querySelector('[data-xinput="filter-val"]');
            const fval = inp ? inp.value.trim() : '';
            if (!fval) {
              recordErr('Vul eerst een filterwaarde in voordat je het filter toepast.');
              return;
            }
            state.filterState = { col: 'A', value: fval };
            sync('Filter toegepast op "' + fval + '".');
          } else if (act === 'clear-filter') {
            state.filterState = null;
            sync('Filter gewist; alle rijen zijn weer zichtbaar.');
          } else if (act === 'data-validation') {
            const minV = cfg.validationMin !== undefined ? Number(cfg.validationMin) : 1;
            const maxV = cfg.validationMax !== undefined ? Number(cfg.validationMax) : 100;
            state.dataValidation = state.dataValidation ? null : { type: 'number', min: minV, max: maxV };
            sync(state.dataValidation ? 'Gegevensvalidatie actief (getallen ' + minV + ' t/m ' + maxV + ').' : 'Gegevensvalidatie verwijderd.');
          } else if (act === 'goal-seek') {
            const gsCfg = cfg.goalSeekConfig || { targetCell: 'B5', targetValue: 200, changingCell: 'B2' };
            const tRef = gsCfg.targetCell;
            const cRef = gsCfg.changingCell;
            const tVal = Number(gsCfg.targetValue);
            const before = computeSheet(state)[tRef];
            if (!before || typeof before.value !== 'number') {
              recordErr('Doelzoeken vereist een geldige formule met numerieke uitkomst in doelcel ' + tRef + '.');
              return;
            }
            const delta = tVal - before.value;
            const curChanging = Number((state.cells[cRef] && state.cells[cRef].raw) || 0);
            state.cells[cRef] = Object.assign({}, state.cells[cRef] || { format: 'general' }, { raw: Math.round((curChanging + delta) * 100) / 100 });
            state.goalSeek = { targetCell: tRef, targetValue: tVal, changingCell: cRef, solved: true };
            sync('Doelzoeken geslaagd: cel ' + cRef + ' aangepast om doelwaarde ' + tVal + ' in ' + tRef + ' te bereiken!', 'success');
          } else if (act === 'rename-sheet') {
            const inp = containerEl.querySelector('[data-xinput="sheet-name"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Een werkbladnaam mag niet leeg zijn.');
              return;
            }
            state.sheetName = nm;
            sync('Werkblad hernoemd naar "' + nm + '".');
          } else if (act === 'protect-sheet') {
            state.sheetProtected = !state.sheetProtected;
            sync(state.sheetProtected ? 'Werkbladbeveiliging ingeschakeld.' : 'Werkbladbeveiliging uitgeschakeld.');
          }
        });
      }

      const chartTitleEl = containerEl.querySelector('[data-xinput="chart-title"]');
      if (chartTitleEl) {
        chartTitleEl.addEventListener('change', function () {
          if (state.chart) {
            state.chart.title = this.value.trim();
            sync('Grafiektitel bijgewerkt.');
          }
        });
      }
      const chartAltEl = containerEl.querySelector('[data-xinput="chart-alt"]');
      if (chartAltEl) {
        chartAltEl.addEventListener('change', function () {
          if (state.chart) {
            state.chart.altText = this.value.trim();
            sync('Alt-tekst van de grafiek bijgewerkt.');
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        render();
      },
      destroy: function () {
        destroyed = true;
        containerEl.innerHTML = '';
      },
      getState: function () {
        return cloneDeep(state);
      },
      evaluate: function () {
        return evaluateMission(state, cfg);
      },
    };
  }

  const ExcelEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    computeSheet,
    evaluateMission,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.ExcelEngine = ExcelEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, ExcelEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = ExcelEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExcelEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
