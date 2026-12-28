(function (global) {
  'use strict';

  const DEFAULT_BASE_URL = 'https://meuwsene-rocva.github.io/Office365vaardigheden/';
  const DEFAULT_EMBED_HEIGHT = 760;
  const MIN_EMBED_HEIGHT = 500;
  const MAX_EMBED_HEIGHT = 1400;

  const CANONICAL_SLUGS = Object.freeze([
    'word',
    'excel',
    'powerpoint',
    'outlook',
    'onedrive-sharepoint',
    'teams',
    'onenote-forms-planner',
    'veilig-ai',
  ]);

  const DUTCH_MONTHS = Object.freeze([
    'januari',
    'februari',
    'maart',
    'april',
    'mei',
    'juni',
    'juli',
    'augustus',
    'september',
    'oktober',
    'november',
    'december',
  ]);

  const APP_FILTER_OPTIONS = Object.freeze([
    Object.freeze({ slug: 'alle', label: 'Alle apps' }),
    Object.freeze({ slug: 'word', label: 'Word' }),
    Object.freeze({ slug: 'excel', label: 'Excel' }),
    Object.freeze({ slug: 'powerpoint', label: 'PowerPoint' }),
    Object.freeze({ slug: 'outlook', label: 'Outlook' }),
    Object.freeze({ slug: 'onedrive-sharepoint', label: 'OneDrive/SharePoint' }),
    Object.freeze({ slug: 'teams', label: 'Teams' }),
    Object.freeze({ slug: 'onenote-forms-planner', label: 'OneNote/Forms/Planner' }),
    Object.freeze({ slug: 'veilig-ai', label: 'Veilig & AI' }),
  ]);

  const ENGINE_TO_APP_SLUG = Object.freeze({
    word: 'word',
    excel: 'excel',
    powerpoint: 'powerpoint',
    outlook: 'outlook',
    onedrive: 'onedrive-sharepoint',
    teams: 'teams',
    productivity: 'onenote-forms-planner',
    'security-ai': 'veilig-ai',
  });

  const LESSON_CLOCK_PHASES = Object.freeze([
    Object.freeze({ index: 0, title: 'Start & Beroepscasus', minutes: 10, seconds: 600 }),
    Object.freeze({ index: 1, title: 'Korte Uitleg & Werkplekcontext', minutes: 15, seconds: 900 }),
    Object.freeze({ index: 2, title: 'Praktische HTML-Game Opdrachten', minutes: 50, seconds: 3000 }),
    Object.freeze({ index: 3, title: 'BPV-Reflectie & Bespreking', minutes: 10, seconds: 600 }),
    Object.freeze({ index: 4, title: 'Afronding & Voortgangsbewijs', minutes: 5, seconds: 300 }),
  ]);

  const MAX_CLASS_BACKUP_BYTES = 524288;
  const VALID_CLASS_LESSON_ID_RE = /^[a-z0-9][a-z0-9-]{1,48}$/i;
  const UNSAFE_OBJ_KEYS = Object.freeze(new Set([
    '__proto__',
    'constructor',
    'prototype',
    '__defineGetter__',
    '__defineSetter__',
    '__lookupGetter__',
    '__lookupSetter__',
    'toString',
    'valueOf',
    'hasOwnProperty',
  ]));

  function isPlainObject(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return false;
    }
    try {
      const proto = Object.getPrototypeOf(value);
      if (proto === Object.prototype || proto === null) {
        return true;
      }
      return (
        Object.prototype.toString.call(value) === '[object Object]' &&
        typeof proto === 'object' &&
        Object.getPrototypeOf(proto) === null
      );
    } catch (_err) {
      return false;
    }
  }

  function safeString(value, fallback) {
    const def = typeof fallback === 'string' ? fallback : '';
    if (typeof value === 'string') {
      return value;
    }
    if (value === null || value === undefined || typeof value === 'symbol') {
      return def;
    }
    try {
      return String(value);
    } catch (_err) {
      return def;
    }
  }

  function escapeHtml(value) {
    return safeString(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHtml(value)
      .replace(/`/g, '&#96;')
      .replace(/[\r\n]+/g, ' ');
  }

  function normalizeBaseUrl(rawUrl, fallback) {
    const def = typeof fallback === 'string' && fallback.length > 0 ? fallback : DEFAULT_BASE_URL;
    const cleaned = safeString(rawUrl).trim();
    if (!cleaned) {
      return def;
    }
    let parsed;
    try {
      parsed = new URL(cleaned);
    } catch (_err) {
      return def;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return def;
    }
    let pathname = parsed.pathname || '/';
    if (/\.html?$/i.test(pathname)) {
      const lastSlash = pathname.lastIndexOf('/');
      pathname = lastSlash >= 0 ? pathname.slice(0, lastSlash + 1) : '/';
    } else if (!pathname.endsWith('/')) {
      pathname += '/';
    }
    return parsed.origin + pathname;
  }

  function getDefaultBaseUrl(loc) {
    const target = loc !== undefined ? loc : (typeof global.location !== 'undefined' ? global.location : null);
    if (
      target &&
      (target.protocol === 'http:' || target.protocol === 'https:') &&
      typeof target.href === 'string'
    ) {
      return normalizeBaseUrl(target.href, DEFAULT_BASE_URL);
    }
    return DEFAULT_BASE_URL;
  }

  function normalizeLevelNumber(level) {
    if (typeof level === 'number') {
      return Number.isInteger(level) && level >= 1 && level <= 4 ? level : null;
    }
    if (typeof level === 'string') {
      const t = level.trim();
      if (/^[1-4]$/.test(t)) {
        return Number(t);
      }
    }
    return null;
  }

  function normalizeWeekNumber(week) {
    if (typeof week === 'number') {
      return Number.isInteger(week) && week >= 1 && week <= 5 ? week : null;
    }
    if (typeof week === 'string') {
      const t = week.trim();
      if (/^[1-5]$/.test(t)) {
        return Number(t);
      }
    }
    return null;
  }

  function getCurriculum(override) {
    if (override && typeof override === 'object') {
      return override;
    }
    return (global.O365 && global.O365.CURRICULUM) || null;
  }

  function getStorage(override) {
    if (override && typeof override === 'object') {
      return override;
    }
    return (global.O365 && global.O365.SafeStorage) || null;
  }

  function getIcons() {
    return (global.O365 && global.O365.Icons) || null;
  }

  function getSectorProfiles() {
    return (global.O365 && global.O365.SectorProfiles) || null;
  }

  function getExamVariants() {
    return (global.O365 && global.O365.ExamVariants) || null;
  }

  function getInstapscan() {
    return (global.O365 && global.O365.Instapscan) || null;
  }

  function normalizePortalVariant(rawVariant) {
    const ev = getExamVariants();
    if (ev && typeof ev.normalizeVariant === 'function') {
      return ev.normalizeVariant(rawVariant);
    }
    return safeString(rawVariant).trim().toUpperCase() === 'B' ? 'B' : 'A';
  }

  function normalizePortalSector(rawSector) {
    const sp = getSectorProfiles();
    if (sp && typeof sp.normalizeSectorId === 'function') {
      return sp.normalizeSectorId(rawSector);
    }
    const cleaned = safeString(rawSector).trim().toLowerCase();
    if (
      cleaned === 'techniek-logistiek' ||
      cleaned === 'zorg-welzijn' ||
      cleaned === 'economie-retail' ||
      cleaned === 'ict-creatief'
    ) {
      return cleaned;
    }
    return 'algemeen';
  }

  function getOnderdelenForLevel(level, curriculum) {
    const lvl = normalizeLevelNumber(level);
    if (lvl === null) {
      return [];
    }
    const curr = getCurriculum(curriculum);
    if (curr && Array.isArray(curr.ONDERDELEN)) {
      return curr.ONDERDELEN.filter(function (item) {
        return Array.isArray(item.levels) && item.levels.indexOf(lvl) !== -1;
      });
    }
    if (lvl === 1) {
      return [{ slug: 'basis', title: 'Basiscursus Microsoft 365 (Office 365)', levels: [1] }];
    }
    return CANONICAL_SLUGS.map(function (slug) {
      return { slug, title: slug, levels: [2, 3, 4] };
    });
  }

  function buildLessonEmbedUrl(lessonOrOptions, baseUrlArg, modeArg, examModeArg, sectorArg, variantArg) {
    if (!lessonOrOptions || typeof lessonOrOptions !== 'object') {
      return '';
    }
    const lvl = normalizeLevelNumber(lessonOrOptions.level);
    const wk = normalizeWeekNumber(lessonOrOptions.week);
    if (lvl === null || wk === null) {
      return '';
    }
    const rawSlug = safeString(lessonOrOptions.onderdeel).trim().toLowerCase();
    let slug = rawSlug;
    if (lvl === 1) {
      if (slug === '' || slug === 'basis' || slug === 'basiscursus') {
        slug = 'basis';
      } else {
        return '';
      }
    } else if (CANONICAL_SLUGS.indexOf(slug) === -1) {
      return '';
    }

    const chosenBase = baseUrlArg !== undefined ? baseUrlArg : lessonOrOptions.baseUrl;
    const base = typeof chosenBase === 'string' && chosenBase.trim() === ''
      ? ''
      : normalizeBaseUrl(chosenBase, DEFAULT_BASE_URL);
    const chosenMode = safeString(modeArg !== undefined ? modeArg : lessonOrOptions.mode).trim().toLowerCase();
    const isPlayer = chosenMode === 'player' || chosenMode === 'universal';
    const isExamMode = Boolean(examModeArg !== undefined ? examModeArg : lessonOrOptions.examMode);
    const examSuffix = isExamMode ? '&mode=independent' : '';
    const chosenSector = normalizePortalSector(sectorArg !== undefined ? sectorArg : lessonOrOptions.sector);
    const sectorSuffix = chosenSector !== 'algemeen' ? '&sector=' + encodeURIComponent(chosenSector) : '';
    const chosenVariant = wk === 5
      ? normalizePortalVariant(variantArg !== undefined ? variantArg : lessonOrOptions.variant)
      : 'A';
    const variantSuffix = chosenVariant === 'B' ? '&variant=B' : '';

    if (isPlayer) {
      const lessonId = 'n' + lvl + '-' + slug + '-w' + wk;
      return base + 'les.html?id=' + lessonId + '&embed=true&lock=1' + examSuffix + sectorSuffix + variantSuffix;
    }

    if (lvl === 1) {
      return base + 'lessen/niveau-1/week-' + wk + '.html?embed=true' + examSuffix + sectorSuffix + variantSuffix;
    }
    return base + 'lessen/niveau-' + lvl + '/' + slug + '/week-' + wk + '.html?embed=true' + examSuffix + sectorSuffix + variantSuffix;
  }

  function clampEmbedHeight(rawHeight) {
    if (
      rawHeight === null ||
      rawHeight === undefined ||
      rawHeight === '' ||
      typeof rawHeight === 'symbol' ||
      typeof rawHeight === 'boolean'
    ) {
      return DEFAULT_EMBED_HEIGHT;
    }
    let num;
    try {
      num = Number(rawHeight);
    } catch (_err) {
      return DEFAULT_EMBED_HEIGHT;
    }
    if (!Number.isFinite(num)) {
      return DEFAULT_EMBED_HEIGHT;
    }
    return Math.max(MIN_EMBED_HEIGHT, Math.min(MAX_EMBED_HEIGHT, Math.round(num)));
  }

  function buildEmbedSnippet(options) {
    if (!options || typeof options !== 'object') {
      return '';
    }
    const lessonObj = options.lesson && typeof options.lesson === 'object' ? options.lesson : options;
    const chosenSector = normalizePortalSector(options.sector !== undefined ? options.sector : lessonObj.sector);
    const chosenVariant = normalizePortalVariant(options.variant !== undefined ? options.variant : lessonObj.variant);
    const src = buildLessonEmbedUrl(
      {
        level: lessonObj.level,
        onderdeel: lessonObj.onderdeel,
        week: lessonObj.week,
        baseUrl: options.baseUrl,
        mode: options.mode,
        examMode: Boolean(options.examMode),
        sector: chosenSector,
        variant: chosenVariant,
      },
      options.baseUrl,
      options.mode,
      Boolean(options.examMode),
      chosenSector,
      chosenVariant
    );
    if (!src) {
      return '';
    }
    const height = clampEmbedHeight(options.height);
    const lvl = normalizeLevelNumber(lessonObj.level);
    const wk = normalizeWeekNumber(lessonObj.week);
    const defaultTitle =
      'Microsoft 365 (Office 365) — Niveau ' +
      lvl +
      ', Week ' +
      wk +
      (lessonObj.title ? ': ' + safeString(lessonObj.title) : '');
    const title = safeString(options.title).trim() || defaultTitle;

    return (
      '<iframe src="' +
      escapeAttr(src) +
      '" title="' +
      escapeAttr(title) +
      '" width="100%" height="' +
      height +
      '" style="border: 0; border-radius: 12px; min-height: ' +
      height +
      'px;" allowfullscreen loading="lazy"></iframe>'
    );
  }

  function buildDirectLessonUrl(lessonOrOptions, baseUrlArg, modeArg, examModeArg, sectorArg, variantArg) {
    if (!lessonOrOptions || typeof lessonOrOptions !== 'object') {
      return '';
    }
    const lvl = normalizeLevelNumber(lessonOrOptions.level);
    const wk = normalizeWeekNumber(lessonOrOptions.week);
    if (lvl === null || wk === null) {
      return '';
    }
    const rawSlug = safeString(lessonOrOptions.onderdeel).trim().toLowerCase();
    let slug = rawSlug;
    if (lvl === 1) {
      if (slug === '' || slug === 'basis' || slug === 'basiscursus') {
        slug = 'basis';
      } else {
        return '';
      }
    } else if (CANONICAL_SLUGS.indexOf(slug) === -1) {
      return '';
    }

    const chosenBase = baseUrlArg !== undefined ? baseUrlArg : lessonOrOptions.baseUrl;
    const trimmedBase = safeString(chosenBase).trim();
    const absBase = trimmedBase
      ? normalizeBaseUrl(trimmedBase, DEFAULT_BASE_URL)
      : DEFAULT_BASE_URL;
    const chosenMode = safeString(modeArg !== undefined ? modeArg : lessonOrOptions.mode).trim().toLowerCase();
    const isPlayer = chosenMode === 'player' || chosenMode === 'universal';
    const isExamMode = Boolean(examModeArg !== undefined ? examModeArg : lessonOrOptions.examMode);
    const chosenSector = normalizePortalSector(sectorArg !== undefined ? sectorArg : lessonOrOptions.sector);
    const chosenVariant = wk === 5
      ? normalizePortalVariant(variantArg !== undefined ? variantArg : lessonOrOptions.variant)
      : 'A';

    if (isPlayer) {
      const lessonId = 'n' + lvl + '-' + slug + '-w' + wk;
      const sectorSuffix = chosenSector !== 'algemeen' ? '&sector=' + encodeURIComponent(chosenSector) : '';
      const variantSuffix = chosenVariant === 'B' ? '&variant=B' : '';
      return absBase + 'les.html?id=' + lessonId + '&lock=1' + (isExamMode ? '&mode=independent' : '') + sectorSuffix + variantSuffix;
    }

    const queryParts = [];
    if (isExamMode) {
      queryParts.push('mode=independent');
    }
    if (chosenSector !== 'algemeen') {
      queryParts.push('sector=' + encodeURIComponent(chosenSector));
    }
    if (chosenVariant === 'B') {
      queryParts.push('variant=B');
    }
    const tailQuery = queryParts.length > 0 ? '?' + queryParts.join('&') : '';
    if (lvl === 1) {
      return absBase + 'lessen/niveau-1/week-' + wk + '.html' + tailQuery;
    }
    return absBase + 'lessen/niveau-' + lvl + '/' + slug + '/week-' + wk + '.html' + tailQuery;
  }

  function buildCanvasAssignmentHtml(options) {
    if (!options || typeof options !== 'object') {
      return '';
    }
    const lessonObj = options.lesson && typeof options.lesson === 'object' ? options.lesson : options;
    const snippet = buildEmbedSnippet({
      lesson: lessonObj,
      baseUrl: options.baseUrl,
      height: options.height,
      mode: options.mode,
      examMode: Boolean(options.examMode),
      sector: options.sector,
      variant: options.variant,
      title: options.title,
    });
    if (!snippet) {
      return '';
    }
    const lvl = normalizeLevelNumber(lessonObj.level) || 1;
    const wk = normalizeWeekNumber(lessonObj.week) || 1;
    const ondLabel = safeString(lessonObj.onderdeelLabel).trim() || safeString(lessonObj.onderdeel).trim() || 'Microsoft 365';
    const titleText = safeString(lessonObj.title).trim() || ('Praktijkles Week ' + wk);
    const subtitleText = safeString(lessonObj.subtitle).trim();
    const isExam = Boolean(lessonObj.isExam) || wk === 5;
    const chosenVariant = isExam ? normalizePortalVariant(options.variant) : 'A';
    const weekHeading = isExam
      ? 'MBO Niveau ' + lvl + ' · ' + ondLabel + ' · Week 5 (Praktijkproef' + (chosenVariant === 'B' ? ' · Variant B' : '') + ' · 90 min)'
      : 'MBO Niveau ' + lvl + ' · ' + ondLabel + ' · Week ' + wk + ' (Praktijkles · 90 min)';

    const rawGoals = Array.isArray(lessonObj.leerdoelen) ? lessonObj.leerdoelen.slice(0, 3) : [];
    const goalsHtml = rawGoals.length > 0
      ? '<h3>Leerdoelen</h3>\n<ul>\n' +
        rawGoals.map(function (g) { return '  <li>' + escapeHtml(g) + '</li>'; }).join('\n') +
        '\n</ul>\n'
      : '';

    const subtitleHtml = subtitleText ? '<p>' + escapeHtml(subtitleText) + '</p>\n' : '';
    const proofText = isExam
      ? 'Werk zelfstandig alle praktijkopdrachten uit in de ingesloten simulator hieronder. Bij een eindscore volgens de <strong>werkpleknorm ≥ 80%</strong> (maximaal 4 fouten) vul je je naam in op het vrijgespeelde <strong>A4 PDF-oefencertificaat</strong>, klik je op <em>Printen / Opslaan als PDF</em> en lever je het PDF-bestand in bij deze Canvas-opdracht.'
      : 'Voer alle praktijkopdrachten stap voor stap uit in de ingesloten simulator hieronder (90 minuten). Behaal de <strong>werkpleknorm ≥ 80%</strong> (maximaal 4 fouten), vul na afronding je naam in en sla je <strong>A4 PDF-oefencertificaat / voortgangsbewijs</strong> op via <em>Printen / Opslaan als PDF</em> om hier in Canvas in te leveren.';

    return (
      '<div class="rocva-o365-canvas-assignment">\n' +
      '<p><strong>' + escapeHtml(weekHeading) + '</strong></p>\n' +
      '<h2>' + escapeHtml(titleText) + '</h2>\n' +
      subtitleHtml +
      goalsHtml +
      '<p>' + proofText + '</p>\n' +
      snippet + '\n' +
      '</div>'
    );
  }

  function buildModuleWeekLinksText(lessons, options) {
    const list = Array.isArray(lessons) ? lessons : [];
    if (list.length === 0) {
      return '';
    }
    const opts = options && typeof options === 'object' ? options : {};
    const baseUrl = opts.baseUrl !== undefined ? opts.baseUrl : DEFAULT_BASE_URL;
    const mode = opts.mode || 'standalone';
    const examMode = Boolean(opts.examMode);
    const sector = normalizePortalSector(opts.sector);
    const variant = normalizePortalVariant(opts.variant);
    const first = list[0];
    const header =
      'Microsoft 365 (Office 365) — MBO Niveau ' +
      safeString(first.level) +
      ' · ' +
      (safeString(first.onderdeelLabel).trim() || safeString(first.onderdeel));

    const lines = [header];
    for (let i = 0; i < list.length; i += 1) {
      const les = list[i];
      const wkLabel = les.isExam ? 'Week 5 (Praktijkproef)' : 'Week ' + les.week;
      const effVariant = les.isExam ? variant : 'A';
      const embedUrl = buildLessonEmbedUrl(les, baseUrl, mode, examMode, sector, effVariant);
      const directUrl = buildDirectLessonUrl(les, baseUrl, mode, examMode, sector, effVariant);
      lines.push(
        wkLabel + ' — ' + safeString(les.title) + '\n' +
        '  Canvas embed-URL: ' + embedUrl + '\n' +
        '  Directe leslink:  ' + directUrl
      );
    }
    return lines.join('\n\n');
  }

  // ===========================================================================
  // Round 9 Helpers: Portal App Filter, Reading Comfort, Digibord Clock & Class CSV
  // ===========================================================================
  function getLessonAppSlugs(lesson) {
    if (!lesson || typeof lesson !== 'object') {
      return [];
    }
    const out = [];
    function addSlug(slug) {
      if (slug && out.indexOf(slug) === -1) {
        out.push(slug);
      }
    }
    const ond = safeString(lesson.onderdeel).trim().toLowerCase();
    if (CANONICAL_SLUGS.indexOf(ond) !== -1) {
      addSlug(ond);
    }
    const enginesList = Array.isArray(lesson.engines) && lesson.engines.length > 0
      ? lesson.engines
      : (lesson.primaryEngine ? [lesson.primaryEngine] : []);
    for (let i = 0; i < enginesList.length; i += 1) {
      const eng = safeString(enginesList[i]).trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(ENGINE_TO_APP_SLUG, eng)) {
        addSlug(ENGINE_TO_APP_SLUG[eng]);
      } else if (CANONICAL_SLUGS.indexOf(eng) !== -1) {
        addSlug(eng);
      }
    }
    return out;
  }

  function lessonMatchesAppFilter(lesson, appSlug) {
    const norm = safeString(appSlug).trim().toLowerCase();
    if (!norm || norm === 'alle') {
      return true;
    }
    return getLessonAppSlugs(lesson).indexOf(norm) !== -1;
  }

  function getAppFilterLabel(slug) {
    const norm = safeString(slug).trim().toLowerCase();
    for (let i = 0; i < APP_FILTER_OPTIONS.length; i += 1) {
      if (APP_FILTER_OPTIONS[i].slug === norm) {
        return APP_FILTER_OPTIONS[i].label;
      }
    }
    return norm;
  }

  function normalizeReadingPrefs(raw) {
    const storage = getStorage();
    if (storage && typeof storage.normalizeReadingPrefs === 'function') {
      return storage.normalizeReadingPrefs(raw);
    }
    if (!isPlainObject(raw)) {
      return { largeText: false, dyslexia: false };
    }
    let largeText = false;
    let dyslexia = false;
    try {
      if (Object.prototype.hasOwnProperty.call(raw, 'largeText')) {
        largeText = Boolean(raw.largeText);
      }
    } catch (_err) {
      largeText = false;
    }
    try {
      if (Object.prototype.hasOwnProperty.call(raw, 'dyslexia')) {
        dyslexia = Boolean(raw.dyslexia);
      }
    } catch (_err) {
      dyslexia = false;
    }
    return { largeText, dyslexia };
  }

  function applyReadingPrefsToDocument(prefs, doc) {
    const storage = getStorage();
    if (storage && typeof storage.applyReadingPrefsToDocument === 'function') {
      return storage.applyReadingPrefsToDocument(prefs, doc);
    }
    const clean = normalizeReadingPrefs(prefs);
    const targetDoc = doc === undefined ? (typeof document !== 'undefined' ? document : null) : doc;
    const rootEl = targetDoc && targetDoc.documentElement ? targetDoc.documentElement : null;
    if (rootEl) {
      try {
        if (clean.largeText === true) {
          if (typeof rootEl.setAttribute === 'function') {
            rootEl.setAttribute('data-reading-large', 'true');
          }
        } else if (typeof rootEl.removeAttribute === 'function') {
          rootEl.removeAttribute('data-reading-large');
        }
        if (clean.dyslexia === true) {
          if (typeof rootEl.setAttribute === 'function') {
            rootEl.setAttribute('data-reading-dyslexia', 'true');
          }
        } else if (typeof rootEl.removeAttribute === 'function') {
          rootEl.removeAttribute('data-reading-dyslexia');
        }
      } catch (_err) {}
    }
    return clean;
  }

  function initReadingComfort(doc, storageOverride) {
    const storage = getStorage(storageOverride);
    if (!doc) {
      return { sync: function () {}, close: function () {} };
    }

    const menuWrap = doc.querySelector('.reading-menu');
    const toggleBtn = doc.querySelector('[data-action="toggle-reading-menu"]');
    const popover = doc.querySelector('[data-panel="reading-menu"]');
    const switchBtns = Array.from(doc.querySelectorAll('[data-reading-toggle]'));
    const resetBtn = doc.querySelector('[data-action="reset-reading-prefs"]');

    function readCurrentPrefs() {
      if (storage && typeof storage.getReadingPrefs === 'function') {
        return storage.getReadingPrefs();
      }
      return { largeText: false, dyslexia: false };
    }

    function updateMenuUi(prefs) {
      const clean = applyReadingPrefsToDocument(prefs, doc);
      const anyActive = clean.largeText || clean.dyslexia;
      if (toggleBtn) {
        toggleBtn.classList.toggle('reading-menu__toggle--active', anyActive);
      }
      for (let i = 0; i < switchBtns.length; i += 1) {
        const btn = switchBtns[i];
        const key = btn.getAttribute('data-reading-toggle');
        const active = key === 'largeText' ? clean.largeText : (key === 'dyslexia' ? clean.dyslexia : false);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
        const pill = btn.querySelector('.reading-menu__pill');
        if (pill) {
          pill.textContent = active ? 'Aan' : 'Uit';
        }
      }
      if (resetBtn) {
        resetBtn.disabled = !anyActive;
      }
      return clean;
    }

    function clampPopover() {
      if (!popover || popover.hidden) {
        return;
      }
      popover.style.left = '';
      popover.style.right = '';
      popover.style.transform = '';
      if (typeof popover.getBoundingClientRect !== 'function') {
        return;
      }
      const vw = typeof global.innerWidth === 'number' && global.innerWidth > 0
        ? global.innerWidth
        : (doc.documentElement ? doc.documentElement.clientWidth : 0);
      if (!vw) {
        return;
      }
      const rect = popover.getBoundingClientRect();
      const margin = 12;
      let shiftX = 0;
      if (rect.left < margin) {
        shiftX = margin - rect.left;
      } else if (rect.right > vw - margin) {
        shiftX = (vw - margin) - rect.right;
      }
      if (shiftX !== 0) {
        popover.style.transform = 'translateX(' + Math.round(shiftX) + 'px)';
      }
    }

    function closeMenu(restoreFocus) {
      if (popover) {
        popover.hidden = true;
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        if (restoreFocus && typeof toggleBtn.focus === 'function') {
          toggleBtn.focus();
        }
      }
    }

    function openMenu() {
      if (!popover) {
        return;
      }
      popover.hidden = false;
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', 'true');
      }
      clampPopover();
    }

    function syncFromStorage() {
      return updateMenuUi(readCurrentPrefs());
    }

    // Apply existing prefs cleanly (ZERO passive writes to storage!)
    syncFromStorage();

    if (toggleBtn && popover) {
      toggleBtn.addEventListener('click', function () {
        if (popover.hidden) {
          openMenu();
        } else {
          closeMenu(false);
        }
      });
    }

    for (let i = 0; i < switchBtns.length; i += 1) {
      switchBtns[i].addEventListener('click', function () {
        const key = this.getAttribute('data-reading-toggle');
        if (key !== 'largeText' && key !== 'dyslexia') {
          return;
        }
        const cur = readCurrentPrefs();
        const patch = {};
        patch[key] = !cur[key];
        const next = storage && typeof storage.setReadingPrefs === 'function'
          ? storage.setReadingPrefs(patch)
          : Object.assign({}, cur, patch);
        updateMenuUi(next);
        clampPopover();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        const next = storage && typeof storage.setReadingPrefs === 'function'
          ? storage.setReadingPrefs({ largeText: false, dyslexia: false })
          : { largeText: false, dyslexia: false };
        updateMenuUi(next);
        clampPopover();
      });
    }

    doc.addEventListener('click', function (event) {
      if (!popover || popover.hidden) {
        return;
      }
      const target = event ? event.target : null;
      if (menuWrap && target && typeof menuWrap.contains === 'function' && menuWrap.contains(target)) {
        return;
      }
      closeMenu(false);
    });

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && popover && !popover.hidden) {
        event.preventDefault();
        closeMenu(true);
      }
    });

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('storage', syncFromStorage);
      window.addEventListener('resize', clampPopover);
    }

    return { sync: syncFromStorage, close: closeMenu };
  }

  function createLessonClockState() {
    return {
      phaseIndex: 0,
      remainingSeconds: LESSON_CLOCK_PHASES[0].seconds,
      running: false,
      finished: false,
      muted: false,
    };
  }

  function formatClockTime(seconds) {
    let num = 0;
    if (typeof seconds === 'number' && Number.isFinite(seconds)) {
      num = Math.max(0, Math.floor(seconds));
    } else if (typeof seconds === 'string' && seconds.trim() !== '') {
      const parsed = Number(seconds);
      if (Number.isFinite(parsed)) {
        num = Math.max(0, Math.floor(parsed));
      }
    }
    const mins = Math.floor(num / 60);
    const secs = num % 60;
    const minStr = mins < 10 ? '0' + mins : String(mins);
    const secStr = secs < 10 ? '0' + secs : String(secs);
    return minStr + ':' + secStr;
  }

  function getClockTotalRemaining(state) {
    if (!state || typeof state !== 'object' || state.finished) {
      return 0;
    }
    const rawIdx = typeof state.phaseIndex === 'number' && Number.isFinite(state.phaseIndex)
      ? Math.floor(state.phaseIndex)
      : 0;
    const idx = Math.max(0, Math.min(LESSON_CLOCK_PHASES.length - 1, rawIdx));
    const rem = typeof state.remainingSeconds === 'number' && Number.isFinite(state.remainingSeconds)
      ? Math.max(0, Math.floor(state.remainingSeconds))
      : 0;
    let total = rem;
    for (let i = idx + 1; i < LESSON_CLOCK_PHASES.length; i += 1) {
      total += LESSON_CLOCK_PHASES[i].seconds;
    }
    return total;
  }

  function advanceClockSecond(state) {
    const base = state && typeof state === 'object' ? state : createLessonClockState();
    const rawIdx = typeof base.phaseIndex === 'number' && Number.isFinite(base.phaseIndex)
      ? Math.floor(base.phaseIndex)
      : 0;
    const idx = Math.max(0, Math.min(LESSON_CLOCK_PHASES.length - 1, rawIdx));
    const muted = Boolean(base.muted);

    if (base.finished) {
      return {
        state: {
          phaseIndex: LESSON_CLOCK_PHASES.length - 1,
          remainingSeconds: 0,
          running: false,
          finished: true,
          muted,
        },
        phaseChanged: false,
        finished: true,
      };
    }

    const rem = typeof base.remainingSeconds === 'number' && Number.isFinite(base.remainingSeconds)
      ? Math.max(0, Math.floor(base.remainingSeconds))
      : 0;

    if (rem > 1) {
      return {
        state: {
          phaseIndex: idx,
          remainingSeconds: rem - 1,
          running: Boolean(base.running),
          finished: false,
          muted,
        },
        phaseChanged: false,
        finished: false,
      };
    }

    if (idx < LESSON_CLOCK_PHASES.length - 1) {
      const nextIdx = idx + 1;
      return {
        state: {
          phaseIndex: nextIdx,
          remainingSeconds: LESSON_CLOCK_PHASES[nextIdx].seconds,
          running: Boolean(base.running),
          finished: false,
          muted,
        },
        phaseChanged: true,
        finished: false,
      };
    }

    return {
      state: {
        phaseIndex: LESSON_CLOCK_PHASES.length - 1,
        remainingSeconds: 0,
        running: false,
        finished: true,
        muted,
      },
      phaseChanged: false,
      finished: true,
    };
  }

  function jumpToClockPhase(state, idx) {
    const base = state && typeof state === 'object' ? state : createLessonClockState();
    const parsed = Number(idx);
    const targetIdx = Number.isFinite(parsed)
      ? Math.max(0, Math.min(LESSON_CLOCK_PHASES.length - 1, Math.floor(parsed)))
      : 0;
    return {
      phaseIndex: targetIdx,
      remainingSeconds: LESSON_CLOCK_PHASES[targetIdx].seconds,
      running: Boolean(base.running),
      finished: false,
      muted: Boolean(base.muted),
    };
  }

  function resetClockState(state) {
    return {
      phaseIndex: 0,
      remainingSeconds: LESSON_CLOCK_PHASES[0].seconds,
      running: false,
      finished: false,
      muted: Boolean(state && state.muted),
    };
  }

  let sharedClockAudioCtx = null;

  function playDocentClockChime(kind) {
    try {
      const Ctx = typeof AudioContext !== 'undefined'
        ? AudioContext
        : (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null);
      if (!Ctx) {
        return;
      }
      if (!sharedClockAudioCtx) {
        sharedClockAudioCtx = new Ctx();
      }
      if (sharedClockAudioCtx.state === 'suspended' && typeof sharedClockAudioCtx.resume === 'function') {
        const resumePromise = sharedClockAudioCtx.resume();
        if (resumePromise && typeof resumePromise.catch === 'function') {
          resumePromise.catch(function () {});
        }
      }
      const notes = kind === 'finish' ? [523.25, 659.25, 783.99] : [523.25, 659.25];
      const now = sharedClockAudioCtx.currentTime;
      for (let i = 0; i < notes.length; i += 1) {
        const osc = sharedClockAudioCtx.createOscillator();
        const gain = sharedClockAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[i], now + i * 0.16);
        gain.gain.setValueAtTime(0.0001, now + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.16 + 0.24);
        osc.connect(gain);
        gain.connect(sharedClockAudioCtx.destination);
        osc.start(now + i * 0.16);
        osc.stop(now + i * 0.16 + 0.26);
      }
    } catch (_err) {}
  }

  function initDocentLessonClock(doc, onCoupledChange) {
    const clockRoot = doc ? doc.getElementById('digibord-lesklok') : null;
    if (!clockRoot) {
      return null;
    }

    const timeEl = clockRoot.querySelector('[data-clock-display="time"]');
    const phaseEl = clockRoot.querySelector('[data-clock-display="phase"]');
    const totalEl = clockRoot.querySelector('[data-clock-display="total"]');
    const phaseDescEl = clockRoot.querySelector('[data-clock-display="phase-desc"]');
    const coupledBarEl = clockRoot.querySelector('[data-clock-display="coupled-bar"]');
    const coupledTitleEl = clockRoot.querySelector('[data-clock-display="coupled-title"]');
    const coupledPhasesEl = clockRoot.querySelector('[data-clock-display="coupled-phases"]');
    const uncoupleBtn = clockRoot.querySelector('[data-clock-action="uncouple"]');
    const statusEl = clockRoot.querySelector('[data-clock-display="status"]');
    const digibordLabelEl = clockRoot.querySelector('[data-clock-display="digibord-label"]');
    const toggleBtn = clockRoot.querySelector('[data-clock-action="toggle"]');
    const prevBtn = clockRoot.querySelector('[data-clock-action="prev"]');
    const nextBtn = clockRoot.querySelector('[data-clock-action="next"]');
    const resetBtn = clockRoot.querySelector('[data-clock-action="reset"]');
    const muteBtn = clockRoot.querySelector('[data-clock-action="mute"]');
    const digibordBtn = clockRoot.querySelector('[data-clock-action="digibord"]');
    const phaseBtns = Array.from(clockRoot.querySelectorAll('[data-clock-phase]'));
    const barSegs = Array.from(clockRoot.querySelectorAll('[data-clock-seg]'));

    let clockState = createLessonClockState();
    let timerId = null;
    let isDigibord = false;
    let coupledLesson = null;

    function stopTicker() {
      if (timerId !== null && typeof clearInterval === 'function') {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function getCoupledPhaseText(idx) {
      if (!coupledLesson || !Array.isArray(coupledLesson.lesopbouw)) {
        return '';
      }
      const item = coupledLesson.lesopbouw[idx];
      return item && typeof item.beschrijving === 'string' ? item.beschrijving.trim() : '';
    }

    function renderCoupledSection() {
      if (!coupledLesson) {
        if (coupledBarEl) {
          coupledBarEl.hidden = true;
        }
        if (coupledTitleEl) {
          coupledTitleEl.textContent = '';
        }
        if (phaseDescEl) {
          phaseDescEl.hidden = true;
          phaseDescEl.textContent = '';
        }
        if (coupledPhasesEl) {
          coupledPhasesEl.hidden = true;
          coupledPhasesEl.innerHTML = '';
        }
        return;
      }

      if (coupledBarEl) {
        coupledBarEl.hidden = false;
      }
      if (coupledTitleEl) {
        const wkText = coupledLesson.isExam ? 'Week 5 (Praktijkproef)' : 'Week ' + coupledLesson.week;
        coupledTitleEl.textContent =
          'Niveau ' +
          coupledLesson.level +
          ' · ' +
          safeString(coupledLesson.onderdeelLabel) +
          ' · ' +
          wkText +
          ' — ' +
          safeString(coupledLesson.title);
      }

      const activeDesc = getCoupledPhaseText(clockState.phaseIndex);
      if (phaseDescEl) {
        if (activeDesc) {
          phaseDescEl.hidden = false;
          phaseDescEl.textContent = activeDesc;
        } else {
          phaseDescEl.hidden = true;
          phaseDescEl.textContent = '';
        }
      }

      if (coupledPhasesEl) {
        const items = Array.isArray(coupledLesson.lesopbouw) ? coupledLesson.lesopbouw : [];
        if (items.length > 0) {
          coupledPhasesEl.hidden = false;
          coupledPhasesEl.innerHTML = items
            .map(function (item, idx) {
              const isActive = !clockState.finished && idx === clockState.phaseIndex;
              const cls = isActive ? 'docent-clock__coupled-phase is-active' : 'docent-clock__coupled-phase';
              const faseName = safeString(item && item.fase) || (LESSON_CLOCK_PHASES[idx] ? LESSON_CLOCK_PHASES[idx].title : '');
              const mins = item && item.minuten ? item.minuten : (LESSON_CLOCK_PHASES[idx] ? LESSON_CLOCK_PHASES[idx].minutes : 0);
              return (
                '<li class="' + cls + '">' +
                '<strong>' + (idx + 1) + '. ' + escapeHtml(faseName) + ' (' + escapeHtml(String(mins)) + ' min)</strong>' +
                '<span>' + escapeHtml(safeString(item && item.beschrijving)) + '</span>' +
                '</li>'
              );
            })
            .join('');
        } else {
          coupledPhasesEl.hidden = true;
          coupledPhasesEl.innerHTML = '';
        }
      }
    }

    function renderClock(announcement) {
      const phase = LESSON_CLOCK_PHASES[clockState.phaseIndex] || LESSON_CLOCK_PHASES[0];
      if (timeEl) {
        timeEl.textContent = formatClockTime(clockState.remainingSeconds);
      }
      if (phaseEl) {
        const phaseTitle =
          coupledLesson &&
          Array.isArray(coupledLesson.lesopbouw) &&
          coupledLesson.lesopbouw[clockState.phaseIndex] &&
          coupledLesson.lesopbouw[clockState.phaseIndex].fase
            ? coupledLesson.lesopbouw[clockState.phaseIndex].fase
            : phase.title;
        phaseEl.textContent = clockState.finished
          ? 'Les afgerond · Alle 5 fasen voltooid (90 min)'
          : 'Fase ' + (clockState.phaseIndex + 1) + ' van 5 · ' + phaseTitle;
      }
      if (totalEl) {
        totalEl.textContent = 'Totaal resterend: ' + formatClockTime(getClockTotalRemaining(clockState)) + ' / 90:00';
      }
      if (toggleBtn) {
        toggleBtn.textContent = clockState.finished
          ? 'Opnieuw starten'
          : (clockState.running ? 'Pauze' : 'Start');
      }
      if (prevBtn) {
        prevBtn.disabled = clockState.phaseIndex === 0 && !clockState.finished;
      }
      if (nextBtn) {
        nextBtn.disabled = clockState.phaseIndex >= LESSON_CLOCK_PHASES.length - 1;
      }
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', clockState.muted ? 'true' : 'false');
        muteBtn.textContent = clockState.muted ? 'Geluid: Uit' : 'Geluid: Aan';
      }
      for (let i = 0; i < phaseBtns.length; i += 1) {
        const pBtn = phaseBtns[i];
        const idx = Number(pBtn.getAttribute('data-clock-phase'));
        const isCurrent = !clockState.finished && idx === clockState.phaseIndex;
        if (isCurrent) {
          pBtn.setAttribute('aria-current', 'step');
        } else {
          pBtn.removeAttribute('aria-current');
        }
        pBtn.classList.toggle('is-completed', clockState.finished || idx < clockState.phaseIndex);
      }
      for (let s = 0; s < barSegs.length; s += 1) {
        const seg = barSegs[s];
        const idx = Number(seg.getAttribute('data-clock-seg'));
        const fill = seg.querySelector('.docent-clock__seg-fill');
        if (!fill) {
          continue;
        }
        let pct = 0;
        if (clockState.finished || idx < clockState.phaseIndex) {
          pct = 100;
        } else if (idx === clockState.phaseIndex) {
          const phaseDef = LESSON_CLOCK_PHASES[idx];
          const elapsed = phaseDef.seconds - clockState.remainingSeconds;
          pct = Math.max(0, Math.min(100, Math.round((elapsed / phaseDef.seconds) * 100)));
        }
        fill.style.width = pct + '%';
      }
      renderCoupledSection();
      if (statusEl && typeof announcement === 'string') {
        statusEl.textContent = announcement;
      }
    }

    function coupleLesson(lesson) {
      if (!lesson || typeof lesson !== 'object') {
        return;
      }
      coupledLesson = lesson;
      const cur = LESSON_CLOCK_PHASES[clockState.phaseIndex] || LESSON_CLOCK_PHASES[0];
      renderClock(
        'Les gekoppeld aan lesklok: ' +
        safeString(lesson.title) +
        ' (actieve fase: ' +
        (clockState.phaseIndex + 1) +
        '. ' +
        cur.title +
        ').'
      );
      if (typeof onCoupledChange === 'function') {
        onCoupledChange(coupledLesson);
      }
    }

    function uncoupleLesson() {
      const prevTitle = coupledLesson ? safeString(coupledLesson.title) : '';
      coupledLesson = null;
      renderClock(
        prevTitle
          ? 'Les ontkoppeld van lesklok (' + prevTitle + '). Standaard 90-minuten fasen actief.'
          : 'Standaard 90-minuten fasen actief.'
      );
      if (typeof onCoupledChange === 'function') {
        onCoupledChange(null);
      }
    }

    function startTicker() {
      stopTicker();
      if (typeof setInterval !== 'function') {
        return;
      }
      timerId = setInterval(function () {
        if (!clockState.running) {
          stopTicker();
          return;
        }
        const step = advanceClockSecond(clockState);
        clockState = step.state;
        if (step.finished) {
          stopTicker();
          if (!clockState.muted) {
            playDocentClockChime('finish');
          }
          renderClock('De 90 minuten zijn verstreken — les afgerond.');
        } else if (step.phaseChanged) {
          if (!clockState.muted) {
            playDocentClockChime('phase');
          }
          const nextPhase = LESSON_CLOCK_PHASES[clockState.phaseIndex];
          renderClock('Nieuwe fase gestart: ' + (clockState.phaseIndex + 1) + '. ' + nextPhase.title + ' (' + nextPhase.minutes + ' min).');
        } else {
          renderClock();
        }
      }, 1000);
    }

    function setDigibordMode(enabled, restoreFocus) {
      isDigibord = Boolean(enabled);
      clockRoot.classList.toggle('docent-clock--digibord', isDigibord);
      if (doc.body && doc.body.classList) {
        doc.body.classList.toggle('is-digibord-open', isDigibord);
      }
      if (digibordBtn) {
        digibordBtn.setAttribute('aria-pressed', isDigibord ? 'true' : 'false');
        if (restoreFocus && typeof digibordBtn.focus === 'function') {
          digibordBtn.focus();
        }
      }
      if (digibordLabelEl) {
        digibordLabelEl.textContent = isDigibord ? 'Sluit digibord' : 'Digibord-modus';
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        if (clockState.finished) {
          clockState = resetClockState(clockState);
          clockState.running = true;
          startTicker();
          renderClock('Lesklok opnieuw gestart: Fase 1 — Start & Beroepscasus (10 min).');
          return;
        }
        clockState.running = !clockState.running;
        if (clockState.running) {
          startTicker();
          const cur = LESSON_CLOCK_PHASES[clockState.phaseIndex];
          renderClock('Klok loopt: Fase ' + (clockState.phaseIndex + 1) + ' — ' + cur.title + '.');
        } else {
          stopTicker();
          renderClock('Lesklok gepauzeerd op ' + formatClockTime(clockState.remainingSeconds) + '.');
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        const target = clockState.finished ? LESSON_CLOCK_PHASES.length - 1 : Math.max(0, clockState.phaseIndex - 1);
        clockState = jumpToClockPhase(clockState, target);
        const cur = LESSON_CLOCK_PHASES[clockState.phaseIndex];
        renderClock('Terug naar fase ' + (clockState.phaseIndex + 1) + ': ' + cur.title + ' (' + cur.minutes + ' min).');
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        const target = Math.min(LESSON_CLOCK_PHASES.length - 1, clockState.phaseIndex + 1);
        clockState = jumpToClockPhase(clockState, target);
        const cur = LESSON_CLOCK_PHASES[clockState.phaseIndex];
        renderClock('Door naar fase ' + (clockState.phaseIndex + 1) + ': ' + cur.title + ' (' + cur.minutes + ' min).');
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        stopTicker();
        clockState = resetClockState(clockState);
        renderClock('Lesklok gereset naar 90:00 (Fase 1: Start & Beroepscasus).');
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', function () {
        clockState.muted = !clockState.muted;
        renderClock(clockState.muted ? 'Geluidssignaal uitgeschakeld.' : 'Geluidssignaal ingeschakeld.');
      });
    }

    if (digibordBtn) {
      digibordBtn.addEventListener('click', function () {
        setDigibordMode(!isDigibord, false);
      });
    }

    if (uncoupleBtn) {
      uncoupleBtn.addEventListener('click', function () {
        uncoupleLesson();
      });
    }

    for (let p = 0; p < phaseBtns.length; p += 1) {
      phaseBtns[p].addEventListener('click', function () {
        const idx = Number(this.getAttribute('data-clock-phase'));
        clockState = jumpToClockPhase(clockState, idx);
        const cur = LESSON_CLOCK_PHASES[clockState.phaseIndex];
        renderClock('Fase ' + (clockState.phaseIndex + 1) + ' gekozen: ' + cur.title + ' (' + cur.minutes + ' min).');
      });
    }

    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isDigibord) {
        event.preventDefault();
        setDigibordMode(false, true);
      }
    });

    renderClock('Klaar voor fase 1: Start & Beroepscasus (10 min).');
    return {
      getState: function () { return Object.assign({}, clockState); },
      getCoupledLesson: function () { return coupledLesson; },
      coupleLesson,
      uncoupleLesson,
    };
  }

  function stripAsciiControlChars(str) {
    const raw = safeString(str);
    let cleaned = '';
    for (let i = 0; i < raw.length; i += 1) {
      const code = raw.charCodeAt(i);
      if (code >= 32 && code !== 127) {
        cleaned += raw.charAt(i);
      }
    }
    return cleaned;
  }

  function parseStrictFiniteNumber(val) {
    try {
      if (typeof val === 'number') {
        return Number.isFinite(val) ? val : null;
      }
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed) {
          return null;
        }
        const num = Number(trimmed);
        return Number.isFinite(num) ? num : null;
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  function utf8ByteLength(str) {
    if (typeof str !== 'string') {
      return 0;
    }
    let bytes = 0;
    for (let i = 0; i < str.length; i += 1) {
      const code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes += 1;
      } else if (code < 0x800) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff) {
        const next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
        if (next >= 0xdc00 && next <= 0xdfff) {
          bytes += 4;
          i += 1;
        } else {
          bytes += 3;
        }
      } else {
        bytes += 3;
      }
    }
    return bytes;
  }

  function sanitizeStudentFileStem(fileName) {
    const raw = safeString(fileName).trim();
    if (!raw) {
      return '';
    }
    const base = raw.replace(/^.*[/\\]/, '').replace(/\.json$/i, '');
    return stripAsciiControlChars(base).trim().slice(0, 120);
  }

  function parseStudentBackupForClass(rawJsonOrObj, fileName, curriculum) {
    const curr = getCurriculum(curriculum);
    const sourceFile = stripAsciiControlChars(fileName).trim().slice(0, 160) || 'student-backup.json';

    let payload = null;
    if (typeof rawJsonOrObj === 'string') {
      if (utf8ByteLength(rawJsonOrObj) > MAX_CLASS_BACKUP_BYTES) {
        return { ok: false, record: null, error: 'Bestand is groter dan 512 KB.' };
      }
      try {
        payload = JSON.parse(rawJsonOrObj);
      } catch (_err) {
        return { ok: false, record: null, error: 'Geen geldig JSON-bestand.' };
      }
    } else if (isPlainObject(rawJsonOrObj)) {
      payload = rawJsonOrObj;
    } else {
      return { ok: false, record: null, error: 'Ongeldige back-upstructuur.' };
    }

    if (!isPlainObject(payload) || payload.version !== 1) {
      return { ok: false, record: null, error: 'Geen geldige Office 365 voortgangsback-up (versie 1 vereist).' };
    }
    if (!isPlainObject(payload.results)) {
      return { ok: false, record: null, error: 'Geen lesresultaten gevonden in dit back-upbestand.' };
    }

    const rawName = typeof payload.studentName === 'string'
      ? stripAsciiControlChars(payload.studentName).trim().slice(0, 120)
      : '';
    const studentName = rawName || sanitizeStudentFileStem(sourceFile) || 'Onbekende student';

    let exportedAt = '';
    if (typeof payload.exportedAt === 'string' && payload.exportedAt.trim()) {
      const parsedDate = Date.parse(payload.exportedAt.trim());
      if (Number.isFinite(parsedDate)) {
        exportedAt = new Date(parsedDate).toISOString();
      }
    }

    const cleanResults = Object.create(null);
    const rawKeys = Object.keys(payload.results);
    for (let i = 0; i < rawKeys.length; i += 1) {
      const lid = rawKeys[i];
      if (!Object.prototype.hasOwnProperty.call(payload.results, lid)) {
        continue;
      }
      if (UNSAFE_OBJ_KEYS.has(lid) || !VALID_CLASS_LESSON_ID_RE.test(lid)) {
        continue;
      }
      if (curr && typeof curr.getLesson === 'function' && !curr.getLesson(lid)) {
        continue;
      }
      let entry;
      try {
        entry = payload.results[lid];
      } catch (_err) {
        continue;
      }
      if (!isPlainObject(entry)) {
        continue;
      }
      try {
        const parsedScore = parseStrictFiniteNumber(entry.score);
        if (parsedScore === null) {
          continue;
        }
        const score = Math.max(0, Math.min(100, Math.round(parsedScore)));
        const parsedBest = parseStrictFiniteNumber(entry.bestScore);
        const bestScore = parsedBest !== null
          ? Math.max(score, Math.min(100, Math.round(parsedBest)))
          : score;
        const parsedErrors = parseStrictFiniteNumber(entry.errors);
        const errors = parsedErrors !== null ? Math.max(0, Math.round(parsedErrors)) : 0;

        const hasTotal = Object.prototype.hasOwnProperty.call(entry, 'totalMissions') && entry.totalMissions !== undefined;
        const hasCompleted = Object.prototype.hasOwnProperty.call(entry, 'completedMissions') && entry.completedMissions !== undefined;
        const parsedTotal = hasTotal ? parseStrictFiniteNumber(entry.totalMissions) : null;
        const parsedCompleted = hasCompleted ? parseStrictFiniteNumber(entry.completedMissions) : null;
        const totalMissionsInvalid = hasTotal && (parsedTotal === null || Math.round(parsedTotal) < 1);
        const completedMissionsInvalid = hasCompleted && (parsedCompleted === null || Math.round(parsedCompleted) < 0);

        const totalMissions = parsedTotal !== null && Math.round(parsedTotal) >= 1
          ? Math.round(parsedTotal)
          : 0;
        const completedMissions = parsedCompleted !== null && Math.round(parsedCompleted) >= 0
          ? (totalMissions > 0 ? Math.min(totalMissions, Math.round(parsedCompleted)) : Math.round(parsedCompleted))
          : 0;

        let meetsPassRule = false;
        if (totalMissionsInvalid || completedMissionsInvalid) {
          meetsPassRule = false;
        } else if (totalMissions > 0) {
          meetsPassRule = score >= 80 && completedMissions >= totalMissions;
        } else if (hasCompleted) {
          meetsPassRule = false;
        } else {
          meetsPassRule = score >= 80;
        }
        const passed = typeof entry.passed === 'boolean' ? entry.passed && meetsPassRule : meetsPassRule;

        const attentionPoints = [];
        if (
          Object.prototype.hasOwnProperty.call(entry, 'attentionPoints') &&
          Array.isArray(entry.attentionPoints)
        ) {
          const seenPts = new Set();
          for (let a = 0; a < entry.attentionPoints.length && attentionPoints.length < 5; a += 1) {
            const rawPt = entry.attentionPoints[a];
            if (typeof rawPt !== 'string') {
              continue;
            }
            const cleanPt = stripAsciiControlChars(rawPt).trim().slice(0, 160);
            const ptKey = cleanPt.toLowerCase();
            if (cleanPt.length > 0 && !seenPts.has(ptKey)) {
              seenPts.add(ptKey);
              attentionPoints.push(cleanPt);
            }
          }
        }

        Object.defineProperty(cleanResults, lid, {
          value: {
            score,
            bestScore,
            passed,
            errors,
            completedMissions,
            totalMissions,
            timestamp: typeof entry.timestamp === 'string' ? entry.timestamp : '',
            independentMode: Boolean(entry.independentMode),
            attentionPoints,
          },
          enumerable: true,
          writable: true,
          configurable: true,
        });
      } catch (_err) {
        continue;
      }
    }

    let reflectionCount = 0;
    if (isPlainObject(payload.reflections)) {
      const refKeys = Object.keys(payload.reflections);
      for (let r = 0; r < refKeys.length; r += 1) {
        const rKey = refKeys[r];
        if (!Object.prototype.hasOwnProperty.call(payload.reflections, rKey)) {
          continue;
        }
        if (UNSAFE_OBJ_KEYS.has(rKey) || !VALID_CLASS_LESSON_ID_RE.test(rKey)) {
          continue;
        }
        if (curr && typeof curr.getLesson === 'function' && !curr.getLesson(rKey)) {
          continue;
        }
        if (isPlainObject(payload.reflections[rKey])) {
          reflectionCount += 1;
        }
      }
    }

    return {
      ok: true,
      record: {
        studentName,
        sourceFile,
        exportedAt,
        results: cleanResults,
        reflectionCount,
      },
      error: null,
    };
  }

  function computeClassOverview(students, filter, curriculum) {
    const curr = getCurriculum(curriculum);
    const list = Array.isArray(students) ? students : [];
    const rawLevel = filter && filter.level !== undefined ? safeString(filter.level).trim().toLowerCase() : 'alle';
    const lvlNum = normalizeLevelNumber(rawLevel);
    let onderdeel = filter && filter.onderdeel !== undefined ? safeString(filter.onderdeel).trim().toLowerCase() : 'alle';

    if (lvlNum === 1 && onderdeel !== 'alle' && onderdeel !== 'basis') {
      onderdeel = 'basis';
    } else if (lvlNum !== null && lvlNum >= 2 && onderdeel === 'basis') {
      onderdeel = 'alle';
    } else if (onderdeel !== 'alle' && onderdeel !== 'basis' && CANONICAL_SLUGS.indexOf(onderdeel) === -1) {
      onderdeel = 'alle';
    }

    const allLessons = curr && Array.isArray(curr.LESSONS) ? curr.LESSONS : [];
    const scopedLessons = allLessons.filter(function (lesson) {
      if (lvlNum !== null && lesson.level !== lvlNum) {
        return false;
      }
      if (onderdeel !== 'alle' && lesson.onderdeel !== onderdeel) {
        return false;
      }
      return true;
    });

    const isFiveWeekScope = lvlNum === 1 || (lvlNum !== null && lvlNum >= 2 && onderdeel !== 'alle');
    const isLevelAllOnderdelen = lvlNum !== null && lvlNum >= 2 && onderdeel === 'alle';

    let scopeLabel = 'Alle niveaus (1–4)';
    const ondObj = curr && Array.isArray(curr.ONDERDELEN)
      ? curr.ONDERDELEN.find(function (o) { return o.slug === onderdeel; })
      : null;
    const ondLabel = ondObj ? ondObj.title : onderdeel;
    if (lvlNum === 1) {
      scopeLabel = 'Niveau 1 · Basiscursus';
    } else if (lvlNum !== null && onderdeel !== 'alle') {
      scopeLabel = 'Niveau ' + lvlNum + ' · ' + ondLabel;
    } else if (lvlNum !== null) {
      scopeLabel = 'Niveau ' + lvlNum + ' · Alle onderdelen';
    } else if (onderdeel !== 'alle') {
      scopeLabel = 'Alle niveaus · ' + ondLabel;
    }

    let sumPassed = 0;
    let sumAvgScore = 0;
    let studentsWithScore = 0;
    let totalExamsPassed = 0;
    let totalExamsPossible = 0;

    const lessonStatsById = Object.create(null);
    const globalPointsMap = Object.create(null);

    for (let li = 0; li < scopedLessons.length; li += 1) {
      const sl = scopedLessons[li];
      lessonStatsById[sl.id] = {
        lesson: sl,
        attemptedCount: 0,
        passedCount: 0,
        retryCount: 0,
        partialCount: 0,
        scoreSum: 0,
        scoreCount: 0,
        totalErrors: 0,
        pointsMap: Object.create(null),
      };
    }

    const rows = list.map(function (student) {
      const rec = student && student.record ? student.record : student;
      const resultsMap = rec && rec.results && typeof rec.results === 'object' ? rec.results : {};
      let completed = 0;
      let passed = 0;
      let scoreSum = 0;
      let scoreCount = 0;
      let examsPassed = 0;
      let examsTotal = 0;
      const weekStatuses = [];

      for (let i = 0; i < scopedLessons.length; i += 1) {
        const lesson = scopedLessons[i];
        const lStat = lessonStatsById[lesson.id];
        const res = Object.prototype.hasOwnProperty.call(resultsMap, lesson.id) ? resultsMap[lesson.id] : null;
        if (lesson.isExam) {
          examsTotal += 1;
        }
        let state = 'open';
        let scoreVal = null;
        let doneM = 0;
        let totalM = 0;

        if (res && typeof res === 'object') {
          scoreVal = typeof res.score === 'number' && Number.isFinite(res.score) ? res.score : 0;
          doneM = typeof res.completedMissions === 'number' && Number.isFinite(res.completedMissions) ? res.completedMissions : 0;
          totalM = typeof res.totalMissions === 'number' && Number.isFinite(res.totalMissions) ? res.totalMissions : 0;
          const errVal = typeof res.errors === 'number' && Number.isFinite(res.errors) ? Math.max(0, Math.round(res.errors)) : 0;
          lStat.totalErrors += errVal;

          if (Array.isArray(res.attentionPoints)) {
            const perStudentSeen = new Set();
            for (let ap = 0; ap < res.attentionPoints.length; ap += 1) {
              const rawAp = res.attentionPoints[ap];
              if (typeof rawAp !== 'string') {
                continue;
              }
              const cleanAp = stripAsciiControlChars(rawAp).trim().slice(0, 160);
              const apKey = cleanAp.toLowerCase();
              if (!cleanAp || perStudentSeen.has(apKey)) {
                continue;
              }
              perStudentSeen.add(apKey);
              if (!lStat.pointsMap[apKey]) {
                lStat.pointsMap[apKey] = { point: cleanAp, count: 0 };
              }
              lStat.pointsMap[apKey].count += 1;
              if (!globalPointsMap[apKey]) {
                globalPointsMap[apKey] = {
                  point: cleanAp,
                  count: 0,
                  lessonTitle: lesson.title,
                  level: lesson.level,
                  week: lesson.week,
                  onderdeelLabel: lesson.onderdeelLabel,
                };
              }
              globalPointsMap[apKey].count += 1;
            }
          }

          if (res.passed === true) {
            state = 'passed';
            completed += 1;
            passed += 1;
            scoreSum += scoreVal;
            scoreCount += 1;
            lStat.attemptedCount += 1;
            lStat.passedCount += 1;
            lStat.scoreSum += scoreVal;
            lStat.scoreCount += 1;
            if (lesson.isExam) {
              examsPassed += 1;
            }
          } else if (isIncompletePartialResult(res)) {
            state = 'partial';
            lStat.partialCount += 1;
          } else {
            state = 'retry';
            completed += 1;
            scoreSum += scoreVal;
            scoreCount += 1;
            lStat.attemptedCount += 1;
            lStat.retryCount += 1;
            lStat.scoreSum += scoreVal;
            lStat.scoreCount += 1;
          }
        }

        if (isFiveWeekScope) {
          weekStatuses.push({
            week: lesson.week,
            lessonId: lesson.id,
            state,
            score: scoreVal,
            completedMissions: doneM,
            totalMissions: totalM,
          });
        }
      }

      const onderdeelSummaries = [];
      if (isLevelAllOnderdelen) {
        for (let s = 0; s < CANONICAL_SLUGS.length; s += 1) {
          const slug = CANONICAL_SLUGS[s];
          const modLessons = scopedLessons.filter(function (l) { return l.onderdeel === slug; });
          let modPassed = 0;
          let modExamPassed = false;
          for (let ml = 0; ml < modLessons.length; ml += 1) {
            const mRes = Object.prototype.hasOwnProperty.call(resultsMap, modLessons[ml].id)
              ? resultsMap[modLessons[ml].id]
              : null;
            if (mRes && mRes.passed === true) {
              modPassed += 1;
              if (modLessons[ml].isExam) {
                modExamPassed = true;
              }
            }
          }
          const slugObj = curr && Array.isArray(curr.ONDERDELEN)
            ? curr.ONDERDELEN.find(function (o) { return o.slug === slug; })
            : null;
          onderdeelSummaries.push({
            slug,
            label: slugObj ? (slugObj.shortTitle || slugObj.title) : slug,
            passed: modPassed,
            total: modLessons.length || 5,
            examPassed: modExamPassed,
          });
        }
      }

      const avgScore = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;
      sumPassed += passed;
      if (scoreCount > 0) {
        sumAvgScore += avgScore;
        studentsWithScore += 1;
      }
      totalExamsPassed += examsPassed;
      totalExamsPossible += examsTotal;

      return {
        uid: student && student.uid ? student.uid : '',
        studentName: rec ? rec.studentName : 'Onbekende student',
        sourceFile: rec ? rec.sourceFile : '',
        exportedAt: rec ? rec.exportedAt : '',
        completed,
        passed,
        total: scopedLessons.length,
        avgScore,
        hasScore: scoreCount > 0,
        examsPassed,
        examsTotal,
        weekStatuses,
        onderdeelSummaries,
      };
    });

    const bottleneckCandidates = [];
    for (let bi = 0; bi < scopedLessons.length; bi += 1) {
      const lStat = lessonStatsById[scopedLessons[bi].id];
      const topPts = Object.keys(lStat.pointsMap)
        .map(function (k) { return lStat.pointsMap[k]; })
        .sort(function (a, b) { return b.count - a.count; })
        .slice(0, 3);
      if (lStat.retryCount > 0 || topPts.length > 0) {
        const retryRate = lStat.attemptedCount > 0
          ? Math.round((lStat.retryCount / lStat.attemptedCount) * 100)
          : 0;
        bottleneckCandidates.push({
          lessonId: lStat.lesson.id,
          title: lStat.lesson.title,
          level: lStat.lesson.level,
          onderdeel: lStat.lesson.onderdeel,
          onderdeelLabel: lStat.lesson.onderdeelLabel,
          week: lStat.lesson.week,
          isExam: Boolean(lStat.lesson.isExam),
          attemptedCount: lStat.attemptedCount,
          passedCount: lStat.passedCount,
          retryCount: lStat.retryCount,
          retryRate,
          avgScore: lStat.scoreCount > 0 ? Math.round(lStat.scoreSum / lStat.scoreCount) : 0,
          totalErrors: lStat.totalErrors,
          attentionPoints: topPts,
        });
      }
    }
    bottleneckCandidates.sort(function (a, b) {
      if (b.retryCount !== a.retryCount) {
        return b.retryCount - a.retryCount;
      }
      if (b.retryRate !== a.retryRate) {
        return b.retryRate - a.retryRate;
      }
      if (b.totalErrors !== a.totalErrors) {
        return b.totalErrors - a.totalErrors;
      }
      return a.level !== b.level ? a.level - b.level : a.week - b.week;
    });

    const bottlenecks = bottleneckCandidates.slice(0, 5);
    const recurringAttentionPoints = Object.keys(globalPointsMap)
      .map(function (k) { return globalPointsMap[k]; })
      .sort(function (a, b) { return b.count - a.count; })
      .slice(0, 5);

    const studentCount = rows.length;
    const avgPassedLessons = studentCount > 0 ? Math.round((sumPassed / studentCount) * 10) / 10 : 0;
    const avgScore = studentsWithScore > 0 ? Math.round(sumAvgScore / studentsWithScore) : 0;

    return {
      filter: {
        level: lvlNum !== null ? String(lvlNum) : 'alle',
        onderdeel,
      },
      scopeLabel,
      isFiveWeekScope,
      isLevelAllOnderdelen,
      scopedLessons,
      kpis: {
        studentCount,
        totalScopedLessons: scopedLessons.length,
        avgPassedLessons,
        avgScore,
        hasScores: studentsWithScore > 0,
        totalExamsPassed,
        totalExamsPossible,
      },
      bottlenecks,
      recurringAttentionPoints,
      rows,
    };
  }

  function sanitizeCsvCell(value) {
    const raw = safeString(value);
    let str = '';
    for (let i = 0; i < raw.length; i += 1) {
      const code = raw.charCodeAt(i);
      const isUnsafeCtrl =
        code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127;
      if (!isUnsafeCtrl) {
        str += raw.charAt(i);
      }
    }
    if (/^[\t\r\n ]*[=+\-@]|^[\t\r\n]/.test(str)) {
      str = "'" + str;
    }
    if (/[;"\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function formatWeekCellForCsv(ws) {
    if (!ws) {
      return 'Open';
    }
    if (ws.state === 'passed') {
      return 'Behaald (' + ws.score + '%)';
    }
    if (ws.state === 'retry') {
      return 'Herkansen (' + ws.score + '%)';
    }
    if (ws.state === 'partial') {
      return 'Bezig (' + ws.completedMissions + '/' + ws.totalMissions + ')';
    }
    return 'Open';
  }

  function buildClassOverviewCsv(students, filter, curriculum) {
    const curr = getCurriculum(curriculum);
    const overview = computeClassOverview(students, filter, curr);
    const headers = [
      'Student',
      'Bestand',
      'Exportdatum',
      'Selectie',
      'Voltooid',
      'Totaal lessen',
      'Behaald (>=80%)',
      'Gem. score (%)',
      'Praktijkproeven behaald',
      'Totaal praktijkproeven',
    ];

    if (overview.isFiveWeekScope) {
      headers.push('Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5 (Praktijkproef)');
    } else if (overview.isLevelAllOnderdelen) {
      for (let s = 0; s < CANONICAL_SLUGS.length; s += 1) {
        const slug = CANONICAL_SLUGS[s];
        const ond = curr && Array.isArray(curr.ONDERDELEN)
          ? curr.ONDERDELEN.find(function (o) { return o.slug === slug; })
          : null;
        headers.push(ond ? (ond.shortTitle || ond.title) : slug);
      }
    }

    const lines = [headers.map(sanitizeCsvCell).join(';')];

    for (let i = 0; i < overview.rows.length; i += 1) {
      const row = overview.rows[i];
      const exportDateText = row.exportedAt ? row.exportedAt.slice(0, 10) : '';
      const cells = [
        row.studentName,
        row.sourceFile,
        exportDateText,
        overview.scopeLabel,
        String(row.completed),
        String(row.total),
        String(row.passed),
        row.hasScore ? String(row.avgScore) : '',
        String(row.examsPassed),
        String(row.examsTotal),
      ];

      if (overview.isFiveWeekScope) {
        for (let w = 0; w < 5; w += 1) {
          cells.push(formatWeekCellForCsv(row.weekStatuses[w]));
        }
      } else if (overview.isLevelAllOnderdelen) {
        for (let s = 0; s < row.onderdeelSummaries.length; s += 1) {
          const sm = row.onderdeelSummaries[s];
          cells.push(sm.passed + '/' + sm.total + (sm.examPassed ? ' (Proef ok)' : ''));
        }
      }

      lines.push(cells.map(sanitizeCsvCell).join(';'));
    }

    return '\uFEFF' + lines.join('\r\n');
  }

  function buildDemoClassBackups() {
    return [
      {
        fileName: 'demo-samira-el-amrani.json',
        payload: {
          version: 1,
          exportedAt: '2026-12-22T09:15:00.000Z',
          studentName: 'Samira El Amrani (Voorbeeld)',
          results: {
            'n1-basis-w1': { score: 95, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w2': { score: 90, passed: true, errors: 2, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w3': { score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w4': { score: 85, passed: true, errors: 3, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w5': { score: 90, passed: true, errors: 2, completedMissions: 3, totalMissions: 3, independentMode: true },
            'n2-word-w1': { score: 95, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 },
            'n2-word-w2': { score: 85, passed: true, errors: 3, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w1': { score: 90, passed: true, errors: 2, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w2': {
              score: 70,
              passed: false,
              errors: 6,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Zet een vaste celverwijzing vast met dollartekens ($B$1) voordat je formules doorvoert.',
                'Gebruik een echte formule met celverwijzingen in plaats van een los getal.',
              ],
            },
            'n2-outlook-w1': {
              score: 75,
              passed: false,
              errors: 5,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Plaats externe groepsontvangers in BCC om een AVG-datalek te voorkomen.',
              ],
            },
          },
          reflections: {
            'n1-basis-w5': { items: { '0': { status: 'mastered' } } },
          },
        },
      },
      {
        fileName: 'demo-jayden-van-dijk.json',
        payload: {
          version: 1,
          exportedAt: '2026-12-22T09:18:00.000Z',
          studentName: 'Jayden van Dijk (Voorbeeld)',
          results: {
            'n1-basis-w1': { score: 85, passed: true, errors: 3, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w2': {
              score: 65,
              passed: false,
              errors: 7,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Controleer het afzenderdomein via Headers inspecteren voordat je een bijlage opent.',
                'Plaats externe groepsontvangers in BCC om een AVG-datalek te voorkomen.',
              ],
            },
            'n1-basis-w3': { score: 80, passed: true, errors: 4, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w4': { score: 67, passed: false, errors: 1, completedMissions: 2, totalMissions: 3 },
            'n2-word-w1': { score: 85, passed: true, errors: 3, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w1': { score: 80, passed: true, errors: 4, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w2': {
              score: 65,
              passed: false,
              errors: 7,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Zet een vaste celverwijzing vast met dollartekens ($B$1) voordat je formules doorvoert.',
              ],
            },
          },
          reflections: {},
        },
      },
      {
        fileName: 'demo-noor-yilmaz.json',
        payload: {
          version: 1,
          exportedAt: '2026-12-22T09:20:00.000Z',
          studentName: 'Noor Yilmaz (Voorbeeld)',
          results: {
            'n1-basis-w1': { score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w2': {
              score: 70,
              passed: false,
              errors: 6,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Controleer het afzenderdomein via Headers inspecteren voordat je een bijlage opent.',
              ],
            },
            'n1-basis-w3': { score: 90, passed: true, errors: 2, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w4': { score: 95, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 },
            'n1-basis-w5': { score: 85, passed: true, errors: 3, completedMissions: 3, totalMissions: 3, independentMode: true },
            'n2-word-w1': { score: 90, passed: true, errors: 2, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w1': { score: 95, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 },
            'n2-excel-w2': {
              score: 75,
              passed: false,
              errors: 5,
              completedMissions: 3,
              totalMissions: 3,
              attentionPoints: [
                'Zet een vaste celverwijzing vast met dollartekens ($B$1) voordat je formules doorvoert.',
              ],
            },
          },
          reflections: {
            'n1-basis-w5': { items: { '0': { status: 'mastered' } } },
          },
        },
      },
    ];
  }

  function initDocentClassOverview(doc, curr) {
    const section = doc ? doc.getElementById('klasoverzicht') : null;
    if (!section || !curr) {
      return null;
    }

    const dropzone = section.querySelector('[data-role="class-dropzone"]');
    const uploadBtn = section.querySelector('[data-action="class-upload-trigger"]');
    const loadDemoBtn = section.querySelector('[data-action="class-load-demo"]');
    const fileInput = doc.getElementById('class-backup-input');
    const statusEl = section.querySelector('[data-role="class-import-status"]');
    const levelSelect = doc.getElementById('class-filter-level');
    const onderdeelSelect = doc.getElementById('class-filter-onderdeel');
    const exportCsvBtn = section.querySelector('[data-action="class-export-csv"]');
    const clearAllBtn = section.querySelector('[data-action="class-clear-all"]');
    const kpiGrid = section.querySelector('[data-panel="class-kpis"]');
    const kpiStudents = section.querySelector('[data-class-kpi="students"]');
    const kpiAvgPassed = section.querySelector('[data-class-kpi="avg-passed"]');
    const kpiAvgScore = section.querySelector('[data-class-kpi="avg-score"]');
    const kpiExams = section.querySelector('[data-class-kpi="exams"]');
    const bottlenecksPanel = section.querySelector('[data-panel="class-bottlenecks"]');
    const tableWrap = section.querySelector('[data-panel="class-table-wrap"]');

    // Strictly in-memory store (ZERO SafeStorage / localStorage writes!)
    const students = [];
    let nextUid = 1;

    if (onderdeelSelect && Array.isArray(curr.ONDERDELEN)) {
      const opts = ['<option value="alle">Alle onderdelen</option>'];
      for (let i = 0; i < curr.ONDERDELEN.length; i += 1) {
        const ond = curr.ONDERDELEN[i];
        opts.push('<option value="' + escapeAttr(ond.slug) + '">' + escapeHtml(ond.title) + '</option>');
      }
      onderdeelSelect.innerHTML = opts.join('');
    }

    function setImportStatus(message, isError) {
      if (!statusEl) {
        return;
      }
      statusEl.textContent = message;
      statusEl.classList.toggle('class-import-status--error', Boolean(isError));
      statusEl.hidden = !message;
    }

    function getCurrentFilter() {
      return {
        level: levelSelect ? levelSelect.value : 'alle',
        onderdeel: onderdeelSelect ? onderdeelSelect.value : 'alle',
      };
    }

    function renderWeekBadge(ws) {
      if (!ws) {
        return '<span class="class-week-pill class-week-pill--open">Open</span>';
      }
      if (ws.state === 'passed') {
        return '<span class="class-week-pill class-week-pill--passed">Behaald ' + ws.score + '%</span>';
      }
      if (ws.state === 'retry') {
        return '<span class="class-week-pill class-week-pill--retry">Herkans ' + ws.score + '%</span>';
      }
      if (ws.state === 'partial') {
        return '<span class="class-week-pill class-week-pill--partial">Bezig ' + ws.completedMissions + '/' + ws.totalMissions + '</span>';
      }
      return '<span class="class-week-pill class-week-pill--open">Open</span>';
    }

    function renderBottlenecks(overview) {
      if (!bottlenecksPanel) {
        return;
      }
      if (!overview || overview.rows.length === 0) {
        bottlenecksPanel.hidden = true;
        bottlenecksPanel.classList.remove('class-bottlenecks--ok');
        bottlenecksPanel.innerHTML = '';
        return;
      }
      const bList = Array.isArray(overview.bottlenecks) ? overview.bottlenecks : [];
      const rPoints = Array.isArray(overview.recurringAttentionPoints) ? overview.recurringAttentionPoints : [];
      bottlenecksPanel.hidden = false;

      if (bList.length === 0 && rPoints.length === 0) {
        bottlenecksPanel.classList.add('class-bottlenecks--ok');
        bottlenecksPanel.innerHTML =
          '<p class="class-bottlenecks__ok">Geen klassikale knelpunten gedetecteerd in ' +
          escapeHtml(overview.scopeLabel) +
          ' — alle afgeronde lessen zijn behaald (≥ 80%).</p>';
        return;
      }

      bottlenecksPanel.classList.remove('class-bottlenecks--ok');
      const lessonItemsHtml = bList.length > 0
        ? bList
            .slice(0, 3)
            .map(function (b) {
              const wkText = b.isExam ? 'Week 5 (Praktijkproef)' : 'Week ' + b.week;
              const rateBadge = b.retryCount > 0
                ? '<span class="badge badge--warning">' +
                  b.retryCount +
                  '/' +
                  b.attemptedCount +
                  ' herkansen (' +
                  b.retryRate +
                  '%)</span>'
                : '<span class="badge badge--info">Aandachtspunt</span>';
              return (
                '<li class="class-bottlenecks__item">' +
                '<div class="class-bottlenecks__item-top">' +
                '<strong>Niveau ' +
                b.level +
                ' · ' +
                escapeHtml(b.onderdeelLabel) +
                ' · ' +
                escapeHtml(wkText) +
                '</strong>' +
                rateBadge +
                '</div>' +
                '<span>' +
                escapeHtml(b.title) +
                (b.attemptedCount > 0 ? ' (gem. ' + b.avgScore + '%)' : '') +
                '</span>' +
                '</li>'
              );
            })
            .join('')
        : '<li class="class-bottlenecks__item">Geen lessen onder de 80%-grens in deze selectie.</li>';

      const pointItemsHtml = rPoints.length > 0
        ? rPoints
            .slice(0, 3)
            .map(function (pt) {
              const countLabel = pt.count + (pt.count === 1 ? ' student' : ' studenten');
              return (
                '<li class="class-bottlenecks__item">' +
                '<div class="class-bottlenecks__item-top">' +
                '<strong>Niveau ' +
                pt.level +
                ' · ' +
                escapeHtml(pt.onderdeelLabel) +
                ' (Week ' +
                pt.week +
                ')</strong>' +
                '<span class="badge badge--red">' +
                escapeHtml(countLabel) +
                '</span>' +
                '</div>' +
                '<span>' +
                escapeHtml(pt.point) +
                '</span>' +
                '</li>'
              );
            })
            .join('')
        : '<li class="class-bottlenecks__item">Geen terugkerende foutmeldingen in de ingelezen back-ups.</li>';

      bottlenecksPanel.innerHTML =
        '<div class="class-bottlenecks__head">' +
        '<div>' +
        '<h3 class="class-bottlenecks__title">Knelpuntendiagnose voor Fase 2 (15 min Korte Uitleg)</h3>' +
        '<p class="class-bottlenecks__sub">Lessen met de hoogste herkansingsgraad (&lt; 80%) en terugkerende aandachtspunten binnen ' +
        escapeHtml(overview.scopeLabel) +
        '.</p>' +
        '</div>' +
        '</div>' +
        '<div class="class-bottlenecks__grid">' +
        '<div class="class-bottlenecks__col">' +
        '<h4 class="class-bottlenecks__col-title">Lessen met meeste herkansingen (&lt; 80%)</h4>' +
        '<ul class="class-bottlenecks__list">' +
        lessonItemsHtml +
        '</ul>' +
        '</div>' +
        '<div class="class-bottlenecks__col">' +
        '<h4 class="class-bottlenecks__col-title">Terugkerende aandachtspunten</h4>' +
        '<ul class="class-bottlenecks__list">' +
        pointItemsHtml +
        '</ul>' +
        '</div>' +
        '</div>';
    }

    function renderOverview() {
      const filter = getCurrentFilter();
      const overview = computeClassOverview(students, filter, curr);
      const hasStudents = overview.rows.length > 0;

      if (exportCsvBtn) {
        exportCsvBtn.disabled = !hasStudents;
      }
      if (clearAllBtn) {
        clearAllBtn.disabled = !hasStudents;
      }
      if (kpiGrid) {
        kpiGrid.hidden = !hasStudents;
      }
      if (hasStudents) {
        if (kpiStudents) {
          kpiStudents.textContent = String(overview.kpis.studentCount);
        }
        if (kpiAvgPassed) {
          kpiAvgPassed.textContent = overview.kpis.avgPassedLessons + ' / ' + overview.kpis.totalScopedLessons;
        }
        if (kpiAvgScore) {
          kpiAvgScore.textContent = overview.kpis.hasScores ? overview.kpis.avgScore + '%' : '—';
        }
        if (kpiExams) {
          kpiExams.textContent = overview.kpis.totalExamsPassed + ' / ' + overview.kpis.totalExamsPossible;
        }
      }

      renderBottlenecks(overview);

      if (!tableWrap) {
        return;
      }
      if (!hasStudents) {
        tableWrap.innerHTML =
          '<div class="empty-state-card class-empty-state">' +
          '<p><strong>Nog geen student-back-ups ingelezen.</strong></p>' +
          '<p>Vraag studenten om op het Keuzeportaal op <em>Backup opslaan</em> te klikken en kies hierboven de gedownloade <code>.json</code>-bestanden om direct de klasmatrix te zien — of klik op <em>Laad voorbeeldklas (3 demo-studenten)</em> om de knelpuntendiagnose en CSV-export direct te testen.</p>' +
          '</div>';
        return;
      }

      const nameCounts = Object.create(null);
      for (let n = 0; n < overview.rows.length; n += 1) {
        const key = overview.rows[n].studentName.toLowerCase();
        nameCounts[key] = (nameCounts[key] || 0) + 1;
      }

      const weekHeadCols = overview.isFiveWeekScope
        ? '<th scope="col">W1</th><th scope="col">W2</th><th scope="col">W3</th><th scope="col">W4</th><th scope="col">W5 (Proef)</th>'
        : '<th scope="col">Praktijkproeven</th>';

      const rowsHtml = overview.rows
        .map(function (row) {
          const dupNote = nameCounts[row.studentName.toLowerCase()] > 1 ? ' · kopie/bestand' : '';
          const weekCols = overview.isFiveWeekScope
            ? row.weekStatuses.map(function (ws) { return '<td>' + renderWeekBadge(ws) + '</td>'; }).join('')
            : '<td><strong>' + row.examsPassed + ' / ' + row.examsTotal + '</strong></td>';

          return (
            '<tr data-student-uid="' + escapeAttr(row.uid) + '">' +
            '<td>' +
            '<strong class="class-student-name">' + escapeHtml(row.studentName) + '</strong>' +
            '<span class="class-student-file">' + escapeHtml(row.sourceFile + dupNote) + '</span>' +
            '</td>' +
            '<td>' + row.completed + ' / ' + row.total + '</td>' +
            '<td><strong>' + row.passed + ' / ' + row.total + '</strong></td>' +
            '<td>' + (row.hasScore ? row.avgScore + '%' : '—') + '</td>' +
            weekCols +
            '<td>' +
            '<button type="button" class="btn btn--sm btn--ghost-danger class-remove-btn" data-class-remove="' + escapeAttr(row.uid) + '" aria-label="Verwijder ' + escapeAttr(row.studentName) + ' uit klasoverzicht">Verwijder</button>' +
            '</td>' +
            '</tr>'
          );
        })
        .join('');

      tableWrap.innerHTML =
        '<div class="table-scroll">' +
        '<table class="data-table class-matrix-table">' +
        '<thead><tr>' +
        '<th scope="col">Student</th>' +
        '<th scope="col">Voltooid</th>' +
        '<th scope="col">Behaald (≥ 80%)</th>' +
        '<th scope="col">Gem. score</th>' +
        weekHeadCols +
        '<th scope="col">Actie</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        '</div>';
    }

    function addParsedRecord(parsedRecord) {
      if (!parsedRecord) {
        return false;
      }
      const fp = (parsedRecord.sourceFile + '|' + parsedRecord.exportedAt + '|' + parsedRecord.studentName).toLowerCase();
      const isDup = students.some(function (s) { return s.fingerprint === fp; });
      if (isDup) {
        return false;
      }
      students.push({
        uid: 'stu-' + nextUid,
        fingerprint: fp,
        record: parsedRecord,
      });
      nextUid += 1;
      return true;
    }

    function loadDemoClass() {
      const demos = buildDemoClassBackups();
      let addedCount = 0;
      for (let i = 0; i < demos.length; i += 1) {
        const parsed = parseStudentBackupForClass(demos[i].payload, demos[i].fileName, curr);
        if (parsed.ok && parsed.record && addParsedRecord(parsed.record)) {
          addedCount += 1;
        }
      }
      renderOverview();
      if (addedCount > 0) {
        setImportStatus(
          'Voorbeeldklas geladen (' +
          addedCount +
          ' demo-studenten in het werkgeheugen; lokale opslag ongewijzigd).',
          false
        );
      } else {
        setImportStatus('Voorbeeldklas is al ingelezen (3 demo-studenten actief in het werkgeheugen).', false);
      }
    }

    function processFiles(fileList) {
      const files = fileList ? Array.from(fileList) : [];
      if (files.length === 0) {
        return;
      }
      const FileReaderCtor = global && typeof global.FileReader === 'function' ? global.FileReader : null;
      if (!FileReaderCtor) {
        setImportStatus('Bestanden lokaal inlezen wordt niet ondersteund door deze browser.', true);
        return;
      }

      let pending = files.length;
      let addedCount = 0;
      let duplicateCount = 0;
      const errors = [];

      function finishOne() {
        pending -= 1;
        if (pending > 0) {
          return;
        }
        renderOverview();
        const parts = [];
        if (addedCount > 0) {
          parts.push(addedCount + (addedCount === 1 ? ' student-back-up ingelezen.' : ' student-back-ups ingelezen.'));
        }
        if (duplicateCount > 0) {
          parts.push(duplicateCount + (duplicateCount === 1 ? ' dubbel bestand overgeslagen.' : ' dubbele bestanden overgeslagen.'));
        }
        if (errors.length > 0) {
          parts.push('Overgeslagen wegens fout (' + errors.length + '): ' + errors.join(' | '));
        }
        setImportStatus(parts.join(' '), errors.length > 0 && addedCount === 0);
      }

      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const fName = safeString(file && file.name).trim() || ('bestand-' + (i + 1) + '.json');
        if (file.size > MAX_CLASS_BACKUP_BYTES) {
          errors.push(fName + ': groter dan 512 KB');
          finishOne();
          continue;
        }
        const reader = new FileReaderCtor();
        reader.onload = function () {
          const text = typeof reader.result === 'string' ? reader.result : '';
          const parsed = parseStudentBackupForClass(text, fName, curr);
          if (!parsed.ok || !parsed.record) {
            errors.push(fName + ': ' + (parsed.error || 'ongeldig bestand'));
          } else if (addParsedRecord(parsed.record)) {
            addedCount += 1;
          } else {
            duplicateCount += 1;
          }
          finishOne();
        };
        reader.onerror = function () {
          errors.push(fName + ': kon bestand niet lezen');
          finishOne();
        };
        reader.readAsText(file, 'UTF-8');
      }
    }

    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', function () {
        fileInput.value = '';
        fileInput.click();
      });
      fileInput.addEventListener('change', function () {
        processFiles(fileInput.files);
        fileInput.value = '';
      });
    }

    if (loadDemoBtn) {
      loadDemoBtn.addEventListener('click', function () {
        loadDemoClass();
      });
    }

    if (dropzone) {
      dropzone.addEventListener('dragenter', function (event) {
        event.preventDefault();
        dropzone.classList.add('class-dropzone--active');
      });
      dropzone.addEventListener('dragover', function (event) {
        event.preventDefault();
        dropzone.classList.add('class-dropzone--active');
      });
      dropzone.addEventListener('dragleave', function (event) {
        if (event && event.relatedTarget && typeof dropzone.contains === 'function' && dropzone.contains(event.relatedTarget)) {
          return;
        }
        dropzone.classList.remove('class-dropzone--active');
      });
      dropzone.addEventListener('drop', function (event) {
        event.preventDefault();
        dropzone.classList.remove('class-dropzone--active');
        if (event && event.dataTransfer && event.dataTransfer.files) {
          processFiles(event.dataTransfer.files);
        }
      });
    }

    if (levelSelect) {
      levelSelect.addEventListener('change', function () {
        if (onderdeelSelect) {
          if (levelSelect.value === '1' && onderdeelSelect.value !== 'alle' && onderdeelSelect.value !== 'basis') {
            onderdeelSelect.value = 'alle';
          } else if (
            (levelSelect.value === '2' || levelSelect.value === '3' || levelSelect.value === '4') &&
            onderdeelSelect.value === 'basis'
          ) {
            onderdeelSelect.value = 'alle';
          }
        }
        renderOverview();
      });
    }

    if (onderdeelSelect) {
      onderdeelSelect.addEventListener('change', renderOverview);
    }

    if (tableWrap) {
      tableWrap.addEventListener('click', function (event) {
        const target = event && event.target && typeof event.target.closest === 'function'
          ? event.target
          : null;
        if (!target) {
          return;
        }
        const rmBtn = target.closest('[data-class-remove]');
        if (!rmBtn) {
          return;
        }
        const uid = rmBtn.getAttribute('data-class-remove');
        const idx = students.findIndex(function (s) { return s.uid === uid; });
        if (idx !== -1) {
          const removedName = students[idx].record.studentName;
          students.splice(idx, 1);
          renderOverview();
          setImportStatus(removedName + ' verwijderd uit het tijdelijke klasoverzicht.', false);
        }
      });
    }

    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', function () {
        students.length = 0;
        renderOverview();
        setImportStatus('Tijdelijk klasoverzicht gewist.', false);
      });
    }

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', function () {
        if (students.length === 0) {
          return;
        }
        try {
          const csvText = buildClassOverviewCsv(students, getCurrentFilter(), curr);
          const dateSlug = new Date().toISOString().slice(0, 10);
          const fileName = 'klasoverzicht-office365-' + dateSlug + '.csv';
          const BlobCtor = global && typeof global.Blob === 'function' ? global.Blob : null;
          if (BlobCtor && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            const blob = new BlobCtor([csvText], { type: 'text/csv;charset=utf-8' });
            const objUrl = URL.createObjectURL(blob);
            const dlLink = doc.createElement('a');
            dlLink.href = objUrl;
            dlLink.download = fileName;
            dlLink.style.display = 'none';
            doc.body.appendChild(dlLink);
            dlLink.click();
            if (dlLink.parentNode) {
              dlLink.parentNode.removeChild(dlLink);
            }
            if (typeof URL.revokeObjectURL === 'function') {
              if (typeof setTimeout === 'function') {
                setTimeout(function () {
                  try {
                    URL.revokeObjectURL(objUrl);
                  } catch (_revErr) {}
                }, 1000);
              } else {
                URL.revokeObjectURL(objUrl);
              }
            }
            setImportStatus('CSV-overzicht voor Excel gedownload als ' + fileName + '.', false);
          } else {
            setImportStatus('Downloaden wordt niet ondersteund door deze browser.', true);
          }
        } catch (_err) {
          setImportStatus('Kon het CSV-overzicht niet aanmaken.', true);
        }
      });
    }

    renderOverview();
    return { renderOverview, getStudentCount: function () { return students.length; } };
  }

  function formatDutchDate(dateInput) {
    let dateObj = null;
    if (dateInput instanceof Date) {
      dateObj = dateInput;
    } else if (
      dateInput === undefined ||
      dateInput === null ||
      dateInput === '' ||
      typeof dateInput === 'symbol' ||
      typeof dateInput === 'boolean'
    ) {
      dateObj = new Date();
    } else {
      try {
        dateObj = new Date(dateInput);
      } catch (_err) {
        dateObj = new Date();
      }
    }
    try {
      if (!dateObj || Number.isNaN(dateObj.getTime())) {
        dateObj = new Date();
      }
    } catch (_err) {
      dateObj = new Date();
    }
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        return new Intl.DateTimeFormat('nl-NL', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(dateObj);
      }
    } catch (_err) {}
    return (
      dateObj.getDate() +
      ' ' +
      DUTCH_MONTHS[dateObj.getMonth()] +
      ' ' +
      dateObj.getFullYear()
    );
  }

  function computeOverallStats(storageOverride, curriculumOverride) {
    const storage = getStorage(storageOverride);
    const curr = getCurriculum(curriculumOverride);

    const levels = [];
    let completedLessons = 0;
    let passedLessons = 0;
    let totalLessons = 0;

    for (let lvl = 1; lvl <= 4; lvl += 1) {
      const expectedTotal = lvl === 1 ? 5 : 40;
      const lStats =
        storage && typeof storage.getLevelStats === 'function'
          ? storage.getLevelStats(lvl)
          : { completed: 0, passed: 0, total: expectedTotal };
      const total = lStats.total || expectedTotal;
      completedLessons += lStats.completed || 0;
      passedLessons += lStats.passed || 0;
      totalLessons += total;
      levels.push({
        level: lvl,
        completed: lStats.completed || 0,
        passed: lStats.passed || 0,
        total,
      });
    }

    const modules = [];
    let certificatesReady = 0;
    const modSource = curr && Array.isArray(curr.MODULES) ? curr.MODULES : [];
    for (let i = 0; i < modSource.length; i += 1) {
      const mod = modSource[i];
      const mStats =
        storage && typeof storage.getModuleStats === 'function'
          ? storage.getModuleStats(mod.level, mod.onderdeel)
          : { completed: 0, passed: 0, total: 5, avgScore: 0, certificateReady: false };
      if (mStats.certificateReady) {
        certificatesReady += 1;
      }
      modules.push({
        id: mod.id,
        level: mod.level,
        onderdeel: mod.onderdeel,
        completed: mStats.completed || 0,
        passed: mStats.passed || 0,
        total: mStats.total || 5,
        avgScore: mStats.avgScore || 0,
        certificateReady: Boolean(mStats.certificateReady),
      });
    }

    const completionPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      totalLevels: 4,
      totalModules: modSource.length || 25,
      totalLessons: totalLessons || 125,
      completedLessons,
      passedLessons,
      certificatesReady,
      completionPercent,
      levels,
      modules,
    };
  }

  function getResumeLesson(storage, curriculum) {
    const curr = curriculum || getCurriculum();
    if (!curr || !storage || typeof storage.getAllResults !== 'function') {
      return null;
    }
    const allResults = storage.getAllResults();
    if (!allResults || typeof allResults !== 'object') {
      return null;
    }
    const keys = Object.keys(allResults);
    let bestLesson = null;
    let bestResult = null;
    let bestTs = -1;

    for (let i = 0; i < keys.length; i += 1) {
      const lessonId = keys[i];
      const lesson = typeof curr.getLesson === 'function' ? curr.getLesson(lessonId) : null;
      if (!lesson) {
        continue;
      }
      const res = allResults[lessonId];
      if (!res || typeof res !== 'object') {
        continue;
      }
      const parsedTs = res.timestamp ? Date.parse(res.timestamp) : NaN;
      const ts = Number.isFinite(parsedTs) ? parsedTs : i;
      if (!bestLesson || ts >= bestTs) {
        bestLesson = lesson;
        bestResult = res;
        bestTs = ts;
      }
    }

    if (!bestLesson) {
      return null;
    }
    return { lesson: bestLesson, result: bestResult };
  }

  function isIncompletePartialResult(res) {
    if (!res || typeof res !== 'object' || res.passed === true) {
      return false;
    }
    const totalM =
      typeof res.totalMissions === 'number' && Number.isFinite(res.totalMissions)
        ? Math.max(0, Math.round(res.totalMissions))
        : 0;
    const doneM =
      typeof res.completedMissions === 'number' && Number.isFinite(res.completedMissions)
        ? Math.max(0, Math.round(res.completedMissions))
        : 0;
    return totalM > 0 && doneM < totalM;
  }

  function getMostRecentActiveDraft(storage, curr, allResultsArg) {
    if (!curr || !storage || typeof storage.getLessonDraft !== 'function') {
      return null;
    }
    const lessons = Array.isArray(curr.LESSONS) ? curr.LESSONS : [];
    const resultsMap = allResultsArg && typeof allResultsArg === 'object' ? allResultsArg : {};
    let bestLesson = null;
    let bestDraft = null;
    let bestTs = -Infinity;

    for (let i = 0; i < lessons.length; i += 1) {
      const lesson = lessons[i];
      if (!lesson || !lesson.id) {
        continue;
      }
      const existingRes = Object.prototype.hasOwnProperty.call(resultsMap, lesson.id)
        ? resultsMap[lesson.id]
        : null;
      if (existingRes && existingRes.passed === true) {
        continue;
      }
      const draft = storage.getLessonDraft(lesson.id);
      if (!draft || typeof draft !== 'object') {
        continue;
      }
      const parsedTs = draft.savedAt ? Date.parse(draft.savedAt) : NaN;
      const ts = Number.isFinite(parsedTs) ? parsedTs : i;
      if (!bestLesson || ts >= bestTs) {
        bestLesson = lesson;
        bestDraft = draft;
        bestTs = ts;
      }
    }

    if (!bestLesson) {
      return null;
    }
    return {
      lesson: bestLesson,
      draft: bestDraft,
      ts: bestTs,
    };
  }

  function resolveModuleSmartCta(lessons, storage, allResultsArg) {
    const list = Array.isArray(lessons) ? lessons : [];
    if (list.length === 0) {
      return null;
    }
    const resultsMap =
      allResultsArg && typeof allResultsArg === 'object'
        ? allResultsArg
        : (storage && typeof storage.getAllResults === 'function' ? storage.getAllResults() || {} : {});
    const canReadDraft = Boolean(storage && typeof storage.getLessonDraft === 'function');

    // 1. Active in-progress lesson (partial result or saved SafeStorage mid-lesson draft)
    for (let i = 0; i < list.length; i += 1) {
      const lesson = list[i];
      const res = Object.prototype.hasOwnProperty.call(resultsMap, lesson.id) ? resultsMap[lesson.id] : null;
      if (res && isIncompletePartialResult(res)) {
        return {
          lesson,
          kind: 'resume',
          label: 'Hervat Week ' + lesson.week + ' →',
          href: lesson.playerUrl || ('les.html?id=' + encodeURIComponent(lesson.id)),
        };
      }
      if (!res && canReadDraft && storage.getLessonDraft(lesson.id)) {
        return {
          lesson,
          kind: 'resume',
          label: 'Hervat Week ' + lesson.week + ' →',
          href: lesson.playerUrl || ('les.html?id=' + encodeURIComponent(lesson.id)),
        };
      }
    }

    // 2. All weeks passed -> module completed
    let allPassed = true;
    for (let p = 0; p < list.length; p += 1) {
      const pRes = Object.prototype.hasOwnProperty.call(resultsMap, list[p].id) ? resultsMap[list[p].id] : null;
      if (!pRes || pRes.passed !== true) {
        allPassed = false;
        break;
      }
    }
    if (allPassed) {
      const examLesson = list[list.length - 1];
      return {
        lesson: examLesson,
        kind: 'completed',
        label: 'Module behaald · Open Week ' + examLesson.week,
        href: examLesson.playerUrl || ('les.html?id=' + encodeURIComponent(examLesson.id)),
      };
    }

    // 3. Any <80% failed week needing retry
    for (let r = 0; r < list.length; r += 1) {
      const rLesson = list[r];
      const rRes = Object.prototype.hasOwnProperty.call(resultsMap, rLesson.id) ? resultsMap[rLesson.id] : null;
      if (rRes && rRes.passed !== true && !isIncompletePartialResult(rRes)) {
        return {
          lesson: rLesson,
          kind: 'retry',
          label: 'Herkans Week ' + rLesson.week + ' →',
          href: rLesson.playerUrl || ('les.html?id=' + encodeURIComponent(rLesson.id)),
        };
      }
    }

    // 4. First unstarted week (Week 1..4 vs Week 5 Praktijkproef)
    for (let o = 0; o < list.length; o += 1) {
      const oLesson = list[o];
      const oRes = Object.prototype.hasOwnProperty.call(resultsMap, oLesson.id) ? resultsMap[oLesson.id] : null;
      if (!oRes) {
        const isExamWeek = Boolean(oLesson.isExam) || oLesson.week === 5;
        return {
          lesson: oLesson,
          kind: isExamWeek ? 'exam' : 'start',
          label: isExamWeek
            ? 'Start Praktijkproef (Week ' + oLesson.week + ') →'
            : 'Start Week ' + oLesson.week + ' →',
          href: oLesson.playerUrl || ('les.html?id=' + encodeURIComponent(oLesson.id)),
        };
      }
    }

    const fallback = list[0];
    return {
      lesson: fallback,
      kind: 'start',
      label: 'Start Week ' + fallback.week + ' →',
      href: fallback.playerUrl || ('les.html?id=' + encodeURIComponent(fallback.id)),
    };
  }

  function getNextRecommendedLesson(storage, curriculum) {
    const curr = curriculum || getCurriculum();
    if (
      !curr ||
      !storage ||
      (typeof storage.getAllResults !== 'function' && typeof storage.getLessonDraft !== 'function')
    ) {
      return null;
    }
    const rawResults = typeof storage.getAllResults === 'function' ? storage.getAllResults() : {};
    if (rawResults !== null && typeof rawResults !== 'object') {
      return null;
    }
    const allResults = rawResults || {};
    const recent = typeof storage.getAllResults === 'function' ? getResumeLesson(storage, curr) : null;
    const activeDraft = getMostRecentActiveDraft(storage, curr, allResults);
    const retryLessons = [];
    const keys = Object.keys(allResults);
    for (let i = 0; i < keys.length; i += 1) {
      const lid = keys[i];
      const res = allResults[lid];
      const lesson = typeof curr.getLesson === 'function' ? curr.getLesson(lid) : null;
      if (!lesson || !res || typeof res !== 'object') {
        continue;
      }
      if (
        res.passed !== true &&
        !isIncompletePartialResult(res) &&
        typeof res.score === 'number' &&
        Number.isFinite(res.score) &&
        res.score < 80
      ) {
        retryLessons.push({ lesson, result: res });
      }
    }
    retryLessons.sort(function (a, b) {
      return (a.result.score || 0) - (b.result.score || 0);
    });

    if (activeDraft) {
      const recentTs =
        recent && recent.result && recent.result.timestamp
          ? Date.parse(recent.result.timestamp)
          : NaN;
      if (!recent || !recent.lesson || !Number.isFinite(recentTs) || activeDraft.ts >= recentTs) {
        return {
          mode: 'draft',
          lesson: activeDraft.lesson,
          draft: activeDraft.draft,
          previousLesson: activeDraft.lesson,
          previousResult: Object.prototype.hasOwnProperty.call(allResults, activeDraft.lesson.id)
            ? allResults[activeDraft.lesson.id]
            : null,
          retryLessons,
        };
      }
    }

    if (!recent || !recent.lesson) {
      return null;
    }

    if (recent.result && recent.result.passed === true) {
      const modLessons = typeof curr.getLessonsByModule === 'function'
        ? curr.getLessonsByModule(recent.lesson.level, recent.lesson.onderdeel)
        : [];
      for (let w = 0; w < modLessons.length; w += 1) {
        const cand = modLessons[w];
        if (cand.week > recent.lesson.week) {
          const candRes = Object.prototype.hasOwnProperty.call(allResults, cand.id) ? allResults[cand.id] : null;
          if (!candRes || candRes.passed !== true) {
            const candDraft =
              !candRes && typeof storage.getLessonDraft === 'function'
                ? storage.getLessonDraft(cand.id)
                : null;
            if (candDraft) {
              return {
                mode: 'draft',
                lesson: cand,
                draft: candDraft,
                previousLesson: recent.lesson,
                previousResult: recent.result,
                retryLessons,
              };
            }
            return {
              mode: 'next',
              lesson: cand,
              previousLesson: recent.lesson,
              previousResult: recent.result,
              retryLessons,
            };
          }
        }
      }
      const levelLessons = Array.isArray(curr.LESSONS)
        ? curr.LESSONS.filter(function (l) { return l.level === recent.lesson.level; })
        : [];
      for (let j = 0; j < levelLessons.length; j += 1) {
        const cand = levelLessons[j];
        const candRes = Object.prototype.hasOwnProperty.call(allResults, cand.id) ? allResults[cand.id] : null;
        if (!candRes || candRes.passed !== true) {
          const candDraft =
            !candRes && typeof storage.getLessonDraft === 'function'
              ? storage.getLessonDraft(cand.id)
              : null;
          if (candDraft) {
            return {
              mode: 'draft',
              lesson: cand,
              draft: candDraft,
              previousLesson: recent.lesson,
              previousResult: recent.result,
              retryLessons,
            };
          }
          return {
            mode: 'next',
            lesson: cand,
            previousLesson: recent.lesson,
            previousResult: recent.result,
            retryLessons,
          };
        }
      }
      if (activeDraft) {
        return {
          mode: 'draft',
          lesson: activeDraft.lesson,
          draft: activeDraft.draft,
          previousLesson: recent.lesson,
          previousResult: recent.result,
          retryLessons,
        };
      }
      return {
        mode: 'completed',
        lesson: recent.lesson,
        previousLesson: recent.lesson,
        previousResult: recent.result,
        retryLessons,
      };
    }

    return {
      mode: 'resume',
      lesson: recent.lesson,
      previousLesson: recent.lesson,
      previousResult: recent.result,
      retryLessons,
    };
  }

  function collectPortalAttentionPoints(storage, curriculum, maxItems) {
    const curr = curriculum || getCurriculum();
    const limit = typeof maxItems === 'number' && maxItems > 0 ? Math.round(maxItems) : 3;
    if (!curr || !storage || typeof storage.getAllResults !== 'function') {
      return [];
    }
    const allResults = storage.getAllResults();
    if (!allResults || typeof allResults !== 'object') {
      return [];
    }
    const entries = [];
    const keys = Object.keys(allResults);
    for (let i = 0; i < keys.length; i += 1) {
      const lessonId = keys[i];
      const res = allResults[lessonId];
      const lesson = typeof curr.getLesson === 'function' ? curr.getLesson(lessonId) : null;
      if (!lesson || !res || typeof res !== 'object' || !Array.isArray(res.attentionPoints) || res.attentionPoints.length === 0) {
        continue;
      }
      const parsedTs = res.timestamp ? Date.parse(res.timestamp) : NaN;
      entries.push({
        lesson,
        result: res,
        failed: res.passed !== true,
        ts: Number.isFinite(parsedTs) ? parsedTs : i,
      });
    }
    entries.sort(function (a, b) {
      if (a.failed !== b.failed) {
        return a.failed ? -1 : 1;
      }
      return b.ts - a.ts;
    });

    const collected = [];
    const seenPoints = new Set();
    for (let e = 0; e < entries.length && collected.length < limit; e += 1) {
      const item = entries[e];
      for (let p = 0; p < item.result.attentionPoints.length && collected.length < limit; p += 1) {
        const pt = safeString(item.result.attentionPoints[p]).trim();
        const key = pt.toLowerCase();
        if (!pt || seenPoints.has(key)) {
          continue;
        }
        seenPoints.add(key);
        collected.push({
          lessonId: item.lesson.id,
          lessonTitle: item.lesson.title,
          level: item.lesson.level,
          week: item.lesson.week,
          onderdeelLabel: item.lesson.onderdeelLabel,
          playerUrl: item.lesson.playerUrl || 'les.html?id=' + encodeURIComponent(item.lesson.id),
          score: typeof item.result.score === 'number' && Number.isFinite(item.result.score) ? item.result.score : 0,
          passed: item.result.passed === true,
          point: pt,
        });
      }
    }
    return collected;
  }

  function buildLessonSearchHaystack(lesson) {
    if (!lesson || typeof lesson !== 'object') {
      return '';
    }
    const parts = [
      safeString(lesson.id),
      safeString(lesson.title),
      safeString(lesson.subtitle),
      safeString(lesson.onderdeel),
      safeString(lesson.onderdeelLabel),
      'niveau ' + safeString(lesson.level),
      'week ' + safeString(lesson.week),
    ];
    if (Array.isArray(lesson.mosRefs)) {
      parts.push(lesson.mosRefs.join(' '));
    }
    if (Array.isArray(lesson.digCompRefs)) {
      parts.push(lesson.digCompRefs.join(' '));
    }
    if (Array.isArray(lesson.leerdoelen)) {
      parts.push(lesson.leerdoelen.join(' '));
    }
    return parts.join(' ').toLowerCase();
  }

  function matchesPortalSearch(lesson, query) {
    const clean = safeString(query).trim().toLowerCase();
    if (!clean) {
      return true;
    }
    const tokens = clean.split(/\s+/);
    const haystack = buildLessonSearchHaystack(lesson);
    for (let i = 0; i < tokens.length; i += 1) {
      if (haystack.indexOf(tokens[i]) === -1) {
        return false;
      }
    }
    return true;
  }

  function parseInitialLevel(searchStr, hashStr) {
    const search = safeString(searchStr);
    if (search) {
      try {
        const params = new URLSearchParams(search);
        const fromQuery = normalizeLevelNumber(params.get('level'));
        if (fromQuery !== null) {
          return fromQuery;
        }
      } catch (_err) {}
    }
    const hash = safeString(hashStr).trim().toLowerCase();
    const match = /^#?(?:niveau|level)-([1-4])$/.exec(hash);
    if (match) {
      return Number(match[1]);
    }
    return 1;
  }

  function hydrateStaticIcons(doc) {
    const icons = getIcons();
    if (!icons || !doc) {
      return;
    }
    const logoNodes = doc.querySelectorAll('[data-rocva-logo]');
    for (let i = 0; i < logoNodes.length; i += 1) {
      const el = logoNodes[i];
      const variant = el.getAttribute('data-rocva-logo') === 'dark' ? 'dark' : 'light';
      const compact = el.getAttribute('data-logo-compact') === 'true';
      el.innerHTML = icons.rocvaLogo({ variant, compact });
    }
    const heroNodes = doc.querySelectorAll('[data-rocva-hero]');
    if (typeof icons.rocvaHeroGraphic === 'function') {
      for (let h = 0; h < heroNodes.length; h += 1) {
        const el = heroNodes[h];
        const variant = el.getAttribute('data-rocva-hero') || 'portal';
        el.innerHTML = icons.rocvaHeroGraphic({ variant });
      }
    }
    const sealNodes = doc.querySelectorAll('[data-rocva-seal]');
    if (typeof icons.rocvaSeal === 'function') {
      for (let s = 0; s < sealNodes.length; s += 1) {
        const el = sealNodes[s];
        const label = el.getAttribute('data-rocva-seal') || 'PASPOORT';
        const size = Number(el.getAttribute('data-seal-size')) || 64;
        el.innerHTML = icons.rocvaSeal({ size, label });
      }
    }
    const uiNodes = doc.querySelectorAll('[data-ui-icon]');
    for (let j = 0; j < uiNodes.length; j += 1) {
      const el = uiNodes[j];
      const name = el.getAttribute('data-ui-icon');
      const size = Number(el.getAttribute('data-icon-size')) || 18;
      if (name) {
        el.innerHTML = icons.uiIcon(name, { size });
      }
    }
    if (typeof icons.appIcon === 'function') {
      const sandboxIconNodes = doc.querySelectorAll('[data-sandbox-icon]');
      for (let k = 0; k < sandboxIconNodes.length; k += 1) {
        const el = sandboxIconNodes[k];
        const appKey = el.getAttribute('data-sandbox-icon');
        if (appKey) {
          el.innerHTML = icons.appIcon(appKey, { size: 30 });
        }
      }
    }
  }

  function initSectorBar(doc, options) {
    if (!doc) {
      return null;
    }
    const bar = doc.querySelector('[data-sector-bar]');
    if (!bar) {
      return null;
    }
    const opts = options && typeof options === 'object' ? options : {};
    const storage = opts.storage || getStorage();
    const persist = opts.persist !== false;
    const sp = getSectorProfiles();
    const buttons = Array.from(bar.querySelectorAll('[data-sector-pick]'));
    const taglineEl = bar.querySelector('[data-role="sector-tagline"]');

    let activeSector = 'algemeen';
    if (typeof opts.initialSector === 'string' && opts.initialSector.trim()) {
      activeSector = normalizePortalSector(opts.initialSector);
    } else if (persist && sp && typeof sp.getActiveSector === 'function') {
      activeSector = sp.getActiveSector(storage);
    } else if (sp && typeof sp.parseSectorFromSearch === 'function') {
      const fromUrl = sp.parseSectorFromSearch();
      if (fromUrl) {
        activeSector = fromUrl;
      }
    }

    function syncSandboxLinks(sectorId) {
      const links = doc.querySelectorAll('[data-sandbox-app], [data-sandbox-bpv-app]');
      for (let i = 0; i < links.length; i += 1) {
        const a = links[i];
        let baseHref = a.getAttribute('data-base-href');
        if (!baseHref) {
          baseHref = a.getAttribute('href') || '';
          a.setAttribute('data-base-href', baseHref);
        }
        if (!baseHref) {
          continue;
        }
        if (sectorId === 'algemeen') {
          a.setAttribute('href', baseHref);
        } else if (sp && typeof sp.applySectorToUrl === 'function') {
          a.setAttribute('href', sp.applySectorToUrl(baseHref, sectorId));
        } else {
          const sep = baseHref.indexOf('?') >= 0 ? '&' : '?';
          a.setAttribute('href', baseHref + sep + 'sector=' + encodeURIComponent(sectorId));
        }
      }
    }

    function applySector(rawId, notify) {
      const next = normalizePortalSector(rawId);
      activeSector = next;
      if (persist && sp && typeof sp.saveActiveSector === 'function') {
        sp.saveActiveSector(storage, next);
      }
      for (let i = 0; i < buttons.length; i += 1) {
        const btn = buttons[i];
        const btnId = normalizePortalSector(btn.getAttribute('data-sector-pick'));
        btn.setAttribute('aria-pressed', btnId === next ? 'true' : 'false');
      }
      if (taglineEl) {
        const prof = sp && typeof sp.getSectorProfile === 'function' ? sp.getSectorProfile(next) : null;
        if (opts.embedMode && next === 'algemeen') {
          taglineEl.textContent = 'Standaard Westpoort-casussen — geen extra URL-parameter.';
        } else if (prof && prof.tagline) {
          taglineEl.textContent = prof.tagline;
        }
      }
      if (opts.syncSandboxLinks !== false) {
        syncSandboxLinks(next);
      }
      if (notify && typeof opts.onChange === 'function') {
        opts.onChange(next);
      }
      return next;
    }

    for (let i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener('click', function (ev) {
        const picked = ev.currentTarget.getAttribute('data-sector-pick');
        applySector(picked, true);
      });
    }

    applySector(activeSector, false);

    return {
      getSector: function () {
        return activeSector;
      },
      setSector: function (nextId) {
        return applySector(nextId, true);
      },
    };
  }

  function initInstapscan(doc, options) {
    if (!doc) {
      return null;
    }
    const rootEl = doc.querySelector('[data-role="instapscan-root"]');
    const api = getInstapscan();
    if (!rootEl || !api) {
      return null;
    }
    const opts = options && typeof options === 'object' ? options : {};
    const storage = opts.storage || getStorage();
    const curr = opts.curriculum || getCurriculum();
    const icons = getIcons();
    const badgeEl = doc.querySelector('[data-role="instapscan-badge"]');
    const summarySubEl = doc.querySelector('[data-role="instapscan-summary-sub"]');
    const printPanel = doc.querySelector('[data-panel="instapscan-print"]');
    const tasks = api.SCAN_TASKS;

    const saved = api.loadScanState(storage);
    let answers = saved && saved.answers && typeof saved.answers === 'object'
      ? JSON.parse(JSON.stringify(saved.answers))
      : {};
    let activeIdx = 0;
    let showReport = Boolean(saved && saved.completed === true);
    let checkedSet = {};
    let copyStatusMsg = '';

    function persistState(completedFlag) {
      api.saveScanState(storage, {
        version: 1,
        completed: Boolean(completedFlag),
        answers,
        timestamp: Date.now(),
      });
    }

    function updateSummaryHeader() {
      const rep = api.computeScanReport(answers, curr);
      if (badgeEl) {
        if (showReport || rep.completedCount === tasks.length) {
          badgeEl.textContent = 'Advies Niveau ' + rep.overallLevel + ' · ' + rep.totalScore + '/' + rep.maxScore;
        } else if (rep.completedCount > 0) {
          badgeEl.textContent = rep.completedCount + '/' + tasks.length + ' taken bezig';
        } else {
          badgeEl.textContent = 'Start scan · 8 taken';
        }
      }
      if (summarySubEl) {
        summarySubEl.textContent =
          showReport || rep.completedCount === tasks.length
            ? 'Afgerond (' + rep.percentage + '%) — ' + rep.overallLabel + ' · Klik om je startadvies & keuzedeeloverzicht te bekijken.'
            : '8 korte praktijktaken (±2 min) → persoonlijk startadvies N1–N4 + Keuzedelen Digitale Vaardigheden Basis & Gevorderd';
      }
    }

    function getStepValue(taskId, stepKey) {
      const entry = answers[taskId];
      if (!entry || typeof entry !== 'object') {
        return stepKey === 'step2' && api.getTaskById(taskId) && api.getTaskById(taskId).step2.kind === 'pii-scrub'
          ? []
          : '';
      }
      return entry[stepKey] !== undefined ? entry[stepKey] : '';
    }

    function setStepValue(taskId, stepKey, val) {
      if (!answers[taskId] || typeof answers[taskId] !== 'object') {
        answers[taskId] = {};
      }
      answers[taskId][stepKey] = val;
      persistState(showReport);
    }

    function renderStepHtml(task, stepKey, stepSpec) {
      const curVal = getStepValue(task.id, stepKey);
      if (stepSpec.kind === 'formula-input' || stepSpec.kind === 'filename-input') {
        const inputId = 'o365-scan-' + task.id + '-' + stepKey;
        return (
          '<div class="instapscan-step">' +
          '<label class="instapscan-step__prompt" for="' + escapeAttr(inputId) + '">' + escapeHtml(stepSpec.prompt) + '</label>' +
          '<input id="' + escapeAttr(inputId) + '" type="text" class="form-control instapscan-input" autocomplete="off" spellcheck="false" ' +
          'data-scan-input="' + escapeAttr(stepKey) + '" placeholder="' + escapeAttr(stepSpec.placeholder || '') + '" value="' + escapeAttr(safeString(curVal)) + '">' +
          '</div>'
        );
      }
      if (stepSpec.kind === 'pii-scrub') {
        const picked = Array.isArray(curVal) ? curVal : [];
        return (
          '<div class="instapscan-step">' +
          '<p class="instapscan-step__prompt">' + escapeHtml(stepSpec.prompt) + '</p>' +
          '<div class="instapscan-pii-grid" role="group" aria-label="Selecteer te anonimiseren gegevens">' +
          stepSpec.tokens.map(function (tok) {
            const isSel = picked.indexOf(tok.id) !== -1;
            return (
              '<button type="button" class="instapscan-pii-btn" data-scan-pii="' + escapeAttr(tok.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
              escapeHtml(tok.label) +
              '</button>'
            );
          }).join('') +
          '</div></div>'
        );
      }
      return (
        '<div class="instapscan-step">' +
        '<p class="instapscan-step__prompt">' + escapeHtml(stepSpec.prompt) + '</p>' +
        '<div class="instapscan-choices" role="group" aria-label="' + escapeAttr(stepSpec.prompt) + '">' +
        stepSpec.options.map(function (opt) {
          const isSel = safeString(curVal) === opt.id;
          return (
            '<button type="button" class="instapscan-choice" data-scan-choice="' + escapeAttr(stepKey) + '" data-scan-val="' + escapeAttr(opt.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
            escapeHtml(opt.label) +
            '</button>'
          );
        }).join('') +
        '</div></div>'
      );
    }

    function renderReportHtml(rep) {
      const sp = getSectorProfiles();
      const activeSec = sp && typeof sp.getActiveSector === 'function' ? sp.getActiveSector(storage) : 'algemeen';
      const secSuffix = activeSec && activeSec !== 'algemeen' ? '&sector=' + encodeURIComponent(activeSec) : '';

      const kdCardsHtml = [rep.keuzedelen.basis, rep.keuzedelen.gevorderd].map(function (kd) {
        return (
          '<div class="instapscan-kd-card">' +
          '<div class="instapscan-kd-card__head">' +
          '<h4 class="instapscan-kd-card__title">' + escapeHtml(kd.title) + '</h4>' +
          '<span class="badge badge--info">' + kd.readinessPct + '% gereed</span>' +
          '</div>' +
          '<p class="instapscan-kd-card__meta">' + escapeHtml(kd.mboRaadRange) + '</p>' +
          '<div class="instapscan-bar" aria-hidden="true"><div class="instapscan-bar__fill" style="width: ' + kd.readinessPct + '%;"></div></div>' +
          '<p class="instapscan-kd-card__status"><strong>' + escapeHtml(kd.status) + '</strong></p>' +
          '<p class="instapscan-kd-card__advice">' + escapeHtml(kd.advice) + '</p>' +
          '</div>'
        );
      }).join('');

      const appCardsHtml = rep.perApp.map(function (item) {
        const badgeCls = item.score === 2 ? 'badge--success' : (item.score === 1 ? 'badge--info' : 'badge--warning');
        const launchHref = 'les.html?id=' + encodeURIComponent(item.recommendedLessonId) + secSuffix;
        return (
          '<article class="instapscan-app-card">' +
          '<div class="instapscan-app-card__head">' +
          '<strong>' + escapeHtml(item.appLabel) + '</strong>' +
          '<span class="badge ' + badgeCls + '">' + item.score + '/2</span>' +
          '</div>' +
          '<p class="instapscan-app-card__status">' + escapeHtml(item.statusLabel) + '</p>' +
          '<p class="instapscan-app-card__meta">' + escapeHtml(item.digCompRef + ' · ' + item.mosRef) + '</p>' +
          '<a class="btn btn--sm btn--secondary instapscan-app-card__cta" data-scan-launch="' + escapeAttr(item.recommendedLessonId) + '" href="' + escapeAttr(launchHref) + '">' + escapeHtml(item.actionLabel) + '</a>' +
          '</article>'
        );
      }).join('');

      return (
        '<div class="instapscan-report" data-role="instapscan-report">' +
        '<div class="instapscan-report__hero">' +
        '<div>' +
        '<span class="badge badge--red">Persoonlijk Startadvies · ' + rep.totalScore + ' / ' + rep.maxScore + ' (' + rep.percentage + '%)</span>' +
        '<h3 class="instapscan-report__title">' + escapeHtml(rep.overallLabel) + '</h3>' +
        '<p class="instapscan-report__summary">' + escapeHtml(rep.overallSummary) + '</p>' +
        '</div>' +
        '<div class="instapscan-report__hero-actions">' +
        '<button type="button" class="btn btn--primary" data-scan-apply-level="' + rep.overallLevel + '">Open Niveau ' + rep.overallLevel + ' in portaal</button>' +
        '<button type="button" class="btn btn--secondary" data-scan-action="copy-report">Kopieer SLB/BPV-advies</button>' +
        '<button type="button" class="btn btn--secondary" data-scan-action="print-report">Print Instapadvies (A4)</button>' +
        '<button type="button" class="btn btn--ghost-danger" data-scan-action="reset-scan">Opnieuw scannen</button>' +
        '</div>' +
        '</div>' +
        (copyStatusMsg ? '<p class="instapscan-status" role="status" aria-live="polite">' + escapeHtml(copyStatusMsg) + '</p>' : '') +
        '<h4 class="instapscan-section-title">Koppeling MBO-Keuzedelen (MBO Raad 3.1 / DigComp 3.0)</h4>' +
        '<div class="instapscan-kd-grid">' + kdCardsHtml + '</div>' +
        '<h4 class="instapscan-section-title">Startadvies per Microsoft 365-onderdeel</h4>' +
        '<div class="instapscan-app-grid">' + appCardsHtml + '</div>' +
        '<div class="instapscan-footer-actions">' +
        '<button type="button" class="btn btn--sm btn--secondary" data-scan-action="back-to-tasks">Bekijk of wijzig mijn antwoorden</button>' +
        '</div>' +
        '</div>'
      );
    }

    function renderTaskViewHtml() {
      const task = tasks[activeIdx] || tasks[0];
      const rep = api.computeScanReport(answers, curr);
      const ev = checkedSet[task.id] ? api.evaluateScanTask(task.id, answers[task.id]) : null;
      const pct = Math.round(((activeIdx + 1) / tasks.length) * 100);

      const navPillsHtml = tasks.map(function (t, idx) {
        const sub = answers[t.id];
        const done = Boolean(sub && (sub.step1 || (Array.isArray(sub.step2) ? sub.step2.length : sub.step2)));
        return (
          '<button type="button" class="instapscan-nav-pill' + (done ? ' is-done' : '') + '" data-scan-jump="' + idx + '" aria-current="' + (idx === activeIdx ? 'step' : 'false') + '">' +
          (idx + 1) + '. ' + escapeHtml(t.appLabel.replace('Microsoft ', '').split(' ')[0]) +
          '</button>'
        );
      }).join('');

      const feedbackHtml = ev
        ? '<div class="instapscan-feedback" role="status" aria-live="polite">' +
          '<p><strong>Basisstap:</strong> ' + (ev.step1Ok ? '✓ ' : '✗ ') + escapeHtml(ev.feedback1) + '</p>' +
          '<p><strong>Verdieping:</strong> ' + (ev.step2Ok ? '✓ ' : '✗ ') + escapeHtml(ev.feedback2) + '</p>' +
          '</div>'
        : '';

      return (
        '<div class="instapscan-workbench" data-role="instapscan-workbench">' +
        '<div class="instapscan-progress-head">' +
        '<span class="instapscan-progress-label">Praktijktaak ' + (activeIdx + 1) + ' van ' + tasks.length + ' · ±' + task.estimatedMinutes + ' min (' + escapeHtml(task.appLabel) + ')</span>' +
        '<span class="instapscan-progress-meta">' + escapeHtml(task.digCompRef + ' · ' + task.mosRef) + '</span>' +
        '</div>' +
        '<div class="instapscan-bar" aria-hidden="true"><div class="instapscan-bar__fill" style="width: ' + pct + '%;"></div></div>' +
        '<div class="instapscan-nav-pills" role="group" aria-label="Spring naar praktijktaak">' + navPillsHtml + '</div>' +
        '<div class="instapscan-task-card">' +
        '<h3 class="instapscan-task-card__title">' + escapeHtml(task.title) + '</h3>' +
        '<p class="instapscan-task-card__scenario">' + escapeHtml(task.scenario) + '</p>' +
        '<div class="instapscan-artifact">' +
        '<span class="instapscan-artifact__label">' + escapeHtml(task.artifactLabel) + '</span>' +
        '<ul class="instapscan-artifact__lines">' +
        task.artifactLines.map(function (ln) { return '<li>' + escapeHtml(ln) + '</li>'; }).join('') +
        '</ul></div>' +
        renderStepHtml(task, 'step1', task.step1) +
        renderStepHtml(task, 'step2', task.step2) +
        feedbackHtml +
        '<div class="instapscan-task-actions">' +
        (activeIdx > 0 ? '<button type="button" class="btn btn--secondary" data-scan-action="prev">← Vorige</button>' : '') +
        '<button type="button" class="btn btn--secondary" data-scan-action="check-step">Controleer stap</button>' +
        (activeIdx < tasks.length - 1
          ? '<button type="button" class="btn btn--primary" data-scan-action="next">Volgende taak →</button>'
          : '<button type="button" class="btn btn--primary" data-scan-action="finish">Toon startadvies &amp; keuzedelen →</button>') +
        (rep.completedCount > 0 ? '<button type="button" class="btn btn--sm btn--secondary" data-scan-action="finish">Direct naar advies (' + rep.completedCount + '/8)</button>' : '') +
        '</div></div></div>'
      );
    }

    function render() {
      updateSummaryHeader();
      if (showReport) {
        const rep = api.computeScanReport(answers, curr);
        rootEl.innerHTML = renderReportHtml(rep);
      } else {
        rootEl.innerHTML = renderTaskViewHtml();
      }
    }

    function printInstapadvies() {
      if (!printPanel) {
        return;
      }
      const rep = api.computeScanReport(answers, curr);
      const studentName = storage && typeof storage.getStudentName === 'function' ? storage.getStudentName() : '';
      const logoHtml = icons && typeof icons.rocvaLogo === 'function' ? icons.rocvaLogo({ variant: 'light', compact: false }) : 'ROC van Amsterdam | Flevoland · MBO College Westpoort';
      printPanel.innerHTML =
        '<div class="instapscan-print__card">' +
        '<div class="instapscan-print__head"><div>' + logoHtml + '</div><span class="instapscan-print__date">' + escapeHtml(formatDutchDate()) + '</span></div>' +
        '<h1 class="instapscan-print__title">Instapscan Advies &amp; MBO-Keuzedeeloverzicht — Microsoft 365 (Office 365)</h1>' +
        '<p class="instapscan-print__meta">' +
        escapeHtml((studentName ? 'Student: ' + studentName + ' · ' : '') + 'Score: ' + rep.totalScore + '/' + rep.maxScore + ' (' + rep.percentage + '%) · Advies: ' + rep.overallLabel) +
        '</p>' +
        '<p class="instapscan-print__summary">' + escapeHtml(rep.overallSummary) + '</p>' +
        '<div class="instapscan-print__kd-grid">' +
        '<div class="instapscan-print__kd"><strong>' + escapeHtml(rep.keuzedelen.basis.title) + ' (' + rep.keuzedelen.basis.readinessPct + '%)</strong><p>' + escapeHtml(rep.keuzedelen.basis.status + ' — ' + rep.keuzedelen.basis.advice) + '</p></div>' +
        '<div class="instapscan-print__kd"><strong>' + escapeHtml(rep.keuzedelen.gevorderd.title) + ' (' + rep.keuzedelen.gevorderd.readinessPct + '%)</strong><p>' + escapeHtml(rep.keuzedelen.gevorderd.status + ' — ' + rep.keuzedelen.gevorderd.advice) + '</p></div>' +
        '</div>' +
        '<table class="instapscan-print__table"><thead><tr><th>Onderdeel</th><th>Score</th><th>Startadvies</th><th>Aanbevolen les</th></tr></thead><tbody>' +
        rep.perApp.map(function (a) {
          return '<tr><td>' + escapeHtml(a.appLabel) + '</td><td>' + a.score + '/2</td><td>' + escapeHtml(a.statusLabel) + '</td><td>' + escapeHtml(a.recommendedLessonId) + '</td></tr>';
        }).join('') +
        '</tbody></table>' +
        '<p class="instapscan-print__foot">ROC van Amsterdam | Flevoland · MBO College Westpoort — Adaptieve 15-Minuten Instapscan (intern SLB-/BPV-startadvies, geen officieel MOS-certificaat).</p>' +
        '</div>';

      doc.body.setAttribute('data-instapscan-print', 'true');
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        try {
          window.print();
        } catch (_err) {}
      }
      if (typeof setTimeout === 'function') {
        setTimeout(function () {
          doc.body.removeAttribute('data-instapscan-print');
        }, 400);
      } else {
        doc.body.removeAttribute('data-instapscan-print');
      }
    }

    rootEl.addEventListener('click', function (ev) {
      const target = ev.target && typeof ev.target.closest === 'function' ? ev.target : null;
      if (!target) {
        return;
      }
      const task = tasks[activeIdx] || tasks[0];

      const choiceBtn = target.closest('[data-scan-choice]');
      if (choiceBtn) {
        const stepKey = choiceBtn.getAttribute('data-scan-choice');
        const val = choiceBtn.getAttribute('data-scan-val');
        setStepValue(task.id, stepKey, val);
        render();
        return;
      }

      const piiBtn = target.closest('[data-scan-pii]');
      if (piiBtn) {
        const tokId = piiBtn.getAttribute('data-scan-pii');
        const cur = Array.isArray(getStepValue(task.id, 'step2')) ? getStepValue(task.id, 'step2').slice() : [];
        const pos = cur.indexOf(tokId);
        if (pos >= 0) {
          cur.splice(pos, 1);
        } else {
          cur.push(tokId);
        }
        setStepValue(task.id, 'step2', cur);
        render();
        return;
      }

      const jumpBtn = target.closest('[data-scan-jump]');
      if (jumpBtn) {
        activeIdx = Math.max(0, Math.min(tasks.length - 1, Number(jumpBtn.getAttribute('data-scan-jump')) || 0));
        render();
        return;
      }

      const applyLvlBtn = target.closest('[data-scan-apply-level]');
      if (applyLvlBtn && typeof opts.onSelectLevel === 'function') {
        opts.onSelectLevel(Number(applyLvlBtn.getAttribute('data-scan-apply-level')) || 2);
        return;
      }

      const actionBtn = target.closest('[data-scan-action]');
      if (!actionBtn) {
        return;
      }
      const act = actionBtn.getAttribute('data-scan-action');
      if (act === 'check-step') {
        checkedSet[task.id] = true;
        render();
      } else if (act === 'prev' && activeIdx > 0) {
        activeIdx -= 1;
        render();
      } else if (act === 'next' && activeIdx < tasks.length - 1) {
        activeIdx += 1;
        render();
      } else if (act === 'finish') {
        showReport = true;
        copyStatusMsg = '';
        persistState(true);
        render();
      } else if (act === 'back-to-tasks') {
        showReport = false;
        render();
      } else if (act === 'reset-scan') {
        answers = {};
        checkedSet = {};
        activeIdx = 0;
        showReport = false;
        copyStatusMsg = '';
        api.clearScanState(storage);
        render();
      } else if (act === 'copy-report') {
        const rep = api.computeScanReport(answers, curr);
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          try {
            navigator.clipboard.writeText(rep.slbSummaryText).catch(function () {});
          } catch (_err) {}
        }
        copyStatusMsg = 'SLB/BPV-instapadvies gekopieerd naar het klembord!';
        render();
      } else if (act === 'print-report') {
        printInstapadvies();
      }
    });

    rootEl.addEventListener('input', function (ev) {
      const target = ev.target;
      if (!target || typeof target.getAttribute !== 'function') {
        return;
      }
      const stepKey = target.getAttribute('data-scan-input');
      if (!stepKey) {
        return;
      }
      const task = tasks[activeIdx] || tasks[0];
      setStepValue(task.id, stepKey, target.value);
      updateSummaryHeader();
    });

    render();

    return {
      reset: function () {
        answers = {};
        checkedSet = {};
        activeIdx = 0;
        showReport = false;
        copyStatusMsg = '';
        api.clearScanState(storage);
        render();
      },
      render,
    };
  }

  // ===========================================================================
  // Page Controller 1: index.html (Keuzeportaal & A4 Voortgangspaspoort)
  // ===========================================================================
  function initPortalPage(docArg) {
    const doc = docArg || (typeof document !== 'undefined' ? document : null);
    const curr = getCurriculum();
    const storage = getStorage();
    const icons = getIcons();
    if (!doc || !curr) {
      return null;
    }

    hydrateStaticIcons(doc);
    const readingCtrl = initReadingComfort(doc, storage);
    let instapscanCtrl = null;
    const sectorCtrl = initSectorBar(doc, {
      storage,
      persist: true,
      syncSandboxLinks: true,
      onChange: function () {
        if (instapscanCtrl && typeof instapscanCtrl.render === 'function') {
          instapscanCtrl.render();
        }
      },
    });

    const panelsHost = doc.getElementById('level-panels');
    const passportBody = doc.getElementById('passport-table-body');
    const studentInput = doc.getElementById('student-name-input');
    const printPassportBtn = doc.querySelector('[data-action="print-passport"]');
    const exportBackupBtn = doc.querySelector('[data-action="export-backup"]');
    const importBackupBtn = doc.querySelector('[data-action="import-backup-trigger"]');
    const importBackupInput = doc.querySelector('[data-input="import-backup"]');
    const backupStatusEl = doc.querySelector('[data-role="backup-status"]');
    const storageNotice = doc.querySelector('[data-role="storage-notice"]');
    const portalStatus = doc.querySelector('[data-role="portal-status"]');
    const resetOpenBtn = doc.querySelector('[data-action="reset-progress-open"]');
    const resetConfirmPanel = doc.querySelector('[data-panel="reset-confirm"]');
    const resetConfirmBtn = doc.querySelector('[data-action="reset-progress-confirm"]');
    const resetCancelBtn = doc.querySelector('[data-action="reset-progress-cancel"]');
    const levelTabs = Array.from(doc.querySelectorAll('[role="tab"][data-level]'));
    const filterButtons = Array.from(doc.querySelectorAll('[data-portal-filter]'));
    const appFilterButtons = Array.from(doc.querySelectorAll('[data-portal-app]'));
    const barResetBtn = doc.querySelector('[data-action="reset-portal-filters-bar"]');
    const quickstartDetails = doc.querySelector('[data-panel="quickstart"]');
    const quickstartLevelBtns = Array.from(doc.querySelectorAll('[data-quickstart-level]'));
    const filterSummaryEl = doc.querySelector('[data-role="portal-filter-summary"]');
    const portalSearchInput = doc.getElementById('portal-search-input');
    const attentionPanel = doc.querySelector('[data-panel="attention-points"]');
    const attentionListEl = doc.querySelector('[data-role="attention-points-list"]');
    const retryJumpBtn = doc.querySelector('[data-action="jump-retry-filter"]');
    const lessonSearchMap = new Map();
    const lessonAppsMap = new Map();
    let activeFilter = 'alle';
    let activeAppFilter = 'alle';
    let currentLevelNum = 1;
    let lowestRetryLevel = 1;

    // Show non-persistent storage warning in sandboxed Canvas iframes
    if (storageNotice && storage && typeof storage.isPersistent === 'function') {
      storageNotice.hidden = storage.isPersistent();
    }

    // Build all 4 level panels upfront (25 module cards, 125 lesson links in DOM)
    function renderAllPanels() {
      if (!panelsHost) {
        return;
      }
      lessonSearchMap.clear();
      lessonAppsMap.clear();
      const htmlParts = [];
      for (let lvl = 1; lvl <= 4; lvl += 1) {
        const levelMeta = curr.getLevel(lvl);
        const mods = curr.getModulesByLevel(lvl);
        const gridClass = mods.length === 1 ? 'module-grid module-grid--single' : 'module-grid';

        const cardsHtml = mods
          .map(function (mod) {
            const lessons = curr.getLessonsByModule(mod.level, mod.onderdeel);
            const appSvg = icons ? icons.appIcon(mod.onderdeel, { size: 32 }) : '';
            const mosPills = mod.mosRefs
              .map(function (ref) {
                return '<span class="badge badge--info">' + escapeHtml(ref) + '</span>';
              })
              .join('');

            const visibleDigComp = mod.digCompRefs.slice(0, 4);
            const extraCount = mod.digCompRefs.length - visibleDigComp.length;
            const digCompPills =
              visibleDigComp
                .map(function (ref) {
                  return '<span class="badge badge--neutral">' + escapeHtml('MBO Raad ' + ref) + '</span>';
                })
                .join('') +
              (extraCount > 0 ? '<span class="badge badge--neutral">+' + extraCount + '</span>' : '');

            const lessonItemsHtml = lessons
              .map(function (lesson) {
                lessonSearchMap.set(lesson.id, buildLessonSearchHaystack(lesson));
                lessonAppsMap.set(lesson.id, getLessonAppSlugs(lesson));
                const weekClass = lesson.isExam ? 'lesson-link__week lesson-link__week--exam' : 'lesson-link__week';
                const weekText = lesson.isExam ? 'Week 5 · Proef' : 'Week ' + lesson.week;
                return (
                  '<li data-lesson-item="' + escapeAttr(lesson.id) + '" data-status="open">' +
                  '<a class="lesson-link" href="' + escapeAttr(lesson.playerUrl) + '"' +
                  ' data-lesson-link="' + escapeAttr(lesson.id) + '"' +
                  ' data-week="' + lesson.week + '"' +
                  ' data-exam="' + (lesson.isExam ? 'true' : 'false') + '">' +
                  '<span class="lesson-link__left">' +
                  '<span class="' + weekClass + '">' + escapeHtml(weekText) + '</span>' +
                  '<span class="lesson-link__title">' + escapeHtml(lesson.title) + '</span>' +
                  '</span>' +
                  '<span class="lesson-link__right">' +
                  '<span class="lesson-link__time">90 min</span>' +
                  '<span class="lesson-link__indep" data-lesson-indep="' + escapeAttr(lesson.id) + '" hidden>Zelfstandig</span>' +
                  '<span class="lesson-link__status lesson-link__status--open" data-lesson-status="' + escapeAttr(lesson.id) + '">Start</span>' +
                  '</span>' +
                  '</a>' +
                  '</li>'
                );
              })
              .join('');

            const firstLesson = lessons[0];
            const defaultCtaHref = firstLesson && firstLesson.playerUrl
              ? firstLesson.playerUrl
              : ('les.html?id=n' + mod.level + '-' + mod.onderdeel + '-w1');

            return (
              '<article class="module-card" data-level="' + mod.level + '" data-onderdeel="' + escapeAttr(mod.onderdeel) + '">' +
              '<div class="module-card__header">' +
              '<div class="module-card__icon" aria-hidden="true">' + appSvg + '</div>' +
              '<div class="module-card__title-wrap">' +
              '<h3 class="module-card__title">' + escapeHtml(mod.title) + '</h3>' +
              '<p class="module-card__desc">' + escapeHtml(mod.description) + '</p>' +
              '</div></div>' +
              '<div class="module-card__standards">' + mosPills + digCompPills + '</div>' +
              '<div class="module-card__progress" data-module-progress="' + escapeAttr(mod.id) + '">' +
              '<div class="module-card__progress-row">' +
              '<span data-module-progress-text="' + escapeAttr(mod.id) + '">0 / 5 weken voltooid</span>' +
              '<span data-module-cert-badge="' + escapeAttr(mod.id) + '" class="badge badge--success-solid" hidden>Oefencertificaat ≥ 80%</span>' +
              '</div>' +
              '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0" aria-label="Voortgang ' + escapeAttr(mod.title) + '" data-module-bar="' + escapeAttr(mod.id) + '">' +
              '<div class="progress-fill" style="width: 0%;"></div>' +
              '</div>' +
              '</div>' +
              '<ol class="lesson-list">' + lessonItemsHtml + '</ol>' +
              '<div class="module-card__footer no-print">' +
              '<a class="btn btn--sm btn--secondary module-card__cta" data-module-cta="' + escapeAttr(mod.id) + '" href="' + escapeAttr(defaultCtaHref) + '">Start Week 1 →</a>' +
              '</div>' +
              '</article>'
            );
          })
          .join('');

        htmlParts.push(
          '<section id="level-panel-' + lvl + '" class="level-panel" role="tabpanel" aria-labelledby="tab-level-' + lvl + '"' + (lvl === 1 ? '' : ' hidden') + '>' +
          '<div class="level-banner">' +
          '<div class="level-banner__head">' +
          '<h3 class="level-banner__title">' + escapeHtml(levelMeta.title) + '</h3>' +
          '<div class="level-banner__badges">' +
          '<span class="badge badge--red">' + escapeHtml(levelMeta.mboRaadNiveau) + '</span>' +
          '<span class="badge badge--info">' + escapeHtml(levelMeta.digCompRange) + '</span>' +
          '<span class="badge badge--neutral">' + escapeHtml(levelMeta.lessonCount + ' lessen × 90 min') + '</span>' +
          '</div></div>' +
          '<p class="level-banner__desc">' + escapeHtml(levelMeta.description) + '</p>' +
          '<div class="level-banner__progress">' +
          '<span class="level-banner__progress-label" data-level-banner-text="' + lvl + '">0 van ' + levelMeta.lessonCount + ' lessen voltooid · 0 behaald</span>' +
          '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + levelMeta.lessonCount + '" aria-valuenow="0" aria-label="Voortgang Niveau ' + lvl + '" data-level-banner-bar="' + lvl + '">' +
          '<div class="progress-fill" style="width: 0%;"></div>' +
          '</div></div></div>' +
          '<div class="' + gridClass + '">' + cardsHtml + '</div>' +
          '<div class="portal-filter-empty" data-level-empty="' + lvl + '" hidden>Geen lessen in dit niveau met dit filter. Kies "Alle" om alle weken te tonen.</div>' +
          '</section>'
        );
      }
      panelsHost.innerHTML = htmlParts.join('');
    }

    // Build all 25 rows of A4 Voortgangspaspoort table
    function renderPassportRows() {
      if (!passportBody) {
        return;
      }
      passportBody.innerHTML = curr.MODULES.map(function (mod) {
        return (
          '<tr data-passport-module="' + escapeAttr(mod.id) + '">' +
          '<td>Niveau ' + mod.level + '</td>' +
          '<td>' + escapeHtml(mod.onderdeelLabel) + '</td>' +
          '<td data-passport-col="completed">0 / 5</td>' +
          '<td data-passport-col="avg">—</td>' +
          '<td data-passport-col="cert">Nog niet behaald</td>' +
          '</tr>'
        );
      }).join('');
    }

    function updatePassportStudentName(rawName) {
      const display = doc.querySelector('[data-passport-field="student-name"]');
      if (display) {
        const trimmed = safeString(rawName).trim();
        display.textContent = trimmed || 'Niet ingevuld';
      }
    }

    function refreshProgress() {
      const stats = computeOverallStats(storage, curr);
      const allResults =
        (storage && typeof storage.getAllResults === 'function' ? storage.getAllResults() : {}) || {};

      const overallCompEl = doc.querySelector('[data-stat="overall-completed"]');
      const overallCertEl = doc.querySelector('[data-stat="overall-certs"]');
      if (overallCompEl) {
        overallCompEl.textContent = String(stats.completedLessons);
      }
      if (overallCertEl) {
        overallCertEl.textContent = String(stats.certificatesReady);
      }

      const dateEl = doc.querySelector('[data-passport-field="date"]');
      if (dateEl) {
        dateEl.textContent = formatDutchDate();
      }
      const summaryEl = doc.querySelector('[data-passport-field="summary"]');
      if (summaryEl) {
        summaryEl.textContent =
          stats.completedLessons +
          ' / ' +
          stats.totalLessons +
          ' lessen voltooid · ' +
          stats.certificatesReady +
          ' / ' +
          stats.totalModules +
          ' certificaten (≥ 80%)';
      }

      // Level tabs & level banners
      for (let i = 0; i < stats.levels.length; i += 1) {
        const ls = stats.levels[i];
        const tabStat = doc.querySelector('[data-level-stat="' + ls.level + '"]');
        if (tabStat) {
          tabStat.textContent = ls.completed + '/' + ls.total;
        }
        const bannerText = doc.querySelector('[data-level-banner-text="' + ls.level + '"]');
        if (bannerText) {
          bannerText.textContent =
            ls.completed + ' van ' + ls.total + ' lessen voltooid · ' + ls.passed + ' behaald';
        }
        const bannerBar = doc.querySelector('[data-level-banner-bar="' + ls.level + '"]');
        if (bannerBar) {
          const pct = ls.total > 0 ? Math.round((ls.completed / ls.total) * 100) : 0;
          bannerBar.setAttribute('aria-valuenow', String(ls.completed));
          const fill = bannerBar.querySelector('.progress-fill');
          if (fill) {
            fill.style.width = pct + '%';
          }
        }
      }

      // Module cards, smart module CTAs & passport rows
      for (let m = 0; m < stats.modules.length; m += 1) {
        const ms = stats.modules[m];
        const pct = ms.total > 0 ? Math.round((ms.completed / ms.total) * 100) : 0;
        const textEl = doc.querySelector('[data-module-progress-text="' + ms.id + '"]');
        if (textEl) {
          textEl.textContent =
            ms.completed + ' / ' + ms.total + ' weken voltooid' +
            (ms.avgScore > 0 ? ' · Gem. ' + ms.avgScore + '%' : '');
        }
        const certBadge = doc.querySelector('[data-module-cert-badge="' + ms.id + '"]');
        if (certBadge) {
          certBadge.hidden = !ms.certificateReady;
        }
        const barEl = doc.querySelector('[data-module-bar="' + ms.id + '"]');
        if (barEl) {
          barEl.setAttribute('aria-valuenow', String(ms.completed));
          const fill = barEl.querySelector('.progress-fill');
          if (fill) {
            fill.style.width = pct + '%';
          }
        }
        const ctaEl = doc.querySelector('[data-module-cta="' + ms.id + '"]');
        if (ctaEl) {
          const modLessons = curr.getLessonsByModule(ms.level, ms.onderdeel);
          const smartCta = resolveModuleSmartCta(modLessons, storage, allResults);
          if (smartCta) {
            ctaEl.href = smartCta.href;
            ctaEl.textContent = smartCta.label;
          }
        }

        const pRow = doc.querySelector('[data-passport-module="' + ms.id + '"]');
        if (pRow) {
          const cCol = pRow.querySelector('[data-passport-col="completed"]');
          const aCol = pRow.querySelector('[data-passport-col="avg"]');
          const certCol = pRow.querySelector('[data-passport-col="cert"]');
          if (cCol) {
            cCol.textContent = ms.completed + ' / ' + ms.total;
          }
          if (aCol) {
            aCol.textContent = ms.avgScore > 0 ? ms.avgScore + '%' : '—';
          }
          if (certCol) {
            certCol.textContent = ms.certificateReady ? 'Behaald (≥ 80%)' : 'Nog niet behaald';
          }
        }
      }

      // Individual 125 lesson status pills & Zelfstandig badges
      for (let l = 0; l < curr.LESSONS.length; l += 1) {
        const lesson = curr.LESSONS[l];
        const statusEl = doc.querySelector('[data-lesson-status="' + lesson.id + '"]');
        const indepEl = doc.querySelector('[data-lesson-indep="' + lesson.id + '"]');
        const itemEl = doc.querySelector('[data-lesson-item="' + lesson.id + '"]');
        if (!statusEl) {
          continue;
        }
        const res = Object.prototype.hasOwnProperty.call(allResults, lesson.id) ? allResults[lesson.id] : null;
        if (indepEl) {
          indepEl.hidden = !(res && res.passed === true && res.independentMode === true && res.hintsUsed === 0);
        }
        if (res && res.passed === true) {
          const displayScore = typeof res.bestScore === 'number' && Number.isFinite(res.bestScore)
            ? Math.max(res.score, res.bestScore)
            : res.score;
          const attemptSuffix = res.attempts && res.attempts > 1 ? ' (' + res.attempts + '×)' : '';
          statusEl.className = 'lesson-link__status lesson-link__status--passed';
          statusEl.textContent = 'Behaald · ' + displayScore + '%' + attemptSuffix;
          if (itemEl) {
            itemEl.setAttribute('data-status', 'passed');
          }
        } else if (res && isIncompletePartialResult(res)) {
          const doneM = Math.max(0, Math.round(res.completedMissions || 0));
          const totalM = Math.max(1, Math.round(res.totalMissions || 0));
          statusEl.className = 'lesson-link__status lesson-link__status--inprogress';
          statusEl.textContent = 'Bezig · ' + doneM + '/' + totalM;
          if (itemEl) {
            itemEl.setAttribute('data-status', 'open');
          }
        } else if (res) {
          const attemptSuffix = res.attempts && res.attempts > 1 ? ' (' + res.attempts + '×)' : '';
          statusEl.className = 'lesson-link__status lesson-link__status--progress';
          statusEl.textContent = 'Herkansen · ' + res.score + '%' + attemptSuffix;
          if (itemEl) {
            itemEl.setAttribute('data-status', 'retry');
          }
        } else {
          const draft =
            storage && typeof storage.getLessonDraft === 'function'
              ? storage.getLessonDraft(lesson.id)
              : null;
          if (draft) {
            statusEl.className = 'lesson-link__status lesson-link__status--inprogress';
            statusEl.textContent = 'Concept · Hervat';
          } else {
            statusEl.className = 'lesson-link__status lesson-link__status--open';
            statusEl.textContent = 'Start';
          }
          if (itemEl) {
            itemEl.setAttribute('data-status', 'open');
          }
        }
      }

      // Smart resume / next-recommended lesson & weak-spot (<80%) bar
      const resumeBar = doc.querySelector('[data-panel="resume-bar"]');
      const resumeBadge = doc.querySelector('[data-role="resume-badge"]');
      const resumeLabel = doc.querySelector('[data-role="resume-label"]');
      const resumeLink = doc.querySelector('[data-action="resume-lesson"]');
      const resumeBtnText = doc.querySelector('[data-role="resume-btn-text"]');
      const retryCountLabel = doc.querySelector('[data-role="retry-count-label"]');
      if (resumeBar && resumeLink) {
        const rec = getNextRecommendedLesson(storage, curr);
        if (rec && rec.lesson) {
          resumeLink.href = rec.lesson.playerUrl;
          if (rec.mode === 'next') {
            if (resumeBadge) {
              resumeBadge.textContent = 'Volgende aanbevolen les';
            }
            if (resumeLabel) {
              resumeLabel.textContent =
                'Niveau ' + rec.lesson.level + ' · ' + rec.lesson.onderdeelLabel +
                ' (Week ' + rec.lesson.week + ') — ' + rec.lesson.title;
            }
            if (resumeBtnText) {
              resumeBtnText.textContent = 'Start volgende week';
            }
          } else if (rec.mode === 'draft') {
            const draftMissionsCount =
              rec.draft && rec.draft.missions && typeof rec.draft.missions === 'object'
                ? Object.keys(rec.draft.missions).length
                : 0;
            const draftStatusText =
              draftMissionsCount > 0
                ? 'Concept · ' + draftMissionsCount + ' deelopdracht' + (draftMissionsCount === 1 ? '' : 'en') + ' opgeslagen'
                : 'Concept · Hervat';
            if (resumeBadge) {
              resumeBadge.textContent = 'Opgeslagen concept';
            }
            if (resumeLabel) {
              resumeLabel.textContent =
                'Niveau ' + rec.lesson.level + ' · ' + rec.lesson.onderdeelLabel +
                ' (Week ' + rec.lesson.week + ') — ' + rec.lesson.title +
                ' (' + draftStatusText + ')';
            }
            if (resumeBtnText) {
              resumeBtnText.textContent = 'Hervat waar je gebleven was';
            }
          } else {
            let statusSummary = 'Herkansen';
            if (rec.previousResult && rec.previousResult.passed) {
              const scorePart = Number.isFinite(rec.previousResult.score)
                ? ' · ' + rec.previousResult.score + '%'
                : '';
              statusSummary = 'Behaald' + scorePart;
            } else if (rec.previousResult && isIncompletePartialResult(rec.previousResult)) {
              const doneM = Math.max(0, Math.round(rec.previousResult.completedMissions || 0));
              const totalM = Math.max(1, Math.round(rec.previousResult.totalMissions || 0));
              statusSummary = 'Bezig · ' + doneM + '/' + totalM;
            } else if (rec.previousResult && Number.isFinite(rec.previousResult.score)) {
              statusSummary = 'Herkansen · ' + rec.previousResult.score + '%';
            }
            if (resumeBadge) {
              resumeBadge.textContent = 'Laatst geoefend';
            }
            if (resumeLabel) {
              resumeLabel.textContent =
                'Niveau ' + rec.lesson.level + ' · ' + rec.lesson.onderdeelLabel +
                ' (Week ' + rec.lesson.week + ') — ' + rec.lesson.title +
                ' (' + statusSummary + ')';
            }
            if (resumeBtnText) {
              resumeBtnText.textContent = 'Ga verder waar je gebleven was';
            }
          }
          if (retryJumpBtn && retryCountLabel) {
            const retryCount = Array.isArray(rec.retryLessons) ? rec.retryLessons.length : 0;
            if (retryCount > 0) {
              lowestRetryLevel = rec.retryLessons[0].lesson.level || 1;
              retryCountLabel.textContent = 'Oefenpunten (<80%): ' + retryCount;
              retryJumpBtn.hidden = false;
            } else {
              retryJumpBtn.hidden = true;
            }
          }
          resumeBar.hidden = false;
        } else {
          resumeBar.hidden = true;
          if (retryJumpBtn) {
            retryJumpBtn.hidden = true;
          }
        }
      }

      // Personal coaching card: surface saved attentionPoints (hidden when empty)
      if (attentionPanel && attentionListEl) {
        const points = collectPortalAttentionPoints(storage, curr, 3);
        if (points.length === 0) {
          attentionPanel.hidden = true;
          attentionListEl.innerHTML = '';
        } else {
          attentionPanel.hidden = false;
          attentionListEl.innerHTML = points
            .map(function (item) {
              return (
                '<li class="attention-card__item">' +
                '<div class="attention-card__body">' +
                '<span class="attention-card__lesson">Niveau ' +
                item.level +
                ' · Week ' +
                item.week +
                ' · ' +
                escapeHtml(item.onderdeelLabel) +
                '</span>' +
                '<p class="attention-card__point">' +
                escapeHtml(item.point) +
                '</p>' +
                '</div>' +
                '<a class="btn btn--sm btn--secondary attention-card__link" href="' +
                escapeAttr(item.playerUrl) +
                '">Oefen opnieuw →</a>' +
                '</li>'
              );
            })
            .join('');
        }
      }

      applyPortalFilter();
    }

    function applyPortalFilter() {
      for (let i = 0; i < filterButtons.length; i += 1) {
        const fBtn = filterButtons[i];
        const fVal = fBtn.getAttribute('data-portal-filter');
        fBtn.setAttribute('aria-pressed', fVal === activeFilter ? 'true' : 'false');
      }
      for (let a = 0; a < appFilterButtons.length; a += 1) {
        const aBtn = appFilterButtons[a];
        const aVal = aBtn.getAttribute('data-portal-app');
        aBtn.setAttribute('aria-pressed', aVal === activeAppFilter ? 'true' : 'false');
      }

      const displayQuery = portalSearchInput ? safeString(portalSearchInput.value).trim() : '';
      const rawQuery = displayQuery.toLowerCase();
      const searchTokens = rawQuery ? rawQuery.split(/\s+/) : [];
      const hasActiveFilter = activeFilter !== 'alle' || activeAppFilter !== 'alle' || searchTokens.length > 0;
      const activeAppLabel = activeAppFilter !== 'alle' ? getAppFilterLabel(activeAppFilter) : '';

      if (barResetBtn) {
        barResetBtn.hidden = !hasActiveFilter;
      }

      const panelVisibleCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
      const panelTotalCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };

      for (let p = 1; p <= 4; p += 1) {
        const panel = doc.getElementById('level-panel-' + p);
        if (!panel) {
          continue;
        }
        let panelVisible = 0;
        let panelTotal = 0;
        const cards = panel.querySelectorAll('.module-card');
        for (let c = 0; c < cards.length; c += 1) {
          const card = cards[c];
          const items = card.querySelectorAll('[data-lesson-item]');
          let cardVisible = 0;
          for (let j = 0; j < items.length; j += 1) {
            const li = items[j];
            const lid = li.getAttribute('data-lesson-item') || '';
            const st = li.getAttribute('data-status') || 'open';
            let matches = activeFilter === 'alle' || st === activeFilter;
            if (matches && activeAppFilter !== 'alle') {
              const slugs = lessonAppsMap.get(lid) || [];
              if (slugs.indexOf(activeAppFilter) === -1) {
                matches = false;
              }
            }
            if (matches && searchTokens.length > 0) {
              const haystack = lessonSearchMap.get(lid) || '';
              for (let t = 0; t < searchTokens.length; t += 1) {
                if (haystack.indexOf(searchTokens[t]) === -1) {
                  matches = false;
                  break;
                }
              }
            }
            li.hidden = !matches;
            panelTotal += 1;
            if (matches) {
              cardVisible += 1;
              panelVisible += 1;
            }
          }
          card.hidden = hasActiveFilter && cardVisible === 0;
        }
        panelVisibleCounts[p] = panelVisible;
        panelTotalCounts[p] = panelTotal;
      }

      const otherMatchingLevels = [];
      for (let p = 1; p <= 4; p += 1) {
        const panel = doc.getElementById('level-panel-' + p);
        if (!panel) {
          continue;
        }
        if (p !== currentLevelNum && panelVisibleCounts[p] > 0) {
          otherMatchingLevels.push('Niveau ' + p);
        }
        const emptyEl = panel.querySelector('[data-level-empty="' + p + '"]');
        if (!emptyEl) {
          continue;
        }
        if (!hasActiveFilter || panelVisibleCounts[p] > 0) {
          emptyEl.hidden = true;
          continue;
        }
        emptyEl.hidden = false;
        const jumpButtons = [];
        for (let q = 1; q <= 4; q += 1) {
          if (q !== p && panelVisibleCounts[q] > 0) {
            const cnt = panelVisibleCounts[q];
            jumpButtons.push(
              '<button type="button" class="btn btn--secondary portal-empty-jump-btn" data-jump-level="' +
              q +
              '">Bekijk Niveau ' +
              q +
              ' (' +
              cnt +
              (cnt === 1 ? ' les' : ' lessen') +
              ')</button>'
            );
          }
        }
        let filterContext = '';
        if (activeAppLabel && displayQuery) {
          filterContext = ' voor ' + escapeHtml(activeAppLabel) + ' en "' + escapeHtml(displayQuery) + '"';
        } else if (activeAppLabel) {
          filterContext = ' voor ' + escapeHtml(activeAppLabel);
        } else if (displayQuery) {
          filterContext = ' voor "' + escapeHtml(displayQuery) + '"';
        }
        let msgHtml;
        if (jumpButtons.length > 0) {
          msgHtml =
            'Geen lessen gevonden op Niveau ' +
            p +
            filterContext +
            '. Wel gevonden in een ander MBO-niveau:';
        } else if (filterContext) {
          msgHtml = 'Geen lessen gevonden' + filterContext + ' met het huidige filter.';
        } else {
          msgHtml = 'Geen lessen op Niveau ' + p + ' met deze voortgangsstatus.';
        }
        const resetActionBtn =
          '<button type="button" class="btn btn--primary portal-empty-reset-btn" data-action="reset-portal-filters">Filters &amp; zoekopdracht wissen</button>';
        emptyEl.innerHTML =
          '<p class="portal-filter-empty__msg">' +
          msgHtml +
          '</p>' +
          '<div class="portal-filter-empty__actions">' +
          jumpButtons.join('') +
          resetActionBtn +
          '</div>';
      }

      const activeVisibleCount = panelVisibleCounts[currentLevelNum] || 0;
      const activeTotalCount = panelTotalCounts[currentLevelNum] || 0;
      if (filterSummaryEl) {
        if (!hasActiveFilter) {
          filterSummaryEl.textContent = '';
        } else if (activeVisibleCount === 0 && otherMatchingLevels.length > 0) {
          filterSummaryEl.textContent =
            '0 van ' + activeTotalCount + ' op Niveau ' + currentLevelNum + ' (wel gevonden op ' + otherMatchingLevels.join(', ') + ')';
        } else {
          filterSummaryEl.textContent = activeVisibleCount + ' van ' + activeTotalCount + ' lessen zichtbaar';
        }
      }
    }

    function activateLevel(levelNum, updateUrl) {
      const lvl = normalizeLevelNumber(levelNum) || 1;
      currentLevelNum = lvl;
      for (let i = 0; i < levelTabs.length; i += 1) {
        const tab = levelTabs[i];
        const tabLvl = Number(tab.getAttribute('data-level'));
        const isActive = tabLvl === lvl;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      }
      for (let p = 1; p <= 4; p += 1) {
        const panel = doc.getElementById('level-panel-' + p);
        if (panel) {
          panel.hidden = p !== lvl;
        }
      }
      applyPortalFilter();
      if (updateUrl) {
        try {
          if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
            history.replaceState(null, '', '#niveau-' + lvl);
          }
        } catch (_err) {}
      }
    }

    renderAllPanels();
    renderPassportRows();

    // Wire student name input (never mutate el.value during typing!)
    if (studentInput) {
      const initialName = storage && typeof storage.getStudentName === 'function' ? storage.getStudentName() : '';
      studentInput.value = initialName;
      updatePassportStudentName(initialName);

      studentInput.addEventListener('input', function () {
        if (storage && typeof storage.setStudentName === 'function') {
          storage.setStudentName(studentInput.value);
        }
        updatePassportStudentName(studentInput.value);
      });
      studentInput.addEventListener('blur', function () {
        if (storage && typeof storage.getStudentName === 'function') {
          const saved = storage.getStudentName();
          studentInput.value = saved;
          updatePassportStudentName(saved);
        }
      });
    }

    // Wire Print Passport button
    if (printPassportBtn) {
      printPassportBtn.addEventListener('click', function () {
        refreshProgress();
        try {
          if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          }
        } catch (_err) {}
      });
    }

    // Wire Offline JSON Progress Backup (Export via Blob + Import via FileReader; zero network calls)
    function announceBackupStatus(message, isError) {
      if (backupStatusEl) {
        backupStatusEl.textContent = message;
        backupStatusEl.classList.toggle('backup-status--error', Boolean(isError));
        backupStatusEl.hidden = !message;
      }
      if (portalStatus && message) {
        portalStatus.textContent = message;
      }
    }

    if (exportBackupBtn) {
      exportBackupBtn.addEventListener('click', function () {
        if (!storage || typeof storage.exportBackup !== 'function') {
          announceBackupStatus('Back-upfunctie is niet beschikbaar in deze sessie.', true);
          return;
        }
        try {
          const payload = storage.exportBackup();
          const jsonText = JSON.stringify(payload, null, 2);
          const dateSlug = new Date().toISOString().slice(0, 10);
          const fileName = 'o365-voortgang-backup-' + dateSlug + '.json';
          const lessonCount = payload && payload.results ? Object.keys(payload.results).length : 0;

          const BlobCtor = global && typeof global.Blob === 'function' ? global.Blob : null;
          if (BlobCtor && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            const blob = new BlobCtor([jsonText], { type: 'application/json;charset=utf-8' });
            const objUrl = URL.createObjectURL(blob);
            const dlLink = doc.createElement('a');
            dlLink.href = objUrl;
            dlLink.download = fileName;
            dlLink.style.display = 'none';
            doc.body.appendChild(dlLink);
            dlLink.click();
            if (dlLink.parentNode) {
              dlLink.parentNode.removeChild(dlLink);
            }
            if (typeof URL.revokeObjectURL === 'function') {
              if (typeof setTimeout === 'function') {
                setTimeout(function () {
                  try {
                    URL.revokeObjectURL(objUrl);
                  } catch (_revErr) {}
                }, 1000);
              } else {
                URL.revokeObjectURL(objUrl);
              }
            }
            announceBackupStatus(
              'Voortgangsback-up gedownload (' +
              lessonCount +
              (lessonCount === 1 ? ' les' : ' lessen') +
              ' opgeslagen als ' +
              fileName +
              ').',
              false
            );
          } else {
            announceBackupStatus('Downloaden wordt niet ondersteund door deze browser.', true);
          }
        } catch (_err) {
          announceBackupStatus('Kon de voortgangsback-up niet aanmaken.', true);
        }
      });
    }

    if (importBackupBtn && importBackupInput) {
      importBackupBtn.addEventListener('click', function () {
        importBackupInput.value = '';
        importBackupInput.click();
      });

      importBackupInput.addEventListener('change', function () {
        const file = importBackupInput.files && importBackupInput.files[0];
        if (!file) {
          return;
        }
        if (file.size > 524288) {
          announceBackupStatus('Back-up laden mislukt: bestand is groter dan 512 KB.', true);
          importBackupInput.value = '';
          return;
        }
        const FileReaderCtor = global && typeof global.FileReader === 'function' ? global.FileReader : null;
        if (!FileReaderCtor) {
          announceBackupStatus('Bestanden lokaal inlezen wordt niet ondersteund door deze browser.', true);
          importBackupInput.value = '';
          return;
        }
        const reader = new FileReaderCtor();
        reader.onload = function () {
          if (!storage || typeof storage.importBackup !== 'function') {
            announceBackupStatus('Back-upfunctie is niet beschikbaar in deze sessie.', true);
            return;
          }
          const rawText = typeof reader.result === 'string' ? reader.result : '';
          const res = storage.importBackup(rawText);
          if (res && res.ok) {
            const restoredName = typeof storage.getStudentName === 'function' ? storage.getStudentName() : '';
            if (studentInput) {
              studentInput.value = restoredName;
            }
            updatePassportStudentName(restoredName);
            refreshProgress();
            const reflPart =
              res.importedReflections > 0
                ? ' en ' + res.importedReflections + ' BPV-reflectie' + (res.importedReflections === 1 ? '' : 's')
                : '';
            announceBackupStatus(
              'Back-up geladen: ' +
              res.importedLessons +
              (res.importedLessons === 1 ? ' les' : ' lessen') +
              reflPart +
              ' hersteld.',
              false
            );
          } else {
            announceBackupStatus(
              'Back-up laden mislukt: ' + (res && res.error ? res.error : 'ongeldig bestand.'),
              true
            );
          }
        };
        reader.onerror = function () {
          announceBackupStatus('Back-up laden mislukt: kon het bestand niet lezen.', true);
        };
        reader.readAsText(file, 'UTF-8');
        importBackupInput.value = '';
      });
    }

    // Wire two-step inline reset confirmation (ZERO window.confirm!)
    function closeResetConfirm(restoreFocus) {
      if (resetConfirmPanel) {
        resetConfirmPanel.hidden = true;
      }
      if (resetOpenBtn) {
        resetOpenBtn.setAttribute('aria-expanded', 'false');
        if (restoreFocus && typeof resetOpenBtn.focus === 'function') {
          resetOpenBtn.focus();
        }
      }
    }

    if (resetOpenBtn && resetConfirmPanel) {
      resetOpenBtn.addEventListener('click', function () {
        const willShow = resetConfirmPanel.hidden;
        resetConfirmPanel.hidden = !willShow;
        resetOpenBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
        if (willShow && resetCancelBtn && typeof resetCancelBtn.focus === 'function') {
          resetCancelBtn.focus();
        }
      });
    }
    if (resetCancelBtn) {
      resetCancelBtn.addEventListener('click', function () {
        closeResetConfirm(true);
      });
    }
    if (resetConfirmBtn) {
      resetConfirmBtn.addEventListener('click', function () {
        if (storage && typeof storage.resetAll === 'function') {
          storage.resetAll();
        }
        if (readingCtrl && typeof readingCtrl.sync === 'function') {
          readingCtrl.sync();
        }
        if (sectorCtrl && typeof sectorCtrl.setSector === 'function') {
          sectorCtrl.setSector('algemeen');
        }
        if (instapscanCtrl && typeof instapscanCtrl.reset === 'function') {
          instapscanCtrl.reset();
        }
        if (studentInput) {
          studentInput.value = '';
        }
        updatePassportStudentName('');
        refreshProgress();
        closeResetConfirm(true);
        announceBackupStatus('', false);
        if (portalStatus) {
          portalStatus.textContent = 'Alle opgeslagen voortgang is gewist.';
        }
      });
    }
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && resetConfirmPanel && !resetConfirmPanel.hidden) {
        event.preventDefault();
        closeResetConfirm(true);
      }
    });

    // Wire Level Tabs (click + W3C APG arrow/Home/End keyboard nav)
    for (let t = 0; t < levelTabs.length; t += 1) {
      const idx = t;
      levelTabs[t].addEventListener('click', function () {
        const lvl = Number(levelTabs[idx].getAttribute('data-level'));
        activateLevel(lvl, true);
      });
      levelTabs[t].addEventListener('keydown', function (event) {
        let nextIdx = -1;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIdx = (idx + 1) % levelTabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIdx = (idx - 1 + levelTabs.length) % levelTabs.length;
        } else if (event.key === 'Home') {
          nextIdx = 0;
        } else if (event.key === 'End') {
          nextIdx = levelTabs.length - 1;
        }
        if (nextIdx !== -1) {
          event.preventDefault();
          const targetTab = levelTabs[nextIdx];
          activateLevel(Number(targetTab.getAttribute('data-level')), true);
          targetTab.focus();
        }
      });
    }

    function resetAllPortalFilters(focusSearch) {
      activeFilter = 'alle';
      activeAppFilter = 'alle';
      if (portalSearchInput) {
        portalSearchInput.value = '';
      }
      applyPortalFilter();
      if (portalStatus) {
        portalStatus.textContent = 'Filters en zoekopdracht zijn gewist.';
      }
      if (focusSearch && portalSearchInput && typeof portalSearchInput.focus === 'function') {
        portalSearchInput.focus();
      }
    }

    // Wire Portal app filter pills (Alle apps / Word / Excel / ... / Veilig & AI)
    for (let a = 0; a < appFilterButtons.length; a += 1) {
      appFilterButtons[a].addEventListener('click', function () {
        const chosenApp = this.getAttribute('data-portal-app');
        if (chosenApp) {
          activeAppFilter = chosenApp;
          applyPortalFilter();
        }
      });
    }

    if (barResetBtn) {
      barResetBtn.addEventListener('click', function () {
        resetAllPortalFilters(true);
      });
    }

    // Wire Quickstart "Nieuw hier? Kies je startpunt" level buttons
    for (let q = 0; q < quickstartLevelBtns.length; q += 1) {
      quickstartLevelBtns[q].addEventListener('click', function () {
        const chosenLevel = normalizeLevelNumber(this.getAttribute('data-quickstart-level'));
        if (chosenLevel === null) {
          return;
        }
        activeFilter = 'alle';
        activeAppFilter = 'alle';
        if (portalSearchInput) {
          portalSearchInput.value = '';
        }
        if (quickstartDetails) {
          quickstartDetails.open = false;
        }
        activateLevel(chosenLevel, true);
        if (portalStatus) {
          portalStatus.textContent = 'Niveau ' + chosenLevel + ' geselecteerd.';
        }
        if (panelsHost && typeof panelsHost.scrollIntoView === 'function') {
          panelsHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Wire Portal status filter pills (Alle / Nog te doen / Herkansen / Behaald) & keyword search
    for (let f = 0; f < filterButtons.length; f += 1) {
      filterButtons[f].addEventListener('click', function () {
        const chosen = this.getAttribute('data-portal-filter');
        if (chosen) {
          activeFilter = chosen;
          applyPortalFilter();
        }
      });
    }

    let portalSearchTimer = null;
    if (portalSearchInput) {
      portalSearchInput.addEventListener('input', function () {
        if (portalSearchTimer !== null && typeof clearTimeout === 'function') {
          clearTimeout(portalSearchTimer);
          portalSearchTimer = null;
        }
        if (typeof setTimeout === 'function') {
          portalSearchTimer = setTimeout(function () {
            portalSearchTimer = null;
            applyPortalFilter();
          }, 80);
        } else {
          applyPortalFilter();
        }
      });
    }

    if (panelsHost) {
      panelsHost.addEventListener('click', function (event) {
        const target = event && event.target && typeof event.target.closest === 'function'
          ? event.target
          : null;
        if (!target) {
          return;
        }
        const jumpBtn = target.closest('[data-jump-level]');
        if (jumpBtn) {
          const targetLevel = normalizeLevelNumber(jumpBtn.getAttribute('data-jump-level'));
          if (targetLevel !== null) {
            activateLevel(targetLevel, true);
            const activeTab = doc.getElementById('tab-level-' + targetLevel);
            if (activeTab && typeof activeTab.focus === 'function') {
              activeTab.focus();
            }
          }
          return;
        }
        const resetFilterBtn = target.closest('[data-action="reset-portal-filters"]');
        if (resetFilterBtn) {
          resetAllPortalFilters(true);
        }
      });
    }

    if (retryJumpBtn) {
      retryJumpBtn.addEventListener('click', function () {
        activeFilter = 'retry';
        activeAppFilter = 'alle';
        if (portalSearchInput) {
          portalSearchInput.value = '';
        }
        activateLevel(lowestRetryLevel, true);
        if (panelsHost && typeof panelsHost.scrollIntoView === 'function') {
          panelsHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    const initialLevel = parseInitialLevel(
      typeof global.location !== 'undefined' ? global.location.search : '',
      typeof global.location !== 'undefined' ? global.location.hash : ''
    );
    activateLevel(initialLevel, false);
    refreshProgress();

    instapscanCtrl = initInstapscan(doc, {
      storage,
      curriculum: curr,
      onSelectLevel: function (lvl) {
        activateLevel(lvl, true);
        if (panelsHost && typeof panelsHost.scrollIntoView === 'function') {
          panelsHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      },
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', function () {
        if (storage && typeof storage.getStudentName === 'function') {
          const latestName = storage.getStudentName();
          if (studentInput && doc.activeElement !== studentInput) {
            studentInput.value = latestName;
          }
          updatePassportStudentName(latestName);
        }
        refreshProgress();
      });
    }

    return { activateLevel, refreshProgress, sectorCtrl, instapscanCtrl };
  }

  // ===========================================================================
  // Page Controller 2: docent.html (Docentenhandleiding — 125 Lessen & DigComp)
  // ===========================================================================
  function initDocentPage(docArg) {
    const doc = docArg || (typeof document !== 'undefined' ? document : null);
    const curr = getCurriculum();
    const icons = getIcons();
    if (!doc || !curr) {
      return null;
    }

    hydrateStaticIcons(doc);
    initReadingComfort(doc, getStorage());
    initSectorBar(doc, { storage: getStorage(), persist: true, syncSandboxLinks: true });

    const diffTableBody = doc.getElementById('docent-levels-body');
    const filterForm = doc.getElementById('docent-filter-form');
    const levelSelect = doc.getElementById('filter-level');
    const onderdeelSelect = doc.getElementById('filter-onderdeel');
    const weekSelect = doc.getElementById('filter-week');
    const digCompSelect = doc.getElementById('filter-digcomp');
    const queryInput = doc.getElementById('filter-query');
    const countEl = doc.querySelector('[data-role="filter-count"]');
    const examOnlyBtn = doc.querySelector('[data-action="toggle-exam-only"]');
    const resetBtn = doc.querySelector('[data-action="reset-filters"]');
    const expandAllBtn = doc.querySelector('[data-action="toggle-all-details"]');
    const printGuideBtn = doc.querySelector('[data-action="print-guide"]');
    const lessonsHost = doc.getElementById('docent-lessons-list');
    const mosFilterBtns = Array.from(doc.querySelectorAll('[data-filter-by-mos]'));
    const digCompBody = doc.getElementById('digcomp-matrix-body');
    const digCompSourceEl = doc.querySelector('[data-role="digcomp-source"]');
    const nvtNoteEl = doc.querySelector('[data-role="digcomp-nvt-text"]');
    const nvtListEl = doc.getElementById('digcomp-nvt-list');

    // 1. Render 4-level differentiation table
    if (diffTableBody) {
      diffTableBody.innerHTML = curr.LEVELS.map(function (lv) {
        return (
          '<tr>' +
          '<td><strong>' + escapeHtml(lv.shortLabel) + '</strong></td>' +
          '<td>' + escapeHtml(lv.qualificationLabel) + '</td>' +
          '<td>' + escapeHtml(lv.moduleCount + ' mod. · ' + lv.lessonCount + ' lessen (' + lv.totalMinutes + ' min)') + '</td>' +
          '<td>' + escapeHtml(lv.mboRaadNiveau + ' (' + lv.digCompRange + ')') + '</td>' +
          '<td>' + escapeHtml(lv.mosTrack) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    // 2. Populate Onderdeel & 17-Active DigComp filter dropdowns (ZERO forbidden codes)
    if (onderdeelSelect) {
      const opts = ['<option value="alle">Alle onderdelen (9)</option>'];
      for (let i = 0; i < curr.ONDERDELEN.length; i += 1) {
        const ond = curr.ONDERDELEN[i];
        opts.push('<option value="' + escapeAttr(ond.slug) + '">' + escapeHtml(ond.title) + '</option>');
      }
      onderdeelSelect.innerHTML = opts.join('');
    }

    if (digCompSelect && curr.DIGCOMP_MATRIX && Array.isArray(curr.DIGCOMP_MATRIX.competences)) {
      const opts = ['<option value="alle">Alle 17 actieve competenties</option>'];
      for (let c = 0; c < curr.DIGCOMP_MATRIX.competences.length; c += 1) {
        const comp = curr.DIGCOMP_MATRIX.competences[c];
        opts.push(
          '<option value="' + escapeAttr(comp.code) + '">' +
          escapeHtml(comp.code + ' — ' + comp.title) +
          '</option>'
        );
      }
      digCompSelect.innerHTML = opts.join('');
    }

    let allExpanded = false;
    let examOnly = false;
    let coupledClockLessonId = '';

    function syncCoupledClockButtons(coupledLessonObj) {
      coupledClockLessonId = coupledLessonObj && coupledLessonObj.id ? coupledLessonObj.id : '';
      if (!lessonsHost) {
        return;
      }
      const coupleBtns = lessonsHost.querySelectorAll('[data-couple-clock]');
      for (let i = 0; i < coupleBtns.length; i += 1) {
        const btn = coupleBtns[i];
        const isActive =
          coupledClockLessonId !== '' &&
          btn.getAttribute('data-couple-clock') === coupledClockLessonId;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.textContent = isActive ? 'Koppel aan lesklok ✓' : 'Koppel aan lesklok';
      }
    }

    function syncExamOnlyBtn() {
      if (examOnlyBtn) {
        examOnlyBtn.setAttribute('aria-pressed', examOnly ? 'true' : 'false');
      }
    }

    function renderLessonCards(lessons) {
      if (!lessonsHost) {
        return;
      }
      if (countEl) {
        countEl.textContent = lessons.length + ' van ' + curr.LESSONS.length + ' lessen weergegeven';
      }
      if (lessons.length === 0) {
        lessonsHost.innerHTML =
          '<div class="empty-state-card" role="status">' +
          '<p><strong>Geen lessen gevonden voor deze filtercombinatie.</strong></p>' +
          '<p>Pas de filters aan of klik op de knop hieronder om alle 125 lessen weer te tonen.</p>' +
          '<button type="button" class="btn btn--primary" data-action="empty-reset-filters">Alle 125 lessen tonen</button>' +
          '</div>';
        const emptyReset = lessonsHost.querySelector('[data-action="empty-reset-filters"]');
        if (emptyReset) {
          emptyReset.addEventListener('click', resetFilters);
        }
        return;
      }

      lessonsHost.innerHTML = lessons
        .map(function (lesson) {
          const appSvg = icons ? icons.appIcon(lesson.onderdeel, { size: 24 }) : '';
          const weekLabel = lesson.isExam ? 'Week 5 · Praktijkproef' : 'Week ' + lesson.week;
          const weekBadgeClass = lesson.isExam ? 'badge badge--red' : 'badge badge--neutral';
          const mosHtml = lesson.mosRefs
            .map(function (r) {
              return '<span class="badge badge--info">' + escapeHtml(r) + '</span>';
            })
            .join('');
          const digCompHtml = lesson.digCompRefs
            .map(function (r) {
              return '<span class="badge badge--neutral">' + escapeHtml('MBO Raad ' + r) + '</span>';
            })
            .join('');
          const ribbonText = lesson.lesopbouw
            .map(function (p) {
              return p.minuten + 'm ' + p.fase;
            })
            .join(' · ') + ' (Totaal: ' + lesson.durationMinutes + ' min)';

          const leerdoelenHtml = lesson.leerdoelen
            .map(function (ld) {
              return '<li>' + escapeHtml(ld) + '</li>';
            })
            .join('');

          const phasesHtml = lesson.lesopbouw
            .map(function (p) {
              return (
                '<li class="lesopbouw-item">' +
                '<span class="lesopbouw-item__min">' + escapeHtml(p.minuten + ' min') + '</span>' +
                '<div><strong>' + escapeHtml(p.fase) + ':</strong> ' + escapeHtml(p.beschrijving) + '</div>' +
                '</li>'
              );
            })
            .join('');

          const bpvList = Array.isArray(lesson.bpvReflectie) ? lesson.bpvReflectie : [];
          const bpvHtml = bpvList.length > 0
            ? '<div class="docent-bpv-box" data-role="docent-bpv-reflectie">' +
              '<h4 class="lesson-plan-details__heading">BPV-reflectievragen</h4>' +
              '<ul class="leerdoelen-list docent-bpv-list">' +
              bpvList.map(function (q) { return '<li>' + escapeHtml(q) + '</li>'; }).join('') +
              '</ul></div>'
            : '';

          const examLaunchUrl = lesson.playerUrl + (lesson.playerUrl.indexOf('?') === -1 ? '?mode=independent' : '&mode=independent');
          const isCoupled = coupledClockLessonId === lesson.id;

          return (
            '<article class="docent-lesson-card" data-lesson-id="' + escapeAttr(lesson.id) + '" data-level="' + lesson.level + '" data-onderdeel="' + escapeAttr(lesson.onderdeel) + '" data-week="' + lesson.week + '">' +
            '<div class="docent-lesson-card__top">' +
            '<div class="docent-lesson-card__badges">' +
            appSvg +
            '<span class="badge badge--accent">Niveau ' + lesson.level + ' · ' + escapeHtml(lesson.onderdeelLabel) + '</span>' +
            '<span class="' + weekBadgeClass + '">' + escapeHtml(weekLabel) + '</span>' +
            '<span class="badge badge--neutral">' + lesson.durationMinutes + ' min</span>' +
            '<span class="badge badge--neutral">' + escapeHtml(lesson.id) + '</span>' +
            '</div>' +
            '<div class="docent-lesson-card__actions">' +
            '<a class="btn btn--sm btn--primary" href="' + escapeAttr(lesson.playerUrl) + '">Open les &amp; game</a>' +
            '<a class="btn btn--sm btn--secondary no-print" href="' + escapeAttr(examLaunchUrl) + '">Start als Praktijkproef</a>' +
            (lesson.isExam
              ? '<a class="btn btn--sm btn--secondary no-print" data-variant-b-link="' + escapeAttr(lesson.id) + '" href="' + escapeAttr(lesson.playerUrl + '&variant=B') + '">Open Variant B (Herkansing)</a>'
              : '') +
            '<button type="button" class="btn btn--sm btn--secondary no-print" data-couple-clock="' + escapeAttr(lesson.id) + '" aria-pressed="' + (isCoupled ? 'true' : 'false') + '">' + (isCoupled ? 'Koppel aan lesklok ✓' : 'Koppel aan lesklok') + '</button>' +
            '<a class="btn btn--sm btn--secondary no-print" href="embed.html?lesson=' + escapeAttr(lesson.id) + '">Canvas embed-code</a>' +
            '</div></div>' +
            '<h3 class="docent-lesson-card__title">' + escapeHtml(lesson.title) + '</h3>' +
            '<p class="docent-lesson-card__subtitle">' + escapeHtml(lesson.subtitle) + '</p>' +
            '<div class="docent-lesson-card__tags">' + mosHtml + digCompHtml + '</div>' +
            '<div class="docent-lesson-card__ribbon">' + escapeHtml(ribbonText) + '</div>' +
            '<details class="lesson-plan-details"' + (allExpanded ? ' open' : '') + '>' +
            '<summary class="lesson-plan-details__summary">Bekijk volledig lesplan van 90 min, leerdoelen &amp; docenttips</summary>' +
            '<div class="lesson-plan-details__body">' +
            '<div><h4 class="lesson-plan-details__heading">Leerdoelen</h4><ul class="leerdoelen-list">' + leerdoelenHtml + '</ul></div>' +
            '<div><h4 class="lesson-plan-details__heading">Lesopbouw (90 minuten)</h4><ol class="lesopbouw-list">' + phasesHtml + '</ol><p class="lesopbouw-total">Totaal: ' + lesson.durationMinutes + ' minuten</p></div>' +
            bpvHtml +
            '<div class="docent-tip-box">' + (icons ? icons.uiIcon('lightbulb', { size: 18 }) : '') + '<div><strong>Docenttip:</strong> ' + escapeHtml(lesson.docenttips) + '</div></div>' +
            '<p class="docent-standalone-path">Vergrendeld Canvas-bestand: <code>' + escapeHtml(lesson.standaloneUrl + '?embed=true') + '</code></p>' +
            '</div></details>' +
            '</article>'
          );
        })
        .join('');
    }

    function applyFilters() {
      const matched = curr.filterLessons({
        level: levelSelect ? levelSelect.value : 'alle',
        onderdeel: onderdeelSelect ? onderdeelSelect.value : 'alle',
        week: weekSelect ? weekSelect.value : 'alle',
        examOnly,
        digCompCode: digCompSelect ? digCompSelect.value : 'alle',
        query: queryInput ? queryInput.value : '',
      });
      renderLessonCards(matched);
      return matched;
    }

    let searchDebounceTimer = null;

    function cancelSearchDebounce() {
      if (searchDebounceTimer !== null && typeof clearTimeout === 'function') {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
    }

    function resetFilters() {
      cancelSearchDebounce();
      examOnly = false;
      syncExamOnlyBtn();
      if (levelSelect) {
        levelSelect.value = 'alle';
      }
      if (onderdeelSelect) {
        onderdeelSelect.value = 'alle';
      }
      if (weekSelect) {
        weekSelect.value = 'alle';
      }
      if (digCompSelect) {
        digCompSelect.value = 'alle';
      }
      if (queryInput) {
        queryInput.value = '';
      }
      return applyFilters();
    }

    if (filterForm) {
      filterForm.addEventListener('submit', function (event) {
        event.preventDefault();
        cancelSearchDebounce();
        applyFilters();
      });
    }

    if (levelSelect) {
      levelSelect.addEventListener('change', function () {
        if (onderdeelSelect) {
          if (levelSelect.value === '1' && onderdeelSelect.value !== 'alle' && onderdeelSelect.value !== 'basis') {
            onderdeelSelect.value = 'alle';
          } else if (
            (levelSelect.value === '2' || levelSelect.value === '3' || levelSelect.value === '4') &&
            onderdeelSelect.value === 'basis'
          ) {
            onderdeelSelect.value = 'alle';
          }
        }
        applyFilters();
      });
    }
    if (onderdeelSelect) {
      onderdeelSelect.addEventListener('change', applyFilters);
    }
    if (weekSelect) {
      weekSelect.addEventListener('change', function () {
        if (weekSelect.value !== 'alle' && weekSelect.value !== '5' && examOnly) {
          examOnly = false;
          syncExamOnlyBtn();
        }
        applyFilters();
      });
    }
    if (digCompSelect) {
      digCompSelect.addEventListener('change', applyFilters);
    }
    if (queryInput) {
      queryInput.addEventListener('input', function () {
        cancelSearchDebounce();
        if (typeof setTimeout === 'function') {
          searchDebounceTimer = setTimeout(function () {
            searchDebounceTimer = null;
            applyFilters();
          }, 120);
        } else {
          applyFilters();
        }
      });
    }
    if (examOnlyBtn) {
      examOnlyBtn.addEventListener('click', function () {
        examOnly = !examOnly;
        syncExamOnlyBtn();
        if (examOnly && weekSelect && weekSelect.value !== 'alle' && weekSelect.value !== '5') {
          weekSelect.value = 'alle';
        }
        applyFilters();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }

    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', function () {
        allExpanded = !allExpanded;
        expandAllBtn.setAttribute('aria-pressed', allExpanded ? 'true' : 'false');
        expandAllBtn.textContent = allExpanded ? 'Alle lesplannen inklappen' : 'Alle lesplannen uitklappen';
        const detailsList = lessonsHost ? lessonsHost.querySelectorAll('.lesson-plan-details') : [];
        for (let i = 0; i < detailsList.length; i += 1) {
          detailsList[i].open = allExpanded;
        }
      });
    }

    if (printGuideBtn) {
      printGuideBtn.addEventListener('click', function () {
        try {
          if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          }
        } catch (_err) {}
      });
    }

    // Open all visible lesson details automatically when printing, restore after
    let prePrintOpenStates = [];
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeprint', function () {
        const detailsList = lessonsHost ? Array.from(lessonsHost.querySelectorAll('.lesson-plan-details')) : [];
        prePrintOpenStates = detailsList.map(function (d) { return d.open; });
        for (let i = 0; i < detailsList.length; i += 1) {
          detailsList[i].open = true;
        }
      });
      window.addEventListener('afterprint', function () {
        const detailsList = lessonsHost ? Array.from(lessonsHost.querySelectorAll('.lesson-plan-details')) : [];
        for (let i = 0; i < detailsList.length; i += 1) {
          if (i < prePrintOpenStates.length) {
            detailsList[i].open = prePrintOpenStates[i];
          }
        }
      });
    }

    // 2b. Hydrate & wire Section 3A MOS / MS Learn quick-filter buttons
    for (let m = 0; m < mosFilterBtns.length; m += 1) {
      const mBtn = mosFilterBtns[m];
      const mosCode = safeString(mBtn.getAttribute('data-filter-by-mos')).trim();
      if (!mosCode) {
        continue;
      }
      const mosCount = curr.filterLessons({ query: mosCode }).length;
      mBtn.textContent = mosCode + ' (' + mosCount + ' lessen)';
      mBtn.addEventListener('click', function () {
        cancelSearchDebounce();
        examOnly = false;
        syncExamOnlyBtn();
        if (levelSelect) {
          levelSelect.value = 'alle';
        }
        if (onderdeelSelect) {
          onderdeelSelect.value = 'alle';
        }
        if (weekSelect) {
          weekSelect.value = 'alle';
        }
        if (digCompSelect) {
          digCompSelect.value = 'alle';
        }
        if (queryInput) {
          queryInput.value = mosCode;
        }
        applyFilters();
        const targetSection = doc.getElementById('lesplannen-overzicht');
        if (targetSection && typeof targetSection.scrollIntoView === 'function') {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // 3. Render 17-competence active MBO Raad 3.1 / DigComp 3.0 Matrix
    if (curr.DIGCOMP_MATRIX) {
      if (digCompSourceEl) {
        digCompSourceEl.textContent = curr.DIGCOMP_MATRIX.source;
      }
      const domainById = Object.create(null);
      for (let d = 0; d < curr.DIGCOMP_MATRIX.domains.length; d += 1) {
        const dom = curr.DIGCOMP_MATRIX.domains[d];
        domainById[dom.id] = dom.title;
      }

      if (digCompBody) {
        digCompBody.innerHTML = curr.DIGCOMP_MATRIX.competences
          .map(function (comp) {
            const matchingCount = curr.filterLessons({ digCompCode: comp.code }).length;
            const domainTitle = domainById[comp.domainId] || '';
            return (
              '<tr data-digcomp-code="' + escapeAttr(comp.code) + '">' +
              '<td>' +
              '<span class="matrix-comp-code">' + escapeHtml(comp.code) + '</span>' +
              '<strong>' + escapeHtml(comp.title) + '</strong>' +
              '<span class="matrix-comp-domain">Domein ' + comp.domainId + ': ' + escapeHtml(domainTitle) + '</span>' +
              '</td>' +
              '<td><span class="matrix-level-pill">DigComp ' + escapeHtml(comp.digCompLevels.A) + '</span><br>' + escapeHtml(comp.niveauA) + '</td>' +
              '<td><span class="matrix-level-pill">DigComp ' + escapeHtml(comp.digCompLevels.B) + '</span><br>' + escapeHtml(comp.niveauB) + '</td>' +
              '<td><span class="matrix-level-pill">DigComp ' + escapeHtml(comp.digCompLevels.C) + '</span><br>' + escapeHtml(comp.niveauC) + '</td>' +
              '<td><button type="button" class="matrix-filter-btn" data-filter-by-digcomp="' + escapeAttr(comp.code) + '">' + escapeHtml(matchingCount + ' lessen') + '</button></td>' +
              '</tr>'
            );
          })
          .join('');

        const filterBtns = digCompBody.querySelectorAll('[data-filter-by-digcomp]');
        for (let b = 0; b < filterBtns.length; b += 1) {
          filterBtns[b].addEventListener('click', function () {
            const code = this.getAttribute('data-filter-by-digcomp');
            examOnly = false;
            syncExamOnlyBtn();
            if (levelSelect) {
              levelSelect.value = 'alle';
            }
            if (onderdeelSelect) {
              onderdeelSelect.value = 'alle';
            }
            if (weekSelect) {
              weekSelect.value = 'alle';
            }
            if (queryInput) {
              queryInput.value = '';
            }
            if (digCompSelect) {
              digCompSelect.value = code;
            }
            applyFilters();
            const targetSection = doc.getElementById('lesplannen-overzicht');
            if (targetSection && typeof targetSection.scrollIntoView === 'function') {
              targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }
      }

      // 4. Isolated nvt note (describes excluded competences by title without emitting forbidden numeric codes)
      if (nvtNoteEl) {
        nvtNoteEl.textContent =
          'Conform MBO Raad Servicedocument 3.1 (p. 11) zijn vier DigComp-competenties aangemerkt als niet van toepassing (nvt) voor de algemene mbo-beroepscontext en daarom uitgesloten van alle leskoppelingen (nettiquette is verweven in 2.2 en 2.4).';
      }
      if (nvtListEl && Array.isArray(curr.DIGCOMP_MATRIX.excludedNvt)) {
        nvtListEl.innerHTML = curr.DIGCOMP_MATRIX.excludedNvt
          .map(function (item) {
            return (
              '<li>' +
              '<span class="badge badge--neutral">nvt</span> ' +
              '<strong>' + escapeHtml(item.title) + ':</strong> ' +
              '<span>' + escapeHtml(item.reason) + '</span>' +
              '</li>'
            );
          })
          .join('');
      }
    }

    const clockCtrl = initDocentLessonClock(doc, syncCoupledClockButtons);
    if (lessonsHost && clockCtrl) {
      lessonsHost.addEventListener('click', function (event) {
        const target = event && event.target && typeof event.target.closest === 'function'
          ? event.target
          : null;
        if (!target) {
          return;
        }
        const coupleBtn = target.closest('[data-couple-clock]');
        if (!coupleBtn) {
          return;
        }
        const lid = safeString(coupleBtn.getAttribute('data-couple-clock')).trim();
        const targetLesson = lid && typeof curr.getLesson === 'function' ? curr.getLesson(lid) : null;
        if (!targetLesson) {
          return;
        }
        clockCtrl.coupleLesson(targetLesson);
        const clockSection = doc.getElementById('digibord-lesklok');
        if (clockSection && typeof clockSection.scrollIntoView === 'function') {
          clockSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    applyFilters();
    const classCtrl = initDocentClassOverview(doc, curr);

    return { applyFilters, resetFilters, clockCtrl, classCtrl };
  }

  // ===========================================================================
  // Page Controller 3: embed.html (1-Click Canvas LMS Embed Generator)
  // ===========================================================================
  function initEmbedPage(docArg) {
    const doc = docArg || (typeof document !== 'undefined' ? document : null);
    const curr = getCurriculum();
    const icons = getIcons();
    if (!doc || !curr) {
      return null;
    }

    hydrateStaticIcons(doc);
    initReadingComfort(doc, getStorage());

    const form = doc.getElementById('embed-generator-form');
    const levelSelect = doc.getElementById('embed-level');
    const onderdeelSelect = doc.getElementById('embed-onderdeel');
    const weekSelect = doc.getElementById('embed-week');
    const heightInput = doc.getElementById('embed-height');
    const baseUrlInput = doc.getElementById('embed-base-url');
    const resetBaseBtn = doc.querySelector('[data-action="reset-base-url"]');
    const modeSelect = doc.getElementById('embed-mode');
    const examModeInput = doc.getElementById('embed-exam-mode');
    const examNoteEl = doc.querySelector('[data-role="embed-exam-note"]');
    const sectorNoteEl = doc.querySelector('[data-role="embed-sector-note"]');
    const variantWrapEl = doc.querySelector('[data-panel="embed-variant-wrap"]');
    const variantNoteEl = doc.querySelector('[data-role="embed-variant-note"]');
    const variantButtons = Array.from(doc.querySelectorAll('[data-variant-pick]'));
    const codeOutput = doc.querySelector('[data-output="embed-code"]');
    const copyBtn = doc.querySelector('[data-action="copy-embed"]');
    const copyCanvasTemplateBtn = doc.querySelector('[data-action="copy-canvas-template"]');
    const copyStatus = doc.querySelector('[data-role="copy-status"]');
    const openPlayerLink = doc.querySelector('[data-action="open-player"]');
    const modulePackLabelEl = doc.querySelector('[data-role="module-pack-label"]');
    const modulePackListEl = doc.querySelector('[data-role="module-pack-list"]');
    const copyModuleLinksBtn = doc.querySelector('[data-action="copy-module-links"]');
    const modulePackStatusEl = doc.querySelector('[data-role="module-pack-status"]');
    const previewCard = doc.querySelector('[data-panel="embed-preview-card"]');
    const liveToggleBtn = doc.querySelector('[data-action="toggle-live-preview"]');
    const liveFrameWrap = doc.querySelector('[data-panel="embed-live-frame-wrap"]');
    const directUrlInput = doc.querySelector('[data-output="direct-url"]');
    const copyDirectBtn = doc.querySelector('[data-action="copy-direct-url"]');
    const downloadQrBtn = doc.querySelector('[data-action="download-qr-svg"]');
    const directCopyStatus = doc.querySelector('[data-role="direct-copy-status"]');
    const directUrlHint = doc.querySelector('[data-role="direct-url-hint"]');
    const qrContainer = doc.querySelector('[data-panel="embed-qr"]');
    const qrCaption = doc.querySelector('[data-role="embed-qr-caption"]');

    let livePreviewOpen = false;
    let currentQrSvg = '';
    let currentQrLessonId = 'n1-basis-w1';
    let selectedSector = 'algemeen';
    let selectedVariant = 'A';

    if (baseUrlInput) {
      const loc = typeof global.location !== 'undefined' ? global.location : null;
      const host = loc && typeof loc.hostname === 'string' ? loc.hostname.toLowerCase() : '';
      const isLocalOrigin =
        !loc ||
        loc.protocol === 'file:' ||
        host === '' ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '::1' ||
        host === '[::1]';
      baseUrlInput.value = isLocalOrigin ? '' : getDefaultBaseUrl(loc);
    }

    function populateOnderdeelOptions(level, preferredSlug) {
      if (!onderdeelSelect) {
        return 'basis';
      }
      const list = getOnderdelenForLevel(level, curr);
      onderdeelSelect.innerHTML = list
        .map(function (item) {
          return '<option value="' + escapeAttr(item.slug) + '">' + escapeHtml(item.title) + '</option>';
        })
        .join('');

      const slugs = list.map(function (x) { return x.slug; });
      const chosen = slugs.indexOf(preferredSlug) !== -1 ? preferredSlug : (slugs[0] || 'basis');
      onderdeelSelect.value = chosen;
      return chosen;
    }

    function populateWeekOptions(level, onderdeel, preferredWeek) {
      if (!weekSelect) {
        return 1;
      }
      const lessons = curr.getLessonsByModule(level, onderdeel);
      weekSelect.innerHTML = lessons
        .map(function (lesson) {
          const prefix = lesson.isExam ? 'Week 5 (Praktijkproef)' : 'Week ' + lesson.week;
          return (
            '<option value="' + lesson.week + '">' +
            escapeHtml(prefix + ' — ' + lesson.title) +
            '</option>'
          );
        })
        .join('');
      const wk = normalizeWeekNumber(preferredWeek) || 1;
      weekSelect.value = String(wk);
      return wk;
    }

    function getSelectedLesson() {
      const lvl = normalizeLevelNumber(levelSelect ? levelSelect.value : 1) || 1;
      const slug = onderdeelSelect ? onderdeelSelect.value : (lvl === 1 ? 'basis' : 'word');
      const wk = normalizeWeekNumber(weekSelect ? weekSelect.value : 1) || 1;
      return curr.getLesson('n' + lvl + '-' + slug + '-w' + wk) || curr.LESSONS[0];
    }

    function renderZero404Preview(lesson, embedUrl, height) {
      if (!previewCard || !lesson) {
        return;
      }
      const appSvg = icons ? icons.appIcon(lesson.onderdeel, { size: 30 }) : '';
      const lockSvg = icons ? icons.uiIcon('lock', { size: 15 }) : '';
      const rocvaLogoSvg = icons && typeof icons.rocvaLogo === 'function'
        ? icons.rocvaLogo({ variant: 'light', compact: true })
        : '';
      const examPill = lesson.isExam
        ? '<span class="badge badge--red">Week 5 · Praktijkproef (≥ 80% PDF-oefencertificaat)</span>'
        : '<span class="badge badge--neutral">Week ' + lesson.week + ' · 90 min</span>';

      const phasesHtml = lesson.lesopbouw
        .map(function (p) {
          return '<span class="badge badge--neutral">' + escapeHtml(p.minuten + 'm ' + p.fase) + '</span>';
        })
        .join('');

      const mosHtml = lesson.mosRefs
        .map(function (r) {
          return '<span class="badge badge--info">' + escapeHtml(r) + '</span>';
        })
        .join('');

      const leerdoelenItems = Array.isArray(lesson.leerdoelen)
        ? lesson.leerdoelen
            .map(function (ld) {
              return '<li>' + escapeHtml(ld) + '</li>';
            })
            .join('')
        : '';

      const leerdoelenHtml = leerdoelenItems
        ? '<div class="canvas-preview-leerdoelen" data-preview-field="leerdoelen">' +
          '<span class="canvas-preview-leerdoelen__title">Leerdoelen (voor Canvas-opdrachtomschrijving)</span>' +
          '<ul class="canvas-preview-leerdoelen__list">' + leerdoelenItems + '</ul>' +
          '</div>'
        : '';

      previewCard.setAttribute('data-onderdeel', lesson.onderdeel);
      previewCard.innerHTML =
        '<div class="canvas-chrome-bar">' +
        '<span class="canvas-chrome-bar__title">' + lockSvg + ' Canvas LMS Voorbeeld · Vergrendelde modus (?embed=true)</span>' +
        '<span>100% × ' + height + ' px</span>' +
        '</div>' +
        '<div class="canvas-preview-body">' +
        '<div class="canvas-preview-frame">' +
        '<div class="canvas-preview-brand">' + rocvaLogoSvg + '</div>' +
        '<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">' +
        appSvg +
        '<span class="badge badge--accent">MBO Niveau ' + lesson.level + ' · ' + escapeHtml(lesson.onderdeelLabel) + '</span>' +
        examPill +
        '</div>' +
        '<h3 style="margin: 0; font-size: var(--text-lg);">' + escapeHtml(lesson.title) + '</h3>' +
        '<p style="margin: 0; font-size: var(--text-sm); color: var(--roc-slate);">' + escapeHtml(lesson.subtitle) + '</p>' +
        leerdoelenHtml +
        '<div class="canvas-preview-phases">' + mosHtml + phasesHtml + '</div>' +
        '<div class="canvas-preview-url" data-preview-field="url">' + escapeHtml(embedUrl) + '</div>' +
        '<p style="margin: 0; font-size: var(--text-xs); color: var(--roc-success-text); font-weight: 700;">' +
        'Portaalheader en -footer worden automatisch verborgen in Canvas LMS. Voortgang blijft veilig werken met SafeStorage-fallback.' +
        '</p>' +
        '</div>' +
        '</div>';
    }

    function syncLiveIframe(lesson, height, examMode, sector, variant) {
      if (!liveFrameWrap) {
        return;
      }
      if (!livePreviewOpen || !lesson) {
        liveFrameWrap.hidden = true;
        liveFrameWrap.innerHTML = '';
        return;
      }
      const previewHeight = Math.min(height, 640);
      const examSuffix = examMode ? '&mode=independent' : '';
      const normSec = normalizePortalSector(sector);
      const sectorSuffix = normSec !== 'algemeen' ? '&sector=' + encodeURIComponent(normSec) : '';
      const variantSuffix = lesson.isExam && normalizePortalVariant(variant) === 'B' ? '&variant=B' : '';
      liveFrameWrap.hidden = false;
      liveFrameWrap.innerHTML =
        '<iframe class="embed-live-frame" src="' +
        escapeAttr('les.html?id=' + lesson.id + '&embed=true&lock=1' + examSuffix + sectorSuffix + variantSuffix) +
        '" title="' +
        escapeAttr('Live voorbeeld: ' + lesson.title) +
        '" style="height: ' + previewHeight + 'px;"></iframe>';
    }

    function setDirectCopyStatus(msg) {
      if (directCopyStatus) {
        directCopyStatus.textContent = msg;
      }
    }

    function updateDirectShare(lesson, baseUrl, mode, examMode, sector, variant) {
      const directUrl = buildDirectLessonUrl(lesson, baseUrl, mode, examMode, sector, variant);
      currentQrLessonId = lesson.id;
      if (directUrlInput) {
        directUrlInput.value = directUrl;
      }
      if (directUrlHint) {
        const isRelativeBase = !safeString(baseUrl).trim();
        directUrlHint.textContent = isRelativeBase
          ? 'Voor mobiele QR-scanners gebruikt de directe link automatisch de GitHub Pages-URL zolang Basis-URL leeg is.'
          : 'Deel deze directe link via Teams, e-mail of het digibord — opent vergrendeld zonder Canvas-iframe.';
      }
      const qrApi = global.O365 && global.O365.QrSvg ? global.O365.QrSvg : null;
      const svgMarkup = qrApi && typeof qrApi.renderSvg === 'function' && directUrl
        ? qrApi.renderSvg(directUrl, {
            size: 180,
            ecl: 'M',
            fg: '#1B1918',
            bg: '#FFFFFF',
            ariaLabel: 'QR-code voor directe link naar ' + lesson.title,
          })
        : '';
      currentQrSvg = svgMarkup;
      if (qrContainer) {
        qrContainer.innerHTML = svgMarkup ||
          '<p class="form-hint">QR-code kon niet worden gegenereerd voor deze URL-lengte.</p>';
      }
      if (downloadQrBtn) {
        downloadQrBtn.disabled = !svgMarkup;
      }
      if (qrCaption) {
        qrCaption.textContent =
          'Niveau ' + lesson.level + ' · Week ' + lesson.week + ' — ' + lesson.onderdeelLabel + ' (' + lesson.id + ')';
      }
    }

    function setModulePackStatus(msg) {
      if (modulePackStatusEl) {
        modulePackStatusEl.textContent = msg;
      }
    }

    function updateModulePack(lesson, baseUrl, mode, examMode, sector, variant) {
      const modLessons = curr.getLessonsByModule(lesson.level, lesson.onderdeel);
      if (modulePackLabelEl) {
        modulePackLabelEl.textContent =
          'Niveau ' + lesson.level + ' · ' + safeString(lesson.onderdeelLabel) + ' (5 weken × 90 min)';
      }
      if (modulePackListEl) {
        modulePackListEl.innerHTML = modLessons
          .map(function (mLesson) {
            const isActive = mLesson.id === lesson.id;
            const cls = isActive
              ? 'embed-module-pack__item embed-module-pack__item--active'
              : 'embed-module-pack__item';
            const wkText = mLesson.isExam ? 'Week 5 (Praktijkproef)' : 'Week ' + mLesson.week;
            const url = buildLessonEmbedUrl(mLesson, baseUrl, mode, examMode, sector, mLesson.isExam ? variant : 'A');
            return (
              '<li class="' + cls + '">' +
              '<span class="embed-module-pack__item-title">' +
              escapeHtml(wkText + ' — ' + mLesson.title) +
              '</span>' +
              '<span class="embed-module-pack__item-url">' +
              escapeHtml(url) +
              '</span>' +
              '</li>'
            );
          })
          .join('');
      }
    }

    function syncVariantButtonsUi() {
      for (let i = 0; i < variantButtons.length; i += 1) {
        const vb = variantButtons[i];
        const vCode = normalizePortalVariant(vb.getAttribute('data-variant-pick'));
        vb.setAttribute('aria-pressed', vCode === selectedVariant ? 'true' : 'false');
      }
    }

    function updateOutput() {
      const lesson = getSelectedLesson();
      if (!lesson) {
        return '';
      }
      const height = clampEmbedHeight(heightInput ? heightInput.value : DEFAULT_EMBED_HEIGHT);
      const baseUrl = baseUrlInput ? baseUrlInput.value : DEFAULT_BASE_URL;
      const mode = modeSelect ? modeSelect.value : 'standalone';
      const examMode = Boolean(examModeInput && examModeInput.checked);
      const sector = normalizePortalSector(selectedSector);
      const effVariant = lesson.isExam ? normalizePortalVariant(selectedVariant) : 'A';

      if (variantWrapEl) {
        variantWrapEl.hidden = !lesson.isExam;
      }
      syncVariantButtonsUi();

      if (examNoteEl) {
        if (lesson.isExam) {
          examNoteEl.hidden = false;
          examNoteEl.textContent = examMode
            ? 'Week 5 Praktijkproef geselecteerd met expliciete parameter &mode=independent in de embed-URL.'
            : 'Tip voor Week 5: Deze Praktijkproef start standaard al in Zelfstandig / Praktijkproef-modus (zonder extra parameter). Vink de optie alleen aan als je &mode=independent expliciet in de URL wilt opnemen.';
        } else {
          examNoteEl.hidden = true;
          examNoteEl.textContent = '';
        }
      }

      if (sectorNoteEl) {
        if (sector !== 'algemeen') {
          sectorNoteEl.hidden = false;
          sectorNoteEl.textContent = mode === 'player'
            ? 'Sectordomein actief (&sector=' + sector + ') in de Universele speler (les.html).'
            : 'Sectordomein actief (&sector=' + sector + '). Tip: kies bij punt 5 voor Universele speler (les.html) om het sectordomein ook direct in het Canvas-iframe te tonen.';
        } else {
          sectorNoteEl.hidden = true;
          sectorNoteEl.textContent = '';
        }
      }

      if (variantNoteEl) {
        if (lesson.isExam && effVariant === 'B') {
          variantNoteEl.hidden = false;
          variantNoteEl.textContent = mode === 'player'
            ? 'Variant B (Herkansing · nieuwe dataset) actief (&variant=B) in de Universele speler (les.html).'
            : 'Variant B actief (&variant=B). Tip: kies bij punt 5 voor Universele speler (les.html) zodat de nieuwe herkansing-dataset direct in Canvas laadt.';
        } else {
          variantNoteEl.hidden = true;
          variantNoteEl.textContent = '';
        }
      }

      const embedUrl = buildLessonEmbedUrl(lesson, baseUrl, mode, examMode, sector, effVariant);
      const snippet = buildEmbedSnippet({
        lesson,
        baseUrl,
        height,
        mode,
        examMode,
        sector,
        variant: effVariant,
      });

      if (codeOutput) {
        codeOutput.value = snippet;
      }
      if (openPlayerLink) {
        const sectorSuffix = sector !== 'algemeen' ? '&sector=' + encodeURIComponent(sector) : '';
        const variantSuffix = effVariant === 'B' ? '&variant=B' : '';
        openPlayerLink.href =
          'les.html?id=' + encodeURIComponent(lesson.id) + '&embed=true&lock=1' + (examMode ? '&mode=independent' : '') + sectorSuffix + variantSuffix;
      }
      renderZero404Preview(lesson, embedUrl, height);
      syncLiveIframe(lesson, height, examMode, sector, effVariant);
      updateDirectShare(lesson, baseUrl, mode, examMode, sector, effVariant);
      updateModulePack(lesson, baseUrl, mode, examMode, sector, effVariant);
      return snippet;
    }

    function setCopyStatus(msg) {
      if (copyStatus) {
        copyStatus.textContent = msg;
      }
    }

    function copyTextViaTempArea(text, successMsg, fallbackMsg, statusSetter) {
      if (!text) {
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          const p = navigator.clipboard.writeText(text);
          if (p && typeof p.then === 'function') {
            p.then(
              function () {
                statusSetter(successMsg);
              },
              function () {
                execTempCopy();
              }
            );
            return;
          }
        } catch (_err) {}
      }
      execTempCopy();

      function execTempCopy() {
        let ok = false;
        let tempArea = null;
        try {
          if (doc && typeof doc.createElement === 'function' && doc.body) {
            tempArea = doc.createElement('textarea');
            tempArea.value = text;
            tempArea.setAttribute('readonly', 'readonly');
            tempArea.style.position = 'fixed';
            tempArea.style.top = '-9999px';
            tempArea.style.left = '-9999px';
            doc.body.appendChild(tempArea);
            tempArea.focus();
            tempArea.select();
            if (typeof tempArea.setSelectionRange === 'function') {
              tempArea.setSelectionRange(0, text.length);
            }
            if (typeof doc.execCommand === 'function') {
              ok = Boolean(doc.execCommand('copy'));
            }
          }
        } catch (_err) {
          ok = false;
        } finally {
          if (tempArea && tempArea.parentNode) {
            tempArea.parentNode.removeChild(tempArea);
          }
        }
        statusSetter(ok ? successMsg : fallbackMsg);
      }
    }

    function copyEmbed() {
      const text = codeOutput ? codeOutput.value : updateOutput();
      if (!text) {
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          const p = navigator.clipboard.writeText(text);
          if (p && typeof p.then === 'function') {
            p.then(
              function () {
                setCopyStatus('Embed-code gekopieerd naar het klembord!');
              },
              function () {
                fallbackCopy();
              }
            );
            return;
          }
        } catch (_err) {}
      }
      fallbackCopy();

      function fallbackCopy() {
        let ok = false;
        if (codeOutput) {
          try {
            codeOutput.focus();
            codeOutput.select();
            if (typeof codeOutput.setSelectionRange === 'function') {
              codeOutput.setSelectionRange(0, text.length);
            }
            if (typeof doc.execCommand === 'function') {
              ok = Boolean(doc.execCommand('copy'));
            }
          } catch (_err) {}
        }
        setCopyStatus(
          ok
            ? 'Embed-code gekopieerd naar het klembord!'
            : 'Code geselecteerd — druk op Ctrl+C (of Cmd+C) om te kopiëren.'
        );
      }
    }

    function copyCanvasTemplate() {
      const lesson = getSelectedLesson();
      if (!lesson) {
        return;
      }
      const height = clampEmbedHeight(heightInput ? heightInput.value : DEFAULT_EMBED_HEIGHT);
      const baseUrl = baseUrlInput ? baseUrlInput.value : DEFAULT_BASE_URL;
      const mode = modeSelect ? modeSelect.value : 'standalone';
      const examMode = Boolean(examModeInput && examModeInput.checked);
      const htmlText = buildCanvasAssignmentHtml({
        lesson,
        baseUrl,
        height,
        mode,
        examMode,
        sector: selectedSector,
        variant: lesson.isExam ? selectedVariant : 'A',
      });
      copyTextViaTempArea(
        htmlText,
        'Canvas-opdrachttekst + embed-code (HTML) gekopieerd naar het klembord!',
        'Kopiëren geblokkeerd door browser — gebruik een HTTPS- of lokale omgeving voor klembordtoegang.',
        setCopyStatus
      );
    }

    function copyModuleLinks() {
      const lesson = getSelectedLesson();
      if (!lesson) {
        return;
      }
      const baseUrl = baseUrlInput ? baseUrlInput.value : DEFAULT_BASE_URL;
      const mode = modeSelect ? modeSelect.value : 'standalone';
      const examMode = Boolean(examModeInput && examModeInput.checked);
      const modLessons = curr.getLessonsByModule(lesson.level, lesson.onderdeel);
      const linksText = buildModuleWeekLinksText(modLessons, {
        baseUrl,
        mode,
        examMode,
        sector: selectedSector,
        variant: selectedVariant,
      });
      copyTextViaTempArea(
        linksText,
        'Alle 5 weeklinks van ' + safeString(lesson.onderdeelLabel) + ' gekopieerd naar het klembord!',
        'Kopiëren geblokkeerd door browser — selecteer de weeklinks hierboven handmatig.',
        setModulePackStatus
      );
    }

    function copyDirectUrl() {
      const text = directUrlInput ? directUrlInput.value : '';
      if (!text) {
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          const p = navigator.clipboard.writeText(text);
          if (p && typeof p.then === 'function') {
            p.then(
              function () {
                setDirectCopyStatus('Directe leslink gekopieerd naar het klembord!');
              },
              function () {
                fallbackCopyDirect();
              }
            );
            return;
          }
        } catch (_err) {}
      }
      fallbackCopyDirect();

      function fallbackCopyDirect() {
        let ok = false;
        if (directUrlInput) {
          try {
            directUrlInput.focus();
            directUrlInput.select();
            if (typeof directUrlInput.setSelectionRange === 'function') {
              directUrlInput.setSelectionRange(0, text.length);
            }
            if (typeof doc.execCommand === 'function') {
              ok = Boolean(doc.execCommand('copy'));
            }
          } catch (_err) {}
        }
        setDirectCopyStatus(
          ok
            ? 'Directe leslink gekopieerd naar het klembord!'
            : 'Link geselecteerd — druk op Ctrl+C (of Cmd+C) om te kopiëren.'
        );
      }
    }

    function downloadQrSvg() {
      if (!currentQrSvg) {
        setDirectCopyStatus('Geen QR-code beschikbaar om te downloaden.');
        return;
      }
      try {
        const fileName = 'qr-' + safeString(currentQrLessonId, 'les') + '.svg';
        const BlobCtor = global && typeof global.Blob === 'function' ? global.Blob : null;
        if (BlobCtor && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          const blob = new BlobCtor([currentQrSvg], { type: 'image/svg+xml;charset=utf-8' });
          const objUrl = URL.createObjectURL(blob);
          const dlLink = doc.createElement('a');
          dlLink.href = objUrl;
          dlLink.download = fileName;
          dlLink.style.display = 'none';
          doc.body.appendChild(dlLink);
          dlLink.click();
          if (dlLink.parentNode) {
            dlLink.parentNode.removeChild(dlLink);
          }
          if (typeof URL.revokeObjectURL === 'function') {
            if (typeof setTimeout === 'function') {
              setTimeout(function () {
                try {
                  URL.revokeObjectURL(objUrl);
                } catch (_revErr) {}
              }, 1000);
            } else {
              URL.revokeObjectURL(objUrl);
            }
          }
          setDirectCopyStatus('QR-code gedownload als ' + fileName + '.');
        } else {
          setDirectCopyStatus('Downloaden wordt niet ondersteund door deze browser.');
        }
      } catch (_err) {
        setDirectCopyStatus('Kon het SVG-bestand niet aanmaken.');
      }
    }

    // Check optional ?lesson=<id> query param preselection
    let initLevel = 1;
    let initOnderdeel = 'basis';
    let initWeek = 1;
    if (typeof global.location !== 'undefined' && typeof global.location.search === 'string') {
      try {
        const params = new URLSearchParams(global.location.search);
        const lessonParam = params.get('lesson') || params.get('id');
        const found = lessonParam ? curr.getLesson(lessonParam) : null;
        if (found) {
          initLevel = found.level;
          initOnderdeel = found.onderdeel;
          initWeek = found.week;
        }
        if (params.get('variant')) {
          selectedVariant = normalizePortalVariant(params.get('variant'));
        }
      } catch (_err) {}
    }

    if (levelSelect) {
      levelSelect.value = String(initLevel);
    }
    const chosenSlug = populateOnderdeelOptions(initLevel, initOnderdeel);
    populateWeekOptions(initLevel, chosenSlug, initWeek);

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        updateOutput();
      });
    }

    if (levelSelect) {
      levelSelect.addEventListener('change', function () {
        const prevSlug = onderdeelSelect ? onderdeelSelect.value : 'basis';
        const prevWeek = weekSelect ? weekSelect.value : 1;
        const newLevel = normalizeLevelNumber(levelSelect.value) || 1;
        const nextSlug = populateOnderdeelOptions(newLevel, prevSlug);
        populateWeekOptions(newLevel, nextSlug, prevWeek);
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (onderdeelSelect) {
      onderdeelSelect.addEventListener('change', function () {
        const curLevel = normalizeLevelNumber(levelSelect ? levelSelect.value : 1) || 1;
        const prevWeek = weekSelect ? weekSelect.value : 1;
        populateWeekOptions(curLevel, onderdeelSelect.value, prevWeek);
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (weekSelect) {
      weekSelect.addEventListener('change', function () {
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (heightInput) {
      heightInput.addEventListener('input', updateOutput);
      heightInput.addEventListener('blur', function () {
        heightInput.value = String(clampEmbedHeight(heightInput.value));
        updateOutput();
      });
    }
    if (baseUrlInput) {
      baseUrlInput.addEventListener('input', function () {
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (resetBaseBtn && baseUrlInput) {
      resetBaseBtn.addEventListener('click', function () {
        baseUrlInput.value = DEFAULT_BASE_URL;
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (modeSelect) {
      modeSelect.addEventListener('change', function () {
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (examModeInput) {
      examModeInput.addEventListener('change', function () {
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    for (let vi = 0; vi < variantButtons.length; vi += 1) {
      variantButtons[vi].addEventListener('click', function (ev) {
        selectedVariant = normalizePortalVariant(ev.currentTarget.getAttribute('data-variant-pick'));
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', copyEmbed);
    }
    if (copyCanvasTemplateBtn) {
      copyCanvasTemplateBtn.addEventListener('click', copyCanvasTemplate);
    }
    if (copyModuleLinksBtn) {
      copyModuleLinksBtn.addEventListener('click', copyModuleLinks);
    }
    if (copyDirectBtn) {
      copyDirectBtn.addEventListener('click', copyDirectUrl);
    }
    if (downloadQrBtn) {
      downloadQrBtn.addEventListener('click', downloadQrSvg);
    }
    if (liveToggleBtn) {
      liveToggleBtn.addEventListener('click', function () {
        livePreviewOpen = !livePreviewOpen;
        liveToggleBtn.setAttribute('aria-expanded', livePreviewOpen ? 'true' : 'false');
        liveToggleBtn.textContent = livePreviewOpen
          ? 'Sluit live iframe-voorbeeld'
          : 'Laad live iframe-voorbeeld';
        updateOutput();
      });
    }

    const sp = getSectorProfiles();
    const initialEmbedSector =
      sp && typeof sp.parseSectorFromSearch === 'function' ? (sp.parseSectorFromSearch() || 'algemeen') : 'algemeen';
    selectedSector = normalizePortalSector(initialEmbedSector);
    initSectorBar(doc, {
      persist: false,
      embedMode: true,
      syncSandboxLinks: false,
      initialSector: selectedSector,
      onChange: function (nextSector) {
        selectedSector = normalizePortalSector(nextSector);
        setCopyStatus('');
        setDirectCopyStatus('');
        setModulePackStatus('');
        updateOutput();
      },
    });

    updateOutput();

    return {
      updateOutput,
      copyEmbed,
      copyCanvasTemplate,
      copyModuleLinks,
      copyDirectUrl,
      downloadQrSvg,
    };
  }

  function autoInit(docArg) {
    const doc = docArg || (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.body) {
      return null;
    }
    const page = safeString(doc.body.getAttribute('data-page')).trim().toLowerCase();
    if (page === 'portal') {
      return initPortalPage(doc);
    }
    if (page === 'docent') {
      return initDocentPage(doc);
    }
    if (page === 'embed') {
      return initEmbedPage(doc);
    }
    return null;
  }

  const PortalApp = Object.freeze({
    DEFAULT_BASE_URL,
    DEFAULT_EMBED_HEIGHT,
    MIN_EMBED_HEIGHT,
    MAX_EMBED_HEIGHT,
    APP_FILTER_OPTIONS,
    ENGINE_TO_APP_SLUG,
    LESSON_CLOCK_PHASES,
    escapeHtml,
    escapeAttr,
    normalizeBaseUrl,
    getDefaultBaseUrl,
    getOnderdelenForLevel,
    buildLessonEmbedUrl,
    buildEmbedSnippet,
    buildDirectLessonUrl,
    buildCanvasAssignmentHtml,
    buildModuleWeekLinksText,
    getLessonAppSlugs,
    lessonMatchesAppFilter,
    normalizeReadingPrefs,
    applyReadingPrefsToDocument,
    initSectorBar,
    initInstapscan,
    createLessonClockState,
    formatClockTime,
    getClockTotalRemaining,
    advanceClockSecond,
    jumpToClockPhase,
    resetClockState,
    parseStudentBackupForClass,
    computeClassOverview,
    buildDemoClassBackups,
    sanitizeCsvCell,
    buildClassOverviewCsv,
    formatDutchDate,
    computeOverallStats,
    isIncompletePartialResult,
    resolveModuleSmartCta,
    getResumeLesson,
    getNextRecommendedLesson,
    collectPortalAttentionPoints,
    matchesPortalSearch,
    parseInitialLevel,
    initPortalPage,
    initDocentPage,
    initEmbedPage,
    autoInit,
  });

  global.O365 = global.O365 || {};
  global.O365.PortalApp = PortalApp;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        autoInit(document);
      });
    } else {
      autoInit(document);
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PortalApp;
  }
})(typeof window !== 'undefined' ? window : globalThis);
