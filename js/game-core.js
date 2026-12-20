(function (global) {
  'use strict';

  const PASS_THRESHOLD = 80;
  const ERROR_PENALTY = 5;
  const REQUIRED_LESSON_MINUTES = 90;
  const AUDIO_MUTE_KEY = 'audio_muted';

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

  const UNSAFE_KEYS = new Set([
    '__proto__',
    'constructor',
    'prototype',
    'tostring',
    'valueof',
    'hasownproperty',
    'isprototypeof',
    'propertyisenumerable',
    'tolocalestring',
    '__definegetter__',
    '__definesetter__',
    '__lookupgetter__',
    '__lookupsetter__',
  ]);

  const ENGINE_KEY_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
  const LESSON_ID_RE = /^[a-z0-9][a-z0-9_-]{0,80}$/;
  const RELATIVE_ASSET_RE = /^(?:js|css|assets)\/(?:[a-z0-9_-]+\/)*[a-z0-9][a-z0-9_-]*\.(?:js|css)$/i;

  const ENGINES = Object.create(null);
  const LESSONS = Object.create(null);
  const loadedScriptPromises = new Map();
  const loadedStylePromises = new Map();

  let activeShellInstance = null;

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

  function safeFiniteNumber(value, fallback) {
    const def = typeof fallback === 'number' && Number.isFinite(fallback) ? fallback : 0;
    if (
      value === null ||
      value === undefined ||
      typeof value === 'boolean' ||
      typeof value === 'symbol'
    ) {
      return def;
    }
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : def;
    }
    if (typeof value === 'string' && value.trim() === '') {
      return def;
    }
    try {
      const n = Number(value);
      return Number.isFinite(n) ? n : def;
    } catch (_err) {
      return def;
    }
  }

  function isPlainObject(value) {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value));
  }

  function isSafeKey(key) {
    return typeof key === 'string' && key.length > 0 && !UNSAFE_KEYS.has(key.toLowerCase());
  }

  function normalizeEngineKey(name) {
    if (typeof name !== 'string') {
      return '';
    }
    const cleaned = name.trim().toLowerCase();
    if (!isSafeKey(cleaned) || !ENGINE_KEY_RE.test(cleaned)) {
      return '';
    }
    return cleaned;
  }

  function normalizeLessonKey(id) {
    if (typeof id !== 'string') {
      return '';
    }
    const cleaned = id.trim().toLowerCase();
    if (!isSafeKey(cleaned) || !LESSON_ID_RE.test(cleaned)) {
      return '';
    }
    return cleaned;
  }

  function escapeHtml(value) {
    const str = safeString(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatShortcutsHtml(escapedText) {
    const text = safeString(escapedText);
    if (!text) {
      return '';
    }
    return text.replace(
      /\b((?:Ctrl|Alt|Shift)(?:\+(?:Ctrl|Alt|Shift))*\+(?:F1[0-2]|F[1-9]|[A-Z0-9]|Enter|Tab|Esc|Del|Backspace|Home|End|Space)|F1[0-2]|F[1-9]|Esc|Tab|Enter)\b/g,
      '<kbd>$1</kbd>'
    );
  }

  function sanitizeRoot(rawRoot) {
    if (typeof rawRoot !== 'string') {
      return '';
    }
    const raw = rawRoot.trim();
    if (raw === '' || raw === '.' || raw === './') {
      return '';
    }
    if (
      raw.indexOf(':') !== -1 ||
      raw.indexOf('//') !== -1 ||
      raw.indexOf('\\') !== -1 ||
      raw.indexOf('?') !== -1 ||
      raw.indexOf('#') !== -1 ||
      raw.indexOf('%') !== -1 ||
      raw.indexOf('@') !== -1 ||
      /\s/.test(raw) ||
      raw.startsWith('/')
    ) {
      return '';
    }
    const normalized = raw.endsWith('/') ? raw : raw + '/';
    if (normalized === '../../' || normalized === '../../../') {
      return normalized;
    }
    return '';
  }

  function isSafeRelativeAssetPath(assetPath) {
    if (typeof assetPath !== 'string' || assetPath.length === 0 || assetPath !== assetPath.trim()) {
      return false;
    }
    if (assetPath.indexOf('..') !== -1 || assetPath.indexOf('//') !== -1) {
      return false;
    }
    return RELATIVE_ASSET_RE.test(assetPath);
  }

  function registerEngine(name, impl) {
    const key = normalizeEngineKey(name);
    if (!key || !impl || typeof impl !== 'object' || typeof impl.mount !== 'function') {
      return false;
    }
    ENGINES[key] = impl;
    return true;
  }

  function getEngine(name) {
    const key = normalizeEngineKey(name);
    if (!key) {
      return null;
    }
    return Object.prototype.hasOwnProperty.call(ENGINES, key) ? ENGINES[key] : null;
  }

  function registerLessons(lessonArray) {
    let items;
    if (Array.isArray(lessonArray)) {
      items = lessonArray;
    } else if (isPlainObject(lessonArray)) {
      items = [lessonArray];
    } else {
      return 0;
    }
    let count = 0;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!isPlainObject(item)) {
        continue;
      }
      const key = normalizeLessonKey(item.id);
      if (!key) {
        continue;
      }
      LESSONS[key] = item;
      count += 1;
    }
    return count;
  }

  function getLessonDefinition(id) {
    const key = normalizeLessonKey(id);
    if (!key) {
      return null;
    }
    return Object.prototype.hasOwnProperty.call(LESSONS, key) ? LESSONS[key] : null;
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

  function detectModes(env) {
    const cfg = isPlainObject(env) ? env : {};
    let search = '';
    if (typeof cfg.search === 'string') {
      search = cfg.search;
    } else if (typeof global.location !== 'undefined' && global.location && typeof global.location.search === 'string') {
      search = global.location.search;
    }

    let bodyDataset = {};
    if (isPlainObject(cfg.bodyDataset)) {
      bodyDataset = cfg.bodyDataset;
    } else if (typeof document !== 'undefined' && document.body && document.body.dataset) {
      bodyDataset = document.body.dataset;
    }

    let embedVal = '';
    let lockVal = '';
    let modeVal = '';
    let examVal = '';
    try {
      const params = new URLSearchParams(search);
      embedVal = safeString(params.get('embed')).trim().toLowerCase();
      lockVal = safeString(params.get('lock')).trim().toLowerCase();
      modeVal = safeString(params.get('mode')).trim().toLowerCase();
      examVal = safeString(params.get('exam')).trim().toLowerCase();
    } catch (_err) {}

    const embedParam = embedVal === 'true' || embedVal === '1';
    const lockParam = lockVal === 'true' || lockVal === '1';
    const examParam = examVal === 'true' || examVal === '1';
    const bodyPracticeVal = safeString(bodyDataset.practiceMode).trim().toLowerCase();
    let practiceModeParam = '';
    if (
      modeVal === 'independent' ||
      modeVal === 'exam' ||
      modeVal === 'zelfstandig' ||
      examParam
    ) {
      practiceModeParam = 'independent';
    } else if (modeVal === 'guided' || modeVal === 'oefen') {
      practiceModeParam = 'guided';
    } else if (bodyPracticeVal === 'independent') {
      practiceModeParam = 'independent';
    } else if (bodyPracticeVal === 'guided') {
      practiceModeParam = 'guided';
    }

    const bodyEmbedVal = safeString(bodyDataset.embed).trim().toLowerCase();
    const bodyLockedVal = safeString(bodyDataset.locked).trim().toLowerCase();
    const bodyEmbed = bodyEmbedVal === 'true' || bodyEmbedVal === '1';
    const bodyLocked = bodyLockedVal === 'true' || bodyLockedVal === '1';

    let isInIframe = false;
    if (typeof cfg.isInIframe === 'boolean') {
      isInIframe = cfg.isInIframe;
    } else if (typeof cfg.inIframe === 'boolean') {
      isInIframe = cfg.inIframe;
    } else {
      const winObj = cfg.win !== undefined ? cfg.win : (typeof window !== 'undefined' ? window : null);
      if (winObj) {
        try {
          isInIframe = winObj.self !== winObj.top;
        } catch (_secErr) {
          isInIframe = true;
        }
      }
    }

    const isEmbed = Boolean(embedParam || bodyEmbed || isInIframe);
    const isLocked = Boolean(bodyLocked || lockParam || isEmbed);

    return {
      isEmbed,
      isLocked,
      embed: isEmbed,
      locked: isLocked,
      isInIframe,
      embedParam,
      lockParam,
      examParam,
      practiceModeParam,
      bodyEmbed,
      bodyLocked,
    };
  }

  function resolveLessonId(env) {
    const cfg = isPlainObject(env) ? env : {};
    let bodyDataset = {};
    if (isPlainObject(cfg.bodyDataset)) {
      bodyDataset = cfg.bodyDataset;
    } else if (typeof document !== 'undefined' && document.body && document.body.dataset) {
      bodyDataset = document.body.dataset;
    }

    const fromBody = safeString(bodyDataset.lessonId).trim();
    if (fromBody.length > 0) {
      const normalizedBody = normalizeLessonKey(fromBody);
      return {
        lessonId: normalizedBody,
        rawId: fromBody.slice(0, 100),
        source: 'body',
        isValidKey: normalizedBody.length > 0,
      };
    }

    let search = '';
    if (typeof cfg.search === 'string') {
      search = cfg.search;
    } else if (typeof global.location !== 'undefined' && global.location && typeof global.location.search === 'string') {
      search = global.location.search;
    }

    let fromQuery = '';
    try {
      const params = new URLSearchParams(search);
      fromQuery = safeString(params.get('id')).trim();
    } catch (_err) {}

    if (fromQuery.length > 0) {
      const normalizedQuery = normalizeLessonKey(fromQuery);
      return {
        lessonId: normalizedQuery,
        rawId: fromQuery.slice(0, 100),
        source: 'query',
        isValidKey: normalizedQuery.length > 0,
      };
    }

    return {
      lessonId: '',
      rawId: '',
      source: 'none',
      isValidKey: false,
    };
  }

  function validateLesopbouw(lesopbouw) {
    if (!Array.isArray(lesopbouw)) {
      return { valid: false, totalMinutes: 0, phaseCount: 0, phases: [] };
    }
    const phases = [];
    let totalMinutes = 0;
    for (let i = 0; i < lesopbouw.length; i += 1) {
      const p = lesopbouw[i];
      if (!isPlainObject(p)) {
        continue;
      }
      const mins = safeFiniteNumber(p.minuten, 0);
      const safeMins = mins > 0 ? Math.round(mins) : 0;
      totalMinutes += safeMins;
      phases.push({
        fase: safeString(p.fase).trim() || 'Fase ' + (i + 1),
        minuten: safeMins,
        beschrijving: safeString(p.beschrijving).trim(),
      });
    }
    return {
      valid: phases.length === 5 && totalMinutes === REQUIRED_LESSON_MINUTES,
      totalMinutes,
      phaseCount: phases.length,
      phases,
    };
  }

  function resolveLessonMeta(lessonId, curriculum, lessonsRegistry) {
    const key = normalizeLessonKey(lessonId);
    if (!key) {
      return null;
    }
    const reg = lessonsRegistry || LESSONS;
    const curr = curriculum || (global.O365 && global.O365.CURRICULUM) || null;
    const def = reg && Object.prototype.hasOwnProperty.call(reg, key) ? reg[key] : null;
    const meta = curr && typeof curr.getLesson === 'function' ? curr.getLesson(key) : null;

    if (!def && !meta) {
      return null;
    }

    const base = meta || {};
    const full = def || {};
    const mergedLesopbouw = Array.isArray(full.lesopbouw) && full.lesopbouw.length > 0
      ? full.lesopbouw.map(function (p) { return Object.assign({}, p); })
      : Array.isArray(base.lesopbouw)
        ? base.lesopbouw.map(function (p) { return Object.assign({}, p); })
        : [];

    const missions = Array.isArray(full.missions) ? full.missions : [];
    const enginesList = [];
    const seenEngines = new Set();
    for (let i = 0; i < missions.length; i += 1) {
      const eKey = normalizeEngineKey(missions[i] && missions[i].engine);
      if (eKey && !seenEngines.has(eKey)) {
        seenEngines.add(eKey);
        enginesList.push(eKey);
      }
    }
    if (enginesList.length === 0 && Array.isArray(base.engines)) {
      for (let j = 0; j < base.engines.length; j += 1) {
        const bKey = normalizeEngineKey(base.engines[j]);
        if (bKey && !seenEngines.has(bKey)) {
          seenEngines.add(bKey);
          enginesList.push(bKey);
        }
      }
    }

    const fullDuration = safeFiniteNumber(full.durationMinutes, 0);
    const baseDuration = safeFiniteNumber(base.durationMinutes, 0);
    const resolvedDuration =
      fullDuration > 0
        ? Math.round(fullDuration)
        : baseDuration > 0
          ? Math.round(baseDuration)
          : REQUIRED_LESSON_MINUTES;

    return {
      id: key,
      level:
        typeof full.level === 'number' && Number.isFinite(full.level)
          ? full.level
          : typeof base.level === 'number' && Number.isFinite(base.level)
            ? base.level
            : 1,
      onderdeel: safeString(full.onderdeel || base.onderdeel || 'basis').trim().toLowerCase(),
      onderdeelLabel: safeString(full.onderdeelLabel || base.onderdeelLabel || 'Microsoft 365 (Office 365)'),
      week:
        typeof full.week === 'number' && Number.isFinite(full.week)
          ? full.week
          : typeof base.week === 'number' && Number.isFinite(base.week)
            ? base.week
            : 1,
      isExam: typeof full.isExam === 'boolean' ? full.isExam : Boolean(base.isExam || (full.week === 5) || (base.week === 5)),
      title: safeString(full.title || base.title || 'Praktijkles Microsoft 365 (Office 365)'),
      subtitle: safeString(full.subtitle || base.subtitle || ''),
      durationMinutes: resolvedDuration,
      accentColor: safeString(full.accentColor || base.accentColor || '#ED1A3B'),
      engines: enginesList,
      primaryEngine: enginesList[0] || safeString(base.primaryEngine || ''),
      mosRefs: Array.isArray(full.mosRefs) ? full.mosRefs.slice() : (Array.isArray(base.mosRefs) ? base.mosRefs.slice() : []),
      digCompRefs: Array.isArray(full.digCompRefs) ? full.digCompRefs.slice() : (Array.isArray(base.digCompRefs) ? base.digCompRefs.slice() : []),
      leerdoelen: Array.isArray(full.leerdoelen) ? full.leerdoelen.slice() : (Array.isArray(base.leerdoelen) ? base.leerdoelen.slice() : []),
      lesopbouw: mergedLesopbouw,
      spiekbriefje: Array.isArray(full.spiekbriefje) ? full.spiekbriefje.slice() : [],
      docenttips: safeString(full.docenttips || base.docenttips || ''),
      bpvReflectie: Array.isArray(full.bpvReflectie) ? full.bpvReflectie.slice() : [],
      missions,
      standaloneUrl: safeString(base.standaloneUrl || ''),
      dataScript: safeString(base.dataScript || ''),
    };
  }

  function getRequiredAssetsForLesson(lessonId, curriculum, enginesRegistry, lessonsRegistry) {
    const key = normalizeLessonKey(lessonId);
    const empty = {
      found: false,
      alreadyReady: false,
      stylesToLoad: [],
      scriptsToLoad: [],
      missingEngines: [],
      hasData: false,
    };
    if (!key) {
      return empty;
    }

    const curr = curriculum || (global.O365 && global.O365.CURRICULUM) || null;
    const engReg = enginesRegistry || ENGINES;
    const lesReg = lessonsRegistry || LESSONS;

    const hasData = Boolean(lesReg && Object.prototype.hasOwnProperty.call(lesReg, key));
    const lessonDef = hasData ? lesReg[key] : null;
    const catalogAssets = curr && typeof curr.getLessonAssets === 'function' ? curr.getLessonAssets(key) : null;

    if (!hasData && !catalogAssets) {
      return empty;
    }

    const requiredEngines = [];
    const seenReq = new Set();
    if (lessonDef && Array.isArray(lessonDef.missions)) {
      for (let i = 0; i < lessonDef.missions.length; i += 1) {
        const ek = normalizeEngineKey(lessonDef.missions[i] && lessonDef.missions[i].engine);
        if (ek && !seenReq.has(ek)) {
          seenReq.add(ek);
          requiredEngines.push(ek);
        }
      }
    }
    if (requiredEngines.length === 0 && catalogAssets && Array.isArray(catalogAssets.engines)) {
      for (let j = 0; j < catalogAssets.engines.length; j += 1) {
        const ck = normalizeEngineKey(catalogAssets.engines[j]);
        if (ck && !seenReq.has(ck)) {
          seenReq.add(ck);
          requiredEngines.push(ck);
        }
      }
    }

    const missingEngines = [];
    for (let m = 0; m < requiredEngines.length; m += 1) {
      const ek = requiredEngines[m];
      if (!engReg || !Object.prototype.hasOwnProperty.call(engReg, ek)) {
        missingEngines.push(ek);
      }
    }

    if (hasData && missingEngines.length === 0) {
      return {
        found: true,
        alreadyReady: true,
        stylesToLoad: [],
        scriptsToLoad: [],
        missingEngines: [],
        hasData: true,
      };
    }

    const scriptsToLoad = [];
    const seenScripts = new Set();
    const stylesToLoad = [];
    const seenStyles = new Set();

    for (let e = 0; e < missingEngines.length; e += 1) {
      const engineName = missingEngines[e];
      const engineAssets = curr && typeof curr.getEngineAssets === 'function'
        ? curr.getEngineAssets(engineName)
        : null;
      if (engineAssets) {
        if (Array.isArray(engineAssets.scripts)) {
          for (let s = 0; s < engineAssets.scripts.length; s += 1) {
            const sp = engineAssets.scripts[s];
            if (isSafeRelativeAssetPath(sp) && !seenScripts.has(sp)) {
              seenScripts.add(sp);
              scriptsToLoad.push(sp);
            }
          }
        }
        if (Array.isArray(engineAssets.styles)) {
          for (let st = 0; st < engineAssets.styles.length; st += 1) {
            const stp = engineAssets.styles[st];
            if (isSafeRelativeAssetPath(stp) && !seenStyles.has(stp)) {
              seenStyles.add(stp);
              stylesToLoad.push(stp);
            }
          }
        }
      }
    }

    if (!hasData && catalogAssets && isSafeRelativeAssetPath(catalogAssets.dataScript)) {
      if (!seenScripts.has(catalogAssets.dataScript)) {
        seenScripts.add(catalogAssets.dataScript);
        scriptsToLoad.push(catalogAssets.dataScript);
      }
    }

    if (catalogAssets && Array.isArray(catalogAssets.engineStyles)) {
      for (let cs = 0; cs < catalogAssets.engineStyles.length; cs += 1) {
        const csp = catalogAssets.engineStyles[cs];
        if (isSafeRelativeAssetPath(csp) && !seenStyles.has(csp)) {
          seenStyles.add(csp);
          stylesToLoad.push(csp);
        }
      }
    }

    return {
      found: true,
      alreadyReady: false,
      stylesToLoad,
      scriptsToLoad,
      missingEngines,
      hasData,
    };
  }

  function createShellState(lesson, options) {
    const src = isPlainObject(lesson) ? lesson : {};
    const opts = isPlainObject(options) ? options : {};
    const rawMissions = Array.isArray(src.missions) ? src.missions : [];
    const missions = [];

    for (let i = 0; i < rawMissions.length; i += 1) {
      const m = rawMissions[i];
      if (!isPlainObject(m)) {
        continue;
      }
      const missionId = safeString(m.id).trim() || 'mission-' + (i + 1);
      const rawChecks = Array.isArray(m.checklist) ? m.checklist : [];
      const checklistOrder = [];
      const checklistLabels = Object.create(null);
      const checklist = Object.create(null);

      for (let c = 0; c < rawChecks.length; c += 1) {
        const chk = rawChecks[c];
        if (!isPlainObject(chk)) {
          continue;
        }
        const chkId = safeString(chk.id).trim();
        if (!isSafeKey(chkId) || Object.prototype.hasOwnProperty.call(checklist, chkId)) {
          continue;
        }
        checklistOrder.push(chkId);
        checklistLabels[chkId] = safeString(chk.label).trim() || chkId;
        checklist[chkId] = false;
      }

      missions.push({
        id: missionId,
        title: safeString(m.title).trim() || 'Opdracht ' + (i + 1),
        engine: normalizeEngineKey(m.engine) || '',
        briefing: safeString(m.briefing),
        hint: safeString(m.hint),
        checklistOrder,
        checklistLabels,
        checklist,
        errors: 0,
        errorLog: [],
        completed: false,
        summary: '',
        raw: m,
      });
    }

    let practiceMode = src.isExam === true ? 'independent' : 'guided';
    if (opts.practiceMode === 'independent' || opts.practiceMode === 'guided') {
      practiceMode = opts.practiceMode;
    } else if (
      isPlainObject(opts.modes) &&
      (opts.modes.practiceModeParam === 'independent' || opts.modes.practiceModeParam === 'guided')
    ) {
      practiceMode = opts.modes.practiceModeParam;
    }

    return {
      lessonId: normalizeLessonKey(src.id),
      activeIndex: 0,
      practiceMode,
      usedGuidedHelp: practiceMode === 'guided',
      hintsUsed: 0,
      usedSpiekbriefje: false,
      missions,
    };
  }

  function findMissionState(state, missionId) {
    if (!state || !Array.isArray(state.missions)) {
      return null;
    }
    const target = safeString(missionId).trim();
    for (let i = 0; i < state.missions.length; i += 1) {
      if (state.missions[i].id === target) {
        return state.missions[i];
      }
    }
    return null;
  }

  function calculateScore(stateOrMetrics, options) {
    const opts = isPlainObject(options) ? options : {};
    const rawPenalty = safeFiniteNumber(opts.errorPenalty, ERROR_PENALTY);
    const penalty = rawPenalty >= 0 ? rawPenalty : ERROR_PENALTY;

    let totalUnits = 0;
    let completedUnits = 0;
    let totalErrors = 0;
    let totalMissions = 0;
    let completedMissions = 0;

    if (stateOrMetrics && Array.isArray(stateOrMetrics.missions)) {
      totalMissions = stateOrMetrics.missions.length;
      for (let i = 0; i < totalMissions; i += 1) {
        const m = stateOrMetrics.missions[i];
        if (!m || typeof m !== 'object') {
          continue;
        }
        const rawErrs = safeFiniteNumber(m.errors, 0);
        const errs = rawErrs > 0 ? Math.round(rawErrs) : 0;
        totalErrors += errs;
        if (m.completed === true) {
          completedMissions += 1;
        }
        const order = Array.isArray(m.checklistOrder) ? m.checklistOrder : [];
        if (order.length > 0) {
          totalUnits += order.length;
          if (m.completed === true) {
            completedUnits += order.length;
          } else {
            for (let c = 0; c < order.length; c += 1) {
              if (m.checklist && m.checklist[order[c]] === true) {
                completedUnits += 1;
              }
            }
          }
        } else {
          totalUnits += 1;
          if (m.completed === true) {
            completedUnits += 1;
          }
        }
      }
    } else if (isPlainObject(stateOrMetrics)) {
      totalMissions = Math.max(0, Math.round(safeFiniteNumber(stateOrMetrics.totalMissions, 0)));
      completedMissions = Math.max(
        0,
        Math.min(totalMissions, Math.round(safeFiniteNumber(stateOrMetrics.completedMissions, 0)))
      );
      const rawErrSource =
        stateOrMetrics.errors !== undefined && stateOrMetrics.errors !== null
          ? stateOrMetrics.errors
          : stateOrMetrics.totalErrors;
      totalErrors = Math.max(0, Math.round(safeFiniteNumber(rawErrSource, 0)));
      const rawTotalChecks = Math.max(0, Math.round(safeFiniteNumber(stateOrMetrics.totalChecks, 0)));
      const rawDoneChecks = Math.max(0, Math.round(safeFiniteNumber(stateOrMetrics.completedChecks, 0)));
      if (rawTotalChecks > 0) {
        totalUnits = rawTotalChecks;
        completedUnits = Math.min(rawTotalChecks, rawDoneChecks);
      } else {
        totalUnits = totalMissions;
        completedUnits = completedMissions;
      }
    }

    const allMissionsCompleted = totalMissions > 0 && completedMissions >= totalMissions;
    const progressPercent = totalUnits > 0 ? (completedUnits / totalUnits) * 100 : 0;
    const rawScore = progressPercent - totalErrors * penalty;
    const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
    const passed = Boolean(allMissionsCompleted && score >= PASS_THRESHOLD);

    return {
      score,
      progressPercent: Number.isFinite(progressPercent) ? Math.round(progressPercent) : 0,
      totalUnits,
      completedUnits,
      totalErrors,
      completedMissions,
      totalMissions,
      allMissionsCompleted,
      passed,
    };
  }

  function applyChecklistUpdate(state, missionId, statusMap) {
    const m = findMissionState(state, missionId);
    if (!m || m.completed === true || !isPlainObject(statusMap)) {
      return { changed: false, newlyCheckedCount: 0, metrics: calculateScore(state) };
    }
    let changed = false;
    let newlyCheckedCount = 0;
    for (let i = 0; i < m.checklistOrder.length; i += 1) {
      const chkId = m.checklistOrder[i];
      if (!Object.prototype.hasOwnProperty.call(statusMap, chkId)) {
        continue;
      }
      const nextVal = Boolean(statusMap[chkId]);
      const prevVal = Boolean(m.checklist[chkId]);
      if (nextVal !== prevVal) {
        m.checklist[chkId] = nextVal;
        changed = true;
        if (!prevVal && nextVal) {
          newlyCheckedCount += 1;
        }
      }
    }
    return {
      changed,
      newlyCheckedCount,
      metrics: calculateScore(state),
    };
  }

  function applyMissionError(state, missionId, message) {
    const m = findMissionState(state, missionId);
    if (!m || m.completed === true) {
      return { recorded: false, metrics: calculateScore(state) };
    }
    m.errors += 1;
    const cleanMsg = safeString(message).trim();
    if (cleanMsg.length > 0) {
      if (!Array.isArray(m.errorLog)) {
        m.errorLog = [];
      }
      let existing = null;
      for (let i = 0; i < m.errorLog.length; i += 1) {
        if (m.errorLog[i] && m.errorLog[i].message === cleanMsg) {
          existing = m.errorLog[i];
          break;
        }
      }
      if (existing) {
        existing.count = (safeFiniteNumber(existing.count, 1) || 1) + 1;
      } else if (m.errorLog.length < 15) {
        const progress = getChecklistProgress(m);
        const stepLabel = progress.nextId !== null ? 'Stap ' + (progress.nextIndex + 1) : '';
        m.errorLog.push({
          message: cleanMsg,
          stepLabel,
          count: 1,
        });
      }
    }
    return {
      recorded: true,
      metrics: calculateScore(state),
    };
  }

  function collectLessonAttentionPoints(state, maxItems) {
    const limit = typeof maxItems === 'number' && maxItems > 0 ? Math.round(maxItems) : 3;
    if (!state || !Array.isArray(state.missions)) {
      return [];
    }
    const counts = new Map();
    for (let i = 0; i < state.missions.length; i += 1) {
      const m = state.missions[i];
      if (!m || !Array.isArray(m.errorLog)) {
        continue;
      }
      for (let j = 0; j < m.errorLog.length; j += 1) {
        const entry = m.errorLog[j];
        const msg = entry && typeof entry.message === 'string' ? entry.message.trim().slice(0, 120) : '';
        if (!msg) {
          continue;
        }
        const addCount = Math.max(1, Math.round(safeFiniteNumber(entry.count, 1)));
        counts.set(msg, (counts.get(msg) || 0) + addCount);
      }
    }
    const sorted = Array.from(counts.entries()).sort(function (a, b) {
      return b[1] - a[1];
    });
    return sorted.slice(0, limit).map(function (pair) {
      return pair[0];
    });
  }

  function applyMissionCompletion(state, missionId, summary) {
    const m = findMissionState(state, missionId);
    if (!m || m.completed === true) {
      return { newlyCompleted: false, metrics: calculateScore(state) };
    }
    m.completed = true;
    m.summary = safeString(summary).trim();
    for (let i = 0; i < m.checklistOrder.length; i += 1) {
      m.checklist[m.checklistOrder[i]] = true;
    }
    return {
      newlyCompleted: true,
      metrics: calculateScore(state),
    };
  }

  function applyMissionReset(state, missionId) {
    const m = findMissionState(state, missionId);
    if (!m) {
      return { reset: false, metrics: calculateScore(state) };
    }
    m.errors = 0;
    m.errorLog = [];
    m.completed = false;
    m.summary = '';
    for (let i = 0; i < m.checklistOrder.length; i += 1) {
      m.checklist[m.checklistOrder[i]] = false;
    }
    return {
      reset: true,
      metrics: calculateScore(state),
    };
  }

  function applyLessonReset(state) {
    if (!state || !Array.isArray(state.missions)) {
      return { reset: false, metrics: calculateScore(state) };
    }
    for (let i = 0; i < state.missions.length; i += 1) {
      applyMissionReset(state, state.missions[i].id);
    }
    state.activeIndex = 0;
    state.hintsUsed = 0;
    state.usedSpiekbriefje = false;
    state.usedGuidedHelp = state.practiceMode === 'guided';
    return {
      reset: true,
      metrics: calculateScore(state),
    };
  }

  function canUnlockCertificate(stateOrMetrics, options) {
    let metrics;
    if (stateOrMetrics && Array.isArray(stateOrMetrics.missions)) {
      metrics = calculateScore(stateOrMetrics, options);
    } else if (isPlainObject(stateOrMetrics) && stateOrMetrics.score !== undefined) {
      const totalM = Math.max(0, Math.round(safeFiniteNumber(stateOrMetrics.totalMissions, 0)));
      const doneM = Math.max(
        0,
        Math.min(totalM, Math.round(safeFiniteNumber(stateOrMetrics.completedMissions, 0)))
      );
      const safeScore = safeFiniteNumber(stateOrMetrics.score, 0);
      const clampedScore = Math.max(0, Math.min(100, Math.round(safeScore)));
      const rawErrSource =
        stateOrMetrics.totalErrors !== undefined && stateOrMetrics.totalErrors !== null
          ? stateOrMetrics.totalErrors
          : stateOrMetrics.errors;
      metrics = {
        score: clampedScore,
        completedMissions: doneM,
        totalMissions: totalM,
        allMissionsCompleted: totalM > 0 && doneM >= totalM,
        totalErrors: Math.max(0, Math.round(safeFiniteNumber(rawErrSource, 0))),
      };
    } else {
      metrics = calculateScore(stateOrMetrics, options);
    }

    const reasons = [];
    if (metrics.totalMissions === 0) {
      reasons.push('Deze les bevat geen actieve opdrachten.');
    } else if (!metrics.allMissionsCompleted) {
      reasons.push(
        'Rond eerst alle opdrachten af (' +
          metrics.completedMissions +
          ' van ' +
          metrics.totalMissions +
          ' voltooid).'
      );
    }
    if (metrics.score < PASS_THRESHOLD) {
      reasons.push(
        'Je huidige score is ' +
          metrics.score +
          '%. Voor het certificaat is minimaal ' +
          PASS_THRESHOLD +
          '% nodig.'
      );
    }

    const unlocked = Boolean(metrics.allMissionsCompleted && metrics.score >= PASS_THRESHOLD);
    return {
      unlocked,
      score: metrics.score,
      threshold: PASS_THRESHOLD,
      allMissionsCompleted: metrics.allMissionsCompleted,
      completedMissions: metrics.completedMissions,
      totalMissions: metrics.totalMissions,
      totalErrors: metrics.totalErrors,
      reasons,
    };
  }

  function validateCertificatePrint(stateOrMetrics, studentName) {
    let gate;
    if (isPlainObject(stateOrMetrics) && typeof stateOrMetrics.unlocked === 'boolean') {
      gate = {
        unlocked: stateOrMetrics.unlocked,
        score: Math.max(0, Math.min(100, Math.round(safeFiniteNumber(stateOrMetrics.score, 0)))),
        reasons: stateOrMetrics.unlocked ? [] : ['Het certificaat is nog vergrendeld (minimaal 80% vereist).'],
      };
    } else {
      gate = canUnlockCertificate(stateOrMetrics);
    }

    const trimmedName = safeString(studentName).trim().slice(0, 120);

    if (!gate.unlocked) {
      return {
        allowed: false,
        trimmedName,
        errorMessage:
          gate.reasons[0] ||
          'Het certificaat is nog niet vrijgespeeld. Rond alle opdrachten af met minimaal 80%.',
      };
    }

    if (trimmedName.length === 0) {
      return {
        allowed: false,
        trimmedName: '',
        errorMessage: 'Vul eerst je voor- en achternaam in voordat je het PDF-certificaat print of opslaat.',
      };
    }

    return {
      allowed: true,
      trimmedName,
      errorMessage: '',
    };
  }

  function getChecklistProgress(missionState) {
    if (!missionState || !Array.isArray(missionState.checklistOrder)) {
      return {
        total: 0,
        completed: 0,
        percent: 0,
        nextId: null,
        nextIndex: -1,
        nextLabel: '',
        allDone: false,
      };
    }
    const order = missionState.checklistOrder;
    const total = order.length;
    let completed = 0;
    let nextId = null;
    let nextIndex = -1;
    let nextLabel = '';

    for (let i = 0; i < total; i += 1) {
      const id = order[i];
      if (missionState.checklist && missionState.checklist[id] === true) {
        completed += 1;
      } else if (nextId === null) {
        nextId = id;
        nextIndex = i;
        nextLabel = (missionState.checklistLabels && missionState.checklistLabels[id]) || id;
      }
    }

    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      total,
      completed,
      percent,
      nextId,
      nextIndex,
      nextLabel,
      allDone: total > 0 && completed === total,
    };
  }

  function buildStartFeedback(missionState, practiceMode) {
    if (practiceMode === 'independent') {
      return 'Zelfstandig / Praktijkproef-modus: voer de werkopdracht zelfstandig uit zonder stapsgewijze aanwijzingen.';
    }
    const progress = getChecklistProgress(missionState);
    if (progress.nextId !== null && progress.total > 0) {
      return (
        'Start met stap ' +
        (progress.nextIndex + 1) +
        '/' +
        progress.total +
        ': ' +
        progress.nextLabel
      );
    }
    return 'Voer de stappen uit in de Windows 11 / Microsoft 365 werkomgeving hieronder. De controlelijst werkt direct live bij.';
  }

  function formatElapsedTimer(totalSeconds) {
    const secs = Math.max(0, Math.floor(safeFiniteNumber(totalSeconds, 0)));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return String(mins).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  const FORBIDDEN_DIGCOMP_RE = /^(?:2\.3|2\.5|3\.4|4\.3)(?:\b|\s|$)/;
  const DUTCH_ABBREV_END_RE = /(?:\b(?:bijv|o\.a|evt|max|min|nr|d\.w\.z|t\.o\.v|m\.b\.t|i\.v\.m|i\.p\.v|e\.d|z\.s\.m|ca|art|par|blz|p|dr|mr|ir|st|o\.m|v\.w\.b)|\.(?:docx|dotx|xlsx|pptx|pdf|exe|csv|txt|png|jpg|jpeg|zip|html))\.?$/i;

  const ENGINE_HINT_AREAS = Object.freeze({
    word: 'Kijk in het lint van Microsoft Word (Start, Invoegen, Indeling, Verwijzingen, Controleren of Bestand) en het werkdocument.',
    excel: 'Kijk in de formulebalk bovenaan het werkblad en op de linttabbladen Start, Invoegen, Formules en Gegevens.',
    powerpoint: 'Kijk in de dia-miniaturen links, het lint (Start, Invoegen, Ontwerpen, Overgangen, Animaties, Beeld) en het dia-werkvlak.',
    outlook: 'Kijk in de Outlook-appbalk links (E-mail, Agenda, Personen, Taken), de mappenlijst en de knoppen in het lint.',
    onedrive: 'Kijk in de opdrachtbalk van Windows 11 Verkenner / OneDrive (+ Nieuw, Naam wijzigen, Delen, Meer) of open het rechtermuisknopmenu.',
    teams: 'Kijk in de kanalenlijst links, de tabbladen Berichten en Bestanden bovenaan of de vergaderbalk.',
    productivity: 'Kijk bovenaan in de actieve app-tab (OneNote, Forms of Planner) en de bewerkingsbalk van het geopende onderdeel.',
    'security-ai': 'Kijk in de actieve tab van Windows-beveiliging & Copilot AI en controleer afzender, gegevens of bronnen zorgvuldig.',
  });

  const M365_UI_CUES = Object.freeze([
    [/\bDocumentcontrole\b/i, 'Bestand → Documentcontrole'],
    [/\bDiamodel\b/i, 'Beeld → Diamodel'],
    [/\bBestand\b/, 'tabblad Bestand'],
    [/\bStart\b/, 'tabblad Start'],
    [/\bInvoegen\b/, 'tabblad Invoegen'],
    [/\bOntwerpen\b/, 'tabblad Ontwerpen'],
    [/\bIndeling\b/, 'tabblad Indeling'],
    [/\bVerwijzingen\b/, 'tabblad Verwijzingen'],
    [/\bVerzendlijsten\b/, 'tabblad Verzendlijsten'],
    [/\bControleren\b/, 'tabblad Controleren'],
    [/\bBeeld\b/, 'tabblad Beeld'],
    [/\bFormules\b/, 'tabblad Formules'],
    [/\bGegevens\b/, 'tabblad Gegevens'],
    [/\bOvergangen\b/, 'tabblad Overgangen'],
    [/\bAnimaties\b/, 'tabblad Animaties'],
    [/\bDiavoorstelling\b/, 'tabblad Diavoorstelling'],
    [/\bformulebalk\b/i, 'de formulebalk'],
    [/\bPostvak IN\b/i, 'Postvak IN'],
    [/\bAgenda\b/, 'weergave Agenda'],
    [/\bPersonen\b/, 'weergave Personen'],
    [/\bTaken\b/, 'weergave Taken'],
    [/\bRegels\b/, 'Regels beheren'],
    [/\bSharePoint\b/i, 'SharePoint-bibliotheek'],
    [/\bPrullenbak\b/i, 'Prullenbak'],
    [/\bMijn bestanden\b/i, 'Mijn bestanden'],
    [/\brechtermuisknop\b/i, 'het rechtermuisknopmenu'],
    [/\bBestanden\b/, 'tabblad Bestanden'],
    [/\bVergader/i, 'de vergaderbalk'],
    [/\bOneNote\b/i, 'OneNote'],
    [/\bForms\b/, 'Microsoft Forms'],
    [/\bPlanner\b/i, 'Microsoft Planner'],
    [/\bCopilot\b/i, 'het Copilot-paneel'],
    [/\b(?:MFA|2FA)\b/i, 'MFA / aanmeldbeveiliging'],
    [/\bAVG\b/, 'AVG-controle'],
    [/\bphishing\b/i, 'afzender- en linkcontrole'],
  ]);

  function resolveMissionIndex(mission, lessonMeta, explicitIndex) {
    if (Number.isInteger(explicitIndex) && explicitIndex >= 0) {
      return explicitIndex;
    }
    if (mission && Number.isInteger(mission.index) && mission.index >= 0) {
      return mission.index;
    }
    const targetId = mission ? safeString(mission.id).trim() : '';
    if (targetId && lessonMeta && Array.isArray(lessonMeta.missions)) {
      for (let i = 0; i < lessonMeta.missions.length; i += 1) {
        if (lessonMeta.missions[i] && safeString(lessonMeta.missions[i].id).trim() === targetId) {
          return i;
        }
      }
    }
    return 0;
  }

  function resolveMissionLeerdoel(mission, lessonMeta, idx) {
    const src = isPlainObject(mission) ? mission : null;
    const raw = src && isPlainObject(src.raw) ? src.raw : null;
    const explicit = safeString((src && src.leerdoel) || (raw && raw.leerdoel)).trim();
    if (explicit) {
      return explicit;
    }
    if (!lessonMeta || !Array.isArray(lessonMeta.leerdoelen) || lessonMeta.leerdoelen.length === 0) {
      return '';
    }
    const chosen = lessonMeta.leerdoelen[idx] !== undefined ? lessonMeta.leerdoelen[idx] : lessonMeta.leerdoelen[0];
    return safeString(chosen).trim();
  }

  function splitDutchSentences(text) {
    const clean = safeString(text).trim();
    if (!clean) {
      return [];
    }
    const sentences = [];
    let start = 0;
    let parenDepth = 0;
    let inDoubleQuote = false;
    for (let i = 0; i < clean.length; i += 1) {
      const ch = clean[i];
      if (ch === '"') {
        inDoubleQuote = !inDoubleQuote;
        continue;
      }
      if (ch === '(') {
        parenDepth += 1;
        continue;
      }
      if (ch === ')' && parenDepth > 0) {
        parenDepth -= 1;
        continue;
      }
      if ((ch === '.' || ch === '!' || ch === '?') && parenDepth === 0 && !inDoubleQuote) {
        const rest = clean.slice(i + 1);
        const wsMatch = /^\s+/.exec(rest);
        if (!wsMatch) {
          continue;
        }
        const nextIdx = i + 1 + wsMatch[0].length;
        const nextChar = clean[nextIdx] || '';
        if (!/^[A-ZÀ-Ý"„']/.test(nextChar)) {
          continue;
        }
        const segment = clean.slice(start, i + 1).trim();
        if (ch === '.' && DUTCH_ABBREV_END_RE.test(segment)) {
          continue;
        }
        if (segment.length >= 12) {
          sentences.push(segment);
          start = nextIdx;
          i = nextIdx - 1;
        }
      }
    }
    const tail = clean.slice(start).trim();
    if (tail) {
      sentences.push(tail);
    }
    return sentences;
  }

  function findColonLeadSplit(text) {
    const clean = safeString(text).trim();
    let parenDepth = 0;
    let inDoubleQuote = false;
    for (let i = 0; i < clean.length - 2; i += 1) {
      const ch = clean[i];
      if (ch === '"') {
        inDoubleQuote = !inDoubleQuote;
        continue;
      }
      if (ch === '(') {
        parenDepth += 1;
        continue;
      }
      if (ch === ')' && parenDepth > 0) {
        parenDepth -= 1;
        continue;
      }
      if (ch === ':' && parenDepth === 0 && !inDoubleQuote && /\s/.test(clean[i + 1])) {
        if (i >= 14 && i <= 110) {
          const left = clean.slice(0, i).trim();
          const right = clean.slice(i + 1).trim();
          if (right.length >= 16 && !/^(?:stap\s+\d|let op)/i.test(left)) {
            const capRight = right.charAt(0).toUpperCase() + right.slice(1);
            return {
              situatie: /[.!?]$/.test(left) ? left : left + '.',
              doel: capRight,
            };
          }
        }
        break;
      }
    }
    return null;
  }

  function parseWerkopdracht(mission, lessonMeta, activeIndex) {
    const src = isPlainObject(mission) ? mission : {};
    const raw = isPlainObject(src.raw) ? src.raw : src;
    const meta = isPlainObject(lessonMeta) ? lessonMeta : {};
    const idx = resolveMissionIndex(src, meta, activeIndex);
    const leerdoel = resolveMissionLeerdoel(src, meta, idx);

    const normParts = [];
    if (Array.isArray(meta.mosRefs) && meta.mosRefs.length > 0) {
      const firstMos = safeString(meta.mosRefs[0]).trim();
      if (firstMos) {
        normParts.push(firstMos);
      }
    }
    if (Array.isArray(meta.digCompRefs) && meta.digCompRefs.length > 0) {
      for (let d = 0; d < meta.digCompRefs.length; d += 1) {
        const ref = safeString(meta.digCompRefs[d]).trim();
        if (ref && !FORBIDDEN_DIGCOMP_RE.test(ref)) {
          normParts.push('MBO Raad ' + ref);
          break;
        }
      }
    }
    const normBadge = normParts.join(' · ');

    const explicitContext = safeString(raw.context || src.context).trim();
    const explicitDeliverable = safeString(raw.deliverable || src.deliverable).trim();
    if (explicitContext && explicitDeliverable) {
      return {
        situatie: explicitContext,
        doel: explicitDeliverable,
        leerdoel,
        normBadge,
      };
    }

    const briefing = safeString(src.briefing || raw.briefing).trim();
    const subtitle = safeString(meta.subtitle).trim();
    if (!briefing) {
      return {
        situatie: subtitle,
        doel: 'Voer de praktijkstappen uit in de Microsoft 365-simulator.',
        leerdoel,
        normBadge,
      };
    }

    const sentences = splitDutchSentences(briefing);
    if (sentences.length >= 2) {
      return {
        situatie: sentences[0],
        doel: sentences.slice(1).join(' '),
        leerdoel,
        normBadge,
      };
    }

    const colonSplit = findColonLeadSplit(briefing);
    if (colonSplit) {
      return {
        situatie: colonSplit.situatie,
        doel: colonSplit.doel,
        leerdoel,
        normBadge,
      };
    }

    return {
      situatie: subtitle && subtitle.toLowerCase() !== briefing.toLowerCase() ? subtitle : '',
      doel: briefing,
      leerdoel,
      normBadge,
    };
  }

  function normalizeMissionForProgress(missionState) {
    if (!isPlainObject(missionState)) {
      return null;
    }
    if (Array.isArray(missionState.checklistOrder)) {
      return missionState;
    }
    if (Array.isArray(missionState.checklist)) {
      const checklistOrder = [];
      const checklistLabels = Object.create(null);
      const checklist = Object.create(null);
      for (let i = 0; i < missionState.checklist.length; i += 1) {
        const item = missionState.checklist[i];
        if (!isPlainObject(item)) {
          continue;
        }
        const id = safeString(item.id).trim() || 'chk-' + (i + 1);
        checklistOrder.push(id);
        checklistLabels[id] = safeString(item.label).trim() || id;
        checklist[id] = Boolean(item.done);
      }
      return {
        id: safeString(missionState.id),
        title: safeString(missionState.title),
        engine: normalizeEngineKey(missionState.engine),
        briefing: safeString(missionState.briefing),
        hint: safeString(missionState.hint),
        checklistOrder,
        checklistLabels,
        checklist,
        raw: missionState,
      };
    }
    return missionState;
  }

  function extractShortcutTokens(text, maxCount) {
    const clean = safeString(text);
    const limit = typeof maxCount === 'number' && maxCount > 0 ? maxCount : 2;
    const found = [];
    const seen = new Set();
    const re = /\b((?:Ctrl|Alt|Shift)(?:\+(?:Ctrl|Alt|Shift))*\+(?:F1[0-2]|F[1-9]|[A-Z0-9]|Enter|Tab|Esc|Del|Backspace|Home|End|Space)|F1[0-2]|F[1-9])\b/g;
    let match = re.exec(clean);
    while (match !== null && found.length < limit) {
      const tok = match[1];
      const key = tok.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        found.push(tok);
      }
      match = re.exec(clean);
    }
    return found;
  }

  function buildProgressiveHints(missionState, lessonMeta, activeIndex) {
    const norm = normalizeMissionForProgress(missionState);
    const raw = norm && isPlainObject(norm.raw) ? norm.raw : (isPlainObject(missionState) ? missionState : {});
    const meta = isPlainObject(lessonMeta) ? lessonMeta : {};
    const idx = resolveMissionIndex(norm || raw, meta, activeIndex);
    const rawLevel = safeFiniteNumber(meta.level, 2);
    const level = rawLevel >= 1 && rawLevel <= 4 ? Math.round(rawLevel) : 2;
    const initialUnlocked = level === 1 ? 2 : 1;

    const explicitHints = Array.isArray(raw.hints)
      ? raw.hints
      : (norm && Array.isArray(norm.hints) ? norm.hints : []);

    // Trap 1: Focus & Werkplekregel
    let tier1Text = safeString(explicitHints[0]).trim();
    if (!tier1Text) {
      const progress = getChecklistProgress(norm);
      const leerdoel = resolveMissionLeerdoel(norm || raw, meta, idx);
      let focusPart = 'Werk stap voor stap de controlelijst af.';
      if (progress.nextId !== null && progress.total > 0) {
        focusPart = 'Focus op stap ' + (progress.nextIndex + 1) + '/' + progress.total + ': ' + progress.nextLabel + '.';
      } else if (progress.allDone) {
        focusPart = 'Alle stappen van deze opdracht zijn al afgerond.';
      }
      tier1Text = leerdoel
        ? focusPart + ' Werkplekregel: ' + leerdoel
        : focusPart;
    }

    // Trap 2: Waar in de app kijken? (non-spoiler UI location + shortcut cues)
    const rawHint = safeString((norm && norm.hint) || raw.hint).trim();
    const rawBriefing = safeString((norm && norm.briefing) || raw.briefing).trim();
    const engineKey = normalizeEngineKey((norm && norm.engine) || raw.engine || meta.primaryEngine || meta.onderdeel);

    let tier2Text = safeString(explicitHints[1]).trim();
    if (!tier2Text) {
      const cues = [];
      const seenCues = new Set();
      const scanSources = [rawHint, rawBriefing];
      for (let s = 0; s < scanSources.length && cues.length < 3; s += 1) {
        const srcText = scanSources[s];
        if (!srcText) {
          continue;
        }
        for (let c = 0; c < M365_UI_CUES.length && cues.length < 3; c += 1) {
          const pair = M365_UI_CUES[c];
          if (pair[0].test(srcText) && !seenCues.has(pair[1])) {
            seenCues.add(pair[1]);
            cues.push(pair[1]);
          }
        }
      }

      const locationPart = cues.length > 0
        ? 'Kijk in de app bij: ' + cues.join(', ') + '.'
        : (ENGINE_HINT_AREAS[engineKey] || 'Kijk in het lint en de werkbalken van de geopende Microsoft 365-app.');

      let shortcuts = extractShortcutTokens(rawHint, 2);
      if (shortcuts.length === 0 && Array.isArray(meta.spiekbriefje) && meta.spiekbriefje.length > 0) {
        const prefTip = meta.spiekbriefje[idx % meta.spiekbriefje.length];
        if (prefTip) {
          shortcuts = extractShortcutTokens(safeString(prefTip.titel) + ' ' + safeString(prefTip.tekst), 2);
        }
        for (let t = 0; t < meta.spiekbriefje.length && shortcuts.length === 0; t += 1) {
          const tip = meta.spiekbriefje[t];
          if (tip) {
            shortcuts = extractShortcutTokens(safeString(tip.titel) + ' ' + safeString(tip.tekst), 2);
          }
        }
      }

      tier2Text = shortcuts.length > 0
        ? locationPart + ' Handige sneltoets: ' + shortcuts.join(' / ') + '.'
        : locationPart;
    }

    // Trap 3: Volledige aanpak
    const tier3Text =
      safeString(explicitHints[2]).trim() ||
      rawHint ||
      'Werk stap voor stap de controlelijst hierboven af. Elke voltooide stap wordt direct groen afgevinkt.';

    return {
      level,
      initialUnlocked,
      tiers: [
        {
          step: 1,
          title: 'Trap 1 · Focus & werkplekregel',
          text: tier1Text,
          html: formatShortcutsHtml(escapeHtml(tier1Text)),
        },
        {
          step: 2,
          title: 'Trap 2 · Waar in de app kijken?',
          text: tier2Text,
          html: formatShortcutsHtml(escapeHtml(tier2Text)),
        },
        {
          step: 3,
          title: 'Trap 3 · Volledige aanpak',
          text: tier3Text,
          html: formatShortcutsHtml(escapeHtml(tier3Text)),
        },
      ],
    };
  }

  function buildMissionTakeaway(missionState, lessonMeta, activeIndex) {
    const src = isPlainObject(missionState) ? missionState : {};
    const raw = isPlainObject(src.raw) ? src.raw : src;
    const cfg = isPlainObject(raw.config) ? raw.config : {};
    const meta = isPlainObject(lessonMeta) ? lessonMeta : {};
    const idx = resolveMissionIndex(src, meta, activeIndex);

    const resultText =
      safeString(src.summary).trim() ||
      safeString(cfg.completionSummary).trim() ||
      'Opdracht ' + (idx + 1) + ' volledig uitgevoerd in de Microsoft 365-werkplek.';

    const leerdoel = resolveMissionLeerdoel(src, meta, idx);

    let practiceTip = safeString(cfg.practiceTip || raw.practiceTip).trim();
    if (!practiceTip && Array.isArray(meta.spiekbriefje) && meta.spiekbriefje.length > 0) {
      const tip = meta.spiekbriefje[idx % meta.spiekbriefje.length];
      if (isPlainObject(tip)) {
        const titel = safeString(tip.titel).trim();
        const tekst = safeString(tip.tekst).trim();
        practiceTip = titel && tekst ? titel + ': ' + tekst : (tekst || titel);
      }
    }
    if (!practiceTip) {
      practiceTip = 'Pas deze handeling direct toe in je eigen Microsoft 365-omgeving op school of tijdens je stage (BPV).';
    }

    return {
      resultText,
      leerdoel,
      practiceTip,
    };
  }

  function getCertificateModeInfo(state) {
    const st = isPlainObject(state) ? state : {};
    const mode = st.practiceMode === 'independent' ? 'independent' : 'guided';
    const hints = Math.max(0, Math.round(safeFiniteNumber(st.hintsUsed, 0)));
    const usedGuided = Boolean(st.usedGuidedHelp);

    if (mode === 'independent' && hints === 0 && !usedGuided) {
      return {
        label: 'Zelfstandig behaald (0 hints)',
        variant: 'independent',
        isPureIndependent: true,
      };
    }
    if (mode === 'independent' && usedGuided) {
      return {
        label: 'Afgerond met tussentijdse oefenhulp',
        variant: 'assisted',
        isPureIndependent: false,
      };
    }
    if (mode === 'independent') {
      return {
        label: 'Zelfstandig afgerond (' + hints + '× hulp)',
        variant: 'assisted',
        isPureIndependent: false,
      };
    }
    return {
      label: 'Voltooid met oefenhulp',
      variant: 'guided',
      isPureIndependent: false,
    };
  }

  function buildDebriefScorecard(state, elapsedSeconds) {
    const st = isPlainObject(state) ? state : {};
    const metrics = calculateScore(st);
    const modeInfo = getCertificateModeInfo(st);
    const missions = Array.isArray(st.missions) ? st.missions : [];
    const rows = missions.map(function (m, idx) {
      const errs = Math.max(0, Math.round(safeFiniteNumber(m && m.errors, 0)));
      const done = Boolean(m && m.completed);
      let statusLabel = 'Open';
      if (done && errs === 0) {
        statusLabel = 'Foutloos';
      } else if (done) {
        statusLabel = errs === 1 ? '1 fout' : errs + ' fouten';
      } else if (errs > 0) {
        statusLabel = 'Bezig (' + errs + (errs === 1 ? ' fout)' : ' fouten)');
      }
      return {
        index: idx,
        number: idx + 1,
        id: safeString(m && m.id),
        title: safeString(m && m.title) || 'Opdracht ' + (idx + 1),
        completed: done,
        errors: errs,
        statusLabel,
        canImprove: errs > 0,
      };
    });

    return {
      score: metrics.score,
      totalErrors: metrics.totalErrors,
      elapsedFormatted: formatElapsedTimer(elapsedSeconds),
      modeLabel: modeInfo.label,
      modeVariant: modeInfo.variant,
      hintsUsed: Math.max(0, Math.round(safeFiniteNumber(st.hintsUsed, 0))),
      usedSpiekbriefje: Boolean(st.usedSpiekbriefje),
      usedGuidedHelp: Boolean(st.usedGuidedHelp),
      rows,
    };
  }

  // Headless lesson session controller (testable directly in Node without DOM)
  function createLessonSession(lessonDef, options) {
    const opts = isPlainObject(options) ? options : {};
    const storage = opts.storage || (global.O365 && global.O365.SafeStorage) || null;
    const printFn = typeof opts.printFn === 'function' ? opts.printFn : null;
    const state = createShellState(lessonDef, opts);
    let lastFeedback = { message: '', type: 'info' };
    let sessionAttemptCounted = false;

    function persistProgress(metrics) {
      if (storage && typeof storage.saveLessonResult === 'function' && state.lessonId) {
        const prevResult =
          typeof storage.getLessonResult === 'function'
            ? storage.getLessonResult(state.lessonId)
            : null;
        if (!metrics.allMissionsCompleted && prevResult && prevResult.passed === true) {
          return;
        }
        storage.saveLessonResult(state.lessonId, {
          score: metrics.score,
          passed: metrics.passed,
          errors: metrics.totalErrors,
          completedMissions: metrics.completedMissions,
          totalMissions: metrics.totalMissions,
          timestamp: new Date().toISOString(),
          independentMode: state.practiceMode === 'independent' && !state.usedGuidedHelp,
          hintsUsed: state.hintsUsed,
          attentionPoints: collectLessonAttentionPoints(state, 3),
          countAttempt: !sessionAttemptCounted,
        });
        sessionAttemptCounted = true;
      }
    }

    function getActiveMission() {
      return state.missions[state.activeIndex] || null;
    }

    function switchMission(index) {
      if (!Number.isInteger(index) || index < 0 || index >= state.missions.length) {
        return false;
      }
      state.activeIndex = index;
      return true;
    }

    function createMissionApi(missionId) {
      return Object.freeze({
        updateChecklist: function (statusMap) {
          return applyChecklistUpdate(state, missionId, statusMap);
        },
        showFeedback: function (message, type) {
          const safeType = type === 'success' || type === 'error' || type === 'warning' ? type : 'info';
          lastFeedback = { message: safeString(message), type: safeType };
          return lastFeedback;
        },
        recordError: function (vakFeedbackMessage) {
          const msg = safeString(vakFeedbackMessage) || 'Onjuiste actie. Probeer het opnieuw.';
          const res = applyMissionError(state, missionId, msg);
          if (res.recorded) {
            lastFeedback = {
              message: msg,
              type: 'error',
            };
          }
          return res;
        },
        completeMission: function (payload) {
          const summary = isPlainObject(payload) ? payload.summary : '';
          const res = applyMissionCompletion(state, missionId, summary);
          if (res.newlyCompleted) {
            if (summary) {
              lastFeedback = { message: safeString(summary), type: 'success' };
            }
            persistProgress(res.metrics);
          }
          return res;
        },
      });
    }

    function resetMission(missionId) {
      const targetId = missionId || (getActiveMission() ? getActiveMission().id : '');
      const wasAllDone = calculateScore(state).allMissionsCompleted;
      if (wasAllDone) {
        sessionAttemptCounted = false;
      }
      return applyMissionReset(state, targetId);
    }

    function resetLesson() {
      sessionAttemptCounted = false;
      return applyLessonReset(state);
    }

    function attemptPrintCertificate(studentName) {
      const check = validateCertificatePrint(state, studentName);
      if (!check.allowed) {
        return { printed: false, errorMessage: check.errorMessage, trimmedName: check.trimmedName };
      }
      if (storage && typeof storage.setStudentName === 'function') {
        storage.setStudentName(check.trimmedName);
      }
      if (printFn) {
        printFn();
      }
      return { printed: true, errorMessage: '', trimmedName: check.trimmedName };
    }

    return {
      state,
      getActiveMission,
      switchMission,
      createMissionApi,
      resetMission,
      resetLesson,
      getMetrics: function () {
        return calculateScore(state);
      },
      getCertificateStatus: function () {
        return canUnlockCertificate(state);
      },
      getLastFeedback: function () {
        return Object.assign({}, lastFeedback);
      },
      attemptPrintCertificate,
    };
  }

  // Mutable Web Audio helper (zero errors in headless or restricted iframes)
  function createAudioHelper(storage) {
    let muted = false;
    let ctx = null;

    if (storage && typeof storage.get === 'function') {
      muted = Boolean(storage.get(AUDIO_MUTE_KEY, false));
    }

    function isMuted() {
      return muted;
    }

    function setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      if (storage && typeof storage.set === 'function') {
        storage.set(AUDIO_MUTE_KEY, muted);
      }
      return muted;
    }

    function toggle() {
      return setMuted(!muted);
    }

    function getContext() {
      if (ctx) {
        return ctx;
      }
      const Ctor =
        typeof AudioContext !== 'undefined'
          ? AudioContext
          : typeof webkitAudioContext !== 'undefined'
            ? webkitAudioContext
            : null;
      if (!Ctor) {
        return null;
      }
      try {
        ctx = new Ctor();
        return ctx;
      } catch (_err) {
        return null;
      }
    }

    function playTone(kind) {
      if (muted) {
        return;
      }
      const audio = getContext();
      if (!audio) {
        return;
      }
      try {
        if (audio.state === 'suspended' && typeof audio.resume === 'function') {
          const maybePromise = audio.resume();
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(function () {});
          }
        }
        const now = audio.currentTime;
        const notes =
          kind === 'error'
            ? [220, 175]
            : kind === 'complete'
              ? [523.25, 659.25, 783.99]
              : kind === 'success'
                ? [523.25, 659.25]
                : [587.33];

        for (let i = 0; i < notes.length; i += 1) {
          const osc = audio.createOscillator();
          const gain = audio.createGain();
          osc.type = kind === 'error' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(notes[i], now + i * 0.08);
          gain.gain.setValueAtTime(0.001, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.16);
          osc.connect(gain);
          gain.connect(audio.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.18);
        }
      } catch (_err) {}
    }

    return { isMuted, setMuted, toggle, playTone };
  }

  function getUiIconHtml(name, size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.uiIcon === 'function') {
      return icons.uiIcon(name, { size: size || 18 });
    }
    return '';
  }

  function getAppIconHtml(slugOrEngine, size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.appIcon === 'function') {
      return icons.appIcon(slugOrEngine, { size: size || 28 });
    }
    return '';
  }

  function getRocvaLogoHtml(opts) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaLogo === 'function') {
      return icons.rocvaLogo(opts);
    }
    return '<span>ROC van Amsterdam | Flevoland · MBO College Westpoort</span>';
  }

  function getRocvaMarkHtml(opts) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaMark === 'function') {
      return icons.rocvaMark(opts);
    }
    return '';
  }

  function getRocvaSealHtml(opts) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaSeal === 'function') {
      return icons.rocvaSeal(opts);
    }
    return '';
  }

  function getAppColorSafe(slugOrEngine, fallback) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.getAppColor === 'function') {
      return icons.getAppColor(slugOrEngine);
    }
    return fallback || '#ED1A3B';
  }

  function cloneSnapshot(snap) {
    if (snap === null || snap === undefined || typeof snap !== 'object') {
      return snap;
    }
    try {
      return JSON.parse(JSON.stringify(snap));
    } catch (_err) {
      return snap;
    }
  }

  function clampPopup(popupEl, boundsEl) {
    if (!popupEl || typeof popupEl.getBoundingClientRect !== 'function') {
      return { clamped: false, dx: 0 };
    }
    const style = popupEl.style || {};
    style.left = '';
    style.right = '';
    style.maxWidth = '';

    const pad = 6;
    let boundsRect = null;
    if (boundsEl && typeof boundsEl.getBoundingClientRect === 'function') {
      boundsRect = boundsEl.getBoundingClientRect();
    } else {
      const vw = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) && window.innerWidth > 0 ? window.innerWidth : 1280;
      boundsRect = { left: 0, right: vw, width: vw };
    }

    const minLeft = boundsRect.left + pad;
    const maxRight = boundsRect.right - pad;
    const availWidth = Math.max(160, Math.round((boundsRect.width || (boundsRect.right - boundsRect.left)) - pad * 2));

    let popRect = popupEl.getBoundingClientRect();
    let resized = false;
    if (popRect.width > availWidth) {
      style.maxWidth = availWidth + 'px';
      resized = true;
      popRect = popupEl.getBoundingClientRect();
    }

    let dx = 0;
    if (popRect.right > maxRight) {
      dx = Math.round(maxRight - popRect.right);
    }
    if (popRect.left + dx < minLeft) {
      dx = Math.round(minLeft - popRect.left);
    }

    if (dx !== 0) {
      const parentEl = popupEl.offsetParent || popupEl.parentElement;
      const parentLeft = parentEl && typeof parentEl.getBoundingClientRect === 'function'
        ? parentEl.getBoundingClientRect().left
        : 0;
      style.left = Math.round(popRect.left + dx - parentLeft) + 'px';
      style.right = 'auto';
    }

    return { clamped: dx !== 0 || resized, dx };
  }

  function bindOutsideAndEscape(rootEl, onDismiss) {
    if (typeof onDismiss !== 'function' || typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
      return function () {};
    }
    let cleaned = false;

    function handleClick(event) {
      if (cleaned) {
        return;
      }
      const target = event && event.target ? event.target : null;
      if (target && target.isConnected === false) {
        return;
      }
      if (rootEl && typeof rootEl.contains === 'function' && target && rootEl.contains(target)) {
        return;
      }
      onDismiss(event);
    }

    function handleKeydown(event) {
      if (cleaned) {
        return;
      }
      if (event && event.key === 'Escape') {
        onDismiss(event);
      }
    }

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeydown);

    return function cleanup() {
      if (cleaned) {
        return;
      }
      cleaned = true;
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('click', handleClick);
        document.removeEventListener('keydown', handleKeydown);
      }
    };
  }

  function createHistory(limit) {
    const rawLimit = safeFiniteNumber(limit, 40);
    const maxLimit = Math.max(1, Math.min(500, Math.round(rawLimit)));
    let entries = [];
    let index = -1;

    function current() {
      if (index < 0 || index >= entries.length) {
        return null;
      }
      return cloneSnapshot(entries[index]);
    }

    function canUndo() {
      return index > 0;
    }

    function canRedo() {
      return index >= 0 && index < entries.length - 1;
    }

    function push(snap) {
      if (index < entries.length - 1) {
        entries = entries.slice(0, index + 1);
      }
      entries.push(cloneSnapshot(snap));
      if (entries.length > maxLimit) {
        entries = entries.slice(entries.length - maxLimit);
      }
      index = entries.length - 1;
      return current();
    }

    function undo() {
      if (!canUndo()) {
        return null;
      }
      index -= 1;
      return current();
    }

    function redo() {
      if (!canRedo()) {
        return null;
      }
      index += 1;
      return current();
    }

    function reset(initialSnap) {
      if (arguments.length > 0 && initialSnap !== undefined) {
        entries = [cloneSnapshot(initialSnap)];
        index = 0;
      } else {
        entries = [];
        index = -1;
      }
      return current();
    }

    return {
      push,
      undo,
      redo,
      canUndo,
      canRedo,
      reset,
      current,
    };
  }

  const SimUI = Object.freeze({
    clampPopup,
    bindOutsideAndEscape,
    createHistory,
  });

  function applyModesToDom(appEl, modes) {
    if (typeof document === 'undefined' || !document.body) {
      return;
    }
    document.body.classList.toggle('is-embed', modes.isEmbed);
    document.body.classList.toggle('is-locked', modes.isLocked);
    if (appEl) {
      appEl.setAttribute('data-embed', modes.isEmbed ? 'true' : 'false');
      appEl.setAttribute('data-locked', modes.isLocked ? 'true' : 'false');
    }
    const hidePortal = modes.isEmbed || modes.isLocked;
    const portalOnlyNodes = document.querySelectorAll('[data-portal-only]');
    for (let i = 0; i < portalOnlyNodes.length; i += 1) {
      portalOnlyNodes[i].hidden = hidePortal;
    }
  }

  function hydrateChromeIcons() {
    if (typeof document === 'undefined') {
      return;
    }
    const logoSlots = document.querySelectorAll('[data-slot="rocva-logo"]');
    for (let i = 0; i < logoSlots.length; i += 1) {
      const slot = logoSlots[i];
      const variant = slot.getAttribute('data-logo-variant') === 'dark' ? 'dark' : 'light';
      const compact = slot.getAttribute('data-logo-compact') !== 'false';
      slot.innerHTML = getRocvaLogoHtml({ variant, compact });
    }
    const uiSlots = document.querySelectorAll('[data-ui-icon]');
    for (let j = 0; j < uiSlots.length; j += 1) {
      const el = uiSlots[j];
      const name = el.getAttribute('data-ui-icon');
      const size = Number(el.getAttribute('data-icon-size')) || 18;
      if (name) {
        el.innerHTML = getUiIconHtml(name, size);
      }
    }
  }

  function renderLesplanHtml(lesson) {
    const plan = validateLesopbouw(lesson.lesopbouw);
    const phasesHtml = plan.phases
      .map(function (p, idx) {
        return (
          '<li class="lesplan-phase">' +
          '<div class="lesplan-phase__head">' +
          '<span class="lesplan-phase__title">' + escapeHtml((idx + 1) + '. ' + p.fase) + '</span>' +
          '<span class="lesplan-phase__min">' + escapeHtml(p.minuten + ' min') + '</span>' +
          '</div>' +
          '<p class="lesplan-phase__desc">' + escapeHtml(p.beschrijving) + '</p>' +
          '</li>'
        );
      })
      .join('');

    const timelineHtml = plan.phases
      .map(function (p, idx) {
        return (
          '<span class="lesplan-timeline__seg lesplan-timeline__seg--' + idx + '" style="flex: ' + p.minuten + ' 1 0;" title="' +
          escapeHtml(p.fase + ' (' + p.minuten + ' min)') + '"></span>'
        );
      })
      .join('');

    const leerdoelenHtml = (lesson.leerdoelen || [])
      .map(function (item) {
        return '<li>' + escapeHtml(item) + '</li>';
      })
      .join('');

    const mosHtml = (lesson.mosRefs || [])
      .map(function (ref) {
        return '<span class="shell-badge shell-badge--info">' + escapeHtml(ref) + '</span>';
      })
      .join('');

    const digCompHtml = (lesson.digCompRefs || [])
      .map(function (ref) {
        return '<span class="shell-badge">' + escapeHtml('MBO Raad ' + ref) + '</span>';
      })
      .join('');

    const bpvHtml = (lesson.bpvReflectie || []).length > 0
      ? '<div class="lesplan-box"><h3>BPV-reflectievragen</h3><ul>' +
        lesson.bpvReflectie.map(function (q) { return '<li>' + escapeHtml(q) + '</li>'; }).join('') +
        '</ul></div>'
      : '';

    const docentHtml = lesson.docenttips
      ? '<div class="docent-tip-box">' + getUiIconHtml('lightbulb', 18) + '<div><strong>Docenttip:</strong> ' + escapeHtml(lesson.docenttips) + '</div></div>'
      : '';

    return (
      '<div class="lesplan-panel__header">' +
      '<h2 class="lesplan-panel__title">Lesopbouw van ' + escapeHtml(plan.totalMinutes || REQUIRED_LESSON_MINUTES) + ' minuten</h2>' +
      '<div class="lesplan-panel__header-actions">' +
      '<span class="shell-badge shell-badge--red">Totaal: ' + escapeHtml(plan.totalMinutes || REQUIRED_LESSON_MINUTES) + ' minuten</span>' +
      '<button type="button" class="shell-btn shell-btn--ghost no-print" data-action="close-lesplan" aria-label="Sluit lesplan">Sluiten</button>' +
      '</div>' +
      '</div>' +
      '<div class="lesplan-timeline" aria-hidden="true">' + timelineHtml + '</div>' +
      '<ol class="lesplan-phases">' + phasesHtml + '</ol>' +
      '<div class="lesplan-grid">' +
      '<div class="lesplan-box"><h3>Leerdoelen</h3><ul>' + leerdoelenHtml + '</ul></div>' +
      '<div class="lesplan-box"><h3>Kaders (MOS / Microsoft Learn / MBO Raad 3.1)</h3><div class="lesplan-refs">' + mosHtml + digCompHtml + '</div></div>' +
      bpvHtml +
      '</div>' +
      docentHtml
    );
  }

  function loadClassicScript(url) {
    if (loadedScriptPromises.has(url)) {
      return loadedScriptPromises.get(url);
    }
    const promise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = url;
      script.async = false;
      script.onload = function () {
        resolve(url);
      };
      script.onerror = function () {
        loadedScriptPromises.delete(url);
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
        reject(new Error('Kan script niet laden: ' + url));
      };
      document.head.appendChild(script);
    });
    loadedScriptPromises.set(url, promise);
    return promise;
  }

  function loadStylesheet(url) {
    if (loadedStylePromises.has(url)) {
      return loadedStylePromises.get(url);
    }
    const promise = new Promise(function (resolve) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.onload = function () {
        resolve(true);
      };
      link.onerror = function () {
        resolve(false);
      };
      document.head.appendChild(link);
    });
    loadedStylePromises.set(url, promise);
    return promise;
  }

  function loadScriptsSequentially(urls) {
    let chain = Promise.resolve();
    for (let i = 0; i < urls.length; i += 1) {
      const url = urls[i];
      chain = chain.then(function () {
        return loadClassicScript(url);
      });
    }
    return chain;
  }

  function renderNotFoundFallback(appEl, idInfo, modes, root) {
    appEl.setAttribute('data-lesson-id', '');
    appEl.setAttribute('data-level', '');
    appEl.setAttribute('data-onderdeel', '');
    appEl.setAttribute('data-week', '');
    appEl.setAttribute('data-shell-status', 'not-found');
    applyModesToDom(appEl, modes);

    const heading = idInfo.source === 'none' ? 'Geen les geselecteerd' : 'Les niet gevonden';
    const explanation =
      idInfo.source === 'none'
        ? 'Er is geen les-ID meegegeven in de URL. Kies een les van 90 minuten via het centrale keuzeportaal.'
        : 'De gevraagde les "' + idInfo.rawId + '" komt niet voor in het curriculum van Microsoft 365 (Office 365) Studentvaardigheden.';

    const portalLinkHtml =
      !modes.isLocked && !modes.isEmbed
        ? '<div class="shell-fallback__actions">' +
          '<a class="shell-btn shell-btn--primary" href="' + escapeHtml(root + 'index.html') + '">' +
          getUiIconHtml('home', 18) + ' Terug naar het keuzeportaal</a>' +
          '<a class="shell-btn" href="' + escapeHtml(root + 'docent.html') + '">' +
          getUiIconHtml('teacher', 18) + ' Bekijk docentenhandleiding</a>' +
          '</div>'
        : '';

    appEl.innerHTML =
      '<section class="shell-fallback" role="region" aria-label="Lesstatus">' +
      '<div class="shell-fallback__brand">' + getRocvaLogoHtml({ variant: 'light', compact: false }) + '</div>' +
      '<h1 class="shell-fallback__title">' + escapeHtml(heading) + '</h1>' +
      '<p class="shell-fallback__text">' + escapeHtml(explanation) + '</p>' +
      portalLinkHtml +
      '</section>';
  }

  function renderPackUnavailableFallback(appEl, lessonMeta, modes, root) {
    appEl.setAttribute('data-lesson-id', lessonMeta.id);
    appEl.setAttribute('data-level', String(lessonMeta.level));
    appEl.setAttribute('data-onderdeel', lessonMeta.onderdeel);
    appEl.setAttribute('data-week', String(lessonMeta.week));
    appEl.setAttribute('data-shell-status', 'pack-unavailable');
    appEl.style.setProperty('--sim-accent', lessonMeta.accentColor || '#ED1A3B');
    applyModesToDom(appEl, modes);

    const backLinkHtml =
      !modes.isLocked && !modes.isEmbed
        ? '<a class="shell-topbar__back" href="' + escapeHtml(root + 'index.html') + '" data-portal-only="true">' +
          getUiIconHtml('home', 16) + ' Keuzeportaal</a>'
        : '';

    const examBadge = lessonMeta.isExam
      ? '<span class="shell-badge shell-badge--red">Week 5 · Praktijkproef</span>'
      : '<span class="shell-badge">Week ' + escapeHtml(lessonMeta.week) + '</span>';

    appEl.innerHTML =
      '<section class="shell-topbar" aria-label="Lesinformatie">' +
      backLinkHtml +
      '<div class="shell-topbar__meta">' +
      '<div class="shell-topbar__badges">' +
      '<span class="shell-topbar__brand" data-role="topbar-rocva-logo">' + getRocvaLogoHtml({ variant: 'light', compact: true }) + '</span>' +
      getAppIconHtml(lessonMeta.onderdeel, 24) +
      '<span class="shell-badge shell-badge--accent">Niveau ' + escapeHtml(lessonMeta.level) + ' · ' + escapeHtml(lessonMeta.onderdeelLabel) + '</span>' +
      examBadge +
      '<span class="shell-badge">' + getUiIconHtml('clock', 14) + ' 90 min</span>' +
      '</div>' +
      '<div class="shell-topbar__heading-row">' +
      '<h1 class="shell-topbar__title">' + escapeHtml(lessonMeta.title) + '</h1>' +
      '<p class="shell-topbar__subtitle">' + escapeHtml(lessonMeta.subtitle) + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="shell-hud">' +
      '<div class="shell-topbar__actions">' +
      '<button type="button" class="shell-btn" data-action="toggle-lesplan" aria-expanded="true" aria-controls="o365-lesplan-panel">' +
      getUiIconHtml('clock', 18) + ' Lesplan (90 min)</button>' +
      '</div></div></section>' +
      '<div class="feedback-banner" data-role="feedback" data-feedback-type="info" role="status" aria-live="polite">' +
      getUiIconHtml('info', 18) +
      '<span>Het interactieve simulatorpakket voor deze les is nog niet geïnstalleerd of kon niet worden geladen. Hieronder kun je wel alvast het volledige 90-minuten lesplan bekijken.</span>' +
      '</div>' +
      '<section id="o365-lesplan-panel" class="lesplan-panel" data-panel="lesplan" aria-label="Lesopbouw 90 minuten" style="margin-top: var(--space-4);">' +
      renderLesplanHtml(lessonMeta) +
      '</section>';

    const toggleBtn = appEl.querySelector('[data-action="toggle-lesplan"]');
    const panelEl = appEl.querySelector('[data-panel="lesplan"]');
    const closeBtn = appEl.querySelector('[data-action="close-lesplan"]');
    if (toggleBtn && panelEl) {
      toggleBtn.addEventListener('click', function () {
        const willShow = panelEl.hidden;
        panelEl.hidden = !willShow;
        toggleBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
      });
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          panelEl.hidden = true;
          toggleBtn.setAttribute('aria-expanded', 'false');
          if (typeof toggleBtn.focus === 'function') {
            toggleBtn.focus();
          }
        });
      }
    }
  }

  function mount(appEl, lessonInput, options) {
    if (!appEl) {
      return null;
    }
    if (activeShellInstance && typeof activeShellInstance.destroy === 'function') {
      activeShellInstance.destroy();
      activeShellInstance = null;
    }

    const opts = isPlainObject(options) ? options : {};
    const modes = opts.modes || detectModes();
    const root = sanitizeRoot(opts.root !== undefined ? opts.root : (document.body ? document.body.dataset.root : ''));
    const storage = opts.storage || (global.O365 && global.O365.SafeStorage) || null;
    const curriculum = global.O365 && global.O365.CURRICULUM;
    let overlayLessons = LESSONS;
    if (isPlainObject(lessonInput)) {
      const inputKey = normalizeLessonKey(lessonInput.id);
      if (inputKey) {
        overlayLessons = Object.create(null);
        const existing = Object.prototype.hasOwnProperty.call(LESSONS, inputKey) ? LESSONS[inputKey] : null;
        overlayLessons[inputKey] = existing ? Object.assign({}, existing, lessonInput) : lessonInput;
      }
    }
    const mergedLesson = resolveLessonMeta(lessonInput && lessonInput.id, curriculum, overlayLessons) || lessonInput;
    const state = createShellState(mergedLesson, { modes });
    const audio = createAudioHelper(storage);

    let shellDestroyed = false;
    let mountToken = 0;
    let activeController = null;
    let lastSpiekTrigger = null;
    let elapsedSeconds = 0;
    let sessionCompleted = false;
    let sessionAttemptCounted = false;
    let currentHintTier = 0;
    let worstRetryMissionIndex = 0;

    appEl.setAttribute('data-lesson-id', safeString(mergedLesson && mergedLesson.id));
    appEl.setAttribute('data-level', safeString(mergedLesson && mergedLesson.level, '1'));
    appEl.setAttribute('data-onderdeel', safeString(mergedLesson && mergedLesson.onderdeel, 'basis'));
    appEl.setAttribute('data-week', safeString(mergedLesson && mergedLesson.week, '1'));
    appEl.setAttribute('data-practice-mode', state.practiceMode);
    appEl.setAttribute('data-shell-status', 'ready');
    appEl.style.setProperty('--sim-accent', (mergedLesson && mergedLesson.accentColor) || getAppColorSafe(mergedLesson && mergedLesson.onderdeel));
    applyModesToDom(appEl, modes);

    if (typeof document !== 'undefined' && mergedLesson.title) {
      document.title = mergedLesson.title + ' — Microsoft 365 (Office 365) | ROC van Amsterdam';
    }

    const backLinkHtml =
      !modes.isLocked && !modes.isEmbed
        ? '<a class="shell-topbar__back" href="' + escapeHtml(root + 'index.html') + '" data-portal-only="true">' +
          getUiIconHtml('home', 16) + ' Keuzeportaal</a>'
        : '';

    const examBadge = mergedLesson.isExam
      ? '<span class="shell-badge shell-badge--red">Week 5 · Praktijkproef</span>'
      : '<span class="shell-badge">Week ' + escapeHtml(mergedLesson.week) + '</span>';

    const tabsHtml = state.missions
      .map(function (m, idx) {
        const selected = idx === 0 ? 'true' : 'false';
        const tabIndex = idx === 0 ? '0' : '-1';
        return (
          '<button type="button" class="mission-tab" role="tab" aria-selected="' + selected + '" tabindex="' + tabIndex + '"' +
          ' title="' + escapeHtml(m.title) + '"' +
          ' data-mission-tab="' + escapeHtml(m.id) + '" data-mission-index="' + idx + '" data-completed="false">' +
          '<span class="mission-tab__badge" data-role="tab-badge">' + (idx + 1) + '</span>' +
          '<span class="mission-tab__label">' + escapeHtml(m.title) + '</span>' +
          '</button>'
        );
      })
      .join('');

    const certHeading = mergedLesson.isExam
      ? 'Oefencertificaat Praktijkproef — Microsoft 365 (Office 365)'
      : 'Voortgangsbewijs — Microsoft 365 (Office 365)';

    appEl.innerHTML =
      '<section class="shell-topbar" aria-label="Lesinformatie en voortgang">' +
      backLinkHtml +
      '<div class="shell-topbar__meta">' +
      '<div class="shell-topbar__badges">' +
      '<span class="shell-topbar__brand" data-role="topbar-rocva-logo">' + getRocvaLogoHtml({ variant: 'light', compact: true }) + '</span>' +
      '<span data-role="topbar-app-icon">' + getAppIconHtml(mergedLesson.primaryEngine || mergedLesson.onderdeel, 24) + '</span>' +
      '<span class="shell-badge shell-badge--accent">Niveau ' + escapeHtml(mergedLesson.level) + ' · ' + escapeHtml(mergedLesson.onderdeelLabel) + '</span>' +
      examBadge +
      '<span class="shell-badge">' + getUiIconHtml('clock', 14) + ' ' + escapeHtml(mergedLesson.durationMinutes || 90) + ' min</span>' +
      '</div>' +
      '<div class="shell-topbar__heading-row">' +
      '<h1 class="shell-topbar__title">' + escapeHtml(mergedLesson.title) + '</h1>' +
      '<p class="shell-topbar__subtitle">' + escapeHtml(mergedLesson.subtitle) + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="shell-hud" role="group" aria-label="Score en bediening">' +
      '<div class="shell-hud__metrics">' +
      '<div class="shell-metric" data-role="score-wrap">' +
      '<span class="shell-metric__label">Score</span>' +
      '<span class="shell-metric__value" data-metric="score" data-score="0" aria-live="polite">0%</span>' +
      '</div>' +
      '<div class="shell-metric" data-role="errors-wrap">' +
      '<span class="shell-metric__label">Fouten</span>' +
      '<span class="shell-metric__value" data-metric="errors" aria-live="polite">0</span>' +
      '</div>' +
      '</div>' +
      '<div class="shell-topbar__actions">' +
      '<button type="button" class="shell-btn" data-action="toggle-lesplan" aria-expanded="false" aria-controls="o365-lesplan-panel">' +
      getUiIconHtml('clock', 18) + ' Lesplan (90 min)</button>' +
      '<button type="button" class="shell-btn" data-action="toggle-spiekbriefje" aria-expanded="false" aria-controls="o365-spiekbriefje-panel">' +
      getUiIconHtml('lightbulb', 18) + ' Spiekbriefje</button>' +
      '<button type="button" class="shell-btn" data-action="reset-mission">' +
      getUiIconHtml('reset', 18) + ' Opnieuw</button>' +
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-audio" aria-pressed="' + (audio.isMuted() ? 'true' : 'false') + '" aria-label="' + (audio.isMuted() ? 'Geluid inschakelen' : 'Geluid dempen') + '" title="' + (audio.isMuted() ? 'Geluid inschakelen' : 'Geluid dempen') + '" data-muted="' + (audio.isMuted() ? 'true' : 'false') + '">' +
      getUiIconHtml(audio.isMuted() ? 'sound-off' : 'sound-on', 18) + '</button>' +
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-fullscreen" aria-pressed="false" aria-label="Volledig scherm" title="Volledig scherm">' +
      getUiIconHtml('fullscreen', 18) + '</button>' +
      '</div></div></section>' +

      '<section id="o365-lesplan-panel" class="lesplan-panel" data-panel="lesplan" aria-label="Lesopbouw 90 minuten" hidden>' +
      renderLesplanHtml(mergedLesson) +
      '</section>' +

      '<section id="o365-spiekbriefje-panel" class="shell-modal" data-panel="spiekbriefje" role="region" aria-labelledby="o365-spiekbriefje-title" hidden>' +
      '<div class="shell-modal__backdrop" data-role="spiekbriefje-backdrop"></div>' +
      '<div class="shell-modal__dialog" tabindex="-1">' +
      '<div class="shell-modal__header">' +
      '<h2 id="o365-spiekbriefje-title">Spiekbriefje &amp; opdrachthint</h2>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="close-spiekbriefje" aria-label="Sluit spiekbriefje">Sluiten</button>' +
      '</div>' +
      '<div class="shell-modal__body" data-role="spiekbriefje-body"></div>' +
      '</div>' +
      '</section>' +

      '<div class="mission-tabs" role="tablist" aria-label="Praktische opdrachten">' + tabsHtml + '</div>' +

      '<div class="shell-workspace">' +
      '<aside class="shell-sidebar" aria-label="Opdrachtbeschrijving en controlelijst">' +
      '<div class="practice-mode-bar" data-role="practice-mode-bar">' +
      '<div class="practice-mode-bar__info">' +
      '<span class="practice-mode-bar__pill" data-role="practice-mode-label">Oefenmodus</span>' +
      '<span class="practice-mode-bar__sub" data-role="practice-mode-sub">Met stapsgewijze begeleiding</span>' +
      '</div>' +
      '<button type="button" class="practice-mode-bar__toggle" data-action="toggle-practice-mode" aria-pressed="' + (state.practiceMode === 'independent' ? 'true' : 'false') + '">' +
      '<span data-role="practice-mode-btn-text">' + (state.practiceMode === 'independent' ? 'Oefenhulp aan' : 'Zelfstandig') + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="mission-briefing">' +
      '<div class="mission-briefing__eyebrow-row">' +
      '<span class="mission-briefing__eyebrow">Werkopdracht · ' + escapeHtml(mergedLesson.onderdeelLabel) + ' · Niveau ' + escapeHtml(mergedLesson.level) + '</span>' +
      '<span class="session-timer" data-role="session-timer" title="Verstreken oefentijd in deze les" aria-label="Verstreken oefentijd">00:00</span>' +
      '</div>' +
      '<h2 class="mission-briefing__title" data-role="mission-title"></h2>' +
      '<div class="mission-briefing__structured" data-role="mission-briefing">' +
      '<div class="mission-briefing__situatie" data-role="mission-situatie-wrap" hidden>' +
      '<span class="mission-briefing__field-label">Situatie</span>' +
      '<p class="mission-briefing__situatie-text" data-role="mission-situatie"></p>' +
      '</div>' +
      '<div class="mission-briefing__doel-wrap">' +
      '<span class="mission-briefing__field-label">Jouw doel</span>' +
      '<p class="mission-briefing__text" data-role="mission-doel"></p>' +
      '</div>' +
      '<div class="mission-briefing__goal-strip" data-role="mission-leerdoel-strip" hidden>' +
      '<span class="mission-briefing__goal-label">Leerdoel</span>' +
      '<p class="mission-briefing__goal-text" data-role="mission-leerdoel"></p>' +
      '<span class="mission-briefing__norm-pill" data-role="mission-norm-badge" hidden></span>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="shell-mobile-jump" data-action="jump-to-simulator">Direct naar simulator ↓</button>' +
      '</div>' +
      '<div class="mission-checklist" data-role="checklist-card">' +
      '<h3 class="mission-checklist__heading">' +
      '<span>Live controlelijst</span>' +
      '<span class="mission-checklist__counter" data-role="checklist-counter" aria-live="polite">0 van 0 stappen klaar</span>' +
      '</h3>' +
      '<div class="mission-checklist__progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Voortgang controlelijst" data-role="checklist-progress">' +
      '<div class="mission-checklist__progress-bar" data-role="checklist-progress-bar" style="width: 0%;"></div>' +
      '</div>' +
      '<ul class="checklist-list" data-role="checklist"></ul>' +
      '</div>' +
      '<div class="mission-hint" data-role="inline-hint-wrap">' +
      '<button type="button" class="mission-hint__toggle" data-action="toggle-inline-hint" aria-expanded="false" aria-controls="o365-inline-hint-body">' +
      '<span class="mission-hint__toggle-label" data-role="inline-hint-label">💡 Hint voor deze opdracht</span>' +
      '<span class="mission-hint__chevron" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div id="o365-inline-hint-body" class="mission-hint__body" data-role="inline-hint-body" hidden>' +
      '<div class="hint-ladder" data-role="hint-ladder">' +
      '<div class="hint-ladder__tier" data-hint-tier="1">' +
      '<span class="hint-ladder__badge" data-role="hint-tier-title-1">Trap 1 · Focus &amp; werkplekregel</span>' +
      '<p class="hint-ladder__text" data-role="hint-tier-text-1"></p>' +
      '</div>' +
      '<div class="hint-ladder__tier" data-hint-tier="2" hidden>' +
      '<span class="hint-ladder__badge" data-role="hint-tier-title-2">Trap 2 · Waar in de app kijken?</span>' +
      '<p class="hint-ladder__text" data-role="hint-tier-text-2"></p>' +
      '</div>' +
      '<div class="hint-ladder__tier hint-ladder__tier--full" data-hint-tier="3" hidden>' +
      '<span class="hint-ladder__badge" data-role="hint-tier-title-3">Trap 3 · Volledige aanpak</span>' +
      '<p class="mission-hint__text" data-role="inline-hint-text"></p>' +
      '</div>' +
      '</div>' +
      '<div class="hint-ladder__actions" data-role="hint-ladder-actions">' +
      '<button type="button" class="shell-btn mission-hint__step-btn" data-action="next-hint-tier">Volgende tip (Trap 2/3)</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="mission-error-log" data-role="error-log-wrap" hidden>' +
      '<button type="button" class="mission-error-log__toggle" data-action="toggle-error-log" aria-expanded="false" aria-controls="o365-error-log-body">' +
      '<span class="mission-error-log__label" data-role="error-log-label">Aandachtspunten (0)</span>' +
      '<span class="mission-hint__chevron" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div id="o365-error-log-body" class="mission-error-log__body" data-role="error-log-body" hidden>' +
      '<ul class="mission-error-log__list" data-role="error-log-list"></ul>' +
      '<div class="mission-error-log__nudge" data-role="error-recovery-nudge" role="note" hidden>' +
      'Geen zorgen: via <strong>Opnieuw</strong> start je alleen deze opdracht fris met 0 fouten (andere voltooide opdrachten blijven bewaard).' +
      '</div>' +
      '<div class="mission-error-log__actions" data-role="error-log-actions" hidden>' +
      '<button type="button" class="shell-btn mission-error-log__hint-btn" data-action="error-log-open-hint">Open denkhulp</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="mission-next-wrap" data-role="next-mission-wrap" hidden>' +
      '<div class="mission-takeaway" data-role="mission-takeaway"></div>' +
      '<button type="button" class="shell-btn shell-btn--primary" data-action="next-mission"><span data-role="next-mission-label">Volgende opdracht</span> ' + getUiIconHtml('chevron-right', 18) + '</button>' +
      '</div>' +
      '</aside>' +
      '<section class="shell-stage" aria-label="Interactieve Windows 11 & Microsoft 365 werkplek">' +
      '<div class="feedback-banner" data-role="feedback" data-feedback-type="info" role="status" aria-live="polite">Voer de stappen uit in de Windows 11 / Microsoft 365 werkomgeving hieronder. De controlelijst werkt direct live bij.</div>' +
      '<button type="button" class="shell-mobile-jump shell-mobile-jump--back" data-action="jump-to-checklist">↑ Terug naar controlelijst</button>' +
      '<div class="win11-desktop" data-win11-desktop="true">' +
        '<div class="win11-wallpaper">' +
          '<div class="win11-desktop-shortcuts" data-win11-role="desktop-shortcuts" hidden>' +
            '<button type="button" class="win11-shortcut" data-win11-action="restore">' +
              '<span data-win11-role="shortcut-icon"></span>' +
              '<span data-win11-role="shortcut-label">Actieve app openen</span>' +
            '</button>' +
            '<button type="button" class="win11-shortcut" data-win11-action="restore">' +
              '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h7l2.5 3H27a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" fill="#F5BA36"/><path d="M3 12h26v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V12z" fill="#FFD66B"/></svg>' +
              '<span>Verkenner</span>' +
            '</button>' +
            '<button type="button" class="win11-shortcut" data-win11-action="restore">' +
              '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="9" width="16" height="19" rx="2" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/><path d="M6 9h20M12 6h8v3h-8z" stroke="#475569" stroke-width="1.8" fill="none"/><path d="M12 14v9M16 14v9M20 14v9" stroke="#64748B" stroke-width="1.5"/></svg>' +
              '<span>Prullenbak</span>' +
            '</button>' +
            '<div class="win11-shortcut__hint">Het venster is geminimaliseerd naar het Windows 11-bureaublad. Klik op een bureaubladpictogram of op de actieve app in de taakbalk om verder te oefenen.</div>' +
          '</div>' +
          '<div class="win11-window" data-win11-role="window">' +
            '<div class="win11-titlebar">' +
              '<div class="win11-titlebar__left">' +
                '<span class="win11-titlebar__icon" data-win11-role="win-icon"></span>' +
                '<span class="win11-titlebar__title" data-win11-role="win-title">Windows 11 — Microsoft 365</span>' +
              '</div>' +
              '<div class="win11-titlebar__controls">' +
                '<button type="button" class="win11-winbtn" data-win11-action="minimize" aria-label="Venster minimaliseren" title="Minimaliseren">─</button>' +
                '<button type="button" class="win11-winbtn" data-win11-action="maximize" aria-pressed="false" aria-label="Venster maximaliseren" title="Maximaliseren">□</button>' +
                '<button type="button" class="win11-winbtn win11-winbtn--close" data-win11-action="close" aria-label="Venster sluiten" title="Venster minimaliseren naar bureaublad">✕</button>' +
              '</div>' +
            '</div>' +
            '<div class="simulator-host" data-simulator-engine="' + escapeHtml(mergedLesson.primaryEngine || mergedLesson.onderdeel) + '" data-mission-id=""></div>' +
          '</div>' +
          '<div id="o365-win11-startmenu" class="win11-startmenu" data-win11-role="startmenu" hidden>' +
            '<div class="win11-startmenu__head">' +
              '<span class="win11-startmenu__title">' + getRocvaMarkHtml({ size: 22, variant: 'light' }) + '<strong>Windows 11 Start — ROC van Amsterdam Werkplek</strong></span>' +
              '<button type="button" class="shell-btn shell-btn--ghost" data-win11-action="close-start">Sluiten</button>' +
            '</div>' +
            '<div class="win11-startmenu__grid">' +
              '<button type="button" class="win11-start-app" data-win11-startapp="onedrive">' + getAppIconHtml('onedrive-sharepoint', 24) + '<span>Verkenner</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="word">' + getAppIconHtml('word', 24) + '<span>Word</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="excel">' + getAppIconHtml('excel', 24) + '<span>Excel</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="powerpoint">' + getAppIconHtml('powerpoint', 24) + '<span>PowerPoint</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="outlook">' + getAppIconHtml('outlook', 24) + '<span>Outlook</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="teams">' + getAppIconHtml('teams', 24) + '<span>Teams</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="productivity">' + getAppIconHtml('onenote-forms-planner', 24) + '<span>OneNote</span></button>' +
              '<button type="button" class="win11-start-app" data-win11-startapp="security-ai">' + getAppIconHtml('veilig-ai', 24) + '<span>Beveiliging</span></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="win11-taskbar" role="toolbar" aria-label="Windows 11 Taakbalk">' +
          '<div class="win11-taskbar__spacer"></div>' +
          '<div class="win11-taskbar__apps">' +
            '<button type="button" class="win11-tb-btn" data-win11-action="toggle-start" aria-expanded="false" aria-controls="o365-win11-startmenu" aria-label="Startmenu openen" title="Start">' +
              '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="9" height="9" rx="1.2" fill="#00A4EF"/><rect x="13" y="2" width="9" height="9" rx="1.2" fill="#0078D4"/><rect x="2" y="13" width="9" height="9" rx="1.2" fill="#0078D4"/><rect x="13" y="13" width="9" height="9" rx="1.2" fill="#005A9E"/></svg>' +
            '</button>' +
            '<button type="button" class="win11-tb-btn" data-win11-tbapp="onedrive" aria-label="Bestandsverkenner / OneDrive" title="Bestandsverkenner & OneDrive">' +
              '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6.5A1.5 1.5 0 0 1 3.5 5H9l2 2h9.5A1.5 1.5 0 0 1 22 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-12z" fill="#F5BA36"/><path d="M2 9.5h20v9a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-9z" fill="#FFD66B"/></svg>' +
            '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="word" aria-label="Microsoft Word" title="Microsoft Word">' + getAppIconHtml('word', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="excel" aria-label="Microsoft Excel" title="Microsoft Excel">' + getAppIconHtml('excel', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="powerpoint" aria-label="Microsoft PowerPoint" title="Microsoft PowerPoint">' + getAppIconHtml('powerpoint', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="outlook" aria-label="Microsoft Outlook" title="Microsoft Outlook">' + getAppIconHtml('outlook', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="teams" aria-label="Microsoft Teams" title="Microsoft Teams">' + getAppIconHtml('teams', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="productivity" aria-label="OneNote, Forms & Planner" title="OneNote, Forms & Planner">' + getAppIconHtml('onenote-forms-planner', 22) + '</button>' +
            '<button type="button" class="win11-tb-btn win11-tb-btn--secondary" data-win11-tbapp="security-ai" aria-label="Beveiliging & Copilot AI" title="Beveiliging & Copilot AI">' + getAppIconHtml('veilig-ai', 22) + '</button>' +
          '</div>' +
          '<div class="win11-taskbar__tray">' +
            '<span class="win11-tray-icons" aria-hidden="true">' +
              '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6.5 18h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 7.5 4 4 0 0 0 6.5 18z" fill="#0078D4"/></svg>' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor"/></svg>' +
            '</span>' +
            '<div class="win11-clock"><span data-win11-role="clock-time">10:15</span><span data-win11-role="clock-date">02-12-2026</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '</section>' +
      '</div>' +

      '<section class="retry-banner" data-panel="retry-banner" role="alert" hidden>' +
      '<div class="retry-banner__content">' +
      '<h2 class="retry-banner__title">Nog net onder de slaagnorm van 80%</h2>' +
      '<p class="retry-banner__text" data-role="retry-text"></p>' +
      '<p class="retry-banner__breakdown" data-role="retry-breakdown" hidden></p>' +
      '</div>' +
      '<div class="retry-banner__actions">' +
      '<button type="button" class="shell-btn shell-btn--primary" data-action="retry-worst-mission" hidden>' + getUiIconHtml('reset', 18) + ' <span data-role="retry-worst-label">Direct verbeteren</span></button>' +
      '<button type="button" class="shell-btn" data-action="retry-lesson">' + getUiIconHtml('reset', 18) + ' Hele les opnieuw proberen</button>' +
      '</div>' +
      '</section>' +

      '<section class="debrief-panel no-print" data-panel="debrief" aria-label="Terugblik en BPV-zelfcheck" hidden>' +
      '<div class="debrief-card">' +
      '<div class="debrief-card__header">' +
      '<h2 class="debrief-card__title">Terugblik &amp; BPV-zelfcheck</h2>' +
      '<span class="debrief-card__saved" data-role="bpv-saved-status" aria-live="polite"></span>' +
      '</div>' +
      '<div class="debrief-scorecard" data-role="debrief-scorecard"></div>' +
      '<div class="debrief-grid">' +
      '<div class="debrief-block">' +
      '<h3>Wat je hebt geoefend</h3>' +
      '<ul class="debrief-list" data-role="debrief-leerdoelen"></ul>' +
      '<div class="debrief-refs" data-role="debrief-mos-refs"></div>' +
      '</div>' +
      '<div class="debrief-block">' +
      '<h3>Aandachtspunten uit deze les</h3>' +
      '<div data-role="debrief-errors"></div>' +
      '</div>' +
      '</div>' +
      '<div class="debrief-bpv" data-role="debrief-bpv-wrap" hidden>' +
      '<h3>BPV-reflectie (stage &amp; werk)</h3>' +
      '<p class="debrief-bpv__intro">Geef per praktijkvraag aan hoe zeker je bent voor je stage of werkplek en voeg optioneel een korte notitie toe.</p>' +
      '<div class="debrief-bpv__list" data-role="debrief-bpv-list"></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="certificate-panel" data-panel="certificate" data-unlocked="false" data-cert-state="locked" aria-label="Voltooiingscertificaat" hidden>' +
      '<div class="certificate-card">' +
      '<div class="certificate-card__header">' +
      '<div class="certificate-card__logo">' + getRocvaLogoHtml({ variant: 'light', compact: false }) + '</div>' +
      '<div class="certificate-card__seal-wrap">' +
      '<div class="certificate-card__badges">' +
      '<span class="certificate-card__badge">' + getUiIconHtml('award', 16) + ' Behaald · ≥ 80%</span>' +
      '<span class="certificate-card__mode-badge" data-role="cert-mode-badge">Voltooid met oefenhulp</span>' +
      '</div>' +
      getRocvaSealHtml({ size: 68, label: mergedLesson.isExam ? 'PRAKTIJKPROEF' : 'BEHAALD' }) +
      '</div>' +
      '</div>' +
      '<h2 class="certificate-card__title">' + escapeHtml(certHeading) + '</h2>' +
      '<p class="certificate-card__student-print">Uitgereikt aan: <strong class="certificate-card__student-name" data-role="cert-name-display"></strong></p>' +
      '<dl class="certificate-card__meta">' +
      '<div><dt>Les</dt><dd data-role="cert-lesson-title">' + escapeHtml(mergedLesson.title) + '</dd></div>' +
      '<div><dt>Niveau &amp; Onderdeel</dt><dd data-role="cert-track">' + escapeHtml('MBO Niveau ' + mergedLesson.level + ' · ' + mergedLesson.onderdeelLabel + ' (Week ' + mergedLesson.week + ')') + '</dd></div>' +
      '<div><dt>Eindscore</dt><dd data-role="cert-score">0%</dd></div>' +
      '<div><dt>Datum</dt><dd data-role="cert-date">' + escapeHtml(formatDutchDate()) + '</dd></div>' +
      '</dl>' +
      '<p class="certificate-card__bpv-summary" data-role="cert-bpv-summary" hidden></p>' +
      '<div class="certificate-card__form">' +
      '<label class="certificate-card__label" for="cert-student-name-input">Volledige naam student (voor Canvas PDF-certificaat)</label>' +
      '<input id="cert-student-name-input" class="certificate-card__input" type="text" maxlength="120" autocomplete="name" placeholder="Voor- en achternaam" data-input="cert-student-name">' +
      '<p class="certificate-card__error" data-role="cert-error" role="alert" hidden></p>' +
      '<div class="certificate-card__actions">' +
      '<button type="button" class="shell-btn shell-btn--primary" data-action="print-certificate" disabled>' + getUiIconHtml('printer', 18) + ' Printen / Opslaan als PDF</button>' +
      '</div></div>' +
      '<p class="certificate-card__footer">ROC van Amsterdam | Flevoland · MBO College Westpoort — Microsoft 365 (Office 365) Studentvaardigheden (90 min praktijkles, slaagnorm ≥ 80%). Oefencertificaat / voortgangsbewijs voor intern onderwijsgebruik (Canvas LMS / BPV) — geen officieel Microsoft Office Specialist (MOS)-certificaat. Onafhankelijk onderwijsproject, niet verbonden aan Microsoft Corporation.</p>' +
      '</div>' +
      '</section>' +

      '<section class="print-locked-notice" data-role="print-locked-notice" aria-hidden="true">' +
      '<div class="print-locked-notice__logo">' + getRocvaLogoHtml({ variant: 'light', compact: false }) + '</div>' +
      '<h2 class="print-locked-notice__title">Oefencertificaat nog vergrendeld</h2>' +
      '<p class="print-locked-notice__meta">' + escapeHtml('MBO Niveau ' + mergedLesson.level + ' · ' + mergedLesson.onderdeelLabel + ' (Week ' + mergedLesson.week + ') — ' + mergedLesson.title) + '</p>' +
      '<p class="print-locked-notice__text">Rond alle praktijkopdrachten van deze les af met een eindscore van minimaal ' + PASS_THRESHOLD + '% om het oefencertificaat / voortgangsbewijs vrij te geven en als A4 PDF op te slaan.</p>' +
      '<p class="print-locked-notice__tip"><strong>Tip voor docenten:</strong> Wil je het 90-minuten lesplan printen? Klik eerst op <em>Lesplan (90 min)</em> in de bovenbalk en druk daarna opnieuw op Printen.</p>' +
      '</section>';

    const scoreEl = appEl.querySelector('[data-metric="score"]');
    const scoreWrapEl = appEl.querySelector('[data-role="score-wrap"]');
    const errorsEl = appEl.querySelector('[data-metric="errors"]');
    const errorsWrapEl = appEl.querySelector('[data-role="errors-wrap"]');
    const lesplanBtn = appEl.querySelector('[data-action="toggle-lesplan"]');
    const lesplanPanel = appEl.querySelector('[data-panel="lesplan"]');
    const spiekBtn = appEl.querySelector('[data-action="toggle-spiekbriefje"]');
    const spiekModal = appEl.querySelector('[data-panel="spiekbriefje"]');
    const spiekDialog = spiekModal ? spiekModal.querySelector('.shell-modal__dialog') : null;
    const spiekBody = appEl.querySelector('[data-role="spiekbriefje-body"]');
    const resetMissionBtn = appEl.querySelector('[data-action="reset-mission"]');
    const retryLessonBtn = appEl.querySelector('[data-action="retry-lesson"]');
    const retryWorstBtn = appEl.querySelector('[data-action="retry-worst-mission"]');
    const retryWorstLabelEl = appEl.querySelector('[data-role="retry-worst-label"]');
    const retryBreakdownEl = appEl.querySelector('[data-role="retry-breakdown"]');
    const audioBtn = appEl.querySelector('[data-action="toggle-audio"]');
    const fullscreenBtn = appEl.querySelector('[data-action="toggle-fullscreen"]');
    const practiceModeToggleBtn = appEl.querySelector('[data-action="toggle-practice-mode"]');
    const practiceModeLabelEl = appEl.querySelector('[data-role="practice-mode-label"]');
    const practiceModeSubEl = appEl.querySelector('[data-role="practice-mode-sub"]');
    const practiceModeBtnTextEl = appEl.querySelector('[data-role="practice-mode-btn-text"]');
    const sessionTimerEl = appEl.querySelector('[data-role="session-timer"]');
    const nextMissionWrap = appEl.querySelector('[data-role="next-mission-wrap"]');
    const nextMissionBtn = appEl.querySelector('[data-action="next-mission"]');
    const nextMissionLabelEl = appEl.querySelector('[data-role="next-mission-label"]');
    const missionTakeawayEl = appEl.querySelector('[data-role="mission-takeaway"]');
    const missionTitleEl = appEl.querySelector('[data-role="mission-title"]');
    const missionSituatieWrapEl = appEl.querySelector('[data-role="mission-situatie-wrap"]');
    const missionSituatieEl = appEl.querySelector('[data-role="mission-situatie"]');
    const missionDoelEl = appEl.querySelector('[data-role="mission-doel"]');
    const missionLeerdoelStripEl = appEl.querySelector('[data-role="mission-leerdoel-strip"]');
    const missionLeerdoelEl = appEl.querySelector('[data-role="mission-leerdoel"]');
    const missionNormBadgeEl = appEl.querySelector('[data-role="mission-norm-badge"]');
    const checklistCardEl = appEl.querySelector('[data-role="checklist-card"]');
    const checklistEl = appEl.querySelector('[data-role="checklist"]');
    const checklistCounterEl = appEl.querySelector('[data-role="checklist-counter"]');
    const checklistProgressEl = appEl.querySelector('[data-role="checklist-progress"]');
    const checklistProgressBarEl = appEl.querySelector('[data-role="checklist-progress-bar"]');
    const inlineHintBtn = appEl.querySelector('[data-action="toggle-inline-hint"]');
    const inlineHintLabelEl = appEl.querySelector('[data-role="inline-hint-label"]');
    const inlineHintBody = appEl.querySelector('[data-role="inline-hint-body"]');
    const hintTier1El = appEl.querySelector('[data-hint-tier="1"]');
    const hintTier2El = appEl.querySelector('[data-hint-tier="2"]');
    const hintTier3El = appEl.querySelector('[data-hint-tier="3"]');
    const hintTier1TitleEl = appEl.querySelector('[data-role="hint-tier-title-1"]');
    const hintTier2TitleEl = appEl.querySelector('[data-role="hint-tier-title-2"]');
    const hintTier3TitleEl = appEl.querySelector('[data-role="hint-tier-title-3"]');
    const hintTier1TextEl = appEl.querySelector('[data-role="hint-tier-text-1"]');
    const hintTier2TextEl = appEl.querySelector('[data-role="hint-tier-text-2"]');
    const inlineHintTextEl = appEl.querySelector('[data-role="inline-hint-text"]');
    const nextHintTierBtn = appEl.querySelector('[data-action="next-hint-tier"]');
    const hintLadderActionsEl = appEl.querySelector('[data-role="hint-ladder-actions"]');
    const errorLogWrap = appEl.querySelector('[data-role="error-log-wrap"]');
    const errorLogBtn = appEl.querySelector('[data-action="toggle-error-log"]');
    const errorLogLabelEl = appEl.querySelector('[data-role="error-log-label"]');
    const errorLogBody = appEl.querySelector('[data-role="error-log-body"]');
    const errorLogListEl = appEl.querySelector('[data-role="error-log-list"]');
    const errorRecoveryNudgeEl = appEl.querySelector('[data-role="error-recovery-nudge"]');
    const errorLogActionsEl = appEl.querySelector('[data-role="error-log-actions"]');
    const errorLogOpenHintBtn = appEl.querySelector('[data-action="error-log-open-hint"]');
    const jumpToSimBtn = appEl.querySelector('[data-action="jump-to-simulator"]');
    const jumpToChecklistBtn = appEl.querySelector('[data-action="jump-to-checklist"]');
    const feedbackEl = appEl.querySelector('[data-role="feedback"]');
    const simulatorHost = appEl.querySelector('.simulator-host');
    const winDesktopEl = appEl.querySelector('[data-win11-desktop="true"]');
    const winWindowEl = appEl.querySelector('[data-win11-role="window"]');
    const winShortcutsEl = appEl.querySelector('[data-win11-role="desktop-shortcuts"]');
    const winStartMenuEl = appEl.querySelector('[data-win11-role="startmenu"]');
    const winIconEl = appEl.querySelector('[data-win11-role="win-icon"]');
    const winTitleEl = appEl.querySelector('[data-win11-role="win-title"]');
    const winShortcutIconEl = appEl.querySelector('[data-win11-role="shortcut-icon"]');
    const winShortcutLabelEl = appEl.querySelector('[data-win11-role="shortcut-label"]');
    const winClockTimeEl = appEl.querySelector('[data-win11-role="clock-time"]');
    const winClockDateEl = appEl.querySelector('[data-win11-role="clock-date"]');
    const topbarAppIcon = appEl.querySelector('[data-role="topbar-app-icon"]');
    const retryBanner = appEl.querySelector('[data-panel="retry-banner"]');
    const retryTextEl = appEl.querySelector('[data-role="retry-text"]');
    const debriefPanel = appEl.querySelector('[data-panel="debrief"]');
    const debriefScorecardEl = appEl.querySelector('[data-role="debrief-scorecard"]');
    const debriefLeerdoelenEl = appEl.querySelector('[data-role="debrief-leerdoelen"]');
    const debriefMosRefsEl = appEl.querySelector('[data-role="debrief-mos-refs"]');
    const debriefErrorsEl = appEl.querySelector('[data-role="debrief-errors"]');
    const debriefBpvWrapEl = appEl.querySelector('[data-role="debrief-bpv-wrap"]');
    const debriefBpvListEl = appEl.querySelector('[data-role="debrief-bpv-list"]');
    const bpvSavedStatusEl = appEl.querySelector('[data-role="bpv-saved-status"]');
    const certPanel = appEl.querySelector('[data-panel="certificate"]');
    const certModeBadgeEl = appEl.querySelector('[data-role="cert-mode-badge"]');
    const certBpvSummaryEl = appEl.querySelector('[data-role="cert-bpv-summary"]');
    const certNameInput = appEl.querySelector('[data-input="cert-student-name"]');
    const certNameDisplay = appEl.querySelector('[data-role="cert-name-display"]');
    const certScoreEl = appEl.querySelector('[data-role="cert-score"]');
    const certDateEl = appEl.querySelector('[data-role="cert-date"]');
    const certErrorEl = appEl.querySelector('[data-role="cert-error"]');
    const printCertBtn = appEl.querySelector('[data-action="print-certificate"]');

    // Initialize student name from SafeStorage
    const savedName = storage && typeof storage.getStudentName === 'function' ? storage.getStudentName() : '';
    if (certNameInput) {
      certNameInput.value = savedName;
    }
    if (certNameDisplay) {
      certNameDisplay.textContent = savedName || 'Nog niet ingevuld';
    }

    function getBpvStorageKey() {
      return mergedLesson && mergedLesson.id ? 'bpv_reflection_' + mergedLesson.id : '';
    }

    function loadBpvReflection() {
      const key = getBpvStorageKey();
      if (!key || !storage || typeof storage.get !== 'function') {
        return { items: {} };
      }
      const saved = storage.get(key, null);
      if (isPlainObject(saved) && isPlainObject(saved.items)) {
        return { items: Object.assign({}, saved.items) };
      }
      return { items: {} };
    }

    const bpvReflectionState = loadBpvReflection();

    function saveBpvReflection() {
      const key = getBpvStorageKey();
      if (!key || !storage || typeof storage.set !== 'function') {
        return;
      }
      storage.set(key, {
        items: bpvReflectionState.items,
        updatedAt: new Date().toISOString(),
      });
      if (bpvSavedStatusEl) {
        bpvSavedStatusEl.textContent = 'Zelfcheck opgeslagen';
      }
      updateCertBpvSummary();
    }

    function updateCertBpvSummary() {
      if (!certBpvSummaryEl) {
        return;
      }
      const questions = Array.isArray(mergedLesson.bpvReflectie) ? mergedLesson.bpvReflectie : [];
      if (questions.length === 0) {
        certBpvSummaryEl.hidden = true;
        return;
      }
      let mastered = 0;
      let practice = 0;
      for (let i = 0; i < questions.length; i += 1) {
        const entry = bpvReflectionState.items[String(i)];
        if (entry && entry.status === 'mastered') {
          mastered += 1;
        } else if (entry && entry.status === 'practice') {
          practice += 1;
        }
      }
      if (mastered === 0 && practice === 0) {
        certBpvSummaryEl.hidden = true;
        return;
      }
      certBpvSummaryEl.textContent =
        'BPV-zelfcheck ingevuld: ' +
        mastered +
        ' van ' +
        questions.length +
        ' beheerst' +
        (practice > 0 ? ' · ' + practice + ' nog oefenen op stage' : ' · klaar voor stage/werkplek') +
        '.';
      certBpvSummaryEl.hidden = false;
    }

    function updateCertModeBadge() {
      if (!certModeBadgeEl) {
        return;
      }
      const modeInfo = getCertificateModeInfo(state);
      certModeBadgeEl.textContent = modeInfo.label;
      certModeBadgeEl.setAttribute('data-mode-variant', modeInfo.variant);
    }

    function syncPracticeModeDom() {
      const isIndep = state.practiceMode === 'independent';
      appEl.setAttribute('data-practice-mode', state.practiceMode);
      if (practiceModeLabelEl) {
        practiceModeLabelEl.textContent = isIndep ? 'Zelfstandig / Praktijkproef' : 'Oefenmodus';
      }
      if (practiceModeSubEl) {
        practiceModeSubEl.textContent = isIndep
          ? 'Zonder stapsgewijze aanwijzingen'
          : 'Met stapsgewijze begeleiding';
      }
      if (practiceModeToggleBtn) {
        practiceModeToggleBtn.setAttribute('aria-pressed', isIndep ? 'true' : 'false');
      }
      if (practiceModeBtnTextEl) {
        practiceModeBtnTextEl.textContent = isIndep ? 'Oefenhulp aan' : 'Zelfstandig';
      }
      if (inlineHintLabelEl) {
        inlineHintLabelEl.textContent = isIndep
          ? '🔒 Hint (zelfstandig — klik alleen bij noodhulp)'
          : '💡 Hint voor deze opdracht';
      }
      updateCertModeBadge();
    }

    function renderWerkopdrachtDom(missionState, idx) {
      const parsed = parseWerkopdracht(missionState, mergedLesson, idx);
      if (missionSituatieWrapEl && missionSituatieEl) {
        if (parsed.situatie) {
          missionSituatieEl.textContent = parsed.situatie;
          missionSituatieWrapEl.hidden = false;
        } else {
          missionSituatieEl.textContent = '';
          missionSituatieWrapEl.hidden = true;
        }
      }
      if (missionDoelEl) {
        missionDoelEl.innerHTML = formatShortcutsHtml(escapeHtml(parsed.doel));
      }
      if (missionLeerdoelStripEl && missionLeerdoelEl) {
        const hasGoalOrNorm = Boolean(parsed.leerdoel || parsed.normBadge);
        missionLeerdoelStripEl.hidden = !hasGoalOrNorm;
        missionLeerdoelEl.textContent = parsed.leerdoel;
        missionLeerdoelEl.hidden = !parsed.leerdoel;
        if (missionNormBadgeEl) {
          missionNormBadgeEl.textContent = parsed.normBadge;
          missionNormBadgeEl.hidden = !parsed.normBadge;
        }
      }
    }

    function renderProgressiveHintDom(missionState) {
      const ladder = buildProgressiveHints(missionState, mergedLesson, state.activeIndex);
      const t1 = ladder.tiers[0];
      const t2 = ladder.tiers[1];
      const t3 = ladder.tiers[2];
      const unlocked = Math.max(ladder.initialUnlocked, Math.min(3, currentHintTier || ladder.initialUnlocked));

      if (hintTier1TitleEl && t1) hintTier1TitleEl.textContent = t1.title;
      if (hintTier2TitleEl && t2) hintTier2TitleEl.textContent = t2.title;
      if (hintTier3TitleEl && t3) hintTier3TitleEl.textContent = t3.title;
      if (hintTier1TextEl && t1) hintTier1TextEl.innerHTML = t1.html;
      if (hintTier2TextEl && t2) hintTier2TextEl.innerHTML = t2.html;
      if (inlineHintTextEl && t3) inlineHintTextEl.innerHTML = t3.html;

      if (hintTier1El) hintTier1El.hidden = false;
      if (hintTier2El) hintTier2El.hidden = unlocked < 2;
      if (hintTier3El) hintTier3El.hidden = unlocked < 3;

      if (nextHintTierBtn && hintLadderActionsEl) {
        if (unlocked >= 3) {
          hintLadderActionsEl.hidden = true;
          nextHintTierBtn.hidden = true;
        } else {
          hintLadderActionsEl.hidden = false;
          nextHintTierBtn.hidden = false;
          if (unlocked === 1) {
            nextHintTierBtn.textContent = 'Volgende tip (Trap 2/3)';
          } else {
            nextHintTierBtn.textContent =
              ladder.level === 1
                ? 'Toon stap-voor-stap aanpak (Trap 3)'
                : 'Toon volledige aanpak (Trap 3/3)';
          }
        }
      }
      return ladder;
    }

    function renderMissionTakeawayDom(missionState, idx) {
      if (!missionTakeawayEl || !missionState) {
        return;
      }
      const takeaway = buildMissionTakeaway(missionState, mergedLesson, idx);
      const goalHtml = takeaway.leerdoel
        ? '<p class="mission-takeaway__goal"><strong>Behaald leerdoel:</strong> ' + escapeHtml(takeaway.leerdoel) + '</p>'
        : '';
      missionTakeawayEl.innerHTML =
        '<div class="mission-takeaway__head">' +
        getUiIconHtml('check', 16) +
        '<span>Praktijktransfer · Wat neem je mee?</span>' +
        '</div>' +
        '<p class="mission-takeaway__result">' + escapeHtml(takeaway.resultText) + '</p>' +
        goalHtml +
        '<p class="mission-takeaway__tip"><strong>Praktijktip voor M365:</strong> ' +
        formatShortcutsHtml(escapeHtml(takeaway.practiceTip)) +
        '</p>';
    }

    function setErrorLogOpen(isOpen) {
      if (!errorLogBtn || !errorLogBody) {
        return;
      }
      const open = Boolean(isOpen);
      errorLogBody.hidden = !open;
      errorLogBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function renderErrorLogDom(missionState, options) {
      if (!errorLogWrap || !errorLogLabelEl || !errorLogListEl) {
        return;
      }
      const opts = isPlainObject(options) ? options : {};
      const entries = missionState && Array.isArray(missionState.errorLog) ? missionState.errorLog : [];
      if (entries.length === 0) {
        errorLogWrap.hidden = true;
        setErrorLogOpen(false);
        errorLogLabelEl.textContent = 'Aandachtspunten (0)';
        errorLogListEl.innerHTML = '';
        if (errorRecoveryNudgeEl) {
          errorRecoveryNudgeEl.hidden = true;
        }
        if (errorLogActionsEl) {
          errorLogActionsEl.hidden = true;
        }
        return;
      }
      let totalCount = 0;
      let hasRepeat = false;
      for (let i = 0; i < entries.length; i += 1) {
        const cnt = Math.max(1, Math.round(safeFiniteNumber(entries[i].count, 1)));
        totalCount += cnt;
        if (cnt >= 2) {
          hasRepeat = true;
        }
      }
      errorLogWrap.hidden = false;
      errorLogLabelEl.textContent = 'Aandachtspunten (' + totalCount + ')';
      errorLogListEl.innerHTML = entries
        .map(function (entry) {
          const isRepeat = entry.count >= 2;
          const countBadge = entry.count > 1
            ? '<span class="mission-error-log__count">' + entry.count + '×</span>'
            : '';
          const repeatTag = isRepeat
            ? '<span class="mission-error-log__repeat">Terugkerend aandachtspunt</span> '
            : '';
          const stepPrefix = entry.stepLabel
            ? '<span class="mission-error-log__step">' + escapeHtml(entry.stepLabel) + '</span> '
            : '';
          return (
            '<li class="mission-error-log__item" data-repeated="' + (isRepeat ? 'true' : 'false') + '">' +
            '<span class="mission-error-log__msg">' + repeatTag + stepPrefix + escapeHtml(entry.message) + '</span>' +
            countBadge +
            '</li>'
          );
        })
        .join('');

      const isGuided = state.practiceMode !== 'independent';
      const missionErrors = missionState ? safeFiniteNumber(missionState.errors, 0) : 0;
      if (errorRecoveryNudgeEl) {
        errorRecoveryNudgeEl.hidden = !(missionErrors >= 3 && !missionState.completed);
      }
      if (errorLogActionsEl) {
        errorLogActionsEl.hidden = !(isGuided && !missionState.completed);
      }
      if (opts.autoExpand && isGuided && (hasRepeat || missionErrors >= 2)) {
        setErrorLogOpen(true);
      }
    }

    function renderDebriefPanel(metrics) {
      if (!debriefPanel) {
        return;
      }
      const showDebrief = Boolean(metrics && metrics.allMissionsCompleted);
      debriefPanel.hidden = !showDebrief;
      if (!showDebrief) {
        return;
      }

      if (debriefScorecardEl) {
        const card = buildDebriefScorecard(state, elapsedSeconds);
        const spiekSummary = card.usedSpiekbriefje ? ' · Spiekbriefje gebruikt' : '';
        const hintsSummary = card.hintsUsed > 0 ? card.hintsUsed + '× hulp' : '0 hints';
        const rowsHtml = card.rows
          .map(function (row) {
            const statusClass = row.errors === 0
              ? 'debrief-scorecard__status debrief-scorecard__status--ok'
              : 'debrief-scorecard__status debrief-scorecard__status--warn';
            const improveBtn = row.canImprove
              ? '<button type="button" class="shell-btn debrief-improve-btn" data-action="debrief-retry-mission" data-mission-index="' +
                row.index + '">Verbeter Opdracht ' + row.number + '</button>'
              : '';
            return (
              '<li class="debrief-scorecard__row">' +
              '<div class="debrief-scorecard__row-info">' +
              '<span class="debrief-scorecard__row-title">' + escapeHtml(row.title) + '</span>' +
              '<span class="' + statusClass + '">' + escapeHtml(row.statusLabel) + '</span>' +
              '</div>' +
              improveBtn +
              '</li>'
            );
          })
          .join('');

        debriefScorecardEl.innerHTML =
          '<div class="debrief-scorecard__summary">' +
          '<span class="shell-badge shell-badge--accent">Score: ' + escapeHtml(card.score + '%') + '</span>' +
          '<span class="shell-badge">Oefentijd: ' + escapeHtml(card.elapsedFormatted) + '</span>' +
          '<span class="shell-badge">' + escapeHtml(card.modeLabel) + '</span>' +
          '<span class="shell-badge">' + escapeHtml(hintsSummary + spiekSummary) + '</span>' +
          '</div>' +
          '<h3 class="debrief-scorecard__heading">Resultaatoverzicht per opdracht</h3>' +
          '<ul class="debrief-scorecard__list">' + rowsHtml + '</ul>';
      }

      if (debriefLeerdoelenEl) {
        const doelen = Array.isArray(mergedLesson.leerdoelen) ? mergedLesson.leerdoelen : [];
        debriefLeerdoelenEl.innerHTML = doelen.length > 0
          ? doelen.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join('')
          : '<li>Praktische Microsoft 365-opdrachten zelfstandig uitgevoerd.</li>';
      }

      if (debriefMosRefsEl) {
        const refs = Array.isArray(mergedLesson.mosRefs) ? mergedLesson.mosRefs : [];
        debriefMosRefsEl.innerHTML = refs
          .map(function (r) { return '<span class="shell-badge shell-badge--accent">' + escapeHtml(r) + '</span>'; })
          .join('');
      }

      if (debriefErrorsEl) {
        const allItems = [];
        for (let i = 0; i < state.missions.length; i += 1) {
          const m = state.missions[i];
          if (m && Array.isArray(m.errorLog)) {
            for (let j = 0; j < m.errorLog.length; j += 1) {
              allItems.push({
                missionNum: i + 1,
                message: m.errorLog[j].message,
                count: m.errorLog[j].count || 1,
              });
            }
          }
        }
        if (allItems.length === 0) {
          debriefErrorsEl.innerHTML = '<p class="debrief-perfect">Foutloos gewerkt — sterk!</p>';
        } else {
          debriefErrorsEl.innerHTML =
            '<ul class="debrief-error-list">' +
            allItems
              .slice(0, 8)
              .map(function (item) {
                const mult = item.count > 1 ? ' (' + item.count + '×)' : '';
                return (
                  '<li><strong>Opdracht ' +
                  item.missionNum +
                  ':</strong> ' +
                  escapeHtml(item.message + mult) +
                  '</li>'
                );
              })
              .join('') +
            '</ul>';
        }
      }

      const bpvQuestions = Array.isArray(mergedLesson.bpvReflectie) ? mergedLesson.bpvReflectie : [];
      if (debriefBpvWrapEl && debriefBpvListEl) {
        if (bpvQuestions.length === 0) {
          debriefBpvWrapEl.hidden = true;
        } else {
          debriefBpvWrapEl.hidden = false;
          if (!debriefBpvListEl.hasAttribute('data-bpv-rendered')) {
            debriefBpvListEl.setAttribute('data-bpv-rendered', 'true');
            debriefBpvListEl.innerHTML = bpvQuestions
              .map(function (q, idx) {
                const savedEntry = bpvReflectionState.items[String(idx)] || {};
                const status = savedEntry.status || '';
                const note = safeString(savedEntry.note);
                return (
                  '<div class="debrief-bpv-item" data-bpv-row="' + idx + '">' +
                  '<p class="debrief-bpv-item__q">' + escapeHtml(q) + '</p>' +
                  '<div class="debrief-bpv-item__controls" role="group" aria-label="Zelfcheck vraag ' + (idx + 1) + '">' +
                  '<button type="button" class="debrief-bpv-btn" data-bpv-idx="' + idx + '" data-bpv-status="mastered" aria-pressed="' + (status === 'mastered' ? 'true' : 'false') + '">Beheers ik</button>' +
                  '<button type="button" class="debrief-bpv-btn" data-bpv-idx="' + idx + '" data-bpv-status="practice" aria-pressed="' + (status === 'practice' ? 'true' : 'false') + '">Nog oefenen op stage</button>' +
                  '</div>' +
                  '<input type="text" class="debrief-bpv-note" data-bpv-note-idx="' + idx + '" maxlength="200" placeholder="Optionele notitie voor je BPV / stage..." value="' + escapeHtml(note) + '" aria-label="BPV-notitie voor vraag ' + (idx + 1) + '">' +
                  '</div>'
                );
              })
              .join('');
          }
        }
      }
      updateCertBpvSummary();
    }

    function setInlineHintOpen(isOpen, countAsUsed) {
      if (!inlineHintBtn || !inlineHintBody) {
        return;
      }
      const wasClosed = inlineHintBody.hidden;
      const open = Boolean(isOpen);
      inlineHintBody.hidden = !open;
      inlineHintBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      const activeM = state.missions[state.activeIndex];
      if (open && activeM) {
        const ladder = buildProgressiveHints(activeM, mergedLesson, state.activeIndex);
        if (currentHintTier < ladder.initialUnlocked) {
          currentHintTier = ladder.initialUnlocked;
        }
        renderProgressiveHintDom(activeM);
      }
      if (open && wasClosed && countAsUsed && state.practiceMode === 'independent') {
        state.hintsUsed += 1;
        updateCertModeBadge();
      }
    }

    function setFeedback(message, type, options) {
      if (!feedbackEl) {
        return;
      }
      const opts = isPlainObject(options) ? options : {};
      const safeType = type === 'success' || type === 'error' || type === 'warning' ? type : 'info';
      feedbackEl.setAttribute('data-feedback-type', safeType);
      feedbackEl.setAttribute('role', safeType === 'error' ? 'alert' : 'status');

      let ctaHtml = '';
      if (opts.cta === 'certificate') {
        ctaHtml =
          '<button type="button" class="feedback-banner__cta feedback-banner__cta--primary" data-action="scroll-to-certificate">Bekijk &amp; download je PDF-certificaat →</button>';
      } else if (opts.cta === 'next-mission') {
        ctaHtml =
          '<button type="button" class="feedback-banner__cta feedback-banner__cta--primary" data-action="feedback-next-mission">Volgende opdracht →</button>';
      } else if (opts.showHintNudge) {
        ctaHtml =
          '<button type="button" class="feedback-banner__cta" data-action="open-inline-hint">💡 Hint openen</button>';
      }

      if (ctaHtml) {
        feedbackEl.innerHTML =
          '<span class="feedback-banner__text">' + escapeHtml(safeString(message)) + '</span>' + ctaHtml;
      } else {
        feedbackEl.textContent = safeString(message);
      }
    }

    function renderSpiekbriefjeContent() {
      if (!spiekBody) {
        return;
      }
      const m = state.missions[state.activeIndex];
      const isIndep = state.practiceMode === 'independent';
      const parts = [];
      if (isIndep) {
        parts.push(
          '<div class="spiek-exam-notice" role="note"><strong>Let op:</strong> Je werkt in Zelfstandig / Praktijkproef-modus. Gebruik het spiekbriefje alleen als naslagwerk.</div>'
        );
      }
      const hintCardHtml = m && m.hint
        ? '<div class="spiek-hint-card"><strong>Hint voor ' + escapeHtml(m.title) + ':</strong><p style="margin: 6px 0 0;">' +
          formatShortcutsHtml(escapeHtml(m.hint)) + '</p></div>'
        : '';

      if (hintCardHtml && !isIndep) {
        parts.push(hintCardHtml);
      }

      const tips = Array.isArray(mergedLesson.spiekbriefje) ? mergedLesson.spiekbriefje : [];
      if (tips.length > 0) {
        parts.push(
          '<ul class="spiek-tip-list">' +
          tips
            .map(function (t) {
              return (
                '<li class="spiek-tip-item"><strong>' +
                escapeHtml(t && t.titel ? t.titel : 'Tip') +
                '</strong><span>' +
                formatShortcutsHtml(escapeHtml(t && t.tekst ? t.tekst : '')) +
                '</span></li>'
              );
            })
            .join('') +
          '</ul>'
        );
      } else {
        parts.push(
          '<p>Werk stap voor stap de controlelijst aan de linkerkant af. Elke voltooide handeling wordt direct groen afgevinkt.</p>'
        );
      }

      if (hintCardHtml && isIndep) {
        parts.push(
          '<details class="spiek-emergency-hint">' +
          '<summary class="spiek-emergency-hint__summary">Toon noodhulp voor deze opdracht</summary>' +
          hintCardHtml +
          '</details>'
        );
      }

      spiekBody.innerHTML = parts.join('');
    }

    function updateMissionTabsDom() {
      const tabEls = appEl.querySelectorAll('[data-mission-tab]');
      for (let i = 0; i < tabEls.length; i += 1) {
        const btn = tabEls[i];
        const m = state.missions[i];
        if (!m) {
          continue;
        }
        const isActive = i === state.activeIndex;
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
        btn.setAttribute('data-completed', m.completed ? 'true' : 'false');
        const badge = btn.querySelector('[data-role="tab-badge"]');
        if (badge) {
          badge.innerHTML = m.completed ? getUiIconHtml('check', 14) + ' Behaald' : String(i + 1);
        }
      }
    }

    function syncChecklistProgressDom(progress) {
      if (checklistCounterEl) {
        const unit = progress.total === 1 ? 'stap' : 'stappen';
        checklistCounterEl.textContent = progress.completed + ' van ' + progress.total + ' ' + unit + ' klaar';
      }
      if (checklistProgressEl) {
        checklistProgressEl.setAttribute('aria-valuenow', String(progress.percent));
      }
      if (checklistProgressBarEl) {
        checklistProgressBarEl.style.width = progress.percent + '%';
      }
    }

    function updateChecklistDom(missionState) {
      if (!checklistEl || !missionState) {
        return;
      }
      const progress = getChecklistProgress(missionState);
      const isIndep = state.practiceMode === 'independent';
      syncChecklistProgressDom(progress);
      const items = checklistEl.querySelectorAll('[data-check-id]');
      for (let i = 0; i < items.length; i += 1) {
        const li = items[i];
        const chkId = li.getAttribute('data-check-id');
        const isDone = Boolean(chkId && missionState.checklist[chkId] === true);
        const isNext = !isIndep && !isDone && chkId === progress.nextId;
        li.setAttribute('data-done', isDone ? 'true' : 'false');
        li.setAttribute('data-next', isNext ? 'true' : 'false');
        const stateLabel = li.querySelector('[data-role="check-state"]');
        if (stateLabel) {
          stateLabel.textContent = isDone ? 'Voltooid' : (isNext ? 'Volgende stap' : 'Open');
        }
      }
    }

    function renderChecklistForMission(missionState) {
      if (!checklistEl || !missionState) {
        return;
      }
      const progress = getChecklistProgress(missionState);
      const isIndep = state.practiceMode === 'independent';
      syncChecklistProgressDom(progress);
      if (missionState.checklistOrder.length === 0) {
        checklistEl.innerHTML = '<li class="checklist-item"><span>Voltooi de praktijkopdracht in de simulator.</span></li>';
        return;
      }
      checklistEl.innerHTML = missionState.checklistOrder
        .map(function (chkId, idx) {
          const isDone = missionState.checklist[chkId] === true;
          const isNext = !isIndep && !isDone && chkId === progress.nextId;
          const stateText = isDone ? 'Voltooid' : (isNext ? 'Volgende stap' : 'Open');
          return (
            '<li class="checklist-item" data-check-id="' + escapeHtml(chkId) + '" data-done="' + (isDone ? 'true' : 'false') + '" data-next="' + (isNext ? 'true' : 'false') + '">' +
            '<span class="checklist-item__icon" aria-hidden="true">' + getUiIconHtml('check', 14) + '</span>' +
            '<div class="checklist-item__body">' +
            '<div class="checklist-item__meta">' +
            '<span class="checklist-item__step">Stap ' + (idx + 1) + '</span>' +
            '<span class="checklist-item__state" data-role="check-state">' + stateText + '</span>' +
            '</div>' +
            '<span class="checklist-item__label">' + escapeHtml(missionState.checklistLabels[chkId]) + '</span>' +
            '</div></li>'
          );
        })
        .join('');
    }

    function updateHudAndCertificate() {
      const metrics = calculateScore(state);
      const gate = canUnlockCertificate(state);
      const currentMission = state.missions[state.activeIndex];
      sessionCompleted = Boolean(metrics && metrics.allMissionsCompleted);

      if (scoreEl) {
        scoreEl.textContent = metrics.score + '%';
        scoreEl.setAttribute('data-score', String(metrics.score));
      }
      if (scoreWrapEl) {
        scoreWrapEl.classList.toggle('shell-metric--passing', metrics.score >= PASS_THRESHOLD && metrics.completedUnits > 0);
      }
      if (errorsEl) {
        errorsEl.textContent = String(metrics.totalErrors);
      }
      if (errorsWrapEl) {
        errorsWrapEl.classList.toggle('shell-metric--errors', metrics.totalErrors > 0);
      }

      if (nextMissionWrap) {
        const showTakeaway = Boolean(currentMission && currentMission.completed);
        nextMissionWrap.hidden = !showTakeaway;
        if (showTakeaway) {
          renderMissionTakeawayDom(currentMission, state.activeIndex);
          if (nextMissionLabelEl) {
            nextMissionLabelEl.textContent =
              state.activeIndex < state.missions.length - 1
                ? 'Volgende opdracht'
                : 'Bekijk terugblik & certificaat';
          }
        }
      }

      if (retryBanner && retryTextEl) {
        const showRetry = Boolean(metrics.allMissionsCompleted && metrics.score < PASS_THRESHOLD);
        retryBanner.hidden = !showRetry;
        if (showRetry) {
          retryTextEl.textContent =
            'Je hebt alle ' +
            metrics.totalMissions +
            ' opdrachten afgerond met een score van ' +
            metrics.score +
            '% (' +
            metrics.totalErrors +
            ' fouten). Voor het PDF-certificaat heb je minimaal 80% nodig.';

          const errorParts = [];
          let worstIdx = -1;
          let worstErrors = 0;
          for (let i = 0; i < state.missions.length; i += 1) {
            const mErr = state.missions[i] ? state.missions[i].errors : 0;
            if (mErr > 0) {
              errorParts.push('Opdracht ' + (i + 1) + ': ' + mErr + (mErr === 1 ? ' fout' : ' fouten'));
              if (mErr > worstErrors) {
                worstErrors = mErr;
                worstIdx = i;
              }
            }
          }
          if (retryBreakdownEl) {
            if (errorParts.length > 0) {
              retryBreakdownEl.textContent = 'Fouten per opdracht: ' + errorParts.join(' · ');
              retryBreakdownEl.hidden = false;
            } else {
              retryBreakdownEl.hidden = true;
            }
          }
          if (retryWorstBtn && retryWorstLabelEl) {
            if (worstIdx >= 0) {
              worstRetryMissionIndex = worstIdx;
              retryWorstLabelEl.textContent = 'Direct verbeteren: Opdracht ' + (worstIdx + 1);
              retryWorstBtn.hidden = false;
            } else {
              retryWorstBtn.hidden = true;
            }
          }
        }
      }

      renderDebriefPanel(metrics);

      if (certPanel) {
        certPanel.setAttribute('data-unlocked', gate.unlocked ? 'true' : 'false');
        certPanel.setAttribute('data-cert-state', gate.unlocked ? 'unlocked' : 'locked');
        certPanel.hidden = !gate.unlocked;
      }
      if (printCertBtn) {
        printCertBtn.disabled = !gate.unlocked;
      }
      if (certScoreEl) {
        certScoreEl.textContent = metrics.score + '% (' + metrics.totalErrors + ' fouten)';
      }
      if (certDateEl) {
        certDateEl.textContent = formatDutchDate();
      }
      updateCertModeBadge();
      updateCertBpvSummary();
      if (!gate.unlocked && certErrorEl) {
        certErrorEl.hidden = true;
        certErrorEl.textContent = '';
      }

      updateMissionTabsDom();
      return { metrics, gate };
    }

    function teardownActiveController() {
      if (activeController && typeof activeController.destroy === 'function') {
        try {
          activeController.destroy();
        } catch (_err) {}
      }
      activeController = null;
      if (simulatorHost) {
        simulatorHost.innerHTML = '';
      }
    }

    const WIN11_APP_META = {
      onedrive: { icon: 'onedrive-sharepoint', title: 'Bestandsverkenner — OneDrive (ROC van Amsterdam)', short: 'Verkenner / OneDrive' },
      word: { icon: 'word', title: 'Microsoft Word — Werkdocument', short: 'Microsoft Word' },
      excel: { icon: 'excel', title: 'Microsoft Excel — Werkmap', short: 'Microsoft Excel' },
      powerpoint: { icon: 'powerpoint', title: 'Microsoft PowerPoint — Presentatie', short: 'Microsoft PowerPoint' },
      outlook: { icon: 'outlook', title: 'Microsoft Outlook — Postvak IN', short: 'Microsoft Outlook' },
      teams: { icon: 'teams', title: 'Microsoft Teams — Teamwerkplek', short: 'Microsoft Teams' },
      productivity: { icon: 'onenote-forms-planner', title: 'Microsoft 365 — OneNote, Forms & Planner', short: 'OneNote / Forms / Planner' },
      'security-ai': { icon: 'veilig-ai', title: 'Windows-beveiliging & Microsoft 365 Copilot', short: 'Beveiliging & AI' },
    };
    let currentWinEngineKey = mergedLesson.primaryEngine || 'onedrive';

    function updateWinClock() {
      try {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const mo = String(now.getMonth() + 1).padStart(2, '0');
        const yy = now.getFullYear();
        if (winClockTimeEl) winClockTimeEl.textContent = hh + ':' + mm;
        if (winClockDateEl) winClockDateEl.textContent = dd + '-' + mo + '-' + yy;
      } catch (_err) {}
    }

    function restoreWinWindow() {
      if (winWindowEl) winWindowEl.hidden = false;
      if (winShortcutsEl) winShortcutsEl.hidden = true;
      if (winStartMenuEl) winStartMenuEl.hidden = true;
    }

    function syncWin11Desktop(engineKey, rawMission) {
      currentWinEngineKey = engineKey;
      const meta = WIN11_APP_META[engineKey] || { icon: engineKey, title: 'Windows 11 — Microsoft 365', short: 'Microsoft 365' };
      const cfg = (rawMission && rawMission.config) || {};
      let dynamicTitle = meta.title;
      if (engineKey === 'word' && cfg.docTitle) dynamicTitle = cfg.docTitle + ' — Microsoft Word';
      else if (engineKey === 'excel' && cfg.sheetName) dynamicTitle = cfg.sheetName + ' — Microsoft Excel';
      else if (engineKey === 'powerpoint' && cfg.deckTitle) dynamicTitle = cfg.deckTitle + ' — Microsoft PowerPoint';
      else if (engineKey === 'teams' && cfg.teamName) dynamicTitle = cfg.teamName + ' — Microsoft Teams';

      if (winIconEl) winIconEl.innerHTML = getAppIconHtml(meta.icon, 20);
      if (winTitleEl) winTitleEl.textContent = dynamicTitle;
      if (winShortcutIconEl) winShortcutIconEl.innerHTML = getAppIconHtml(meta.icon, 32);
      if (winShortcutLabelEl) winShortcutLabelEl.textContent = meta.short;

      const tbBtns = appEl.querySelectorAll('[data-win11-tbapp]');
      for (let i = 0; i < tbBtns.length; i += 1) {
        const isCurrent = tbBtns[i].getAttribute('data-win11-tbapp') === engineKey;
        tbBtns[i].classList.toggle('is-active', isCurrent);
        tbBtns[i].classList.toggle('is-inactive', !isCurrent);
        tbBtns[i].classList.toggle('win11-tb-btn--secondary', !isCurrent);
        tbBtns[i].setAttribute('aria-current', isCurrent ? 'true' : 'false');
        tbBtns[i].setAttribute(
          'title',
          isCurrent ? meta.short + ' (actieve app)' : 'In deze opdracht werk je in ' + meta.short
        );
      }
      const startBtns = appEl.querySelectorAll('[data-win11-startapp]');
      for (let j = 0; j < startBtns.length; j += 1) {
        startBtns[j].classList.toggle('is-current', startBtns[j].getAttribute('data-win11-startapp') === engineKey);
      }
      restoreWinWindow();
      updateWinClock();
    }

    function mountMission(index) {
      if (shellDestroyed || !state.missions[index]) {
        return;
      }
      state.activeIndex = index;
      mountToken += 1;
      const token = mountToken;
      const m = state.missions[index];

      teardownActiveController();

      const engineKey = m.engine || mergedLesson.primaryEngine || mergedLesson.onderdeel;
      const engineAccent = getAppColorSafe(engineKey, mergedLesson.accentColor);
      appEl.style.setProperty('--sim-accent', engineAccent);
      if (topbarAppIcon) {
        topbarAppIcon.innerHTML = getAppIconHtml(engineKey, 24);
      }
      syncWin11Desktop(engineKey, m.raw);

      if (missionTitleEl) {
        missionTitleEl.textContent = m.title;
      }
      renderWerkopdrachtDom(m, index);
      currentHintTier = 0;
      renderProgressiveHintDom(m);
      setInlineHintOpen(false, false);
      syncPracticeModeDom();
      renderChecklistForMission(m);
      renderErrorLogDom(m);
      renderSpiekbriefjeContent();
      const status = updateHudAndCertificate();

      if (m.completed) {
        const doneCta = status.gate.unlocked
          ? 'certificate'
          : (state.activeIndex < state.missions.length - 1 ? 'next-mission' : '');
        setFeedback(
          m.summary || 'Opdracht voltooid! Je kunt verder naar de volgende opdracht.',
          'success',
          { cta: doneCta }
        );
      } else {
        setFeedback(buildStartFeedback(m, state.practiceMode), 'info');
      }

      if (!simulatorHost) {
        return;
      }
      simulatorHost.setAttribute('data-simulator-engine', engineKey);
      simulatorHost.setAttribute('data-mission-id', m.id);

      const engineImpl = getEngine(engineKey);
      if (!engineImpl) {
        simulatorHost.innerHTML =
          '<div class="shell-fallback" style="margin: var(--space-4);">' +
          '<h3>Simulator niet beschikbaar</h3>' +
          '<p>De simulator "' + escapeHtml(engineKey) + '" is niet geladen voor deze opdracht.</p>' +
          '</div>';
        return;
      }

      const missionApi = Object.freeze({
        updateChecklist: function (statusMap) {
          if (shellDestroyed || token !== mountToken) {
            return;
          }
          const res = applyChecklistUpdate(state, m.id, statusMap);
          if (res.changed) {
            updateChecklistDom(m);
            renderProgressiveHintDom(m);
            updateHudAndCertificate();
          }
          if (res.newlyCheckedCount > 0) {
            audio.playTone('tick');
            if (!m.completed) {
              const progress = getChecklistProgress(m);
              if (progress.nextId !== null && progress.total > 0) {
                if (state.practiceMode === 'independent') {
                  setFeedback(
                    'Voortgang: ' + progress.completed + '/' + progress.total + ' onderdelen afgerond.',
                    'info'
                  );
                } else {
                  setFeedback(
                    'Goed bezig! (' +
                    progress.completed +
                    '/' +
                    progress.total +
                    ' klaar) — Volgende stap ' +
                    (progress.nextIndex + 1) +
                    '/' +
                    progress.total +
                    ': ' +
                    progress.nextLabel,
                    'info'
                  );
                }
              }
            }
          }
        },
        showFeedback: function (message, type) {
          if (shellDestroyed || token !== mountToken) {
            return;
          }
          setFeedback(message, type);
        },
        recordError: function (vakFeedbackMessage) {
          if (shellDestroyed || token !== mountToken) {
            return;
          }
          const baseMsg = vakFeedbackMessage || 'Let op: deze actie klopt nog niet helemaal. Probeer het opnieuw.';
          const res = applyMissionError(state, m.id, baseMsg);
          if (res.recorded) {
            renderErrorLogDom(m, { autoExpand: true });
            updateHudAndCertificate();
            const showHintNudge = state.practiceMode !== 'independent' && m.errors >= 2;
            const msg = showHintNudge
              ? baseMsg + ' Kom je er niet uit? Bekijk de hint voor een stap-voor-stap tip.'
              : baseMsg;
            setFeedback(msg, 'error', { showHintNudge });
            audio.playTone('error');
          }
        },
        completeMission: function (payload) {
          if (shellDestroyed || token !== mountToken) {
            return;
          }
          const summary = isPlainObject(payload) ? payload.summary : '';
          const res = applyMissionCompletion(state, m.id, summary);
          if (!res.newlyCompleted) {
            return;
          }
          updateChecklistDom(m);
          renderErrorLogDom(m);
          const compStatus = updateHudAndCertificate();
          const compCta = compStatus.gate.unlocked
            ? 'certificate'
            : (state.activeIndex < state.missions.length - 1 ? 'next-mission' : '');
          setFeedback(
            summary || 'Uitstekend! Je hebt "' + m.title + '" volledig afgerond.',
            'success',
            { cta: compCta }
          );
          if (storage && typeof storage.saveLessonResult === 'function' && mergedLesson.id) {
            const prevResult =
              typeof storage.getLessonResult === 'function'
                ? storage.getLessonResult(mergedLesson.id)
                : null;
            const skipPartialOverwrite = Boolean(
              !compStatus.metrics.allMissionsCompleted &&
              prevResult &&
              prevResult.passed === true
            );
            if (!skipPartialOverwrite) {
              storage.saveLessonResult(mergedLesson.id, {
                score: compStatus.metrics.score,
                passed: compStatus.metrics.passed,
                errors: compStatus.metrics.totalErrors,
                completedMissions: compStatus.metrics.completedMissions,
                totalMissions: compStatus.metrics.totalMissions,
                timestamp: new Date().toISOString(),
                independentMode: state.practiceMode === 'independent' && !state.usedGuidedHelp,
                hintsUsed: state.hintsUsed,
                attentionPoints: collectLessonAttentionPoints(state, 3),
                countAttempt: !sessionAttemptCounted,
              });
              sessionAttemptCounted = true;
            }
          }
          audio.playTone(compStatus.gate.unlocked ? 'complete' : 'success');
        },
        getMissionState: function () {
          return {
            id: m.id,
            completed: m.completed,
            errors: m.errors,
            checklist: Object.assign({}, m.checklist),
          };
        },
        getLessonMeta: function () {
          return {
            id: mergedLesson.id,
            level: mergedLesson.level,
            onderdeel: mergedLesson.onderdeel,
            week: mergedLesson.week,
            isExam: mergedLesson.isExam,
            title: mergedLesson.title,
          };
        },
      });

      try {
        const ctrl = engineImpl.mount(simulatorHost, m.raw, missionApi);
        activeController = ctrl && typeof ctrl === 'object' ? ctrl : null;
      } catch (_err) {
        setFeedback('Er trad een fout op bij het starten van de simulator. Klik op "Opnieuw" om opnieuw te laden.', 'error');
      }
    }

    function openSpiekbriefje(triggerEl) {
      if (!spiekModal) {
        return;
      }
      lastSpiekTrigger = triggerEl || spiekBtn;
      if (state.practiceMode === 'independent') {
        state.hintsUsed += 1;
        state.usedSpiekbriefje = true;
        updateCertModeBadge();
      }
      renderSpiekbriefjeContent();
      spiekModal.hidden = false;
      if (spiekBtn) {
        spiekBtn.setAttribute('aria-expanded', 'true');
      }
      if (spiekDialog && typeof spiekDialog.focus === 'function') {
        spiekDialog.focus();
      }
    }

    function closeSpiekbriefje() {
      if (!spiekModal || spiekModal.hidden) {
        return;
      }
      spiekModal.hidden = true;
      if (spiekBtn) {
        spiekBtn.setAttribute('aria-expanded', 'false');
      }
      if (lastSpiekTrigger && typeof lastSpiekTrigger.focus === 'function') {
        lastSpiekTrigger.focus();
      }
    }

    // Wire Practice Mode toggle (Oefenmodus vs. Zelfstandig / Praktijkproef-modus)
    if (practiceModeToggleBtn) {
      practiceModeToggleBtn.addEventListener('click', function () {
        state.practiceMode = state.practiceMode === 'independent' ? 'guided' : 'independent';
        if (state.practiceMode === 'guided') {
          state.usedGuidedHelp = true;
        }
        syncPracticeModeDom();
        const activeM = state.missions[state.activeIndex];
        if (activeM) {
          updateChecklistDom(activeM);
          renderErrorLogDom(activeM);
          if (!activeM.completed) {
            setFeedback(buildStartFeedback(activeM, state.practiceMode), 'info');
          }
        }
        renderSpiekbriefjeContent();
      });
    }

    // Wire Inline Hint toggle & 3-step progressive hint ladder
    if (inlineHintBtn && inlineHintBody) {
      inlineHintBtn.addEventListener('click', function () {
        setInlineHintOpen(inlineHintBody.hidden, true);
      });
    }

    if (nextHintTierBtn) {
      nextHintTierBtn.addEventListener('click', function () {
        const activeM = state.missions[state.activeIndex];
        if (!activeM) {
          return;
        }
        const ladder = buildProgressiveHints(activeM, mergedLesson, state.activeIndex);
        const cur = Math.max(ladder.initialUnlocked, currentHintTier || ladder.initialUnlocked);
        currentHintTier = Math.min(3, cur + 1);
        renderProgressiveHintDom(activeM);
      });
    }

    // Wire Aandachtspunten error log drawer toggle & denkhulp CTA
    if (errorLogBtn && errorLogBody) {
      errorLogBtn.addEventListener('click', function () {
        setErrorLogOpen(errorLogBody.hidden);
      });
    }

    if (errorLogOpenHintBtn) {
      errorLogOpenHintBtn.addEventListener('click', function () {
        setInlineHintOpen(true, true);
        if (inlineHintBody && typeof inlineHintBody.scrollIntoView === 'function') {
          inlineHintBody.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    // Wire Mobile Quick-Jump controls (<=1023px)
    if (jumpToSimBtn && winDesktopEl) {
      jumpToSimBtn.addEventListener('click', function () {
        if (typeof winDesktopEl.scrollIntoView === 'function') {
          winDesktopEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    if (jumpToChecklistBtn && checklistCardEl) {
      jumpToChecklistBtn.addEventListener('click', function () {
        if (typeof checklistCardEl.scrollIntoView === 'function') {
          checklistCardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Wire diagnostic debrief per-mission retry button
    if (debriefScorecardEl) {
      debriefScorecardEl.addEventListener('click', function (event) {
        const btn = event && event.target && typeof event.target.closest === 'function'
          ? event.target.closest('[data-action="debrief-retry-mission"]')
          : null;
        if (!btn) {
          return;
        }
        const idx = Number(btn.getAttribute('data-mission-index'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= state.missions.length) {
          return;
        }
        const target = state.missions[idx];
        if (!target) {
          return;
        }
        if (sessionCompleted) {
          sessionAttemptCounted = false;
        }
        applyMissionReset(state, target.id);
        mountMission(idx);
        setFeedback(
          'Opdracht ' + (idx + 1) + ' is gereset. Werk deze opnieuw foutloos uit om je score te verbeteren!',
          'info'
        );
        const wsEl = appEl.querySelector('.shell-workspace');
        if (wsEl && typeof wsEl.scrollIntoView === 'function') {
          wsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Wire BPV-reflectie interactive self-check & optional notes
    if (debriefBpvListEl) {
      debriefBpvListEl.addEventListener('click', function (event) {
        const btn = event && event.target && typeof event.target.closest === 'function'
          ? event.target.closest('[data-bpv-status]')
          : null;
        if (!btn) {
          return;
        }
        const idxStr = btn.getAttribute('data-bpv-idx');
        const nextStatus = btn.getAttribute('data-bpv-status');
        if (!idxStr || (nextStatus !== 'mastered' && nextStatus !== 'practice')) {
          return;
        }
        const cur = isPlainObject(bpvReflectionState.items[idxStr]) ? bpvReflectionState.items[idxStr] : {};
        cur.status = nextStatus;
        bpvReflectionState.items[idxStr] = cur;
        const row = debriefBpvListEl.querySelector('[data-bpv-row="' + idxStr + '"]');
        if (row) {
          const rowBtns = row.querySelectorAll('[data-bpv-status]');
          for (let i = 0; i < rowBtns.length; i += 1) {
            rowBtns[i].setAttribute(
              'aria-pressed',
              rowBtns[i].getAttribute('data-bpv-status') === nextStatus ? 'true' : 'false'
            );
          }
        }
        saveBpvReflection();
      });
      debriefBpvListEl.addEventListener('input', function (event) {
        const input = event && event.target ? event.target : null;
        if (!input || typeof input.getAttribute !== 'function') {
          return;
        }
        const idxStr = input.getAttribute('data-bpv-note-idx');
        if (!idxStr) {
          return;
        }
        const cur = isPlainObject(bpvReflectionState.items[idxStr]) ? bpvReflectionState.items[idxStr] : {};
        cur.note = safeString(input.value).slice(0, 200);
        bpvReflectionState.items[idxStr] = cur;
        saveBpvReflection();
      });
    }

    // Wire delegated Feedback Banner CTAs (inline hint nudge, next mission, certificate scroll)
    if (feedbackEl) {
      feedbackEl.addEventListener('click', function (event) {
        const btn = event && event.target && typeof event.target.closest === 'function'
          ? event.target.closest('[data-action]')
          : null;
        if (!btn) {
          return;
        }
        const act = btn.getAttribute('data-action');
        if (act === 'open-inline-hint') {
          setInlineHintOpen(true, true);
          if (inlineHintBody && typeof inlineHintBody.scrollIntoView === 'function') {
            inlineHintBody.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else if (act === 'feedback-next-mission') {
          if (state.activeIndex < state.missions.length - 1) {
            mountMission(state.activeIndex + 1);
          }
        } else if (act === 'scroll-to-certificate') {
          const targetEl = certNameInput || certPanel;
          if (targetEl && typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          if (certNameInput && typeof certNameInput.focus === 'function') {
            certNameInput.focus();
          }
        }
      });
    }

    // Wire Lesplan toggle & close button
    function setLesplanOpen(isOpen, restoreFocus) {
      if (!lesplanPanel) {
        return;
      }
      const open = Boolean(isOpen);
      lesplanPanel.hidden = !open;
      if (lesplanBtn) {
        lesplanBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!open && restoreFocus && typeof lesplanBtn.focus === 'function') {
          lesplanBtn.focus();
        }
      }
    }

    if (lesplanBtn && lesplanPanel) {
      lesplanBtn.addEventListener('click', function () {
        setLesplanOpen(lesplanPanel.hidden, false);
      });
    }
    const closeLesplanBtn = appEl.querySelector('[data-action="close-lesplan"]');
    if (closeLesplanBtn) {
      closeLesplanBtn.addEventListener('click', function () {
        setLesplanOpen(false, true);
      });
    }

    // Wire Spiekbriefje modal
    if (spiekBtn) {
      spiekBtn.addEventListener('click', function () {
        if (spiekModal && spiekModal.hidden) {
          openSpiekbriefje(spiekBtn);
        } else {
          closeSpiekbriefje();
        }
      });
    }
    const closeSpiekEls = appEl.querySelectorAll('[data-action="close-spiekbriefje"], [data-role="spiekbriefje-backdrop"]');
    for (let c = 0; c < closeSpiekEls.length; c += 1) {
      closeSpiekEls[c].addEventListener('click', closeSpiekbriefje);
    }

    // Wire Mission tabs (click + keyboard APG navigation)
    const tabButtons = appEl.querySelectorAll('[data-mission-tab]');
    for (let t = 0; t < tabButtons.length; t += 1) {
      const idx = t;
      tabButtons[t].addEventListener('click', function () {
        if (idx !== state.activeIndex) {
          mountMission(idx);
        }
      });
      tabButtons[t].addEventListener('keydown', function (event) {
        const total = tabButtons.length;
        if (total <= 1) {
          return;
        }
        let targetIdx = -1;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          targetIdx = (idx + 1) % total;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          targetIdx = (idx - 1 + total) % total;
        } else if (event.key === 'Home') {
          targetIdx = 0;
        } else if (event.key === 'End') {
          targetIdx = total - 1;
        }
        if (targetIdx !== -1) {
          event.preventDefault();
          mountMission(targetIdx);
          tabButtons[targetIdx].focus();
        }
      });
    }

    // Wire Next Mission / Debrief-Certificate CTA button
    if (nextMissionBtn) {
      nextMissionBtn.addEventListener('click', function () {
        if (state.activeIndex < state.missions.length - 1) {
          mountMission(state.activeIndex + 1);
        } else {
          const targetEl = (debriefPanel && !debriefPanel.hidden ? debriefPanel : null) ||
            (certPanel && !certPanel.hidden ? certPanel : null) ||
            retryBanner;
          if (targetEl && typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    // Wire Reset Mission button (always remounts via mountMission so mountToken invalidates stale callbacks)
    if (resetMissionBtn) {
      resetMissionBtn.addEventListener('click', function () {
        const current = state.missions[state.activeIndex];
        if (!current) {
          return;
        }
        applyMissionReset(state, current.id);
        mountMission(state.activeIndex);
        setFeedback('Opdracht gereset. Je kunt nu opnieuw beginnen met 0 fouten.', 'info');
      });
    }

    // Wire Targeted Retry Worst Mission button
    if (retryWorstBtn) {
      retryWorstBtn.addEventListener('click', function () {
        const target = state.missions[worstRetryMissionIndex];
        if (!target) {
          return;
        }
        if (sessionCompleted) {
          sessionAttemptCounted = false;
        }
        applyMissionReset(state, target.id);
        mountMission(worstRetryMissionIndex);
        setFeedback(
          'Opdracht ' + (worstRetryMissionIndex + 1) + ' is gereset. Werk deze opnieuw foutloos uit om op 80% of hoger te komen!',
          'info'
        );
      });
    }

    // Wire Full Lesson Retry button
    if (retryLessonBtn) {
      retryLessonBtn.addEventListener('click', function () {
        applyLessonReset(state);
        elapsedSeconds = 0;
        sessionCompleted = false;
        sessionAttemptCounted = false;
        if (sessionTimerEl) {
          sessionTimerEl.textContent = '00:00';
        }
        mountMission(0);
        setFeedback('Alle opdrachten zijn gereset. Start opnieuw vanaf Opdracht 1 voor een score van minimaal 80%.', 'info');
      });
    }

    // Wire Mutable Web Audio button
    if (audioBtn) {
      audioBtn.addEventListener('click', function () {
        const isNowMuted = audio.toggle();
        const label = isNowMuted ? 'Geluid inschakelen' : 'Geluid dempen';
        audioBtn.setAttribute('aria-pressed', isNowMuted ? 'true' : 'false');
        audioBtn.setAttribute('data-muted', isNowMuted ? 'true' : 'false');
        audioBtn.setAttribute('aria-label', label);
        audioBtn.setAttribute('title', label);
        audioBtn.innerHTML = getUiIconHtml(isNowMuted ? 'sound-off' : 'sound-on', 18);
      });
    }

    // Wire Fullscreen toggle
    function syncFullscreenState() {
      if (!fullscreenBtn || typeof document === 'undefined') {
        return;
      }
      const isFs = Boolean(document.fullscreenElement);
      const label = isFs ? 'Volledig scherm verlaten' : 'Volledig scherm';
      fullscreenBtn.setAttribute('aria-pressed', isFs ? 'true' : 'false');
      fullscreenBtn.setAttribute('aria-label', label);
      fullscreenBtn.setAttribute('title', label);
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', function () {
        try {
          if (document.fullscreenElement) {
            if (typeof document.exitFullscreen === 'function') {
              const exitP = document.exitFullscreen();
              if (exitP && typeof exitP.catch === 'function') {
                exitP.catch(function () {});
              }
            }
          } else if (appEl && typeof appEl.requestFullscreen === 'function') {
            const reqP = appEl.requestFullscreen();
            if (reqP && typeof reqP.catch === 'function') {
              reqP.catch(function () {});
            }
          }
        } catch (_err) {}
      });
    }

    // Wire Certificate name input & print gate
    if (certNameInput) {
      certNameInput.addEventListener('input', function () {
        const val = certNameInput.value;
        if (storage && typeof storage.setStudentName === 'function') {
          storage.setStudentName(val);
        }
        const trimmed = val.trim();
        if (certNameDisplay) {
          certNameDisplay.textContent = trimmed || 'Nog niet ingevuld';
        }
        if (trimmed.length > 0) {
          certNameInput.setAttribute('aria-invalid', 'false');
          if (certErrorEl) {
            certErrorEl.hidden = true;
            certErrorEl.textContent = '';
          }
        }
      });
    }

    if (printCertBtn) {
      printCertBtn.addEventListener('click', function () {
        const unlock = canUnlockCertificate(state);
        if (!unlock.unlocked) {
          if (certErrorEl) {
            certErrorEl.textContent = 'Het certificaat wordt pas vrijgegeven bij minimaal ' + PASS_THRESHOLD + '% en alle opdrachten voltooid.';
            certErrorEl.hidden = false;
          }
          return;
        }
        const rawName = certNameInput ? certNameInput.value : '';
        const trimmed = safeString(rawName).trim().slice(0, 120);
        if (certErrorEl) {
          certErrorEl.hidden = true;
          certErrorEl.textContent = '';
        }
        if (certNameInput) {
          certNameInput.setAttribute('aria-invalid', 'false');
        }
        if (trimmed.length > 0 && storage && typeof storage.setStudentName === 'function') {
          storage.setStudentName(trimmed);
        }
        if (certNameDisplay) {
          certNameDisplay.textContent = trimmed || 'Naam student: ________________________';
        }
        try {
          if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          }
        } catch (_err) {}
      });
    }

    // Wire interactive Windows 11 Desktop controls (Minimize, Maximize, Restore, Start Menu, Taskbar)
    const winStartBtn = appEl.querySelector('[data-win11-action="toggle-start"]');
    const winMaxBtn = appEl.querySelector('[data-win11-action="maximize"]');

    function syncWinMaximizeState() {
      const isMax = Boolean(winDesktopEl && winDesktopEl.classList.contains('is-win-maximized'));
      if (winMaxBtn) {
        winMaxBtn.setAttribute('aria-pressed', isMax ? 'true' : 'false');
        winMaxBtn.setAttribute('aria-label', isMax ? 'Venster herstellen' : 'Venster maximaliseren');
        winMaxBtn.setAttribute('title', isMax ? 'Herstellen' : 'Maximaliseren');
      }
    }

    function setWinStartOpen(isOpen, options) {
      const opts = isPlainObject(options) ? options : {};
      const open = Boolean(isOpen);
      const wasOpen = Boolean(winStartMenuEl && !winStartMenuEl.hidden);
      if (winStartMenuEl) {
        winStartMenuEl.hidden = !open;
      }
      if (winStartBtn) {
        winStartBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open && !wasOpen && winStartMenuEl) {
        const firstApp = winStartMenuEl.querySelector('.win11-start-app');
        if (firstApp && typeof firstApp.focus === 'function') {
          firstApp.focus();
        }
      } else if (!open && wasOpen && opts.restoreFocus && winStartBtn && typeof winStartBtn.focus === 'function') {
        winStartBtn.focus();
      }
    }

    const winActionEls = appEl.querySelectorAll('[data-win11-action]');
    for (let w = 0; w < winActionEls.length; w += 1) {
      winActionEls[w].addEventListener('click', function () {
        const act = this.getAttribute('data-win11-action');
        if (act === 'minimize' || act === 'close') {
          if (winWindowEl) winWindowEl.hidden = true;
          if (winShortcutsEl) winShortcutsEl.hidden = false;
          setWinStartOpen(false);
        } else if (act === 'restore') {
          restoreWinWindow();
        } else if (act === 'maximize') {
          if (winDesktopEl) {
            winDesktopEl.classList.toggle('is-win-maximized');
          }
          syncWinMaximizeState();
          restoreWinWindow();
        } else if (act === 'toggle-start') {
          setWinStartOpen(Boolean(winStartMenuEl && winStartMenuEl.hidden));
        } else if (act === 'close-start') {
          setWinStartOpen(false, { restoreFocus: true });
        }
      });
    }

    function onDocWinStartClick(event) {
      if (!winStartMenuEl || winStartMenuEl.hidden) {
        return;
      }
      const target = event && event.target ? event.target : null;
      if (target && target.isConnected === false) {
        return;
      }
      if (target && (winStartMenuEl.contains(target) || (winStartBtn && winStartBtn.contains(target)))) {
        return;
      }
      setWinStartOpen(false);
    }

    const winTaskbarApps = appEl.querySelectorAll('[data-win11-tbapp], [data-win11-startapp]');
    for (let tb = 0; tb < winTaskbarApps.length; tb += 1) {
      winTaskbarApps[tb].addEventListener('click', function () {
        const clickedApp = this.getAttribute('data-win11-tbapp') || this.getAttribute('data-win11-startapp');
        setWinStartOpen(false);
        if (clickedApp === currentWinEngineKey) {
          restoreWinWindow();
        } else {
          const activeMeta = WIN11_APP_META[currentWinEngineKey];
          restoreWinWindow();
          setFeedback(
            'Voor deze opdracht werk je in ' + (activeMeta ? activeMeta.short : currentWinEngineKey) + '. Het openstaande werkvenster staat voor je klaar!',
            'info'
          );
        }
      });
    }

    // Document-level Escape, Start-menu outside-click & fullscreen listeners (cleaned up on destroy)
    function onDocKeydown(event) {
      if (event.key !== 'Escape') {
        return;
      }
      if (winStartMenuEl && !winStartMenuEl.hidden) {
        event.preventDefault();
        setWinStartOpen(false, { restoreFocus: true });
        return;
      }
      if (winDesktopEl && winDesktopEl.classList.contains('is-win-maximized')) {
        event.preventDefault();
        winDesktopEl.classList.remove('is-win-maximized');
        syncWinMaximizeState();
        return;
      }
      if (spiekModal && !spiekModal.hidden) {
        event.preventDefault();
        closeSpiekbriefje();
        return;
      }
      if (lesplanPanel && !lesplanPanel.hidden) {
        event.preventDefault();
        setLesplanOpen(false, true);
      }
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('click', onDocWinStartClick);
      document.addEventListener('keydown', onDocKeydown);
      document.addEventListener('fullscreenchange', syncFullscreenState);
    }

    const clockInterval = typeof setInterval === 'function' ? setInterval(updateWinClock, 30000) : null;
    const sessionTimerInterval = typeof setInterval === 'function'
      ? setInterval(function () {
          if (shellDestroyed || sessionCompleted) {
            return;
          }
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
            return;
          }
          elapsedSeconds += 1;
          if (sessionTimerEl) {
            sessionTimerEl.textContent = formatElapsedTimer(elapsedSeconds);
          }
        }, 1000)
      : null;

    // Mount Mission 0 immediately if missions exist
    if (state.missions.length > 0) {
      mountMission(0);
    } else {
      syncPracticeModeDom();
      updateHudAndCertificate();
    }

    const shellHandle = {
      state,
      mountMission,
      getMetrics: function () {
        return calculateScore(state);
      },
      destroy: function () {
        shellDestroyed = true;
        mountToken += 1;
        if (clockInterval !== null && typeof clearInterval === 'function') {
          clearInterval(clockInterval);
        }
        if (sessionTimerInterval !== null && typeof clearInterval === 'function') {
          clearInterval(sessionTimerInterval);
        }
        teardownActiveController();
        if (typeof document !== 'undefined') {
          document.removeEventListener('click', onDocWinStartClick);
          document.removeEventListener('keydown', onDocKeydown);
          document.removeEventListener('fullscreenchange', syncFullscreenState);
        }
      },
    };

    activeShellInstance = shellHandle;
    return shellHandle;
  }

  function boot() {
    if (typeof document === 'undefined' || !document.body) {
      return Promise.resolve(null);
    }
    const appEl = document.getElementById('app');
    if (!appEl) {
      return Promise.resolve(null);
    }

    const modes = detectModes();
    applyModesToDom(appEl, modes);
    hydrateChromeIcons();

    const root = sanitizeRoot(document.body.dataset.root);
    const idInfo = resolveLessonId();
    const curriculum = global.O365 && global.O365.CURRICULUM;

    // Case (a): Missing or completely unknown lesson ID -> zero script/link injection (0 404s)
    const assetPlan = idInfo.isValidKey
      ? getRequiredAssetsForLesson(idInfo.lessonId, curriculum, ENGINES, LESSONS)
      : { found: false, alreadyReady: false, stylesToLoad: [], scriptsToLoad: [], missingEngines: [], hasData: false };

    if (!idInfo.isValidKey || !assetPlan.found) {
      renderNotFoundFallback(appEl, idInfo, modes, root);
      return Promise.resolve(null);
    }

    // Case (b): Lesson definition AND all required mission engines already registered in memory -> instant mount, 0 network requests
    if (assetPlan.alreadyReady) {
      const readyLesson = resolveLessonMeta(idInfo.lessonId, curriculum, LESSONS);
      return Promise.resolve(mount(appEl, readyLesson, { modes, root }));
    }

    // Case (c): Dynamically inject missing classic scripts first, then styles
    const catalogMeta = resolveLessonMeta(idInfo.lessonId, curriculum, LESSONS);
    appEl.setAttribute('data-lesson-id', idInfo.lessonId);
    if (catalogMeta) {
      appEl.setAttribute('data-level', String(catalogMeta.level));
      appEl.setAttribute('data-onderdeel', catalogMeta.onderdeel);
      appEl.setAttribute('data-week', String(catalogMeta.week));
    }
    appEl.setAttribute('data-shell-status', 'loading');
    appEl.innerHTML =
      '<section class="shell-loading" role="status" aria-live="polite">' +
      '<h1>Les wordt geladen…</h1>' +
      '<p>' + escapeHtml(catalogMeta ? catalogMeta.title : idInfo.lessonId) + '</p>' +
      '</section>';

    const scriptUrls = assetPlan.scriptsToLoad.map(function (rel) {
      return root + rel;
    });
    const styleUrls = assetPlan.stylesToLoad.map(function (rel) {
      return root + rel;
    });

    return loadScriptsSequentially(scriptUrls)
      .then(function () {
        // Second-pass check in case loaded lesson declares an additional engine
        const postPlan = getRequiredAssetsForLesson(idInfo.lessonId, curriculum, ENGINES, LESSONS);
        if (!postPlan.hasData) {
          throw new Error('Lesdata niet geregistreerd na laden.');
        }
        const extraScripts = postPlan.scriptsToLoad.map(function (rel) {
          return root + rel;
        });
        const extraStyles = postPlan.stylesToLoad.map(function (rel) {
          return root + rel;
        });
        const allStyles = styleUrls.concat(extraStyles);
        return loadScriptsSequentially(extraScripts).then(function () {
          return Promise.all(allStyles.map(loadStylesheet));
        });
      })
      .then(function () {
        const finalPlan = getRequiredAssetsForLesson(idInfo.lessonId, curriculum, ENGINES, LESSONS);
        const finalLesson = resolveLessonMeta(idInfo.lessonId, curriculum, LESSONS);
        if (!finalPlan.alreadyReady || !finalLesson || finalLesson.missions.length === 0) {
          if (catalogMeta) {
            renderPackUnavailableFallback(appEl, catalogMeta, modes, root);
          } else {
            renderNotFoundFallback(appEl, idInfo, modes, root);
          }
          return null;
        }
        return mount(appEl, finalLesson, { modes, root });
      })
      .catch(function () {
        if (catalogMeta) {
          renderPackUnavailableFallback(appEl, catalogMeta, modes, root);
        } else {
          renderNotFoundFallback(appEl, idInfo, modes, root);
        }
        return null;
      });
  }

  // Migrate any pre-existing plain window.O365.ENGINES / LESSONS entries cleanly
  const ns = (global.O365 = global.O365 || {});
  if (isPlainObject(ns.ENGINES)) {
    const preEngineKeys = Object.keys(ns.ENGINES);
    for (let i = 0; i < preEngineKeys.length; i += 1) {
      registerEngine(preEngineKeys[i], ns.ENGINES[preEngineKeys[i]]);
    }
  }
  if (isPlainObject(ns.LESSONS)) {
    const preLessonKeys = Object.keys(ns.LESSONS);
    const preLessons = [];
    for (let j = 0; j < preLessonKeys.length; j += 1) {
      const k = preLessonKeys[j];
      const val = ns.LESSONS[k];
      if (isPlainObject(val)) {
        preLessons.push(val.id ? val : Object.assign({ id: k }, val));
      }
    }
    registerLessons(preLessons);
  }

  const GameShell = Object.freeze({
    PASS_THRESHOLD,
    ERROR_PENALTY,
    REQUIRED_LESSON_MINUTES,
    ENGINES,
    LESSONS,
    SimUI,
    registerEngine,
    getEngine,
    registerLessons,
    getLessonDefinition,
    escapeHtml,
    formatShortcutsHtml,
    sanitizeRoot,
    sanitizeRootPath: sanitizeRoot,
    isSafeRelativeAssetPath,
    detectModes,
    resolveLessonId,
    resolveLessonMeta,
    validateLesopbouw,
    getRequiredAssetsForLesson,
    createShellState,
    applyChecklistUpdate,
    applyMissionError,
    collectLessonAttentionPoints,
    applyMissionCompletion,
    applyMissionReset,
    applyLessonReset,
    calculateScore,
    canUnlockCertificate,
    validateCertificatePrint,
    getChecklistProgress,
    buildStartFeedback,
    formatElapsedTimer,
    resolveMissionLeerdoel,
    parseWerkopdracht,
    buildProgressiveHints,
    buildMissionTakeaway,
    getCertificateModeInfo,
    buildDebriefScorecard,
    createLessonSession,
    formatDutchDate,
    mount,
    boot,
  });

  ns.ENGINES = ENGINES;
  ns.LESSONS = LESSONS;
  ns.SimUI = SimUI;
  ns.registerEngine = registerEngine;
  ns.registerLessons = registerLessons;
  ns.GameShell = GameShell;
  ns.GameCore = GameShell;

  // Apply embed/locked classes immediately when DOM is ready and auto-boot on lesson pages
  if (typeof document !== 'undefined') {
    const runBoot = function () {
      if (document.getElementById('app')) {
        boot();
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runBoot);
    } else {
      runBoot();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      GameShell,
      GameCore: GameShell,
      SimUI,
      ENGINES,
      LESSONS,
      registerEngine,
      getEngine,
      registerLessons,
      getLessonDefinition,
      PASS_THRESHOLD,
      ERROR_PENALTY,
      REQUIRED_LESSON_MINUTES,
      escapeHtml,
      formatShortcutsHtml,
      sanitizeRoot,
      sanitizeRootPath: sanitizeRoot,
      isSafeRelativeAssetPath,
      detectModes,
      resolveLessonId,
      resolveLessonMeta,
      validateLesopbouw,
      getRequiredAssetsForLesson,
      createShellState,
      applyChecklistUpdate,
      applyMissionError,
      collectLessonAttentionPoints,
      applyMissionCompletion,
      applyMissionReset,
      applyLessonReset,
      calculateScore,
      canUnlockCertificate,
      validateCertificatePrint,
      getChecklistProgress,
      buildStartFeedback,
      formatElapsedTimer,
      resolveMissionLeerdoel,
      parseWerkopdracht,
      buildProgressiveHints,
      buildMissionTakeaway,
      getCertificateModeInfo,
      buildDebriefScorecard,
      createLessonSession,
      formatDutchDate,
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
