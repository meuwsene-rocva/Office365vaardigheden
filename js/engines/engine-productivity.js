(function (global) {
  'use strict';

  const ENGINE_NAME = 'productivity';
  const DISPLAY_NAME = 'OneNote, Forms & Planner';
  const ACCENT_COLOR = '#7719AA';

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
      case 'formsQuestions': {
        const minQ = Number(rule.minCount) || 2;
        if (state.forms.questions.length < minQ) return false;
        if (rule.requireAllRequired && !state.forms.questions.every(function (q) { return q.required; })) return false;
        if (rule.requireAnyRequired && !state.forms.questions.some(function (q) { return q.required; })) return false;
        if (rule.requireValidation && !state.forms.questions.some(function (q) { return Boolean(q.validation); })) return false;
        if (rule.requireBranching && !state.forms.questions.some(function (q) { return Boolean(q.branchTo); })) return false;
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
    const ui = {
      openMenu: null,
      showSectionsPane: true,
    };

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

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function renderMenuBar() {
      const appMenu =
        '<div class="collab-menu__section">Microsoft 365 App kiezen</div>' +
        '<button type="button" class="collab-menu__item' + (state.activeTool === 'onenote' ? ' is-selected' : '') + '" role="menuitem" data-prtool="onenote"><span>Microsoft OneNote</span>' + (state.activeTool === 'onenote' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeTool === 'forms' ? ' is-selected' : '') + '" role="menuitem" data-prtool="forms"><span>Microsoft Forms</span>' + (state.activeTool === 'forms' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeTool === 'planner' ? ' is-selected' : '') + '" role="menuitem" data-prtool="planner"><span>Microsoft Planner</span>' + (state.activeTool === 'planner' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';

      const viewMenu =
        '<div class="collab-menu__section">Beeld &amp; Indeling</div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-pract="toggle-sections"><span>OneNote sectiepaneel links</span>' + (ui.showSectionsPane ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';

      let actionsMenu = '';
      if (state.activeTool === 'onenote') {
        actionsMenu =
          '<div class="collab-menu__section">OneNote acties</div>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="on-tag" data-val="Taak"><span>Tag: Taak toevoegen/verwijderen</span></button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="on-tag" data-val="Belangrijk"><span>Tag: Belangrijk toevoegen/verwijderen</span></button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="on-link-meeting"><span>Vergaderdetails koppelen</span></button>';
      } else if (state.activeTool === 'forms') {
        actionsMenu =
          '<div class="collab-menu__section">Forms instellingen &amp; koppeling</div>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="fm-add-sec"><span>+ Extra sectie toevoegen</span></button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="fm-share-org"><span>Alleen binnen organisatie delen</span>' + (state.forms.shareScope === 'org' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="fm-preview"><span>Voorbeeld testen &amp; indienen</span>' + (state.forms.previewSubmitted ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="fm-link-planner"><span>Resultaten koppelen aan Planner</span>' + (state.forms.linkedToPlanner ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
      } else {
        actionsMenu =
          '<div class="collab-menu__section">Planner bordacties</div>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-pract="pl-save-card"><span>Geselecteerde taak bijwerken</span></button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-prtool="forms"><span>Koppeling met Forms openen…</span></button>';
      }

      return (
        '<div class="collab-menubar" role="toolbar" aria-label="Productiviteitsapps menubalk">' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-prdrop="app" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'app') + '"><span>App: ' + escapeHtml(state.activeTool.toUpperCase()) + ' ▾</span></button>' +
            (ui.openMenu === 'app' ? '<div class="collab-menu" role="menu" aria-label="App menu">' + appMenu + '</div>' : '') +
          '</div>' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-prdrop="view" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'view') + '"><span>Beeld &amp; Indeling ▾</span></button>' +
            (ui.openMenu === 'view' ? '<div class="collab-menu" role="menu" aria-label="Beeld menu">' + viewMenu + '</div>' : '') +
          '</div>' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-prdrop="actions" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'actions') + '"><span>Acties ▾</span></button>' +
            (ui.openMenu === 'actions' ? '<div class="collab-menu" role="menu" aria-label="Acties menu">' + actionsMenu + '</div>' : '') +
          '</div>' +
        '</div>'
      );
    }

    function renderOneNote() {
      const sec = state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
      const page = (sec.pages || []).find(function (p) { return p.id === state.onenote.selectedPageId; }) || sec.pages[0];

      const secBtns = state.onenote.sections.map(function (s) {
        return '<button type="button" class="collab-nav-btn' + (s.id === sec.id ? ' is-active' : '') + '" data-onsec="' + escapeHtml(s.id) + '"><span>' + escapeHtml(s.name) + '</span><span class="collab-badge">' + s.pages.length + '</span></button>';
      }).join('');

      const pageBtns = sec.pages.map(function (p) {
        return '<button type="button" class="collab-btn' + (page && p.id === page.id ? ' collab-btn--primary' : '') + '" data-onpage="' + escapeHtml(p.id) + '">' + escapeHtml(p.title) + '</button>';
      }).join('');

      return (
        '<div class="collab-split' + (!ui.showSectionsPane ? ' collab-split--no-nav' : '') + '">' +
          (ui.showSectionsPane
            ? '<aside class="collab-nav" aria-label="OneNote secties">' +
                secBtns +
                '<input type="text" class="collab-input" data-prinput="on-new-sec" placeholder="Nieuwe sectie..." aria-label="Nieuwe OneNote sectie">' +
                '<button type="button" class="collab-btn" data-pract="on-add-sec">+ Sectie</button>' +
              '</aside>'
            : '') +
          '<div class="collab-body">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
              pageBtns +
              '<input type="text" class="collab-input" data-prinput="on-new-page" placeholder="Nieuwe pagina..." aria-label="Nieuwe OneNote pagina">' +
              '<button type="button" class="collab-btn" data-pract="on-add-page">+ Pagina</button>' +
            '</div>' +
            (page
              ? '<div class="onenote-sheet">' +
                  '<input type="text" class="onenote-title-input" data-prinput="on-title" value="' + escapeHtml(page.title) + '" placeholder="Paginatitel..." aria-label="Paginatitel">' +
                  '<div class="onenote-datestamp">Sectie: ' + escapeHtml(sec.name) + ' · Automatisch opgeslagen in OneNote' + (page.meetingLinked ? ' · Vergaderdetails gekoppeld' : '') + (page.tags.length ? ' · Tags: ' + escapeHtml(page.tags.join(', ')) : '') + '</div>' +
                  '<textarea class="onenote-body-area" data-prinput="on-content" placeholder="Klik ergens op het notitieblad en typ direct je aantekeningen..." aria-label="Notities">' + escapeHtml(page.content) + '</textarea>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
                    '<button type="button" class="collab-btn collab-btn--primary" data-pract="on-save">Notitie opslaan</button>' +
                    '<button type="button" class="collab-btn" data-pract="on-tag" data-val="Taak" aria-pressed="' + (page.tags.indexOf('Taak') !== -1) + '">Tag: Taak</button>' +
                    '<button type="button" class="collab-btn" data-pract="on-tag" data-val="Belangrijk" aria-pressed="' + (page.tags.indexOf('Belangrijk') !== -1) + '">Tag: Belangrijk</button>' +
                    '<button type="button" class="collab-btn" data-pract="on-link-meeting" aria-pressed="' + page.meetingLinked + '">Vergaderdetails koppelen</button>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>'
      );
    }

    function renderForms() {
      const f = state.forms;
      const qHtml = f.questions.map(function (q, idx) {
        return (
          '<div class="collab-row">' +
            '<div style="flex:1 1 240px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;">' +
              '<span class="collab-badge">Vraag ' + (idx + 1) + ' · ' + escapeHtml(q.qType) + '</span>' +
              '<input type="text" class="forms-inline-q" data-prinput="fm-edit-q" data-qid="' + escapeHtml(q.id) + '" value="' + escapeHtml(q.text) + '" aria-label="Vraag ' + (idx + 1) + ' direct bewerken">' +
              (q.required ? '<span class="collab-badge collab-badge--ok">Verplicht</span>' : '') +
              (q.validation ? '<span class="collab-badge">Validatie: ' + escapeHtml(q.validation) + '</span>' : '') +
              (q.branchTo ? '<span class="collab-badge collab-badge--warn">Vertakking → ' + escapeHtml(q.branchTo) + '</span>' : '') +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="collab-btn" data-pract="fm-req" data-qid="' + escapeHtml(q.id) + '" aria-pressed="' + q.required + '">Verplicht</button>' +
              '<button type="button" class="collab-btn" data-pract="fm-val" data-qid="' + escapeHtml(q.id) + '" aria-pressed="' + Boolean(q.validation) + '">Validatie (1–10)</button>' +
              '<button type="button" class="collab-btn" data-pract="fm-branch" data-qid="' + escapeHtml(q.id) + '" aria-pressed="' + Boolean(q.branchTo) + '">Vertakking instellen</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="collab-body">' +
          '<div class="collab-card">' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">' +
              '<strong>' + escapeHtml(f.title) + ' (Secties: ' + f.sections + ')</strong>' +
              '<span class="collab-badge ' + (f.shareScope === 'org' ? 'collab-badge--ok' : 'collab-badge--warn') + '">Delen: ' + (f.shareScope === 'org' ? 'Alleen organisatie (AVG-veilig)' : 'Iedereen met link') + '</span>' +
            '</div>' +
            '<div class="collab-list">' + qHtml + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<input type="text" class="collab-input" style="flex:1 1 200px;" data-prinput="fm-qtext" placeholder="Nieuwe vraag toevoegen..." aria-label="Tekst nieuwe vraag">' +
              '<select class="collab-select" data-prinput="fm-qtype" aria-label="Vraagtype">' +
                '<option value="choice">Keuze</option>' +
                '<option value="text">Tekst</option>' +
                '<option value="rating">Beoordeling</option>' +
                '<option value="date">Datum</option>' +
              '</select>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-pract="fm-add-q">+ Vraag toevoegen</button>' +
              '<button type="button" class="collab-btn" data-pract="fm-add-sec">+ Sectie</button>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<button type="button" class="collab-btn" data-pract="fm-share-org" aria-pressed="' + (f.shareScope === 'org') + '">Alleen binnen organisatie delen</button>' +
              '<button type="button" class="collab-btn collab-btn--success" data-pract="fm-preview" aria-pressed="' + f.previewSubmitted + '">Voorbeeld testen &amp; indienen</button>' +
              '<button type="button" class="collab-btn" data-pract="fm-link-planner" aria-pressed="' + f.linkedToPlanner + '">Resultaten koppelen aan Planner</button>' +
            '</div>' +
            (f.previewSubmitted
              ? '<div class="forms-preview-card" role="status" aria-label="Voorbeeldweergave respondent">' +
                  '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;">' +
                    '<strong>👁 Respondentweergave — ' + escapeHtml(f.title) + '</strong>' +
                    '<span class="collab-badge collab-badge--ok">✓ Testinzending ontvangen</span>' +
                  '</div>' +
                  f.questions.map(function (q, idx) {
                    const typeHint = q.qType === 'rating' ? '★★★★★ (Beoordeling)' : q.qType === 'choice' ? '○ Optie A  ○ Optie B' : q.qType === 'date' ? '📅 Datumkiezer' : '✎ Open tekstveld';
                    return (
                      '<div style="font-size:12.5px;padding:6px 8px;background:#ffffff;border:1px solid #e2e8f0;border-radius:6px;">' +
                        '<div><strong>' + (idx + 1) + '. ' + escapeHtml(q.text) + '</strong>' + (q.required ? ' <span style="color:#dc2626;font-weight:800;" aria-label="Verplicht">*</span>' : '') + '</div>' +
                        '<div style="font-size:11.5px;color:var(--roc-slate);margin-top:2px;">' + typeHint + (q.validation ? ' · Validatie: ' + escapeHtml(q.validation) : '') + '</div>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>'
              : '') +
          '</div>' +
        '</div>'
      );
    }

    function renderPlanner() {
      const pl = state.planner;
      const selCard = pl.cards.find(function (c) { return c.id === pl.selectedCardId; }) || pl.cards[0] || null;
      const bucketOpts = pl.buckets.map(function (b) {
        return '<option value="' + escapeHtml(b.id) + '"' + (selCard && selCard.bucketId === b.id ? ' selected' : '') + '>' + escapeHtml(b.name) + '</option>';
      }).join('');

      const boardHtml = pl.buckets.map(function (b) {
        const cards = pl.cards.filter(function (c) { return c.bucketId === b.id; });
        const cardsHtml = cards.map(function (c) {
          const doneCnt = (c.checklist || []).filter(function (x) { return x.done; }).length;
          return (
            '<div class="planner-card' + (selCard && selCard.id === c.id ? ' is-selected' : '') + (c.overdue ? ' planner-card--overdue' : '') + '" draggable="true" data-drag-card="' + escapeHtml(c.id) + '" title="Sleep naar een andere bucket of klik om te bewerken">' +
              '<button type="button" class="collab-btn" style="border:none;background:transparent;padding:0;justify-content:flex-start;text-align:left;" data-plcard="' + escapeHtml(c.id) + '"><strong>' + escapeHtml(c.title) + '</strong></button>' +
              '<div style="display:flex;flex-wrap:wrap;gap:4px;">' +
                (c.assignee ? '<span class="collab-badge collab-badge--ok">' + escapeHtml(c.assignee) + '</span>' : '<span class="collab-badge">Geen eigenaar</span>') +
                (c.dueDate ? '<span class="collab-badge">' + escapeHtml(c.dueDate) + '</span>' : '') +
                (c.overdue ? '<span class="collab-badge collab-badge--danger">Verlopen</span>' : '') +
                (c.checklist && c.checklist.length ? '<span class="collab-badge">' + doneCnt + '/' + c.checklist.length + '</span>' : '') +
              '</div>' +
            '</div>'
          );
        }).join('');
        return '<div class="planner-bucket" data-pldrop-bucket="' + escapeHtml(b.id) + '"><strong>' + escapeHtml(b.name) + ' (' + cards.length + ')</strong>' + cardsHtml + '</div>';
      }).join('');

      const cardEditor = selCard
        ? '<div class="collab-card collab-card--subtle">' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
              '<strong>Taakkaart:</strong>' +
              '<input type="text" class="forms-inline-q" data-prinput="pl-title" value="' + escapeHtml(selCard.title) + '" aria-label="Taaktitel bewerken">' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
              '<select class="collab-select" data-prinput="pl-move-bucket" aria-label="Verplaats taak naar bucket">' + bucketOpts + '</select>' +
              '<input type="text" class="collab-input" data-prinput="pl-assignee" value="' + escapeHtml(selCard.assignee) + '" placeholder="Toewijzen aan (bijv. Fatima)" aria-label="Taakeigenaar">' +
              '<input type="date" class="collab-input" data-prinput="pl-due" value="' + escapeHtml(selCard.dueDate) + '" aria-label="Einddatum">' +
              '<button type="button" class="collab-btn collab-btn--primary" data-pract="pl-save-card">Taak opslaan</button>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              (selCard.checklist || []).map(function (ci) {
                return '<button type="button" class="collab-btn" data-pract="pl-chk" data-ckid="' + escapeHtml(ci.id) + '" aria-pressed="' + ci.done + '">' + (ci.done ? '✓ ' : '○ ') + escapeHtml(ci.text) + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        : '';

      return (
        '<div class="collab-body">' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<input type="text" class="collab-input" data-prinput="pl-new-bucket" placeholder="Nieuwe bucket..." aria-label="Nieuwe bucketnaam">' +
            '<button type="button" class="collab-btn" data-pract="pl-add-bucket">+ Bucket</button>' +
            '<input type="text" class="collab-input" data-prinput="pl-new-card" placeholder="Nieuwe taak toevoegen..." aria-label="Nieuwe taaktitel">' +
            '<button type="button" class="collab-btn collab-btn--primary" data-pract="pl-add-card">+ Taak toevoegen</button>' +
          '</div>' +
          '<div class="planner-board">' + boardHtml + '</div>' +
          cardEditor +
        '</div>'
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
      const tools = [
        { id: 'onenote', label: 'OneNote' },
        { id: 'forms', label: 'Microsoft Forms' },
        { id: 'planner', label: 'Microsoft Planner' },
      ];
      const tabsHtml = tools.map(function (t) {
        return '<button type="button" class="collab-tab" role="tab" aria-selected="' + (state.activeTool === t.id) + '" data-prtool="' + t.id + '">' + t.label + '</button>';
      }).join('');

      const bodyHtml = state.activeTool === 'onenote'
        ? renderOneNote()
        : state.activeTool === 'forms'
          ? renderForms()
          : renderPlanner();

      containerEl.innerHTML =
        '<div class="collab-app" data-prod-root="true" style="--collab-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="collab-header">' +
            '<span class="collab-header__title">' + DISPLAY_NAME + ' — Projectwerkruimte</span>' +
            '<span class="collab-header__meta">Actieve app: ' + escapeHtml(state.activeTool.toUpperCase()) + '</span>' +
          '</div>' +
          renderMenuBar() +
          '<div class="collab-tabs" role="tablist" aria-label="Productiviteitsapps">' + tabsHtml + '</div>' +
          bodyHtml +
          '<div class="collab-status">' +
            '<span>OneNote secties: ' + state.onenote.sections.length + ' · Forms vragen: ' + state.forms.questions.length + ' · Planner taken: ' + state.planner.cards.length + '</span>' +
            '<span>Klik direct op het notitieblad of de vragen om te typen · Gebruik App ▾ of Beeld &amp; Indeling ▾.</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-prod-root="true"]');
      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.collab-menu');
        const appRect = rootApp.getBoundingClientRect();
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          menuEl.classList.remove('collab-menu--right');
          menuEl.style.left = '';
          menuEl.style.right = '';
          const mRect = menuEl.getBoundingClientRect();
          if (mRect.right > appRect.right - 6) {
            menuEl.classList.add('collab-menu--right');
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
          render();
        });
      }

      const pgBtns = containerEl.querySelectorAll('[data-onpage]');
      for (let i = 0; i < pgBtns.length; i += 1) {
        pgBtns[i].addEventListener('click', function () {
          state.onenote.selectedPageId = this.getAttribute('data-onpage');
          ui.openMenu = null;
          render();
        });
      }

      const plCards = containerEl.querySelectorAll('[data-plcard]');
      for (let i = 0; i < plCards.length; i += 1) {
        plCards[i].addEventListener('click', function () {
          state.planner.selectedCardId = this.getAttribute('data-plcard');
          ui.openMenu = null;
          render();
        });
      }

      // Live autosave for OneNote sheet title & body
      const onTitleInp = containerEl.querySelector('[data-prinput="on-title"]');
      if (onTitleInp) {
        onTitleInp.addEventListener('input', function () {
          const sec = state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
          const pg = sec && (sec.pages.find(function (p) { return p.id === state.onenote.selectedPageId; }) || sec.pages[0]);
          if (pg) {
            pg.title = this.value;
            const pgBtn = containerEl.querySelector('[data-onpage="' + pg.id + '"]');
            if (pgBtn) pgBtn.textContent = this.value || 'Naamloze pagina';
            evaluateLive();
          }
        });
      }
      const onContentArea = containerEl.querySelector('[data-prinput="on-content"]');
      if (onContentArea) {
        onContentArea.addEventListener('input', function () {
          const sec = state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
          const pg = sec && (sec.pages.find(function (p) { return p.id === state.onenote.selectedPageId; }) || sec.pages[0]);
          if (pg) {
            pg.content = this.value;
            evaluateLive();
          }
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

      // Enter key shortcuts across OneNote, Forms & Planner creation inputs
      const prEnterPairs = [
        { inp: 'on-new-sec', act: 'on-add-sec' },
        { inp: 'on-new-page', act: 'on-add-page' },
        { inp: 'fm-qtext', act: 'fm-add-q' },
        { inp: 'pl-new-bucket', act: 'pl-add-bucket' },
        { inp: 'pl-new-card', act: 'pl-add-card' },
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
            }
          });
        }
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
          } else if (act === 'on-add-sec') {
            const inp = containerEl.querySelector('[data-prinput="on-new-sec"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) { recordErr('Vul een naam in voor de nieuwe OneNote-sectie.'); return; }
            const sid = 'sec' + (state.onenote.sections.length + 1);
            const pid = 'p_' + sid + '_1';
            state.onenote.sections.push({ id: sid, name: nm, pages: [{ id: pid, title: 'Overzicht ' + nm, content: '', tags: [], meetingLinked: false }] });
            state.onenote.selectedSectionId = sid;
            state.onenote.selectedPageId = pid;
            sync('OneNote-sectie "' + nm + '" aangemaakt.');
          } else if (act === 'on-add-page') {
            const inp = containerEl.querySelector('[data-prinput="on-new-page"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) { recordErr('Vul een paginatitel in.'); return; }
            const sec = state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
            const pid = 'p_' + Date.now().toString(36);
            sec.pages.push({ id: pid, title: nm, content: '', tags: [], meetingLinked: false });
            state.onenote.selectedPageId = pid;
            sync('OneNote-pagina "' + nm + '" toegevoegd.');
          } else if (act === 'on-save' || act === 'on-tag' || act === 'on-link-meeting') {
            const sec = state.onenote.sections.find(function (s) { return s.id === state.onenote.selectedSectionId; }) || state.onenote.sections[0];
            const pg = sec.pages.find(function (p) { return p.id === state.onenote.selectedPageId; }) || sec.pages[0];
            if (!pg) return;
            const tEl = containerEl.querySelector('[data-prinput="on-title"]');
            const cEl = containerEl.querySelector('[data-prinput="on-content"]');
            if (tEl && tEl.value.trim()) pg.title = tEl.value.trim();
            if (cEl) pg.content = cEl.value;
            if (act === 'on-tag') {
              const idx = pg.tags.indexOf(val);
              if (idx === -1) pg.tags.push(val);
              else pg.tags.splice(idx, 1);
              sync('Tag "' + val + '" bijgewerkt op pagina "' + pg.title + '".');
            } else if (act === 'on-link-meeting') {
              pg.meetingLinked = !pg.meetingLinked;
              sync('Vergaderdetails gekoppeld aan OneNote-notulen.');
            } else {
              sync('OneNote-pagina opgeslagen.');
            }
          } else if (act === 'fm-add-q') {
            const txtEl = containerEl.querySelector('[data-prinput="fm-qtext"]');
            const tpEl = containerEl.querySelector('[data-prinput="fm-qtype"]');
            const txt = txtEl ? txtEl.value.trim() : '';
            if (txt.length < 5) { recordErr('Typ een duidelijke vraagtekst van minimaal 5 tekens.'); return; }
            state.forms.questions.push({
              id: 'q' + (state.forms.questions.length + 1),
              text: txt,
              qType: tpEl ? tpEl.value : 'choice',
              required: false,
              validation: '',
              branchTo: '',
            });
            sync('Vraag toegevoegd aan het Microsoft Forms-formulier.');
          } else if (act === 'fm-add-sec') {
            state.forms.sections += 1;
            sync('Extra sectie toegevoegd (totaal ' + state.forms.sections + ' secties).');
          } else if (act === 'fm-req' || act === 'fm-val' || act === 'fm-branch') {
            const qid = this.getAttribute('data-qid');
            const q = state.forms.questions.find(function (x) { return x.id === qid; });
            if (!q) return;
            if (act === 'fm-req') q.required = !q.required;
            if (act === 'fm-val') q.validation = q.validation ? '' : 'Getal 1–10';
            if (act === 'fm-branch') q.branchTo = q.branchTo ? '' : 'Sectie 2 (Vervolgvraag)';
            sync('Vraaginstelling in Microsoft Forms bijgewerkt.');
          } else if (act === 'fm-share-org') {
            state.forms.shareScope = state.forms.shareScope === 'org' ? 'anyone' : 'org';
            sync(state.forms.shareScope === 'org' ? 'Formulier ingesteld op "Alleen personen binnen organisatie".' : 'Deelinstelling teruggezet.');
          } else if (act === 'fm-preview') {
            state.forms.previewSubmitted = true;
            sync('Testinzending via Voorbeeld succesvol verwerkt!', 'success');
          } else if (act === 'fm-link-planner') {
            state.forms.linkedToPlanner = true;
            sync('Forms-antwoorden gekoppeld aan een automatische Planner-taakstroom!', 'success');
          } else if (act === 'pl-add-bucket') {
            const inp = containerEl.querySelector('[data-prinput="pl-new-bucket"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) { recordErr('Vul een naam in voor de nieuwe Planner-bucket.'); return; }
            state.planner.buckets.push({ id: 'bk_' + (state.planner.buckets.length + 1), name: nm });
            sync('Bucket "' + nm + '" toegevoegd aan het Planner-bord.');
          } else if (act === 'pl-add-card') {
            const inp = containerEl.querySelector('[data-prinput="pl-new-card"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) { recordErr('Geef de nieuwe Planner-taak een titel.'); return; }
            const cid = 'k_' + (state.planner.cards.length + 1);
            state.planner.cards.push({
              id: cid,
              bucketId: state.planner.buckets[0].id,
              title: nm,
              assignee: '',
              dueDate: '',
              overdue: false,
              checklist: [{ id: 'ck_1', text: 'Uitvoeren en controleren', done: false }],
            });
            state.planner.selectedCardId = cid;
            sync('Taak "' + nm + '" toegevoegd.');
          } else if (act === 'pl-save-card') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
            if (!card) return;
            const bkEl = containerEl.querySelector('[data-prinput="pl-move-bucket"]');
            const asEl = containerEl.querySelector('[data-prinput="pl-assignee"]');
            const duEl = containerEl.querySelector('[data-prinput="pl-due"]');
            if (bkEl) card.bucketId = bkEl.value;
            if (asEl) card.assignee = asEl.value.trim();
            if (duEl) card.dueDate = duEl.value;
            if (card.bucketId !== 'todo' && card.overdue) card.overdue = false;
            sync('Planner-taak "' + card.title + '" bijgewerkt.', 'success');
          } else if (act === 'pl-chk') {
            const card = state.planner.cards.find(function (c) { return c.id === state.planner.selectedCardId; });
            const ckid = this.getAttribute('data-ckid');
            if (card && Array.isArray(card.checklist)) {
              const item = card.checklist.find(function (x) { return x.id === ckid; });
              if (item) {
                item.done = !item.done;
                sync('Subtaak op de Planner-kaart afgevinkt.');
              }
            }
          }
        });
      }

      // Real HTML5 Drag-and-Drop for Planner Kanban cards across buckets
      const dragCards = containerEl.querySelectorAll('[data-drag-card]');
      for (let dc = 0; dc < dragCards.length; dc += 1) {
        dragCards[dc].addEventListener('dragstart', function (ev) {
          const cid = this.getAttribute('data-drag-card');
          state.planner.selectedCardId = cid;
          if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', cid);
            ev.dataTransfer.effectAllowed = 'move';
          }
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
            card.bucketId = bucket.id;
            if (card.bucketId !== 'todo' && card.overdue) card.overdue = false;
            sync('Planner-taak "' + card.title + '" gesleept naar bucket "' + bucket.name + '".', 'success');
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.openMenu = null;
        ui.showSectionsPane = true;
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

  const ProductivityEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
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
