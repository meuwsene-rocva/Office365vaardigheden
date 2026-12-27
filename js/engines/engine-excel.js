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

  const EXCEL_LABELS = {
    format: {
      general: 'Standaard',
      currency: 'Valuta',
      percent: 'Percentage',
      number: 'Getal',
      integer: 'Geheel getal',
      date: 'Datum',
    },
    agg: {
      SUM: 'Som',
      AVERAGE: 'Gemiddelde',
      COUNT: 'Aantal',
      MAX: 'Maximum',
      MIN: 'Minimum',
    },
    chart: {
      bar: 'Kolomgrafiek',
      line: 'Lijngrafiek',
      pie: 'Cirkelgrafiek',
    },
    orientation: {
      portrait: 'Staand',
      landscape: 'Liggend',
    },
  };

  function formatExcelLabel(category, value) {
    const map = EXCEL_LABELS[category];
    const key = String(value === null || value === undefined ? '' : value);
    return (map && map[key]) || key;
  }

  function parseCellRefStatic(ref) {
    const m = /^([A-Z]+)(\d+)$/.exec(String(ref || '').toUpperCase());
    if (!m) return null;
    let col = 0;
    for (let i = 0; i < m[1].length; i += 1) col = col * 26 + (m[1].charCodeAt(i) - 64);
    return { col: col - 1, row: parseInt(m[2], 10) };
  }

  function detectAutoRange(selectedCell, computed) {
    const cur = parseCellRefStatic(selectedCell);
    if (!cur || !computed) return null;
    const col = colIdxToLetter(cur.col);
    let r = cur.row - 1;
    while (r >= 1 && !(computed[col + r] && typeof computed[col + r].value === 'number')) r -= 1;
    const end = r;
    while (r >= 1 && computed[col + r] && typeof computed[col + r].value === 'number') r -= 1;
    const start = r + 1;
    if (end >= 1 && start <= end) {
      return col + start + ':' + col + end;
    }
    let c = cur.col - 1;
    while (c >= 0 && !(computed[colIdxToLetter(c) + cur.row] && typeof computed[colIdxToLetter(c) + cur.row].value === 'number')) c -= 1;
    const cEnd = c;
    while (c >= 0 && computed[colIdxToLetter(c) + cur.row] && typeof computed[colIdxToLetter(c) + cur.row].value === 'number') c -= 1;
    if (cEnd >= 0) {
      return colIdxToLetter(c + 1) + cur.row + ':' + colIdxToLetter(cEnd) + cur.row;
    }
    return null;
  }

  function ico(name, size) {
    const map = {
      save: '<path d="M3 2.5h8l2.5 2.5v8.5H2.5V2.5H3zm1.5 1.5v3h6V4h-6zm0 5.5v3h7v-3h-7z" fill="currentColor"/>',
      undo: '<path d="M6.2 4.2L2.8 7.5l3.4 3.3V8.6h3.2c1.8 0 3.1 1 3.1 2.5 0 .7-.2 1.3-.6 1.8.9-.6 1.6-1.6 1.6-2.9 0-2.3-1.8-3.8-4.2-3.8H6.2V4.2z" fill="currentColor"/>',
      redo: '<path d="M9.8 4.2l3.4 3.3-3.4 3.3V8.6H6.6c-1.8 0-3.1 1-3.1 2.5 0 .7.2 1.3.6 1.8-.9-.6-1.6-1.6-1.6-2.9 0-2.3 1.8-3.8 4.2-3.8h3.1V4.2z" fill="currentColor"/>',
      search: '<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      comment: '<path d="M2.5 3h11a1 1 0 011 1v7a1 1 0 01-1 1H6.5L3 14.5V12H2.5a1 1 0 01-1-1V4a1 1 0 011-1z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
      share: '<path d="M8 2.5L12 6.5H9.5v4h-3v-4H4L8 2.5zM3 12.5h10v1.5H3v-1.5z" fill="currentColor"/>',
      viewNormal: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" stroke-width="1.2"/><line x1="6.5" y1="2.5" x2="6.5" y2="13.5" stroke="currentColor" stroke-width="1.2"/>',
      viewLayout: '<rect x="2.5" y="2" width="11" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="4.5" y1="5" x2="11.5" y2="5" stroke="currentColor" stroke-width="1.2"/><line x1="4.5" y1="8" x2="11.5" y2="8" stroke="currentColor" stroke-width="1.2"/><line x1="4.5" y1="11" x2="9.5" y2="11" stroke="currentColor" stroke-width="1.2"/>',
      viewPagebreak: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="8" y1="2.5" x2="8" y2="13.5" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 1.5"/><line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 1.5"/>',
      chart: '<path d="M2.5 13.5h11M4 11V7.5h2V11H4zm3.5 0V4.5h2V11h-2zm3.5 0V6h2v5h-2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      freeze: '<path d="M8 2v12M2.8 5l10.4 6M13.2 5L2.8 11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/>',
      condfmt: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="3.5" y="4.5" width="4" height="2.5" fill="currentColor"/><rect x="8.5" y="8.5" width="4" height="2.5" fill="currentColor" opacity="0.55"/>',
      table: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2" y="2.5" width="12" height="3.2" fill="currentColor" opacity="0.8"/><line x1="6.5" y1="5.7" x2="6.5" y2="13.5" stroke="currentColor" stroke-width="1.1"/><line x1="2" y1="9.5" x2="14" y2="9.5" stroke="currentColor" stroke-width="1.1"/>',
      fill: '<path d="M8 2.5v8.5M4.8 8.2L8 11.5l3.2-3.3M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
      sort: '<path d="M5 3v10M2.8 10.5L5 13l2.2-2.5M11 13V3M8.8 5.5L11 3l2.2 2.5" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
      pivot: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" stroke-width="1.2"/><line x1="6" y1="2.5" x2="6" y2="13.5" stroke="currentColor" stroke-width="1.2"/><path d="M9 11h3v-3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      paste: '<rect x="2.5" y="2.5" width="8.5" height="11.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="4.8" y="1.3" width="4" height="2.4" rx=".7" fill="currentColor"/><rect x="7.6" y="6.4" width="6.4" height="8.3" rx="1" fill="#ffffff" stroke="currentColor" stroke-width="1.2"/><path d="M9.2 9h3.2M9.2 11h3.2M9.2 13h2" stroke="currentColor" stroke-width=".9"/>',
      cut: '<circle cx="4.6" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="11.4" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5.9 10.4L11 2.2M10.1 10.4L5 2.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
      copy: '<rect x="5.2" y="4.8" width="8.3" height="9.4" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M3.3 11.2V3.2c0-.7.5-1.3 1.2-1.3h5.9" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
      painter: '<rect x="2.3" y="1.8" width="10" height="4.2" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M12.3 3.9h1.3v3.6H8v2.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><rect x="6.8" y="9.6" width="2.4" height="5" rx=".8" fill="currentColor"/>',
      borders: '<rect x="2.5" y="2.5" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1.4 1.4"/><path d="M8 2.5v11M2.5 8h11" stroke="currentColor" stroke-width="1" stroke-dasharray="1.4 1.4"/><path d="M2 13.5h12" stroke="currentColor" stroke-width="2"/>',
      bucket: '<path d="M6.8 1.8l5 5-4.7 4.7a1 1 0 01-1.4 0L2.2 8a1 1 0 010-1.4z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M2.6 7.3h8.6" stroke="currentColor" stroke-width="1.1"/><path d="M13.3 8.6s1.3 1.6 1.3 2.4a1.3 1.3 0 01-2.6 0c0-.8 1.3-2.4 1.3-2.4z" fill="currentColor"/>',
      fontColor: '<path d="M4.2 11.6L8 2.2l3.8 9.4M5.6 8.3h4.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
      alignLeft: '<path d="M2.5 3.5h11M2.5 6.5h7M2.5 9.5h11M2.5 12.5h7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      alignCenter: '<path d="M2.5 3.5h11M4.5 6.5h7M2.5 9.5h11M4.5 12.5h7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      alignRight: '<path d="M2.5 3.5h11M6.5 6.5h7M2.5 9.5h11M6.5 12.5h7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      alignTop: '<path d="M2.5 2.5h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 13.5V5.2M5.6 7.6L8 5.2l2.4 2.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      alignMiddle: '<path d="M2.5 8h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 1.8v4M6.2 4L8 5.8 9.8 4M8 14.2v-4M6.2 12L8 10.2 9.8 12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
      alignBottom: '<path d="M2.5 13.5h11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 2.5v8.3M5.6 8.4L8 10.8l2.4-2.4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      wrap: '<path d="M2.5 3.5h11M2.5 7.5h9a2 2 0 010 4H8.2M9.8 9.8l-1.7 1.7 1.7 1.7M2.5 11.5h3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      merge: '<rect x="1.5" y="3.5" width="13" height="9" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M4 8h8M5.8 6.2L4 8l1.8 1.8M10.2 6.2L12 8l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
      currency: '<path d="M11.6 4.3A4.2 4.2 0 004.8 8a4.2 4.2 0 006.8 3.7M3 7h6.2M3 9.1h6.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      percent: '<path d="M12.6 3.4l-9.2 9.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="4.7" cy="4.7" r="1.7" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="11.3" cy="11.3" r="1.7" fill="none" stroke="currentColor" stroke-width="1.2"/>',
      thousands: '<text x="8" y="10.8" font-size="6.6" font-weight="700" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">000</text>',
      decInc: '<path d="M1.3 4.2h4M2.9 2.6L1.3 4.2l1.6 1.6" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><text x="7" y="6.4" font-size="5.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">,0</text><text x="4.6" y="14.2" font-size="5.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">,00</text>',
      decDec: '<text x="4.6" y="6.4" font-size="5.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">,00</text><path d="M10.7 12.2h4M13.1 10.6l1.6 1.6-1.6 1.6" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><text x="3.6" y="14.2" font-size="5.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">,0</text>',
      cellStyles: '<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><rect x="3.3" y="4.3" width="4.2" height="3.2" fill="#c6efce"/><rect x="8.5" y="4.3" width="4.2" height="3.2" fill="#ffeb9c"/><rect x="3.3" y="8.5" width="4.2" height="3.2" fill="#ffc7ce"/><rect x="8.5" y="8.5" width="4.2" height="3.2" fill="currentColor" opacity=".45"/>',
      insertCells: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M1.8 8h12.4M6.5 2.5v11" stroke="currentColor" stroke-width="1"/><path d="M10.6 4.3v6.4M7.4 7.5h6.4" stroke="#107C41" stroke-width="1.6" stroke-linecap="round"/>',
      deleteCells: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M1.8 8h12.4M6.5 2.5v11" stroke="currentColor" stroke-width="1"/><path d="M8.4 5.2l4.4 4.6M12.8 5.2l-4.4 4.6" stroke="#C42B1C" stroke-width="1.6" stroke-linecap="round"/>',
      formatCells: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M1.8 6h12.4M1.8 9.6h12.4M6.5 2.5v11" stroke="currentColor" stroke-width="1"/><rect x="6.5" y="6" width="7.7" height="3.6" fill="currentColor" opacity=".3"/>',
      autosum: '<path d="M12.2 3.2H4l4.6 4.8L4 12.8h8.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      eraser: '<path d="M9.4 2.6l3.9 3.9-6.4 6.4H4.3l-1.6-1.6a1 1 0 010-1.4z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M5.8 6.2l3.9 3.9M7.4 12.9h6.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
      sortFilter: '<path d="M1.8 3h7.4L6.4 6.5v4.2l-1.8 1V6.5z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M12.2 3.5v9.2M10.2 10.7l2 2 2-2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
      sortAZ: '<text x="1.4" y="7" font-size="6.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">A</text><text x="1.4" y="14.6" font-size="6.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">Z</text><path d="M12 2.5v10.8M9.8 11.1l2.2 2.3 2.2-2.3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
      sortZA: '<text x="1.4" y="7" font-size="6.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">Z</text><text x="1.4" y="14.6" font-size="6.6" font-weight="700" font-family="Segoe UI, Arial, sans-serif" fill="currentColor">A</text><path d="M12 2.5v10.8M9.8 11.1l2.2 2.3 2.2-2.3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
      filter: '<path d="M2.2 3h11.6L9.4 8.3v4.4l-2.8 1.4V8.3z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
      filterClear: '<path d="M2.2 3h9.6L8.2 7.6v4.6l-2.4 1.2V7.6z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.6 9.4l3.4 3.4M14 9.4l-3.4 3.4" stroke="#C42B1C" stroke-width="1.3" stroke-linecap="round"/>',
      check: '<path d="M3 8.6l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      cancel: '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      chartLine: '<path d="M2.5 13.5h11M3 11l3.4-4 3 2.4L13.5 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      chartPie: '<path d="M7.4 3a5.4 5.4 0 105.6 5.6H7.4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 1.6a5.2 5.2 0 015.4 5.4H9z" fill="currentColor"/>',
      chartRec: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M4.5 11V8.5M7 11V5.5M9.5 11V7M12 11V4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      tableIns: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><rect x="1.8" y="2.5" width="12.4" height="3" fill="currentColor" opacity=".75"/><path d="M1.8 9h12.4M6 5.5v8M10 5.5v8" stroke="currentColor" stroke-width="1"/>',
      orient: '<rect x="4" y="1.5" width="8" height="13" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="1.5" y="6" width="11" height="7" rx="1" fill="#ffffff" stroke="currentColor" stroke-width="1.2" opacity=".9"/>',
      gridlines: '<rect x="2" y="2.5" width="12" height="11" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M2 6.2h12M2 9.8h12M6 2.5v11M10 2.5v11" stroke="currentColor" stroke-width=".8"/>',
      validation: '<rect x="1.8" y="2.5" width="9.4" height="10" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M8.6 11.2l2 2 3.8-4.6" fill="none" stroke="#107C41" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      whatif: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M4.4 10.5l2.4-3 2 1.6 2.8-4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      logic: '<path d="M2.5 4h5l2.5 4-2.5 4h-5M10 8h3.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      fxIco: '<text x="8" y="12" font-size="10" font-style="italic" font-family="Cambria, Georgia, serif" text-anchor="middle" fill="currentColor">fx</text>',
      lock: '<rect x="3.5" y="7" width="9" height="7" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" fill="none" stroke="currentColor" stroke-width="1.2"/>',
      rename: '<path d="M2.5 13.5l.6-2.8 7.6-7.6 2.2 2.2-7.6 7.6z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.6 4.2l2.2 2.2" stroke="currentColor" stroke-width="1.2"/>',
      eye: '<path d="M1.5 8s2.5-4.4 6.5-4.4S14.5 8 14.5 8s-2.5 4.4-6.5 4.4S1.5 8 1.5 8z" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/>',
      zoomIco: '<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.4 10.4L14 14M5 7h4M7 5v4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
    };
    const px = size || 14;
    return '<svg class="sim-ico" width="' + px + '" height="' + px + '" viewBox="0 0 16 16" aria-hidden="true">' + (map[name] || '') + '</svg>';
  }

  function toggleCellRefAbsolute(formulaStr, caretPos) {
    const str = String(formulaStr === null || formulaStr === undefined ? '' : formulaStr);
    const pos = Math.max(0, Math.min(str.length, Number.isFinite(caretPos) ? caretPos : str.length));
    const re = /(\$?)([A-Za-z]+)(\$?)(\d+)/g;
    let m = re.exec(str);
    while (m) {
      const start = m.index;
      const end = start + m[0].length;
      if (pos >= start && pos <= end) {
        const hasCol = m[1] === '$';
        const col = m[2].toUpperCase();
        const hasRow = m[3] === '$';
        const row = m[4];
        let nextRef;
        if (!hasCol && !hasRow) nextRef = '$' + col + '$' + row;
        else if (hasCol && hasRow) nextRef = col + '$' + row;
        else if (!hasCol && hasRow) nextRef = '$' + col + row;
        else nextRef = col + row;
        const nextText = str.slice(0, start) + nextRef + str.slice(end);
        return { text: nextText, caretPos: start + nextRef.length, changed: true };
      }
      m = re.exec(str);
    }
    return { text: str, caretPos: pos, changed: false };
  }

  function buildChartSvgMarkup(chart, items) {
    const cType = (chart && chart.type) || 'bar';
    const safeItems = Array.isArray(items) && items.length > 0 ? items : [{ label: 'Gegevens', val: 0 }];
    const maxV = Math.max.apply(null, safeItems.map(function (it) { return it.val; }).concat([10]));
    const ariaLbl = escapeHtml((chart && (chart.altText || chart.title)) || 'Excel-grafiek');

    if (cType === 'line') {
      const count = safeItems.length;
      const stepX = count > 1 ? Math.round(280 / (count - 1)) : 0;
      const pts = safeItems.map(function (it, idx) {
        const x = count > 1 ? 40 + idx * stepX : 180;
        const y = Math.round(130 - (it.val / maxV) * 100);
        return { x, y, label: it.label, val: it.val };
      });
      const polyPoints = pts.map(function (p) { return p.x + ',' + p.y; }).join(' ');
      const dotsAndLabels = pts.map(function (p) {
        return (
          '<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#107C41" stroke="#FFFFFF" stroke-width="1.5"/>' +
          '<text x="' + p.x + '" y="' + Math.max(12, p.y - 8) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#107C41">' + Math.round(p.val) + '</text>' +
          '<text x="' + p.x + '" y="152" text-anchor="middle" font-size="10" fill="#2B3440">' + escapeHtml(p.label) + '</text>'
        );
      }).join('');
      return (
        '<svg class="excel-chart-svg" data-chart-type="line" viewBox="0 0 360 165" role="img" aria-label="' + ariaLbl + '">' +
          '<line x1="24" y1="30" x2="340" y2="30" stroke="#E2E8F0" stroke-width="1"/>' +
          '<line x1="24" y1="80" x2="340" y2="80" stroke="#E2E8F0" stroke-width="1"/>' +
          '<line x1="24" y1="130" x2="340" y2="130" stroke="#C2CCD8" stroke-width="1.2"/>' +
          '<polyline fill="none" stroke="#107C41" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="' + polyPoints + '"/>' +
          dotsAndLabels +
        '</svg>'
      );
    }

    if (cType === 'pie') {
      const palette = ['#107C41', '#185ABD', '#D97706', '#C43E1C', '#7719AA', '#038387'];
      const total = safeItems.reduce(function (acc, it) { return acc + Math.max(0, it.val); }, 0) || 1;
      const cx = 92;
      const cy = 84;
      const r = 62;
      const stepY = Math.min(22, Math.floor(136 / Math.max(1, safeItems.length)));
      const startY = safeItems.length > 6 ? 20 : 26;
      const legFontSize = safeItems.length > 7 ? 9.5 : 10.5;
      const boxSize = safeItems.length > 7 ? 9 : 11;
      let startAngle = -Math.PI / 2;
      const slices = safeItems.map(function (it, idx) {
        const frac = Math.max(0, it.val) / total;
        const color = palette[idx % palette.length];
        const pct = Math.round(frac * 100);
        let shape = '';
        if (frac >= 0.999) {
          shape = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + color + '"/>';
        } else if (frac > 0) {
          const endAngle = startAngle + frac * Math.PI * 2;
          const x1 = (cx + r * Math.cos(startAngle)).toFixed(2);
          const y1 = (cy + r * Math.sin(startAngle)).toFixed(2);
          const x2 = (cx + r * Math.cos(endAngle)).toFixed(2);
          const y2 = (cy + r * Math.sin(endAngle)).toFixed(2);
          const largeArc = frac > 0.5 ? 1 : 0;
          shape = '<path d="M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + color + '" stroke="#FFFFFF" stroke-width="1.5"/>';
          startAngle = endAngle;
        }
        const ly = startY + idx * stepY;
        const legend =
          '<rect x="176" y="' + (ly - boxSize + 2) + '" width="' + boxSize + '" height="' + boxSize + '" rx="2" fill="' + color + '"/>' +
          '<text x="191" y="' + ly + '" font-size="' + legFontSize + '" fill="#1E293B">' + escapeHtml(it.label) + ' (' + pct + '%)</text>';
        return shape + legend;
      }).join('');
      return (
        '<svg class="excel-chart-svg" data-chart-type="pie" viewBox="0 0 360 165" role="img" aria-label="' + ariaLbl + '">' +
          slices +
        '</svg>'
      );
    }

    const barCount = safeItems.length;
    const plotLeft = 24;
    const plotWidth = 316;
    const slotW = Math.min(64, Math.floor(plotWidth / Math.max(1, barCount)));
    const barW = Math.max(16, Math.min(40, slotW - 14));
    const barFontSize = barCount > 6 ? 8.5 : 10;
    const bars = safeItems.map(function (it, idx) {
      const x = plotLeft + idx * slotW + Math.round((slotW - barW) / 2);
      const h = Math.round((it.val / maxV) * 110);
      const y = 135 - h;
      const cxBar = x + Math.round(barW / 2);
      const lbl = barCount > 6 ? String(it.label || '').slice(0, 7) : String(it.label || '');
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="4" fill="#107C41"/>' +
        '<text x="' + cxBar + '" y="152" text-anchor="middle" font-size="' + barFontSize + '" fill="#2B3440">' + escapeHtml(lbl) + '</text>' +
        '<text x="' + cxBar + '" y="' + Math.max(12, y - 4) + '" text-anchor="middle" font-size="' + barFontSize + '" font-weight="700" fill="#107C41">' + Math.round(it.val) + '</text>'
      );
    }).join('');

    return (
      '<svg class="excel-chart-svg" data-chart-type="bar" viewBox="0 0 360 165" role="img" aria-label="' + ariaLbl + '">' +
        '<line x1="20" y1="135" x2="345" y2="135" stroke="#C2CCD8" stroke-width="1"/>' +
        bars +
      '</svg>'
    );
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
      activeSheetId: 'primary',
      primarySheetBackup: null,
      extraSheets: Array.isArray(cfg.extraSheets) ? cloneDeep(cfg.extraSheets) : [],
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

  function getWorkbookOtherSheets(state) {
    const others = [];
    if (!state || typeof state !== 'object') return others;
    const activeId = state.activeSheetId || 'primary';
    if (activeId !== 'primary' && state.primarySheetBackup) {
      others.push(Object.assign({ id: 'primary' }, state.primarySheetBackup));
    }
    const extras = Array.isArray(state.extraSheets) ? state.extraSheets : [];
    for (let i = 0; i < extras.length; i += 1) {
      const sh = extras[i];
      if (sh && sh.id !== activeId) {
        others.push(sh);
      }
    }
    return others;
  }

  function rewriteCrossSheetRefs(rawFormula, currentSheetName, otherSheets) {
    const src = String(rawFormula || '');
    if (src.indexOf('!') === -1) return src;
    const curLow = String(currentSheetName || '').trim().toLowerCase();
    let out = '';
    let i = 0;
    let inStr = false;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '"') {
        inStr = !inStr;
        out += ch;
        i += 1;
        continue;
      }
      if (inStr) {
        out += ch;
        i += 1;
        continue;
      }
      const tail = src.slice(i);
      const prevCh = i > 0 ? src[i - 1] : '';
      const atBoundary = !prevCh || !/[A-Za-z0-9_$.']/.test(prevCh);
      if (atBoundary) {
        const m = /^(?:'([^']+)'|([A-Za-zÀ-ÿ0-9_.-]+))!(\$?[A-Za-z]{1,3}\$?[1-9]\d*)(?:\s*:\s*(?:(?:'[^']+'|[A-Za-zÀ-ÿ0-9_.-]+)!)?(\$?[A-Za-z]{1,3}\$?[1-9]\d*))?/.exec(tail);
        if (m) {
          const targetName = String(m[1] || m[2] || '').trim();
          const targetLow = targetName.toLowerCase();
          const ref1 = m[3];
          const ref2 = m[4] || '';
          if (targetLow === curLow) {
            out += ref1 + (ref2 ? ':' + ref2 : '');
          } else {
            let foundIdx = -1;
            for (let s = 0; s < otherSheets.length; s += 1) {
              if (String(otherSheets[s].sheetName || '').trim().toLowerCase() === targetLow) {
                foundIdx = s;
                break;
              }
            }
            if (foundIdx === -1) {
              out += '#VERW!';
            } else {
              const offset = (foundIdx + 1) * 100000;
              const shiftRow = function (rTok) {
                const rm = /^(\$?[A-Za-z]{1,3}\$?)([1-9]\d*)$/.exec(rTok);
                if (!rm) return rTok;
                return rm[1] + String(parseInt(rm[2], 10) + offset);
              };
              out += shiftRow(ref1) + (ref2 ? ':' + shiftRow(ref2) : '');
            }
          }
          i += m[0].length;
          continue;
        }
      }
      out += ch;
      i += 1;
    }
    return out;
  }

  function computeSheet(state) {
    const EF = getFormulaLib();
    const otherSheets = getWorkbookOtherSheets(state);
    const allSheets = [state].concat(otherSheets);
    const caches = allSheets.map(function () { return {}; });

    function evalSheetCell(sheetIdx, ref, globalVisited) {
      const sheetObj = allSheets[sheetIdx];
      if (!sheetObj || !sheetObj.cells) {
        return { value: '#VERW!', error: '#VERW!', isFormula: false, usedFunctions: [], referencedCells: [], ast: null };
      }
      const key = String(ref || '').replace(/\$/g, '').toUpperCase();
      const visitToken = String(sheetIdx) + '!' + key;
      const sheetCache = caches[sheetIdx];
      if (sheetCache[key] && !globalVisited.has(visitToken)) {
        return sheetCache[key];
      }
      const cell = sheetObj.cells[key];
      if (!cell || cell.raw === '' || cell.raw === null || cell.raw === undefined) {
        return { value: '', error: null, isFormula: false, usedFunctions: [], referencedCells: [], ast: null };
      }
      const raw = cell.raw;
      if (typeof raw === 'string' && raw.trim().startsWith('=')) {
        if (!EF) {
          return { value: '#NAAM?', error: '#NAAM?', isFormula: true, usedFunctions: [], referencedCells: [], ast: null };
        }
        if (globalVisited.has(visitToken)) {
          return { value: '#VERW!', error: '#VERW!', isFormula: true, usedFunctions: [], referencedCells: [], ast: null };
        }
        const nextGlobal = new Set(globalVisited);
        nextGlobal.add(visitToken);
        const sheetOthers = allSheets.filter(function (_s, idx) { return idx !== sheetIdx; });
        const rewritten = rewriteCrossSheetRefs(raw.trim(), sheetObj.sheetName, sheetOthers);
        const localVisited = new Set();
        localVisited.add(key);
        const res = EF.evaluate(
          rewritten,
          function (depRef) {
            const cleanDep = String(depRef || '').replace(/\$/g, '').toUpperCase();
            const dm = /^([A-Z]+)(\d+)$/.exec(cleanDep);
            if (dm) {
              const rowNum = parseInt(dm[2], 10);
              if (rowNum >= 100000) {
                const relIdx = Math.floor(rowNum / 100000) - 1;
                const realRow = rowNum % 100000;
                const targetSheet = sheetOthers[relIdx];
                const targetGlobalIdx = targetSheet ? allSheets.indexOf(targetSheet) : -1;
                if (targetGlobalIdx === -1 || realRow <= 0) return '#VERW!';
                const crossDep = evalSheetCell(targetGlobalIdx, dm[1] + String(realRow), nextGlobal);
                return crossDep.error ? crossDep.error : crossDep.value;
              }
            }
            const dep = evalSheetCell(sheetIdx, cleanDep, nextGlobal);
            return dep.error ? dep.error : dep.value;
          },
          localVisited
        );
        const mappedRefs = (res.referencedCells || []).map(function (rc) {
          const rm = /^([A-Z]+)(\d+)$/.exec(String(rc || ''));
          if (rm && parseInt(rm[2], 10) >= 100000) {
            const rowNum = parseInt(rm[2], 10);
            const relIdx = Math.floor(rowNum / 100000) - 1;
            const realRow = rowNum % 100000;
            const targetSheet = sheetOthers[relIdx];
            if (targetSheet && realRow > 0) {
              return String(targetSheet.sheetName || '').toUpperCase() + '!' + rm[1] + String(realRow);
            }
          }
          return rc;
        });
        return {
          value: res.error ? res.error : res.value,
          error: res.error,
          isFormula: true,
          usedFunctions: res.usedFunctions || [],
          referencedCells: mappedRefs,
          ast: res.ast,
        };
      }
      const parsedVal = parseRawScalar(raw);
      return { value: parsedVal, error: null, isFormula: false, usedFunctions: [], referencedCells: [], ast: null };
    }

    const computed = caches[0];
    for (let r = 1; r <= state.rows; r += 1) {
      for (let c = 0; c < state.cols; c += 1) {
        const ref = colIdxToLetter(c) + String(r);
        computed[ref] = evalSheetCell(0, ref, new Set());
      }
    }
    return computed;
  }

  // Nederlandse notatie met duizendtalscheidingsteken (1.234,50), zoals Excel met landinstelling NL.
  function formatNlThousands(num, decimals) {
    const fixed = Math.abs(num).toFixed(decimals);
    const parts = fixed.split('.');
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (num < 0 ? '-' : '') + intPart + (parts[1] ? ',' + parts[1] : '');
  }

  function formatDisplayValue(val, fmt, decOverride) {
    if (Array.isArray(val)) {
      const rendered = val.slice(0, 4).map(function (item) {
        return Array.isArray(item) ? item.join(' | ') : item;
      });
      return rendered.join(', ') + (val.length > 4 ? '…' : '');
    }
    if (val === '' || val === null || val === undefined) {
      return '';
    }
    if (typeof val === 'boolean') {
      return val ? 'WAAR' : 'ONWAAR';
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      const hasDec = Number.isInteger(decOverride) && decOverride >= 0;
      if (fmt === 'currency') {
        return '€ ' + formatNlThousands(val, hasDec ? decOverride : 2);
      }
      if (fmt === 'percent') {
        return (val * 100).toFixed(hasDec ? decOverride : 1).replace('.', ',') + '%';
      }
      if (fmt === 'number') {
        return formatNlThousands(val, hasDec ? decOverride : 2);
      }
      if (fmt === 'integer') {
        return hasDec ? val.toFixed(decOverride).replace('.', ',') : String(Math.round(val));
      }
      if (hasDec) return val.toFixed(decOverride).replace('.', ',');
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
      const flatStr = actual.map(function (item) {
        return Array.isArray(item) ? item.join(', ') : item;
      }).join(', ');
      return flatStr.toLowerCase().indexOf(String(expected).toLowerCase()) !== -1;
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
        const EF = getFormulaLib();
        const canonFn = function (fn) {
          return EF && typeof EF.canonicalizeFunctionName === 'function'
            ? EF.canonicalizeFunctionName(fn)
            : String(fn || '').toUpperCase();
        };
        const reqFns = Array.isArray(rule.requiredFunctions)
          ? rule.requiredFunctions
          : (rule.fn ? [rule.fn] : []);
        if (reqFns.length > 0) {
          const allUsed = reqFns.every(function (fn) {
            return comp.usedFunctions.indexOf(canonFn(fn)) !== -1;
          });
          if (!allUsed) return false;
        }
        if (Array.isArray(rule.anyFunctionOf) && rule.anyFunctionOf.length > 0) {
          const anyUsed = rule.anyFunctionOf.some(function (fn) {
            return comp.usedFunctions.indexOf(canonFn(fn)) !== -1;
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
        if (Array.isArray(rule.alsoRequireFormulaCells) && rule.alsoRequireFormulaCells.length > 0) {
          const allAlsoOk = rule.alsoRequireFormulaCells.every(function (otherRaw) {
            const otherRef = String(otherRaw || '').toUpperCase();
            const cellObj = state.cells && state.cells[otherRef];
            if (!cellObj) return false;
            const otherComp = computed && computed[otherRef];
            if (otherComp) {
              return otherComp.isFormula === true && !otherComp.error;
            }
            if (typeof cellObj.isFormula === 'boolean') {
              return cellObj.isFormula === true && !cellObj.error;
            }
            const rawStr = typeof cellObj.raw === 'string' ? cellObj.raw.trim() : '';
            if (!rawStr.startsWith('=')) return false;
            if (EF && typeof EF.evaluate === 'function') {
              const probe = EF.evaluate(rawStr, function (dep) {
                const depKey = String(dep || '').replace(/\$/g, '').toUpperCase();
                const depComp = computed && computed[depKey];
                if (depComp) return depComp.error ? depComp.error : depComp.value;
                const depCell = state.cells && state.cells[depKey];
                return depCell && depCell.raw !== undefined ? parseRawScalar(depCell.raw) : '';
              }, new Set([otherRef]));
              return !probe.error;
            }
            return !cellObj.error;
          });
          if (!allAlsoOk) return false;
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
        const vOk = !rule.valueField || state.pivot.valueField === rule.valueField;
        const aOk = !rule.agg || state.pivot.agg === rule.agg;
        const sOk = !rule.slicerValue || String(state.pivot.slicerValue || '').toLowerCase() === String(rule.slicerValue).toLowerCase();
        return rOk && vOk && aOk && sOk;
      }
      case 'goalSeek': {
        if (!state.goalSeek || state.goalSeek.solved !== true) return false;
        const tol = Number.isFinite(rule.tolerance) ? rule.tolerance : 0.5;
        if (rule.targetCell) {
          const tCell = String(rule.targetCell).toUpperCase();
          if (String(state.goalSeek.targetCell || '').toUpperCase() !== tCell) return false;
          if (rule.targetValue !== undefined) {
            const comp = computed[tCell];
            if (!comp || typeof comp.value !== 'number' || !Number.isFinite(comp.value)) return false;
            if (Math.abs(comp.value - Number(rule.targetValue)) > tol) return false;
          }
        } else if (rule.targetValue !== undefined) {
          const tCell = String(state.goalSeek.targetCell || '').toUpperCase();
          const comp = tCell ? computed[tCell] : null;
          const achieved = comp && typeof comp.value === 'number' && Number.isFinite(comp.value)
            ? comp.value
            : Number(state.goalSeek.targetValue);
          if (!Number.isFinite(achieved) || Math.abs(achieved - Number(rule.targetValue)) > tol) {
            return false;
          }
        }
        return true;
      }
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

  function getPrimarySheetState(state) {
    if (!state || typeof state !== 'object') return state;
    if (!state.activeSheetId || state.activeSheetId === 'primary' || !state.primarySheetBackup) {
      return state;
    }
    const curId = state.activeSheetId;
    const syncedExtras = (Array.isArray(state.extraSheets) ? state.extraSheets : []).map(function (sh) {
      if (!sh || sh.id !== curId) return sh;
      return Object.assign({}, sh, {
        sheetName: state.sheetName,
        rows: state.rows,
        cols: state.cols,
        cells: state.cells,
        selectedCell: state.selectedCell,
        tableFormatted: state.tableFormatted,
        sortState: state.sortState,
        filterState: state.filterState,
        conditionalFormat: state.conditionalFormat,
        dataValidation: state.dataValidation,
        chart: state.chart,
        pivot: state.pivot,
        goalSeek: state.goalSeek,
        sheetProtected: state.sheetProtected,
        frozenTopRow: state.frozenTopRow,
        autoFilledCells: state.autoFilledCells,
      });
    });
    return Object.assign({}, state, state.primarySheetBackup, {
      activeSheetId: 'primary',
      primarySheetBackup: null,
      extraSheets: syncedExtras,
    });
  }

  function evaluateMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const evalState = getPrimarySheetState(state);
    const computed = computeSheet(evalState);
    const statusMap = {};
    const keys = Object.keys(rules);
    let allPassed = keys.length > 0;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const ok = evaluateSingleRule(evalState, computed, rules[k]);
      statusMap[k] = ok;
      if (!ok) {
        allPassed = false;
      }
    }
    return { statusMap, allPassed, computed };
  }

  function getOpenTabsForMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const evalState = getPrimarySheetState(state);
    const computed = computeSheet(evalState);
    const openTabs = {};
    const keys = Object.keys(rules);
    for (let i = 0; i < keys.length; i += 1) {
      const rule = rules[keys[i]];
      if (!rule || evaluateSingleRule(evalState, computed, rule)) continue;
      switch (rule.type) {
        case 'cellFormula':
          openTabs.formules = true;
          break;
        case 'cellFormat':
        case 'tableFormatted':
        case 'conditionalFormat':
          openTabs.start = true;
          break;
        case 'chart':
        case 'pivot':
          openTabs.invoegen = true;
          break;
        case 'sorted':
        case 'filtered':
        case 'dataValidation':
        case 'goalSeek':
          openTabs.gegevens = true;
          break;
        case 'sheetProtected':
        case 'sheetRenamed':
          openTabs.controleren = true;
          break;
        case 'frozenTopRow':
          openTabs.beeld = true;
          break;
        default:
          break;
      }
    }
    return openTabs;
  }

  const EXCEL_SYNTAX_HINTS = {
    SOM: 'SOM(getal1; [getal2]; …) — telt cellen of een bereik op, bijv. =SOM(B2:B5)',
    SUM: 'SOM(getal1; [getal2]; …) — telt cellen of een bereik op, bijv. =SOM(B2:B5)',
    GEMIDDELDE: 'GEMIDDELDE(getal1; [getal2]; …) — berekent het rekenkundig gemiddelde van een bereik',
    AVERAGE: 'GEMIDDELDE(getal1; [getal2]; …) — berekent het rekenkundig gemiddelde van een bereik',
    ALS: 'ALS(logische_test; waarde_als_waar; [waarde_als_onwaar]) — kiest een uitkomst op basis van een voorwaarde',
    IF: 'ALS(logische_test; waarde_als_waar; [waarde_als_onwaar]) — kiest een uitkomst op basis van een voorwaarde',
    AANTAL: 'AANTAL(waarde1; [waarde2]; …) — telt hoeveel cellen een getal bevatten',
    COUNT: 'AANTAL(waarde1; [waarde2]; …) — telt hoeveel cellen een getal bevatten',
    AANTALARG: 'AANTALARG(waarde1; [waarde2]; …) — telt alle niet-lege cellen (tekst én getallen)',
    COUNTA: 'AANTALARG(waarde1; [waarde2]; …) — telt alle niet-lege cellen (tekst én getallen)',
    'AANTAL.LEEG': 'AANTAL.LEEG(bereik) — telt het aantal lege cellen in een bereik',
    COUNTBLANK: 'AANTAL.LEEG(bereik) — telt het aantal lege cellen in een bereik',
    'AANTAL.ALS': 'AANTAL.ALS(bereik; criterium) — telt cellen die aan een voorwaarde voldoen',
    COUNTIF: 'AANTAL.ALS(bereik; criterium) — telt cellen die aan een voorwaarde voldoen',
    'AANTAL.ALS.VOORWAARDEN': 'AANTAL.ALS.VOORWAARDEN(criteriabereik1; criterium1; [criteriabereik2; criterium2]; …) — telt op meerdere voorwaarden',
    COUNTIFS: 'AANTAL.ALS.VOORWAARDEN(criteriabereik1; criterium1; [criteriabereik2; criterium2]; …) — telt op meerdere voorwaarden',
    'SOM.ALS': 'SOM.ALS(bereik; criterium; [optelbereik]) — telt alleen waarden op die aan de voorwaarde voldoen',
    SUMIF: 'SOM.ALS(bereik; criterium; [optelbereik]) — telt alleen waarden op die aan de voorwaarde voldoen',
    'SOM.ALS.VOORWAARDEN': 'SOM.ALS.VOORWAARDEN(optelbereik; criteriabereik1; criterium1; …) — telt op met meerdere voorwaarden',
    SUMIFS: 'SOM.ALS.VOORWAARDEN(optelbereik; criteriabereik1; criterium1; …) — telt op met meerdere voorwaarden',
    'GEMIDDELDE.ALS': 'GEMIDDELDE.ALS(bereik; criterium; [gemiddelde_bereik]) — gemiddelde van cellen die aan de voorwaarde voldoen',
    AVERAGEIF: 'GEMIDDELDE.ALS(bereik; criterium; [gemiddelde_bereik]) — gemiddelde van cellen die aan de voorwaarde voldoen',
    'ALS.VOORWAARDEN': 'ALS.VOORWAARDEN(logische_test1; waarde_als_waar1; [logische_test2; waarde_als_waar2]; …) — test meerdere voorwaarden op volgorde',
    IFS: 'ALS.VOORWAARDEN(logische_test1; waarde_als_waar1; [logische_test2; waarde_als_waar2]; …) — test meerdere voorwaarden op volgorde',
    EN: 'EN(logisch1; [logisch2]; …) — geeft WAAR terug als ALLE voorwaarden waar zijn',
    AND: 'EN(logisch1; [logisch2]; …) — geeft WAAR terug als ALLE voorwaarden waar zijn',
    OF: 'OF(logisch1; [logisch2]; …) — geeft WAAR terug als minstens ÉÉN voorwaarde waar is',
    OR: 'OF(logisch1; [logisch2]; …) — geeft WAAR terug als minstens ÉÉN voorwaarde waar is',
    NIET: 'NIET(logisch) — keert WAAR om naar ONWAAR (en omgekeerd)',
    NOT: 'NIET(logisch) — keert WAAR om naar ONWAAR (en omgekeerd)',
    'VERT.ZOEKEN': 'VERT.ZOEKEN(zoekwaarde; tabelmatrix; kolomindex; [benaderen: ONWAAR]) — zoekt in de eerste kolom',
    VLOOKUP: 'VERT.ZOEKEN(zoekwaarde; tabelmatrix; kolomindex; [benaderen: ONWAAR]) — zoekt in de eerste kolom',
    'X.ZOEKEN': 'X.ZOEKEN(zoekwaarde; zoekmatrix; matrix_retourneren; [indien_niet_gevonden]) — moderne opzoekfunctie',
    XLOOKUP: 'X.ZOEKEN(zoekwaarde; zoekmatrix; matrix_retourneren; [indien_niet_gevonden]) — moderne opzoekfunctie',
    INDEX: 'INDEX(matrix; rij_getal; [kolom_getal]) — haalt een waarde op uit een rij- en kolompositie',
    VERGELIJKEN: 'VERGELIJKEN(zoekwaarde; zoekmatrix; [overeenkomst: 0]) — geeft de positie in een lijst terug',
    MATCH: 'VERGELIJKEN(zoekwaarde; zoekmatrix; [overeenkomst: 0]) — geeft de positie in een lijst terug',
    LINKS: 'LINKS(tekst; [aantal_tekens]) — haalt tekens vanaf het begin (links) uit een tekst',
    LEFT: 'LINKS(tekst; [aantal_tekens]) — haalt tekens vanaf het begin (links) uit een tekst',
    RECHTS: 'RECHTS(tekst; [aantal_tekens]) — haalt tekens vanaf het einde (rechts) uit een tekst',
    RIGHT: 'RECHTS(tekst; [aantal_tekens]) — haalt tekens vanaf het einde (rechts) uit een tekst',
    DEEL: 'DEEL(tekst; begin_getal; aantal_tekens) — haalt een tekstfragment vanaf een startpositie op',
    MID: 'DEEL(tekst; begin_getal; aantal_tekens) — haalt een tekstfragment vanaf een startpositie op',
    HOOFDLETTERS: 'HOOFDLETTERS(tekst) — zet alle letters in een tekst om naar hoofdletters',
    UPPER: 'HOOFDLETTERS(tekst) — zet alle letters in een tekst om naar hoofdletters',
    'KLEINE.LETTERS': 'KLEINE.LETTERS(tekst) — zet alle letters in een tekst om naar kleine letters',
    LOWER: 'KLEINE.LETTERS(tekst) — zet alle letters in een tekst om naar kleine letters',
    LENGTE: 'LENGTE(tekst) — telt het totaal aantal tekens (inclusief spaties) in een tekst',
    LEN: 'LENGTE(tekst) — telt het totaal aantal tekens (inclusief spaties) in een tekst',
    'TEKST.SAMENV': 'TEKST.SAMENV(tekst1; [tekst2]; …) — voegt meerdere teksten of celwaarden samen',
    'TEKST.SAMENVOEGEN': 'TEKST.SAMENV(tekst1; [tekst2]; …) — voegt meerdere teksten of celwaarden samen',
    CONCAT: 'TEKST.SAMENV(tekst1; [tekst2]; …) — voegt meerdere teksten of celwaarden samen',
    CONCATENATE: 'TEKST.SAMENV(tekst1; [tekst2]; …) — voegt meerdere teksten of celwaarden samen',
    'TEKST.COMBINEREN': 'TEKST.COMBINEREN(scheidingsteken; lege_cellen_negeren; tekst1; …) — combineert bereiken met een scheidingsteken',
    TEXTJOIN: 'TEKST.COMBINEREN(scheidingsteken; lege_cellen_negeren; tekst1; …) — combineert bereiken met een scheidingsteken',
    UNIEK: 'UNIEK(matrix) — geeft een lijst met unieke waarden uit een bereik terug',
    UNIQUE: 'UNIEK(matrix) — geeft een lijst met unieke waarden uit een bereik terug',
    SORTEREN: 'SORTEREN(matrix; [sorteerindex]; [sorteervolgorde]) — sorteert waarden dynamisch',
    SORT: 'SORTEREN(matrix; [sorteerindex]; [sorteervolgorde]) — sorteert waarden dynamisch',
    FILTER: 'FILTER(matrix; opnemen; [indien_leeg]) — filtert rijen op basis van een voorwaarde',
    VANDAAG: 'VANDAAG() — geeft de actuele datum terug (zonder argumenten)',
    TODAY: 'VANDAAG() — geeft de actuele datum terug (zonder argumenten)',
    AFRONDEN: 'AFRONDEN(getal; aantal_decimalen) — rondt een getal af op het gekozen aantal decimalen',
    ROUND: 'AFRONDEN(getal; aantal_decimalen) — rondt een getal af op het gekozen aantal decimalen',
    BET: 'BET(rente; aantal_termijnen; huidige_waarde) — berekent de periodieke betaling van een lening',
    PMT: 'BET(rente; aantal_termijnen; huidige_waarde) — berekent de periodieke betaling van een lening',
    MIN: 'MIN(getal1; [getal2]; …) — geeft de kleinste waarde in een bereik terug',
    MAX: 'MAX(getal1; [getal2]; …) — geeft de grootste waarde in een bereik terug',
    'ALS.FOUT': 'ALS.FOUT(waarde; waarde_indien_fout) — vangt formulefouten (zoals #DEEL/0! of #N/B) netjes op',
    IFERROR: 'ALS.FOUT(waarde; waarde_indien_fout) — vangt formulefouten (zoals #DEEL/0! of #N/B) netjes op',
    ISFOUT: 'ISFOUT(waarde) — geeft WAAR terug als een cel of formule een foutwaarde oplevert',
    ISERROR: 'ISFOUT(waarde) — geeft WAAR terug als een cel of formule een foutwaarde oplevert',
    SOMPRODUCT: 'SOMPRODUCT(matrix1; [matrix2]; …) — vermenigvuldigt overeenkomende waarden en telt ze op',
    SUMPRODUCT: 'SOMPRODUCT(matrix1; [matrix2]; …) — vermenigvuldigt overeenkomende waarden en telt ze op',
    'HORIZ.ZOEKEN': 'HORIZ.ZOEKEN(zoekwaarde; tabelmatrix; rij_index_getal; [benaderen: ONWAAR]) — zoekt in de bovenste rij',
    HLOOKUP: 'HORIZ.ZOEKEN(zoekwaarde; tabelmatrix; rij_index_getal; [benaderen: ONWAAR]) — zoekt in de bovenste rij',
    'SPATIES.WISSEN': 'SPATIES.WISSEN(tekst) — verwijdert overbodige voor-, achter- en dubbele spaties',
    TRIM: 'SPATIES.WISSEN(tekst) — verwijdert overbodige voor-, achter- en dubbele spaties',
    BEGINLETTERS: 'BEGINLETTERS(tekst) — geeft elk woord in een tekst een hoofdletter aan het begin',
    PROPER: 'BEGINLETTERS(tekst) — geeft elk woord in een tekst een hoofdletter aan het begin',
    'AFRONDEN.NAAR.BOVEN': 'AFRONDEN.NAAR.BOVEN(getal; aantal_decimalen) — rondt een getal altijd naar boven af',
    ROUNDUP: 'AFRONDEN.NAAR.BOVEN(getal; aantal_decimalen) — rondt een getal altijd naar boven af',
    'AFRONDEN.NAAR.BENEDEN': 'AFRONDEN.NAAR.BENEDEN(getal; aantal_decimalen) — rondt een getal altijd naar beneden af',
    ROUNDDOWN: 'AFRONDEN.NAAR.BENEDEN(getal; aantal_decimalen) — rondt een getal altijd naar beneden af',
    ABS: 'ABS(getal) — geeft de absolute (positieve) waarde van een getal terug',
    WORTEL: 'WORTEL(getal) — berekent de positieve vierkantswortel van een getal',
    SQRT: 'WORTEL(getal) — berekent de positieve vierkantswortel van een getal',
    REST: 'REST(getal; deler) — geeft de rest na gehele deling terug',
    MOD: 'REST(getal; deler) — geeft de rest na gehele deling terug',
    JAAR: 'JAAR(datum) — haalt het jaartal (bijv. 2026) uit een datum',
    YEAR: 'JAAR(datum) — haalt het jaartal (bijv. 2026) uit een datum',
    MAAND: 'MAAND(datum) — haalt het maandnummer (1 t/m 12) uit een datum',
    MONTH: 'MAAND(datum) — haalt het maandnummer (1 t/m 12) uit een datum',
    DAG: 'DAG(datum) — haalt het dagnummer (1 t/m 31) uit een datum',
    DAY: 'DAG(datum) — haalt het dagnummer (1 t/m 31) uit een datum',
  };

  function getActiveSyntaxContext(formulaStr) {
    const raw = String(formulaStr || '').trim();
    if (!raw.startsWith('=')) return null;
    // Strip quoted string contents so parens or semicolons inside "..." don't skew parameter counting
    let sanitized = '';
    let inStr = false;
    for (let i = 0; i < raw.length; i += 1) {
      const ch = raw[i];
      if (ch === '"') {
        inStr = !inStr;
        sanitized += '"';
      } else if (!inStr) {
        sanitized += ch;
      }
    }
    let collapsed = sanitized;
    for (let i = 0; i < 16; i += 1) {
      const next = collapsed.replace(/\([^()]*\)/g, '');
      if (next === collapsed) break;
      collapsed = next;
    }
    const match = /([A-ZÀ-ÿ0-9_.]+)\s*\(([^()]*)$/i.exec(collapsed);
    if (!match) return null;
    const fnKey = match[1].toUpperCase();
    const hint = EXCEL_SYNTAX_HINTS[fnKey] || '';
    if (!hint) return null;
    const tail = match[2] || '';
    let argIndex = 0;
    if (tail.indexOf(';') !== -1) {
      for (let t = 0; t < tail.length; t += 1) {
        if (tail[t] === ';') argIndex += 1;
      }
    } else {
      // English comma separator (skip Dutch decimal comma between two digits, e.g. 5,5)
      for (let t = 0; t < tail.length; t += 1) {
        if (tail[t] === ',') {
          const prevDigit = t > 0 && /\d/.test(tail[t - 1]);
          const nextDigit = t + 1 < tail.length && /\d/.test(tail[t + 1]);
          if (!(prevDigit && nextDigit)) argIndex += 1;
        }
      }
    }
    return { fnKey, hint, argIndex };
  }

  function getExcelSyntaxHint(formulaStr) {
    const ctx = getActiveSyntaxContext(formulaStr);
    return ctx ? ctx.hint : '';
  }

  function buildSyntaxHintHtml(formulaStr) {
    const ctx = getActiveSyntaxContext(formulaStr);
    if (!ctx) return '';
    const sigMatch = /^([A-ZÀ-ÿ0-9_.]+)\(([^)]*)\)([\s\S]*)$/.exec(ctx.hint);
    if (!sigMatch) return escapeHtml(ctx.hint);
    const fnName = sigMatch[1];
    const paramsRaw = sigMatch[2];
    const rest = sigMatch[3];
    if (!paramsRaw.trim()) {
      return escapeHtml(ctx.hint);
    }
    const params = paramsRaw.split(';');
    const activeIdx = Math.max(0, Math.min(ctx.argIndex, params.length - 1));
    const renderedParams = params.map(function (p, idx) {
      const prefix = idx > 0 ? '; ' : '';
      const trimmed = p.trim();
      if (idx === activeIdx) {
        return prefix + '<strong class="excel-syntax-hint__arg-active">' + escapeHtml(trimmed) + '</strong>';
      }
      return prefix + escapeHtml(trimmed);
    }).join('');
    return escapeHtml(fnName) + '(' + renderedParams + ')' + escapeHtml(rest);
  }

  function explainExcelError(code, formulaStr, cellRef) {
    const errCode = String(code || '').trim().toUpperCase();
    const ref = cellRef ? String(cellRef).toUpperCase() : 'deze cel';
    const raw = String(formulaStr || '').trim();
    const formulaCtx = raw ? ' (' + raw + ')' : '';
    switch (errCode) {
      case '#NAAM?':
        return 'Formulefout in ' + ref + ' (#NAAM?)' + formulaCtx + ': Excel herkent de functienaam of losse tekst niet. Controleer de spelling (bijv. =SOM, =ALS, =VERT.ZOEKEN) en zet tekst altijd tussen dubbele aanhalingstekens ("tekst").';
      case '#DEEL/0!':
        return 'Formulefout in ' + ref + ' (#DEEL/0!)' + formulaCtx + ': deling door nul of door een lege cel. Controleer je deler of voorkom de fout met =ALS(deler=0;0;teller/deler).';
      case '#WAARDE!':
        return 'Formulefout in ' + ref + ' (#WAARDE!)' + formulaCtx + ': er staat tekst of een ongeschikt gegevenstype in een rekensom (bijv. tekst × getal). Controleer of de gebruikte cellen echte getallen bevatten.';
      case '#VERW!':
        return 'Formulefout in ' + ref + ' (#VERW!)' + formulaCtx + ': ongeldige of verschoven celverwijzing (of een kringverwijzing / kolomindex buiten het zoekbereik). Controleer je celbereik en kolomnummer.';
      case '#N/B':
        return 'Formulefout in ' + ref + ' (#N/B)' + formulaCtx + ': de zoekwaarde is niet gevonden in het opgegeven bereik. Controleer de spelling, het bereik en of je ONWAAR/0 gebruikt voor een exacte match.';
      default:
        return 'Formulefout in ' + ref + ' (' + (errCode || 'FOUT') + ')' + formulaCtx + ': controleer je functienaam, celverwijzingen en scheidingstekens (; of ,).';
    }
  }

  const EXCEL_INTELLISENSE_CATALOG = [
    { name: 'SOM', sig: 'SOM(getal1; [getal2]; …)', desc: 'Telt alle getallen in een celbereik op' },
    { name: 'GEMIDDELDE', sig: 'GEMIDDELDE(getal1; [getal2]; …)', desc: 'Berekent het rekenkundig gemiddelde' },
    { name: 'MIN', sig: 'MIN(getal1; [getal2]; …)', desc: 'Geeft de laagste waarde in een bereik' },
    { name: 'MAX', sig: 'MAX(getal1; [getal2]; …)', desc: 'Geeft de hoogste waarde in een bereik' },
    { name: 'AANTAL', sig: 'AANTAL(waarde1; [waarde2]; …)', desc: 'Telt hoeveel cellen een getal bevatten' },
    { name: 'AANTALARG', sig: 'AANTALARG(waarde1; [waarde2]; …)', desc: 'Telt alle niet-lege cellen in een bereik' },
    { name: 'ALS', sig: 'ALS(logische_test; waarde_als_waar; [waarde_als_onwaar])', desc: 'Kiest een uitkomst op basis van een voorwaarde' },
    { name: 'EN', sig: 'EN(logisch1; [logisch2]; …)', desc: 'WAAR als alle voorwaarden waar zijn' },
    { name: 'OF', sig: 'OF(logisch1; [logisch2]; …)', desc: 'WAAR als minstens één voorwaarde waar is' },
    { name: 'AANTAL.ALS', sig: 'AANTAL.ALS(bereik; criterium)', desc: 'Telt cellen die aan één criterium voldoen' },
    { name: 'SOM.ALS', sig: 'SOM.ALS(bereik; criterium; [optelbereik])', desc: 'Telt waarden op die aan een voorwaarde voldoen' },
    { name: 'GEMIDDELDE.ALS', sig: 'GEMIDDELDE.ALS(bereik; criterium; [gem_bereik])', desc: 'Gemiddelde van cellen die aan criterium voldoen' },
    { name: 'VERT.ZOEKEN', sig: 'VERT.ZOEKEN(zoekwaarde; tabelmatrix; kolomindex; [benadering])', desc: 'Zoekt verticaal in de eerste kolom van een tabel' },
    { name: 'X.ZOEKEN', sig: 'X.ZOEKEN(zoekwaarde; zoekmatrix; matrix_retourneren; [indien_niet_gev])', desc: 'Moderne flexibele zoekfunctie in elke richting' },
    { name: 'INDEX', sig: 'INDEX(matrix; rij_getal; [kolom_getal])', desc: 'Haalt een waarde op uit rij- en kolompositie' },
    { name: 'VERGELIJKEN', sig: 'VERGELIJKEN(zoekwaarde; zoekmatrix; [overeenkomst])', desc: 'Geeft het positienummer van een waarde terug' },
    { name: 'FILTER', sig: 'FILTER(matrix; opnemen; [indien_leeg])', desc: 'Filtert een tabelbereik dynamisch op voorwaarde' },
    { name: 'SORTEREN', sig: 'SORTEREN(matrix; [sorteerindex]; [sorteervolgorde])', desc: 'Sorteert een celbereik dynamisch' },
    { name: 'UNIEK', sig: 'UNIEK(matrix)', desc: 'Geeft een lijst met unieke waarden terug' },
    { name: 'AFRONDEN', sig: 'AFRONDEN(getal; aantal_decimalen)', desc: 'Rondt een getal af op het gewenste aantal decimalen' },
    { name: 'ABS', sig: 'ABS(getal)', desc: 'Geeft de positieve (absolute) waarde terug' },
    { name: 'VANDAAG', sig: 'VANDAAG()', desc: 'Geeft de datum van vandaag terug' },
    { name: 'JAAR', sig: 'JAAR(datum)', desc: 'Haalt het jaartal uit een datumwaarde' },
    { name: 'MAAND', sig: 'MAAND(datum)', desc: 'Haalt het maandnummer (1–12) uit een datum' },
    { name: 'DAG', sig: 'DAG(datum)', desc: 'Haalt de dag van de maand (1–31) uit een datum' },
    { name: 'TEKST.SAMENVOEGEN', sig: 'TEKST.SAMENVOEGEN(tekst1; [tekst2]; …)', desc: 'Voegt meerdere tekstdelen of cellen samen' },
    { name: 'LINKS', sig: 'LINKS(tekst; [aantal_tekens])', desc: 'Haalt tekens vanaf de linkerkant van tekst op' },
    { name: 'RECHTS', sig: 'RECHTS(tekst; [aantal_tekens])', desc: 'Haalt tekens vanaf de rechterkant van tekst op' },
    { name: 'HOOFDLETTERS', sig: 'HOOFDLETTERS(tekst)', desc: 'Zet tekst volledig om naar hoofdletters' },
    { name: 'ALS.FOUT', sig: 'ALS.FOUT(waarde; waarde_indien_fout)', desc: 'Vervangt een foutcode door een eigen melding' },
    { name: 'AANTAL.LEEG', sig: 'AANTAL.LEEG(bereik)', desc: 'Telt het aantal lege cellen in een bereik' },
  ];

  const EXCEL_FX_DEFS = [
    {
      name: 'SOM',
      desc: 'Telt alle getallen in een bereik of reeks cellen bij elkaar op.',
      args: [
        { key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B4', required: true },
        { key: 'a1', label: 'Extra bereik (optioneel)', placeholder: 'Bijv. D2:D4', required: false },
      ],
    },
    {
      name: 'GEMIDDELDE',
      desc: 'Berekent het rekenkundig gemiddelde van de opgegeven cellen.',
      args: [
        { key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B4', required: true },
      ],
    },
    {
      name: 'ALS',
      desc: 'Controleert of aan een voorwaarde is voldaan en kiest de bijbehorende uitkomst.',
      args: [
        { key: 'a0', label: 'Logische_test', placeholder: 'Bijv. B2>=5,5', required: true },
        { key: 'a1', label: 'Waarde_als_waar', placeholder: 'Bijv. "Voldoende"', required: true },
        { key: 'a2', label: 'Waarde_als_onwaar', placeholder: 'Bijv. "Onvoldoende"', required: false },
      ],
    },
    {
      name: 'VERT.ZOEKEN',
      desc: 'Zoekt een waarde in de linkerkolom van een tabelmatrix en geeft een kolomwaarde terug.',
      args: [
        { key: 'a0', label: 'Zoekwaarde', placeholder: 'Bijv. A2 of "P01"', required: true },
        { key: 'a1', label: 'Tabelmatrix', placeholder: 'Bijv. A2:C6', required: true },
        { key: 'a2', label: 'Kolomindex_getal', placeholder: 'Bijv. 2', required: true },
        { key: 'a3', label: 'Benadering', placeholder: 'ONWAAR (exact)', required: false },
      ],
    },
    {
      name: 'X.ZOEKEN',
      desc: 'Zoekt een item in een zoekmatrix en retourneert de bijbehorende waarde uit de resultaatmatrix.',
      args: [
        { key: 'a0', label: 'Zoekwaarde', placeholder: 'Bijv. A2', required: true },
        { key: 'a1', label: 'Zoekmatrix', placeholder: 'Bijv. A2:A6', required: true },
        { key: 'a2', label: 'Matrix_retourneren', placeholder: 'Bijv. B2:B6', required: true },
        { key: 'a3', label: 'Indien_niet_gevonden', placeholder: 'Optioneel, bijv. "Onbekend"', required: false },
      ],
    },
    {
      name: 'AANTAL.ALS',
      desc: 'Telt het aantal cellen binnen een bereik dat aan het opgegeven criterium voldoet.',
      args: [
        { key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B8', required: true },
        { key: 'a1', label: 'Criterium', placeholder: 'Bijv. "West" of ">=10"', required: true },
      ],
    },
    {
      name: 'SOM.ALS',
      desc: 'Telt alleen de waarden op die aan het gekozen criterium voldoen.',
      args: [
        { key: 'a0', label: 'Bereik', placeholder: 'Bijv. A2:A8', required: true },
        { key: 'a1', label: 'Criterium', placeholder: 'Bijv. "Logistiek"', required: true },
        { key: 'a2', label: 'Optelbereik', placeholder: 'Optioneel, bijv. B2:B8', required: false },
      ],
    },
    {
      name: 'GEMIDDELDE.ALS',
      desc: 'Berekent het gemiddelde van cellen die aan een voorwaarde voldoen.',
      args: [
        { key: 'a0', label: 'Bereik', placeholder: 'Bijv. A2:A8', required: true },
        { key: 'a1', label: 'Criterium', placeholder: 'Bijv. "West"', required: true },
        { key: 'a2', label: 'Gemiddelde_bereik', placeholder: 'Optioneel, bijv. B2:B8', required: false },
      ],
    },
    {
      name: 'AANTAL',
      desc: 'Telt hoeveel cellen in het bereik een numerieke waarde bevatten.',
      args: [{ key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B6', required: true }],
    },
    {
      name: 'AANTALARG',
      desc: 'Telt hoeveel cellen in het bereik niet leeg zijn.',
      args: [{ key: 'a0', label: 'Bereik', placeholder: 'Bijv. A2:A6', required: true }],
    },
    {
      name: 'MIN',
      desc: 'Geeft het kleinste getal in een bereik terug.',
      args: [{ key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B6', required: true }],
    },
    {
      name: 'MAX',
      desc: 'Geeft het grootste getal in een bereik terug.',
      args: [{ key: 'a0', label: 'Bereik', placeholder: 'Bijv. B2:B6', required: true }],
    },
    {
      name: 'AFRONDEN',
      desc: 'Rondt een getal af op een opgegeven aantal decimalen.',
      args: [
        { key: 'a0', label: 'Getal', placeholder: 'Bijv. B2', required: true },
        { key: 'a1', label: 'Aantal_decimalen', placeholder: 'Bijv. 2', required: true },
      ],
    },
    {
      name: 'TEKST.SAMENVOEGEN',
      desc: 'Voegt twee of meer tekstwaarden samen tot één tekst.',
      args: [
        { key: 'a0', label: 'Tekst1', placeholder: 'Bijv. A2', required: true },
        { key: 'a1', label: 'Tekst2', placeholder: 'Bijv. " - "', required: false },
        { key: 'a2', label: 'Tekst3', placeholder: 'Bijv. B2', required: false },
      ],
    },
  ];

  function getIntellisenseContext(formulaStr, caretPos) {
    const str = String(formulaStr === null || formulaStr === undefined ? '' : formulaStr);
    if (!str.trimStart().startsWith('=')) return null;
    const pos = Number.isInteger(caretPos) ? Math.max(0, Math.min(str.length, caretPos)) : str.length;
    const head = str.slice(0, pos);
    let quoteCount = 0;
    for (let i = 0; i < head.length; i += 1) {
      if (head[i] === '"') quoteCount += 1;
    }
    if (quoteCount % 2 !== 0) return null;
    if (str.slice(pos).trimStart().startsWith('(')) return null;
    const m = /([=(;,:+\-*/<>&^\s])([A-Za-z][A-Za-z.]*)$/.exec(head);
    if (!m) return null;
    const token = m[2];
    const tokUpper = token.toUpperCase();
    const tokenStart = m.index + m[1].length;
    const tokenEnd = pos;
    const prefixMatches = [];
    const subMatches = [];
    for (let i = 0; i < EXCEL_INTELLISENSE_CATALOG.length; i += 1) {
      const item = EXCEL_INTELLISENSE_CATALOG[i];
      const posMatch = item.name.indexOf(tokUpper);
      if (posMatch === 0) prefixMatches.push(item);
      else if (posMatch > 0) subMatches.push(item);
    }
    const matches = prefixMatches.concat(subMatches).slice(0, 8);
    if (matches.length === 0) return null;
    return { token, tokUpper, tokenStart, tokenEnd, matches };
  }

  function completeIntellisenseToken(formulaStr, caretPos, fnName) {
    const ctx = getIntellisenseContext(formulaStr, caretPos);
    const str = String(formulaStr === null || formulaStr === undefined ? '' : formulaStr);
    const cleanFn = String(fnName || 'SOM').toUpperCase();
    if (!ctx) {
      const base = str.trimStart().startsWith('=') ? str : '=' + str;
      const out = base + cleanFn + '(';
      return { text: out, caretPos: out.length };
    }
    const inserted = cleanFn + '(';
    const nextText = str.slice(0, ctx.tokenStart) + inserted + str.slice(ctx.tokenEnd);
    return { text: nextText, caretPos: ctx.tokenStart + inserted.length };
  }

  function buildFxFormulaString(fnName, argsMap, fxDef) {
    const def = fxDef || EXCEL_FX_DEFS.find(function (d) { return d.name === fnName; }) || EXCEL_FX_DEFS[0];
    const vals = def.args.map(function (a) {
      return String((argsMap && argsMap[a.key]) || '').trim();
    });
    while (vals.length > 0 && vals[vals.length - 1] === '') {
      vals.pop();
    }
    return '=' + def.name + '(' + vals.join(';') + ')';
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const ui = {
      contextMenu: null,
      openMenu: null,
      activeDialog: null, // null | 'goalseek'
      findOpen: false,
      findQuery: '',
      focusFind: false,
      focusGoalSeek: false,
      focusShare: false,
      shareOpen: false,
      shareCopied: false,
      inlineEditCell: null,
      inlineDraft: null,
      editingSheetTab: false,
      focusCellRef: null,
      focusFormula: false,
      formulaDraft: null,
      draggingFill: null, // { col, startRow, endRow, moved }
      skipNextFillClick: false,
      draggingCells: null, // { anchor, focus, moved, isFormulaMode, formulaPrefix, formulaSuffix, flushed }
      skipNextCellClick: false,
      resizingCol: null, // { col, startX, startW }
      colWidths: {},
      intelliIdx: 0,
      intelliDismissedVal: null,
      fxPanelOpen: false,
      fxFn: 'SOM',
      fxArgs: {},
      focusFxArg: false,
      primarySheetStyles: null,
      extraSheetStyles: {},
      showFormulaBar: true,
      showGridlines: true,
      showHeaders: true,
      pageOrientation: 'portrait',
      zoom: 100,
      fontFamily: 'calibri',
      cellBg: {},
      cellBold: {},
      cellItalic: {},
      cellUnderline: {},
      cellAlign: {},
      cellDec: {},
      cellBorder: {},
      cellColor: {},
      showFormulas: false,
      lastClickCell: null,
      lastClickAt: 0,
      lastSheetClickAt: 0,
      selRange: null, // null | { anchor: 'B2', focus: 'B4' }
      dirty: false,
      commentsOpen: false,
      sheetView: 'normal', // 'normal' | 'layout' | 'pagebreak'
      hadFocus: false,
      inlineMode: null, // 'enter' (getypt op geselecteerde cel) | 'edit' (F2 / dubbelklik)
      cellClipboard: null,
      cellClipboardSyncedText: null,
    };

    // Ongedaan maken / Opnieuw: JSON-momentopnamen van `state` + alle celopmaak-maps (max. 50 stappen).
    const MAX_HISTORY = 50;
    let undoStack = [];
    let redoStack = [];
    function historyKey(s) {
      const c = Object.assign({}, s);
      delete c.activeTab;
      delete c.selectedCell;
      return JSON.stringify({
        s: c,
        bg: ui.cellBg,
        b: ui.cellBold,
        it: ui.cellItalic,
        ul: ui.cellUnderline,
        al: ui.cellAlign,
        dec: ui.cellDec,
        bd: ui.cellBorder,
        fg: ui.cellColor,
      });
    }
    function makeHistSnap() {
      return JSON.stringify({
        s: state,
        bg: ui.cellBg,
        b: ui.cellBold,
        it: ui.cellItalic,
        ul: ui.cellUnderline,
        al: ui.cellAlign,
        dec: ui.cellDec,
        bd: ui.cellBorder,
        fg: ui.cellColor,
      });
    }
    let lastHistKey = historyKey(state);
    let lastHistSnap = makeHistSnap();

    function recordHistory() {
      const key = historyKey(state);
      if (key !== lastHistKey) {
        undoStack.push(lastHistSnap);
        if (undoStack.length > MAX_HISTORY) undoStack.shift();
        redoStack = [];
        lastHistKey = key;
        ui.dirty = true;
      }
      lastHistSnap = makeHistSnap();
    }

    function resetHistory() {
      undoStack = [];
      redoStack = [];
      lastHistKey = historyKey(state);
      lastHistSnap = makeHistSnap();
      ui.dirty = false;
    }

    function restoreSnapshot(json) {
      const keepTab = state.activeTab;
      const parsed = JSON.parse(json);
      state = parsed && parsed.s ? parsed.s : parsed;
      ui.cellBg = (parsed && parsed.bg) || {};
      ui.cellBold = (parsed && parsed.b) || {};
      ui.cellItalic = (parsed && parsed.it) || {};
      ui.cellUnderline = (parsed && parsed.ul) || {};
      ui.cellAlign = (parsed && parsed.al) || {};
      ui.cellDec = (parsed && parsed.dec) || {};
      ui.cellBorder = (parsed && parsed.bd) || {};
      ui.cellColor = (parsed && parsed.fg) || {};
      state.activeTab = keepTab;
      lastHistKey = historyKey(state);
      lastHistSnap = makeHistSnap();
      ui.selRange = null;
      ui.inlineEditCell = null;
      ui.inlineDraft = null;
      ui.inlineMode = null;
      ui.formulaDraft = null;
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.focusCellRef = state.selectedCell;
    }

    function undoAction() {
      if (undoStack.length === 0) {
        if (api && typeof api.showFeedback === 'function') api.showFeedback('Er is niets om ongedaan te maken.', 'info');
        return;
      }
      redoStack.push(makeHistSnap());
      restoreSnapshot(undoStack.pop());
      ui.dirty = true;
      sync('Ongedaan maken (Ctrl+Z): laatste wijziging teruggedraaid.');
    }

    function redoAction() {
      if (redoStack.length === 0) {
        if (api && typeof api.showFeedback === 'function') api.showFeedback('Er is niets om opnieuw uit te voeren.', 'info');
        return;
      }
      undoStack.push(makeHistSnap());
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      restoreSnapshot(redoStack.pop());
      ui.dirty = true;
      sync('Opnieuw (Ctrl+Y): wijziging opnieuw uitgevoerd.');
    }

    function saveAction() {
      ui.dirty = false;
      ui.focusCellRef = state.selectedCell;
      render();
      if (api && typeof api.showFeedback === 'function') {
        api.showFeedback('Werkmap "' + state.sheetName + '.xlsx" opgeslagen in OneDrive (Ctrl+S).', 'success');
      }
    }

    function parseRef(ref) {
      const m = /^([A-Z]+)(\d+)$/.exec(String(ref || ''));
      if (!m) return null;
      let col = 0;
      for (let i = 0; i < m[1].length; i += 1) col = col * 26 + (m[1].charCodeAt(i) - 64);
      return { col: col - 1, row: parseInt(m[2], 10) };
    }

    function displayCols() {
      return Math.max(state.cols, 7);
    }

    function displayRows() {
      return Math.max(state.rows, 10);
    }

    function rangeBounds() {
      if (!ui.selRange) return null;
      const a = parseRef(ui.selRange.anchor);
      const f = parseRef(ui.selRange.focus);
      if (!a || !f) return null;
      return {
        c1: Math.min(a.col, f.col), c2: Math.max(a.col, f.col),
        r1: Math.min(a.row, f.row), r2: Math.max(a.row, f.row),
      };
    }

    function rangeLabel() {
      const b = rangeBounds();
      if (!b || (b.c1 === b.c2 && b.r1 === b.r2)) return state.selectedCell;
      return colIdxToLetter(b.c1) + b.r1 + ':' + colIdxToLetter(b.c2) + b.r2;
    }

    function rangeRefs() {
      const b = rangeBounds();
      if (!b) return [state.selectedCell];
      const out = [];
      for (let r = b.r1; r <= b.r2; r += 1) {
        for (let c = b.c1; c <= b.c2; c += 1) out.push(colIdxToLetter(c) + r);
      }
      return out;
    }

    function computeForDisplay() {
      const view = Object.assign({}, state, { rows: displayRows(), cols: displayCols() });
      return computeSheet(view);
    }

    function getActiveFormulaText() {
      if (ui.inlineEditCell && ui.inlineDraft && ui.inlineDraft.ref === ui.inlineEditCell) {
        return String(ui.inlineDraft.value || '');
      }
      if (ui.formulaDraft !== null) {
        return String(ui.formulaDraft);
      }
      return '';
    }

    function isFormulaPointMode() {
      const txt = getActiveFormulaText().trim();
      return txt.startsWith('=') && /[=(;,:+\-*/<>&^]$/.test(txt);
    }

    function hasUnclosedFormulaParen(str) {
      const txt = String(str === undefined ? getActiveFormulaText() : str).trim();
      if (!txt.startsWith('=')) return false;
      let depth = 0;
      let inStr = false;
      for (let i = 0; i < txt.length; i += 1) {
        const ch = txt[i];
        if (ch === '"') inStr = !inStr;
        else if (!inStr) {
          if (ch === '(') depth += 1;
          else if (ch === ')' && depth > 0) depth -= 1;
        }
      }
      return depth > 0;
    }

    function extractReferencedCells(formulaStr) {
      const refs = new Map();
      const s = String(formulaStr || '').trim();
      if (!s.startsWith('=')) return refs;
      // Strip quoted string literals so strings like "B2" or "K02" are not highlighted as cell refs
      let cleaned = '';
      let inStr = false;
      for (let i = 0; i < s.length; i += 1) {
        const ch = s[i];
        if (ch === '"') {
          inStr = !inStr;
          cleaned += ' ';
        } else if (!inStr) {
          cleaned += ch;
        } else {
          cleaned += ' ';
        }
      }
      const EF = getFormulaLib();
      const toColIdx = function (letters) {
        if (EF && typeof EF.colLettersToIndex === 'function') {
          return EF.colLettersToIndex(letters);
        }
        let idx = 0;
        const up = String(letters || '').toUpperCase();
        for (let k = 0; k < up.length; k += 1) {
          idx = idx * 26 + (up.charCodeAt(k) - 64);
        }
        return idx - 1;
      };
      let colorIdx = 0;
      const tokenRe = /\$?([A-Z]+)\$?(\d+)\s*:\s*\$?([A-Z]+)\$?(\d+)|\$?([A-Z]+)\$?(\d+)/gi;
      let m = tokenRe.exec(cleaned);
      while (m) {
        if (m.index > 0 && /\d/.test(cleaned[m.index - 1])) {
          m = tokenRe.exec(cleaned);
          continue;
        }
        const slot = colorIdx % 4;
        if (m[1] && m[3]) {
          const c1 = toColIdx(m[1]);
          const r1 = parseInt(m[2], 10);
          const c2 = toColIdx(m[3]);
          const r2 = parseInt(m[4], 10);
          const minC = Math.min(c1, c2);
          const maxC = Math.max(c1, c2);
          const minR = Math.min(r1, r2);
          const maxR = Math.max(r1, r2);
          for (let r = minR; r <= Math.min(maxR, displayRows()); r += 1) {
            for (let c = minC; c <= Math.min(maxC, displayCols() - 1); c += 1) {
              const cellKey = colIdxToLetter(c) + String(r);
              if (!refs.has(cellKey)) refs.set(cellKey, slot);
            }
          }
          colorIdx += 1;
        } else if (m[5] && m[6]) {
          const cellKey = m[5].toUpperCase() + m[6];
          if (!refs.has(cellKey)) {
            refs.set(cellKey, slot);
            colorIdx += 1;
          }
        }
        m = tokenRe.exec(cleaned);
      }
      return refs;
    }

    function buildIntellisenseItemsHtml(ctx, activeIdx) {
      if (!ctx || !Array.isArray(ctx.matches) || ctx.matches.length === 0) return '';
      const safeIdx = Math.max(0, Math.min(ctx.matches.length - 1, Number(activeIdx) || 0));
      return ctx.matches.map(function (item, idx) {
        const isAct = idx === safeIdx;
        return (
          '<button type="button" class="excel-intellisense__item' + (isAct ? ' is-active' : '') + '" role="option" aria-selected="' + isAct + '" data-xintelli-fn="' + escapeHtml(item.name) + '">' +
            '<span class="excel-intellisense__top">' +
              '<span class="excel-intellisense__badge" aria-hidden="true">fx</span>' +
              '<strong class="excel-intellisense__name">' + escapeHtml(item.name) + '</strong>' +
              '<code class="excel-intellisense__sig">' + escapeHtml(item.sig) + '</code>' +
            '</span>' +
            '<span class="excel-intellisense__desc">' + escapeHtml(item.desc) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    function getActiveIntellisense(str, caretPos) {
      const val = String(str === undefined ? getActiveFormulaText() : str);
      if (!val || ui.intelliDismissedVal === val) return null;
      return getIntellisenseContext(val, caretPos);
    }

    function bindIntellisenseItemEvents() {
      const items = containerEl.querySelectorAll('[data-xintelli-fn]');
      for (let i = 0; i < items.length; i += 1) {
        items[i].addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
        items[i].addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const fn = this.getAttribute('data-xintelli-fn');
          if (fn) applyIntellisenseChoice(fn);
        });
      }
    }

    function updateIntellisenseInPlace(str, caretPos) {
      const val = String(str === undefined ? getActiveFormulaText() : str);
      if (ui.intelliDismissedVal !== null && ui.intelliDismissedVal !== val) {
        ui.intelliDismissedVal = null;
      }
      const listEl = containerEl.querySelector('[data-role="excel-intellisense"]');
      if (!listEl) return;
      const ctx = getActiveIntellisense(val, caretPos);
      if (!ctx) {
        listEl.style.display = 'none';
        listEl.innerHTML = '';
        ui.intelliIdx = 0;
        return;
      }
      if (ui.intelliIdx >= ctx.matches.length) ui.intelliIdx = 0;
      listEl.innerHTML = buildIntellisenseItemsHtml(ctx, ui.intelliIdx);
      listEl.style.display = 'flex';
      bindIntellisenseItemEvents();
    }

    function applyIntellisenseChoice(fnName, targetInpOpt) {
      const inlineInp = containerEl.querySelector('[data-xinput="inline-cell"]');
      const barInp = containerEl.querySelector('[data-xinput="formula"]');
      const activeInp = targetInpOpt || (ui.inlineEditCell && inlineInp ? inlineInp : barInp);
      const curVal = activeInp ? activeInp.value : getActiveFormulaText();
      const caret = activeInp && typeof activeInp.selectionStart === 'number' ? activeInp.selectionStart : curVal.length;
      const completedRes = completeIntellisenseToken(curVal, caret, fnName);
      ui.intelliDismissedVal = null;
      ui.intelliIdx = 0;
      if (ui.inlineEditCell && inlineInp) {
        inlineInp.value = completedRes.text;
        ui.inlineDraft = { ref: ui.inlineEditCell, value: completedRes.text };
        if (barInp) barInp.value = completedRes.text;
        inlineInp.focus();
        inlineInp.setSelectionRange(completedRes.caretPos, completedRes.caretPos);
      } else {
        ui.formulaDraft = completedRes.text;
        if (barInp) {
          barInp.value = completedRes.text;
          barInp.focus();
          barInp.setSelectionRange(completedRes.caretPos, completedRes.caretPos);
        }
        const activeCellBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
        if (activeCellBtn) activeCellBtn.textContent = completedRes.text;
      }
      updateFormulaRefHighlights(completedRes.text, completedRes.caretPos);
    }

    function updateFormulaRefHighlights(str, caretPos) {
      const refs = extractReferencedCells(str);
      const btns = containerEl.querySelectorAll('[data-cell-ref]');
      for (let i = 0; i < btns.length; i += 1) {
        const r = btns[i].getAttribute('data-cell-ref');
        const has = refs.has(r);
        const slot = has ? refs.get(r) : -1;
        btns[i].classList.toggle('excel-cell-btn--ref', has);
        btns[i].classList.toggle('excel-cell-btn--ref0', slot === 0);
        btns[i].classList.toggle('excel-cell-btn--ref1', slot === 1);
        btns[i].classList.toggle('excel-cell-btn--ref2', slot === 2);
        btns[i].classList.toggle('excel-cell-btn--ref3', slot === 3);
      }
      const badge = containerEl.querySelector('[data-xformula-badge="true"]');
      if (badge) {
        badge.style.display = (isFormulaPointMode() || hasUnclosedFormulaParen(str)) ? 'inline-flex' : 'none';
      }
      const hintEl = containerEl.querySelector('[data-role="excel-syntax-hint"]');
      if (hintEl) {
        const ctx = getActiveSyntaxContext(str);
        const hintTxt = ctx ? ctx.hint : '';
        hintEl.style.display = hintTxt ? 'flex' : 'none';
        if (ctx) {
          hintEl.setAttribute('data-active-arg', String(ctx.argIndex));
        } else {
          hintEl.setAttribute('data-active-arg', '');
        }
        const txtEl = containerEl.querySelector('[data-role="excel-syntax-hint-text"]');
        if (txtEl) {
          if (typeof txtEl.appendChild === 'function') {
            txtEl.innerHTML = buildSyntaxHintHtml(str);
          } else {
            txtEl.textContent = hintTxt;
          }
        } else {
          hintEl.textContent = hintTxt;
        }
      }
      updateIntellisenseInPlace(str, caretPos);
    }

    function updateDragSelectionInPlace() {
      const selPos = parseRef(state.selectedCell) || { col: 0, row: 1 };
      const rb = rangeBounds() || { c1: selPos.col, c2: selPos.col, r1: selPos.row, r2: selPos.row };
      const hasRange = Boolean(ui.selRange) && (rb.c1 !== rb.c2 || rb.r1 !== rb.r2);
      const btns = containerEl.querySelectorAll('[data-cell-ref]');
      for (let i = 0; i < btns.length; i += 1) {
        const r = btns[i].getAttribute('data-cell-ref');
        const p = parseRef(r);
        const inR = Boolean(hasRange && p && p.col >= rb.c1 && p.col <= rb.c2 && p.row >= rb.r1 && p.row <= rb.r2);
        btns[i].classList.toggle('is-selected', r === state.selectedCell);
        btns[i].classList.toggle('excel-cell-btn--in-range', inR && r !== state.selectedCell);
        btns[i].setAttribute('aria-selected', String(r === state.selectedCell || inR));
      }
      const nb = containerEl.querySelector('[data-xinput="namebox"]');
      if (nb) nb.value = rangeLabel();
      const statsEl = containerEl.querySelector('[data-xstats="true"]');
      if (statsEl && hasRange) {
        const computed = computeForDisplay();
        const refs = rangeRefs();
        let filled = 0;
        let nCnt = 0;
        let nSum = 0;
        for (let i = 0; i < refs.length; i += 1) {
          const comp = computed[refs[i]];
          if (comp && comp.value !== '' && comp.value !== null && comp.value !== undefined) {
            filled += 1;
            if (typeof comp.value === 'number' && Number.isFinite(comp.value)) {
              nCnt += 1;
              nSum += comp.value;
            }
          }
        }
        const fmtN = function (n) {
          return Number.isInteger(n) ? String(n) : (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
        };
        const avgStr = nCnt > 0 ? fmtN(nSum / nCnt) : '—';
        const sumStr = nCnt > 0 ? fmtN(nSum) : '—';
        if (typeof statsEl.appendChild === 'function') {
          statsEl.innerHTML =
            '<span>Gemiddelde: <strong>' + escapeHtml(avgStr) + '</strong></span>' +
            '<span>Aantal: <strong>' + filled + '</strong></span>' +
            '<span>Som: <strong>' + escapeHtml(sumStr) + '</strong></span>';
        } else {
          statsEl.textContent = 'Gemiddelde: ' + avgStr + ' Aantal: ' + filled + ' Som: ' + sumStr;
        }
      }
    }

    function clearFillPreviewInPlace() {
      const prevs = containerEl.querySelectorAll('.excel-cell-btn--fill-preview');
      for (let i = 0; i < prevs.length; i += 1) {
        prevs[i].classList.remove('excel-cell-btn--fill-preview');
      }
    }

    function handleDocMouseMove(ev) {
      if (destroyed) return;
      if (ui.resizingCol) {
        const nextW = Math.max(52, Math.min(360, Math.round(ui.resizingCol.startW + ((ev.clientX || 0) - ui.resizingCol.startX))));
        ui.colWidths[ui.resizingCol.col] = nextW;
        const thEl = containerEl.querySelector('[data-xcol-th="' + ui.resizingCol.col + '"]');
        if (thEl && thEl.style) {
          thEl.style.width = nextW + 'px';
          thEl.style.minWidth = nextW + 'px';
        }
        const tdEls = containerEl.querySelectorAll('[data-xcol-td="' + ui.resizingCol.col + '"]');
        for (let ti = 0; ti < tdEls.length; ti += 1) {
          if (tdEls[ti].style) {
            tdEls[ti].style.width = nextW + 'px';
            tdEls[ti].style.minWidth = nextW + 'px';
          }
        }
        return;
      }
      if (!ui.draggingFill) return;
      const col = ui.draggingFill.col;
      let targetRow = ui.draggingFill.startRow;
      const maxRow = displayRows();
      for (let r = ui.draggingFill.startRow; r <= maxRow; r += 1) {
        const btn = containerEl.querySelector('[data-cell-ref="' + col + r + '"]');
        if (!btn) continue;
        const rect = btn.getBoundingClientRect();
        if (ev.clientY >= rect.top) {
          targetRow = r;
        }
      }
      ui.draggingFill.endRow = targetRow;
      if (targetRow > ui.draggingFill.startRow) {
        ui.draggingFill.moved = true;
      }
      clearFillPreviewInPlace();
      for (let row = ui.draggingFill.startRow + 1; row <= targetRow; row += 1) {
        const targetBtn = containerEl.querySelector('[data-cell-ref="' + col + row + '"]');
        if (targetBtn) targetBtn.classList.add('excel-cell-btn--fill-preview');
      }
    }

    function handleDocMouseUp() {
      if (destroyed) return;
      if (ui.resizingCol) {
        ui.resizingCol = null;
        render();
        return;
      }
      if (ui.draggingCells) {
        const cDrag = ui.draggingCells;
        ui.draggingCells = null;
        if (cDrag.moved) {
          ui.skipNextCellClick = cDrag.focus || '';
          setTimeout(function () { ui.skipNextCellClick = ''; }, 0);
          if (cDrag.isFormulaMode) {
            const inlineInp = containerEl.querySelector('[data-xinput="inline-cell"]');
            const barInp = containerEl.querySelector('[data-xinput="formula"]');
            if (ui.inlineEditCell && inlineInp) inlineInp.focus();
            else if (barInp) barInp.focus();
          } else {
            ui.focusCellRef = state.selectedCell;
            render();
          }
        }
        return;
      }
      if (!ui.draggingFill) return;
      const drag = ui.draggingFill;
      ui.draggingFill = null;
      clearFillPreviewInPlace();
      if (drag.moved && drag.endRow > drag.startRow) {
        ui.skipNextFillClick = true;
        applyAutoFillDown(drag.endRow);
      }
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('mousemove', handleDocMouseMove);
      document.addEventListener('mouseup', handleDocMouseUp);
    }

    function snapshotCurrentSheetFields() {
      return {
        sheetName: state.sheetName,
        rows: state.rows,
        cols: state.cols,
        cells: cloneDeep(state.cells),
        selectedCell: state.selectedCell,
        tableFormatted: state.tableFormatted,
        sortState: state.sortState ? cloneDeep(state.sortState) : null,
        filterState: state.filterState ? cloneDeep(state.filterState) : null,
        conditionalFormat: state.conditionalFormat ? cloneDeep(state.conditionalFormat) : null,
        dataValidation: state.dataValidation ? cloneDeep(state.dataValidation) : null,
        chart: state.chart ? cloneDeep(state.chart) : null,
        pivot: state.pivot ? cloneDeep(state.pivot) : null,
        goalSeek: state.goalSeek ? cloneDeep(state.goalSeek) : null,
        sheetProtected: state.sheetProtected,
        frozenTopRow: state.frozenTopRow,
        autoFilledCells: cloneDeep(state.autoFilledCells || []),
      };
    }

    function captureUiCellStyles() {
      return {
        cellBg: cloneDeep(ui.cellBg),
        cellBold: cloneDeep(ui.cellBold),
        cellItalic: cloneDeep(ui.cellItalic),
        cellUnderline: cloneDeep(ui.cellUnderline),
        cellAlign: cloneDeep(ui.cellAlign),
        cellDec: cloneDeep(ui.cellDec),
        cellBorder: cloneDeep(ui.cellBorder),
        cellColor: cloneDeep(ui.cellColor),
      };
    }

    function applyUiCellStyles(styles) {
      const s = styles || {};
      ui.cellBg = cloneDeep(s.cellBg || {});
      ui.cellBold = cloneDeep(s.cellBold || {});
      ui.cellItalic = cloneDeep(s.cellItalic || {});
      ui.cellUnderline = cloneDeep(s.cellUnderline || {});
      ui.cellAlign = cloneDeep(s.cellAlign || {});
      ui.cellDec = cloneDeep(s.cellDec || {});
      ui.cellBorder = cloneDeep(s.cellBorder || {});
      ui.cellColor = cloneDeep(s.cellColor || {});
    }

    function syncActiveExtraSheetRecord() {
      const curId = state.activeSheetId || 'primary';
      if (curId === 'primary' || !Array.isArray(state.extraSheets)) return;
      for (let i = 0; i < state.extraSheets.length; i += 1) {
        if (state.extraSheets[i] && state.extraSheets[i].id === curId) {
          state.extraSheets[i] = Object.assign({ id: curId }, snapshotCurrentSheetFields());
          ui.extraSheetStyles[curId] = captureUiCellStyles();
          break;
        }
      }
    }

    function applySheetRecordToActive(rec) {
      state.sheetName = String(rec.sheetName || 'Blad1');
      state.rows = Number(rec.rows) || 7;
      state.cols = Number(rec.cols) || 5;
      state.cells = cloneDeep(rec.cells || {});
      state.selectedCell = String(rec.selectedCell || 'A1').toUpperCase();
      state.tableFormatted = Boolean(rec.tableFormatted);
      state.sortState = rec.sortState ? cloneDeep(rec.sortState) : null;
      state.filterState = rec.filterState ? cloneDeep(rec.filterState) : null;
      state.conditionalFormat = rec.conditionalFormat ? cloneDeep(rec.conditionalFormat) : null;
      state.dataValidation = rec.dataValidation ? cloneDeep(rec.dataValidation) : null;
      state.chart = rec.chart ? cloneDeep(rec.chart) : null;
      state.pivot = rec.pivot ? cloneDeep(rec.pivot) : null;
      state.goalSeek = rec.goalSeek ? cloneDeep(rec.goalSeek) : null;
      state.sheetProtected = Boolean(rec.sheetProtected);
      state.frozenTopRow = Boolean(rec.frozenTopRow);
      state.autoFilledCells = cloneDeep(rec.autoFilledCells || []);
    }

    function switchToSheet(targetId) {
      const curId = state.activeSheetId || 'primary';
      if (targetId === curId) return;
      if (curId === 'primary') {
        state.primarySheetBackup = snapshotCurrentSheetFields();
        ui.primarySheetStyles = captureUiCellStyles();
      } else {
        syncActiveExtraSheetRecord();
      }
      ui.selRange = null;
      ui.inlineEditCell = null;
      ui.inlineDraft = null;
      ui.inlineMode = null;
      ui.formulaDraft = null;
      ui.editingSheetTab = false;
      ui.fxPanelOpen = false;
      if (targetId === 'primary' && state.primarySheetBackup) {
        applySheetRecordToActive(state.primarySheetBackup);
        state.primarySheetBackup = null;
        state.activeSheetId = 'primary';
        applyUiCellStyles(ui.primarySheetStyles);
      } else {
        const targetSheet = (state.extraSheets || []).find(function (s) { return s && s.id === targetId; });
        if (!targetSheet) return;
        applySheetRecordToActive(targetSheet);
        state.activeSheetId = targetId;
        applyUiCellStyles(ui.extraSheetStyles[targetId]);
      }
      ui.focusCellRef = state.selectedCell;
      sync('Gewisseld naar werkblad "' + state.sheetName + '".', 'info');
    }

    function addNewExtraSheet() {
      if (!Array.isArray(state.extraSheets)) state.extraSheets = [];
      if (state.extraSheets.length >= 5) {
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('Er zijn al maximaal 6 werkbladen in deze werkmap geopend.', 'info');
        }
        return;
      }
      const existingNames = [];
      const primName = (state.activeSheetId && state.activeSheetId !== 'primary' && state.primarySheetBackup)
        ? state.primarySheetBackup.sheetName
        : state.sheetName;
      existingNames.push(String(primName || '').toLowerCase());
      for (let i = 0; i < state.extraSheets.length; i += 1) {
        existingNames.push(String(state.extraSheets[i].sheetName || '').toLowerCase());
      }
      let nextNum = state.extraSheets.length + 2;
      while (existingNames.indexOf(('blad' + nextNum).toLowerCase()) !== -1) {
        nextNum += 1;
      }
      const newId = 'sheet_' + nextNum + '_' + (state.extraSheets.length + 1);
      const newName = 'Blad' + nextNum;
      state.extraSheets.push({
        id: newId,
        sheetName: newName,
        rows: 7,
        cols: 5,
        cells: {},
        selectedCell: 'A1',
        tableFormatted: false,
        sortState: null,
        filterState: null,
        conditionalFormat: null,
        dataValidation: null,
        chart: null,
        pivot: null,
        goalSeek: null,
        sheetProtected: false,
        frozenTopRow: false,
        autoFilledCells: [],
      });
      ui.extraSheetStyles[newId] = {};
      switchToSheet(newId);
    }

    function isCellUnlocked(ref) {
      const key = String(ref || '').toUpperCase();
      if (Array.isArray(cfg.unlockedCells) && cfg.unlockedCells.some(function (u) { return String(u || '').toUpperCase() === key; })) {
        return true;
      }
      if (state.cells[key] && state.cells[key].unlocked === true) {
        return true;
      }
      const cellKeys = Object.keys(state.cells || {});
      let hasExplicitLocks = false;
      for (let i = 0; i < cellKeys.length; i += 1) {
        if (state.cells[cellKeys[i]] && state.cells[cellKeys[i]].locked) {
          hasExplicitLocks = true;
          break;
        }
      }
      if (!hasExplicitLocks) {
        return false;
      }
      return !(state.cells[key] && state.cells[key].locked);
    }

    function computeFxPreviewResult(formulaStr) {
      const def = EXCEL_FX_DEFS.find(function (d) { return d.name === ui.fxFn; }) || EXCEL_FX_DEFS[0];
      const missingReq = def.args.some(function (a) {
        return a.required && !String(ui.fxArgs[a.key] || '').trim();
      });
      if (missingReq) return 'Vul verplichte argumenten in…';
      const targetKey = String(state.selectedCell || 'A1').toUpperCase();
      const tempCells = Object.assign({}, state.cells);
      const prevCell = state.cells[targetKey] || { format: 'general', header: false, locked: false };
      tempCells[targetKey] = Object.assign({}, prevCell, { raw: formulaStr });
      const tempState = Object.assign({}, state, {
        rows: displayRows(),
        cols: displayCols(),
        cells: tempCells,
      });
      const comp = computeSheet(tempState)[targetKey];
      if (!comp) return '—';
      if (comp.error) return comp.error;
      const disp = formatDisplayValue(comp.value, prevCell.format, ui.cellDec[targetKey]);
      return disp === '' ? '""' : String(disp);
    }

    function sync(feedbackMsg, feedbackType) {
      if (destroyed) return;
      syncActiveExtraSheetRecord();
      recordHistory();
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
      ui.formulaDraft = null;
      ui.intelliDismissedVal = null;
      if (state.sheetProtected && state.cells[key] && state.cells[key].locked) {
        recordErr('Deze cel is beveiligd (werkbladbeveiliging actief). Hef eerst de beveiliging op of bewerk een ontgrendelde cel.');
        return false;
      }
      const trimmed = String(rawInput === null || rawInput === undefined ? '' : rawInput).trim();
      // Check data validation if active
      if (state.dataValidation && !trimmed.startsWith('=') && trimmed !== '') {
        const dv = state.dataValidation;
        if (dv.type === 'number') {
          const num = Number(trimmed.replace(',', '.'));
          if (!Number.isFinite(num) || (dv.min !== undefined && num < dv.min) || (dv.max !== undefined && num > dv.max)) {
            recordErr('Gegevensvalidatie geweigerd: voer een geldig getal in tussen ' + dv.min + ' en ' + dv.max + '.');
            return false;
          }
        }
      }

      const prev = state.cells[key] || { format: 'general', header: false, locked: false };
      state.cells[key] = Object.assign({}, prev, { raw: parseRawScalar(trimmed) });
      const pos = parseRef(key);
      if (pos && trimmed !== '') {
        if (pos.row > state.rows && pos.row <= displayRows()) state.rows = pos.row;
        if (pos.col + 1 > state.cols && pos.col < displayCols()) state.cols = pos.col + 1;
      }
      syncActiveExtraSheetRecord();

      // Check anti-hardcoding feedback if rule demands formula on this cell (primary mission sheet only)
      const isOnPrimary = !state.activeSheetId || state.activeSheetId === 'primary';
      const checks = isOnPrimary ? ((cfg && cfg.checks) || {}) : {};
      const checkKeys = Object.keys(checks);
      const cellFormulaRules = [];
      for (let i = 0; i < checkKeys.length; i += 1) {
        const rule = checks[checkKeys[i]];
        if (rule && rule.type === 'cellFormula' && String(rule.cell || '').toUpperCase() === key) {
          cellFormulaRules.push(rule);
          if (rule.mustBeFormula !== false && trimmed !== '' && !trimmed.startsWith('=')) {
            recordHistory();
            render();
            const hcEval = evaluateMission(state, cfg);
            if (api && typeof api.updateChecklist === 'function') {
              api.updateChecklist(hcEval.statusMap);
            }
            recordErr('Let op: typ geen los getal over, maar gebruik een echte Excel-formule die begint met "=" (bijvoorbeeld =SOM(...) of =ALS(...)). Waarom? Losse getallen rekenen niet automatisch mee wanneer bronwaarden in het werkblad veranderen.');
            return false;
          }
        }
      }

      const computed = computeSheet(state);
      const cellRes = computed[key];
      if (cellRes && cellRes.error) {
        recordHistory();
        render();
        const errEval = evaluateMission(state, cfg);
        if (api && typeof api.updateChecklist === 'function') {
          api.updateChecklist(errEval.statusMap);
        }
        recordErr(explainExcelError(cellRes.error, trimmed, key));
        return false;
      }

      // Targeted coaching tip when a valid formula still misses absolute ref, required function, refs, or target result
      let coachTip = '';
      if (cellRes && cellRes.isFormula && cellFormulaRules.length > 0) {
        const fnNlMap = {
          SUM: 'SOM', AVERAGE: 'GEMIDDELDE', IF: 'ALS', COUNT: 'AANTAL', COUNTA: 'AANTALARG',
          COUNTBLANK: 'AANTAL.LEEG', COUNTIF: 'AANTAL.ALS', COUNTIFS: 'AANTAL.ALS.VOORWAARDEN',
          SUMIF: 'SOM.ALS', SUMIFS: 'SOM.ALS.VOORWAARDEN', AVERAGEIF: 'GEMIDDELDE.ALS',
          IFS: 'ALS.VOORWAARDEN', AND: 'EN', OR: 'OF', NOT: 'NIET',
          VLOOKUP: 'VERT.ZOEKEN', HLOOKUP: 'HORIZ.ZOEKEN', XLOOKUP: 'X.ZOEKEN', INDEX: 'INDEX', MATCH: 'VERGELIJKEN',
          LEFT: 'LINKS', RIGHT: 'RECHTS', MID: 'DEEL', UPPER: 'HOOFDLETTERS', LOWER: 'KLEINE.LETTERS',
          LEN: 'LENGTE', TRIM: 'SPATIES.WISSEN', PROPER: 'BEGINLETTERS', CONCAT: 'TEKST.SAMENV', TEXTJOIN: 'TEKST.COMBINEREN',
          UNIQUE: 'UNIEK', SORT: 'SORTEREN', FILTER: 'FILTER', TODAY: 'VANDAAG',
          YEAR: 'JAAR', MONTH: 'MAAND', DAY: 'DAG',
          ROUND: 'AFRONDEN', ROUNDUP: 'AFRONDEN.NAAR.BOVEN', ROUNDDOWN: 'AFRONDEN.NAAR.BENEDEN',
          ABS: 'ABS', SQRT: 'WORTEL', MOD: 'REST', SUMPRODUCT: 'SOMPRODUCT',
          PMT: 'BET', MIN: 'MIN', MAX: 'MAX', IFERROR: 'ALS.FOUT', ISERROR: 'ISFOUT',
        };
        const toNlList = function (list) {
          return list.map(function (fn) {
            const up = String(fn).toUpperCase();
            return fnNlMap[up] || up;
          }).join(' of ');
        };
        for (let rIdx = 0; rIdx < cellFormulaRules.length; rIdx += 1) {
          const r = cellFormulaRules[rIdx];
          if (r.requireAbsoluteRef && trimmed.indexOf('$') === -1) {
            coachTip = 'Cel ' + key + ' berekend. Tip: gebruik een absolute verwijzing met $ (druk op F4 in de formulebalk, bijv. $E$1) zodat de vaste cel bij doorvoeren naar beneden niet meeschuift.';
            break;
          }
          const EFCoach = getFormulaLib();
          const canonCoachFn = function (fn) {
            return EFCoach && typeof EFCoach.canonicalizeFunctionName === 'function'
              ? EFCoach.canonicalizeFunctionName(fn)
              : String(fn || '').toUpperCase();
          };
          const reqCoachFns = Array.isArray(r.requiredFunctions)
            ? r.requiredFunctions
            : (r.fn ? [r.fn] : []);
          if (reqCoachFns.length > 0) {
            const missingFns = reqCoachFns.filter(function (fn) {
              return cellRes.usedFunctions.indexOf(canonCoachFn(fn)) === -1;
            });
            if (missingFns.length > 0) {
              const nlNames = missingFns.map(function (fn) {
                const up = canonCoachFn(fn);
                return fnNlMap[up] || String(fn).toUpperCase();
              }).join(', ');
              coachTip = 'Cel ' + key + ' bijgewerkt. Tip: voor deze opdracht wordt de functie ' + nlNames + ' verwacht zodat je formule dynamisch blijft werken.';
              break;
            }
          }
          if (Array.isArray(r.anyFunctionOf) && r.anyFunctionOf.length > 0) {
            const anyUsed = r.anyFunctionOf.some(function (fn) {
              return cellRes.usedFunctions.indexOf(canonCoachFn(fn)) !== -1;
            });
            if (!anyUsed) {
              coachTip = 'Cel ' + key + ' berekent ' + formatDisplayValue(cellRes.value, state.cells[key].format) + '. Tip: gebruik voor deze opdracht de functie ' + toNlList(r.anyFunctionOf.map(canonCoachFn)) + '.';
              break;
            }
          }
          if (Array.isArray(r.requiredRefs) && r.requiredRefs.length > 0) {
            const missingRefs = r.requiredRefs.filter(function (reqRef) {
              return cellRes.referencedCells.indexOf(String(reqRef).toUpperCase()) === -1;
            });
            if (missingRefs.length > 0) {
              coachTip = 'Cel ' + key + ' berekent ' + formatDisplayValue(cellRes.value, state.cells[key].format) + '. Tip: controleer je celbereik — celverwijzing ' + missingRefs.slice(0, 3).join(', ') + ' ontbreekt nog in je formule.';
              break;
            }
          }
          if (r.expectedValue !== undefined && !valueMatches(cellRes.value, r.expectedValue, r.tolerance)) {
            const actualDisp = formatDisplayValue(cellRes.value, state.cells[key].format);
            coachTip = 'Cel ' + key + ' berekent ' + (actualDisp === '' ? 'een lege waarde' : actualDisp) + ', maar dit wijkt nog af van de verwachte uitkomst. Controleer je celbereik, voorwaarde of aanhalingstekens — vergeet geen rijen in je bereik.';
            break;
          }
        }
      }

      sync(coachTip || ('Cel ' + key + ' bijgewerkt.'), 'info');
      return true;
    }

    function applyAutoFillDown(maxRowOpt) {
      const EF = getFormulaLib();
      const match = /^([A-Z]+)(\d+)$/.exec(state.selectedCell);
      if (!match) return;
      let col = match[1];
      let startRow = parseInt(match[2], 10);
      let srcRef = state.selectedCell;
      let srcCell = state.cells[srcRef];
      let rawStr = srcCell && srcCell.raw !== null && srcCell.raw !== undefined ? String(srcCell.raw).trim() : '';
      let explicitEndRow = Number.isFinite(maxRowOpt) ? Math.min(displayRows(), maxRowOpt) : null;
      let recoveredFromAbove = false;

      // Support multi-row selection (Ctrl+D / Doorvoeren from top cell of selRange)
      const rb = !Number.isFinite(maxRowOpt) ? rangeBounds() : null;
      if (rb && rb.r2 > rb.r1) {
        const topCol = colIdxToLetter(rb.c1);
        const topRef = topCol + String(rb.r1);
        const topCell = state.cells[topRef];
        const topRaw = topCell && topCell.raw !== null && topCell.raw !== undefined ? String(topCell.raw).trim() : '';
        if (topRaw) {
          col = topCol;
          startRow = rb.r1;
          srcRef = topRef;
          srcCell = topCell;
          rawStr = topRaw;
          explicitEndRow = Math.min(displayRows(), rb.r2);
        }
      }

      // Smart Enter-shift recovery: if active cell is empty but cell directly above holds a formula/value
      if (!rawStr && !Number.isFinite(maxRowOpt) && startRow > 2) {
        const aboveRef = col + String(startRow - 1);
        const aboveCell = state.cells[aboveRef];
        const aboveRaw = aboveCell && aboveCell.raw !== null && aboveCell.raw !== undefined ? String(aboveCell.raw).trim() : '';
        if (aboveRaw) {
          startRow = startRow - 1;
          srcRef = aboveRef;
          srcCell = aboveCell;
          rawStr = aboveRaw;
          recoveredFromAbove = true;
        }
      }

      if (!rawStr) {
        recordErr('Selecteer eerst een gevulde cel (formule, getal of tekst) voordat je Doorvoeren gebruikt.');
        return;
      }
      const isFormula = rawStr.startsWith('=');
      const isNumber = !isFormula && typeof srcCell.raw === 'number' && Number.isFinite(srcCell.raw);
      const hasExplicitLimit = explicitEndRow !== null;
      const limitRow = hasExplicitLimit ? explicitEndRow : state.rows;
      const targetRows = [];
      for (let r = startRow + 1; r <= limitRow; r += 1) {
        if (!hasExplicitLimit) {
          const labelCell = state.cells['A' + r];
          if (!labelCell || !labelCell.raw || String(labelCell.raw).toLowerCase().indexOf('totaal') !== -1) {
            break;
          }
        }
        targetRows.push(r);
      }
      if (state.sheetProtected) {
        const lockedRef = targetRows
          .map(function (r) { return col + String(r); })
          .find(function (ref) { return Boolean(state.cells[ref] && state.cells[ref].locked); });
        if (lockedRef) {
          recordErr('Doorvoeren geblokkeerd: cel ' + lockedRef + ' is beveiligd (werkbladbeveiliging actief). Hef eerst de beveiliging op via Controleren → Blad beveiligen of voer alleen door over ontgrendelde cellen.');
          return;
        }
      }
      let filled = 0;
      const filledRefs = [];
      for (let ti = 0; ti < targetRows.length; ti += 1) {
        const r = targetRows[ti];
        const targetRef = col + String(r);
        let nextVal;
        if (isFormula) {
          nextVal = EF ? EF.shiftReferences(String(srcCell.raw), r - startRow, 0) : String(srcCell.raw);
        } else if (isNumber) {
          nextVal = srcCell.raw + (r - startRow);
        } else {
          nextVal = srcCell.raw;
        }
        const prev = state.cells[targetRef] || { format: srcCell.format, header: false, locked: false };
        state.cells[targetRef] = Object.assign({}, prev, { raw: nextVal, format: srcCell.format });
        if (r > state.rows && r <= displayRows()) state.rows = r;
        state.autoFilledCells.push(targetRef);
        filledRefs.push(targetRef);
        filled += 1;
      }
      if (filled === 0) {
        recordErr('Er zijn geen onderliggende gegevensrijen gevonden om door te voeren.');
        return;
      }
      if (isFormula) {
        const postComputed = computeSheet(state);
        const errRef = filledRefs.find(function (ref) {
          return Boolean(postComputed[ref] && postComputed[ref].error);
        });
        const checks = (cfg && cfg.checks) || {};
        const checkKeys = Object.keys(checks);
        const needsAbsRef = checkKeys.some(function (k) {
          const r = checks[k];
          if (!r || r.type !== 'cellFormula' || !r.requireAbsoluteRef) return false;
          const targetCell = String(r.cell || '').toUpperCase();
          return targetCell === srcRef || filledRefs.indexOf(targetCell) !== -1;
        });
        const missingDollar = rawStr.indexOf('$') === -1;
        if (errRef) {
          const errCode = postComputed[errRef].error;
          sync();
          if (missingDollar) {
            recordErr('Let op bij doorvoeren (vulgreep): ' + errRef + ' geeft ' + errCode + ' doordat relatieve celverwijzingen automatisch meeschuiven naar beneden. Zet een vaste cel (zoals een btw- of tariefcel) vast met dollartekens (bijv. $E$1, sneltoets F4) voordat je doorvoert!');
          } else {
            recordErr('Let op bij doorvoeren (vulgreep): ' + explainExcelError(errCode, state.cells[errRef].raw, errRef));
          }
          return;
        }
        if (needsAbsRef && missingDollar) {
          sync();
          recordErr('Let op bij doorvoeren (vulgreep): je bronformule in ' + srcRef + ' gebruikt alleen relatieve verwijzingen zonder dollarteken ($). Daardoor schuift de vaste cel mee naar beneden! Druk op F4 in de formulebalk (bijv. $E$1) om een absolute verwijzing te maken en voer opnieuw door.');
          return;
        }
      }
      if (recoveredFromAbove) {
        sync('Tip: Enter verplaatst je selectie één rij omlaag; Excel heeft de ' + (isFormula ? 'formule' : 'waarde') + ' uit ' + srcRef + ' automatisch doorgevoerd naar ' + filled + ' onderliggende cel(len). Gebruik Ctrl+Enter om op dezelfde cel te blijven.', 'info');
      } else {
        sync('Vulgreep uitgevoerd: ' + (isFormula ? 'formule' : 'waarde') + ' doorgevoerd naar ' + filled + ' onderliggende cel(len).', 'success');
      }
    }

    function sortDataRows(colLetter, dir) {
      const EF = getFormulaLib();
      const formatMaps = ['cellBg', 'cellBold', 'cellItalic', 'cellUnderline', 'cellAlign', 'cellDec', 'cellBorder', 'cellColor'];
      const dataRows = [];
      for (let r = 2; r <= state.rows; r += 1) {
        const aVal = state.cells['A' + r] ? state.cells['A' + r].raw : '';
        if (!aVal || String(aVal).toLowerCase().indexOf('totaal') !== -1 || String(aVal).toLowerCase().indexOf('gemiddelde') !== -1) {
          continue;
        }
        const rowObj = { rowNum: r, cells: [], styles: [] };
        for (let c = 0; c < state.cols; c += 1) {
          const ref = colIdxToLetter(c) + String(r);
          rowObj.cells.push(state.cells[ref] ? cloneDeep(state.cells[ref]) : { raw: '', format: 'general', header: false, locked: false });
          const cellStyle = {};
          for (let fm = 0; fm < formatMaps.length; fm += 1) {
            const mKey = formatMaps[fm];
            if (Object.prototype.hasOwnProperty.call(ui[mKey], ref)) {
              cellStyle[mKey] = ui[mKey][ref];
            }
          }
          rowObj.styles.push(cellStyle);
        }
        dataRows.push(rowObj);
      }
      if (state.sheetProtected) {
        const hasLockedDataCell = dataRows.some(function (rowObj) {
          return rowObj.cells.some(function (cell) {
            return Boolean(cell && cell.locked);
          });
        });
        if (hasLockedDataCell) {
          recordErr('Sorteren geblokkeerd: het gegevensbereik bevat beveiligde cellen (werkbladbeveiliging actief). Hef eerst de beveiliging op via Controleren → Blad beveiligen.');
          return;
        }
      }
      const origRowNums = dataRows.map(function (d) { return d.rowNum; });
      const computed = computeSheet(state);
      const sortColIdx = EF && typeof EF.colLettersToIndex === 'function'
        ? EF.colLettersToIndex(colLetter)
        : (colLetter.charCodeAt(0) - 65);
      dataRows.sort(function (ra, rb) {
        const va = computed[colLetter + ra.rowNum] ? computed[colLetter + ra.rowNum].value : (ra.cells[sortColIdx] ? ra.cells[sortColIdx].raw : '');
        const vb = computed[colLetter + rb.rowNum] ? computed[colLetter + rb.rowNum].value : (rb.cells[sortColIdx] ? rb.cells[sortColIdx].raw : '');
        const cmp = (typeof va === 'number' && typeof vb === 'number')
          ? va - vb
          : String(va).localeCompare(String(vb), 'nl');
        return dir === 'desc' ? -cmp : cmp;
      });
      for (let i = 0; i < dataRows.length; i += 1) {
        const srcRow = dataRows[i].rowNum;
        const destRow = origRowNums[i];
        const rowDelta = destRow - srcRow;
        for (let c = 0; c < state.cols; c += 1) {
          const destRef = colIdxToLetter(c) + String(destRow);
          const cellCopy = cloneDeep(dataRows[i].cells[c]);
          if (rowDelta !== 0 && EF && typeof cellCopy.raw === 'string' && cellCopy.raw.trim().startsWith('=')) {
            cellCopy.raw = EF.shiftReferences(cellCopy.raw, rowDelta, 0);
          }
          state.cells[destRef] = cellCopy;
          const cellStyle = dataRows[i].styles[c];
          for (let fm = 0; fm < formatMaps.length; fm += 1) {
            const mKey = formatMaps[fm];
            if (Object.prototype.hasOwnProperty.call(cellStyle, mKey)) {
              ui[mKey][destRef] = cellStyle[mKey];
            } else {
              delete ui[mKey][destRef];
            }
          }
        }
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
      const chartSvg = buildChartSvgMarkup(state.chart, items);
      const typeLabel = state.chart.type === 'line' ? 'lijngrafiek' : state.chart.type === 'pie' ? 'cirkelgrafiek' : 'kolomgrafiek';

      return (
        '<div class="excel-card">' +
          '<strong data-xchart-heading="true">Grafiek (' + escapeHtml(typeLabel) + '): ' + escapeHtml(state.chart.title || 'Grafiektitel') + '</strong>' +
          chartSvg +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<input type="text" class="sim-input" data-xinput="chart-title" value="' + escapeHtml(state.chart.title || '') + '" placeholder="Grafiektitel..." aria-label="Grafiektitel">' +
            '<input type="text" class="sim-input" data-xinput="chart-alt" value="' + escapeHtml(state.chart.altText || '') + '" placeholder="Alt-tekst grafiek..." aria-label="Alt-tekst grafiek">' +
          '</div>' +
        '</div>'
      );
    }

    function getPivotFieldMeta(computed) {
      const cols = [];
      for (let c = 0; c < state.cols; c += 1) {
        const letter = colIdxToLetter(c);
        const hdr = computed[letter + '1'] && computed[letter + '1'].value !== ''
          ? String(computed[letter + '1'].value)
          : ('Kolom ' + letter);
        let hasNumeric = false;
        let hasAny = false;
        for (let r = 2; r <= state.rows; r += 1) {
          const aRaw = String((computed['A' + r] && computed['A' + r].value) || '').toLowerCase();
          if (aRaw.indexOf('totaal') !== -1 || aRaw.indexOf('gemiddelde') !== -1) continue;
          const v = computed[letter + r] ? computed[letter + r].value : '';
          if (v !== '' && v !== null && v !== undefined) hasAny = true;
          if (typeof v === 'number' && Number.isFinite(v)) hasNumeric = true;
        }
        if (hasAny || (computed[letter + '1'] && computed[letter + '1'].value !== '')) {
          cols.push({ letter, label: hdr, hasNumeric });
        }
      }
      if (cols.length === 0) {
        cols.push({ letter: 'A', label: 'Kolom A', hasNumeric: false }, { letter: 'B', label: 'Kolom B', hasNumeric: true });
      }
      return cols;
    }

    function formatPivotNum(val, agg) {
      if (!Number.isFinite(val)) return '0';
      if (agg === 'COUNT') return formatNlThousands(Math.round(val), 0);
      if (agg === 'AVERAGE') return formatNlThousands(val, 1);
      return Number.isInteger(val) ? formatNlThousands(val, 0) : formatNlThousands(val, 2);
    }

    function renderPivotCard(computed) {
      if (!state.pivot) return '';
      const fieldMeta = getPivotFieldMeta(computed);
      const rowCol = state.pivot.rowField || 'A';
      const defaultNumCol = fieldMeta.find(function (f) { return f.hasNumeric && f.letter !== rowCol; }) ||
        fieldMeta.find(function (f) { return f.hasNumeric; }) ||
        fieldMeta[Math.min(1, fieldMeta.length - 1)];
      let valCol = state.pivot.valueField || (defaultNumCol ? defaultNumCol.letter : 'B');
      const valMeta = fieldMeta.find(function (f) { return f.letter === valCol; });
      if (!valMeta || (!valMeta.hasNumeric && defaultNumCol && defaultNumCol.hasNumeric && state.pivot.agg !== 'COUNT' && !state.pivot.userPickedValue)) {
        valCol = defaultNumCol ? defaultNumCol.letter : valCol;
      }
      const rowMeta = fieldMeta.find(function (f) { return f.letter === rowCol; }) || { letter: rowCol, label: 'Rijlabel' };
      const activeValMeta = fieldMeta.find(function (f) { return f.letter === valCol; }) || { letter: valCol, label: 'Waarde' };

      const groups = Object.create(null);
      const uniqueGroups = [];
      let grandSum = 0;
      let grandCount = 0;
      for (let r = 2; r <= state.rows; r += 1) {
        const aCheck = computed['A' + r] ? String(computed['A' + r].value || '').toLowerCase() : '';
        if (aCheck.indexOf('totaal') !== -1 || aCheck.indexOf('gemiddelde') !== -1) continue;
        const gKey = computed[rowCol + r] ? String(computed[rowCol + r].value || '') : '';
        if (!gKey || gKey.toLowerCase().indexOf('totaal') !== -1) continue;
        if (uniqueGroups.indexOf(gKey) === -1) uniqueGroups.push(gKey);
        if (state.pivot.slicerValue && gKey.toLowerCase() !== state.pivot.slicerValue.toLowerCase()) continue;
        const rawVal = computed[valCol + r] ? computed[valCol + r].value : 0;
        const numVal = typeof rawVal === 'number' && Number.isFinite(rawVal) ? rawVal : 0;
        if (!groups[gKey]) groups[gKey] = { sum: 0, count: 0 };
        groups[gKey].sum += numVal;
        groups[gKey].count += 1;
        grandSum += numVal;
        grandCount += 1;
      }
      const rowsHtml = Object.keys(groups).map(function (k) {
        const g = groups[k];
        const calcVal = state.pivot.agg === 'AVERAGE'
          ? (g.count > 0 ? g.sum / g.count : 0)
          : state.pivot.agg === 'COUNT'
            ? g.count
            : g.sum;
        return '<tr><td>' + escapeHtml(k) + '</td><td class="excel-pivot-num">' + escapeHtml(formatPivotNum(calcVal, state.pivot.agg)) + '</td></tr>';
      }).join('');
      const grandVal = state.pivot.agg === 'AVERAGE'
        ? (grandCount > 0 ? grandSum / grandCount : 0)
        : state.pivot.agg === 'COUNT'
          ? grandCount
          : grandSum;
      const grandRowHtml = grandCount > 0
        ? '<tr class="excel-pivot-total"><td><strong>Eindtotaal</strong></td><td class="excel-pivot-num"><strong>' + escapeHtml(formatPivotNum(grandVal, state.pivot.agg)) + '</strong></td></tr>'
        : '';

      const slicerBtns = uniqueGroups.map(function (ug) {
        const active = state.pivot.slicerValue && state.pivot.slicerValue.toLowerCase() === ug.toLowerCase();
        return '<button type="button" class="sim-btn" data-xact="pivot-slicer" data-val="' + escapeHtml(ug) + '" aria-pressed="' + Boolean(active) + '">' + escapeHtml(ug) + '</button>';
      }).join('');

      const rowFieldOpts = fieldMeta.map(function (f) {
        return '<option value="' + escapeHtml(f.letter) + '"' + (f.letter === rowCol ? ' selected' : '') + '>' + escapeHtml(f.label) + ' (' + f.letter + ')</option>';
      }).join('');
      const valFieldOpts = fieldMeta.map(function (f) {
        return '<option value="' + escapeHtml(f.letter) + '"' + (f.letter === valCol ? ' selected' : '') + '>' + escapeHtml(f.label) + ' (' + f.letter + ')</option>';
      }).join('');

      const aggLabel = formatExcelLabel('agg', state.pivot.agg);
      return (
        '<div class="excel-card excel-card--pivot">' +
          '<div class="excel-pivot-head">' +
            '<strong>Draaitabel (' + escapeHtml(aggLabel) + ' van ' + escapeHtml(activeValMeta.label) + ') + Slicer</strong>' +
          '</div>' +
          '<div class="excel-pivot-fields" role="group" aria-label="Draaitabelvelden">' +
            '<span class="excel-pivot-fields__title">Draaitabelvelden:</span>' +
            '<label class="excel-pivot-field"><span>Rijen</span><select class="sim-select" data-xinput="pivot-row" aria-label="Draaitabel Rijen">' + rowFieldOpts + '</select></label>' +
            '<label class="excel-pivot-field"><span>Waarden</span><select class="sim-select" data-xinput="pivot-val" aria-label="Draaitabel Waarden">' + valFieldOpts + '</select></label>' +
            '<label class="excel-pivot-field"><span>Berekening</span><select class="sim-select" data-xinput="pivot-agg" aria-label="Draaitabel Berekening">' +
              '<option value="SUM"' + (state.pivot.agg === 'SUM' ? ' selected' : '') + '>Som</option>' +
              '<option value="AVERAGE"' + (state.pivot.agg === 'AVERAGE' ? ' selected' : '') + '>Gemiddelde</option>' +
              '<option value="COUNT"' + (state.pivot.agg === 'COUNT' ? ' selected' : '') + '>Aantal</option>' +
            '</select></label>' +
          '</div>' +
          '<div class="excel-pivot-slicer" role="group" aria-label="Slicer ' + escapeHtml(rowMeta.label) + '">' +
            '<span class="excel-pivot-slicer__lbl">Slicer (' + escapeHtml(rowMeta.label) + '):</span>' +
            '<button type="button" class="sim-btn" data-xact="pivot-slicer" data-val="" aria-pressed="' + (!state.pivot.slicerValue) + '">Alle</button>' +
            slicerBtns +
          '</div>' +
          '<table class="word-table excel-pivot-table"><thead><tr><th>' + escapeHtml(rowMeta.label) + '</th><th class="excel-pivot-num">' + escapeHtml(aggLabel) + ' van ' + escapeHtml(activeValMeta.label) + '</th></tr></thead><tbody>' + rowsHtml + grandRowHtml + '</tbody></table>' +
        '</div>'
      );
    }

    function ribbonDrop(id, labelHtml, ariaLabel, menuHtml, extraCls, tip) {
      const isOpen = ui.openMenu === id;
      return (
        '<div class="ribbon-drop">' +
          '<button type="button" class="ribbon-drop-btn' + (extraCls ? ' ' + extraCls : '') + '" data-xdrop="' + id + '" aria-label="' + escapeHtml(ariaLabel) + '" title="' + escapeHtml(tip || ariaLabel) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '">' +
            '<span>' + labelHtml + '</span><span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>' +
          (isOpen ? '<div class="ribbon-menu" role="menu" aria-label="' + escapeHtml(ariaLabel) + '">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    function renderFileMenuBody() {
      return (
        '<div class="ribbon-menu__section">Bestand — ' + escapeHtml(state.sheetName) + '.xlsx</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="start-sheet-rename"><span class="ribbon-menu__item-text"><span>Werkblad hernoemen…</span><span class="ribbon-menu__sub">Naam van tabblad onderaan wijzigen</span></span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="protect-sheet"><span class="ribbon-menu__item-text"><span>Werkblad beveiligen</span><span class="ribbon-menu__sub">Vergrendelde cellen beschermen</span></span>' + (state.sheetProtected ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="freeze-top"><span class="ribbon-menu__item-text"><span>Bovenste rij blokkeren</span><span class="ribbon-menu__sub">Koprij zichtbaar houden bij scrollen</span></span>' + (state.frozenTopRow ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
      );
    }

    function renderFileMenu(hasOpen) {
      const isOpen = ui.openMenu === 'top-file';
      return (
        '<button type="button" class="sim-ribbon-tab sim-ribbon-tab--file" data-xdrop="top-file" aria-haspopup="menu" aria-expanded="' + isOpen + '"' + (hasOpen ? ' data-has-open-step="true" title="Bestand — hier staat een openstaande opdrachtstap"' : '') + '>Bestand' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + ' <span class="ribbon-drop-caret" aria-hidden="true">▾</span></button>'
      );
    }

    function renderExcelMenus(selCell) {
      const curBg = ui.cellBg[state.selectedCell] || 'none';
      const fontMenu =
        '<div class="ribbon-menu__section">Lettertype werkblad</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'calibri' ? ' is-selected' : '') + '" role="menuitem" data-xact="font-family" data-val="calibri"><span>Calibri (Standaard)</span>' + (ui.fontFamily === 'calibri' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'arial' ? ' is-selected' : '') + '" role="menuitem" data-xact="font-family" data-val="arial"><span>Arial</span>' + (ui.fontFamily === 'arial' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'consolas' ? ' is-selected' : '') + '" role="menuitem" data-xact="font-family" data-val="consolas"><span>Consolas (Cijfers)</span>' + (ui.fontFamily === 'consolas' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const bgMenu =
        '<div class="ribbon-menu__section">Opvulkleur cel ' + escapeHtml(state.selectedCell) + '</div>' +
        '<button type="button" class="ribbon-menu__item' + (curBg === 'none' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-bg" data-val="none"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#ffffff;"></span><span>Geen opvulling</span></span>' + (curBg === 'none' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curBg === 'green' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-bg" data-val="green"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#dcfce7;"></span><span>Lichtgroen (Goed)</span></span>' + (curBg === 'green' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curBg === 'yellow' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-bg" data-val="yellow"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#fef9c3;"></span><span>Markeergeel</span></span>' + (curBg === 'yellow' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curBg === 'blue' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-bg" data-val="blue"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#dbeafe;"></span><span>Lichtblauw</span></span>' + (curBg === 'blue' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curBg === 'rose' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-bg" data-val="rose"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#ffe4e6;"></span><span>Lichtrood (Let op)</span></span>' + (curBg === 'rose' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const curFg = ui.cellColor[state.selectedCell] || 'default';
      const fgMenu =
        '<div class="ribbon-menu__section">Tekstkleur cel ' + escapeHtml(state.selectedCell) + '</div>' +
        '<button type="button" class="ribbon-menu__item' + (curFg === 'default' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-color" data-val="default"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#1e293b;"></span><span>Automatisch (Zwart)</span></span>' + (curFg === 'default' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curFg === 'red' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-color" data-val="red"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#c42b1c;"></span><span>Rood (Negatief / Let op)</span></span>' + (curFg === 'red' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curFg === 'green' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-color" data-val="green"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#107c41;"></span><span>Excel-groen</span></span>' + (curFg === 'green' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (curFg === 'blue' ? ' is-selected' : '') + '" role="menuitem" data-xact="cell-color" data-val="blue"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#0078d4;"></span><span>Blauw (Invoer)</span></span>' + (curFg === 'blue' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const textDateMenu =
        '<div class="ribbon-menu__section">Tekst, Afronden &amp; Datum</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=AFRONDEN(B2;2)"><span>AFRONDEN(getal; 2)</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=TEKST.SAMENV(A2;&quot; - &quot;;B2)"><span>TEKST.SAMENV(A2; B2)</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=AANTAL(B2:B4)"><span>AANTAL(bereik)</span></button>';

      const fmtMenu =
        '<div class="ribbon-menu__section">Getalnotatie (' + escapeHtml(state.selectedCell) + ')</div>' +
        '<button type="button" class="ribbon-menu__item' + (selCell.format === 'general' ? ' is-selected' : '') + '" role="menuitem" data-xact="format" data-val="general"><span>Standaard</span>' + (selCell.format === 'general' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selCell.format === 'currency' ? ' is-selected' : '') + '" role="menuitem" data-xact="format" data-val="currency"><span>€ Valuta (€ 12,50)</span>' + (selCell.format === 'currency' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selCell.format === 'percent' ? ' is-selected' : '') + '" role="menuitem" data-xact="format" data-val="percent"><span>% Procent (21,0%)</span>' + (selCell.format === 'percent' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selCell.format === 'integer' ? ' is-selected' : '') + '" role="menuitem" data-xact="format" data-val="integer"><span>Geheel getal (0 decimalen)</span>' + (selCell.format === 'integer' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const curCondThr = state.conditionalFormat
        ? Number(state.conditionalFormat.threshold)
        : ((cfg.defaultCondThreshold !== undefined) ? Number(cfg.defaultCondThreshold) : 5.5);
      const condMenu =
        '<div class="ribbon-menu__section">Voorwaardelijke opmaak</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="cond-fmt"><span class="ribbon-menu__item-text"><span>' + (state.conditionalFormat ? 'Regels wissen' : 'Markeringsregels (groen bij ≥ ' + escapeHtml(String(curCondThr).replace('.', ',')) + ')') + '</span><span class="ribbon-menu__sub">Markeer gegevenscellen t.o.v. drempelwaarde (excl. totalen)</span></span>' + (state.conditionalFormat ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const tableMenu =
        '<div class="ribbon-menu__section">Opmaken als tabel</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="format-table"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#107C41;"></span><span class="ribbon-menu__item-text"><span>' + (state.tableFormatted ? 'Tabelopmaak uitschakelen' : 'Tabelstijl Groen (Medium)') + '</span><span class="ribbon-menu__sub">Gevlekte rijen &amp; koprij</span></span></span>' + (state.tableFormatted ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const fillMenu =
        '<div class="ribbon-menu__section">Doorvoeren &amp; Wissen</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="autofill"><span>Omlaag doorvoeren (Vulgreep)</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="clear-active-cell"><span>Celinhoud wissen</span><span class="office-ctx-kbd">Del</span></button>';

      const pivotMenu =
        '<div class="ribbon-menu__section">Draaitabel maken</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="pivot" data-val="SUM"><span>Draaitabel — SOM</span>' + (state.pivot && state.pivot.agg === 'SUM' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="pivot" data-val="AVERAGE"><span>Draaitabel — GEMIDDELDE</span>' + (state.pivot && state.pivot.agg === 'AVERAGE' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="pivot" data-val="COUNT"><span>Draaitabel — AANTAL</span>' + (state.pivot && state.pivot.agg === 'COUNT' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const chartMenu =
        '<div class="ribbon-menu__section">Aanbevolen grafieken</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="chart" data-val="bar"><span>Kolomgrafiek (Gegroepeerd)</span>' + (state.chart && state.chart.type === 'bar' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="chart" data-val="line"><span>Lijngrafiek</span>' + (state.chart && state.chart.type === 'line' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="chart" data-val="pie"><span>Cirkelgrafiek</span>' + (state.chart && state.chart.type === 'pie' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const orientMenu =
        '<div class="ribbon-menu__section">Afdrukstand werkblad</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.pageOrientation === 'portrait' ? ' is-selected' : '') + '" role="menuitem" data-xact="page-orient" data-val="portrait"><span>Staand</span>' + (ui.pageOrientation === 'portrait' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.pageOrientation === 'landscape' ? ' is-selected' : '') + '" role="menuitem" data-xact="page-orient" data-val="landscape"><span>Liggend</span>' + (ui.pageOrientation === 'landscape' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const sheetOptMenu =
        '<div class="ribbon-menu__section">Bladopties (Weergeven)</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="toggle-gridlines"><span>Rasterlijnen weergeven</span>' + (ui.showGridlines ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="toggle-headers"><span>Koppen (A,B,C / 1,2,3)</span>' + (ui.showHeaders ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const autoRange = detectAutoRange(state.selectedCell, computeForDisplay()) || 'B2:B4';
      const autoSumMenu =
        '<div class="ribbon-menu__section">AutoSom (NL-functies)</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=SOM(' + autoRange + ')"><span>Σ SOM</span><span class="office-ctx-kbd">=SOM(' + autoRange + ')</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=GEMIDDELDE(' + autoRange + ')"><span>GEMIDDELDE</span><span class="office-ctx-kbd">=GEMIDDELDE(' + autoRange + ')</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=AANTAL(' + autoRange + ')"><span>AANTAL</span><span class="office-ctx-kbd">=AANTAL(' + autoRange + ')</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=MAX(' + autoRange + ')"><span>MAX</span><span class="office-ctx-kbd">=MAX(' + autoRange + ')</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=MIN(' + autoRange + ')"><span>MIN</span><span class="office-ctx-kbd">=MIN(' + autoRange + ')</span></button>';

      const logicMenu =
        '<div class="ribbon-menu__section">Logisch &amp; Zoeken</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=ALS(B2>=5,5;&quot;Voldoende&quot;;&quot;Onvoldoende&quot;)"><span>ALS (voorwaarde)</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=X.ZOEKEN(A2;A2:A4;B2:B4)"><span>X.ZOEKEN</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="insert-fx" data-val="=VERT.ZOEKEN(A2;A2:B4;2;ONWAAR)"><span>VERT.ZOEKEN</span></button>';

      const activeColMatch = /^([A-Z]+)/.exec(state.selectedCell || 'B2');
      const activeCol = activeColMatch ? activeColMatch[1] : 'B';
      const sortMenu =
        (activeCol !== 'B'
          ? '<div class="ribbon-menu__section">Sorteren op actieve kolom ' + activeCol + '</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="sort" data-val="' + activeCol + ':asc"><span>Kolom ' + activeCol + ' oplopend (A → Z / 0 → 9)</span>' + (state.sortState && state.sortState.col === activeCol && state.sortState.dir === 'asc' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="sort" data-val="' + activeCol + ':desc"><span>Kolom ' + activeCol + ' aflopend (Z → A / 9 → 0)</span>' + (state.sortState && state.sortState.col === activeCol && state.sortState.dir === 'desc' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<div class="ribbon-menu__divider"></div>'
          : '') +
        '<div class="ribbon-menu__section">Sorteren op kolom B</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="sort" data-val="B:asc"><span>Oplopend sorteren (A → Z / 0 → 9)</span>' + (state.sortState && state.sortState.col === 'B' && state.sortState.dir === 'asc' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="sort" data-val="B:desc"><span>Aflopend sorteren (Z → A / 9 → 0)</span>' + (state.sortState && state.sortState.col === 'B' && state.sortState.dir === 'desc' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="freeze-top"><span>Bovenste rij blokkeren</span>' + (state.frozenTopRow ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const toolsMenu =
        '<div class="ribbon-menu__section">Hulpmiddelen voor gegevens</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="data-validation"><span>Gegevensvalidatie</span>' + (state.dataValidation ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="goal-seek"><span>Wat-als-analyse: Doelzoeken…</span>' + (state.goalSeek && state.goalSeek.solved ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="clear-filter"><span>Filter wissen</span></button>';

      const whatIfMenu =
        '<div class="ribbon-menu__section">Wat-als-analyse</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="goal-seek"><span class="ribbon-menu__item-text"><span>Doelzoeken…</span><span class="ribbon-menu__sub">Zoek benodigde invoerwaarde voor doelresultaat</span></span>' + (state.goalSeek && state.goalSeek.solved ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const freezeMenu =
        '<div class="ribbon-menu__section">Titels blokkeren</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="freeze-top"><span class="ribbon-menu__item-text"><span>Bovenste rij blokkeren</span><span class="ribbon-menu__sub">Rij 1 altijd zichtbaar houden</span></span>' + (state.frozenTopRow ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const showMenu =
        '<div class="ribbon-menu__section">Weergeven in werkblad</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="toggle-formulabar"><span>Formulebalk (fx)</span>' + (ui.showFormulaBar ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="toggle-gridlines"><span>Rasterlijnen</span>' + (ui.showGridlines ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="toggle-headers"><span>Koppen (A,B,C / 1,2,3)</span>' + (ui.showHeaders ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const zoomMenu =
        '<div class="ribbon-menu__section">Zoomniveau</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 90 ? ' is-selected' : '') + '" role="menuitem" data-xact="zoom" data-val="90"><span>90%</span>' + (ui.zoom === 90 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 100 ? ' is-selected' : '') + '" role="menuitem" data-xact="zoom" data-val="100"><span>100% (Standaard)</span>' + (ui.zoom === 100 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 115 ? ' is-selected' : '') + '" role="menuitem" data-xact="zoom" data-val="115"><span>115%</span>' + (ui.zoom === 115 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      return {
        fontMenu, bgMenu, fgMenu, textDateMenu, fmtMenu, condMenu, tableMenu, fillMenu,
        pivotMenu, chartMenu, orientMenu, sheetOptMenu, autoSumMenu,
        logicMenu, sortMenu, toolsMenu, whatIfMenu, freezeMenu, showMenu, zoomMenu,
      };
    }

    function renderTopTabDropdown(tabId, selCell) {
      const m = renderExcelMenus(selCell);
      switch (tabId) {
        case 'start':
          return m.fmtMenu + '<div class="ribbon-menu__divider"></div>' + m.tableMenu + m.condMenu + '<div class="ribbon-menu__divider"></div>' + m.fillMenu;
        case 'invoegen':
          return m.pivotMenu + '<div class="ribbon-menu__divider"></div>' + m.chartMenu;
        case 'indeling':
          return m.orientMenu + '<div class="ribbon-menu__divider"></div>' + m.sheetOptMenu;
        case 'formules':
          return m.autoSumMenu + '<div class="ribbon-menu__divider"></div>' + m.logicMenu;
        case 'gegevens':
          return m.sortMenu + '<div class="ribbon-menu__divider"></div>' + m.toolsMenu;
        case 'controleren':
          return (
            '<div class="ribbon-menu__section">Werkblad &amp; Beveiliging</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="start-sheet-rename"><span>Werkblad hernoemen…</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-xact="protect-sheet"><span>Werkblad beveiligen</span>' + (state.sheetProtected ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'beeld':
          return m.freezeMenu + '<div class="ribbon-menu__divider"></div>' + m.showMenu + '<div class="ribbon-menu__divider"></div>' + m.zoomMenu;
        default:
          return '';
      }
    }

    function renderToolbar() {
      const selCell = state.cells[state.selectedCell] || { format: 'general' };
      const m = renderExcelMenus(selCell);
      switch (state.activeTab) {
        case 'start': {
          const fmtLabel = selCell.format === 'currency' ? 'Valuta' : selCell.format === 'percent' ? 'Procent' : selCell.format === 'number' ? 'Getal' : selCell.format === 'integer' ? 'Geheel' : 'Standaard';
          const fontLabel = ui.fontFamily === 'arial' ? 'Arial' : ui.fontFamily === 'consolas' ? 'Consolas' : 'Calibri';
          const isSelBold = Boolean(ui.cellBold[state.selectedCell]);
          const isSelItalic = Boolean(ui.cellItalic[state.selectedCell]);
          const isSelUl = Boolean(ui.cellUnderline[state.selectedCell]);
          const curAlign = ui.cellAlign[state.selectedCell] || '';
          const curBg = ui.cellBg[state.selectedCell] || 'none';
          const curFg = ui.cellColor[state.selectedCell] || 'default';
          const isSelBorder = Boolean(ui.cellBorder[state.selectedCell]);
          const bgHex = curBg === 'green' ? '#4ade80' : curBg === 'yellow' ? '#facc15' : curBg === 'blue' ? '#60a5fa' : curBg === 'rose' ? '#fb7185' : '#eab308';
          const fgHex = curFg === 'red' ? '#c42b1c' : curFg === 'green' ? '#107c41' : curFg === 'blue' ? '#0078d4' : '#c42b1c';
          const fillSwatchLabel = '<span class="ribbon-color-letter xl-paint-btn">' + ico('bucket', 15) + '<span class="ribbon-color-bar" style="background:' + bgHex + ';"></span></span>';
          const fgSwatchLabel = '<span class="ribbon-color-letter xl-paint-btn">' + ico('fontColor', 15) + '<span class="ribbon-color-bar" style="background:' + fgHex + ';"></span></span>';
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Start-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('xfont', fontLabel, 'Lettertype kiezen', m.fontMenu, 'ribbon-drop-btn--font') +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="toggle-bold" aria-pressed="' + isSelBold + '" aria-label="Vet" title="Vet (Ctrl+B)"><strong>B</strong></button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="toggle-italic" aria-pressed="' + isSelItalic + '" aria-label="Cursief" title="Cursief (Ctrl+I)"><em>I</em></button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="toggle-underline" aria-pressed="' + isSelUl + '" aria-label="Onderstrepen" title="Onderstrepen (Ctrl+U)"><u>U</u></button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="toggle-border" aria-pressed="' + isSelBorder + '" aria-label="Randen" title="Alle randen aan/uit">' + ico('borders', 15) + '</button>' +
                ribbonDrop('xbg', fillSwatchLabel, 'Opvulkleur cel', m.bgMenu, 'xl-idrop', 'Opvulkleur') +
                ribbonDrop('xfg', fgSwatchLabel, 'Tekstkleur cel', m.fgMenu, 'xl-idrop', 'Tekstkleur') +
              '</div><span class="sim-toolbar-group__label">Lettertype</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="cell-align" data-val="left" aria-pressed="' + (curAlign === 'left') + '" aria-label="Links uitlijnen" title="Links uitlijnen">' + ico('alignLeft', 15) + '</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="cell-align" data-val="center" aria-pressed="' + (curAlign === 'center') + '" aria-label="Centreren" title="Centreren">' + ico('alignCenter', 15) + '</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="cell-align" data-val="right" aria-pressed="' + (curAlign === 'right') + '" aria-label="Rechts uitlijnen" title="Rechts uitlijnen">' + ico('alignRight', 15) + '</button>' +
              '</div><span class="sim-toolbar-group__label">Uitlijning</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('numfmt', fmtLabel, 'Getalnotatie kiezen', m.fmtMenu) +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="format" data-val="currency" aria-label="Valuta" title="Financiële getalnotatie (Ctrl+Shift+4)">€</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="format" data-val="percent" aria-label="Procent" title="Procentnotatie (Ctrl+Shift+5)">%</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="format" data-val="number" aria-label="Duizendtalscheidingsteken" title="Duizendtalscheidingsteken (1.234,50)">' + ico('thousands', 15) + '</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="dec-step" data-val="1" aria-label="Meer decimalen" title="Meer decimalen">' + ico('decInc', 15) + '</button>' +
                '<button type="button" class="sim-btn excel-fmt-btn" data-xact="dec-step" data-val="-1" aria-label="Minder decimalen" title="Minder decimalen">' + ico('decDec', 15) + '</button>' +
              '</div><span class="sim-toolbar-group__label">Getal</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('condfmt', ico('condfmt', 15) + ' Opmaak', 'Voorwaardelijke opmaak', m.condMenu, '', 'Voorwaardelijke opmaak') +
                ribbonDrop('fmttbl', ico('table', 15) + ' Tabel', 'Opmaken als tabel', m.tableMenu, '', 'Opmaken als tabel (Ctrl+T)') +
              '</div><span class="sim-toolbar-group__label">Stijlen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('start-autosum', ico('autosum', 15) + ' AutoSom', 'AutoSom functie kiezen', m.autoSumMenu, '', 'AutoSom (Alt+=)') +
                ribbonDrop('fill', ico('fill', 15) + ' Doorvoeren', 'Doorvoeren en wissen', m.fillMenu, '', 'Doorvoeren — omlaag (Ctrl+D)') +
                ribbonDrop('start-sort', ico('sortFilter', 15) + ' Sorteren', 'Sorteren en blokkeren', m.sortMenu, '', 'Sorteren en filteren') +
              '</div><span class="sim-toolbar-group__label">Bewerken</span></div>' +
            '</div>'
          );
        }

        case 'invoegen':
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Invoegen-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('pivot', ico('pivot', 15) + ' Draaitabel', 'Draaitabel invoegen', m.pivotMenu, '', 'Draaitabel invoegen') +
                '<button type="button" class="sim-btn" data-xact="format-table" aria-pressed="' + Boolean(state.tableFormatted) + '" title="Tabel (Ctrl+T)">' + ico('tableIns', 15) + '<span>Tabel</span></button>' +
              '</div><span class="sim-toolbar-group__label">Tabellen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('charts', ico('chartRec', 15) + ' Grafieken', 'Grafiek invoegen', m.chartMenu, '', 'Aanbevolen grafieken (Alt+F1)') +
                '<button type="button" class="sim-btn" data-xact="chart" data-val="bar" title="Kolomgrafiek invoegen">' + ico('chart', 15) + '<span>Kolom</span></button>' +
                '<button type="button" class="sim-btn" data-xact="chart" data-val="line" title="Lijngrafiek invoegen">' + ico('chartLine', 15) + '<span>Lijn</span></button>' +
                '<button type="button" class="sim-btn" data-xact="chart" data-val="pie" title="Cirkelgrafiek invoegen">' + ico('chartPie', 15) + '<span>Cirkel</span></button>' +
              '</div><span class="sim-toolbar-group__label">Grafieken</span></div>' +
            '</div>'
          );

        case 'indeling':
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Pagina-indeling">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('orient', ico('orient', 15) + ' Afdrukstand', 'Afdrukstand', m.orientMenu) +
              '</div><span class="sim-toolbar-group__label">Pagina-instelling</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('sheetopts', ico('gridlines', 15) + ' Bladopties', 'Bladopties', m.sheetOptMenu) +
              '</div><span class="sim-toolbar-group__label">Bladopties</span></div>' +
            '</div>'
          );

        case 'formules':
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Formules">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-xact="focus-fx" title="Functie invoegen">' + ico('fxIco', 15) + '<span>Functie invoegen</span></button>' +
                ribbonDrop('autosum', ico('autosum', 15) + ' AutoSom', 'AutoSom functies', m.autoSumMenu, '', 'AutoSom (Alt+=)') +
                ribbonDrop('logic', ico('logic', 15) + ' Logisch &amp; Zoeken', 'Logische en zoekfuncties', m.logicMenu) +
                ribbonDrop('textdate', ico('fxIco', 15) + ' Tekst &amp; Datum', 'Tekst- en afrondfuncties', m.textDateMenu) +
              '</div><span class="sim-toolbar-group__label">Functiebibliotheek</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-xact="toggle-show-formulas" aria-pressed="' + Boolean(ui.showFormulas) + '" title="Formules in cellen tonen in plaats van uitkomsten">' + ico('eye', 15) + '<span>Formules weergeven</span></button>' +
              '</div><span class="sim-toolbar-group__label">Formules controleren</span></div>' +
            '</div>'
          );

        case 'gegevens': {
          const dvMinDef = cfg.validationMin !== undefined ? Number(cfg.validationMin) : 1;
          const dvMaxDef = cfg.validationMax !== undefined ? Number(cfg.validationMax) : 100;
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Gegevens-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('sort', ico('sortFilter', 15) + ' Sorteren', 'Sorteren', m.sortMenu, '', 'Sorteren (A→Z / Z→A)') +
                '<input type="text" class="sim-input" data-xinput="filter-val" value="' + escapeHtml((state.filterState && state.filterState.value) || '') + '" placeholder="Filter op tekst..." aria-label="Filterwaarde">' +
                '<button type="button" class="sim-btn" data-xact="apply-filter">' + ico('filter', 15) + '<span>Filter</span></button>' +
                '<button type="button" class="sim-btn" data-xact="clear-filter">' + ico('filterClear', 15) + '<span>Wissen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Sorteren en filteren</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-xact="data-validation" aria-pressed="' + Boolean(state.dataValidation) + '" title="Gegevensvalidatie (' + dvMinDef + '–' + dvMaxDef + ')">Gegevensvalidatie</button>' +
              '</div><span class="sim-toolbar-group__label">Hulpmiddelen voor gegevens</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('whatif', ico('whatif', 15) + ' Wat-als-analyse', 'Wat-als-analyse', m.whatIfMenu, '', 'Wat-als-analyse (Doelzoeken)') +
              '</div><span class="sim-toolbar-group__label">Voorspelling</span></div>' +
            '</div>'
          );
        }

        case 'controleren':
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Controleren en Werkblad">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-xinput="sheet-name" value="' + escapeHtml(state.sheetName) + '" aria-label="Werkbladnaam">' +
                '<button type="button" class="sim-btn" data-xact="rename-sheet">' + ico('rename', 15) + '<span>Tabblad hernoemen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Werkblad</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-xact="protect-sheet" aria-pressed="' + state.sheetProtected + '">' + ico('lock', 15) + '<span>Blad beveiligen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Beveiligen</span></div>' +
            '</div>'
          );

        case 'beeld':
          return (
            '<div class="sim-toolbar xl-ribbon" role="toolbar" aria-label="Excel Beeld">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('freeze', ico('freeze', 15) + ' Titels blokkeren', 'Titels blokkeren', m.freezeMenu, '', 'Titels blokkeren — bovenste rij') +
              '</div><span class="sim-toolbar-group__label">Venster</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('show', ico('eye', 15) + ' Weergeven', 'Weergeven in werkblad', m.showMenu) +
              '</div><span class="sim-toolbar-group__label">Weergeven</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('zoom', ico('zoomIco', 15) + ' Zoomen (' + ui.zoom + '%)', 'Zoomniveau', m.zoomMenu) +
              '</div><span class="sim-toolbar-group__label">Zoomen</span></div>' +
            '</div>'
          );

        default:
          return '';
      }
    }

    function moveSelection(dRow, dCol, opts) {
      const o = opts || {};
      const maxCol = displayCols() - 1;
      const maxRow = displayRows();
      if (o.extend) {
        const base = parseRef(ui.selRange ? ui.selRange.focus : state.selectedCell);
        if (!base) return;
        const fc = o.jump ? (dCol < 0 ? 0 : dCol > 0 ? maxCol : base.col) : Math.max(0, Math.min(maxCol, base.col + dCol));
        const fr = o.jump ? (dRow < 0 ? 1 : dRow > 0 ? maxRow : base.row) : Math.max(1, Math.min(maxRow, base.row + dRow));
        ui.selRange = { anchor: ui.selRange ? ui.selRange.anchor : state.selectedCell, focus: colIdxToLetter(fc) + fr };
        if (ui.selRange.anchor === ui.selRange.focus) ui.selRange = null;
        ui.contextMenu = null;
        ui.openMenu = null;
        ui.inlineEditCell = null;
        ui.focusCellRef = state.selectedCell;
        render();
        return;
      }
      const cur = parseRef(state.selectedCell);
      if (!cur) return;
      let nextCol;
      let nextRow;
      if (o.jump) {
        nextCol = dCol < 0 ? 0 : dCol > 0 ? Math.max(0, state.cols - 1) : cur.col;
        nextRow = dRow < 0 ? 1 : dRow > 0 ? state.rows : cur.row;
      } else {
        nextCol = Math.max(0, Math.min(maxCol, cur.col + dCol));
        nextRow = Math.max(1, Math.min(maxRow, cur.row + dRow));
      }
      const nextRef = colIdxToLetter(nextCol) + String(nextRow);
      state.selectedCell = nextRef;
      ui.selRange = null;
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.inlineEditCell = null;
      ui.inlineMode = null;
      ui.focusCellRef = nextRef;
      render();
    }

    function clearCellValue(ref) {
      const key = String(ref || state.selectedCell).toUpperCase();
      if (state.sheetProtected && state.cells[key] && state.cells[key].locked) {
        recordErr('Deze cel is beveiligd (werkbladbeveiliging actief).');
        return;
      }
      const prev = state.cells[key] || { format: 'general', header: false, locked: false };
      state.cells[key] = Object.assign({}, prev, { raw: '' });
      ui.focusCellRef = state.selectedCell;
      sync('Inhoud van cel ' + key + ' gewist.');
    }

    function clearSelection() {
      const refs = rangeRefs();
      if (refs.length <= 1) {
        clearCellValue(state.selectedCell);
        return;
      }
      let cleared = 0;
      for (let i = 0; i < refs.length; i += 1) {
        const c = state.cells[refs[i]];
        if (!c || c.raw === '' || c.raw === null || c.raw === undefined) continue;
        if (state.sheetProtected && c.locked) continue;
        state.cells[refs[i]] = Object.assign({}, c, { raw: '' });
        cleared += 1;
      }
      ui.focusCellRef = state.selectedCell;
      sync('Inhoud van bereik ' + rangeLabel() + ' gewist (' + cleared + ' cel(len)).');
    }

    function autoSumAction() {
      const computed = computeForDisplay();
      const detected = detectAutoRange(state.selectedCell, computed);
      const formula = detected ? '=SOM(' + detected + ')' : '=SOM()';
      ui.selRange = null;
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.inlineEditCell = state.selectedCell;
      ui.inlineMode = 'edit';
      ui.inlineInitialText = formula;
      ui.inlineDraft = { ref: state.selectedCell, value: formula };
      render();
      if (api && typeof api.showFeedback === 'function') {
        api.showFeedback('AutoSom (Alt+=) stelt ' + formula + ' voor. Druk op Enter om te bevestigen.', 'info');
      }
    }

    function toggleBoldAction() {
      const bRefs = rangeRefs();
      const nextBold = !ui.cellBold[state.selectedCell];
      for (let bi = 0; bi < bRefs.length; bi += 1) {
        if (nextBold) ui.cellBold[bRefs[bi]] = true;
        else delete ui.cellBold[bRefs[bi]];
      }
      sync('Vet (B) ' + (nextBold ? 'ingeschakeld' : 'uitgeschakeld') + ' voor ' + (bRefs.length > 1 ? 'bereik ' + rangeLabel() : 'cel ' + state.selectedCell) + '.');
    }

    function toggleItalicAction() {
      const itRefs = rangeRefs();
      const nextIt = !ui.cellItalic[state.selectedCell];
      for (let ii = 0; ii < itRefs.length; ii += 1) {
        if (nextIt) ui.cellItalic[itRefs[ii]] = true;
        else delete ui.cellItalic[itRefs[ii]];
      }
      sync('Cursief (I) ' + (nextIt ? 'ingeschakeld' : 'uitgeschakeld') + ' voor ' + (itRefs.length > 1 ? 'bereik ' + rangeLabel() : 'cel ' + state.selectedCell) + '.');
    }

    function toggleUnderlineAction() {
      const ulRefs = rangeRefs();
      const nextUl = !ui.cellUnderline[state.selectedCell];
      for (let uiIdx = 0; uiIdx < ulRefs.length; uiIdx += 1) {
        if (nextUl) ui.cellUnderline[ulRefs[uiIdx]] = true;
        else delete ui.cellUnderline[ulRefs[uiIdx]];
      }
      sync('Onderstrepen (U) ' + (nextUl ? 'ingeschakeld' : 'uitgeschakeld') + ' voor ' + (ulRefs.length > 1 ? 'bereik ' + rangeLabel() : 'cel ' + state.selectedCell) + '.');
    }

    function renderContextMenu() {
      if (!ui.contextMenu) return '';
      const ref = ui.contextMenu.cellRef || state.selectedCell;
      const cellObj = state.cells[ref] || { format: 'general' };
      return (
        '<div class="office-ctx-menu" role="menu" aria-label="Excel celmenu" style="left:' + ui.contextMenu.x + 'px;top:' + ui.contextMenu.y + 'px;">' +
          '<div class="office-ctx-header">Cel ' + escapeHtml(ref) + '</div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="inline-edit"><span>Cel bewerken</span><span class="office-ctx-kbd">F2</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="autofill"><span>Doorvoeren naar beneden (Vulgreep)</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="format" data-val="currency"><span>' + (cellObj.format === 'currency' ? '✓ ' : '') + 'Notatie: € Valuta</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="format" data-val="percent"><span>' + (cellObj.format === 'percent' ? '✓ ' : '') + 'Notatie: % Procent</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="format" data-val="integer"><span>' + (cellObj.format === 'integer' ? '✓ ' : '') + 'Notatie: Geheel getal</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="format" data-val="general"><span>' + (cellObj.format === 'general' ? '✓ ' : '') + 'Notatie: Standaard</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="format-table"><span>' + (state.tableFormatted ? '✓ ' : '') + 'Opmaken als tabel</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-xctx="cond-fmt"><span>' + (state.conditionalFormat ? '✓ ' : '') + 'Voorwaardelijke opmaak</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item office-ctx-item--danger" role="menuitem" data-xctx="clear-cell"><span>Celinhoud wissen</span><span class="office-ctx-kbd">Del</span></button>' +
        '</div>'
      );
    }

    function render() {
      if (isRendering || destroyed) return;
      isRendering = true;
      try {
        renderInternal();
      } finally {
        isRendering = false;
      }
    }

    function renderInternal() {
      const computed = computeForDisplay();
      const selCellObj = state.cells[state.selectedCell] || { raw: '', format: 'general' };
      const tabs = [
        { id: 'start', label: 'Start' },
        { id: 'invoegen', label: 'Invoegen' },
        { id: 'indeling', label: 'Pagina-indeling' },
        { id: 'formules', label: 'Formules' },
        { id: 'gegevens', label: 'Gegevens' },
        { id: 'controleren', label: 'Controleren' },
        { id: 'beeld', label: 'Beeld' },
      ];
      const openTabs = getOpenTabsForMission(state, cfg);
      const tabsHtml = renderFileMenu(Boolean(openTabs.file)) + tabs.map(function (t) {
        const menuId = 'top-' + t.id;
        const isOpen = ui.openMenu === menuId;
        const hasOpen = Boolean(openTabs[t.id]);
        return (
          '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (state.activeTab === t.id) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '" data-xtab="' + t.id + '"' + (hasOpen ? ' data-has-open-step="true" title="' + escapeHtml(t.label) + ' — hier staat een openstaande opdrachtstap"' : '') + '>' +
            '<span>' + t.label + '</span>' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + '<span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>'
        );
      }).join('');

      let topMenuPortalHtml = '';
      if (ui.openMenu === 'top-file') {
        topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-xdrop=&quot;top-file&quot;]" role="menu" aria-label="Bestand menu">' + renderFileMenuBody() + '</div>';
      } else if (ui.openMenu && ui.openMenu.indexOf('top-') === 0) {
        const openTabId = ui.openMenu.slice(4);
        const tabMeta = tabs.find(function (x) { return x.id === openTabId; });
        if (tabMeta) {
          topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-xtab=&quot;' + escapeHtml(openTabId) + '&quot;]" role="menu" aria-label="' + escapeHtml(tabMeta.label) + ' menu">' + renderTopTabDropdown(openTabId, selCellObj) + '</div>';
        }
      }

      const dCols = displayCols();
      const dRows = displayRows();
      const selPos = parseRef(state.selectedCell) || { col: 0, row: 1 };
      const rb = rangeBounds() || { c1: selPos.col, c2: selPos.col, r1: selPos.row, r2: selPos.row };
      const hasRange = Boolean(ui.selRange) && (rb.c1 !== rb.c2 || rb.r1 !== rb.r2);

      let headerCols = '<th class="excel-corner"><button type="button" class="excel-hdr-btn excel-corner__btn" data-xhdr-all="true" aria-label="Alles selecteren" title="Alles selecteren"><span class="excel-corner__tri" aria-hidden="true"></span></button></th>';
      for (let c = 0; c < dCols; c += 1) {
        const activeHdr = c >= rb.c1 && c <= rb.c2;
        const cLet = colIdxToLetter(c);
        const colW = ui.colWidths[cLet] ? Number(ui.colWidths[cLet]) : 0;
        const colWStyle = colW ? ' style="width:' + colW + 'px;min-width:' + colW + 'px;"' : '';
        headerCols += '<th scope="col" data-xcol-th="' + cLet + '"' + (activeHdr ? ' class="is-active-hdr"' : '') + colWStyle + '><button type="button" class="excel-hdr-btn" data-xhdr-col="' + cLet + '" aria-label="Kolom ' + cLet + ' selecteren" title="Kolom ' + cLet + ' selecteren">' + cLet + '</button><span class="excel-col-resizer" data-xcol-resize="' + cLet + '" aria-hidden="true" title="Sleep om kolombreedte aan te passen"></span></th>';
      }

      const activeFormulaStr = getActiveFormulaText() || (typeof selCellObj.raw === 'string' && selCellObj.raw.trim().startsWith('=') ? selCellObj.raw : '');
      const refSet = extractReferencedCells(activeFormulaStr);

      let numCount = 0;
      let numSum = 0;
      let fallbackNumCount = 0;
      let fallbackNumSum = 0;
      let rangeFilled = 0;
      let rangeNumCount = 0;
      let rangeSum = 0;
      let totalDataRows = 0;
      let visibleDataRows = 0;
      const showAutoFilter = Boolean(state.tableFormatted || (state.filterState && state.filterState.value));
      let bodyRows = '';
      for (let r = 1; r <= dRows; r += 1) {
        const aRowLow = String((computed['A' + r] && computed['A' + r].value) || '').toLowerCase();
        const isSummaryRow = aRowLow.indexOf('totaal') !== -1 || aRowLow.indexOf('gemiddelde') !== -1;
        let rowHasData = false;
        if (r > 1 && r <= state.rows && !isSummaryRow) {
          for (let hc = 0; hc < state.cols; hc += 1) {
            const hv = computed[colIdxToLetter(hc) + r];
            if (hv && hv.value !== '' && hv.value !== null && hv.value !== undefined) {
              rowHasData = true;
              break;
            }
          }
          if (rowHasData) totalDataRows += 1;
        }
        // Optional row filter across ALL columns (keep row 1 header & summary rows)
        if (state.filterState && state.filterState.value && r > 1) {
          const needle = state.filterState.value.toLowerCase();
          if (!isSummaryRow) {
            let matchedRow = false;
            for (let fc = 0; fc < state.cols; fc += 1) {
              const fCell = computed[colIdxToLetter(fc) + r];
              const fText = String((fCell && fCell.value !== null && fCell.value !== undefined ? fCell.value : '') || '').toLowerCase();
              if (fText.indexOf(needle) !== -1) {
                matchedRow = true;
                break;
              }
            }
            if (!matchedRow) {
              continue;
            }
          }
        }
        if (rowHasData) visibleDataRows += 1;
        const activeRowHdr = r >= rb.r1 && r <= rb.r2;
        let rowCells = '<th scope="row"' + (activeRowHdr ? ' class="is-active-hdr"' : '') + '><button type="button" class="excel-hdr-btn" data-xhdr-row="' + r + '" aria-label="Rij ' + r + ' selecteren" title="Rij ' + r + ' selecteren">' + r + '</button></th>';
        for (let c = 0; c < dCols; c += 1) {
          const cLet = colIdxToLetter(c);
          const colW = ui.colWidths[cLet] ? Number(ui.colWidths[cLet]) : 0;
          const colWStyle = colW ? ' style="width:' + colW + 'px;min-width:' + colW + 'px;"' : '';
          const ref = cLet + String(r);
          const cellObj = state.cells[ref] || { raw: '', format: 'general', header: false };
          const comp = computed[ref] || { value: '', error: null };
          const isNumVal = typeof comp.value === 'number' && Number.isFinite(comp.value);
          if (r > 1 && !cellObj.header && isNumVal && r <= state.rows && c < state.cols) {
            if (!isSummaryRow) {
              const colHdrLow = String((computed[cLet + '1'] && computed[cLet + '1'].value) || '').toLowerCase();
              const isRateCell = cellObj.format === 'percent' || colHdrLow.indexOf('tarief') !== -1 || colHdrLow.indexOf('rente') !== -1;
              fallbackNumCount += 1;
              fallbackNumSum += comp.value;
              if (!isRateCell) {
                numCount += 1;
                numSum += comp.value;
              }
            }
          }
          const inRange = hasRange && c >= rb.c1 && c <= rb.c2 && r >= rb.r1 && r <= rb.r2;
          if (inRange) {
            if (comp.value !== '' && comp.value !== null && comp.value !== undefined) rangeFilled += 1;
            if (isNumVal) {
              rangeNumCount += 1;
              rangeSum += comp.value;
            }
          }
          const isFormulaRaw = typeof cellObj.raw === 'string' && cellObj.raw.trim().startsWith('=');
          const disp = (ui.showFormulas && isFormulaRaw)
            ? cellObj.raw.trim()
            : (comp.error ? comp.error : formatDisplayValue(comp.value, cellObj.format, ui.cellDec[ref]));
          const classes = ['excel-cell-btn'];
          if (ref === state.selectedCell) classes.push('is-selected');
          if (inRange && ref !== state.selectedCell) classes.push('excel-cell-btn--in-range');
          if (refSet.has(ref) && ref !== state.selectedCell) {
            classes.push('excel-cell-btn--ref');
            classes.push('excel-cell-btn--ref' + refSet.get(ref));
          }
          if (ui.showFormulas && isFormulaRaw) classes.push('excel-cell-btn--formula-view');
          const isHeaderCell = cellObj.header || (r === 1 && c < state.cols);
          if (isHeaderCell) classes.push('is-header');
          if (state.tableFormatted && r > 1 && r % 2 === 0 && r <= state.rows && c < state.cols) classes.push('is-table-styled');
          if (typeof comp.value === 'number' && !(ui.showFormulas && isFormulaRaw)) classes.push('is-num');
          if (comp.error) classes.push('is-error');
          if (ui.cellBg[ref] && ui.cellBg[ref] !== 'none') classes.push('excel-cell-btn--bg-' + ui.cellBg[ref]);
          if (ui.cellBold[ref]) classes.push('excel-cell-btn--bold');
          if (ui.cellItalic[ref]) classes.push('excel-cell-btn--italic');
          if (ui.cellUnderline[ref]) classes.push('excel-cell-btn--underline');
          if (ui.cellBorder[ref]) classes.push('excel-cell-btn--border');
          if (ui.cellColor[ref] && ui.cellColor[ref] !== 'default') classes.push('excel-cell-btn--fg-' + ui.cellColor[ref]);
          if (ui.cellAlign[ref]) classes.push('excel-cell-btn--align-' + ui.cellAlign[ref]);
          if (state.conditionalFormat && typeof comp.value === 'number' && r > 1 && !isSummaryRow && !cellObj.header) {
            const thr = Number(state.conditionalFormat.threshold);
            if (comp.value >= thr) classes.push('is-cond-pass');
            else classes.push('is-cond-warn');
          }
          const hasAutoFilterBtn = showAutoFilter && r === 1 && c < state.cols && disp !== '';
          if (hasAutoFilterBtn) classes.push('excel-cell-btn--autofilter');
          const tdCls = ((c >= state.cols || r > state.rows) ? ' class="excel-td--extra"' : '') + ' data-xcol-td="' + cLet + '"' + colWStyle;
          if (ui.inlineEditCell === ref) {
            const initVal = ui.inlineInitialText !== null && ui.inlineInitialText !== undefined ? ui.inlineInitialText : cellObj.raw;
            rowCells += '<td' + tdCls + '><input type="text" class="excel-inline-cell-input" data-xinput="inline-cell" data-inline-ref="' + ref + '" value="' + escapeHtml(initVal) + '" aria-label="Cel ' + ref + ' bewerken"></td>';
          } else {
            const handleHtml = ref === state.selectedCell
              ? '<span class="excel-fill-handle" data-xfill-handle="true" role="presentation" title="Vulgreep: sleep omlaag of klik om formule door te voeren"></span>'
              : '';
            const filterCaretHtml = hasAutoFilterBtn
              ? '<span class="excel-autofilter-caret' + (state.filterState && state.filterState.value ? ' is-filtered' : '') + '" aria-hidden="true">▾</span>'
              : '';
            rowCells += '<td' + tdCls + '><button type="button" class="' + classes.join(' ') + '" role="gridcell" data-cell-ref="' + ref + '" aria-selected="' + (ref === state.selectedCell || inRange) + '" title="Dubbelklik of F2 om te bewerken · Sleep of Shift+klik selecteert een bereik · Rechtermuisknop voor celmenu"><span class="excel-cell-btn__txt">' + escapeHtml(disp) + '</span>' + filterCaretHtml + '</button>' + handleHtml + '</td>';
          }
        }
        bodyRows += '<tr>' + rowCells + '</tr>';
      }

      const extrasHtml = [renderSvgChart(computed), renderPivotCard(computed)].filter(Boolean).join('');
      function fmtStat(n) {
        return Number.isInteger(n) ? String(n) : (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
      }
      const effNumCount = numCount > 0 ? numCount : fallbackNumCount;
      const effNumSum = numCount > 0 ? numSum : fallbackNumSum;
      const statCount = hasRange ? rangeFilled : effNumCount;
      const statNum = hasRange ? rangeNumCount : effNumCount;
      const statSumVal = hasRange ? rangeSum : effNumSum;
      const avgDisp = statNum > 0 ? (hasRange ? fmtStat(statSumVal / statNum) : (statSumVal / statNum).toFixed(1).replace('.', ',')) : '—';
      const sumDisp = statNum > 0 ? fmtStat(statSumVal) : '—';

      const curSheetId = state.activeSheetId || 'primary';
      const primaryTabName = (curSheetId !== 'primary' && state.primarySheetBackup)
        ? state.primarySheetBackup.sheetName
        : state.sheetName;
      const allSheetTabs = [{ id: 'primary', sheetName: primaryTabName }];
      if (Array.isArray(state.extraSheets)) {
        for (let si = 0; si < state.extraSheets.length; si += 1) {
          const ex = state.extraSheets[si];
          if (ex && ex.id) {
            allSheetTabs.push({
              id: ex.id,
              sheetName: ex.id === curSheetId ? state.sheetName : ex.sheetName,
            });
          }
        }
      }
      const sheetTabHtml = allSheetTabs.map(function (tab) {
        if (tab.id === curSheetId) {
          if (ui.editingSheetTab) {
            return (
              '<div class="excel-sheet-rename-wrap">' +
                '<input type="text" class="sim-input" data-xinput="sheet-tab-rename" value="' + escapeHtml(state.sheetName) + '" aria-label="Werkbladnaam wijzigen">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-xact="save-sheet-tab">Opslaan</button>' +
                '<button type="button" class="sim-btn" data-xact="cancel-sheet-tab">Annuleren</button>' +
              '</div>'
            );
          }
          return (
            '<button type="button" class="excel-sheet-tab is-active" data-xsheet-tab="true" aria-current="page" title="Dubbelklik of rechtermuisknop om werkblad te hernoemen">' +
              '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2" width="13" height="12" rx="2" fill="#e6f4ec" stroke="#107C41" stroke-width="1.4"/><line x1="1.5" y1="6" x2="14.5" y2="6" stroke="#107C41" stroke-width="1.2"/><line x1="6.5" y1="6" x2="6.5" y2="14" stroke="#107C41" stroke-width="1.2"/></svg>' +
              '<span>' + escapeHtml(tab.sheetName) + '</span>' +
            '</button>'
          );
        }
        return (
          '<button type="button" class="excel-sheet-tab excel-sheet-tab--inactive" data-xact="switch-sheet" data-val="' + escapeHtml(tab.id) + '" title="Wissel naar werkblad ' + escapeHtml(tab.sheetName) + '">' +
            '<span>' + escapeHtml(tab.sheetName) + '</span>' +
          '</button>'
        );
      }).join('');

      const gridClasses = [
        'excel-grid',
        'excel-grid--font-' + ui.fontFamily,
        !ui.showGridlines ? 'excel-grid--no-gridlines' : '',
        !ui.showHeaders ? 'excel-grid--no-headers' : '',
      ].filter(Boolean).join(' ');
      const zoomFactor = (Math.max(50, Math.min(200, ui.zoom)) / 100).toFixed(2);
      const statusMode = ui.inlineEditCell
        ? ((isFormulaPointMode() || hasUnclosedFormulaParen()) ? 'Aanwijzen' : (ui.inlineMode === 'enter' ? 'Invoeren' : 'Bewerken'))
        : (ui.formulaDraft !== null ? 'Bewerken' : 'Gereed');
      const a11yText = (state.chart && !String(state.chart.altText || '').trim())
        ? 'Toegankelijkheid: alt-tekst grafiek ontbreekt'
        : 'Toegankelijkheid: alles in orde';
      const qatHtml =
        '<span class="sim-qat" role="toolbar" aria-label="Werkbalk Snelle toegang">' +
          '<button type="button" class="sim-qat__btn" data-xact="qat-save" title="Opslaan (Ctrl+S)" aria-label="Opslaan (Ctrl+S)">' + ico('save') + '</button>' +
          '<button type="button" class="sim-qat__btn" data-xact="undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken (Ctrl+Z)"' + (undoStack.length === 0 ? ' disabled' : '') + '>' + ico('undo') + '</button>' +
          '<button type="button" class="sim-qat__btn" data-xact="redo" title="Opnieuw (Ctrl+Y)" aria-label="Opnieuw (Ctrl+Y)"' + (redoStack.length === 0 ? ' disabled' : '') + '>' + ico('redo') + '</button>' +
        '</span>';
      const viewBtn = function (id, iconName, label) {
        return '<button type="button" class="sim-viewbtn" data-xact="sheet-view" data-val="' + id + '" aria-pressed="' + (ui.sheetView === id) + '" title="' + label + '" aria-label="' + label + '">' + ico(iconName) + '</button>';
      };
      const gridScrollCls = 'excel-grid-scroll' + (ui.sheetView === 'layout' ? ' excel-grid-scroll--layout' : ui.sheetView === 'pagebreak' ? ' excel-grid-scroll--pagebreak' : '');
      const commentsHtml = ui.commentsOpen
        ? '<div class="excel-comments-pane" role="region" aria-label="Opmerkingen">' +
            '<div class="excel-comments-pane__head"><strong>Opmerkingen</strong>' +
              '<button type="button" class="sim-btn" data-xact="toggle-comments" aria-label="Opmerkingen sluiten">Sluiten</button>' +
            '</div>' +
            '<p>Er zijn nog geen opmerkingen in deze werkmap. Opmerkingen van je collega\'s (met @vermelding) verschijnen hier zodra iemand reageert.</p>' +
          '</div>'
        : '';

      const formulaValue = ui.formulaDraft !== null ? ui.formulaDraft : selCellObj.raw;
      const activeFxDef = EXCEL_FX_DEFS.find(function (d) { return d.name === ui.fxFn; }) || EXCEL_FX_DEFS[0];
      const fxFormulaPreview = ui.fxPanelOpen ? buildFxFormulaString(activeFxDef.name, ui.fxArgs, activeFxDef) : '';
      const fxResultPreview = ui.fxPanelOpen ? computeFxPreviewResult(fxFormulaPreview) : '';
      const fxPanelHtml = ui.fxPanelOpen
        ? '<div class="excel-fx-panel" role="dialog" aria-label="Functie invoegen (fx)">' +
            '<div class="excel-fx-panel__head">' +
              '<strong><span class="excel-fx-panel__badge" aria-hidden="true">fx</span> Functie-argumenten — cel ' + escapeHtml(state.selectedCell) + '</strong>' +
              '<button type="button" class="sim-btn" data-xact="close-fx" aria-label="Functie invoegen sluiten">Sluiten</button>' +
            '</div>' +
            '<div class="excel-fx-panel__fn-row">' +
              '<label class="excel-fx-panel__fn-lbl"><span>Functie kiezen:</span>' +
                '<select class="sim-select" data-xinput="fx-fn" aria-label="Kies een Excel-functie">' +
                  EXCEL_FX_DEFS.map(function (fd) {
                    return '<option value="' + escapeHtml(fd.name) + '"' + (fd.name === activeFxDef.name ? ' selected' : '') + '>' + escapeHtml(fd.name) + '</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<p class="excel-fx-panel__desc">' + escapeHtml(activeFxDef.desc) + '</p>' +
            '</div>' +
            '<div class="excel-fx-panel__args">' +
              activeFxDef.args.map(function (arg) {
                return (
                  '<label class="excel-fx-panel__arg">' +
                    '<span class="excel-fx-panel__arg-lbl">' + escapeHtml(arg.label) + (arg.required ? ' *' : ' (optioneel)') + '</span>' +
                    '<input type="text" class="sim-input" data-xfx-arg="' + escapeHtml(arg.key) + '" value="' + escapeHtml(ui.fxArgs[arg.key] || '') + '" placeholder="' + escapeHtml(arg.placeholder) + '" aria-label="' + escapeHtml(arg.label) + '">' +
                  '</label>'
                );
              }).join('') +
            '</div>' +
            '<div class="excel-fx-panel__foot">' +
              '<div class="excel-fx-panel__preview">' +
                '<span>Formule: <code data-role="excel-fx-formula">' + escapeHtml(fxFormulaPreview) + '</code></span>' +
                '<span>Resultaat: <strong data-role="excel-fx-result">' + escapeHtml(fxResultPreview) + '</strong></span>' +
              '</div>' +
              '<div class="excel-fx-panel__actions">' +
                '<button type="button" class="sim-btn" data-xact="close-fx">Annuleren</button>' +
                '<button type="button" class="sim-btn sim-btn--primary" data-xact="insert-fx-commit">Invoegen</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '';

      const gsDef = cfg.goalSeekConfig || { targetCell: 'B5', targetValue: 200, changingCell: 'B2' };
      const gsTargetCellKey = String(gsDef.targetCell || 'B5').toUpperCase();
      const gsCurComp = computed[gsTargetCellKey];
      const gsCurValDisp = gsCurComp && gsCurComp.value !== '' && gsCurComp.value !== undefined
        ? formatDisplayValue(gsCurComp.value, (state.cells[gsTargetCellKey] && state.cells[gsTargetCellKey].format) || 'general')
        : '—';
      const gsCurRaw = state.cells[gsTargetCellKey] && state.cells[gsTargetCellKey].raw !== undefined
        ? String(state.cells[gsTargetCellKey].raw)
        : '';
      const goalSeekDialogHtml = ui.activeDialog === 'goalseek'
        ? '<div class="office-inline-dialog" role="dialog" aria-modal="true" aria-label="Wat-als-analyse Doelzoeken">' +
            '<div class="office-inline-dialog__head">' +
              '<strong>Gegevens → Wat-als-analyse → Doelzoeken</strong>' +
              '<button type="button" class="sim-btn" data-xact="close-dialog" aria-label="Doelzoeken sluiten">Annuleren</button>' +
            '</div>' +
            '<p class="excel-gs-hint">Huidige waarde <strong>' + escapeHtml(gsTargetCellKey) + '</strong>: <strong>' + escapeHtml(gsCurValDisp) + '</strong>' + (gsCurRaw ? ' (<code>' + escapeHtml(gsCurRaw) + '</code>)' : '') + '. Vul de doelwaarde uit de opdracht in.</p>' +
            '<div class="office-inline-dialog__row">' +
              '<label style="font-size:12px;font-weight:700;">Cel instellen: <input type="text" class="sim-input" style="width:76px;" data-xinput="gs-target-cell" value="' + escapeHtml(gsDef.targetCell) + '" aria-label="Cel instellen"></label>' +
              '<label style="font-size:12px;font-weight:700;">Op waarde: <input type="text" class="sim-input" style="width:110px;" data-xinput="gs-target-val" value="" placeholder="Doelwaarde..." aria-label="Doelwaarde"></label>' +
              '<label style="font-size:12px;font-weight:700;">Door veranderen van cel: <input type="text" class="sim-input" style="width:76px;" data-xinput="gs-changing-cell" value="' + escapeHtml(gsDef.changingCell) + '" aria-label="Veranderlijke cel"></label>' +
              '<button type="button" class="sim-btn sim-btn--primary" data-xact="run-goal-seek">OK (Doelzoeken uitvoeren)</button>' +
            '</div>' +
          '</div>'
        : '';

      const condFmtBarHtml = state.conditionalFormat
        ? '<div class="excel-condfmt-bar" role="region" aria-label="Regel voorwaardelijke opmaak">' +
            '<span class="excel-condfmt-bar__lbl">' + ico('condfmt', 14) + ' <strong>Voorwaardelijke opmaak actief:</strong> groen bij ≥</span>' +
            '<input type="text" class="sim-input excel-condfmt-bar__inp" data-xinput="cond-threshold" value="' + escapeHtml(String(state.conditionalFormat.threshold).replace('.', ',')) + '" aria-label="Drempelwaarde voorwaardelijke opmaak">' +
            '<button type="button" class="sim-btn" data-xact="apply-cond-threshold">Drempel bijwerken</button>' +
            '<button type="button" class="sim-btn" data-xact="cond-fmt">Regel wissen</button>' +
          '</div>'
        : '';

      const dataValBarHtml = state.dataValidation
        ? '<div class="excel-dataval-bar" role="region" aria-label="Regel gegevensvalidatie">' +
            '<span class="excel-dataval-bar__lbl"><strong>Gegevensvalidatie actief:</strong> getallen</span>' +
            '<input type="text" class="sim-input excel-dataval-bar__inp" data-xinput="dv-min" value="' + escapeHtml(String(state.dataValidation.min !== undefined ? state.dataValidation.min : 1)) + '" aria-label="Minimumwaarde gegevensvalidatie">' +
            '<span>t/m</span>' +
            '<input type="text" class="sim-input excel-dataval-bar__inp" data-xinput="dv-max" value="' + escapeHtml(String(state.dataValidation.max !== undefined ? state.dataValidation.max : 100)) + '" aria-label="Maximumwaarde gegevensvalidatie">' +
            '<button type="button" class="sim-btn" data-xact="apply-data-validation">Grenzen bijwerken</button>' +
            '<button type="button" class="sim-btn" data-xact="data-validation">Validatie wissen</button>' +
          '</div>'
        : '';

      const findBarHtml = ui.findOpen
        ? '<div class="office-inline-dialog" role="region" aria-label="Zoeken in werkblad">' +
            '<div class="office-inline-dialog__row">' +
              '<label style="font-size:12px;font-weight:700;" for="xl-find-inp">Zoeken in werkblad:</label>' +
              '<input id="xl-find-inp" type="search" class="sim-input" style="flex:1 1 180px;" data-xinput="find-query" value="' + escapeHtml(ui.findQuery) + '" placeholder="Zoek tekst of getal in cellen..." aria-label="Zoekterm werkblad">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-xact="find-next">Volgende zoeken</button>' +
              '<button type="button" class="sim-btn" data-xact="close-find" aria-label="Zoeken sluiten" title="Sluiten">✕</button>' +
            '</div>' +
          '</div>'
        : '';

      const shareDialogHtml = ui.shareOpen
        ? '<div class="office-inline-dialog" role="dialog" aria-modal="true" aria-label="Werkmap delen">' +
            '<div class="office-inline-dialog__head">' +
              '<strong>' + ico('share') + ' ‘' + escapeHtml(state.sheetName) + '.xlsx’ delen</strong>' +
              '<button type="button" class="sim-btn" data-xact="share-close" aria-label="Delen sluiten" title="Sluiten">✕</button>' +
            '</div>' +
            '<div class="office-inline-dialog__row">' +
              '<input type="text" class="sim-input" style="flex:1 1 200px;" data-xinput="share-recipient" placeholder="Voeg een naam, groep of e-mailadres toe" aria-label="Naam, groep of e-mailadres">' +
              '<select class="sim-select" data-xinput="share-perm" aria-label="Machtiging">' +
                '<option value="edit">Kan bewerken</option><option value="view">Kan weergeven</option>' +
              '</select>' +
            '</div>' +
            '<p class="word-share__info">Alleen personen in <strong>ROC van Amsterdam</strong> met de koppeling kunnen deze werkmap openen.</p>' +
            '<div class="office-inline-dialog__row">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-xact="share-send">Verzenden</button>' +
              '<button type="button" class="sim-btn" data-xact="share-copy">' + (ui.shareCopied ? '✓ Koppeling gekopieerd' : 'Koppeling kopiëren') + '</button>' +
            '</div>' +
          '</div>'
        : '';

      containerEl.innerHTML =
        '<div class="sim-app excel-app" data-excel-root="true" tabindex="-1" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar excel-titlebar">' +
            '<div class="sim-titlebar__left">' +
              '<span class="sim-autosave-pill" title="Automatisch opslaan in OneDrive"><span class="sim-autosave-dot" aria-hidden="true"></span>Automatisch opslaan: Aan</span>' +
              qatHtml +
              '<span class="sim-titlebar__title">' + escapeHtml(state.sheetName) + '.xlsx' +
                '<span class="sim-saved-flag" data-xsaved="' + (!ui.dirty) + '">' + (ui.dirty ? '· Wijzigingen worden opgeslagen…' : '· Opgeslagen') + '</span>' +
                '<span class="excel-title-app"> — Excel</span>' +
              '</span>' +
            '</div>' +
            '<div class="sim-titlebar__meta">' +
              '<button type="button" class="sim-titlebar__search excel-title-search" data-xact="toggle-find" aria-expanded="' + ui.findOpen + '" title="Zoeken in werkblad (Ctrl+F)" aria-label="Zoeken in werkblad (Ctrl+F)">' + ico('search') + '<span>Zoeken</span></button>' +
              '<span class="excel-title-orient">' + (ui.pageOrientation === 'landscape' ? 'Liggend' : 'Staand') + (state.sheetProtected ? ' · Beveiligd' : '') + '</span>' +
              '<span class="sim-profile-badge" aria-hidden="true" title="Student MBO">MBO</span>' +
            '</div>' +
          '</div>' +
          '<div class="sim-ribbon-bar">' +
            '<div class="sim-ribbon-tabs" role="tablist" aria-label="Excel-lint">' + tabsHtml +
              '<div class="sim-tabbar-actions excel-tabbar-actions">' +
                '<button type="button" class="sim-comments-btn" data-xact="toggle-comments" aria-pressed="' + ui.commentsOpen + '" title="Opmerkingen" aria-label="Opmerkingen">' + ico('comment') + '<span class="excel-act-lbl">Opmerkingen</span></button>' +
                '<button type="button" class="sim-share-btn" data-xact="share" aria-expanded="' + ui.shareOpen + '" title="Delen" aria-label="Delen">' + ico('share') + '<span class="excel-act-lbl">Delen</span></button>' +
              '</div>' +
            '</div>' +
            topMenuPortalHtml +
          '</div>' +
          renderToolbar() +
          findBarHtml +
          shareDialogHtml +
          goalSeekDialogHtml +
          condFmtBarHtml +
          dataValBarHtml +
          commentsHtml +
          (ui.showFormulaBar
            ? (function () {
                const formulaForHint = getActiveFormulaText() || formulaValue;
                const activeCtx = getActiveSyntaxContext(formulaForHint);
                const activeSyntaxHtml = activeCtx ? buildSyntaxHintHtml(formulaForHint) : '';
                const initIntelliCtx = (ui.inlineEditCell || ui.formulaDraft !== null) ? getActiveIntellisense(formulaForHint) : null;
                return (
                  '<div class="excel-formulabar-wrap">' +
                    '<div class="excel-formulabar">' +
                      '<input type="text" class="sim-input excel-namebox" data-xinput="namebox" data-xnamebox="true" value="' + escapeHtml(rangeLabel()) + '" aria-label="Naamvak: typ cel of bereik (bijv. C4 of A1:B4) en druk op Enter" title="Naamvak: typ cel of bereik en druk op Enter">' +
                      '<div class="excel-fb-tools" role="group" aria-label="Formulebalk knoppen">' +
                        '<button type="button" class="excel-fx excel-fx--cancel" data-xact="cancel-formula" title="Annuleren (Esc)" aria-label="Bewerking annuleren">' + ico('cancel', 13) + '</button>' +
                        '<button type="button" class="excel-fx excel-fx-btn" data-xact="open-fx" aria-expanded="' + Boolean(ui.fxPanelOpen) + '" title="Functie invoegen (fx)" aria-label="Functie invoegen (fx)">fx</button>' +
                      '</div>' +
                      '<input type="text" class="sim-input excel-formula-input" data-xinput="formula" value="' + escapeHtml(formulaValue) + '" placeholder="Typ een getal of formule, bijv. =SOM(B2:B4)" aria-label="Formulebalk voor cel ' + escapeHtml(state.selectedCell) + '">' +
                      '<span class="excel-formula-mode-badge" data-xformula-badge="true" style="display:' + ((isFormulaPointMode() || hasUnclosedFormulaParen()) ? 'inline-flex' : 'none') + ';">Klik cellen aan</span>' +
                      '<button type="button" class="sim-btn sim-btn--primary excel-fb-commit" data-xact="commit-formula" title="Invoeren (✓)">' + ico('check', 14) + '<span>Invoeren</span></button>' +
                    '</div>' +
                    '<div class="excel-intellisense" data-role="excel-intellisense" role="listbox" aria-label="Formule-suggesties" style="display:' + (initIntelliCtx ? 'flex' : 'none') + ';">' +
                      (initIntelliCtx ? buildIntellisenseItemsHtml(initIntelliCtx, ui.intelliIdx) : '') +
                    '</div>' +
                  '</div>' +
                  fxPanelHtml +
                  '<div class="excel-syntax-hint" data-role="excel-syntax-hint" data-active-arg="' + (activeCtx ? activeCtx.argIndex : '') + '" role="status" aria-live="polite" style="display:' + (activeCtx ? 'flex' : 'none') + ';">' +
                    '<span class="excel-syntax-hint__badge" aria-hidden="true">fx</span>' +
                    '<span class="excel-syntax-hint__text" data-role="excel-syntax-hint-text">' + activeSyntaxHtml + '</span>' +
                  '</div>'
                );
              }())
            : fxPanelHtml) +
          '<div class="' + gridScrollCls + '">' +
            (ui.sheetView === 'layout' ? '<div class="excel-page-header" aria-hidden="true">Klik om koptekst toe te voegen</div>' : '') +
            '<table class="' + gridClasses + '" role="grid" aria-label="Excel werkblad ' + escapeHtml(state.sheetName) + '" style="--xl-zoom:' + zoomFactor + ';">' +
              '<thead><tr>' + headerCols + '</tr></thead>' +
              '<tbody>' + bodyRows + '</tbody>' +
            '</table>' +
            (ui.sheetView === 'pagebreak' ? '<div class="excel-page-watermark" aria-hidden="true">Pagina 1</div>' : '') +
          '</div>' +
          '<div class="excel-sheetbar" aria-label="Werkbladtabbladen">' +
            '<span class="excel-sheet-nav" aria-hidden="true"><span>◀</span><span>▶</span></span>' +
            '<div class="excel-sheet-tabs">' + sheetTabHtml + '</div>' +
            '<button type="button" class="excel-sheet-add" data-xact="add-sheet" title="Nieuw werkblad toevoegen (Shift+F11)" aria-label="Nieuw werkblad toevoegen">+</button>' +
          '</div>' +
          (extrasHtml ? '<div class="excel-extras">' + extrasHtml + '</div>' : '') +
          renderContextMenu() +
          '<div class="sim-statusbar excel-statusbar">' +
            '<span class="excel-status-left"><strong data-xmode="true">' + statusMode + '</strong>' +
              '<span>Tabblad: <strong>' + escapeHtml(state.sheetName) + '</strong>' + (state.frozenTopRow ? ' · Rij 1 geblokkeerd' : '') + (state.filterState && state.filterState.value ? ' · Filter: ' + visibleDataRows + ' van ' + totalDataRows + ' rijen zichtbaar' : '') + (state.dataValidation ? ' · Validatie actief' : '') + (state.goalSeek && state.goalSeek.solved ? ' · Doelzoeken opgelost' : '') + '</span>' +
              '<span class="excel-status-a11y" data-xa11y="true">' + escapeHtml(a11yText) + '</span>' +
            '</span>' +
            '<div class="sim-statusbar__right">' +
              '<span class="excel-sheet-stats" data-xstats="true">' +
                '<span>Gemiddelde: <strong>' + escapeHtml(avgDisp) + '</strong></span>' +
                '<span>Aantal: <strong>' + statCount + '</strong></span>' +
                '<span>Som: <strong>' + escapeHtml(sumDisp) + '</strong></span>' +
              '</span>' +
              viewBtn('normal', 'viewNormal', 'Normaal') +
              viewBtn('layout', 'viewLayout', 'Pagina-indeling') +
              viewBtn('pagebreak', 'viewPagebreak', 'Pagina-einde-voorbeeld') +
              '<span class="sim-zoom">' +
                '<button type="button" class="sim-zoom__btn" data-xact="zoom-step" data-val="-10" title="Uitzoomen" aria-label="Uitzoomen">−</button>' +
                '<input type="range" class="sim-zoom__range" data-xinput="zoom-range" min="50" max="200" step="10" value="' + Math.max(50, Math.min(200, ui.zoom)) + '" aria-label="In-/uitzoomen">' +
                '<button type="button" class="sim-zoom__btn" data-xact="zoom-step" data-val="10" title="Inzoomen" aria-label="Inzoomen">+</button>' +
                '<span class="sim-zoom__pct" data-xzoom-pct="true">' + ui.zoom + '%</span>' +
              '</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      wireEvents();
      if (ui.focusFxArg) {
        ui.focusFxArg = false;
        const firstFxInp = containerEl.querySelector('[data-xfx-arg]');
        if (firstFxInp) {
          firstFxInp.focus();
          firstFxInp.select();
        }
      } else if (ui.focusGoalSeek) {
        ui.focusGoalSeek = false;
        const gsInp = containerEl.querySelector('[data-xinput="gs-target-val"]');
        if (gsInp) gsInp.focus();
      } else if (ui.focusShare) {
        ui.focusShare = false;
        const shInp = containerEl.querySelector('[data-xinput="share-recipient"]');
        if (shInp) shInp.focus();
      } else if (ui.focusFind) {
        ui.focusFind = false;
        const findInp = containerEl.querySelector('[data-xinput="find-query"]');
        if (findInp) {
          findInp.focus();
          findInp.select();
        }
      } else if (ui.focusFormula) {
        ui.focusFormula = false;
        const fInp = containerEl.querySelector('[data-xinput="formula"]');
        if (fInp) {
          fInp.focus();
          const len = fInp.value.length;
          fInp.setSelectionRange(len, len);
        }
      } else if (ui.inlineEditCell) {
        const inlineCellInp = containerEl.querySelector('[data-xinput="inline-cell"]');
        if (inlineCellInp) {
          inlineCellInp.focus();
          if (ui.inlineInitialText !== null && ui.inlineInitialText !== undefined) {
            const len = inlineCellInp.value.length;
            inlineCellInp.setSelectionRange(len, len);
          } else {
            inlineCellInp.select();
          }
        }
        ui.inlineInitialText = null;
      } else if (ui.editingSheetTab) {
        const sheetInp = containerEl.querySelector('[data-xinput="sheet-tab-rename"]');
        if (sheetInp) {
          sheetInp.focus();
          sheetInp.select();
        }
      } else if (ui.focusCellRef) {
        const targetBtn = containerEl.querySelector('[data-cell-ref="' + ui.focusCellRef + '"]');
        ui.focusCellRef = null;
        if (targetBtn) targetBtn.focus();
      } else if (ui.hadFocus && !ui.activeDialog && !ui.fxPanelOpen && !ui.shareOpen && !ui.findOpen && typeof document !== 'undefined' && (!document.activeElement || document.activeElement === document.body)) {
        // Net als in Excel blijft het toetsenbord op het werkblad nadat je een lintknop gebruikt.
        const selBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
        if (selBtn) selBtn.focus({ preventScroll: true });
      }
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-excel-root="true"]');

      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.ribbon-menu');
        const appRect = rootApp.getBoundingClientRect();
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          menuEl.classList.remove('ribbon-menu--right');
          menuEl.style.left = '';
          menuEl.style.right = '';
          const trigSel = menuEl.getAttribute('data-top-trigger');
          if (trigSel && menuEl.parentElement) {
            const trigEl = containerEl.querySelector(trigSel);
            if (trigEl) {
              const tRect = trigEl.getBoundingClientRect();
              const pRect = menuEl.parentElement.getBoundingClientRect();
              const desiredLeft = Math.max(6, Math.round(tRect.left - pRect.left));
              menuEl.style.left = desiredLeft + 'px';
            }
          }
          const mRect = menuEl.getBoundingClientRect();
          if (mRect.right > appRect.right - 6) {
            menuEl.classList.add('ribbon-menu--right');
            menuEl.style.left = '';
            const rRect = menuEl.getBoundingClientRect();
            if (rRect.left < appRect.left + 6) {
              menuEl.classList.remove('ribbon-menu--right');
              const pRect = menuEl.parentElement ? menuEl.parentElement.getBoundingClientRect() : appRect;
              menuEl.style.left = Math.round(appRect.left + 6 - pRect.left) + 'px';
              menuEl.style.maxWidth = Math.max(200, Math.round(appRect.width - 12)) + 'px';
            }
          }
        }
      }

      const dropBtns = containerEl.querySelectorAll('[data-xdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-xdrop');
          ui.contextMenu = null;
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const tabBtns = containerEl.querySelectorAll('[data-xtab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const tid = this.getAttribute('data-xtab');
          const menuId = 'top-' + tid;
          ui.contextMenu = null;
          if (state.activeTab !== tid) {
            state.activeTab = tid;
            ui.openMenu = null;
          } else {
            ui.openMenu = ui.openMenu === menuId ? null : menuId;
          }
          render();
        });
      }

      function flushPendingCellDraft() {
        if (ui.inlineEditCell && ui.inlineDraft && ui.inlineDraft.ref === ui.inlineEditCell) {
          const dRef = ui.inlineDraft.ref;
          const dVal = ui.inlineDraft.value;
          ui.inlineEditCell = null;
          ui.inlineDraft = null;
          const prevRaw = state.cells[dRef] ? String(state.cells[dRef].raw === undefined ? '' : state.cells[dRef].raw) : '';
          if (String(dVal) !== prevRaw) {
            commitCellValue(dRef, dVal);
            return true;
          }
        } else if (ui.formulaDraft !== null) {
          const dRef = state.selectedCell;
          const dVal = ui.formulaDraft;
          ui.formulaDraft = null;
          const prevRaw = state.cells[dRef] ? String(state.cells[dRef].raw === undefined ? '' : state.cells[dRef].raw) : '';
          if (String(dVal) !== prevRaw) {
            commitCellValue(dRef, dVal);
            return true;
          }
        }
        return false;
      }

      const colResizers = containerEl.querySelectorAll('[data-xcol-resize]');
      for (let i = 0; i < colResizers.length; i += 1) {
        colResizers[i].addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const col = this.getAttribute('data-xcol-resize');
          if (!col) return;
          const thEl = containerEl.querySelector('[data-xcol-th="' + col + '"]');
          const rectW = (thEl && typeof thEl.getBoundingClientRect === 'function')
            ? Math.round(thEl.getBoundingClientRect().width)
            : 0;
          const curW = ui.colWidths[col] || rectW || 104;
          ui.resizingCol = { col, startX: ev.clientX || 0, startW: curW };
        });
        colResizers[i].addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
      }

      bindIntellisenseItemEvents();
      const intelliBox = containerEl.querySelector('[data-role="excel-intellisense"]');
      if (intelliBox) {
        intelliBox.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
        intelliBox.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const tgt = ev.target;
          const btn = (tgt && typeof tgt.closest === 'function')
            ? tgt.closest('[data-xintelli-fn]')
            : (tgt && tgt.getAttribute && tgt.getAttribute('data-xintelli-fn') ? tgt : null);
          if (btn) {
            const fn = btn.getAttribute('data-xintelli-fn');
            if (fn) applyIntellisenseChoice(fn);
          }
        });
      }

      const fxFnSel = containerEl.querySelector('[data-xinput="fx-fn"]');
      if (fxFnSel) {
        fxFnSel.addEventListener('click', function (ev) { ev.stopPropagation(); });
        fxFnSel.addEventListener('change', function () {
          ui.fxFn = this.value || 'SOM';
          ui.fxArgs = {};
          ui.focusFxArg = true;
          render();
        });
      }

      const fxArgInps = containerEl.querySelectorAll('[data-xfx-arg]');
      for (let i = 0; i < fxArgInps.length; i += 1) {
        fxArgInps[i].addEventListener('click', function (ev) { ev.stopPropagation(); });
        fxArgInps[i].addEventListener('input', function () {
          const argKey = this.getAttribute('data-xfx-arg');
          if (argKey) ui.fxArgs[argKey] = this.value;
          const previewStr = buildFxFormulaString(ui.fxFn, ui.fxArgs);
          const fCode = containerEl.querySelector('[data-role="excel-fx-formula"]');
          if (fCode) fCode.textContent = previewStr;
          const rStrong = containerEl.querySelector('[data-role="excel-fx-result"]');
          if (rStrong) rStrong.textContent = computeFxPreviewResult(previewStr);
          updateFormulaRefHighlights(previewStr);
        });
        fxArgInps[i].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const commitBtn = containerEl.querySelector('[data-xact="insert-fx-commit"]');
            if (commitBtn) commitBtn.click();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            ui.fxPanelOpen = false;
            ui.focusCellRef = state.selectedCell;
            render();
          }
        });
      }

      const cellBtns = containerEl.querySelectorAll('[data-cell-ref]');
      for (let i = 0; i < cellBtns.length; i += 1) {
        cellBtns[i].addEventListener('mousedown', function (ev) {
          if (ev.button !== undefined && ev.button !== 0) return;
          ui.skipNextCellClick = '';
          const ref = this.getAttribute('data-cell-ref');
          const activeFormula = getActiveFormulaText();
          const pointMode = isFormulaPointMode();
          const unclosedParen = !pointMode && hasUnclosedFormulaParen(activeFormula);
          if (pointMode || unclosedParen || ev.shiftKey) {
            ev.preventDefault();
          }
          if (!ref || ev.shiftKey) return;
          if ((pointMode || unclosedParen) && (ui.inlineEditCell || ui.formulaDraft !== null)) {
            let prefix = activeFormula;
            if (!pointMode) {
              const trimmedF = activeFormula.trimEnd();
              const trailingRangeM = /\$?[A-Z]+\$?\d+\s*:\s*\$?[A-Z]+\$?\d+$/i.exec(trimmedF);
              const trailingRefM = /\$?[A-Z]+\$?\d+$/i.exec(trimmedF);
              if (trailingRangeM) {
                prefix = trimmedF.slice(0, trailingRangeM.index);
              } else if (trailingRefM) {
                prefix = trimmedF.slice(0, trailingRefM.index);
              } else {
                prefix = trimmedF + ';';
              }
            }
            ui.draggingCells = {
              anchor: ref,
              focus: ref,
              moved: false,
              isFormulaMode: true,
              formulaPrefix: prefix,
              formulaSuffix: '',
              flushed: true,
            };
          } else if (!ui.inlineEditCell) {
            ui.draggingCells = {
              anchor: ref,
              focus: ref,
              moved: false,
              isFormulaMode: false,
              formulaPrefix: '',
              formulaSuffix: '',
              flushed: false,
            };
          }
        });
        cellBtns[i].addEventListener('mouseenter', function () {
          const ref = this.getAttribute('data-cell-ref');
          if (ui.draggingFill) {
            const m = /^([A-Z]+)(\d+)$/.exec(ref || '');
            if (!m || m[1] !== ui.draggingFill.col) return;
            const r = parseInt(m[2], 10);
            if (r >= ui.draggingFill.startRow) {
              ui.draggingFill.endRow = r;
              if (r > ui.draggingFill.startRow) ui.draggingFill.moved = true;
              clearFillPreviewInPlace();
              for (let row = ui.draggingFill.startRow + 1; row <= r; row += 1) {
                const targetBtn = containerEl.querySelector('[data-cell-ref="' + ui.draggingFill.col + row + '"]');
                if (targetBtn) targetBtn.classList.add('excel-cell-btn--fill-preview');
              }
            }
            return;
          }
          if (!ui.draggingCells || !ref) return;
          if (ref !== ui.draggingCells.anchor) {
            ui.draggingCells.moved = true;
          }
          ui.draggingCells.focus = ref;
          if (!ui.draggingCells.moved) return;
          if (ui.draggingCells.isFormulaMode) {
            const pa = parseRef(ui.draggingCells.anchor);
            const pf = parseRef(ref);
            if (!pa || !pf) return;
            const r1 = colIdxToLetter(Math.min(pa.col, pf.col)) + Math.min(pa.row, pf.row);
            const r2 = colIdxToLetter(Math.max(pa.col, pf.col)) + Math.max(pa.row, pf.row);
            const rangeTok = r1 === r2 ? r1 : (r1 + ':' + r2);
            const nextVal = ui.draggingCells.formulaPrefix + rangeTok + ui.draggingCells.formulaSuffix;
            const barInp = containerEl.querySelector('[data-xinput="formula"]');
            const inlineInp = containerEl.querySelector('[data-xinput="inline-cell"]');
            if (ui.inlineEditCell && inlineInp) {
              inlineInp.value = nextVal;
              ui.inlineDraft = { ref: ui.inlineEditCell, value: nextVal };
              if (barInp) barInp.value = nextVal;
            } else {
              ui.formulaDraft = nextVal;
              if (barInp) barInp.value = nextVal;
              const activeCellBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
              if (activeCellBtn) activeCellBtn.textContent = nextVal;
            }
            updateFormulaRefHighlights(nextVal);
          } else {
            if (!ui.draggingCells.flushed) {
              ui.draggingCells.flushed = true;
              flushPendingCellDraft();
            }
            ui.contextMenu = null;
            ui.openMenu = null;
            state.selectedCell = ui.draggingCells.anchor;
            ui.selRange = ref === ui.draggingCells.anchor ? null : { anchor: ui.draggingCells.anchor, focus: ref };
            updateDragSelectionInPlace();
          }
        });
        cellBtns[i].addEventListener('click', function (ev) {
          const ref = this.getAttribute('data-cell-ref');
          if (ui.skipNextCellClick) {
            const skipRef = ui.skipNextCellClick;
            ui.skipNextCellClick = '';
            if (skipRef === true || skipRef === ref) {
              ev.stopPropagation();
              return;
            }
          }
          const activeFormula = getActiveFormulaText();
          const pointMode = isFormulaPointMode();
          const unclosedParen = !pointMode && hasUnclosedFormulaParen(activeFormula);
          if (pointMode || unclosedParen) {
            ev.stopPropagation();
            let nextVal;
            if (pointMode) {
              nextVal = activeFormula + ref;
            } else {
              const trimmedFormula = activeFormula.trimEnd();
              const trailingRangeMatch = /:\s*\$?[A-Z]+\$?\d+$/i.exec(trimmedFormula);
              const trailingRefMatch = /\$?[A-Z]+\$?\d+$/i.exec(trimmedFormula);
              if (ev.shiftKey && trailingRefMatch && !trailingRangeMatch) {
                nextVal = trimmedFormula + ':' + ref;
              } else if (ev.shiftKey && trailingRangeMatch) {
                nextVal = trimmedFormula.replace(/:\s*\$?[A-Z]+\$?\d+$/i, ':' + ref);
              } else if (trailingRefMatch) {
                nextVal = trimmedFormula.slice(0, trailingRefMatch.index) + ref;
              } else {
                nextVal = trimmedFormula + ';' + ref;
              }
            }
            const barInp = containerEl.querySelector('[data-xinput="formula"]');
            const inlineInp = containerEl.querySelector('[data-xinput="inline-cell"]');
            if (ui.inlineEditCell && inlineInp) {
              inlineInp.value = nextVal;
              ui.inlineDraft = { ref: ui.inlineEditCell, value: nextVal };
              if (barInp) barInp.value = nextVal;
              inlineInp.focus();
            } else {
              ui.formulaDraft = nextVal;
              if (barInp) {
                barInp.value = nextVal;
                barInp.focus();
              }
              const activeCellBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
              if (activeCellBtn) activeCellBtn.textContent = nextVal;
            }
            updateFormulaRefHighlights(nextVal);
            return;
          }
          flushPendingCellDraft();
          ui.hadFocus = true;
          if (ev.shiftKey && !ui.inlineEditCell) {
            // Shift+klik: rechthoekig bereik vanaf de actieve cel (zoals in Excel).
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.selRange = ref === state.selectedCell ? null : { anchor: state.selectedCell, focus: ref };
            ui.focusCellRef = state.selectedCell;
            render();
            return;
          }
          ui.selRange = null;
          ui.inlineMode = null;
          const now = Date.now();
          const isQuickDbl = ui.lastClickCell === ref && (now - ui.lastClickAt) < 450;
          ui.lastClickCell = ref;
          ui.lastClickAt = now;
          ui.contextMenu = null;
          ui.openMenu = null;
          state.selectedCell = ref;
          if (isQuickDbl) {
            ui.inlineEditCell = ref;
            ui.inlineMode = 'edit';
            ui.inlineInitialText = null;
            ui.inlineDraft = null;
            ui.lastClickCell = null;
          } else {
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.focusCellRef = ref;
          }
          render();
        });
        cellBtns[i].addEventListener('dblclick', function (ev) {
          ev.preventDefault();
          const ref = this.getAttribute('data-cell-ref');
          flushPendingCellDraft();
          state.selectedCell = ref;
          ui.selRange = null;
          ui.contextMenu = null;
          ui.inlineEditCell = ref;
          ui.inlineMode = 'edit';
          ui.inlineInitialText = null;
          ui.inlineDraft = null;
          render();
        });
        cellBtns[i].addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const ref = this.getAttribute('data-cell-ref');
          flushPendingCellDraft();
          state.selectedCell = ref;
          ui.inlineEditCell = null;
          ui.inlineDraft = null;
          const rect = rootApp ? rootApp.getBoundingClientRect() : containerEl.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 250)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 300)));
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), cellRef: ref };
          render();
        });
        cellBtns[i].addEventListener('keydown', function (ev) {
          const ref = this.getAttribute('data-cell-ref');
          const mod = ev.ctrlKey || ev.metaKey;
          ui.hadFocus = true;
          if (ref !== state.selectedCell) state.selectedCell = ref;
          const arrows = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] };
          if (arrows[ev.key] && !ev.altKey) {
            ev.preventDefault();
            moveSelection(arrows[ev.key][0], arrows[ev.key][1], { extend: ev.shiftKey, jump: mod });
          } else if (ev.key === 'Home' && mod) {
            ev.preventDefault();
            ui.selRange = null;
            state.selectedCell = 'A1';
            ui.focusCellRef = 'A1';
            render();
          } else if (mod || ev.altKey) {
            // Ctrl/Alt-combinaties (Ctrl+Z, Ctrl+S, Alt+=) worden door het werkblad zelf afgehandeld.
          } else if (ev.key === 'Enter') {
            ev.preventDefault();
            moveSelection(ev.shiftKey ? -1 : 1, 0);
          } else if (ev.key === 'Tab') {
            ev.preventDefault();
            moveSelection(0, ev.shiftKey ? -1 : 1);
          } else if (ev.key === 'F2') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.selRange = null;
            ui.inlineEditCell = ref;
            ui.inlineMode = 'edit';
            ui.inlineInitialText = null;
            ui.inlineDraft = null;
            render();
          } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
            ev.preventDefault();
            clearSelection();
          } else if (ev.key.length === 1 && ev.key !== '?') {
            // Typen op een geselecteerde cel vervangt de inhoud (modus Invoeren).
            ev.preventDefault();
            ui.contextMenu = null;
            ui.selRange = null;
            ui.inlineEditCell = ref;
            ui.inlineMode = 'enter';
            ui.inlineInitialText = ev.key;
            ui.inlineDraft = { ref, value: ev.key };
            render();
          }
        });
      }

      // Visual Excel green Fill-Handle (supports real drag-down AND 1-click for touch/keyboard)
      const fillHandle = containerEl.querySelector('[data-xfill-handle="true"]');
      if (fillHandle) {
        fillHandle.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const m = /^([A-Z]+)(\d+)$/.exec(state.selectedCell);
          if (!m) return;
          ui.draggingFill = { col: m[1], startRow: parseInt(m[2], 10), endRow: parseInt(m[2], 10), moved: false };
        });
        fillHandle.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (ui.skipNextFillClick) {
            ui.skipNextFillClick = false;
            return;
          }
          flushPendingCellDraft();
          ui.contextMenu = null;
          applyAutoFillDown();
        });
      }

      // Inline cell editor input (live 2-way sync with formula bar + live cell ref highlights + IntelliSense)
      const inlineCellInp = containerEl.querySelector('[data-xinput="inline-cell"]');
      if (inlineCellInp) {
        inlineCellInp.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          updateIntellisenseInPlace(this.value, caret);
        });
        inlineCellInp.addEventListener('input', function () {
          const ref = this.getAttribute('data-inline-ref') || state.selectedCell;
          ui.inlineDraft = { ref, value: this.value };
          const barInp = containerEl.querySelector('[data-xinput="formula"]');
          if (barInp) barInp.value = this.value;
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          updateFormulaRefHighlights(this.value, caret);
        });
        inlineCellInp.addEventListener('keydown', function (ev) {
          const ref = this.getAttribute('data-inline-ref') || state.selectedCell;
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          const intelliCtx = getActiveIntellisense(this.value, caret);
          if (intelliCtx) {
            if (ev.key === 'Tab') {
              ev.preventDefault();
              const chosen = intelliCtx.matches[Math.max(0, Math.min(intelliCtx.matches.length - 1, ui.intelliIdx))] || intelliCtx.matches[0];
              applyIntellisenseChoice(chosen.name, this);
              return;
            }
            if (ev.key === 'ArrowDown') {
              ev.preventDefault();
              ui.intelliIdx = (ui.intelliIdx + 1) % intelliCtx.matches.length;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
            if (ev.key === 'ArrowUp') {
              ev.preventDefault();
              ui.intelliIdx = (ui.intelliIdx - 1 + intelliCtx.matches.length) % intelliCtx.matches.length;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ev.stopPropagation();
              ui.intelliDismissedVal = this.value;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
          }
          const inlineArrows = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] };
          if (inlineArrows[ev.key] && ui.inlineMode === 'enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !String(this.value).trim().startsWith('=')) {
            // Modus Invoeren: pijltoets bevestigt en gaat naar de buurcel (zoals in Excel).
            ev.preventDefault();
            const val = this.value;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.focusCellRef = ref;
            const okArrow = commitCellValue(ref, val);
            if (okArrow) moveSelection(inlineArrows[ev.key][0], inlineArrows[ev.key][1]);
          } else if (ev.key === 'Enter') {
            ev.preventDefault();
            const val = this.value;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.focusCellRef = ref;
            const ok = commitCellValue(ref, val);
            if (ok && !(ev.ctrlKey || ev.metaKey)) {
              moveSelection(ev.shiftKey ? -1 : 1, 0);
            }
          } else if (ev.key === 'F4') {
            ev.preventDefault();
            const pos = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
            const toggled = toggleCellRefAbsolute(this.value, pos);
            if (toggled.changed) {
              this.value = toggled.text;
              this.setSelectionRange(toggled.caretPos, toggled.caretPos);
              ui.inlineDraft = { ref, value: toggled.text };
              ui.formulaDraft = toggled.text;
              const fBar = containerEl.querySelector('[data-xinput="formula"]');
              if (fBar) fBar.value = toggled.text;
              updateFormulaRefHighlights(toggled.text, toggled.caretPos);
            }
          } else if (ev.key === 'Tab') {
            ev.preventDefault();
            const val = this.value;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            const okTab = commitCellValue(ref, val);
            if (okTab) moveSelection(0, ev.shiftKey ? -1 : 1);
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.formulaDraft = null;
            ui.focusCellRef = ref;
            render();
          }
        });
      }

      // Bottom sheet tab inline rename (double-click or right-click)
      const sheetTabBtn = containerEl.querySelector('[data-xsheet-tab="true"]');
      if (sheetTabBtn) {
        sheetTabBtn.addEventListener('click', function () {
          const now = Date.now();
          if ((now - ui.lastSheetClickAt) < 450) {
            ui.lastSheetClickAt = 0;
            ui.editingSheetTab = true;
            ui.contextMenu = null;
            render();
          } else {
            ui.lastSheetClickAt = now;
          }
        });
        sheetTabBtn.addEventListener('dblclick', function (ev) {
          ev.preventDefault();
          ui.editingSheetTab = true;
          ui.contextMenu = null;
          render();
        });
        sheetTabBtn.addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          ui.editingSheetTab = true;
          ui.contextMenu = null;
          render();
        });
      }

      const sheetRenameInp = containerEl.querySelector('[data-xinput="sheet-tab-rename"]');
      if (sheetRenameInp) {
        sheetRenameInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const nm = this.value.trim();
            if (!nm) {
              recordErr('Een werkbladnaam mag niet leeg zijn.');
              return;
            }
            ui.editingSheetTab = false;
            state.sheetName = nm;
            sync('Werkblad hernoemd naar "' + nm + '" via het tabblad onderaan.');
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ui.editingSheetTab = false;
            render();
          }
        });
      }

      // Right-click context menu buttons
      const ctxBtns = containerEl.querySelectorAll('[data-xctx]');
      for (let i = 0; i < ctxBtns.length; i += 1) {
        ctxBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-xctx');
          const val = this.getAttribute('data-val');
          const ref = (ui.contextMenu && ui.contextMenu.cellRef) || state.selectedCell;
          state.selectedCell = ref;
          ui.contextMenu = null;
          if (act === 'inline-edit') {
            ui.inlineEditCell = ref;
            ui.inlineInitialText = null;
            ui.inlineDraft = null;
            render();
          } else if (act === 'autofill') {
            applyAutoFillDown();
          } else if (act === 'format') {
            const cell = state.cells[ref] || { raw: '', format: 'general', header: false, locked: false };
            cell.format = val;
            state.cells[ref] = cell;
            sync('Getalnotatie van ' + ref + ' ingesteld op ' + formatExcelLabel('format', val) + ' via contextmenu.');
          } else if (act === 'format-table') {
            state.tableFormatted = !state.tableFormatted;
            sync(state.tableFormatted ? 'Gegevensbereik opgemaakt als officiële Excel-tabel.' : 'Tabelopmaak verwijderd.');
          } else if (act === 'cond-fmt') {
            const thr = (cfg.defaultCondThreshold !== undefined) ? Number(cfg.defaultCondThreshold) : 5.5;
            state.conditionalFormat = state.conditionalFormat ? null : { op: '>=', threshold: thr };
            sync(state.conditionalFormat ? 'Voorwaardelijke opmaak toegepast (groen bij ≥ ' + thr + ').' : 'Voorwaardelijke opmaak verwijderd.');
          } else if (act === 'clear-cell') {
            clearCellValue(ref);
          }
        });
      }

      if (rootApp) {
        rootApp.addEventListener('click', function () {
          if (ui.inlineEditCell) {
            const flushed = flushPendingCellDraft();
            if (!flushed) {
              ui.inlineEditCell = null;
              ui.inlineDraft = null;
              ui.inlineMode = null;
              render();
            }
            return;
          }
          if (ui.contextMenu || ui.openMenu) {
            ui.contextMenu = null;
            ui.openMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          const tgt = ev.target;
          const inField = !!(tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable));
          const mod = ev.ctrlKey || ev.metaKey;
          const k = String(ev.key || '').toLowerCase();
          if (mod && !ev.altKey && k === 's') {
            ev.preventDefault();
            flushPendingCellDraft();
            saveAction();
            return;
          }
          if (mod && !ev.altKey && !inField && (k === 'z' || k === 'y')) {
            ev.preventDefault();
            if (k === 'y' || ev.shiftKey) redoAction(); else undoAction();
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'c') {
            ev.preventDefault();
            const selKey = String(state.selectedCell || 'A1').toUpperCase();
            const cellObj = state.cells[selKey];
            const compMap = computeForDisplay();
            const comp = compMap[selKey];
            let valStr = '';
            if (ui.showFormulas && cellObj && cellObj.raw !== undefined && cellObj.raw !== null) {
              valStr = String(cellObj.raw);
            } else if (comp && !comp.error && comp.value !== '' && comp.value !== null && comp.value !== undefined) {
              valStr = Array.isArray(comp.value)
                ? comp.value.map(function (r) { return Array.isArray(r) ? r.join('\t') : String(r); }).join('\n')
                : String(comp.value);
            } else if (cellObj && cellObj.raw !== undefined && cellObj.raw !== null) {
              valStr = String(cellObj.raw);
            }
            ui.cellClipboard = valStr;
            if (valStr && global.O365 && global.O365.WorkplaceClipboard && typeof global.O365.WorkplaceClipboard.copy === 'function') {
              const entry = global.O365.WorkplaceClipboard.copy(valStr, 'Excel');
              ui.cellClipboardSyncedText = entry && typeof entry.text === 'string' ? entry.text : valStr.trim();
            } else {
              ui.cellClipboardSyncedText = null;
            }
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback(
                valStr
                  ? ('Cel ' + selKey + ' gekopieerd naar klembord (Ctrl+C).')
                  : ('Cel ' + selKey + ' is leeg — selecteer eerst een cel met inhoud om te kopiëren.'),
                'info'
              );
            }
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'v') {
            ev.preventDefault();
            const wp = global.O365 && global.O365.WorkplaceClipboard;
            const wpItems = wp && typeof wp.getItems === 'function' ? wp.getItems() : null;
            const wpTopText = wpItems && wpItems[0] && typeof wpItems[0].text === 'string' ? wpItems[0].text : '';
            let clipText = '';
            if (ui.cellClipboard === null) {
              clipText = wpTopText;
            } else if (wpTopText && ui.cellClipboardSyncedText !== null && wpTopText !== ui.cellClipboardSyncedText) {
              clipText = wpTopText;
            } else {
              clipText = ui.cellClipboard || wpTopText;
            }
            if (!clipText) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Het klembord is nog leeg. Kopieer eerst een cel (Ctrl+C) of tekst uit een andere app.', 'info');
              }
              return;
            }
            if (state.sheetProtected && !isCellUnlocked(state.selectedCell)) {
              recordErr('Deze cel is beveiligd (werkbladbeveiliging actief). Hef eerst de beveiliging op of bewerk een ontgrendelde cel.');
              return;
            }
            ui.focusCellRef = state.selectedCell;
            commitCellValue(state.selectedCell, clipText);
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'b') {
            ev.preventDefault();
            toggleBoldAction();
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'i') {
            ev.preventDefault();
            toggleItalicAction();
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'u') {
            ev.preventDefault();
            toggleUnderlineAction();
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 't') {
            ev.preventDefault();
            state.tableFormatted = !state.tableFormatted;
            sync(state.tableFormatted ? 'Gegevensbereik opgemaakt als officiële Excel-tabel (Ctrl+T).' : 'Tabelopmaak verwijderd (Ctrl+T).');
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && !inField && k === 'd') {
            ev.preventDefault();
            applyAutoFillDown();
            return;
          }
          if (mod && ev.shiftKey && !ev.altKey && !inField && (ev.key === '$' || ev.key === '4' || ev.code === 'Digit4')) {
            ev.preventDefault();
            const fmtRefs = rangeRefs();
            for (let fi = 0; fi < fmtRefs.length; fi += 1) {
              const fRef = fmtRefs[fi];
              if (fRef !== state.selectedCell && !state.cells[fRef]) continue;
              const cell = state.cells[fRef] || { raw: '', format: 'general', header: false, locked: false };
              cell.format = 'currency';
              state.cells[fRef] = cell;
            }
            sync('Valutanotatie (€) toegepast (Ctrl+Shift+4).');
            return;
          }
          if (mod && ev.shiftKey && !ev.altKey && !inField && (ev.key === '%' || ev.key === '5' || ev.code === 'Digit5')) {
            ev.preventDefault();
            const fmtRefs = rangeRefs();
            for (let fi = 0; fi < fmtRefs.length; fi += 1) {
              const fRef = fmtRefs[fi];
              if (fRef !== state.selectedCell && !state.cells[fRef]) continue;
              const cell = state.cells[fRef] || { raw: '', format: 'general', header: false, locked: false };
              cell.format = 'percent';
              state.cells[fRef] = cell;
            }
            sync('Procentnotatie (%) toegepast (Ctrl+Shift+5).');
            return;
          }
          if (ev.altKey && !mod && !inField && ev.key === 'F1') {
            ev.preventDefault();
            state.chart = {
              type: 'bar',
              title: (state.chart && state.chart.title) || 'Overzicht ' + state.sheetName,
              altText: (state.chart && state.chart.altText) || '',
            };
            sync('Kolomgrafiek ingevoegd (Alt+F1). Pas eventueel de titel en alt-tekst aan.');
            return;
          }
          if (ev.shiftKey && !mod && !ev.altKey && !inField && ev.key === 'F11') {
            ev.preventDefault();
            addNewExtraSheet();
            return;
          }
          if (ev.altKey && !mod && !inField && (ev.key === '=' || ev.code === 'Equal')) {
            ev.preventDefault();
            autoSumAction();
            return;
          }
          if (mod && !ev.altKey && k === 'f') {
            ev.preventDefault();
            ui.findOpen = true;
            ui.shareOpen = false;
            ui.focusFind = true;
            render();
            return;
          }
          if (ev.key === 'Escape' && ui.selRange && !inField) {
            ev.preventDefault();
            ui.selRange = null;
            ui.focusCellRef = state.selectedCell;
            render();
            return;
          }
          if (ev.key === 'Escape' && (ui.contextMenu || ui.openMenu || ui.inlineEditCell || ui.editingSheetTab || ui.activeDialog || ui.fxPanelOpen || ui.findOpen || ui.shareOpen)) {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.activeDialog = null;
            ui.fxPanelOpen = false;
            ui.findOpen = false;
            ui.shareOpen = false;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.formulaDraft = null;
            ui.editingSheetTab = false;
            render();
          }
        });
      }

      const fInput = containerEl.querySelector('[data-xinput="formula"]');
      if (fInput) {
        fInput.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          updateIntellisenseInPlace(this.value, caret);
        });
        fInput.addEventListener('input', function () {
          ui.formulaDraft = this.value;
          const activeCellBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
          if (activeCellBtn) {
            activeCellBtn.textContent = this.value;
          }
          const inlineInp = containerEl.querySelector('[data-xinput="inline-cell"]');
          if (inlineInp) {
            inlineInp.value = this.value;
            ui.inlineDraft = { ref: state.selectedCell, value: this.value };
          }
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          updateFormulaRefHighlights(this.value, caret);
        });
        fInput.addEventListener('keydown', function (ev) {
          const caret = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          const intelliCtx = getActiveIntellisense(this.value, caret);
          if (intelliCtx) {
            if (ev.key === 'Tab') {
              ev.preventDefault();
              const chosen = intelliCtx.matches[Math.max(0, Math.min(intelliCtx.matches.length - 1, ui.intelliIdx))] || intelliCtx.matches[0];
              applyIntellisenseChoice(chosen.name, this);
              return;
            }
            if (ev.key === 'ArrowDown') {
              ev.preventDefault();
              ui.intelliIdx = (ui.intelliIdx + 1) % intelliCtx.matches.length;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
            if (ev.key === 'ArrowUp') {
              ev.preventDefault();
              ui.intelliIdx = (ui.intelliIdx - 1 + intelliCtx.matches.length) % intelliCtx.matches.length;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
            if (ev.key === 'Escape') {
              ev.preventDefault();
              ev.stopPropagation();
              ui.intelliDismissedVal = this.value;
              updateIntellisenseInPlace(this.value, caret);
              return;
            }
          }
          if (ev.key === 'F4') {
            ev.preventDefault();
            const pos = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
            const toggled = toggleCellRefAbsolute(this.value, pos);
            if (toggled.changed) {
              this.value = toggled.text;
              this.setSelectionRange(toggled.caretPos, toggled.caretPos);
              ui.formulaDraft = toggled.text;
              const activeCellBtn = containerEl.querySelector('[data-cell-ref="' + state.selectedCell + '"]');
              if (activeCellBtn) activeCellBtn.textContent = toggled.text;
              updateFormulaRefHighlights(toggled.text, toggled.caretPos);
            }
          } else if (ev.key === 'Enter') {
            ev.preventDefault();
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.hadFocus = true;
            const okBar = commitCellValue(state.selectedCell, this.value);
            if (okBar && !(ev.ctrlKey || ev.metaKey)) moveSelection(ev.shiftKey ? -1 : 1, 0);
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ui.formulaDraft = null;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            render();
          }
        });
      }

      // Goal Seek dialog Enter shortcut
      const gsInputs = containerEl.querySelectorAll('[data-xinput="gs-target-cell"], [data-xinput="gs-target-val"], [data-xinput="gs-changing-cell"]');
      for (let gi = 0; gi < gsInputs.length; gi += 1) {
        gsInputs[gi].addEventListener('click', function (ev) { ev.stopPropagation(); });
        gsInputs[gi].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const okBtn = containerEl.querySelector('[data-xact="run-goal-seek"]');
            if (okBtn) okBtn.click();
          }
        });
      }

      const filterInp = containerEl.querySelector('[data-xinput="filter-val"]');
      if (filterInp) {
        filterInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const fval = this.value.trim();
            if (!fval) {
              recordErr('Vul eerst een filterwaarde in voordat je het filter toepast.');
              return;
            }
            state.filterState = { col: 'A', value: fval };
            sync('Filter toegepast op "' + fval + '".');
          }
        });
      }

      const sheetNameInp = containerEl.querySelector('[data-xinput="sheet-name"]');
      if (sheetNameInp) {
        sheetNameInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const nm = this.value.trim();
            if (!nm) {
              recordErr('Een werkbladnaam mag niet leeg zijn.');
              return;
            }
            state.sheetName = nm;
            sync('Werkblad hernoemd naar "' + nm + '".');
          }
        });
      }

      const zoomRange = containerEl.querySelector('[data-xinput="zoom-range"]');
      if (zoomRange) {
        zoomRange.addEventListener('click', function (ev) { ev.stopPropagation(); });
        zoomRange.addEventListener('input', function () {
          const z = Math.max(50, Math.min(200, Number(this.value) || 100));
          const tbl = containerEl.querySelector('.excel-grid');
          if (tbl) tbl.style.setProperty('--xl-zoom', String(z / 100));
          const pct = containerEl.querySelector('[data-xzoom-pct]');
          if (pct) pct.textContent = z + '%';
        });
        zoomRange.addEventListener('change', function () {
          ui.zoom = Math.max(50, Math.min(200, Number(this.value) || 100));
          render();
        });
      }

      const nameBoxInp = containerEl.querySelector('[data-xinput="namebox"]');
      if (nameBoxInp) {
        nameBoxInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        nameBoxInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const raw = String(this.value || '').trim().toUpperCase().replace(/\$/g, '');
            const dC = displayCols();
            const dR = displayRows();
            const rangeM = /^([A-Z]+)(\d+)\s*:\s*([A-Z]+)(\d+)$/.exec(raw);
            if (rangeM) {
              const p1 = parseRef(rangeM[1] + rangeM[2]);
              const p2 = parseRef(rangeM[3] + rangeM[4]);
              if (p1 && p2 && p1.col < dC && p2.col < dC && p1.row >= 1 && p1.row <= dR && p2.row >= 1 && p2.row <= dR) {
                state.selectedCell = rangeM[1] + rangeM[2];
                ui.selRange = { anchor: rangeM[1] + rangeM[2], focus: rangeM[3] + rangeM[4] };
                ui.formulaDraft = null;
                ui.focusCellRef = state.selectedCell;
                render();
                return;
              }
            } else {
              const p = parseRef(raw);
              if (p && p.col < dC && p.row >= 1 && p.row <= dR) {
                state.selectedCell = raw;
                ui.selRange = null;
                ui.formulaDraft = null;
                ui.focusCellRef = raw;
                render();
                return;
              }
            }
            recordErr('Ongeldige cel- of bereikverwijzing "' + raw + '". Gebruik bijv. C4 of A1:B4.');
            this.value = rangeLabel();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            this.value = rangeLabel();
            ui.focusCellRef = state.selectedCell;
            render();
          }
        });
      }

      const allHdrBtn = containerEl.querySelector('[data-xhdr-all="true"]');
      if (allHdrBtn) {
        allHdrBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          flushPendingCellDraft();
          ui.openMenu = null;
          ui.contextMenu = null;
          state.selectedCell = 'A1';
          ui.selRange = { anchor: 'A1', focus: colIdxToLetter(displayCols() - 1) + String(displayRows()) };
          ui.formulaDraft = null;
          render();
        });
      }
      const colHdrBtns = containerEl.querySelectorAll('[data-xhdr-col]');
      for (let i = 0; i < colHdrBtns.length; i += 1) {
        colHdrBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          flushPendingCellDraft();
          ui.openMenu = null;
          ui.contextMenu = null;
          const colLet = this.getAttribute('data-xhdr-col');
          state.selectedCell = colLet + '1';
          ui.selRange = { anchor: colLet + '1', focus: colLet + String(displayRows()) };
          ui.formulaDraft = null;
          render();
        });
      }
      const rowHdrBtns = containerEl.querySelectorAll('[data-xhdr-row]');
      for (let i = 0; i < rowHdrBtns.length; i += 1) {
        rowHdrBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          flushPendingCellDraft();
          ui.openMenu = null;
          ui.contextMenu = null;
          const rowNum = this.getAttribute('data-xhdr-row');
          state.selectedCell = 'A' + rowNum;
          ui.selRange = { anchor: 'A' + rowNum, focus: colIdxToLetter(displayCols() - 1) + String(rowNum) };
          ui.formulaDraft = null;
          render();
        });
      }

      const findQueryInp = containerEl.querySelector('[data-xinput="find-query"]');
      if (findQueryInp) {
        findQueryInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        findQueryInp.addEventListener('input', function () { ui.findQuery = this.value; });
        findQueryInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-xact="find-next"]');
            if (btn) btn.click();
          }
        });
      }

      const shareRecInp = containerEl.querySelector('[data-xinput="share-recipient"]');
      if (shareRecInp) {
        shareRecInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
      }

      function runSheetFind(queryStr) {
        const needle = String(queryStr || '').trim().toLowerCase();
        if (!needle) {
          if (api && typeof api.showFeedback === 'function') {
            api.showFeedback('Vul eerst een zoekterm in om in het werkblad te zoeken.', 'info');
          }
          return null;
        }
        const computed = computeForDisplay();
        const refs = [];
        const dRows = displayRows();
        const dCols = displayCols();
        for (let r = 1; r <= dRows; r += 1) {
          for (let c = 0; c < dCols; c += 1) {
            refs.push(colIdxToLetter(c) + r);
          }
        }
        const curIdx = refs.indexOf(state.selectedCell);
        for (let step = 1; step <= refs.length; step += 1) {
          const ref = refs[(Math.max(0, curIdx) + step) % refs.length];
          const rawStr = state.cells[ref] && state.cells[ref].raw !== undefined ? String(state.cells[ref].raw) : '';
          const valStr = computed[ref] && computed[ref].value !== undefined && computed[ref].value !== null ? String(computed[ref].value) : '';
          if (rawStr.toLowerCase().indexOf(needle) !== -1 || valStr.toLowerCase().indexOf(needle) !== -1) {
            state.selectedCell = ref;
            ui.selRange = null;
            ui.formulaDraft = null;
            ui.focusCellRef = ref;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Overeenkomst voor "' + queryStr.trim() + '" gevonden in cel ' + ref + '.', 'info');
            }
            return ref;
          }
        }
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('Geen cel gevonden met "' + queryStr.trim() + '".', 'info');
        }
        return null;
      }

      const actBtns = containerEl.querySelectorAll('[data-xact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-xact');
          const val = this.getAttribute('data-val');
          if (
            act !== 'commit-formula' &&
            act !== 'cancel-formula' &&
            act !== 'cancel-sheet-tab' &&
            act !== 'undo' &&
            act !== 'redo' &&
            act !== 'focus-fx' &&
            act !== 'open-fx' &&
            act !== 'close-fx' &&
            act !== 'insert-fx-commit'
          ) {
            flushPendingCellDraft();
          }
          ui.openMenu = null;
          ui.contextMenu = null;
          if (act === 'qat-save') {
            saveAction();
          } else if (act === 'cancel-formula') {
            ui.formulaDraft = null;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            render();
          } else if (act === 'toggle-find') {
            ui.findOpen = !ui.findOpen;
            if (ui.findOpen) {
              ui.shareOpen = false;
              ui.focusFind = true;
            }
            render();
          } else if (act === 'close-find') {
            ui.findOpen = false;
            render();
          } else if (act === 'find-next') {
            const qEl = containerEl.querySelector('[data-xinput="find-query"]');
            ui.findQuery = qEl ? qEl.value : ui.findQuery;
            runSheetFind(ui.findQuery);
          } else if (act === 'open-fx') {
            ui.fxPanelOpen = !ui.fxPanelOpen;
            if (ui.fxPanelOpen) {
              ui.showFormulaBar = true;
              const curRaw = String(getActiveFormulaText() || (state.cells[state.selectedCell] && state.cells[state.selectedCell].raw) || '').trim();
              const fnMatch = /^=\s*([A-Za-z][A-Za-z.]*)/i.exec(curRaw);
              if (fnMatch) {
                const candidate = fnMatch[1].toUpperCase();
                if (EXCEL_FX_DEFS.some(function (d) { return d.name === candidate; })) {
                  ui.fxFn = candidate;
                  ui.fxArgs = {};
                }
              }
              if (ui.selRange && !ui.fxArgs.a0) {
                const b = rangeBounds();
                if (b && (b.c1 !== b.c2 || b.r1 !== b.r2)) {
                  ui.fxArgs.a0 = rangeLabel();
                }
              }
              ui.focusFxArg = true;
            }
            render();
          } else if (act === 'close-fx') {
            ui.fxPanelOpen = false;
            ui.focusCellRef = state.selectedCell;
            render();
          } else if (act === 'insert-fx-commit') {
            const activeDef = EXCEL_FX_DEFS.find(function (d) { return d.name === ui.fxFn; }) || EXCEL_FX_DEFS[0];
            const missingReq = activeDef.args.find(function (a) {
              return a.required && !String(ui.fxArgs[a.key] || '').trim();
            });
            if (missingReq) {
              recordErr('Vul eerst het verplichte argument "' + missingReq.label + '" in voor ' + activeDef.name + '.');
              return;
            }
            const builtFormula = buildFxFormulaString(activeDef.name, ui.fxArgs, activeDef);
            ui.fxPanelOpen = false;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            const okFx = commitCellValue(state.selectedCell, builtFormula);
            if (!okFx) render();
          } else if (act === 'focus-fx') {
            const curRaw = String((state.cells[state.selectedCell] && state.cells[state.selectedCell].raw) || '');
            ui.showFormulaBar = true;
            ui.formulaDraft = curRaw.trim().startsWith('=') ? curRaw : '=';
            ui.focusFormula = true;
            render();
          } else if (act === 'undo') {
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.formulaDraft = null;
            undoAction();
          } else if (act === 'redo') {
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.formulaDraft = null;
            redoAction();
          } else if (act === 'toggle-comments') {
            ui.commentsOpen = !ui.commentsOpen;
            render();
          } else if (act === 'share') {
            ui.shareOpen = !ui.shareOpen;
            ui.shareCopied = false;
            if (ui.shareOpen) {
              ui.findOpen = false;
              ui.focusShare = true;
            }
            render();
          } else if (act === 'share-close') {
            ui.shareOpen = false;
            render();
          } else if (act === 'share-copy') {
            ui.shareCopied = true;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Koppeling naar "' + state.sheetName + '.xlsx" (ROC van Amsterdam) gekopieerd.', 'success');
            }
          } else if (act === 'share-send') {
            const recEl = containerEl.querySelector('[data-xinput="share-recipient"]');
            const permEl = containerEl.querySelector('[data-xinput="share-perm"]');
            const who = recEl ? recEl.value.trim() : '';
            const permLbl = permEl && permEl.value === 'view' ? 'Kan weergeven' : 'Kan bewerken';
            ui.shareOpen = false;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback(
                who
                  ? 'Werkmap "' + state.sheetName + '.xlsx" gedeeld met ' + who + ' (' + permLbl + ').'
                  : 'Deelinstellingen voor "' + state.sheetName + '.xlsx" bijgewerkt (' + permLbl + ').',
                'success',
              );
            }
          } else if (act === 'add-sheet' || act === 'new-sheet') {
            addNewExtraSheet();
          } else if (act === 'switch-sheet') {
            switchToSheet(val || 'primary');
          } else if (act === 'sheet-view') {
            ui.sheetView = (val === 'layout' || val === 'pagebreak') ? val : 'normal';
            render();
          } else if (act === 'zoom-step') {
            ui.zoom = Math.max(50, Math.min(200, (Number(ui.zoom) || 100) + (Number(val) || 0)));
            render();
          } else if (act === 'commit-formula') {
            const inp = containerEl.querySelector('[data-xinput="formula"]');
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            commitCellValue(state.selectedCell, inp ? inp.value : '');
          } else if (act === 'start-sheet-rename') {
            ui.editingSheetTab = true;
            render();
          } else if (act === 'clear-active-cell') {
            clearCellValue(state.selectedCell);
          } else if (act === 'page-orient') {
            ui.pageOrientation = val === 'landscape' ? 'landscape' : 'portrait';
            sync('Afdrukstand werkblad ingesteld op ' + formatExcelLabel('orientation', ui.pageOrientation) + '.');
          } else if (act === 'toggle-gridlines') {
            ui.showGridlines = !ui.showGridlines;
            sync(ui.showGridlines ? 'Rasterlijnen weergegeven.' : 'Rasterlijnen verborgen.');
          } else if (act === 'toggle-headers') {
            ui.showHeaders = !ui.showHeaders;
            sync(ui.showHeaders ? 'Kolom- en rijkoppen weergegeven.' : 'Kolom- en rijkoppen verborgen.');
          } else if (act === 'toggle-formulabar') {
            ui.showFormulaBar = !ui.showFormulaBar;
            sync(ui.showFormulaBar ? 'Formulebalk zichtbaar gemaakt.' : 'Formulebalk verborgen.');
          } else if (act === 'zoom') {
            ui.zoom = Number(val) || 100;
            sync('Zoomniveau ingesteld op ' + ui.zoom + '%.');
          } else if (act === 'font-family') {
            ui.fontFamily = val || 'calibri';
            sync('Werkblad-lettertype gewijzigd naar ' + ui.fontFamily.charAt(0).toUpperCase() + ui.fontFamily.slice(1) + '.');
          } else if (act === 'cell-bg') {
            const bgRefs = rangeRefs();
            for (let bi = 0; bi < bgRefs.length; bi += 1) ui.cellBg[bgRefs[bi]] = val || 'none';
            sync('Opvulkleur van ' + (bgRefs.length > 1 ? 'bereik ' + rangeLabel() : 'cel ' + state.selectedCell) + ' bijgewerkt.');
          } else if (act === 'cell-color') {
            const fgRefs = rangeRefs();
            for (let fi = 0; fi < fgRefs.length; fi += 1) {
              if (!val || val === 'default') delete ui.cellColor[fgRefs[fi]];
              else ui.cellColor[fgRefs[fi]] = val;
            }
            sync('Tekstkleur van ' + (fgRefs.length > 1 ? 'bereik ' + rangeLabel() : 'cel ' + state.selectedCell) + ' bijgewerkt.');
          } else if (act === 'toggle-border') {
            const bdRefs = rangeRefs();
            const nextBd = !ui.cellBorder[state.selectedCell];
            for (let bdi = 0; bdi < bdRefs.length; bdi += 1) {
              if (nextBd) ui.cellBorder[bdRefs[bdi]] = true;
              else delete ui.cellBorder[bdRefs[bdi]];
            }
            sync(nextBd ? 'Celranden ingeschakeld.' : 'Celranden verwijderd.');
          } else if (act === 'toggle-show-formulas') {
            ui.showFormulas = !ui.showFormulas;
            sync(ui.showFormulas ? 'Formules weergeven ingeschakeld — je ziet nu alle formules rechtstreeks in het werkblad.' : 'Formules weergeven uitgeschakeld — uitkomsten worden weer getoond.');
          } else if (act === 'toggle-bold') {
            toggleBoldAction();
          } else if (act === 'toggle-italic') {
            toggleItalicAction();
          } else if (act === 'toggle-underline') {
            toggleUnderlineAction();
          } else if (act === 'cell-align') {
            const alRefs = rangeRefs();
            for (let ai = 0; ai < alRefs.length; ai += 1) {
              ui.cellAlign[alRefs[ai]] = ui.cellAlign[alRefs[ai]] === val ? '' : val;
            }
            sync('Celuitlijning aangepast.');
          } else if (act === 'dec-step') {
            const dRefs = rangeRefs();
            const step = Number(val) || 0;
            for (let di = 0; di < dRefs.length; di += 1) {
              const dRef = dRefs[di];
              const curFmt = (state.cells[dRef] && state.cells[dRef].format) || 'general';
              const baseDec = Number.isInteger(ui.cellDec[dRef]) ? ui.cellDec[dRef] : (curFmt === 'currency' || curFmt === 'number' ? 2 : curFmt === 'percent' ? 1 : 0);
              ui.cellDec[dRef] = Math.max(0, Math.min(4, baseDec + step));
            }
            sync(step > 0 ? 'Extra decimaal weergegeven.' : 'Aantal decimalen verminderd.');
          } else if (act === 'insert-fx') {
            ui.showFormulaBar = true;
            const fallbackRange = detectAutoRange(state.selectedCell, computeForDisplay()) || 'B2:B4';
            ui.formulaDraft = val || '=SOM(' + fallbackRange + ')';
            ui.focusFormula = true;
            render();
          } else if (act === 'format') {
            const fmtRefs = rangeRefs();
            for (let fi = 0; fi < fmtRefs.length; fi += 1) {
              const fRef = fmtRefs[fi];
              if (fRef !== state.selectedCell && !state.cells[fRef]) continue;
              const cell = state.cells[fRef] || { raw: '', format: 'general', header: false, locked: false };
              cell.format = val;
              state.cells[fRef] = cell;
            }
            sync('Getalnotatie van ' + (fmtRefs.length > 1 ? 'bereik ' + rangeLabel() : state.selectedCell) + ' ingesteld op ' + formatExcelLabel('format', val) + '.');
          } else if (act === 'autofill') {
            applyAutoFillDown();
          } else if (act === 'format-table') {
            state.tableFormatted = !state.tableFormatted;
            sync(state.tableFormatted ? 'Gegevensbereik opgemaakt als officiële Excel-tabel.' : 'Tabelopmaak verwijderd.');
          } else if (act === 'cond-fmt') {
            const thr = (cfg.defaultCondThreshold !== undefined) ? Number(cfg.defaultCondThreshold) : 5.5;
            state.conditionalFormat = state.conditionalFormat ? null : { op: '>=', threshold: thr };
            sync(state.conditionalFormat ? 'Voorwaardelijke opmaak toegepast (groen bij ≥ ' + String(thr).replace('.', ',') + ', excl. totaalrijen).' : 'Voorwaardelijke opmaak verwijderd.');
          } else if (act === 'apply-cond-threshold') {
            const thrInp = containerEl.querySelector('[data-xinput="cond-threshold"]');
            const rawThr = thrInp ? thrInp.value.trim().replace(',', '.') : '';
            const nextThr = Number(rawThr);
            if (!rawThr || !Number.isFinite(nextThr)) {
              recordErr('Vul een geldige numerieke drempelwaarde in voor Voorwaardelijke opmaak (bijv. 5,5 of 100).');
              return;
            }
            state.conditionalFormat = { op: '>=', threshold: nextThr };
            sync('Drempelwaarde voorwaardelijke opmaak bijgewerkt naar ≥ ' + String(nextThr).replace('.', ',') + '.', 'info');
          } else if (act === 'freeze-top') {
            state.frozenTopRow = !state.frozenTopRow;
            sync(state.frozenTopRow ? 'Bovenste koprij geblokkeerd.' : 'Blokkering opgeheven.');
          } else if (act === 'chart') {
            state.chart = {
              type: val || 'bar',
              title: (state.chart && state.chart.title) || 'Overzicht ' + state.sheetName,
              altText: (state.chart && state.chart.altText) || '',
            };
            sync(formatExcelLabel('chart', state.chart.type) + ' ingevoegd. Pas eventueel de titel en alt-tekst aan.');
          } else if (act === 'pivot') {
            const pMeta = getPivotFieldMeta(computeSheet(state));
            const defaultNum = pMeta.find(function (f) { return f.hasNumeric && f.letter !== 'A'; }) ||
              pMeta.find(function (f) { return f.hasNumeric; }) ||
              { letter: 'B' };
            state.pivot = {
              rowField: 'A',
              valueField: defaultNum.letter,
              agg: val || 'SUM',
              slicerValue: '',
              userPickedValue: false,
            };
            sync('Draaitabel aangemaakt met aggregatie ' + formatExcelLabel('agg', state.pivot.agg) + '. Pas eventueel Rijen, Waarden of Slicer aan.');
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
          } else if (act === 'apply-data-validation') {
            const minInp = containerEl.querySelector('[data-xinput="dv-min"]');
            const maxInp = containerEl.querySelector('[data-xinput="dv-max"]');
            const rawMin = minInp ? minInp.value.trim().replace(',', '.') : '';
            const rawMax = maxInp ? maxInp.value.trim().replace(',', '.') : '';
            const nextMin = Number(rawMin);
            const nextMax = Number(rawMax);
            if (!rawMin || !rawMax || !Number.isFinite(nextMin) || !Number.isFinite(nextMax) || nextMin > nextMax) {
              recordErr('Vul geldige onder- en bovengrenzen in voor Gegevensvalidatie (minimum ≤ maximum).');
              return;
            }
            state.dataValidation = { type: 'number', min: nextMin, max: nextMax };
            sync('Gegevensvalidatie bijgewerkt: getallen ' + nextMin + ' t/m ' + nextMax + '.', 'info');
          } else if (act === 'goal-seek') {
            ui.activeDialog = 'goalseek';
            ui.focusGoalSeek = true;
            render();
          } else if (act === 'close-dialog') {
            ui.activeDialog = null;
            render();
          } else if (act === 'run-goal-seek') {
            const gsCfg = cfg.goalSeekConfig || { targetCell: 'B5', targetValue: 200, changingCell: 'B2' };
            const tInp = containerEl.querySelector('[data-xinput="gs-target-cell"]');
            const vInp = containerEl.querySelector('[data-xinput="gs-target-val"]');
            const cInp = containerEl.querySelector('[data-xinput="gs-changing-cell"]');
            const tRef = ((tInp && tInp.value.trim()) || gsCfg.targetCell).toUpperCase();
            const cRef = ((cInp && cInp.value.trim()) || gsCfg.changingCell).toUpperCase();
            if (state.sheetProtected && (!isCellUnlocked(cRef) || !isCellUnlocked(tRef))) {
              const protWarn = 'Dit werkblad is beveiligd. Hef eerst de bladbeveiliging op om Doelzoeken op vergrendelde cellen uit te voeren.';
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback(protWarn, 'warning');
              } else {
                recordErr(protWarn);
              }
              return;
            }
            const rawTargetStr = vInp ? vInp.value.trim() : '';
            if (!rawTargetStr) {
              recordErr('Vul eerst de gewenste doelwaarde in bij "Op waarde" (lees het streefbedrag uit de opdracht).');
              return;
            }
            const tVal = Number(rawTargetStr.replace(',', '.'));
            if (!Number.isFinite(tVal)) {
              recordErr('Vul een geldige numerieke doelwaarde in voor Doelzoeken.');
              return;
            }
            if (!parseRef(tRef) || !parseRef(cRef)) {
              recordErr('Gebruik geldige celverwijzingen (zoals B5 en B2) voor Doelzoeken.');
              return;
            }
            const before = computeSheet(state)[tRef];
            if (!before || typeof before.value !== 'number') {
              recordErr('Doelzoeken vereist een geldige formule met numerieke uitkomst in doelcel ' + tRef + '.');
              return;
            }
            const curChanging = Number((state.cells[cRef] && state.cells[cRef].raw) || 0);
            const origCell = state.cells[cRef] ? cloneDeep(state.cells[cRef]) : { raw: 0, format: 'general', header: false, locked: false };
            state.cells[cRef] = Object.assign({}, origCell, { raw: curChanging + 1 });
            const perturbed = computeSheet(state)[tRef];
            const slope = (perturbed && typeof perturbed.value === 'number') ? (perturbed.value - before.value) : 0;
            if (Math.abs(slope) <= 1e-9) {
              state.cells[cRef] = origCell;
              recordErr('Doelzoeken kon geen oplossing vinden: de formule in ' + tRef + ' hangt niet af van cel ' + cRef + '. Controleer beide celverwijzingen.');
              return;
            }
            const step = (tVal - before.value) / slope;
            const solvedVal = Math.round((curChanging + step) * 100) / 100;
            state.cells[cRef] = Object.assign({}, origCell, { raw: solvedVal });
            state.goalSeek = { targetCell: tRef, targetValue: tVal, changingCell: cRef, solved: true };
            ui.activeDialog = null;
            sync('Doelzoeken geslaagd: cel ' + cRef + ' aangepast naar ' + solvedVal + ' om doelwaarde ' + tVal + ' in ' + tRef + ' te bereiken!', 'success');
          } else if (act === 'rename-sheet') {
            const inp = containerEl.querySelector('[data-xinput="sheet-name"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Een werkbladnaam mag niet leeg zijn.');
              return;
            }
            state.sheetName = nm;
            sync('Werkblad hernoemd naar "' + nm + '".');
          } else if (act === 'save-sheet-tab') {
            const inp = containerEl.querySelector('[data-xinput="sheet-tab-rename"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Een werkbladnaam mag niet leeg zijn.');
              return;
            }
            ui.editingSheetTab = false;
            state.sheetName = nm;
            sync('Werkblad hernoemd naar "' + nm + '" via het tabblad onderaan.');
          } else if (act === 'cancel-sheet-tab') {
            ui.editingSheetTab = false;
            render();
          } else if (act === 'protect-sheet') {
            state.sheetProtected = !state.sheetProtected;
            sync(state.sheetProtected ? 'Werkbladbeveiliging ingeschakeld.' : 'Werkbladbeveiliging uitgeschakeld.');
          }
        });
      }

      const condThrInp = containerEl.querySelector('[data-xinput="cond-threshold"]');
      if (condThrInp) {
        condThrInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        condThrInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-xact="apply-cond-threshold"]');
            if (btn) btn.click();
          }
        });
      }

      const dvInps = containerEl.querySelectorAll('[data-xinput="dv-min"], [data-xinput="dv-max"]');
      for (let dvi = 0; dvi < dvInps.length; dvi += 1) {
        dvInps[dvi].addEventListener('click', function (ev) { ev.stopPropagation(); });
        dvInps[dvi].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-xact="apply-data-validation"]');
            if (btn) btn.click();
          }
        });
      }

      const pivotRowSel = containerEl.querySelector('[data-xinput="pivot-row"]');
      if (pivotRowSel) {
        pivotRowSel.addEventListener('click', function (ev) { ev.stopPropagation(); });
        pivotRowSel.addEventListener('change', function () {
          if (state.pivot && this.value) {
            state.pivot.rowField = this.value;
            state.pivot.slicerValue = '';
            sync('Draaitabelvelden: Rijen gewijzigd naar kolom ' + this.value + '.', 'info');
          }
        });
      }
      const pivotValSel = containerEl.querySelector('[data-xinput="pivot-val"]');
      if (pivotValSel) {
        pivotValSel.addEventListener('click', function (ev) { ev.stopPropagation(); });
        pivotValSel.addEventListener('change', function () {
          if (state.pivot && this.value) {
            state.pivot.valueField = this.value;
            state.pivot.userPickedValue = true;
            sync('Draaitabelvelden: Waarden gewijzigd naar kolom ' + this.value + '.', 'info');
          }
        });
      }
      const pivotAggSel = containerEl.querySelector('[data-xinput="pivot-agg"]');
      if (pivotAggSel) {
        pivotAggSel.addEventListener('click', function (ev) { ev.stopPropagation(); });
        pivotAggSel.addEventListener('change', function () {
          if (state.pivot && this.value) {
            state.pivot.agg = this.value;
            sync('Draaitabelvelden: Berekening gewijzigd naar ' + formatExcelLabel('agg', this.value) + '.', 'info');
          }
        });
      }

      const chartTitleEl = containerEl.querySelector('[data-xinput="chart-title"]');
      if (chartTitleEl) {
        chartTitleEl.addEventListener('input', function () {
          if (state.chart) {
            state.chart.title = this.value.trim();
            const heading = containerEl.querySelector('[data-xchart-heading="true"]');
            if (heading) {
              const typeLabel = state.chart.type === 'line' ? 'lijngrafiek' : state.chart.type === 'pie' ? 'cirkelgrafiek' : 'kolomgrafiek';
              heading.textContent = 'Grafiek (' + typeLabel + '): ' + (state.chart.title || 'Grafiektitel');
            }
            const res = evaluateMission(state, cfg);
            if (api && typeof api.updateChecklist === 'function') api.updateChecklist(res.statusMap);
            if (res.allPassed && !completed) {
              completed = true;
              if (api && typeof api.completeMission === 'function') {
                api.completeMission({ summary: cfg.completionSummary || 'Top gedaan in Microsoft Excel! Alle formules en analyses kloppen.' });
              }
            }
          }
        });
        chartTitleEl.addEventListener('change', function () {
          recordHistory();
        });
      }
      const chartAltEl = containerEl.querySelector('[data-xinput="chart-alt"]');
      if (chartAltEl) {
        chartAltEl.addEventListener('input', function () {
          if (state.chart) {
            state.chart.altText = this.value.trim();
            const a11yEl = containerEl.querySelector('[data-xa11y="true"]');
            if (a11yEl) {
              a11yEl.textContent = state.chart.altText
                ? 'Toegankelijkheid: alles in orde'
                : 'Toegankelijkheid: alt-tekst grafiek ontbreekt';
            }
            const res = evaluateMission(state, cfg);
            if (api && typeof api.updateChecklist === 'function') api.updateChecklist(res.statusMap);
            if (res.allPassed && !completed) {
              completed = true;
              if (api && typeof api.completeMission === 'function') {
                api.completeMission({ summary: cfg.completionSummary || 'Top gedaan in Microsoft Excel! Alle formules en analyses kloppen.' });
              }
            }
          }
        });
        chartAltEl.addEventListener('change', function () {
          recordHistory();
        });
      }
    }

    let cleanupOutside = function () {};
    if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function') {
      cleanupOutside = global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
        if (destroyed) return;
        const isEsc = ev && ev.type === 'keydown' && ev.key === 'Escape';
        if (isEsc) {
          if (ui.contextMenu || ui.openMenu || ui.activeDialog || ui.fxPanelOpen || ui.editingSheetTab || ui.findOpen || ui.shareOpen || ui.inlineEditCell || ui.formulaDraft !== null || ui.selRange) {
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.activeDialog = null;
            ui.fxPanelOpen = false;
            ui.editingSheetTab = false;
            ui.findOpen = false;
            ui.shareOpen = false;
            ui.inlineEditCell = null;
            ui.inlineDraft = null;
            ui.inlineMode = null;
            ui.formulaDraft = null;
            ui.selRange = null;
            render();
          }
        } else if (ui.contextMenu || ui.openMenu) {
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        }
      });
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.contextMenu = null;
        ui.openMenu = null;
        ui.activeDialog = null;
        ui.findOpen = false;
        ui.findQuery = '';
        ui.focusFind = false;
        ui.focusGoalSeek = false;
        ui.focusShare = false;
        ui.shareOpen = false;
        ui.shareCopied = false;
        ui.inlineEditCell = null;
        ui.inlineDraft = null;
        ui.editingSheetTab = false;
        ui.focusCellRef = null;
        ui.focusFormula = false;
        ui.formulaDraft = null;
        ui.draggingFill = null;
        ui.skipNextFillClick = false;
        ui.draggingCells = null;
        ui.skipNextCellClick = false;
        ui.resizingCol = null;
        ui.colWidths = {};
        ui.intelliIdx = 0;
        ui.intelliDismissedVal = null;
        ui.fxPanelOpen = false;
        ui.fxFn = 'SOM';
        ui.fxArgs = {};
        ui.focusFxArg = false;
        ui.primarySheetStyles = null;
        ui.extraSheetStyles = {};
        ui.showFormulaBar = true;
        ui.showGridlines = true;
        ui.showHeaders = true;
        ui.pageOrientation = 'portrait';
        ui.zoom = 100;
        ui.fontFamily = 'calibri';
        ui.cellBg = {};
        ui.cellBold = {};
        ui.cellItalic = {};
        ui.cellUnderline = {};
        ui.cellAlign = {};
        ui.cellDec = {};
        ui.cellBorder = {};
        ui.cellColor = {};
        ui.showFormulas = false;
        ui.selRange = null;
        ui.commentsOpen = false;
        ui.sheetView = 'normal';
        ui.inlineMode = null;
        ui.hadFocus = false;
        resetHistory();
        render();
      },
      destroy: function () {
        destroyed = true;
        cleanupOutside();
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          document.removeEventListener('mousemove', handleDocMouseMove);
          document.removeEventListener('mouseup', handleDocMouseUp);
        }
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
    toggleCellRefAbsolute,
    buildChartSvgMarkup,
    formatExcelLabel,
    detectAutoRange,
    getOpenTabsForMission,
    explainExcelError,
    getExcelSyntaxHint,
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
