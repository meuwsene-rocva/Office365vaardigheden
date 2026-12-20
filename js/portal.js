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

  function buildLessonEmbedUrl(lessonOrOptions, baseUrlArg, modeArg, examModeArg) {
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

    if (isPlayer) {
      const lessonId = 'n' + lvl + '-' + slug + '-w' + wk;
      return base + 'les.html?id=' + lessonId + '&embed=true&lock=1' + examSuffix;
    }

    if (lvl === 1) {
      return base + 'lessen/niveau-1/week-' + wk + '.html?embed=true' + examSuffix;
    }
    return base + 'lessen/niveau-' + lvl + '/' + slug + '/week-' + wk + '.html?embed=true' + examSuffix;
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
    const src = buildLessonEmbedUrl(
      {
        level: lessonObj.level,
        onderdeel: lessonObj.onderdeel,
        week: lessonObj.week,
        baseUrl: options.baseUrl,
        mode: options.mode,
        examMode: Boolean(options.examMode),
      },
      options.baseUrl,
      options.mode,
      Boolean(options.examMode)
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

  function getNextRecommendedLesson(storage, curriculum) {
    const curr = curriculum || getCurriculum();
    if (!curr || !storage || typeof storage.getAllResults !== 'function') {
      return null;
    }
    const allResults = storage.getAllResults();
    if (!allResults || typeof allResults !== 'object') {
      return null;
    }
    const recent = getResumeLesson(storage, curr);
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
          return {
            mode: 'next',
            lesson: cand,
            previousLesson: recent.lesson,
            previousResult: recent.result,
            retryLessons,
          };
        }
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
    const filterSummaryEl = doc.querySelector('[data-role="portal-filter-summary"]');
    const portalSearchInput = doc.getElementById('portal-search-input');
    const attentionPanel = doc.querySelector('[data-panel="attention-points"]');
    const attentionListEl = doc.querySelector('[data-role="attention-points-list"]');
    const retryJumpBtn = doc.querySelector('[data-action="jump-retry-filter"]');
    const lessonSearchMap = new Map();
    let activeFilter = 'alle';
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

      // Module cards & passport rows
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
      const allResults = storage && typeof storage.getAllResults === 'function' ? storage.getAllResults() : {};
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
          statusEl.className = 'lesson-link__status lesson-link__status--open';
          statusEl.textContent = 'Start';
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

      const displayQuery = portalSearchInput ? safeString(portalSearchInput.value).trim() : '';
      const rawQuery = displayQuery.toLowerCase();
      const searchTokens = rawQuery ? rawQuery.split(/\s+/) : [];
      const hasActiveFilter = activeFilter !== 'alle' || searchTokens.length > 0;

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
        let msgHtml;
        if (jumpButtons.length > 0) {
          msgHtml =
            'Geen lessen gevonden op Niveau ' +
            p +
            (displayQuery ? ' voor "' + escapeHtml(displayQuery) + '"' : '') +
            '. Wel gevonden in een ander MBO-niveau:';
        } else if (displayQuery) {
          msgHtml = 'Geen lessen gevonden voor "' + escapeHtml(displayQuery) + '" met het huidige filter.';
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
          activeFilter = 'alle';
          if (portalSearchInput) {
            portalSearchInput.value = '';
          }
          applyPortalFilter();
          if (portalStatus) {
            portalStatus.textContent = 'Filters en zoekopdracht zijn gewist.';
          }
          if (portalSearchInput && typeof portalSearchInput.focus === 'function') {
            portalSearchInput.focus();
          }
        }
      });
    }

    if (retryJumpBtn) {
      retryJumpBtn.addEventListener('click', function () {
        activeFilter = 'retry';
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

    return { activateLevel, refreshProgress };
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

    applyFilters();

    return { applyFilters, resetFilters };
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
    const codeOutput = doc.querySelector('[data-output="embed-code"]');
    const copyBtn = doc.querySelector('[data-action="copy-embed"]');
    const copyStatus = doc.querySelector('[data-role="copy-status"]');
    const openPlayerLink = doc.querySelector('[data-action="open-player"]');
    const previewCard = doc.querySelector('[data-panel="embed-preview-card"]');
    const liveToggleBtn = doc.querySelector('[data-action="toggle-live-preview"]');
    const liveFrameWrap = doc.querySelector('[data-panel="embed-live-frame-wrap"]');

    let livePreviewOpen = false;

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

    function syncLiveIframe(lesson, height, examMode) {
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
      liveFrameWrap.hidden = false;
      liveFrameWrap.innerHTML =
        '<iframe class="embed-live-frame" src="' +
        escapeAttr('les.html?id=' + lesson.id + '&embed=true&lock=1' + examSuffix) +
        '" title="' +
        escapeAttr('Live voorbeeld: ' + lesson.title) +
        '" style="height: ' + previewHeight + 'px;"></iframe>';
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

      const embedUrl = buildLessonEmbedUrl(lesson, baseUrl, mode, examMode);
      const snippet = buildEmbedSnippet({
        lesson,
        baseUrl,
        height,
        mode,
        examMode,
      });

      if (codeOutput) {
        codeOutput.value = snippet;
      }
      if (openPlayerLink) {
        openPlayerLink.href =
          'les.html?id=' + encodeURIComponent(lesson.id) + '&embed=true&lock=1' + (examMode ? '&mode=independent' : '');
      }
      renderZero404Preview(lesson, embedUrl, height);
      syncLiveIframe(lesson, height, examMode);
      return snippet;
    }

    function setCopyStatus(msg) {
      if (copyStatus) {
        copyStatus.textContent = msg;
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
        updateOutput();
      });
    }
    if (onderdeelSelect) {
      onderdeelSelect.addEventListener('change', function () {
        const curLevel = normalizeLevelNumber(levelSelect ? levelSelect.value : 1) || 1;
        const prevWeek = weekSelect ? weekSelect.value : 1;
        populateWeekOptions(curLevel, onderdeelSelect.value, prevWeek);
        setCopyStatus('');
        updateOutput();
      });
    }
    if (weekSelect) {
      weekSelect.addEventListener('change', function () {
        setCopyStatus('');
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
      baseUrlInput.addEventListener('input', updateOutput);
    }
    if (resetBaseBtn && baseUrlInput) {
      resetBaseBtn.addEventListener('click', function () {
        baseUrlInput.value = DEFAULT_BASE_URL;
        setCopyStatus('');
        updateOutput();
      });
    }
    if (modeSelect) {
      modeSelect.addEventListener('change', function () {
        setCopyStatus('');
        updateOutput();
      });
    }
    if (examModeInput) {
      examModeInput.addEventListener('change', function () {
        setCopyStatus('');
        updateOutput();
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener('click', copyEmbed);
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

    updateOutput();

    return { updateOutput, copyEmbed };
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
    escapeHtml,
    escapeAttr,
    normalizeBaseUrl,
    getDefaultBaseUrl,
    getOnderdelenForLevel,
    buildLessonEmbedUrl,
    buildEmbedSnippet,
    formatDutchDate,
    computeOverallStats,
    isIncompletePartialResult,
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
