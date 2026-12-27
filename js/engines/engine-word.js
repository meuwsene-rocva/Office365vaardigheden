(function (global) {
  'use strict';

  const ENGINE_NAME = 'word';
  const DISPLAY_NAME = 'Microsoft Word';
  const ACCENT_COLOR = '#185ABD';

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

  const WORD_LABELS = {
    style: { normal: 'Standaard', nospacing: 'Geen afstand', title: 'Titel', heading1: 'Kop 1', heading2: 'Kop 2' },
    margins: { normal: 'Normaal', narrow: 'Smal', wide: 'Breed' },
    orientation: { portrait: 'Staand', landscape: 'Liggend' },
    styleSet: { standaard: 'Standaard', zakelijk: 'Zakelijk', modern: 'Modern', rocva: 'ROCvA Huisstijl' },
    align: { left: 'Links uitlijnen', center: 'Centreren', right: 'Rechts uitlijnen', justify: 'Uitvullen' },
    list: { bullet: 'Opsommingstekens', numbered: 'Nummering', none: 'Geen lijst' },
  };

  function getRequiredAltMinLen(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    let minLen = 6;
    const keys = Object.keys(rules);
    for (let i = 0; i < keys.length; i += 1) {
      const r = rules[keys[i]];
      if (r && r.type === 'imageAltText') {
        const candidate = r.minLength !== undefined ? Number(r.minLength) : 8;
        if (Number.isFinite(candidate) && candidate > minLen) {
          minLen = candidate;
        }
      }
    }
    return minLen;
  }

  function formatWordLabel(category, value) {
    const map = WORD_LABELS[category];
    const key = String(value === null || value === undefined ? '' : value);
    return (map && map[key]) || key;
  }

  // Fluent-achtige lijniconen (inline SVG, geen externe bronnen)
  const ICON_PATHS = {
    save: '<path d="M4 3h10l3 3v11H4z"/><path d="M7 3v4h6V3M7 17v-5h7v5"/>',
    undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h8a4 4 0 0 1 0 8h-2"/>',
    redo: '<path d="M12 5l4 4-4 4"/><path d="M16 9H8a4 4 0 0 0 0 8h2"/>',
    search: '<circle cx="8.5" cy="8.5" r="5"/><path d="M12.5 12.5L17 17"/>',
    comment: '<path d="M3 4h14v9H8l-4 3v-3H3z"/>',
    share: '<path d="M12 4l5 4-5 4"/><path d="M17 8H9a5 5 0 0 0-5 5v3"/>',
    align: '<path d="M3 5h14M3 9h9M3 13h14M3 17h9"/>',
    list: '<circle cx="4" cy="6" r="1.2"/><circle cx="4" cy="10" r="1.2"/><circle cx="4" cy="14" r="1.2"/><path d="M8 6h9M8 10h9M8 14h9"/>',
    spacing: '<path d="M4 4v12M2 6l2-2 2 2M2 14l2 2 2-2M9 5h9M9 10h9M9 15h9"/>',
    painter: '<path d="M4 3h10v5H4z"/><path d="M14 5.5h2v4H9v2"/><path d="M8 11.5h2V17H8z"/>',
    table: '<rect x="3" y="4" width="14" height="12" rx="1"/><path d="M3 8h14M3 12h14M8 4v12M13 4v12"/>',
    image: '<rect x="3" y="4" width="14" height="12" rx="1.5"/><circle cx="7.5" cy="8" r="1.5"/><path d="M3 15l4.5-4.5 3 3 2.5-2.5L17 15"/>',
    header: '<rect x="4" y="2.5" width="12" height="15" rx="1"/><path d="M6.5 5.5h7"/>',
    footer: '<rect x="4" y="2.5" width="12" height="15" rx="1"/><path d="M6.5 14.5h7"/>',
    pagenum: '<path d="M8 5l-1 10M13 5l-1 10M5.5 8.5h9M5 11.5h9"/>',
    breaks: '<path d="M4 3v5h12V3M4 17v-5h12v5M2 10h3M7.5 10h2M11.5 10h2M15.5 10h2"/>',
    field: '<rect x="3" y="6" width="14" height="8" rx="1"/><path d="M6 8.5v3"/>',
    margins: '<rect x="3.5" y="2.5" width="13" height="15" rx="1"/><path d="M6.5 5.5h7v9h-7z" stroke-dasharray="2 1.5"/>',
    orientation: '<rect x="2.5" y="6" width="15" height="10" rx="1"/><path d="M6 3.5h6l2 2"/>',
    columns: '<path d="M3 5h6M3 9h6M3 13h6M11 5h6M11 9h6M11 13h6"/>',
    toc: '<path d="M3 5h9M5 9h10M5 13h10M3 17h9"/>',
    footnote: '<path d="M3 7h11M3 11h11M3 15h6"/><path d="M15.5 13v4.5M14.2 14.3l1.3-1.3"/>',
    citation: '<path d="M4 8h4v4H4zM4 12c0 2 1 3.2 3 3.5M11 8h4v4h-4zM11 12c0 2 1 3.2 3 3.5"/>',
    bib: '<path d="M4 4h4.5A1.5 1.5 0 0 1 10 5.5V16a1.5 1.5 0 0 0-1.5-1.5H4zM16 4h-4.5A1.5 1.5 0 0 0 10 5.5V16a1.5 1.5 0 0 1 1.5-1.5H16z"/>',
    track: '<path d="M4 14.5L13 5.5l2 2-9 9H4z"/><path d="M3 18h14"/>',
    lock: '<rect x="4.5" y="9" width="11" height="8" rx="1"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>',
    mail: '<rect x="2.5" y="5" width="15" height="10" rx="1"/><path d="M2.5 5.5L10 11l7.5-5.5"/>',
    styleset: '<path d="M4 16L9 4l5 12M6 12h6"/><path d="M15 6h3M15 9h3"/>',
    font: '<path d="M3 16l5-12 5 12M5 12h6"/><path d="M14 16v-5a2 2 0 0 1 4 0v5M14 13.5h4"/>',
    view: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M2.5 7.5h15"/>',
    show: '<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.3"/>',
    zoom: '<circle cx="8.5" cy="8.5" r="5"/><path d="M12.5 12.5L17 17M6.5 8.5h4M8.5 6.5v4"/>',
    read: '<path d="M2 5c3-1 5.5-1 8 1 2.5-2 5-2 8-1v11c-3-1-5.5-1-8 1-2.5-2-5-2-8-1z"/><path d="M10 6v11"/>',
    print: '<rect x="5" y="2.5" width="10" height="15" rx="1"/><path d="M7.5 6h5M7.5 9h5M7.5 12h5"/>',
    web: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M2.5 7.5h15M5 5.8h.01M7 5.8h.01"/>',
    add: '<path d="M10 4v12M4 10h12"/>',
    paste: '<path d="M7 4H5.5A1.5 1.5 0 0 0 4 5.5v10A1.5 1.5 0 0 0 5.5 17H8.5"/><path d="M13 4h1.5A1.5 1.5 0 0 1 16 5.5V8"/><rect x="7" y="2.5" width="6" height="3" rx="1"/><rect x="10" y="9.5" width="7" height="8" rx="1"/>',
    cut: '<circle cx="6" cy="14.5" r="2.5"/><circle cx="14" cy="14.5" r="2.5"/><path d="M7.5 12.5L14 3M12.5 12.5L6 3"/>',
    copy: '<rect x="7" y="6" width="9" height="11" rx="1.5"/><path d="M13 6V4.5A1.5 1.5 0 0 0 11.5 3h-6A1.5 1.5 0 0 0 4 4.5v8A1.5 1.5 0 0 0 5.5 14H7"/>',
    marker: '<path d="M5.5 12.5l7-7 2.5 2.5-7 7H5.5z"/><path d="M11 7l2.5 2.5M5.5 15h-2"/>',
    grow: '<path d="M2.5 16l4-11 4 11M4 12h5"/><path d="M13 8l2.5-3 2.5 3M15.5 5v6"/>',
    shrink: '<path d="M2.5 16l4-11 4 11M4 12h5"/><path d="M13 8l2.5 3 2.5-3M15.5 11V5"/>',
    clearfmt: '<path d="M4 5h9M8.5 5L6 15"/><path d="M11.5 11.5l5 5M16.5 11.5l-5 5"/>',
    numbering: '<path d="M8.5 5.5h9M8.5 10h9M8.5 14.5h9"/><path d="M3 4.3l1.2-.8v4"/><path d="M2.8 12.2a1.1 1.1 0 0 1 2.2.2c0 .9-2.2 1.6-2.2 2.6H5"/>',
    multilevel: '<path d="M3 5h2M7.5 5h9.5M5.5 10h2M10 10h7M8 15h2M12.5 15h4.5"/>',
    alignleft: '<path d="M3 5h14M3 8.5h9M3 12h14M3 15.5h9"/>',
    aligncenter: '<path d="M3 5h14M5.5 8.5h9M3 12h14M5.5 15.5h9"/>',
    alignright: '<path d="M3 5h14M8 8.5h9M3 12h14M8 15.5h9"/>',
    justify: '<path d="M3 5h14M3 8.5h14M3 12h14M3 15.5h14"/>',
    outdent: '<path d="M9 6h8M9 10h8M9 14h8M3 3.5h14M3 16.5h14"/><path d="M6.5 7.5L4 10l2.5 2.5"/>',
    indent: '<path d="M9 6h8M9 10h8M9 14h8M3 3.5h14M3 16.5h14"/><path d="M3.5 7.5L6 10l-2.5 2.5"/>',
    replace: '<path d="M4 7.5h10.5L12 5M16 12.5H5.5L8 15"/>',
    select: '<path d="M6 3l9 7.2-4.2.6 2.4 4.6-1.8.9-2.4-4.6L6 14.5z"/>',
    accept: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M6.5 10.2l2.4 2.4 4.6-5"/>',
    reject: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 7l6 6M13 7l-6 6"/>',
    pagebreak: '<path d="M5 8V3h7l3 3v2M5 12v5h10v-5"/><path d="M2.5 10h2M7 10h2M11 10h2M15.5 10h2"/>',
    textbox: '<rect x="3" y="4" width="14" height="12" rx="1"/><path d="M7 8h6M10 8v5"/>',
    spelling: '<path d="M2.5 13l3-8 3 8M3.6 10.5h3.8"/><path d="M10.5 12.5l2.2 2.2 4.8-5.2"/>',
    ruler: '<rect x="2.5" y="6.5" width="15" height="7" rx="1"/><path d="M5.5 6.5v3M8.5 6.5v2M11.5 6.5v3M14.5 6.5v2"/>',
    grid: '<rect x="3" y="3" width="14" height="14" rx="1"/><path d="M3 7.7h14M3 12.3h14M7.7 3v14M12.3 3v14"/>',
    navpane: '<rect x="2.5" y="4" width="15" height="12" rx="1"/><path d="M7.5 4v12M4 7h2M4 9.5h2"/>',
    onepage: '<rect x="5" y="2.5" width="10" height="15" rx="1"/><path d="M7.5 6h5M7.5 9h5M7.5 12h3"/>',
    merge: '<rect x="2.5" y="5" width="9" height="10" rx="1"/><path d="M2.5 5.5L7 9.5l4.5-4"/><path d="M13 10h4.5M15.5 7.5L18 10l-2.5 2.5"/>',
    caption: '<rect x="3" y="3" width="14" height="9" rx="1"/><path d="M4 15h12M4 17.5h8"/>',
    pagecolor: '<path d="M4 16l6-12 6 12z"/><path d="M6.5 11h7"/>',
  };

  function ico(name, cls) {
    return '<svg class="' + (cls || 'word-ico') + '" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  const WORD_TYPO_SUGGESTIONS = {
    micosoft: 'Microsoft',
    microsft: 'Microsoft',
    offcie: 'Office',
    stageversalg: 'stageverslag',
    begeleidng: 'begeleiding',
    documnet: 'document',
    informatieie: 'informatie',
    afpsraak: 'afspraak',
    bijlagee: 'bijlage',
  };

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultBlocks = [
      { id: 'b1', text: 'Stageverslag MBO College Westpoort', style: 'normal', bold: false, italic: false, underline: false, strike: false, highlight: false, align: 'left', list: 'none', level: 0, indent: 0, trackedEdit: false },
      { id: 'b2', text: '1. Inleiding en bedrijfscontext', style: 'normal', bold: false, italic: false, underline: false, strike: false, highlight: false, align: 'left', list: 'none', level: 0, indent: 0, trackedEdit: false },
      { id: 'b3', text: 'Tijdens mijn BPV-periode werk ik op de administratie met Microsoft 365 (Office 365).', style: 'normal', bold: false, italic: false, underline: false, strike: false, highlight: false, align: 'left', list: 'none', level: 0, indent: 0, trackedEdit: false },
    ];
    const blocks = Array.isArray(cfg.blocks) && cfg.blocks.length > 0
      ? cfg.blocks.map(function (b, idx) {
          return {
            id: String(b.id || 'b' + (idx + 1)),
            text: String(b.text || ''),
            style: String(b.style || 'normal'),
            bold: Boolean(b.bold),
            italic: Boolean(b.italic),
            underline: Boolean(b.underline),
            strike: Boolean(b.strike),
            highlight: Boolean(b.highlight),
            align: String(b.align || 'left'),
            list: String(b.list || 'none'),
            level: Math.max(0, Math.min(2, Number(b.level) || 0)),
            indent: Math.max(0, Math.min(2, Number(b.indent) || 0)),
            trackedEdit: Boolean(b.trackedEdit),
          };
        })
      : defaultBlocks;

    const initHasPageBreak = Boolean(cfg.hasPageBreak || (cfg.layout && cfg.layout.hasPageBreak));
    const initSpelling = Array.isArray(cfg.spellingErrors)
      ? cfg.spellingErrors.map(function (se, idx) {
          return {
            id: String(se.id || 'sp' + (idx + 1)),
            blockId: se.blockId ? String(se.blockId) : null,
            wrong: String(se.wrong || se.word || se.typo || ''),
            correct: String(se.correct || se.suggestion || se.replacement || ''),
            resolved: Boolean(se.resolved || se.fixed),
            ignored: Boolean(se.ignored),
          };
        })
      : [];

    return {
      docTitle: String(cfg.docTitle || 'Document1.docx'),
      activeTab: String(cfg.initialTab || 'start'),
      blocks,
      selectedBlockId: blocks[0].id,
      formatPainter: null,
      formatPainterUsed: false,
      styleSet: String(cfg.styleSet || 'standaard'),
      tables: Array.isArray(cfg.tables) ? cloneDeep(cfg.tables) : [],
      images: Array.isArray(cfg.images) ? cloneDeep(cfg.images) : [],
      headerText: String(cfg.headerText || ''),
      footerText: String(cfg.footerText || ''),
      pageNumbers: Boolean(cfg.pageNumbers),
      columns: Number(cfg.columns) === 2 ? 2 : 1,
      orientation: cfg.orientation === 'landscape' ? 'landscape' : 'portrait',
      margins: String(cfg.margins || 'normal'),
      hasSectionBreak: Boolean(cfg.hasSectionBreak),
      hasPageBreak: initHasPageBreak,
      layout: Object.assign({}, cfg.layout && typeof cfg.layout === 'object' ? cloneDeep(cfg.layout) : {}, {
        hasPageBreak: initHasPageBreak,
      }),
      pageBreakAfterBlockId: null,
      spellingErrors: initSpelling,
      hasToc: Boolean(cfg.hasToc),
      footnotes: Array.isArray(cfg.footnotes) ? cloneDeep(cfg.footnotes) : [],
      citations: Array.isArray(cfg.citations) ? cloneDeep(cfg.citations) : [],
      hasBibliography: Boolean(cfg.hasBibliography),
      comments: Array.isArray(cfg.comments) ? cloneDeep(cfg.comments) : [],
      trackChangesEnabled: Boolean(cfg.trackChangesEnabled),
      revisions: Array.isArray(cfg.revisions) ? cloneDeep(cfg.revisions) : [],
      inspectorIssues: Array.isArray(cfg.inspectorIssues) ? cloneDeep(cfg.inspectorIssues) : [],
      mailMerge: {
        recipients: Array.isArray(cfg.mailMerge && cfg.mailMerge.recipients)
          ? cloneDeep(cfg.mailMerge.recipients)
          : ['A. de Vries — Westpoort Logistiek', 'S. Bakker — Zorgcentrum Noord', 'M. El Idrissi — Bouwservice IJ'],
        fieldsInserted: Array.isArray(cfg.mailMerge && cfg.mailMerge.fieldsInserted)
          ? cfg.mailMerge.fieldsInserted.slice()
          : [],
        merged: Boolean(cfg.mailMerge && cfg.mailMerge.merged),
      },
      formFields: Array.isArray(cfg.formFields) ? cloneDeep(cfg.formFields) : [],
      protection: {
        restrictEditing: Boolean(cfg.protection && cfg.protection.restrictEditing),
        savedAsTemplate: Boolean(cfg.protection && cfg.protection.savedAsTemplate),
        exportedPdf: Boolean(cfg.protection && cfg.protection.exportedPdf),
        savedFileName: String((cfg.protection && cfg.protection.savedFileName) || cfg.docTitle || 'Document1.docx'),
      },
      findReplaceCount: 0,
      wildcardUsed: false,
      lastAction: '',
    };
  }

  function findBlock(state, blockId) {
    for (let i = 0; i < state.blocks.length; i += 1) {
      if (state.blocks[i].id === blockId) {
        return state.blocks[i];
      }
    }
    return null;
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') {
      return false;
    }
    switch (rule.type) {
      case 'blockStyle': {
        const b = findBlock(state, rule.blockId);
        return Boolean(b && b.style === rule.style);
      }
      case 'blockProp': {
        const b = findBlock(state, rule.blockId);
        return Boolean(b && b[rule.prop] === rule.value);
      }
      case 'blockTextIncludes': {
        const b = findBlock(state, rule.blockId);
        if (!b) return false;
        const needle = String(rule.text || '');
        if (rule.caseInsensitive !== false) {
          return b.text.toLowerCase().indexOf(needle.toLowerCase()) !== -1;
        }
        return b.text.indexOf(needle) !== -1;
      }
      case 'blockTextExcludes': {
        const targets = rule.blockId ? [findBlock(state, rule.blockId)].filter(Boolean) : state.blocks;
        const needle = String(rule.text || '').toLowerCase();
        return targets.length > 0 && targets.every(function (b) {
          return b.text.toLowerCase().indexOf(needle) === -1;
        });
      }
      case 'minHeadings': {
        const count = state.blocks.filter(function (b) {
          if (rule.style) return b.style === rule.style;
          return b.style === 'heading1' || b.style === 'heading2';
        }).length;
        return count >= (Number(rule.count) || 1);
      }
      case 'minListItems': {
        const count = state.blocks.filter(function (b) {
          if (rule.listType) return b.list === rule.listType;
          return b.list === 'bullet' || b.list === 'numbered';
        }).length;
        return count >= (Number(rule.count) || 1);
      }
      case 'formatPainterUsed':
        return Boolean(state.formatPainterUsed);
      case 'tableExists': {
        const minRows = Number(rule.minRows) || 1;
        const minCols = Number(rule.minCols) || 2;
        return state.tables.some(function (t) {
          const colsOk = Array.isArray(t.headers) && t.headers.length >= minCols;
          const rowsOk = Array.isArray(t.rows) && t.rows.length >= minRows;
          if (!colsOk || !rowsOk) return false;
          if (rule.cellIncludes) {
            const needle = String(rule.cellIncludes).toLowerCase();
            const flat = t.headers.concat.apply(t.headers, t.rows);
            return flat.some(function (c) { return String(c).toLowerCase().indexOf(needle) !== -1; });
          }
          return true;
        });
      }
      case 'imageAltText': {
        const imgs = rule.imageId
          ? state.images.filter(function (im) { return im.id === rule.imageId; })
          : state.images;
        if (imgs.length === 0) return false;
        const minLen = rule.minLength !== undefined ? Number(rule.minLength) : 8;
        return imgs.every(function (im) {
          const altOk = String(im.altText || '').trim().length >= minLen;
          const wrapOk = !rule.wrap || im.wrap === rule.wrap;
          const capOk = !rule.captionIncludes || String(im.caption || '').toLowerCase().indexOf(String(rule.captionIncludes).toLowerCase()) !== -1;
          return altOk && wrapOk && capOk;
        });
      }
      case 'headerFooter': {
        const hOk = !rule.headerIncludes || state.headerText.toLowerCase().indexOf(String(rule.headerIncludes).toLowerCase()) !== -1;
        const fOk = !rule.footerIncludes || state.footerText.toLowerCase().indexOf(String(rule.footerIncludes).toLowerCase()) !== -1;
        const pOk = !rule.pageNumbers || state.pageNumbers === true;
        return hOk && fOk && pOk;
      }
      case 'layout': {
        const cOk = !rule.columns || state.columns === Number(rule.columns);
        const oOk = !rule.orientation || state.orientation === rule.orientation;
        const mOk = !rule.margins || state.margins === rule.margins;
        const sOk = !rule.hasSectionBreak || state.hasSectionBreak === true;
        const pOk = !rule.hasPageBreak || state.hasPageBreak === true || Boolean(state.layout && state.layout.hasPageBreak);
        const stOk = !rule.styleSet || state.styleSet === rule.styleSet;
        return cOk && oOk && mOk && sOk && pOk && stOk;
      }
      case 'references': {
        const tocOk = !rule.hasToc || state.hasToc === true;
        const fnOk = !rule.minFootnotes || state.footnotes.length >= Number(rule.minFootnotes);
        const citOk = !rule.minCitations || state.citations.length >= Number(rule.minCitations);
        const bibOk = !rule.hasBibliography || state.hasBibliography === true;
        return tocOk && fnOk && citOk && bibOk;
      }
      case 'review': {
        const tcOk = !rule.trackChangesEnabled || state.trackChangesEnabled === true;
        const revAllOk = !rule.allRevisionsHandled || (state.revisions.length > 0 && state.revisions.every(function (r) { return r.status !== 'pending'; }));
        let revSpecOk = true;
        if (rule.revisionId && rule.revisionStatus) {
          const found = state.revisions.find(function (r) { return r.id === rule.revisionId; });
          revSpecOk = Boolean(found && found.status === rule.revisionStatus);
        }
        if (rule.revisionStatuses && typeof rule.revisionStatuses === 'object') {
          const revKeys = Object.keys(rule.revisionStatuses);
          const mapOk = revKeys.every(function (rid) {
            const found = state.revisions.find(function (r) { return r.id === rid; });
            return Boolean(found && found.status === rule.revisionStatuses[rid]);
          });
          revSpecOk = revSpecOk && mapOk;
        }
        const comOk = !rule.minComments || state.comments.length >= Number(rule.minComments);
        const resOk = !rule.allCommentsResolved || (state.comments.length > 0 && state.comments.every(function (c) { return c.resolved === true; }));
        const minResOk = !rule.minResolvedComments || state.comments.filter(function (c) { return c.resolved === true; }).length >= Number(rule.minResolvedComments);
        return tcOk && revAllOk && revSpecOk && comOk && resOk && minResOk;
      }
      case 'inspector': {
        if (rule.allFixed) {
          return state.inspectorIssues.length > 0 && state.inspectorIssues.every(function (it) { return it.fixed === true; });
        }
        if (rule.issueType) {
          const matching = state.inspectorIssues.filter(function (it) { return it.type === rule.issueType; });
          return matching.length > 0 && matching.every(function (it) { return it.fixed === true; });
        }
        return false;
      }
      case 'mailMerge': {
        const minF = !rule.minFields || state.mailMerge.fieldsInserted.length >= Number(rule.minFields);
        const hasF = !rule.field || state.mailMerge.fieldsInserted.indexOf(rule.field) !== -1;
        const mOk = !rule.merged || state.mailMerge.merged === true;
        return minF && hasF && mOk;
      }
      case 'formsProtection': {
        const ffOk = !rule.minFormFields || state.formFields.length >= Number(rule.minFormFields);
        const rOk = !rule.restrictEditing || state.protection.restrictEditing === true;
        const tOk = !rule.savedAsTemplate || state.protection.savedAsTemplate === true;
        const pdfOk = !rule.exportedPdf || state.protection.exportedPdf === true;
        const fnOk = !rule.fileNameIncludes || state.protection.savedFileName.toLowerCase().indexOf(String(rule.fileNameIncludes).toLowerCase()) !== -1;
        return ffOk && rOk && tOk && pdfOk && fnOk;
      }
      case 'findReplace': {
        const cOk = state.findReplaceCount >= (Number(rule.minReplacements) || 1);
        const wOk = !rule.wildcardUsed || state.wildcardUsed === true;
        const tOk = !rule.docTextIncludes || state.blocks.some(function (b) {
          return String(b.text || '').toLowerCase().indexOf(String(rule.docTextIncludes).toLowerCase()) !== -1;
        });
        return cOk && wOk && tOk;
      }
      default:
        return false;
    }
  }

  function evaluateMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const statusMap = {};
    const keys = Object.keys(rules);
    let allPassed = keys.length > 0;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const ok = evaluateSingleRule(state, rules[k]);
      statusMap[k] = ok;
      if (!ok) {
        allPassed = false;
      }
    }
    return { statusMap, allPassed };
  }

  function getOpenTabsForMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const openTabs = {};
    const keys = Object.keys(rules);
    for (let i = 0; i < keys.length; i += 1) {
      const rule = rules[keys[i]];
      if (!rule || evaluateSingleRule(state, rule)) continue;
      switch (rule.type) {
        case 'blockStyle':
        case 'blockProp':
        case 'blockTextIncludes':
        case 'blockTextExcludes':
        case 'minHeadings':
        case 'minListItems':
        case 'formatPainterUsed':
        case 'findReplace':
          openTabs.start = true;
          break;
        case 'tableExists':
        case 'imageAltText':
        case 'headerFooter':
          openTabs.invoegen = true;
          break;
        case 'layout':
          if (rule.styleSet) openTabs.ontwerpen = true;
          if (rule.hasPageBreak) openTabs.invoegen = true;
          if (rule.columns || rule.orientation || rule.margins || rule.hasSectionBreak) openTabs.indeling = true;
          break;
        case 'references':
          openTabs.verwijzingen = true;
          break;
        case 'mailMerge':
          openTabs.verzendlijsten = true;
          break;
        case 'review':
          openTabs.controleren = true;
          break;
        case 'inspector':
          openTabs.file = true;
          break;
        case 'formsProtection':
          if (rule.minFormFields) openTabs.invoegen = true;
          if (rule.restrictEditing) openTabs.controleren = true;
          if (rule.savedAsTemplate || rule.exportedPdf || rule.fileNameIncludes) openTabs.file = true;
          break;
        default:
          break;
      }
    }
    return openTabs;
  }

  function wildcardToRegex(pattern, flags) {
    // Convert safe Word-style wildcard (* and ?) to RegExp safely without ReDoS
    const safe = String(pattern || '').slice(0, 80);
    const escaped = safe
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '[^\\n]*?')
      .replace(/\?/g, '.');
    return new RegExp(escaped, flags || 'gi');
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    const requiredAltMinLen = getRequiredAltMinLen(cfg);
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const hasFindRule = Boolean(cfg.checks && Object.keys(cfg.checks).some(function (k) {
      return cfg.checks[k] && cfg.checks[k].type === 'findReplace';
    }));
    const ui = {
      contextMenu: null,
      openMenu: null,
      focusCaret: null,
      focusFind: false,
      focusHf: null,
      focusBackstage: false,
      findBarOpen: hasFindRule,
      saveDialogOpen: false,
      editingHeader: false,
      editingFooter: false,
      mergePreviewIdx: 0,
      showRuler: true,
      showGridlines: false,
      showNavPane: false,
      viewMode: 'print', // 'print' | 'read' | 'web'
      zoom: 100,
      fontFamily: 'aptos',
      fontSize: 11,
      lineSpacing: '115',
      blockColors: {},
      commentsPane: null, // null = automatisch (open als er opmerkingen zijn)
      shareOpen: false,
      shareCopied: false,
      justSaved: false,
      focusQat: null,
      focusZoom: false,
      focusComment: false,
      lastEditorCaret: null,
      findQuery: '',
      replaceQuery: '',
      findWildcard: false,
      miniToolbarOpen: false,
      activeSpellKey: null,
      ignoredTypos: {},
    };

    // ---- Ongedaan maken / Opnieuw (Ctrl+Z / Ctrl+Y) ----
    const HISTORY_CAP = 50;
    const history = { undo: [], redo: [] };
    let lastSnap = '';

    function snapState() {
      const copy = Object.assign({}, state);
      delete copy.activeTab;
      delete copy.selectedBlockId;
      delete copy.formatPainter;
      return JSON.stringify({
        s: copy,
        c: ui.blockColors,
        ff: ui.fontFamily,
        fs: ui.fontSize,
        ls: ui.lineSpacing,
      });
    }

    function resetHistory() {
      history.undo = [];
      history.redo = [];
      lastSnap = snapState();
    }

    function commitHistory() {
      if (destroyed) return false;
      const cur = snapState();
      if (cur === lastSnap) return false;
      if (lastSnap) {
        history.undo.push(lastSnap);
        if (history.undo.length > HISTORY_CAP) history.undo.shift();
      }
      history.redo = [];
      lastSnap = cur;
      ui.justSaved = false;
      return true;
    }

    function restoreSnap(snap) {
      const parsed = JSON.parse(snap);
      const keepTab = state.activeTab;
      const keepSel = state.selectedBlockId;
      state = Object.assign(parsed.s, { activeTab: keepTab, selectedBlockId: keepSel, formatPainter: null });
      if (!findBlock(state, state.selectedBlockId)) {
        state.selectedBlockId = state.blocks[0] ? state.blocks[0].id : null;
      }
      ui.blockColors = parsed.c || {};
      if (parsed.ff) ui.fontFamily = parsed.ff;
      if (parsed.fs) ui.fontSize = parsed.fs;
      if (parsed.ls) ui.lineSpacing = parsed.ls;
      lastSnap = snap;
    }

    function updateQatInPlace() {
      const u = containerEl.querySelector('[data-wqat="undo"]');
      if (u) u.disabled = history.undo.length === 0 && snapState() === lastSnap;
      const r = containerEl.querySelector('[data-wqat="redo"]');
      if (r) r.disabled = history.redo.length === 0;
    }

    function runHistory(direction, refocusEditor) {
      commitHistory();
      const from = direction === 'undo' ? history.undo : history.redo;
      const to = direction === 'undo' ? history.redo : history.undo;
      if (from.length === 0) return;
      to.push(lastSnap);
      restoreSnap(from.pop());
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.activeSpellKey = null;
      if (refocusEditor && state.selectedBlockId) {
        const b = findBlock(state, state.selectedBlockId);
        ui.focusCaret = { blockId: state.selectedBlockId, offset: b ? b.text.length : 0 };
      } else if (!refocusEditor) {
        ui.focusQat = direction;
      }
      render();
      evaluateLive(direction === 'undo' ? 'Ongedaan maken: laatste actie teruggedraaid.' : 'Opnieuw: actie opnieuw uitgevoerd.');
    }

    function saveDocument() {
      commitHistory();
      ui.justSaved = true;
      const flag = containerEl.querySelector('[data-wsaved]');
      if (flag) flag.textContent = '• Opgeslagen in OneDrive';
      updateQatInPlace();
      if (api && typeof api.showFeedback === 'function') {
        api.showFeedback('Document opgeslagen in OneDrive (Automatisch opslaan staat aan).', 'info');
      }
    }

    function hasDocPageBreak() {
      if (state.hasPageBreak || (state.layout && state.layout.hasPageBreak)) return true;
      return state.blocks.some(function (b) {
        return /\[Pagina-einde\]/i.test(String(b.text || ''));
      });
    }

    function estimatePages() {
      return 1 + (hasDocPageBreak() ? 1 : 0) + (state.hasSectionBreak ? 1 : 0) + Math.floor(countWords() / 450);
    }

    function getActiveSpellingItems() {
      const items = [];
      const covered = {};
      const explicitList = Array.isArray(state.spellingErrors) ? state.spellingErrors : [];
      for (let i = 0; i < explicitList.length; i += 1) {
        const se = explicitList[i];
        if (!se || se.resolved || se.ignored || !se.wrong) continue;
        const lowW = String(se.wrong).toLowerCase();
        let targetBlk = se.blockId ? findBlock(state, se.blockId) : null;
        if (targetBlk && String(targetBlk.text || '').toLowerCase().indexOf(lowW) === -1) {
          targetBlk = null;
        }
        if (!targetBlk) {
          targetBlk = state.blocks.find(function (b) {
            return String(b.text || '').toLowerCase().indexOf(lowW) !== -1;
          }) || null;
        }
        if (!targetBlk) continue;
        const idxInTxt = String(targetBlk.text || '').toLowerCase().indexOf(lowW);
        const exactFound = idxInTxt !== -1
          ? String(targetBlk.text).slice(idxInTxt, idxInTxt + String(se.wrong).length)
          : String(se.wrong);
        const covKey = targetBlk.id + ':' + lowW;
        covered[covKey] = true;
        items.push({
          key: String(se.id || ('sp' + (i + 1))),
          sourceId: se.id || null,
          blockId: targetBlk.id,
          wrong: exactFound,
          correct: String(se.correct || WORD_TYPO_SUGGESTIONS[lowW] || se.wrong),
        });
      }
      const typoRe = /\b(micosoft|microsft|offcie|stageversalg|begeleidng|documnet|informatieie|afpsraak|bijlagee)\b/gi;
      for (let bi = 0; bi < state.blocks.length; bi += 1) {
        const blk = state.blocks[bi];
        const txt = String(blk.text || '');
        typoRe.lastIndex = 0;
        let m = typoRe.exec(txt);
        while (m) {
          const foundWord = m[1];
          const low = foundWord.toLowerCase();
          const covKey = blk.id + ':' + low;
          if (!covered[covKey] && !ui.ignoredTypos[covKey]) {
            covered[covKey] = true;
            items.push({
              key: 'auto_' + blk.id + '_' + low,
              sourceId: null,
              blockId: blk.id,
              wrong: foundWord,
              correct: WORD_TYPO_SUGGESTIONS[low] || foundWord,
            });
          }
          m = typoRe.exec(txt);
        }
      }
      return items;
    }

    function applySpellingFix(itemKey) {
      const items = getActiveSpellingItems();
      const target = items.find(function (it) { return it.key === itemKey; }) || items[0];
      if (!target) return;
      const blk = findBlock(state, target.blockId);
      if (!blk) return;
      commitHistory();
      const escapedWrong = String(target.wrong).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = new RegExp('\\b' + escapedWrong + '\\b', 'i');
      if (wordRe.test(blk.text)) {
        blk.text = blk.text.replace(wordRe, target.correct);
      } else {
        const plainRe = new RegExp(escapedWrong, 'i');
        blk.text = blk.text.replace(plainRe, target.correct);
      }
      if (state.trackChangesEnabled) blk.trackedEdit = true;
      if (target.sourceId && Array.isArray(state.spellingErrors)) {
        const se = state.spellingErrors.find(function (x) { return x && x.id === target.sourceId; });
        if (se) se.resolved = true;
      }
      ui.activeSpellKey = null;
      state.selectedBlockId = blk.id;
      sync('Spelfout "' + target.wrong + '" gewijzigd in "' + target.correct + '".', 'success');
    }

    function ignoreSpellingItem(itemKey) {
      const items = getActiveSpellingItems();
      const target = items.find(function (it) { return it.key === itemKey; }) || items[0];
      if (!target) return;
      commitHistory();
      if (target.sourceId && Array.isArray(state.spellingErrors)) {
        const se = state.spellingErrors.find(function (x) { return x && x.id === target.sourceId; });
        if (se) se.ignored = true;
      } else {
        ui.ignoredTypos[target.blockId + ':' + String(target.wrong).toLowerCase()] = true;
      }
      ui.activeSpellKey = null;
      sync('Spellingmelding "' + target.wrong + '" genegeerd in dit document.', 'info');
    }

    function hideMiniToolbarInPlace() {
      ui.miniToolbarOpen = false;
      const miniEl = containerEl.querySelector('[data-role="word-mini-toolbar"]');
      if (miniEl && miniEl.style) {
        miniEl.style.display = 'none';
      }
    }

    function updateMiniToolbarInPlace() {
      if (destroyed) return;
      const miniEl = containerEl.querySelector('[data-role="word-mini-toolbar"]');
      if (!miniEl || typeof window === 'undefined' || typeof window.getSelection !== 'function') return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0 || !String(sel.toString() || '').trim()) {
        hideMiniToolbarInPlace();
        return;
      }
      let anchorEl = sel.anchorNode;
      if (anchorEl && anchorEl.nodeType === 3) anchorEl = anchorEl.parentNode;
      const editEl = (anchorEl && typeof anchorEl.closest === 'function') ? anchorEl.closest('[data-wedit]') : null;
      if (!editEl || (typeof containerEl.contains === 'function' && !containerEl.contains(editEl))) {
        hideMiniToolbarInPlace();
        return;
      }
      const bid = editEl.getAttribute('data-wedit');
      if (bid) updateActiveBlockChrome(bid);
      const canvasEl = containerEl.querySelector('[data-word-canvas="true"]');
      const cRect = (canvasEl && typeof canvasEl.getBoundingClientRect === 'function')
        ? canvasEl.getBoundingClientRect()
        : { left: 0, top: 0, width: 620, height: 420 };
      const range = sel.getRangeAt(0);
      let rRect = (range && typeof range.getBoundingClientRect === 'function')
        ? range.getBoundingClientRect()
        : null;
      if (!rRect || (rRect.width === 0 && rRect.height === 0)) {
        rRect = typeof editEl.getBoundingClientRect === 'function'
          ? editEl.getBoundingClientRect()
          : { left: cRect.left + 40, top: cRect.top + 60, bottom: cRect.top + 84, width: 120, height: 24 };
      }
      miniEl.style.display = 'inline-flex';
      const mRect = typeof miniEl.getBoundingClientRect === 'function'
        ? miniEl.getBoundingClientRect()
        : { width: 290, height: 38 };
      const mw = mRect.width || 290;
      const mh = mRect.height || 38;
      const maxLeft = Math.max(8, Math.round((cRect.width || 620) - mw - 8));
      let left = Math.round((rRect.left - cRect.left) + ((rRect.width || 60) / 2) - (mw / 2));
      left = Math.max(8, Math.min(left, maxLeft));
      let top = Math.round((rRect.top - cRect.top) - mh - 8);
      if (top < 8) {
        const maxTop = Math.max(8, Math.round((cRect.height || 420) - mh - 8));
        top = Math.max(8, Math.min(Math.round((rRect.bottom - cRect.top) + 8), maxTop));
      }
      miniEl.style.left = left + 'px';
      miniEl.style.top = top + 'px';
      ui.miniToolbarOpen = true;
    }

    function handleDocSelectionMouseUp(ev) {
      if (destroyed) return;
      const tgt = ev && ev.target;
      if (tgt && typeof tgt.closest === 'function' && tgt.closest('[data-role="word-mini-toolbar"]')) {
        return;
      }
      setTimeout(function () {
        if (!destroyed) updateMiniToolbarInPlace();
      }, 0);
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('mouseup', handleDocSelectionMouseUp);
    }

    function a11yStatus() {
      const imgIssue = state.images.some(function (im) {
        return String(im.altText || '').trim().length < requiredAltMinLen;
      });
      const inspIssue = state.inspectorIssues.some(function (it) { return !it.fixed; });
      return imgIssue || inspIssue ? 'Toegankelijkheid: onderzoeken' : 'Toegankelijkheid: alles in orde';
    }

    function statsText() {
      const w = countWords();
      return 'Pagina 1 van ' + estimatePages() + ' · ' + w + (w === 1 ? ' woord' : ' woorden');
    }

    function countWords() {
      let total = 0;
      for (let i = 0; i < state.blocks.length; i += 1) {
        const txt = String(state.blocks[i].text || '').trim();
        if (txt) {
          total += txt.split(/\s+/).length;
        }
      }
      return total;
    }

    function isProtectedBlockId(blockId) {
      if (!cfg.checks || typeof cfg.checks !== 'object') return false;
      const keys = Object.keys(cfg.checks);
      for (let i = 0; i < keys.length; i += 1) {
        const rule = cfg.checks[keys[i]];
        if (rule && rule.blockId === blockId) return true;
      }
      return false;
    }

    function getCaretOffset(el) {
      if (!el || typeof window === 'undefined' || !window.getSelection) return 0;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return (el.textContent || '').length;
      const range = sel.getRangeAt(0);
      if (!el.contains(range.startContainer)) return (el.textContent || '').length;
      const pre = range.cloneRange();
      pre.selectNodeContents(el);
      pre.setEnd(range.startContainer, range.startOffset);
      return pre.toString().length;
    }

    function getSelectionOffsets(el) {
      const len = (el && el.textContent ? el.textContent : '').length;
      if (!el || typeof window === 'undefined' || !window.getSelection) {
        return { start: len, end: len };
      }
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return { start: len, end: len };
      const range = sel.getRangeAt(0);
      if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) {
        return { start: len, end: len };
      }
      const preStart = range.cloneRange();
      preStart.selectNodeContents(el);
      preStart.setEnd(range.startContainer, range.startOffset);
      const preEnd = range.cloneRange();
      preEnd.selectNodeContents(el);
      preEnd.setEnd(range.endContainer, range.endOffset);
      const s = preStart.toString().length;
      const e = preEnd.toString().length;
      return { start: Math.min(s, e), end: Math.max(s, e) };
    }

    function setCaretOffset(el, offset) {
      if (!el || typeof window === 'undefined' || !window.getSelection) return;
      try {
        el.focus();
        const sel = window.getSelection();
        if (!sel) return;
        const range = document.createRange();
        const textNode = el.firstChild;
        if (textNode && textNode.nodeType === 3) {
          const clamped = Math.max(0, Math.min(offset, textNode.textContent.length));
          range.setStart(textNode, clamped);
          range.collapse(true);
        } else {
          range.selectNodeContents(el);
          range.collapse(offset <= 0);
        }
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (_err) {}
    }

    function closePopupsInPlace() {
      if (!ui.openMenu && !ui.contextMenu) return;
      ui.openMenu = null;
      ui.contextMenu = null;
      const menus = containerEl.querySelectorAll('.ribbon-menu, .office-ctx-menu');
      for (let i = 0; i < menus.length; i += 1) {
        menus[i].remove();
      }
      const exp = containerEl.querySelectorAll('[aria-expanded="true"]');
      for (let j = 0; j < exp.length; j += 1) {
        exp[j].setAttribute('aria-expanded', 'false');
      }
    }

    function updateStatusStatsInPlace() {
      const statEl = containerEl.querySelector('[data-word-stats="true"]');
      if (statEl) {
        statEl.textContent = statsText();
      }
      const a11yEl = containerEl.querySelector('[data-word-a11y]');
      if (a11yEl) a11yEl.textContent = a11yStatus();
    }

    function updateActiveBlockChrome(bid) {
      state.selectedBlockId = bid;
      const b = findBlock(state, bid) || state.blocks[0];
      if (!b) return;
      const blocks = containerEl.querySelectorAll('.word-block[data-block-id]');
      for (let i = 0; i < blocks.length; i += 1) {
        const isCur = blocks[i].getAttribute('data-block-id') === bid;
        blocks[i].classList.toggle('is-selected', isCur);
      }
      const pressBtns = containerEl.querySelectorAll('[data-wact][aria-pressed]');
      for (let pi = 0; pi < pressBtns.length; pi += 1) {
        const pAct = pressBtns[pi].getAttribute('data-wact');
        const pVal = pressBtns[pi].getAttribute('data-val');
        let pressed = null;
        if (pAct === 'toggle') pressed = Boolean(b[pressBtns[pi].getAttribute('data-prop')]);
        else if (pAct === 'style') pressed = b.style === pVal;
        else if (pAct === 'align') pressed = b.align === pVal;
        else if (pAct === 'list') pressed = b.list === pVal;
        if (pressed !== null) pressBtns[pi].setAttribute('aria-pressed', String(pressed));
      }
      const rulerIndentBtn = containerEl.querySelector('[data-wact="ruler-indent"]');
      if (rulerIndentBtn && rulerIndentBtn.style) {
        const pageCm = state.orientation === 'landscape' ? 29.7 : 21;
        const marginCm = state.margins === 'narrow' ? 1.27 : 2.54;
        const textCm = Math.round((pageCm - 2 * marginCm) * 100) / 100;
        const ind = Math.max(0, Math.min(2, Number(b.indent) || 0));
        const pct = Math.round(((ind * 1.25) / textCm) * 10000) / 100;
        rulerIndentBtn.setAttribute('data-indent-level', String(ind));
        rulerIndentBtn.style.left = 'calc(' + pct + '% - 22px)';
      }
      const styleBtnSpan = containerEl.querySelector('[data-wdrop="styles"] [data-wstyle-current]');
      if (styleBtnSpan) {
        styleBtnSpan.textContent = 'Stijl: ' + formatWordLabel('style', b.style);
      }
      const colorBar = containerEl.querySelector('[data-wdrop="text-color"] .ribbon-color-bar');
      if (colorBar) {
        const selColor = ui.blockColors[b.id] || 'default';
        colorBar.style.background = selColor === 'blue' ? '#185ABD' : selColor === 'red' ? '#C81E1E' : selColor === 'green' ? '#107C41' : '#1e293b';
      }
    }

    function evaluateLive(feedbackMsg, feedbackType) {
      if (destroyed) return;
      updateStatusStatsInPlace();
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
            summary: cfg.completionSummary || 'Uitstekend gewerkt in Microsoft Word! Alle stappen zijn correct uitgevoerd.',
          });
        }
      }
    }

    function sync(feedbackMsg, feedbackType) {
      if (destroyed) return;
      commitHistory();
      render();
      evaluateLive(feedbackMsg, feedbackType);
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function captureFormatPainter(cur) {
      if (!cur) return null;
      return {
        style: cur.style,
        bold: Boolean(cur.bold),
        italic: Boolean(cur.italic),
        underline: Boolean(cur.underline),
        strike: Boolean(cur.strike),
        highlight: Boolean(cur.highlight),
        align: cur.align,
        list: cur.list || 'none',
        level: Math.max(0, Math.min(2, Number(cur.level) || 0)),
        indent: Math.max(0, Math.min(2, Number(cur.indent) || 0)),
        color: ui.blockColors[cur.id] || 'default',
      };
    }

    function applyFormatPainter(target, painter) {
      if (!target || !painter) return;
      target.style = painter.style;
      target.bold = Boolean(painter.bold);
      target.italic = Boolean(painter.italic);
      target.underline = Boolean(painter.underline);
      target.strike = Boolean(painter.strike);
      target.highlight = Boolean(painter.highlight);
      target.align = painter.align;
      target.list = painter.list || 'none';
      target.level = Math.max(0, Math.min(2, Number(painter.level) || 0));
      target.indent = Math.max(0, Math.min(2, Number(painter.indent) || 0));
      if (painter.color && painter.color !== 'default') {
        ui.blockColors[target.id] = painter.color;
      } else {
        delete ui.blockColors[target.id];
      }
      if (state.trackChangesEnabled) {
        target.trackedEdit = true;
      }
    }

    function getDirectFormattingHeadingTip(curB) {
      if (!curB || curB.style !== 'normal') return '';
      const wChecks = (cfg && cfg.checks) || {};
      const wKeys = Object.keys(wChecks);
      for (let wi = 0; wi < wKeys.length; wi += 1) {
        const wr = wChecks[wKeys[wi]];
        if (wr && wr.type === 'blockStyle' && wr.blockId === curB.id && (wr.style === 'heading1' || wr.style === 'heading2' || wr.style === 'title')) {
          return wr.style;
        }
      }
      return '';
    }

    function stepFontSize(delta) {
      const sizes = [10, 11, 12, 14, 16, 20];
      const idx = sizes.indexOf(ui.fontSize);
      const cur = idx === -1 ? 1 : idx;
      const next = Math.max(0, Math.min(sizes.length - 1, cur + (Number(delta) || 0)));
      ui.fontSize = sizes[next];
      const curB = findBlock(state, state.selectedBlockId) || state.blocks[0];
      const expectedHeading = getDirectFormattingHeadingTip(curB);
      if (expectedHeading) {
        const styleLbl = formatWordLabel('style', expectedHeading);
        sync('Tekengrootte aangepast naar ' + ui.fontSize + ' pt. Tip (directe opmaak vs. Kopstijlen): grotere tekst alleen maakt geen echte "' + styleLbl + '". Gebruik de stijl "' + styleLbl + '" onder Start → Stijlen zodat het Navigatievenster, een automatische Inhoudsopgave en schermlezers de structuur herkennen.', 'info');
      } else {
        sync('Tekengrootte aangepast naar ' + ui.fontSize + ' pt.');
      }
    }

    function runSpellCheck() {
      const findings = [];
      let firstIssueBlock = null;
      const totalWords = state.blocks.reduce(function (acc, b) {
        return acc + String(b.text || '').trim().split(/\s+/).filter(Boolean).length;
      }, 0);
      for (let bi = 0; bi < state.blocks.length; bi += 1) {
        const blk = state.blocks[bi];
        const txt = String(blk.text || '');
        const bNum = bi + 1;
        if (/ {2,}/.test(txt)) {
          if (!firstIssueBlock) firstIssueBlock = blk;
          findings.push('Alinea ' + bNum + ': dubbele spatie gevonden');
        }
        const repMatch = /\b([a-zA-ZÀ-ÿ]{2,})\s+\1\b/i.exec(txt);
        if (repMatch) {
          if (!firstIssueBlock) firstIssueBlock = blk;
          findings.push('Alinea ' + bNum + ': herhaald woord "' + repMatch[1] + ' ' + repMatch[1] + '"');
        }
        const tmpMatch = /\b(TMP-[A-Z0-9?-]+|TODO|XXX)\b/i.exec(txt);
        if (tmpMatch) {
          if (!firstIssueBlock) firstIssueBlock = blk;
          findings.push('Alinea ' + bNum + ': tijdelijke code "' + tmpMatch[1] + '" nog aanwezig');
        }
        const typoMatch = /\b(micosoft|microsft|offcie|stageversalg|begeleidng|documnet|informatieie|afpsraak|bijlagee)\b/i.exec(txt);
        if (typoMatch) {
          if (!firstIssueBlock) firstIssueBlock = blk;
          findings.push('Alinea ' + bNum + ': mogelijke spelfout "' + typoMatch[1] + '"');
        }
      }
      const spItems = getActiveSpellingItems();
      if (spItems.length > 0 && findings.length === 0) {
        firstIssueBlock = findBlock(state, spItems[0].blockId);
        findings.push('Mogelijke spelfout "' + spItems[0].wrong + '"');
      }
      if (findings.length > 0) {
        if (spItems.length > 0) {
          ui.activeSpellKey = spItems[0].key;
        }
        if (firstIssueBlock) {
          state.selectedBlockId = firstIssueBlock.id;
          ui.focusCaret = { blockId: firstIssueBlock.id, offset: 0 };
          render();
        } else if (spItems.length > 0) {
          render();
        }
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('Spelling- en stijlcontrole (F7): ' + findings.length + ' aandachtspunt(en) gevonden — ' + findings.slice(0, 3).join(' · ') + '.', 'info');
        }
        return;
      }
      if (api && typeof api.showFeedback === 'function') {
        api.showFeedback('Spelling- en grammaticacontrole (Nederlands) voltooid: ' + totalWords + ' woorden gecontroleerd, geen spelfouten of dubbele spaties gevonden.', 'success');
      }
    }

    function applyBlockChange(fn, feedbackMsg) {
      const b = findBlock(state, state.selectedBlockId) || state.blocks[0];
      if (!b) return;
      const savedOffset = (ui.lastEditorCaret && ui.lastEditorCaret.blockId === b.id)
        ? Math.min(ui.lastEditorCaret.offset, String(b.text || '').length)
        : String(b.text || '').length;
      fn(b);
      if (state.trackChangesEnabled) {
        b.trackedEdit = true;
      }
      if (!ui.focusCaret) {
        ui.focusCaret = { blockId: b.id, offset: Math.min(savedOffset, String(b.text || '').length) };
      }
      sync(feedbackMsg, 'info');
    }

    function ribbonDrop(id, labelHtml, ariaLabel, menuHtml, extraCls, tip) {
      const isOpen = ui.openMenu === id;
      return (
        '<div class="ribbon-drop">' +
          '<button type="button" class="ribbon-drop-btn' + (extraCls ? ' ' + extraCls : '') + '" data-wdrop="' + id + '" aria-label="' + escapeHtml(ariaLabel) + '" title="' + escapeHtml(tip || ariaLabel) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '">' +
            '<span>' + labelHtml + '</span><span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>' +
          (isOpen ? '<div class="ribbon-menu" role="menu" aria-label="' + escapeHtml(ariaLabel) + '">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    // --- Lint-bouwstenen zoals in Word (groep met label onderaan, grote/kleine knoppen) ---
    function rbPressedAttr(pressed) {
      return pressed === undefined || pressed === null ? '' : ' aria-pressed="' + Boolean(pressed) + '"';
    }
    function rbGroup(label, body, extraCls) {
      return '<div class="sim-toolbar-group wr-group' + (extraCls ? ' ' + extraCls : '') + '"><div class="sim-toolbar-group__row wr-group__body">' + body + '</div><span class="sim-toolbar-group__label">' + label + '</span></div>';
    }
    function rbCol(html, extraCls) {
      return '<div class="wr-col' + (extraCls ? ' ' + extraCls : '') + '">' + html + '</div>';
    }
    function rbRow(html) {
      return '<div class="wr-row">' + html + '</div>';
    }
    function rbBig(attrs, icon, label, title, pressed) {
      return '<button type="button" class="sim-btn wr-big" ' + attrs + rbPressedAttr(pressed) + ' title="' + escapeHtml(title || label) + '">' + ico(icon, 'word-ico wr-ico-lg') + '<span class="wr-big__label">' + label + '</span></button>';
    }
    function rbSmall(attrs, icon, label, title, pressed) {
      return '<button type="button" class="sim-btn wr-sbtn" ' + attrs + rbPressedAttr(pressed) + ' title="' + escapeHtml(title || label) + '">' + ico(icon) + label + '</button>';
    }
    function rbIcon(attrs, iconHtml, label, title, pressed) {
      return '<button type="button" class="sim-btn wr-ibtn" ' + attrs + rbPressedAttr(pressed) + ' aria-label="' + escapeHtml(label) + '" title="' + escapeHtml(title || label) + '">' + iconHtml + '</button>';
    }
    function rbCheck(attrs, label, checked) {
      return '<button type="button" class="sim-btn wr-check" ' + attrs + ' aria-pressed="' + Boolean(checked) + '" title="' + escapeHtml(label) + '"><span class="wr-check__box" aria-hidden="true">' + (checked ? '✓' : '') + '</span>' + label + '</button>';
    }

    function renderFileMenuBody() {
      const openInspCount = state.inspectorIssues.filter(function (it) { return !it.fixed; }).length;
      return (
        '<div class="ribbon-menu__section">Bestand — ' + escapeHtml(state.protection.savedFileName) + '</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="open-save-dialog"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Opslaan als / Bestandsnaam wijzigen…</span><span class="ribbon-menu__sub">Bestandsnaam aanpassen, .dotx of PDF</span></span></span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="save-dotx"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Opslaan als sjabloon (.dotx)</span><span class="ribbon-menu__sub">Herbruikbaar Word-sjabloon</span></span></span>' + (state.protection.savedAsTemplate ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="export-pdf"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Exporteren als PDF</span><span class="ribbon-menu__sub">Definitieve opmaak delen</span></span></span>' + (state.protection.exportedPdf ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="focus-inspector"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Documentcontrole (AVG &amp; Toegankelijkheid)</span><span class="ribbon-menu__sub">' + (openInspCount > 0 ? openInspCount + ' aandachtspunt(en) open' : 'Persoonsgegevens &amp; toegankelijkheid controleren') + '</span></span></span>' + (state.inspectorIssues.length > 0 && openInspCount === 0 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="restrict-editing"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Document beveiligen</span><span class="ribbon-menu__sub">Bewerken beperken aan/uit</span></span></span>' + (state.protection.restrictEditing ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wtab-jump="verzendlijsten"><span class="ribbon-menu__item-main"><span class="ribbon-menu__item-text"><span>Verzendlijsten openen…</span><span class="ribbon-menu__sub">Samenvoegvelden &amp; brieven</span></span></span></button>'
      );
    }

    function renderFileMenu(hasOpen) {
      const isOpen = ui.openMenu === 'top-file';
      return (
        '<button type="button" class="sim-ribbon-tab sim-ribbon-tab--file" data-wdrop="top-file" aria-haspopup="menu" aria-expanded="' + isOpen + '"' + (hasOpen ? ' data-has-open-step="true" title="Bestand — hier staat een openstaande opdrachtstap"' : '') + '>Bestand' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + ' <span class="ribbon-drop-caret" aria-hidden="true">▾</span></button>'
      );
    }

    function renderStyleSetMenu() {
      const sets = [
        { id: 'standaard', label: 'Standaard', sub: 'Klassieke Office-typografie', color: '#185ABD' },
        { id: 'zakelijk', label: 'Zakelijk', sub: 'Strak en formeel voor rapporten', color: '#1e293b' },
        { id: 'modern', label: 'Modern', sub: 'Frisse koppen en ruime witruimte', color: '#0284c7' },
        { id: 'rocva', label: 'ROCvA Huisstijl', sub: 'MBO College Westpoort-accent', color: '#E30613' },
      ];
      return '<div class="ribbon-menu__section">Documentstijlset</div>' + sets.map(function (s) {
        return (
          '<button type="button" class="ribbon-menu__item' + (state.styleSet === s.id ? ' is-selected' : '') + '" role="menuitem" data-wact="styleset" data-val="' + s.id + '">' +
            '<span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:' + s.color + ';"></span><span class="ribbon-menu__item-text"><span>' + s.label + '</span><span class="ribbon-menu__sub">' + s.sub + '</span></span></span>' +
            (state.styleSet === s.id ? '<span class="ribbon-menu__check">✓</span>' : '') +
          '</button>'
        );
      }).join('');
    }

    function renderWordMenus(sel) {
      const selColor = ui.blockColors[sel.id] || 'default';
      const fontFamilyMenu =
        '<div class="ribbon-menu__section">Lettertype</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'aptos' ? ' is-selected' : '') + '" role="menuitem" data-wact="font-family" data-val="aptos"><span style="font-family:Segoe UI,system-ui,sans-serif;">Aptos (Standaard)</span>' + (ui.fontFamily === 'aptos' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'calibri' ? ' is-selected' : '') + '" role="menuitem" data-wact="font-family" data-val="calibri"><span style="font-family:Calibri,Arial,sans-serif;">Calibri</span>' + (ui.fontFamily === 'calibri' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'arial' ? ' is-selected' : '') + '" role="menuitem" data-wact="font-family" data-val="arial"><span style="font-family:Arial,sans-serif;">Arial</span>' + (ui.fontFamily === 'arial' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.fontFamily === 'times' ? ' is-selected' : '') + '" role="menuitem" data-wact="font-family" data-val="times"><span style="font-family:Times New Roman,Georgia,serif;">Times New Roman</span>' + (ui.fontFamily === 'times' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const fontSizeMenu =
        '<div class="ribbon-menu__section">Tekengrootte (pt)</div>' +
        [10, 11, 12, 14, 16, 20].map(function (pt) {
          return '<button type="button" class="ribbon-menu__item' + (ui.fontSize === pt ? ' is-selected' : '') + '" role="menuitem" data-wact="font-size" data-val="' + pt + '"><span>' + pt + ' pt' + (pt === 11 ? ' (Standaard)' : '') + '</span>' + (ui.fontSize === pt ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        }).join('');

      const colorMenu =
        '<div class="ribbon-menu__section">Tekstkleur geselecteerde alinea</div>' +
        '<button type="button" class="ribbon-menu__item' + (selColor === 'default' ? ' is-selected' : '') + '" role="menuitem" data-wact="text-color" data-val="default"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#1e293b;"></span><span>Automatisch (Zwart)</span></span>' + (selColor === 'default' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selColor === 'blue' ? ' is-selected' : '') + '" role="menuitem" data-wact="text-color" data-val="blue"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#185ABD;"></span><span>Word Blauw</span></span>' + (selColor === 'blue' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selColor === 'red' ? ' is-selected' : '') + '" role="menuitem" data-wact="text-color" data-val="red"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#C81E1E;"></span><span>ROCvA Rood</span></span>' + (selColor === 'red' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (selColor === 'green' ? ' is-selected' : '') + '" role="menuitem" data-wact="text-color" data-val="green"><span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:#107C41;"></span><span>Donkergroen</span></span>' + (selColor === 'green' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const leadingMenu =
        '<div class="ribbon-menu__section">Regel- en alinea-afstand</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.lineSpacing === '10' ? ' is-selected' : '') + '" role="menuitem" data-wact="line-spacing" data-val="10"><span>1,0 (Compact)</span>' + (ui.lineSpacing === '10' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.lineSpacing === '115' ? ' is-selected' : '') + '" role="menuitem" data-wact="line-spacing" data-val="115"><span>1,15 (Standaard)</span>' + (ui.lineSpacing === '115' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.lineSpacing === '15' ? ' is-selected' : '') + '" role="menuitem" data-wact="line-spacing" data-val="15"><span>1,5 (Verslag / BPV)</span>' + (ui.lineSpacing === '15' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.lineSpacing === '20' ? ' is-selected' : '') + '" role="menuitem" data-wact="line-spacing" data-val="20"><span>2,0 (Dubbele afstand)</span>' + (ui.lineSpacing === '20' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const styleMenu =
        '<div class="ribbon-menu__section">Stijlengalerij</div>' +
        '<button type="button" class="ribbon-menu__item' + (sel.style === 'normal' ? ' is-selected' : '') + '" role="menuitem" data-wact="style" data-val="normal"><span>Standaard</span>' + (sel.style === 'normal' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.style === 'nospacing' ? ' is-selected' : '') + '" role="menuitem" data-wact="style" data-val="nospacing"><span>Geen afstand</span>' + (sel.style === 'nospacing' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.style === 'title' ? ' is-selected' : '') + '" role="menuitem" data-wact="style" data-val="title"><span style="font-size:15px;font-weight:800;color:#185ABD;">Titel</span>' + (sel.style === 'title' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.style === 'heading1' ? ' is-selected' : '') + '" role="menuitem" data-wact="style" data-val="heading1"><span style="font-size:14.5px;font-weight:700;color:#185ABD;">Kop 1</span>' + (sel.style === 'heading1' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.style === 'heading2' ? ' is-selected' : '') + '" role="menuitem" data-wact="style" data-val="heading2"><span style="font-size:13px;font-weight:700;color:#2563eb;">Kop 2</span>' + (sel.style === 'heading2' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const alignMenu =
        '<div class="ribbon-menu__section">Uitlijning</div>' +
        '<button type="button" class="ribbon-menu__item' + (sel.align === 'left' ? ' is-selected' : '') + '" role="menuitem" data-wact="align" data-val="left"><span>Links uitlijnen</span>' + (sel.align === 'left' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.align === 'center' ? ' is-selected' : '') + '" role="menuitem" data-wact="align" data-val="center"><span>Centreren</span>' + (sel.align === 'center' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.align === 'right' ? ' is-selected' : '') + '" role="menuitem" data-wact="align" data-val="right"><span>Rechts uitlijnen</span>' + (sel.align === 'right' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.align === 'justify' ? ' is-selected' : '') + '" role="menuitem" data-wact="align" data-val="justify"><span>Uitvullen</span>' + (sel.align === 'justify' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const listMenu =
        '<div class="ribbon-menu__section">Lijsten</div>' +
        '<button type="button" class="ribbon-menu__item' + (sel.list === 'bullet' ? ' is-selected' : '') + '" role="menuitem" data-wact="list" data-val="bullet"><span>• Opsommingstekens</span>' + (sel.list === 'bullet' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sel.list === 'numbered' ? ' is-selected' : '') + '" role="menuitem" data-wact="list" data-val="numbered"><span>1. Nummering</span>' + (sel.list === 'numbered' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const marginMenu =
        '<div class="ribbon-menu__section">Marges</div>' +
        '<button type="button" class="ribbon-menu__item' + (state.margins === 'normal' ? ' is-selected' : '') + '" role="menuitem" data-wact="margins" data-val="normal">' +
          '<span class="ribbon-menu__item-main"><svg width="18" height="22" viewBox="0 0 20 24" aria-hidden="true"><rect x="1" y="1" width="18" height="22" rx="2" fill="#fff" stroke="#64748b"/><rect x="5" y="5" width="10" height="14" fill="#dbeafe" stroke="#185ABD" stroke-dasharray="2 1"/></svg><span class="ribbon-menu__item-text"><span>Normaal</span><span class="ribbon-menu__sub">2,54 cm rondom</span></span></span>' +
          (state.margins === 'normal' ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>' +
        '<button type="button" class="ribbon-menu__item' + (state.margins === 'narrow' ? ' is-selected' : '') + '" role="menuitem" data-wact="margins" data-val="narrow">' +
          '<span class="ribbon-menu__item-main"><svg width="18" height="22" viewBox="0 0 20 24" aria-hidden="true"><rect x="1" y="1" width="18" height="22" rx="2" fill="#fff" stroke="#64748b"/><rect x="3" y="3" width="14" height="18" fill="#dbeafe" stroke="#185ABD" stroke-dasharray="2 1"/></svg><span class="ribbon-menu__item-text"><span>Smal</span><span class="ribbon-menu__sub">1,27 cm rondom</span></span></span>' +
          (state.margins === 'narrow' ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>';

      const orientMenu =
        '<div class="ribbon-menu__section">Afdrukstand</div>' +
        '<button type="button" class="ribbon-menu__item' + (state.orientation === 'portrait' ? ' is-selected' : '') + '" role="menuitem" data-wact="orientation" data-val="portrait">' +
          '<span class="ribbon-menu__item-main"><svg width="18" height="22" viewBox="0 0 20 24" aria-hidden="true"><rect x="3" y="1" width="14" height="22" rx="2" fill="#eff6ff" stroke="#185ABD" stroke-width="1.5"/></svg><span>Staand</span></span>' +
          (state.orientation === 'portrait' ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>' +
        '<button type="button" class="ribbon-menu__item' + (state.orientation === 'landscape' ? ' is-selected' : '') + '" role="menuitem" data-wact="orientation" data-val="landscape">' +
          '<span class="ribbon-menu__item-main"><svg width="22" height="18" viewBox="0 0 24 20" aria-hidden="true"><rect x="1" y="3" width="22" height="14" rx="2" fill="#eff6ff" stroke="#185ABD" stroke-width="1.5"/></svg><span>Liggend</span></span>' +
          (state.orientation === 'landscape' ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>';

      const colsMenu =
        '<div class="ribbon-menu__section">Kolommen</div>' +
        '<button type="button" class="ribbon-menu__item' + (state.columns === 1 ? ' is-selected' : '') + '" role="menuitem" data-wact="columns" data-val="1">' +
          '<span class="ribbon-menu__item-main"><svg width="18" height="20" viewBox="0 0 20 22" aria-hidden="true"><rect x="1" y="1" width="18" height="20" rx="2" fill="#fff" stroke="#64748b"/><line x1="4" y1="6" x2="16" y2="6" stroke="#185ABD" stroke-width="2"/><line x1="4" y1="11" x2="16" y2="11" stroke="#185ABD" stroke-width="2"/><line x1="4" y1="16" x2="16" y2="16" stroke="#185ABD" stroke-width="2"/></svg><span>Eén (1 kolom)</span></span>' +
          (state.columns === 1 ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>' +
        '<button type="button" class="ribbon-menu__item' + (state.columns === 2 ? ' is-selected' : '') + '" role="menuitem" data-wact="columns" data-val="2">' +
          '<span class="ribbon-menu__item-main"><svg width="18" height="20" viewBox="0 0 20 22" aria-hidden="true"><rect x="1" y="1" width="18" height="20" rx="2" fill="#fff" stroke="#64748b"/><line x1="3" y1="6" x2="9" y2="6" stroke="#185ABD" stroke-width="2"/><line x1="11" y1="6" x2="17" y2="6" stroke="#185ABD" stroke-width="2"/><line x1="3" y1="11" x2="9" y2="11" stroke="#185ABD" stroke-width="2"/><line x1="11" y1="11" x2="17" y2="11" stroke="#185ABD" stroke-width="2"/><line x1="3" y1="16" x2="9" y2="16" stroke="#185ABD" stroke-width="2"/><line x1="11" y1="16" x2="17" y2="16" stroke="#185ABD" stroke-width="2"/></svg><span>Twee (2 kolommen)</span></span>' +
          (state.columns === 2 ? '<span class="ribbon-menu__check">✓</span>' : '') +
        '</button>';

      const breakMenu =
        '<div class="ribbon-menu__section">Einden invoegen</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="page-break"><span class="ribbon-menu__item-text"><span>Pagina-einde</span><span class="ribbon-menu__sub">Nieuwe pagina starten</span></span>' + (state.hasPageBreak ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="section-break"><span class="ribbon-menu__item-text"><span>Sectie-einde (Volgende pagina)</span><span class="ribbon-menu__sub">Eigen opmaak voor volgende sectie</span></span>' + (state.hasSectionBreak ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const viewMenu =
        '<div class="ribbon-menu__section">Documentweergaven</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.viewMode === 'print' ? ' is-selected' : '') + '" role="menuitem" data-wact="view-mode" data-val="print"><span class="ribbon-menu__item-text"><span>Afdrukweergave</span><span class="ribbon-menu__sub">Standaard A4-weergave</span></span>' + (ui.viewMode === 'print' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.viewMode === 'read' ? ' is-selected' : '') + '" role="menuitem" data-wact="view-mode" data-val="read"><span class="ribbon-menu__item-text"><span>Leesmodus</span><span class="ribbon-menu__sub">Rustige achtergrond om na te lezen</span></span>' + (ui.viewMode === 'read' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.viewMode === 'web' ? ' is-selected' : '') + '" role="menuitem" data-wact="view-mode" data-val="web"><span class="ribbon-menu__item-text"><span>Webindeling</span><span class="ribbon-menu__sub">Volledige schermbreedte</span></span>' + (ui.viewMode === 'web' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const showMenu =
        '<div class="ribbon-menu__section">Weergeven in venster</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-ruler"><span>Liniaal (cm)</span>' + (ui.showRuler ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-gridlines"><span>Rasterlijnen</span>' + (ui.showGridlines ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-navpane"><span>Navigatievenster (Koppen)</span>' + (ui.showNavPane ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      const zoomMenu =
        '<div class="ribbon-menu__section">Zoomniveau</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 75 ? ' is-selected' : '') + '" role="menuitem" data-wact="zoom" data-val="75"><span>75% (Overzicht)</span>' + (ui.zoom === 75 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 100 ? ' is-selected' : '') + '" role="menuitem" data-wact="zoom" data-val="100"><span>100% (Standaard)</span>' + (ui.zoom === 100 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.zoom === 125 ? ' is-selected' : '') + '" role="menuitem" data-wact="zoom" data-val="125"><span>125% (Vergroot)</span>' + (ui.zoom === 125 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';

      return {
        fontFamilyMenu, fontSizeMenu, colorMenu, leadingMenu,
        styleMenu, alignMenu, listMenu, marginMenu, orientMenu, colsMenu, breakMenu,
        viewMenu, showMenu, zoomMenu,
      };
    }

    function renderTopTabDropdown(tabId, sel) {
      const m = renderWordMenus(sel);
      switch (tabId) {
        case 'start':
          return (
            '<div class="ribbon-menu__section">Tekenopmaak &amp; Klembord</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle" data-prop="bold"><span>' + (sel.bold ? '✓ ' : '') + 'Vet</span><span class="office-ctx-kbd">Ctrl+B</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle" data-prop="italic"><span>' + (sel.italic ? '✓ ' : '') + 'Cursief</span><span class="office-ctx-kbd">Ctrl+I</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle" data-prop="underline"><span>' + (sel.underline ? '✓ ' : '') + 'Onderstrepen</span><span class="office-ctx-kbd">Ctrl+U</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="painter"><span>Opmaak kopiëren</span>' + (state.formatPainter ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<div class="ribbon-menu__divider"></div>' +
            m.styleMenu +
            '<div class="ribbon-menu__divider"></div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-findbar"><span>Zoeken &amp; vervangen</span><span class="office-ctx-kbd">Ctrl+H</span></button>'
          );
        case 'invoegen':
          return (
            '<div class="ribbon-menu__section">Tabellen &amp; Illustraties</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-table-size" data-val="3x2"><span>Tabel invoegen (3×2)</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-table-size" data-val="4x3"><span>Tabel invoegen (4×3)</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-image"><span>Afbeelding invoegen</span></button>' +
            '<div class="ribbon-menu__divider"></div>' +
            '<div class="ribbon-menu__section">Koptekst, Pagina &amp; Formulieren</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-pagenum"><span>Paginanummering</span>' + (state.pageNumbers ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="add-formfield"><span>Formulierveld invoegen</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="page-break"><span>Pagina-einde</span>' + (state.hasPageBreak ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'ontwerpen':
          return renderStyleSetMenu() + '<div class="ribbon-menu__divider"></div>' + m.fontFamilyMenu;
        case 'indeling':
          return m.marginMenu + '<div class="ribbon-menu__divider"></div>' + m.orientMenu + '<div class="ribbon-menu__divider"></div>' + m.colsMenu + '<div class="ribbon-menu__divider"></div>' + m.breakMenu;
        case 'verwijzingen':
          return (
            '<div class="ribbon-menu__section">Inhoudsopgave &amp; Bronnen</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-toc"><span class="ribbon-menu__item-text"><span>Automatische inhoudsopgave</span><span class="ribbon-menu__sub">Op basis van Kop 1 en Kop 2</span></span>' + (state.hasToc ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-bib"><span class="ribbon-menu__item-text"><span>Bibliografie / Literatuurlijst (APA)</span><span class="ribbon-menu__sub">Verzamel alle APA-bronnen</span></span>' + (state.hasBibliography ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'verzendlijsten':
          return (
            '<div class="ribbon-menu__section">Samenvoegveld invoegen</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Voornaam"><span>«Voornaam»</span>' + (state.mailMerge.fieldsInserted.indexOf('Voornaam') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Bedrijf"><span>«Bedrijf»</span>' + (state.mailMerge.fieldsInserted.indexOf('Bedrijf') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Startdatum"><span>«Startdatum»</span>' + (state.mailMerge.fieldsInserted.indexOf('Startdatum') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<div class="ribbon-menu__divider"></div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="run-merge"><span>Voltooien en samenvoegen</span>' + (state.mailMerge.merged ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'controleren':
          return (
            '<div class="ribbon-menu__section">Revisies &amp; Beveiligen</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-track"><span>Wijzigingen bijhouden (Track Changes)</span>' + (state.trackChangesEnabled ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="restrict-editing"><span>Bewerken beperken</span>' + (state.protection.restrictEditing ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'beeld':
          return m.viewMenu + '<div class="ribbon-menu__divider"></div>' + m.showMenu + '<div class="ribbon-menu__divider"></div>' + m.zoomMenu;
        default:
          return '';
      }
    }

    function renderRibbonControls() {
      const sel = findBlock(state, state.selectedBlockId) || state.blocks[0];
      const m = renderWordMenus(sel);
      switch (state.activeTab) {
        case 'start': {
          const styleLabel = formatWordLabel('style', sel.style);
          const fontLabel = ui.fontFamily === 'calibri' ? 'Calibri' : ui.fontFamily === 'arial' ? 'Arial' : ui.fontFamily === 'times' ? 'Times New Roman' : 'Aptos (Hoofdtekst)';
          const selColor = ui.blockColors[sel.id] || 'default';
          const colorHex = selColor === 'blue' ? '#185ABD' : selColor === 'red' ? '#C81E1E' : selColor === 'green' ? '#107C41' : '#1e293b';
          const colorLabelHtml = '<span class="ribbon-color-letter">A<span class="ribbon-color-bar" style="background:' + colorHex + ';"></span></span>';
          const editMenu =
            '<div class="ribbon-menu__section">Bewerken</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="toggle-findbar"><span>Zoeken &amp; vervangen</span><span class="office-ctx-kbd">Ctrl+H</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="painter"><span>Opmaak kopiëren</span>' + (state.formatPainter ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="add-block"><span>+ Nieuwe alinea</span></button>';
          const styleTiles = [
            ['normal', 'Standaard', 'AaBbCcDd'],
            ['nospacing', 'Geen afstand', 'AaBbCcDd'],
            ['heading1', 'Kop 1', 'AaBbCc'],
            ['heading2', 'Kop 2', 'AaBbCcD'],
            ['title', 'Titel', 'AaB'],
          ].map(function (t) {
            return '<button type="button" class="sim-btn wr-style-tile wr-style-tile--' + t[0] + '" data-wact="style" data-val="' + t[0] + '" aria-pressed="' + (sel.style === t[0]) + '" title="Stijl ' + t[1] + '"><span class="wr-style-tile__pv" aria-hidden="true">' + t[2] + '</span><span class="wr-style-tile__name">' + t[1] + '</span></button>';
          }).join('');
          return (
            '<div class="sim-toolbar wr-ribbon" role="toolbar" aria-label="Start-werkbalk">' +
              rbGroup('Klembord',
                rbBig('data-wact="paste"', 'paste', 'Plakken', 'Plakken (Ctrl+V)') +
                rbCol(
                  rbRow(
                    rbIcon('data-wact="cut"', ico('cut'), 'Knippen', 'Knippen (Ctrl+X)') +
                    rbIcon('data-wact="copy"', ico('copy'), 'Kopiëren', 'Kopiëren (Ctrl+C)')
                  ) +
                  '<button type="button" class="sim-btn wr-sbtn" data-wact="painter" aria-pressed="' + Boolean(state.formatPainter) + '" title="Opmaak kopiëren/plakken">' + ico('painter') + 'Opmaak kopiëren</button>'
                ), 'wr-group--clipboard') +
              rbGroup('Lettertype',
                rbCol(
                  rbRow(
                    ribbonDrop('font-family', fontLabel, 'Lettertype kiezen', m.fontFamilyMenu, 'ribbon-drop-btn--font wr-combo wr-combo--font', 'Lettertype') +
                    ribbonDrop('font-size', String(ui.fontSize), 'Tekengrootte kiezen', m.fontSizeMenu, 'ribbon-drop-btn--size wr-combo wr-combo--size', 'Tekengrootte') +
                    rbIcon('data-wact="font-step" data-val="1"', ico('grow'), 'Tekengrootte vergroten', 'Tekengrootte vergroten (Ctrl+])') +
                    rbIcon('data-wact="font-step" data-val="-1"', ico('shrink'), 'Tekengrootte verkleinen', 'Tekengrootte verkleinen (Ctrl+[)') +
                    rbIcon('data-wact="clear-format"', ico('clearfmt'), 'Alle opmaak wissen', 'Alle opmaak wissen')
                  ) +
                  rbRow(
                    '<button type="button" class="sim-btn word-fmt-btn wr-ibtn" data-wact="toggle" data-prop="bold" aria-pressed="' + Boolean(sel.bold) + '" aria-label="Vet" title="Vet (Ctrl+B)"><span class="wr-glyph wr-glyph--b" aria-hidden="true">B</span></button>' +
                    '<button type="button" class="sim-btn word-fmt-btn wr-ibtn" data-wact="toggle" data-prop="italic" aria-pressed="' + Boolean(sel.italic) + '" aria-label="Cursief" title="Cursief (Ctrl+I)"><span class="wr-glyph wr-glyph--i" aria-hidden="true">I</span></button>' +
                    '<button type="button" class="sim-btn word-fmt-btn wr-ibtn" data-wact="toggle" data-prop="underline" aria-pressed="' + Boolean(sel.underline) + '" aria-label="Onderstrepen" title="Onderstrepen (Ctrl+U)"><span class="wr-glyph wr-glyph--u" aria-hidden="true">U</span></button>' +
                    '<button type="button" class="sim-btn word-fmt-btn wr-ibtn" data-wact="toggle" data-prop="strike" aria-pressed="' + Boolean(sel.strike) + '" aria-label="Doorhalen" title="Doorhalen"><span class="wr-glyph wr-glyph--s" aria-hidden="true">ab</span></button>' +
                    '<button type="button" class="sim-btn word-fmt-btn wr-ibtn" data-wact="toggle" data-prop="highlight" aria-pressed="' + Boolean(sel.highlight) + '" aria-label="Markeren" title="Tekstmarkeringskleur (geel)"><span class="wr-hl" aria-hidden="true">' + ico('marker') + '<span class="wr-hl__bar"></span></span></button>' +
                    ribbonDrop('text-color', colorLabelHtml, 'Tekstkleur kiezen', m.colorMenu, 'wr-idrop', 'Tekstkleur')
                  )
                ), 'wr-group--font') +
              rbGroup('Alinea',
                rbCol(
                  rbRow(
                    rbIcon('data-wact="list" data-val="bullet"', ico('list'), 'Opsommingstekens', 'Opsommingstekens', sel.list === 'bullet') +
                    rbIcon('data-wact="list" data-val="numbered"', ico('numbering'), 'Nummering', 'Nummering', sel.list === 'numbered') +
                    ribbonDrop('list', ico('multilevel'), 'Lijst met meerdere niveaus', m.listMenu, 'wr-idrop', 'Lijst met meerdere niveaus') +
                    rbIcon('data-wact="indent" data-val="-1"', ico('outdent'), 'Inspringing verkleinen', 'Inspringing verkleinen (Shift+Tab)') +
                    rbIcon('data-wact="indent" data-val="1"', ico('indent'), 'Inspringing vergroten', 'Inspringing vergroten (Tab)')
                  ) +
                  rbRow(
                    rbIcon('data-wact="align" data-val="left"', ico('alignleft'), 'Links uitlijnen', 'Links uitlijnen (Ctrl+L)', sel.align === 'left') +
                    rbIcon('data-wact="align" data-val="center"', ico('aligncenter'), 'Centreren', 'Centreren (Ctrl+E)', sel.align === 'center') +
                    rbIcon('data-wact="align" data-val="right"', ico('alignright'), 'Rechts uitlijnen', 'Rechts uitlijnen (Ctrl+R)', sel.align === 'right') +
                    rbIcon('data-wact="align" data-val="justify"', ico('justify'), 'Uitvullen', 'Uitvullen (Ctrl+J)', sel.align === 'justify') +
                    ribbonDrop('leading', ico('spacing'), 'Regelafstand kiezen', m.leadingMenu, 'wr-idrop', 'Regel- en alinea-afstand')
                  )
                ), 'wr-group--para') +
              rbGroup('Stijlen',
                '<div class="wr-gallery" role="group" aria-label="Stijlengalerie">' + styleTiles + '</div>' +
                ribbonDrop('styles', '<span class="wr-vh" data-wstyle-current="true">Stijl: ' + styleLabel + '</span>', 'Stijl kiezen', m.styleMenu, 'wr-gallery-more', 'Meer stijlen'),
                'wr-group--styles') +
              rbGroup('Bewerken',
                rbRow(
                  ribbonDrop('edit-tools', ico('search') + 'Zoeken', 'Zoeken en bewerken', editMenu, 'wr-sdrop', 'Zoeken en vervangen (Ctrl+H)') +
                  rbSmall('data-wact="toggle-findbar"', 'replace', 'Vervangen', 'Vervangen (Ctrl+H)')
                ), 'wr-group--edit') +
            '</div>'
          );
        }

        case 'invoegen': {
          const tableMenu =
            '<div class="ribbon-menu__section">Tabel invoegen (kies formaat)</div>' +
            '<div class="ribbon-table-grid">' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="2x2">2×2</button>' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="3x2">3×2</button>' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="3x3">3×3</button>' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="4x2">4×2</button>' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="4x3">4×3</button>' +
              '<button type="button" class="ribbon-table-cell" data-wact="insert-table-size" data-val="3x4">3×4</button>' +
            '</div>' +
            '<div class="ribbon-menu__divider"></div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="add-table-row"><span>+ Rij toevoegen aan laatste tabel</span></button>';
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Invoegen-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('table', ico('table') + 'Tabel', 'Tabel invoegen', tableMenu, '', 'Tabel invoegen') +
                '<button type="button" class="sim-btn" data-wact="insert-image" title="Afbeeldingen invoegen">' + ico('image') + 'Afbeelding</button>' +
              '</div><span class="sim-toolbar-group__label">Tabellen &amp; Illustraties</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-winput="header" value="' + escapeHtml(state.headerText) + '" placeholder="Koptekst..." aria-label="Koptekst">' +
                '<button type="button" class="sim-btn" data-wact="set-header" title="Koptekst bewerken">' + ico('header') + 'Koptekst</button>' +
                '<input type="text" class="sim-input" data-winput="footer" value="' + escapeHtml(state.footerText) + '" placeholder="Voettekst..." aria-label="Voettekst">' +
                '<button type="button" class="sim-btn" data-wact="set-footer" title="Voettekst bewerken">' + ico('footer') + 'Voettekst</button>' +
                '<button type="button" class="sim-btn" data-wact="toggle-pagenum" aria-pressed="' + state.pageNumbers + '" title="Paginanummer invoegen">' + ico('pagenum') + 'Paginanummer</button>' +
              '</div><span class="sim-toolbar-group__label">Koptekst en voettekst</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('ins-breaks', ico('breaks') + 'Einden', 'Einden invoegen', m.breakMenu, '', 'Pagina- en sectie-einden (Ctrl+Enter)') +
                '<button type="button" class="sim-btn" data-wact="add-formfield" title="Inhoudsbesturingselement invoegen">' + ico('field') + 'Formulierveld</button>' +
              '</div><span class="sim-toolbar-group__label">Pagina’s &amp; Besturing</span></div>' +
            '</div>'
          );
        }

        case 'ontwerpen':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Ontwerpen-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('styleset', ico('styleset') + 'Stijlset: ' + escapeHtml(formatWordLabel('styleSet', state.styleSet)), 'Documentstijlset', renderStyleSetMenu()) +
                ribbonDrop('des-font', ico('font') + 'Lettertypen', 'Documentlettertype', m.fontFamilyMenu) +
              '</div><span class="sim-toolbar-group__label">Documentopmaak</span></div>' +
            '</div>'
          );

        case 'indeling':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Indeling-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('margins', ico('margins') + 'Marges', 'Paginamarges', m.marginMenu) +
                ribbonDrop('orientation', ico('orientation') + 'Afdrukstand', 'Afdrukstand', m.orientMenu) +
                ribbonDrop('columns', ico('columns') + 'Kolommen', 'Kolommen', m.colsMenu) +
                ribbonDrop('breaks', ico('breaks') + 'Einden', 'Einden invoegen', m.breakMenu, '', 'Pagina- en sectie-einden (Ctrl+Enter)') +
              '</div><span class="sim-toolbar-group__label">Pagina-instelling</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('ind-styleset', ico('styleset') + 'Stijlset: ' + escapeHtml(formatWordLabel('styleSet', state.styleSet)), 'Documentstijlset', renderStyleSetMenu()) +
              '</div><span class="sim-toolbar-group__label">Documentstijl</span></div>' +
            '</div>'
          );

        case 'verwijzingen': {
          const tocMenu =
            '<div class="ribbon-menu__section">Inhoudsopgave</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-toc"><span class="ribbon-menu__item-text"><span>Automatische tabel 1</span><span class="ribbon-menu__sub">Op basis van Kop 1 en Kop 2</span></span>' + (state.hasToc ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
          const bibMenu =
            '<div class="ribbon-menu__section">Bibliografie (APA)</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="insert-bib"><span class="ribbon-menu__item-text"><span>Bibliografie / Literatuurlijst</span><span class="ribbon-menu__sub">Alle APA-bronnen verzamelen</span></span>' + (state.hasBibliography ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Verwijzingen-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('toc', ico('toc') + 'Inhoudsopgave', 'Inhoudsopgave', tocMenu) +
              '</div><span class="sim-toolbar-group__label">Inhoudsopgave</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-winput="footnote" placeholder="Tekst voetnoot..." aria-label="Voetnoottekst">' +
                '<button type="button" class="sim-btn" data-wact="add-footnote" title="Voetnoot invoegen">' + ico('footnote') + 'Voetnoot invoegen</button>' +
              '</div><span class="sim-toolbar-group__label">Voetnoten</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-winput="citation" placeholder="Bron (bijv. MBO Raad, 2026)" aria-label="APA bronvermelding">' +
                '<button type="button" class="sim-btn" data-wact="add-citation" title="Citaat invoegen (APA-stijl)">' + ico('citation') + 'Citaat (APA)</button>' +
                ribbonDrop('bib', ico('bib') + 'Bibliografie', 'Bibliografie', bibMenu) +
              '</div><span class="sim-toolbar-group__label">Citaten en bibliografie</span></div>' +
            '</div>'
          );
        }

        case 'controleren': {
          const hasPendingRev = state.revisions.some(function (r) { return r.status === 'pending'; });
          return (
            '<div class="sim-toolbar wr-ribbon" role="toolbar" aria-label="Controleren-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-wact="spell-check" title="Spelling- en grammaticacontrole (F7)">' + ico('spelling') + '<span>Spelling</span></button>' +
                '<button type="button" class="sim-btn" data-wact="word-count" title="Woorden, tekens en alinea\'s tellen">' + ico('caption') + '<span>Woorden tellen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Controle</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-wact="toggle-track" aria-pressed="' + state.trackChangesEnabled + '" title="Wijzigingen bijhouden (Ctrl+Shift+E)">' + ico('track') + '<span>Wijzigingen bijhouden</span></button>' +
                (state.revisions.length > 0
                  ? '<button type="button" class="sim-btn" data-wact="rev-accept-next" title="Volgende open revisie accepteren"' + (hasPendingRev ? '' : ' disabled') + '>' + ico('accept') + '<span>Accepteren</span></button>' +
                    '<button type="button" class="sim-btn" data-wact="rev-reject-next" title="Volgende open revisie weigeren"' + (hasPendingRev ? '' : ' disabled') + '>' + ico('reject') + '<span>Weigeren</span></button>'
                  : '') +
              '</div><span class="sim-toolbar-group__label">Bijhouden &amp; Wijzigingen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-winput="comment" placeholder="Opmerking bij geselecteerde alinea..." aria-label="Nieuwe opmerking">' +
                '<button type="button" class="sim-btn" data-wact="add-comment" title="Nieuwe opmerking">' + ico('comment') + '<span>Nieuwe opmerking</span></button>' +
              '</div><span class="sim-toolbar-group__label">Opmerkingen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-wact="restrict-editing" aria-pressed="' + state.protection.restrictEditing + '" title="Bewerken beperken">' + ico('lock') + '<span>Bewerken beperken</span></button>' +
              '</div><span class="sim-toolbar-group__label">Beveiligen</span></div>' +
            '</div>'
          );
        }

        case 'verzendlijsten': {
          const fieldMenu =
            '<div class="ribbon-menu__section">Samenvoegveld invoegen</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Voornaam"><span>«Voornaam»</span>' + (state.mailMerge.fieldsInserted.indexOf('Voornaam') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Bedrijf"><span>«Bedrijf»</span>' + (state.mailMerge.fieldsInserted.indexOf('Bedrijf') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="merge-field" data-val="Startdatum"><span>«Startdatum»</span>' + (state.mailMerge.fieldsInserted.indexOf('Startdatum') !== -1 ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
          const saveMenu =
            '<div class="ribbon-menu__section">Opslaan / Exporteren</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="save-dotx"><span>Opslaan als sjabloon (.dotx)</span>' + (state.protection.savedAsTemplate ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-wact="export-pdf"><span>Exporteren als PDF</span>' + (state.protection.exportedPdf ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Verzendlijsten-werkbalk">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('merge-fields', ico('mail') + 'Samenvoegveld', 'Samenvoegveld invoegen', fieldMenu) +
                '<button type="button" class="sim-btn sim-btn--primary" data-wact="run-merge">Voltooien en samenvoegen</button>' +
              '</div><span class="sim-toolbar-group__label">Afdruk samenvoegen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-winput="filename" value="' + escapeHtml(state.protection.savedFileName) + '" aria-label="Bestandsnaam">' +
                ribbonDrop('save-as', ico('save') + 'Opslaan als', 'Opslaan of exporteren', saveMenu, '', 'Opslaan als (F12)') +
              '</div><span class="sim-toolbar-group__label">Bestand &amp; Export</span></div>' +
            '</div>'
          );
        }

        case 'beeld':
          return (
            '<div class="sim-toolbar wr-ribbon" role="toolbar" aria-label="Beeld-werkbalk">' +
              rbGroup('Weergaven',
                rbBig('data-wact="view-mode" data-val="read"', 'read', 'Leesmodus', 'Leesmodus', ui.viewMode === 'read') +
                rbBig('data-wact="view-mode" data-val="print"', 'print', 'Afdruk', 'Afdrukweergave', ui.viewMode === 'print') +
                rbBig('data-wact="view-mode" data-val="web"', 'web', 'Webindeling', 'Webindeling', ui.viewMode === 'web') +
                ribbonDrop('viewmode', ico('view') + 'Weergaven', 'Documentweergaven', m.viewMenu, 'wr-sdrop'),
                'wr-group--views') +
              rbGroup('Weergeven',
                rbCol(
                  rbCheck('data-wact="toggle-ruler"', 'Liniaal', ui.showRuler) +
                  rbCheck('data-wact="toggle-gridlines"', 'Rasterlijnen', ui.showGridlines) +
                  rbCheck('data-wact="toggle-navpane"', 'Navigatievenster', ui.showNavPane)
                ) +
                ribbonDrop('show', ico('show') + 'Weergeven', 'Weergeven in venster', m.showMenu, 'wr-sdrop'),
                'wr-group--show') +
              rbGroup('Zoomen',
                ribbonDrop('zoom', ico('zoom') + 'Zoomen (' + ui.zoom + '%)', 'Zoomniveau', m.zoomMenu, 'wr-sdrop'),
                'wr-group--zoom') +
            '</div>'
          );

        default:
          return '';
      }
    }

    function buildA4BreakHtml() {
      return (
        '<div class="word-a4-break" role="separator" aria-label="Pagina-einde tussen Pagina 1 en Pagina 2">' +
          '<div class="word-a4-break__sheet-end"><span class="word-a4-break__rule">--- Pagina-einde ---</span><span class="word-a4-break__corner">Pagina 1</span></div>' +
          '<div class="word-a4-break__desk" aria-hidden="true"></div>' +
          '<div class="word-a4-break__sheet-start"><span class="word-a4-break__corner">Pagina 2</span></div>' +
        '</div>'
      );
    }

    function renderContextMenu() {
      if (!ui.contextMenu) return '';
      const target = findBlock(state, ui.contextMenu.blockId) || findBlock(state, state.selectedBlockId) || state.blocks[0];
      if (!target) return '';
      const blkSpell = getActiveSpellingItems().find(function (s) { return s.blockId === target.id; });
      const spellSection = blkSpell
        ? '<div class="office-ctx-header">Spelling — <span class="word-spell-chip__wavy">' + escapeHtml(blkSpell.wrong) + '</span></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="spell-fix" data-val="' + escapeHtml(blkSpell.key) + '"><span><strong>Wijzigen in "' + escapeHtml(blkSpell.correct) + '"</strong></span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="spell-ignore" data-val="' + escapeHtml(blkSpell.key) + '"><span>Negeren</span></button>' +
          '<div class="office-ctx-divider"></div>'
        : '';
      return (
        '<div class="office-ctx-menu" role="menu" aria-label="Word contextmenu" style="left:' + ui.contextMenu.x + 'px;top:' + ui.contextMenu.y + 'px;">' +
          spellSection +
          '<div class="office-ctx-header">Alinea-opmaak</div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="toggle" data-prop="bold"><span>' + (target.bold ? '✓ ' : '') + 'Vet</span><span class="office-ctx-kbd">Ctrl+B</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="toggle" data-prop="italic"><span>' + (target.italic ? '✓ ' : '') + 'Cursief</span><span class="office-ctx-kbd">Ctrl+I</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="toggle" data-prop="underline"><span>' + (target.underline ? '✓ ' : '') + 'Onderstrepen</span><span class="office-ctx-kbd">Ctrl+U</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="style" data-val="title"><span>' + (target.style === 'title' ? '✓ ' : '') + 'Stijl: Titel</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="style" data-val="heading1"><span>' + (target.style === 'heading1' ? '✓ ' : '') + 'Stijl: Kop 1</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="style" data-val="heading2"><span>' + (target.style === 'heading2' ? '✓ ' : '') + 'Stijl: Kop 2</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="style" data-val="normal"><span>' + (target.style === 'normal' ? '✓ ' : '') + 'Stijl: Standaard</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="list" data-val="bullet"><span>' + (target.list === 'bullet' ? '✓ ' : '') + 'Opsomming (•)</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="list" data-val="numbered"><span>' + (target.list === 'numbered' ? '✓ ' : '') + 'Nummering (1.)</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="painter"><span>Opmaak kopiëren</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-wctx="insert-after"><span>Nieuwe alinea hieronder</span><span class="office-ctx-kbd">Enter</span></button>' +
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
      const sel = findBlock(state, state.selectedBlockId) || state.blocks[0];
      const activeSpellItems = getActiveSpellingItems();
      const spellByBlock = {};
      for (let spi = 0; spi < activeSpellItems.length; spi += 1) {
        if (!spellByBlock[activeSpellItems[spi].blockId]) {
          spellByBlock[activeSpellItems[spi].blockId] = activeSpellItems[spi];
        }
      }
      const tabs = [
        { id: 'start', label: 'Start' },
        { id: 'invoegen', label: 'Invoegen' },
        { id: 'ontwerpen', label: 'Ontwerpen' },
        { id: 'indeling', label: 'Indeling' },
        { id: 'verwijzingen', label: 'Verwijzingen' },
        { id: 'verzendlijsten', label: 'Verzendlijsten' },
        { id: 'controleren', label: 'Controleren' },
        { id: 'beeld', label: 'Beeld' },
      ];

      const openTabs = getOpenTabsForMission(state, cfg);
      const tabsHtml = renderFileMenu(Boolean(openTabs.file)) + tabs.map(function (t) {
        const menuId = 'top-' + t.id;
        const isOpen = ui.openMenu === menuId;
        const hasOpen = Boolean(openTabs[t.id]);
        return (
          '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (state.activeTab === t.id) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '" data-wtab="' + t.id + '"' + (hasOpen ? ' data-has-open-step="true" title="' + escapeHtml(t.label) + ' — hier staat een openstaande opdrachtstap"' : '') + '>' +
            '<span>' + t.label + '</span>' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + '<span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>'
        );
      }).join('');

      let topMenuPortalHtml = '';
      if (ui.openMenu === 'top-file') {
        topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-wdrop=&quot;top-file&quot;]" role="menu" aria-label="Bestand menu">' + renderFileMenuBody() + '</div>';
      } else if (ui.openMenu && ui.openMenu.indexOf('top-') === 0) {
        const openTabId = ui.openMenu.slice(4);
        const tabMeta = tabs.find(function (x) { return x.id === openTabId; });
        if (tabMeta) {
          topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-wtab=&quot;' + escapeHtml(openTabId) + '&quot;]" role="menu" aria-label="' + escapeHtml(tabMeta.label) + ' menu">' + renderTopTabDropdown(openTabId, sel) + '</div>';
        }
      }

      const tocHeadings = state.blocks.filter(function (b) {
        return b.style === 'heading1' || b.style === 'heading2';
      });
      const totalEstPages = estimatePages();
      const tocHtml = state.hasToc
        ? '<div class="word-toc-box" role="region" aria-label="Automatische inhoudsopgave">' +
            '<div class="word-toc-box__head">' +
              '<strong class="word-toc-box__title">Inhoudsopgave</strong>' +
              '<button type="button" class="sim-btn word-toc-box__refresh" data-wact="refresh-toc" title="Inhoudsopgave bijwerken">Inhoudsopgave bijwerken</button>' +
            '</div>' +
            '<div class="word-toc-box__list">' +
              (tocHeadings.length > 0
                ? tocHeadings.map(function (h) {
                    const blockPos = state.blocks.findIndex(function (x) { return x.id === h.id; });
                    const estPage = totalEstPages > 1 && blockPos >= Math.ceil(state.blocks.length / 2)
                      ? Math.min(totalEstPages, 2)
                      : 1;
                    return (
                      '<button type="button" class="word-toc-row word-toc-row--' + escapeHtml(h.style) + '" data-wnav="' + escapeHtml(h.id) + '" title="Spring naar kop: ' + escapeHtml(h.text) + '">' +
                        '<span class="word-toc-row__label">' + escapeHtml(h.text || 'Naamloze kop') + '</span>' +
                        '<span class="word-toc-row__dots" aria-hidden="true"></span>' +
                        '<span class="word-toc-row__page">' + estPage + '</span>' +
                      '</button>'
                    );
                  }).join('')
                : '<span class="word-toc-box__empty">Geen koppen (Kop 1 / Kop 2) gevonden in het document.</span>') +
            '</div>' +
          '</div>'
        : '';

      const hasExplicitBreakFlag = Boolean(state.hasPageBreak || (state.layout && state.layout.hasPageBreak));
      const hasInlineTokenBreak = state.blocks.some(function (b) { return /\[Pagina-einde\]/i.test(String(b.text || '')); });
      let autoSplitBlockIdx = -1;
      if (!hasInlineTokenBreak && hasExplicitBreakFlag) {
        if (state.pageBreakAfterBlockId) {
          autoSplitBlockIdx = state.blocks.findIndex(function (x) { return x.id === state.pageBreakAfterBlockId; });
        }
        if (autoSplitBlockIdx === -1 && state.blocks.length >= 2) {
          autoSplitBlockIdx = Math.max(0, state.blocks.length - 2);
        }
      }
      let inlineA4BreakRendered = false;

      const listCounters = [0, 0, 0];
      const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
      const blocksHtml = state.blocks.map(function (b, idx) {
        const bColor = ui.blockColors[b.id] || 'default';
        const lvl = Math.max(0, Math.min(2, Number(b.level) || 0));
        const ind = Math.max(0, Math.min(2, Number(b.indent) || 0));
        let numLabel = '';
        if (b.list === 'numbered') {
          listCounters[lvl] += 1;
          for (let d = lvl + 1; d < listCounters.length; d += 1) listCounters[d] = 0;
          const n = listCounters[lvl];
          numLabel = lvl === 0 ? n + '.' : lvl === 1 ? String.fromCharCode(96 + ((n - 1) % 26) + 1) + '.' : (romans[n - 1] || n) + '.';
        } else {
          listCounters[0] = 0;
          listCounters[1] = 0;
          listCounters[2] = 0;
        }
        const bulletGlyph = lvl === 0 ? '•' : lvl === 1 ? '◦' : '▪';
        const markerHtml = b.list === 'bullet'
          ? '<span class="word-block__marker" contenteditable="false" aria-hidden="true">' + bulletGlyph + '</span>'
          : b.list === 'numbered'
            ? '<span class="word-block__marker" contenteditable="false" aria-hidden="true">' + numLabel + '</span>'
            : '';
        const cls = [
          'word-block',
          'word-block--' + b.style,
          b.bold ? 'word-block--bold' : '',
          b.italic ? 'word-block--italic' : '',
          b.underline ? 'word-block--underline' : '',
          b.strike ? 'word-block--strike' : '',
          b.highlight ? 'word-block--highlight' : '',
          b.trackedEdit ? 'word-block--tracked-edit' : '',
          b.align !== 'left' ? 'word-block--align-' + b.align : '',
          b.list !== 'none' ? 'word-block--' + b.list : '',
          lvl > 0 ? 'word-block--level-' + lvl : '',
          ind > 0 ? 'word-block--indent-' + ind : '',
          bColor !== 'default' ? 'word-block--color-' + bColor : '',
          b.id === state.selectedBlockId ? 'is-selected' : '',
          state.formatPainter ? 'word-block--painter-ready' : '',
        ].filter(Boolean).join(' ');
        const tagLabel = formatWordLabel('style', b.style);
        const bSpell = spellByBlock[b.id];
        const spellPillHtml = bSpell
          ? '<button type="button" class="word-block__spell-pill" contenteditable="false" data-wspell-open="' + escapeHtml(bSpell.key) + '" aria-label="Spelfout ' + escapeHtml(bSpell.wrong) + ': klik voor suggestie" title="Spelfout: ' + escapeHtml(bSpell.wrong) + ' — klik of rechtermuisknop voor suggestie"><span class="word-spell-chip__wavy">' + escapeHtml(bSpell.wrong) + '</span></button>'
          : '';
        const shouldBreakHere = /\[Pagina-einde\]/i.test(String(b.text || '')) || (idx === autoSplitBlockIdx && (idx < state.blocks.length - 1 || state.tables.length > 0 || state.images.length > 0 || state.formFields.length > 0));
        if (shouldBreakHere) inlineA4BreakRendered = true;
        return (
          '<div class="' + cls + '" data-block-id="' + escapeHtml(b.id) + '">' +
            markerHtml +
            '<div class="word-block__text" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" data-wedit="' + escapeHtml(b.id) + '" data-placeholder="Typ hier je tekst..." aria-label="Alinea ' + (idx + 1) + ' (' + tagLabel + ') op documentblad">' + escapeHtml(b.text) + '</div>' +
            spellPillHtml +
            '<span class="word-block__tag" aria-hidden="true">' + tagLabel + '</span>' +
          '</div>' +
          (shouldBreakHere ? buildA4BreakHtml() : '')
        );
      }).join('');

      const tablesHtml = state.tables.map(function (t, tIdx) {
        const ths = (t.headers || []).map(function (h, cIdx) {
          return '<th><input type="text" class="sim-input" style="min-height:44px;width:100%;" data-table-head="' + tIdx + ':' + cIdx + '" value="' + escapeHtml(h) + '" aria-label="Tabelkop ' + (cIdx + 1) + '"></th>';
        }).join('');
        const trs = (t.rows || []).map(function (r, rIdx) {
          return '<tr>' + r.map(function (cell, cIdx) {
            return '<td><input type="text" class="sim-input" style="min-height:44px;width:100%;" data-table-cell="' + tIdx + ':' + rIdx + ':' + cIdx + '" value="' + escapeHtml(cell) + '" aria-label="Tabelcel rij ' + (rIdx + 1) + ' kolom ' + (cIdx + 1) + '"></td>';
          }).join('') + '</tr>';
        }).join('');
        return '<div style="overflow-x:auto;"><table class="word-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>';
      }).join('');

      const imagesHtml = state.images.map(function (im, idx) {
        return (
          '<div class="word-image-card">' +
            '<svg width="64" height="48" viewBox="0 0 64 48" aria-hidden="true"><rect width="64" height="48" rx="6" fill="#EFF5FF" stroke="#185ABD"/><circle cx="20" cy="18" r="6" fill="#185ABD"/><path d="M8 40 L26 24 L38 34 L48 22 L58 40 Z" fill="#60A5FA"/></svg>' +
            '<div style="flex:1 1 200px;display:flex;flex-direction:column;gap:6px;">' +
              '<strong>Afbeelding: ' + escapeHtml(im.caption || 'Figuur ' + (idx + 1)) + '</strong>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                '<input type="text" class="sim-input" data-img-alt="' + idx + '" value="' + escapeHtml(im.altText || '') + '" placeholder="Alt-tekst (min. ' + requiredAltMinLen + ' tekens)..." aria-label="Alt-tekst afbeelding ' + (idx + 1) + '">' +
                '<input type="text" class="sim-input" data-img-cap="' + idx + '" value="' + escapeHtml(im.caption || '') + '" placeholder="Bijschrift (bijv. Figuur 1: ...)" aria-label="Bijschrift afbeelding ' + (idx + 1) + '">' +
                '<select class="sim-select" data-img-wrap="' + idx + '" aria-label="Tekstterugloop">' +
                  '<option value="inline"' + (im.wrap === 'inline' ? ' selected' : '') + '>In tekstregel</option>' +
                  '<option value="square"' + (im.wrap === 'square' ? ' selected' : '') + '>Vierkant</option>' +
                  '<option value="tight"' + (im.wrap === 'tight' ? ' selected' : '') + '>Dicht op tekst</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      const formFieldsHtml = state.formFields.length > 0
        ? '<div class="word-hf-bar" style="flex-wrap:wrap;gap:6px;"><strong>Formuliervelden (' + state.formFields.length + '):</strong>' +
            state.formFields.map(function (f, fIdx) {
              return '<label class="word-form-control">' + ico('field') + '<span>' + escapeHtml(f.label) + ':</span>' +
                '<input type="text" class="word-form-control__input" data-wform-idx="' + fIdx + '" value="' + escapeHtml(f.value || '') + '" placeholder="Invullen..." aria-label="' + escapeHtml(f.label) + '">' +
              '</label>';
            }).join('') +
          '</div>'
        : '';

      const recList = state.mailMerge.recipients || [];
      const curRecIdx = recList.length > 0 ? ((ui.mergePreviewIdx % recList.length) + recList.length) % recList.length : 0;
      const curRecEntry = recList[curRecIdx] || 'A. de Vries — Westpoort Logistiek';
      let recName = 'A. de Vries';
      let recCompany = 'Westpoort Logistiek';
      let recStartDate = '1 september 2026';
      if (curRecEntry && typeof curRecEntry === 'object') {
        recName = String(curRecEntry.name || curRecEntry.voornaam || 'Relatie').trim();
        recCompany = String(curRecEntry.company || curRecEntry.bedrijf || 'Organisatie').trim();
        recStartDate = String(curRecEntry.startDate || curRecEntry.startdatum || '1 september 2026').trim();
      } else {
        const recParts = String(curRecEntry).split('—');
        recName = (recParts[0] || String(curRecEntry)).trim();
        recCompany = (recParts[1] || 'Relatiebedrijf').trim();
        if (recParts[2] && recParts[2].trim()) recStartDate = recParts[2].trim();
      }
      const mergeBodyLines = state.blocks.map(function (b) {
        return String(b.text || '')
          .replace(/«Voornaam»|\[Voornaam\]/gi, recName)
          .replace(/«Bedrijf»|\[Bedrijf\]/gi, recCompany)
          .replace(/«Startdatum»|\[Startdatum\]/gi, recStartDate);
      }).filter(Boolean);
      const hasDocPlaceholders = state.blocks.some(function (b) {
        return /«(Voornaam|Bedrijf|Startdatum)»|\[(Voornaam|Bedrijf|Startdatum)\]/i.test(String(b.text || ''));
      });
      const mergePreviewBodyHtml = hasDocPlaceholders
        ? mergeBodyLines.map(function (ln) { return '<div class="word-merge-preview__line">' + escapeHtml(ln) + '</div>'; }).join('')
        : '<div class="word-merge-preview__line"><em>Geachte ' + escapeHtml(recName) + ' (' + escapeHtml(recCompany) + '),</em></div>' +
          mergeBodyLines.slice(0, 3).map(function (ln) {
            return '<div class="word-merge-preview__line">' + escapeHtml(ln) + '</div>';
          }).join('') +
          (state.mailMerge.fieldsInserted.indexOf('Startdatum') !== -1
            ? '<div class="word-merge-preview__line"><strong>Ingangsdatum:</strong> ' + escapeHtml(recStartDate) + '</div>'
            : '');
      const mergeFieldsHtml = state.mailMerge.fieldsInserted.length > 0
        ? '<div class="word-hf-bar"><strong>Samenvoegvelden:</strong> ' +
            state.mailMerge.fieldsInserted.map(function (f) { return '«' + escapeHtml(f) + '»'; }).join(' ') +
            (state.mailMerge.merged ? ' <span class="sim-badge sim-badge--ok">Samengevoegd voor ' + recList.length + ' ontvangers</span>' : '') +
          '</div>' +
          (state.mailMerge.merged
            ? '<div class="word-merge-preview" role="region" aria-label="Voorbeeld samengevoegde brief">' +
                '<div class="word-merge-preview__head">' +
                  '<strong>Voorbeeld samengevoegde brief (' + (curRecIdx + 1) + ' van ' + recList.length + ')</strong>' +
                  '<div style="display:flex;gap:6px;">' +
                    '<button type="button" class="sim-btn" data-wact="merge-prev">◀ Vorige</button>' +
                    '<button type="button" class="sim-btn" data-wact="merge-next">Volgende ▶</button>' +
                  '</div>' +
                '</div>' +
                '<div><strong>Ontvanger:</strong> ' + escapeHtml(recName) + ' · <strong>Bedrijf:</strong> ' + escapeHtml(recCompany) + ' · <strong>Startdatum:</strong> ' + escapeHtml(recStartDate) + '</div>' +
                '<div class="word-merge-preview__body">' + mergePreviewBodyHtml + '</div>' +
              '</div>'
            : '')
        : '';

      const revisionsCard = state.revisions.length > 0
        ? '<div class="word-subcard word-revisions-pane"><h4>' + ico('track') + ' <span>Wijzigingen bijhouden (Revisies)</span>' + (state.trackChangesEnabled ? ' <span class="sim-badge sim-badge--danger">Bijhouden AAN</span>' : '') + '</h4>' +
            state.revisions.map(function (rev) {
              const revMarkup = rev.status === 'rejected'
                ? '<del class="word-rev-del">' + escapeHtml(rev.text) + '</del>'
                : rev.status === 'accepted'
                  ? '<span class="word-rev-acc">' + escapeHtml(rev.text) + '</span>'
                  : '<ins class="word-rev-ins">' + escapeHtml(rev.text) + '</ins>';
              return (
                '<div class="word-revision-item word-revision-item--' + escapeHtml(rev.status) + (state.trackChangesEnabled ? ' word-revision-item--tracked' : '') + '">' +
                  '<div class="word-rev-content">' +
                    '<span class="word-rev-meta">' + escapeHtml(rev.author || 'Collega / Binnendienst') + ' · Voorstel</span>' +
                    '<div class="word-rev-text">' + revMarkup + ' <span class="sim-badge ' + (rev.status === 'accepted' ? 'sim-badge--ok' : rev.status === 'rejected' ? 'sim-badge--danger' : 'sim-badge--warn') + '">' + escapeHtml(rev.status === 'pending' ? 'Open' : rev.status === 'accepted' ? 'Geaccepteerd' : 'Geweigerd') + '</span></div>' +
                  '</div>' +
                  '<div class="word-rev-actions">' +
                    '<button type="button" class="sim-btn sim-btn--success" data-rev-act="accepted" data-rev-id="' + escapeHtml(rev.id) + '">' + ico('accept') + '<span>Accepteren</span></button>' +
                    '<button type="button" class="sim-btn sim-btn--danger" data-rev-act="rejected" data-rev-id="' + escapeHtml(rev.id) + '">' + ico('reject') + '<span>Weigeren</span></button>' +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '';

      const commentsVisible = ui.commentsPane !== null ? ui.commentsPane : state.comments.length > 0;
      const commentsCard = commentsVisible
        ? '<div class="word-subcard word-comments-pane" role="region" aria-label="Opmerkingen"><h4>' + ico('comment') + ' Opmerkingen (' + state.comments.length + ')</h4>' +
            (state.comments.length === 0
              ? '<p class="word-comments-empty">Nog geen opmerkingen. Klik in een alinea en kies <strong>Controleren › Nieuwe opmerking</strong>.</p>' +
                '<button type="button" class="sim-btn" data-wtab-jump="controleren" data-wfocus-comment="true">' + ico('add') + 'Nieuwe opmerking</button>'
              : '') +
            state.comments.map(function (c) {
              const author = String(c.author || 'Student');
              const initials = author.split(/\s+/).filter(Boolean).slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('') || 'S';
              return (
                '<div class="word-comment-item' + (c.resolved ? ' is-resolved' : '') + '">' +
                  '<span class="word-comment-avatar" aria-hidden="true">' + escapeHtml(initials) + '</span>' +
                  '<span class="word-comment-body"><strong>' + escapeHtml(author) + ':</strong> ' + escapeHtml(c.text) + (c.resolved ? ' <span class="sim-badge sim-badge--ok">Opgelost</span>' : '') + '</span>' +
                  (!c.resolved ? '<button type="button" class="sim-btn" data-comment-resolve="' + escapeHtml(c.id) + '" title="Opmerking oplossen">Oplossen</button>' : '') +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '';

      const inspectorCard = state.inspectorIssues.length > 0
        ? '<div class="word-subcard"><h4>Documentcontrole (AVG &amp; Toegankelijkheid)</h4>' +
            state.inspectorIssues.map(function (it) {
              return (
                '<div class="word-inspect-item">' +
                  '<span>' + escapeHtml(it.label) + ' ' + (it.fixed ? '<span class="sim-badge sim-badge--ok">Verholpen</span>' : '<span class="sim-badge sim-badge--danger">Actie vereist</span>') + '</span>' +
                  (!it.fixed ? '<button type="button" class="sim-btn sim-btn--primary" data-inspect-fix="' + escapeHtml(it.id) + '">Verwijderen / Herstellen</button>' : '') +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '';

      const refsCard = (state.footnotes.length > 0 || state.citations.length > 0 || state.hasBibliography)
        ? '<div class="word-subcard"><h4>Voetnoten &amp; Bronvermelding</h4>' +
            state.footnotes.map(function (f, i) { return '<div><sup>' + (i + 1) + '</sup> ' + escapeHtml(f.text) + '</div>'; }).join('') +
            state.citations.map(function (c) { return '<div><em>APA-bron:</em> ' + escapeHtml(c.source) + '</div>'; }).join('') +
            (state.hasBibliography ? '<div class="sim-badge sim-badge--ok">Literatuurlijst / Bibliografie ingevoegd</div>' : '') +
          '</div>'
        : '';

      const sideHtml = [revisionsCard, commentsCard, inspectorCard, refsCard].filter(Boolean).join('');

      const saveDialogHtml = ui.saveDialogOpen
        ? '<div class="office-inline-dialog" role="dialog" aria-modal="true" aria-label="Bestand Opslaan als en Exporteren">' +
            '<div class="office-inline-dialog__head">' +
              '<strong>Bestand → Opslaan als / Exporteren</strong>' +
              '<button type="button" class="sim-btn" data-wact="close-save-dialog" aria-label="Opslaan-paneel sluiten">Sluiten</button>' +
            '</div>' +
            '<div class="office-inline-dialog__row">' +
              '<label for="word-backstage-fn" style="font-size:12px;font-weight:700;color:var(--roc-slate);">Bestandsnaam:</label>' +
              '<input id="word-backstage-fn" type="text" class="sim-input" style="flex:1 1 220px;" data-winput="backstage-filename" value="' + escapeHtml(state.protection.savedFileName) + '" placeholder="Bijv. Stageverslag_2026_v1.docx" aria-label="Bestandsnaam wijzigen">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-wact="save-filename">Opslaan</button>' +
              '<button type="button" class="sim-btn" data-wact="save-dotx">Opslaan als sjabloon (.dotx)</button>' +
              '<button type="button" class="sim-btn" data-wact="export-pdf">Exporteren als PDF</button>' +
            '</div>' +
          '</div>'
        : '';

      const findBarHtml = ui.findBarOpen
        ? '<div class="sim-panel-bar" role="region" aria-label="Zoeken en vervangen">' +
            '<strong>Zoeken &amp; vervangen:</strong>' +
            '<input type="text" class="sim-input" data-winput="find" value="' + escapeHtml(ui.findQuery) + '" placeholder="Zoeken (bijv. *2025)" aria-label="Zoeken in document">' +
            '<input type="text" class="sim-input" data-winput="replace" value="' + escapeHtml(ui.replaceQuery) + '" placeholder="Vervangen door" aria-label="Vervangen door">' +
            '<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;min-height:44px;"><input type="checkbox" data-winput="wildcard"' + (ui.findWildcard ? ' checked' : '') + '> Jokertekens</label>' +
            '<button type="button" class="sim-btn" data-wact="find-next">Zoeken</button>' +
            '<button type="button" class="sim-btn sim-btn--primary" data-wact="find-replace">Alles vervangen</button>' +
            '<button type="button" class="sim-btn" data-wact="close-findbar" aria-label="Zoeken en vervangen sluiten" title="Sluiten (Esc)">✕</button>' +
          '</div>'
        : '';

      const navHeadings = state.blocks.filter(function (b) {
        return b.style === 'title' || b.style === 'heading1' || b.style === 'heading2';
      });
      const navPaneHtml = ui.showNavPane
        ? '<aside class="word-nav-pane" aria-label="Navigatievenster">' +
            '<div class="word-nav-pane__title">Navigatie (Koppen)</div>' +
            (navHeadings.length > 0
              ? navHeadings.map(function (h) {
                  return '<button type="button" class="word-nav-item" data-wnav="' + escapeHtml(h.id) + '">' + (h.style === 'heading2' ? '↳ ' : '') + escapeHtml(h.text) + '</button>';
                }).join('')
              : '<span style="font-size:12px;color:var(--roc-slate);">Pas Kop 1 of Kop 2 toe om structuur te zien.</span>') +
          '</aside>'
        : '';

      const pageClasses = [
        'word-page',
        'word-page--font-' + ui.fontFamily,
        'word-page--leading-' + ui.lineSpacing,
        'word-page--styleset-' + state.styleSet,
        state.columns === 2 ? 'word-page--columns-2' : '',
        state.margins === 'narrow' ? 'word-page--margins-narrow' : '',
        state.orientation === 'landscape' ? 'word-page--landscape' : '',
        ui.showGridlines ? 'word-page--gridlines' : '',
        ui.viewMode === 'read' ? 'word-page--readmode' : '',
        ui.viewMode === 'web' ? 'word-page--webmode' : '',
        ui.zoom !== 100 ? 'word-page--zoom-' + ui.zoom : '',
      ].filter(Boolean).join(' ');
      const pageFontStyle = ' style="font-size:' + Math.round((ui.fontSize / 11) * ui.zoom) + '%;"';
      const pageClassesV4 = pageClasses + ' word-page--v4' + (ui.viewMode === 'print' ? ' word-page--print' : '');

      // Realistische liniaal (cm) met grijze marges
      const isLandscape = state.orientation === 'landscape';
      const isNarrow = state.margins === 'narrow';
      const pageCm = isLandscape ? 29.7 : 21;
      const marginCm = isNarrow ? 1.27 : 2.54;
      const textCm = Math.round((pageCm - 2 * marginCm) * 100) / 100;
      const marginPct = Math.round((marginCm / pageCm) * 10000) / 100;
      let rulerNums = '';
      for (let cm = 1; cm < textCm; cm += 1) {
        rulerNums += '<span class="word-ruler__num" aria-hidden="true" style="left:' + (Math.round((cm / textCm) * 10000) / 100) + '%;">' + cm + '</span>';
      }
      const activeIndent = Math.max(0, Math.min(2, Number(sel && sel.indent) || 0));
      const indentPct = Math.round(((activeIndent * 1.25) / textCm) * 10000) / 100;
      const rulerHtml = ui.showRuler && ui.viewMode === 'print'
        ? '<div class="word-ruler' + (isLandscape ? ' word-ruler--landscape' : '') + '" role="region" aria-label="Horizontale liniaal">' +
            '<div class="word-ruler__track" style="--word-ruler-margin:' + marginPct + '%;--word-ruler-cm:' + (Math.round((100 / textCm) * 1000) / 1000) + '%;">' +
              '<div class="word-ruler__text">' +
                rulerNums +
                '<button type="button" class="word-ruler__indent word-ruler__indent--left word-ruler__indent-btn" data-wact="ruler-indent" data-indent-level="' + activeIndent + '" style="left:calc(' + indentPct + '% - 22px);" aria-label="Inspringing aanpassen op liniaal" title="Inspringing aanpassen op liniaal (' + (activeIndent * 1.25).toFixed(2).replace('.', ',') + ' cm)"></button>' +
                '<span class="word-ruler__indent word-ruler__indent--right" aria-hidden="true"></span>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '';

      const openSpellItem = ui.activeSpellKey
        ? activeSpellItems.find(function (it) { return it.key === ui.activeSpellKey; }) || null
        : null;
      const spellingBarHtml = activeSpellItems.length > 0
        ? '<div class="word-spelling-bar" role="region" aria-label="Spellingcontrole opmerkingen">' +
            '<div class="word-spelling-bar__row">' +
              '<span class="word-spelling-bar__lbl">' + ico('spelling') + ' <strong>Spelling (' + activeSpellItems.length + '):</strong></span>' +
              activeSpellItems.map(function (sp) {
                const isExp = Boolean(openSpellItem && openSpellItem.key === sp.key);
                return (
                  '<button type="button" class="word-spell-chip' + (isExp ? ' is-open' : '') + '" data-wspell-open="' + escapeHtml(sp.key) + '" aria-expanded="' + isExp + '" title="Klik of rechtermuisknop voor spellingssuggestie">' +
                    '<span class="word-spell-chip__wavy">' + escapeHtml(sp.wrong) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            (openSpellItem
              ? '<div class="word-spell-card" role="dialog" aria-label="Spellingssuggestie">' +
                  '<div class="word-spell-card__head">' +
                    '<span>Spelfout gedetecteerd: <strong class="word-spell-chip__wavy">' + escapeHtml(openSpellItem.wrong) + '</strong></span>' +
                    '<button type="button" class="sim-btn" data-wact="spell-close" aria-label="Spellingssuggestie sluiten">✕</button>' +
                  '</div>' +
                  '<div class="word-spell-card__actions">' +
                    '<button type="button" class="sim-btn sim-btn--primary" data-wact="spell-fix" data-val="' + escapeHtml(openSpellItem.key) + '">Wijzigen in "' + escapeHtml(openSpellItem.correct) + '"</button>' +
                    '<button type="button" class="sim-btn" data-wact="spell-ignore" data-val="' + escapeHtml(openSpellItem.key) + '">Negeren</button>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>'
        : '';

      const miniToolbarHtml =
        '<div class="word-mini-toolbar" data-role="word-mini-toolbar" role="toolbar" aria-label="Snelle opmaak (Mini-werkbalk)" style="display:none;">' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="toggle" data-prop="bold" aria-pressed="' + Boolean(sel && sel.bold) + '" aria-label="Vet" title="Vet (Ctrl+B)"><strong>V</strong></button>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="toggle" data-prop="italic" aria-pressed="' + Boolean(sel && sel.italic) + '" aria-label="Cursief" title="Cursief (Ctrl+I)"><em>C</em></button>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="toggle" data-prop="underline" aria-pressed="' + Boolean(sel && sel.underline) + '" aria-label="Onderstrepen" title="Onderstrepen (Ctrl+U)"><u>O</u></button>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="toggle" data-prop="highlight" aria-pressed="' + Boolean(sel && sel.highlight) + '" aria-label="Markeren" title="Markeren">' + ico('marker') + '</button>' +
          '<span class="word-mini-sep" aria-hidden="true"></span>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="style" data-val="heading1" aria-pressed="' + Boolean(sel && sel.style === 'heading1') + '" aria-label="Kop 1" title="Kop 1">Kop 1</button>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="style" data-val="heading2" aria-pressed="' + Boolean(sel && sel.style === 'heading2') + '" aria-label="Kop 2" title="Kop 2">Kop 2</button>' +
          '<span class="word-mini-sep" aria-hidden="true"></span>' +
          '<button type="button" class="sim-btn word-mini-btn" data-wact="add-comment" data-wmini="true" aria-label="Opmerking" title="Opmerking toevoegen">' + ico('comment') + '<span>Opmerking</span></button>' +
        '</div>';

      const shareDialogHtml = ui.shareOpen
        ? '<div class="office-inline-dialog word-share" role="dialog" aria-modal="true" aria-label="Document delen">' +
            '<div class="office-inline-dialog__head">' +
              '<strong>' + ico('share') + ' ‘' + escapeHtml(state.protection.savedFileName) + '’ delen</strong>' +
              '<button type="button" class="sim-btn" data-wshare-act="close" aria-label="Delen sluiten" title="Sluiten">✕</button>' +
            '</div>' +
            '<div class="office-inline-dialog__row">' +
              '<input type="text" class="sim-input word-share__input" data-wshare-input="true" placeholder="Voeg een naam, groep of e-mailadres toe" aria-label="Naam, groep of e-mailadres">' +
              '<select class="sim-select" data-wshare-perm="true" aria-label="Machtiging">' +
                '<option value="edit">Kan bewerken</option><option value="view">Kan weergeven</option>' +
              '</select>' +
            '</div>' +
            '<p class="word-share__info">' + ico('lock') + ' <span>Alleen personen in <strong>ROC van Amsterdam</strong> met de koppeling kunnen dit document openen.</span></p>' +
            '<div class="office-inline-dialog__row">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-wshare-act="send">Verzenden</button>' +
              '<button type="button" class="sim-btn" data-wshare-act="copy">' + (ui.shareCopied ? '✓ Koppeling gekopieerd' : ico('copy') + '<span>Koppeling kopiëren</span>') + '</button>' +
            '</div>' +
          '</div>'
        : '';

      const undoDisabled = history.undo.length === 0 && snapState() === lastSnap;
      const redoDisabled = history.redo.length === 0;
      const qatHtml =
        '<span class="sim-qat" role="toolbar" aria-label="Werkbalk Snelle toegang">' +
          '<button type="button" class="sim-qat__btn" data-wqat="save" title="Opslaan (Ctrl+S)" aria-label="Opslaan (Ctrl+S)">' + ico('save') + '</button>' +
          '<button type="button" class="sim-qat__btn" data-wqat="undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken (Ctrl+Z)"' + (undoDisabled ? ' disabled' : '') + '>' + ico('undo') + '</button>' +
          '<button type="button" class="sim-qat__btn" data-wqat="redo" title="Opnieuw (Ctrl+Y)" aria-label="Opnieuw (Ctrl+Y)"' + (redoDisabled ? ' disabled' : '') + '>' + ico('redo') + '</button>' +
        '</span>';

      const zoomPct = ui.zoom;
      const viewBtn = function (id, label, icon) {
        return '<button type="button" class="sim-viewbtn" data-wview="' + id + '" aria-pressed="' + (ui.viewMode === id) + '" title="' + label + '" aria-label="' + label + '">' + ico(icon) + '</button>';
      };

      containerEl.innerHTML =
        '<div class="sim-app" data-word-root="true" tabindex="-1" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar">' +
            '<div class="sim-titlebar__left">' +
              '<span class="sim-autosave-pill" title="Automatisch opslaan in OneDrive"><span class="sim-autosave-dot" aria-hidden="true"></span>Automatisch opslaan: Aan</span>' +
              qatHtml +
              '<span class="sim-titlebar__title" data-word-title="true">' + escapeHtml(state.protection.savedFileName) + ' — ' + DISPLAY_NAME + '</span>' +
              '<span class="sim-saved-flag" data-wsaved="true">' + (ui.justSaved ? '• Opgeslagen in OneDrive' : '• Opgeslagen') + '</span>' +
            '</div>' +
            '<div class="sim-titlebar__meta">' +
              '<button type="button" class="sim-titlebar__search word-search" data-wsearch="true" title="Zoeken (Ctrl+F)" aria-label="Zoeken in document (Ctrl+F)">' + ico('search') + '<span>Zoeken</span></button>' +
              (state.protection.restrictEditing ? '<span class="sim-badge sim-badge--warn">Beveiligd</span>' : '') +
              '<span class="sim-profile-badge" aria-hidden="true">MBO</span>' +
            '</div>' +
          '</div>' +
          '<div class="sim-ribbon-bar">' +
            '<div class="sim-ribbon-tabs" role="tablist" aria-label="Word-lint">' + tabsHtml +
              '<div class="sim-tabbar-actions">' +
                '<button type="button" class="sim-comments-btn" data-wcomments="true" aria-pressed="' + commentsVisible + '" title="Opmerkingen" aria-label="Opmerkingen">' + ico('comment') + '<span>Opmerkingen</span></button>' +
                '<button type="button" class="sim-share-btn" data-wshare="true" aria-expanded="' + ui.shareOpen + '" title="Delen" aria-label="Delen">' + ico('share') + '<span>Delen</span></button>' +
              '</div>' +
            '</div>' +
            topMenuPortalHtml +
          '</div>' +
          renderRibbonControls() +
          shareDialogHtml +
          saveDialogHtml +
          findBarHtml +
          '<div class="word-workspace word-workspace--v4' + (ui.viewMode !== 'print' ? ' word-workspace--' + ui.viewMode : '') + '">' +
            '<div class="word-stage-row' + (ui.showNavPane ? ' word-stage-row--with-nav' : '') + '">' +
              navPaneHtml +
              '<div class="word-canvas' + (zoomPct > 100 ? ' word-canvas--zoomed-in' : '') + '" data-word-canvas="true" style="--word-zoom:' + (zoomPct / 100) + ';">' +
              rulerHtml +
              spellingBarHtml +
              miniToolbarHtml +
              '<div class="' + pageClassesV4 + '" data-word-page="true"' + pageFontStyle + '>' +
                ((state.headerText || ui.editingHeader)
                  ? '<div class="word-hf-bar"><span><strong>Koptekst:</strong></span><span class="word-hf-edit" contenteditable="true" role="textbox" aria-label="Koptekst direct op pagina bewerken" data-wedit-hf="header">' + escapeHtml(state.headerText) + '</span></div>'
                  : '<button type="button" class="word-hf-zone" data-wact="activate-header" aria-label="Koptekst direct bovenaan pagina toevoegen">Koptekst toevoegen (klik om bovenaan de pagina te typen)…</button>') +
                tocHtml +
                mergeFieldsHtml +
                blocksHtml +
                tablesHtml +
                imagesHtml +
                formFieldsHtml +
                (state.hasSectionBreak ? '<div class="word-hf-bar"><span>--- Sectie-einde (Volgende pagina) ---</span></div>' : '') +
                (hasDocPageBreak() && !inlineA4BreakRendered ? buildA4BreakHtml() : '') +
                ((state.footerText || state.pageNumbers || ui.editingFooter)
                  ? '<div class="word-hf-bar"><span><strong>Voettekst:</strong></span><span class="word-hf-edit" contenteditable="true" role="textbox" aria-label="Voettekst direct op pagina bewerken" data-wedit-hf="footer">' + escapeHtml(state.footerText || '') + '</span><span>' + (state.pageNumbers ? 'Pagina 1 van ' + estimatePages() : '') + '</span></div>'
                  : '<button type="button" class="word-hf-zone" data-wact="activate-footer" aria-label="Voettekst direct onderaan pagina toevoegen">Voettekst toevoegen (klik om onderaan de pagina te typen)…</button>') +
              '</div>' +
              '</div>' +
            '</div>' +
            (sideHtml ? '<div class="word-side-panels">' + sideHtml + '</div>' : '') +
          '</div>' +
          renderContextMenu() +
          '<div class="sim-statusbar word-statusbar">' +
            '<span class="word-statusbar__left">' +
              '<span data-word-stats="true">' + statsText() + '</span>' +
              '<span class="word-statusbar__lang" title="Taal voor controle">Nederlands (Nederland)</span>' +
              '<span class="word-statusbar__a11y" data-word-a11y="true">' + a11yStatus() + '</span>' +
              '<span class="word-statusbar__hint">' + (state.formatPainter ? 'Opmaak kopiëren ACTIEF — klik op doelalinea' : (state.protection.exportedPdf ? 'PDF geëxporteerd' : (state.trackChangesEnabled ? 'Wijzigingen bijhouden: Aan' : 'Rechtermuisknop voor opmaak'))) + '</span>' +
            '</span>' +
            '<span class="sim-statusbar__right">' +
              viewBtn('read', 'Leesmodus', 'read') +
              viewBtn('print', 'Afdrukweergave', 'print') +
              viewBtn('web', 'Webindeling', 'web') +
              '<span class="sim-zoom">' +
                '<button type="button" class="sim-zoom__btn" data-wzoom="-10" aria-label="Uitzoomen" title="Uitzoomen">−</button>' +
                '<input type="range" class="sim-zoom__range" data-wzoom-range="true" min="50" max="200" step="10" value="' + zoomPct + '" aria-label="Zoomen">' +
                '<button type="button" class="sim-zoom__btn" data-wzoom="10" aria-label="Inzoomen" title="Inzoomen">+</button>' +
                '<span class="sim-zoom__pct" data-wzoom-pct="true">' + zoomPct + '%</span>' +
              '</span>' +
            '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
      if (ui.focusCaret) {
        const targetCare = ui.focusCaret;
        ui.focusCaret = null;
        const editEl = containerEl.querySelector('[data-wedit="' + targetCare.blockId + '"]');
        if (editEl) {
          setCaretOffset(editEl, targetCare.offset);
        }
      } else if (ui.focusHf) {
        const whichHf = ui.focusHf;
        ui.focusHf = null;
        const hfEl = containerEl.querySelector('[data-wedit-hf="' + whichHf + '"]');
        if (hfEl) {
          setCaretOffset(hfEl, (hfEl.textContent || '').length);
        }
      } else if (ui.focusBackstage) {
        ui.focusBackstage = false;
        const bsInp = containerEl.querySelector('[data-winput="backstage-filename"]');
        if (bsInp) {
          bsInp.focus();
          bsInp.select();
        }
      } else if (ui.focusFind) {
        ui.focusFind = false;
        const findInp = containerEl.querySelector('[data-winput="find"]');
        if (findInp) findInp.focus();
      } else if (ui.focusComment) {
        ui.focusComment = false;
        const comInp = containerEl.querySelector('[data-winput="comment"]');
        if (comInp) comInp.focus();
      } else if (ui.focusQat) {
        const whichQat = ui.focusQat;
        ui.focusQat = null;
        const qBtn = containerEl.querySelector('[data-wqat="' + whichQat + '"]');
        if (qBtn && !qBtn.disabled) qBtn.focus();
        else {
          const rootEl = containerEl.querySelector('[data-word-root="true"]');
          if (rootEl) rootEl.focus();
        }
      } else if (ui.focusZoom) {
        ui.focusZoom = false;
        const zr = containerEl.querySelector('[data-wzoom-range]');
        if (zr) zr.focus();
      }
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-word-root="true"]');

      // Clamp any open ribbon dropdown menu inside rootApp on both right and left edges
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

      const dropBtns = containerEl.querySelectorAll('[data-wdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-wdrop');
          ui.contextMenu = null;
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const tabBtns = containerEl.querySelectorAll('[data-wtab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const tid = this.getAttribute('data-wtab');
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

      const jumpBtns = containerEl.querySelectorAll('[data-wtab-jump]');
      for (let i = 0; i < jumpBtns.length; i += 1) {
        jumpBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeTab = this.getAttribute('data-wtab-jump');
          if (this.getAttribute('data-wfocus-comment') === 'true') {
            ui.focusComment = true;
          }
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        });
      }

      const navBtns = containerEl.querySelectorAll('[data-wnav]');
      for (let i = 0; i < navBtns.length; i += 1) {
        navBtns[i].addEventListener('click', function () {
          const bid = this.getAttribute('data-wnav');
          state.selectedBlockId = bid;
          ui.focusCaret = { blockId: bid, offset: 0 };
          ui.openMenu = null;
          ui.contextMenu = null;
          render();
        });
      }

      // Clicking blank white space at bottom of A4 sheet focuses the last paragraph like real Word
      const pageEl = containerEl.querySelector('[data-word-page="true"]');
      if (pageEl) {
        pageEl.addEventListener('click', function (ev) {
          if (ev.target === pageEl && state.blocks.length > 0) {
            closePopupsInPlace();
            const last = state.blocks[state.blocks.length - 1];
            updateActiveBlockChrome(last.id);
            const lastEd = containerEl.querySelector('[data-wedit="' + last.id + '"]');
            if (lastEd) {
              setCaretOffset(lastEd, (lastEd.textContent || '').length);
            }
          }
        });
      }

      // Direct inline header/footer editing on the paper
      const hfEdits = containerEl.querySelectorAll('[data-wedit-hf]');
      for (let h = 0; h < hfEdits.length; h += 1) {
        hfEdits[h].addEventListener('click', function (ev) {
          ev.stopPropagation();
          closePopupsInPlace();
        });
        hfEdits[h].addEventListener('paste', function (ev) {
          ev.preventDefault();
          const txt = (ev.clipboardData && ev.clipboardData.getData('text/plain')) || '';
          const clean = txt.replace(/\r?\n/g, ' ');
          const cur = this.textContent || '';
          const sel = getSelectionOffsets(this);
          this.textContent = cur.slice(0, sel.start) + clean + cur.slice(sel.end);
          setCaretOffset(this, sel.start + clean.length);
          this.dispatchEvent(new Event('input', { bubbles: true }));
        });
        hfEdits[h].addEventListener('input', function () {
          const which = this.getAttribute('data-wedit-hf');
          const plain = (this.textContent || '').replace(/\r?\n/g, ' ');
          if (which === 'header') state.headerText = plain;
          else state.footerText = plain;
          const ribInp = containerEl.querySelector('[data-winput="' + which + '"]');
          if (ribInp) ribInp.value = plain;
          evaluateLive();
          updateQatInPlace();
        });
      }

      // Direct rich-text document paragraphs (click & type right on the Word page!)
      const editEls = containerEl.querySelectorAll('[data-wedit]');
      for (let i = 0; i < editEls.length; i += 1) {
        editEls[i].addEventListener('mousedown', function (ev) {
          const bid = this.getAttribute('data-wedit');
          if (state.formatPainter) {
            ev.preventDefault();
            const target = findBlock(state, bid);
            if (target) {
              applyFormatPainter(target, state.formatPainter);
              state.selectedBlockId = bid;
              state.formatPainter = null;
              state.formatPainterUsed = true;
              sync('Opmaak met Opmaak kopiëren overgenomen op de geselecteerde alinea.');
            }
            return;
          }
          closePopupsInPlace();
          updateActiveBlockChrome(bid);
        });
        editEls[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
        });
        editEls[i].addEventListener('focus', function () {
          const bid = this.getAttribute('data-wedit');
          updateActiveBlockChrome(bid);
          ui.lastEditorCaret = { blockId: bid, offset: getCaretOffset(this) };
        });
        editEls[i].addEventListener('keyup', function () {
          const bid = this.getAttribute('data-wedit');
          ui.lastEditorCaret = { blockId: bid, offset: getCaretOffset(this) };
        });
        editEls[i].addEventListener('mouseup', function () {
          const bid = this.getAttribute('data-wedit');
          ui.lastEditorCaret = { blockId: bid, offset: getCaretOffset(this) };
        });
        editEls[i].addEventListener('input', function () {
          const bid = this.getAttribute('data-wedit');
          const b = findBlock(state, bid);
          if (!b) return;
          b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
          if (state.trackChangesEnabled) {
            b.trackedEdit = true;
            const blkNode = containerEl.querySelector('.word-block[data-block-id="' + bid + '"]');
            if (blkNode) blkNode.classList.add('word-block--tracked-edit');
          }
          ui.lastEditorCaret = { blockId: bid, offset: getCaretOffset(this) };
          evaluateLive();
          updateQatInPlace();
        });
        editEls[i].addEventListener('paste', function (ev) {
          ev.preventDefault();
          const txt = (ev.clipboardData && ev.clipboardData.getData('text/plain')) || '';
          const clean = txt.replace(/\r?\n/g, ' ');
          const cur = this.textContent || '';
          const sel = getSelectionOffsets(this);
          const nextText = cur.slice(0, sel.start) + clean + cur.slice(sel.end);
          this.textContent = nextText;
          const nextCaret = sel.start + clean.length;
          setCaretOffset(this, nextCaret);
          const bid = this.getAttribute('data-wedit');
          ui.lastEditorCaret = { blockId: bid, offset: nextCaret };
          const b = findBlock(state, bid);
          if (b) {
            b.text = nextText;
            if (state.trackChangesEnabled) {
              b.trackedEdit = true;
              const blkNode = containerEl.querySelector('.word-block[data-block-id="' + bid + '"]');
              if (blkNode) blkNode.classList.add('word-block--tracked-edit');
            }
            evaluateLive();
            updateQatInPlace();
          }
        });
        editEls[i].addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const bid = this.getAttribute('data-wedit');
          state.selectedBlockId = bid;
          ui.openMenu = null;
          const rect = rootApp ? rootApp.getBoundingClientRect() : containerEl.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 250)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 290)));
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), blockId: bid };
          render();
        });
        editEls[i].addEventListener('keydown', function (ev) {
          const bid = this.getAttribute('data-wedit');
          const bIdx = state.blocks.findIndex(function (x) { return x.id === bid; });
          const b = bIdx !== -1 ? state.blocks[bIdx] : null;
          if (!b) return;
          const mod = ev.ctrlKey || ev.metaKey;
          const k = ev.key.toLowerCase();

          if (mod && (k === 'b' || k === 'i' || k === 'u')) {
            ev.preventDefault();
            ev.stopPropagation();
            const pos = getCaretOffset(this);
            b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
            const expectedHeading = (k === 'b' && !b.bold) ? getDirectFormattingHeadingTip(b) : '';
            if (k === 'b') b.bold = !b.bold;
            if (k === 'i') b.italic = !b.italic;
            if (k === 'u') b.underline = !b.underline;
            if (state.trackChangesEnabled) b.trackedEdit = true;
            ui.focusCaret = { blockId: bid, offset: pos };
            const kbdMsg = expectedHeading
              ? 'Tip (directe opmaak vs. Kopstijlen): losse vetdruk maakt deze alinea nog geen echte "' + formatWordLabel('style', expectedHeading) + '". Kies de kopstijl "' + formatWordLabel('style', expectedHeading) + '" bij Start → Stijlen — nodig voor het Navigatievenster, een automatische Inhoudsopgave en schermlezers.'
              : 'Tekenopmaak bijgewerkt met sneltoets.';
            sync(kbdMsg);
            return;
          }

          if (ev.key === 'Tab' && !mod && !ev.altKey && b.list !== 'none') {
            const curLvl = Math.max(0, Math.min(2, Number(b.level) || 0));
            const nextLvl = ev.shiftKey ? curLvl - 1 : curLvl + 1;
            if (nextLvl >= 0 && nextLvl <= 2) {
              ev.preventDefault();
              const pos = getCaretOffset(this);
              b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
              b.level = nextLvl;
              ui.focusCaret = { blockId: bid, offset: pos };
              sync(ev.shiftKey ? 'Lijstniveau verlaagd (Shift+Tab).' : 'Lijstniveau verhoogd (Tab).');
            }
            return;
          }

          if (ev.key === 'Enter' && mod && !ev.shiftKey && !ev.altKey) {
            ev.preventDefault();
            b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
            state.hasPageBreak = true;
            if (state.layout) state.layout.hasPageBreak = true;
            state.pageBreakAfterBlockId = bid;
            ui.focusCaret = { blockId: bid, offset: getCaretOffset(this) };
            sync('Pagina-einde ingevoegd (Ctrl+Enter).');
            return;
          }

          if (ev.key === 'Enter') {
            ev.preventDefault();
            const plain = (this.textContent || '').replace(/\r?\n/g, ' ');
            const pos = getCaretOffset(this);
            if (b.list !== 'none' && plain.trim() === '') {
              if ((Number(b.level) || 0) > 0) {
                b.level = (Number(b.level) || 0) - 1;
                ui.focusCaret = { blockId: bid, offset: 0 };
                sync('Lijstniveau verlaagd.');
                return;
              }
              b.list = 'none';
              b.level = 0;
              ui.focusCaret = { blockId: bid, offset: 0 };
              sync('Lijst beëindigd.');
              return;
            }
            const beforeText = plain.slice(0, pos);
            const afterText = plain.slice(pos);
            b.text = beforeText;
            if (state.trackChangesEnabled) b.trackedEdit = true;
            const newId = 'b' + (state.blocks.length + 1) + '_' + Date.now().toString(36).slice(-3);
            const newBlock = {
              id: newId,
              text: afterText,
              style: 'normal',
              bold: false,
              italic: false,
              underline: false,
              strike: false,
              highlight: false,
              trackedEdit: Boolean(state.trackChangesEnabled),
              align: b.align,
              list: b.list !== 'none' ? b.list : 'none',
              level: b.list !== 'none' ? (Number(b.level) || 0) : 0,
              indent: Math.max(0, Math.min(2, Number(b.indent) || 0)),
            };
            state.blocks.splice(bIdx + 1, 0, newBlock);
            state.selectedBlockId = newId;
            ui.focusCaret = { blockId: newId, offset: 0 };
            sync();
            return;
          }

          if (ev.key === 'Backspace') {
            const pos = getCaretOffset(this);
            const selObj = window.getSelection ? window.getSelection() : null;
            const isCollapsed = !selObj || selObj.isCollapsed;
            if (pos === 0 && isCollapsed) {
              if (b.list !== 'none' && (Number(b.level) || 0) > 0) {
                ev.preventDefault();
                b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
                b.level = (Number(b.level) || 0) - 1;
                ui.focusCaret = { blockId: bid, offset: 0 };
                sync();
                return;
              }
              if (b.list !== 'none') {
                ev.preventDefault();
                b.text = (this.textContent || '').replace(/\r?\n/g, ' ');
                b.list = 'none';
                b.level = 0;
                ui.focusCaret = { blockId: bid, offset: 0 };
                sync();
                return;
              }
              if (bIdx > 0 && !isProtectedBlockId(bid)) {
                ev.preventDefault();
                const prev = state.blocks[bIdx - 1];
                const joinPos = prev.text.length;
                const curPlain = (this.textContent || '').replace(/\r?\n/g, ' ');
                prev.text = prev.text + curPlain;
                state.blocks.splice(bIdx, 1);
                state.selectedBlockId = prev.id;
                ui.focusCaret = { blockId: prev.id, offset: joinPos };
                sync();
              }
            }
            return;
          }

          if (ev.key === 'ArrowUp' && bIdx > 0 && getCaretOffset(this) === 0) {
            ev.preventDefault();
            const prev = state.blocks[bIdx - 1];
            updateActiveBlockChrome(prev.id);
            const prevEl = containerEl.querySelector('[data-wedit="' + prev.id + '"]');
            if (prevEl) setCaretOffset(prevEl, (prevEl.textContent || '').length);
          } else if (ev.key === 'ArrowDown' && bIdx < state.blocks.length - 1) {
            const plainLen = (this.textContent || '').length;
            if (getCaretOffset(this) >= plainLen) {
              ev.preventDefault();
              const next = state.blocks[bIdx + 1];
              updateActiveBlockChrome(next.id);
              const nextEl = containerEl.querySelector('[data-wedit="' + next.id + '"]');
              if (nextEl) setCaretOffset(nextEl, 0);
            }
          }
        });
        editEls[i].addEventListener('keyup', function (ev) {
          if (ev.key === 'Escape') {
            hideMiniToolbarInPlace();
            return;
          }
          updateMiniToolbarInPlace();
        });
        editEls[i].addEventListener('mouseup', function () {
          setTimeout(function () {
            if (!destroyed) updateMiniToolbarInPlace();
          }, 0);
        });
      }

      const wordPageEl = containerEl.querySelector('[data-word-page="true"]');
      if (wordPageEl) {
        wordPageEl.addEventListener('mouseup', function () {
          setTimeout(function () {
            if (!destroyed) updateMiniToolbarInPlace();
          }, 0);
        });
        wordPageEl.addEventListener('keyup', function (ev) {
          if (ev.key === 'Escape') {
            hideMiniToolbarInPlace();
            return;
          }
          updateMiniToolbarInPlace();
        });
      }

      const miniBarEl = containerEl.querySelector('[data-role="word-mini-toolbar"]');
      if (miniBarEl) {
        miniBarEl.addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
        });
      }

      const spellChipBtns = containerEl.querySelectorAll('[data-wspell-open]');
      for (let i = 0; i < spellChipBtns.length; i += 1) {
        const handleOpenSpell = function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const key = this.getAttribute('data-wspell-open');
          if (!key) return;
          const items = getActiveSpellingItems();
          const item = items.find(function (it) { return it.key === key; });
          if (item && item.blockId) {
            state.selectedBlockId = item.blockId;
          }
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeSpellKey = (ev.type === 'click' && ui.activeSpellKey === key) ? null : key;
          render();
        };
        spellChipBtns[i].addEventListener('click', handleOpenSpell);
        spellChipBtns[i].addEventListener('contextmenu', handleOpenSpell);
      }

      // Clicking outer padding of .word-block focuses its editable text cleanly
      const blockEls = containerEl.querySelectorAll('.word-block[data-block-id]');
      for (let i = 0; i < blockEls.length; i += 1) {
        blockEls[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const bid = this.getAttribute('data-block-id');
          if (state.formatPainter) {
            const target = findBlock(state, bid);
            if (target) {
              applyFormatPainter(target, state.formatPainter);
              state.selectedBlockId = bid;
              state.formatPainter = null;
              state.formatPainterUsed = true;
              sync('Opmaak met Opmaak kopiëren overgenomen op de geselecteerde alinea.');
              return;
            }
          }
          closePopupsInPlace();
          updateActiveBlockChrome(bid);
          const ed = this.querySelector('[data-wedit]');
          if (ed && ev.target !== ed) {
            setCaretOffset(ed, (ed.textContent || '').length);
          }
        });
      }

      // Context menu actions
      const ctxBtns = containerEl.querySelectorAll('[data-wctx]');
      for (let i = 0; i < ctxBtns.length; i += 1) {
        ctxBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-wctx');
          const val = this.getAttribute('data-val');
          const prop = this.getAttribute('data-prop');
          if (ui.contextMenu && ui.contextMenu.blockId) {
            state.selectedBlockId = ui.contextMenu.blockId;
          }
          ui.contextMenu = null;
          if (act === 'spell-fix') {
            applySpellingFix(val);
          } else if (act === 'spell-ignore') {
            ignoreSpellingItem(val);
          } else if (act === 'style') {
            applyBlockChange(function (b) { b.style = val; }, 'Stijl aangepast naar ' + formatWordLabel('style', val) + ' via contextmenu.');
          } else if (act === 'toggle') {
            applyBlockChange(function (b) { b[prop] = !b[prop]; }, 'Tekenopmaak bijgewerkt via contextmenu.');
          } else if (act === 'list') {
            applyBlockChange(function (b) { b.list = b.list === val ? 'none' : val; }, 'Lijstopmaak bijgewerkt via contextmenu.');
          } else if (act === 'painter') {
            const cur = findBlock(state, state.selectedBlockId);
            state.formatPainter = captureFormatPainter(cur);
            sync('Opmaak gekopieerd: klik nu op een doelalinea om toe te passen.');
          } else if (act === 'insert-after') {
            const idx = state.blocks.findIndex(function (x) { return x.id === state.selectedBlockId; });
            const newId = 'b' + (state.blocks.length + 1) + '_' + Date.now().toString(36).slice(-3);
            const insAt = idx !== -1 ? idx + 1 : state.blocks.length;
            state.blocks.splice(insAt, 0, { id: newId, text: '', style: 'normal', bold: false, italic: false, underline: false, strike: false, highlight: false, align: 'left', list: 'none', level: 0, indent: 0, trackedEdit: state.trackChangesEnabled });
            state.selectedBlockId = newId;
            ui.focusCaret = { blockId: newId, offset: 0 };
            sync('Nieuwe alinea ingevoegd.');
          }
        });
      }

      // Close context menu / dropdown on background click & handle Word keyboard shortcuts
      if (rootApp) {
        rootApp.addEventListener('click', function () {
          hideMiniToolbarInPlace();
          if (ui.contextMenu || ui.openMenu || ui.activeSpellKey) {
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.activeSpellKey = null;
            render();
          }
        });
        rootApp.addEventListener('focusout', function () {
          if (isRendering || destroyed) return;
          if (commitHistory()) updateQatInPlace();
        });
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            if (ui.miniToolbarOpen) {
              hideMiniToolbarInPlace();
            }
            if (ui.contextMenu || ui.openMenu || ui.saveDialogOpen || ui.shareOpen || ui.findBarOpen || ui.activeSpellKey) {
              ev.preventDefault();
              ui.contextMenu = null;
              ui.openMenu = null;
              ui.saveDialogOpen = false;
              ui.shareOpen = false;
              ui.findBarOpen = false;
              ui.activeSpellKey = null;
              render();
            }
            return;
          }
          const mod = ev.ctrlKey || ev.metaKey;
          const k = (ev.key || '').toLowerCase();
          if (mod && !ev.altKey && !ev.shiftKey && k === 's') {
            ev.preventDefault();
            saveDocument();
            return;
          }
          if (mod && !ev.altKey && !ev.shiftKey && k === 'f') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.findBarOpen = true;
            ui.focusFind = true;
            render();
            return;
          }
          if (ev.key === 'F12' && !mod) {
            ev.preventDefault();
            ui.openMenu = null;
            ui.saveDialogOpen = true;
            ui.focusBackstage = true;
            render();
            return;
          }
          if (ev.key === 'F7' && !mod && !ev.altKey) {
            ev.preventDefault();
            ui.openMenu = null;
            ui.contextMenu = null;
            runSpellCheck();
            return;
          }
          const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
          const inEditor = Boolean(ev.target && ev.target.closest && ev.target.closest('[data-wedit]'));
          if (mod && !ev.altKey && !ev.shiftKey && (ev.key === ']' || ev.key === '[')) {
            ev.preventDefault();
            stepFontSize(ev.key === ']' ? 1 : -1);
            return;
          }
          if (mod && !ev.altKey && k === 'z' && !ev.shiftKey) {
            ev.preventDefault();
            runHistory('undo', inEditor);
            return;
          }
          if (mod && !ev.altKey && ((k === 'y' && !ev.shiftKey) || (k === 'z' && ev.shiftKey))) {
            ev.preventDefault();
            runHistory('redo', inEditor);
            return;
          }
          if (mod && ev.shiftKey && !ev.altKey && k === 'e') {
            ev.preventDefault();
            state.trackChangesEnabled = !state.trackChangesEnabled;
            sync(state.trackChangesEnabled ? 'Wijzigingen bijhouden staat aan (Ctrl+Shift+E).' : 'Wijzigingen bijhouden staat uit (Ctrl+Shift+E).');
            return;
          }
          const alignMap = { e: 'center', l: 'left', r: 'right', j: 'justify' };
          if (mod && !ev.shiftKey && !ev.altKey && alignMap[k]) {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            if (inEditor) {
              const edEl = ev.target.closest('[data-wedit]');
              ui.focusCaret = { blockId: edEl.getAttribute('data-wedit'), offset: getCaretOffset(edEl) };
            }
            const alignVal = alignMap[k];
            applyBlockChange(function (b) { b.align = alignVal; }, 'Uitlijning bijgewerkt met sneltoets Ctrl+' + k.toUpperCase() + '.');
            return;
          }
          if (mod && k === 'b') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            applyBlockChange(function (b) { b.bold = !b.bold; }, 'Sneltoets Ctrl+B: Vet bijgewerkt.');
          } else if (mod && k === 'i') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            applyBlockChange(function (b) { b.italic = !b.italic; }, 'Sneltoets Ctrl+I: Cursief bijgewerkt.');
          } else if (mod && k === 'u') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            applyBlockChange(function (b) { b.underline = !b.underline; }, 'Sneltoets Ctrl+U: Onderstrepen bijgewerkt.');
          } else if (mod && k === 'h') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            state.activeTab = 'start';
            ui.findBarOpen = true;
            ui.focusFind = true;
            render();
          }
        });
      }

      // ---- Echtheid: werkbalk Snelle toegang, Zoeken, Opmerkingen, Delen, weergaven en zoom ----
      const qatBtns = containerEl.querySelectorAll('[data-wqat]');
      for (let i = 0; i < qatBtns.length; i += 1) {
        qatBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const q = this.getAttribute('data-wqat');
          if (q === 'save') saveDocument();
          else runHistory(q === 'redo' ? 'redo' : 'undo', false);
        });
      }
      const searchBtn = containerEl.querySelector('[data-wsearch]');
      if (searchBtn) {
        searchBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.findBarOpen = true;
          ui.focusFind = true;
          render();
        });
      }
      const commentsBtn = containerEl.querySelector('[data-wcomments]');
      if (commentsBtn) {
        commentsBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const visibleNow = ui.commentsPane !== null ? ui.commentsPane : state.comments.length > 0;
          ui.commentsPane = !visibleNow;
          ui.openMenu = null;
          ui.contextMenu = null;
          render();
        });
      }
      const shareBtn = containerEl.querySelector('[data-wshare]');
      if (shareBtn) {
        shareBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.shareOpen = !ui.shareOpen;
          ui.shareCopied = false;
          ui.openMenu = null;
          ui.contextMenu = null;
          render();
          const shareInp = containerEl.querySelector('[data-wshare-input]');
          if (shareInp) shareInp.focus();
        });
      }
      const shareActs = containerEl.querySelectorAll('[data-wshare-act]');
      for (let i = 0; i < shareActs.length; i += 1) {
        shareActs[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const sa = this.getAttribute('data-wshare-act');
          if (sa === 'close') {
            ui.shareOpen = false;
            render();
          } else if (sa === 'copy') {
            ui.shareCopied = true;
            render();
            const copyBtn = containerEl.querySelector('[data-wshare-act="copy"]');
            if (copyBtn) copyBtn.focus();
            if (api && typeof api.showFeedback === 'function') api.showFeedback('Koppeling gekopieerd: personen in je organisatie met de koppeling kunnen het document openen.', 'info');
          } else if (sa === 'send') {
            const inp = containerEl.querySelector('[data-wshare-input]');
            const hasName = Boolean(inp && String(inp.value || '').trim());
            if (!hasName) {
              if (api && typeof api.showFeedback === 'function') api.showFeedback('Voeg eerst een naam, groep of e-mailadres toe.', 'info');
              if (inp) inp.focus();
              return;
            }
            ui.shareOpen = false;
            render();
            if (api && typeof api.showFeedback === 'function') api.showFeedback('Uitnodiging verzonden. De ontvanger krijgt een e-mail met de koppeling.', 'info');
          }
        });
      }
      const viewBtns = containerEl.querySelectorAll('[data-wview]');
      for (let i = 0; i < viewBtns.length; i += 1) {
        viewBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.viewMode = this.getAttribute('data-wview') || 'print';
          ui.openMenu = null;
          sync('Weergave gewijzigd naar ' + (ui.viewMode === 'read' ? 'Leesmodus' : ui.viewMode === 'web' ? 'Webindeling' : 'Afdrukweergave') + '.');
        });
      }
      const zoomBtns = containerEl.querySelectorAll('[data-wzoom]');
      for (let i = 0; i < zoomBtns.length; i += 1) {
        zoomBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const delta = Number(this.getAttribute('data-wzoom')) || 0;
          ui.zoom = Math.max(50, Math.min(200, Math.round((ui.zoom + delta) / 10) * 10));
          render();
        });
      }
      const zoomRange = containerEl.querySelector('[data-wzoom-range]');
      if (zoomRange) {
        const applyZoomInPlace = function (z) {
          ui.zoom = Math.max(50, Math.min(200, z));
          const canvasEl = containerEl.querySelector('[data-word-canvas]');
          if (canvasEl) {
            canvasEl.style.setProperty('--word-zoom', String(ui.zoom / 100));
            canvasEl.classList.toggle('word-canvas--zoomed-in', ui.zoom > 100);
          }
          const pageEl = containerEl.querySelector('[data-word-page]');
          if (pageEl) pageEl.style.fontSize = Math.round((ui.fontSize / 11) * ui.zoom) + '%';
          const pctEl = containerEl.querySelector('[data-wzoom-pct]');
          if (pctEl) pctEl.textContent = ui.zoom + '%';
        };
        zoomRange.addEventListener('input', function () {
          applyZoomInPlace(Number(this.value) || 100);
        });
        zoomRange.addEventListener('change', function () {
          applyZoomInPlace(Number(this.value) || 100);
          ui.focusZoom = true;
          render();
        });
      }

      const styleSel = containerEl.querySelector('[data-winput="styleset"]');
      if (styleSel) {
        styleSel.addEventListener('change', function () {
          state.styleSet = this.value;
          sync('Documentstijlset ingesteld op ' + formatWordLabel('styleSet', state.styleSet) + '.');
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-wact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          const act = this.getAttribute('data-wact');
          const val = this.getAttribute('data-val');
          const prop = this.getAttribute('data-prop');
          const isMiniBtn = this.getAttribute('data-wmini') === 'true';
          ev.stopPropagation();
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.miniToolbarOpen = false;
          if (act === 'style') {
            applyBlockChange(function (b) { b.style = val; }, 'Stijl aangepast naar ' + formatWordLabel('style', val) + '.');
          } else if (act === 'ruler-indent') {
            applyBlockChange(function (b) {
              b.indent = ((Number(b.indent) || 0) + 1) % 3;
            }, 'Inspringing op de horizontale liniaal aangepast.');
          } else if (act === 'spell-fix') {
            applySpellingFix(val);
          } else if (act === 'spell-ignore') {
            ignoreSpellingItem(val);
          } else if (act === 'spell-close') {
            ui.activeSpellKey = null;
            render();
          } else if (act === 'styleset') {
            state.styleSet = val || 'standaard';
            sync('Documentstijlset ingesteld op ' + formatWordLabel('styleSet', state.styleSet) + '.');
          } else if (act === 'toggle-findbar') {
            ui.findBarOpen = !ui.findBarOpen;
            ui.focusFind = ui.findBarOpen;
            render();
          } else if (act === 'close-findbar') {
            ui.findBarOpen = false;
            render();
          } else if (act === 'find-next') {
            const findEl = containerEl.querySelector('[data-winput="find"]');
            const wcEl = containerEl.querySelector('[data-winput="wildcard"]');
            const findVal = findEl ? findEl.value : ui.findQuery;
            const useWc = Boolean(wcEl ? wcEl.checked : ui.findWildcard);
            ui.findQuery = findVal;
            ui.findWildcard = useWc;
            if (!String(findVal || '').trim()) {
              recordErr('Vul eerst een zoekterm in om te zoeken.');
              return;
            }
            const re = useWc
              ? wildcardToRegex(findVal, 'i')
              : new RegExp(findVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            const curIdx = state.blocks.findIndex(function (x) { return x.id === state.selectedBlockId; });
            let foundBlock = null;
            let matchPos = 0;
            for (let step = 1; step <= state.blocks.length; step += 1) {
              const cand = state.blocks[(Math.max(0, curIdx) + step) % state.blocks.length];
              const m = String(cand.text || '').match(re);
              if (m) {
                foundBlock = cand;
                matchPos = typeof m.index === 'number' ? m.index : 0;
                break;
              }
            }
            if (!foundBlock) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Geen overeenkomsten gevonden voor "' + findVal + '".', 'info');
              }
              return;
            }
            state.selectedBlockId = foundBlock.id;
            ui.focusCaret = { blockId: foundBlock.id, offset: matchPos };
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Overeenkomst gevonden in geselecteerde alinea.', 'info');
            }
          } else if (act === 'view-mode') {
            ui.viewMode = val || 'print';
            sync('Weergave gewijzigd naar ' + (ui.viewMode === 'read' ? 'Leesmodus' : ui.viewMode === 'web' ? 'Webindeling' : 'Afdrukweergave') + '.');
          } else if (act === 'toggle-ruler') {
            ui.showRuler = !ui.showRuler;
            sync(ui.showRuler ? 'Liniaal (cm) zichtbaar gemaakt.' : 'Liniaal verborgen.');
          } else if (act === 'toggle-gridlines') {
            ui.showGridlines = !ui.showGridlines;
            sync(ui.showGridlines ? 'Rasterlijnen weergegeven op het document.' : 'Rasterlijnen uitgeschakeld.');
          } else if (act === 'toggle-navpane') {
            ui.showNavPane = !ui.showNavPane;
            sync(ui.showNavPane ? 'Navigatievenster met koppen geopend.' : 'Navigatievenster gesloten.');
          } else if (act === 'zoom') {
            ui.zoom = Number(val) || 100;
            sync('Zoomniveau ingesteld op ' + ui.zoom + '%.');
          } else if (act === 'font-family') {
            ui.fontFamily = val || 'aptos';
            sync('Lettertype gewijzigd naar ' + (ui.fontFamily === 'times' ? 'Times New Roman' : ui.fontFamily.charAt(0).toUpperCase() + ui.fontFamily.slice(1)) + '.');
          } else if (act === 'font-size') {
            ui.fontSize = Number(val) || 11;
            const curB = findBlock(state, state.selectedBlockId) || state.blocks[0];
            const expectedHeading = getDirectFormattingHeadingTip(curB);
            if (expectedHeading) {
              const styleLbl = formatWordLabel('style', expectedHeading);
              sync('Tekengrootte ingesteld op ' + ui.fontSize + ' pt. Tip (directe opmaak vs. Kopstijlen): grotere tekst alleen maakt geen echte "' + styleLbl + '". Gebruik de stijl "' + styleLbl + '" onder Start → Stijlen zodat het Navigatievenster, een automatische Inhoudsopgave en schermlezers de structuur herkennen.', 'info');
            } else {
              sync('Tekengrootte ingesteld op ' + ui.fontSize + ' pt.');
            }
          } else if (act === 'text-color') {
            const curB = findBlock(state, state.selectedBlockId) || state.blocks[0];
            if (curB) {
              ui.blockColors[curB.id] = val || 'default';
            }
            sync('Tekstkleur bijgewerkt.');
          } else if (act === 'line-spacing') {
            ui.lineSpacing = val || '115';
            sync('Regelafstand ingesteld op ' + (ui.lineSpacing === '10' ? '1,0' : ui.lineSpacing === '15' ? '1,5' : ui.lineSpacing === '20' ? '2,0' : '1,15') + '.');
          } else if (act === 'toggle') {
            const curB = findBlock(state, state.selectedBlockId) || state.blocks[0];
            const expectedHeading = (prop === 'bold' && curB && !curB.bold) ? getDirectFormattingHeadingTip(curB) : '';
            const toggleMsg = expectedHeading
              ? 'Tip (directe opmaak vs. Kopstijlen): losse vetdruk maakt deze alinea nog geen echte "' + formatWordLabel('style', expectedHeading) + '". Kies de kopstijl "' + formatWordLabel('style', expectedHeading) + '" bij Start → Stijlen — nodig voor het Navigatievenster, een automatische Inhoudsopgave en schermlezers.'
              : 'Tekenopmaak bijgewerkt.';
            applyBlockChange(function (b) { b[prop] = !b[prop]; }, toggleMsg);
          } else if (act === 'align') {
            applyBlockChange(function (b) { b.align = val; }, 'Uitlijning aangepast.');
          } else if (act === 'list') {
            applyBlockChange(function (b) { b.list = b.list === val ? 'none' : val; }, 'Lijstopmaak bijgewerkt.');
          } else if (act === 'indent') {
            const delta = Number(val) || 0;
            applyBlockChange(function (b) {
              const curLvl = Number(b.level) || 0;
              b.level = Math.max(0, Math.min(2, curLvl + delta));
            }, delta > 0 ? 'Inspringing vergroot.' : 'Inspringing verkleind.');
          } else if (act === 'font-step') {
            stepFontSize(Number(val) || 0);
          } else if (act === 'clear-format') {
            applyBlockChange(function (b) {
              b.style = 'normal';
              b.bold = false;
              b.italic = false;
              b.underline = false;
              b.strike = false;
              b.highlight = false;
              b.align = 'left';
              b.list = 'none';
              b.level = 0;
              b.indent = 0;
              delete ui.blockColors[b.id];
            }, 'Alle directe opmaak van geselecteerde alinea gewist.');
          } else if (act === 'copy' || act === 'cut') {
            const cur = findBlock(state, state.selectedBlockId);
            if (cur) {
              ui.clipboard = cloneDeep(cur);
              if (act === 'cut') {
                if (state.blocks.length > 1 && !isProtectedBlockId(cur.id)) {
                  const cutIdx = state.blocks.findIndex(function (x) { return x.id === cur.id; });
                  state.blocks.splice(cutIdx, 1);
                  state.selectedBlockId = state.blocks[Math.max(0, cutIdx - 1)].id;
                  sync('Alinea geknipt naar het klembord.');
                } else {
                  cur.text = '';
                  sync('Tekst geknipt naar het klembord.');
                }
              } else {
                sync('Geselecteerde alinea gekopieerd naar het klembord.');
              }
            }
          } else if (act === 'paste') {
            if (!ui.clipboard) {
              sync('Het klembord is nog leeg — kopieer of knip eerst een alinea.', 'info');
            } else {
              const curIdx = state.blocks.findIndex(function (x) { return x.id === state.selectedBlockId; });
              const pasted = cloneDeep(ui.clipboard);
              pasted.id = 'b' + (state.blocks.length + 1) + '_' + Date.now().toString(36).slice(-3);
              state.blocks.splice(curIdx + 1, 0, pasted);
              state.selectedBlockId = pasted.id;
              sync('Inhoud van klembord geplakt als nieuwe alinea.');
            }
          } else if (act === 'painter') {
            const cur = findBlock(state, state.selectedBlockId);
            state.formatPainter = state.formatPainter ? null : captureFormatPainter(cur);
            sync(state.formatPainter ? 'Opmaak gekopieerd: klik nu op een doelalinea om toe te passen.' : 'Opmaak kopiëren geannuleerd.');
          } else if (act === 'add-block') {
            const nextId = 'b' + (state.blocks.length + 1) + '_' + Date.now().toString(36).slice(-3);
            state.blocks.push({ id: nextId, text: '', style: 'normal', bold: false, italic: false, underline: false, strike: false, highlight: false, align: 'left', list: 'none', level: 0, indent: 0, trackedEdit: state.trackChangesEnabled });
            state.selectedBlockId = nextId;
            ui.focusCaret = { blockId: nextId, offset: 0 };
            sync('Nieuwe alinea toegevoegd.');
          } else if (act === 'find-replace') {
            const findEl = containerEl.querySelector('[data-winput="find"]');
            const repEl = containerEl.querySelector('[data-winput="replace"]');
            const wcEl = containerEl.querySelector('[data-winput="wildcard"]');
            const findVal = findEl ? findEl.value : '';
            const repVal = repEl ? repEl.value : '';
            const useWc = Boolean(wcEl && wcEl.checked);
            if (!findVal.trim()) {
              recordErr('Vul eerst een zoekterm in voordat je Zoeken en vervangen uitvoert.');
              return;
            }
            let replaced = 0;
            const re = useWc
              ? wildcardToRegex(findVal)
              : new RegExp(findVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
            for (let bIdx = 0; bIdx < state.blocks.length; bIdx += 1) {
              const before = state.blocks[bIdx].text;
              const matches = before.match(re);
              if (matches && matches.length > 0) {
                replaced += matches.length;
                state.blocks[bIdx].text = before.replace(re, repVal);
                if (state.trackChangesEnabled) {
                  state.blocks[bIdx].trackedEdit = true;
                }
              }
            }
            if (replaced === 0) {
              recordErr('De zoekterm "' + findVal + '" is niet gevonden in het document.');
              return;
            }
            state.findReplaceCount += replaced;
            if (useWc) state.wildcardUsed = true;
            sync(replaced + ' keer vervangen in het document.', 'success');
          } else if (act === 'insert-table' || act === 'insert-table-size') {
            const dims = String(val || '3x2').split('x');
            const cCount = Math.max(2, Math.min(4, Number(dims[0]) || 3));
            const rCount = Math.max(2, Math.min(4, Number(dims[1]) || 2));
            const defaultHeaders = ['Onderdeel', 'Verantwoordelijke', 'Status', 'Deadline'];
            const headers = defaultHeaders.slice(0, cCount);
            const rows = [];
            for (let r = 0; r < rCount; r += 1) {
              const rowArr = [];
              for (let c = 0; c < cCount; c += 1) {
                rowArr.push(c === 0 ? 'Taak ' + (r + 1) : c === 1 ? (r === 0 ? 'Stagiair' : 'Begeleider') : c === 2 ? (r === 0 ? 'Open' : 'Gepland') : 'Week ' + (r + 2));
              }
              rows.push(rowArr);
            }
            state.tables.push({
              id: 't' + (state.tables.length + 1),
              headers,
              rows,
            });
            sync('Tabel (' + cCount + ' kolommen × ' + rCount + ' rijen) ingevoegd.');
          } else if (act === 'add-table-row') {
            if (state.tables.length === 0) {
              recordErr('Voeg eerst een tabel in voordat je een rij toevoegt.');
              return;
            }
            const tbl = state.tables[state.tables.length - 1];
            tbl.rows.push(tbl.headers.map(function () { return 'Nieuwe waarde'; }));
            sync('Extra rij toegevoegd aan de tabel.');
          } else if (act === 'insert-image') {
            state.images.push({ id: 'img' + (state.images.length + 1), caption: 'Figuur ' + (state.images.length + 1), altText: '', wrap: 'inline' });
            sync('Afbeelding ingevoegd. Vergeet niet een duidelijke alt-tekst in te vullen!');
          } else if (act === 'set-header') {
            const hEl = containerEl.querySelector('[data-winput="header"]');
            state.headerText = hEl ? hEl.value.trim() : '';
            sync('Koptekst bijgewerkt.');
          } else if (act === 'set-footer') {
            const fEl = containerEl.querySelector('[data-winput="footer"]');
            state.footerText = fEl ? fEl.value.trim() : '';
            sync('Voettekst bijgewerkt.');
          } else if (act === 'toggle-pagenum') {
            state.pageNumbers = !state.pageNumbers;
            sync(state.pageNumbers ? 'Paginanummering ingeschakeld.' : 'Paginanummering uitgeschakeld.');
          } else if (act === 'page-break') {
            state.hasPageBreak = true;
            if (state.layout) state.layout.hasPageBreak = true;
            state.pageBreakAfterBlockId = state.selectedBlockId;
            sync('Handmatig pagina-einde ingevoegd.');
          } else if (act === 'section-break') {
            state.hasSectionBreak = true;
            sync('Sectie-einde (Volgende pagina) ingevoegd.');
          } else if (act === 'columns') {
            state.columns = Number(val) === 2 ? 2 : 1;
            sync('Kolomindeling gewijzigd naar ' + state.columns + ' kolom(men).');
          } else if (act === 'orientation') {
            state.orientation = val === 'landscape' ? 'landscape' : 'portrait';
            sync('Afdrukstand gewijzigd naar ' + formatWordLabel('orientation', state.orientation) + '.');
          } else if (act === 'margins') {
            state.margins = val;
            sync('Paginamarges ingesteld op ' + formatWordLabel('margins', val) + '.');
          } else if (act === 'insert-toc') {
            const hasHeadings = state.blocks.some(function (b) { return b.style === 'heading1' || b.style === 'heading2'; });
            if (!hasHeadings) {
              recordErr('Een automatische inhoudsopgave werkt alleen als je eerst kopstijlen (Kop 1 / Kop 2) hebt toegepast!');
              return;
            }
            state.hasToc = true;
            sync('Automatische inhoudsopgave op basis van Kop 1 / Kop 2 ingevoegd.', 'success');
          } else if (act === 'refresh-toc') {
            sync('Inhoudsopgave bijgewerkt op basis van alle Kop 1- en Kop 2-koppen.', 'info');
          } else if (act === 'focus-inspector') {
            render();
            const openIssues = state.inspectorIssues.filter(function (it) { return !it.fixed; });
            const fixBtn = containerEl.querySelector('[data-inspect-fix]');
            if (fixBtn) {
              if (typeof fixBtn.scrollIntoView === 'function') fixBtn.scrollIntoView({ block: 'nearest' });
              if (typeof fixBtn.focus === 'function') fixBtn.focus();
            }
            if (api && typeof api.showFeedback === 'function') {
              if (openIssues.length > 0) {
                api.showFeedback('Documentcontrole (AVG & Toegankelijkheid): ' + openIssues.length + ' aandachtspunt(en) gevonden in het paneel. Klik op "Verwijderen / Herstellen" om ze op te lossen.', 'info');
              } else {
                api.showFeedback('Documentcontrole voltooid: geen openstaande AVG- of toegankelijkheidsmeldingen.', 'success');
              }
            }
          } else if (act === 'add-footnote') {
            const fnEl = containerEl.querySelector('[data-winput="footnote"]');
            const txt = fnEl ? fnEl.value.trim() : '';
            if (!txt) {
              recordErr('Vul eerst een voetnoottekst in.');
              return;
            }
            state.footnotes.push({ id: 'fn' + (state.footnotes.length + 1), text: txt });
            sync('Voetnoot ingevoegd.');
          } else if (act === 'add-citation') {
            const citEl = containerEl.querySelector('[data-winput="citation"]');
            const txt = citEl ? citEl.value.trim() : '';
            if (!txt) {
              recordErr('Vul eerst de brongegevens (auteur, jaar) in voor de APA-bronvermelding.');
              return;
            }
            state.citations.push({ id: 'cit' + (state.citations.length + 1), style: 'APA', source: txt });
            sync('APA-citaat toegevoegd aan het document.');
          } else if (act === 'insert-bib') {
            if (state.citations.length === 0) {
              recordErr('Voeg eerst minimaal één bron/citaat toe voordat je een bibliografie invoegt.');
              return;
            }
            state.hasBibliography = true;
            sync('Automatische bibliografie ingevoegd.');
          } else if (act === 'spell-check') {
            runSpellCheck();
          } else if (act === 'word-count') {
            const fullText = state.blocks.map(function (b) { return String(b.text || ''); }).join('\n');
            const words = fullText.trim().split(/\s+/).filter(Boolean).length;
            const chars = fullText.replace(/\s/g, '').length;
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Woorden tellen — Pagina\'s: ' + estimatePages() + ' · Woorden: ' + words + ' · Tekens (excl. spaties): ' + chars + ' · Alinea\'s: ' + state.blocks.length + '.', 'info');
            }
          } else if (act === 'rev-accept-next' || act === 'rev-reject-next') {
            const nextRev = state.revisions.find(function (r) { return r.status === 'pending'; });
            if (!nextRev) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Alle revisies in dit document zijn al beoordeeld.', 'info');
              }
              return;
            }
            nextRev.status = act === 'rev-accept-next' ? 'accepted' : 'rejected';
            sync(act === 'rev-accept-next' ? 'Revisie geaccepteerd in het document.' : 'Revisie geweigerd en verwijderd uit het voorstel.');
          } else if (act === 'toggle-track') {
            state.trackChangesEnabled = !state.trackChangesEnabled;
            sync(state.trackChangesEnabled ? 'Wijzigingen bijhouden (Track Changes) ingeschakeld.' : 'Wijzigingen bijhouden uitgeschakeld.');
          } else if (act === 'add-comment') {
            const cEl = containerEl.querySelector('[data-winput="comment"]');
            const txt = cEl ? cEl.value.trim() : '';
            if (!txt) {
              if (isMiniBtn) {
                state.activeTab = 'controleren';
                ui.commentsPane = true;
                ui.focusComment = true;
                render();
                if (api && typeof api.showFeedback === 'function') {
                  api.showFeedback('Typ je opmerking bij de geselecteerde alinea en druk op Enter of "Nieuwe opmerking".', 'info');
                }
                return;
              }
              recordErr('Typ eerst een opmerking voordat je deze toevoegt.');
              return;
            }
            state.comments.push({ id: 'c' + (state.comments.length + 1), blockId: state.selectedBlockId, author: 'Student', text: txt, resolved: false });
            sync('Opmerking toegevoegd bij de geselecteerde alinea.');
          } else if (act === 'restrict-editing') {
            state.protection.restrictEditing = !state.protection.restrictEditing;
            sync(state.protection.restrictEditing ? 'Documentbeveiliging (Bewerken beperken) geactiveerd.' : 'Documentbeveiliging opgeheven.');
          } else if (act === 'add-formfield') {
            const idx = state.formFields.length + 1;
            state.formFields.push({ id: 'ff' + idx, label: 'Invoerveld ' + idx, type: 'text', value: '' });
            sync('Formulierveld (Inhoudsbesturingselement) ingevoegd.');
          } else if (act === 'merge-field') {
            if (state.mailMerge.fieldsInserted.indexOf(val) === -1) {
              state.mailMerge.fieldsInserted.push(val);
            }
            sync('Samenvoegveld «' + val + '» ingevoegd in de standaardbrief.');
          } else if (act === 'run-merge') {
            if (state.mailMerge.fieldsInserted.length === 0) {
              recordErr('Voeg eerst minimaal één samenvoegveld (zoals «Voornaam» of «Bedrijf») in voordat je samenvoegt.');
              return;
            }
            state.mailMerge.merged = true;
            sync('Afdruk samenvoegen voltooid voor ' + state.mailMerge.recipients.length + ' ontvangers.', 'success');
          } else if (act === 'open-save-dialog') {
            ui.saveDialogOpen = true;
            ui.focusBackstage = true;
            render();
          } else if (act === 'close-save-dialog') {
            ui.saveDialogOpen = false;
            render();
          } else if (act === 'save-filename') {
            const bsEl = containerEl.querySelector('[data-winput="backstage-filename"]') || containerEl.querySelector('[data-winput="filename"]');
            const nm = bsEl ? bsEl.value.trim() : '';
            if (!nm) {
              recordErr('Vul een duidelijke bestandsnaam in voordat je opslaat.');
              return;
            }
            state.protection.savedFileName = nm;
            ui.saveDialogOpen = false;
            sync('Bestandsnaam opgeslagen als "' + nm + '".', 'success');
          } else if (act === 'activate-header') {
            ui.editingHeader = true;
            ui.focusHf = 'header';
            render();
          } else if (act === 'activate-footer') {
            ui.editingFooter = true;
            ui.focusHf = 'footer';
            render();
          } else if (act === 'merge-prev') {
            ui.mergePreviewIdx -= 1;
            render();
          } else if (act === 'merge-next') {
            ui.mergePreviewIdx += 1;
            render();
          } else if (act === 'save-dotx') {
            const fnEl = containerEl.querySelector('[data-winput="backstage-filename"]') || containerEl.querySelector('[data-winput="filename"]');
            let fname = (fnEl && fnEl.value.trim()) || state.protection.savedFileName;
            if (!fname.toLowerCase().endsWith('.dotx')) {
              fname = fname.replace(/\.[^.]+$/, '') + '.dotx';
            }
            state.protection.savedFileName = fname;
            state.protection.savedAsTemplate = true;
            ui.saveDialogOpen = false;
            sync('Document opgeslagen als herbruikbaar Word-sjabloon (' + fname + ').', 'success');
          } else if (act === 'export-pdf') {
            const openPii = state.inspectorIssues.some(function (it) { return it.type === 'pii' && !it.fixed; });
            if (openPii) {
              recordErr('Let op (AVG): verwijder eerst de verborgen persoonsgegevens in de Documentcontrole voordat je het document als PDF deelt!');
              return;
            }
            const wChecks = (cfg && cfg.checks) || {};
            const hasA11yCheck = Object.keys(wChecks).some(function (k) {
              const r = wChecks[k];
              if (!r) return false;
              if (r.type === 'imageAltText') return r.minLength !== 0;
              return r.type === 'inspector' || r.type === 'inspectorClean';
            });
            const missingImgAlt = state.images.some(function (im) {
              return String(im.altText || '').trim().length < requiredAltMinLen;
            });
            if (hasA11yCheck && missingImgAlt) {
              recordErr('Toegankelijkheidswaarschuwing (PDF): een of meer afbeeldingen missen een beschrijvende alt-tekst (min. ' + requiredAltMinLen + ' tekens). Zonder alt-tekst kunnen schermlezers de afbeelding in de PDF niet voorlezen. Vul eerst de alt-tekst in!');
              return;
            }
            const fnEl = containerEl.querySelector('[data-winput="backstage-filename"]') || containerEl.querySelector('[data-winput="filename"]');
            if (fnEl && fnEl.value.trim()) {
              state.protection.savedFileName = fnEl.value.trim();
            }
            state.protection.exportedPdf = true;
            ui.saveDialogOpen = false;
            sync('Document geëxporteerd als PDF (' + state.protection.savedFileName.replace(/\.docx$/i, '.pdf') + ').', 'success');
          }
        });
      }

      // Live filename syncing in Backstage Save-As dialog & Verzendlijsten bar
      const fnInputs = containerEl.querySelectorAll('[data-winput="backstage-filename"], [data-winput="filename"]');
      for (let fIdx = 0; fIdx < fnInputs.length; fIdx += 1) {
        fnInputs[fIdx].addEventListener('click', function (ev) { ev.stopPropagation(); });
        fnInputs[fIdx].addEventListener('input', function () {
          const val = this.value.trim();
          if (val) {
            state.protection.savedFileName = val;
            const tEl = containerEl.querySelector('[data-word-title="true"]');
            if (tEl) tEl.textContent = val + ' — ' + DISPLAY_NAME;
            updateQatInPlace();
            evaluateLive();
          }
        });
        fnInputs[fIdx].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const val = this.value.trim();
            if (val) {
              state.protection.savedFileName = val;
              ui.saveDialogOpen = false;
              sync('Bestandsnaam opgeslagen als "' + val + '".', 'success');
            }
          }
        });
      }

      // Ribbon inputs Enter-to-submit & live header/footer state-sync so switching tabs never loses input
      const ribbonEnterPairs = [
        { inp: 'header', act: 'set-header', liveProp: 'headerText' },
        { inp: 'footer', act: 'set-footer', liveProp: 'footerText' },
        { inp: 'footnote', act: 'add-footnote', liveProp: null },
        { inp: 'citation', act: 'add-citation', liveProp: null },
        { inp: 'comment', act: 'add-comment', liveProp: null },
      ];
      for (let ri = 0; ri < ribbonEnterPairs.length; ri += 1) {
        const pair = ribbonEnterPairs[ri];
        const rInp = containerEl.querySelector('[data-winput="' + pair.inp + '"]');
        if (rInp) {
          rInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
          if (pair.liveProp) {
            rInp.addEventListener('input', function () {
              state[pair.liveProp] = this.value;
              updateQatInPlace();
              evaluateLive();
            });
          }
          rInp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              const targetBtn = containerEl.querySelector('[data-wact="' + pair.act + '"]');
              if (targetBtn) targetBtn.click();
            }
          });
        }
      }

      // Interactive fillable form controls (Word Content Controls)
      const formFieldInps = containerEl.querySelectorAll('[data-wform-idx]');
      for (let ffi = 0; ffi < formFieldInps.length; ffi += 1) {
        formFieldInps[ffi].addEventListener('click', function (ev) { ev.stopPropagation(); });
        formFieldInps[ffi].addEventListener('input', function () {
          const idx = Number(this.getAttribute('data-wform-idx'));
          if (state.formFields[idx]) {
            state.formFields[idx].value = this.value;
            updateQatInPlace();
            evaluateLive();
          }
        });
      }

      // Table edits (live without re-rendering so Tab moves cleanly cell-to-cell)
      const headInputs = containerEl.querySelectorAll('[data-table-head]');
      for (let i = 0; i < headInputs.length; i += 1) {
        headInputs[i].addEventListener('input', function () {
          const parts = this.getAttribute('data-table-head').split(':');
          state.tables[Number(parts[0])].headers[Number(parts[1])] = this.value;
          updateQatInPlace();
          evaluateLive();
        });
      }
      const cellInputs = containerEl.querySelectorAll('[data-table-cell]');
      for (let i = 0; i < cellInputs.length; i += 1) {
        cellInputs[i].addEventListener('input', function () {
          const parts = this.getAttribute('data-table-cell').split(':');
          state.tables[Number(parts[0])].rows[Number(parts[1])][Number(parts[2])] = this.value;
          updateQatInPlace();
          evaluateLive();
        });
      }

      // Image alt-text / caption / wrap edits
      const altInputs = containerEl.querySelectorAll('[data-img-alt]');
      for (let i = 0; i < altInputs.length; i += 1) {
        altInputs[i].addEventListener('input', function () {
          const idx = Number(this.getAttribute('data-img-alt'));
          const val = this.value.trim();
          if (state.images[idx]) {
            state.images[idx].altText = val;
            updateQatInPlace();
            evaluateLive();
          }
        });
        altInputs[i].addEventListener('change', function () {
          const idx = Number(this.getAttribute('data-img-alt'));
          const val = this.value.trim();
          if (val.length > 0 && val.length < requiredAltMinLen) {
            recordErr('Gebruik een beschrijvende alt-tekst (minimaal ' + requiredAltMinLen + ' tekens) zodat schermlezers de afbeelding goed uitleggen.');
            return;
          }
          state.images[idx].altText = val;
          updateQatInPlace();
          evaluateLive('Alt-tekst bijgewerkt.');
        });
      }
      const capInputs = containerEl.querySelectorAll('[data-img-cap]');
      for (let i = 0; i < capInputs.length; i += 1) {
        capInputs[i].addEventListener('input', function () {
          state.images[Number(this.getAttribute('data-img-cap'))].caption = this.value.trim();
          updateQatInPlace();
          evaluateLive();
        });
      }
      const wrapSelects = containerEl.querySelectorAll('[data-img-wrap]');
      for (let i = 0; i < wrapSelects.length; i += 1) {
        wrapSelects[i].addEventListener('change', function () {
          state.images[Number(this.getAttribute('data-img-wrap'))].wrap = this.value;
          sync('Tekstterugloop van afbeelding aangepast.');
        });
      }

      // Revisions, comments, inspector
      const revBtns = containerEl.querySelectorAll('[data-rev-act]');
      for (let i = 0; i < revBtns.length; i += 1) {
        revBtns[i].addEventListener('click', function () {
          const rid = this.getAttribute('data-rev-id');
          const st = this.getAttribute('data-rev-act');
          const rev = state.revisions.find(function (r) { return r.id === rid; });
          if (rev) {
            rev.status = st;
            sync('Revisie ' + (st === 'accepted' ? 'geaccepteerd.' : 'geweigerd.'));
          }
        });
      }
      const comBtns = containerEl.querySelectorAll('[data-comment-resolve]');
      for (let i = 0; i < comBtns.length; i += 1) {
        comBtns[i].addEventListener('click', function () {
          const cid = this.getAttribute('data-comment-resolve');
          const com = state.comments.find(function (c) { return c.id === cid; });
          if (com) {
            com.resolved = true;
            sync('Opmerking als opgelost gemarkeerd.');
          }
        });
      }
      const inspBtns = containerEl.querySelectorAll('[data-inspect-fix]');
      for (let i = 0; i < inspBtns.length; i += 1) {
        inspBtns[i].addEventListener('click', function () {
          const iid = this.getAttribute('data-inspect-fix');
          const issue = state.inspectorIssues.find(function (it) { return it.id === iid; });
          if (issue) {
            issue.fixed = true;
            sync('Documentcontrole-punt opgelost.');
          }
        });
      }
      const findInpEl = containerEl.querySelector('[data-winput="find"]');
      if (findInpEl) {
        findInpEl.addEventListener('input', function () { ui.findQuery = this.value; });
        findInpEl.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const fnBtn = containerEl.querySelector('[data-wact="find-next"]');
            if (fnBtn) fnBtn.click();
          }
        });
      }
      const repInpEl = containerEl.querySelector('[data-winput="replace"]');
      if (repInpEl) {
        repInpEl.addEventListener('input', function () { ui.replaceQuery = this.value; });
      }
      const wcInpEl = containerEl.querySelector('[data-winput="wildcard"]');
      if (wcInpEl) {
        wcInpEl.addEventListener('change', function () { ui.findWildcard = Boolean(this.checked); });
      }
    }

    let cleanupOutside = function () {};
    if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function') {
      cleanupOutside = global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
        if (destroyed) return;
        const isEsc = ev && ev.type === 'keydown' && ev.key === 'Escape';
        if (ui.miniToolbarOpen) {
          hideMiniToolbarInPlace();
        }
        if (isEsc) {
          if (ui.contextMenu || ui.openMenu || ui.saveDialogOpen || ui.shareOpen || ui.findBarOpen || ui.activeSpellKey) {
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.saveDialogOpen = false;
            ui.shareOpen = false;
            ui.findBarOpen = false;
            ui.activeSpellKey = null;
            render();
          }
        } else if (ui.contextMenu || ui.openMenu || ui.activeSpellKey) {
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeSpellKey = null;
          render();
        }
      });
    }

    resetHistory();
    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.contextMenu = null;
        ui.openMenu = null;
        ui.focusCaret = null;
        ui.focusFind = false;
        ui.focusHf = null;
        ui.focusBackstage = false;
        ui.findBarOpen = hasFindRule;
        ui.saveDialogOpen = false;
        ui.editingHeader = false;
        ui.editingFooter = false;
        ui.mergePreviewIdx = 0;
        ui.showRuler = true;
        ui.showGridlines = false;
        ui.showNavPane = false;
        ui.viewMode = 'print';
        ui.zoom = 100;
        ui.fontFamily = 'aptos';
        ui.fontSize = 11;
        ui.lineSpacing = '115';
        ui.blockColors = {};
        ui.commentsPane = null;
        ui.shareOpen = false;
        ui.shareCopied = false;
        ui.justSaved = false;
        ui.focusQat = null;
        ui.focusZoom = false;
        ui.focusComment = false;
        ui.lastEditorCaret = null;
        ui.findQuery = '';
        ui.replaceQuery = '';
        ui.findWildcard = false;
        ui.miniToolbarOpen = false;
        ui.activeSpellKey = null;
        ui.ignoredTypos = {};
        resetHistory();
        render();
      },
      destroy: function () {
        destroyed = true;
        cleanupOutside();
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          document.removeEventListener('mouseup', handleDocSelectionMouseUp);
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

  const WordEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    formatWordLabel,
    getOpenTabsForMission,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.WordEngine = WordEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, WordEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = WordEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WordEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
