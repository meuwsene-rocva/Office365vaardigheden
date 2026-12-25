(function (global) {
  'use strict';

  const ENGINE_NAME = 'powerpoint';
  const DISPLAY_NAME = 'Microsoft PowerPoint';
  const ACCENT_COLOR = '#C43E1C';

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

  const PPT_LABELS = {
    theme: {
      default: 'Standaard',
      rocva: 'ROCvA Westpoort',
      dark: 'Donker zakelijk',
      light: 'Licht modern',
      highcontrast: 'Hoog Contrast (WCAG)',
      corporate: 'Zakelijk',
    },
    layout: {
      title: 'Titeldia',
      content: 'Titel en inhoud',
      'two-column': 'Twee kolommen',
      comparison: 'Vergelijking',
    },
    transition: {
      none: 'Geen',
      fade: 'Vervagen',
      push: 'Duwen',
      wipe: 'Vegen',
      morph: 'Morph',
    },
    animation: {
      none: 'Geen',
      appear: 'Verschijnen',
      fade: 'Vervagen',
      'fly-in': 'Binnenvliegen',
      'motion-path': 'Animatiepad',
    },
  };

  function formatPptLabel(category, value) {
    const map = PPT_LABELS[category];
    const key = String(value === null || value === undefined ? '' : value);
    return (map && map[key]) || key;
  }

  function displayAnimLabel(value) {
    if (String(value || '') === 'motion-path') return 'Bewegingspad';
    return formatPptLabel('animation', value);
  }

  function ico(name) {
    const map = {
      save: '<path d="M3 2.5h8l2.5 2.5v8.5H2.5V2.5H3zm1.5 1.5v3h6V4h-6zm0 5.5v3h7v-3h-7z" fill="currentColor"/>',
      undo: '<path d="M6.2 4.2L2.8 7.5l3.4 3.3V8.6h3.2c1.8 0 3.1 1 3.1 2.5 0 .7-.2 1.3-.6 1.8.9-.6 1.6-1.6 1.6-2.9 0-2.3-1.8-3.8-4.2-3.8H6.2V4.2z" fill="currentColor"/>',
      redo: '<path d="M9.8 4.2l3.4 3.3-3.4 3.3V8.6H6.6c-1.8 0-3.1 1-3.1 2.5 0 .7.2 1.3.6 1.8-.9-.6-1.6-1.6-1.6-2.9 0-2.3 1.8-3.8 4.2-3.8h3.1V4.2z" fill="currentColor"/>',
      search: '<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      comment: '<path d="M2.5 3h11a1 1 0 011 1v7a1 1 0 01-1 1H6.5L3 14.5V12H2.5a1 1 0 01-1-1V4a1 1 0 011-1z" fill="none" stroke="currentColor" stroke-width="1.4"/>',
      share: '<path d="M8 2.5L12 6.5H9.5v4h-3v-4H4L8 2.5zM3 12.5h10v1.5H3v-1.5z" fill="currentColor"/>',
      viewNormal: '<rect x="2" y="2.5" width="12" height="11" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="5.5" y1="2.5" x2="5.5" y2="13.5" stroke="currentColor" stroke-width="1.3"/>',
      viewSorter: '<rect x="2" y="2.5" width="5" height="4.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="2.5" width="5" height="4.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2" y="9" width="5" height="4.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="9" width="5" height="4.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      viewReading: '<path d="M2.5 3.5h4.8c.7 0 1.2.4 1.2 1v8.2c0-.4-.6-.7-1.2-.7H2.5v-8.5zm11 0H8.7c-.7 0-1.2.4-1.2 1v8.2c0-.4.6-.7 1.2-.7h4.8v-8.5z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      play: '<path d="M4.5 3L13 8l-8.5 5V3z" fill="currentColor"/>',
      newSlide: '<rect x="2" y="3" width="12" height="9" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 5.2v4.6M5.7 7.5h4.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      layout: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M7.5 6.5V13" stroke="currentColor" stroke-width="1.2"/>',
      duplicate: '<rect x="4.5" y="4.5" width="9" height="8" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2.5 10.5V3.5a1 1 0 011-1h7.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      order: '<path d="M5 3.5v9M3 5.5l2-2 2 2M11 12.5v-9M9 10.5l2 2 2-2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      section: '<path d="M2.5 4h11M2.5 8h7M2.5 12h11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="12.5" cy="8" r="1.5" fill="currentColor"/>',
      shapes: '<rect x="2.2" y="3" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="10.8" cy="10.2" r="3.2" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      image: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="5.5" cy="6.2" r="1.1" fill="currentColor"/><path d="M2.6 12l3.4-3.4 2.5 2.4 2.1-2.2 2.8 3.2" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
      table: '<rect x="2" y="3" width="12" height="10" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.3h12M2 9.6h12M6 3v10M10 3v10" stroke="currentColor" stroke-width="1"/>',
      smartart: '<rect x="2" y="5.5" width="3.5" height="5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="6.3" y="5.5" width="3.5" height="5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="10.5" y="5.5" width="3.5" height="5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.2"/>',
      textbox: '<rect x="2.2" y="3" width="11.6" height="10" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.2 1.2"/><path d="M5.5 6h5M8 6v4.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      arrange: '<rect x="2.2" y="2.5" width="7" height="6.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="6.8" y="7" width="7" height="6.5" rx="1" fill="#ffffff" stroke="currentColor" stroke-width="1.3"/>',
      link: '<path d="M6.4 9.6l3.2-3.2M5.5 11.8l-1.4-1.4a2.4 2.4 0 010-3.4l2-2a2.4 2.4 0 013.4 0l.7.7M10.5 4.2l1.4 1.4a2.4 2.4 0 010 3.4l-2 2a2.4 2.4 0 01-3.4 0l-.7-.7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      theme: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2" y="3" width="12" height="3.2" fill="currentColor" opacity=".8"/><path d="M4.5 9h7M4.5 11h4.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>',
      footer: '<rect x="2" y="2.5" width="12" height="11" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="3.5" y="10.2" width="9" height="1.8" rx="0.5" fill="currentColor"/>',
      slidenum: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="11.2" y="11.4" font-size="6.5" font-weight="700" text-anchor="middle" fill="currentColor">#</text>',
      logo: '<circle cx="8" cy="8" r="5.4" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 4.6l1.1 2.4 2.6.3-1.9 1.8.5 2.5L8 10.3l-2.3 1.3.5-2.5-1.9-1.8 2.6-.3z" fill="currentColor"/>',
      handout: '<rect x="3" y="2" width="10" height="12" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="5" y="4.2" width="6" height="2.6" fill="none" stroke="currentColor" stroke-width="1"/><rect x="5" y="8.4" width="6" height="2.6" fill="none" stroke="currentColor" stroke-width="1"/>',
      transition: '<rect x="2" y="3.5" width="8.5" height="9" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M11.5 6l2.5 2-2.5 2M9.5 8h4.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      animate: '<path d="M8 2.5l1.5 3.4 3.7.4-2.8 2.4.8 3.6L8 10.4 4.8 12.3l.8-3.6-2.8-2.4 3.7-.4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      presenter: '<rect x="2" y="3" width="12" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6.8 5.4l3.4 1.8-3.4 1.8z" fill="currentColor"/><path d="M8 11v2.5M5.5 13.5h5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      hideSlide: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 13L13 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      a11y: '<circle cx="8" cy="4.2" r="1.4" fill="currentColor"/><path d="M3.5 6.8h9M8 6.8v3.2m0 0l-2 3.5m2-3.5l2 3.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      exportPdf: '<path d="M4 2.5h5.5L13 6v7.5H4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 8v3.6M6.3 10.2L8 12l1.7-1.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      master: '<rect x="2" y="2.5" width="12" height="11" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="4" y="4.5" width="8" height="2" fill="currentColor" opacity=".7"/><rect x="4" y="8" width="3.5" height="3.5" fill="none" stroke="currentColor" stroke-width="1"/><rect x="8.5" y="8" width="3.5" height="3.5" fill="none" stroke="currentColor" stroke-width="1"/>',
      guides: '<rect x="2" y="3" width="12" height="10" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 3v10M2 8h12" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2 1.5"/>',
    };
    return '<svg class="sim-ico" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">' + (map[name] || '') + '</svg>';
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

  function renderMasterLogoHtml(theme) {
    const isDark = theme === 'dark';
    const variant = isDark ? 'dark' : 'light';
    if (global.O365 && global.O365.Icons && typeof global.O365.Icons.rocvaLogo === 'function') {
      return '<div class="ppt-master-logo" data-pmaster-logo="true">' + global.O365.Icons.rocvaLogo({ compact: true, variant }) + '</div>';
    }
    return '<div class="ppt-master-logo" data-pmaster-logo="true"><span class="sim-badge sim-badge--ok">ROC van Amsterdam</span></div>';
  }

  function getRequiredAltMinLen(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    let minLen = 6;
    const keys = Object.keys(rules);
    for (let i = 0; i < keys.length; i += 1) {
      const r = rules[keys[i]];
      if (r && r.type === 'objectAltText') {
        const candidate = r.minLength !== undefined ? Number(r.minLength) : 8;
        if (Number.isFinite(candidate) && candidate > minLen) {
          minLen = candidate;
        }
      }
    }
    return minLen;
  }

  function objectNeedsAltText(obj, config) {
    if (!obj || obj.type === 'text') return false;
    if (obj.type === 'image') return true;
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    return Object.keys(rules).some(function (k) {
      const r = rules[k];
      if (!r || r.type !== 'objectAltText') return false;
      if (r.minLength === 0) return false;
      return !r.objectType || r.objectType === obj.type;
    });
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultSlides = [
      {
        id: 's1',
        title: 'Welkom bij mijn BPV-presentatie',
        subtitle: 'MBO College Westpoort — Praktijkopdracht',
        layout: 'title',
        section: 'Introductie',
        hidden: false,
        transition: 'none',
        notes: '',
        comments: [],
        objects: [
          { id: 'o1', type: 'text', label: 'Hoofdpunten', content: 'Stagebedrijf, taken en leerdoelen', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1, bold: false, italic: false, underline: false },
        ],
      },
      {
        id: 's2',
        title: 'Werkzaamheden op de afdeling',
        subtitle: '',
        layout: 'content',
        section: 'Inhoud',
        hidden: false,
        transition: 'none',
        notes: '',
        comments: [],
        objects: [
          { id: 'o2', type: 'image', label: 'Werkplekfoto', content: 'Foto van balie en voorraadbeheer', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1, bold: false, italic: false, underline: false },
        ],
      },
    ];

    const slides = Array.isArray(cfg.slides) && cfg.slides.length > 0
      ? cfg.slides.map(function (s, idx) {
          return {
            id: String(s.id || 's' + (idx + 1)),
            title: String(s.title || 'Dia ' + (idx + 1)),
            subtitle: String(s.subtitle || ''),
            layout: String(s.layout || 'content'),
            section: String(s.section || 'Standaard'),
            hidden: Boolean(s.hidden),
            transition: String(s.transition || 'none'),
            notes: String(s.notes || ''),
            hyperlinkTarget: String(s.hyperlinkTarget || ''),
            hasZoom: Boolean(s.hasZoom),
            comments: Array.isArray(s.comments) ? cloneDeep(s.comments) : [],
            objects: Array.isArray(s.objects)
              ? s.objects.map(function (o, oIdx) {
                  return {
                    id: String(o.id || 'o' + (idx + 1) + '_' + (oIdx + 1)),
                    type: String(o.type || 'text'),
                    label: String(o.label || 'Object ' + (oIdx + 1)),
                    content: String(o.content || ''),
                    altText: String(o.altText || ''),
                    aligned: Boolean(o.aligned),
                    grouped: Boolean(o.grouped),
                    animation: String(o.animation || 'none'),
                    zIndex: Number(o.zIndex) || (oIdx + 1),
                    bold: Boolean(o.bold),
                    italic: Boolean(o.italic),
                    underline: Boolean(o.underline),
                  };
                })
              : [],
          };
        })
      : defaultSlides;

    return {
      deckTitle: String(cfg.deckTitle || 'Presentatie1.pptx'),
      activeTab: String(cfg.initialTab || 'start'),
      slides,
      selectedSlideIndex: 0,
      selectedObjectId: slides[0].objects[0] ? slides[0].objects[0].id : null,
      master: {
        theme: String((cfg.master && cfg.master.theme) || 'default'),
        font: String((cfg.master && cfg.master.font) || 'Calibri'),
        footerText: String((cfg.master && cfg.master.footerText) || ''),
        showSlideNumbers: Boolean(cfg.master && cfg.master.showSlideNumbers),
        logoAdded: Boolean(cfg.master && cfg.master.logoAdded),
        handoutHeader: String((cfg.master && cfg.master.handoutHeader) || ''),
      },
      presenterViewOpened: false,
      accessibilityChecked: false,
      accessibilityIssuesFixed: Boolean(cfg.accessibilityIssuesFixed),
      exportedFormat: '',
      reordered: false,
      slideReordered: false,
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'minSlides':
        return state.slides.length >= (Number(rule.count) || 2);
      case 'slideTitleIncludes': {
        const s = state.slides[Number(rule.slideIndex) || 0];
        if (!s) return false;
        const titleLower = s.title.toLowerCase();
        if (Array.isArray(rule.textAnyOf) && rule.textAnyOf.length > 0) {
          return rule.textAnyOf.some(function (t) {
            return titleLower.indexOf(String(t || '').toLowerCase()) !== -1;
          });
        }
        return titleLower.indexOf(String(rule.text || '').toLowerCase()) !== -1;
      }
      case 'slideLayout': {
        const s = state.slides[Number(rule.slideIndex) || 0];
        return Boolean(s && s.layout === rule.layout);
      }
      case 'slideHidden': {
        const s = state.slides[Number(rule.slideIndex) || 0];
        return Boolean(s && s.hidden === Boolean(rule.value !== false));
      }
      case 'slideReordered':
        return state.reordered === true || state.slideReordered === true;
      case 'sectionExists': {
        const needle = String(rule.name || '').toLowerCase();
        return state.slides.some(function (s) { return s.section.toLowerCase().indexOf(needle) !== -1; });
      }
      case 'slideNotesMinLength': {
        const minLen = Number(rule.minLength) || 10;
        if (rule.slideIndex !== undefined) {
          const s = state.slides[Number(rule.slideIndex)];
          return Boolean(s && s.notes.trim().length >= minLen);
        }
        return state.slides.some(function (s) { return s.notes.trim().length >= minLen; });
      }
      case 'objectTypeExists': {
        return state.slides.some(function (s) {
          return s.objects.some(function (o) { return o.type === rule.objectType; });
        });
      }
      case 'objectAltText': {
        const minLen = Number(rule.minLength) || 8;
        const targets = [];
        for (let i = 0; i < state.slides.length; i += 1) {
          for (let j = 0; j < state.slides[i].objects.length; j += 1) {
            const o = state.slides[i].objects[j];
            if (!rule.objectType || o.type === rule.objectType) {
              targets.push(o);
            }
          }
        }
        return targets.length > 0 && targets.every(function (o) { return o.altText.trim().length >= minLen; });
      }
      case 'objectsAligned':
        return state.slides.some(function (s) {
          return s.objects.filter(function (o) { return o.aligned; }).length >= (Number(rule.minCount) || 1);
        });
      case 'objectsGrouped':
        return state.slides.some(function (s) {
          return s.objects.filter(function (o) { return o.grouped; }).length >= (Number(rule.minCount) || 2);
        });
      case 'transitionApplied': {
        if (rule.allSlides) {
          return state.slides.every(function (s) {
            return s.transition !== 'none' && (!rule.transition || s.transition === rule.transition);
          });
        }
        return state.slides.some(function (s) {
          return s.transition !== 'none' && (!rule.transition || s.transition === rule.transition);
        });
      }
      case 'animationApplied': {
        return state.slides.some(function (s) {
          return s.objects.some(function (o) {
            return o.animation !== 'none' && (!rule.animation || o.animation === rule.animation);
          });
        });
      }
      case 'masterConfig': {
        const tOk = !rule.theme || state.master.theme === rule.theme;
        const fOk = !rule.footerIncludes || state.master.footerText.toLowerCase().indexOf(String(rule.footerIncludes).toLowerCase()) !== -1;
        const nOk = !rule.showSlideNumbers || state.master.showSlideNumbers === true;
        const lOk = !rule.logoAdded || state.master.logoAdded === true;
        const hOk = !rule.handoutHeaderIncludes || state.master.handoutHeader.toLowerCase().indexOf(String(rule.handoutHeaderIncludes).toLowerCase()) !== -1;
        return tOk && fOk && nOk && lOk && hOk;
      }
      case 'zoomOrHyperlink':
        return state.slides.some(function (s) {
          if (rule.requireZoom) return s.hasZoom === true;
          return s.hasZoom === true || Boolean(s.hyperlinkTarget);
        });
      case 'presenterOrExport': {
        const pOk = !rule.presenterView || state.presenterViewOpened === true;
        const aOk = !rule.accessibilityChecked || state.accessibilityChecked === true;
        const eOk = !rule.exportedFormat || state.exportedFormat === rule.exportedFormat;
        return pOk && aOk && eOk;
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
      if (!ok) allPassed = false;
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
        case 'minSlides':
        case 'slideTitleIncludes':
        case 'slideLayout':
        case 'slideReordered':
        case 'sectionExists':
        case 'slideNotesMinLength':
          openTabs.start = true;
          break;
        case 'objectTypeExists':
        case 'objectAltText':
        case 'objectsAligned':
        case 'objectsGrouped':
        case 'zoomOrHyperlink':
          openTabs.invoegen = true;
          break;
        case 'masterConfig':
          openTabs.diamodel = true;
          break;
        case 'transitionApplied':
          openTabs.overgangen = true;
          break;
        case 'animationApplied':
          openTabs.animaties = true;
          break;
        case 'slideHidden':
          openTabs.presenteren = true;
          if (state.slides.length <= (Number(rule.slideIndex) || 0)) {
            openTabs.start = true;
          }
          break;
        case 'presenterOrExport':
          openTabs.presenteren = true;
          if (rule.accessibilityChecked) openTabs.controleren = true;
          break;
        default:
          break;
      }
    }
    return openTabs;
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    const requiredAltMinLen = getRequiredAltMinLen(cfg);
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const ui = {
      contextMenu: null,
      openMenu: null,
      dragSlideIdx: null,
      focusAlt: false,
      findOpen: false,
      findQuery: '',
      focusFind: false,
      shareOpen: false,
      shareCopied: false,
      viewMode: 'normal', // 'normal' | 'sorter' | 'reading'
      showGuides: false,
      showNotes: true,
      showComments: false,
      zoom: 100,
      savedFlag: '',
      presenterActive: false,
      presenterIdx: 0,
      presenterSeconds: 0,
      presenterTimer: null,
      a11yReport: null, // null | { issues: [...] }
      variant: 'orange',
      previewAnimClass: '',
      previewObjId: '',
      previewTimer: null,
      collapsedSections: {},
      focusObjId: null,
      objOffsets: {},
      draggingObj: null,
      smartGuideV: false,
      smartGuideH: false,
      slideshowAnimStep: 0,
      slideshowLastAnimObjId: '',
      laserActive: false,
      laserPos: { x: 50, y: 50, visible: false },
    };

    let history = [JSON.stringify(state)];
    let historyIdx = 0;

    function updateQatInPlace() {
      const u = containerEl.querySelector('[data-pact="qat-undo"]');
      if (u) u.disabled = historyIdx <= 0;
      const r = containerEl.querySelector('[data-pact="qat-redo"]');
      if (r) r.disabled = historyIdx >= history.length - 1;
    }

    function recordHistory() {
      const snap = JSON.stringify(state);
      if (history[historyIdx] === snap) return;
      history = history.slice(0, historyIdx + 1);
      history.push(snap);
      if (history.length > 50) {
        history.shift();
      } else {
        historyIdx += 1;
      }
      ui.savedFlag = '';
      updateQatInPlace();
    }

    function doUndo() {
      if (historyIdx <= 0) return;
      historyIdx -= 1;
      state = JSON.parse(history[historyIdx]);
      render();
      evaluateLive('Ongedaan gemaakt (Ctrl+Z).');
    }

    function doRedo() {
      if (historyIdx >= history.length - 1) return;
      historyIdx += 1;
      state = JSON.parse(history[historyIdx]);
      render();
      evaluateLive('Opnieuw toegepast (Ctrl+Y).');
    }

    function startSlideshow(fromIndex) {
      ui.presenterActive = true;
      ui.presenterIdx = Math.max(0, Math.min(fromIndex, state.slides.length - 1));
      ui.slideshowAnimStep = 0;
      ui.slideshowLastAnimObjId = '';
      state.presenterViewOpened = true;
      startPresenterTimer();
      sync('Diavoorstelling / Presentatorweergave gestart vanaf dia ' + (ui.presenterIdx + 1) + '. Druk op Esc om te sluiten.', 'success');
    }

    function stepSlideshowAnimation() {
      const pIdx = Math.max(0, Math.min(ui.presenterIdx, state.slides.length - 1));
      const pSlide = state.slides[pIdx] || curSlide();
      const animObjs = ((pSlide && pSlide.objects) || []).filter(function (o) {
        return o.animation && o.animation !== 'none';
      });
      if (ui.slideshowAnimStep < animObjs.length) {
        const nextObj = animObjs[ui.slideshowAnimStep];
        ui.slideshowAnimStep += 1;
        ui.slideshowLastAnimObjId = nextObj ? nextObj.id : '';
        render();
        return;
      }
      if (ui.presenterIdx < state.slides.length - 1) {
        ui.presenterIdx += 1;
        ui.slideshowAnimStep = 0;
        ui.slideshowLastAnimObjId = '';
        render();
      }
    }

    function onDocMouseMove(ev) {
      if (destroyed || !ui.draggingObj) return;
      const drag = ui.draggingObj;
      let dx = Math.round(drag.origDx + ((ev.clientX || 0) - drag.startX));
      let dy = Math.round(drag.origDy + ((ev.clientY || 0) - drag.startY));
      dx = Math.max(drag.minDx, Math.min(drag.maxDx, dx));
      dy = Math.max(drag.minDy, Math.min(drag.maxDy, dy));
      const snapV = Math.abs(dx) <= 8;
      const snapH = Math.abs(dy) <= 8;
      if (snapV) dx = 0;
      if (snapH) dy = 0;
      ui.objOffsets[drag.id] = { dx, dy };
      drag.moved = true;
      ui.smartGuideV = snapV;
      ui.smartGuideH = snapH;
      const objEl = containerEl.querySelector('.ppt-obj[data-obj-id="' + drag.id + '"]');
      if (objEl && objEl.style) {
        objEl.style.transform = (dx || dy) ? ('translate(' + dx + 'px,' + dy + 'px)') : '';
      }
      const gv = containerEl.querySelector('[data-role="ppt-guide-v"]');
      if (gv && gv.style) gv.style.display = snapV ? 'block' : 'none';
      const gh = containerEl.querySelector('[data-role="ppt-guide-h"]');
      if (gh && gh.style) gh.style.display = snapH ? 'block' : 'none';
    }

    function onDocMouseUp() {
      if (destroyed || !ui.draggingObj) return;
      const drag = ui.draggingObj;
      const snappedCenter = ui.smartGuideV || ui.smartGuideH;
      ui.draggingObj = null;
      ui.smartGuideV = false;
      ui.smartGuideH = false;
      const gv = containerEl.querySelector('[data-role="ppt-guide-v"]');
      if (gv && gv.style) gv.style.display = 'none';
      const gh = containerEl.querySelector('[data-role="ppt-guide-h"]');
      if (gh && gh.style) gh.style.display = 'none';
      if (drag.moved && snappedCenter) {
        const sl = curSlide();
        const targetObj = sl && sl.objects.find(function (o) { return o.id === drag.id; });
        if (targetObj && !targetObj.aligned) {
          targetObj.aligned = true;
          recordHistory();
          render();
          evaluateLive('Object met Smart Guides uitgelijnd op het midden van de dia.');
        }
      }
    }

    function formatTimer(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    function stopPresenterTimer() {
      if (ui.presenterTimer) {
        clearInterval(ui.presenterTimer);
        ui.presenterTimer = null;
      }
    }

    function stopPreviewTimer() {
      if (ui.previewTimer) {
        clearTimeout(ui.previewTimer);
        ui.previewTimer = null;
      }
    }

    function startPresenterTimer() {
      stopPresenterTimer();
      ui.presenterSeconds = 0;
      ui.presenterTimer = setInterval(function () {
        if (destroyed || !ui.presenterActive) {
          stopPresenterTimer();
          return;
        }
        ui.presenterSeconds += 1;
        const tEl = containerEl.querySelector('[data-ppt-timer="true"]');
        if (tEl) {
          tEl.textContent = formatTimer(ui.presenterSeconds);
        }
      }, 1000);
    }

    function curSlide() {
      return state.slides[state.selectedSlideIndex] || state.slides[0];
    }

    function curObj() {
      const sl = curSlide();
      if (!sl || sl.objects.length === 0) return null;
      return sl.objects.find(function (o) { return o.id === state.selectedObjectId; }) || sl.objects[0];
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

    function syncFormatButtonsInPlace(obj) {
      const fmtBtns = containerEl.querySelectorAll('[data-pact="obj-fmt"]');
      for (let i = 0; i < fmtBtns.length; i += 1) {
        const prop = fmtBtns[i].getAttribute('data-val');
        const active = Boolean(obj && prop && obj[prop]);
        fmtBtns[i].setAttribute('aria-pressed', String(active));
        fmtBtns[i].disabled = !obj;
      }
    }

    function attachHandlesInPlace(el) {
      if (!el || typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof el.appendChild !== 'function') {
        return;
      }
      const positions = ['rot', 'nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
      for (let p = 0; p < positions.length; p += 1) {
        const sp = document.createElement('span');
        sp.className = 'ppt-handle ppt-handle--' + positions[p];
        sp.setAttribute('aria-hidden', 'true');
        el.appendChild(sp);
      }
    }

    function selectObjInPlace(oid) {
      state.selectedObjectId = oid;
      const objEls = containerEl.querySelectorAll('.ppt-obj[data-obj-id]');
      for (let i = 0; i < objEls.length; i += 1) {
        const el = objEls[i];
        const isTarget = el.getAttribute('data-obj-id') === oid;
        el.classList.toggle('is-selected', isTarget);
        if (typeof el.querySelectorAll === 'function') {
          const oldHandles = el.querySelectorAll('.ppt-handle');
          for (let h = 0; h < oldHandles.length; h += 1) {
            if (typeof oldHandles[h].remove === 'function') oldHandles[h].remove();
          }
          if (isTarget) {
            attachHandlesInPlace(el);
          }
        }
      }
      const obj = curObj();
      syncFormatButtonsInPlace(obj);
      if (obj) {
        const lbl = containerEl.querySelector('[data-pobj-label="true"]');
        if (lbl) lbl.textContent = 'Alt-tekst (' + obj.label + '):';
        const altInp = containerEl.querySelector('[data-pinput="obj-alt"]');
        const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
        if (altInp && activeEl !== altInp) altInp.value = obj.altText || '';
      }
    }

    function evaluateLive(msg, type) {
      if (destroyed) return;
      const res = evaluateMission(state, cfg);
      if (api && typeof api.updateChecklist === 'function') {
        api.updateChecklist(res.statusMap);
      }
      if (msg && api && typeof api.showFeedback === 'function') {
        api.showFeedback(msg, type || 'info');
      }
      if (res.allPassed && !completed) {
        completed = true;
        if (api && typeof api.completeMission === 'function') {
          api.completeMission({
            summary: cfg.completionSummary || 'Prima presentatie gebouwd in Microsoft PowerPoint! Alle dia-onderdelen voldoen aan de eisen.',
          });
        }
      }
    }

    function sync(msg, type) {
      if (destroyed) return;
      recordHistory();
      render();
      evaluateLive(msg, type);
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function ribbonDrop(id, label, menuHtml, iconName) {
      const isOpen = ui.openMenu === id;
      return (
        '<div class="ribbon-drop">' +
          '<button type="button" class="ribbon-drop-btn" data-pdrop="' + id + '" aria-haspopup="menu" aria-expanded="' + isOpen + '">' +
            (iconName ? ico(iconName) : '') + '<span>' + label + '</span><span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>' +
          (isOpen ? '<div class="ribbon-menu" role="menu" aria-label="' + escapeHtml(label) + '">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    function renderFileMenuBody() {
      return (
        '<div class="ribbon-menu__section">Bestand — ' + escapeHtml(state.deckTitle) + '</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="export" data-val="pdf"><span class="ribbon-menu__item-text"><span>Exporteren als PDF</span><span class="ribbon-menu__sub">Presentatie vastleggen voor delen</span></span>' + (state.exportedFormat === 'pdf' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="export" data-val="handout"><span class="ribbon-menu__item-text"><span>Hand-out (3 dia’s per pagina)</span><span class="ribbon-menu__sub">Printklare deelnemershand-out</span></span>' + (state.exportedFormat === 'handout' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="check-a11y"><span class="ribbon-menu__item-text"><span>Toegankelijkheid controleren</span><span class="ribbon-menu__sub">Alt-teksten en contrast nalopen</span></span>' + (state.accessibilityChecked ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
      );
    }

    function renderFileMenu(hasOpen) {
      const isOpen = ui.openMenu === 'top-file';
      return (
        '<button type="button" class="sim-ribbon-tab sim-ribbon-tab--file" data-pdrop="top-file" aria-haspopup="menu" aria-expanded="' + isOpen + '"' + (hasOpen ? ' data-has-open-step="true" title="Bestand — hier staat een openstaande opdrachtstap"' : '') + '>Bestand' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + ' <span class="ribbon-drop-caret" aria-hidden="true">▾</span></button>'
      );
    }

    function renderLayoutChoices(actName, selectedLayout) {
      const layouts = [
        { id: 'title', label: 'Titeldia', sub: 'Grote hoofdtitel + ondertitel' },
        { id: 'content', label: 'Titel en inhoud', sub: 'Standaard inhoudsdia' },
        { id: 'two-column', label: 'Twee kolommen', sub: 'Inhoud naast elkaar' },
        { id: 'comparison', label: 'Vergelijking', sub: 'Twee opties vergelijken' },
      ];
      return layouts.map(function (ly) {
        const isSel = selectedLayout === ly.id;
        return (
          '<button type="button" class="ribbon-menu__item' + (isSel ? ' is-selected' : '') + '" role="menuitem" data-pact="' + actName + '" data-val="' + ly.id + '">' +
            '<span class="ribbon-menu__item-main">' +
              '<svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true"><rect x="1" y="1" width="22" height="14" rx="2" fill="#fff" stroke="#C43E1C" stroke-width="1.2"/>' +
              (ly.id === 'title' ? '<rect x="5" y="5" width="14" height="3" fill="#C43E1C"/><rect x="7" y="10" width="10" height="2" fill="#94a3b8"/>'
                : ly.id === 'content' ? '<rect x="3" y="3" width="18" height="2.5" fill="#C43E1C"/><rect x="3" y="7" width="18" height="6" fill="#fed7aa"/>'
                : '<rect x="3" y="3" width="18" height="2.5" fill="#C43E1C"/><rect x="3" y="7" width="8" height="6" fill="#fed7aa"/><rect x="13" y="7" width="8" height="6" fill="#fed7aa"/>') +
              '</svg>' +
              '<span class="ribbon-menu__item-text"><span>' + ly.label + '</span><span class="ribbon-menu__sub">' + ly.sub + '</span></span>' +
            '</span>' +
            (isSel ? '<span class="ribbon-menu__check">✓</span>' : '') +
          '</button>'
        );
      }).join('');
    }

    function renderPptMenus(sl, obj) {
      const newSlideMenu = '<div class="ribbon-menu__section">Nieuwe dia met indeling</div>' + renderLayoutChoices('add-slide-layout', '');
      const layoutMenu = '<div class="ribbon-menu__section">Indeling huidige dia</div>' + renderLayoutChoices('set-layout', sl.layout);
      const orderMenu =
        '<div class="ribbon-menu__section">Diavolgorde &amp; Zichtbaarheid</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="move-up"><span>Dia omhoog verplaatsen</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="move-down"><span>Dia omlaag verplaatsen</span></button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-hide"><span>' + (sl.hidden ? 'Dia weer tonen' : 'Dia verbergen') + '</span>' + (sl.hidden ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const objMenu =
        '<div class="ribbon-menu__section">Visueel object invoegen</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-obj" data-val="image"><span>Afbeelding</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-obj" data-val="smartart"><span>SmartArt-procesdiagram</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-obj" data-val="table"><span>Gegevenstabel</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-obj" data-val="chart"><span>Grafiek</span></button>';
      const arrangeMenu =
        '<div class="ribbon-menu__section">Objecten schikken</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="align-obj"><span>Netjes uitlijnen</span>' + (obj && obj.aligned ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="group-objs"><span>Objecten groeperen</span><span class="office-ctx-kbd">Ctrl+G</span>' + (obj && obj.grouped ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="ungroup-objs"><span>Groepering opheffen</span><span class="office-ctx-kbd">Ctrl+Shift+G</span></button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="layer-obj" data-val="front"><span>Naar voorgrond</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="layer-obj" data-val="back"><span>Naar achtergrond</span></button>';
      const zoomMenu =
        '<div class="ribbon-menu__section">Koppelingen &amp; Zoom</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-zoom"><span class="ribbon-menu__item-text"><span>Overzichtszoom / Dia-hyperlink</span><span class="ribbon-menu__sub">Interactief navigeren tijdens presentatie</span></span><span class="office-ctx-kbd">Ctrl+K</span>' + (sl.hasZoom ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const themes = [
        { id: 'default', label: 'Standaard', sub: 'Helder wit zakelijk', color: '#ffffff' },
        { id: 'rocva', label: 'ROCvA Huisstijl', sub: 'Rood accent MBO Westpoort', color: '#E30613' },
        { id: 'highcontrast', label: 'Hoog Contrast (WCAG)', sub: 'Maximale leesbaarheid', color: '#111111' },
        { id: 'dark', label: 'Donker Zakelijk', sub: 'Antraciet met lichte tekst', color: '#1e252d' },
      ];
      const themeMenu = '<div class="ribbon-menu__section">Presentatiethema (Diamodel)</div>' + themes.map(function (th) {
        return (
          '<button type="button" class="ribbon-menu__item' + (state.master.theme === th.id ? ' is-selected' : '') + '" role="menuitem" data-pact="set-theme" data-val="' + th.id + '">' +
            '<span class="ribbon-menu__item-main"><span class="ribbon-swatch" style="background:' + th.color + ';"></span><span class="ribbon-menu__item-text"><span>' + th.label + '</span><span class="ribbon-menu__sub">' + th.sub + '</span></span></span>' +
            (state.master.theme === th.id ? '<span class="ribbon-menu__check">✓</span>' : '') +
          '</button>'
        );
      }).join('');
      const transMenu =
        '<div class="ribbon-menu__section">Overgang naar deze dia</div>' +
        '<button type="button" class="ribbon-menu__item' + (sl.transition === 'none' ? ' is-selected' : '') + '" role="menuitem" data-pact="transition" data-val="none"><span>Geen</span>' + (sl.transition === 'none' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sl.transition === 'fade' ? ' is-selected' : '') + '" role="menuitem" data-pact="transition" data-val="fade"><span>Vervagen (Rustig zakelijk)</span>' + (sl.transition === 'fade' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sl.transition === 'push' ? ' is-selected' : '') + '" role="menuitem" data-pact="transition" data-val="push"><span>Duwen</span>' + (sl.transition === 'push' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (sl.transition === 'morph' ? ' is-selected' : '') + '" role="menuitem" data-pact="transition" data-val="morph"><span>Morph (Vloeiende overgang)</span>' + (sl.transition === 'morph' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="transition-all"><span>Overgang op alle dia’s toepassen</span></button>';
      const animMenu =
        '<div class="ribbon-menu__section">Objectanimatie</div>' +
        '<button type="button" class="ribbon-menu__item' + (obj && obj.animation === 'appear' ? ' is-selected' : '') + '" role="menuitem" data-pact="animate" data-val="appear"><span>Verschijnen</span>' + (obj && obj.animation === 'appear' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (obj && obj.animation === 'fade' ? ' is-selected' : '') + '" role="menuitem" data-pact="animate" data-val="fade"><span>Vervagen</span>' + (obj && obj.animation === 'fade' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (obj && obj.animation === 'fly-in' ? ' is-selected' : '') + '" role="menuitem" data-pact="animate" data-val="fly-in"><span>Binnenvliegen</span>' + (obj && obj.animation === 'fly-in' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (obj && obj.animation === 'motion-path' ? ' is-selected' : '') + '" role="menuitem" data-pact="animate" data-val="motion-path"><span>Bewegingspad</span>' + (obj && obj.animation === 'motion-path' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const expMenu =
        '<div class="ribbon-menu__section">Exporteren</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="export" data-val="pdf"><span>Exporteren als PDF</span>' + (state.exportedFormat === 'pdf' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="export" data-val="handout"><span>Hand-out (3 dia’s/pagina)</span>' + (state.exportedFormat === 'handout' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const viewMenu =
        '<div class="ribbon-menu__section">Presentatieweergaven</div>' +
        '<button type="button" class="ribbon-menu__item' + (ui.viewMode === 'normal' ? ' is-selected' : '') + '" role="menuitem" data-pact="view-mode" data-val="normal"><span class="ribbon-menu__item-text"><span>Normaal</span><span class="ribbon-menu__sub">Filmstrip links + bewerkingsdia</span></span>' + (ui.viewMode === 'normal' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item' + (ui.viewMode === 'sorter' ? ' is-selected' : '') + '" role="menuitem" data-pact="view-mode" data-val="sorter"><span class="ribbon-menu__item-text"><span>Diasorteerder</span><span class="ribbon-menu__sub">Alle dia’s als overzichtskaarten</span></span>' + (ui.viewMode === 'sorter' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const masterMenu =
        '<div class="ribbon-menu__section">Modelweergaven</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-slidenum"><span>Dianummers in Diamodel</span>' + (state.master.showSlideNumbers ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-master-logo"><span>ROCvA-logo in Diamodel</span>' + (state.master.logoAdded ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      const showMenu =
        '<div class="ribbon-menu__section">Weergeven</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-guides"><span>Hulplijnen op dia</span>' + (ui.showGuides ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-notes"><span>Sprekersnotities</span>' + (ui.showNotes ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
      return {
        newSlideMenu, layoutMenu, orderMenu, objMenu, arrangeMenu, zoomMenu,
        themeMenu, transMenu, animMenu, expMenu, viewMenu, masterMenu, showMenu,
      };
    }

    function renderTopTabDropdown(tabId, sl, obj) {
      const m = renderPptMenus(sl, obj);
      switch (tabId) {
        case 'start':
          return (
            '<div class="ribbon-menu__section">Dia’s</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="add-slide"><span>+ Nieuwe dia</span><span class="office-ctx-kbd">Ctrl+M</span></button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="dup-slide"><span>Dia dupliceren</span><span class="office-ctx-kbd">Ctrl+D</span></button>' +
            '<div class="ribbon-menu__divider"></div>' +
            m.layoutMenu +
            '<div class="ribbon-menu__divider"></div>' +
            m.arrangeMenu
          );
        case 'invoegen':
          return m.objMenu + '<div class="ribbon-menu__divider"></div>' + m.arrangeMenu + '<div class="ribbon-menu__divider"></div>' + m.zoomMenu;
        case 'diamodel':
          return m.themeMenu + '<div class="ribbon-menu__divider"></div>' + m.masterMenu;
        case 'overgangen':
          return m.transMenu;
        case 'animaties':
          return m.animMenu + '<div class="ribbon-menu__divider"></div>' + m.transMenu;
        case 'presenteren':
          return (
            '<div class="ribbon-menu__section">Diavoorstelling &amp; Controle</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="presenter-view"><span>Presentatorweergave starten</span>' + (state.presenterViewOpened ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="check-a11y"><span>Toegankelijkheid controleren</span>' + (state.accessibilityChecked ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<div class="ribbon-menu__divider"></div>' +
            m.expMenu
          );
        case 'controleren':
          return (
            '<div class="ribbon-menu__section">Toegankelijkheid &amp; Opmerkingen</div>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="check-a11y"><span>Toegankelijkheid controleren</span>' + (state.accessibilityChecked ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
            '<button type="button" class="ribbon-menu__item" role="menuitem" data-pact="toggle-comments"><span>Opmerkingen weergeven</span>' + (ui.showComments ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
          );
        case 'beeld':
          return m.viewMenu + '<div class="ribbon-menu__divider"></div>' + m.showMenu + '<div class="ribbon-menu__divider"></div>' + m.masterMenu;
        default:
          return '';
      }
    }

    function renderToolbar() {
      const sl = curSlide();
      const obj = curObj();
      const m = renderPptMenus(sl, obj);
      switch (state.activeTab) {
        case 'start': {
          const layoutLabel = sl.layout === 'title' ? 'Titeldia' : sl.layout === 'two-column' ? '2 kolommen' : sl.layout === 'comparison' ? 'Vergelijking' : 'Titel & inhoud';
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Start">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('newslide', '+ Nieuwe dia', m.newSlideMenu, 'newSlide') +
                ribbonDrop('layout', 'Indeling: ' + layoutLabel, m.layoutMenu, 'layout') +
                '<button type="button" class="sim-btn" data-pact="dup-slide" title="Dia dupliceren (Ctrl+D)">' + ico('duplicate') + '<span>Dupliceren</span></button>' +
                ribbonDrop('order', 'Volgorde', m.orderMenu, 'order') +
              '</div><span class="sim-toolbar-group__label">Dia’s</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn pr-fmt-btn" data-pact="obj-fmt" data-val="bold" aria-pressed="' + Boolean(obj && obj.bold) + '" aria-label="Vet" title="Vet (Ctrl+B)"' + (obj ? '' : ' disabled') + '><strong>B</strong></button>' +
                '<button type="button" class="sim-btn pr-fmt-btn" data-pact="obj-fmt" data-val="italic" aria-pressed="' + Boolean(obj && obj.italic) + '" aria-label="Cursief" title="Cursief (Ctrl+I)"' + (obj ? '' : ' disabled') + '><em>I</em></button>' +
                '<button type="button" class="sim-btn pr-fmt-btn" data-pact="obj-fmt" data-val="underline" aria-pressed="' + Boolean(obj && obj.underline) + '" aria-label="Onderstrepen" title="Onderstrepen (Ctrl+U)"' + (obj ? '' : ' disabled') + '><u>U</u></button>' +
              '</div><span class="sim-toolbar-group__label">Lettertype</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('start-arrange', 'Schikken', m.arrangeMenu, 'arrange') +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="text" title="Tekstvak toevoegen">' + ico('textbox') + '<span>Tekstvak</span></button>' +
              '</div><span class="sim-toolbar-group__label">Tekenen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-pinput="section" value="' + escapeHtml(sl.section) + '" placeholder="Sectienaam..." aria-label="Sectienaam">' +
                '<button type="button" class="sim-btn" data-pact="set-section" title="Sectienaam opslaan">' + ico('section') + '<span>Sectie</span></button>' +
              '</div><span class="sim-toolbar-group__label">Secties</span></div>' +
            '</div>'
          );
        }

        case 'invoegen':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Invoegen">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('ins-newslide', 'Nieuwe dia', m.newSlideMenu, 'newSlide') +
              '</div><span class="sim-toolbar-group__label">Dia’s</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="image" title="Afbeelding invoegen">' + ico('image') + '<span>+ Afbeelding</span></button>' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="table" title="Tabel invoegen">' + ico('table') + '<span>Tabel</span></button>' +
              '</div><span class="sim-toolbar-group__label">Tabellen &amp; Afbeeldingen</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('insertobj', 'Illustraties &amp; Media', m.objMenu, 'shapes') +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="smartart" title="SmartArt invoegen">' + ico('smartart') + '<span>SmartArt</span></button>' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="text" title="Tekstvak invoegen">' + ico('textbox') + '<span>Tekstvak</span></button>' +
              '</div><span class="sim-toolbar-group__label">Illustraties &amp; Tekst</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('arrange', 'Schikken', m.arrangeMenu, 'arrange') +
                ribbonDrop('zoomlink', 'Zoom / Koppeling', m.zoomMenu, 'link') +
              '</div><span class="sim-toolbar-group__label">Schikken &amp; Koppelingen</span></div>' +
            '</div>'
          );

        case 'diamodel': {
          const themeSwatches = [
            { id: 'default', label: 'Standaard', bg: '#FFFFFF', accent: '#C43E1C', ink: '#1E293B', border: '' },
            { id: 'dark', label: 'Donker zakelijk', bg: '#1E252D', accent: '#E36C4C', ink: '#F8FAFC', border: '' },
            { id: 'rocva', label: 'ROCvA', bg: '#FFF5F6', accent: '#ED1A3B', ink: '#1B1918', border: '' },
            { id: 'highcontrast', label: 'Hoog contrast', bg: '#FFFFFF', accent: '#111111', ink: '#111111', border: 'border:2px solid #111111;' },
          ].map(function (th) {
            return (
              '<button type="button" class="sim-btn pr-theme-swatch" data-pact="set-theme" data-val="' + th.id + '" aria-pressed="' + (state.master.theme === th.id) + '" title="Thema ' + th.label + '">' +
                '<span class="pr-theme-swatch__card" style="background:' + th.bg + ';color:' + th.ink + ';border-top:4px solid ' + th.accent + ';' + th.border + '" aria-hidden="true"><span>Aa</span></span>' +
                '<span class="pr-theme-swatch__lbl">' + th.label + '</span>' +
              '</button>'
            );
          }).join('');
          const variantSwatches = [
            { id: 'orange', label: 'PowerPoint Oranje', c1: '#C43E1C', c2: '#E36C4C' },
            { id: 'blue', label: 'Zakelijk Blauw', c1: '#185ABD', c2: '#3B82F6' },
            { id: 'green', label: 'Modern Groen', c1: '#107C41', c2: '#34D399' },
            { id: 'purple', label: 'Creatief Paars', c1: '#7719AA', c2: '#A855F7' },
          ].map(function (v) {
            return (
              '<button type="button" class="sim-btn pr-var-btn" data-pact="variant" data-val="' + v.id + '" aria-pressed="' + (ui.variant === v.id) + '" aria-label="Variant ' + v.label + '" title="Variant: ' + v.label + '">' +
                '<span class="pr-var-dot" style="background:' + v.c1 + ';" aria-hidden="true"></span>' +
                '<span class="pr-var-dot pr-var-dot--sub" style="background:' + v.c2 + ';" aria-hidden="true"></span>' +
              '</button>'
            );
          }).join('');
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="Ontwerp en Diamodel">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<div class="pr-theme-gallery" role="group" aria-label="Themagalerie">' + themeSwatches + '</div>' +
                ribbonDrop('themes', 'Thema: ' + formatPptLabel('theme', state.master.theme), m.themeMenu, 'theme') +
              '</div><span class="sim-toolbar-group__label">Thema’s</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<div class="pr-var-gallery" role="group" aria-label="Kleurvarianten">' + variantSwatches + '</div>' +
                '<span class="pr-aspect-pill" title="Breedbeeld diaformaat 16:9">16:9</span>' +
              '</div><span class="sim-toolbar-group__label">Varianten</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-pinput="master-footer" value="' + escapeHtml(state.master.footerText) + '" placeholder="Voettekst op alle dia’s..." aria-label="Diamodel voettekst">' +
                '<button type="button" class="sim-btn" data-pact="save-master-footer">' + ico('footer') + '<span>Voettekst</span></button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-slidenum" aria-pressed="' + state.master.showSlideNumbers + '">' + ico('slidenum') + '<span>Dianummers</span></button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-master-logo" aria-pressed="' + state.master.logoAdded + '">' + ico('logo') + '<span>Logo in Diamodel</span></button>' +
              '</div><span class="sim-toolbar-group__label">Diamodel</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<input type="text" class="sim-input" data-pinput="handout-header" value="' + escapeHtml(state.master.handoutHeader) + '" placeholder="Hand-out koptekst..." aria-label="Hand-outmodel koptekst">' +
                '<button type="button" class="sim-btn" data-pact="save-handout">' + ico('handout') + '<span>Hand-out</span></button>' +
              '</div><span class="sim-toolbar-group__label">Hand-outmodel</span></div>' +
            '</div>'
          );
        }

        case 'overgangen':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Overgangen">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="preview-effect" data-val="transition" title="Voorbeeld van dia-overgang afspelen">' + ico('play') + '<span>Voorbeeld</span></button>' +
              '</div><span class="sim-toolbar-group__label">Voorbeeld</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="none" aria-pressed="' + (sl.transition === 'none') + '">' + ico('transition') + '<span>Geen</span></button>' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="fade" aria-pressed="' + (sl.transition === 'fade') + '">' + ico('transition') + '<span>Vervagen</span></button>' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="push" aria-pressed="' + (sl.transition === 'push') + '">' + ico('transition') + '<span>Duwen</span></button>' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="morph" aria-pressed="' + (sl.transition === 'morph') + '">' + ico('transition') + '<span>Morph</span></button>' +
                ribbonDrop('trans', 'Overgang: ' + formatPptLabel('transition', sl.transition), m.transMenu, 'transition') +
                '<button type="button" class="sim-btn" data-pact="transition-all">' + ico('duplicate') + '<span>Overal toepassen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Overgang naar deze dia</span></div>' +
            '</div>'
          );

        case 'animaties':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Animaties">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="preview-effect" data-val="animation" title="Voorbeeld van objectanimatie afspelen">' + ico('play') + '<span>Voorbeeld</span></button>' +
              '</div><span class="sim-toolbar-group__label">Voorbeeld</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="animate" data-val="appear" aria-pressed="' + Boolean(obj && obj.animation === 'appear') + '">' + ico('animate') + '<span>Verschijnen</span></button>' +
                '<button type="button" class="sim-btn" data-pact="animate" data-val="fade" aria-pressed="' + Boolean(obj && obj.animation === 'fade') + '">' + ico('animate') + '<span>Vervagen</span></button>' +
                '<button type="button" class="sim-btn" data-pact="animate" data-val="fly-in" aria-pressed="' + Boolean(obj && obj.animation === 'fly-in') + '">' + ico('animate') + '<span>Binnenvliegen</span></button>' +
                ribbonDrop('anim', 'Animatie toevoegen', m.animMenu, 'animate') +
              '</div><span class="sim-toolbar-group__label">Animatie</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('anim-trans', 'Overgang: ' + formatPptLabel('transition', sl.transition), m.transMenu, 'transition') +
              '</div><span class="sim-toolbar-group__label">Overgangen</span></div>' +
            '</div>'
          );

        case 'presenteren':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="Diavoorstelling en Controle">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-pact="presenter-view" aria-pressed="' + state.presenterViewOpened + '">' + ico('presenter') + '<span>Presentatorweergave</span></button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-hide" aria-pressed="' + sl.hidden + '">' + ico('hideSlide') + '<span>Dia verbergen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Diavoorstelling</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="check-a11y" aria-pressed="' + state.accessibilityChecked + '">' + ico('a11y') + '<span>Toegankelijkheid</span></button>' +
                ribbonDrop('export', 'Exporteren', m.expMenu, 'exportPdf') +
              '</div><span class="sim-toolbar-group__label">Controleren &amp; Export</span></div>' +
            '</div>'
          );

        case 'controleren':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Controleren">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-pact="check-a11y" aria-pressed="' + state.accessibilityChecked + '">' + ico('a11y') + '<span>Toegankelijkheid controleren</span></button>' +
              '</div><span class="sim-toolbar-group__label">Toegankelijkheid</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                '<button type="button" class="sim-btn" data-pact="toggle-comments" aria-pressed="' + ui.showComments + '">' + ico('comment') + '<span>Opmerkingen</span></button>' +
              '</div><span class="sim-toolbar-group__label">Opmerkingen</span></div>' +
            '</div>'
          );

        case 'beeld':
          return (
            '<div class="sim-toolbar pr-ribbon" role="toolbar" aria-label="PowerPoint Beeld">' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('pptview', 'Weergaven: ' + (ui.viewMode === 'sorter' ? 'Diasorteerder' : 'Normaal'), m.viewMenu, 'viewNormal') +
              '</div><span class="sim-toolbar-group__label">Presentatieweergaven</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('masterview', 'Diamodel', m.masterMenu, 'master') +
              '</div><span class="sim-toolbar-group__label">Modelweergaven</span></div>' +
              '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
                ribbonDrop('pptshow', 'Weergeven', m.showMenu, 'guides') +
              '</div><span class="sim-toolbar-group__label">Weergeven</span></div>' +
            '</div>'
          );

        default:
          return '';
      }
    }

    function addNewSlide(layoutOpt) {
      const sl = curSlide();
      const n = state.slides.length + 1;
      state.slides.push({
        id: 's' + n,
        title: 'Nieuwe dia ' + n,
        subtitle: '',
        layout: layoutOpt || 'content',
        section: sl ? sl.section : 'Inhoud',
        hidden: false,
        transition: 'none',
        notes: '',
        hyperlinkTarget: '',
        hasZoom: false,
        comments: [],
        objects: [{ id: 'o' + n + '_1', type: 'text', label: 'Tekstvak', content: 'Kernpunt invullen', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1, bold: false, italic: false, underline: false }],
      });
      state.selectedSlideIndex = state.slides.length - 1;
      state.selectedObjectId = state.slides[state.selectedSlideIndex].objects[0].id;
      sync('Nieuwe dia toegevoegd' + (layoutOpt ? ' (' + formatPptLabel('layout', layoutOpt) + ')' : '') + '.');
    }

    function duplicateCurrentSlide() {
      const sl = curSlide();
      const copy = cloneDeep(sl);
      copy.id = 's' + (state.slides.length + 1);
      copy.title = sl.title + ' (kopie)';
      state.slides.splice(state.selectedSlideIndex + 1, 0, copy);
      state.selectedSlideIndex += 1;
      sync('Dia gedupliceerd.');
    }

    function duplicateSelectedObject() {
      const sl = curSlide();
      const obj = curObj();
      if (!obj) {
        duplicateCurrentSlide();
        return;
      }
      const copy = cloneDeep(obj);
      copy.id = 'o' + (sl.objects.length + 1) + '_' + Date.now().toString(36);
      copy.label = obj.label + ' (kopie)';
      copy.zIndex = sl.objects.length + 1;
      sl.objects.push(copy);
      state.selectedObjectId = copy.id;
      sync('Object "' + obj.label + '" gedupliceerd (Ctrl+D).');
    }

    function groupSlideObjects() {
      const sl = curSlide();
      if (sl.objects.length < 2) {
        recordErr('Voeg eerst minimaal 2 objecten op deze dia toe voordat je ze kunt groeperen.');
        return;
      }
      for (let k = 0; k < sl.objects.length; k += 1) {
        sl.objects[k].grouped = true;
      }
      sync('Objecten op de dia gegroepeerd tot één geheel.');
    }

    function ungroupSlideObjects() {
      const sl = curSlide();
      const hasGrouped = sl.objects.some(function (o) { return o.grouped; });
      if (!hasGrouped) {
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('Er zijn geen gegroepeerde objecten op deze dia om te degroeperen.', 'info');
        }
        return;
      }
      for (let k = 0; k < sl.objects.length; k += 1) {
        sl.objects[k].grouped = false;
      }
      sync('Groepering van objecten opgeheven (Ctrl+Shift+G).');
    }

    function addSlideZoomOrLink() {
      const sl = curSlide();
      sl.hasZoom = true;
      sl.hyperlinkTarget = 's1';
      sync('Interactieve Overzichtszoom / dia-hyperlink ingevoegd.');
    }

    function renderContextMenu() {
      if (!ui.contextMenu) return '';
      if (ui.contextMenu.targetType === 'object') {
        const obj = curObj();
        if (!obj) return '';
        return (
          '<div class="office-ctx-menu" role="menu" aria-label="PowerPoint objectmenu" style="left:' + ui.contextMenu.x + 'px;top:' + ui.contextMenu.y + 'px;">' +
            '<div class="office-ctx-header">Object: ' + escapeHtml(obj.label) + '</div>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="align-obj"><span>' + (obj.aligned ? '✓ ' : '') + 'Netjes uitlijnen</span></button>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="group-objs"><span>' + (obj.grouped ? '✓ ' : '') + 'Objecten groeperen</span></button>' +
            '<div class="office-ctx-divider"></div>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="animate" data-val="appear"><span>' + (obj.animation === 'appear' ? '✓ ' : '') + 'Animatie: Verschijnen</span></button>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="animate" data-val="motion-path"><span>' + (obj.animation === 'motion-path' ? '✓ ' : '') + 'Animatie: Bewegingspad</span></button>' +
            '<div class="office-ctx-divider"></div>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="edit-alt"><span>Alt-tekst bewerken…</span></button>' +
            '<div class="office-ctx-divider"></div>' +
            '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="delete-obj"><span>Verwijderen</span></button>' +
          '</div>'
        );
      }
      const idx = ui.contextMenu.slideIdx !== undefined ? ui.contextMenu.slideIdx : state.selectedSlideIndex;
      const sl = state.slides[idx] || curSlide();
      return (
        '<div class="office-ctx-menu" role="menu" aria-label="PowerPoint diamenu" style="left:' + ui.contextMenu.x + 'px;top:' + ui.contextMenu.y + 'px;">' +
          '<div class="office-ctx-header">Dia ' + (idx + 1) + '</div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="add-slide"><span>Nieuwe dia</span><span class="office-ctx-kbd">Ctrl+M</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="dup-slide"><span>Dia dupliceren</span><span class="office-ctx-kbd">Ctrl+D</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="toggle-hide"><span>' + (sl.hidden ? 'Dia weer tonen' : 'Dia verbergen') + '</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="move-up"' + (idx === 0 ? ' disabled' : '') + '><span>Omhoog verplaatsen</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="move-down"' + (idx >= state.slides.length - 1 ? ' disabled' : '') + '><span>Omlaag verplaatsen</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="transition" data-val="fade"><span>' + (sl.transition === 'fade' ? '✓ ' : '') + 'Overgang: Vervagen</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-pctx="transition" data-val="morph"><span>' + (sl.transition === 'morph' ? '✓ ' : '') + 'Overgang: Morph</span></button>' +
        '</div>'
      );
    }

    function renderObjectRichVisual(o) {
      if (o.type === 'image') {
        return '<div class="ppt-obj__visual" aria-hidden="true"><svg width="72" height="44" viewBox="0 0 72 44"><rect width="72" height="44" rx="5" fill="#EFF5FF" stroke="#185ABD"/><circle cx="22" cy="15" r="5" fill="#185ABD"/><path d="M8 38 L28 20 L42 31 L54 18 L66 38 Z" fill="#60A5FA"/></svg></div>';
      }
      if (o.type === 'chart') {
        return '<div class="ppt-obj__visual" aria-hidden="true"><svg width="72" height="44" viewBox="0 0 72 44"><line x1="6" y1="38" x2="66" y2="38" stroke="#94a3b8" stroke-width="1.5"/><rect x="12" y="22" width="10" height="16" rx="2" fill="#C43E1C"/><rect x="30" y="12" width="10" height="26" rx="2" fill="#E36C4C"/><rect x="48" y="6" width="10" height="32" rx="2" fill="#107C41"/></svg></div>';
      }
      if (o.type === 'smartart') {
        const steps = String(o.content || '')
          .split(/→|->|\n/)
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
        if (steps.length > 0) {
          const pillsHtml = steps.slice(0, 6).map(function (st, idx) {
            return (idx > 0 ? '<span class="ppt-smartart-arrow" aria-hidden="true">→</span>' : '') +
              '<span class="ppt-smartart-pill ppt-smartart-pill--' + (idx % 3) + '">' + escapeHtml(st) + '</span>';
          }).join('');
          return '<div class="ppt-obj__visual ppt-obj__visual--rich" data-pvisual="' + escapeHtml(o.id) + '" aria-hidden="true"><div class="ppt-smartart-pills">' + pillsHtml + '</div></div>';
        }
        return '<div class="ppt-obj__visual" data-pvisual="' + escapeHtml(o.id) + '" aria-hidden="true"><svg width="96" height="36" viewBox="0 0 96 36"><path d="M2 6h22l8 12-8 12H2l8-12z" fill="#C43E1C"/><path d="M30 6h22l8 12-8 12H30l8-12z" fill="#E36C4C"/><path d="M58 6h24l8 12-8 12H58l8-12z" fill="#185ABD"/></svg></div>';
      }
      if (o.type === 'table') {
        const rawLines = String(o.content || '')
          .split(/\n/)
          .map(function (ln) { return ln.trim(); })
          .filter(Boolean);
        if (rawLines.length > 0 && rawLines.some(function (ln) { return ln.indexOf('|') !== -1; })) {
          const parsedRows = rawLines.slice(0, 5).map(function (ln) {
            return ln.split('|').map(function (c) { return c.trim(); });
          });
          const headCols = parsedRows[0];
          const bodyRows = parsedRows.slice(1);
          const theadHtml = '<thead><tr>' + headCols.map(function (h) {
            return '<th>' + escapeHtml(h || 'Kolom') + '</th>';
          }).join('') + '</tr></thead>';
          const tbodyHtml = bodyRows.length > 0
            ? '<tbody>' + bodyRows.map(function (row) {
                return '<tr>' + headCols.map(function (_h, ci) {
                  return '<td>' + escapeHtml(row[ci] || '—') + '</td>';
                }).join('') + '</tr>';
              }).join('') + '</tbody>'
            : '';
          return '<div class="ppt-obj__visual ppt-obj__visual--rich" data-pvisual="' + escapeHtml(o.id) + '" aria-hidden="true"><table class="ppt-mini-table">' + theadHtml + tbodyHtml + '</table></div>';
        }
        return '<div class="ppt-obj__visual" data-pvisual="' + escapeHtml(o.id) + '" aria-hidden="true"><svg width="84" height="42" viewBox="0 0 84 42"><rect x="2" y="3" width="80" height="36" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.2"/><rect x="2" y="3" width="80" height="12" rx="2" fill="#C43E1C"/><line x1="2" y1="27" x2="82" y2="27" stroke="#CBD5E1" stroke-width="1"/><line x1="29" y1="3" x2="29" y2="39" stroke="#CBD5E1" stroke-width="1"/><line x1="56" y1="3" x2="56" y2="39" stroke="#CBD5E1" stroke-width="1"/></svg></div>';
      }
      return '';
    }

    function renderPresenterOverlay() {
      if (!ui.presenterActive) return '';
      const pIdx = Math.max(0, Math.min(ui.presenterIdx, state.slides.length - 1));
      const pSlide = state.slides[pIdx] || curSlide();
      const nSlide = state.slides[pIdx + 1] || null;
      const animObjs = (pSlide.objects || []).filter(function (o) {
        return o.animation && o.animation !== 'none';
      });
      let animSeen = 0;
      const bodyItems = pSlide.objects.map(function (o) {
        const hasAnim = Boolean(o.animation && o.animation !== 'none');
        let itemCls = 'ppt-pres-obj';
        let stepBadge = '';
        if (hasAnim) {
          animSeen += 1;
          const isRevealed = animSeen <= ui.slideshowAnimStep;
          const isJustPlayed = isRevealed && ui.slideshowLastAnimObjId === o.id;
          itemCls += isRevealed ? ' ppt-pres-obj--revealed' : ' ppt-pres-obj--pending';
          if (isJustPlayed) itemCls += ' ppt-anim-preview--' + escapeHtml(o.animation);
          stepBadge = '<span class="ppt-pres-obj__step" aria-hidden="true">' + animSeen + '</span> ';
        }
        return '<div class="' + itemCls + '" data-pres-obj="' + escapeHtml(o.id) + '">' + stepBadge + '<strong>' + escapeHtml(o.label) + ':</strong> ' + escapeHtml(o.content) + '</div>';
      }).join('');
      let zoomLinksHtml = '';
      if (pSlide.hasZoom) {
        const zoomTargets = state.slides.map(function (zs, zIdx) {
          return (
            '<button type="button" class="ppt-zoom-link' + (zIdx === pIdx ? ' is-current' : '') + '" data-pact="slideshow-zoom-jump" data-val="' + zIdx + '" title="Spring via Overzichtszoom direct naar dia ' + (zIdx + 1) + '">' +
              '<span class="ppt-zoom-link__num">Dia ' + (zIdx + 1) + '</span>' +
              '<strong class="ppt-zoom-link__title">' + escapeHtml(zs.title || ('Dia ' + (zIdx + 1))) + '</strong>' +
            '</button>'
          );
        }).join('');
        zoomLinksHtml =
          '<div class="ppt-presenter-zoom" role="group" aria-label="Overzichtszoom navigatie">' +
            '<span class="ppt-presenter-zoom__lbl">Overzichtszoom — klik om direct naar een dia te springen:</span>' +
            '<div class="ppt-presenter-zoom__grid">' + zoomTargets + '</div>' +
          '</div>';
      } else if (pSlide.hyperlinkTarget) {
        let targetIdx = state.slides.findIndex(function (zs) { return zs.id === pSlide.hyperlinkTarget; });
        if (targetIdx === -1) {
          const parsedNum = parseInt(String(pSlide.hyperlinkTarget).replace(/\D+/g, ''), 10);
          targetIdx = Number.isFinite(parsedNum) && parsedNum >= 1 && parsedNum <= state.slides.length ? parsedNum - 1 : 0;
        }
        const targetSl = state.slides[targetIdx] || state.slides[0];
        zoomLinksHtml =
          '<div class="ppt-presenter-zoom" role="group" aria-label="Interactieve dia-koppeling">' +
            '<button type="button" class="ppt-zoom-link" data-pact="slideshow-zoom-jump" data-val="' + targetIdx + '">' +
              '<span class="ppt-zoom-link__num">Koppeling → Dia ' + (targetIdx + 1) + '</span>' +
              '<strong class="ppt-zoom-link__title">' + escapeHtml(targetSl ? targetSl.title : 'Doeldia') + '</strong>' +
            '</button>' +
          '</div>';
      }
      const presThemeCls = state.master.theme && state.master.theme !== 'default'
        ? ' ppt-canvas--' + state.master.theme
        : '';
      const presFooterHtml = (state.master.footerText || state.master.showSlideNumbers)
        ? '<div class="ppt-presenter-footer"><span>' + escapeHtml(state.master.footerText) + '</span><span>' + (state.master.showSlideNumbers ? 'Dia ' + (pIdx + 1) : '') + '</span></div>'
        : '';
      const stepCompleteAndLastSlide = ui.slideshowAnimStep >= animObjs.length && pIdx >= state.slides.length - 1;
      const stepCounterTxt = animObjs.length > 0 ? ' (' + Math.min(ui.slideshowAnimStep, animObjs.length) + '/' + animObjs.length + ')' : '';
      return (
        '<div class="ppt-presenter-overlay" role="region" tabindex="-1" aria-label="PowerPoint Presentatorweergave">' +
          '<div class="ppt-presenter-head">' +
            '<div><strong>Presentatorweergave</strong> · Dia ' + (pIdx + 1) + ' van ' + state.slides.length + ' · Tijd: <span data-ppt-timer="true">' + formatTimer(ui.presenterSeconds) + '</span></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="sim-btn" data-pact="presenter-prev"' + (pIdx === 0 ? ' disabled' : '') + '>◀ Vorige dia</button>' +
              '<button type="button" class="sim-btn" data-pact="slideshow-step"' + (stepCompleteAndLastSlide ? ' disabled' : '') + ' title="Volgende animatiestap (Spatie)">Volgende animatiestap' + stepCounterTxt + '</button>' +
              '<button type="button" class="sim-btn" data-pact="presenter-next"' + (pIdx >= state.slides.length - 1 ? ' disabled' : '') + '>Volgende dia ▶</button>' +
              '<button type="button" class="sim-btn ppt-laser-toggle' + (ui.laserActive ? ' is-active' : '') + '" data-pact="toggle-laser" aria-pressed="' + Boolean(ui.laserActive) + '" title="Laserpointer aan/uit">Laserpointer</button>' +
              '<button type="button" class="sim-btn sim-btn--primary" data-pact="presenter-close">Sluiten (Esc)</button>' +
            '</div>' +
          '</div>' +
          '<div class="ppt-presenter-grid">' +
            '<div class="ppt-presenter-current' + presThemeCls + (pSlide.hidden ? ' is-hidden-slide' : '') + (ui.laserActive ? ' ppt-presenter-current--laser' : '') + '" data-ppt-pres-slide="true">' +
              '<span class="ppt-laser-dot" data-role="ppt-laser-dot" aria-hidden="true" style="display:' + (ui.laserActive && ui.laserPos.visible ? 'block' : 'none') + ';left:' + ui.laserPos.x + '%;top:' + ui.laserPos.y + '%;"></span>' +
              (state.master.logoAdded ? renderMasterLogoHtml(state.master.theme) : '') +
              '<div class="ppt-presenter-badges">' +
                '<span class="sim-badge">Huidige dia (' + escapeHtml(formatPptLabel('layout', pSlide.layout)) + ') · ' + escapeHtml(formatPptLabel('theme', state.master.theme)) + '</span>' +
                (pSlide.hidden ? '<span class="sim-badge sim-badge--warn">Verborgen dia — overgeslagen in diavoorstelling</span>' : '') +
              '</div>' +
              '<h4 style="margin:0;font-size:18px;">' + escapeHtml(pSlide.title) + '</h4>' +
              (pSlide.subtitle ? '<p style="margin:0;font-size:14px;opacity:0.85;">' + escapeHtml(pSlide.subtitle) + '</p>' : '') +
              bodyItems +
              zoomLinksHtml +
              presFooterHtml +
            '</div>' +
            '<div class="ppt-presenter-side">' +
              '<div class="ppt-presenter-next">' +
                '<strong>Volgende dia</strong>' +
                '<div style="margin-top:4px;opacity:0.9;">' +
                  (nSlide
                    ? (pIdx + 2) + '. ' + escapeHtml(nSlide.title) + (nSlide.hidden ? ' <span class="sim-badge sim-badge--warn">Verborgen</span>' : '')
                    : 'Einde van de presentatie') +
                '</div>' +
              '</div>' +
              '<div class="ppt-presenter-notes">' +
                '<strong>Sprekersnotities</strong>' +
                '<div style="margin-top:4px;white-space:pre-wrap;opacity:0.95;">' + (pSlide.notes ? escapeHtml(pSlide.notes) : 'Geen sprekersnotities ingevuld voor deze dia.') + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    function renderA11yPanel() {
      if (!ui.a11yReport) return '';
      const issues = ui.a11yReport.issues || [];
      if (issues.length === 0) {
        return (
          '<div class="ppt-a11y-panel ppt-a11y-panel--ok" role="status">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<span><strong>✓ Toegankelijkheidscontrole geslaagd:</strong> alle dia’s hebben een titel en alle afbeeldingen bevatten beschrijvende alt-tekst.</span>' +
              '<button type="button" class="sim-btn" data-pact="a11y-close">Sluiten</button>' +
            '</div>' +
          '</div>'
        );
      }
      const listHtml = issues.map(function (iss) {
        return (
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<span>• ' + escapeHtml(iss.message) + '</span>' +
            '<button type="button" class="sim-btn" data-pact="a11y-jump" data-val="' + iss.slideIdx + '" data-obj="' + escapeHtml(iss.objId || '') + '">Ga naar dia ' + (iss.slideIdx + 1) + '</button>' +
          '</div>'
        );
      }).join('');
      return (
        '<div class="ppt-a11y-panel" role="alert">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong>⚠ Toegankelijkheidscontrole: ' + issues.length + ' aandachtspunt(en) gevonden</strong>' +
            '<button type="button" class="sim-btn" data-pact="a11y-close">Sluiten</button>' +
          '</div>' +
          listHtml +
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
      const sl = curSlide();
      const obj = curObj();
      const tabs = [
        { id: 'start', label: 'Start' },
        { id: 'invoegen', label: 'Invoegen' },
        { id: 'diamodel', label: 'Ontwerpen' },
        { id: 'overgangen', label: 'Overgangen' },
        { id: 'animaties', label: 'Animaties' },
        { id: 'presenteren', label: 'Diavoorstelling' },
        { id: 'controleren', label: 'Controleren' },
        { id: 'beeld', label: 'Beeld' },
      ];
      const openTabs = getOpenTabsForMission(state, cfg);
      const tabsHtml = renderFileMenu(Boolean(openTabs.file)) + tabs.map(function (t) {
        const menuId = 'top-' + t.id;
        const isOpen = ui.openMenu === menuId;
        const hasOpen = Boolean(openTabs[t.id]);
        return (
          '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (state.activeTab === t.id) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '" data-ptab="' + t.id + '"' + (hasOpen ? ' data-has-open-step="true" title="' + escapeHtml(t.label) + ' — hier staat een openstaande opdrachtstap"' : '') + '>' +
            '<span>' + t.label + '</span>' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + '<span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>'
        );
      }).join('');

      let topMenuPortalHtml = '';
      if (ui.openMenu === 'top-file') {
        topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-pdrop=&quot;top-file&quot;]" role="menu" aria-label="Bestand menu">' + renderFileMenuBody() + '</div>';
      } else if (ui.openMenu && ui.openMenu.indexOf('top-') === 0) {
        const openTabId = ui.openMenu.slice(4);
        const tabMeta = tabs.find(function (x) { return x.id === openTabId; });
        if (tabMeta) {
          topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-ptab=&quot;' + escapeHtml(openTabId) + '&quot;]" role="menu" aria-label="' + escapeHtml(tabMeta.label) + ' menu">' + renderTopTabDropdown(openTabId, sl, obj) + '</div>';
        }
      }

      const distinctSections = [];
      for (let si = 0; si < state.slides.length; si += 1) {
        const secNm = String(state.slides[si].section || 'Standaard');
        if (distinctSections.indexOf(secNm) === -1) distinctSections.push(secNm);
      }
      const showSectionHeaders = distinctSections.length > 1 || (distinctSections.length === 1 && distinctSections[0] !== 'Standaard');
      const thumbsHtml = state.slides.map(function (s, idx) {
        const secName = String(s.section || 'Standaard');
        const isSectionStart = idx === 0 || String(state.slides[idx - 1].section || 'Standaard') !== secName;
        const secKey = secName + '::' + (function () {
          let grp = 0;
          for (let g = 1; g <= idx; g += 1) {
            if (String(state.slides[g].section || 'Standaard') !== String(state.slides[g - 1].section || 'Standaard')) grp += 1;
          }
          return grp;
        }());
        let headerHtml = '';
        if (showSectionHeaders && isSectionStart) {
          let grpCount = 0;
          for (let k = idx; k < state.slides.length; k += 1) {
            if (String(state.slides[k].section || 'Standaard') !== secName) break;
            grpCount += 1;
          }
          const isCollapsed = Boolean(ui.collapsedSections[secKey]);
          headerHtml =
            '<button type="button" class="ppt-section-header" data-pact="toggle-section" data-val="' + escapeHtml(secKey) + '" aria-expanded="' + (!isCollapsed) + '" title="Sectie ' + escapeHtml(secName) + ' in- of uitklappen">' +
              '<span class="ppt-section-header__lbl">' + (isCollapsed ? '▸ ' : '▾ ') + escapeHtml(secName) + '</span>' +
              '<span class="ppt-section-header__cnt">' + grpCount + '</span>' +
            '</button>';
        }
        if (showSectionHeaders && ui.collapsedSections[secKey]) {
          return headerHtml;
        }
        const previewBars = s.objects.slice(0, 2).map(function (o) {
          return '<span class="ppt-thumb__mini-bar">' + escapeHtml((o.content || o.label || '').slice(0, 22)) + '</span>';
        }).join('');
        const miniFooterHtml = (state.master.footerText || state.master.showSlideNumbers || state.master.logoAdded)
          ? '<span class="ppt-thumb__mini-master">' +
              (state.master.logoAdded ? '<span class="ppt-thumb__mini-logo" title="Diamodel-logo">ROC</span>' : '') +
              (state.master.footerText ? '<span class="ppt-thumb__mini-footer">' + escapeHtml(state.master.footerText.slice(0, 14)) + '</span>' : '') +
              (state.master.showSlideNumbers ? '<span class="ppt-thumb__mini-snum">' + (idx + 1) + '</span>' : '') +
            '</span>'
          : '';
        return (
          headerHtml +
          '<button type="button" class="ppt-thumb ppt-thumb--mini' + (idx === state.selectedSlideIndex ? ' is-selected' : '') + (s.hidden ? ' is-hidden-slide' : '') + '" draggable="true" data-slide-idx="' + idx + '"' + (idx === state.selectedSlideIndex ? ' aria-current="true"' : '') + ' title="Dia ' + (idx + 1) + ' — Sleep om diavolgorde te wijzigen · Rechtermuisknop voor diamenu">' +
            '<span class="ppt-thumb__num" aria-hidden="true">' + (idx + 1) + '</span>' +
            '<span class="ppt-thumb__preview' + (state.master.theme !== 'default' ? ' ppt-thumb__preview--' + state.master.theme : '') + '">' +
              '<strong class="ppt-thumb__mini-title">' + (idx + 1) + '. ' + escapeHtml(s.title || 'Naamloze dia') + '</strong>' +
              '<span class="ppt-thumb__mini-body">' + (previewBars || '<span class="ppt-thumb__mini-bar">Klik om tekst toe te voegen</span>') + '</span>' +
              miniFooterHtml +
              '<span class="ppt-thumb__mini-meta">Sectie: ' + escapeHtml(s.section) + (s.hidden ? ' · Verborgen' : '') + (s.transition !== 'none' ? ' · ' + escapeHtml(formatPptLabel('transition', s.transition)) : '') + '</span>' +
            '</span>' +
          '</button>'
        );
      }).join('');

      const canvasThemeCls = (state.master.theme !== 'default' ? ' ppt-canvas--' + state.master.theme : '') +
        (sl.layout ? ' ppt-canvas--layout-' + sl.layout : '') +
        (ui.showGuides ? ' ppt-canvas--guides' : '') +
        (ui.viewMode === 'reading' ? ' ppt-canvas--reading' : '') +
        (ui.previewAnimClass && !ui.previewObjId ? ' ' + ui.previewAnimClass : '');
      const canvasZoomStyle = ui.zoom !== 100 ? ' style="font-size:' + ui.zoom + '%;"' : '';
      let animOrderCounter = 0;
      const objsHtml = sl.objects.map(function (o) {
        const isSel = obj && o.id === obj.id;
        const visualHtml = renderObjectRichVisual(o);
        const needsAltText = objectNeedsAltText(o, cfg);
        const altLen = String(o.altText || '').trim().length;
        const altOk = altLen >= requiredAltMinLen;
        const metaParts = [];
        if (needsAltText) {
          metaParts.push(altOk ? 'Alt-tekst OK' : (altLen > 0 ? 'Alt-tekst te kort (' + altLen + '/' + requiredAltMinLen + ')' : 'Geen alt-tekst'));
        } else if (o.altText) {
          metaParts.push('Alt-tekst OK');
        }
        if (o.aligned) metaParts.push('Uitgelijnd');
        if (o.grouped) metaParts.push('Gegroepeerd');
        let animOrderBadge = '';
        if (o.animation && o.animation !== 'none') {
          animOrderCounter += 1;
          const animLbl = displayAnimLabel(o.animation);
          metaParts.push('Animatie: ' + animLbl);
          animOrderBadge = '<span class="ppt-anim-badge" data-panim-order="' + animOrderCounter + '" title="Animatievolgorde ' + animOrderCounter + ': ' + escapeHtml(animLbl) + '">' + animOrderCounter + '</span>';
        }
        const badgeCls = needsAltText ? (altOk ? 'sim-badge--ok' : 'sim-badge--warn') : 'sim-badge--ok';
        const objBadgeHtml = metaParts.length > 0
          ? '<span class="sim-badge ' + badgeCls + '" data-pobj-badge="' + escapeHtml(o.id) + '">' + escapeHtml(metaParts.join(' · ')) + '</span>'
          : '';
        const editorCls = 'ppt-obj__editor' +
          (o.bold ? ' ppt-obj__editor--bold' : '') +
          (o.italic ? ' ppt-obj__editor--italic' : '') +
          (o.underline ? ' ppt-obj__editor--underline' : '');
        const objPreviewCls = (ui.previewAnimClass && ui.previewObjId === o.id) ? (' ' + ui.previewAnimClass) : '';
        const off = ui.objOffsets[o.id];
        const offStyle = (off && (off.dx || off.dy)) ? 'transform:translate(' + off.dx + 'px,' + off.dy + 'px);' : '';
        const handlesHtml = isSel
          ? '<span class="ppt-handle ppt-handle--rot" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--nw" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--n" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--ne" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--e" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--se" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--s" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--sw" aria-hidden="true"></span>' +
            '<span class="ppt-handle ppt-handle--w" aria-hidden="true"></span>'
          : '';
        return (
          '<div class="ppt-obj ppt-obj--editable' + (isSel ? ' is-selected' : '') + (o.grouped ? ' is-grouped' : '') + objPreviewCls + '" data-obj-id="' + escapeHtml(o.id) + '" style="z-index:' + (Number(o.zIndex) || 1) + ';' + offStyle + '" title="Klik om direct op de dia te typen · Rechtermuisknop voor objectmenu">' +
            handlesHtml +
            animOrderBadge +
            '<div class="ppt-obj__meta">' +
              '<span>' + escapeHtml(o.label) + '</span>' +
              '<span class="ppt-obj__meta-right">' +
                objBadgeHtml +
                '<button type="button" class="ppt-obj__drag" data-pobj-drag="' + escapeHtml(o.id) + '" aria-label="Versleep object op dia" title="Versleep object op dia">⠿</button>' +
              '</span>' +
            '</div>' +
            visualHtml +
            '<div class="' + editorCls + '" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" data-pedit-obj="' + escapeHtml(o.id) + '" data-placeholder="Klik om tekst toe te voegen" aria-label="' + escapeHtml(o.label) + ' direct op dia bewerken">' + escapeHtml(o.content) + '</div>' +
          '</div>'
        );
      }).join('');

      const slideComments = Array.isArray(sl.comments) ? sl.comments : [];
      const commentsListHtml = slideComments.length > 0
        ? '<div class="ppt-comments-list">' + slideComments.map(function (cm) {
            return '<div class="ppt-comment-item' + (cm.resolved ? ' is-resolved' : '') + '">' +
              '<span><strong>' + escapeHtml(cm.author || 'Student') + ':</strong> ' + escapeHtml(cm.text) + '</span>' +
              '<button type="button" class="sim-btn" data-pact="resolve-comment" data-val="' + escapeHtml(cm.id) + '" aria-pressed="' + Boolean(cm.resolved) + '">' + (cm.resolved ? '✓ Opgelost' : 'Oplossen') + '</button>' +
            '</div>';
          }).join('') + '</div>'
        : '<span class="ppt-comments-empty">Nog geen opmerkingen op deze dia.</span>';
      const commentsPaneHtml = ui.showComments
        ? '<div class="ppt-comments-bar" role="region" aria-label="Opmerkingen bij dia">' +
            '<div class="ppt-comments-bar__head">' +
              '<strong>Opmerkingen (Dia ' + (state.selectedSlideIndex + 1) + ' · ' + slideComments.length + ')</strong>' +
              '<button type="button" class="sim-btn" data-pact="toggle-comments">Sluiten</button>' +
            '</div>' +
            commentsListHtml +
            '<div class="ppt-comments-bar__form">' +
              '<input type="text" class="sim-input" style="flex:1 1 180px;" data-pinput="slide-comment" placeholder="Nieuwe opmerking bij deze dia..." aria-label="Nieuwe opmerking bij dia">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-pact="add-comment">Opmerking plaatsen</button>' +
            '</div>' +
          '</div>'
        : '';

      const findBarHtml = ui.findOpen
        ? '<div class="office-inline-dialog" role="region" aria-label="Zoeken in presentatie">' +
            '<div class="office-inline-dialog__row">' +
              '<label style="font-size:12px;font-weight:700;" for="ppt-find-inp">Zoeken in dia’s:</label>' +
              '<input id="ppt-find-inp" type="search" class="sim-input" style="flex:1 1 180px;" data-pinput="find-query" value="' + escapeHtml(ui.findQuery) + '" placeholder="Zoek op titel, inhoud of notities..." aria-label="Zoekterm presentatie">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-pact="find-next">Volgende zoeken</button>' +
              '<button type="button" class="sim-btn" data-pact="close-find" aria-label="Zoeken sluiten" title="Sluiten">✕</button>' +
            '</div>' +
          '</div>'
        : '';

      const shareDialogHtml = ui.shareOpen
        ? '<div class="office-inline-dialog" role="dialog" aria-modal="true" aria-label="Presentatie delen">' +
            '<div class="office-inline-dialog__head">' +
              '<strong>' + ico('share') + ' ‘' + escapeHtml(state.deckTitle) + '’ delen</strong>' +
              '<button type="button" class="sim-btn" data-pact="share-close" aria-label="Delen sluiten" title="Sluiten">✕</button>' +
            '</div>' +
            '<div class="office-inline-dialog__row">' +
              '<input type="text" class="sim-input" style="flex:1 1 200px;" data-pinput="share-recipient" placeholder="Voeg een naam, groep of e-mailadres toe" aria-label="Naam, groep of e-mailadres">' +
              '<select class="sim-select" data-pinput="share-perm" aria-label="Machtiging">' +
                '<option value="edit">Kan bewerken</option><option value="view">Kan weergeven</option>' +
              '</select>' +
            '</div>' +
            '<p class="word-share__info">Alleen personen in <strong>ROC van Amsterdam</strong> met de koppeling kunnen deze presentatie openen.</p>' +
            '<div class="office-inline-dialog__row">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-pact="share-send">Verzenden</button>' +
              '<button type="button" class="sim-btn" data-pact="share-copy">' + (ui.shareCopied ? '✓ Koppeling gekopieerd' : 'Koppeling kopiëren') + '</button>' +
            '</div>' +
          '</div>'
        : '';

      const hasSubtitleObj = sl.objects.some(function (o) {
        return o.type === 'text' && /ondertitel/i.test(String(o.label || ''));
      });
      const showSubtitle = (sl.layout === 'title' && !hasSubtitleObj) || Boolean(sl.subtitle);
      const subtitleHtml = showSubtitle
        ? '<input type="text" class="ppt-slide-subtitle-input" data-pinput="slide-subtitle" value="' + escapeHtml(sl.subtitle || '') + '" placeholder="Klik om ondertitel toe te voegen" aria-label="Ondertitel direct op de dia bewerken">'
        : '';

      const mainWorkspaceHtml = ui.viewMode === 'sorter'
        ? '<div class="ppt-sorter-grid" role="region" aria-label="Diasorteerder">' +
            state.slides.map(function (s, idx) {
              return (
                '<button type="button" class="ppt-sorter-card' + (idx === state.selectedSlideIndex ? ' is-selected' : '') + (s.hidden ? ' is-hidden-slide' : '') + '" draggable="true" data-slide-idx="' + idx + '"' + (idx === state.selectedSlideIndex ? ' aria-current="true"' : '') + '>' +
                  '<span class="sim-badge">Dia ' + (idx + 1) + ' · ' + escapeHtml(formatPptLabel('layout', s.layout)) + '</span>' +
                  '<strong>' + escapeHtml(s.title) + '</strong>' +
                  '<span>Sectie: ' + escapeHtml(s.section) + (s.transition !== 'none' ? ' · ' + escapeHtml(formatPptLabel('transition', s.transition)) : '') + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>'
        : '<div class="ppt-layout' + (ui.viewMode === 'reading' ? ' ppt-layout--reading' : '') + '">' +
            (ui.viewMode === 'reading' ? '' : '<div class="ppt-thumbs" role="navigation" aria-label="Dia-overzicht">' + thumbsHtml + '</div>') +
            '<div class="ppt-stage ppt-stage--desk">' +
              '<div class="ppt-canvas ppt-canvas--var-' + escapeHtml(ui.variant) + canvasThemeCls + '"' + canvasZoomStyle + '>' +
                '<span class="ppt-smart-guide ppt-smart-guide--v" data-role="ppt-guide-v" aria-hidden="true" style="display:' + (ui.smartGuideV ? 'block' : 'none') + ';"></span>' +
                '<span class="ppt-smart-guide ppt-smart-guide--h" data-role="ppt-guide-h" aria-hidden="true" style="display:' + (ui.smartGuideH ? 'block' : 'none') + ';"></span>' +
                (state.master.logoAdded ? renderMasterLogoHtml(state.master.theme) : '') +
                '<input type="text" class="ppt-slide-title-input" data-pinput="slide-title" value="' + escapeHtml(sl.title) + '" placeholder="Klik om titel toe te voegen" aria-label="Diatitel direct op de dia bewerken">' +
                subtitleHtml +
                '<div class="ppt-objects-grid">' + objsHtml + '</div>' +
                (sl.hasZoom ? '<div class="sim-badge sim-badge--ok">Overzichtszoom / interactieve dia-hyperlink actief</div>' : '') +
                ((state.master.footerText || state.master.showSlideNumbers)
                  ? '<div style="margin-top:auto;display:flex;justify-content:space-between;font-size:12px;opacity:0.85;"><span>' + escapeHtml(state.master.footerText) + '</span><span>' + (state.master.showSlideNumbers ? 'Dia ' + (state.selectedSlideIndex + 1) : '') + '</span></div>'
                  : '') +
              '</div>' +
              commentsPaneHtml +
              (obj
                ? '<div class="sim-panel-bar" style="border:1px solid var(--roc-border);border-radius:var(--radius-xs);">' +
                    '<strong data-pobj-label="true" style="white-space:nowrap;">Alt-tekst (' + escapeHtml(obj.label) + '):</strong>' +
                    '<input type="text" class="sim-input" style="flex:1 1 200px;" data-pinput="obj-alt" value="' + escapeHtml(obj.altText) + '" placeholder="Beschrijvende alt-tekst (min. ' + requiredAltMinLen + ' tekens)..." aria-label="Alt-tekst geselecteerd object">' +
                    '<button type="button" class="sim-btn" data-pact="save-obj">Alt-tekst opslaan</button>' +
                  '</div>'
                : '') +
              (ui.showNotes
                ? '<div class="ppt-notes-box">' +
                    '<div class="ppt-notes-head">' +
                      '<label for="ppt-notes" style="font-size:12px;font-weight:700;color:var(--roc-slate);">Sprekersnotities (Presentatorweergave)</label>' +
                      '<button type="button" class="sim-btn" data-pact="save-notes">Notities opslaan</button>' +
                    '</div>' +
                    '<textarea id="ppt-notes" class="ppt-notes-area" rows="2" data-pinput="notes" placeholder="Klik om notities toe te voegen...">' + escapeHtml(sl.notes) + '</textarea>' +
                  '</div>'
                : '') +
            '</div>' +
          '</div>';

      const canUndo = historyIdx > 0;
      const canRedo = historyIdx < history.length - 1;

      containerEl.innerHTML =
        '<div class="sim-app" data-ppt-root="true" tabindex="-1" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar">' +
            '<div class="sim-titlebar__left">' +
              '<span class="sim-autosave-pill"><span class="sim-autosave-dot" aria-hidden="true"></span>Automatisch opslaan: Aan</span>' +
              '<span class="sim-qat" role="toolbar" aria-label="Werkbalk Snelle toegang">' +
                '<button type="button" class="sim-qat__btn" data-pact="qat-save" title="Opslaan (Ctrl+S)" aria-label="Opslaan (Ctrl+S)">' + ico('save') + '</button>' +
                '<button type="button" class="sim-qat__btn" data-pact="qat-undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken (Ctrl+Z)"' + (canUndo ? '' : ' disabled') + '>' + ico('undo') + '</button>' +
                '<button type="button" class="sim-qat__btn" data-pact="qat-redo" title="Opnieuw (Ctrl+Y)" aria-label="Opnieuw (Ctrl+Y)"' + (canRedo ? '' : ' disabled') + '>' + ico('redo') + '</button>' +
                '<span class="sim-qat__sep" aria-hidden="true"></span>' +
              '</span>' +
              '<span class="sim-titlebar__title">' + escapeHtml(state.deckTitle) + ' — ' + DISPLAY_NAME + '</span>' +
              (ui.savedFlag ? '<span class="sim-saved-flag" data-ppt-saved="true">' + escapeHtml(ui.savedFlag) + '</span>' : '') +
            '</div>' +
            '<div class="sim-titlebar__meta">' +
              '<button type="button" class="sim-titlebar__search ppt-title-search" data-pact="toggle-find" aria-expanded="' + ui.findOpen + '" title="Zoeken in dia’s (Ctrl+F)" aria-label="Zoeken in dia’s (Ctrl+F)">' + ico('search') + '<span>Zoeken</span></button>' +
              (state.master.logoAdded ? '<span>Diamodel-logo actief</span>' : '') +
              '<span class="sim-profile-badge" aria-hidden="true">MBO</span>' +
            '</div>' +
          '</div>' +
          '<div class="sim-ribbon-bar">' +
            '<div class="sim-ribbon-tabs" role="tablist" aria-label="PowerPoint-lint">' +
              tabsHtml +
              '<div class="sim-tabbar-actions">' +
                '<button type="button" class="sim-comments-btn" data-pact="toggle-comments" aria-pressed="' + ui.showComments + '" title="Opmerkingen weergeven of verbergen" aria-label="Opmerkingen">' + ico('comment') + '<span>Opmerkingen</span></button>' +
                '<button type="button" class="sim-share-btn" data-pact="share-deck" aria-expanded="' + ui.shareOpen + '" title="Presentatie delen via OneDrive" aria-label="Delen">' + ico('share') + '<span>Delen</span></button>' +
              '</div>' +
            '</div>' +
            topMenuPortalHtml +
          '</div>' +
          renderToolbar() +
          findBarHtml +
          shareDialogHtml +
          renderPresenterOverlay() +
          renderA11yPanel() +
          mainWorkspaceHtml +
          renderContextMenu() +
          '<div class="sim-statusbar">' +
            '<span>Dia ' + (state.selectedSlideIndex + 1) + ' van ' + state.slides.length + ' · Nederlands (Nederland) · Thema: ' + escapeHtml(formatPptLabel('theme', state.master.theme)) + '</span>' +
            '<div class="sim-statusbar__right">' +
              '<button type="button" class="sim-viewbtn" data-pact="toggle-notes" aria-pressed="' + ui.showNotes + '" title="Sprekersnotities tonen of verbergen" aria-label="Notities">Notities</button>' +
              '<button type="button" class="sim-viewbtn" data-pact="view-mode" data-val="normal" aria-pressed="' + (ui.viewMode === 'normal') + '" title="Normaal" aria-label="Weergave: Normaal">' + ico('viewNormal') + '</button>' +
              '<button type="button" class="sim-viewbtn" data-pact="view-mode" data-val="sorter" aria-pressed="' + (ui.viewMode === 'sorter') + '" title="Diasorteerder" aria-label="Weergave: Diasorteerder">' + ico('viewSorter') + '</button>' +
              '<button type="button" class="sim-viewbtn" data-pact="view-mode" data-val="reading" aria-pressed="' + (ui.viewMode === 'reading') + '" title="Leesweergave" aria-label="Weergave: Leesweergave">' + ico('viewReading') + '</button>' +
              '<button type="button" class="sim-viewbtn" data-pact="start-slideshow" aria-pressed="' + ui.presenterActive + '" title="Diavoorstelling (F5)" aria-label="Diavoorstelling starten (F5)">' + ico('play') + '</button>' +
              '<span class="sim-zoom" aria-label="In- en uitzoomen">' +
                '<button type="button" class="sim-zoom__btn" data-pact="zoom-step" data-val="-10" title="Uitzoomen" aria-label="Uitzoomen">−</button>' +
                '<input type="range" class="sim-zoom__range" data-pinput="zoom-range" min="50" max="200" step="10" value="' + ui.zoom + '" aria-label="Zoomniveau dia">' +
                '<button type="button" class="sim-zoom__btn" data-pact="zoom-step" data-val="10" title="Inzoomen" aria-label="Inzoomen">+</button>' +
                '<span class="sim-zoom__pct" data-ppt-zoom="true">' + ui.zoom + '%</span>' +
              '</span>' +
            '</div>' +
          '</div>' +
        '</div>';

      wireEvents();
      if (ui.focusFind) {
        ui.focusFind = false;
        const findInp = containerEl.querySelector('[data-pinput="find-query"]');
        if (findInp) {
          findInp.focus();
          findInp.select();
        }
      } else if (ui.focusAlt) {
        ui.focusAlt = false;
        const altInp = containerEl.querySelector('[data-pinput="obj-alt"]');
        if (altInp) {
          altInp.focus();
          altInp.select();
        }
      } else if (ui.focusObjId) {
        const oidFocus = ui.focusObjId;
        ui.focusObjId = null;
        const edEl = containerEl.querySelector('[data-pedit-obj="' + oidFocus + '"]');
        if (edEl && typeof edEl.focus === 'function') {
          edEl.focus();
        }
      } else if (ui.presenterActive) {
        const presEl = containerEl.querySelector('.ppt-presenter-overlay');
        if (presEl && typeof presEl.focus === 'function') {
          presEl.focus({ preventScroll: true });
        }
      }
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-ppt-root="true"]');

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

      const dropBtns = containerEl.querySelectorAll('[data-pdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-pdrop');
          ui.contextMenu = null;
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const tabBtns = containerEl.querySelectorAll('[data-ptab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const tid = this.getAttribute('data-ptab');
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

      const thumbBtns = containerEl.querySelectorAll('[data-slide-idx]');
      for (let i = 0; i < thumbBtns.length; i += 1) {
        thumbBtns[i].addEventListener('click', function () {
          state.selectedSlideIndex = Number(this.getAttribute('data-slide-idx'));
          const sl = curSlide();
          state.selectedObjectId = sl.objects[0] ? sl.objects[0].id : null;
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        });
        thumbBtns[i].addEventListener('dblclick', function () {
          if (ui.viewMode === 'sorter') {
            state.selectedSlideIndex = Number(this.getAttribute('data-slide-idx'));
            ui.viewMode = 'normal';
            render();
          }
        });
        thumbBtns[i].addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const idx = Number(this.getAttribute('data-slide-idx'));
          state.selectedSlideIndex = idx;
          const sl = curSlide();
          state.selectedObjectId = sl.objects[0] ? sl.objects[0].id : null;
          const rect = rootApp ? rootApp.getBoundingClientRect() : containerEl.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 250)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 280)));
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), targetType: 'slide', slideIdx: idx };
          render();
        });
        thumbBtns[i].addEventListener('dragstart', function (ev) {
          const idx = Number(this.getAttribute('data-slide-idx'));
          ui.dragSlideIdx = idx;
          ui.contextMenu = null;
          this.classList.add('is-dragging');
          if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', String(idx));
            ev.dataTransfer.effectAllowed = 'move';
          }
        });
        thumbBtns[i].addEventListener('dragover', function (ev) {
          ev.preventDefault();
          if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
          this.classList.add('is-drop-target');
        });
        thumbBtns[i].addEventListener('dragleave', function () {
          this.classList.remove('is-drop-target');
        });
        thumbBtns[i].addEventListener('drop', function (ev) {
          ev.preventDefault();
          this.classList.remove('is-drop-target');
          const rawFrom = ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : '';
          const fromIdx = rawFrom !== '' ? Number(rawFrom) : ui.dragSlideIdx;
          const toIdx = Number(this.getAttribute('data-slide-idx'));
          ui.dragSlideIdx = null;
          if (!Number.isFinite(fromIdx) || !Number.isFinite(toIdx) || fromIdx === toIdx) return;
          if (fromIdx < 0 || fromIdx >= state.slides.length || toIdx < 0 || toIdx >= state.slides.length) return;
          const moved = state.slides.splice(fromIdx, 1)[0];
          state.slides.splice(toIdx, 0, moved);
          state.selectedSlideIndex = toIdx;
          state.selectedObjectId = moved.objects[0] ? moved.objects[0].id : null;
          state.reordered = true;
          state.slideReordered = true;
          sync('Dia ' + (fromIdx + 1) + ' versleept naar positie ' + (toIdx + 1) + '.', 'success');
        });
        thumbBtns[i].addEventListener('dragend', function () {
          ui.dragSlideIdx = null;
          const allThumbs = containerEl.querySelectorAll('[data-slide-idx]');
          for (let t = 0; t < allThumbs.length; t += 1) {
            allThumbs[t].classList.remove('is-dragging');
            allThumbs[t].classList.remove('is-drop-target');
          }
        });
      }

      const dragGrips = containerEl.querySelectorAll('[data-pobj-drag]');
      for (let i = 0; i < dragGrips.length; i += 1) {
        dragGrips[i].addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const oid = this.getAttribute('data-pobj-drag');
          if (!oid) return;
          closePopupsInPlace();
          selectObjInPlace(oid);
          const curOff = ui.objOffsets[oid] || { dx: 0, dy: 0 };
          let minDx = -140;
          let maxDx = 140;
          let minDy = -90;
          let maxDy = 90;
          const canvasEl = containerEl.querySelector('.ppt-canvas');
          const objEl = containerEl.querySelector('.ppt-obj[data-obj-id="' + oid + '"]');
          if (canvasEl && objEl && typeof canvasEl.getBoundingClientRect === 'function' && typeof objEl.getBoundingClientRect === 'function') {
            const cRect = canvasEl.getBoundingClientRect();
            const oRect = objEl.getBoundingClientRect();
            if (cRect.width > 0 && oRect.width > 0) {
              const baseLeft = oRect.left - (curOff.dx || 0);
              const baseRight = oRect.right - (curOff.dx || 0);
              const baseTop = oRect.top - (curOff.dy || 0);
              const baseBottom = oRect.bottom - (curOff.dy || 0);
              minDx = Math.min(0, Math.round(cRect.left + 8 - baseLeft));
              maxDx = Math.max(0, Math.round(cRect.right - 8 - baseRight));
              minDy = Math.min(0, Math.round(cRect.top + 8 - baseTop));
              maxDy = Math.max(0, Math.round(cRect.bottom - 8 - baseBottom));
            }
          }
          ui.draggingObj = {
            id: oid,
            startX: ev.clientX || 0,
            startY: ev.clientY || 0,
            origDx: curOff.dx || 0,
            origDy: curOff.dy || 0,
            minDx,
            maxDx,
            minDy,
            maxDy,
            moved: false,
          };
        });
        dragGrips[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
        });
      }

      const presSlideEl = containerEl.querySelector('[data-ppt-pres-slide="true"]');
      if (presSlideEl) {
        const updateLaserFromEvent = function (ev) {
          if (!ui.laserActive) return;
          let x = 50;
          let y = 50;
          if (typeof presSlideEl.getBoundingClientRect === 'function') {
            const r = presSlideEl.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              x = Math.max(2, Math.min(98, Math.round((((ev.clientX || 0) - r.left) / r.width) * 1000) / 10));
              y = Math.max(2, Math.min(98, Math.round((((ev.clientY || 0) - r.top) / r.height) * 1000) / 10));
            }
          }
          ui.laserPos = { x, y, visible: true };
          const dotEl = containerEl.querySelector('[data-role="ppt-laser-dot"]');
          if (dotEl && dotEl.style) {
            dotEl.style.display = 'block';
            dotEl.style.left = x + '%';
            dotEl.style.top = y + '%';
          }
        };
        presSlideEl.addEventListener('mousemove', updateLaserFromEvent);
        presSlideEl.addEventListener('mouseenter', updateLaserFromEvent);
        presSlideEl.addEventListener('mouseleave', function () {
          if (!ui.laserActive) return;
          ui.laserPos.visible = false;
          const dotEl = containerEl.querySelector('[data-role="ppt-laser-dot"]');
          if (dotEl && dotEl.style) {
            dotEl.style.display = 'none';
          }
        });
      }

      // Direct-on-slide object containers & contenteditable text boxes
      const objEls = containerEl.querySelectorAll('.ppt-obj[data-obj-id]');
      for (let i = 0; i < objEls.length; i += 1) {
        objEls[i].addEventListener('mousedown', function () {
          closePopupsInPlace();
          selectObjInPlace(this.getAttribute('data-obj-id'));
        });
        objEls[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
        });
        objEls[i].addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          state.selectedObjectId = this.getAttribute('data-obj-id');
          const rect = rootApp ? rootApp.getBoundingClientRect() : containerEl.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 250)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 260)));
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), targetType: 'object' };
          render();
        });
      }

      const objEdits = containerEl.querySelectorAll('[data-pedit-obj]');
      for (let i = 0; i < objEdits.length; i += 1) {
        objEdits[i].addEventListener('focus', function () {
          closePopupsInPlace();
          selectObjInPlace(this.getAttribute('data-pedit-obj'));
        });
        objEdits[i].addEventListener('input', function () {
          const oid = this.getAttribute('data-pedit-obj');
          const sl = curSlide();
          const targetObj = sl && sl.objects.find(function (o) { return o.id === oid; });
          if (!targetObj) return;
          targetObj.content = (this.textContent || '').replace(/\r?\n/g, '\n');
          if (targetObj.type === 'table' || targetObj.type === 'smartart') {
            const visEl = containerEl.querySelector('[data-pvisual="' + oid + '"]');
            if (visEl) {
              const renderedVis = renderObjectRichVisual(targetObj);
              const innerMatch = renderedVis.match(/^<div[^>]*>([\s\S]*)<\/div>$/);
              if (innerMatch) visEl.innerHTML = innerMatch[1];
            }
          }
          evaluateLive();
        });
        objEdits[i].addEventListener('keydown', function (ev) {
          const mod = ev.ctrlKey || ev.metaKey;
          const k = String(ev.key || '').toLowerCase();
          if (mod && !ev.altKey && (k === 'b' || k === 'i' || k === 'u')) {
            ev.preventDefault();
            ev.stopPropagation();
            const oid = this.getAttribute('data-pedit-obj');
            const slCur = curSlide();
            const targetObj = slCur && slCur.objects.find(function (o) { return o.id === oid; });
            if (!targetObj) return;
            const propMap = { b: 'bold', i: 'italic', u: 'underline' };
            const prop = propMap[k];
            targetObj.content = (this.textContent || '').replace(/\r?\n/g, '\n');
            targetObj[prop] = !targetObj[prop];
            state.selectedObjectId = oid;
            ui.focusObjId = oid;
            sync('Tekstopmaak van "' + targetObj.label + '" bijgewerkt (Ctrl+' + k.toUpperCase() + ').', 'info');
          }
        });
        objEdits[i].addEventListener('paste', function (ev) {
          ev.preventDefault();
          const txt = (ev.clipboardData && ev.clipboardData.getData('text/plain')) || '';
          const oid = this.getAttribute('data-pedit-obj');
          const sl = curSlide();
          const targetObj = sl && sl.objects.find(function (o) { return o.id === oid; });
          const cur = this.textContent || '';
          const sel = getSelectionOffsets(this);
          const nextVal = cur.slice(0, sel.start) + txt + cur.slice(sel.end);
          this.textContent = nextVal;
          setCaretOffset(this, sel.start + txt.length);
          if (targetObj) {
            targetObj.content = nextVal;
            evaluateLive();
          }
        });
        objEdits[i].addEventListener('blur', function () {
          recordHistory();
        });
      }

      // Context menu actions
      const ctxBtns = containerEl.querySelectorAll('[data-pctx]');
      for (let i = 0; i < ctxBtns.length; i += 1) {
        ctxBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-pctx');
          const val = this.getAttribute('data-val');
          const sl = curSlide();
          const obj = curObj();
          ui.contextMenu = null;
          if (act === 'add-slide') {
            addNewSlide();
          } else if (act === 'dup-slide') {
            duplicateCurrentSlide();
          } else if (act === 'toggle-hide') {
            sl.hidden = !sl.hidden;
            sync(sl.hidden ? 'Dia verborgen via contextmenu.' : 'Dia weer zichtbaar gemaakt.');
          } else if (act === 'move-up' && state.selectedSlideIndex > 0) {
            const tmp = state.slides[state.selectedSlideIndex - 1];
            state.slides[state.selectedSlideIndex - 1] = sl;
            state.slides[state.selectedSlideIndex] = tmp;
            state.selectedSlideIndex -= 1;
            state.reordered = true;
            state.slideReordered = true;
            sync('Diavolgorde aangepast (omhoog verplaatst).');
          } else if (act === 'move-down' && state.selectedSlideIndex < state.slides.length - 1) {
            const tmp = state.slides[state.selectedSlideIndex + 1];
            state.slides[state.selectedSlideIndex + 1] = sl;
            state.slides[state.selectedSlideIndex] = tmp;
            state.selectedSlideIndex += 1;
            state.reordered = true;
            state.slideReordered = true;
            sync('Diavolgorde aangepast (omlaag verplaatst).');
          } else if (act === 'transition') {
            sl.transition = val;
            sync('Dia-overgang "' + formatPptLabel('transition', val) + '" toegepast via contextmenu.');
          } else if (act === 'align-obj' && obj) {
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].aligned = true;
              ui.objOffsets[sl.objects[k].id] = { dx: 0, dy: 0 };
            }
            sync('Objecten op deze dia strak uitgelijnd via contextmenu.');
          } else if (act === 'group-objs') {
            if (sl.objects.length < 2) {
              recordErr('Voeg eerst minimaal 2 objecten op deze dia toe voordat je ze kunt groeperen.');
              return;
            }
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].grouped = true;
            }
            sync('Objecten op de dia gegroepeerd via contextmenu.');
          } else if (act === 'animate' && obj) {
            obj.animation = val;
            sync('Animatie "' + displayAnimLabel(val) + '" gekoppeld aan ' + obj.label + ' via contextmenu.');
          } else if (act === 'edit-alt') {
            ui.focusAlt = true;
            render();
          } else if (act === 'delete-obj' && obj) {
            sl.objects = sl.objects.filter(function (o) { return o.id !== obj.id; });
            state.selectedObjectId = sl.objects[0] ? sl.objects[0].id : null;
            sync('Object "' + obj.label + '" verwijderd van de dia.');
          }
        });
      }

      if (rootApp) {
        rootApp.addEventListener('click', function () {
          if (ui.contextMenu || ui.openMenu) {
            ui.contextMenu = null;
            ui.openMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          const mod = ev.ctrlKey || ev.metaKey;
          const k = String(ev.key || '').toLowerCase();
          if (mod && !ev.altKey && k === 's') {
            ev.preventDefault();
            recordHistory();
            ui.savedFlag = 'Opgeslagen in OneDrive';
            render();
            evaluateLive('Presentatie opgeslagen in OneDrive (Ctrl+S).', 'success');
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
          if (ev.key === 'Escape' && (ui.contextMenu || ui.openMenu || ui.presenterActive || ui.findOpen || ui.shareOpen)) {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.findOpen = false;
            ui.shareOpen = false;
            if (ui.presenterActive) {
              stopPresenterTimer();
              ui.presenterActive = false;
              ui.laserActive = false;
              ui.laserPos = { x: 50, y: 50, visible: false };
              ui.slideshowAnimStep = 0;
              ui.slideshowLastAnimObjId = '';
            }
            render();
            return;
          }
          if (ui.presenterActive) {
            if (ev.key === ' ') {
              ev.preventDefault();
              stepSlideshowAnimation();
              return;
            }
            if (ev.key === 'ArrowRight' || ev.key === 'PageDown') {
              ev.preventDefault();
              if (ui.presenterIdx < state.slides.length - 1) {
                ui.presenterIdx += 1;
                ui.slideshowAnimStep = 0;
                ui.slideshowLastAnimObjId = '';
                render();
              }
              return;
            }
            if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
              ev.preventDefault();
              if (ui.presenterIdx > 0) {
                ui.presenterIdx -= 1;
                ui.slideshowAnimStep = 0;
                ui.slideshowLastAnimObjId = '';
                render();
              }
              return;
            }
          }
          const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (ev.target && ev.target.isContentEditable)) return;
          if (ev.key === 'F5') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            startSlideshow(ev.shiftKey ? state.selectedSlideIndex : 0);
            return;
          }
          if (mod && k === 'z') {
            ev.preventDefault();
            if (ev.shiftKey) doRedo();
            else doUndo();
          } else if (mod && k === 'y') {
            ev.preventDefault();
            doRedo();
          } else if (mod && k === 'm') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            addNewSlide();
          } else if (mod && k === 'd') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            if (curObj()) duplicateSelectedObject();
            else duplicateCurrentSlide();
          } else if (mod && !ev.altKey && k === 'g') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            if (ev.shiftKey) ungroupSlideObjects();
            else groupSlideObjects();
          } else if (mod && !ev.altKey && k === 'k') {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            addSlideZoomOrLink();
          }
        });
      }

      const titleInp = containerEl.querySelector('[data-pinput="slide-title"]');
      if (titleInp) {
        titleInp.addEventListener('click', function (ev) {
          ev.stopPropagation();
          closePopupsInPlace();
        });
        titleInp.addEventListener('input', function () {
          curSlide().title = this.value;
          const activeThumbTitle = containerEl.querySelector('.ppt-thumb[data-slide-idx="' + state.selectedSlideIndex + '"] strong');
          if (activeThumbTitle) {
            activeThumbTitle.textContent = (state.selectedSlideIndex + 1) + '. ' + (this.value || 'Naamloze dia');
          }
          evaluateLive();
        });
        titleInp.addEventListener('change', function () {
          curSlide().title = this.value.trim() || curSlide().title;
          recordHistory();
          evaluateLive('Diatitel bijgewerkt.');
        });
        titleInp.addEventListener('blur', function () {
          recordHistory();
        });
      }

      const subtitleInp = containerEl.querySelector('[data-pinput="slide-subtitle"]');
      if (subtitleInp) {
        subtitleInp.addEventListener('click', function (ev) {
          ev.stopPropagation();
          closePopupsInPlace();
        });
        subtitleInp.addEventListener('input', function () {
          curSlide().subtitle = this.value;
          const activeThumbBar = containerEl.querySelector('.ppt-thumb[data-slide-idx="' + state.selectedSlideIndex + '"] .ppt-thumb__mini-bar');
          if (activeThumbBar && curSlide().layout === 'title') {
            activeThumbBar.textContent = (this.value || 'Ondertitel').slice(0, 22);
          }
          evaluateLive();
        });
        subtitleInp.addEventListener('change', function () {
          curSlide().subtitle = this.value.trim();
          recordHistory();
          evaluateLive('Ondertitel bijgewerkt.');
        });
        subtitleInp.addEventListener('blur', function () {
          recordHistory();
        });
      }

      const notesArea = containerEl.querySelector('[data-pinput="notes"]');
      if (notesArea) {
        notesArea.addEventListener('input', function () {
          curSlide().notes = this.value;
          evaluateLive();
        });
        notesArea.addEventListener('change', function () {
          recordHistory();
        });
        notesArea.addEventListener('blur', function () {
          recordHistory();
        });
      }

      const altInpLive = containerEl.querySelector('[data-pinput="obj-alt"]');
      if (altInpLive) {
        altInpLive.addEventListener('input', function () {
          const obj = curObj();
          if (obj) {
            obj.altText = this.value.trim();
            const badgeEl = containerEl.querySelector('[data-pobj-badge="' + obj.id + '"]');
            if (badgeEl) {
              const needsAlt = objectNeedsAltText(obj, cfg);
              const altLen = obj.altText.length;
              const altOk = altLen >= requiredAltMinLen;
              const parts = [];
              if (needsAlt) {
                parts.push(altOk ? 'Alt-tekst OK' : (altLen > 0 ? 'Alt-tekst te kort (' + altLen + '/' + requiredAltMinLen + ')' : 'Geen alt-tekst'));
              } else if (obj.altText) {
                parts.push('Alt-tekst OK');
              }
              if (obj.aligned) parts.push('Uitgelijnd');
              if (obj.grouped) parts.push('Gegroepeerd');
              if (obj.animation && obj.animation !== 'none') parts.push('Animatie: ' + displayAnimLabel(obj.animation));
              badgeEl.textContent = parts.join(' · ');
              badgeEl.classList.toggle('sim-badge--ok', !needsAlt || altOk);
              badgeEl.classList.toggle('sim-badge--warn', needsAlt && !altOk);
            }
            evaluateLive();
          }
        });
        altInpLive.addEventListener('blur', function () {
          recordHistory();
        });
        altInpLive.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const saveBtn = containerEl.querySelector('[data-pact="save-obj"]');
            if (saveBtn) saveBtn.click();
          }
        });
      }

      const slideCommentInp = containerEl.querySelector('[data-pinput="slide-comment"]');
      if (slideCommentInp) {
        slideCommentInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        slideCommentInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-pact="add-comment"]');
            if (btn) btn.click();
          }
        });
      }

      const secInp = containerEl.querySelector('[data-pinput="section"]');
      if (secInp) {
        secInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-pact="set-section"]');
            if (btn) btn.click();
          }
        });
      }

      const mfInp = containerEl.querySelector('[data-pinput="master-footer"]');
      if (mfInp) {
        mfInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-pact="save-master-footer"]');
            if (btn) btn.click();
          }
        });
      }

      const hoInp = containerEl.querySelector('[data-pinput="handout-header"]');
      if (hoInp) {
        hoInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-pact="save-handout"]');
            if (btn) btn.click();
          }
        });
      }

      const zoomRange = containerEl.querySelector('[data-pinput="zoom-range"]');
      if (zoomRange) {
        zoomRange.addEventListener('input', function () {
          ui.zoom = Math.max(50, Math.min(200, parseInt(this.value, 10) || 100));
          const canvasEl = containerEl.querySelector('.ppt-canvas');
          if (canvasEl) canvasEl.style.fontSize = ui.zoom === 100 ? '' : ui.zoom + '%';
          const pctEl = containerEl.querySelector('[data-ppt-zoom="true"]');
          if (pctEl) pctEl.textContent = ui.zoom + '%';
        });
      }

      const findQueryInp = containerEl.querySelector('[data-pinput="find-query"]');
      if (findQueryInp) {
        findQueryInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        findQueryInp.addEventListener('input', function () { ui.findQuery = this.value; });
        findQueryInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-pact="find-next"]');
            if (btn) btn.click();
          }
        });
      }

      const shareRecInp = containerEl.querySelector('[data-pinput="share-recipient"]');
      if (shareRecInp) {
        shareRecInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
      }

      function runSlideFind(queryStr) {
        const needle = String(queryStr || '').trim().toLowerCase();
        if (!needle) {
          if (api && typeof api.showFeedback === 'function') {
            api.showFeedback('Vul eerst een zoekterm in om in de dia’s te zoeken.', 'info');
          }
          return -1;
        }
        for (let step = 1; step <= state.slides.length; step += 1) {
          const idx = (state.selectedSlideIndex + step) % state.slides.length;
          const cand = state.slides[idx];
          const objText = (cand.objects || []).map(function (o) {
            return (o.label || '') + ' ' + (o.content || '') + ' ' + (o.altText || '');
          }).join(' ');
          const hay = [cand.title || '', cand.subtitle || '', cand.notes || '', cand.section || '', objText].join(' ').toLowerCase();
          if (hay.indexOf(needle) !== -1) {
            state.selectedSlideIndex = idx;
            state.selectedObjectId = cand.objects && cand.objects[0] ? cand.objects[0].id : null;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Overeenkomst voor "' + queryStr.trim() + '" gevonden op dia ' + (idx + 1) + ' (' + cand.title + ').', 'info');
            }
            return idx;
          }
        }
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('Geen dia gevonden met "' + queryStr.trim() + '".', 'info');
        }
        return -1;
      }

      const actBtns = containerEl.querySelectorAll('[data-pact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-pact');
          const val = this.getAttribute('data-val');
          const sl = curSlide();
          const obj = curObj();
          ui.openMenu = null;
          ui.contextMenu = null;

          if (act === 'qat-save') {
            ui.savedFlag = 'Opgeslagen in OneDrive';
            render();
            evaluateLive('Presentatie opgeslagen in OneDrive (Ctrl+S).', 'success');
          } else if (act === 'obj-fmt' && obj) {
            if (val === 'bold' || val === 'italic' || val === 'underline') {
              obj[val] = !obj[val];
              sync('Tekstopmaak van "' + obj.label + '" bijgewerkt.', 'info');
            }
          } else if (act === 'toggle-section') {
            if (val) {
              ui.collapsedSections[val] = !ui.collapsedSections[val];
              render();
            }
          } else if (act === 'preview-effect') {
            if (val === 'transition') {
              if (!sl.transition || sl.transition === 'none') {
                if (api && typeof api.showFeedback === 'function') {
                  api.showFeedback('Kies eerst een dia-overgang (zoals Vervagen, Duwen of Morph) om een voorbeeld af te spelen.', 'info');
                }
                return;
              }
              stopPreviewTimer();
              ui.previewAnimClass = 'ppt-anim-preview--' + sl.transition;
              ui.previewObjId = '';
              render();
              ui.previewTimer = setTimeout(function () {
                ui.previewTimer = null;
                if (destroyed) return;
                const cls = ui.previewAnimClass;
                ui.previewAnimClass = '';
                ui.previewObjId = '';
                const cEl = containerEl.querySelector('.ppt-canvas');
                if (cEl && cls) cEl.classList.remove(cls);
              }, 550);
              evaluateLive('Voorbeeld van dia-overgang "' + formatPptLabel('transition', sl.transition) + '" afgespeeld.', 'info');
            } else {
              const targetAnimObj = (obj && obj.animation && obj.animation !== 'none')
                ? obj
                : sl.objects.find(function (o) { return o.animation && o.animation !== 'none'; });
              if (!targetAnimObj) {
                if (api && typeof api.showFeedback === 'function') {
                  api.showFeedback('Kies eerst een objectanimatie (zoals Verschijnen, Vervagen of Binnenvliegen) om een voorbeeld af te spelen.', 'info');
                }
                return;
              }
              stopPreviewTimer();
              ui.previewAnimClass = 'ppt-anim-preview--' + targetAnimObj.animation;
              ui.previewObjId = targetAnimObj.id;
              render();
              ui.previewTimer = setTimeout(function () {
                ui.previewTimer = null;
                if (destroyed) return;
                const cls = ui.previewAnimClass;
                const targetId = ui.previewObjId;
                ui.previewAnimClass = '';
                ui.previewObjId = '';
                const oEl = targetId ? containerEl.querySelector('.ppt-obj[data-obj-id="' + targetId + '"]') : null;
                if (oEl && cls) oEl.classList.remove(cls);
              }, 550);
              evaluateLive('Voorbeeld van animatie "' + displayAnimLabel(targetAnimObj.animation) + '" op "' + targetAnimObj.label + '" afgespeeld.', 'info');
            }
          } else if (act === 'variant') {
            ui.variant = val || 'orange';
            render();
            evaluateLive('Kleurvariant van het diathema gewijzigd.', 'info');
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
            const qEl = containerEl.querySelector('[data-pinput="find-query"]');
            ui.findQuery = qEl ? qEl.value : ui.findQuery;
            runSlideFind(ui.findQuery);
          } else if (act === 'qat-undo') {
            doUndo();
          } else if (act === 'qat-redo') {
            doRedo();
          } else if (act === 'toggle-comments') {
            ui.showComments = !ui.showComments;
            render();
          } else if (act === 'add-comment') {
            const cInp = containerEl.querySelector('[data-pinput="slide-comment"]');
            const txt = cInp ? cInp.value.trim() : '';
            if (!txt) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Typ eerst een opmerking voordat je deze plaatst.', 'info');
              }
              return;
            }
            if (!Array.isArray(sl.comments)) sl.comments = [];
            sl.comments.push({
              id: 'cm_' + (sl.comments.length + 1) + '_' + Date.now().toString(36).slice(-3),
              author: 'Student',
              text: txt,
              resolved: false,
            });
            sync('Opmerking toegevoegd bij dia ' + (state.selectedSlideIndex + 1) + '.', 'info');
          } else if (act === 'resolve-comment' && val) {
            if (Array.isArray(sl.comments)) {
              const targetCm = sl.comments.find(function (cm) { return cm.id === val; });
              if (targetCm) {
                targetCm.resolved = !targetCm.resolved;
                sync(targetCm.resolved ? 'Opmerking gemarkeerd als opgelost.' : 'Opmerking heropend.', 'info');
              }
            }
          } else if (act === 'share-deck') {
            ui.shareOpen = !ui.shareOpen;
            ui.shareCopied = false;
            if (ui.shareOpen) ui.findOpen = false;
            render();
          } else if (act === 'share-close') {
            ui.shareOpen = false;
            render();
          } else if (act === 'share-copy') {
            ui.shareCopied = true;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Koppeling naar "' + state.deckTitle + '" (ROC van Amsterdam) gekopieerd.', 'success');
            }
          } else if (act === 'share-send') {
            const recEl = containerEl.querySelector('[data-pinput="share-recipient"]');
            const permEl = containerEl.querySelector('[data-pinput="share-perm"]');
            const who = recEl ? recEl.value.trim() : '';
            const permLbl = permEl && permEl.value === 'view' ? 'Kan weergeven' : 'Kan bewerken';
            ui.shareOpen = false;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback(
                who
                  ? 'Presentatie "' + state.deckTitle + '" gedeeld met ' + who + ' (' + permLbl + ').'
                  : 'Deelinstellingen voor "' + state.deckTitle + '" bijgewerkt (' + permLbl + ').',
                'success',
              );
            }
          } else if (act === 'start-slideshow') {
            startSlideshow(state.selectedSlideIndex);
          } else if (act === 'zoom-step') {
            ui.zoom = Math.max(50, Math.min(200, (Number(ui.zoom) || 100) + (Number(val) || 0)));
            render();
          } else if (act === 'add-slide') {
            addNewSlide();
          } else if (act === 'add-slide-layout') {
            addNewSlide(val || 'content');
          } else if (act === 'set-layout') {
            sl.layout = val || 'content';
            sync('Dia-indeling gewijzigd naar ' + formatPptLabel('layout', sl.layout) + '.');
          } else if (act === 'set-theme' || act === 'theme') {
            state.master.theme = val || 'default';
            sync('Diamodel-thema gewijzigd naar ' + formatPptLabel('theme', state.master.theme) + ' — kleuren en huisstijl worden direct op alle dia’s consistent toegepast.');
          } else if (act === 'view-mode') {
            ui.viewMode = (val === 'sorter' || val === 'reading') ? val : 'normal';
            const modeLabel = ui.viewMode === 'sorter' ? 'Diasorteerder' : (ui.viewMode === 'reading' ? 'Leesweergave' : 'Normaal');
            render();
            evaluateLive('Weergave gewijzigd naar ' + modeLabel + '.');
          } else if (act === 'toggle-guides') {
            ui.showGuides = !ui.showGuides;
            sync(ui.showGuides ? 'Hulplijnen op de dia weergegeven.' : 'Hulplijnen verborgen.');
          } else if (act === 'toggle-notes') {
            ui.showNotes = !ui.showNotes;
            sync(ui.showNotes ? 'Sprekersnotities zichtbaar gemaakt.' : 'Sprekersnotities verborgen.');
          } else if (act === 'dup-slide') {
            duplicateCurrentSlide();
          } else if (act === 'move-up') {
            if (state.selectedSlideIndex > 0) {
              const tmp = state.slides[state.selectedSlideIndex - 1];
              state.slides[state.selectedSlideIndex - 1] = sl;
              state.slides[state.selectedSlideIndex] = tmp;
              state.selectedSlideIndex -= 1;
              state.reordered = true;
              state.slideReordered = true;
              sync('Diavolgorde aangepast (omhoog verplaatst).');
            }
          } else if (act === 'move-down') {
            if (state.selectedSlideIndex < state.slides.length - 1) {
              const tmp = state.slides[state.selectedSlideIndex + 1];
              state.slides[state.selectedSlideIndex + 1] = sl;
              state.slides[state.selectedSlideIndex] = tmp;
              state.selectedSlideIndex += 1;
              state.reordered = true;
              state.slideReordered = true;
              sync('Diavolgorde aangepast (omlaag verplaatst).');
            }
          } else if (act === 'toggle-hide') {
            sl.hidden = !sl.hidden;
            sync(sl.hidden ? 'Dia verborgen voor de presentatie.' : 'Dia weer zichtbaar gemaakt.');
          } else if (act === 'set-section') {
            const inp = containerEl.querySelector('[data-pinput="section"]');
            const secVal = inp ? inp.value.trim() : '';
            if (!secVal) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Vul eerst een duidelijke sectienaam in (bijv. "Inleiding" of "Resultaten") voordat je de sectie opslaat.', 'info');
              }
              return;
            }
            sl.section = secVal;
            sync('Sectie opgeslagen: ' + sl.section);
          } else if (act === 'add-obj') {
            const newId = 'o' + (sl.objects.length + 1) + '_' + Date.now().toString(36);
            const labelMap = { text: 'Tekstvak', image: 'Afbeelding', smartart: 'SmartArt-proces', table: 'Gegevenstabel', chart: 'Grafiek' };
            const objLabel = labelMap[val] || 'Object';
            sl.objects.push({
              id: newId,
              type: val,
              label: objLabel,
              content: val === 'smartart'
                ? 'Stap 1 → Stap 2 → Stap 3'
                : val === 'table'
                  ? 'Kwartaal | Resultaat\nQ1 | 85%\nQ2 | 92%'
                  : val === 'text'
                    ? 'Nieuwe tekst invullen'
                    : 'Visueel onderdeel',
              altText: '',
              aligned: false,
              grouped: false,
              animation: 'none',
              zIndex: sl.objects.length + 1,
              bold: false,
              italic: false,
              underline: false,
            });
            state.selectedObjectId = newId;
            sync(objLabel + ' toegevoegd aan de dia.');
          } else if (act === 'align-obj') {
            if (!obj) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Selecteer of voeg eerst een object op de dia toe voordat je kunt uitlijnen.', 'info');
              }
              return;
            }
            obj.aligned = true;
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].aligned = true;
              ui.objOffsets[sl.objects[k].id] = { dx: 0, dy: 0 };
            }
            sync('Objecten op deze dia strak uitgelijnd.');
          } else if (act === 'layer-obj') {
            if (!obj) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Selecteer of voeg eerst een object op de dia toe om de laagvolgorde aan te passen.', 'info');
              }
              return;
            }
            const oIdx = sl.objects.findIndex(function (o) { return o.id === obj.id; });
            if (oIdx !== -1 && sl.objects.length > 1) {
              const moved = sl.objects.splice(oIdx, 1)[0];
              if (val === 'front') sl.objects.push(moved);
              else sl.objects.unshift(moved);
              for (let zi = 0; zi < sl.objects.length; zi += 1) {
                sl.objects[zi].zIndex = zi + 1;
              }
            } else {
              obj.zIndex = val === 'front' ? Math.max(2, (Number(obj.zIndex) || 1) + 1) : 1;
            }
            sync(val === 'front' ? 'Object "' + obj.label + '" naar de voorgrond geplaatst.' : 'Object "' + obj.label + '" naar de achtergrond geplaatst.');
          } else if (act === 'group-objs') {
            groupSlideObjects();
          } else if (act === 'ungroup-objs') {
            ungroupSlideObjects();
          } else if (act === 'add-zoom') {
            addSlideZoomOrLink();
          } else if (act === 'save-obj') {
            if (!obj) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Selecteer of voeg eerst een object op de dia toe om eigenschappen of alt-tekst op te slaan.', 'info');
              }
              return;
            }
            const aInp = containerEl.querySelector('[data-pinput="obj-alt"]');
            if (aInp) {
              const alt = aInp.value.trim();
              if (alt.length === 0 && objectNeedsAltText(obj, cfg)) {
                recordErr('Vul eerst een beschrijvende alt-tekst in (minimaal ' + requiredAltMinLen + ' tekens) voordat je opslaat.');
                return;
              }
              if (alt.length > 0 && alt.length < requiredAltMinLen) {
                recordErr('Gebruik een beschrijvende alt-tekst van minimaal ' + requiredAltMinLen + ' tekens.');
                return;
              }
              obj.altText = alt;
            }
            sync('Objecteigenschappen opgeslagen.');
          } else if (act === 'save-notes') {
            const nInp = containerEl.querySelector('[data-pinput="notes"]');
            sl.notes = nInp ? nInp.value.trim() : '';
            sync('Sprekersnotities opgeslagen.');
          } else if (act === 'save-master-footer') {
            const fInp = containerEl.querySelector('[data-pinput="master-footer"]');
            state.master.footerText = fInp ? fInp.value.trim() : '';
            sync('Voettekst via het Diamodel op alle dia’s toegepast — zo blijft de huisstijl en voettekst direct op elke dia consistent.');
          } else if (act === 'toggle-slidenum') {
            state.master.showSlideNumbers = !state.master.showSlideNumbers;
            sync(state.master.showSlideNumbers ? 'Dianummers ingeschakeld in het Diamodel — nu direct zichtbaar en consistent op alle dia’s.' : 'Dianummers uitgeschakeld in het Diamodel.');
          } else if (act === 'toggle-master-logo') {
            state.master.logoAdded = !state.master.logoAdded;
            sync(state.master.logoAdded ? 'ROCvA-logo centraal in het Diamodel geplaatst — zo staat de huisstijl direct op alle dia’s op dezelfde positie.' : 'Logo verwijderd uit Diamodel.');
          } else if (act === 'save-handout') {
            const hInp = containerEl.querySelector('[data-pinput="handout-header"]');
            state.master.handoutHeader = hInp ? hInp.value.trim() : '';
            sync('Hand-outmodel koptekst opgeslagen.');
          } else if (act === 'transition') {
            sl.transition = val;
            sync('Dia-overgang "' + formatPptLabel('transition', val) + '" toegepast op huidige dia.');
          } else if (act === 'transition-all') {
            const chosen = sl.transition !== 'none' ? sl.transition : 'fade';
            for (let k = 0; k < state.slides.length; k += 1) {
              state.slides[k].transition = chosen;
            }
            sync('Overgang "' + formatPptLabel('transition', chosen) + '" consequent op alle dia’s toegepast.', 'success');
          } else if (act === 'animate') {
            if (!obj) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Selecteer of voeg eerst een object op de dia toe voordat je een animatie koppelt.', 'info');
              }
              return;
            }
            obj.animation = val;
            sync('Animatie "' + displayAnimLabel(val) + '" gekoppeld aan ' + obj.label + '.');
          } else if (act === 'presenter-view') {
            state.presenterViewOpened = true;
            ui.presenterActive = true;
            ui.presenterIdx = state.selectedSlideIndex;
            ui.slideshowAnimStep = 0;
            ui.slideshowLastAnimObjId = '';
            startPresenterTimer();
            sync('Presentatorweergave geopend met sprekersnotities, volgende dia en timer.');
          } else if (act === 'presenter-prev') {
            if (ui.presenterIdx > 0) {
              ui.presenterIdx -= 1;
              ui.slideshowAnimStep = 0;
              ui.slideshowLastAnimObjId = '';
              render();
            }
          } else if (act === 'presenter-next') {
            if (ui.presenterIdx < state.slides.length - 1) {
              ui.presenterIdx += 1;
              ui.slideshowAnimStep = 0;
              ui.slideshowLastAnimObjId = '';
              render();
            }
          } else if (act === 'slideshow-step') {
            stepSlideshowAnimation();
          } else if (act === 'slideshow-zoom-jump') {
            const zIdx = Number(val);
            if (Number.isFinite(zIdx) && zIdx >= 0 && zIdx < state.slides.length) {
              ui.presenterIdx = zIdx;
              ui.slideshowAnimStep = 0;
              ui.slideshowLastAnimObjId = '';
              render();
            }
          } else if (act === 'toggle-laser') {
            ui.laserActive = !ui.laserActive;
            ui.laserPos = { x: 50, y: 50, visible: ui.laserActive };
            render();
          } else if (act === 'presenter-close') {
            stopPresenterTimer();
            ui.presenterActive = false;
            ui.laserActive = false;
            ui.laserPos = { x: 50, y: 50, visible: false };
            ui.slideshowAnimStep = 0;
            ui.slideshowLastAnimObjId = '';
            render();
          } else if (act === 'a11y-close') {
            ui.a11yReport = null;
            render();
          } else if (act === 'a11y-jump') {
            const sIdx = Number(val);
            const oid = this.getAttribute('data-obj');
            if (Number.isFinite(sIdx) && sIdx >= 0 && sIdx < state.slides.length) {
              state.selectedSlideIndex = sIdx;
              const targetSlide = state.slides[sIdx];
              state.selectedObjectId = oid || (targetSlide.objects[0] ? targetSlide.objects[0].id : null);
              ui.viewMode = 'normal';
              if (oid) ui.focusAlt = true;
              render();
            }
          } else if (act === 'check-a11y') {
            const issues = [];
            let missingTitle = false;
            let missingAlt = false;
            for (let s = 0; s < state.slides.length; s += 1) {
              const sld = state.slides[s];
              if (!sld.title || sld.title.trim().length < 1) {
                missingTitle = true;
                issues.push({ slideIdx: s, objId: '', message: 'Dia ' + (s + 1) + ' mist een duidelijke diatitel.' });
              }
              for (let o = 0; o < sld.objects.length; o += 1) {
                const ob = sld.objects[o];
                if (objectNeedsAltText(ob, cfg) && ob.altText.trim().length < requiredAltMinLen) {
                  missingAlt = true;
                  issues.push({ slideIdx: s, objId: ob.id, message: 'Dia ' + (s + 1) + ': object "' + ob.label + '" mist beschrijvende alt-tekst (min. ' + requiredAltMinLen + ' tekens).' });
                }
              }
            }
            ui.a11yReport = { issues };
            if (issues.length > 0) {
              render();
              let errText;
              if (missingTitle && missingAlt) {
                errText = 'Toegankelijkheidscontrole: er ontbreekt een diatitel én een object mist beschrijvende alt-tekst (min. ' + requiredAltMinLen + ' tekens)! Klik op "Ga naar dia" om dit direct op te lossen.';
              } else if (missingTitle) {
                errText = 'Toegankelijkheidscontrole: een of meer dia’s missen een duidelijke diatitel (nodig voor schermlezers en overzicht). Klik op "Ga naar dia" om dit direct op te lossen.';
              } else {
                errText = 'Toegankelijkheidscontrole: er is nog een object zonder beschrijvende alt-tekst (min. ' + requiredAltMinLen + ' tekens)! Klik op "Ga naar dia" om dit direct op te lossen.';
              }
              recordErr(errText);
              return;
            }
            state.accessibilityChecked = true;
            sync('Toegankelijkheidscontrole geslaagd: alle afbeeldingen en titels zijn in orde.', 'success');
          } else if (act === 'export') {
            state.exportedFormat = val;
            sync('Presentatie geëxporteerd als ' + val.toUpperCase() + '.', 'success');
          }
        });
      }
    }

    let cleanupOutside = function () {};
    if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function') {
      cleanupOutside = global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
        if (destroyed) return;
        const isEsc = ev && ev.type === 'keydown' && ev.key === 'Escape';
        if (isEsc) {
          if (ui.contextMenu || ui.openMenu || ui.presenterActive || ui.findOpen || ui.shareOpen) {
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.findOpen = false;
            ui.shareOpen = false;
            if (ui.presenterActive) {
              stopPresenterTimer();
              ui.presenterActive = false;
              ui.laserActive = false;
              ui.laserPos = { x: 50, y: 50, visible: false };
              ui.slideshowAnimStep = 0;
              ui.slideshowLastAnimObjId = '';
            }
            render();
          }
        } else if (ui.contextMenu || ui.openMenu) {
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        }
      });
    }

    function onDocKeydown(ev) {
      if (destroyed || !ev || ev.defaultPrevented || !ui.presenterActive || !containerEl || containerEl.isConnected === false) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ui.contextMenu = null;
        ui.openMenu = null;
        stopPresenterTimer();
        ui.presenterActive = false;
        ui.laserActive = false;
        ui.laserPos = { x: 50, y: 50, visible: false };
        ui.slideshowAnimStep = 0;
        ui.slideshowLastAnimObjId = '';
        render();
        return;
      }
      if (ev.key === ' ') {
        ev.preventDefault();
        stepSlideshowAnimation();
        return;
      }
      if (ev.key === 'ArrowRight' || ev.key === 'PageDown') {
        ev.preventDefault();
        if (ui.presenterIdx < state.slides.length - 1) {
          ui.presenterIdx += 1;
          ui.slideshowAnimStep = 0;
          ui.slideshowLastAnimObjId = '';
          render();
        }
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault();
        if (ui.presenterIdx > 0) {
          ui.presenterIdx -= 1;
          ui.slideshowAnimStep = 0;
          ui.slideshowLastAnimObjId = '';
          render();
        }
      }
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('keydown', onDocKeydown);
      document.addEventListener('mousemove', onDocMouseMove);
      document.addEventListener('mouseup', onDocMouseUp);
    }

    render();

    return {
      reset: function () {
        stopPresenterTimer();
        stopPreviewTimer();
        state = createInitialState(cfg);
        completed = false;
        history = [JSON.stringify(state)];
        historyIdx = 0;
        ui.contextMenu = null;
        ui.openMenu = null;
        ui.dragSlideIdx = null;
        ui.focusAlt = false;
        ui.findOpen = false;
        ui.findQuery = '';
        ui.focusFind = false;
        ui.shareOpen = false;
        ui.shareCopied = false;
        ui.viewMode = 'normal';
        ui.showGuides = false;
        ui.showNotes = true;
        ui.showComments = false;
        ui.zoom = 100;
        ui.savedFlag = '';
        ui.presenterActive = false;
        ui.presenterIdx = 0;
        ui.presenterSeconds = 0;
        ui.a11yReport = null;
        ui.variant = 'orange';
        ui.previewAnimClass = '';
        ui.previewObjId = '';
        ui.collapsedSections = {};
        ui.focusObjId = null;
        ui.objOffsets = {};
        ui.draggingObj = null;
        ui.smartGuideV = false;
        ui.smartGuideH = false;
        ui.slideshowAnimStep = 0;
        ui.slideshowLastAnimObjId = '';
        ui.laserActive = false;
        ui.laserPos = { x: 50, y: 50, visible: false };
        render();
      },
      destroy: function () {
        stopPresenterTimer();
        stopPreviewTimer();
        destroyed = true;
        ui.draggingObj = null;
        cleanupOutside();
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          document.removeEventListener('keydown', onDocKeydown);
          document.removeEventListener('mousemove', onDocMouseMove);
          document.removeEventListener('mouseup', onDocMouseUp);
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

  const PowerPointEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    formatPptLabel,
    getOpenTabsForMission,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.PowerPointEngine = PowerPointEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, PowerPointEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = PowerPointEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PowerPointEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
