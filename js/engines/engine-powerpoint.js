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
        objects: [
          { id: 'o1', type: 'text', label: 'Hoofdpunten', content: 'Stagebedrijf, taken en leerdoelen', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1 },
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
        objects: [
          { id: 'o2', type: 'image', label: 'Werkplekfoto', content: 'Foto van balie en voorraadbeheer', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1 },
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
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'minSlides':
        return state.slides.length >= (Number(rule.count) || 2);
      case 'slideTitleIncludes': {
        const s = state.slides[Number(rule.slideIndex) || 0];
        return Boolean(s && s.title.toLowerCase().indexOf(String(rule.text || '').toLowerCase()) !== -1);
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
        return state.reordered === true;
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

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const ui = {
      contextMenu: null,
      dragSlideIdx: null,
      focusAlt: false,
    };

    function curSlide() {
      return state.slides[state.selectedSlideIndex] || state.slides[0];
    }

    function curObj() {
      const sl = curSlide();
      if (!sl || sl.objects.length === 0) return null;
      return sl.objects.find(function (o) { return o.id === state.selectedObjectId; }) || sl.objects[0];
    }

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
            summary: cfg.completionSummary || 'Prima presentatie gebouwd in Microsoft PowerPoint! Alle dia-onderdelen voldoen aan de eisen.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function renderToolbar() {
      const sl = curSlide();
      const obj = curObj();
      switch (state.activeTab) {
        case 'start':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="PowerPoint Start">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-pact="add-slide">+ Nieuwe dia</button>' +
                '<button type="button" class="sim-btn" data-pact="dup-slide">Dupliceren</button>' +
                '<button type="button" class="sim-btn" data-pact="move-up">Omhoog</button>' +
                '<button type="button" class="sim-btn" data-pact="move-down">Omlaag</button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-hide" aria-pressed="' + sl.hidden + '">Dia verbergen</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<label for="ppt-layout-sel" style="font-weight:700;">Indeling:</label>' +
                '<select id="ppt-layout-sel" class="sim-select" data-pinput="layout">' +
                  '<option value="title"' + (sl.layout === 'title' ? ' selected' : '') + '>Titeldia</option>' +
                  '<option value="content"' + (sl.layout === 'content' ? ' selected' : '') + '>Titel en inhoud</option>' +
                  '<option value="two-column"' + (sl.layout === 'two-column' ? ' selected' : '') + '>Twee kolommen</option>' +
                  '<option value="comparison"' + (sl.layout === 'comparison' ? ' selected' : '') + '>Vergelijking</option>' +
                '</select>' +
                '<input type="text" class="sim-input" data-pinput="section" value="' + escapeHtml(sl.section) + '" placeholder="Sectienaam..." aria-label="Sectienaam">' +
                '<button type="button" class="sim-btn" data-pact="set-section">Sectie opslaan</button>' +
              '</div>' +
            '</div>'
          );

        case 'invoegen':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="PowerPoint Invoegen">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="image">+ Afbeelding</button>' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="smartart">+ SmartArt</button>' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="table">+ Tabel</button>' +
                '<button type="button" class="sim-btn" data-pact="add-obj" data-val="chart">+ Grafiek</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-pact="align-obj" aria-pressed="' + Boolean(obj && obj.aligned) + '">Netjes uitlijnen</button>' +
                '<button type="button" class="sim-btn" data-pact="group-objs">Objecten groeperen</button>' +
                '<button type="button" class="sim-btn" data-pact="add-zoom" aria-pressed="' + sl.hasZoom + '">Overzichtszoom / Hyperlink</button>' +
              '</div>' +
            '</div>'
          );

        case 'diamodel':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Ontwerp en Diamodel">' +
              '<div class="sim-toolbar-group">' +
                '<label for="ppt-theme-sel" style="font-weight:700;">Thema (Diamodel):</label>' +
                '<select id="ppt-theme-sel" class="sim-select" data-pinput="theme">' +
                  '<option value="default"' + (state.master.theme === 'default' ? ' selected' : '') + '>Standaard</option>' +
                  '<option value="rocva"' + (state.master.theme === 'rocva' ? ' selected' : '') + '>ROCvA Huisstijl</option>' +
                  '<option value="highcontrast"' + (state.master.theme === 'highcontrast' ? ' selected' : '') + '>Hoog Contrast (WCAG)</option>' +
                  '<option value="dark"' + (state.master.theme === 'dark' ? ' selected' : '') + '>Donker Zakelijk</option>' +
                '</select>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<input type="text" class="sim-input" data-pinput="master-footer" value="' + escapeHtml(state.master.footerText) + '" placeholder="Voettekst op alle dia’s..." aria-label="Diamodel voettekst">' +
                '<button type="button" class="sim-btn" data-pact="save-master-footer">Voettekst toepassen</button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-slidenum" aria-pressed="' + state.master.showSlideNumbers + '">Dianummers</button>' +
                '<button type="button" class="sim-btn" data-pact="toggle-master-logo" aria-pressed="' + state.master.logoAdded + '">Logo in Diamodel</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<input type="text" class="sim-input" data-pinput="handout-header" value="' + escapeHtml(state.master.handoutHeader) + '" placeholder="Hand-out koptekst..." aria-label="Hand-outmodel koptekst">' +
                '<button type="button" class="sim-btn" data-pact="save-handout">Hand-out opslaan</button>' +
              '</div>' +
            '</div>'
          );

        case 'animaties':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Overgangen en Animaties">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="fade" aria-pressed="' + (sl.transition === 'fade') + '">Vervagen</button>' +
                '<button type="button" class="sim-btn" data-pact="transition" data-val="morph" aria-pressed="' + (sl.transition === 'morph') + '">Morph</button>' +
                '<button type="button" class="sim-btn" data-pact="transition-all">Overgang op alle dia’s</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn" data-pact="animate" data-val="appear" aria-pressed="' + Boolean(obj && obj.animation === 'appear') + '">Animatie: Verschijnen</button>' +
                '<button type="button" class="sim-btn" data-pact="animate" data-val="motion-path" aria-pressed="' + Boolean(obj && obj.animation === 'motion-path') + '">Animatie: Bewegingspad</button>' +
              '</div>' +
            '</div>'
          );

        case 'presenteren':
          return (
            '<div class="sim-toolbar" role="toolbar" aria-label="Diavoorstelling en Controle">' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn sim-btn--primary" data-pact="presenter-view" aria-pressed="' + state.presenterViewOpened + '">Presentatorweergave testen</button>' +
                '<button type="button" class="sim-btn" data-pact="check-a11y" aria-pressed="' + state.accessibilityChecked + '">Toegankelijkheid controleren</button>' +
              '</div>' +
              '<div class="sim-toolbar-group">' +
                '<button type="button" class="sim-btn sim-btn--success" data-pact="export" data-val="pdf" aria-pressed="' + (state.exportedFormat === 'pdf') + '">Exporteren als PDF</button>' +
                '<button type="button" class="sim-btn" data-pact="export" data-val="handout" aria-pressed="' + (state.exportedFormat === 'handout') + '">Hand-out (3 dia’s/pagina)</button>' +
              '</div>' +
            '</div>'
          );

        default:
          return '';
      }
    }

    function addNewSlide() {
      const sl = curSlide();
      const n = state.slides.length + 1;
      state.slides.push({
        id: 's' + n,
        title: 'Nieuwe dia ' + n,
        subtitle: '',
        layout: 'content',
        section: sl ? sl.section : 'Inhoud',
        hidden: false,
        transition: 'none',
        notes: '',
        hyperlinkTarget: '',
        hasZoom: false,
        objects: [{ id: 'o' + n + '_1', type: 'text', label: 'Tekstvak', content: 'Kernpunt invullen', altText: '', aligned: false, grouped: false, animation: 'none', zIndex: 1 }],
      });
      state.selectedSlideIndex = state.slides.length - 1;
      state.selectedObjectId = state.slides[state.selectedSlideIndex].objects[0].id;
      sync('Nieuwe dia toegevoegd.');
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
        { id: 'start', label: 'Start & Dia’s' },
        { id: 'invoegen', label: 'Invoegen & Objecten' },
        { id: 'diamodel', label: 'Ontwerp & Diamodel' },
        { id: 'animaties', label: 'Overgangen & Animaties' },
        { id: 'presenteren', label: 'Presenteren & Export' },
      ];
      const tabsHtml = tabs.map(function (t) {
        return '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (state.activeTab === t.id) + '" data-ptab="' + t.id + '">' + t.label + '</button>';
      }).join('');

      const thumbsHtml = state.slides.map(function (s, idx) {
        return (
          '<button type="button" class="ppt-thumb' + (idx === state.selectedSlideIndex ? ' is-selected' : '') + (s.hidden ? ' is-hidden-slide' : '') + '" draggable="true" data-slide-idx="' + idx + '" title="Sleep om diavolgorde te wijzigen · Rechtermuisknop voor diamenu">' +
            '<strong>' + (idx + 1) + '. ' + escapeHtml(s.title) + '</strong>' +
            '<span>Sectie: ' + escapeHtml(s.section) + (s.hidden ? ' · Verborgen' : '') + (s.transition !== 'none' ? ' · ' + escapeHtml(s.transition) : '') + '</span>' +
          '</button>'
        );
      }).join('');

      const canvasThemeCls = state.master.theme !== 'default' ? ' ppt-canvas--' + state.master.theme : '';
      const objsHtml = sl.objects.map(function (o) {
        const isSel = obj && o.id === obj.id;
        return (
          '<button type="button" class="ppt-obj' + (isSel ? ' is-selected' : '') + (o.grouped ? ' is-grouped' : '') + '" data-obj-id="' + escapeHtml(o.id) + '" title="Klik om te selecteren · Rechtermuisknop voor objectmenu">' +
            '<strong>[' + escapeHtml(o.type.toUpperCase()) + '] ' + escapeHtml(o.label) + '</strong>' +
            '<span>' + escapeHtml(o.content) + '</span>' +
            '<span class="sim-badge ' + (o.altText ? 'sim-badge--ok' : 'sim-badge--warn') + '">' + (o.altText ? 'Alt-tekst OK' : 'Geen alt-tekst') + (o.aligned ? ' · Uitgelijnd' : '') + (o.grouped ? ' · Gegroepeerd' : '') + (o.animation !== 'none' ? ' · Anim: ' + escapeHtml(o.animation) : '') + '</span>' +
          '</button>'
        );
      }).join('');

      containerEl.innerHTML =
        '<div class="sim-app" data-ppt-root="true" tabindex="-1" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar">' +
            '<span class="sim-titlebar__title">' + DISPLAY_NAME + ' — ' + escapeHtml(state.deckTitle) + '</span>' +
            '<span class="sim-titlebar__meta">Dia ' + (state.selectedSlideIndex + 1) + ' van ' + state.slides.length + ' · Indeling: ' + escapeHtml(sl.layout) + (state.master.logoAdded ? ' · Diamodel-logo actief' : '') + '</span>' +
          '</div>' +
          '<div class="sim-ribbon-tabs" role="tablist" aria-label="PowerPoint-lint">' + tabsHtml + '</div>' +
          renderToolbar() +
          '<div class="ppt-layout">' +
            '<div class="ppt-thumbs" role="listbox" aria-label="Dia-overzicht">' + thumbsHtml + '</div>' +
            '<div class="ppt-stage">' +
              '<div class="ppt-canvas' + canvasThemeCls + '">' +
                (state.master.logoAdded ? '<span class="sim-badge sim-badge--ok" style="align-self:flex-end;">ROCvA Diamodel-logo</span>' : '') +
                '<div style="display:flex;flex-direction:column;gap:6px;">' +
                  '<label style="font-size:12px;font-weight:700;">Diatitel:</label>' +
                  '<input type="text" class="sim-input" data-pinput="slide-title" value="' + escapeHtml(sl.title) + '" aria-label="Diatitel bewerken">' +
                '</div>' +
                '<div class="ppt-objects-grid">' + objsHtml + '</div>' +
                (sl.hasZoom ? '<div class="sim-badge sim-badge--ok">Overzichtszoom / interactieve dia-hyperlink actief</div>' : '') +
                ((state.master.footerText || state.master.showSlideNumbers)
                  ? '<div style="margin-top:auto;display:flex;justify-content:space-between;font-size:12px;opacity:0.85;"><span>' + escapeHtml(state.master.footerText) + '</span><span>' + (state.master.showSlideNumbers ? 'Dia ' + (state.selectedSlideIndex + 1) : '') + '</span></div>'
                  : '') +
              '</div>' +
              (obj
                ? '<div class="sim-panel-bar" style="border:1px solid var(--roc-border);border-radius:var(--radius-xs);">' +
                    '<strong style="min-width:110px;">Object (' + escapeHtml(obj.label) + '):</strong>' +
                    '<input type="text" class="sim-input" style="flex:1 1 180px;" data-pinput="obj-content" value="' + escapeHtml(obj.content) + '" placeholder="Inhoud object..." aria-label="Inhoud geselecteerd object">' +
                    '<input type="text" class="sim-input" style="flex:1 1 180px;" data-pinput="obj-alt" value="' + escapeHtml(obj.altText) + '" placeholder="Alt-tekst (toegankelijkheid)..." aria-label="Alt-tekst geselecteerd object">' +
                    '<button type="button" class="sim-btn" data-pact="save-obj">Object opslaan</button>' +
                  '</div>'
                : '') +
              '<div class="sim-panel-bar" style="border:1px solid var(--roc-border);border-radius:var(--radius-xs);">' +
                '<label for="ppt-notes" style="font-weight:700;">Sprekersnotities:</label>' +
                '<input id="ppt-notes" type="text" class="sim-input" style="flex:1 1 240px;" data-pinput="notes" value="' + escapeHtml(sl.notes) + '" placeholder="Noteer hier je kernpunten voor de presentatorweergave...">' +
                '<button type="button" class="sim-btn" data-pact="save-notes">Notities opslaan</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          renderContextMenu() +
          '<div class="sim-statusbar">' +
            '<span>Thema: ' + escapeHtml(state.master.theme) + ' · Overgang: ' + escapeHtml(sl.transition) + '</span>' +
            '<span>' + (state.accessibilityChecked ? 'Toegankelijkheid gecontroleerd' : (state.exportedFormat ? 'Geëxporteerd als ' + escapeHtml(state.exportedFormat.toUpperCase()) : 'Sleep dia’s om te herschikken · Rechtermuisknop op dia of object · Ctrl+M nieuwe dia')) + '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
      if (ui.focusAlt) {
        ui.focusAlt = false;
        const altInp = containerEl.querySelector('[data-pinput="obj-alt"]');
        if (altInp) {
          altInp.focus();
          altInp.select();
        }
      }
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-ppt-root="true"]');

      const tabBtns = containerEl.querySelectorAll('[data-ptab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function () {
          state.activeTab = this.getAttribute('data-ptab');
          ui.contextMenu = null;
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
          render();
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
          sync('Dia ' + (fromIdx + 1) + ' versleept naar positie ' + (toIdx + 1) + '.', 'success');
        });
      }

      const objBtns = containerEl.querySelectorAll('[data-obj-id]');
      for (let i = 0; i < objBtns.length; i += 1) {
        objBtns[i].addEventListener('click', function () {
          state.selectedObjectId = this.getAttribute('data-obj-id');
          ui.contextMenu = null;
          render();
        });
        objBtns[i].addEventListener('contextmenu', function (ev) {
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
            sync('Diavolgorde aangepast (omhoog verplaatst).');
          } else if (act === 'move-down' && state.selectedSlideIndex < state.slides.length - 1) {
            const tmp = state.slides[state.selectedSlideIndex + 1];
            state.slides[state.selectedSlideIndex + 1] = sl;
            state.slides[state.selectedSlideIndex] = tmp;
            state.selectedSlideIndex += 1;
            state.reordered = true;
            sync('Diavolgorde aangepast (omlaag verplaatst).');
          } else if (act === 'transition') {
            sl.transition = val;
            sync('Dia-overgang "' + val + '" toegepast via contextmenu.');
          } else if (act === 'align-obj' && obj) {
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].aligned = true;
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
            sync('Animatie "' + val + '" gekoppeld aan ' + obj.label + ' via contextmenu.');
          } else if (act === 'edit-alt') {
            ui.focusAlt = true;
            render();
          }
        });
      }

      if (rootApp) {
        rootApp.addEventListener('click', function () {
          if (ui.contextMenu) {
            ui.contextMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && ui.contextMenu) {
            ev.preventDefault();
            ui.contextMenu = null;
            render();
            return;
          }
          const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
          const mod = ev.ctrlKey || ev.metaKey;
          const k = ev.key.toLowerCase();
          if (mod && k === 'm') {
            ev.preventDefault();
            ui.contextMenu = null;
            addNewSlide();
          } else if (mod && k === 'd') {
            ev.preventDefault();
            ui.contextMenu = null;
            duplicateCurrentSlide();
          }
        });
      }

      const titleInp = containerEl.querySelector('[data-pinput="slide-title"]');
      if (titleInp) {
        titleInp.addEventListener('change', function () {
          curSlide().title = this.value.trim() || curSlide().title;
          sync('Diatitel bijgewerkt.');
        });
      }

      const layoutSel = containerEl.querySelector('[data-pinput="layout"]');
      if (layoutSel) {
        layoutSel.addEventListener('change', function () {
          curSlide().layout = this.value;
          sync('Dia-indeling gewijzigd naar ' + this.value + '.');
        });
      }

      const themeSel = containerEl.querySelector('[data-pinput="theme"]');
      if (themeSel) {
        themeSel.addEventListener('change', function () {
          state.master.theme = this.value;
          sync('Diamodel-thema gewijzigd naar ' + this.value + '.');
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-pact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function () {
          const act = this.getAttribute('data-pact');
          const val = this.getAttribute('data-val');
          const sl = curSlide();
          const obj = curObj();

          if (act === 'add-slide') {
            addNewSlide();
          } else if (act === 'dup-slide') {
            duplicateCurrentSlide();
          } else if (act === 'move-up') {
            if (state.selectedSlideIndex > 0) {
              const tmp = state.slides[state.selectedSlideIndex - 1];
              state.slides[state.selectedSlideIndex - 1] = sl;
              state.slides[state.selectedSlideIndex] = tmp;
              state.selectedSlideIndex -= 1;
              state.reordered = true;
              sync('Diavolgorde aangepast (omhoog verplaatst).');
            }
          } else if (act === 'move-down') {
            if (state.selectedSlideIndex < state.slides.length - 1) {
              const tmp = state.slides[state.selectedSlideIndex + 1];
              state.slides[state.selectedSlideIndex + 1] = sl;
              state.slides[state.selectedSlideIndex] = tmp;
              state.selectedSlideIndex += 1;
              state.reordered = true;
              sync('Diavolgorde aangepast (omlaag verplaatst).');
            }
          } else if (act === 'toggle-hide') {
            sl.hidden = !sl.hidden;
            sync(sl.hidden ? 'Dia verborgen voor de presentatie.' : 'Dia weer zichtbaar gemaakt.');
          } else if (act === 'set-section') {
            const inp = containerEl.querySelector('[data-pinput="section"]');
            sl.section = (inp && inp.value.trim()) || sl.section;
            sync('Sectie opgeslagen: ' + sl.section);
          } else if (act === 'add-obj') {
            const newId = 'o' + (sl.objects.length + 1) + '_' + Date.now().toString(36);
            const labelMap = { image: 'Afbeelding', smartart: 'SmartArt-proces', table: 'Gegevenstabel', chart: 'Grafiek' };
            sl.objects.push({
              id: newId,
              type: val,
              label: labelMap[val] || 'Object',
              content: val === 'smartart' ? 'Stap 1 → Stap 2 → Stap 3' : val === 'table' ? 'Kwartaal | Resultaat' : 'Visueel onderdeel',
              altText: '',
              aligned: false,
              grouped: false,
              animation: 'none',
              zIndex: sl.objects.length + 1,
            });
            state.selectedObjectId = newId;
            sync(labelMap[val] + ' toegevoegd aan de dia.');
          } else if (act === 'align-obj') {
            if (!obj) return;
            obj.aligned = true;
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].aligned = true;
            }
            sync('Objecten op deze dia strak uitgelijnd.');
          } else if (act === 'group-objs') {
            if (sl.objects.length < 2) {
              recordErr('Voeg eerst minimaal 2 objecten op deze dia toe voordat je ze kunt groeperen.');
              return;
            }
            for (let k = 0; k < sl.objects.length; k += 1) {
              sl.objects[k].grouped = true;
            }
            sync('Objecten op de dia gegroepeerd tot één geheel.');
          } else if (act === 'add-zoom') {
            sl.hasZoom = true;
            sl.hyperlinkTarget = 's1';
            sync('Interactieve Overzichtszoom / dia-hyperlink ingevoegd.');
          } else if (act === 'save-obj') {
            if (!obj) return;
            const cInp = containerEl.querySelector('[data-pinput="obj-content"]');
            const aInp = containerEl.querySelector('[data-pinput="obj-alt"]');
            if (cInp) obj.content = cInp.value.trim();
            if (aInp) {
              const alt = aInp.value.trim();
              if (alt.length > 0 && alt.length < 6) {
                recordErr('Gebruik een beschrijvende alt-tekst van minimaal 6 tekens.');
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
            sync('Voettekst via het Diamodel op alle dia’s toegepast.');
          } else if (act === 'toggle-slidenum') {
            state.master.showSlideNumbers = !state.master.showSlideNumbers;
            sync(state.master.showSlideNumbers ? 'Dianummers ingeschakeld in het Diamodel.' : 'Dianummers uitgeschakeld.');
          } else if (act === 'toggle-master-logo') {
            state.master.logoAdded = !state.master.logoAdded;
            sync(state.master.logoAdded ? 'ROCvA-logo centraal in het Diamodel geplaatst.' : 'Logo verwijderd uit Diamodel.');
          } else if (act === 'save-handout') {
            const hInp = containerEl.querySelector('[data-pinput="handout-header"]');
            state.master.handoutHeader = hInp ? hInp.value.trim() : '';
            sync('Hand-outmodel koptekst opgeslagen.');
          } else if (act === 'transition') {
            sl.transition = val;
            sync('Dia-overgang "' + val + '" toegepast op huidige dia.');
          } else if (act === 'transition-all') {
            const chosen = sl.transition !== 'none' ? sl.transition : 'fade';
            for (let k = 0; k < state.slides.length; k += 1) {
              state.slides[k].transition = chosen;
            }
            sync('Overgang "' + chosen + '" consequent op alle dia’s toegepast.', 'success');
          } else if (act === 'animate') {
            if (!obj) return;
            obj.animation = val;
            sync('Animatie "' + val + '" gekoppeld aan ' + obj.label + '.');
          } else if (act === 'presenter-view') {
            state.presenterViewOpened = true;
            sync('Presentatorweergave getest met sprekersnotities en timer.');
          } else if (act === 'check-a11y') {
            const missingAlt = state.slides.some(function (s) {
              return s.objects.some(function (o) { return o.type === 'image' && o.altText.trim().length < 6; });
            });
            if (missingAlt) {
              recordErr('Toegankelijkheidscontrole: er is nog een afbeelding zonder alt-tekst! Vul eerst de alt-tekst in.');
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

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.contextMenu = null;
        ui.dragSlideIdx = null;
        ui.focusAlt = false;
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

  const PowerPointEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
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
