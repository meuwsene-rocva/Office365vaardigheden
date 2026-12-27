(function (global) {
  'use strict';

  const ENGINE_NAME = 'productivity';
  const DISPLAY_NAME = 'OneNote, Forms & Planner';
  const ACCENT_COLOR = '#7719AA';

  // Per-app chrome (accent + glyph) so every tool looks like its real Microsoft 365 counterpart.
  const TOOL_META = {
    onenote: { name: 'OneNote', tab: 'OneNote', accent: '#7719AA', glyph: 'N' },
    forms: { name: 'Forms', tab: 'Microsoft Forms', accent: '#008272', glyph: 'F' },
    planner: { name: 'Planner', tab: 'Microsoft Planner', accent: '#31752F', glyph: 'P' },
  };
  const SECTION_COLORS = ['#7719AA', '#0078D4', '#038387', '#C239B3', '#CA5010', '#498205', '#E3008C', '#8764B8'];
  const MONTHS_SHORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const QTYPE_LABELS = { choice: 'Keuze', text: 'Tekst', rating: 'Beoordeling', date: 'Datum' };
  const QTYPE_ICONS = { choice: 'choice', text: 'text', rating: 'star', date: 'calendar' };
  const PRIORITY_LABELS = { urgent: 'Urgent', important: 'Belangrijk', medium: 'Gemiddeld', low: 'Laag' };
  const PLANNER_LABEL_COLORS = {
    Stage: '#0078d4',
    Urgent: '#c50f1f',
    Controle: '#7719aa',
    Overleg: '#008272',
  };

  function validateFormsAnswer(q, rawVal) {
    const val = rawVal === undefined || rawVal === null ? '' : String(rawVal).trim();
    if (q.required && !val) {
      return 'Deze vraag is verplicht (*). Vul eerst een antwoord in voordat je verzendt.';
    }
    if (val && q.validation && q.qType !== 'choice' && q.qType !== 'date') {
      const rule = String(q.validation).toLowerCase();
      if (/1[\s–-]+10|getal/.test(rule)) {
        const num = Number(val.replace(',', '.'));
        if (!Number.isFinite(num) || num < 1 || num > 10) {
          return 'Ongeldige waarde: voer een getal tussen 1 en 10 in (' + q.validation + ').';
        }
      }
    }
    return '';
  }

  function evaluateFormsBranching(questions, answers) {
    const qs = Array.isArray(questions) ? questions : [];
    const ansMap = answers && typeof answers === 'object' ? answers : {};
    let hasBranching = false;
    let triggered = false;
    let answeredAny = false;
    let targetLabel = 'Sectie 2 (Vervolgvraag)';
    for (let i = 0; i < qs.length; i += 1) {
      const q = qs[i];
      const branchDest = q && (q.branchTo || q.branching);
      if (!branchDest) continue;
      hasBranching = true;
      targetLabel = String(branchDest);
      const ans = ansMap[q.id];
      const strAns = ans === undefined || ans === null ? '' : String(ans).trim();
      if (!strAns) continue;
      answeredAny = true;
      if (q.qType === 'rating') {
        const n = Number(strAns);
        if (Number.isFinite(n) && n >= 1 && n <= 3) triggered = true;
      } else if (q.qType === 'choice') {
        const opts = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Optie 1', 'Optie 2'];
        if (opts.length <= 1 || strAns !== opts[0]) triggered = true;
      } else if (strAns.length > 0) {
        triggered = true;
      }
    }
    return { hasBranching, triggered, answeredAny, targetLabel };
  }

  function computePreviewBranchPaths(questions, answers) {
    const qs = Array.isArray(questions) ? questions : [];
    const ansMap = answers && typeof answers === 'object' ? answers : {};
    const pathByQ = {};
    const targetQIds = {};
    let targetSectionActive = false;
    let targetEndActive = false;

    for (let i = 0; i < qs.length; i += 1) {
      const q = qs[i];
      if (!q) continue;
      const rawAns = ansMap[q.id];
      const strAns = rawAns === undefined || rawAns === null ? '' : String(rawAns).trim();
      const branchDest = q.branchTo || q.branching;
      if (!strAns || (!branchDest && q.qType !== 'choice')) continue;

      if (branchDest) {
        let triggersSection = false;
        if (q.qType === 'rating') {
          const n = Number(strAns);
          triggersSection = Number.isFinite(n) && n >= 1 && n <= 3;
        } else if (q.qType === 'choice') {
          const opts = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Optie 1', 'Optie 2'];
          triggersSection = opts.length <= 1 || strAns !== opts[0];
        } else {
          triggersSection = true;
        }

        if (triggersSection) {
          targetSectionActive = true;
          pathByQ[q.id] = '↳ Vertakking actief: springt naar vervolgvraag in ' + String(branchDest) + ' (keuze: "' + strAns + '")';
        } else if (i + 1 < qs.length) {
          const nextQ = qs[i + 1];
          targetQIds[nextQ.id] = true;
          pathByQ[q.id] = '↳ Vertakking actief: springt naar vervolgvraag ' + (i + 2) + ' — ' + nextQ.text;
        } else {
          targetEndActive = true;
          pathByQ[q.id] = '↳ Vertakking actief: springt naar vervolgvraag / Einde formulier (' + String(branchDest) + ' overgeslagen)';
        }
      } else if (q.qType === 'choice') {
        const opts = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Optie 1', 'Optie 2'];
        const optIdx = Math.max(0, opts.indexOf(strAns));
        if (i + 1 < qs.length) {
          const targetIdx = Math.min(qs.length - 1, i + 1 + (qs.length > i + 2 ? optIdx : 0));
          const targetQ = qs[targetIdx];
          targetQIds[targetQ.id] = true;
          pathByQ[q.id] = '↳ Vertakking actief: springt naar vervolgvraag ' + (targetIdx + 1) + ' — ' + targetQ.text;
        } else {
          targetEndActive = true;
          pathByQ[q.id] = '↳ Vertakking actief: springt naar vervolgvraag / Verzenden (einde pad voor "' + strAns + '")';
        }
      }
    }

    return { pathByQ, targetQIds, targetSectionActive, targetEndActive };
  }

  // Fluent 2-style line icons (20x20 grid, currentColor). Only path/rect/circle so the markup stays light.
  const ICON_PATHS = {
    search: '<circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.6 12.6L17 17"/>',
    undo: '<path d="M7.5 4.5L3.5 8.5l4 4"/><path d="M3.5 8.5h8.25a4.75 4.75 0 0 1 0 9.5H9"/>',
    redo: '<path d="M12.5 4.5l4 4-4 4"/><path d="M16.5 8.5H8.25a4.75 4.75 0 0 0 0 9.5H11"/>',
    checkbox: '<rect x="3.5" y="3.5" width="13" height="13" rx="2.5"/><path d="M6.6 10.2l2.3 2.3 4.6-5"/>',
    star: '<path d="M10 2.9l2.15 4.45 4.9.7-3.55 3.45.85 4.9L10 14.1l-4.35 2.3.85-4.9L2.95 8.05l4.9-.7z"/>',
    starFill: '<path fill="currentColor" d="M10 2.9l2.15 4.45 4.9.7-3.55 3.45.85 4.9L10 14.1l-4.35 2.3.85-4.9L2.95 8.05l4.9-.7z"/>',
    question: '<circle cx="10" cy="10" r="7.25"/><path d="M7.9 7.9a2.15 2.15 0 1 1 3.1 1.9c-.65.35-1 .85-1 1.55v.4"/><circle cx="10" cy="14.2" r=".4" fill="currentColor"/>',
    calendar: '<rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.75v3.5M13 2.75v3.5"/>',
    clock: '<circle cx="10" cy="10" r="7.25"/><path d="M10 6v4.4l2.8 1.8"/>',
    pen: '<path d="M4 16l.9-3.6 8.4-8.4a2.05 2.05 0 0 1 2.9 2.9l-8.4 8.4z"/><path d="M12.2 5.1l2.7 2.7"/>',
    marker: '<path d="M6.2 12.6L4 17h5.2l1-2"/><path d="M6.2 12.6l7.2-9 3.2 2.6-7.2 9z"/>',
    eraser: '<path d="M8.5 17h8.5"/><path d="M3.6 12.4l7.6-7.6a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L9.4 16.6H7.4z"/><path d="M7.4 8.6l4.6 4.6"/>',
    bullets: '<circle cx="4.5" cy="6" r=".9" fill="currentColor"/><circle cx="4.5" cy="10" r=".9" fill="currentColor"/><circle cx="4.5" cy="14" r=".9" fill="currentColor"/><path d="M8 6h9M8 10h9M8 14h9"/>',
    numbered: '<path d="M3.5 4.2l1-.7v4M3.4 7.5h2.2M3.4 11.8a1.1 1.1 0 1 1 1.9.8l-1.9 2h2.2"/><path d="M8.5 6h8.5M8.5 10h8.5M8.5 14h8.5"/>',
    eye: '<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.5"/>',
    eyeOff: '<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.5"/><path d="M3.5 3.5l13 13"/>',
    trash: '<path d="M3.5 5.5h13M8 5.5V3.5h4v2M5.2 5.5l.9 11h7.8l.9-11"/><path d="M8.5 8.5v5M11.5 8.5v5"/>',
    copy: '<rect x="6.5" y="6.5" width="10" height="10" rx="1.75"/><path d="M13.5 6.5V4.75c0-.7-.55-1.25-1.25-1.25h-7.5c-.7 0-1.25.55-1.25 1.25v7.5c0 .7.55 1.25 1.25 1.25H6.5"/>',
    up: '<path d="M10 16V4.5M5.5 9L10 4.5 14.5 9"/>',
    down: '<path d="M10 4v11.5M5.5 11l4.5 4.5 4.5-4.5"/>',
    close: '<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>',
    more: '<circle cx="4.5" cy="10" r="1.1" fill="currentColor"/><circle cx="10" cy="10" r="1.1" fill="currentColor"/><circle cx="15.5" cy="10" r="1.1" fill="currentColor"/>',
    choice: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3" fill="currentColor"/>',
    text: '<path d="M3.5 5.5h13M3.5 9.5h13M3.5 13.5h8"/>',
    check: '<path d="M4.5 10.5l3.6 3.6 7.4-8.2"/>',
    checklist: '<path d="M3 5.2l1.4 1.4L7 4M3 11.2l1.4 1.4L7 10"/><path d="M9.5 5.5H17M9.5 11.5H17M9.5 16H17"/>',
    notes: '<path d="M5 2.75h6.5L15 6.25v11H5z"/><path d="M11.5 2.75v3.5H15M7.5 10h5M7.5 13h5"/>',
    warning: '<path d="M10 3.2l7.3 13.1H2.7z"/><path d="M10 8.2v3.8"/><circle cx="10" cy="14.2" r=".45" fill="currentColor"/>',
    grid: '<rect x="3" y="3.5" width="14" height="13" rx="1.75"/><path d="M3 8h14M3 12.3h14M8 3.5v13"/>',
    board: '<rect x="3" y="3.5" width="4" height="13" rx="1"/><rect x="8.5" y="3.5" width="4" height="9" rx="1"/><rect x="14" y="3.5" width="3" height="11" rx="1"/>',
    chart: '<path d="M3.5 16.5h13"/><path d="M6.2 14V9.5M10 14V5M13.8 14V7.5"/>',
    plus: '<path d="M10 4.5v11M4.5 10h11"/>',
    people: '<circle cx="7.5" cy="7" r="2.75"/><path d="M2.75 16c.6-2.6 2.5-4 4.75-4s4.15 1.4 4.75 4"/><circle cx="13.75" cy="7.75" r="2.1"/><path d="M13.5 12c1.9 0 3.3 1.1 3.75 3.25"/>',
    share: '<path d="M11.5 4.5L16 9l-4.5 4.5"/><path d="M16 9H9.5A5.5 5.5 0 0 0 4 14.5V16"/>',
    sync: '<path d="M15.5 8A5.75 5.75 0 0 0 5 6.5M4.5 12a5.75 5.75 0 0 0 10.5 1.5"/><path d="M5 3.5v3h3M15 16.5v-3h-3"/>',
    chevron: '<path d="M5.5 8l4.5 4.5L14.5 8"/>',
    palette: '<path d="M10 2.75a7.25 7.25 0 0 0 0 14.5c1 0 1.5-.6 1.5-1.3 0-1-.9-1.3-.9-2.2 0-.8.6-1.25 1.4-1.25h1.6a3.65 3.65 0 0 0 3.65-3.65C17.25 5.4 14 2.75 10 2.75z"/><circle cx="6.5" cy="9" r=".9" fill="currentColor"/><circle cx="9" cy="6" r=".9" fill="currentColor"/><circle cx="12.8" cy="6.6" r=".9" fill="currentColor"/>',
    filter: '<path d="M3 4.5h14l-5.5 6.3V16l-3-1.5v-3.7z"/>',
  };

  function ico(name, size, extraClass) {
    const s = size || 16;
    return '<svg class="r7-ico' + (extraClass ? ' ' + extraClass : '') + '" viewBox="0 0 20 20" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICON_PATHS[name] || ICON_PATHS.text) + '</svg>';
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

  function getRocvaMark(size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaMark === 'function') {
      return icons.rocvaMark({ size: size || 16, variant: 'light' });
    }
    return '<span class="collab-rocva-fallback" aria-hidden="true">R</span>';
  }

  function makeHistory(limit) {
    const sim = global.O365 && global.O365.SimUI;
    if (sim && typeof sim.createHistory === 'function') {
      return sim.createHistory(limit || 40);
    }
    const maxLen = limit || 40;
    let entries = [];
    let idx = -1;
    return {
      push: function (snap) {
        if (idx < entries.length - 1) entries = entries.slice(0, idx + 1);
        entries.push(cloneDeep(snap));
        if (entries.length > maxLen) entries = entries.slice(entries.length - maxLen);
        idx = entries.length - 1;
        return cloneDeep(entries[idx]);
      },
      undo: function () {
        if (idx <= 0) return null;
        idx -= 1;
        return cloneDeep(entries[idx]);
      },
      redo: function () {
        if (idx < 0 || idx >= entries.length - 1) return null;
        idx += 1;
        return cloneDeep(entries[idx]);
      },
      canUndo: function () { return idx > 0; },
      canRedo: function () { return idx >= 0 && idx < entries.length - 1; },
      reset: function (snap) {
        entries = snap !== undefined ? [cloneDeep(snap)] : [];
        idx = snap !== undefined ? 0 : -1;
      },
      current: function () { return idx >= 0 ? cloneDeep(entries[idx]) : null; },
    };
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function formatLongDate(d) {
    try {
      return d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (_e) {
      return d.getDate() + ' ' + MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear();
    }
  }

  function formatTime(d) {
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function parseIsoDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function formatShortDate(iso) {
    const d = parseIsoDate(iso);
    if (!d) return String(iso || '');
    return d.getDate() + ' ' + MONTHS_SHORT[d.getMonth()];
  }

  function isPast(iso) {
    const d = parseIsoDate(iso);
    if (!d) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d.getTime() < today.getTime();
  }

  function initialsOf(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    const a = parts[0].charAt(0);
    const b = parts.length > 1 ? parts[parts.length - 1].charAt(0) : (parts[0].charAt(1) || '');
    return (a + b).toUpperCase();
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    return {
      activeTool: String(cfg.initialTool || 'onenote'), // 'onenote' | 'forms' | 'planner'
      onenote: {
        notebookName: String((cfg.onenote && cfg.onenote.notebookName) || 'BPV & Projectnotitieblok'),
        sections: Array.isArray(cfg.onenote && cfg.onenote.sections) && cfg.onenote.sections.length > 0
          ? cloneDeep(cfg.onenote.sections)
          : [
              {
                id: 'sec1',
                name: 'Stageweken',
                pages: [
                  { id: 'p1', title: 'Week 1 — Inwerkplan', content: 'Afspraken met praktijkopleider vastleggen.', tags: [], meetingLinked: false },
                ],
              },
            ],
        selectedSectionId: (cfg.onenote && cfg.onenote.sections && cfg.onenote.sections[0] && cfg.onenote.sections[0].id) || 'sec1',
        selectedPageId: (cfg.onenote && cfg.onenote.sections && cfg.onenote.sections[0] && cfg.onenote.sections[0].pages && cfg.onenote.sections[0].pages[0] && cfg.onenote.sections[0].pages[0].id) || 'p1',
      },
      forms: {
        title: String((cfg.forms && cfg.forms.title) || 'Evaluatieformulier Werkplek'),
        sections: Number((cfg.forms && cfg.forms.sections) || 1),
        questions: Array.isArray(cfg.forms && cfg.forms.questions)
          ? cloneDeep(cfg.forms.questions)
          : [
              { id: 'q1', text: 'Hoe tevreden ben je over de begeleiding?', qType: 'rating', required: false, validation: '', branchTo: '' },
            ],
        shareScope: String((cfg.forms && cfg.forms.shareScope) || 'anyone'), // 'anyone' | 'org'
        previewSubmitted: Boolean(cfg.forms && cfg.forms.previewSubmitted),
        lastSubmission: null,
        linkedToPlanner: Boolean(cfg.forms && cfg.forms.linkedToPlanner),
      },
      planner: {
        buckets: Array.isArray(cfg.planner && cfg.planner.buckets) && cfg.planner.buckets.length > 0
          ? cloneDeep(cfg.planner.buckets)
          : [
              { id: 'todo', name: 'Te doen' },
              { id: 'doing', name: 'Bezig' },
              { id: 'done', name: 'Afgerond' },
            ],
        cards: Array.isArray(cfg.planner && cfg.planner.cards) && cfg.planner.cards.length > 0
          ? cloneDeep(cfg.planner.cards)
          : [
              {
                id: 'k1',
                bucketId: 'todo',
                title: 'Veiligheidsinstructie afronden',
                assignee: '',
                dueDate: '',
                overdue: false,
                checklist: [
                  { id: 'ck1', text: 'Protocol doornemen', done: false },
                  { id: 'ck2', text: 'Handtekening inleveren', done: false },
                ],
              },
            ],
        selectedCardId: (cfg.planner && cfg.planner.cards && cfg.planner.cards[0] && cfg.planner.cards[0].id) || 'k1',
      },
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'onenoteSection': {
        const needle = String(rule.nameIncludes || '').toLowerCase();
        return state.onenote.sections.some(function (s) { return s.name.toLowerCase().indexOf(needle) !== -1; });
      }
      case 'onenotePage': {
        const needle = String(rule.titleIncludes || '').toLowerCase();
        const allPages = [];
        state.onenote.sections.forEach(function (s) { s.pages.forEach(function (p) { allPages.push(p); }); });
        return allPages.some(function (p) {
          const tOk = !needle || p.title.toLowerCase().indexOf(needle) !== -1;
          const cOk = !rule.contentMinLength || p.content.trim().length >= Number(rule.contentMinLength);
          const tagOk = !rule.tag || (Array.isArray(p.tags) && p.tags.indexOf(rule.tag) !== -1);
          const mlOk = !rule.meetingLinked || p.meetingLinked === true;
          return tOk && cOk && tagOk && mlOk;
        });
      }
      case 'onenoteTag': {
        const wanted = String(rule.tag || '').trim();
        const allPages = [];
        state.onenote.sections.forEach(function (s) { s.pages.forEach(function (p) { allPages.push(p); }); });
        if (!wanted) {
          return allPages.some(function (p) {
            return Array.isArray(p.tags) && p.tags.length > 0;
          });
        }
        return allPages.some(function (p) {
          return Array.isArray(p.tags) && p.tags.indexOf(wanted) !== -1;
        });
      }
      case 'formsQuestions': {
        const minQ = Number(rule.minCount) || 2;
        if (state.forms.questions.length < minQ) return false;
        if (rule.requireAllRequired && !state.forms.questions.every(function (q) { return q.required; })) return false;
        if (rule.requireAnyRequired && !state.forms.questions.some(function (q) { return q.required; })) return false;
        if (rule.requireValidation && !state.forms.questions.some(function (q) { return Boolean(q.validation); })) return false;
        if (rule.requireBranching && !state.forms.questions.some(function (q) { return Boolean(q.branchTo || q.branching); })) return false;
        if (rule.minSections && state.forms.sections < Number(rule.minSections)) return false;
        return true;
      }
      case 'formsShare': {
        const scOk = !rule.scope || state.forms.shareScope === rule.scope;
        const prevOk = !rule.previewSubmitted || state.forms.previewSubmitted === true;
        const linkOk = !rule.linkedToPlanner || state.forms.linkedToPlanner === true;
        return scOk && prevOk && linkOk;
      }
      case 'plannerBucket': {
        const needle = String(rule.nameIncludes || '').toLowerCase();
        return state.planner.buckets.some(function (b) { return b.name.toLowerCase().indexOf(needle) !== -1; });
      }
      case 'plannerCard': {
        const targetCards = rule.cardId
          ? state.planner.cards.filter(function (c) { return c.id === rule.cardId; })
          : state.planner.cards;
        return targetCards.some(function (c) {
          const bOk = !rule.bucketId || c.bucketId === rule.bucketId;
          const bnOk = !rule.bucketNameIncludes || (function () {
            const b = state.planner.buckets.find(function (x) { return x.id === c.bucketId; });
            return Boolean(b && b.name.toLowerCase().indexOf(String(rule.bucketNameIncludes).toLowerCase()) !== -1);
          })();
          const aOk = !rule.requireAssignee || Boolean(c.assignee && c.assignee.trim());
          const dOk = !rule.requireDueDate || Boolean(c.dueDate && c.dueDate.trim());
          const ckOk = !rule.requireAllChecklistDone || (Array.isArray(c.checklist) && c.checklist.length > 0 && c.checklist.every(function (ci) { return ci.done; }));
          const minCardsOk = !rule.minCards || state.planner.cards.length >= Number(rule.minCards);
          return bOk && bnOk && aOk && dOk && ckOk && minCardsOk;
        });
      }
      case 'plannerNoOverdueInTodo':
        return state.planner.cards.every(function (c) { return !(c.overdue && c.bucketId === 'todo'); });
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

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;

    function hasRuleType(type) {
      const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
      return Object.keys(rules).some(function (k) { return rules[k] && rules[k].type === type; });
    }

    function freshUi() {
      return {
        openMenu: null,
        showSectionsPane: true,
        ruled: true,
        ribbonTab: 'start', // OneNote: 'start' | 'invoegen' | 'tekenen'
        inkTool: '',
        searchQuery: '',
        formsPivot: 'questions', // 'questions' | 'responses'
        activeQ: null,
        addOpen: false,
        newQType: 'choice',
        sharePanel: hasRuleType('formsShare'),
        previewOpen: false,
        previewAnswers: {},
        previewErrors: {},
        previewBranchAnswer: '',
        plannerPivot: 'board', // 'board' | 'charts' | 'schedule'
        addCardBucket: null,
        onTextStyle: { bold: false, italic: false, underline: false },
        onCaret: null,
        formsTheme: 'teal',
      };
    }
    const ui = freshUi();

    const onHistory = makeHistory(40);
    function snapshotOneNote() {
      return cloneDeep(state.onenote);
    }
    function pushOnHistory() {
      onHistory.push(snapshotOneNote());
    }
    onHistory.reset(snapshotOneNote());

    function focusOneNoteAfterHistory() {
      const contentEl = containerEl.querySelector('[data-prinput="on-content"]');
      if (contentEl && typeof contentEl.focus === 'function') {
        contentEl.focus({ preventScroll: true });
        return;
      }
      const rootEl = containerEl.querySelector('[data-prod-root="true"]');
      if (rootEl && typeof rootEl.focus === 'function') {
        rootEl.focus({ preventScroll: true });
      }
    }

    function applyOneNoteUndo() {
      const cur = onHistory.current();
      if (cur && JSON.stringify(state.onenote) !== JSON.stringify(cur)) {
        pushOnHistory();
      }
      if (!onHistory.canUndo()) return;
      const snap = onHistory.undo();
      if (snap) {
        state.onenote = cloneDeep(snap);
        sync('Laatste OneNote-bewerking ongedaan gemaakt (Ctrl+Z).', 'info');
        focusOneNoteAfterHistory();
      }
    }

    function applyOneNoteRedo() {
      if (!onHistory.canRedo()) return;
      const snap = onHistory.redo();
      if (snap) {
        state.onenote = cloneDeep(snap);
        sync('OneNote-bewerking opnieuw uitgevoerd (Ctrl+Y).', 'info');
        focusOneNoteAfterHistory();
      }
    }

    const cleanupOutside = (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function')
      ? global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
          if (destroyed) return;
          const isEsc = Boolean(ev && ev.key === 'Escape');
          let changed = false;
          if (ui.openMenu) { ui.openMenu = null; changed = true; }
          if (isEsc && ui.sharePanel) { ui.sharePanel = false; changed = true; }
          if (isEsc && ui.addOpen) { ui.addOpen = false; changed = true; }
          if (isEsc && ui.addCardBucket) { ui.addCardBucket = null; changed = true; }
          if (isEsc && ui.previewOpen) { ui.previewOpen = false; changed = true; }
          if (changed) render();
        })
      : function () {};

    function sync(msg, type) {
      if (destroyed) return;
      render();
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
            summary: cfg.completionSummary || 'Goed georganiseerd in OneNote, Forms & Planner! Alle werkstroomonderdelen kloppen.',
          });
        }
      }
    }

    function info(msg, type) {
      if (api && typeof api.showFeedback === 'function') api.showFeedback(msg, type || 'info');
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function currentSection() {
      return state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
    }

    function currentPage() {
      const sec = currentSection();
      return sec ? (sec.pages.find(function (p) { return p.id === state.onenote.selectedPageId; }) || sec.pages[0]) : null;
    }

    function cardProgress(c) {
      const b = state.planner.buckets.find(function (x) { return x.id === c.bucketId; });
      const nm = b ? b.name.toLowerCase() : '';
      const ck = Array.isArray(c.checklist) ? c.checklist : [];
      if (/afgerond|voltooid|klaar|gereed|done|opgeleverd/.test(nm) || (ck.length > 0 && ck.every(function (x) { return x.done; }))) return 'done';
      if (/bezig|uitgevoerd|doing|loopt|uitvoering/.test(nm) || ck.some(function (x) { return x.done; })) return 'doing';
      return 'todo';
    }

    function progressIcon(p) {
      if (p === 'done') return '<span class="prod-pl-prog prod-pl-prog--done" title="Voltooid" aria-label="Voltooid"><svg class="r7-prog" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" fill="#107C10"/><path d="M6.2 10.3l2.6 2.6 5-5.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
      if (p === 'doing') return '<span class="prod-pl-prog prod-pl-prog--doing" title="Wordt uitgevoerd" aria-label="Wordt uitgevoerd"><svg class="r7-prog" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.25" fill="none" stroke="#0F6CBD" stroke-width="1.5"/><path d="M10 4.5a5.5 5.5 0 0 1 0 11z" fill="#0F6CBD"/></svg></span>';
      return '<span class="prod-pl-prog" title="Niet gestart" aria-label="Niet gestart"><svg class="r7-prog" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.25" fill="none" stroke="#616161" stroke-width="1.5"/></svg></span>';
    }

    function menuItem(attrs, label, checked) {
      return '<button type="button" class="collab-menu__item" role="menuitem" ' + attrs + '><span>' + label + '</span>' + (checked ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
    }

    function renderDrop(id, label, menuHtml, extraClass) {
      return (
        '<div class="collab-drop' + (extraClass ? ' ' + extraClass : '') + '">' +
          '<button type="button" class="collab-drop-btn prod-cmd-drop" data-prdrop="' + id + '" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === id) + '"><span>' + label + '</span></button>' +
          (ui.openMenu === id ? '<div class="collab-menu" role="menu" aria-label="' + escapeHtml(id) + ' menu">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    function appMenuHtml() {
      return '<div class="collab-menu__section">Microsoft 365 App kiezen</div>' +
        ['onenote', 'forms', 'planner'].map(function (t) {
          const sel = state.activeTool === t;
          return '<button type="button" class="collab-menu__item' + (sel ? ' is-selected' : '') + '" role="menuitem" data-prtool="' + t + '"><span><span class="prod-glyph prod-glyph--sm prod-glyph--' + t + '" aria-hidden="true">' + TOOL_META[t].glyph + '</span> Microsoft ' + TOOL_META[t].name + '</span>' + (sel ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
        }).join('');
    }

    function actionsMenuHtml() {
      if (state.activeTool === 'onenote') {
        return '<div class="collab-menu__section">OneNote acties</div>' +
          menuItem('data-pract="on-tag" data-val="Taak"', 'Tag: Taak toevoegen/verwijderen') +
          menuItem('data-pract="on-tag" data-val="Belangrijk"', 'Tag: Belangrijk toevoegen/verwijderen') +
          menuItem('data-pract="on-link-meeting"', 'Vergaderdetails koppelen') +
          menuItem('data-pract="on-save"', 'Notitieblok nu synchroniseren');
      }
      if (state.activeTool === 'forms') {
        return '<div class="collab-menu__section">Forms instellingen &amp; koppeling</div>' +
          menuItem('data-pract="fm-add-sec"', '+ Extra sectie toevoegen') +
          menuItem('data-pract="fm-share-org"', 'Alleen binnen organisatie delen', state.forms.shareScope === 'org') +
          menuItem('data-pract="fm-preview"', 'Voorbeeld testen &amp; indienen', state.forms.previewSubmitted) +
          menuItem('data-pract="fm-link-planner"', 'Resultaten koppelen aan Planner', state.forms.linkedToPlanner);
      }
      return '<div class="collab-menu__section">Planner bordacties</div>' +
        menuItem('data-pract="pl-save-card"', 'Geselecteerde taak bijwerken') +
        menuItem('data-prtool="forms"', 'Koppeling met Forms openen…');
    }

    function docName() {
      if (state.activeTool === 'onenote') return state.onenote.notebookName;
      if (state.activeTool === 'forms') return state.forms.title;
      return String((cfg.planner && cfg.planner.planName) || 'Stageplanning');
    }

    function renderSuiteBar() {
      const meta = TOOL_META[state.activeTool] || TOOL_META.onenote;
      const searchPh = state.activeTool === 'planner' ? 'Filter taken…' : state.activeTool === 'forms' ? 'Zoeken in vragen…' : 'Filter pagina\'s…';
      return (
        '<div class="prod-suitebar">' +
          '<div class="collab-drop prod-waffle-wrap">' +
            '<button type="button" class="prod-waffle" data-prdrop="app" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'app') + '" aria-label="App-startprogramma: App: ' + escapeHtml(state.activeTool.toUpperCase()) + '" title="App-startprogramma"><span class="prod-waffle__dots" aria-hidden="true"></span></button>' +
            (ui.openMenu === 'app' ? '<div class="collab-menu" role="menu" aria-label="App menu">' + appMenuHtml() + '</div>' : '') +
          '</div>' +
          '<span class="prod-suitebar__app"><span class="prod-glyph prod-glyph--' + state.activeTool + '" aria-hidden="true">' + meta.glyph + '</span>' + meta.name + '</span>' +
          '<span class="prod-suitebar__tenant" title="ROC van Amsterdam">' + getRocvaMark(16) + '<span>ROCvA</span></span>' +
          '<span class="prod-suitebar__doc" data-prod-docname="true" title="' + escapeHtml(docName()) + '">' + escapeHtml(docName()) + '</span>' +
          '<label class="prod-search">' + ico('search', 16, 'prod-search__ico') +
            '<input type="search" class="prod-suitebar__search" data-prinput="suite-search" value="' + escapeHtml(ui.searchQuery) + '" placeholder="' + searchPh + '" aria-label="' + searchPh + '" title="' + searchPh + ' (Ctrl+E)">' +
          '</label>' +
          '<span class="prod-avatar" title="Student (jij)" aria-label="Aangemeld als student">ST</span>' +
        '</div>'
      );
    }

    // ------------------------------------------------------------------ OneNote
    function renderOneNoteRibbon() {
      const tabs = [
        { id: 'start', label: 'Start' },
        { id: 'invoegen', label: 'Invoegen' },
        { id: 'tekenen', label: 'Tekenen' },
        { id: 'weergave', label: 'Weergave' },
      ];
      const page = currentPage();
      const hasTag = function (t) { return Boolean(page && page.tags.indexOf(t) !== -1); };
      const sep = '<span class="prod-rb-sep" aria-hidden="true"></span>';
      const meetingBtn = '<button type="button" class="collab-btn prod-rb-btn" data-pract="on-link-meeting" aria-pressed="' + Boolean(page && page.meetingLinked) + '" title="Vergaderdetails uit de agenda koppelen">' + ico('calendar', 18) + '<span>Vergaderdetails koppelen</span></button>';
      let cmds = '';
      if (ui.ribbonTab === 'start') {
        cmds =
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken"' + (onHistory.canUndo() ? '' : ' disabled') + '>' + ico('undo', 18) + '</button>' +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-redo" title="Opnieuw uitvoeren (Ctrl+Y)" aria-label="Opnieuw uitvoeren"' + (onHistory.canRedo() ? '' : ' disabled') + '>' + ico('redo', 18) + '</button>' +
          sep +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-style" data-val="bold" aria-pressed="' + Boolean(ui.onTextStyle.bold) + '" title="Vet (Ctrl+B)" aria-label="Vet"><strong class="prod-rb-letter">B</strong></button>' +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-style" data-val="italic" aria-pressed="' + Boolean(ui.onTextStyle.italic) + '" title="Cursief (Ctrl+I)" aria-label="Cursief"><em class="prod-rb-letter prod-rb-letter--i">I</em></button>' +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-style" data-val="underline" aria-pressed="' + Boolean(ui.onTextStyle.underline) + '" title="Onderstrepen (Ctrl+U)" aria-label="Onderstrepen"><u class="prod-rb-letter">U</u></button>' +
          sep +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-fmt" data-val="bullet" title="Opsommingstekens" aria-label="Opsomming">' + ico('bullets', 18) + '</button>' +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-fmt" data-val="numbered" title="Nummering" aria-label="Nummering">' + ico('numbered', 18) + '</button>' +
          '<button type="button" class="collab-btn prod-rb-btn prod-rb-btn--ico" data-pract="on-fmt" data-val="todo" title="Takenlijst (selectievakje)" aria-label="Taak: selectievakje invoegen">' + ico('checkbox', 18) + '</button>' +
          sep +
          '<div class="prod-rb-gallery" role="group" aria-label="Stijlen">' +
            '<button type="button" class="collab-btn prod-rb-btn prod-rb-style prod-rb-style--h1" data-pract="on-fmt" data-val="heading" title="Kop 1 toevoegen">Kop 1</button>' +
            '<button type="button" class="collab-btn prod-rb-btn prod-rb-style prod-rb-style--h2" data-pract="on-fmt" data-val="heading2" title="Kop 2 toevoegen">Kop 2</button>' +
          '</div>' +
          sep +
          '<div class="prod-rb-gallery prod-rb-gallery--tags" role="group" aria-label="Labels">' +
            '<button type="button" class="collab-btn prod-rb-btn prod-rb-tag" data-pract="on-tag" data-val="Taak" aria-pressed="' + hasTag('Taak') + '" title="Tag: Taak (Ctrl+1)"><span class="prod-tag-ico prod-tag-ico--todo r7-tagico" aria-hidden="true">' + ico('checkbox', 16) + '</span><span>Tag: Taak</span></button>' +
            '<button type="button" class="collab-btn prod-rb-btn prod-rb-tag" data-pract="on-tag" data-val="Belangrijk" aria-pressed="' + hasTag('Belangrijk') + '" title="Tag: Belangrijk (Ctrl+2)"><span class="prod-tag-ico prod-tag-ico--star r7-tagico" aria-hidden="true">' + ico('starFill', 16) + '</span><span>Tag: Belangrijk</span></button>' +
            '<button type="button" class="collab-btn prod-rb-btn prod-rb-tag" data-pract="on-tag" data-val="Vraag" aria-pressed="' + hasTag('Vraag') + '" title="Tag: Vraag (Ctrl+3)"><span class="prod-tag-ico prod-tag-ico--q r7-tagico" aria-hidden="true">' + ico('question', 16) + '</span><span>Vraag</span></button>' +
          '</div>' +
          sep +
          meetingBtn;
      } else if (ui.ribbonTab === 'invoegen') {
        cmds =
          '<button type="button" class="collab-btn prod-rb-btn" data-pract="on-insert-date" title="Datum en tijd invoegen">' + ico('clock', 18) + '<span>Datum en tijd</span></button>' +
          meetingBtn;
      } else if (ui.ribbonTab === 'weergave') {
        cmds =
          '<button type="button" class="collab-btn prod-rb-btn" data-pract="toggle-sections" aria-pressed="' + Boolean(ui.showSectionsPane) + '" title="Navigatie (secties en pagina\'s) tonen of verbergen">' + ico('board', 18) + '<span>Navigatie</span></button>' +
          '<button type="button" class="collab-btn prod-rb-btn" data-pract="on-ruled" aria-pressed="' + Boolean(ui.ruled) + '" title="Regellijnen op pagina">' + ico('text', 18) + '<span>Regellijnen</span></button>';
      } else {
        const tools = [
          { id: 'pen', label: 'Pen', ico: 'pen' },
          { id: 'marker', label: 'Markeerstift', ico: 'marker' },
          { id: 'eraser', label: 'Gum', ico: 'eraser' },
        ];
        cmds = tools.map(function (t) {
          return '<button type="button" class="collab-btn prod-rb-btn prod-rb-ink prod-rb-ink--' + t.id + '" data-pract="on-ink" data-val="' + t.id + '" aria-pressed="' + (ui.inkTool === t.id) + '">' + ico(t.ico, 18) + '<span>' + t.label + '</span></button>';
        }).join('') +
          '<span class="prod-rb-note">' + (ui.inkTool ? 'Tekenmodus actief — typen blijft gewoon mogelijk.' : 'Kies een pen om aantekeningen te markeren.') + '</span>';
      }
      return (
        '<div class="prod-ribbon" role="toolbar" aria-label="OneNote lint">' +
          '<div class="prod-ribbon__tabs">' +
            tabs.map(function (t) {
              return '<button type="button" class="prod-rb-tab" role="tab" aria-selected="' + (ui.ribbonTab === t.id) + '" data-prribbon="' + t.id + '">' + t.label + '</button>';
            }).join('') +
            renderDrop('actions', 'Meer ▾', actionsMenuHtml(), 'prod-rb-drop prod-rb-drop--end') +
          '</div>' +
          '<div class="prod-ribbon__cmds">' + cmds + '</div>' +
        '</div>'
      );
    }

    function renderOneNote() {
      const sec = currentSection();
      const page = currentPage();
      const now = new Date();
      const needle = ui.searchQuery.trim().toLowerCase();

      const secBtns = state.onenote.sections.map(function (s, i) {
        const col = SECTION_COLORS[i % SECTION_COLORS.length];
        return '<button type="button" class="collab-nav-btn prod-on-sec' + (s.id === sec.id ? ' is-active' : '') + '" style="--sec-color:' + col + ';" data-onsec="' + escapeHtml(s.id) + '"><span class="prod-on-sec__name">' + escapeHtml(s.name) + '</span><span class="collab-badge">' + s.pages.length + '</span></button>';
      }).join('');

      const filteredPages = sec.pages.filter(function (p) {
        if (!needle) return true;
        return (String(p.title || '') + ' ' + String(p.content || '')).toLowerCase().indexOf(needle) !== -1;
      });
      const pageBtns = filteredPages.map(function (p) {
        const preview = String(p.content || '').trim().slice(0, 48);
        return '<button type="button" class="prod-on-page' + (page && p.id === page.id ? ' is-active' : '') + '" data-onpage="' + escapeHtml(p.id) + '"><span class="prod-on-page__title">' + escapeHtml(p.title || 'Naamloze pagina') + '</span><span class="prod-on-page__meta">' + (preview ? escapeHtml(preview) : 'Lege pagina') + '</span></button>';
      }).join('') || '<div class="prod-fresp-sub" style="padding:8px;">Geen pagina\'s gevonden voor deze zoekopdracht.</div>';

      const secColor = SECTION_COLORS[Math.max(0, state.onenote.sections.indexOf(sec)) % SECTION_COLORS.length];

      const tagRow = page && (page.tags.length || page.meetingLinked)
        ? '<div class="prod-on-tags">' +
            page.tags.map(function (t) {
              if (t === 'Taak') {
                const checked = Boolean(page.todoChecked);
                return '<button type="button" class="prod-on-tag prod-on-tag--todo' + (checked ? ' is-checked' : '') + '" data-pract="on-tag-chip" data-val="Taak" aria-pressed="' + checked + '" title="' + (checked ? 'Taak als nog te doen markeren' : 'Taak afvinken') + '"><span class="prod-tag-ico prod-tag-ico--todo r7-tagico" aria-hidden="true">' + ico(checked ? 'check' : 'checkbox', 16) + '</span><span>Taak' + (checked ? ' ✓' : '') + '</span></button>';
              }
              if (t === 'Belangrijk') {
                return '<button type="button" class="prod-on-tag prod-on-tag--star" data-pract="on-tag-chip" data-val="Belangrijk" aria-pressed="true" title="Klik om tag Belangrijk te verwijderen"><span class="prod-tag-ico prod-tag-ico--star r7-tagico" aria-hidden="true">' + ico('starFill', 16) + '</span><span>Belangrijk</span></button>';
              }
              if (t === 'Vraag') {
                return '<button type="button" class="prod-on-tag prod-on-tag--q" data-pract="on-tag-chip" data-val="Vraag" aria-pressed="true" title="Klik om tag Vraag te verwijderen"><span class="prod-tag-ico prod-tag-ico--q r7-tagico" aria-hidden="true">' + ico('question', 16) + '</span><span>Vraag</span></button>';
              }
              return '<button type="button" class="prod-on-tag" data-pract="on-tag-chip" data-val="' + escapeHtml(t) + '" aria-pressed="true" title="Klik om tag te verwijderen">' + escapeHtml(t) + '</button>';
            }).join('') +
          '</div>'
        : '';

      const meetingBlock = page && page.meetingLinked
        ? '<div class="prod-on-meeting" role="note"><strong>' + ico('calendar', 16) + ' Vergaderdetails</strong><span>' + escapeHtml(page.title) + ' · ' + escapeHtml(formatLongDate(now)) + '</span><span>Deelnemers: jij, praktijkopleider, stagebegeleider</span></div>'
        : '';

      const bodyStyleClasses =
        (ui.ruled ? '' : ' prod-on-body--plain') +
        (ui.onTextStyle.bold ? ' prod-on-body--bold' : '') +
        (ui.onTextStyle.italic ? ' prod-on-body--italic' : '') +
        (ui.onTextStyle.underline ? ' prod-on-body--underline' : '');

      return (
        renderOneNoteRibbon() +
        '<div class="prod-on' + (!ui.showSectionsPane ? ' prod-on--no-nav collab-split--no-nav' : '') + '">' +
          (ui.showSectionsPane
            ? '<aside class="prod-on-nav" aria-label="OneNote secties">' +
                '<div class="prod-on-nav__nb"><span class="prod-on-nav__book" aria-hidden="true"></span><span>' + escapeHtml(state.onenote.notebookName) + '</span></div>' +
                '<div class="prod-on-nav__list">' + secBtns + '</div>' +
                '<div class="prod-on-add">' +
                  '<input type="text" class="collab-input" data-prinput="on-new-sec" placeholder="Naam nieuwe sectie" aria-label="Nieuwe OneNote sectie">' +
                  '<button type="button" class="collab-btn prod-on-add__btn" data-pract="on-add-sec">+ Sectie toevoegen</button>' +
                '</div>' +
              '</aside>' +
              '<aside class="prod-on-pages" aria-label="Pagina\'s in sectie ' + escapeHtml(sec.name) + '" style="--sec-color:' + secColor + ';">' +
                '<div class="prod-on-add prod-on-add--top">' +
                  '<input type="text" class="collab-input" data-prinput="on-new-page" placeholder="Titel nieuwe pagina" aria-label="Nieuwe OneNote pagina">' +
                  '<button type="button" class="collab-btn prod-on-add__btn" data-pract="on-add-page">+ Pagina toevoegen</button>' +
                '</div>' +
                '<div class="prod-on-pages__list">' + pageBtns + '</div>' +
              '</aside>'
            : '') +
          '<div class="prod-on-canvas' + (ui.inkTool ? ' prod-on-canvas--ink' : '') + '" style="--sec-color:' + secColor + ';">' +
            (page
              ? '<div class="onenote-sheet prod-on-sheet">' +
                  '<input type="text" class="onenote-title-input" data-prinput="on-title" value="' + escapeHtml(page.title) + '" placeholder="Paginatitel" aria-label="Paginatitel">' +
                  '<div class="onenote-datestamp prod-on-stamp"><span>' + escapeHtml(formatLongDate(now)) + '</span><span class="prod-on-stamp__sep" aria-hidden="true"> · </span><span>' + formatTime(now) + '</span></div>' +
                  tagRow +
                  meetingBlock +
                  '<div class="prod-on-notecontainer">' +
                    '<div class="prod-on-notecontainer__grip" aria-hidden="true"><span></span></div>' +
                    '<textarea class="onenote-body-area' + bodyStyleClasses + '" data-prinput="on-content" placeholder="Klik hier en begin te typen…" aria-label="Notities">' + escapeHtml(page.content) + '</textarea>' +
                  '</div>' +
                  '<div class="prod-on-saved" aria-live="polite">' + ico('check', 14) + ' Alle wijzigingen opgeslagen · Sectie ' + escapeHtml(sec.name) + '</div>' +
                '</div>'
              : '<div class="prod-empty">Deze sectie heeft nog geen pagina\'s. Klik op <strong>+ Pagina toevoegen</strong>.</div>') +
          '</div>' +
        '</div>'
      );
    }

    // ------------------------------------------------------------------ Forms
    function getQuestionOptions(q) {
      if (!Array.isArray(q.options) || q.options.length === 0) {
        q.options = ['Optie 1', 'Optie 2'];
      }
      return q.options;
    }

    function renderQuestionPreview(q) {
      if (q.qType === 'choice') {
        const opts = getQuestionOptions(q);
        return (
          '<div class="prod-fq__opts">' +
            opts.map(function (opt, oIdx) {
              return (
                '<div class="prod-fq__opt-row">' +
                  '<label class="prod-fq__opt">' +
                    '<span class="prod-fq__radio" aria-hidden="true"></span>' +
                    '<input type="text" class="forms-inline-opt" data-prinput="fm-opt" data-qid="' + escapeHtml(q.id) + '" data-oidx="' + oIdx + '" value="' + escapeHtml(opt) + '" aria-label="Optie ' + (oIdx + 1) + '">' +
                  '</label>' +
                  (opts.length > 2
                    ? '<button type="button" class="collab-btn prod-fq__delopt" data-pract="fm-del-opt" data-qid="' + escapeHtml(q.id) + '" data-oidx="' + oIdx + '" aria-label="Optie ' + (oIdx + 1) + ' verwijderen" title="Optie verwijderen">' + ico('close', 16) + '</button>'
                    : '') +
                '</div>'
              );
            }).join('') +
            '<button type="button" class="collab-btn prod-fq__addopt" data-pract="fm-add-opt" data-qid="' + escapeHtml(q.id) + '">+ Optie toevoegen</button>' +
          '</div>'
        );
      }
      if (q.qType === 'rating') {
        return '<div class="prod-fq__stars" aria-label="Beoordeling 1 tot 5">' + [1, 2, 3, 4, 5].map(function (n) { return '<span class="prod-fq__star" title="' + n + '">' + ico('star', 22) + '</span>'; }).join('') + '</div>';
      }
      if (q.qType === 'date') {
        return '<div class="prod-fq__field prod-fq__field--date"><span>Voer een datum in (d-M-jjjj)</span>' + ico('calendar', 18) + '</div>';
      }
      return '<div class="prod-fq__field"><span>Voer uw antwoord in</span></div>';
    }

    function renderFormsQuestions() {
      const f = state.forms;
      const activeId = ui.activeQ && f.questions.some(function (q) { return q.id === ui.activeQ; }) ? ui.activeQ : (f.questions[0] ? f.questions[0].id : null);
      ui.activeQ = activeId;
      const needle = ui.searchQuery.trim().toLowerCase();
      const types = ['choice', 'text', 'rating', 'date'];

      const qHtml = f.questions.map(function (q, idx) {
        if (needle && String(q.text || '').toLowerCase().indexOf(needle) === -1) {
          return '';
        }
        const menuId = 'qmenu-' + q.id;
        return (
          '<div class="prod-fq' + (q.id === activeId ? ' is-active' : '') + '" data-prq="' + escapeHtml(q.id) + '">' +
            '<div class="prod-fq__head">' +
              '<span class="prod-fq__num">' + (idx + 1) + '.</span>' +
              '<input type="text" class="forms-inline-q" data-prinput="fm-edit-q" data-qid="' + escapeHtml(q.id) + '" value="' + escapeHtml(q.text) + '" aria-label="Vraag ' + (idx + 1) + ' direct bewerken">' +
              (q.required ? '<span class="prod-fq__req" aria-label="Verplicht">*</span>' : '') +
            '</div>' +
            renderQuestionPreview(q) +
            '<div class="prod-fq__badges">' +
              '<span class="prod-fq__type">' + ico(QTYPE_ICONS[q.qType] || 'text', 14) + ' ' + escapeHtml(QTYPE_LABELS[q.qType] || q.qType) + '</span>' +
              (q.validation ? '<span class="collab-badge">Beperking: ' + escapeHtml(q.validation) + '</span>' : '') +
              ((q.branchTo || q.branching) ? '<span class="collab-badge collab-badge--warn">Vertakking → ' + escapeHtml(q.branchTo || q.branching) + '</span>' : '') +
            '</div>' +
            '<div class="prod-fq__toolbar">' +
              '<select class="collab-select prod-fq__typesel" data-prinput="fm-edit-qtype" data-qid="' + escapeHtml(q.id) + '" aria-label="Vraagtype voor vraag ' + (idx + 1) + '">' +
                types.map(function (t) { return '<option value="' + t + '"' + (q.qType === t ? ' selected' : '') + '>' + QTYPE_LABELS[t] + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" class="prod-switch" role="switch" data-pract="fm-req" data-qid="' + escapeHtml(q.id) + '" aria-checked="' + q.required + '" aria-pressed="' + q.required + '"><span class="prod-switch__track" aria-hidden="true"><span class="prod-switch__thumb"></span></span><span>Verplicht</span></button>' +
              '<span class="prod-fq__tools" role="group" aria-label="Vraagacties">' +
                '<button type="button" class="collab-btn prod-fq__tool" data-pract="fm-dup-q" data-qid="' + escapeHtml(q.id) + '" aria-label="Vraag ' + (idx + 1) + ' kopiëren" title="Vraag kopiëren">' + ico('copy', 18) + '</button>' +
                '<button type="button" class="collab-btn prod-fq__del" data-pract="fm-del-q" data-qid="' + escapeHtml(q.id) + '" aria-label="Vraag ' + (idx + 1) + ' verwijderen" title="Vraag verwijderen"' + (f.questions.length <= 1 ? ' disabled' : '') + '>' + ico('trash', 18) + '</button>' +
                '<button type="button" class="collab-btn prod-fq__tool" data-pract="fm-move-q" data-val="up" data-qid="' + escapeHtml(q.id) + '" aria-label="Vraag ' + (idx + 1) + ' omhoog verplaatsen" title="Omhoog verplaatsen"' + (idx === 0 ? ' disabled' : '') + '>' + ico('up', 18) + '</button>' +
                '<button type="button" class="collab-btn prod-fq__tool" data-pract="fm-move-q" data-val="down" data-qid="' + escapeHtml(q.id) + '" aria-label="Vraag ' + (idx + 1) + ' omlaag verplaatsen" title="Omlaag verplaatsen"' + (idx === f.questions.length - 1 ? ' disabled' : '') + '>' + ico('down', 18) + '</button>' +
              '</span>' +
              '<div class="collab-drop">' +
                '<button type="button" class="collab-drop-btn prod-fq__more" data-prdrop="' + escapeHtml(menuId) + '" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === menuId) + '" aria-label="Validatie en vertakking voor vraag ' + (idx + 1) + '" title="Validatie en vertakking instellen">⋯ Validatie / Vertakking</button>' +
                (ui.openMenu === menuId
                  ? '<div class="collab-menu collab-menu--right" role="menu" aria-label="Vraaginstellingen">' +
                      menuItem('data-pract="fm-val" data-qid="' + escapeHtml(q.id) + '" aria-pressed="' + Boolean(q.validation) + '"', 'Beperkingen: Validatie (1–10)', Boolean(q.validation)) +
                      menuItem('data-pract="fm-branch" data-qid="' + escapeHtml(q.id) + '" aria-pressed="' + Boolean(q.branchTo || q.branching) + '"', 'Vertakking instellen', Boolean(q.branchTo || q.branching)) +
                    '</div>'
                  : '') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      let extraSections = '';
      for (let s = 2; s <= f.sections; s += 1) {
        extraSections += '<div class="prod-fsec"><strong>Sectie ' + s + '</strong><span>Vervolgvragen — vragen met een vertakking kunnen hierheen springen.</span></div>';
      }

      const addHtml = ui.addOpen
        ? '<div class="prod-fadd" role="group" aria-label="Nieuwe vraag toevoegen">' +
            '<div class="prod-fadd__chips">' +
              types.map(function (t) {
                return '<button type="button" class="prod-chip" data-pract="fm-pick-type" data-val="' + t + '" aria-pressed="' + (ui.newQType === t) + '">' + ico(QTYPE_ICONS[t], 16) + '<span>' + QTYPE_LABELS[t] + '</span></button>';
              }).join('') +
              '<button type="button" class="prod-chip" data-pract="fm-add-sec">' + ico('grid', 16) + '<span>+ Sectie</span></button>' +
            '</div>' +
            '<div class="prod-fadd__row">' +
              '<input type="text" class="collab-input" data-prinput="fm-qtext" placeholder="Vraag (' + escapeHtml(QTYPE_LABELS[ui.newQType]) + ')" aria-label="Tekst nieuwe vraag">' +
              '<select class="collab-select" data-prinput="fm-qtype" aria-label="Vraagtype" hidden>' +
                types.map(function (t) { return '<option value="' + t + '"' + (ui.newQType === t ? ' selected' : '') + '>' + QTYPE_LABELS[t] + '</option>'; }).join('') +
              '</select>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-pract="fm-add-q">+ Vraag toevoegen</button>' +
            '</div>' +
          '</div>'
        : '';

      const branchInfo = evaluateFormsBranching(f.questions, ui.previewAnswers);
      const livePaths = computePreviewBranchPaths(f.questions, ui.previewAnswers);
      let branchHtml = '';
      if (branchInfo.hasBranching) {
        if (branchInfo.triggered) {
          branchHtml =
            '<div class="prod-fprev__branch is-active is-branch-target" data-prev-branch="active" data-branch-target="true" role="region" aria-label="Vertakking Sectie 2">' +
              '<div class="prod-fprev__branch-head"><span class="collab-badge collab-badge--ok">Vertakking actief → Sectie 2 getoond op basis van je antwoord</span><span class="prod-fprev__target-pill">↳ Actieve vervolgvraag</span></div>' +
              '<label class="prod-fprev__q is-branch-target">' +
                '<strong>Vervolgvraag (' + escapeHtml(branchInfo.targetLabel) + '): Wat kan er verbeterd worden?</strong>' +
                '<input type="text" class="collab-input" data-prinput="fm-prev-branch" value="' + escapeHtml(ui.previewBranchAnswer || '') + '" placeholder="Typ je toelichting voor Sectie 2…" aria-label="Vervolgvraag Sectie 2">' +
              '</label>' +
            '</div>';
        } else if (branchInfo.answeredAny) {
          branchHtml =
            '<div class="prod-fprev__branch is-skipped" data-prev-branch="skipped" role="status">' +
              '<strong>Vertakking actief:</strong> met dit antwoord wordt <em>' + escapeHtml(branchInfo.targetLabel) + '</em> automatisch overgeslagen (kies bijv. ≤ 3 sterren of Optie 2 om de vervolgvraag te zien).' +
            '</div>';
        } else {
          branchHtml =
            '<div class="prod-fprev__branch is-idle" data-prev-branch="idle" role="status">' +
              '<strong>Vertakking ingesteld (→ ' + escapeHtml(branchInfo.targetLabel) + '):</strong> kies een antwoord hierboven om te testen wanneer Sectie 2 verschijnt.' +
            '</div>';
        }
      }

      const preview = ui.previewOpen
        ? '<div class="forms-preview-card" data-forms-preview="true" role="region" aria-label="Interactieve voorbeeldweergave respondent">' +
            '<div class="prod-fprev__head">' +
              '<strong>' + ico('eye', 16) + ' Voorbeeld (respondentweergave) — ' + escapeHtml(f.title) + '</strong>' +
              (f.previewSubmitted
                ? '<span class="collab-badge collab-badge--ok">' + ico('check', 14) + ' Testinzending ontvangen</span>'
                : '<span class="collab-badge">Interactieve testmodus</span>') +
            '</div>' +
            f.questions.map(function (q, idx) {
              const ans = ui.previewAnswers[q.id];
              const errMsg = ui.previewErrors[q.id] || '';
              const isTargetQ = Boolean(livePaths.targetQIds[q.id]);
              const activePathMsg = livePaths.pathByQ[q.id] || '';
              let ctrlHtml = '';
              if (q.qType === 'choice') {
                ctrlHtml = '<div class="prod-fprev__choices">' +
                  getQuestionOptions(q).map(function (o) {
                    const isPicked = ans === o;
                    return '<button type="button" class="collab-btn prod-fprev__opt' + (isPicked ? ' is-picked' : '') + '" data-pract="fm-prev-pick" data-qid="' + escapeHtml(q.id) + '" data-val="' + escapeHtml(o) + '" aria-pressed="' + isPicked + '"><span class="prod-fq__radio' + (isPicked ? ' is-on' : '') + '" aria-hidden="true"></span><span>' + escapeHtml(o) + '</span></button>';
                  }).join('') +
                '</div>';
              } else if (q.qType === 'rating') {
                const pickedStar = Number(ans) || 0;
                ctrlHtml = '<div class="prod-fprev__choices">' +
                  [1, 2, 3, 4, 5].map(function (n) {
                    return '<button type="button" class="collab-btn prod-fprev__star' + (n <= pickedStar ? ' is-picked' : '') + '" data-pract="fm-prev-pick" data-qid="' + escapeHtml(q.id) + '" data-val="' + n + '" aria-pressed="' + (n === pickedStar) + '" aria-label="Beoordeling ' + n + ' van 5">' + ico(n <= pickedStar ? 'starFill' : 'star', 24) + '</button>';
                  }).join('') +
                '</div>';
              } else if (q.qType === 'date') {
                ctrlHtml = '<input type="date" class="collab-input' + (errMsg ? ' prod-input--danger' : '') + '" data-prinput="fm-prev-inp" data-qid="' + escapeHtml(q.id) + '" value="' + escapeHtml(ans || '') + '" aria-label="Testantwoord voor vraag ' + (idx + 1) + '">';
              } else {
                ctrlHtml = '<input type="text" class="collab-input' + (errMsg ? ' prod-input--danger' : '') + '" data-prinput="fm-prev-inp" data-qid="' + escapeHtml(q.id) + '" value="' + escapeHtml(ans || '') + '" placeholder="' + (q.validation ? 'Voer waarde in (' + escapeHtml(q.validation) + ')…' : 'Typ een testantwoord…') + '" aria-label="Testantwoord voor vraag ' + (idx + 1) + '">';
              }
              return (
                '<div class="prod-fprev__q' + (isTargetQ ? ' is-branch-target' : '') + '"' + (isTargetQ ? ' data-branch-target="true"' : '') + '>' +
                  '<div class="prod-fprev__qtitle"><strong>' + (idx + 1) + '. ' + escapeHtml(q.text) + '</strong>' + (q.required ? ' <span class="prod-fq__req" aria-label="Verplicht">*</span>' : '') + (isTargetQ ? ' <span class="prod-fprev__target-pill">↳ Actieve vervolgvraag</span>' : '') + '</div>' +
                  ctrlHtml +
                  (activePathMsg ? '<div class="prod-fprev__path is-active" data-prev-branch-path="' + escapeHtml(q.id) + '" role="status">' + escapeHtml(activePathMsg) + '</div>' : '') +
                  (q.validation ? '<div class="prod-fprev__hint">Beperking: ' + escapeHtml(q.validation) + '</div>' : '') +
                  '<div class="prod-fprev__err" data-prev-err="' + escapeHtml(q.id) + '" role="alert"' + (errMsg ? '' : ' hidden') + '>' + escapeHtml(errMsg) + '</div>' +
                '</div>'
              );
            }).join('') +
            branchHtml +
            '<div class="prod-fprev__actions' + (livePaths.targetEndActive ? ' is-branch-target' : '') + '">' +
              '<button type="button" class="collab-btn collab-btn--primary prod-fprev__submit" data-pract="fm-prev-submit">Verzenden</button>' +
              (f.previewSubmitted ? '<button type="button" class="collab-btn" data-fmpivot="responses">Antwoorden bekijken</button>' : '') +
              '<button type="button" class="collab-btn" data-pract="fm-preview-close">Sluiten</button>' +
            '</div>' +
          '</div>'
        : '';

      const qListHtml = qHtml || (needle
        ? '<div class="prod-empty prod-empty--search" role="status"><span>Geen resultaten voor “' + escapeHtml(ui.searchQuery.trim()) + '”.</span><button type="button" class="collab-btn" data-pract="clear-search">Wis filter</button></div>'
        : '');

      return (
        '<div class="prod-fcanvas">' +
          '<div class="prod-ftitle">' +
            '<div class="prod-ftitle__band" aria-hidden="true"></div>' +
            '<div class="prod-ftitle__body">' +
              '<input type="text" class="forms-inline-title" data-prinput="fm-title" value="' + escapeHtml(f.title) + '" placeholder="Formuliertitel" aria-label="Formuliertitel bewerken">' +
              '<div class="prod-ftitle__meta">' + f.questions.length + (f.questions.length === 1 ? ' vraag' : ' vragen') + ' · ' + f.sections + (f.sections === 1 ? ' sectie' : ' secties') + ' · ' + (f.shareScope === 'org' ? 'Alleen personen in mijn organisatie' : 'Iedereen kan antwoorden') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="collab-list prod-flist">' + qListHtml + '</div>' +
          extraSections +
          '<div class="prod-fadd-wrap">' +
            '<button type="button" class="prod-fnew" data-pract="fm-new" aria-expanded="' + ui.addOpen + '">+ Nieuwe toevoegen</button>' +
            addHtml +
          '</div>' +
          preview +
        '</div>'
      );
    }

    function renderFormsResponses() {
      const f = state.forms;
      if (!f.previewSubmitted) {
        return (
          '<div class="prod-fcanvas">' +
            '<div class="prod-fresp-empty">' +
              '<div class="prod-fresp-empty__ico" aria-hidden="true">' + ico('chart', 40) + '</div>' +
              '<strong>Nog geen antwoorden</strong>' +
              '<span>Test je formulier met <em>Voorbeeld</em>, vul antwoorden in en klik op <em>Verzenden</em>.</span>' +
              '<button type="button" class="collab-btn" data-pract="fm-preview">Voorbeeld openen &amp; testen</button>' +
            '</div>' +
          '</div>'
        );
      }
      const sub = f.lastSubmission;
      const ansMap = (sub && sub.answers) || ui.previewAnswers || {};
      const rows = f.questions.map(function (q, idx) {
        const rawAns = ansMap[q.id];
        const hasReal = rawAns !== undefined && rawAns !== null && String(rawAns).trim() !== '';
        let viz = '';
        if (q.qType === 'choice') {
          const opts = getQuestionOptions(q);
          const chosenIdx = hasReal ? opts.indexOf(String(rawAns)) : 0;
          const activeIdx = chosenIdx !== -1 ? chosenIdx : 0;
          viz = opts.map(function (o, oi) {
            const hit = oi === activeIdx;
            return '<div class="prod-bar"><span>' + escapeHtml(o) + '</span><span class="prod-bar__track"><span class="prod-bar__fill" style="width:' + (hit ? '100%' : '0%') + ';"></span></span><span>' + (hit ? '1' : '0') + '</span></div>';
          }).join('');
        } else if (q.qType === 'rating') {
          const ratingNum = hasReal && Number(rawAns) >= 1 && Number(rawAns) <= 5 ? Math.round(Number(rawAns)) : 4;
          const starsHtml = [1, 2, 3, 4, 5].map(function (n) {
            return ico(n <= ratingNum ? 'starFill' : 'star', 18);
          }).join('');
          viz = '<div class="prod-fresp-big">' + ratingNum.toFixed(2).replace('.', ',') + ' <span class="prod-fresp-stars" aria-hidden="true">' + starsHtml + '</span></div><div class="prod-fresp-sub">Gemiddelde beoordeling</div>';
        } else if (q.qType === 'date') {
          const dParsed = hasReal ? parseIsoDate(String(rawAns)) : null;
          const dDisplay = dParsed ? dParsed.toLocaleDateString('nl-NL') : (hasReal ? String(rawAns) : new Date().toLocaleDateString('nl-NL'));
          viz = '<div class="prod-fresp-sub">1 antwoord · ' + escapeHtml(dDisplay) + '</div>';
        } else {
          const txtVal = hasReal ? String(rawAns).trim() : 'Testantwoord via Voorbeeld';
          viz = '<div class="prod-fresp-sub">Laatste antwoord: “' + escapeHtml(txtVal) + '”</div>';
        }
        return '<div class="prod-fresp-card"><div><strong>' + (idx + 1) + '. ' + escapeHtml(q.text) + '</strong></div><div class="prod-fresp-sub">1 antwoord</div>' + viz + '</div>';
      }).join('');
      const branchRow = sub && sub.branchTriggered
        ? '<div class="prod-fresp-card"><div><strong>Sectie 2 (Vervolgvraag via vertakking)</strong></div><div class="prod-fresp-sub">1 antwoord · Toelichting: “' + escapeHtml(sub.branchAnswer || 'Getest via vertakking') + '”</div></div>'
        : '';
      return (
        '<div class="prod-fcanvas">' +
          '<div class="prod-fresp-kpis">' +
            '<div><span class="prod-fresp-big">1</span><span class="prod-fresp-sub">Antwoorden</span></div>' +
            '<div><span class="prod-fresp-big">' + escapeHtml((sub && sub.submittedAt) || '01:12') + '</span><span class="prod-fresp-sub">' + (sub && sub.submittedAt ? 'Laatst verzonden' : 'Gemiddelde tijd om te voltooien') + '</span></div>' +
            '<div><span class="prod-fresp-big">Actief</span><span class="prod-fresp-sub">Status</span></div>' +
          '</div>' +
          '<div class="prod-fresp-flow' + (f.linkedToPlanner ? ' is-on' : '') + '">' +
            '<span><strong>Power Automate</strong> · Bij een nieuw antwoord → Planner-taak maken' + (f.linkedToPlanner ? ' <span class="collab-badge collab-badge--ok">Aan</span>' : '') + '</span>' +
            '<button type="button" class="collab-btn" data-pract="fm-link-planner" aria-pressed="' + f.linkedToPlanner + '">Resultaten koppelen aan Planner</button>' +
          '</div>' +
          rows +
          branchRow +
        '</div>'
      );
    }

    function renderSharePanel() {
      const f = state.forms;
      if (!ui.sharePanel) return '';
      return (
        '<aside class="prod-fshare" aria-label="Verzamelen van antwoorden">' +
          '<div class="prod-fshare__head"><strong>Verzamelen van antwoorden</strong><button type="button" class="prod-icon-btn" data-pract="fm-share-open" aria-label="Paneel sluiten" title="Sluiten">' + ico('close', 18) + '</button></div>' +
          '<div class="prod-fshare__label">Wie kan er antwoorden?</div>' +
          '<button type="button" class="prod-radio-row" data-pract="fm-share-anyone" aria-pressed="' + (f.shareScope !== 'org') + '"><span class="prod-radio" aria-hidden="true"></span><span>Iedereen kan antwoorden</span></button>' +
          '<button type="button" class="prod-radio-row" data-pract="fm-share-org" data-val="set" aria-pressed="' + (f.shareScope === 'org') + '"><span class="prod-radio" aria-hidden="true"></span><span>Alleen binnen organisatie delen <small>(alleen personen in mijn organisatie kunnen antwoorden)</small></span></button>' +
          '<div class="prod-fshare__link"><span>forms.office.com/r/' + escapeHtml(String(f.title).replace(/[^A-Za-z0-9]/g, '').slice(0, 8) || 'Formulier') + '</span><button type="button" class="collab-btn" data-pract="fm-copy-link">Kopiëren</button></div>' +
          '<button type="button" class="collab-btn" data-pract="fm-link-planner" aria-pressed="' + f.linkedToPlanner + '">Resultaten koppelen aan Planner</button>' +
        '</aside>'
      );
    }

    function renderForms() {
      const f = state.forms;
      const themes = [
        { id: 'teal', label: 'Teal (Standaard)', color: '#008272' },
        { id: 'blue', label: 'Blauw', color: '#0f6cbd' },
        { id: 'purple', label: 'Paars', color: '#7719aa' },
        { id: 'orange', label: 'Oranje', color: '#ca5010' },
      ];
      const themePicker =
        '<div class="prod-fthemes" role="group" aria-label="Formulierstijl kiezen">' +
          themes.map(function (th) {
            return '<button type="button" class="prod-ftheme-btn' + (ui.formsTheme === th.id ? ' is-active' : '') + '" data-pract="fm-theme" data-val="' + th.id + '" aria-pressed="' + (ui.formsTheme === th.id) + '" aria-label="Stijl: ' + th.label + '" title="Stijl: ' + th.label + '"><span class="prod-ftheme-dot" style="background:' + th.color + ';" aria-hidden="true"></span></button>';
          }).join('') +
        '</div>';
      return (
        '<div class="prod-fbar" role="toolbar" aria-label="Forms opdrachtbalk">' +
          '<div class="prod-pivots" role="tablist" aria-label="Forms weergave">' +
            '<button type="button" class="prod-pivot" role="tab" data-fmpivot="questions" aria-selected="' + (ui.formsPivot === 'questions') + '">Vragen</button>' +
            '<button type="button" class="prod-pivot" role="tab" data-fmpivot="responses" aria-selected="' + (ui.formsPivot === 'responses') + '">Antwoorden' + (f.previewSubmitted ? ' <span class="prod-pivot__count">1</span>' : '') + '</button>' +
          '</div>' +
          '<div class="prod-fbar__actions">' +
            themePicker +
            '<button type="button" class="collab-btn prod-fbtn" data-pract="fm-preview" aria-pressed="' + Boolean(ui.previewOpen || f.previewSubmitted) + '">' + ico('eye', 18) + '<span>Voorbeeld <small>testen &amp; indienen</small></span></button>' +
            '<button type="button" class="collab-btn collab-btn--primary prod-fbtn" data-pract="fm-share-open" aria-expanded="' + ui.sharePanel + '">' + ico('share', 18) + '<span>Verzamelen van antwoorden</span></button>' +
            renderDrop('actions', '⋯ Meer', actionsMenuHtml(), 'prod-rb-drop--end') +
          '</div>' +
        '</div>' +
        '<div class="prod-fwrap prod-fwrap--theme-' + escapeHtml(ui.formsTheme) + (ui.sharePanel ? ' prod-fwrap--share' : '') + '">' +
          (ui.formsPivot === 'responses' ? renderFormsResponses() : renderFormsQuestions()) +
          renderSharePanel() +
        '</div>'
      );
    }

    // ------------------------------------------------------------------ Planner
    function renderPlannerCard(c, selCard) {
      const ck = Array.isArray(c.checklist) ? c.checklist : [];
      const doneCnt = ck.filter(function (x) { return x.done; }).length;
      const ckPct = ck.length ? Math.round((doneCnt / ck.length) * 100) : 0;
      const prog = cardProgress(c);
      const overdue = c.overdue || (c.dueDate && isPast(c.dueDate) && prog !== 'done');
      const labels = Array.isArray(c.labels) ? c.labels : [];
      return (
        '<div class="planner-card prod-pl-card' + (selCard && selCard.id === c.id ? ' is-selected' : '') + (c.overdue ? ' planner-card--overdue' : '') + (prog === 'done' ? ' is-done' : '') + '" draggable="true" data-drag-card="' + escapeHtml(c.id) + '" title="Sleep naar een andere bucket of klik om de taak te openen">' +
          (labels.length
            ? '<div class="prod-pl-labels">' + labels.map(function (l, i) {
                const col = PLANNER_LABEL_COLORS[l] || SECTION_COLORS[(i + 3) % SECTION_COLORS.length];
                return '<span class="prod-pl-label" style="--lbl:' + col + ';">' + escapeHtml(l) + '</span>';
              }).join('') + '</div>'
            : '') +
          '<div class="prod-pl-card__head">' +
            '<button type="button" class="prod-pl-card__progbtn" data-pract="pl-toggle-done" data-cid="' + escapeHtml(c.id) + '" aria-pressed="' + (prog === 'done') + '" aria-label="' + (prog === 'done' ? 'Taak heropenen: ' : 'Taak als voltooid markeren: ') + escapeHtml(c.title) + '" title="' + (prog === 'done' ? 'Klik om taak te heropenen' : 'Klik om direct als voltooid (Afgerond) te markeren') + '">' + progressIcon(prog) + '</button>' +
            '<button type="button" class="prod-pl-card__title" data-plcard="' + escapeHtml(c.id) + '"><strong>' + escapeHtml(c.title) + '</strong></button>' +
          '</div>' +
          (ck.length
            ? '<div class="prod-pl-ckbar" aria-label="Voortgang controlelijst ' + doneCnt + ' van ' + ck.length + '"><span class="prod-pl-ckbar__fill" style="width:' + ckPct + '%;"></span></div>'
            : '') +
          '<div class="prod-pl-card__meta">' +
            (c.priority && c.priority !== 'medium' ? '<span class="prod-pl-prio prod-pl-prio--' + escapeHtml(c.priority) + '" title="Prioriteit: ' + escapeHtml(PRIORITY_LABELS[c.priority] || c.priority) + '">' + (c.priority === 'urgent' ? '!' : c.priority === 'important' ? '!' : '↓') + '</span>' : '') +
            (c.dueDate || c.overdue ? '<span class="prod-pl-due' + (overdue ? ' is-overdue' : '') + '">' + ico('calendar', 14) + '<span>' + (c.dueDate ? escapeHtml(formatShortDate(c.dueDate)) : '') + (c.overdue ? ' Verlopen' : '') + '</span></span>' : '') +
            (ck.length ? '<span class="prod-pl-ck" title="Controlelijst">' + ico('checklist', 14) + '<span>' + doneCnt + '/' + ck.length + '</span></span>' : '') +
            (c.notes ? '<span class="prod-pl-ck" title="Notities" aria-label="Heeft notities">' + ico('notes', 14) + '</span>' : '') +
            '<span class="prod-pl-spacer"></span>' +
            (c.assignee
              ? '<span class="prod-avatar prod-avatar--sm" data-pl-card-avatar="' + escapeHtml(c.id) + '" title="Toegewezen aan ' + escapeHtml(c.assignee) + '">' + escapeHtml(initialsOf(c.assignee)) + '</span>'
              : '<span class="prod-avatar prod-avatar--sm prod-avatar--empty" data-pl-card-avatar="' + escapeHtml(c.id) + '" title="Geen eigenaar">+</span>') +
          '</div>' +
        '</div>'
      );
    }

    function renderPlannerBoard(selCard) {
      const pl = state.planner;
      const needle = ui.searchQuery.trim().toLowerCase();
      let visibleCardCount = 0;
      const bucketsHtml = pl.buckets.map(function (b) {
        const cards = pl.cards.filter(function (c) {
          if (c.bucketId !== b.id) return false;
          if (!needle) return true;
          return (String(c.title || '') + ' ' + String(c.assignee || '') + ' ' + String(c.notes || '')).toLowerCase().indexOf(needle) !== -1;
        });
        visibleCardCount += cards.length;
        const adding = ui.addCardBucket === b.id;
        return (
          '<div class="planner-bucket prod-pl-bucket" data-pldrop-bucket="' + escapeHtml(b.id) + '">' +
            '<div class="prod-pl-bucket__head">' +
              '<input type="text" class="prod-pl-bucket__title" data-prinput="pl-bucket-name" data-bid="' + escapeHtml(b.id) + '" value="' + escapeHtml(b.name) + '" aria-label="Bucketnaam bewerken">' +
              '<span class="prod-pl-bucket__count">' + cards.length + '</span>' +
            '</div>' +
            (adding
              ? '<div class="prod-pl-newcard">' +
                  '<input type="text" class="collab-input" data-prinput="pl-new-card" placeholder="Voer een taaknaam in" aria-label="Nieuwe taaktitel">' +
                  '<div class="prod-pl-newcard__row">' +
                    '<button type="button" class="collab-btn collab-btn--primary" data-pract="pl-add-card" data-bucket="' + escapeHtml(b.id) + '">Taak toevoegen</button>' +
                    '<button type="button" class="collab-btn" data-pract="pl-cancel-add">Annuleren</button>' +
                  '</div>' +
                '</div>'
              : '<button type="button" class="prod-pl-add" data-pract="pl-open-add" data-bucket="' + escapeHtml(b.id) + '">+ Taak toevoegen</button>') +
            cards.map(function (c) { return renderPlannerCard(c, selCard); }).join('') +
          '</div>'
        );
      }).join('');

      const newBucket =
        '<div class="prod-pl-bucket prod-pl-bucket--new">' +
          '<input type="text" class="collab-input" data-prinput="pl-new-bucket" placeholder="Nieuwe bucket" aria-label="Nieuwe bucketnaam">' +
          '<button type="button" class="collab-btn" data-pract="pl-add-bucket">+ Bucket toevoegen</button>' +
        '</div>';

      const emptySearchHtml = needle && visibleCardCount === 0
        ? '<div class="prod-empty prod-empty--search" role="status"><span>Geen resultaten voor “' + escapeHtml(ui.searchQuery.trim()) + '”.</span><button type="button" class="collab-btn" data-pract="clear-search">Wis filter</button></div>'
        : '';

      return emptySearchHtml + '<div class="planner-board prod-pl-board">' + bucketsHtml + newBucket + '</div>';
    }

    function renderPlannerDetail(selCard) {
      const pl = state.planner;
      if (!selCard) return '<aside class="prod-pl-detail"><div class="prod-empty">Selecteer een taak op het bord.</div></aside>';
      const bucketOpts = pl.buckets.map(function (b) {
        return '<option value="' + escapeHtml(b.id) + '"' + (selCard.bucketId === b.id ? ' selected' : '') + '>' + escapeHtml(b.name) + '</option>';
      }).join('');
      const prog = cardProgress(selCard);
      const progLabel = prog === 'done' ? 'Voltooid' : prog === 'doing' ? 'Wordt uitgevoerd' : 'Niet gestart';
      const prio = selCard.priority || 'medium';
      const ck = Array.isArray(selCard.checklist) ? selCard.checklist : [];
      const doneCnt = ck.filter(function (x) { return x.done; }).length;
      const ckPct = ck.length ? Math.round((doneCnt / ck.length) * 100) : 0;
      const curLabels = Array.isArray(selCard.labels) ? selCard.labels : [];
      const labelChoices = Object.keys(PLANNER_LABEL_COLORS).map(function (nm) {
        return { name: nm, color: PLANNER_LABEL_COLORS[nm] };
      });
      return (
        '<aside class="collab-card prod-pl-detail" aria-label="Taakdetails">' +
          '<div class="prod-pl-detail__head">' + progressIcon(prog) +
            '<input type="text" class="forms-inline-q prod-pl-detail__title" data-prinput="pl-title" value="' + escapeHtml(selCard.title) + '" aria-label="Taaktitel bewerken">' +
          '</div>' +
          '<div class="prod-pl-assign">' +
            (selCard.assignee ? '<span class="prod-avatar prod-avatar--sm" data-pl-detail-avatar="true">' + escapeHtml(initialsOf(selCard.assignee)) + '</span>' : '<span class="prod-avatar prod-avatar--sm prod-avatar--empty" data-pl-detail-avatar="true">+</span>') +
            '<label class="prod-field prod-field--grow"><span>Toewijzen</span><input type="text" class="collab-input" data-prinput="pl-assignee" value="' + escapeHtml(selCard.assignee) + '" placeholder="Naam (bijv. Fatima)" aria-label="Taakeigenaar"></label>' +
          '</div>' +
          '<div class="prod-field"><span>Labels</span>' +
            '<div class="prod-pl-labelpicker" role="group" aria-label="Taaklabels kiezen">' +
              labelChoices.map(function (lb) {
                const active = curLabels.indexOf(lb.name) !== -1;
                return '<button type="button" class="collab-btn prod-pl-lblbtn' + (active ? ' is-active' : '') + '" style="--lbl-c:' + lb.color + ';" data-pract="pl-toggle-label" data-val="' + lb.name + '" aria-pressed="' + active + '"><span class="prod-pl-lblbtn__dot" aria-hidden="true"></span><span>' + lb.name + '</span></button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="prod-pl-grid">' +
            '<label class="prod-field"><span>Bucket</span><select class="collab-select" data-prinput="pl-move-bucket" aria-label="Verplaats taak naar bucket">' + bucketOpts + '</select></label>' +
            '<div class="prod-field"><span>Voortgang</span><span class="prod-pl-progress">' + progressIcon(prog) + progLabel + '</span></div>' +
            '<label class="prod-field"><span>Prioriteit</span><select class="collab-select" data-prinput="pl-priority" aria-label="Prioriteit">' +
              ['urgent', 'important', 'medium', 'low'].map(function (p) { return '<option value="' + p + '"' + (prio === p ? ' selected' : '') + '>' + PRIORITY_LABELS[p] + '</option>'; }).join('') +
            '</select></label>' +
            '<label class="prod-field"><span>Begindatum</span><input type="date" class="collab-input" data-prinput="pl-start" value="' + escapeHtml(selCard.startDate || '') + '" aria-label="Begindatum"></label>' +
            '<label class="prod-field"><span>Einddatum</span><input type="date" class="collab-input' + (selCard.overdue ? ' prod-input--danger' : '') + '" data-prinput="pl-due" value="' + escapeHtml(selCard.dueDate) + '" aria-label="Einddatum"></label>' +
          '</div>' +
          (selCard.overdue ? '<div class="prod-pl-warn" role="note">' + ico('warning', 16) + ' Deze taak is verlopen. Verplaats of plan hem opnieuw.</div>' : '') +
          '<label class="prod-field"><span>Notities</span><textarea class="collab-textarea prod-pl-notes" data-prinput="pl-notes" placeholder="Voeg een beschrijving toe" aria-label="Notities">' + escapeHtml(selCard.notes || '') + '</textarea></label>' +
          '<div class="prod-field"><span>Controlelijst ' + doneCnt + '/' + ck.length + '</span>' +
            (ck.length
              ? '<div class="prod-pl-ckbar prod-pl-ckbar--detail" aria-label="Voortgang controlelijst ' + ckPct + '%"><span class="prod-pl-ckbar__fill" style="width:' + ckPct + '%;"></span></div>'
              : '') +
            '<div class="prod-pl-checklist">' +
              ck.map(function (ci) {
                return '<button type="button" class="prod-ck-row' + (ci.done ? ' is-done' : '') + '" data-pract="pl-chk" data-ckid="' + escapeHtml(ci.id) + '" aria-pressed="' + ci.done + '"><span class="prod-ck-box" aria-hidden="true">' + (ci.done ? ico('check', 14) : '') + '</span><span>' + escapeHtml(ci.text) + '</span></button>';
              }).join('') +
            '</div>' +
            '<div class="prod-pl-addchk">' +
              '<input type="text" class="collab-input" data-prinput="pl-new-chk" placeholder="Nieuw controlelijstitem…" aria-label="Nieuw controlelijstitem">' +
              '<button type="button" class="collab-btn" data-pract="pl-add-chk">+ Item</button>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="collab-btn collab-btn--primary" data-pract="pl-save-card">Taak opslaan</button>' +
        '</aside>'
      );
    }

    function renderPlannerCharts() {
      const pl = state.planner;
      const counts = { todo: 0, doing: 0, done: 0 };
      let overdue = 0;
      pl.cards.forEach(function (c) {
        counts[cardProgress(c)] += 1;
        if (c.overdue) overdue += 1;
      });
      const total = Math.max(1, pl.cards.length);
      const a = Math.round((counts.todo / total) * 360);
      const b = a + Math.round((counts.doing / total) * 360);
      const donut = 'conic-gradient(#8a8886 0deg ' + a + 'deg, #0078d4 ' + a + 'deg ' + b + 'deg, #31752f ' + b + 'deg 360deg)';
      const maxBucket = Math.max(1, Math.max.apply(null, pl.buckets.map(function (bk) { return pl.cards.filter(function (c) { return c.bucketId === bk.id; }).length; })));
      const people = {};
      pl.cards.forEach(function (c) { const k = c.assignee && c.assignee.trim() ? c.assignee.trim() : 'Niet toegewezen'; people[k] = (people[k] || 0) + 1; });
      const maxPeople = Math.max(1, Math.max.apply(null, Object.keys(people).map(function (k) { return people[k]; })));
      return (
        '<div class="prod-pl-charts">' +
          '<div class="collab-card prod-chart">' +
            '<strong>Status</strong>' +
            '<div class="prod-donut-wrap"><div class="prod-donut" style="background:' + donut + ';"><span>' + pl.cards.length + '<small>taken</small></span></div>' +
              '<ul class="prod-legend">' +
                '<li><span class="prod-dot" style="background:#8a8886;"></span>Niet gestart ' + counts.todo + '</li>' +
                '<li><span class="prod-dot" style="background:#0078d4;"></span>Wordt uitgevoerd ' + counts.doing + '</li>' +
                '<li><span class="prod-dot" style="background:#31752f;"></span>Voltooid ' + counts.done + '</li>' +
                '<li><span class="prod-dot" style="background:#c50f1f;"></span>Te laat ' + overdue + '</li>' +
              '</ul></div>' +
          '</div>' +
          '<div class="collab-card prod-chart"><strong>Bucket</strong>' +
            pl.buckets.map(function (bk) {
              const n = pl.cards.filter(function (c) { return c.bucketId === bk.id; }).length;
              return '<div class="prod-bar"><span>' + escapeHtml(bk.name) + '</span><span class="prod-bar__track"><span class="prod-bar__fill" style="width:' + Math.round((n / maxBucket) * 100) + '%;"></span></span><span>' + n + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="collab-card prod-chart"><strong>Leden</strong>' +
            Object.keys(people).map(function (k) {
              return '<div class="prod-bar"><span>' + escapeHtml(k) + '</span><span class="prod-bar__track"><span class="prod-bar__fill" style="width:' + Math.round((people[k] / maxPeople) * 100) + '%;"></span></span><span>' + people[k] + '</span></div>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }

    function renderPlannerSchedule() {
      const pl = state.planner;
      const withDate = pl.cards.filter(function (c) { return parseIsoDate(c.dueDate); }).sort(function (x, y) { return parseIsoDate(x.dueDate) - parseIsoDate(y.dueDate); });
      const noDate = pl.cards.filter(function (c) { return !parseIsoDate(c.dueDate); });
      const groups = {};
      const order = [];
      withDate.forEach(function (c) {
        if (!groups[c.dueDate]) { groups[c.dueDate] = []; order.push(c.dueDate); }
        groups[c.dueDate].push(c);
      });
      const chip = function (c) {
        return '<button type="button" class="prod-sched-chip' + (c.overdue ? ' is-overdue' : '') + '" data-plcard="' + escapeHtml(c.id) + '">' + progressIcon(cardProgress(c)) + '<strong>' + escapeHtml(c.title) + '</strong></button>';
      };
      return (
        '<div class="prod-sched">' +
          order.map(function (iso) {
            const d = parseIsoDate(iso);
            return '<div class="prod-sched-day"><div class="prod-sched-date"><span>' + d.getDate() + '</span><small>' + MONTHS_SHORT[d.getMonth()] + '</small></div><div class="prod-sched-items">' + groups[iso].map(chip).join('') + '</div></div>';
          }).join('') +
          '<div class="prod-sched-day"><div class="prod-sched-date prod-sched-date--none"><small>Geen<br>datum</small></div><div class="prod-sched-items">' + (noDate.length ? noDate.map(chip).join('') : '<span class="prod-fresp-sub">Alle taken hebben een einddatum.</span>') + '</div></div>' +
        '</div>'
      );
    }

    function renderPlanner() {
      const pl = state.planner;
      const selCard = pl.cards.find(function (c) { return c.id === pl.selectedCardId; }) || pl.cards[0] || null;
      const pivots = [
        { id: 'board', label: 'Bord' },
        { id: 'charts', label: 'Grafieken' },
        { id: 'schedule', label: 'Planning' },
      ];
      const quickMoveBar = selCard && ui.plannerPivot === 'board'
        ? '<div class="prod-pl-quickbar" role="region" aria-label="Snel verplaatsen van geselecteerde taak">' +
            '<span class="prod-pl-quickbar__hint"><strong>Snel verplaatsen:</strong> klik op een taak en kies direct een bucket (of sleep de kaart).</span>' +
            '<div class="prod-pl-quickbar__row">' +
              '<span class="prod-pl-quickbar__label">Verplaats <strong>' + escapeHtml(selCard.title) + '</strong> naar:</span>' +
              pl.buckets.map(function (b) {
                const isHere = selCard.bucketId === b.id;
                return '<button type="button" class="collab-btn prod-pl-quickbar__btn' + (isHere ? ' is-current' : '') + '" data-pract="pl-quick-move" data-bucket="' + escapeHtml(b.id) + '" aria-pressed="' + isHere + '"' + (isHere ? ' disabled' : '') + '>' + ico(isHere ? 'check' : 'share', 14) + '<span data-pl-quick-label="' + escapeHtml(b.id) + '">' + escapeHtml(b.name) + '</span>' + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        : '';
      let body = '';
      if (ui.plannerPivot === 'charts') body = renderPlannerCharts();
      else if (ui.plannerPivot === 'schedule') body = renderPlannerSchedule();
      else body = quickMoveBar + '<div class="prod-pl-wrap">' + renderPlannerBoard(selCard) + renderPlannerDetail(selCard) + '</div>';
      return (
        '<div class="prod-plbar" role="toolbar" aria-label="Planner opdrachtbalk">' +
          '<span class="prod-plbar__plan"><span class="prod-plbar__ico" aria-hidden="true">' + escapeHtml(initialsOf(docName()) || 'SP') + '</span><strong>' + escapeHtml(docName()) + '</strong></span>' +
          '<div class="prod-pivots" role="tablist" aria-label="Planner weergave">' +
            pivots.map(function (p) {
              return '<button type="button" class="prod-pivot" role="tab" data-plpivot="' + p.id + '" aria-selected="' + (ui.plannerPivot === p.id) + '">' + p.label + '</button>';
            }).join('') +
          '</div>' +
          '<span class="prod-plbar__group">Groeperen op: Bucket</span>' +
          renderDrop('actions', '⋯ Meer', actionsMenuHtml(), 'prod-rb-drop--end') +
        '</div>' +
        body
      );
    }

    function evaluateLive() {
      if (destroyed) return;
      const res = evaluateMission(state, cfg);
      if (api && typeof api.updateChecklist === 'function') {
        api.updateChecklist(res.statusMap);
      }
      if (res.allPassed && !completed) {
        completed = true;
        if (api && typeof api.completeMission === 'function') {
          api.completeMission({
            summary: cfg.completionSummary || 'Goed georganiseerd in OneNote, Forms & Planner! Alle werkstroomonderdelen kloppen.',
          });
        }
      }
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
      const tool = TOOL_META[state.activeTool] ? state.activeTool : 'onenote';
      const meta = TOOL_META[tool];
      const tabsHtml = ['onenote', 'forms', 'planner'].map(function (t) {
        return '<button type="button" class="collab-tab prod-apptab" role="tab" aria-selected="' + (state.activeTool === t) + '" data-prtool="' + t + '"><span class="prod-glyph prod-glyph--sm prod-glyph--' + t + '" aria-hidden="true">' + TOOL_META[t].glyph + '</span>' + TOOL_META[t].tab + '</button>';
      }).join('');

      const bodyHtml = tool === 'onenote'
        ? renderOneNote()
        : tool === 'forms'
          ? renderForms()
          : renderPlanner();

      const statusHelpByTool = {
        onenote: 'Tip: maak links secties en pagina\'s aan, voeg tags toe of koppel vergaderdetails.',
        forms: 'Tip: gebruik + Nieuwe toevoegen, stel Verplicht / Validatie / Vertakking in en test via Voorbeeld.',
        planner: 'Tip: selecteer een taak, gebruik de snelknoppen boven het bord of bewerk de taakdetails hieronder.',
      };

      containerEl.innerHTML =
        '<div class="collab-app prod-app prod-app--' + tool + '" data-prod-root="true" tabindex="-1" style="--collab-accent: ' + meta.accent + ';">' +
          '<div class="collab-tabs prod-apptabs" role="tablist" aria-label="Productiviteitsapps">' + tabsHtml + '</div>' +
          renderSuiteBar() +
          '<div class="prod-main">' + bodyHtml + '</div>' +
          '<div class="collab-status prod-status">' +
            '<span>OneNote secties: ' + state.onenote.sections.length + ' · Forms vragen: ' + state.forms.questions.length + ' · Planner taken: ' + state.planner.cards.length + '</span>' +
            '<span>' + escapeHtml(statusHelpByTool[tool] || statusHelpByTool.onenote) + '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-prod-root="true"]');
      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.collab-menu');
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.clampPopup === 'function') {
            global.O365.SimUI.clampPopup(menuEl, rootApp);
          } else {
            const appRect = rootApp.getBoundingClientRect();
            const forcedRight = menuEl.classList.contains('collab-menu--right');
            if (!forcedRight) menuEl.classList.remove('collab-menu--right');
            menuEl.style.left = '';
            menuEl.style.right = '';
            const mRect = menuEl.getBoundingClientRect();
            if (mRect.right > appRect.right - 6) {
              menuEl.classList.add('collab-menu--right');
            }
            const rRect = menuEl.getBoundingClientRect();
            if (rRect.left < appRect.left + 6) {
              menuEl.classList.remove('collab-menu--right');
              const pRect = menuEl.parentElement ? menuEl.parentElement.getBoundingClientRect() : appRect;
              menuEl.style.left = Math.round(appRect.left + 6 - pRect.left) + 'px';
              menuEl.style.maxWidth = Math.max(200, Math.round(appRect.width - 12)) + 'px';
            }
          }
        }
        rootApp.addEventListener('click', function () {
          if (ui.openMenu) {
            ui.openMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            if (ui.openMenu || ui.sharePanel || ui.addOpen || ui.addCardBucket || ui.previewOpen) {
              ev.preventDefault();
              ui.openMenu = null;
              ui.sharePanel = false;
              ui.addOpen = false;
              ui.addCardBucket = null;
              ui.previewOpen = false;
              render();
            }
            return;
          }
          if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && String(ev.key || '').toLowerCase() === 'e') {
            ev.preventDefault();
            const searchEl = containerEl.querySelector('[data-prinput="suite-search"]');
            if (searchEl && typeof searchEl.focus === 'function') {
              searchEl.focus();
              if (typeof searchEl.select === 'function' && searchEl.value) searchEl.select();
            }
            return;
          }
          if (state.activeTool === 'onenote' && (ev.ctrlKey || ev.metaKey)) {
            const k = String(ev.key || '').toLowerCase();
            if (!ev.shiftKey && k === 'z') {
              ev.preventDefault();
              applyOneNoteUndo();
            } else if (k === 'y' || (ev.shiftKey && k === 'z')) {
              ev.preventDefault();
              applyOneNoteRedo();
            } else if (!ev.shiftKey && (k === 'b' || k === 'i' || k === 'u')) {
              ev.preventDefault();
              const styleKey = k === 'b' ? 'bold' : k === 'i' ? 'italic' : 'underline';
              const styleLabel = k === 'b' ? 'Vet (Ctrl+B)' : k === 'i' ? 'Cursief (Ctrl+I)' : 'Onderstrepen (Ctrl+U)';
              ui.onTextStyle[styleKey] = !ui.onTextStyle[styleKey];
              render();
              info(styleLabel + (ui.onTextStyle[styleKey] ? ' ingeschakeld' : ' uitgeschakeld') + ' in OneNote.', 'info');
              focusOneNoteAfterHistory();
            } else if (!ev.shiftKey && (k === '1' || k === '2' || k === '3')) {
              ev.preventDefault();
              const pg = currentPage();
              if (!pg) return;
              const tEl = containerEl.querySelector('[data-prinput="on-title"]');
              const cEl = containerEl.querySelector('[data-prinput="on-content"]');
              if (tEl && tEl.value.trim()) pg.title = tEl.value.trim();
              if (cEl) pg.content = cEl.value;
              const tagVal = k === '1' ? 'Taak' : k === '2' ? 'Belangrijk' : 'Vraag';
              const idx = pg.tags.indexOf(tagVal);
              if (idx === -1) pg.tags.push(tagVal);
              else pg.tags.splice(idx, 1);
              pushOnHistory();
              sync('Tag "' + tagVal + '" (Ctrl+' + k + ') bijgewerkt op pagina "' + pg.title + '".');
              focusOneNoteAfterHistory();
            }
          }
        });
      }

      // Live SuiteBar search input (OneNote pages / Planner cards / Forms questions)
      const suiteSearch = containerEl.querySelector('[data-prinput="suite-search"]');
      if (suiteSearch) {
        suiteSearch.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            ui.searchQuery = this.value;
            render();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            if (ui.searchQuery || this.value) {
              ui.searchQuery = '';
              this.value = '';
              render();
            }
          }
        });
        suiteSearch.addEventListener('search', function () {
          ui.searchQuery = this.value;
          render();
        });
        suiteSearch.addEventListener('change', function () {
          ui.searchQuery = this.value;
          render();
        });
      }

      const dropBtns = containerEl.querySelectorAll('[data-prdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-prdrop');
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const toolBtns = containerEl.querySelectorAll('[data-prtool]');
      for (let i = 0; i < toolBtns.length; i += 1) {
        toolBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeTool = this.getAttribute('data-prtool');
          ui.openMenu = null;
          ui.searchQuery = '';
          render();
        });
      }

      const ribbonTabs = containerEl.querySelectorAll('[data-prribbon]');
      for (let i = 0; i < ribbonTabs.length; i += 1) {
        ribbonTabs[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.ribbonTab = this.getAttribute('data-prribbon');
          ui.openMenu = null;
          render();
        });
      }

      const fmPivots = containerEl.querySelectorAll('[data-fmpivot]');
      for (let i = 0; i < fmPivots.length; i += 1) {
        fmPivots[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.formsPivot = this.getAttribute('data-fmpivot');
          ui.openMenu = null;
          render();
        });
      }

      const plPivots = containerEl.querySelectorAll('[data-plpivot]');
      for (let i = 0; i < plPivots.length; i += 1) {
        plPivots[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.plannerPivot = this.getAttribute('data-plpivot');
          ui.openMenu = null;
          render();
        });
      }

      const secBtns = containerEl.querySelectorAll('[data-onsec]');
      for (let i = 0; i < secBtns.length; i += 1) {
        secBtns[i].addEventListener('click', function () {
          state.onenote.selectedSectionId = this.getAttribute('data-onsec');
          const s = state.onenote.sections.find(function (x) { return x.id === state.onenote.selectedSectionId; });
          state.onenote.selectedPageId = s && s.pages[0] ? s.pages[0].id : null;
          ui.openMenu = null;
          ui.onCaret = null;
          render();
        });
      }

      const pgBtns = containerEl.querySelectorAll('[data-onpage]');
      for (let i = 0; i < pgBtns.length; i += 1) {
        pgBtns[i].addEventListener('click', function () {
          state.onenote.selectedPageId = this.getAttribute('data-onpage');
          ui.openMenu = null;
          ui.onCaret = null;
          render();
        });
      }

      const plCards = containerEl.querySelectorAll('[data-plcard]');
      for (let i = 0; i < plCards.length; i += 1) {
        plCards[i].addEventListener('click', function () {
          state.planner.selectedCardId = this.getAttribute('data-plcard');
          ui.openMenu = null;
          ui.plannerPivot = 'board';
          render();
          const detail = containerEl.querySelector('.prod-pl-detail');
          if (detail && typeof detail.scrollIntoView === 'function' && global.innerWidth && global.innerWidth < 980) {
            detail.scrollIntoView({ block: 'nearest' });
          }
        });
      }

      // Forms: clicking a question card makes it the active card (real Forms shows the toolbar only there).
      const qCards = containerEl.querySelectorAll('[data-prq]');
      for (let i = 0; i < qCards.length; i += 1) {
        qCards[i].addEventListener('click', function () {
          const qid = this.getAttribute('data-prq');
          if (ui.activeQ === qid) return;
          ui.activeQ = qid;
          for (let k = 0; k < qCards.length; k += 1) {
            qCards[k].classList.toggle('is-active', qCards[k].getAttribute('data-prq') === qid);
          }
        });
      }

      // Live autosave for OneNote sheet title & body
      const onTitleInp = containerEl.querySelector('[data-prinput="on-title"]');
      if (onTitleInp) {
        onTitleInp.addEventListener('input', function () {
          const pg = currentPage();
          if (pg) {
            pg.title = this.value;
            const pgTitle = containerEl.querySelector('[data-onpage="' + pg.id + '"] .prod-on-page__title');
            if (pgTitle) pgTitle.textContent = this.value || 'Naamloze pagina';
            evaluateLive();
          }
        });
        onTitleInp.addEventListener('change', function () {
          pushOnHistory();
        });
      }
      const onContentArea = containerEl.querySelector('[data-prinput="on-content"]');
      if (onContentArea) {
        const recordCaret = function () {
          if (typeof onContentArea.selectionStart === 'number') {
            ui.onCaret = {
              start: onContentArea.selectionStart,
              end: typeof onContentArea.selectionEnd === 'number' ? onContentArea.selectionEnd : onContentArea.selectionStart,
            };
          }
        };
        onContentArea.addEventListener('input', function () {
          const pg = currentPage();
          if (pg) {
            pg.content = this.value;
            recordCaret();
            const pgMeta = containerEl.querySelector('[data-onpage="' + pg.id + '"] .prod-on-page__meta');
            if (pgMeta) pgMeta.textContent = this.value.trim().slice(0, 48) || 'Lege pagina';
            evaluateLive();
          }
        });
        onContentArea.addEventListener('click', recordCaret);
        onContentArea.addEventListener('keyup', recordCaret);
        onContentArea.addEventListener('blur', recordCaret);
        onContentArea.addEventListener('change', function () {
          pushOnHistory();
        });
      }

      // Live inline Form title editing synced to SuiteBar
      const fmTitleInp = containerEl.querySelector('[data-prinput="fm-title"]');
      if (fmTitleInp) {
        fmTitleInp.addEventListener('input', function () {
          state.forms.title = this.value;
          const docEl = containerEl.querySelector('[data-prod-docname="true"]');
          if (docEl) {
            docEl.textContent = this.value || 'Naamloos formulier';
            docEl.setAttribute('title', this.value || 'Naamloos formulier');
          }
          evaluateLive();
        });
      }

      // Live inline question title editing in Microsoft Forms
      const fmEditInputs = containerEl.querySelectorAll('[data-prinput="fm-edit-q"]');
      for (let fq = 0; fq < fmEditInputs.length; fq += 1) {
        fmEditInputs[fq].addEventListener('input', function () {
          const qid = this.getAttribute('data-qid');
          const q = state.forms.questions.find(function (x) { return x.id === qid; });
          if (q) {
            q.text = this.value;
            evaluateLive();
          }
        });
      }

      // Live inline choice option editing in Microsoft Forms
      const fmOptInputs = containerEl.querySelectorAll('[data-prinput="fm-opt"]');
      for (let fo = 0; fo < fmOptInputs.length; fo += 1) {
        fmOptInputs[fo].addEventListener('click', function (ev) { ev.stopPropagation(); });
        fmOptInputs[fo].addEventListener('input', function () {
          const qid = this.getAttribute('data-qid');
          const oidx = Number(this.getAttribute('data-oidx'));
          const q = state.forms.questions.find(function (x) { return x.id === qid; });
          if (q) {
            const opts = getQuestionOptions(q);
            if (Number.isInteger(oidx) && oidx >= 0 && oidx < opts.length) {
              opts[oidx] = this.value;
            }
          }
        });
      }

      // Inline question type selector on Forms question card
      const fmTypeSelects = containerEl.querySelectorAll('[data-prinput="fm-edit-qtype"]');
      for (let ft = 0; ft < fmTypeSelects.length; ft += 1) {
        fmTypeSelects[ft].addEventListener('click', function (ev) { ev.stopPropagation(); });
        fmTypeSelects[ft].addEventListener('change', function () {
          const qid = this.getAttribute('data-qid');
          const q = state.forms.questions.find(function (x) { return x.id === qid; });
          if (q && QTYPE_LABELS[this.value]) {
            q.qType = this.value;
            if (q.qType === 'choice') getQuestionOptions(q);
            ui.activeQ = qid;
            sync('Vraagtype gewijzigd naar ' + QTYPE_LABELS[this.value] + '.');
          }
        });
      }

      // Live inline Planner bucket title editing (synced to detail select + quickMoveBar!)
      const plBucketInps = containerEl.querySelectorAll('[data-prinput="pl-bucket-name"]');
      for (let bi = 0; bi < plBucketInps.length; bi += 1) {
        plBucketInps[bi].addEventListener('input', function () {
          const bid = this.getAttribute('data-bid');
          const b = state.planner.buckets.find(function (x) { return x.id === bid; });
          if (b) {
            b.name = this.value;
            const opt = containerEl.querySelector('[data-prinput="pl-move-bucket"] option[value="' + bid + '"]');
            if (opt) opt.textContent = this.value || 'Bucket';
            const quickLbl = containerEl.querySelector('[data-pl-quick-label="' + bid + '"]');
            if (quickLbl) quickLbl.textContent = this.value || 'Bucket';
            evaluateLive();
          }
        });
      }

      // Live inline task title editing in Microsoft Planner
      const plTitleInp = containerEl.querySelector('[data-prinput="pl-title"]');
      if (plTitleInp) {
        plTitleInp.addEventListener('input', function () {
          const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
          if (card) {
            card.title = this.value;
            const cBtn = containerEl.querySelector('[data-plcard="' + card.id + '"] strong');
            if (cBtn) cBtn.textContent = this.value || 'Naamloze taak';
            evaluateLive();
          }
        });
      }

      // Planner task details: LIVE-SAVE all fields so checking a subtask or changing priority NEVER wipes unsaved edits (P0.1)
      const selectedCard = function () {
        return state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; }) || null;
      };
      const assigneeInp = containerEl.querySelector('[data-prinput="pl-assignee"]');
      if (assigneeInp) {
        assigneeInp.addEventListener('input', function () {
          const card = selectedCard();
          if (!card) return;
          card.assignee = this.value;
          const ini = initialsOf(card.assignee) || '+';
          const isEmpty = !card.assignee.trim();
          const detailAv = containerEl.querySelector('[data-pl-detail-avatar="true"]');
          if (detailAv) {
            detailAv.textContent = ini;
            detailAv.classList.toggle('prod-avatar--empty', isEmpty);
          }
          const cardAv = containerEl.querySelector('[data-pl-card-avatar="' + card.id + '"]');
          if (cardAv) {
            cardAv.textContent = ini;
            cardAv.classList.toggle('prod-avatar--empty', isEmpty);
          }
          evaluateLive();
        });
      }
      const dueInp = containerEl.querySelector('[data-prinput="pl-due"]');
      if (dueInp) {
        dueInp.addEventListener('change', function () {
          const card = selectedCard();
          if (!card) return;
          const wasOverdue = Boolean(card.overdue);
          card.dueDate = this.value;
          if (card.dueDate && !isPast(card.dueDate)) {
            card.overdue = false;
          }
          sync(
            wasOverdue && !card.overdue
              ? 'Einddatum van "' + card.title + '" bijgewerkt naar een toekomstige datum — de status "Verlopen" is automatisch gewist in Microsoft Planner.'
              : 'Einddatum van "' + card.title + '" bijgewerkt.'
          );
        });
      }
      const moveBucketSel = containerEl.querySelector('[data-prinput="pl-move-bucket"]');
      if (moveBucketSel) {
        moveBucketSel.addEventListener('change', function () {
          const card = selectedCard();
          if (!card) return;
          const wasOverdue = Boolean(card.overdue);
          card.bucketId = this.value;
          if (card.bucketId !== 'todo' && card.overdue) card.overdue = false;
          const b = state.planner.buckets.find(function (x) { return x.id === card.bucketId; });
          const overdueNote = wasOverdue && !card.overdue
            ? (card.bucketId === 'done'
                ? ' De status "Verlopen" is gewist omdat de taak nu is afgerond in Microsoft Planner.'
                : ' De status "Verlopen" is bijgewerkt omdat je de taak actief hebt opgepakt en uit "Nog te doen" hebt verplaatst.')
            : '';
          sync('Taak "' + card.title + '" verplaatst naar bucket "' + (b ? b.name : card.bucketId) + '".' + overdueNote, 'success');
        });
      }
      const prioSel = containerEl.querySelector('[data-prinput="pl-priority"]');
      if (prioSel) {
        prioSel.addEventListener('change', function () {
          const card = selectedCard();
          if (!card) return;
          card.priority = this.value;
          sync('Prioriteit ingesteld op ' + (PRIORITY_LABELS[this.value] || this.value) + '.');
        });
      }
      const startInp = containerEl.querySelector('[data-prinput="pl-start"]');
      if (startInp) {
        startInp.addEventListener('change', function () {
          const card = selectedCard();
          if (card) card.startDate = this.value;
        });
      }
      const notesInp = containerEl.querySelector('[data-prinput="pl-notes"]');
      if (notesInp) {
        notesInp.addEventListener('input', function () {
          const card = selectedCard();
          if (card) card.notes = this.value;
        });
      }

      // Enter key shortcuts across OneNote, Forms & Planner creation inputs
      const prEnterPairs = [
        { inp: 'on-new-sec', act: 'on-add-sec' },
        { inp: 'on-new-page', act: 'on-add-page' },
        { inp: 'fm-qtext', act: 'fm-add-q' },
        { inp: 'pl-new-bucket', act: 'pl-add-bucket' },
        { inp: 'pl-new-card', act: 'pl-add-card' },
        { inp: 'pl-new-chk', act: 'pl-add-chk' },
      ];
      for (let pe = 0; pe < prEnterPairs.length; pe += 1) {
        const pair = prEnterPairs[pe];
        const inpEl = containerEl.querySelector('[data-prinput="' + pair.inp + '"]');
        if (inpEl) {
          inpEl.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              const btn = containerEl.querySelector('[data-pract="' + pair.act + '"]');
              if (btn) btn.click();
            } else if (ev.key === 'Escape' && pair.inp === 'pl-new-card') {
              ui.addCardBucket = null;
              render();
            }
          });
        }
      }

      const prevInps = containerEl.querySelectorAll('[data-prinput="fm-prev-inp"]');
      for (let pi = 0; pi < prevInps.length; pi += 1) {
        prevInps[pi].addEventListener('input', function () {
          const qid = this.getAttribute('data-qid');
          if (!qid) return;
          const prevBranch = evaluateFormsBranching(state.forms.questions, ui.previewAnswers);
          ui.previewAnswers[qid] = this.value;
          const q = state.forms.questions.find(function (x) { return x.id === qid; });
          if (q) {
            const valErr = this.value.trim() ? validateFormsAnswer(q, this.value) : '';
            if (valErr) ui.previewErrors[qid] = valErr;
            else delete ui.previewErrors[qid];
            const errEl = containerEl.querySelector('[data-prev-err="' + qid + '"]');
            if (errEl) {
              errEl.textContent = valErr;
              errEl.hidden = !valErr;
            }
            this.classList.toggle('prod-input--danger', Boolean(valErr));
          }
          const nextBranch = evaluateFormsBranching(state.forms.questions, ui.previewAnswers);
          if (prevBranch.triggered !== nextBranch.triggered || prevBranch.answeredAny !== nextBranch.answeredAny) {
            render();
            const restored = containerEl.querySelector('[data-prinput="fm-prev-inp"][data-qid="' + qid + '"]');
            if (restored && typeof restored.focus === 'function') restored.focus({ preventScroll: true });
          }
        });
      }

      const prevBranchInp = containerEl.querySelector('[data-prinput="fm-prev-branch"]');
      if (prevBranchInp) {
        prevBranchInp.addEventListener('input', function () {
          ui.previewBranchAnswer = this.value;
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-pract]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-pract');
          const val = this.getAttribute('data-val');
          ui.openMenu = null;

          if (act === 'toggle-sections') {
            ui.showSectionsPane = !ui.showSectionsPane;
            render();
          } else if (act === 'on-ruled') {
            ui.ruled = !ui.ruled;
            render();
          } else if (act === 'on-ink') {
            ui.inkTool = ui.inkTool === val ? '' : val;
            render();
          } else if (act === 'on-undo') {
            applyOneNoteUndo();
          } else if (act === 'on-redo') {
            applyOneNoteRedo();
          } else if (act === 'on-fmt') {
            const pg = currentPage();
            if (!pg) return;
            const cEl = containerEl.querySelector('[data-prinput="on-content"]');
            if (cEl && typeof cEl.value === 'string') {
              pg.content = cEl.value;
            }
            const prefix = val === 'heading'
              ? 'KOP: Belangrijk onderwerp\n'
              : val === 'heading2'
                ? 'Subkop: Deelonderwerp\n'
                : val === 'bullet'
                  ? '• '
                  : val === 'numbered'
                    ? '1. '
                    : '☐ ';
            const rawText = String(pg.content || '');
            let insertedPos = null;
            if (ui.onCaret && typeof ui.onCaret.start === 'number' && ui.onCaret.start >= 0 && ui.onCaret.start <= rawText.length) {
              const start = ui.onCaret.start;
              const end = typeof ui.onCaret.end === 'number' && ui.onCaret.end >= start && ui.onCaret.end <= rawText.length ? ui.onCaret.end : start;
              const needsNl = start > 0 && rawText.charAt(start - 1) !== '\n';
              const insertStr = (needsNl ? '\n' : '') + prefix;
              pg.content = rawText.slice(0, start) + insertStr + rawText.slice(end);
              insertedPos = start + insertStr.length;
            } else if (cEl && typeof cEl.selectionStart === 'number' && cEl.selectionStart > 0 && cEl.selectionStart <= rawText.length) {
              const start = cEl.selectionStart;
              const end = typeof cEl.selectionEnd === 'number' && cEl.selectionEnd >= start && cEl.selectionEnd <= rawText.length ? cEl.selectionEnd : start;
              const needsNl = rawText.charAt(start - 1) !== '\n';
              const insertStr = (needsNl ? '\n' : '') + prefix;
              pg.content = rawText.slice(0, start) + insertStr + rawText.slice(end);
              insertedPos = start + insertStr.length;
            } else {
              pg.content = (rawText ? rawText.replace(/\s+$/, '') + '\n' : '') + prefix;
              insertedPos = pg.content.length;
            }
            ui.onCaret = { start: insertedPos, end: insertedPos };
            pushOnHistory();
            sync('Opmaak toegevoegd aan OneNote-pagina.');
            const afterEl = containerEl.querySelector('[data-prinput="on-content"]');
            if (afterEl && typeof afterEl.focus === 'function') {
              afterEl.focus({ preventScroll: true });
              if (typeof afterEl.setSelectionRange === 'function') {
                afterEl.setSelectionRange(insertedPos, insertedPos);
              }
            }
          } else if (act === 'on-style') {
            if (val === 'bold' || val === 'italic' || val === 'underline') {
              ui.onTextStyle[val] = !ui.onTextStyle[val];
              const lbl = val === 'bold' ? 'Vet (Ctrl+B)' : val === 'italic' ? 'Cursief (Ctrl+I)' : 'Onderstrepen (Ctrl+U)';
              render();
              info(lbl + (ui.onTextStyle[val] ? ' ingeschakeld' : ' uitgeschakeld') + ' in OneNote.', 'info');
              focusOneNoteAfterHistory();
            }
          } else if (act === 'on-tag-chip') {
            const pg = currentPage();
            if (!pg || !val) return;
            if (val === 'Taak') {
              pg.todoChecked = !pg.todoChecked;
              pushOnHistory();
              sync(pg.todoChecked ? 'Taak afgevinkt op OneNote-pagina "' + pg.title + '".' : 'Taak weer opengezet op OneNote-pagina "' + pg.title + '".');
            } else {
              const idx = pg.tags.indexOf(val);
              if (idx !== -1) pg.tags.splice(idx, 1);
              pushOnHistory();
              sync('Tag "' + val + '" verwijderd van pagina "' + pg.title + '".');
            }
          } else if (act === 'on-add-sec') {
            const inp = containerEl.querySelector('[data-prinput="on-new-sec"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              info('Typ eerst een naam voor de nieuwe OneNote-sectie en klik daarna opnieuw op + Sectie toevoegen.', 'info');
              if (inp) inp.focus();
              return;
            }
            const sid = 'sec' + (state.onenote.sections.length + 1);
            const pid = 'p_' + sid + '_1';
            state.onenote.sections.push({ id: sid, name: nm, pages: [{ id: pid, title: 'Overzicht ' + nm, content: '', tags: [], meetingLinked: false }] });
            state.onenote.selectedSectionId = sid;
            state.onenote.selectedPageId = pid;
            ui.onCaret = null;
            pushOnHistory();
            sync('OneNote-sectie "' + nm + '" aangemaakt.');
          } else if (act === 'on-add-page') {
            const inp = containerEl.querySelector('[data-prinput="on-new-page"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              info('Typ eerst een paginatitel en klik daarna opnieuw op + Pagina toevoegen.', 'info');
              if (inp) inp.focus();
              return;
            }
            const sec = currentSection();
            const pid = 'p_' + Date.now().toString(36);
            sec.pages.push({ id: pid, title: nm, content: '', tags: [], meetingLinked: false });
            state.onenote.selectedPageId = pid;
            ui.onCaret = null;
            pushOnHistory();
            sync('OneNote-pagina "' + nm + '" toegevoegd.');
          } else if (act === 'on-save' || act === 'on-tag' || act === 'on-link-meeting' || act === 'on-insert-date') {
            const pg = currentPage();
            if (!pg) return;
            const tEl = containerEl.querySelector('[data-prinput="on-title"]');
            const cEl = containerEl.querySelector('[data-prinput="on-content"]');
            if (tEl && tEl.value.trim()) pg.title = tEl.value.trim();
            if (cEl) pg.content = cEl.value;
            if (act === 'on-tag') {
              const idx = pg.tags.indexOf(val);
              if (idx === -1) pg.tags.push(val);
              else pg.tags.splice(idx, 1);
              pushOnHistory();
              sync('Tag "' + val + '" bijgewerkt op pagina "' + pg.title + '".');
            } else if (act === 'on-link-meeting') {
              pg.meetingLinked = !pg.meetingLinked;
              if (pg.meetingLinked && String(pg.content || '').indexOf('Agenda:') === -1) {
                const tpl = 'Agenda:\n• \nBesluiten:\n• \nActiepunten:\n☐ ';
                pg.content = (pg.content && pg.content.trim() ? pg.content.replace(/\s+$/, '') + '\n\n' : '') + tpl;
              }
              pushOnHistory();
              sync(
                pg.meetingLinked
                  ? 'Vergaderdetails gekoppeld en notulensjabloon (Agenda / Besluiten / Actiepunten) toegevoegd aan OneNote.'
                  : 'Vergaderdetails ontkoppeld van deze OneNote-pagina.',
                pg.meetingLinked ? 'success' : 'info'
              );
            } else if (act === 'on-insert-date') {
              const now = new Date();
              pg.content = (pg.content ? pg.content.replace(/\s+$/, '') + '\n' : '') + formatLongDate(now) + ' ' + formatTime(now) + '\n';
              pushOnHistory();
              sync('Datum en tijd ingevoegd.');
            } else {
              pushOnHistory();
              sync('OneNote-notitieblok gesynchroniseerd.');
            }
          } else if (act === 'fm-new') {
            ui.addOpen = !ui.addOpen;
            render();
            const qt = containerEl.querySelector('[data-prinput="fm-qtext"]');
            if (qt && ui.addOpen) qt.focus();
          } else if (act === 'fm-pick-type') {
            if (QTYPE_LABELS[val]) ui.newQType = val;
            const typed = containerEl.querySelector('[data-prinput="fm-qtext"]');
            const keep = typed ? typed.value : '';
            render();
            const qt = containerEl.querySelector('[data-prinput="fm-qtext"]');
            if (qt) { qt.value = keep; qt.focus(); }
          } else if (act === 'fm-add-q') {
            const txtEl = containerEl.querySelector('[data-prinput="fm-qtext"]');
            const tpEl = containerEl.querySelector('[data-prinput="fm-qtype"]');
            const txt = txtEl ? txtEl.value.trim() : '';
            if (txt.length < 5) { recordErr('Typ een duidelijke vraagtekst van minimaal 5 tekens.'); return; }
            let qn = state.forms.questions.length + 1;
            while (state.forms.questions.some(function (x) { return x.id === 'q' + qn; })) qn += 1;
            const qid = 'q' + qn;
            const qType = (tpEl && tpEl.value) || ui.newQType;
            const newQ = {
              id: qid,
              text: txt,
              qType,
              required: false,
              validation: '',
              branchTo: '',
            };
            if (qType === 'choice') {
              newQ.options = ['Optie 1', 'Optie 2'];
            }
            state.forms.questions.push(newQ);
            ui.activeQ = qid;
            ui.addOpen = false;
            sync('Vraag toegevoegd aan het Microsoft Forms-formulier.');
          } else if (act === 'fm-add-opt') {
            const qid = this.getAttribute('data-qid');
            const q = state.forms.questions.find(function (x) { return x.id === qid; });
            if (q) {
              const opts = getQuestionOptions(q);
              opts.push('Optie ' + (opts.length + 1));
              ui.activeQ = qid;
              sync('Keuzeoptie toegevoegd aan de vraag.');
            }
          } else if (act === 'fm-del-opt') {
            const qid = this.getAttribute('data-qid');
            const oidx = Number(this.getAttribute('data-oidx'));
            const q = state.forms.questions.find(function (x) { return x.id === qid; });
            if (q && Array.isArray(q.options) && q.options.length > 2 && Number.isInteger(oidx) && oidx >= 0 && oidx < q.options.length) {
              q.options.splice(oidx, 1);
              ui.activeQ = qid;
              sync('Keuzeoptie verwijderd.');
            }
          } else if (act === 'fm-prev-pick') {
            const qid = this.getAttribute('data-qid');
            if (qid) {
              ui.previewAnswers[qid] = val;
              delete ui.previewErrors[qid];
              const branchInfo = evaluateFormsBranching(state.forms.questions, ui.previewAnswers);
              const livePaths = computePreviewBranchPaths(state.forms.questions, ui.previewAnswers);
              render();
              info(
                livePaths.pathByQ[qid] || (branchInfo.hasBranching && branchInfo.triggered
                  ? '↳ Vertakking actief: springt naar vervolgvraag in ' + branchInfo.targetLabel + '!'
                  : 'Testantwoord geselecteerd in de Voorbeeldweergave.'),
                'info'
              );
            }
          } else if (act === 'fm-del-q') {
            const qid = this.getAttribute('data-qid');
            if (state.forms.questions.length <= 1) return;
            state.forms.questions = state.forms.questions.filter(function (x) { return x.id !== qid; });
            if (ui.activeQ === qid) ui.activeQ = state.forms.questions[0] ? state.forms.questions[0].id : null;
            sync('Vraag verwijderd uit het formulier.');
          } else if (act === 'fm-dup-q') {
            const qid = this.getAttribute('data-qid');
            const qi = state.forms.questions.findIndex(function (x) { return x.id === qid; });
            if (qi === -1) return;
            const copy = cloneDeep(state.forms.questions[qi]);
            copy.id = 'q' + Date.now().toString(36) + state.forms.questions.length;
            copy.branchTo = '';
            copy.branching = '';
            state.forms.questions.splice(qi + 1, 0, copy);
            ui.activeQ = copy.id;
            sync('Vraag gekopieerd — de kopie staat direct onder het origineel.');
          } else if (act === 'fm-move-q') {
            const qid = this.getAttribute('data-qid');
            const qs = state.forms.questions;
            const qi = qs.findIndex(function (x) { return x.id === qid; });
            const ti = val === 'up' ? qi - 1 : qi + 1;
            if (qi === -1 || ti < 0 || ti >= qs.length) return;
            const moved = qs.splice(qi, 1)[0];
            qs.splice(ti, 0, moved);
            ui.activeQ = qid;
            sync('Vraag ' + (val === 'up' ? 'omhoog' : 'omlaag') + ' verplaatst (nu vraag ' + (ti + 1) + ').');
          } else if (act === 'fm-add-sec') {
            state.forms.sections += 1;
            sync('Extra sectie toegevoegd (totaal ' + state.forms.sections + ' secties).');
          } else if (act === 'fm-req' || act === 'fm-val' || act === 'fm-branch') {
            const qid = this.getAttribute('data-qid');
            const q = state.forms.questions.find(function (x) { return x.id === qid; });
            if (!q) return;
            ui.activeQ = qid;
            if (act === 'fm-req') {
              q.required = !q.required;
              sync(
                q.required
                  ? 'Vraag gemarkeerd als Verplicht (*): in Microsoft Forms kan een respondent het formulier nu niet indienen zonder deze vraag in te vullen.'
                  : 'Verplicht (*) uitgeschakeld: respondenten mogen deze vraag nu overslaan.'
              );
            } else if (act === 'fm-val') {
              q.validation = q.validation ? '' : 'Getal 1–10';
              if (q.validation && (q.qType === 'choice' || q.qType === 'date')) {
                sync(
                  'Validatie ingesteld (' + q.validation + '). Tip: in Microsoft Forms geldt een numerieke beperking (1–10) voor tekst- en scorevragen; meerkeuze- en datumvragen blijven zonder blokkade in te vullen in Voorbeeld.',
                  'info'
                );
              } else {
                sync(
                  q.validation
                    ? 'Validatie ingesteld (' + q.validation + '): Microsoft Forms controleert automatisch of het ingevulde antwoord aan het juiste formaat voldoet.'
                    : 'Validatie verwijderd: Microsoft Forms accepteert nu elk willekeurig tekstantwoord.'
                );
              }
            } else if (act === 'fm-branch') {
              const hasBranch = Boolean(q.branchTo || q.branching);
              q.branchTo = hasBranch ? '' : 'Sectie 2 (Vervolgvraag)';
              if (hasBranch) q.branching = '';
              sync(
                q.branchTo
                  ? 'Vertakking (Branching) ingesteld naar "' + q.branchTo + '": respondenten zien hierdoor alleen relevante vervolgvragen op basis van hun antwoord.'
                  : 'Vertakking verwijderd: het formulier volgt nu weer de standaardvolgorde.'
              );
            }
          } else if (act === 'fm-share-open') {
            ui.sharePanel = !ui.sharePanel;
            render();
          } else if (act === 'fm-share-anyone' || act === 'fm-share-org') {
            if (act === 'fm-share-anyone') {
              state.forms.shareScope = 'anyone';
            } else if (val === 'set') {
              state.forms.shareScope = 'org';
            } else {
              state.forms.shareScope = state.forms.shareScope === 'org' ? 'anyone' : 'org';
            }
            if (state.forms.shareScope === 'org') {
              sync('Formulier ingesteld op "Alleen personen binnen organisatie".', 'success');
            } else {
              const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
              const requiresOrg = rules.some(function (r) { return r && r.type === 'formsShare' && r.scope === 'org'; });
              if (requiresOrg) {
                render();
                evaluateLive();
                recordErr(
                  'Pas op voor overdeling in Microsoft Forms! Een intern ROCvA- of werkplekformulier mag niet op "Iedereen kan antwoorden" staan: buitenstaanders kunnen dan zonder inloggen invullen en je ziet niet wie heeft geantwoord. Kies "Alleen personen in mijn organisatie".'
                );
              } else {
                sync('Iedereen met de koppeling kan nu antwoorden (let op: respondenten hoeven niet in te loggen met een werk- of schoolaccount).');
              }
            }
          } else if (act === 'fm-copy-link') {
            info('Koppeling naar het formulier gekopieerd.');
          } else if (act === 'fm-preview') {
            if (ui.formsPivot !== 'questions') {
              ui.formsPivot = 'questions';
              ui.previewOpen = true;
            } else {
              ui.previewOpen = !ui.previewOpen;
            }
            ui.previewErrors = {};
            render();
            info(
              ui.previewOpen
                ? 'Voorbeeldweergave geopend: vul als respondent antwoorden in en klik onderaan op "Verzenden" om je formulier echt te testen.'
                : 'Voorbeeldweergave gesloten.',
              'info'
            );
          } else if (act === 'fm-preview-close') {
            ui.previewOpen = false;
            ui.previewErrors = {};
            render();
          } else if (act === 'fm-prev-submit') {
            const errs = {};
            const errDetails = [];
            state.forms.questions.forEach(function (q, idx) {
              const eMsg = validateFormsAnswer(q, ui.previewAnswers[q.id]);
              if (eMsg) {
                errs[q.id] = eMsg;
                errDetails.push('Vraag ' + (idx + 1) + ': ' + eMsg);
              }
            });
            if (errDetails.length > 0) {
              ui.previewErrors = errs;
              render();
              recordErr(
                'Microsoft Forms blokkeert het verzenden omdat niet alle velden geldig zijn ingevuld — ' + errDetails[0]
              );
              return;
            }
            ui.previewErrors = {};
            const branchInfo = evaluateFormsBranching(state.forms.questions, ui.previewAnswers);
            state.forms.lastSubmission = {
              submittedAt: formatTime(new Date()),
              answers: cloneDeep(ui.previewAnswers),
              branchTriggered: branchInfo.triggered,
              branchAnswer: String(ui.previewBranchAnswer || '').trim(),
            };
            state.forms.previewSubmitted = true;
            sync('Testinzending via Voorbeeld succesvol verzonden! Bekijk je echte antwoorden op het tabblad Antwoorden.', 'success');
          } else if (act === 'fm-theme') {
            ui.formsTheme = val || 'teal';
            render();
            info('Formulierstijl gewijzigd.', 'info');
          } else if (act === 'fm-link-planner') {
            state.forms.linkedToPlanner = true;
            sync('Forms-antwoorden gekoppeld aan een automatische Planner-taakstroom!', 'success');
          } else if (act === 'pl-toggle-done') {
            const cid = this.getAttribute('data-cid');
            const card = state.planner.cards.find(function (c) { return c.id === cid; });
            if (!card) return;
            state.planner.selectedCardId = card.id;
            const doneBucket = state.planner.buckets.find(function (b) {
              return b.id === 'done' || /afgerond|voltooid|klaar|gereed|done/i.test(b.name);
            }) || state.planner.buckets[state.planner.buckets.length - 1];
            const openBucket = state.planner.buckets.find(function (b) { return b.id !== doneBucket.id; }) || state.planner.buckets[0];
            const isCurrentlyDone = card.bucketId === doneBucket.id;
            if (isCurrentlyDone) {
              card.bucketId = openBucket.id;
              sync('Taak "' + card.title + '" heropend in bucket "' + openBucket.name + '".', 'info');
            } else {
              const wasOverdue = Boolean(card.overdue);
              card.bucketId = doneBucket.id;
              card.overdue = false;
              sync(
                'Taak "' + card.title + '" direct afgerond (verplaatst naar "' + doneBucket.name + '").' +
                  (wasOverdue ? ' De status "Verlopen" is automatisch gewist.' : ''),
                'success'
              );
            }
          } else if (act === 'pl-toggle-label') {
            const lCard = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; }) || state.planner.cards[0];
            if (!lCard || !val) return;
            if (!Array.isArray(lCard.labels)) lCard.labels = [];
            const lIdx = lCard.labels.indexOf(val);
            if (lIdx === -1) lCard.labels.push(val);
            else lCard.labels.splice(lIdx, 1);
            sync(lIdx === -1 ? 'Label "' + val + '" toegevoegd aan taak.' : 'Label "' + val + '" verwijderd.');
          } else if (act === 'pl-quick-move') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; }) || state.planner.cards[0];
            const targetBucket = this.getAttribute('data-bucket');
            const bucket = state.planner.buckets.find(function (b) { return b.id === targetBucket; });
            if (card && bucket) {
              const wasOverdue = Boolean(card.overdue);
              card.bucketId = bucket.id;
              if (card.bucketId !== 'todo' && card.overdue) card.overdue = false;
              const overdueNote = wasOverdue && !card.overdue
                ? (card.bucketId === 'done'
                    ? ' De status "Verlopen" is automatisch gewist omdat de taak nu is afgerond in Microsoft Planner.'
                    : ' De status "Verlopen" is bijgewerkt omdat je de taak actief hebt opgepakt en uit "Nog te doen" hebt verplaatst.')
                : '';
              sync('Planner-taak "' + card.title + '" verplaatst naar bucket "' + bucket.name + '".' + overdueNote, 'success');
            }
          } else if (act === 'pl-add-bucket') {
            const inp = containerEl.querySelector('[data-prinput="pl-new-bucket"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              info('Typ eerst een naam voor de nieuwe bucket en klik daarna opnieuw op + Bucket toevoegen.', 'info');
              if (inp) inp.focus();
              return;
            }
            state.planner.buckets.push({ id: 'bk_' + (state.planner.buckets.length + 1), name: nm });
            sync('Bucket "' + nm + '" toegevoegd aan het Planner-bord.');
          } else if (act === 'pl-open-add') {
            ui.addCardBucket = val || this.getAttribute('data-bucket') || (state.planner.buckets[0] && state.planner.buckets[0].id);
            render();
            const nc = containerEl.querySelector('[data-prinput="pl-new-card"]');
            if (nc) nc.focus();
          } else if (act === 'pl-cancel-add') {
            ui.addCardBucket = null;
            render();
          } else if (act === 'pl-add-card') {
            const inp = containerEl.querySelector('[data-prinput="pl-new-card"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              info('Typ eerst een taaktitel en klik daarna opnieuw op Taak toevoegen.', 'info');
              if (inp) inp.focus();
              return;
            }
            const targetBucket = this.getAttribute('data-bucket');
            const bucketOk = state.planner.buckets.some(function (b) { return b.id === targetBucket; });
            const cid = 'k_' + (state.planner.cards.length + 1);
            state.planner.cards.push({
              id: cid,
              bucketId: bucketOk ? targetBucket : state.planner.buckets[0].id,
              title: nm,
              assignee: '',
              dueDate: '',
              overdue: false,
              checklist: [{ id: 'ck_1', text: 'Uitvoeren en controleren', done: false }],
            });
            state.planner.selectedCardId = cid;
            ui.addCardBucket = null;
            sync('Taak "' + nm + '" toegevoegd.');
          } else if (act === 'pl-add-chk') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
            const inp = containerEl.querySelector('[data-prinput="pl-new-chk"]');
            const txt = inp ? inp.value.trim() : '';
            if (!card) return;
            if (!txt) {
              info('Typ eerst een controlelijstitem en klik daarna opnieuw op + Item.', 'info');
              if (inp && typeof inp.focus === 'function') inp.focus();
              return;
            }
            if (!Array.isArray(card.checklist)) card.checklist = [];
            card.checklist.push({ id: 'ck_' + (card.checklist.length + 1) + '_' + Date.now().toString(36).slice(-3), text: txt, done: false });
            sync('Controlelijstitem "' + txt + '" toegevoegd.');
          } else if (act === 'pl-save-card') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
            if (!card) return;
            const wasOverdue = Boolean(card.overdue);
            const bkEl = containerEl.querySelector('[data-prinput="pl-move-bucket"]');
            const asEl = containerEl.querySelector('[data-prinput="pl-assignee"]');
            const duEl = containerEl.querySelector('[data-prinput="pl-due"]');
            if (bkEl) card.bucketId = bkEl.value;
            if (asEl) card.assignee = asEl.value.trim();
            if (duEl) card.dueDate = duEl.value;
            const clearedByFutureDate = Boolean(card.overdue && card.dueDate && !isPast(card.dueDate));
            if (card.overdue && (card.bucketId !== 'todo' || clearedByFutureDate)) {
              card.overdue = false;
            }
            const overdueNote = wasOverdue && !card.overdue
              ? (card.bucketId === 'done'
                  ? ' De status "Verlopen" is automatisch gewist omdat de taak is afgerond.'
                  : (card.bucketId !== 'todo'
                      ? ' De status "Verlopen" is bijgewerkt omdat je de taak hebt opgepakt uit "Nog te doen".'
                      : ' De status "Verlopen" is automatisch gewist omdat de nieuwe einddatum in de toekomst ligt.'))
              : '';
            sync('Planner-taak "' + card.title + '" bijgewerkt.' + overdueNote, 'success');
          } else if (act === 'pl-chk') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
            const ckid = this.getAttribute('data-ckid');
            if (card && Array.isArray(card.checklist)) {
              const item = card.checklist.find(function (x) { return x.id === ckid; });
              if (item) {
                item.done = !item.done;
                sync(item.done ? 'Subtaak op de Planner-kaart afgevinkt.' : 'Subtaak op de Planner-kaart heropend.');
              }
            }
          } else if (act === 'clear-search') {
            ui.searchQuery = '';
            render();
            const searchEl = containerEl.querySelector('[data-prinput="suite-search"]');
            if (searchEl && typeof searchEl.focus === 'function') searchEl.focus();
          }
        });
      }

      // Real HTML5 Drag-and-Drop for Planner Kanban cards across buckets
      const dragCards = containerEl.querySelectorAll('[data-drag-card]');
      for (let dc = 0; dc < dragCards.length; dc += 1) {
        dragCards[dc].addEventListener('dragstart', function (ev) {
          const cid = this.getAttribute('data-drag-card');
          state.planner.selectedCardId = cid;
          this.classList.add('is-dragging');
          if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', cid);
            ev.dataTransfer.effectAllowed = 'move';
          }
        });
        dragCards[dc].addEventListener('dragend', function () {
          this.classList.remove('is-dragging');
        });
      }
      const dropBuckets = containerEl.querySelectorAll('[data-pldrop-bucket]');
      for (let db = 0; db < dropBuckets.length; db += 1) {
        dropBuckets[db].addEventListener('dragover', function (ev) {
          ev.preventDefault();
          this.classList.add('is-drop-target');
        });
        dropBuckets[db].addEventListener('dragleave', function () {
          this.classList.remove('is-drop-target');
        });
        dropBuckets[db].addEventListener('drop', function (ev) {
          ev.preventDefault();
          this.classList.remove('is-drop-target');
          const cid = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || state.planner.selectedCardId;
          const destBucketId = this.getAttribute('data-pldrop-bucket');
          const card = state.planner.cards.find(function (c) { return c.id === cid; });
          const bucket = state.planner.buckets.find(function (b) { return b.id === destBucketId; });
          if (card && bucket) {
            const wasOverdue = Boolean(card.overdue);
            card.bucketId = bucket.id;
            if (card.bucketId !== 'todo' && card.overdue) card.overdue = false;
            const overdueNote = wasOverdue && !card.overdue
              ? (card.bucketId === 'done'
                  ? ' De status "Verlopen" is automatisch gewist omdat de taak is afgerond in Microsoft Planner.'
                  : ' De status "Verlopen" is bijgewerkt omdat je de taak actief hebt opgepakt uit "Nog te doen".')
              : '';
            sync('Planner-taak "' + card.title + '" gesleept naar bucket "' + bucket.name + '".' + overdueNote, 'success');
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        const fresh = freshUi();
        Object.keys(fresh).forEach(function (k) { ui[k] = fresh[k]; });
        onHistory.reset(snapshotOneNote());
        render();
      },
      destroy: function () {
        destroyed = true;
        cleanupOutside();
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

  const ProductivityEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    PLANNER_LABEL_COLORS,
    validateFormsAnswer,
    evaluateFormsBranching,
    computePreviewBranchPaths,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.ProductivityEngine = ProductivityEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, ProductivityEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = ProductivityEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductivityEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
