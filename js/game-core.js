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
      isSandbox: Boolean(full.isSandbox || base.isSandbox),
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
    'security-ai': 'Kijk onder het menu Werkbank ▾ van Veilig Werken & Copilot AI en controleer afzender, gegevens of bronnen zorgvuldig.',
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
    [/\+\s*Nieuwe e-mail\b/i, 'knop + Nieuwe e-mail'],
    [/\bBijlage toevoegen\b/i, 'knop Bijlage toevoegen'],
    [/\bHeaders inspecteren\b/i, 'knop Headers inspecteren'],
    [/(?:=\s*(?:SOM|GEMIDDELDE|MIN|MAX|AANTAL(?:\.ALS(?:\.VOORWAARDEN)?|ARG|\.LEEG)?|ALS(?:\.VOORWAARDEN)?|VERT\.ZOEKEN|X\.ZOEKEN)\b|\b(?:VERT\.ZOEKEN|X\.ZOEKEN|GEMIDDELDE|AANTAL\.ALS|SOM\.ALS)\b)/i, 'de formulebalk (functie met =)'],
    [/€\s*Valuta|%\s*Procent|\b(?:Valutanotatie|Procentnotatie|getalnotatie\s+Valuta)\b/i, 'Start → Getalnotatie (€ Valuta / % Procent)'],
    [/\bDoorvoeren\b|\bvulgreep\b/i, 'Doorvoeren / vulgreep op de cel'],
    [/\bBeantwoorden\b|@[A-Za-zÀ-ÿ]|\b@vermelding\b/i, 'Beantwoorden in gesprekslijn (@vermelding)'],
    [/\bSamen bewerken\b/i, 'Bestanden → Samen bewerken'],
    [/\bWachtwoord\s*&\s*MFA\b/i, 'Werkbank ▾ → Wachtwoord & MFA'],
    [/\bAVG\s*&\s*Redactie\b/i, 'Werkbank ▾ → AVG & Redactie'],
    [/\bPhishing\s*&\s*Fraude\b/i, 'Werkbank ▾ → Phishing & Fraude'],
    [/\bDia verbergen\b|\bsprekersnotitie/i, 'Diavoorstelling / sprekersnotities onder de dia'],
  ]);

  function buildWorkplaceNormStatus(totalErrorsInput) {
    const totalErrors = Math.max(0, Math.round(safeFiniteNumber(totalErrorsInput, 0)));
    const maxScore = Math.max(0, 100 - totalErrors * ERROR_PENALTY);
    const maxAllowedErrors = Math.floor((100 - PASS_THRESHOLD) / ERROR_PENALTY);
    if (totalErrors === 0) {
      return {
        status: 'ok',
        totalErrors: 0,
        remainingMargin: maxAllowedErrors,
        maxScore: 100,
        text: 'Werkpleknorm: ≥ ' + PASS_THRESHOLD + '% · Foutloos op koers (max. ' + maxAllowedErrors + ' fouten marge)',
      };
    }
    if (totalErrors <= maxAllowedErrors) {
      const remaining = maxAllowedErrors - totalErrors;
      const foutUnit = remaining === 1 ? 'fout' : 'fouten';
      return {
        status: totalErrors >= maxAllowedErrors - 1 ? 'warn' : 'ok',
        totalErrors,
        remainingMargin: remaining,
        maxScore,
        text:
          'Werkpleknorm: ≥ ' +
          PASS_THRESHOLD +
          '% · Nog ' +
          remaining +
          ' ' +
          foutUnit +
          ' marge (max. score: ' +
          maxScore +
          '%)',
      };
    }
    return {
      status: 'recover',
      totalErrors,
      remainingMargin: 0,
      maxScore,
      text:
        'Max. score nu ' +
        maxScore +
        '% (< ' +
        PASS_THRESHOLD +
        '%) — tip: herstel de opdracht met fouten via Opnieuw',
    };
  }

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

  // ---------------------------------------------------------------------------
  // Shared Workplace Clipboard (purely in-memory, max 8 items, max 600 chars)
  // ---------------------------------------------------------------------------
  const WORKPLACE_CLIPBOARD_MAX_ITEMS = 8;
  const WORKPLACE_CLIPBOARD_MAX_CHARS = 600;
  const DEFAULT_CLIPBOARD_SAMPLE = Object.freeze({
    id: 'clip-sample',
    text: 'ROC van Amsterdam | MBO College Westpoort — Projectgroep Duurzame Campus (referentie: BPV-2026)',
    sourceLabel: 'Voorbeeldtekst MBO-werkplek',
    isSample: true,
  });

  const CLIPBOARD_EXCLUDED_INPUT_SELECTOR = [
    '[data-xinput="namebox"]',
    '[type="search"]',
    '[data-xinput="find-query"]',
    '[data-winput="find"]',
    '[data-winput="replace"]',
    '[data-pinput="find-query"]',
    '[data-oinput="mail-search"]',
    '[data-tminput="search"]',
    '[data-prinput="suite-search"]',
  ].join(', ');

  const CLIPBOARD_PRIORITY_SELECTORS = Object.freeze([
    '[data-xinput="inline-cell"]',
    '[data-xinput="formula"]',
    '.word-block.is-selected [data-wedit]',
    '[data-wedit]',
    '[data-oinput="body"]',
    '[data-oinput="reply-body"]',
    '[data-tminput="post-text"]',
    '[data-tminput="coauthor-body"]',
    '[data-prinput="on-content"]',
    '.ppt-obj.is-selected [data-pedit-obj]',
    '[data-pedit-obj]',
    '[data-sinput="cp-goal"]',
  ]);

  function getElAttr(el, name) {
    if (!el || typeof el !== 'object') {
      return '';
    }
    if (typeof el.getAttribute === 'function') {
      return safeString(el.getAttribute(name));
    }
    return '';
  }

  function isExcludedClipboardChromeInput(el) {
    if (!el || typeof el !== 'object') {
      return false;
    }
    const type = safeString(el.type || getElAttr(el, 'type')).toLowerCase();
    if (type === 'search') {
      return true;
    }
    const xInput = getElAttr(el, 'data-xinput');
    if (xInput === 'namebox' || xInput === 'find-query') {
      return true;
    }
    const wInput = getElAttr(el, 'data-winput');
    if (wInput === 'find' || wInput === 'replace') {
      return true;
    }
    if (getElAttr(el, 'data-pinput') === 'find-query') {
      return true;
    }
    if (getElAttr(el, 'data-oinput') === 'mail-search') {
      return true;
    }
    if (getElAttr(el, 'data-tminput') === 'search') {
      return true;
    }
    if (getElAttr(el, 'data-prinput') === 'suite-search') {
      return true;
    }
    if (typeof el.matches === 'function') {
      try {
        if (el.matches(CLIPBOARD_EXCLUDED_INPUT_SELECTOR)) {
          return true;
        }
      } catch (_err) {}
    }
    return false;
  }

  function isClipboardPasteTarget(el) {
    if (!el || typeof el !== 'object') {
      return false;
    }
    if (el.disabled || el.readOnly) {
      return false;
    }
    if (isExcludedClipboardChromeInput(el)) {
      return false;
    }
    const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
    if (tag === 'TEXTAREA') {
      return true;
    }
    if (tag === 'INPUT') {
      const type = safeString(el.type || 'text').toLowerCase();
      const nonTextTypes = new Set([
        'button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit', 'search',
      ]);
      return !nonTextTypes.has(type);
    }
    if (
      el.isContentEditable === true ||
      (typeof el.getAttribute === 'function' &&
        safeString(el.getAttribute('contenteditable')).toLowerCase() === 'true')
    ) {
      return true;
    }
    return false;
  }

  function resolveClipboardPasteTarget(hostEl, rememberedEl) {
    if (
      rememberedEl &&
      rememberedEl.isConnected !== false &&
      (!hostEl || typeof hostEl.contains !== 'function' || hostEl.contains(rememberedEl)) &&
      isClipboardPasteTarget(rememberedEl)
    ) {
      return rememberedEl;
    }
    if (!hostEl || typeof hostEl.querySelectorAll !== 'function') {
      return null;
    }
    for (let p = 0; p < CLIPBOARD_PRIORITY_SELECTORS.length; p += 1) {
      let matches = [];
      try {
        matches = hostEl.querySelectorAll(CLIPBOARD_PRIORITY_SELECTORS[p]);
      } catch (_err) {
        matches = [];
      }
      for (let m = 0; m < matches.length; m += 1) {
        if (matches[m] && matches[m].hidden !== true && isClipboardPasteTarget(matches[m])) {
          return matches[m];
        }
      }
    }
    let candidates = [];
    try {
      candidates = hostEl.querySelectorAll('textarea, input, [contenteditable="true"]');
    } catch (_err) {
      candidates = [];
    }
    for (let i = 0; i < candidates.length; i += 1) {
      if (candidates[i] && candidates[i].hidden !== true && isClipboardPasteTarget(candidates[i])) {
        return candidates[i];
      }
    }
    return null;
  }

  function createWorkplaceClipboard() {
    let items = [];
    let seq = 0;
    const subscribers = new Set();

    function notify(action, entry) {
      subscribers.forEach(function (fn) {
        try {
          fn(action, entry);
        } catch (_err) {}
      });
    }

    function copy(text, sourceLabel) {
      const trimmed = safeString(text).trim().slice(0, WORKPLACE_CLIPBOARD_MAX_CHARS);
      if (!trimmed) {
        return null;
      }
      const label = safeString(sourceLabel).trim().slice(0, 80) || 'Microsoft 365-werkplek';
      seq += 1;
      const entry = Object.freeze({
        id: 'clip-' + seq,
        text: trimmed,
        sourceLabel: label,
      });
      const rest = items.filter(function (existing) {
        return existing.text !== trimmed;
      });
      items = [entry].concat(rest).slice(0, WORKPLACE_CLIPBOARD_MAX_ITEMS);
      notify('copy', entry);
      return entry;
    }

    function getItems() {
      return items.slice();
    }

    function clear() {
      items = [];
      notify('clear', null);
    }

    function dispatchEditableEvents(targetEl) {
      const ownerWin =
        (targetEl && targetEl.ownerDocument && targetEl.ownerDocument.defaultView) ||
        (typeof window !== 'undefined' ? window : null);
      const EventCtor = (ownerWin && ownerWin.Event) || (typeof Event === 'function' ? Event : null);
      if (EventCtor && typeof targetEl.dispatchEvent === 'function') {
        try {
          targetEl.dispatchEvent(new EventCtor('input', { bubbles: true }));
          targetEl.dispatchEvent(new EventCtor('change', { bubbles: true }));
        } catch (_err) {}
      }
    }

    function pasteText(targetEl, explicitText, options) {
      if (!isClipboardPasteTarget(targetEl)) {
        return false;
      }
      const opts = isPlainObject(options) ? options : {};
      const snippet =
        explicitText !== undefined
          ? safeString(explicitText).trim().slice(0, WORKPLACE_CLIPBOARD_MAX_CHARS)
          : (items[0] ? items[0].text : '');
      if (!snippet) {
        return false;
      }
      const isExcelFormulaBar = getElAttr(targetEl, 'data-xinput') === 'formula';
      const shouldReplace = Boolean(opts.replace || isExcelFormulaBar);
      const tag = typeof targetEl.tagName === 'string' ? targetEl.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (shouldReplace) {
          targetEl.value = snippet;
          try {
            if (typeof targetEl.focus === 'function') {
              targetEl.focus();
            }
            if (typeof targetEl.setSelectionRange === 'function') {
              targetEl.setSelectionRange(snippet.length, snippet.length);
            }
          } catch (_err) {}
          dispatchEditableEvents(targetEl);
          return true;
        }
        const currentVal = safeString(targetEl.value);
        let nextVal = currentVal ? currentVal + snippet : snippet;
        let nextCursor = nextVal.length;
        try {
          if (
            typeof targetEl.selectionStart === 'number' &&
            typeof targetEl.selectionEnd === 'number'
          ) {
            const start = Math.max(0, Math.min(currentVal.length, targetEl.selectionStart));
            const end = Math.max(start, Math.min(currentVal.length, targetEl.selectionEnd));
            nextVal = currentVal.slice(0, start) + snippet + currentVal.slice(end);
            nextCursor = start + snippet.length;
          }
        } catch (_err) {}
        targetEl.value = nextVal;
        try {
          if (typeof targetEl.focus === 'function') {
            targetEl.focus();
          }
          if (typeof targetEl.setSelectionRange === 'function') {
            targetEl.setSelectionRange(nextCursor, nextCursor);
          }
        } catch (_err) {}
        dispatchEditableEvents(targetEl);
        return true;
      }

      const existingText = safeString(targetEl.textContent);
      const separator = existingText && !/\s$/.test(existingText) ? ' ' : '';
      targetEl.textContent = shouldReplace ? snippet : existingText + separator + snippet;
      try {
        if (typeof targetEl.focus === 'function') {
          targetEl.focus();
        }
      } catch (_err) {}
      dispatchEditableEvents(targetEl);
      return true;
    }

    function subscribe(fn) {
      if (typeof fn !== 'function') {
        return function () {};
      }
      subscribers.add(fn);
      return function unsubscribe() {
        subscribers.delete(fn);
      };
    }

    return Object.freeze({
      copy,
      getItems,
      pasteText,
      clear,
      subscribe,
    });
  }

  const WorkplaceClipboard = createWorkplaceClipboard();

  function cloneSerializableState(value, seenSet, depth) {
    const curDepth = typeof depth === 'number' ? depth : 0;
    if (curDepth > 16 || value === undefined || typeof value === 'function' || typeof value === 'symbol') {
      return null;
    }
    if (value === null || typeof value === 'boolean' || typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value !== 'object') {
      return null;
    }
    const seen = seenSet || new Set();
    if (seen.has(value)) {
      return null;
    }
    seen.add(value);
    if (Array.isArray(value)) {
      const arr = [];
      for (let i = 0; i < value.length; i += 1) {
        const item = cloneSerializableState(value[i], seen, curDepth + 1);
        arr.push(item);
      }
      seen.delete(value);
      return arr;
    }
    const out = {};
    const keys = Object.keys(value);
    for (let k = 0; k < keys.length; k += 1) {
      const key = keys[k];
      if (!isSafeKey(key)) {
        continue;
      }
      const propVal = value[key];
      if (propVal === undefined || typeof propVal === 'function' || typeof propVal === 'symbol') {
        continue;
      }
      out[key] = cloneSerializableState(propVal, seen, curDepth + 1);
    }
    seen.delete(value);
    return out;
  }

  function mergeSandboxStateIntoConfig(engineKey, baseConfig, cachedState) {
    const base = isPlainObject(baseConfig) ? cloneSerializableState(baseConfig) || {} : {};
    const st = isPlainObject(cachedState) ? cloneSerializableState(cachedState) : null;
    if (!st) {
      return base;
    }
    if (engineKey === 'word') {
      const wordKeys = [
        'docTitle', 'blocks', 'styleSet', 'tables', 'images', 'headerText', 'footerText',
        'pageNumbers', 'columns', 'orientation', 'margins', 'hasSectionBreak', 'hasPageBreak',
        'layout', 'spellingErrors', 'hasToc', 'footnotes', 'citations', 'hasBibliography',
        'comments', 'trackChangesEnabled', 'revisions', 'inspectorIssues', 'mailMerge',
        'formFields', 'protection',
      ];
      for (let i = 0; i < wordKeys.length; i += 1) {
        const wk = wordKeys[i];
        if (st[wk] !== undefined) {
          base[wk] = st[wk];
        }
      }
      if (st.activeTab) {
        base.initialTab = st.activeTab;
      }
    } else if (engineKey === 'excel') {
      if (st.activeSheetId && st.activeSheetId !== 'primary' && isPlainObject(st.primarySheetBackup)) {
        const pb = st.primarySheetBackup;
        const primaryKeys = [
          'sheetName', 'rows', 'cols', 'cells', 'selectedCell', 'tableFormatted',
          'sortState', 'filterState', 'conditionalFormat', 'dataValidation', 'chart',
          'pivot', 'goalSeek', 'sheetProtected', 'frozenTopRow',
        ];
        for (let p = 0; p < primaryKeys.length; p += 1) {
          const pk = primaryKeys[p];
          if (pb[pk] !== undefined) {
            base[pk] = pb[pk];
          }
        }
        if (Array.isArray(st.extraSheets)) {
          base.extraSheets = st.extraSheets.map(function (sh) {
            if (sh && sh.id === st.activeSheetId) {
              return Object.assign({}, sh, {
                sheetName: st.sheetName || sh.sheetName,
                rows: st.rows || sh.rows,
                cols: st.cols || sh.cols,
                cells: st.cells || sh.cells,
                selectedCell: st.selectedCell || sh.selectedCell,
              });
            }
            return sh;
          });
        }
      } else {
        const xlKeys = [
          'sheetName', 'rows', 'cols', 'cells', 'selectedCell', 'tableFormatted',
          'sortState', 'filterState', 'conditionalFormat', 'dataValidation', 'chart',
          'pivot', 'goalSeek', 'sheetProtected', 'frozenTopRow', 'extraSheets',
        ];
        for (let x = 0; x < xlKeys.length; x += 1) {
          const xk = xlKeys[x];
          if (st[xk] !== undefined) {
            base[xk] = st[xk];
          }
        }
      }
      if (st.activeTab) {
        base.initialTab = st.activeTab;
      }
    } else if (engineKey === 'powerpoint') {
      if (st.deckTitle !== undefined) base.deckTitle = st.deckTitle;
      if (Array.isArray(st.slides)) base.slides = st.slides;
      if (isPlainObject(st.master)) base.master = st.master;
      if (st.activeTab) base.initialTab = st.activeTab;
    } else if (engineKey === 'outlook') {
      const olKeys = [
        'folders', 'emails', 'signature', 'compose', 'rules', 'events',
        'sharedCalendarAccess', 'contactGroups', 'tasks',
      ];
      for (let o = 0; o < olKeys.length; o += 1) {
        const ok = olKeys[o];
        if (st[ok] !== undefined) {
          base[ok] = st[ok];
        }
      }
      if (st.activeView) {
        base.initialView = st.activeView;
      }
    } else if (engineKey === 'onedrive') {
      const odKeys = [
        'folders', 'files', 'metadataColumns', 'activeViewFilter',
        'externalGuests', 'policySaved', 'syncConflictResolved', 'hasSyncConflict',
      ];
      for (let d = 0; d < odKeys.length; d += 1) {
        const dk = odKeys[d];
        if (st[dk] !== undefined) {
          base[dk] = st[dk];
        }
      }
      if (st.activeArea) base.initialArea = st.activeArea;
      if (st.currentFolderId) base.initialFolderId = st.currentFolderId;
    } else if (engineKey === 'teams') {
      const tmKeys = ['teamName', 'channels', 'threads', 'files', 'meeting'];
      for (let t = 0; t < tmKeys.length; t += 1) {
        const tk = tmKeys[t];
        if (st[tk] !== undefined) {
          base[tk] = st[tk];
        }
      }
      if (st.activeSection) base.initialSection = st.activeSection;
      if (st.activeChannelId) base.initialChannelId = st.activeChannelId;
    } else if (engineKey === 'productivity') {
      if (st.activeTool) base.initialTool = st.activeTool;
      if (isPlainObject(st.onenote)) base.onenote = st.onenote;
      if (isPlainObject(st.forms)) base.forms = st.forms;
      if (isPlainObject(st.planner)) base.planner = st.planner;
    } else if (engineKey === 'security-ai') {
      if (st.activeMode) base.initialMode = st.activeMode;
      if (isPlainObject(st.mfa)) base.mfa = st.mfa;
      if (isPlainObject(st.avg)) base.avg = st.avg;
      if (isPlainObject(st.phishing)) base.phishing = st.phishing;
      if (isPlainObject(st.copilot)) base.copilot = st.copilot;
    }
    if (isPlainObject(baseConfig) && isPlainObject(baseConfig.checks)) {
      base.checks = cloneSerializableState(baseConfig.checks);
    }
    return base;
  }

  // ---------------------------------------------------------------------------
  // Vrije Oefenwerkplaats (Sandbox Mode) & Multi-App Engine Definitions
  // ---------------------------------------------------------------------------
  const SANDBOX_APPS = Object.freeze([
    Object.freeze({
      engine: 'word',
      slug: 'word',
      label: 'Microsoft Word',
      shortLabel: 'Word',
      accentColor: '#185ABD',
      subtitle: 'Vrije oefenwerkplaats: zakelijke documenten, kopstijlen, tabellen, afbeeldingen en kop-/voettekst.',
      mosRefs: Object.freeze(['MO-100']),
      digCompRefs: Object.freeze(['3.1', '2.2']),
    }),
    Object.freeze({
      engine: 'excel',
      slug: 'excel',
      label: 'Microsoft Excel',
      shortLabel: 'Excel',
      accentColor: '#107C41',
      subtitle: 'Vrije oefenwerkplaats: formules (SOM, GEMIDDELDE, ALS), celvergrendeling ($), valuta en grafieken.',
      mosRefs: Object.freeze(['MO-200']),
      digCompRefs: Object.freeze(['3.1', '1.3']),
    }),
    Object.freeze({
      engine: 'powerpoint',
      slug: 'powerpoint',
      label: 'Microsoft PowerPoint',
      shortLabel: 'PowerPoint',
      accentColor: '#C43E1C',
      subtitle: 'Vrije oefenwerkplaats: pitchdecks, dia-indelingen, diamodel, sprekersnotities en overgangen.',
      mosRefs: Object.freeze(['MO-300']),
      digCompRefs: Object.freeze(['3.1', '2.1']),
    }),
    Object.freeze({
      engine: 'outlook',
      slug: 'outlook',
      label: 'Microsoft Outlook',
      shortLabel: 'Outlook',
      accentColor: '#0078D4',
      subtitle: 'Vrije oefenwerkplaats: zakelijk e-mailen (CC/BCC), bijlagen, phishingcontrole en agendabeheer.',
      mosRefs: Object.freeze(['MO-400']),
      digCompRefs: Object.freeze(['2.1', '2.4', '4.2']),
    }),
    Object.freeze({
      engine: 'onedrive',
      slug: 'onedrive-sharepoint',
      label: 'OneDrive & SharePoint',
      shortLabel: 'Verkenner',
      accentColor: '#0364B8',
      subtitle: 'Vrije oefenwerkplaats: Windows 11 Verkenner, mappenstructuur, veilig delen en versieherstel.',
      mosRefs: Object.freeze(['MS-900']),
      digCompRefs: Object.freeze(['1.3', '2.2', '4.2']),
    }),
    Object.freeze({
      engine: 'teams',
      slug: 'teams',
      label: 'Microsoft Teams',
      shortLabel: 'Teams',
      accentColor: '#464EB8',
      subtitle: 'Vrije oefenwerkplaats: projectkanalen, @vermeldingen, gedeelde kanaalbestanden en vergaderen.',
      mosRefs: Object.freeze(['MS-700', 'MS-900']),
      digCompRefs: Object.freeze(['2.1', '2.2', '2.4']),
    }),
    Object.freeze({
      engine: 'productivity',
      slug: 'onenote-forms-planner',
      label: 'OneNote, Forms & Planner',
      shortLabel: 'OneNote / Forms',
      accentColor: '#7719AA',
      subtitle: 'Vrije oefenwerkplaats: digitaal notitieblok, evaluatieformulier en teambord met taken.',
      mosRefs: Object.freeze(['MS-900']),
      digCompRefs: Object.freeze(['1.3', '2.2', '3.1']),
    }),
    Object.freeze({
      engine: 'security-ai',
      slug: 'veilig-ai',
      label: 'Veilig Werken & Copilot AI',
      shortLabel: 'Beveiliging & AI',
      accentColor: '#0F766E',
      subtitle: 'Vrije oefenwerkplaats: sterke wachtwoordzin & MFA, AVG-dataminimalisatie, phishing en Copilot-factcheck.',
      mosRefs: Object.freeze(['SC-900', 'MS-900']),
      digCompRefs: Object.freeze(['1.2', '4.1', '4.2']),
    }),
  ]);

  const SANDBOX_PRESETS = Object.freeze({
    word: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    excel: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    powerpoint: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    outlook: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    onedrive: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    teams: Object.freeze([
      Object.freeze({ id: 'casus', label: 'Beroepscasus' }),
      Object.freeze({ id: 'blanco', label: 'Schoon startblad' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    productivity: Object.freeze([
      Object.freeze({ id: 'onenote', label: 'OneNote · Stagenotities' }),
      Object.freeze({ id: 'forms', label: 'Forms · Enquête' }),
      Object.freeze({ id: 'planner', label: 'Planner · Takenbord' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
    'security-ai': Object.freeze([
      Object.freeze({ id: 'mfa', label: 'Wachtwoord & MFA' }),
      Object.freeze({ id: 'avg', label: 'AVG & Redactie' }),
      Object.freeze({ id: 'phishing', label: 'Phishing-analyse' }),
      Object.freeze({ id: 'copilot', label: 'Copilot AI' }),
      Object.freeze({ id: 'bpv', label: 'BPV-Stageproduct' }),
    ]),
  });

  const SANDBOX_BPV_CARDS = Object.freeze({
    word: Object.freeze({
      title: 'BPV-Transferkaart: Stageverslagsjabloon (Word)',
      deliverable: 'Professioneel BPV-stageverslag met Kop 1/Kop 2-structuur, overzichtstabel en voettekst met paginanummers.',
      prompts: Object.freeze([
        'Welke verplichte onderdelen of huisstijlregels gelden voor verslagen op mijn leerbedrijf?',
        'Hoe zorg ik dat mijn stageverslag na export als PDF ook toegankelijk blijft (kopstijlen + alt-tekst)?',
      ]),
    }),
    excel: Object.freeze({
      title: 'BPV-Transferkaart: Eigen BPV-Urenoverzicht (Excel)',
      deliverable: 'Dynamisch BPV-urenoverzicht met SOM-, GEMIDDELDE-formules en nette valuta-/getalnotatie.',
      prompts: Object.freeze([
        'Hoe registreer ik gewerkte stage-uren en verlofuren foutloos bij mijn leerbedrijf?',
        'Welke berekening uit dit werkblad kan ik direct inzetten op mijn eigen stageafdeling?',
      ]),
    }),
    powerpoint: Object.freeze({
      title: 'BPV-Transferkaart: BPV-Eindpresentatie (PowerPoint)',
      deliverable: 'Beknopte BPV-eindpresentatie met heldere titels, sprekersnotities en toegankelijke alt-tekst.',
      prompts: Object.freeze([
        'Welke 3 praktijkresultaten uit mijn stageperiode wil ik tijdens het eindgesprek laten zien?',
        'Welke informatie hoort kort op de dia en welke uitleg bewaar ik in mijn sprekersnotities?',
      ]),
    }),
    outlook: Object.freeze({
      title: 'BPV-Transferkaart: Stagecommunicatie & Eindgesprek (Outlook)',
      deliverable: 'Zakelijke bevestigingsmail met vaste handtekening en een ingepland BPV-eindgesprek met Teams-link.',
      prompts: Object.freeze([
        'Welke afspraken gelden op mijn stageplek voor reactietijd, CC/BCC en afwezigheidsmeldingen?',
        'Hoe bereid ik een agenda-uitnodiging voor mijn praktijkopleider en BPV-docent compleet voor?',
      ]),
    }),
    onedrive: Object.freeze({
      title: 'BPV-Transferkaart: Gestructureerd BPV-Stagedossier (OneDrive)',
      deliverable: 'Overzichtelijke mappenstructuur met heldere bestandsnamen en AVG-veilige organisatierechten.',
      prompts: Object.freeze([
        'Waar en onder welke bestandsnaam sla ik mijn BPV-bewijsstukken op zonder dat versies door elkaar lopen?',
        'Welke deelrechten gebruik ik als ik mijn stageverslag met mijn praktijkopleider deel?',
      ]),
    }),
    teams: Object.freeze({
      title: 'BPV-Transferkaart: BPV-Voortgangsupdate & Overleg (Teams)',
      deliverable: 'Korte voortgangsupdate met @vermelding in het projectkanaal, gedeeld document en nette vergaderstart.',
      prompts: Object.freeze([
        'Hoe stem ik wekelijks mijn voortgang en hulpvragen professioneel af met mijn begeleider?',
        'Waar let ik op voordat ik mijn scherm deel tijdens een online BPV-gesprek?',
      ]),
    }),
    productivity: Object.freeze({
      title: 'BPV-Transferkaart: Stagelogboek, Feedback & Acties (OneNote/Forms/Planner)',
      deliverable: 'OneNote-logboek met actie-tag, korte feedbackvraag in Forms en bijgewerkte BPV-taak in Planner.',
      prompts: Object.freeze([
        'Hoe houd ik wekelijks mijn leermomenten en feedback gestructureerd bij voor mijn BPV-portfolio?',
        'Welke taak uit mijn stageplan zet ik deze week concreet op “Afgerond”?',
      ]),
    }),
    'security-ai': Object.freeze({
      title: 'BPV-Transferkaart: AVG & Verantwoord AI-Gebruik op Stage',
      deliverable: 'Geanonimiseerd stagefragment volgens AVG-check én verantwoord gelabelde Copilot-ondersteuning.',
      prompts: Object.freeze([
        'Welke klant- of bedrijfsgegevens moet ik altijd anonimiseren voordat ik een praktijkvoorbeeld in mijn verslag opneem?',
        'Welke afspraken gelden bij mijn leerbedrijf over AI-gebruik en bronvermelding?',
      ]),
    }),
  });

  function resolveActiveSectorId(storage, explicitSector) {
    const sp = global.O365 && global.O365.SectorProfiles;
    if (!sp || typeof sp.normalizeSectorId !== 'function') {
      return 'algemeen';
    }
    if (typeof explicitSector === 'string' && explicitSector.trim()) {
      return sp.normalizeSectorId(explicitSector);
    }
    if (typeof sp.getActiveSector === 'function') {
      return sp.getActiveSector(storage);
    }
    return 'algemeen';
  }

  function resolveActiveSectorContext(engineKey, storage, explicitSector) {
    const sp = global.O365 && global.O365.SectorProfiles;
    if (!sp || typeof sp.getSectorContextForEngine !== 'function') {
      return null;
    }
    const id = resolveActiveSectorId(storage, explicitSector);
    return sp.getSectorContextForEngine(id, engineKey);
  }

  function getSandboxBpvCard(engineKey, explicitSector, storage) {
    const key = normalizeSandboxEngine(engineKey);
    if (!key || !Object.prototype.hasOwnProperty.call(SANDBOX_BPV_CARDS, key)) {
      return null;
    }
    const base = SANDBOX_BPV_CARDS[key];
    const sectorCtx = resolveActiveSectorContext(key, storage, explicitSector);
    const prompts = base.prompts.slice();
    if (sectorCtx && sectorCtx.bpvQuestion) {
      prompts.push(sectorCtx.shortLabel + ': ' + sectorCtx.bpvQuestion);
    }
    return {
      engine: key,
      title: base.title,
      deliverable: base.deliverable,
      sectorLabel: sectorCtx ? sectorCtx.sectorLabel : '',
      sectorCompany: sectorCtx ? sectorCtx.company : '',
      prompts,
    };
  }

  const VALID_SANDBOX_ENGINES = new Set(
    SANDBOX_APPS.map(function (app) {
      return app.engine;
    })
  );

  function normalizeSandboxEngine(rawKey) {
    if (typeof rawKey !== 'string') {
      return '';
    }
    const cleaned = rawKey.trim().toLowerCase();
    return VALID_SANDBOX_ENGINES.has(cleaned) ? cleaned : '';
  }

  function getSandboxPresetsForEngine(engineKey) {
    const key = normalizeSandboxEngine(engineKey);
    if (!key || !Object.prototype.hasOwnProperty.call(SANDBOX_PRESETS, key)) {
      return [];
    }
    return SANDBOX_PRESETS[key].map(function (p) {
      return { id: p.id, label: p.label };
    });
  }

  function getDefaultSandboxPreset(engineKey) {
    const list = getSandboxPresetsForEngine(engineKey);
    return list.length > 0 ? list[0].id : 'casus';
  }

  function normalizeSandboxPreset(engineKey, rawPreset) {
    const list = getSandboxPresetsForEngine(engineKey);
    if (list.length === 0) {
      return '';
    }
    const candidate = safeString(rawPreset).trim().toLowerCase();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === candidate) {
        return list[i].id;
      }
    }
    return list[0].id;
  }

  function resolveSandboxQueryEngine(searchInput) {
    let search = '';
    if (typeof searchInput === 'string') {
      search = searchInput;
    } else if (
      typeof global.location !== 'undefined' &&
      global.location &&
      typeof global.location.search === 'string'
    ) {
      search = global.location.search;
    }
    if (!search) {
      return '';
    }
    try {
      const params = new URLSearchParams(search);
      if (params.has('id')) {
        return '';
      }
      return normalizeSandboxEngine(safeString(params.get('sandbox')));
    } catch (_err) {
      return '';
    }
  }

  function resolveSandboxQueryPreset(engineKey, searchInput) {
    const key = normalizeSandboxEngine(engineKey);
    if (!key) {
      return '';
    }
    let search = '';
    if (typeof searchInput === 'string') {
      search = searchInput;
    } else if (
      typeof global.location !== 'undefined' &&
      global.location &&
      typeof global.location.search === 'string'
    ) {
      search = global.location.search;
    }
    if (!search) {
      return getDefaultSandboxPreset(key);
    }
    try {
      const params = new URLSearchParams(search);
      return normalizeSandboxPreset(key, safeString(params.get('preset')));
    } catch (_err) {
      return getDefaultSandboxPreset(key);
    }
  }

  function resolveTargetEngineFromOpenAppDetail(detail) {
    if (!isPlainObject(detail)) {
      return '';
    }
    const rawCandidate = safeString(detail.engine || detail.app || detail.targetEngine).trim().toLowerCase();
    if (VALID_SANDBOX_ENGINES.has(rawCandidate)) {
      return rawCandidate;
    }
    if (rawCandidate === 'onedrive-sharepoint' || rawCandidate === 'explorer' || rawCandidate === 'verkenner') {
      return 'onedrive';
    }
    if (
      rawCandidate === 'onenote' ||
      rawCandidate === 'forms' ||
      rawCandidate === 'planner' ||
      rawCandidate === 'onenote-forms-planner'
    ) {
      return 'productivity';
    }
    if (rawCandidate === 'veilig-ai' || rawCandidate === 'copilot' || rawCandidate === 'security') {
      return 'security-ai';
    }
    const fileName = safeString(detail.fileName || detail.name || detail.file || detail.title).trim().toLowerCase();
    if (/\.(?:docx?|dotx?|rtf|txt)$/.test(fileName)) {
      return 'word';
    }
    if (/\.(?:xlsx?|csv)$/.test(fileName)) {
      return 'excel';
    }
    if (/\.(?:pptx?|ppsx?)$/.test(fileName)) {
      return 'powerpoint';
    }
    if (/\.(?:eml|msg|ics)$/.test(fileName)) {
      return 'outlook';
    }
    if (/\.one$/.test(fileName)) {
      return 'productivity';
    }
    return '';
  }

  function buildSandboxBpvMission(key, customFile, sectorCtx) {
    const company = (sectorCtx && sectorCtx.company) || 'je leerbedrijf (MBO College Westpoort)';
    const sectorNote = sectorCtx ? ' (' + sectorCtx.shortLabel + ' · ' + sectorCtx.company + ')' : '';

    if (key === 'word') {
      return {
        id: 'sandbox-word-bpv-m1',
        title: 'BPV-Stageverslagsjabloon — Microsoft Word',
        engine: 'word',
        briefing:
          'Bereid een professioneel BPV-stageverslag voor' + sectorNote + '. Gebruik vaste Kop 1/Kop 2-stijlen voor een automatische inhoudsopgave, voeg een overzichtstabel in en plaats paginanummers in de voettekst.',
        hint: 'Zet de eerste alinea op Kop 1 via Start → Stijlen, voeg een tabel in via Invoegen → Tabel en schakel paginanummers in via Invoegen → Paginanummer.',
        checklist: [
          { id: 'sb-wbpv1', label: 'BPV-stap 1: Maak de hoofdtitel op met Kop 1 voor de inhoudsopgave' },
          { id: 'sb-wbpv2', label: 'BPV-stap 2: Voeg een overzichtstabel in voor je stagetaken en uren' },
          { id: 'sb-wbpv3', label: 'BPV-stap 3: Voeg paginanummers toe voor nette BPV-export als PDF' },
        ],
        config: {
          docTitle: customFile || (sectorCtx && sectorCtx.sandboxDocTitle) || 'BPV_Stageverslag_Westpoort.docx',
          headerText: 'ROC van Amsterdam | MBO College Westpoort',
          footerText: 'BPV-Stageverslag',
          pageNumbers: false,
          blocks: [
            { id: 'b1', text: 'BPV-Stageverslag — ' + company, style: 'normal', align: 'left' },
            { id: 'b2', text: '1. Profiel van mijn leerbedrijf en werkplek', style: 'heading2', align: 'left' },
            { id: 'b3', text: (sectorCtx && sectorCtx.sandboxLead) || 'Beschrijf hier je belangrijkste taken, werkprocessen en kwaliteitsafspraken op je leerbedrijf.', style: 'normal', align: 'left' },
            { id: 'b4', text: '2. Overzicht leerdoelen en BPV-bewijsstukken', style: 'heading2', align: 'left' },
            { id: 'b5', text: 'Vul onderstaande tabel aan met je uitgevoerde opdrachten en bespreek de uitkomst met je praktijkopleider.', style: 'normal', align: 'left' },
          ],
          tables: [],
          images: [
            { id: 'img1', label: 'Werkplekfoto stagebedrijf', altText: '', wrap: 'inline', caption: 'Figuur 1: Praktijkwerkplek tijdens BPV' },
          ],
          comments: [
            { id: 'cm1', author: 'BPV-docent', text: 'Gebruik Kop 1/Kop 2, een duidelijke tabel en paginanummers voordat je het verslag als PDF inlevert.', resolved: false },
          ],
          checks: {
            'sb-wbpv1': { type: 'blockStyle', blockId: 'b1', style: 'heading1' },
            'sb-wbpv2': { type: 'tableExists', minRows: 2, minCols: 2 },
            'sb-wbpv3': { type: 'headerFooter', pageNumbers: true },
          },
        },
      };
    }

    if (key === 'excel') {
      return {
        id: 'sandbox-excel-bpv-m1',
        title: 'BPV-Urenoverzicht — Microsoft Excel',
        engine: 'excel',
        briefing:
          'Richt je eigen BPV-urenoverzicht in' + sectorNote + '. Bereken het weektotaal van je stage-uren in B7 met =SOM(B2:B6), het daggemiddelde in B8 met =GEMIDDELDE(B2:B6) en maak de stagevergoeding in C2 op als € Valuta.',
        hint: 'Klik op cel B7 en typ =SOM(B2:B6), typ in B8 =GEMIDDELDE(B2:B6), selecteer daarna C2 en klik op € Valuta op tabblad Start.',
        checklist: [
          { id: 'sb-xbpv1', label: 'BPV-stap 1: Bereken je totale stage-uren in cel B7 met =SOM(B2:B6)' },
          { id: 'sb-xbpv2', label: 'BPV-stap 2: Bereken je gemiddelde uren per dag in B8 met =GEMIDDELDE(B2:B6)' },
          { id: 'sb-xbpv3', label: 'BPV-stap 3: Maak de stagevergoeding in cel C2 op als € Valuta' },
        ],
        config: {
          sheetName: 'BPV_Urenoverzicht',
          rows: 8,
          cols: 4,
          selectedCell: 'B7',
          cells: {
            A1: { raw: 'Stagedag', header: true },
            B1: { raw: 'Gewerkte uren', header: true },
            C1: { raw: 'Vergoeding / week', header: true },
            D1: { raw: 'Werkzaamheden', header: true },
            A2: { raw: 'Maandag' },
            B2: { raw: 8 },
            C2: { raw: 75, format: 'general' },
            D2: { raw: 'Werkoverleg & dagplanning' },
            A3: { raw: 'Dinsdag' },
            B3: { raw: 8 },
            D3: { raw: 'Praktijkopdracht afdeling' },
            A4: { raw: 'Woensdag' },
            B4: { raw: 7.5 },
            D4: { raw: 'Klant- of teamverwerking' },
            A5: { raw: 'Donderdag' },
            B5: { raw: 8 },
            D5: { raw: 'Kwaliteitscontrole & verslag' },
            A6: { raw: 'Vrijdag' },
            B6: { raw: 6.5 },
            D6: { raw: 'Evaluatie met praktijkopleider' },
            A7: { raw: 'Totaal uren', header: true },
            B7: { raw: '' },
            A8: { raw: 'Gemiddeld / dag', header: true },
            B8: { raw: '' },
          },
          checks: {
            'sb-xbpv1': { type: 'cellFormula', cell: 'B7', requiredFunctions: ['SUM'] },
            'sb-xbpv2': { type: 'cellFormula', cell: 'B8', requiredFunctions: ['AVERAGE'] },
            'sb-xbpv3': { type: 'cellFormat', cell: 'C2', format: 'currency' },
          },
        },
      };
    }

    if (key === 'powerpoint') {
      return {
        id: 'sandbox-powerpoint-bpv-m1',
        title: 'BPV-Eindpresentatie — Microsoft PowerPoint',
        engine: 'powerpoint',
        briefing:
          'Stel een korte BPV-eindpresentatie samen voor je stagebeoordeling' + sectorNote + '. Geef dia 1 een duidelijke titel met "BPV", schrijf toegankelijke alt-tekst bij de stage-afbeelding op dia 2 en vul sprekersnotities aan voor je presentatie.',
        hint: 'Pas de titel van dia 1 aan zodat "BPV" erin staat, vul sprekersnotities onder dia 1 in (≥ 15 tekens) en voeg op dia 2 alt-tekst toe aan het beeldobject.',
        checklist: [
          { id: 'sb-pbpv1', label: 'BPV-stap 1: Geef dia 1 een duidelijke titel met "BPV" erin' },
          { id: 'sb-pbpv2', label: 'BPV-stap 2: Vul sprekersnotities (≥ 15 tekens) in voor je stagegesprek' },
          { id: 'sb-pbpv3', label: 'BPV-stap 3: Voorzie de afbeelding op dia 2 van een alt-tekst (≥ 10 tekens)' },
        ],
        config: {
          theme: 'rocva',
          slides: [
            {
              id: 's1',
              title: (sectorCtx && sectorCtx.sandboxDeckTitle) || 'Eindpresentatie Stage — ' + company,
              layout: 'title',
              section: 'Introductie',
              transition: 'fade',
              notes: '',
              objects: [
                { id: 'o1', type: 'text', label: 'Ondertitel', content: 'Mijn leerresultaten, kerntaken en reflectie tijdens de stageperiode.', altText: '' },
              ],
            },
            {
              id: 's2',
              title: 'Belangrijkste praktijkresultaten',
              layout: 'two-column',
              section: 'Resultaten',
              transition: 'none',
              notes: 'Licht twee concrete verbeterpunten of werkproducten toe.',
              objects: [
                { id: 'o2', type: 'text', label: 'Kernpunten', content: '• Zelfstandig uitvoeren van dagtaken\n• Foutloos werken volgens werkpleknorm', altText: '' },
                { id: 'o3', type: 'image', label: 'Stagefoto werkplek', content: 'Foto van mijn stage-afdeling', altText: '' },
              ],
            },
            {
              id: 's3',
              title: 'Terugblik & vervolgdoelen',
              layout: 'content',
              section: 'Reflectie',
              transition: 'none',
              notes: 'Bespreek wat goed ging en waar je volgend blok verder op wilt oefenen.',
              objects: [
                { id: 'o4', type: 'text', label: 'Reflectie', content: 'Sterke punten en aandachtspunten voor mijn vervolgopleiding.', altText: '' },
              ],
            },
          ],
          checks: {
            'sb-pbpv1': { type: 'slideTitleIncludes', slideIndex: 0, text: 'bpv' },
            'sb-pbpv2': { type: 'slideNotesMinLength', slideIndex: 0, minLength: 15 },
            'sb-pbpv3': { type: 'objectAltText', objectType: 'image', minLength: 10 },
          },
        },
      };
    }

    if (key === 'outlook') {
      return {
        id: 'sandbox-outlook-bpv-m1',
        title: 'BPV-Stagecommunicatie & Eindgesprek — Microsoft Outlook',
        engine: 'outlook',
        briefing:
          'Bereid de communicatie rond je BPV-eindgesprek voor' + sectorNote + '. Stel een professionele handtekening in, stuur een zakelijke bevestigingsmail met "BPV" in het onderwerp en plan het eindgesprek met een Teams-link in de agenda.',
        hint: 'Stel je handtekening in via Beeld / Handtekening, verstuur een bericht via + Nieuwe e-mail met "BPV" in het onderwerp, en plan op tabblad Agenda een afspraak met Teams-link.',
        checklist: [
          { id: 'sb-obpv1', label: 'BPV-stap 1: Stel je zakelijke BPV-handtekening in' },
          { id: 'sb-obpv2', label: 'BPV-stap 2: Verstuur een bevestigingsmail met "BPV" in het onderwerp' },
          { id: 'sb-obpv3', label: 'BPV-stap 3: Plan het BPV-eindgesprek in de agenda met Teams-link' },
        ],
        config: {
          initialView: 'mail',
          signature: '',
          emails: [
            {
              id: 'm1',
              folder: 'inbox',
              from: 'f.elidrissi@rocva-stage.nl',
              returnPath: 'f.elidrissi@rocva-stage.nl',
              subject: 'Datumvoorstel BPV-eindgesprek — ' + company,
              body: 'Beste student,\n\n' + ((sectorCtx && sectorCtx.sandboxMailContext) || 'Kun je per e-mail bevestigen welk moment schikt voor jouw BPV-eindgesprek en een agenda-uitnodiging met Teams-link sturen?') + '\n\nMet vriendelijke groet,\nFatima El Idrissi\nPraktijkopleider',
              read: false,
              flagged: true,
            },
          ],
          events: [
            {
              id: 'ev1',
              title: 'Wekelijks teamoverleg',
              date: '2026-06-18',
              time: '09:00',
              room: 'Vergaderruimte 2',
              attendees: 'f.elidrissi@rocva-stage.nl',
              teamsLink: false,
              recurring: false,
              isExisting: true,
            },
          ],
          checks: {
            'sb-obpv1': { type: 'signatureConfigured' },
            'sb-obpv2': { type: 'sentMail', subjectIncludes: 'bpv' },
            'sb-obpv3': { type: 'eventScheduled', requireTeamsLink: true },
          },
        },
      };
    }

    if (key === 'onedrive') {
      return {
        id: 'sandbox-onedrive-bpv-m1',
        title: 'BPV-Stagedossier — OneDrive & SharePoint',
        engine: 'onedrive',
        briefing:
          'Richt je eigen BPV-stagedossier overzichtelijk en AVG-veilig in' + sectorNote + '. Maak een map met "Bewijs" aan, hernoem het conceptverslag netjes zonder "concept" en deel het veilig binnen de organisatie.',
        hint: 'Klik op + Nieuw voor een map "03_Bewijsstukken", selecteer het conceptbestand om met F2 te hernoemen en stel bij Delen "Alleen personen binnen organisatie" in.',
        checklist: [
          { id: 'sb-odbpv1', label: 'BPV-stap 1: Maak een map met "Bewijs" in de naam voor je BPV-bewijsstukken' },
          { id: 'sb-odbpv2', label: 'BPV-stap 2: Hernoem het stageverslag zodat "concept" verdwijnt' },
          { id: 'sb-odbpv3', label: 'BPV-stap 3: Deel het stageverslag veilig binnen de organisatie (geen "Iedereen")' },
        ],
        config: {
          initialArea: 'onedrive',
          folders: [
            { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
            { id: 'od-contract', name: '01_Stagecontract', area: 'onedrive', parentId: 'root' },
            { id: 'od-weken', name: '02_Weekverslagen', area: 'onedrive', parentId: 'root' },
            { id: 'sp-team', name: 'SharePoint — BPV-Portfolio Westpoort', area: 'sharepoint', parentId: null },
          ],
          files: [
            {
              id: 'f1',
              name: 'BPV_Stageverslag_concept.docx',
              folderId: 'root',
              deleted: false,
              containsPii: false,
              share: { scope: 'private', role: 'view', expiry: '' },
              version: '1.0',
              versions: ['1.0 (Eerste BPV-concept)'],
              metadata: { afdeling: 'BPV', status: 'Concept' },
            },
          ],
          checks: {
            'sb-odbpv1': { type: 'folderExists', nameIncludes: 'bewijs' },
            'sb-odbpv2': { type: 'fileRenamed', fileId: 'f1', excludes: 'concept' },
            'sb-odbpv3': { type: 'fileShared', fileId: 'f1', forbidAnyone: true, scope: 'org' },
          },
        },
      };
    }

    if (key === 'teams') {
      return {
        id: 'sandbox-teams-bpv-m1',
        title: 'BPV-Voortgangsupdate & Overleg — Microsoft Teams',
        engine: 'teams',
        briefing:
          'Stem je stagevoortgang af met je praktijkopleider en BPV-docent' + sectorNote + '. Plaats een update met @vermelding in het BPV-kanaal, bewerk het gedeelde voortgangsbestand op Bestanden en bereid het online voortgangsgesprek gedempt voor.',
        hint: 'Schrijf een update met @Praktijkopleider in #BPV-Voortgang, bewerk het bestand op tabblad Bestanden (Samen bewerken) en neem met gedempte microfoon deel aan de vergadering.',
        checklist: [
          { id: 'sb-tbpv1', label: 'BPV-stap 1: Plaats een voortgangsupdate met @vermelding in #BPV-Voortgang' },
          { id: 'sb-tbpv2', label: 'BPV-stap 2: Bewerk het gedeelde BPV-voortgangsdocument via Bestanden' },
          { id: 'sb-tbpv3', label: 'BPV-stap 3: Neem met gedempte microfoon deel aan het online BPV-gesprek' },
        ],
        config: {
          initialChannelId: 'bpv',
          initialSection: 'posts',
          channels: [
            { id: 'algemeen', name: 'Algemeen', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
            { id: 'bpv', name: 'BPV-Voortgang', isPrivate: true, tabs: ['Berichten', 'Bestanden'] },
          ],
          threads: [
            {
              id: 'th1',
              channelId: 'bpv',
              author: 'Fatima El Idrissi (Praktijkopleider)',
              type: 'announcement',
              text: 'Wekelijkse BPV-check (' + company + '): deel hier kort je afgeronde taken en eventuele vragen vóór ons voortgangsgesprek.',
              replies: [],
            },
          ],
          files: [
            { id: 'tf1', channelId: 'bpv', name: 'BPV_Voortgangsformulier_2026.docx', edited: false, pinnedAsTab: false },
          ],
          checks: {
            'sb-tbpv1': { type: 'postCreated', channelId: 'bpv', requireMention: true },
            'sb-tbpv2': { type: 'fileAction', fileId: 'tf1', edited: true },
            'sb-tbpv3': { type: 'meetingState', joined: true, micMuted: true },
          },
        },
      };
    }

    if (key === 'productivity') {
      return {
        id: 'sandbox-productivity-bpv-m1',
        title: 'BPV-Logboek, Feedback & Actiebord — OneNote, Forms & Planner',
        engine: 'productivity',
        briefing:
          'Combineer OneNote, Forms en Planner voor jouw eigen BPV-dossier' + sectorNote + '. Voeg een Taak-tag toe aan je OneNote-stagelogboek, controleer je feedbackformulier in Forms en verplaats een afgeronde BPV-mijlpaal op het Planner-bord.',
        hint: 'Zet op OneNote een Taak-tag op je logboekpagina, wissel naar Forms voor een extra feedbackvraag en schuif op Planner een BPV-taak naar Voltooid.',
        checklist: [
          { id: 'sb-prbpv1', label: 'BPV-stap 1: Markeer een actiepunt met een Taak-tag in je OneNote-stagelogboek' },
          { id: 'sb-prbpv2', label: 'BPV-stap 2: Zorg in Microsoft Forms voor minimaal 2 stage-feedbackvragen' },
          { id: 'sb-prbpv3', label: 'BPV-stap 3: Verplaats een BPV-taak op het Planner-bord naar Voltooid' },
        ],
        config: {
          initialTool: 'onenote',
          onenote: {
            sections: [
              {
                id: 'sec1',
                name: 'BPV Stagelogboek',
                pages: [
                  {
                    id: 'p1',
                    title: 'Stageweek 4 — ' + company,
                    content: 'Geleerd: zelfstandig voorbereiden van werkdocumenten.\nActie: feedback vragen aan praktijkopleider voor eindgesprek.',
                    tags: [],
                    meetingLinked: false,
                  },
                ],
              },
            ],
          },
          forms: {
            title: 'BPV Tussentijdse Feedback — ' + company,
            shareScope: 'org',
            anonymous: false,
            questions: [
              { id: 'q1', text: 'Welke beroepsvaardigheid laat de stagiair al sterk zien?', qType: 'text', required: true, validation: '', branchTo: '' },
            ],
          },
          planner: {
            buckets: [
              { id: 'todo', name: 'Nog doen' },
              { id: 'doing', name: 'In uitvoering' },
              { id: 'done', name: 'Voltooid' },
            ],
            cards: [
              {
                id: 'c1',
                title: 'BPV-urenoverzicht week 1–4 controleren',
                bucketId: 'doing',
                assignee: 'Student',
                dueDate: '2026-06-20',
                priority: 'medium',
                labels: ['Stage'],
                checklist: [{ id: 'ck1', text: 'Uren opgeteld', done: true }],
                overdue: false,
              },
              {
                id: 'c2',
                title: 'Stagegesprek inplannen met praktijkopleider',
                bucketId: 'todo',
                assignee: 'Student',
                dueDate: '2026-06-25',
                priority: 'important',
                labels: ['Overleg'],
                checklist: [],
                overdue: false,
              },
            ],
          },
          checks: {
            'sb-prbpv1': { type: 'onenoteTag' },
            'sb-prbpv2': { type: 'formsQuestions', minCount: 2 },
            'sb-prbpv3': { type: 'plannerCard', bucketId: 'done' },
          },
        },
      };
    }

    return {
      id: 'sandbox-security-ai-bpv-m1',
      title: 'BPV-AVG & Verantwoord AI-Gebruik — Veilig Werken & Copilot AI',
      engine: 'security-ai',
      briefing:
        'Controleer een stagefragment vóór je het opneemt in je BPV-verslag' + sectorNote + '. Anonimiseer alle directe persoonsgegevens volgens de AVG, verifieer de redactie en voorzie AI-hulp in het Copilot-tabblad van een transparant AI-label.',
      hint: 'Klik op tabblad AVG & Redactie op alle persoonsgegevens en kies "Redactie controleren". Schakel daarna via Werkbank ▾ naar Copilot AI en klik op "AI-label toevoegen".',
      checklist: [
        { id: 'sb-sabpv1', label: 'BPV-stap 1: Anonimiseer alle persoonsgegevens in het BPV-stagefragment (AVG)' },
        { id: 'sb-sabpv2', label: 'BPV-stap 2: Klik op "Redactie controleren" om het fragment AVG-veilig vrij te geven' },
        { id: 'sb-sabpv3', label: 'BPV-stap 3: Voeg op het Copilot-tabblad een transparant AI-label toe aan het concept' },
      ],
      config: {
        initialMode: 'avg',
        avg: {
          spans: [
            { id: 'sp1', text: 'BPV-praktijkvoorbeeld (' + company + '):', isPii: false, redacted: false },
            { id: 'sp2', text: 'Klant mevrouw De Vries (06-44556677)', isPii: true, redacted: false },
            { id: 'sp3', text: 'heeft een terugbelverzoek ingediend met', isPii: false, redacted: false },
            { id: 'sp4', text: 'BSN 987654321', isPii: true, redacted: false },
            { id: 'sp5', text: 'en e-mail m.devries@prive-adres.nl', isPii: true, redacted: false },
            { id: 'sp6', text: 'over de afhandeling van de afspraak.', isPii: false, redacted: false },
          ],
        },
        checks: {
          'sb-sabpv1': { type: 'avgAllRedacted' },
          'sb-sabpv2': { type: 'avgVerified' },
          'sb-sabpv3': { type: 'copilotLabeled' },
        },
      },
    };
  }

  function applySectorToSandboxMission(key, mission, sectorCtx, customFile) {
    if (!mission || !sectorCtx || customFile) {
      return;
    }
    const cfg = mission.config;
    if (!cfg || typeof cfg !== 'object') {
      return;
    }
    if (key === 'word' && sectorCtx.sandboxDocTitle) {
      cfg.docTitle = sectorCtx.sandboxDocTitle;
    } else if (key === 'powerpoint' && sectorCtx.sandboxDeckTitle && Array.isArray(cfg.slides) && cfg.slides[0]) {
      if (mission.id.indexOf('-bpv-') < 0) {
        cfg.slides[0].title = sectorCtx.sandboxDeckTitle;
      }
    }
  }

  function buildSandboxLesson(engineKey, contextDetail) {
    const key = normalizeSandboxEngine(engineKey);
    if (!key) {
      return null;
    }
    let appMeta = SANDBOX_APPS[0];
    for (let i = 0; i < SANDBOX_APPS.length; i += 1) {
      if (SANDBOX_APPS[i].engine === key) {
        appMeta = SANDBOX_APPS[i];
        break;
      }
    }
    const ctx = isPlainObject(contextDetail) ? contextDetail : {};
    const customFile = safeString(ctx.fileName || ctx.name || '').trim().slice(0, 80);
    const presetId = normalizeSandboxPreset(key, ctx.preset);
    const sectorCtx = resolveActiveSectorContext(key, null, ctx.sector);

    const lesopbouw = [
      {
        fase: 'Digibord-start & orientatie',
        minuten: 10,
        beschrijving: 'Open de Vrije Oefenwerkplaats op het digibord en verken het lint, het Windows 11-klembord en de werkplek.',
      },
      {
        fase: 'Live demonstratie door docent',
        minuten: 15,
        beschrijving: 'Demonstreer kernhandelingen en sneltoetsen live zonder foutaftrek of toetsdruk.',
      },
      {
        fase: 'Vrij oefenen & experimenteren',
        minuten: 35,
        beschrijving: 'Studenten proberen functies uit, kopieren teksten via het Windows-klembord en wisselen tussen apps.',
      },
      {
        fase: 'Koppeling naar beroepspraktijk (BPV)',
        minuten: 20,
        beschrijving: 'Bespreek hoe deze Microsoft 365-vaardigheid op stage en op kantoor volgens de werkpleknorm wordt ingezet.',
      },
      {
        fase: 'Terugblik & vervolgkeuze',
        minuten: 10,
        beschrijving: 'Vat de belangrijkste inzichten samen en kies indien gewenst een bijpassende 90-minuten praktijkles.',
      },
    ];

    let mission = null;
    let spiekbriefje = [];

    if (key === 'word') {
      spiekbriefje = [
        { titel: 'Kopstijlen gebruiken', tekst: 'Selecteer een titel of alinea en kies onder Start → Stijlen voor Kop 1 of Kop 2.' },
        { titel: 'Snel opmaken & kopieren', tekst: 'Gebruik Ctrl+B voor vet, Ctrl+F voor zoeken en Ctrl+C om tekst op het gedeelde Windows-klembord te zetten.' },
        { titel: 'Tabel & kop-/voettekst', tekst: 'Via tabblad Invoegen voeg je een overzichtstabel, afbeelding met alt-tekst of paginanummers in.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-word-blanco-m1',
          title: 'Schoon startblad — Microsoft Word',
          engine: 'word',
          briefing:
            'Je werkt op een schoon startblad in Microsoft Word (zonder beoordeling of foutaftrek). Stel een eigen zakelijk document op, plak tekst via het Windows-klembord (Alt+V) of demonstreer opmaak live op het digibord.',
          hint: 'Zet de eerste regel via Start → Stijlen op Kop 1, voeg een opsommingslijst toe via Start → Alinea en activeer paginanummers onder Invoegen.',
          checklist: [
            { id: 'sb-wb1', label: 'Suggestie 1: Geef de titel de stijl Kop 1 via Start → Stijlen' },
            { id: 'sb-wb2', label: 'Suggestie 2: Maak een opsommingslijst via Start → Alinea' },
            { id: 'sb-wb3', label: 'Suggestie 3: Zet paginanummers aan via Invoegen → Kop- en voettekst' },
          ],
          config: {
            docTitle: customFile || 'Nieuw_Werkdocument.docx',
            headerText: '',
            footerText: '',
            pageNumbers: false,
            blocks: [
              { id: 'b1', text: 'Titel van je werkdocument', style: 'normal' },
              { id: 'b2', text: 'Typ hier je eigen verslagtekst of plak gegevens vanuit het Windows-klembord.', style: 'normal' },
            ],
            checks: {
              'sb-wb1': { type: 'minHeadings', style: 'heading1', count: 1 },
              'sb-wb2': { type: 'minListItems', listType: 'bullet', count: 1 },
              'sb-wb3': { type: 'headerFooter', pageNumbers: true },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-word-m1',
          title: 'Vrij werkdocument — Microsoft Word',
          engine: 'word',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Microsoft Word (zonder beoordeling of foutaftrek). Bewerk het projectvoorstel van MBO College Westpoort vrij, probeer het lint uit of gebruik deze omgeving voor een live demonstratie op het digibord.',
          hint: 'Probeer eens onder Start → Stijlen een extra Kop 2 toe te passen, onder Invoegen een tabel te plaatsen of paginanummers in de voettekst aan te zetten.',
          checklist: [
            { id: 'sb-w1', label: 'Suggestie 1: Pas een extra tussenkop (Kop 2) toe via Start → Stijlen' },
            { id: 'sb-w2', label: 'Suggestie 2: Voeg via Invoegen → Tabel een overzichtstabel in' },
            { id: 'sb-w3', label: 'Suggestie 3: Zet paginanummers aan via Invoegen → Kop- en voettekst' },
          ],
          config: {
            docTitle: customFile || 'Projectvoorstel_Duurzame_Campus.docx',
            headerText: 'ROC van Amsterdam | MBO College Westpoort',
            footerText: 'Conceptvoorstel BPV-projectgroep',
            pageNumbers: false,
            blocks: [
              { id: 'b1', text: 'Projectvoorstel Duurzame Campus Westpoort', style: 'heading1' },
              { id: 'b2', text: '1. Aanleiding en doelstelling', style: 'heading2' },
              {
                id: 'b3',
                text: 'Studenten van MBO College Westpoort onderzoeken hoe afvalscheiding, energiebesparing en digitale werkafspraken op de afdeling verbeterd kunnen worden.',
                style: 'normal',
              },
              { id: 'b4', text: '2. Voorgestelde maatregelen op de werkplek', style: 'heading2' },
              { id: 'b5', text: 'Plaats centrale inzamelpunten bij de praktijklokalen en kantine.', style: 'normal', list: 'bullet' },
              { id: 'b6', text: 'Deel projectdocumenten via SharePoint in plaats van losse e-mailbijlagen.', style: 'normal', list: 'bullet' },
              { id: 'b7', text: '3. Begroting en kwaliteitsborging', style: 'normal' },
            ],
            comments: [
              {
                id: 'c1',
                author: 'Stagebegeleider Fatima',
                text: 'Tip voor demo: zet alinea 3 ("3. Begroting...") op Kop 2 en voeg een overzichtstabel of paginanummers toe.',
                resolved: false,
              },
            ],
            checks: {
              'sb-w1': { type: 'minHeadings', style: 'heading2', count: 3 },
              'sb-w2': { type: 'tableExists', minRows: 2, minCols: 2 },
              'sb-w3': { type: 'headerFooter', pageNumbers: true },
            },
          },
        };
      }
    } else if (key === 'excel') {
      spiekbriefje = [
        { titel: 'Formules starten met =', tekst: 'Typ altijd eerst = in de cel of formulebalk, bijvoorbeeld =SOM(D2:D4) of =GEMIDDELDE(D2:D4).' },
        { titel: 'Celvergrendeling met F4 ($)', tekst: 'Verwijs naar vaste tarieven (zoals btw in $F$2) met dollartekens zodat formules veilig doorgetrokken kunnen worden.' },
        { titel: 'Getalnotatie & Grafieken', tekst: 'Zet bedragen via Start → Getalnotatie op Valuta (€) en visualiseer cijfers via Invoegen → Grafieken.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-excel-blanco-m1',
          title: 'Schoon startblad — Microsoft Excel',
          engine: 'excel',
          briefing:
            'Je werkt op een schoon rekenblad in Microsoft Excel (zonder foutaftrek). Bouw je eigen tabel of urenstaat op, oefen met =SOM en =GEMIDDELDE of plak getallen vanuit het Windows-klembord (Alt+V).',
          hint: 'Selecteer cel B5, bereken de som met =SOM(B2:B4), zet cel B5 op Valuta (€) en maak het bereik op als tabel onder tabblad Start.',
          checklist: [
            { id: 'sb-xb1', label: 'Suggestie 1: Bereken in cel B5 een totaal met =SOM(B2:B4)' },
            { id: 'sb-xb2', label: 'Suggestie 2: Zet cel B5 op getalnotatie Valuta (€) via Start' },
            { id: 'sb-xb3', label: 'Suggestie 3: Maak het overzicht op als tabel via Start → Opmaken als tabel' },
          ],
          config: {
            sheetName: customFile ? customFile.replace(/\.[^.]+$/, '') : 'Nieuw_Rekenblad',
            rows: 10,
            cols: 6,
            selectedCell: 'B5',
            cells: {
              A1: { raw: 'Omschrijving', header: true },
              B1: { raw: 'Bedrag', header: true },
              A2: { raw: 'Post 1' },
              B2: { raw: '120' },
              A3: { raw: 'Post 2' },
              B3: { raw: '80' },
              A4: { raw: 'Post 3' },
              B4: { raw: '50' },
              A5: { raw: 'Totaal', header: true },
              B5: { raw: '' },
            },
            checks: {
              'sb-xb1': { type: 'cellFormula', cell: 'B5', requiredFunctions: ['SUM'] },
              'sb-xb2': { type: 'cellFormat', cell: 'B5', format: 'currency' },
              'sb-xb3': { type: 'tableFormatted' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-excel-m1',
          title: 'Vrije werkmap — Microsoft Excel',
          engine: 'excel',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Microsoft Excel (zonder foutaftrek). Experimenteer vrij met formules, getalnotaties, sorteren/filteren en grafieken op de projectbegroting van MBO College Westpoort.',
          hint: 'Klik op cel D5 en typ =SOM(D2:D4) in de formulebalk, kies onder Start voor Valuta en voeg via Invoegen een kolomgrafiek toe.',
          checklist: [
            { id: 'sb-x1', label: 'Suggestie 1: Bereken in cel D5 het totaal met =SOM(D2:D4)' },
            { id: 'sb-x2', label: 'Suggestie 2: Zet cel D5 op getalnotatie Valuta (€) via tabblad Start' },
            { id: 'sb-x3', label: 'Suggestie 3: Voeg via Invoegen → Grafieken een grafiek toe' },
          ],
          config: {
            sheetName: customFile ? customFile.replace(/\.[^.]+$/, '') : 'Projectbegroting_Westpoort',
            rows: 10,
            cols: 6,
            selectedCell: 'D5',
            cells: {
              A1: { raw: 'Onderdeel', header: true },
              B1: { raw: 'Aantal', header: true },
              C1: { raw: 'Stukprijs', header: true },
              D1: { raw: 'Subtotaal excl. btw', header: true },
              F1: { raw: 'Btw-tarief', header: true },
              F2: { raw: '0.21', format: 'percent' },
              A2: { raw: 'Recyclingstations' },
              B2: { raw: '4' },
              C2: { raw: '185', format: 'currency' },
              D2: { raw: '=B2*C2', format: 'currency' },
              A3: { raw: 'Informatiemateriaal' },
              B3: { raw: '25' },
              C3: { raw: '12.5', format: 'currency' },
              D3: { raw: '=B3*C3', format: 'currency' },
              A4: { raw: 'Sensoren praktijklokaal' },
              B4: { raw: '6' },
              C4: { raw: '65', format: 'currency' },
              D4: { raw: '=B4*C4', format: 'currency' },
              A5: { raw: 'Totaal excl. btw', header: true },
              D5: { raw: '' },
            },
            checks: {
              'sb-x1': { type: 'cellFormula', cell: 'D5', requiredFunctions: ['SUM'], expectedValue: 1442.5 },
              'sb-x2': { type: 'cellFormat', cell: 'D5', format: 'currency' },
              'sb-x3': { type: 'chart' },
            },
          },
        };
      }
    } else if (key === 'powerpoint') {
      spiekbriefje = [
        { titel: 'Nieuwe dia & indeling', tekst: 'Gebruik Ctrl+M of Start → Nieuwe dia en kies een passende dia-indeling.' },
        { titel: 'Diamodel & huisstijl', tekst: 'Pas terugkerende thema-kleuren, voettekst en dianummers centraal aan onder het Diamodel.' },
        { titel: 'Toegankelijkheid & notities', tekst: 'Houd dia-teksten kort, zet je verhaal in de sprekersnotities en geef afbeeldingen een alt-tekst.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-powerpoint-blanco-m1',
          title: 'Schoon startblad — Microsoft PowerPoint',
          engine: 'powerpoint',
          briefing:
            'Je start met een lege titeldia in Microsoft PowerPoint (zonder foutaftrek). Bouw vanaf nul een eigen pitch of stagepresentatie op met nieuwe dia’s, visuele elementen en overgangen.',
          hint: 'Druk op Ctrl+M (of Start → Nieuwe dia), voeg via Invoegen → + Afbeelding een visual toe en stel onder Overgangen een dia-overgang in.',
          checklist: [
            { id: 'sb-pb1', label: 'Suggestie 1: Voeg een tweede dia toe via Start → Nieuwe dia' },
            { id: 'sb-pb2', label: 'Suggestie 2: Plaats een afbeelding op een dia via Invoegen → + Afbeelding' },
            { id: 'sb-pb3', label: 'Suggestie 3: Stel via tabblad Overgangen een dia-overgang in' },
          ],
          config: {
            deckTitle: customFile || 'Nieuwe_Presentatie.pptx',
            slides: [
              {
                id: 's1',
                title: 'Nieuwe presentatie',
                subtitle: 'MBO College Westpoort · ROC van Amsterdam',
                layout: 'title',
                section: 'Introductie',
                notes: '',
                objects: [],
              },
            ],
            checks: {
              'sb-pb1': { type: 'minSlides', count: 2 },
              'sb-pb2': { type: 'objectTypeExists', objectType: 'image' },
              'sb-pb3': { type: 'transitionApplied' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-powerpoint-m1',
          title: 'Vrije presentatie — Microsoft PowerPoint',
          engine: 'powerpoint',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Microsoft PowerPoint (zonder foutaftrek). Stel vrij dia’s samen, oefen met het Diamodel, voeg visuele objecten met alt-tekst toe en test overgangen.',
          hint: 'Voeg via Start → Nieuwe dia een vierde dia toe, selecteer de afbeelding op dia 3 om alt-tekst in te vullen en kies een overgang onder tabblad Overgangen.',
          checklist: [
            { id: 'sb-p1', label: 'Suggestie 1: Voeg een extra dia toe (minimaal 4 dia’s in het deck)' },
            { id: 'sb-p2', label: 'Suggestie 2: Geef de afbeelding op dia 3 een beschrijvende alt-tekst' },
            { id: 'sb-p3', label: 'Suggestie 3: Stel via tabblad Overgangen een dia-overgang in' },
          ],
          config: {
            deckTitle: customFile || 'Pitch_Duurzame_Campus.pptx',
            slides: [
              {
                id: 's1',
                title: 'Duurzame Campus Westpoort',
                subtitle: 'Projectpitch MBO Studententeam · ROC van Amsterdam',
                layout: 'title',
                section: 'Introductie',
                notes: 'Welkom heten en aanleiding van het campusproject kort toelichten.',
                objects: [],
              },
              {
                id: 's2',
                title: 'Kerncijfers & Besparing',
                subtitle: '',
                layout: 'content',
                section: 'Analyse',
                notes: 'Licht de drie belangrijkste besparingspunten toe met praktijkvoorbeelden.',
                objects: [
                  {
                    id: 'o1',
                    type: 'text',
                    label: 'Kernpunten',
                    content: '• 35% minder restafval in praktijklokalen\n• Centrale documentdeling via SharePoint\n• Lagere energiekosten buiten lesuren',
                    altText: '',
                  },
                ],
              },
              {
                id: 's3',
                title: 'Planning & Vervolgstappen',
                subtitle: '',
                layout: 'two-column',
                section: 'Uitvoering',
                notes: 'Vraag goedkeuring voor de pilotstart volgende maand.',
                objects: [
                  {
                    id: 'o2',
                    type: 'image',
                    label: 'Campusplattegrond',
                    content: 'Plattegrond inzamelpunten bouwdeel B',
                    altText: '',
                  },
                ],
              },
            ],
            checks: {
              'sb-p1': { type: 'minSlides', count: 4 },
              'sb-p2': { type: 'objectAltText', objectType: 'image' },
              'sb-p3': { type: 'transitionApplied' },
            },
          },
        };
      }
    } else if (key === 'outlook') {
      spiekbriefje = [
        { titel: 'Zakelijk e-mailen & BCC', tekst: 'Gebruik een heldere onderwerpregel, zakelijke aanhef en zet grote externe groepen in BCC i.v.m. AVG.' },
        { titel: 'Phishing controleren', tekst: 'Controleer altijd het echte afzenderadres (headers) en meld verdachte berichten via Phishing melden.' },
        { titel: 'Agenda & regels', tekst: 'Schakel links tussen E-mail, Agenda, Personen en Regels om je werkweek overzichtelijk te plannen.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-outlook-blanco-m1',
          title: 'Schoon startblad — Microsoft Outlook',
          engine: 'outlook',
          briefing:
            'Je start direct in het opstelvenster van Microsoft Outlook (zonder foutaftrek). Oefen vrij met een professionele e-mailhandtekening, CC/BCC, bijlagen en het plannen van afspraken in de Agenda.',
          hint: 'Vul een zakelijke handtekening in, verstuur een e-mail naar je stagebegeleider en open links de Agenda (Ctrl+2) om een overleg in te plannen.',
          checklist: [
            { id: 'sb-ob1', label: 'Suggestie 1: Stel een zakelijke e-mailhandtekening in' },
            { id: 'sb-ob2', label: 'Suggestie 2: Stel een zakelijke e-mail op en verzend deze' },
            { id: 'sb-ob3', label: 'Suggestie 3: Plan een nieuwe afspraak in via de Outlook-agenda' },
          ],
          config: {
            initialView: 'compose',
            signature: '',
            emails: [
              {
                id: 'm1',
                folder: 'inbox',
                from: 'slb@rocva.nl',
                returnPath: 'slb@rocva.nl',
                subject: 'Welkom in je Outlook-oefenomgeving',
                body: 'Gebruik deze rustige mailbox om zelf zakelijke berichten, handtekeningen, mappen en agenda-afspraken te oefenen.',
                read: true,
                flagged: false,
              },
            ],
            events: [
              {
                id: 'ev1',
                title: 'SLB-weekstart',
                date: '2026-06-15',
                time: '09:00',
                room: 'Lokaal A1.08',
                attendees: 'slb@rocva.nl',
                teamsLink: false,
                recurring: false,
              },
            ],
            checks: {
              'sb-ob1': { type: 'signatureConfigured', minLength: 10 },
              'sb-ob2': { type: 'sentMail' },
              'sb-ob3': { type: 'eventScheduled' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-outlook-m1',
          title: 'Vrije werkplek — Microsoft Outlook',
          engine: 'outlook',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Microsoft Outlook (zonder foutaftrek). Beheer Postvak IN, stel zakelijke e-mails op met CC/BCC en bijlagen, inspecteer een verdachte phishingmail en plan afspraken in de agenda.',
          hint: 'Klik op + Nieuwe e-mail om een bericht te versturen, selecteer de verdachte mail van m365-account-verify-alert.net om phishing te rapporteren of open links de Agenda.',
          checklist: [
            { id: 'sb-o1', label: 'Suggestie 1: Stel een zakelijke e-mail op en verzend deze' },
            { id: 'sb-o2', label: 'Suggestie 2: Herken en rapporteer het verdachte phishingbericht' },
            { id: 'sb-o3', label: 'Suggestie 3: Plan een afspraak in via de Outlook-agenda' },
          ],
          config: {
            initialView: 'mail',
            signature: 'Met vriendelijke groet,\nProjectteam MBO College Westpoort\nROC van Amsterdam',
            emails: [
              {
                id: 'm1',
                folder: 'inbox',
                from: 'f.elidrissi@rocva-stage.nl',
                returnPath: 'f.elidrissi@rocva-stage.nl',
                subject: 'Uitnodiging voortgangsgesprek BPV-project',
                body: 'Beste student,\n\nKun je vandaag een korte bevestiging sturen en voor volgende week een overleg van 30 minuten inplannen in de agenda?\n\nHartelijke groet,\nFatima El Idrissi\nStagebegeleider',
                read: false,
                flagged: false,
              },
              {
                id: 'm2',
                folder: 'inbox',
                from: 'servicedesk@m365-account-verify-alert.net',
                returnPath: 'bounce@m365-account-verify-alert.net',
                subject: 'URGENT: Uw schoolmailbox wordt over 2 uur geblokkeerd',
                body: 'Klik direct op de onderstaande verificatielink en vul uw wachtwoord in om blokkering te voorkomen.',
                phishingLink: 'http://m365-account-verify-alert.net/login',
                isPhishing: true,
                read: false,
                flagged: false,
              },
              {
                id: 'm3',
                folder: 'inbox',
                from: 'j.devries@westpoort-logistiek.nl',
                returnPath: 'j.devries@westpoort-logistiek.nl',
                subject: 'Levering informatiemateriaal praktijklokalen',
                body: 'Goedemiddag,\n\nLaat gerust weten op welke dag de materialen bij de receptie geleverd mogen worden.\n\nGroet,\nJeroen de Vries',
                read: true,
                flagged: false,
              },
            ],
            events: [
              {
                id: 'ev1',
                title: 'Kick-off Projectgroep',
                date: '2026-06-15',
                time: '09:00',
                room: 'Lokaal B2.04',
                attendees: 'f.elidrissi@rocva-stage.nl',
                teamsLink: true,
                recurring: false,
              },
            ],
            checks: {
              'sb-o1': { type: 'sentMail' },
              'sb-o2': { type: 'phishingReported', emailId: 'm2' },
              'sb-o3': { type: 'eventScheduled' },
            },
          },
        };
      }
    } else if (key === 'onedrive') {
      spiekbriefje = [
        { titel: 'Mappen & naamgeving (F2)', tekst: 'Maak overzichtelijke mappen via + Nieuw en hernoem bestanden direct met F2 zonder losse "def_def2"-namen.' },
        { titel: 'Veilig delen in de cloud', tekst: 'Kies bij Delen bij voorkeur voor collega’s binnen de organisatie en Alleen weergeven als bewerken niet nodig is.' },
        { titel: 'Cross-app werken op het bureaublad', tekst: 'Wissel via de Windows 11-taakbalk of open bestanden om direct door te werken in Word, Excel of PowerPoint.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-onedrive-blanco-m1',
          title: 'Schoon startblad — OneDrive & SharePoint',
          engine: 'onedrive',
          briefing:
            'Je werkt in een schone OneDrive-werkmap (zonder foutaftrek). Richt vanaf de basis een overzichtelijke mappenstructuur in voor je opleiding of stage (BPV) en oefen met naamgeving en deelrechten.',
          hint: 'Maak met + Nieuw (of Ctrl+Shift+N) een map met "Stage", hernoem het conceptbestand met F2 en deel het veilig binnen de organisatie.',
          checklist: [
            { id: 'sb-odb1', label: 'Suggestie 1: Maak via + Nieuw een map met "Stage" in de naam' },
            { id: 'sb-odb2', label: 'Suggestie 2: Hernoem het bestand met F2 zodat "concept" verdwijnt' },
            { id: 'sb-odb3', label: 'Suggestie 3: Deel het bestand veilig met organisatie-rechten' },
          ],
          config: {
            initialArea: 'onedrive',
            folders: [
              { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
              { id: 'sp-team', name: 'SharePoint — Teamdocumenten', area: 'sharepoint', parentId: null },
            ],
            files: [
              {
                id: 'f1',
                name: 'Werkbestand_concept.docx',
                folderId: 'root',
                deleted: false,
                containsPii: false,
                share: { scope: 'private', role: 'view', expiry: '' },
                version: '1.0',
                versions: ['1.0 (Nieuw werkbestand)'],
                metadata: { afdeling: 'Westpoort', status: 'Concept' },
              },
            ],
            checks: {
              'sb-odb1': { type: 'folderExists', nameIncludes: 'stage' },
              'sb-odb2': { type: 'fileRenamed', fileId: 'f1', excludes: 'concept' },
              'sb-odb3': { type: 'fileShared', fileId: 'f1', forbidAnyone: true, scope: 'org' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-onedrive-m1',
          title: 'Vrije Verkenner — OneDrive & SharePoint',
          engine: 'onedrive',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Windows 11 Verkenner, OneDrive en SharePoint (zonder foutaftrek). Oefen vrij met mappen aanmaken, hernoemen, veilig delen, versiegeschiedenis en herstel uit de Prullenbak.',
          hint: 'Maak via + Nieuw een extra map aan, selecteer een bestand om de deelrechten in te stellen of kijk in de Prullenbak om een verwijderd verslag terug te zetten.',
          checklist: [
            { id: 'sb-od1', label: 'Suggestie 1: Maak via + Nieuw een map met "Archief" in de naam' },
            { id: 'sb-od2', label: 'Suggestie 2: Deel een bestand veilig met organisatie-rechten (geen "Iedereen")' },
            { id: 'sb-od3', label: 'Suggestie 3: Herstel het verwijderde bestand vanuit het tabblad Prullenbak' },
          ],
          config: {
            initialArea: 'onedrive',
            folders: [
              { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
              { id: 'od-stage', name: '01_Stage_BPV', area: 'onedrive', parentId: 'root' },
              { id: 'sp-team', name: 'SharePoint — Project Duurzame Campus', area: 'sharepoint', parentId: null },
            ],
            files: [
              {
                id: 'f1',
                name: 'Projectvoorstel_Duurzame_Campus.docx',
                folderId: 'root',
                deleted: false,
                containsPii: false,
                share: { scope: 'private', role: 'view', expiry: '' },
                version: '2.0',
                versions: ['1.0 (Eerste concept)', '2.0 (Maatregelen aangevuld)'],
                metadata: { afdeling: 'Westpoort', status: 'Concept' },
              },
              {
                id: 'f2',
                name: 'Projectbegroting_Westpoort.xlsx',
                folderId: 'root',
                deleted: false,
                containsPii: false,
                share: { scope: 'private', role: 'view', expiry: '' },
                version: '1.0',
                versions: ['1.0 (Startbegroting)'],
                metadata: { afdeling: 'Financien', status: 'Concept' },
              },
              {
                id: 'f3',
                name: 'Pitch_Duurzame_Campus.pptx',
                folderId: 'sp-team',
                deleted: false,
                containsPii: false,
                share: { scope: 'org', role: 'edit', expiry: '' },
                version: '1.0',
                versions: ['1.0 (Teamversie)'],
                metadata: { afdeling: 'Projectgroep', status: 'Gedeeld' },
              },
              {
                id: 'f4',
                name: 'Stageverslag_concept_herstel.docx',
                folderId: 'od-stage',
                deleted: true,
                containsPii: false,
                share: { scope: 'private', role: 'view', expiry: '' },
                version: '1.0',
                versions: ['1.0 (Per ongeluk verwijderd)'],
                metadata: { afdeling: 'BPV', status: 'Archief' },
              },
            ],
            checks: {
              'sb-od1': { type: 'folderExists', nameIncludes: 'archief' },
              'sb-od2': { type: 'fileShared', fileId: 'f1', forbidAnyone: true, scope: 'org' },
              'sb-od3': { type: 'fileRestored', fileId: 'f4' },
            },
          },
        };
      }
    } else if (key === 'teams') {
      spiekbriefje = [
        { titel: 'Reageren in threads (@)', tekst: 'Klik op Beantwoorden onder een bestaand gesprek in plaats van losse berichten en gebruik een @vermelding.' },
        { titel: 'Kanalen & gedeelde bestanden', tekst: 'Maak per deelproject een kanaal aan en werk samen in tabblad Bestanden.' },
        { titel: 'Professioneel online vergaderen', tekst: 'Demp je microfoon bij binnenkomst, gebruik Hand opsteken en vraag altijd toestemming voor opname.' },
      ];
      if (presetId === 'blanco') {
        mission = {
          id: 'sandbox-teams-blanco-m1',
          title: 'Schoon startblad — Microsoft Teams',
          engine: 'teams',
          briefing:
            'Je start in een nieuw projectteam in Microsoft Teams (zonder foutaftrek). Richt zelf kanalen in, plaats een welkomstbericht en test de online vergaderomgeving.',
          hint: 'Voeg links een kanaal met "Planning" toe, plaats een nieuw bericht in het kanaal en open tabblad Vergadering om deel te nemen.',
          checklist: [
            { id: 'sb-tb1', label: 'Suggestie 1: Maak een nieuw kanaal aan met "Planning" in de naam' },
            { id: 'sb-tb2', label: 'Suggestie 2: Plaats een nieuw bericht in een projectkanaal' },
            { id: 'sb-tb3', label: 'Suggestie 3: Neem deel aan de online vergadering via tabblad Vergadering' },
          ],
          config: {
            teamName: 'Nieuwe Projectgroep — ROCvA',
            channels: [
              { id: 'ch-gen', name: 'Algemeen', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
            ],
            threads: [
              {
                id: 'th1',
                channelId: 'ch-gen',
                author: 'Projectbegeleider',
                type: 'post',
                text: 'Welkom in dit nieuwe team! Richt gerust extra kanalen in en start een eerste gesprek.',
                replies: [],
              },
            ],
            files: [
              { id: 'tf1', channelId: 'ch-gen', name: 'Startnotitie_Team.docx', edited: false, pinnedAsTab: false },
            ],
            checks: {
              'sb-tb1': { type: 'channelCreated', nameIncludes: 'planning' },
              'sb-tb2': { type: 'postCreated', minLength: 10 },
              'sb-tb3': { type: 'meetingState', joined: true },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-teams-m1',
          title: 'Vrije teamwerkplek — Microsoft Teams',
          engine: 'teams',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats van Microsoft Teams (zonder foutaftrek). Oefen vrij met kanalen, berichten en @vermeldingen, samenwerken in gedeelde bestanden en de online vergaderomgeving.',
          hint: 'Reageer met een @vermelding op het bericht in Algemeen, open en bewerk een gedeeld bestand onder Bestanden of neem deel aan de Teams-vergadering.',
          checklist: [
            { id: 'sb-t1', label: 'Suggestie 1: Reageer in het kanaalgesprek met een @vermelding' },
            { id: 'sb-t2', label: 'Suggestie 2: Open en bewerk een gedeeld bestand onder tabblad Bestanden' },
            { id: 'sb-t3', label: 'Suggestie 3: Neem deel aan de online vergadering via tabblad Vergadering' },
          ],
          config: {
            teamName: 'Projectteam Duurzame Campus — ROCvA',
            channels: [
              { id: 'ch-gen', name: 'Algemeen', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
              { id: 'ch-comm', name: 'Communicatie & Pitch', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
            ],
            threads: [
              {
                id: 'th1',
                channelId: 'ch-gen',
                author: 'Fatima El Idrissi (Stagebegeleider)',
                type: 'announcement',
                headline: 'Welkom in onze projectomgeving',
                text: 'Welkom allemaal! Deel hier jullie voortgang voor de Duurzame Campus en tag collega’s met @ als je input nodig hebt.',
                replies: [],
              },
            ],
            files: [
              { id: 'tf1', channelId: 'ch-gen', name: 'Projectvoorstel_Duurzame_Campus.docx', edited: false, pinnedAsTab: false },
              { id: 'tf2', channelId: 'ch-comm', name: 'Pitch_Duurzame_Campus.pptx', edited: false, pinnedAsTab: false },
            ],
            checks: {
              'sb-t1': { type: 'threadReply', threadId: 'th1', requireMention: true },
              'sb-t2': { type: 'fileAction', fileId: 'tf1', edited: true },
              'sb-t3': { type: 'meetingState', joined: true },
            },
          },
        };
      }
    } else if (key === 'productivity') {
      spiekbriefje = [
        { titel: 'OneNote-notities & tags', tekst: 'Structureer aantekeningen in secties en pagina’s en markeer actiepunten met een Taak- of Belangrijk-tag.' },
        { titel: 'Microsoft Forms', tekst: 'Maak enquêtes met verplichte vragen, controleer de Voorbeeldweergave en deel veilig binnen de organisatie.' },
        { titel: 'Microsoft Planner', tekst: 'Verdeel teamtaken over buckets, wijs een eigenaar toe en houd einddatums bij op het kanbanbord.' },
      ];
      if (presetId === 'forms') {
        mission = {
          id: 'sandbox-productivity-forms-m1',
          title: 'Forms · Enquête — Microsoft Forms',
          engine: 'productivity',
          briefing:
            'Je start direct in Microsoft Forms (zonder foutaftrek). Bouw een stage- of klantevaluatie met verplichte vragen, stel organisatie-deelrechten in en test je formulier live via Voorbeeld.',
          hint: 'Voeg een tweede vraag toe en zet Verplicht aan, kies onder Delen voor alleen mensen in mijn organisatie en verzend een testantwoord via Voorbeeld.',
          checklist: [
            { id: 'sb-prf1', label: 'Suggestie 1: Voeg een extra vraag toe en zet minimaal één vraag op Verplicht' },
            { id: 'sb-prf2', label: 'Suggestie 2: Stel bij Delen in dat alleen collega’s binnen de organisatie kunnen reageren' },
            { id: 'sb-prf3', label: 'Suggestie 3: Test en verzend het formulier via de knop Voorbeeld' },
          ],
          config: {
            initialTool: 'forms',
            forms: {
              title: 'Evaluatie BPV-werkplek MBO College Westpoort',
              sections: 1,
              questions: [
                { id: 'q1', text: 'Hoe duidelijk was het inwerkprogramma op je stage?', qType: 'rating', required: false, validation: '', branchTo: '' },
              ],
              shareScope: 'anyone',
              previewSubmitted: false,
            },
            checks: {
              'sb-prf1': { type: 'formsQuestions', minCount: 2, requireAnyRequired: true },
              'sb-prf2': { type: 'formsShare', scope: 'org' },
              'sb-prf3': { type: 'formsShare', previewSubmitted: true },
            },
          },
        };
      } else if (presetId === 'planner') {
        mission = {
          id: 'sandbox-productivity-planner-m1',
          title: 'Planner · Takenbord — Microsoft Planner',
          engine: 'productivity',
          briefing:
            'Je start direct op het kanbanbord van Microsoft Planner (zonder foutaftrek). Organiseer projecttaken over kolommen (buckets), wijs teamleden en deadlines toe en houd subtaken bij.',
          hint: 'Voeg een nieuwe taakkaart toe, open de eerste kaart om een eigenaar en einddatum in te vullen en maak een nieuwe bucket met "Review" aan.',
          checklist: [
            { id: 'sb-prp1', label: 'Suggestie 1: Voeg een nieuwe taakkaart toe op het Planner-bord' },
            { id: 'sb-prp2', label: 'Suggestie 2: Wijs op de eerste taakkaart een eigenaar en einddatum toe' },
            { id: 'sb-prp3', label: 'Suggestie 3: Maak een extra kolom (bucket) met "Review" in de naam' },
          ],
          config: {
            initialTool: 'planner',
            planner: {
              buckets: [
                { id: 'todo', name: 'Te doen' },
                { id: 'doing', name: 'Bezig' },
                { id: 'done', name: 'Afgerond' },
              ],
              cards: [
                {
                  id: 'k1',
                  bucketId: 'todo',
                  title: 'Projectplanning afstemmen met praktijkopleider',
                  assignee: '',
                  dueDate: '',
                  overdue: false,
                  checklist: [
                    { id: 'ck1', text: 'Taken verdelen', done: false },
                    { id: 'ck2', text: 'Einddatum vastleggen', done: false },
                  ],
                },
              ],
            },
            checks: {
              'sb-prp1': { type: 'plannerCard', minCards: 2 },
              'sb-prp2': { type: 'plannerCard', cardId: 'k1', requireAssignee: true, requireDueDate: true },
              'sb-prp3': { type: 'plannerBucket', nameIncludes: 'review' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-productivity-m1',
          title: 'OneNote · Stagenotities — OneNote, Forms & Planner',
          engine: 'productivity',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats voor OneNote, Microsoft Forms en Microsoft Planner (zonder foutaftrek). Schakel bovenaan of via de sjabloonknoppen vrij tussen alle drie de productiviteitsapps om notities, formulieren en taakborden te oefenen.',
          hint: 'Voeg in OneNote een actie-tag (bijv. Taak of Belangrijk) toe aan de pagina, zet in Forms minimaal één vraag op Verplicht en voeg in Planner een nieuwe taakkaart toe.',
          checklist: [
            { id: 'sb-pr1', label: 'Suggestie 1: Voeg in OneNote een tag toe aan een notitiepagina' },
            { id: 'sb-pr2', label: 'Suggestie 2: Zet in Microsoft Forms minimaal één vraag op Verplicht' },
            { id: 'sb-pr3', label: 'Suggestie 3: Voeg in Microsoft Planner een nieuwe taakkaart toe' },
          ],
          config: {
            initialTool: 'onenote',
            onenote: {
              notebookName: 'BPV & Projectnotitieblok Westpoort',
            },
            checks: {
              'sb-pr1': { type: 'onenoteTag' },
              'sb-pr2': { type: 'formsQuestions', minCount: 1, requireAnyRequired: true },
              'sb-pr3': { type: 'plannerCard', minCards: 2 },
            },
          },
        };
      }
    } else {
      // security-ai
      spiekbriefje = [
        { titel: 'Wachtwoordzin & MFA', tekst: 'Kies onder Werkbank ▾ voor Wachtwoord & MFA, maak een wachtwoordzin van minimaal 12 tekens en weiger onverwachte push-meldingen.' },
        { titel: 'AVG & Redactie', tekst: 'Open via Werkbank ▾ de werkbank AVG & Redactie en lak BSN, telefoonnummers en privémail zwart voor je deelt.' },
        { titel: 'Phishing & Copilot AI', tekst: 'Wissel via Werkbank ▾ naar Phishing & Fraude of Copilot AI & Licenties en controleer AI-uitvoer altijd op hallucinaties.' },
      ];
      if (presetId === 'avg') {
        mission = {
          id: 'sandbox-security-ai-avg-m1',
          title: 'AVG & Redactie — Veilig Werken & Copilot AI',
          engine: 'security-ai',
          briefing:
            'Je start direct in de werkbank AVG & Redactie (zonder foutaftrek). Oefen met het anonimiseren van persoonsgegevens in een klantrapportage en wissel via Werkbank ▾ vrij naar Wachtwoord & MFA, Phishing & Fraude of Copilot AI & Licenties.',
          hint: 'Klik in het document op de 3 persoonsgegevens om ze zwart te lakken, klik op Redactie controleren en test de datalek-melding bij de Functionaris Gegevensbescherming (FG).',
          checklist: [
            { id: 'sb-saa1', label: 'Suggestie 1: Lak alle persoonsgegevens (BSN, telefoon en privémail) zwart' },
            { id: 'sb-saa2', label: 'Suggestie 2: Voer "Redactie controleren" uit om het document vrij te geven' },
            { id: 'sb-saa3', label: 'Suggestie 3: Meld het incident via de datalek-procedure bij de FG' },
          ],
          config: {
            initialMode: 'avg',
            checks: {
              'sb-saa1': { type: 'avgAllRedacted' },
              'sb-saa2': { type: 'avgVerified' },
              'sb-saa3': { type: 'datalekGemeld' },
            },
          },
        };
      } else if (presetId === 'phishing') {
        mission = {
          id: 'sandbox-security-ai-phishing-m1',
          title: 'Phishing-analyse — Veilig Werken & Copilot AI',
          engine: 'security-ai',
          briefing:
            'Je start direct in de werkbank Phishing & Fraude (zonder foutaftrek). Onderzoek afzenderheaders en verdachte links, markeer rode vlaggen en schakel via Werkbank ▾ vrij tussen alle beveiligingsonderdelen.',
          hint: 'Markeer de 3 rode phishingkenmerken in het bericht, klik op "Blokkeren & melden bij ICT-beveiliging" en schakel eventueel via Werkbank ▾ naar Wachtwoord & MFA.',
          checklist: [
            { id: 'sb-sap1', label: 'Suggestie 1: Markeer alle 3 de rode phishingkenmerken in het bericht' },
            { id: 'sb-sap2', label: 'Suggestie 2: Kies "Blokkeren & melden bij ICT-beveiliging"' },
            { id: 'sb-sap3', label: 'Suggestie 3: Schakel via Werkbank ▾ naar "Wachtwoord & MFA" en zet MFA aan' },
          ],
          config: {
            initialMode: 'phishing',
            checks: {
              'sb-sap1': { type: 'phishingFlagsFound' },
              'sb-sap2': { type: 'phishingFlagsFound', requiredAction: 'report_ict' },
              'sb-sap3': { type: 'mfaEnabled' },
            },
          },
        };
      } else if (presetId === 'copilot') {
        mission = {
          id: 'sandbox-security-ai-copilot-m1',
          title: 'Copilot AI — Veilig Werken & Copilot AI',
          engine: 'security-ai',
          briefing:
            'Je start direct in de werkbank Copilot AI & Licenties (zonder foutaftrek). Stel AVG-veilige zakelijke prompts samen met Doel, Context, Bron en Verwachting, controleer AI-beweringen op hallucinaties en wissel vrij via Werkbank ▾.',
          hint: 'Vul een zakelijk doel zonder persoonsgegevens in en klik op Prompt uitvoeren, markeer de 2 onjuiste AI-beweringen en voeg een AI-herkomstlabel toe.',
          checklist: [
            { id: 'sb-sac1', label: 'Suggestie 1: Bouw een veilige zakelijke Copilot-prompt op en voer deze uit' },
            { id: 'sb-sac2', label: 'Suggestie 2: Markeer de onjuiste AI-beweringen (hallucinaties) bij de factcheck' },
            { id: 'sb-sac3', label: 'Suggestie 3: Voeg een transparant AI-herkomstlabel toe' },
          ],
          config: {
            initialMode: 'copilot',
            checks: {
              'sb-sac1': { type: 'copilotPromptBuilt' },
              'sb-sac2': { type: 'copilotHallucinationsFlagged' },
              'sb-sac3': { type: 'copilotLabeled' },
            },
          },
        };
      } else {
        mission = {
          id: 'sandbox-security-ai-m1',
          title: 'Vrij oefenlab — Veilig Werken, AVG & Copilot AI',
          engine: 'security-ai',
          briefing:
            'Je werkt in de Vrije Oefenwerkplaats voor Veilig Werken, AVG en Microsoft 365 Copilot (zonder foutaftrek). Wissel via het menu Werkbank ▾ vrij tussen Wachtwoord & MFA, AVG & Redactie, Phishing & Fraude en Copilot AI & Licenties.',
          hint: 'Test een sterke wachtwoordzin en schakel MFA in, weiger het verdachte push-verzoek of kies onder Werkbank ▾ voor "Copilot AI & Licenties" om een veilige prompt op te bouwen.',
          checklist: [
            { id: 'sb-sa1', label: 'Suggestie 1: Stel onder Wachtwoord & MFA tweestapsverificatie (MFA) in' },
            { id: 'sb-sa2', label: 'Suggestie 2: Weiger en meld het onbekende MFA-pushverzoek' },
            { id: 'sb-sa3', label: 'Suggestie 3: Open via Werkbank ▾ "Copilot AI & Licenties" en bouw een veilige AI-prompt' },
          ],
          config: {
            initialMode: 'mfa',
            pushFatigue: true,
            checks: {
              'sb-sa1': { type: 'mfaEnabled' },
              'sb-sa2': { type: 'pushFatigueBlocked' },
              'sb-sa3': { type: 'copilotPromptBuilt' },
            },
          },
        };
      }
    }

    if (presetId === 'bpv') {
      mission = buildSandboxBpvMission(key, customFile, sectorCtx);
    } else {
      applySectorToSandboxMission(key, mission, sectorCtx, customFile);
    }

    const sandboxBpvCard = presetId === 'bpv' ? getSandboxBpvCard(key, ctx.sector, null) : null;
    const baseBpvReflectie = [
      'Welke functie uit ' + appMeta.label + ' gebruik je het vaakst op school of tijdens je stage (BPV)?',
      'Hoe helpt het gedeelde Windows-klembord je om sneller en foutloos tussen twee apps te werken?',
    ];
    if (sectorCtx && sectorCtx.bpvQuestion) {
      baseBpvReflectie.push(sectorCtx.bpvQuestion);
    }

    return {
      id: 'sandbox-' + key,
      isSandbox: true,
      sandboxPreset: presetId,
      sandboxPresets: getSandboxPresetsForEngine(key),
      sandboxBpvCard,
      isExam: false,
      level: 2,
      week: 1,
      onderdeel: appMeta.slug,
      onderdeelLabel: appMeta.label,
      primaryEngine: key,
      engines: [key],
      accentColor: appMeta.accentColor,
      durationMinutes: REQUIRED_LESSON_MINUTES,
      title: (presetId === 'bpv' ? 'BPV-Stageproduct — ' : 'Vrije Oefenwerkplaats — ') + appMeta.label,
      subtitle:
        presetId === 'bpv' && sandboxBpvCard
          ? sandboxBpvCard.deliverable
          : (sectorCtx ? sectorCtx.shortLabel + ' (' + sectorCtx.company + ') — ' + appMeta.subtitle : appMeta.subtitle),
      mosRefs: appMeta.mosRefs.slice(),
      digCompRefs: appMeta.digCompRefs.slice(),
      leerdoelen: [
        'Vrij verkennen en demonstreren van ' + appMeta.label + ' zonder foutaftrek of toetsdruk.',
        'Gegevens kopieren en plakken tussen apps via het gedeelde Windows 11-klembord.',
        'Direct wisselen tussen alle 8 Microsoft 365-apps via de Windows 11-taakbalk en het Startmenu.',
      ],
      lesopbouw,
      spiekbriefje,
      docenttips:
        'Gebruik deze Vrije Oefenwerkplaats op het digibord om functies live voor te doen en laat studenten via de Windows 11-taakbalk tussen Word, Excel, PowerPoint, Outlook, OneDrive, Teams, OneNote/Forms/Planner en Copilot AI schakelen.',
      bpvReflectie: baseBpvReflectie,
      missions: [mission],
    };
  }

  // ---------------------------------------------------------------------------
  // Debrief Visual Comparison: Jouw resultaat <-> Werkpleknorm
  // ---------------------------------------------------------------------------
  const WORKPLACE_NORMS_BY_ENGINE = Object.freeze({
    word: Object.freeze({
      appLabel: 'Microsoft Word',
      headline: 'Zakelijke documentkwaliteit & toegankelijkheid',
      criteria: Object.freeze([
        'Consistente Kopstijlen (Kop 1 en Kop 2) voor structuur, inhoudsopgave en schermlezers.',
        'Afbeeldingen en tabellen voorzien van alt-tekst, bijschrift en verzorgde uitlijning.',
        'Kop- en voettekst met paginanummers en eindcontrole voor export naar PDF.',
      ]),
    }),
    excel: Object.freeze({
      appLabel: 'Microsoft Excel',
      headline: 'Betrouwbare berekeningen & datakwaliteit',
      criteria: Object.freeze([
        'Dynamische celverwijzingen en functies (SOM, GEMIDDELDE, ALS, X.ZOEKEN) i.p.v. handmatig overtypen.',
        'Vaste tarieven en percentages vergrendeld met $-tekens ($A$1) bij doorvoeren van formules.',
        'Consistente getalnotatie (Valuta/Percentage) en duidelijke kolom- en grafiektitels.',
      ]),
    }),
    powerpoint: Object.freeze({
      appLabel: 'Microsoft PowerPoint',
      headline: 'Professionele bedrijfspresentatie & huisstijl',
      criteria: Object.freeze([
        'Vaste dia-indelingen en huisstijlborging via het Diamodel i.p.v. losse opmaak per dia.',
        'Kernachtige steekwoorden op de dia met spreektekst in de sprekersnotities.',
        'Rustige overgangen en alternatieve tekst (alt-tekst) bij visuele objecten.',
      ]),
    }),
    outlook: Object.freeze({
      appLabel: 'Microsoft Outlook',
      headline: 'Zakelijke correspondentie, AVG & agendabeheer',
      criteria: Object.freeze([
        'Heldere onderwerpregel, zakelijke aanhef en volledige professionele e-mailhandtekening.',
        'AVG-veilig gebruik van BCC bij externe groepsmail en zorgvuldige bijlagecontrole.',
        'Afzenderheaders en links verifieren en phishing direct rapporteren zonder te klikken.',
      ]),
    }),
    onedrive: Object.freeze({
      appLabel: 'OneDrive & SharePoint',
      headline: 'Gestructureerd cloudbeheer & veilig delen',
      criteria: Object.freeze([
        'Logische mappenstructuur en eenduidige bestandsnamen met versie of datum (geen "def_def2").',
        'Veilig delen volgens least-privilege (organisatielink of kijkrechten i.p.v. "Iedereen").',
        'Versiegeschiedenis en SharePoint-metadata gebruiken in plaats van losse e-mailkopieen.',
      ]),
    }),
    teams: Object.freeze({
      appLabel: 'Microsoft Teams',
      headline: 'Effectieve teamsamenwerking & online vergaderen',
      criteria: Object.freeze([
        'Berichten in het juiste kanaal plaatsen met gerichte @vermelding en duidelijke context.',
        'Samenwerken in een gedeeld kanaalbestand in plaats van dubbele lokale kopieen.',
        'Professionele vergaderetiquette: microfoon dempen, lobbybeheer en toestemming voor opname.',
      ]),
    }),
    productivity: Object.freeze({
      appLabel: 'OneNote, Forms & Planner',
      headline: 'Digitaal organiseren, uitvragen & taakopvolging',
      criteria: Object.freeze([
        'Overzichtelijke OneNote-secties met actie-tags voor overleg- en stagenotities.',
        'Microsoft Forms met verplichte kernvragen, logische opbouw en passende deelrechten.',
        'Planner-taken met duidelijke eigenaar, realistische einddatum en actuele status.',
      ]),
    }),
    'security-ai': Object.freeze({
      appLabel: 'Veilig Werken, AVG & Copilot AI',
      headline: 'Informatieveiligheid, privacy & verantwoorde AI',
      criteria: Object.freeze([
        'Sterke wachtwoordzin (>= 12 tekens) met MFA en weigeren van onbekende push-verzoeken.',
        'AVG-dataminimalisatie: geen BSN, wachtwoorden of klant-PII delen of in AI-prompts plakken.',
        'Kritische factcheck en broncontrole op Copilot AI-output voor zakelijk gebruik.',
      ]),
    }),
    integrated: Object.freeze({
      appLabel: 'Geintegreerde Microsoft 365-werkplek',
      headline: 'Samenhangend werken tussen Microsoft 365-apps',
      criteria: Object.freeze([
        'Bestanden centraal beheren in OneDrive/SharePoint en foutloos verwerken in Word, Excel of PowerPoint.',
        'Zakelijk en AVG-veilig communiceren via Outlook en Microsoft Teams met passende deelrechten.',
        'Zelfstandige eindcontrole op opmaak, formules en informatieveiligheid (werkpleknorm >= 80%).',
      ]),
    }),
  });

  function resolveNormEngineKey(state, lessonMeta) {
    const st = isPlainObject(state) ? state : {};
    const meta = isPlainObject(lessonMeta) ? lessonMeta : {};
    const distinctEngines = [];
    const seen = new Set();

    if (Array.isArray(st.missions)) {
      for (let i = 0; i < st.missions.length; i += 1) {
        const ek = normalizeSandboxEngine(safeString(st.missions[i] && st.missions[i].engine));
        if (ek && !seen.has(ek)) {
          seen.add(ek);
          distinctEngines.push(ek);
        }
      }
    }
    if (distinctEngines.length === 0 && Array.isArray(meta.engines)) {
      for (let j = 0; j < meta.engines.length; j += 1) {
        const mk = normalizeSandboxEngine(safeString(meta.engines[j]));
        if (mk && !seen.has(mk)) {
          seen.add(mk);
          distinctEngines.push(mk);
        }
      }
    }
    if (distinctEngines.length > 1) {
      return 'integrated';
    }
    if (distinctEngines.length === 1) {
      return distinctEngines[0];
    }
    const primary = normalizeSandboxEngine(safeString(meta.primaryEngine));
    if (primary) {
      return primary;
    }
    const slug = safeString(meta.onderdeel).trim().toLowerCase();
    if (VALID_SANDBOX_ENGINES.has(slug)) {
      return slug;
    }
    if (slug === 'onedrive-sharepoint') return 'onedrive';
    if (slug === 'onenote-forms-planner') return 'productivity';
    if (slug === 'veilig-ai') return 'security-ai';
    if (slug === 'basis' || slug === 'capstone') return 'integrated';
    return 'word';
  }

  function buildWorkplaceNormComparison(state, lessonMeta) {
    const st = isPlainObject(state) ? state : {};
    const meta = isPlainObject(lessonMeta) ? lessonMeta : {};
    const metrics = calculateScore(st);
    const modeInfo = getCertificateModeInfo(st);
    const normKey = resolveNormEngineKey(st, meta);
    const normSpec = WORKPLACE_NORMS_BY_ENGINE[normKey] || WORKPLACE_NORMS_BY_ENGINE.integrated;

    const masteredItems = [];
    const missions = Array.isArray(st.missions) ? st.missions : [];
    for (let i = 0; i < missions.length; i += 1) {
      const m = missions[i];
      if (!m) continue;
      if (m.completed) {
        const cleanTitle = safeString(m.title).trim();
        if (cleanTitle && masteredItems.length < 4) {
          masteredItems.push(cleanTitle + (m.errors === 0 ? ' (foutloos)' : ' (voltooid)'));
        }
      } else if (Array.isArray(m.checklistOrder) && m.checklist) {
        for (let c = 0; c < m.checklistOrder.length; c += 1) {
          const cid = m.checklistOrder[c];
          if (m.checklist[cid] === true && masteredItems.length < 4) {
            const lbl = safeString((m.checklistLabels && m.checklistLabels[cid]) || cid).trim();
            if (lbl) masteredItems.push(lbl);
          }
        }
      }
    }
    if (masteredItems.length === 0 && Array.isArray(meta.leerdoelen)) {
      for (let d = 0; d < meta.leerdoelen.length && masteredItems.length < 3; d += 1) {
        const goal = safeString(meta.leerdoelen[d]).trim();
        if (goal) masteredItems.push(goal);
      }
    }
    if (masteredItems.length === 0) {
      masteredItems.push('Praktijkopdrachten in de Microsoft 365-simulator doorlopen.');
    }

    const standards = [];
    const seenStd = new Set();
    if (Array.isArray(meta.mosRefs)) {
      for (let mr = 0; mr < meta.mosRefs.length; mr += 1) {
        const code = safeString(meta.mosRefs[mr]).trim();
        if (code && !seenStd.has(code)) {
          seenStd.add(code);
          standards.push(code);
        }
      }
    }
    if (Array.isArray(meta.digCompRefs)) {
      for (let dr = 0; dr < meta.digCompRefs.length; dr += 1) {
        const rawCode = safeString(meta.digCompRefs[dr]).trim();
        if (rawCode && !FORBIDDEN_DIGCOMP_RE.test(rawCode)) {
          const formatted = rawCode.toLowerCase().startsWith('mbo') ? rawCode : 'MBO Raad ' + rawCode;
          if (!seenStd.has(formatted)) {
            seenStd.add(formatted);
            standards.push(formatted);
          }
        }
      }
    }
    if (standards.length === 0) {
      standards.push('Microsoft 365 Werkplekstandaard', 'MBO Raad DigComp 3.1');
    }

    const meetsNorm = Boolean(metrics.allMissionsCompleted && metrics.score >= PASS_THRESHOLD);
    const accuracyLabel =
      metrics.totalErrors === 0
        ? metrics.score + '% (0 fouten)'
        : metrics.score + '% (' + metrics.totalErrors + (metrics.totalErrors === 1 ? ' aandachtspunt)' : ' aandachtspunten)');

    return {
      engine: normKey,
      appLabel: normSpec.appLabel,
      meetsNorm,
      verdictLabel: meetsNorm
        ? 'Voldoet aan werkpleknorm (≥ ' + PASS_THRESHOLD + '%)'
        : 'Nog onder werkpleknorm (< ' + PASS_THRESHOLD + '%)',
      student: {
        stepsCompleted: metrics.completedUnits,
        stepsTotal: metrics.totalUnits,
        stepsLabel: metrics.completedUnits + '/' + metrics.totalUnits,
        missionsCompleted: metrics.completedMissions,
        missionsTotal: metrics.totalMissions,
        score: metrics.score,
        errors: metrics.totalErrors,
        accuracyLabel,
        independenceLabel: modeInfo.label,
        modeVariant: modeInfo.variant,
        masteredItems,
      },
      workplace: {
        headline: normSpec.headline,
        passThreshold: PASS_THRESHOLD,
        thresholdLabel: 'BPV-kwaliteitsnorm ≥ ' + PASS_THRESHOLD + '%',
        criteria: normSpec.criteria.slice(),
        standards,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Round 9 Pure Helpers: Voorlezen, Spotlight (102 rules), 3-Step Tour,
  // Verified Shortcuts (?), Mid-Lesson Drafts, Safe Reset & Portal Next-Week
  // ---------------------------------------------------------------------------

  function getSpeakerIconHtml(size) {
    const s = Math.max(12, Math.min(32, Math.round(safeFiniteNumber(size, 16))));
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
      '</svg>'
    );
  }

  function normalizeSpeechText(text) {
    const raw = safeString(text);
    if (!raw) {
      return '';
    }
    return raw
      .replace(/\s*→\s*/g, ', daarna ')
      .replace(/\s*·\s*/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function ensureSentencePunctuation(segment) {
    const clean = safeString(segment).trim();
    if (!clean) {
      return '';
    }
    return /[.!?]$/.test(clean) ? clean : clean + '.';
  }

  function isSpeechSupported(win) {
    const targetWin = win === undefined ? (typeof window !== 'undefined' ? window : null) : win;
    if (!targetWin) {
      return false;
    }
    try {
      return Boolean(
        targetWin.speechSynthesis &&
        typeof targetWin.speechSynthesis.speak === 'function' &&
        typeof targetWin.speechSynthesis.cancel === 'function' &&
        typeof targetWin.SpeechSynthesisUtterance === 'function'
      );
    } catch (_err) {
      return false;
    }
  }

  function buildSpeechText(missionState, lessonMeta, activeIndex, practiceMode, section) {
    const sec = section === 'checklist' || section === 'feedback' ? section : 'briefing';

    if (sec === 'feedback') {
      let rawFeedback = '';
      if (typeof missionState === 'string') {
        rawFeedback = missionState;
      } else if (isPlainObject(missionState)) {
        rawFeedback = safeString(missionState.feedbackText || missionState.message || missionState.text);
      } else if (typeof lessonMeta === 'string') {
        rawFeedback = lessonMeta;
      }
      return normalizeSpeechText(rawFeedback);
    }

    const norm = normalizeMissionForProgress(missionState);

    if (sec === 'checklist') {
      if (!norm || !Array.isArray(norm.checklistOrder) || norm.checklistOrder.length === 0) {
        return '';
      }
      const items = [];
      for (let i = 0; i < norm.checklistOrder.length; i += 1) {
        const chkId = norm.checklistOrder[i];
        const done = Boolean(norm.checklist && norm.checklist[chkId] === true);
        const label = safeString((norm.checklistLabels && norm.checklistLabels[chkId]) || chkId).trim();
        if (label) {
          items.push(ensureSentencePunctuation((done ? 'Voltooid: ' : 'Nog te doen: ') + label));
        }
      }
      return normalizeSpeechText(items.join(' '));
    }

    const parsed = parseWerkopdracht(norm || missionState, lessonMeta, activeIndex);
    const parts = [];
    const title = safeString(
      (norm && norm.title) || (isPlainObject(missionState) && missionState.title) || ''
    ).trim();
    if (title) {
      parts.push(ensureSentencePunctuation(title));
    }
    if (parsed.situatie) {
      parts.push(ensureSentencePunctuation(parsed.situatie));
    }
    if (parsed.doel) {
      parts.push(ensureSentencePunctuation(parsed.doel));
    }
    if (practiceMode !== 'independent' && norm) {
      const prog = getChecklistProgress(norm);
      if (prog.nextId !== null && prog.total > 0) {
        parts.push(
          ensureSentencePunctuation(
            'Actieve stap ' + (prog.nextIndex + 1) + ' van ' + prog.total + ': ' + prog.nextLabel
          )
        );
      }
    }
    return normalizeSpeechText(parts.join(' '));
  }

  function createSpeechHelper(win) {
    const targetWin = win === undefined ? (typeof window !== 'undefined' ? window : null) : win;
    let activeScope = '';
    let speechSeq = 0;
    let listeners = [];

    function supported() {
      return isSpeechSupported(targetWin);
    }

    function notifyChange() {
      for (let i = 0; i < listeners.length; i += 1) {
        try {
          listeners[i](activeScope);
        } catch (_err) {}
      }
    }

    function stop() {
      speechSeq += 1;
      const wasActive = activeScope !== '';
      activeScope = '';
      if (supported()) {
        try {
          targetWin.speechSynthesis.cancel();
        } catch (_err) {}
      }
      if (wasActive) {
        notifyChange();
      }
    }

    function selectDutchVoice() {
      if (!supported() || typeof targetWin.speechSynthesis.getVoices !== 'function') {
        return null;
      }
      try {
        const voices = targetWin.speechSynthesis.getVoices();
        if (!Array.isArray(voices) || voices.length === 0) {
          return null;
        }
        let nlFallback = null;
        for (let i = 0; i < voices.length; i += 1) {
          const v = voices[i];
          const lang = v && typeof v.lang === 'string' ? v.lang.trim().toLowerCase() : '';
          if (lang === 'nl-nl' || lang === 'nl_nl') {
            return v;
          }
          if (!nlFallback && (lang === 'nl' || lang.startsWith('nl-') || lang.startsWith('nl_'))) {
            nlFallback = v;
          }
        }
        return nlFallback;
      } catch (_err) {
        return null;
      }
    }

    function speak(text, options) {
      const opts = isPlainObject(options) ? options : {};
      const scope = safeString(opts.scope || 'briefing');
      const clean = normalizeSpeechText(text);
      if (!supported() || !clean) {
        stop();
        return false;
      }
      if (activeScope === scope) {
        stop();
        return false;
      }
      try {
        targetWin.speechSynthesis.cancel();
        const UtteranceCtor = targetWin.SpeechSynthesisUtterance;
        const utter = new UtteranceCtor(clean);
        utter.lang = 'nl-NL';
        utter.rate = opts.dyslexia === true ? 0.9 : 0.96;
        const voice = selectDutchVoice();
        if (voice) {
          utter.voice = voice;
        }
        speechSeq += 1;
        const seq = speechSeq;
        activeScope = scope;
        notifyChange();
        utter.onend = function () {
          if (seq === speechSeq && activeScope === scope) {
            activeScope = '';
            notifyChange();
          }
        };
        utter.onerror = function () {
          if (seq === speechSeq && activeScope === scope) {
            activeScope = '';
            notifyChange();
          }
        };
        targetWin.speechSynthesis.speak(utter);
        return true;
      } catch (_err) {
        speechSeq += 1;
        activeScope = '';
        notifyChange();
        return false;
      }
    }

    function getActiveScope() {
      return activeScope;
    }

    function isSpeaking(scope) {
      return scope ? activeScope === scope : activeScope !== '';
    }

    function onStateChange(fn) {
      if (typeof fn === 'function') {
        listeners.push(fn);
      }
    }

    function destroy() {
      stop();
      listeners = [];
    }

    return {
      isSupported: supported,
      speak,
      stop,
      cancel: stop,
      getActiveScope,
      isSpeaking,
      onStateChange,
      destroy,
    };
  }

  function cssAttrEscape(value) {
    return safeString(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  }

  const ONEDRIVE_SELECT_PRECONDITION_MSG =
    'Selecteer eerst het bestand, daarna licht de juiste knop op in de opdrachtbalk.';
  const ONEDRIVE_TAB_PRECONDITION_MSG =
    'Ga eerst terug naar het tabblad SharePoint of Mijn bestanden.';
  const ONEDRIVE_TAB_FALLBACK_SELECTOR =
    '.wex-tab[data-odtab="sharepoint"]:not([aria-selected="true"]), .wex-tab[data-odtab="onedrive"]:not([aria-selected="true"])';

  function makeOnedrivePrecondition(rule) {
    return rule && rule.fileId
      ? '[data-odselect="' + cssAttrEscape(rule.fileId) + '"], [data-odselect]'
      : '[data-odselect]';
  }

  const SPOTLIGHT_MAP = Object.freeze({
    word: Object.freeze({
      blockStyle: function (rule) {
        const val = rule && rule.style ? cssAttrEscape(rule.style) : '';
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: val
            ? ['[data-wact="style"][data-val="' + val + '"]', '[data-wdrop="styles"]']
            : ['[data-wdrop="styles"]', '[data-wact="style"]'],
          preconditionSelector: '',
          label: 'Start → Stijlen',
        };
      },
      blockProp: function (rule) {
        const prop = rule && rule.prop ? String(rule.prop) : '';
        const val = rule && rule.value !== undefined ? cssAttrEscape(rule.value) : '';
        let controls = ['[data-wact="toggle"][data-prop="bold"]', '[data-wdrop="styles"]'];
        if (prop === 'list') {
          controls = val
            ? ['[data-wact="list"][data-val="' + val + '"]', '[data-wact="list"]']
            : ['[data-wact="list"]'];
        } else if (prop === 'align') {
          controls = val
            ? ['[data-wact="align"][data-val="' + val + '"]', '[data-wact="align"]']
            : ['[data-wact="align"]'];
        } else if (prop === 'bold' || prop === 'italic' || prop === 'underline') {
          controls = ['[data-wact="toggle"][data-prop="' + cssAttrEscape(prop) + '"]'];
        }
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Start → Opmaak & Alinea',
        };
      },
      minHeadings: function (rule) {
        const val = cssAttrEscape((rule && rule.style) || 'heading1');
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: ['[data-wact="style"][data-val="' + val + '"]', '[data-wdrop="styles"]'],
          preconditionSelector: '',
          label: 'Start → Kopstijlen',
        };
      },
      minListItems: function (rule) {
        const val = cssAttrEscape((rule && rule.listType) || 'bullet');
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: ['[data-wact="list"][data-val="' + val + '"]', '[data-wact="list"]'],
          preconditionSelector: '',
          label: 'Start → Opsomming / Nummering',
        };
      },
      formatPainterUsed: function () {
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: ['[data-wact="painter"]'],
          preconditionSelector: '',
          label: 'Start → Opmaak kopiëren',
        };
      },
      findReplace: function () {
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: ['[data-winput="find"]', '[data-wact="toggle-findbar"]'],
          preconditionSelector: '',
          label: 'Start → Zoeken en vervangen',
        };
      },
      blockTextExcludes: function () {
        return {
          tabSelector: '[data-wtab="start"]',
          controlSelectors: ['[data-winput="find"]', '[data-wact="toggle-findbar"]', '[data-wedit]'],
          preconditionSelector: '',
          label: 'Start → Zoeken en vervangen',
        };
      },
      blockTextIncludes: function (rule) {
        const bid = rule && rule.blockId ? cssAttrEscape(rule.blockId) : '';
        return {
          tabSelector: '',
          controlSelectors: bid ? ['[data-wedit="' + bid + '"]', '[data-wedit]'] : ['[data-wedit]'],
          preconditionSelector: '',
          label: 'Documenttekst bewerken',
        };
      },
      tableExists: function (rule) {
        return {
          tabSelector: '[data-wtab="invoegen"]',
          controlSelectors: rule && rule.cellIncludes
            ? ['[data-table-cell]', '[data-wdrop="table"]']
            : ['[data-wdrop="table"]', '[data-table-cell]'],
          preconditionSelector: '',
          label: 'Invoegen → Tabel',
        };
      },
      imageAltText: function (rule) {
        let controls = ['[data-img-alt]', '[data-wact="insert-image"]'];
        if (rule && rule.captionIncludes) {
          controls = ['[data-img-cap]', '[data-img-alt]', '[data-wact="insert-image"]'];
        } else if (rule && rule.wrap) {
          controls = ['[data-img-wrap]', '[data-img-alt]', '[data-wact="insert-image"]'];
        }
        return {
          tabSelector: '[data-wtab="invoegen"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Invoegen → Afbeelding & alt-tekst',
        };
      },
      headerFooter: function (rule) {
        let controls = ['[data-winput="header"]', '[data-winput="footer"]'];
        if (rule && rule.pageNumbers) {
          controls = ['[data-wact="toggle-pagenum"]'];
        } else if (rule && rule.footerIncludes) {
          controls = ['[data-winput="footer"]'];
        }
        return {
          tabSelector: '[data-wtab="invoegen"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Invoegen → Kop- en voettekst',
        };
      },
      layout: function (rule) {
        if (rule && rule.styleSet) {
          return {
            tabSelector: '[data-wtab="ontwerpen"]',
            controlSelectors: ['[data-wdrop="styleset"]'],
            preconditionSelector: '',
            label: 'Ontwerpen → Stijlset',
          };
        }
        if (rule && rule.hasPageBreak) {
          return {
            tabSelector: '[data-wtab="invoegen"]',
            controlSelectors: ['[data-wdrop="ins-breaks"]', '[data-wdrop="breaks"]'],
            preconditionSelector: '',
            label: 'Invoegen → Pagina-einde',
          };
        }
        let controls = ['[data-wdrop="margins"]', '[data-wdrop="orientation"]', '[data-wdrop="columns"]', '[data-wdrop="breaks"]'];
        if (rule && rule.orientation) {
          controls = ['[data-wdrop="orientation"]'];
        } else if (rule && rule.columns) {
          controls = ['[data-wdrop="columns"]'];
        } else if (rule && rule.hasSectionBreak) {
          controls = ['[data-wdrop="breaks"]'];
        } else if (rule && rule.margins) {
          controls = ['[data-wdrop="margins"]'];
        }
        return {
          tabSelector: '[data-wtab="indeling"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Indeling → Pagina-instelling',
        };
      },
      references: function (rule) {
        let controls = ['[data-wdrop="toc"]', '[data-winput="footnote"]', '[data-winput="citation"]', '[data-wdrop="bib"]'];
        if (rule && rule.hasToc) {
          controls = ['[data-wdrop="toc"]'];
        } else if (rule && rule.minFootnotes) {
          controls = ['[data-winput="footnote"]'];
        } else if (rule && rule.minCitations) {
          controls = ['[data-winput="citation"]'];
        } else if (rule && rule.hasBibliography) {
          controls = ['[data-wdrop="bib"]'];
        }
        return {
          tabSelector: '[data-wtab="verwijzingen"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Verwijzingen',
        };
      },
      mailMerge: function (rule) {
        return {
          tabSelector: '[data-wtab="verzendlijsten"]',
          controlSelectors: rule && rule.merged
            ? ['[data-wact="run-merge"]', '[data-wdrop="merge-fields"]']
            : ['[data-wdrop="merge-fields"]', '[data-wact="run-merge"]'],
          preconditionSelector: '',
          label: 'Verzendlijsten → Afdruk samenvoegen',
        };
      },
      review: function (rule) {
        let controls = ['[data-wact="toggle-track"]', '[data-winput="comment"]'];
        if (rule && rule.minResolvedComments) {
          controls = ['[data-comment-resolve]', '[data-winput="comment"]'];
        } else if (rule && (rule.allRevisionsHandled || rule.revisionStatuses)) {
          controls = ['[data-rev-act="accepted"]', '[data-wact="rev-accept-next"]'];
        } else if (rule && rule.minComments) {
          controls = ['[data-winput="comment"]'];
        } else if (rule && rule.trackChangesEnabled) {
          controls = ['[data-wact="toggle-track"]'];
        }
        return {
          tabSelector: '[data-wtab="controleren"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Controleren → Opmerkingen & Wijzigingen',
        };
      },
      inspector: function () {
        return {
          tabSelector: '[data-wdrop="top-file"]',
          controlSelectors: ['[data-inspect-fix]', '[data-wdrop="top-file"]'],
          preconditionSelector: '',
          label: 'Bestand → Documentcontrole',
        };
      },
      formsProtection: function (rule) {
        if (rule && rule.minFormFields) {
          return {
            tabSelector: '[data-wtab="invoegen"]',
            controlSelectors: ['[data-wact="add-formfield"]'],
            preconditionSelector: '',
            label: 'Invoegen → Formulierveld',
          };
        }
        if (rule && rule.restrictEditing) {
          return {
            tabSelector: '[data-wtab="controleren"]',
            controlSelectors: ['[data-wact="restrict-editing"]'],
            preconditionSelector: '',
            label: 'Controleren → Bewerken beperken',
          };
        }
        let controls = ['[data-wdrop="top-file"]'];
        if (rule && rule.exportedPdf) {
          controls = ['[data-wact="export-pdf"]', '[data-wdrop="top-file"]'];
        } else if (rule && rule.savedAsTemplate) {
          controls = ['[data-wact="save-dotx"]', '[data-wdrop="top-file"]'];
        } else if (rule && rule.fileNameIncludes) {
          controls = ['[data-winput="backstage-filename"]', '[data-wdrop="top-file"]'];
        }
        return {
          tabSelector: '[data-wdrop="top-file"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Bestand → Opslaan & Exporteren',
        };
      },
    }),

    excel: Object.freeze({
      cellFormula: function (rule) {
        const ref = rule && rule.cell ? cssAttrEscape(rule.cell) : '';
        return {
          tabSelector: '',
          controlSelectors: ref
            ? ['[data-cell-ref="' + ref + '"]:not(.is-selected)', '[data-xinput="formula"]', '[data-cell-ref="' + ref + '"]']
            : ['[data-xinput="formula"]'],
          preconditionSelector: '',
          label: 'Werkbladcel & Formulebalk',
        };
      },
      cellValue: function (rule) {
        const ref = rule && rule.cell ? cssAttrEscape(rule.cell) : '';
        return {
          tabSelector: '',
          controlSelectors: ref
            ? ['[data-cell-ref="' + ref + '"]:not(.is-selected)', '[data-xinput="formula"]', '[data-cell-ref="' + ref + '"]']
            : ['[data-xinput="formula"]'],
          preconditionSelector: '',
          label: 'Werkbladcel & Formulebalk',
        };
      },
      cellNoError: function (rule) {
        const ref = rule && rule.cell ? cssAttrEscape(rule.cell) : '';
        return {
          tabSelector: '',
          controlSelectors: ref
            ? ['[data-cell-ref="' + ref + '"]:not(.is-selected)', '[data-xinput="formula"]', '[data-cell-ref="' + ref + '"]']
            : ['[data-xinput="formula"]'],
          preconditionSelector: '',
          label: 'Fout in cel herstellen',
        };
      },
      cellFormat: function (rule) {
        const fmt = rule && rule.format ? cssAttrEscape(rule.format) : '';
        return {
          tabSelector: '[data-xtab="start"]',
          controlSelectors: fmt
            ? ['[data-xact="format"][data-val="' + fmt + '"]', '[data-xdrop="numfmt"]']
            : ['[data-xdrop="numfmt"]'],
          preconditionSelector: '',
          label: 'Start → Getalnotatie',
        };
      },
      tableFormatted: function () {
        return {
          tabSelector: '[data-xtab="start"]',
          controlSelectors: ['[data-xdrop="fmttbl"]', '[data-xact="format-table"]'],
          preconditionSelector: '',
          label: 'Start → Opmaken als tabel',
        };
      },
      conditionalFormat: function () {
        return {
          tabSelector: '[data-xtab="start"]',
          controlSelectors: ['[data-xdrop="condfmt"]'],
          preconditionSelector: '',
          label: 'Start → Voorwaardelijke opmaak',
        };
      },
      chart: function (rule) {
        let controls = ['[data-xdrop="charts"]'];
        if (rule && rule.altTextMinLength) {
          controls = ['[data-xinput="chart-alt"]', '[data-xdrop="charts"]'];
        } else if (rule && rule.titleIncludes) {
          controls = ['[data-xinput="chart-title"]', '[data-xdrop="charts"]'];
        } else if (rule && rule.chartType) {
          controls = ['[data-xact="chart"][data-val="' + cssAttrEscape(rule.chartType) + '"]', '[data-xdrop="charts"]'];
        }
        return {
          tabSelector: '[data-xtab="invoegen"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Invoegen → Grafieken',
        };
      },
      pivot: function (rule) {
        return {
          tabSelector: '[data-xtab="invoegen"]',
          controlSelectors: rule && rule.slicerValue
            ? ['[data-xact="pivot-slicer"]', '[data-xdrop="pivot"]']
            : ['[data-xinput="pivot-agg"]', '[data-xdrop="pivot"]'],
          preconditionSelector: '',
          label: 'Invoegen → Draaitabel',
        };
      },
      sorted: function () {
        return {
          tabSelector: '[data-xtab="gegevens"]',
          controlSelectors: ['[data-xdrop="sort"]'],
          preconditionSelector: '',
          label: 'Gegevens → Sorteren',
        };
      },
      filtered: function () {
        return {
          tabSelector: '[data-xtab="gegevens"]',
          controlSelectors: ['[data-xinput="filter-val"]', '[data-xact="apply-filter"]'],
          preconditionSelector: '',
          label: 'Gegevens → Filteren',
        };
      },
      dataValidation: function () {
        return {
          tabSelector: '[data-xtab="gegevens"]',
          controlSelectors: ['[data-xact="data-validation"]'],
          preconditionSelector: '',
          label: 'Gegevens → Gegevensvalidatie',
        };
      },
      goalSeek: function () {
        return {
          tabSelector: '[data-xtab="gegevens"]',
          controlSelectors: ['[data-xinput="gs-target-val"]', '[data-xdrop="whatif"]'],
          preconditionSelector: '',
          label: 'Gegevens → Wat-als-analyse (Doelzoeken)',
        };
      },
      sheetProtected: function () {
        return {
          tabSelector: '[data-xtab="controleren"]',
          controlSelectors: ['[data-xact="protect-sheet"]'],
          preconditionSelector: '',
          label: 'Controleren → Blad beveiligen',
        };
      },
      sheetRenamed: function () {
        return {
          tabSelector: '',
          controlSelectors: ['[data-xinput="sheet-name"]', '[data-xsheet-tab="true"]'],
          preconditionSelector: '',
          label: 'Bladtab onderaan hernoemen',
        };
      },
      frozenTopRow: function () {
        return {
          tabSelector: '[data-xtab="beeld"]',
          controlSelectors: ['[data-xdrop="freeze"]'],
          preconditionSelector: '',
          label: 'Beeld → Titels blokkeren',
        };
      },
    }),

    powerpoint: Object.freeze({
      minSlides: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pdrop="newslide"]'],
          preconditionSelector: '',
          label: 'Start → Nieuwe dia',
        };
      },
      slideLayout: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pdrop="layout"]'],
          preconditionSelector: '',
          label: 'Start → Indeling',
        };
      },
      slideReordered: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pdrop="order"]'],
          preconditionSelector: '',
          label: 'Start → Diavolgorde',
        };
      },
      sectionExists: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pinput="section"]'],
          preconditionSelector: '',
          label: 'Start → Secties',
        };
      },
      slideTitleIncludes: function (rule) {
        const idx = rule && rule.slideIndex !== undefined ? cssAttrEscape(rule.slideIndex) : '';
        return {
          tabSelector: '',
          controlSelectors: idx !== ''
            ? ['.ppt-thumb[data-slide-idx="' + idx + '"]:not(.is-selected)', '[data-pinput="slide-title"]']
            : ['[data-pinput="slide-title"]'],
          preconditionSelector: '',
          label: 'Diatitel op werkvlak',
        };
      },
      slideNotesMinLength: function (rule) {
        const idx = rule && rule.slideIndex !== undefined ? cssAttrEscape(rule.slideIndex) : '';
        return {
          tabSelector: '',
          controlSelectors: idx !== ''
            ? ['.ppt-thumb[data-slide-idx="' + idx + '"]:not(.is-selected)', '[data-pinput="notes"]']
            : ['[data-pinput="notes"]'],
          preconditionSelector: '',
          label: 'Notities onder de dia',
        };
      },
      objectAltText: function () {
        return {
          tabSelector: '',
          controlSelectors: ['[data-pinput="obj-alt"]'],
          preconditionSelector: '',
          label: 'Alternatieve tekst van object',
        };
      },
      objectTypeExists: function (rule) {
        const objType = rule && rule.objectType ? cssAttrEscape(rule.objectType) : '';
        return {
          tabSelector: '[data-ptab="invoegen"]',
          controlSelectors: objType
            ? ['[data-pact="add-obj"][data-val="' + objType + '"]', '[data-pdrop="insertobj"]']
            : ['[data-pdrop="insertobj"]'],
          preconditionSelector: '',
          label: 'Invoegen → Objecten',
        };
      },
      objectsAligned: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pdrop="start-arrange"]', '[data-pdrop="arrange"]'],
          preconditionSelector: '',
          label: 'Start → Schikken & Uitlijnen',
        };
      },
      objectsGrouped: function () {
        return {
          tabSelector: '[data-ptab="start"]',
          controlSelectors: ['[data-pdrop="start-arrange"]', '[data-pdrop="arrange"]'],
          preconditionSelector: '',
          label: 'Start → Schikken & Groeperen',
        };
      },
      zoomOrHyperlink: function () {
        return {
          tabSelector: '[data-ptab="invoegen"]',
          controlSelectors: ['[data-pdrop="zoomlink"]'],
          preconditionSelector: '',
          label: 'Invoegen → Zoom & Hyperlink',
        };
      },
      masterConfig: function (rule) {
        let controls = ['[data-pdrop="themes"]', '[data-pinput="master-footer"]'];
        if (rule && rule.theme) {
          controls = ['[data-pact="set-theme"][data-val="' + cssAttrEscape(rule.theme) + '"]', '[data-pdrop="themes"]'];
        } else if (rule && rule.footerIncludes) {
          controls = ['[data-pinput="master-footer"]'];
        } else if (rule && rule.showSlideNumbers) {
          controls = ['[data-pact="toggle-slidenum"]'];
        } else if (rule && rule.logoAdded) {
          controls = ['[data-pact="toggle-master-logo"]'];
        } else if (rule && rule.handoutHeaderIncludes) {
          controls = ['[data-pinput="handout-header"]'];
        }
        return {
          tabSelector: '[data-ptab="diamodel"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Diamodel & Thema',
        };
      },
      transitionApplied: function (rule) {
        const trans = rule && rule.transition ? cssAttrEscape(rule.transition) : '';
        return {
          tabSelector: '[data-ptab="overgangen"]',
          controlSelectors: rule && rule.allSlides
            ? ['[data-pact="transition-all"]', '[data-pact="transition"]']
            : trans
              ? ['[data-pact="transition"][data-val="' + trans + '"]', '[data-pact="transition"]']
              : ['[data-pact="transition"]'],
          preconditionSelector: '',
          label: 'Overgangen',
        };
      },
      animationApplied: function (rule) {
        const anim = rule && rule.animation ? cssAttrEscape(rule.animation) : '';
        return {
          tabSelector: '[data-ptab="animaties"]',
          controlSelectors: anim
            ? ['[data-pact="animate"][data-val="' + anim + '"]', '[data-pdrop="anim"]']
            : ['[data-pdrop="anim"]'],
          preconditionSelector: '',
          label: 'Animaties',
        };
      },
      slideHidden: function () {
        return {
          tabSelector: '[data-ptab="presenteren"]',
          controlSelectors: ['[data-pact="toggle-hide"]'],
          preconditionSelector: '',
          label: 'Diavoorstelling → Dia verbergen',
        };
      },
      presenterOrExport: function (rule) {
        let controls = ['[data-pact="presenter-view"]'];
        if (rule && rule.accessibilityChecked) {
          controls = ['[data-pact="check-a11y"]'];
        } else if (rule && rule.exportedFormat) {
          controls = ['[data-pdrop="export"]'];
        }
        return {
          tabSelector: '[data-ptab="presenteren"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Diavoorstelling & Export',
        };
      },
    }),

    outlook: Object.freeze({
      sentMail: function (rule) {
        let controls = ['[data-oact="send-mail"]', '[data-oinput="to"]'];
        if (rule && rule.requireAttachment) {
          controls = ['[data-oact="attach"][aria-pressed="false"]', '[data-oact="send-mail"]'];
        } else if (rule && rule.requireSignature) {
          controls = ['[data-oact="toggle-sig"][aria-pressed="false"]', '[data-oact="send-mail"]'];
        } else if (rule && rule.requireBcc) {
          controls = ['[data-oinput="bcc"]', '[data-oact="send-mail"]'];
        }
        return {
          tabSelector: '[data-oview="compose"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Nieuwe e-mail opstellen',
        };
      },
      signatureConfigured: function () {
        return {
          tabSelector: '[data-oview="compose"]',
          controlSelectors: ['[data-oinput="signature"]'],
          preconditionSelector: '',
          label: 'E-mailhandtekening instellen',
        };
      },
      eventScheduled: function () {
        return {
          tabSelector: '.outlook-rail-btn[data-oview="calendar"]',
          controlSelectors: ['[data-oinput="ev-title"]', '[data-oact="add-event"]'],
          preconditionSelector: '',
          label: 'Agenda → Nieuwe afspraak',
        };
      },
      sharedCalendar: function (rule) {
        const lvl = rule && rule.level ? cssAttrEscape(rule.level) : '';
        return {
          tabSelector: '.outlook-rail-btn[data-oview="calendar"]',
          controlSelectors: lvl
            ? ['[data-oact="share-cal"][data-val="' + lvl + '"]', '[data-oact="share-cal"]']
            : ['[data-oact="share-cal"]'],
          preconditionSelector: '',
          label: 'Agenda delen',
        };
      },
      ruleCreated: function () {
        return {
          tabSelector: '.outlook-rail-btn[data-oview="rules"]',
          controlSelectors: ['[data-oinput="rule-cond"]', '[data-oact="add-rule"]'],
          preconditionSelector: '',
          label: 'Regels beheren',
        };
      },
      contactGroupCreated: function () {
        return {
          tabSelector: '.outlook-rail-btn[data-oview="contacts"]',
          controlSelectors: ['[data-oinput="group-name"]'],
          preconditionSelector: '',
          label: 'Personen → Contactgroep',
        };
      },
      taskCreated: function () {
        return {
          tabSelector: '.outlook-rail-btn[data-oview="contacts"]',
          controlSelectors: ['[data-oinput="task-title"]'],
          preconditionSelector: '',
          label: 'Taken → Nieuwe taak',
        };
      },
      folderCreated: function () {
        return {
          tabSelector: '',
          controlSelectors: ['[data-oinput="new-folder"]', '[data-oact="add-folder"]'],
          preconditionSelector: '',
          label: 'Mappenlijst → Nieuwe map',
        };
      },
      emailInFolder: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        controls.push('[data-oact="move-email"]', '[data-odrop="move"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'E-mail verplaatsen naar map',
        };
      },
      emailFlagged: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        controls.push('[data-oact="flag"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Opvolgvlag instellen',
        };
      },
      emailCategorized: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const cat = rule && rule.category ? cssAttrEscape(rule.category) : '';
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        if (cat) {
          controls.push('[data-oact="category"][data-val="' + cat + '"]');
        }
        controls.push('[data-oact="category"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Categorie toewijzen',
        };
      },
      emailReplied: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const mode = cssAttrEscape((rule && rule.mode) || 'reply');
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        controls.push('[data-oact="reply"][data-val="' + mode + '"]', '[data-oact="reply"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'E-mail beantwoorden',
        };
      },
      headersInspected: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        controls.push('[data-oact="headers"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Berichtheaders controleren',
        };
      },
      phishingReported: function (rule) {
        const eid = rule && rule.emailId ? cssAttrEscape(rule.emailId) : '';
        const controls = eid ? ['[data-email-id="' + eid + '"]:not(.is-selected)'] : [];
        controls.push('[data-oact="report-phishing"]');
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Phishing rapporteren',
        };
      },
      incidentEscalated: function () {
        return {
          tabSelector: '.outlook-rail-btn[data-oview="mail"]',
          controlSelectors: ['[data-oact="escalate"]'],
          preconditionSelector: '',
          label: 'Incident escaleren naar IT / beveiliging',
        };
      },
    }),

    onedrive: Object.freeze({
      folderExists: function (rule) {
        const area = cssAttrEscape((rule && rule.area) || 'onedrive');
        return {
          tabSelector: '.wex-tab[data-odtab="' + area + '"]',
          controlSelectors: ['[data-odinput="inline-new-folder"]', '[data-oddrop="new"]'],
          preconditionSelector: '',
          label: 'Opdrachtbalk → + Nieuw → Map',
        };
      },
      fileShared: function (rule) {
        return {
          tabSelector: '',
          controlSelectors: ['[data-odact="save-share"]', '[data-odact="open-dialog-share"]:not(:disabled)'],
          preconditionSelector: makeOnedrivePrecondition(rule) + ', ' + ONEDRIVE_TAB_FALLBACK_SELECTOR,
          preconditionMessage: ONEDRIVE_SELECT_PRECONDITION_MSG,
          label: 'Bestand delen & rechten',
        };
      },
      fileInFolder: function (rule) {
        return {
          tabSelector: '',
          controlSelectors: ['[data-odact="move-file"]', '[data-odact="open-dialog-move"]:not(:disabled)'],
          preconditionSelector: makeOnedrivePrecondition(rule) + ', ' + ONEDRIVE_TAB_FALLBACK_SELECTOR,
          preconditionMessage: ONEDRIVE_SELECT_PRECONDITION_MSG,
          label: 'Bestand verplaatsen',
        };
      },
      fileRenamed: function (rule) {
        return {
          tabSelector: '',
          controlSelectors: ['[data-odinput="inline-rename"]', '[data-odact="start-rename"]:not(:disabled)'],
          preconditionSelector: makeOnedrivePrecondition(rule) + ', ' + ONEDRIVE_TAB_FALLBACK_SELECTOR,
          preconditionMessage: ONEDRIVE_SELECT_PRECONDITION_MSG,
          label: 'Bestandsnaam wijzigen',
        };
      },
      versionRestored: function (rule) {
        return {
          tabSelector: '',
          controlSelectors: ['[data-odact="restore-version"]', '[data-odact="open-dialog-versions"]:not(:disabled)'],
          preconditionSelector: makeOnedrivePrecondition(rule) + ', ' + ONEDRIVE_TAB_FALLBACK_SELECTOR,
          preconditionMessage: ONEDRIVE_SELECT_PRECONDITION_MSG,
          label: 'Versiegeschiedenis herstellen',
        };
      },
      fileMetadata: function (rule) {
        return {
          tabSelector: '.wex-tab[data-odtab="sharepoint"]',
          controlSelectors: ['[data-odact="save-meta"]', '[data-odact="open-dialog-meta"]:not(:disabled)'],
          preconditionSelector: makeOnedrivePrecondition(rule),
          preconditionMessage: ONEDRIVE_SELECT_PRECONDITION_MSG,
          label: 'SharePoint → Metadata bewerken',
        };
      },
      metadataColumnAdded: function () {
        return {
          tabSelector: '.wex-tab[data-odtab="sharepoint"]',
          controlSelectors: ['[data-odinput="new-col"]'],
          preconditionSelector: '',
          label: 'SharePoint → Metadatakolom toevoegen',
        };
      },
      viewFiltered: function () {
        return {
          tabSelector: '.wex-tab[data-odtab="sharepoint"]',
          controlSelectors: ['[data-odinput="view-filter"]'],
          preconditionSelector: '',
          label: 'SharePoint → Weergave filteren',
        };
      },
      fileRestored: function () {
        return {
          tabSelector: '.wex-tab[data-odtab="recycle"]',
          controlSelectors: ['[data-odact="restore-file"]'],
          preconditionSelector: '',
          label: 'Prullenbak → Bestand herstellen',
        };
      },
      guestsRevoked: function () {
        return {
          tabSelector: '.wex-tab[data-odtab="guests"]',
          controlSelectors: ['[data-odact="revoke-guest"]'],
          preconditionSelector: '',
          label: 'Gasten & Rechten → Toegang intrekken',
        };
      },
      policySaved: function () {
        return {
          tabSelector: '.wex-tab[data-odtab="guests"]',
          controlSelectors: ['[data-odact="save-policy"]'],
          preconditionSelector: '',
          label: 'Gasten & Rechten → Databeleid opslaan',
        };
      },
      syncResolved: function () {
        return {
          tabSelector: '',
          controlSelectors: ['[data-odact="resolve-sync"]'],
          preconditionSelector: '',
          label: 'Synchronisatieconflict oplossen',
        };
      },
    }),

    teams: Object.freeze({
      threadReply: function (rule) {
        const tid = rule && rule.threadId ? cssAttrEscape(rule.threadId) : '';
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="posts"]',
          controlSelectors: tid
            ? ['[data-tminput="reply-' + tid + '"]', '[data-tminput^="reply-"]']
            : ['[data-tminput^="reply-"]'],
          preconditionSelector: '',
          label: 'Berichten → Reageren in thread',
        };
      },
      postCreated: function (rule) {
        const controls = [];
        if (rule && rule.channelId) {
          controls.push('[data-tmch="' + cssAttrEscape(rule.channelId) + '"]:not(.is-active)');
        }
        if (rule && rule.postType === 'announcement') {
          controls.push('[data-tminput="post-type"]');
        }
        controls.push('[data-tminput="post-text"]');
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="posts"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Berichten → Nieuw kanaalbericht',
        };
      },
      channelCreated: function () {
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="posts"]',
          controlSelectors: ['[data-tminput="new-chan"]'],
          preconditionSelector: '',
          label: 'Kanalen → Nieuw kanaal aanmaken',
        };
      },
      fileAction: function (rule) {
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="files"]',
          controlSelectors: rule && rule.pinnedAsTab
            ? ['[data-tmact="pin-file"]', '[data-tmact="edit-file"]']
            : ['[data-tmact="edit-file"]', '[data-tmact="pin-file"]'],
          preconditionSelector: '',
          label: 'Bestanden → Samenwerken of vastmaken',
        };
      },
      tabPinned: function () {
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="files"]',
          controlSelectors: ['[data-tminput="new-tab"]'],
          preconditionSelector: '',
          label: 'Bestanden → Tabblad toevoegen',
        };
      },
      governance: function (rule) {
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="governance"]',
          controlSelectors: rule && rule.memberRoles
            ? ['[data-tmact="set-roles"]', '[data-tmact="save-gov"]']
            : ['[data-tmact="save-gov"]', '[data-tmact="set-roles"]'],
          preconditionSelector: '',
          label: 'Beheer → Teaminstellingen & Rollen',
        };
      },
      meetingState: function (rule) {
        const controls = [];
        if (rule && rule.joined) {
          controls.push('[data-tmact="toggle-join"]');
        }
        if (rule && rule.micMuted) {
          controls.push('[data-tmact="toggle-mute"]');
        }
        if (rule && rule.handRaised) {
          controls.push('[data-tmact="toggle-hand"]');
        }
        if (rule && rule.shareMode) {
          controls.push('[data-tmact="share-window"]', '[data-tmmshare="toggle"]');
        }
        if (rule && rule.lobbyEnabled) {
          controls.push('[data-tmact="toggle-lobby"]');
        }
        if (rule && rule.recordingWithConsent) {
          controls.push('[data-tmact="ask-consent"][aria-pressed="false"]', '[data-tmact="start-rec"]');
        }
        if (rule && rule.breakoutRoomsCreated) {
          controls.push('[data-tmact="breakout"]');
        }
        if (rule && rule.scheduledIncludes) {
          controls.push('[data-tminput="sched-title"]');
        }
        if (controls.length === 0) {
          controls.push('[data-tmact="toggle-join"]');
        }
        return {
          tabSelector: '.teams-pivot__tab[data-tmsec="meeting"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Vergadering → Bedieningsbalk',
        };
      },
    }),

    productivity: Object.freeze({
      onenoteSection: function () {
        return {
          tabSelector: '[data-prtool="onenote"]',
          controlSelectors: ['[data-prinput="on-new-sec"]'],
          preconditionSelector: '',
          label: 'OneNote → Nieuwe sectie',
        };
      },
      onenotePage: function (rule) {
        let controls = ['[data-prinput="on-title"]', '[data-prinput="on-content"]'];
        if (rule && rule.tag) {
          controls = ['[data-pract="on-tag"][data-val="' + cssAttrEscape(rule.tag) + '"]', '[data-prribbon="start"]', '[data-pract="on-tag"]'];
        } else if (rule && rule.meetingLinked) {
          controls = ['[data-pract="on-link-meeting"]'];
        } else if (rule && rule.titleIncludes) {
          controls = ['[data-prinput="on-new-page"]', '[data-prinput="on-title"]'];
        } else if (rule && rule.contentMinLength) {
          controls = ['[data-prinput="on-content"]'];
        }
        return {
          tabSelector: '[data-prtool="onenote"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'OneNote → Pagina & Tags',
        };
      },
      onenoteTag: function (rule) {
        const tag = rule && rule.tag ? cssAttrEscape(rule.tag) : '';
        return {
          tabSelector: '[data-prtool="onenote"]',
          controlSelectors: tag
            ? ['[data-pract="on-tag"][data-val="' + tag + '"]', '[data-prribbon="start"]', '[data-pract="on-tag"]']
            : ['[data-pract="on-tag"]', '[data-prribbon="start"]'],
          preconditionSelector: '',
          label: 'OneNote → Tags',
        };
      },
      formsQuestions: function (rule) {
        let controls = ['[data-prinput="fm-qtext"]', '[data-pract="fm-new"]'];
        if (rule && (rule.requireAnyRequired || rule.requireAllRequired)) {
          controls = ['[data-pract="fm-req"][aria-pressed="false"]', '[data-pract="fm-req"]'];
        } else if (rule && (rule.requireValidation || rule.requireBranching)) {
          controls = ['[data-prdrop^="qmenu-"]', '[data-pract="fm-new"]'];
        } else if (rule && rule.minSections) {
          controls = ['[data-pract="fm-add-sec"]', '[data-pract="fm-new"]'];
        }
        return {
          tabSelector: '[data-prtool="forms"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Forms → Vragen bewerken',
        };
      },
      formsShare: function (rule) {
        let controls = ['[data-pract="fm-share-open"]', '[data-pract="fm-preview"]'];
        if (rule && rule.previewSubmitted) {
          controls = ['[data-pract="fm-prev-submit"]', '[data-pract="fm-preview"]'];
        } else if (rule && rule.scope === 'org') {
          controls = ['[data-pract="fm-share-org"]', '[data-pract="fm-share-open"]'];
        } else if (rule && rule.linkedToPlanner) {
          controls = ['[data-pract="fm-link-planner"]', '[data-pract="fm-share-open"]'];
        }
        return {
          tabSelector: '[data-prtool="forms"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Forms → Voorbeeld & Delen',
        };
      },
      plannerBucket: function () {
        return {
          tabSelector: '[data-prtool="planner"]',
          controlSelectors: ['[data-plpivot="board"]:not([aria-selected="true"])', '[data-prinput="pl-new-bucket"]'],
          preconditionSelector: '',
          label: 'Planner → Nieuwe bucket',
        };
      },
      plannerNoOverdueInTodo: function () {
        return {
          tabSelector: '[data-prtool="planner"]',
          controlSelectors: ['.planner-card--overdue [data-plcard]', '[data-pract="pl-quick-move"]:not(:disabled)', '[data-plcard]'],
          preconditionSelector: '',
          label: 'Planner → Verlopen taken bijwerken',
        };
      },
      plannerCard: function (rule) {
        let controls = ['[data-plcard]', '[data-pract="pl-open-add"]'];
        if (rule && rule.minCards) {
          controls = ['[data-pract="pl-open-add"]'];
        } else if (rule && rule.requireAssignee) {
          controls = ['[data-prinput="pl-assignee"]', '[data-plcard]'];
        } else if (rule && rule.requireDueDate) {
          controls = ['[data-prinput="pl-due"]', '[data-plcard]'];
        } else if (rule && rule.requireAllChecklistDone) {
          controls = ['[data-pract="pl-chk"][aria-pressed="false"]', '[data-plcard]'];
        } else if (rule && (rule.bucketId || rule.bucketNameIncludes)) {
          controls = ['[data-prinput="pl-move-bucket"]', '[data-pract="pl-quick-move"]:not(:disabled)', '[data-plcard]'];
        }
        return {
          tabSelector: '[data-prtool="planner"]',
          controlSelectors: controls,
          preconditionSelector: '',
          label: 'Planner → Taakkaart bijwerken',
        };
      },
    }),

    'security-ai': Object.freeze({
      strongPassphrase: function () {
        return {
          tabSelector: '[data-smode="mfa"]',
          controlSelectors: ['[data-sinput="passphrase"]'],
          preconditionSelector: '',
          label: 'Wachtwoord & MFA → Wachtwoordzin',
        };
      },
      mfaEnabled: function () {
        return {
          tabSelector: '[data-smode="mfa"]',
          controlSelectors: ['[data-sact="toggle-mfa"]'],
          preconditionSelector: '',
          label: 'Wachtwoord & MFA → Tweestapsverificatie',
        };
      },
      pushFatigueBlocked: function () {
        return {
          tabSelector: '[data-smode="mfa"]',
          controlSelectors: ['[data-sact="push-deny"][aria-pressed="false"]', '[data-sact="push-report"]', '[data-sact="push-deny"]'],
          preconditionSelector: '',
          label: 'Wachtwoord & MFA → Push-verzoek weigeren',
        };
      },
      avgAllRedacted: function () {
        return {
          tabSelector: '[data-smode="avg"]',
          controlSelectors: ['.sec-doc-box'],
          preconditionSelector: '',
          label: 'AVG-werkdocument (controleer zelf op persoonsgegevens)',
        };
      },
      avgVerified: function () {
        return {
          tabSelector: '[data-smode="avg"]',
          controlSelectors: ['[data-sact="avg-verify"]'],
          preconditionSelector: '',
          label: 'AVG-controle uitvoeren',
        };
      },
      datalekGemeld: function () {
        return {
          tabSelector: '[data-smode="avg"]',
          controlSelectors: ['[data-sact="avg-report"]'],
          preconditionSelector: '',
          label: 'AVG → Datalek melden',
        };
      },
      phishingFlagsFound: function () {
        return {
          tabSelector: '[data-smode="phishing"]',
          controlSelectors: ['.sec-ph__flags', '.sec-ph__actions', '[data-sact="ph-headers"]'],
          preconditionSelector: '',
          label: 'Phishingcontrole (beoordeel zelf afzender, links en meldingen)',
        };
      },
      copilotPromptBuilt: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['[data-sinput="cp-goal"]', '.sec-cop-composer'],
          preconditionSelector: '',
          label: 'Copilot AI → Prompt opbouwen',
        };
      },
      copilotPiiScrubbed: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['[data-sact="cp-scrub"]'],
          preconditionSelector: '',
          label: 'Copilot AI → Persoonsgegevens verwijderen',
        };
      },
      copilotHallucinationsFlagged: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['.sec-cop-claims'],
          preconditionSelector: '',
          label: 'Copilot AI → Controleer beweringen zelf op fouten',
        };
      },
      copilotLabeled: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['[data-sact="cp-label"]'],
          preconditionSelector: '',
          label: 'Copilot AI → AI-herkomst labelen',
        };
      },
      licenseSelected: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['[data-sinput="cp-license"]'],
          preconditionSelector: '',
          label: 'Copilot AI → Licentie kiezen',
        };
      },
      sustainabilityAction: function () {
        return {
          tabSelector: '[data-smode="copilot"]',
          controlSelectors: ['[data-sact="cp-green"]'],
          preconditionSelector: '',
          label: 'Copilot AI → Duurzaam AI-gebruik',
        };
      },
    }),
  });

  function isUsableSpotlightEl(el) {
    if (!el) {
      return false;
    }
    if (el.hidden === true || el.disabled === true) {
      return false;
    }
    if (typeof el.getAttribute === 'function' && el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    if (typeof el.closest === 'function' && el.closest('[hidden]')) {
      return false;
    }
    return true;
  }

  function isSpotlightTabActive(el) {
    if (!el) {
      return false;
    }
    if (typeof el.getAttribute === 'function') {
      if (el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-pressed') === 'true') {
        return true;
      }
    }
    if (el.classList && typeof el.classList.contains === 'function' && el.classList.contains('is-active')) {
      return true;
    }
    return false;
  }

  function safeQuerySpotlight(containerEl, selector) {
    if (!containerEl || typeof containerEl.querySelector !== 'function' || !selector) {
      return null;
    }
    try {
      return containerEl.querySelector(selector);
    } catch (_err) {
      return null;
    }
  }

  function resolveSpotlightTarget(engineKey, rule, containerEl) {
    const eng = normalizeEngineKey(engineKey);
    const ruleObj = isPlainObject(rule) ? rule : null;
    const ruleType = ruleObj && typeof ruleObj.type === 'string' ? ruleObj.type.trim() : '';

    let spec = null;
    if (eng && ruleType && Object.prototype.hasOwnProperty.call(SPOTLIGHT_MAP, eng)) {
      const engMap = SPOTLIGHT_MAP[eng];
      if (Object.prototype.hasOwnProperty.call(engMap, ruleType)) {
        const entry = engMap[ruleType];
        spec = typeof entry === 'function' ? entry(ruleObj) : entry;
      }
    }

    const hasDom = Boolean(containerEl && typeof containerEl.querySelector === 'function');
    if (!spec) {
      if (!hasDom) {
        return null;
      }
      const fallbackEl =
        safeQuerySpotlight(containerEl, '[data-has-open-step="true"]') ||
        safeQuerySpotlight(containerEl, '.sim-ribbon-tabs, .wex-commandbar, .teams-pivot, .prod-apptabs, .sec-tabs');
      if (!fallbackEl) {
        return null;
      }
      return {
        engine: eng,
        ruleType,
        tabSelector: '',
        controlSelectors: [],
        preconditionSelector: '',
        label: 'Werkbalk in de simulator',
        preconditionMessage: '',
        element: fallbackEl,
        stage: 'fallback',
      };
    }

    const descriptor = {
      engine: eng,
      ruleType,
      tabSelector: safeString(spec.tabSelector),
      controlSelectors: Array.isArray(spec.controlSelectors) ? spec.controlSelectors.slice() : [],
      preconditionSelector: safeString(spec.preconditionSelector),
      label: safeString(spec.label),
      preconditionMessage: safeString(spec.preconditionMessage),
    };

    if (!hasDom) {
      return descriptor;
    }

    // Check whether a direct visible enabled control already exists on screen
    let directEl = null;
    for (let i = 0; i < descriptor.controlSelectors.length; i += 1) {
      const candidate = safeQuerySpotlight(containerEl, descriptor.controlSelectors[i]);
      if (isUsableSpotlightEl(candidate)) {
        directEl = candidate;
        break;
      }
    }

    // Stage 1: If tabSelector exists and is NOT active (and control is not already visible), highlight tab first
    const tabEl = descriptor.tabSelector ? safeQuerySpotlight(containerEl, descriptor.tabSelector) : null;
    if (tabEl && isUsableSpotlightEl(tabEl) && !isSpotlightTabActive(tabEl) && !directEl) {
      return Object.assign({}, descriptor, { element: tabEl, stage: 'tab' });
    }

    // Stage 2: Highlight direct control
    if (directEl) {
      return Object.assign({}, descriptor, { element: directEl, stage: 'control' });
    }

    // Stage 2b: Precondition (e.g. select a file in OneDrive before toolbar action enables, or return from Recycle Bin)
    if (descriptor.preconditionSelector) {
      const preParts = descriptor.preconditionSelector.split(',');
      for (let p = 0; p < preParts.length; p += 1) {
        const preEl = safeQuerySpotlight(containerEl, preParts[p].trim());
        if (isUsableSpotlightEl(preEl)) {
          const isWexTab = Boolean(
            (preEl.classList && typeof preEl.classList.contains === 'function' && preEl.classList.contains('wex-tab')) ||
            (typeof preEl.className === 'string' && (' ' + preEl.className + ' ').indexOf(' wex-tab ') !== -1)
          );
          return Object.assign({}, descriptor, {
            element: preEl,
            stage: 'precondition',
            preconditionMessage: isWexTab ? ONEDRIVE_TAB_PRECONDITION_MSG : descriptor.preconditionMessage,
          });
        }
      }
    }

    // Stage 2c: Tab element fallback if present
    if (tabEl && isUsableSpotlightEl(tabEl)) {
      return Object.assign({}, descriptor, { element: tabEl, stage: 'tab' });
    }

    // Stage 3: Safe engine fallback
    const openStepEl = safeQuerySpotlight(containerEl, '[data-has-open-step="true"]');
    if (isUsableSpotlightEl(openStepEl)) {
      return Object.assign({}, descriptor, { element: openStepEl, stage: 'fallback' });
    }
    const barEl = safeQuerySpotlight(
      containerEl,
      '.sim-ribbon-tabs, .wex-commandbar, .teams-pivot, .prod-apptabs, .sec-tabs'
    );
    return Object.assign({}, descriptor, {
      element: isUsableSpotlightEl(barEl) ? barEl : null,
      stage: 'fallback',
    });
  }

  const TOUR_STEPS = Object.freeze([
    Object.freeze({
      step: 1,
      title: '1. Werkopdracht & controlelijst',
      text: 'Lees links je praktijksituatie en volg de live controlelijst. Elke geslaagde handeling vinkt automatisch groen af.',
      focusSelector: '.mission-checklist',
    }),
    Object.freeze({
      step: 2,
      title: '2. Echt klikken in de simulator',
      text: 'Voer echte klikken, opmaak, formules of instellingen uit in de Microsoft 365-werkplek aan de rechterkant.',
      focusSelector: '.win11-desktop',
    }),
    Object.freeze({
      step: 3,
      title: '3. Hints & PDF-oefencertificaat',
      text: 'Kom je er niet uit? Open Hint of Spiekbriefje (en druk op ? voor sneltoetsen). Vanaf 80% download je je A4 PDF-oefencertificaat.',
      focusSelector: '.shell-topbar__actions',
    }),
  ]);

  function shouldShowOnboardingTour(lessonMeta, practiceMode, tourSeen) {
    if (Boolean(tourSeen)) {
      return false;
    }
    if (practiceMode !== 'guided') {
      return false;
    }
    if (isPlainObject(lessonMeta) && lessonMeta.isExam === true) {
      return false;
    }
    return true;
  }

  const ENGINE_SHORTCUTS = Object.freeze({
    word: Object.freeze([
      Object.freeze({ keys: 'Ctrl+B / Ctrl+I / Ctrl+U', action: 'Vet / Cursief / Onderstrepen' }),
      Object.freeze({ keys: 'Ctrl+Z / Ctrl+Y', action: 'Ongedaan maken / Opnieuw uitvoeren' }),
      Object.freeze({ keys: 'Ctrl+E / Ctrl+L / Ctrl+R / Ctrl+J', action: 'Centreren / Links / Rechts / Uitvullen' }),
      Object.freeze({ keys: 'Ctrl+] / Ctrl+[', action: 'Tekengrootte vergroten / verkleinen' }),
      Object.freeze({ keys: 'Ctrl+F / Ctrl+H', action: 'Zoeken / Zoeken en vervangen openen' }),
      Object.freeze({ keys: 'F7', action: 'Spelling- en grammaticacontrole uitvoeren' }),
      Object.freeze({ keys: 'Ctrl+Shift+E', action: 'Wijzigingen bijhouden aan/uit' }),
      Object.freeze({ keys: 'Ctrl+Enter', action: 'Pagina-einde invoegen (in document)' }),
      Object.freeze({ keys: 'Tab / Shift+Tab', action: 'Lijstniveau verhogen / verlagen (in lijst)' }),
      Object.freeze({ keys: 'Ctrl+S / F12', action: 'Document opslaan / Opslaan als openen' }),
      Object.freeze({ keys: 'Escape', action: 'Open menu, zoekbalk of dialoog sluiten' }),
    ]),
    excel: Object.freeze([
      Object.freeze({ keys: 'F2', action: 'Geselecteerde cel direct bewerken' }),
      Object.freeze({ keys: 'F4', action: 'Celverwijzing wisselen met $ (tijdens formule bewerken)' }),
      Object.freeze({ keys: 'Alt+=', action: 'AutoSom (=SOM(...)) invoegen' }),
      Object.freeze({ keys: 'Enter / Ctrl+Enter', action: 'Bevestigen en omlaag / op dezelfde cel blijven' }),
      Object.freeze({ keys: 'Tab / Shift+Tab', action: 'Naar volgende / vorige kolom (of Formule-IntelliSense aanvullen)' }),
      Object.freeze({ keys: 'Pijltoetsen / Shift+Pijlen / Ctrl+Home', action: 'Navigeren / bereik selecteren / naar A1 springen' }),
      Object.freeze({ keys: 'Ctrl+C / Ctrl+V', action: 'Geselecteerde cel kopiëren / plakken via Windows-klembord' }),
      Object.freeze({ keys: 'Ctrl+B / Ctrl+I / Ctrl+U', action: 'Vet / Cursief / Onderstrepen (op geselecteerde cel)' }),
      Object.freeze({ keys: 'Ctrl+Shift+4 / Ctrl+Shift+5', action: 'Valutanotatie (€) / Procentnotatie (%)' }),
      Object.freeze({ keys: 'Ctrl+T / Ctrl+D', action: 'Opmaken als tabel / Doorvoeren omlaag' }),
      Object.freeze({ keys: 'Alt+F1', action: 'Kolomgrafiek direct invoegen' }),
      Object.freeze({ keys: 'Ctrl+Z / Ctrl+Y', action: 'Ongedaan maken / Opnieuw uitvoeren' }),
      Object.freeze({ keys: 'Ctrl+S / Ctrl+F', action: 'Werkmap opslaan / Zoeken in werkblad' }),
      Object.freeze({ keys: 'Delete / Escape', action: 'Celinhoud wissen / bewerking of dialoog annuleren' }),
    ]),
    powerpoint: Object.freeze([
      Object.freeze({ keys: 'Ctrl+M', action: 'Nieuwe dia toevoegen' }),
      Object.freeze({ keys: 'Ctrl+D', action: 'Geselecteerd object of dia dupliceren' }),
      Object.freeze({ keys: 'Ctrl+B / Ctrl+I / Ctrl+U', action: 'Vet / Cursief / Onderstrepen (in geselecteerd tekstvak)' }),
      Object.freeze({ keys: 'Ctrl+G / Ctrl+Shift+G', action: 'Objecten groeperen / groepering opheffen' }),
      Object.freeze({ keys: 'Ctrl+K', action: 'Overzichtszoom / dia-hyperlink invoegen' }),
      Object.freeze({ keys: 'F5 / Shift+F5', action: 'Diavoorstelling starten (vanaf dia 1 / huidige dia)' }),
      Object.freeze({ keys: '← / → / Spatie', action: 'Vorige / volgende animatiestap of dia (in Presentatorweergave)' }),
      Object.freeze({ keys: 'Ctrl+Z / Ctrl+Y', action: 'Ongedaan maken / Opnieuw uitvoeren' }),
      Object.freeze({ keys: 'Ctrl+S / Ctrl+F', action: 'Presentatie opslaan / Zoeken in dia\'s' }),
      Object.freeze({ keys: 'Escape', action: 'Presentatorweergave, menu of zoekbalk sluiten' }),
    ]),
    outlook: Object.freeze([
      Object.freeze({ keys: 'Ctrl+E', action: 'Zoeken in e-mailberichten' }),
      Object.freeze({ keys: 'Ctrl+R / Ctrl+Shift+R', action: 'Beantwoorden / Allen beantwoorden' }),
      Object.freeze({ keys: 'Ctrl+Enter', action: 'Opgeslagen e-mail of antwoord verzenden' }),
      Object.freeze({ keys: 'Ctrl+B / Ctrl+I / Ctrl+U', action: 'Vet / Cursief / Onderstrepen (in berichttekst)' }),
      Object.freeze({ keys: 'Ctrl+1 / Ctrl+2 / Ctrl+3', action: 'Wisselen naar E-mail / Agenda / Personen' }),
      Object.freeze({ keys: 'Tab', action: 'Adresboeksuggestie invullen (in Aan / CC / BCC)' }),
      Object.freeze({ keys: 'Insert', action: 'Opvolgvlag aan/uit op geselecteerd bericht' }),
      Object.freeze({ keys: 'Enter', action: 'Nieuwe map, regel, groep, taak of afspraak bevestigen' }),
      Object.freeze({ keys: 'Escape', action: 'Open menu, antwoordscherm of zoekterm wissen' }),
    ]),
    onedrive: Object.freeze([
      Object.freeze({ keys: 'Ctrl+Shift+N', action: 'Nieuwe map aanmaken' }),
      Object.freeze({ keys: 'F2', action: 'Naam van geselecteerd bestand of map wijzigen' }),
      Object.freeze({ keys: 'Ctrl+X / Ctrl+V', action: 'Bestand knippen / plakken in huidige map' }),
      Object.freeze({ keys: 'Enter', action: 'Geselecteerde map of bestandsvoorvertoning openen (of invoer bevestigen)' }),
      Object.freeze({ keys: 'Alt+↑ / Backspace', action: 'Een mapniveau omhoog gaan' }),
      Object.freeze({ keys: 'Alt+Shift+P', action: 'Detailvenster weergeven of verbergen' }),
      Object.freeze({ keys: 'Delete', action: 'Geselecteerd bestand naar Prullenbak verplaatsen' }),
      Object.freeze({ keys: 'Ctrl+Z / Ctrl+Y', action: 'Ongedaan maken / Opnieuw uitvoeren' }),
      Object.freeze({ keys: 'Escape', action: 'Dialoog, menu of hernoemen annuleren' }),
    ]),
    teams: Object.freeze([
      Object.freeze({ keys: 'Ctrl+E', action: 'Zoeken in berichten en kanalen' }),
      Object.freeze({ keys: 'Ctrl+Shift+X', action: 'Berichtopmaak uitklappen of inklappen (in Berichten)' }),
      Object.freeze({ keys: 'Enter / Shift+Enter', action: 'Bericht plaatsen / nieuwe regel in berichtvak' }),
      Object.freeze({ keys: 'Ctrl+Shift+M', action: 'Microfoon dempen / dempen opheffen (in Vergadering)' }),
      Object.freeze({ keys: 'Ctrl+Shift+K', action: 'Hand opsteken / omlaag (in Vergadering)' }),
      Object.freeze({ keys: 'Ctrl+Shift+O', action: 'Camera aan/uit (in Vergadering)' }),
      Object.freeze({ keys: 'Escape', action: 'Menu, deelpaneel, @-kiezer of zoekopdracht sluiten' }),
    ]),
    productivity: Object.freeze([
      Object.freeze({ keys: 'Ctrl+B / Ctrl+I / Ctrl+U', action: 'Vet / Cursief / Onderstrepen', scope: 'onenote' }),
      Object.freeze({ keys: 'Ctrl+1 / Ctrl+2 / Ctrl+3', action: 'Tag Taak / Belangrijk / Vraag aan/uit', scope: 'onenote' }),
      Object.freeze({ keys: 'Ctrl+Z / Ctrl+Y', action: 'Ongedaan maken / Opnieuw uitvoeren', scope: 'onenote' }),
      Object.freeze({ keys: 'Ctrl+E', action: 'Zoeken / filteren in OneNote, Forms of Planner', scope: 'all' }),
      Object.freeze({ keys: 'Enter', action: 'Nieuwe sectie, pagina, vraag, bucket, taak of subtaak bevestigen', scope: 'all' }),
      Object.freeze({ keys: 'Escape', action: 'Menu, deelpaneel, voorbeeldweergave of invoer sluiten', scope: 'all' }),
    ]),
    'security-ai': Object.freeze([
      Object.freeze({ keys: 'Enter', action: 'Wachtwoordzin opslaan, Authenticator-nummer bevestigen of Copilot-prompt uitvoeren' }),
      Object.freeze({ keys: 'Enter / Spatie', action: 'Phishingkenmerk in het bericht markeren of demarkeren' }),
      Object.freeze({ keys: 'Escape', action: 'Geopend menu of inspectiepaneel sluiten' }),
    ]),
  });

  const SHELL_SHORTCUTS = Object.freeze([
    Object.freeze({ keys: '?', action: 'Sneltoetsenkaart openen of sluiten' }),
    Object.freeze({ keys: 'Alt+V', action: 'Gedeeld Windows 11-klembord openen of sluiten' }),
    Object.freeze({ keys: 'Alt+Z', action: 'Opdrachtzijbalk in-/uitklappen' }),
    Object.freeze({ keys: 'Escape', action: 'Geopend paneel, venster of menu sluiten' }),
    Object.freeze({ keys: '← / →', action: 'Wisselen tussen opdrachttabs (op tabbalk)' }),
  ]);

  function getShortcutsForEngine(engineKey, subTool) {
    const key = normalizeEngineKey(engineKey);
    if (!key || !Object.prototype.hasOwnProperty.call(ENGINE_SHORTCUTS, key)) {
      return [];
    }
    const list = ENGINE_SHORTCUTS[key];
    if (key === 'productivity') {
      const sub = safeString(subTool).trim().toLowerCase();
      if (sub === 'forms' || sub === 'planner') {
        return list
          .filter(function (row) {
            return row.scope === 'all' || row.scope === sub;
          })
          .map(function (row) {
            return Object.assign({}, row);
          });
      }
    }
    return list.map(function (row) {
      return Object.assign({}, row);
    });
  }

  function isEditableEventTarget(target) {
    if (!target || typeof target !== 'object') {
      return false;
    }
    const tag = target.tagName ? String(target.tagName).toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') {
      return true;
    }
    if (target.isContentEditable === true) {
      return true;
    }
    if (typeof target.getAttribute === 'function') {
      const ce = target.getAttribute('contenteditable');
      if (ce === '' || ce === 'true' || ce === 'plaintext-only') {
        return true;
      }
    }
    if (typeof target.closest === 'function') {
      return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
    }
    return false;
  }

  function formatShortcutComboHtml(keysStr) {
    const parts = safeString(keysStr).split(/\s*\/\s*/);
    return parts
      .map(function (part) {
        const clean = part.trim();
        return clean ? '<kbd>' + escapeHtml(clean) + '</kbd>' : '';
      })
      .filter(Boolean)
      .join(' <span class="shortcuts-sep">/</span> ');
  }

  function buildLessonDraftPayload(state, elapsedSeconds) {
    if (!state || !Array.isArray(state.missions)) {
      return null;
    }
    const missionsMap = {};
    let completedCount = 0;
    for (let i = 0; i < state.missions.length; i += 1) {
      const m = state.missions[i];
      if (!m || m.completed !== true || !isSafeKey(m.id)) {
        continue;
      }
      const flatErrorLog = [];
      if (Array.isArray(m.errorLog)) {
        for (let j = 0; j < m.errorLog.length && flatErrorLog.length < 30; j += 1) {
          const item = m.errorLog[j];
          if (typeof item === 'string') {
            const cleanStr = item.trim().slice(0, 240);
            if (cleanStr) {
              flatErrorLog.push(cleanStr);
            }
          } else if (isPlainObject(item) && typeof item.message === 'string') {
            const cleanMsg = item.message.trim().slice(0, 240);
            const reps = Math.max(1, Math.min(5, Math.round(safeFiniteNumber(item.count, 1))));
            for (let r = 0; r < reps && flatErrorLog.length < 30 && cleanMsg; r += 1) {
              flatErrorLog.push(cleanMsg);
            }
          }
        }
      }
      Object.defineProperty(missionsMap, m.id, {
        value: {
          completed: true,
          errors: Math.max(0, Math.round(safeFiniteNumber(m.errors, 0))),
          summary: safeString(m.summary).trim().slice(0, 300),
          errorLog: flatErrorLog,
        },
        enumerable: true,
        writable: true,
        configurable: true,
      });
      completedCount += 1;
    }
    if (completedCount === 0 || completedCount >= state.missions.length) {
      return null;
    }
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      missions: missionsMap,
      elapsedSeconds: Math.max(0, Math.round(safeFiniteNumber(elapsedSeconds, 0))),
      hintsUsed: Math.max(0, Math.round(safeFiniteNumber(state.hintsUsed, 0))),
      usedGuidedHelp: Boolean(state.usedGuidedHelp),
      usedSpiekbriefje: Boolean(state.usedSpiekbriefje),
      practiceMode: state.practiceMode === 'independent' ? 'independent' : 'guided',
    };
  }

  function hydrateDraftErrorLog(rawErrorLog) {
    if (!Array.isArray(rawErrorLog) || rawErrorLog.length === 0) {
      return [];
    }
    const grouped = [];
    const byMsg = new Map();
    for (let i = 0; i < rawErrorLog.length && grouped.length < 15; i += 1) {
      const entry = rawErrorLog[i];
      let msg = '';
      let stepLabel = '';
      let addCount = 1;
      if (typeof entry === 'string') {
        msg = entry.trim().slice(0, 240);
      } else if (isPlainObject(entry) && typeof entry.message === 'string') {
        msg = entry.message.trim().slice(0, 240);
        stepLabel = safeString(entry.stepLabel).trim().slice(0, 40);
        addCount = Math.max(1, Math.round(safeFiniteNumber(entry.count, 1)));
      }
      if (!msg) {
        continue;
      }
      if (byMsg.has(msg)) {
        byMsg.get(msg).count += addCount;
      } else {
        const obj = { message: msg, stepLabel, count: addCount };
        byMsg.set(msg, obj);
        grouped.push(obj);
      }
    }
    return grouped;
  }

  function applyLessonDraft(state, draft) {
    const emptyRes = { restoredCount: 0, firstUnfinishedIndex: 0, elapsedSeconds: 0 };
    if (
      !state ||
      !Array.isArray(state.missions) ||
      state.missions.length === 0 ||
      !isPlainObject(draft) ||
      !isPlainObject(draft.missions)
    ) {
      return emptyRes;
    }

    let matchingCompleted = 0;
    for (let i = 0; i < state.missions.length; i += 1) {
      const m = state.missions[i];
      if (!m || !isSafeKey(m.id)) {
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(draft.missions, m.id)) {
        const saved = draft.missions[m.id];
        if (isPlainObject(saved) && saved.completed === true) {
          matchingCompleted += 1;
        }
      }
    }

    if (matchingCompleted === 0 || matchingCompleted >= state.missions.length) {
      return emptyRes;
    }

    let firstUnfinishedIndex = -1;
    for (let i = 0; i < state.missions.length; i += 1) {
      const m = state.missions[i];
      const hasSaved = Boolean(m && isSafeKey(m.id) && Object.prototype.hasOwnProperty.call(draft.missions, m.id));
      const saved = hasSaved ? draft.missions[m.id] : null;
      if (isPlainObject(saved) && saved.completed === true) {
        m.completed = true;
        m.errors = Math.max(0, Math.round(safeFiniteNumber(saved.errors, 0)));
        m.summary = safeString(saved.summary).trim();
        m.errorLog = hydrateDraftErrorLog(saved.errorLog);
        for (let c = 0; c < m.checklistOrder.length; c += 1) {
          m.checklist[m.checklistOrder[c]] = true;
        }
      } else if (firstUnfinishedIndex === -1) {
        firstUnfinishedIndex = i;
      }
    }

    state.hintsUsed = Math.max(
      Math.max(0, Math.round(safeFiniteNumber(state.hintsUsed, 0))),
      Math.max(0, Math.round(safeFiniteNumber(draft.hintsUsed, 0)))
    );
    state.usedGuidedHelp = Boolean(state.usedGuidedHelp || draft.usedGuidedHelp);
    state.usedSpiekbriefje = Boolean(state.usedSpiekbriefje || draft.usedSpiekbriefje);

    return {
      restoredCount: matchingCompleted,
      firstUnfinishedIndex: firstUnfinishedIndex >= 0 ? firstUnfinishedIndex : 0,
      elapsedSeconds: Math.max(0, Math.round(safeFiniteNumber(draft.elapsedSeconds, 0))),
    };
  }

  function needsMissionResetConfirmation(missionState) {
    return Boolean(missionState && missionState.completed === true);
  }

  function resolveNextWeekLesson(lessonMeta, curriculum) {
    if (!isPlainObject(lessonMeta)) {
      return null;
    }
    const level = Math.round(safeFiniteNumber(lessonMeta.level, 0));
    const week = Math.round(safeFiniteNumber(lessonMeta.week, 0));
    if (level < 1 || level > 4 || week < 1 || week >= 5) {
      return null;
    }
    const nextWeek = week + 1;
    const onderdeel = safeString(lessonMeta.onderdeel).trim().toLowerCase();
    let nextId = '';
    if (level === 1) {
      nextId = 'n1-basis-w' + nextWeek;
    } else if (onderdeel) {
      nextId = 'n' + level + '-' + onderdeel + '-w' + nextWeek;
    } else {
      return null;
    }
    const curr = curriculum === undefined ? ((global.O365 && global.O365.CURRICULUM) || null) : curriculum;
    const found = curr && typeof curr.getLesson === 'function' ? curr.getLesson(nextId) : null;
    if (!found) {
      return null;
    }
    const resolvedId = safeString(found.id || nextId).trim();
    return {
      id: resolvedId,
      week: nextWeek,
      title: safeString(found.title || ('Week ' + nextWeek)),
      href: 'les.html?id=' + encodeURIComponent(resolvedId),
    };
  }

  // Headless lesson session controller (testable directly in Node without DOM)
  function createLessonSession(lessonDef, options) {
    const opts = isPlainObject(options) ? options : {};
    const storage = opts.storage || (global.O365 && global.O365.SafeStorage) || null;
    const printFn = typeof opts.printFn === 'function' ? opts.printFn : null;
    const isSandbox = Boolean(opts.isSandbox || (isPlainObject(lessonDef) && lessonDef.isSandbox === true));
    const state = createShellState(lessonDef, opts);
    let lastFeedback = { message: '', type: 'info' };
    let sessionAttemptCounted = false;

    function persistProgress(metrics) {
      if (isSandbox) {
        return;
      }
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
          if (isSandbox) {
            lastFeedback = {
              message: 'Oefentip (zonder foutaftrek): ' + msg,
              type: 'info',
            };
            return { recorded: false, sandbox: true, metrics: calculateScore(state) };
          }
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

  const FALLBACK_ENGINE_ASSETS = Object.freeze({
    word: Object.freeze({ scripts: ['js/engines/engine-word.js'], styles: ['css/engines/word.css'] }),
    excel: Object.freeze({
      scripts: ['js/engines/excel-formula.js', 'js/engines/engine-excel.js'],
      styles: ['css/engines/excel.css'],
    }),
    powerpoint: Object.freeze({
      scripts: ['js/engines/engine-powerpoint.js'],
      styles: ['css/engines/powerpoint.css'],
    }),
    outlook: Object.freeze({ scripts: ['js/engines/engine-outlook.js'], styles: ['css/engines/outlook.css'] }),
    onedrive: Object.freeze({ scripts: ['js/engines/engine-onedrive.js'], styles: ['css/engines/onedrive.css'] }),
    teams: Object.freeze({ scripts: ['js/engines/engine-teams.js'], styles: ['css/engines/teams.css'] }),
    productivity: Object.freeze({
      scripts: ['js/engines/engine-productivity.js'],
      styles: ['css/engines/productivity.css'],
    }),
    'security-ai': Object.freeze({
      scripts: ['js/engines/engine-security-ai.js'],
      styles: ['css/engines/security-ai.css'],
    }),
  });

  function ensureEngineLoaded(engineKey, rawRoot, curriculum) {
    const key = normalizeEngineKey(engineKey);
    if (!key) {
      return Promise.resolve(false);
    }
    if (getEngine(key)) {
      return Promise.resolve(true);
    }
    if (typeof document === 'undefined' || !document.head) {
      return Promise.resolve(Boolean(getEngine(key)));
    }
    const root = sanitizeRoot(rawRoot);
    const curr = curriculum || (global.O365 && global.O365.CURRICULUM) || null;
    const assets =
      (curr && typeof curr.getEngineAssets === 'function' ? curr.getEngineAssets(key) : null) ||
      (Object.prototype.hasOwnProperty.call(FALLBACK_ENGINE_ASSETS, key) ? FALLBACK_ENGINE_ASSETS[key] : null);
    if (!assets) {
      return Promise.resolve(false);
    }
    const scriptUrls = (Array.isArray(assets.scripts) ? assets.scripts : [])
      .filter(isSafeRelativeAssetPath)
      .map(function (rel) {
        return root + rel;
      });
    const styleUrls = (Array.isArray(assets.styles) ? assets.styles : [])
      .filter(isSafeRelativeAssetPath)
      .map(function (rel) {
        return root + rel;
      });
    return loadScriptsSequentially(scriptUrls)
      .then(function () {
        return Promise.all(styleUrls.map(loadStylesheet));
      })
      .then(function () {
        return Boolean(getEngine(key));
      })
      .catch(function () {
        return Boolean(getEngine(key));
      });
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
    let mergedLesson = resolveLessonMeta(lessonInput && lessonInput.id, curriculum, overlayLessons) || lessonInput;
    const isSandbox = Boolean(
      !modes.isEmbed &&
      !modes.isLocked &&
      (opts.isSandbox ||
        (isPlainObject(lessonInput) && lessonInput.isSandbox === true) ||
        (mergedLesson && mergedLesson.isSandbox === true))
    );
    const examVariantsApi = global.O365 && global.O365.ExamVariants ? global.O365.ExamVariants : null;
    const requestedVariant =
      opts.variant ||
      (examVariantsApi && typeof examVariantsApi.parseVariantFromSearch === 'function'
        ? examVariantsApi.parseVariantFromSearch()
        : 'A');
    let activeExamVariant = 'A';
    if (
      !isSandbox &&
      mergedLesson &&
      mergedLesson.isExam &&
      examVariantsApi &&
      typeof examVariantsApi.applyVariantToLesson === 'function' &&
      examVariantsApi.normalizeVariant(requestedVariant) === 'B' &&
      examVariantsApi.hasVariantB(mergedLesson.id)
    ) {
      mergedLesson = examVariantsApi.applyVariantToLesson(mergedLesson, 'B');
      activeExamVariant = 'B';
    }
    const state = createShellState(mergedLesson, { modes });
    const audio = createAudioHelper(storage);
    const speech = createSpeechHelper(typeof window !== 'undefined' ? window : null);
    const speechSupported = speech.isSupported();

    let shellDestroyed = false;
    let mountToken = 0;
    let activeController = null;
    let lastSpiekTrigger = null;
    let lastShortcutsTriggerEl = null;
    let lastResetTriggerEl = null;
    let elapsedSeconds = 0;
    let sessionCompleted = false;
    let sessionAttemptCounted = false;
    let currentHintTier = 0;
    let worstRetryMissionIndex = 0;
    let readingPrefs = { largeText: false, dyslexia: false };
    let sidebarCollapsed = false;
    let tourStepIndex = 0;
    let tourFocusedEl = null;
    let pendingResetMode = '';
    let spotlightEl = null;
    let spotlightTimer = null;
    let currentFeedbackText = '';
    let lastFocusedSimEditable = null;
    let winToastTimer = null;
    let sandboxSwitching = false;
    const sandboxStateCache = Object.create(null);
    const sandboxBpvNotes = Object.create(null);
    const activePresetByEngine = Object.create(null);
    const activeSectorId = resolveActiveSectorId(storage, options && options.sector);
    const initialSandboxEng = normalizeSandboxEngine(
      safeString(mergedLesson && (mergedLesson.primaryEngine || mergedLesson.onderdeel))
    ) || 'word';
    let currentSandboxPreset =
      safeString(
        (isPlainObject(lessonInput) && lessonInput.sandboxPreset) ||
        (mergedLesson && mergedLesson.sandboxPreset)
      ).trim() ||
      getDefaultSandboxPreset(initialSandboxEng);
    activePresetByEngine[initialSandboxEng] = currentSandboxPreset;

    function buildSandboxPresetPillsHtml(engineKey, activePresetId) {
      const presets = getSandboxPresetsForEngine(engineKey);
      const chosen = normalizeSandboxPreset(engineKey, activePresetId);
      return presets
        .map(function (p) {
          const isPressed = p.id === chosen;
          return (
            '<button type="button" class="sandbox-switch-pill sandbox-preset-pill" data-sandbox-preset="' +
            escapeHtml(p.id) +
            '" aria-pressed="' +
            (isPressed ? 'true' : 'false') +
            '">' +
            '<span class="sandbox-switch-pill__label">' +
            escapeHtml(p.label) +
            '</span></button>'
          );
        })
        .join('');
    }

    appEl.setAttribute('data-lesson-id', safeString(mergedLesson && mergedLesson.id));
    appEl.setAttribute('data-level', safeString(mergedLesson && mergedLesson.level, '1'));
    appEl.setAttribute('data-onderdeel', safeString(mergedLesson && mergedLesson.onderdeel, 'basis'));
    appEl.setAttribute('data-week', safeString(mergedLesson && mergedLesson.week, '1'));
    appEl.setAttribute('data-practice-mode', state.practiceMode);
    appEl.setAttribute('data-sidebar-collapsed', 'false');
    appEl.setAttribute('data-sandbox', isSandbox ? 'true' : 'false');
    appEl.setAttribute('data-shell-status', 'ready');
    appEl.style.setProperty('--sim-accent', (mergedLesson && mergedLesson.accentColor) || getAppColorSafe(mergedLesson && mergedLesson.onderdeel));
    applyModesToDom(appEl, modes);
    appEl.setAttribute('data-exam-variant', activeExamVariant);

    if (typeof document !== 'undefined' && mergedLesson.title) {
      document.title = mergedLesson.title + ' — Microsoft 365 (Office 365) | ROC van Amsterdam';
    }

    const backLinkHtml =
      !modes.isLocked && !modes.isEmbed
        ? '<a class="shell-topbar__back" href="' + escapeHtml(root + 'index.html') + '" data-portal-only="true">' +
          getUiIconHtml('home', 16) + ' Keuzeportaal</a>'
        : '';

    const nextWeekMeta =
      !isSandbox && !modes.isLocked && !modes.isEmbed
        ? resolveNextWeekLesson(mergedLesson, curriculum)
        : null;
    const nextWeekLinkHtml = nextWeekMeta
      ? '<a class="shell-btn shell-btn--secondary no-print" href="' + escapeHtml(root + nextWeekMeta.href) +
        '" data-portal-only="true" data-action="next-week-lesson" title="' + escapeHtml(nextWeekMeta.title) +
        '">Volgende week (Week ' + escapeHtml(nextWeekMeta.week) + ') ' + getUiIconHtml('chevron-right', 18) + '</a>'
      : '';
    const debriefNextWeekHtml =
      !modes.isLocked && !modes.isEmbed && !isSandbox
        ? '<div class="debrief-card__actions no-print" data-portal-only="true" data-role="debrief-actions">' + nextWeekLinkHtml + '</div>'
        : '';

    const trackBadgeText = isSandbox
      ? 'Vrije Oefenwerkplaats · ' + safeString(mergedLesson.onderdeelLabel)
      : 'Niveau ' + safeString(mergedLesson.level) + ' · ' + safeString(mergedLesson.onderdeelLabel);

    const variantBadgeHtml =
      activeExamVariant === 'B'
        ? '<span class="shell-badge shell-badge--variant" data-role="exam-variant-badge">Variant B · Herkansing</span>'
        : '';
    const examBadge = isSandbox
      ? '<span class="shell-badge" data-role="topbar-week-badge">Digibord &amp; Vrij oefenen</span>'
      : mergedLesson.isExam
        ? '<span class="shell-badge shell-badge--red" data-role="topbar-week-badge">Week 5 · Praktijkproef</span>' + variantBadgeHtml
        : '<span class="shell-badge" data-role="topbar-week-badge">Week ' + escapeHtml(mergedLesson.week) + '</span>';

    const tabsHtml = state.missions
      .map(function (m, idx) {
        const selected = idx === 0 ? 'true' : 'false';
        const tabIndex = idx === 0 ? '0' : '-1';
        return (
          '<button type="button" class="mission-tab" role="tab" aria-selected="' + selected + '" tabindex="' + tabIndex + '"' +
          ' title="' + escapeHtml(m.title) + '"' +
          ' data-mission-tab="' + escapeHtml(m.id) + '" data-mission-index="' + idx + '" data-completed="false">' +
          '<span class="mission-tab__badge" data-role="tab-badge">' + (idx + 1) + '</span>' +
          '<span class="mission-tab__label" data-role="tab-label">' + escapeHtml(m.title) + '</span>' +
          '</button>'
        );
      })
      .join('');

    const sandboxSwitcherHtml = isSandbox
      ? '<div class="sandbox-sidebar-switcher no-print" data-role="sandbox-switcher" aria-label="Wissel van Microsoft 365-app">' +
        '<p class="sandbox-sidebar-switcher__title">Snel wisselen van Microsoft 365-app</p>' +
        '<div class="sandbox-switch-grid">' +
        SANDBOX_APPS.map(function (app) {
          const isCur = app.engine === (mergedLesson.primaryEngine || mergedLesson.onderdeel);
          return (
            '<button type="button" class="sandbox-switch-pill" data-sandbox-switch="' +
            escapeHtml(app.engine) +
            '" aria-pressed="' +
            (isCur ? 'true' : 'false') +
            '" title="' +
            escapeHtml(app.label + ' openen') +
            '">' +
            getAppIconHtml(app.slug, 18) +
            '<span class="sandbox-switch-pill__label">' +
            escapeHtml(app.shortLabel) +
            '</span></button>'
          );
        }).join('') +
        '</div>' +
        '<div class="sandbox-preset-bar" data-role="sandbox-presets-wrap">' +
        '<p class="sandbox-sidebar-switcher__title sandbox-sidebar-switcher__title--sub">Startsjabloon / Werkbank</p>' +
        '<div class="sandbox-preset-grid" data-role="sandbox-presets">' +
        buildSandboxPresetPillsHtml(initialSandboxEng, currentSandboxPreset) +
        '</div></div></div>'
      : '';

    const certHeading = mergedLesson.isExam
      ? 'Oefencertificaat Praktijkproef — Microsoft 365 (Office 365)'
      : 'Voortgangsbewijs — Microsoft 365 (Office 365)';

    const speechHiddenAttr = speechSupported ? '' : ' hidden';
    const gradedMetricHiddenAttr = isSandbox ? ' hidden' : '';
    const sandboxPillHiddenAttr = isSandbox ? '' : ' hidden';
    const eyebrowText = isSandbox
      ? 'Vrije Oefenwerkplaats · ' + safeString(mergedLesson.onderdeelLabel)
      : 'Werkopdracht · ' + safeString(mergedLesson.onderdeelLabel) + ' · Niveau ' + safeString(mergedLesson.level);
    const checklistHeadingText = isSandbox ? 'Vrije oefensuggesties' : 'Live controlelijst';
    const initialClipCount = WorkplaceClipboard.getItems().length;
    const initialNormText = buildWorkplaceNormStatus(0).text;

    appEl.innerHTML =
      '<section class="shell-topbar" aria-label="Lesinformatie en voortgang">' +
      backLinkHtml +
      '<div class="shell-topbar__meta">' +
      '<div class="shell-topbar__badges">' +
      '<span class="shell-topbar__brand" data-role="topbar-rocva-logo">' + getRocvaLogoHtml({ variant: 'light', compact: true }) + '</span>' +
      '<span data-role="topbar-app-icon">' + getAppIconHtml(mergedLesson.primaryEngine || mergedLesson.onderdeel, 24) + '</span>' +
      '<span class="shell-badge shell-badge--accent" data-role="topbar-track-badge">' + escapeHtml(trackBadgeText) + '</span>' +
      examBadge +
      '<span class="shell-badge">' + getUiIconHtml('clock', 14) + ' ' + escapeHtml(mergedLesson.durationMinutes || 90) + ' min</span>' +
      '</div>' +
      '<div class="shell-topbar__heading-row">' +
      '<h1 class="shell-topbar__title" data-role="topbar-title">' + escapeHtml(mergedLesson.title) + '</h1>' +
      '<p class="shell-topbar__subtitle" data-role="topbar-subtitle">' + escapeHtml(mergedLesson.subtitle) + '</p>' +
      '</div>' +
      '</div>' +
      '<div class="shell-hud" role="group" aria-label="Score en bediening">' +
      '<div class="shell-hud__metrics">' +
      '<div class="sandbox-hud-pill" data-role="sandbox-hud-pill"' + sandboxPillHiddenAttr + '>Vrije Oefenwerkplaats · Zonder beoordeling</div>' +
      '<div class="shell-metric" data-role="score-wrap"' + gradedMetricHiddenAttr + '>' +
      '<span class="shell-metric__label">Score</span>' +
      '<span class="shell-metric__value" data-metric="score" data-score="0" aria-live="polite">0%</span>' +
      '</div>' +
      '<div class="shell-metric" data-role="errors-wrap"' + gradedMetricHiddenAttr + '>' +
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
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-leescomfort" aria-expanded="false" aria-controls="o365-leescomfort-panel" aria-label="Leescomfort: grotere tekst en dyslexieweergave" title="Leescomfort">Aa</button>' +
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-shortcuts" aria-keyshortcuts="?" aria-expanded="false" aria-controls="o365-shortcuts-panel" aria-label="Sneltoetsen voor deze app (?)" title="Sneltoetsen (?)">?</button>' +
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-audio" aria-pressed="' + (audio.isMuted() ? 'true' : 'false') + '" aria-label="' + (audio.isMuted() ? 'Geluid inschakelen' : 'Geluid dempen') + '" title="' + (audio.isMuted() ? 'Geluid inschakelen' : 'Geluid dempen') + '" data-muted="' + (audio.isMuted() ? 'true' : 'false') + '">' +
      getUiIconHtml(audio.isMuted() ? 'sound-off' : 'sound-on', 18) + '</button>' +
      '<button type="button" class="shell-btn shell-btn--icon" data-action="toggle-fullscreen" aria-pressed="false" aria-label="Volledig scherm" title="Volledig scherm">' +
      getUiIconHtml('fullscreen', 18) + '</button>' +
      '</div></div></section>' +

      '<section id="o365-leescomfort-panel" class="leescomfort-panel no-print" data-panel="leescomfort" aria-label="Leescomfort en leesondersteuning" hidden>' +
      '<div class="leescomfort-panel__header">' +
      '<div class="leescomfort-panel__intro">' +
      '<h2 class="leescomfort-panel__title">Leescomfort</h2>' +
      '<p class="leescomfort-panel__desc">Pas de leesweergave van opdrachten en uitleg aan. De Microsoft 365-simulator blijft ongewijzigd.</p>' +
      '</div>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="close-leescomfort" aria-label="Sluit leescomfort">Sluiten</button>' +
      '</div>' +
      '<div class="leescomfort-panel__controls">' +
      '<button type="button" class="shell-btn leescomfort-switch" role="switch" data-reading-toggle="largeText" aria-checked="false">' +
      '<span class="leescomfort-switch__label">Grotere tekst</span>' +
      '<span class="leescomfort-switch__state" data-role="reading-state-largeText">Uit</span>' +
      '</button>' +
      '<button type="button" class="shell-btn leescomfort-switch" role="switch" data-reading-toggle="dyslexia" aria-checked="false">' +
      '<span class="leescomfort-switch__label">Dyslexievriendelijk lezen</span>' +
      '<span class="leescomfort-switch__state" data-role="reading-state-dyslexia">Uit</span>' +
      '</button>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="reset-reading-prefs">Standaard herstellen</button>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="replay-tour">? Uitleg: rondleiding tonen</button>' +
      '</div>' +
      '</section>' +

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

      '<section id="o365-shortcuts-panel" class="shell-modal no-print" data-panel="shortcuts" role="dialog" aria-modal="true" aria-labelledby="o365-shortcuts-title" hidden>' +
      '<div class="shell-modal__backdrop" data-role="shortcuts-backdrop"></div>' +
      '<div class="shell-modal__dialog" tabindex="-1">' +
      '<div class="shell-modal__header">' +
      '<h2 id="o365-shortcuts-title" data-role="shortcuts-title">Sneltoetsen voor deze app</h2>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="close-shortcuts" aria-label="Sluit sneltoetsen">Sluiten</button>' +
      '</div>' +
      '<div class="shell-modal__body" data-role="shortcuts-body"></div>' +
      '<div class="shortcuts-modal__footer">' +
      '<div class="shortcuts-modal__global" data-role="shortcuts-global"></div>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="replay-tour">3-stappen rondleiding (? Uitleg)</button>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<div class="mission-tabs-row no-print">' +
      '<div class="mission-tabs" role="tablist" aria-label="Praktische opdrachten">' + tabsHtml + '</div>' +
      '<button type="button" class="shell-btn shell-sidebar-toggle" data-action="toggle-sidebar" aria-expanded="true" aria-controls="o365-shell-sidebar" aria-pressed="false" title="Klap opdrachtzijbalk in voor meer schermruimte">Meer schermruimte</button>' +
      '</div>' +

      '<div class="shell-workspace" data-sidebar-collapsed="false">' +
      '<aside id="o365-shell-sidebar" class="shell-sidebar" aria-label="Opdrachtbeschrijving en controlelijst">' +
      '<section id="o365-tour-card" class="shell-tour-card no-print" data-panel="tour" aria-label="Korte rondleiding in 3 stappen" hidden>' +
      '<span class="shell-tour-card__eyebrow" data-role="tour-step-badge">Rondleiding · Stap 1 van 3</span>' +
      '<h2 class="shell-tour-card__title" data-role="tour-title"></h2>' +
      '<p class="shell-tour-card__text" data-role="tour-text"></p>' +
      '<div class="shell-tour-card__actions">' +
      '<button type="button" class="shell-btn shell-btn--primary shell-tour-card__next" data-action="tour-next">Volgende (1/3)</button>' +
      '<button type="button" class="shell-btn shell-btn--ghost shell-tour-card__dismiss" data-action="tour-dismiss">Overslaan</button>' +
      '</div>' +
      '</section>' +
      sandboxSwitcherHtml +
      '<div class="practice-mode-bar" data-role="practice-mode-bar"' + gradedMetricHiddenAttr + '>' +
      '<div class="practice-mode-bar__info">' +
      '<span class="practice-mode-bar__pill" data-role="practice-mode-label">Oefenmodus</span>' +
      '<span class="practice-mode-bar__sub" data-role="practice-mode-sub">Met stapsgewijze begeleiding</span>' +
      '</div>' +
      '<div class="practice-mode-bar__controls">' +
      '<button type="button" class="practice-mode-bar__toggle" data-action="toggle-practice-mode" aria-pressed="' + (state.practiceMode === 'independent' ? 'true' : 'false') + '">' +
      '<span data-role="practice-mode-btn-text">' + (state.practiceMode === 'independent' ? 'Oefenhulp aan' : 'Zelfstandig') + '</span>' +
      '</button>' +
      '<button type="button" class="shell-btn shell-btn--sm shell-sidebar-help-btn no-print" data-action="replay-tour" aria-label="Uitleg: toon de 3-stappen rondleiding" title="3-stappen rondleiding tonen">? Uitleg</button>' +
      '</div>' +
      '</div>' +
      '<div class="mission-briefing">' +
      '<div class="mission-briefing__eyebrow-row">' +
      '<span class="mission-briefing__eyebrow" data-role="mission-eyebrow">' + escapeHtml(eyebrowText) + '</span>' +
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
      '<div class="sector-context-card" data-role="sector-context-card" hidden></div>' +
      '<div class="mission-norm-live" data-role="mission-norm-pill" data-norm-status="ok" aria-live="polite"' + gradedMetricHiddenAttr + '>' + escapeHtml(initialNormText) + '</div>' +
      '<button type="button" class="shell-btn mission-briefing__speech-btn no-print" data-action="toggle-speech" data-speech-scope="briefing" aria-pressed="false"' + speechHiddenAttr + '>' +
      getSpeakerIconHtml(16) + ' <span data-role="speech-btn-label">Lees opdracht voor</span></button>' +
      '<button type="button" class="shell-mobile-jump" data-action="jump-to-simulator">Direct naar simulator ↓</button>' +
      '</div>' +
      '<div class="mission-checklist" data-role="checklist-card">' +
      '<div class="mission-checklist__header">' +
      '<h3 class="mission-checklist__heading">' +
      '<span>' + escapeHtml(checklistHeadingText) + '</span>' +
      '<span class="mission-checklist__counter" data-role="checklist-counter" aria-live="polite">0 van 0 stappen klaar</span>' +
      '</h3>' +
      '<button type="button" class="shell-btn shell-btn--sm mission-checklist__speech-btn no-print" data-action="toggle-speech" data-speech-scope="checklist" aria-pressed="false" aria-label="Lees controlelijst voor" title="Lees controlelijst voor"' + speechHiddenAttr + '>' +
      getSpeakerIconHtml(15) + ' <span data-role="speech-btn-label">Lees lijst voor</span></button>' +
      '</div>' +
      '<div class="mission-checklist__progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Voortgang controlelijst" data-role="checklist-progress">' +
      '<div class="mission-checklist__progress-bar" data-role="checklist-progress-bar" style="width: 0%;"></div>' +
      '</div>' +
      '<ul class="checklist-list" data-role="checklist"></ul>' +
      '</div>' +
      (isSandbox
        ? '<section class="sandbox-bpv-card no-print" data-panel="sandbox-bpv-card" aria-label="BPV-transferkaart voor stagegesprek" hidden>' +
          '<div class="sandbox-bpv-card__head">' +
          '<span class="sandbox-bpv-card__badge">BPV-Transfer · Na Week 4</span>' +
          '<h3 class="sandbox-bpv-card__title" data-role="sandbox-bpv-title">BPV-Stageproduct</h3>' +
          '</div>' +
          '<p class="sandbox-bpv-card__deliverable" data-role="sandbox-bpv-deliverable"></p>' +
          '<ul class="sandbox-bpv-card__prompts" data-role="sandbox-bpv-prompts"></ul>' +
          '<label class="sandbox-bpv-card__label" for="o365-sandbox-bpv-note">Jouw voorbereiding voor het stagegesprek (lokaal, geen beoordeling)</label>' +
          '<textarea id="o365-sandbox-bpv-note" class="sandbox-bpv-card__note" data-input="sandbox-bpv-note" rows="3" maxlength="500" placeholder="Noteer hier wat je op jouw leerbedrijf wilt bespreken of aanpassen..."></textarea>' +
          '<div class="sandbox-bpv-card__actions">' +
          '<button type="button" class="shell-btn shell-btn--secondary" data-action="sandbox-bpv-copy">Kopieer voor stagegesprek</button>' +
          '<button type="button" class="shell-btn shell-btn--primary" data-action="sandbox-bpv-print">' + getUiIconHtml('printer', 16) + ' Print BPV-kaart (A4)</button>' +
          '</div>' +
          '</section>'
        : '') +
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
      '<button type="button" class="shell-btn mission-hint__spotlight-btn no-print" data-action="spotlight-hint" hidden>Wijs aan in het lint</button>' +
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
      '<div class="focus-progress-bar no-print" data-panel="focus-progress" hidden>' +
      '<div class="focus-progress-bar__info">' +
      '<strong class="focus-progress-bar__title" data-role="focus-mission-title"></strong>' +
      '<span class="shell-badge shell-badge--accent focus-progress-bar__badge" data-role="focus-progress-badge">0/0 klaar</span>' +
      '<span class="focus-progress-bar__next" data-role="focus-next-step" hidden></span>' +
      '</div>' +
      '<button type="button" class="shell-btn shell-btn--primary focus-progress-bar__expand" data-action="expand-sidebar">Toon opdrachtzijbalk</button>' +
      '</div>' +
      '<div id="o365-draft-restored" class="draft-restored-bar no-print" data-panel="draft-restored" role="status" hidden>' +
      '<p class="draft-restored-bar__text" data-role="draft-restored-text"></p>' +
      '<div class="draft-restored-bar__actions">' +
      '<button type="button" class="shell-btn" data-action="discard-draft">Opnieuw beginnen</button>' +
      '<button type="button" class="shell-btn shell-btn--ghost" data-action="dismiss-draft-banner">Sluiten</button>' +
      '</div>' +
      '</div>' +
      '<div id="o365-reset-confirm" class="reset-confirm-bar no-print" data-panel="reset-confirm" role="alert" hidden>' +
      '<p class="reset-confirm-bar__text" data-role="reset-confirm-text"></p>' +
      '<div class="reset-confirm-bar__actions">' +
      '<button type="button" class="shell-btn shell-btn--primary" data-action="confirm-reset">Ja, opnieuw beginnen</button>' +
      '<button type="button" class="shell-btn" data-action="cancel-reset">Behouden</button>' +
      '</div>' +
      '</div>' +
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
                '<button type="button" class="win11-winbtn win11-winbtn--snap" data-win11-action="toggle-snap" aria-label="Windows 11 Snap-indelingen" aria-expanded="false" aria-controls="o365-win11-snap-popover" title="Windows 11 Snap-indelingen">⊞</button>' +
                '<button type="button" class="win11-winbtn win11-winbtn--close" data-win11-action="close" aria-label="Venster sluiten" title="Venster minimaliseren naar bureaublad">✕</button>' +
              '</div>' +
            '</div>' +
            '<div class="simulator-host" data-simulator-engine="' + escapeHtml(mergedLesson.primaryEngine || mergedLesson.onderdeel) + '" data-mission-id=""></div>' +
          '</div>' +
          '<div id="o365-win11-snap-popover" class="win11-snap-popover" data-win11-role="snap-popover" role="region" aria-label="Windows 11 Snap-indelingen" hidden>' +
            '<div class="win11-snap-popover__head">' +
              '<span class="win11-snap-popover__title">Snap-indelingen (Windows 11)</span>' +
            '</div>' +
            '<div class="win11-snap-grid">' +
              '<button type="button" class="win11-snap-option" data-win11-snap="standard" aria-pressed="true">' +
                '<span class="win11-snap-option__diagram win11-snap-option__diagram--standard" aria-hidden="true"><span class="win11-snap-option__pane"></span><span class="win11-snap-option__pane win11-snap-option__pane--primary"></span></span>' +
                '<span class="win11-snap-option__copy"><span class="win11-snap-option__label">Standaard venster</span><span class="win11-snap-option__sub">Opdrachtzijbalk en werkvenster naast elkaar</span></span>' +
              '</button>' +
              '<button type="button" class="win11-snap-option" data-win11-snap="wide" aria-pressed="false">' +
                '<span class="win11-snap-option__diagram win11-snap-option__diagram--wide" aria-hidden="true"><span class="win11-snap-option__pane win11-snap-option__pane--primary"></span></span>' +
                '<span class="win11-snap-option__copy"><span class="win11-snap-option__label">Breed werkvenster (Focus)</span><span class="win11-snap-option__sub">Zijbalk ingeklapt voor extra breed werkblad</span></span>' +
              '</button>' +
              '<button type="button" class="win11-snap-option" data-win11-snap="maximized" aria-pressed="false">' +
                '<span class="win11-snap-option__diagram win11-snap-option__diagram--maximized" aria-hidden="true"><span class="win11-snap-option__pane win11-snap-option__pane--primary"></span></span>' +
                '<span class="win11-snap-option__copy"><span class="win11-snap-option__label">Volledig bureaubladvenster</span><span class="win11-snap-option__sub">Maximaliseer het actieve Microsoft 365-venster</span></span>' +
              '</button>' +
            '</div>' +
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
          '<div id="o365-win11-clipboard-flyout" class="win11-flyout win11-flyout--clipboard" data-win11-role="clipboard-flyout" role="region" aria-label="Windows-klembordgeschiedenis" hidden>' +
            '<div class="win11-flyout__head">' +
              '<span class="win11-flyout__title">📋 Windows-klembord (Alt+V)</span>' +
              '<div class="win11-flyout__head-actions">' +
                '<button type="button" class="win11-flyout__btn" data-win11-action="clear-clipboard">Wissen</button>' +
                '<button type="button" class="win11-flyout__btn" data-win11-action="close-clipboard">Sluiten</button>' +
              '</div>' +
            '</div>' +
            '<p class="win11-flyout__hint">Kopieer met <kbd>Ctrl+C</kbd> of tik op de kopieerknop hieronder (sneltoets <kbd>Alt+V</kbd>) en plak direct in het actieve werkveld.</p>' +
            '<button type="button" class="win11-clip-capture-btn" data-action="win-clip-capture">Kopieer selectie / actief veld</button>' +
            '<ul class="win11-clip-list" data-win11-role="clipboard-list"></ul>' +
          '</div>' +
          '<div id="o365-win11-tray-flyout" class="win11-flyout win11-flyout--tray" data-win11-role="tray-flyout" role="region" aria-label="Windows 11 snelle instellingen" hidden>' +
            '<div class="win11-flyout__head">' +
              '<span class="win11-flyout__title">Windows 11 Snelle instellingen</span>' +
              '<div class="win11-flyout__head-actions">' +
                '<button type="button" class="win11-flyout__btn" data-win11-action="close-tray">Sluiten</button>' +
              '</div>' +
            '</div>' +
            '<div class="win11-tray-quickgrid">' +
              '<button type="button" class="win11-tray-toggle" data-win11-tray-act="toggle-sound" aria-pressed="' + (audio.isMuted() ? 'false' : 'true') + '">' +
                '<span class="win11-tray-toggle__label">Geluid</span>' +
                '<span class="win11-tray-toggle__state" data-win11-role="tray-sound-state">' + (audio.isMuted() ? 'Gedempt' : 'Aan') + '</span>' +
              '</button>' +
              '<button type="button" class="win11-tray-toggle" data-win11-tray-act="toggle-large-text" aria-pressed="false">' +
                '<span class="win11-tray-toggle__label">Grotere tekst</span>' +
                '<span class="win11-tray-toggle__state" data-win11-role="tray-large-state">Uit</span>' +
              '</button>' +
              '<button type="button" class="win11-tray-toggle" data-win11-tray-act="toggle-dyslexia" aria-pressed="false">' +
                '<span class="win11-tray-toggle__label">Dyslexie-leesstand</span>' +
                '<span class="win11-tray-toggle__state" data-win11-role="tray-dyslexia-state">Uit</span>' +
              '</button>' +
              '<button type="button" class="win11-tray-toggle" data-win11-tray-act="toggle-wide-window" aria-pressed="false">' +
                '<span class="win11-tray-toggle__label">Breed werkvenster</span>' +
                '<span class="win11-tray-toggle__state" data-win11-role="tray-wide-state">Standaard</span>' +
              '</button>' +
              '<button type="button" class="win11-tray-toggle win11-tray-toggle--full" data-win11-tray-act="open-clipboard">' +
                '<span class="win11-tray-toggle__label">📋 Open Windows-klembord (Alt+V)</span>' +
                '<span class="win11-tray-toggle__state" data-win11-role="tray-clip-count">' + initialClipCount + '</span>' +
              '</button>' +
            '</div>' +
            '<div class="win11-tray-tiles">' +
              '<div class="win11-tray-tile"><span class="win11-tray-tile__label">Wi-Fi · Eduroam</span><span class="win11-tray-tile__val">Verbonden</span></div>' +
              '<div class="win11-tray-tile"><span class="win11-tray-tile__label">OneDrive Cloud</span><span class="win11-tray-tile__val">Gesynchroniseerd</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="win11-toast" data-win11-role="toast" role="status" aria-live="polite" hidden>' +
            '<div class="win11-toast__body">' +
              '<strong class="win11-toast__title" data-win11-role="toast-title"></strong>' +
              '<span class="win11-toast__text" data-win11-role="toast-text"></span>' +
            '</div>' +
            '<button type="button" class="win11-toast__close" data-win11-action="dismiss-toast" aria-label="Melding sluiten" title="Melding sluiten">✕</button>' +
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
            '<button type="button" class="win11-tb-btn win11-tb-btn--clipboard" data-win11-action="toggle-clipboard" aria-label="Windows-klembordgeschiedenis openen (Alt+V)" aria-keyshortcuts="Alt+V" aria-expanded="false" aria-controls="o365-win11-clipboard-flyout" title="Windows-klembord (Alt+V)">' +
              '<span aria-hidden="true">📋</span><span class="win11-tb-clip-label">Klembord</span><span class="win11-tb-clip-count" data-win11-role="tb-clip-count">' + initialClipCount + '</span>' +
            '</button>' +
          '</div>' +
          '<div class="win11-taskbar__tray">' +
            '<button type="button" class="win11-tray-btn" data-win11-action="toggle-tray" aria-label="Windows 11 systeemvak en synchronisatiestatus" aria-expanded="false" aria-controls="o365-win11-tray-flyout" title="Windows 11 systeemvak">' +
              '<span class="win11-tray-icons" aria-hidden="true">' +
                '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M6.5 18h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 7.5 4 4 0 0 0 6.5 18z" fill="#0078D4"/></svg>' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor"/></svg>' +
              '</span>' +
              '<span class="win11-clock"><span data-win11-role="clock-time">10:15</span><span data-win11-role="clock-date">02-12-2026</span></span>' +
            '</button>' +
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
      (!modes.isLocked && !modes.isEmbed && !isSandbox && mergedLesson.isExam && examVariantsApi && examVariantsApi.hasVariantB(mergedLesson.id)
        ? '<a class="shell-btn shell-btn--secondary no-print" data-portal-only="true" data-action="retry-variant-switch" href="' +
          escapeHtml(
            root +
            'les.html?id=' +
            encodeURIComponent(mergedLesson.id) +
            (activeExamVariant === 'B' ? '' : '&variant=B') +
            (activeSectorId && activeSectorId !== 'algemeen' ? '&sector=' + encodeURIComponent(activeSectorId) : '')
          ) +
          '">' +
          (activeExamVariant === 'B' ? 'Herkans met Variant A (Standaard)' : 'Herkans met Variant B (nieuwe dataset)') +
          '</a>'
        : '') +
      '</div>' +
      '</section>' +

      '<section class="debrief-panel no-print" data-panel="debrief" aria-label="Terugblik en BPV-zelfcheck" hidden>' +
      '<div class="debrief-card">' +
      '<div class="debrief-card__header">' +
      '<h2 class="debrief-card__title">Terugblik &amp; BPV-zelfcheck</h2>' +
      '<span class="debrief-card__saved" data-role="bpv-saved-status" aria-live="polite"></span>' +
      '</div>' +
      '<div class="debrief-scorecard" data-role="debrief-scorecard"></div>' +
      '<div class="debrief-norm-compare" data-role="debrief-norm-compare"></div>' +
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
      debriefNextWeekHtml +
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
      '<div><dt>Niveau &amp; Onderdeel</dt><dd data-role="cert-track">' + escapeHtml('MBO Niveau ' + mergedLesson.level + ' · ' + mergedLesson.onderdeelLabel + ' (Week ' + mergedLesson.week + (activeExamVariant === 'B' ? ' · Variant B' : '') + ')') + '</dd></div>' +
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
      nextWeekLinkHtml +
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
      '</section>' +
      (isSandbox
        ? '<section class="sandbox-bpv-print" data-panel="sandbox-bpv-print" aria-hidden="true"></section>'
        : '');

    const sectorContextCardEl = appEl.querySelector('[data-role="sector-context-card"]');
    const sandboxBpvCardEl = appEl.querySelector('[data-panel="sandbox-bpv-card"]');
    const sandboxBpvTitleEl = appEl.querySelector('[data-role="sandbox-bpv-title"]');
    const sandboxBpvDeliverableEl = appEl.querySelector('[data-role="sandbox-bpv-deliverable"]');
    const sandboxBpvPromptsEl = appEl.querySelector('[data-role="sandbox-bpv-prompts"]');
    const sandboxBpvNoteEl = appEl.querySelector('[data-input="sandbox-bpv-note"]');
    const sandboxBpvCopyBtn = appEl.querySelector('[data-action="sandbox-bpv-copy"]');
    const sandboxBpvPrintBtn = appEl.querySelector('[data-action="sandbox-bpv-print"]');
    const sandboxBpvPrintPanel = appEl.querySelector('[data-panel="sandbox-bpv-print"]');

    const scoreEl = appEl.querySelector('[data-metric="score"]');
    const scoreWrapEl = appEl.querySelector('[data-role="score-wrap"]');
    const errorsEl = appEl.querySelector('[data-metric="errors"]');
    const errorsWrapEl = appEl.querySelector('[data-role="errors-wrap"]');
    const lesplanBtn = appEl.querySelector('[data-action="toggle-lesplan"]');
    const lesplanPanel = appEl.querySelector('[data-panel="lesplan"]');
    const leescomfortBtn = appEl.querySelector('[data-action="toggle-leescomfort"]');
    const leescomfortPanel = appEl.querySelector('[data-panel="leescomfort"]');
    const closeLeescomfortBtn = appEl.querySelector('[data-action="close-leescomfort"]');
    const resetReadingPrefsBtn = appEl.querySelector('[data-action="reset-reading-prefs"]');
    const readingLargeToggleBtn = appEl.querySelector('[data-reading-toggle="largeText"]');
    const readingDyslexiaToggleBtn = appEl.querySelector('[data-reading-toggle="dyslexia"]');
    const readingLargeStateEl = appEl.querySelector('[data-role="reading-state-largeText"]');
    const readingDyslexiaStateEl = appEl.querySelector('[data-role="reading-state-dyslexia"]');
    const shortcutsBtn = appEl.querySelector('[data-action="toggle-shortcuts"]');
    const shortcutsModal = appEl.querySelector('[data-panel="shortcuts"]');
    const shortcutsDialog = shortcutsModal ? shortcutsModal.querySelector('.shell-modal__dialog') : null;
    const shortcutsTitleEl = appEl.querySelector('[data-role="shortcuts-title"]');
    const shortcutsBodyEl = appEl.querySelector('[data-role="shortcuts-body"]');
    const shortcutsGlobalEl = appEl.querySelector('[data-role="shortcuts-global"]');
    const workspaceEl = appEl.querySelector('.shell-workspace');
    const sidebarToggleBtn = appEl.querySelector('[data-action="toggle-sidebar"]');
    const focusProgressBar = appEl.querySelector('[data-panel="focus-progress"]');
    const focusMissionTitleEl = appEl.querySelector('[data-role="focus-mission-title"]');
    const focusProgressBadgeEl = appEl.querySelector('[data-role="focus-progress-badge"]');
    const focusNextStepEl = appEl.querySelector('[data-role="focus-next-step"]');
    const expandSidebarBtn = appEl.querySelector('[data-action="expand-sidebar"]');
    const tourCardEl = appEl.querySelector('[data-panel="tour"]');
    const tourStepBadgeEl = appEl.querySelector('[data-role="tour-step-badge"]');
    const tourTitleEl = appEl.querySelector('[data-role="tour-title"]');
    const tourTextEl = appEl.querySelector('[data-role="tour-text"]');
    const tourNextBtn = appEl.querySelector('[data-action="tour-next"]');
    const tourDismissBtn = appEl.querySelector('[data-action="tour-dismiss"]');
    const briefingSpeechBtn = appEl.querySelector('[data-action="toggle-speech"][data-speech-scope="briefing"]');
    const checklistSpeechBtn = appEl.querySelector('[data-action="toggle-speech"][data-speech-scope="checklist"]');
    const draftRestoredBar = appEl.querySelector('[data-panel="draft-restored"]');
    const draftRestoredTextEl = appEl.querySelector('[data-role="draft-restored-text"]');
    const discardDraftBtn = appEl.querySelector('[data-action="discard-draft"]');
    const dismissDraftBannerBtn = appEl.querySelector('[data-action="dismiss-draft-banner"]');
    const resetConfirmBar = appEl.querySelector('[data-panel="reset-confirm"]');
    const resetConfirmTextEl = appEl.querySelector('[data-role="reset-confirm-text"]');
    const confirmResetBtn = appEl.querySelector('[data-action="confirm-reset"]');
    const cancelResetBtn = appEl.querySelector('[data-action="cancel-reset"]');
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
    const missionEyebrowEl = appEl.querySelector('[data-role="mission-eyebrow"]');
    const missionTitleEl = appEl.querySelector('[data-role="mission-title"]');
    const missionSituatieWrapEl = appEl.querySelector('[data-role="mission-situatie-wrap"]');
    const missionSituatieEl = appEl.querySelector('[data-role="mission-situatie"]');
    const missionDoelEl = appEl.querySelector('[data-role="mission-doel"]');
    const missionLeerdoelStripEl = appEl.querySelector('[data-role="mission-leerdoel-strip"]');
    const missionLeerdoelEl = appEl.querySelector('[data-role="mission-leerdoel"]');
    const missionNormBadgeEl = appEl.querySelector('[data-role="mission-norm-badge"]');
    const missionNormPillEl = appEl.querySelector('[data-role="mission-norm-pill"]');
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
    const spotlightBtn = appEl.querySelector('[data-action="spotlight-hint"]');
    const hintLadderActionsEl = appEl.querySelector('[data-role="hint-ladder-actions"]');
    const errorLogWrap = appEl.querySelector('[data-role="error-log-wrap"]');
    const errorLogBtn = appEl.querySelector('[data-action="toggle-error-log"]');
    const errorLogLabelEl = appEl.querySelector('[data-role="error-log-label"]');
    const errorLogBody = appEl.querySelector('[data-role="error-log-body"]');
    const errorLogListEl = appEl.querySelector('[data-role="error-log-list"]');
    const errorRecoveryNudgeEl = appEl.querySelector('[data-role="error-recovery-nudge"]');
    const errorLogActionsEl = appEl.querySelector('[data-role="error-log-actions"]');
    const jumpToSimBtn = appEl.querySelector('[data-action="jump-to-simulator"]');
    const jumpToChecklistBtn = appEl.querySelector('[data-action="jump-to-checklist"]');
    const feedbackEl = appEl.querySelector('[data-role="feedback"]');
    const simulatorHost = appEl.querySelector('.simulator-host');
    const winDesktopEl = appEl.querySelector('[data-win11-desktop="true"]');
    const winWindowEl = appEl.querySelector('[data-win11-role="window"]');
    const winShortcutsEl = appEl.querySelector('[data-win11-role="desktop-shortcuts"]');
    const winStartMenuEl = appEl.querySelector('[data-win11-role="startmenu"]');
    const winSnapPopoverEl = appEl.querySelector('[data-win11-role="snap-popover"]');
    const winClipFlyoutEl = appEl.querySelector('[data-win11-role="clipboard-flyout"]');
    const winClipListEl = appEl.querySelector('[data-win11-role="clipboard-list"]');
    const winClipCaptureBtn = appEl.querySelector('[data-action="win-clip-capture"]');
    const winTbClipCountEl = appEl.querySelector('[data-win11-role="tb-clip-count"]');
    const winTrayFlyoutEl = appEl.querySelector('[data-win11-role="tray-flyout"]');
    const winTrayClipCountEl = appEl.querySelector('[data-win11-role="tray-clip-count"]');
    const winToastEl = appEl.querySelector('[data-win11-role="toast"]');
    const winToastTitleEl = appEl.querySelector('[data-win11-role="toast-title"]');
    const winToastTextEl = appEl.querySelector('[data-win11-role="toast-text"]');
    const winIconEl = appEl.querySelector('[data-win11-role="win-icon"]');
    const winTitleEl = appEl.querySelector('[data-win11-role="win-title"]');
    const winShortcutIconEl = appEl.querySelector('[data-win11-role="shortcut-icon"]');
    const winShortcutLabelEl = appEl.querySelector('[data-win11-role="shortcut-label"]');
    const winClockTimeEl = appEl.querySelector('[data-win11-role="clock-time"]');
    const winClockDateEl = appEl.querySelector('[data-win11-role="clock-date"]');
    const topbarAppIcon = appEl.querySelector('[data-role="topbar-app-icon"]');
    const topbarTrackBadgeEl = appEl.querySelector('[data-role="topbar-track-badge"]');
    const topbarTitleEl = appEl.querySelector('[data-role="topbar-title"]');
    const topbarSubtitleEl = appEl.querySelector('[data-role="topbar-subtitle"]');
    const sandboxSwitcherEl = appEl.querySelector('[data-role="sandbox-switcher"]');
    const sandboxPresetsEl = appEl.querySelector('[data-role="sandbox-presets"]');
    const retryBanner = appEl.querySelector('[data-panel="retry-banner"]');
    const retryTextEl = appEl.querySelector('[data-role="retry-text"]');
    const debriefPanel = appEl.querySelector('[data-panel="debrief"]');
    const debriefScorecardEl = appEl.querySelector('[data-role="debrief-scorecard"]');
    const debriefNormCompareEl = appEl.querySelector('[data-role="debrief-norm-compare"]');
    const debriefLeerdoelenEl = appEl.querySelector('[data-role="debrief-leerdoelen"]');
    const debriefMosRefsEl = appEl.querySelector('[data-role="debrief-mos-refs"]');
    const debriefErrorsEl = appEl.querySelector('[data-role="debrief-errors"]');
    const debriefBpvWrapEl = appEl.querySelector('[data-role="debrief-bpv-wrap"]');
    const debriefBpvListEl = appEl.querySelector('[data-role="debrief-bpv-list"]');
    const debriefActionsEl = appEl.querySelector('[data-role="debrief-actions"]');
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
      const notes = [];
      for (let i = 0; i < questions.length; i += 1) {
        const entry = bpvReflectionState.items[String(i)];
        if (entry && entry.status === 'mastered') {
          mastered += 1;
        } else if (entry && entry.status === 'practice') {
          practice += 1;
        }
        const cleanNote = entry ? safeString(entry.note).replace(/\s+/g, ' ').trim() : '';
        if (cleanNote) {
          notes.push(cleanNote);
        }
      }
      const sp = global.O365 && global.O365.SectorProfiles;
      const sectorProfile =
        activeSectorId && activeSectorId !== 'algemeen' && sp && typeof sp.getSectorProfile === 'function'
          ? sp.getSectorProfile(activeSectorId)
          : null;
      const sectorPrefix = sectorProfile ? 'Sectordomein: ' + sectorProfile.shortLabel + ' · ' : '';

      if (mastered === 0 && practice === 0 && notes.length === 0) {
        if (sectorProfile) {
          certBpvSummaryEl.textContent = 'Sectordomein: ' + sectorProfile.label + '.';
          certBpvSummaryEl.hidden = false;
        } else {
          certBpvSummaryEl.hidden = true;
        }
        return;
      }
      let baseText = '';
      if (mastered > 0 || practice > 0) {
        baseText =
          sectorPrefix +
          'BPV-zelfcheck ingevuld: ' +
          mastered +
          ' van ' +
          questions.length +
          ' beheerst' +
          (practice > 0 ? ' · ' + practice + ' nog oefenen op stage' : ' · klaar voor stage/werkplek');
      } else {
        baseText = sectorPrefix + 'BPV-zelfcheck ingevuld';
      }
      if (notes.length > 0) {
        const focusPrefix = ' · Stagefocus: ';
        const maxFocusChars = 110 - focusPrefix.length - 1;
        const joinedNotes = notes.join('; ');
        const clippedNotes =
          joinedNotes.length > maxFocusChars
            ? joinedNotes.slice(0, maxFocusChars - 1).trimEnd() + '…'
            : joinedNotes;
        certBpvSummaryEl.textContent = baseText + focusPrefix + clippedNotes + '.';
      } else {
        certBpvSummaryEl.textContent = baseText + '.';
      }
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

    function syncWinTrayDom() {
      if (!winTrayFlyoutEl) {
        return;
      }
      const muted = audio.isMuted();
      const soundBtn = winTrayFlyoutEl.querySelector('[data-win11-tray-act="toggle-sound"]');
      const soundStateEl = winTrayFlyoutEl.querySelector('[data-win11-role="tray-sound-state"]');
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', muted ? 'false' : 'true');
      }
      if (soundStateEl) {
        soundStateEl.textContent = muted ? 'Gedempt' : 'Aan';
      }
      const largeBtn = winTrayFlyoutEl.querySelector('[data-win11-tray-act="toggle-large-text"]');
      const largeStateEl = winTrayFlyoutEl.querySelector('[data-win11-role="tray-large-state"]');
      if (largeBtn) {
        largeBtn.setAttribute('aria-pressed', readingPrefs.largeText ? 'true' : 'false');
      }
      if (largeStateEl) {
        largeStateEl.textContent = readingPrefs.largeText ? 'Aan' : 'Uit';
      }
      const dysBtn = winTrayFlyoutEl.querySelector('[data-win11-tray-act="toggle-dyslexia"]');
      const dysStateEl = winTrayFlyoutEl.querySelector('[data-win11-role="tray-dyslexia-state"]');
      if (dysBtn) {
        dysBtn.setAttribute('aria-pressed', readingPrefs.dyslexia ? 'true' : 'false');
      }
      if (dysStateEl) {
        dysStateEl.textContent = readingPrefs.dyslexia ? 'Aan' : 'Uit';
      }
      const wideBtn = winTrayFlyoutEl.querySelector('[data-win11-tray-act="toggle-wide-window"]');
      const wideStateEl = winTrayFlyoutEl.querySelector('[data-win11-role="tray-wide-state"]');
      if (wideBtn) {
        wideBtn.setAttribute('aria-pressed', sidebarCollapsed ? 'true' : 'false');
      }
      if (wideStateEl) {
        wideStateEl.textContent = sidebarCollapsed ? 'Actief' : 'Standaard';
      }
    }

    function syncLeescomfortDom() {
      if (readingLargeToggleBtn) {
        readingLargeToggleBtn.setAttribute('aria-checked', readingPrefs.largeText ? 'true' : 'false');
      }
      if (readingDyslexiaToggleBtn) {
        readingDyslexiaToggleBtn.setAttribute('aria-checked', readingPrefs.dyslexia ? 'true' : 'false');
      }
      if (readingLargeStateEl) {
        readingLargeStateEl.textContent = readingPrefs.largeText ? 'Aan' : 'Uit';
      }
      if (readingDyslexiaStateEl) {
        readingDyslexiaStateEl.textContent = readingPrefs.dyslexia ? 'Aan' : 'Uit';
      }
      if (leescomfortBtn) {
        const anyActive = Boolean(readingPrefs.largeText || readingPrefs.dyslexia);
        leescomfortBtn.setAttribute('data-reading-active', anyActive ? 'true' : 'false');
      }
      syncWinTrayDom();
    }

    function applyCurrentReadingPrefs(prefs) {
      const clean = {
        largeText: Boolean(prefs && prefs.largeText),
        dyslexia: Boolean(prefs && prefs.dyslexia),
      };
      readingPrefs = clean;
      const doc = typeof document !== 'undefined' ? document : null;
      if (storage && typeof storage.applyReadingPrefsToDocument === 'function') {
        storage.applyReadingPrefsToDocument(clean, doc);
      } else if (global.O365 && typeof global.O365.applyReadingPrefsToDocument === 'function') {
        global.O365.applyReadingPrefsToDocument(clean, doc);
      } else if (doc && doc.documentElement) {
        if (clean.largeText) {
          doc.documentElement.setAttribute('data-reading-large', 'true');
        } else {
          doc.documentElement.removeAttribute('data-reading-large');
        }
        if (clean.dyslexia) {
          doc.documentElement.setAttribute('data-reading-dyslexia', 'true');
        } else {
          doc.documentElement.removeAttribute('data-reading-dyslexia');
        }
      }
      syncLeescomfortDom();
    }

    function setLeescomfortOpen(isOpen, restoreFocus) {
      if (!leescomfortPanel) {
        return;
      }
      const open = Boolean(isOpen);
      leescomfortPanel.hidden = !open;
      if (leescomfortBtn) {
        leescomfortBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!open && restoreFocus && typeof leescomfortBtn.focus === 'function') {
          leescomfortBtn.focus();
        }
      }
    }

    function clearSpotlight() {
      if (spotlightTimer !== null && typeof clearTimeout === 'function') {
        clearTimeout(spotlightTimer);
      }
      spotlightTimer = null;
      if (spotlightEl && spotlightEl.classList) {
        spotlightEl.classList.remove('o365-spotlight-pulse');
      }
      spotlightEl = null;
    }

    function syncFocusProgressBar(missionState) {
      const m = missionState || state.missions[state.activeIndex];
      if (!focusProgressBar) {
        return;
      }
      focusProgressBar.hidden = !sidebarCollapsed;
      if (!m) {
        return;
      }
      const prog = getChecklistProgress(m);
      if (focusMissionTitleEl) {
        focusMissionTitleEl.textContent = m.title;
      }
      if (focusProgressBadgeEl) {
        focusProgressBadgeEl.textContent = prog.completed + '/' + prog.total + ' klaar';
      }
      if (focusNextStepEl) {
        const showNext = Boolean(
          state.practiceMode !== 'independent' && !m.completed && prog.nextId !== null && prog.nextLabel
        );
        focusNextStepEl.hidden = !showNext;
        focusNextStepEl.textContent = showNext ? 'Volgende: ' + prog.nextLabel : '';
      }
    }

    function setSidebarCollapsed(collapsed, restoreFocus) {
      sidebarCollapsed = Boolean(collapsed);
      appEl.setAttribute('data-sidebar-collapsed', sidebarCollapsed ? 'true' : 'false');
      if (workspaceEl) {
        workspaceEl.setAttribute('data-sidebar-collapsed', sidebarCollapsed ? 'true' : 'false');
      }
      syncFocusProgressBar();
      syncWinTrayDom();
      if (sidebarToggleBtn) {
        sidebarToggleBtn.setAttribute('aria-expanded', sidebarCollapsed ? 'false' : 'true');
        sidebarToggleBtn.setAttribute('aria-pressed', sidebarCollapsed ? 'true' : 'false');
        sidebarToggleBtn.textContent = sidebarCollapsed ? 'Toon opdrachtzijbalk' : 'Meer schermruimte';
        if (!sidebarCollapsed && restoreFocus && typeof sidebarToggleBtn.focus === 'function') {
          sidebarToggleBtn.focus();
        }
      }
      if (sidebarCollapsed && restoreFocus && expandSidebarBtn && typeof expandSidebarBtn.focus === 'function') {
        expandSidebarBtn.focus();
      }
    }

    function clearTourFocus() {
      if (tourFocusedEl && tourFocusedEl.classList) {
        tourFocusedEl.classList.remove('is-tour-focus');
      }
      tourFocusedEl = null;
    }

    function renderTourStep(stepIdx) {
      if (!tourCardEl || TOUR_STEPS.length === 0) {
        return;
      }
      const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, stepIdx));
      tourStepIndex = clamped;
      const stepObj = TOUR_STEPS[clamped];
      if (tourStepBadgeEl) {
        tourStepBadgeEl.textContent = 'Rondleiding · Stap ' + (clamped + 1) + ' van ' + TOUR_STEPS.length;
      }
      if (tourTitleEl) {
        tourTitleEl.textContent = stepObj.title;
      }
      if (tourTextEl) {
        tourTextEl.textContent = stepObj.text;
      }
      if (tourNextBtn) {
        tourNextBtn.textContent =
          clamped < TOUR_STEPS.length - 1
            ? 'Volgende (' + (clamped + 1) + '/' + TOUR_STEPS.length + ')'
            : 'Begrepen, start les';
      }
      clearTourFocus();
      if (stepObj.focusSelector) {
        const focusTarget = appEl.querySelector(stepObj.focusSelector);
        if (focusTarget && focusTarget.classList) {
          focusTarget.classList.add('is-tour-focus');
          tourFocusedEl = focusTarget;
        }
      }
    }

    function openTour(startStep) {
      if (!tourCardEl) {
        return;
      }
      tourCardEl.hidden = false;
      renderTourStep(typeof startStep === 'number' ? startStep : 0);
    }

    function dismissTour(persistSeen) {
      if (tourCardEl) {
        tourCardEl.hidden = true;
      }
      clearTourFocus();
      if (persistSeen && storage && typeof storage.set === 'function') {
        storage.set('tour_seen', true);
      }
    }

    function syncSpeechButtonsDom() {
      const activeScope = speech.getActiveScope();
      if (briefingSpeechBtn) {
        const active = activeScope === 'briefing';
        briefingSpeechBtn.hidden = !speechSupported;
        briefingSpeechBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const lbl = briefingSpeechBtn.querySelector('[data-role="speech-btn-label"]');
        if (lbl) {
          lbl.textContent = active ? 'Stop voorlezen' : 'Lees opdracht voor';
        }
      }
      if (checklistSpeechBtn) {
        const active = activeScope === 'checklist';
        checklistSpeechBtn.hidden = !speechSupported;
        checklistSpeechBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
        checklistSpeechBtn.setAttribute(
          'aria-label',
          active ? 'Stop voorlezen van controlelijst' : 'Lees controlelijst voor'
        );
        const lbl = checklistSpeechBtn.querySelector('[data-role="speech-btn-label"]');
        if (lbl) {
          lbl.textContent = active ? 'Stop' : 'Lees lijst voor';
        }
      }
      if (feedbackEl) {
        const fbSpeechBtn = feedbackEl.querySelector('[data-action="toggle-speech"][data-speech-scope="feedback"]');
        if (fbSpeechBtn) {
          const active = activeScope === 'feedback';
          fbSpeechBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
          fbSpeechBtn.setAttribute(
            'aria-label',
            active ? 'Stop voorlezen van feedback' : 'Lees feedback voor'
          );
          const lbl = fbSpeechBtn.querySelector('[data-role="speech-btn-label"]');
          if (lbl) {
            lbl.textContent = active ? 'Stop' : 'Voorlezen';
          }
        }
      }
    }

    speech.onStateChange(function () {
      if (!shellDestroyed) {
        syncSpeechButtonsDom();
      }
    });

    function handleSpeechToggle(scope) {
      if (!speechSupported) {
        return;
      }
      const m = state.missions[state.activeIndex];
      let text = '';
      if (scope === 'feedback') {
        text = buildSpeechText(currentFeedbackText, mergedLesson, state.activeIndex, state.practiceMode, 'feedback');
      } else if (scope === 'checklist') {
        text = buildSpeechText(m, mergedLesson, state.activeIndex, state.practiceMode, 'checklist');
      } else {
        text = buildSpeechText(m, mergedLesson, state.activeIndex, state.practiceMode, 'briefing');
      }
      speech.speak(text, { scope, dyslexia: readingPrefs.dyslexia });
    }

    function detectProductivitySubTool() {
      if (!simulatorHost) {
        return '';
      }
      const activeToolEl = simulatorHost.querySelector('[data-prtool][aria-selected="true"]');
      return activeToolEl ? safeString(activeToolEl.getAttribute('data-prtool')).trim().toLowerCase() : '';
    }

    function renderShortcutsModalContent() {
      if (!shortcutsBodyEl) {
        return;
      }
      const m = state.missions[state.activeIndex];
      const engineKey = (m && m.engine) || mergedLesson.primaryEngine || mergedLesson.onderdeel || 'word';
      const subTool = engineKey === 'productivity' ? detectProductivitySubTool() : '';
      const rows = getShortcutsForEngine(engineKey, subTool);
      const appNames = {
        word: 'Microsoft Word',
        excel: 'Microsoft Excel',
        powerpoint: 'Microsoft PowerPoint',
        outlook: 'Microsoft Outlook',
        onedrive: 'OneDrive & Windows 11 Verkenner',
        teams: 'Microsoft Teams',
        productivity: subTool === 'forms'
          ? 'Microsoft Forms'
          : subTool === 'planner'
            ? 'Microsoft Planner'
            : 'OneNote, Forms & Planner',
        'security-ai': 'Veilig Werken, AVG & Copilot AI',
      };
      const appTitle = appNames[engineKey] || 'Microsoft 365';
      if (shortcutsTitleEl) {
        shortcutsTitleEl.textContent = 'Sneltoetsen — ' + appTitle;
      }
      const rowsHtml = rows
        .map(function (row) {
          const scopeTag =
            engineKey === 'productivity' && !subTool && row.scope === 'onenote'
              ? ' <span class="shell-badge">OneNote</span>'
              : '';
          return (
            '<tr>' +
            '<th scope="row" class="shortcuts-table__keys">' + formatShortcutComboHtml(row.keys) + '</th>' +
            '<td class="shortcuts-table__action">' + escapeHtml(row.action) + scopeTag + '</td>' +
            '</tr>'
          );
        })
        .join('');
      const outlookNote = engineKey === 'outlook'
        ? '<p class="shortcuts-modal__note">Tip: In desktop-Outlook werkt ook <kbd>Ctrl+N</kbd> voor een nieuwe e-mail (in de browser opent die toets meestal een nieuw browservenster).</p>'
        : '';
      shortcutsBodyEl.innerHTML =
        '<table class="shortcuts-table">' +
        '<thead><tr><th scope="col">Sneltoets</th><th scope="col">Actie in de simulator</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        outlookNote;
      if (shortcutsGlobalEl) {
        shortcutsGlobalEl.innerHTML =
          '<span class="shortcuts-modal__global-label">Algemeen:</span> ' +
          SHELL_SHORTCUTS.map(function (item) {
            return '<span class="shortcuts-modal__global-item">' + formatShortcutComboHtml(item.keys) + ' ' + escapeHtml(item.action) + '</span>';
          }).join(' ');
      }
    }

    function openShortcutsModal(triggerEl) {
      if (!shortcutsModal) {
        return;
      }
      lastShortcutsTriggerEl = triggerEl || shortcutsBtn;
      renderShortcutsModalContent();
      shortcutsModal.hidden = false;
      if (shortcutsBtn) {
        shortcutsBtn.setAttribute('aria-expanded', 'true');
      }
      if (shortcutsDialog && typeof shortcutsDialog.focus === 'function') {
        shortcutsDialog.focus();
      }
    }

    function closeShortcutsModal() {
      if (!shortcutsModal || shortcutsModal.hidden) {
        return;
      }
      shortcutsModal.hidden = true;
      if (shortcutsBtn) {
        shortcutsBtn.setAttribute('aria-expanded', 'false');
      }
      const restoreTarget =
        lastShortcutsTriggerEl && lastShortcutsTriggerEl.isConnected !== false
          ? lastShortcutsTriggerEl
          : shortcutsBtn;
      if (restoreTarget && typeof restoreTarget.focus === 'function') {
        restoreTarget.focus();
      }
    }

    function syncDraftInStorage() {
      if (isSandbox || !storage || !mergedLesson || !mergedLesson.id) {
        return;
      }
      const metrics = calculateScore(state);
      if (metrics.allMissionsCompleted || metrics.completedMissions === 0) {
        if (typeof storage.clearLessonDraft === 'function') {
          storage.clearLessonDraft(mergedLesson.id);
        }
        return;
      }
      if (typeof storage.saveLessonDraft === 'function') {
        const payload = buildLessonDraftPayload(state, elapsedSeconds);
        if (payload) {
          storage.saveLessonDraft(mergedLesson.id, payload);
        } else if (typeof storage.clearLessonDraft === 'function') {
          storage.clearLessonDraft(mergedLesson.id);
        }
      }
    }

    function closeResetConfirm(restoreFocus) {
      const hadPending = pendingResetMode !== '';
      pendingResetMode = '';
      if (resetConfirmBar) {
        resetConfirmBar.hidden = true;
      }
      if (hadPending && restoreFocus && lastResetTriggerEl && typeof lastResetTriggerEl.focus === 'function') {
        lastResetTriggerEl.focus();
      }
    }

    function openResetConfirm(mode, message, triggerEl) {
      if (!resetConfirmBar || !resetConfirmTextEl) {
        return;
      }
      pendingResetMode = mode;
      lastResetTriggerEl = triggerEl || resetMissionBtn;
      resetConfirmTextEl.textContent = message;
      resetConfirmBar.hidden = false;
      if (typeof resetConfirmBar.scrollIntoView === 'function') {
        const reduced =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        resetConfirmBar.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    function syncPracticeModeDom() {
      const isIndep = state.practiceMode === 'independent';
      appEl.setAttribute('data-practice-mode', state.practiceMode);
      if (isIndep) {
        clearSpotlight();
      }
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
      const activeM = state.missions[state.activeIndex];
      if (activeM) {
        renderProgressiveHintDom(activeM);
        syncFocusProgressBar(activeM);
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

      const showNextTier = unlocked < 3;
      const showSpotlight = Boolean(
        state.practiceMode !== 'independent' &&
        unlocked >= 2 &&
        missionState &&
        !missionState.completed
      );

      if (nextHintTierBtn) {
        nextHintTierBtn.hidden = !showNextTier;
        if (showNextTier) {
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
      if (spotlightBtn) {
        spotlightBtn.hidden = !showSpotlight;
        spotlightBtn.disabled = !showSpotlight;
      }
      if (hintLadderActionsEl) {
        hintLadderActionsEl.hidden = !(showNextTier || showSpotlight);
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

    function resolveActiveNextSpotlight(missionState) {
      if (state.practiceMode === 'independent') {
        return null;
      }
      const targetM = missionState || state.missions[state.activeIndex];
      if (!targetM || targetM.completed || !simulatorHost) {
        return null;
      }
      const prog = getChecklistProgress(targetM);
      if (!prog.nextId) {
        return null;
      }
      const checksMap =
        targetM.raw && isPlainObject(targetM.raw.config) && isPlainObject(targetM.raw.config.checks)
          ? targetM.raw.config.checks
          : null;
      const nextRule =
        checksMap && Object.prototype.hasOwnProperty.call(checksMap, prog.nextId)
          ? checksMap[prog.nextId]
          : null;
      const engineKey = targetM.engine || mergedLesson.primaryEngine || mergedLesson.onderdeel;
      const resolved = resolveSpotlightTarget(engineKey, nextRule, simulatorHost);
      return resolved && resolved.element ? resolved : null;
    }

    function triggerNextStepSpotlight() {
      if (state.practiceMode === 'independent') {
        clearSpotlight();
        return false;
      }
      const activeM = state.missions[state.activeIndex];
      if (!activeM || activeM.completed || !simulatorHost) {
        return false;
      }
      const resolved = resolveActiveNextSpotlight(activeM);
      if (!resolved || !resolved.element) {
        setFeedback('Kijk in het lint of de werkbalk van de geopende simulator om de volgende stap uit te voeren.', 'info');
        return false;
      }
      clearSpotlight();
      restoreWinWindow();
      spotlightEl = resolved.element;
      if (spotlightEl.classList) {
        spotlightEl.classList.add('o365-spotlight-pulse');
      }
      if (typeof spotlightEl.scrollIntoView === 'function') {
        const reducedMotion =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        spotlightEl.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest',
        });
      }
      if (resolved.stage === 'precondition' && resolved.preconditionMessage) {
        setFeedback(resolved.preconditionMessage, 'info');
      } else if (resolved.stage === 'tab') {
        setFeedback(
          'Open eerst het gemarkeerde tabblad in de simulator' +
          (resolved.label ? ' (' + resolved.label + ')' : '') +
          '.',
          'info'
        );
      } else {
        setFeedback(
          'Kijk naar het gemarkeerde onderdeel in de simulator' +
          (resolved.label ? ' (' + resolved.label + ')' : '') +
          '.',
          'info'
        );
      }
      if (typeof setTimeout === 'function') {
        spotlightTimer = setTimeout(clearSpotlight, 4000);
      }
      return true;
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
          errorLogActionsEl.innerHTML =
            '<button type="button" class="shell-btn mission-error-log__hint-btn" data-action="error-log-open-hint">Open denkhulp</button>';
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
        const showGuidedActions = Boolean(isGuided && missionState && !missionState.completed);
        errorLogActionsEl.hidden = !showGuidedActions;
        if (showGuidedActions) {
          const spotlightAvailable = Boolean(resolveActiveNextSpotlight(missionState));
          errorLogActionsEl.innerHTML =
            '<button type="button" class="shell-btn mission-error-log__hint-btn" data-action="error-log-open-hint">Open denkhulp</button>' +
            (spotlightAvailable
              ? '<button type="button" class="shell-btn mission-error-log__spotlight-btn no-print" data-action="error-log-spotlight">Wijs volgende stap aan</button>'
              : '');
        } else {
          errorLogActionsEl.innerHTML =
            '<button type="button" class="shell-btn mission-error-log__hint-btn" data-action="error-log-open-hint">Open denkhulp</button>';
        }
      }
      if (opts.autoExpand && isGuided && (hasRepeat || missionErrors >= 2)) {
        setErrorLogOpen(true);
      }
    }

    function renderDebriefPanel(metrics) {
      if (!debriefPanel) {
        return;
      }
      const showDebrief = Boolean(!isSandbox && metrics && metrics.allMissionsCompleted);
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

      if (debriefNormCompareEl) {
        const cmp = buildWorkplaceNormComparison(state, mergedLesson);
        const verdictClass = cmp.meetsNorm
          ? 'debrief-norm-compare__verdict debrief-norm-compare__verdict--ok'
          : 'debrief-norm-compare__verdict';
        const masteredHtml = cmp.student.masteredItems
          .map(function (item) {
            return '<li>' + escapeHtml(item) + '</li>';
          })
          .join('');
        const criteriaHtml = cmp.workplace.criteria
          .map(function (crit) {
            return '<li>' + escapeHtml(crit) + '</li>';
          })
          .join('');
        const standardsHtml = cmp.workplace.standards
          .map(function (std) {
            return '<span class="shell-badge">' + escapeHtml(std) + '</span>';
          })
          .join('');

        debriefNormCompareEl.innerHTML =
          '<div class="debrief-norm-compare__head">' +
          '<h3 class="debrief-norm-compare__title">Jouw resultaat ↔ Werkpleknorm (' + escapeHtml(cmp.appLabel) + ')</h3>' +
          '<span class="' + verdictClass + '">' + escapeHtml(cmp.verdictLabel) + '</span>' +
          '</div>' +
          '<div class="debrief-norm-compare__cols">' +
          '<div class="debrief-norm-col debrief-norm-col--student">' +
          '<h4 class="debrief-norm-col__heading">Jouw uitvoering</h4>' +
          '<dl class="debrief-norm-kpis">' +
          '<div class="debrief-norm-kpis__row"><dt>Praktijkstappen</dt><dd>' + escapeHtml(cmp.student.stepsLabel) + '</dd></div>' +
          '<div class="debrief-norm-kpis__row"><dt>Nauwkeurigheid</dt><dd>' + escapeHtml(cmp.student.accuracyLabel) + '</dd></div>' +
          '<div class="debrief-norm-kpis__row"><dt>Zelfstandigheid</dt><dd>' + escapeHtml(cmp.student.independenceLabel) + '</dd></div>' +
          '</dl>' +
          '<p class="debrief-norm-col__sub">Beheerste onderdelen</p>' +
          '<ul class="debrief-norm-list">' + masteredHtml + '</ul>' +
          '</div>' +
          '<div class="debrief-norm-col debrief-norm-col--workplace">' +
          '<h4 class="debrief-norm-col__heading">Werkpleknorm (BPV &amp; Microsoft 365-standaard)</h4>' +
          '<p class="debrief-norm-col__sub">' + escapeHtml(cmp.workplace.headline + ' · ' + cmp.workplace.thresholdLabel) + '</p>' +
          '<ul class="debrief-norm-list">' + criteriaHtml + '</ul>' +
          '<div class="debrief-norm-standards">' + standardsHtml + '</div>' +
          '</div>' +
          '</div>';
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

      const baseBpvQuestions = Array.isArray(mergedLesson.bpvReflectie) ? mergedLesson.bpvReflectie.slice() : [];
      const activeMForDebrief = state.missions[state.activeIndex] || state.missions[0];
      const activeEngForDebrief =
        normalizeSandboxEngine(safeString(activeMForDebrief && activeMForDebrief.engine)) ||
        normalizeSandboxEngine(safeString(mergedLesson.primaryEngine)) ||
        normalizeSandboxEngine(safeString(mergedLesson.onderdeel)) ||
        'word';
      const debriefSectorCtx = resolveActiveSectorContext(activeEngForDebrief, storage, activeSectorId);
      const bpvQuestions = baseBpvQuestions.slice();
      if (
        debriefSectorCtx &&
        debriefSectorCtx.bpvQuestion &&
        bpvQuestions.indexOf(debriefSectorCtx.bpvQuestion) < 0
      ) {
        bpvQuestions.push(debriefSectorCtx.shortLabel + ': ' + debriefSectorCtx.bpvQuestion);
      }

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

      if (!modes.isLocked && !modes.isEmbed && !isSandbox && debriefActionsEl) {
        const appMeta = WIN11_APP_META[activeEngForDebrief] || { short: 'Microsoft 365' };
        const sectorQuerySuffix = activeSectorId && activeSectorId !== 'algemeen'
          ? '&sector=' + encodeURIComponent(activeSectorId)
          : '';
        const sandboxBtnHtml =
          '<a class="shell-btn shell-btn--secondary no-print" href="' +
          escapeHtml(root + 'les.html?sandbox=' + activeEngForDebrief + sectorQuerySuffix) +
          '" data-portal-only="true" data-action="debrief-open-sandbox">' +
          'Oefen vrij verder in ' +
          escapeHtml(appMeta.short) +
          '</a>';
        const bpvSandboxBtnHtml =
          '<a class="shell-btn shell-btn--secondary no-print" href="' +
          escapeHtml(root + 'les.html?sandbox=' + activeEngForDebrief + '&preset=bpv' + sectorQuerySuffix) +
          '" data-portal-only="true" data-action="debrief-open-bpv-sandbox">' +
          'Bereid BPV-stageproduct voor in ' +
          escapeHtml(appMeta.short) +
          '</a>';
        const variantSwitchBtnHtml =
          mergedLesson.isExam && examVariantsApi && examVariantsApi.hasVariantB(mergedLesson.id)
            ? '<a class="shell-btn shell-btn--secondary no-print" href="' +
              escapeHtml(
                root +
                'les.html?id=' +
                encodeURIComponent(mergedLesson.id) +
                (activeExamVariant === 'B' ? '' : '&variant=B') +
                sectorQuerySuffix
              ) +
              '" data-portal-only="true" data-action="debrief-switch-variant">' +
              (activeExamVariant === 'B' ? 'Oefen Variant A (Standaard)' : 'Oefen herkansing Variant B') +
              '</a>'
            : '';
        debriefActionsEl.innerHTML = sandboxBtnHtml + bpvSandboxBtnHtml + variantSwitchBtnHtml + nextWeekLinkHtml;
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
      const cleanMsg = safeString(message);
      currentFeedbackText = cleanMsg;
      if (speech.isSpeaking('feedback')) {
        speech.stop();
      }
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

      const showFbSpeech = speechSupported && cleanMsg.trim().length > 0;
      const fbSpeechHtml =
        '<button type="button" class="shell-btn shell-btn--sm feedback-banner__speech-btn no-print" data-action="toggle-speech" data-speech-scope="feedback" aria-pressed="false" aria-label="Lees feedback voor" title="Lees feedback voor"' +
        (showFbSpeech ? '' : ' hidden') +
        '>' +
        getSpeakerIconHtml(15) +
        ' <span data-role="speech-btn-label">Voorlezen</span></button>';

      feedbackEl.innerHTML =
        '<span class="feedback-banner__text">' + escapeHtml(cleanMsg) + '</span>' +
        '<span class="feedback-banner__controls">' + ctaHtml + fbSpeechHtml + '</span>';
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
      syncFocusProgressBar();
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
      const certUnlocked = Boolean(!isSandbox && gate.unlocked);
      const currentMission = state.missions[state.activeIndex];
      sessionCompleted = Boolean(!isSandbox && metrics && metrics.allMissionsCompleted);

      if (scoreEl) {
        scoreEl.textContent = metrics.score + '%';
        scoreEl.setAttribute('data-score', String(metrics.score));
      }
      if (scoreWrapEl) {
        scoreWrapEl.hidden = isSandbox;
        scoreWrapEl.classList.toggle('shell-metric--passing', !isSandbox && metrics.score >= PASS_THRESHOLD && metrics.completedUnits > 0);
      }
      if (errorsEl) {
        errorsEl.textContent = String(metrics.totalErrors);
      }
      if (errorsWrapEl) {
        errorsWrapEl.hidden = isSandbox;
        errorsWrapEl.classList.toggle('shell-metric--errors', !isSandbox && metrics.totalErrors > 0);
      }
      if (missionNormPillEl) {
        missionNormPillEl.hidden = isSandbox;
        if (!isSandbox) {
          const normInfo = buildWorkplaceNormStatus(metrics.totalErrors);
          missionNormPillEl.textContent = normInfo.text;
          missionNormPillEl.setAttribute('data-norm-status', normInfo.status);
        }
      }

      if (nextMissionWrap) {
        const showTakeaway = Boolean(!isSandbox && currentMission && currentMission.completed);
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
        const showRetry = Boolean(!isSandbox && metrics.allMissionsCompleted && metrics.score < PASS_THRESHOLD);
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
        certPanel.setAttribute('data-unlocked', certUnlocked ? 'true' : 'false');
        certPanel.setAttribute('data-cert-state', certUnlocked ? 'unlocked' : 'locked');
        certPanel.hidden = !certUnlocked;
      }
      if (printCertBtn) {
        printCertBtn.disabled = !certUnlocked;
      }
      if (certScoreEl) {
        certScoreEl.textContent = metrics.score + '% (' + metrics.totalErrors + ' fouten)';
      }
      if (certDateEl) {
        certDateEl.textContent = formatDutchDate();
      }
      updateCertModeBadge();
      updateCertBpvSummary();
      if (!certUnlocked && certErrorEl) {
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
      lastFocusedSimEditable = null;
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

    function lessonHasEngine(candidateEngine) {
      if (!candidateEngine || !Array.isArray(state.missions)) {
        return false;
      }
      for (let i = 0; i < state.missions.length; i += 1) {
        if (state.missions[i] && state.missions[i].engine === candidateEngine) {
          return true;
        }
      }
      return false;
    }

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
        const btnEngine = tbBtns[i].getAttribute('data-win11-tbapp');
        const isCurrent = btnEngine === engineKey;
        const inLesson = !isSandbox && lessonHasEngine(btnEngine);
        const btnMeta = WIN11_APP_META[btnEngine] || meta;
        tbBtns[i].classList.toggle('is-active', isCurrent);
        tbBtns[i].classList.toggle('is-lesson-engine', inLesson);
        tbBtns[i].classList.toggle('is-inactive', !isSandbox && !isCurrent && !inLesson);
        tbBtns[i].classList.toggle('win11-tb-btn--secondary', !isCurrent);
        tbBtns[i].setAttribute('aria-current', isCurrent ? 'true' : 'false');
        tbBtns[i].setAttribute(
          'title',
          isCurrent
            ? meta.short + ' (actieve app)'
            : isSandbox
              ? btnMeta.short + ' openen in Vrije Oefenwerkplaats'
              : inLesson
                ? btnMeta.short + ' openen voor opdracht in deze les'
                : 'In deze opdracht werk je in ' + meta.short
        );
      }
      const startBtns = appEl.querySelectorAll('[data-win11-startapp]');
      for (let j = 0; j < startBtns.length; j += 1) {
        const startEng = startBtns[j].getAttribute('data-win11-startapp');
        startBtns[j].classList.toggle('is-current', startEng === engineKey);
        startBtns[j].classList.toggle('is-lesson-engine', !isSandbox && lessonHasEngine(startEng));
      }
      if (sandboxSwitcherEl) {
        const switchPills = sandboxSwitcherEl.querySelectorAll('[data-sandbox-switch]');
        for (let s = 0; s < switchPills.length; s += 1) {
          switchPills[s].setAttribute(
            'aria-pressed',
            switchPills[s].getAttribute('data-sandbox-switch') === engineKey ? 'true' : 'false'
          );
        }
      }
      if (isSandbox && sandboxPresetsEl) {
        sandboxPresetsEl.innerHTML = buildSandboxPresetPillsHtml(engineKey, currentSandboxPreset);
      }
      restoreWinWindow();
      updateWinClock();
    }

    function syncSectorAndSandboxBpvUi(engineKey) {
      const normEng = normalizeSandboxEngine(engineKey) || 'word';
      const sectorCtx = resolveActiveSectorContext(normEng, storage, activeSectorId);
      if (sectorContextCardEl) {
        if (!sectorCtx) {
          sectorContextCardEl.hidden = true;
          sectorContextCardEl.innerHTML = '';
        } else {
          sectorContextCardEl.hidden = false;
          sectorContextCardEl.style.setProperty('--sector-accent', sectorCtx.accentColor || '#1B1918');
          sectorContextCardEl.innerHTML =
            '<div class="sector-context-card__head">' +
            '<span class="sector-context-card__badge">Sectordomein · ' + escapeHtml(sectorCtx.shortLabel) + '</span>' +
            '<span class="sector-context-card__company">' + escapeHtml(sectorCtx.company) + '</span>' +
            '</div>' +
            '<p class="sector-context-card__doc"><strong>Beroepscontext (' + escapeHtml(sectorCtx.role) + '):</strong> ' + escapeHtml(sectorCtx.docExample) + '</p>' +
            '<p class="sector-context-card__focus">' + escapeHtml(sectorCtx.qualityFocus) + '</p>';
        }
      }

      if (isSandbox && sandboxBpvCardEl) {
        if (currentSandboxPreset !== 'bpv') {
          sandboxBpvCardEl.hidden = true;
        } else {
          const card = getSandboxBpvCard(normEng, activeSectorId, storage);
          if (!card) {
            sandboxBpvCardEl.hidden = true;
          } else {
            sandboxBpvCardEl.hidden = false;
            if (sandboxBpvTitleEl) {
              sandboxBpvTitleEl.textContent = card.title;
            }
            if (sandboxBpvDeliverableEl) {
              sandboxBpvDeliverableEl.textContent = card.deliverable;
            }
            if (sandboxBpvPromptsEl) {
              sandboxBpvPromptsEl.innerHTML = card.prompts
                .map(function (pr) {
                  return '<li>' + escapeHtml(pr) + '</li>';
                })
                .join('');
            }
            if (sandboxBpvNoteEl) {
              sandboxBpvNoteEl.value = safeString(sandboxBpvNotes[normEng]);
            }
          }
        }
      }
    }

    function mountMission(index) {
      if (shellDestroyed || !state.missions[index]) {
        return;
      }
      speech.stop();
      clearSpotlight();
      closeResetConfirm(false);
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
      syncSectorAndSandboxBpvUi(engineKey);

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
      syncFocusProgressBar(m);
      const status = updateHudAndCertificate();

      if (isSandbox) {
        if (m.completed) {
          setFeedback(
            'Mooi! Alle 3 de oefensuggesties zijn afgevinkt. Je kunt vrij verder experimenteren of via de Windows 11-taakbalk naar een andere Microsoft 365-app wisselen.',
            'success'
          );
        } else {
          const sbMeta = WIN11_APP_META[engineKey];
          setFeedback(
            'Vrije Oefenwerkplaats (' +
              (sbMeta ? sbMeta.short : engineKey) +
              '): oefen of demonstreer vrij zonder foutaftrek. Wissel van app via de Windows 11-taakbalk en deel tekst via 📋 Klembord.',
            'info'
          );
        }
      } else if (m.completed) {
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
          const effectiveMap =
            isSandbox && isPlainObject(m.stickyChecklist) && isPlainObject(statusMap)
              ? Object.assign({}, statusMap, m.stickyChecklist)
              : statusMap;
          const res = applyChecklistUpdate(state, m.id, effectiveMap);
          if (isSandbox && isPlainObject(statusMap)) {
            if (!isPlainObject(m.stickyChecklist)) {
              m.stickyChecklist = {};
            }
            const chkKeys = Object.keys(statusMap);
            for (let sk = 0; sk < chkKeys.length; sk += 1) {
              if (statusMap[chkKeys[sk]] === true) {
                m.stickyChecklist[chkKeys[sk]] = true;
              }
            }
          }
          if (res.changed) {
            updateChecklistDom(m);
            renderProgressiveHintDom(m);
            renderErrorLogDom(m);
            updateHudAndCertificate();
          }
          if (res.newlyCheckedCount > 0) {
            audio.playTone('tick');
            if (!m.completed) {
              const progress = getChecklistProgress(m);
              if (progress.nextId !== null && progress.total > 0) {
                if (isSandbox) {
                  setFeedback(
                    'Oefensuggestie afgevinkt (' + progress.completed + '/' + progress.total + ') — experimenteer gerust verder!',
                    'info'
                  );
                } else if (state.practiceMode === 'independent') {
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
          setFeedback(message, isSandbox && type === 'error' ? 'info' : type);
        },
        recordError: function (vakFeedbackMessage) {
          if (shellDestroyed || token !== mountToken) {
            return;
          }
          const baseMsg = vakFeedbackMessage || 'Let op: deze actie klopt nog niet helemaal. Probeer het opnieuw.';
          if (isSandbox) {
            setFeedback('Oefentip (zonder foutaftrek): ' + baseMsg, 'info');
            return;
          }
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
          clearSpotlight();
          updateChecklistDom(m);
          renderProgressiveHintDom(m);
          renderErrorLogDom(m);
          const compStatus = updateHudAndCertificate();
          if (isSandbox) {
            setFeedback(
              'Mooi! Alle 3 de oefensuggesties zijn afgevinkt. Je kunt vrij verder experimenteren of via de Windows 11-taakbalk naar een andere Microsoft 365-app wisselen.',
              'success'
            );
            audio.playTone('success');
            return;
          }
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
          syncDraftInStorage();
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
            isSandbox,
            title: mergedLesson.title,
          };
        },
      });

      try {
        const ctrl = engineImpl.mount(simulatorHost, m.raw, missionApi);
        activeController = ctrl && typeof ctrl === 'object' ? ctrl : null;
        if (isSandbox && isPlainObject(m.engineState) && engineKey === 'security-ai') {
          const cachedSec = m.engineState;
          if (isPlainObject(cachedSec.mfa) && safeString(cachedSec.mfa.passphrase)) {
            const pwEl = simulatorHost.querySelector('[data-sinput="passphrase"]');
            if (pwEl) {
              WorkplaceClipboard.pasteText(pwEl, cachedSec.mfa.passphrase, { replace: true });
            }
          }
          if (isPlainObject(cachedSec.copilot)) {
            const cpMap = [
              ['goal', '[data-sinput="cp-goal"]'],
              ['context', '[data-sinput="cp-context"]'],
              ['source', '[data-sinput="cp-source"]'],
              ['expectation', '[data-sinput="cp-expect"]'],
            ];
            for (let ci = 0; ci < cpMap.length; ci += 1) {
              const val = safeString(cachedSec.copilot[cpMap[ci][0]]);
              const el = val ? simulatorHost.querySelector(cpMap[ci][1]) : null;
              if (el) {
                WorkplaceClipboard.pasteText(el, val, { replace: true });
              }
            }
          }
        }
        renderErrorLogDom(m);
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

    // Wire Visual Spotlight button (strictly Oefenmodus / guided mode at Trap 2/3)
    if (spotlightBtn) {
      spotlightBtn.addEventListener('click', function () {
        triggerNextStepSpotlight();
      });
    }

    function onSimulatorInteractClearSpotlight() {
      clearSpotlight();
    }

    function resolveSimEditableTarget(target) {
      if (!target || typeof target !== 'object') {
        return null;
      }
      if (isClipboardPasteTarget(target)) {
        return target;
      }
      if (typeof target.closest === 'function') {
        const candidate = target.closest('textarea, input, [contenteditable="true"]');
        if (candidate && (!simulatorHost || simulatorHost.contains(candidate)) && isClipboardPasteTarget(candidate)) {
          return candidate;
        }
      }
      return null;
    }

    function onSimulatorFocusIn(event) {
      const editable = resolveSimEditableTarget(event && event.target);
      if (editable) {
        lastFocusedSimEditable = editable;
      }
    }

    function onSimulatorCopy(event) {
      if (shellDestroyed) {
        return;
      }
      let copiedText = '';
      const target = event && event.target ? event.target : null;
      const editable = resolveSimEditableTarget(target);
      if (
        editable &&
        (editable.tagName === 'INPUT' || editable.tagName === 'TEXTAREA') &&
        typeof editable.selectionStart === 'number' &&
        typeof editable.selectionEnd === 'number' &&
        editable.selectionEnd > editable.selectionStart
      ) {
        copiedText = safeString(editable.value).slice(editable.selectionStart, editable.selectionEnd);
      }
      if (!copiedText && typeof window !== 'undefined' && typeof window.getSelection === 'function') {
        try {
          const sel = window.getSelection();
          if (sel) {
            copiedText = safeString(sel.toString());
          }
        } catch (_err) {}
      }
      if (
        !copiedText &&
        event &&
        event.clipboardData &&
        typeof event.clipboardData.getData === 'function'
      ) {
        try {
          copiedText = safeString(event.clipboardData.getData('text/plain'));
        } catch (_err) {}
      }
      const trimmed = copiedText.trim();
      if (trimmed) {
        const appMeta = WIN11_APP_META[currentWinEngineKey];
        WorkplaceClipboard.copy(trimmed, appMeta ? appMeta.short : 'Microsoft 365');
      }
    }

    if (simulatorHost) {
      simulatorHost.addEventListener('pointerdown', onSimulatorInteractClearSpotlight, true);
      simulatorHost.addEventListener('click', onSimulatorInteractClearSpotlight, true);
      simulatorHost.addEventListener('focusin', onSimulatorFocusIn);
      simulatorHost.addEventListener('copy', onSimulatorCopy);
    }

    // Wire Voorlezen (Web Speech API) buttons for Werkopdracht & Controlelijst
    if (briefingSpeechBtn) {
      briefingSpeechBtn.addEventListener('click', function () {
        handleSpeechToggle('briefing');
      });
    }
    if (checklistSpeechBtn) {
      checklistSpeechBtn.addEventListener('click', function () {
        handleSpeechToggle('checklist');
      });
    }

    // Wire Leescomfort menu & toggles (SafeStorage unified contract)
    if (leescomfortBtn && leescomfortPanel) {
      leescomfortBtn.addEventListener('click', function () {
        setLeescomfortOpen(leescomfortPanel.hidden, false);
      });
    }
    if (closeLeescomfortBtn) {
      closeLeescomfortBtn.addEventListener('click', function () {
        setLeescomfortOpen(false, true);
      });
    }
    function updateReadingPrefs(partial) {
      let nextPrefs = Object.assign({}, readingPrefs, partial);
      if (storage && typeof storage.setReadingPrefs === 'function') {
        nextPrefs = storage.setReadingPrefs(partial);
      }
      applyCurrentReadingPrefs(nextPrefs);
    }
    if (readingLargeToggleBtn) {
      readingLargeToggleBtn.addEventListener('click', function () {
        updateReadingPrefs({ largeText: !readingPrefs.largeText });
      });
    }
    if (readingDyslexiaToggleBtn) {
      readingDyslexiaToggleBtn.addEventListener('click', function () {
        updateReadingPrefs({ dyslexia: !readingPrefs.dyslexia });
      });
    }
    if (resetReadingPrefsBtn) {
      resetReadingPrefsBtn.addEventListener('click', function () {
        updateReadingPrefs({ largeText: false, dyslexia: false });
      });
    }

    // Wire Collapsible Sidebar ("Focus / Meer schermruimte")
    if (sidebarToggleBtn) {
      sidebarToggleBtn.addEventListener('click', function () {
        setSidebarCollapsed(!sidebarCollapsed, true);
        syncSnapPopoverState();
      });
    }
    if (expandSidebarBtn) {
      expandSidebarBtn.addEventListener('click', function () {
        setSidebarCollapsed(false, true);
        syncSnapPopoverState();
      });
    }

    // Wire 3-Step Non-Blocking Onboarding Tour & Replay (? Uitleg)
    if (tourNextBtn) {
      tourNextBtn.addEventListener('click', function () {
        if (tourStepIndex < TOUR_STEPS.length - 1) {
          renderTourStep(tourStepIndex + 1);
        } else {
          dismissTour(true);
        }
      });
    }
    if (tourDismissBtn) {
      tourDismissBtn.addEventListener('click', function () {
        dismissTour(true);
      });
    }
    const replayTourBtns = appEl.querySelectorAll('[data-action="replay-tour"]');
    for (let rt = 0; rt < replayTourBtns.length; rt += 1) {
      replayTourBtns[rt].addEventListener('click', function () {
        setLeescomfortOpen(false, false);
        closeShortcutsModal();
        if (sidebarCollapsed) {
          setSidebarCollapsed(false, false);
        }
        openTour(0);
        if (tourCardEl && typeof tourCardEl.scrollIntoView === 'function') {
          const reducedMotion =
            typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          tourCardEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
        }
      });
    }

    // Wire Interactive Shortcuts Modal (?)
    if (shortcutsBtn) {
      shortcutsBtn.addEventListener('click', function () {
        if (shortcutsModal && shortcutsModal.hidden) {
          openShortcutsModal(shortcutsBtn);
        } else {
          closeShortcutsModal();
        }
      });
    }
    const closeShortcutsEls = appEl.querySelectorAll('[data-action="close-shortcuts"], [data-role="shortcuts-backdrop"]');
    for (let sc = 0; sc < closeShortcutsEls.length; sc += 1) {
      closeShortcutsEls[sc].addEventListener('click', closeShortcutsModal);
    }

    // Wire Aandachtspunten error log drawer toggle, denkhulp & 1-click spotlight CTAs
    if (errorLogBtn && errorLogBody) {
      errorLogBtn.addEventListener('click', function () {
        setErrorLogOpen(errorLogBody.hidden);
      });
    }

    if (errorLogActionsEl) {
      errorLogActionsEl.addEventListener('click', function (event) {
        const btn =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-action]')
            : null;
        if (!btn) {
          return;
        }
        const act = btn.getAttribute('data-action');
        if (act === 'error-log-open-hint') {
          setInlineHintOpen(true, true);
          if (inlineHintBody && typeof inlineHintBody.scrollIntoView === 'function') {
            inlineHintBody.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else if (act === 'error-log-spotlight') {
          triggerNextStepSpotlight();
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
        syncDraftInStorage();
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

    // Wire delegated Feedback Banner CTAs (inline hint nudge, next mission, certificate scroll, feedback speech)
    if (feedbackEl) {
      feedbackEl.addEventListener('click', function (event) {
        const btn = event && event.target && typeof event.target.closest === 'function'
          ? event.target.closest('[data-action]')
          : null;
        if (!btn) {
          return;
        }
        const act = btn.getAttribute('data-action');
        if (act === 'toggle-speech') {
          handleSpeechToggle('feedback');
        } else if (act === 'open-inline-hint') {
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
      lesplanPanel.addEventListener('click', function (event) {
        const closeBtn =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-action="close-lesplan"]')
            : null;
        if (closeBtn) {
          setLesplanOpen(false, true);
        }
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

    function executeActiveMissionReset() {
      const current = state.missions[state.activeIndex];
      if (!current) {
        return;
      }
      speech.stop();
      clearSpotlight();
      closeResetConfirm(false);
      if (isSandbox) {
        delete sandboxStateCache[currentWinEngineKey + ':' + currentSandboxPreset];
        const freshSandbox = buildSandboxLesson(currentWinEngineKey, { preset: currentSandboxPreset, sector: activeSectorId });
        if (freshSandbox) {
          mergedLesson = freshSandbox;
          const freshState = createShellState(mergedLesson, { modes });
          state.missions = freshState.missions;
        }
      } else {
        applyMissionReset(state, current.id);
        syncDraftInStorage();
      }
      mountMission(isSandbox ? 0 : state.activeIndex);
      setFeedback(
        isSandbox
          ? 'Vrije oefenwerkplaats ververst. Je kunt weer fris experimenteren zonder foutaftrek.'
          : 'Opdracht gereset. Je kunt nu opnieuw beginnen met 0 fouten.',
        'info'
      );
    }

    function executeFullLessonReset() {
      speech.stop();
      clearSpotlight();
      closeResetConfirm(false);
      if (draftRestoredBar) {
        draftRestoredBar.hidden = true;
      }
      if (isSandbox) {
        const cachedKeys = Object.keys(sandboxStateCache);
        for (let ck = 0; ck < cachedKeys.length; ck += 1) {
          delete sandboxStateCache[cachedKeys[ck]];
        }
        const freshSandbox = buildSandboxLesson(currentWinEngineKey, { preset: currentSandboxPreset, sector: activeSectorId });
        if (freshSandbox) {
          mergedLesson = freshSandbox;
          const freshState = createShellState(mergedLesson, { modes });
          state.missions = freshState.missions;
        }
      } else {
        applyLessonReset(state);
        if (storage && typeof storage.clearLessonDraft === 'function' && mergedLesson.id) {
          storage.clearLessonDraft(mergedLesson.id);
        }
      }
      elapsedSeconds = 0;
      sessionCompleted = false;
      sessionAttemptCounted = false;
      if (sessionTimerEl) {
        sessionTimerEl.textContent = '00:00';
      }
      mountMission(0);
      setFeedback(
        isSandbox
          ? 'Vrije oefenwerkplaats ververst. Je kunt weer fris experimenteren zonder foutaftrek.'
          : 'Alle opdrachten zijn gereset. Start opnieuw vanaf Opdracht 1 voor een score van minimaal 80%.',
        'info'
      );
    }

    // Wire Safe Reset Mission button (immediate 1-click on partial progress; inline confirm on completed mission)
    if (resetMissionBtn) {
      resetMissionBtn.addEventListener('click', function () {
        const current = state.missions[state.activeIndex];
        if (!current) {
          return;
        }
        if (!needsMissionResetConfirmation(current)) {
          executeActiveMissionReset();
          return;
        }
        if (pendingResetMode === 'mission') {
          executeActiveMissionReset();
          return;
        }
        openResetConfirm(
          'mission',
          'Opdracht ' + (state.activeIndex + 1) + ' is al afgerond. Opnieuw beginnen wist je voltooide voortgang voor deze opdracht.',
          resetMissionBtn
        );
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
        syncDraftInStorage();
        mountMission(worstRetryMissionIndex);
        setFeedback(
          'Opdracht ' + (worstRetryMissionIndex + 1) + ' is gereset. Werk deze opnieuw foutloos uit om op 80% of hoger te komen!',
          'info'
        );
      });
    }

    // Wire Full Lesson Retry button (inline confirm if any missions are completed)
    if (retryLessonBtn) {
      retryLessonBtn.addEventListener('click', function () {
        if (calculateScore(state).completedMissions > 0) {
          if (pendingResetMode === 'lesson') {
            executeFullLessonReset();
            return;
          }
          openResetConfirm(
            'lesson',
            'Je hebt al opdrachten in deze les voltooid. Weet je zeker dat je de hele les opnieuw wilt beginnen?',
            retryLessonBtn
          );
          return;
        }
        executeFullLessonReset();
      });
    }

    // Wire Inline Reset Confirm Bar buttons
    if (confirmResetBtn) {
      confirmResetBtn.addEventListener('click', function () {
        if (pendingResetMode === 'mission') {
          executeActiveMissionReset();
        } else if (pendingResetMode === 'lesson') {
          executeFullLessonReset();
        } else {
          closeResetConfirm(false);
        }
      });
    }
    if (cancelResetBtn) {
      cancelResetBtn.addEventListener('click', function () {
        closeResetConfirm(true);
      });
    }

    // Wire Draft Restored Banner buttons
    if (discardDraftBtn) {
      discardDraftBtn.addEventListener('click', function () {
        executeFullLessonReset();
      });
    }
    if (dismissDraftBannerBtn && draftRestoredBar) {
      dismissDraftBannerBtn.addEventListener('click', function () {
        draftRestoredBar.hidden = true;
      });
    }

    // Wire Mutable Web Audio button (shared with Win11 Quick Settings tray)
    function toggleShellAudio() {
      const isNowMuted = audio.toggle();
      if (audioBtn) {
        const label = isNowMuted ? 'Geluid inschakelen' : 'Geluid dempen';
        audioBtn.setAttribute('aria-pressed', isNowMuted ? 'true' : 'false');
        audioBtn.setAttribute('data-muted', isNowMuted ? 'true' : 'false');
        audioBtn.setAttribute('aria-label', label);
        audioBtn.setAttribute('title', label);
        audioBtn.innerHTML = getUiIconHtml(isNowMuted ? 'sound-off' : 'sound-on', 18);
      }
      syncWinTrayDom();
      return isNowMuted;
    }

    if (audioBtn) {
      audioBtn.addEventListener('click', function () {
        toggleShellAudio();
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

    // Wire interactive Windows 11 Desktop controls (Minimize, Maximize, Snap Layouts, Start Menu, Clipboard Alt+V, System Tray & Toast)
    const winStartBtn = appEl.querySelector('[data-win11-action="toggle-start"]');
    const winMaxBtn = appEl.querySelector('[data-win11-action="maximize"]');
    const winSnapBtn = appEl.querySelector('[data-win11-action="toggle-snap"]');
    const winClipBtn = appEl.querySelector('[data-win11-action="toggle-clipboard"]');
    const winTrayBtn = appEl.querySelector('[data-win11-action="toggle-tray"]');

    function hideWinToast() {
      if (winToastTimer !== null && typeof clearTimeout === 'function') {
        clearTimeout(winToastTimer);
      }
      winToastTimer = null;
      if (winToastEl) {
        winToastEl.hidden = true;
      }
    }

    function showWinToast(title, message) {
      if (shellDestroyed || !winToastEl) {
        return;
      }
      if (winToastTimer !== null && typeof clearTimeout === 'function') {
        clearTimeout(winToastTimer);
        winToastTimer = null;
      }
      if (winToastTitleEl) {
        winToastTitleEl.textContent = safeString(title) || 'Windows 11 Melding';
      }
      if (winToastTextEl) {
        winToastTextEl.textContent = safeString(message);
      }
      winToastEl.hidden = false;
      if (typeof setTimeout === 'function') {
        winToastTimer = setTimeout(function () {
          winToastTimer = null;
          if (!shellDestroyed && winToastEl) {
            winToastEl.hidden = true;
          }
        }, 4000);
      }
    }

    function syncSnapPopoverState() {
      if (!winSnapPopoverEl) {
        return;
      }
      const isMax = Boolean(winDesktopEl && winDesktopEl.classList.contains('is-win-maximized'));
      const activeSnap = isMax ? 'maximized' : (sidebarCollapsed ? 'wide' : 'standard');
      const snapOpts = winSnapPopoverEl.querySelectorAll('[data-win11-snap]');
      for (let i = 0; i < snapOpts.length; i += 1) {
        snapOpts[i].setAttribute(
          'aria-pressed',
          snapOpts[i].getAttribute('data-win11-snap') === activeSnap ? 'true' : 'false'
        );
      }
    }

    function syncWinMaximizeState() {
      const isMax = Boolean(winDesktopEl && winDesktopEl.classList.contains('is-win-maximized'));
      if (winMaxBtn) {
        winMaxBtn.setAttribute('aria-pressed', isMax ? 'true' : 'false');
        winMaxBtn.setAttribute('aria-label', isMax ? 'Venster herstellen' : 'Venster maximaliseren');
        winMaxBtn.setAttribute('title', isMax ? 'Herstellen' : 'Maximaliseren');
      }
      syncSnapPopoverState();
    }

    function setWinStartOpen(isOpen, options) {
      const opts = isPlainObject(options) ? options : {};
      const open = Boolean(isOpen);
      const wasOpen = Boolean(winStartMenuEl && !winStartMenuEl.hidden);
      if (open) {
        setWinSnapOpen(false);
        setWinClipboardOpen(false);
        setWinTrayOpen(false);
      }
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

    function setWinSnapOpen(isOpen, options) {
      const opts = isPlainObject(options) ? options : {};
      const open = Boolean(isOpen);
      const wasOpen = Boolean(winSnapPopoverEl && !winSnapPopoverEl.hidden);
      if (open) {
        setWinStartOpen(false);
        setWinClipboardOpen(false);
        setWinTrayOpen(false);
        syncSnapPopoverState();
      }
      if (winSnapPopoverEl) {
        winSnapPopoverEl.hidden = !open;
      }
      if (winSnapBtn) {
        winSnapBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open && !wasOpen && winSnapPopoverEl) {
        const firstOpt = winSnapPopoverEl.querySelector('[data-win11-snap]');
        if (firstOpt && typeof firstOpt.focus === 'function') {
          firstOpt.focus();
        }
      } else if (!open && wasOpen && opts.restoreFocus && winSnapBtn && typeof winSnapBtn.focus === 'function') {
        winSnapBtn.focus();
      }
    }

    function syncClipboardCounts() {
      const count = WorkplaceClipboard.getItems().length;
      if (winTbClipCountEl) {
        winTbClipCountEl.textContent = String(count);
      }
      if (winTrayClipCountEl) {
        winTrayClipCountEl.textContent = String(count);
      }
    }

    function getClipboardDisplayItems() {
      const items = WorkplaceClipboard.getItems();
      return items.length > 0 ? items : [DEFAULT_CLIPBOARD_SAMPLE];
    }

    function renderWinClipboardFlyout() {
      if (!winClipListEl) {
        return;
      }
      const displayItems = getClipboardDisplayItems();
      winClipListEl.innerHTML = displayItems
        .map(function (item, idx) {
          const badgeSuffix = item.isSample ? ' (voorbeeld)' : '';
          return (
            '<li class="win11-clip-item">' +
            '<span class="win11-clip-item__source">' + escapeHtml(item.sourceLabel + badgeSuffix) + '</span>' +
            '<p class="win11-clip-item__text">' + escapeHtml(item.text) + '</p>' +
            '<button type="button" class="win11-clip-paste-btn" data-clip-act="paste" data-win11-paste-idx="' + idx + '">Plak in actief veld</button>' +
            '</li>'
          );
        })
        .join('');
    }

    function setWinClipboardOpen(isOpen, options) {
      const opts = isPlainObject(options) ? options : {};
      const open = Boolean(isOpen);
      const wasOpen = Boolean(winClipFlyoutEl && !winClipFlyoutEl.hidden);
      if (open) {
        if (
          typeof document !== 'undefined' &&
          document.activeElement &&
          simulatorHost &&
          simulatorHost.contains(document.activeElement)
        ) {
          const activeEd = resolveSimEditableTarget(document.activeElement);
          if (activeEd) {
            lastFocusedSimEditable = activeEd;
          }
        }
        setWinStartOpen(false);
        setWinSnapOpen(false);
        setWinTrayOpen(false);
        renderWinClipboardFlyout();
      }
      if (winClipFlyoutEl) {
        winClipFlyoutEl.hidden = !open;
      }
      if (winClipBtn) {
        winClipBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open && !wasOpen && winClipFlyoutEl) {
        const firstPasteBtn = winClipFlyoutEl.querySelector('.win11-clip-paste-btn');
        if (firstPasteBtn && typeof firstPasteBtn.focus === 'function') {
          firstPasteBtn.focus();
        }
      } else if (!open && wasOpen && opts.restoreFocus && winClipBtn && typeof winClipBtn.focus === 'function') {
        winClipBtn.focus();
      }
    }

    function setWinTrayOpen(isOpen, options) {
      const opts = isPlainObject(options) ? options : {};
      const open = Boolean(isOpen);
      const wasOpen = Boolean(winTrayFlyoutEl && !winTrayFlyoutEl.hidden);
      if (open) {
        setWinStartOpen(false);
        setWinSnapOpen(false);
        setWinClipboardOpen(false);
        syncClipboardCounts();
        syncWinTrayDom();
      }
      if (winTrayFlyoutEl) {
        winTrayFlyoutEl.hidden = !open;
      }
      if (winTrayBtn) {
        winTrayBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open && !wasOpen && winTrayFlyoutEl) {
        const firstQuick =
          winTrayFlyoutEl.querySelector('[data-win11-tray-act]') ||
          winTrayFlyoutEl.querySelector('[data-win11-action="close-tray"]');
        if (firstQuick && typeof firstQuick.focus === 'function') {
          firstQuick.focus();
        }
      } else if (!open && wasOpen && opts.restoreFocus && winTrayBtn && typeof winTrayBtn.focus === 'function') {
        winTrayBtn.focus();
      }
    }

    function closeAllWin11Popovers() {
      setWinStartOpen(false);
      setWinSnapOpen(false);
      setWinClipboardOpen(false);
      setWinTrayOpen(false);
    }

    renderWinClipboardFlyout();
    syncClipboardCounts();
    syncWinTrayDom();

    const unsubscribeClipboard = WorkplaceClipboard.subscribe(function (action, entry) {
      if (shellDestroyed) {
        return;
      }
      syncClipboardCounts();
      renderWinClipboardFlyout();
      if (action === 'copy' && entry) {
        const preview = entry.text.length > 56 ? entry.text.slice(0, 56) + '…' : entry.text;
        showWinToast('Gekopieerd naar Windows-klembord', '"' + preview + '" (' + entry.sourceLabel + ')');
      }
    });

    if (winClipCaptureBtn) {
      winClipCaptureBtn.addEventListener('click', function () {
        let captured = '';
        if (
          lastFocusedSimEditable &&
          lastFocusedSimEditable.isConnected !== false &&
          (!simulatorHost || simulatorHost.contains(lastFocusedSimEditable)) &&
          isClipboardPasteTarget(lastFocusedSimEditable) &&
          (lastFocusedSimEditable.tagName === 'INPUT' || lastFocusedSimEditable.tagName === 'TEXTAREA') &&
          typeof lastFocusedSimEditable.selectionStart === 'number' &&
          typeof lastFocusedSimEditable.selectionEnd === 'number' &&
          lastFocusedSimEditable.selectionEnd > lastFocusedSimEditable.selectionStart
        ) {
          captured = safeString(lastFocusedSimEditable.value).slice(
            lastFocusedSimEditable.selectionStart,
            lastFocusedSimEditable.selectionEnd
          );
        }
        if (!captured && typeof window !== 'undefined' && typeof window.getSelection === 'function' && simulatorHost) {
          try {
            const sel = window.getSelection();
            if (
              sel &&
              ((sel.anchorNode && simulatorHost.contains(sel.anchorNode)) ||
                (sel.focusNode && simulatorHost.contains(sel.focusNode)))
            ) {
              captured = safeString(sel.toString());
            }
          } catch (_err) {}
        }
        if (!captured) {
          const activeTarget = resolveClipboardPasteTarget(simulatorHost, lastFocusedSimEditable);
          if (activeTarget) {
            const tag = typeof activeTarget.tagName === 'string' ? activeTarget.tagName.toUpperCase() : '';
            captured =
              tag === 'INPUT' || tag === 'TEXTAREA'
                ? safeString(activeTarget.value)
                : safeString(activeTarget.textContent);
          }
        }
        if (!captured.trim() && simulatorHost) {
          const selectedCellBtn = simulatorHost.querySelector('.excel-cell.is-selected');
          if (selectedCellBtn) {
            captured = safeString(selectedCellBtn.textContent);
          }
        }
        const cleanCaptured = captured.trim();
        if (cleanCaptured) {
          const appMeta = WIN11_APP_META[currentWinEngineKey];
          WorkplaceClipboard.copy(cleanCaptured, appMeta ? appMeta.short : 'Microsoft 365');
        } else {
          showWinToast(
            'Geen tekst gevonden om te kopiëren',
            'Selecteer eerst tekst of klik in een ingevuld veld in de simulator.'
          );
        }
      });
    }

    if (winClipListEl) {
      winClipListEl.addEventListener('click', function (event) {
        const btn =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-clip-act="paste"], [data-win11-paste-idx]')
            : null;
        if (!btn) {
          return;
        }
        const idxAttr = btn.getAttribute('data-win11-paste-idx');
        const idx = idxAttr !== null && idxAttr !== '' ? Number(idxAttr) : 0;
        const displayItems = getClipboardDisplayItems();
        const chosen = Number.isInteger(idx) && displayItems[idx] ? displayItems[idx] : null;
        if (!chosen) {
          return;
        }
        const targetField = resolveClipboardPasteTarget(simulatorHost, lastFocusedSimEditable);
        const isExcelFormulaBar = Boolean(targetField && getElAttr(targetField, 'data-xinput') === 'formula');
        const pasted = WorkplaceClipboard.pasteText(targetField, chosen.text, {
          replace: isExcelFormulaBar,
        });
        if (pasted) {
          if (isExcelFormulaBar && simulatorHost) {
            const commitBtn = simulatorHost.querySelector('[data-xact="commit-formula"]');
            if (commitBtn && typeof commitBtn.click === 'function') {
              commitBtn.click();
            }
            lastFocusedSimEditable = simulatorHost.querySelector('[data-xinput="formula"]');
          } else {
            lastFocusedSimEditable = targetField;
          }
          setWinClipboardOpen(false);
          showWinToast('Geplakt vanuit Windows-klembord', 'Tekst ingevoegd in het actieve invoerveld.');
        } else {
          showWinToast(
            'Geen actief invoerveld',
            'Klik eerst in een tekstveld, cel of document in de simulator om te plakken.'
          );
        }
      });
    }

    if (winTrayFlyoutEl) {
      winTrayFlyoutEl.addEventListener('click', function (event) {
        const trayBtn =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-win11-tray-act]')
            : null;
        if (!trayBtn) {
          return;
        }
        const act = trayBtn.getAttribute('data-win11-tray-act');
        if (act === 'toggle-sound') {
          toggleShellAudio();
        } else if (act === 'toggle-large-text') {
          updateReadingPrefs({ largeText: !readingPrefs.largeText });
        } else if (act === 'toggle-dyslexia') {
          updateReadingPrefs({ dyslexia: !readingPrefs.dyslexia });
        } else if (act === 'toggle-wide-window') {
          setSidebarCollapsed(!sidebarCollapsed, false);
          syncSnapPopoverState();
        } else if (act === 'open-clipboard') {
          setWinClipboardOpen(true);
        }
      });
    }

    if (winSnapPopoverEl) {
      winSnapPopoverEl.addEventListener('click', function (event) {
        const optBtn =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-win11-snap]')
            : null;
        if (!optBtn) {
          return;
        }
        const layout = optBtn.getAttribute('data-win11-snap');
        if (layout === 'standard') {
          if (winDesktopEl) {
            winDesktopEl.classList.remove('is-win-maximized');
          }
          setSidebarCollapsed(false, false);
          syncWinMaximizeState();
          restoreWinWindow();
          setWinSnapOpen(false);
        } else if (layout === 'wide') {
          if (winDesktopEl) {
            winDesktopEl.classList.remove('is-win-maximized');
          }
          setSidebarCollapsed(true, false);
          syncWinMaximizeState();
          restoreWinWindow();
          setWinSnapOpen(false);
        } else if (layout === 'maximized') {
          if (winDesktopEl) {
            winDesktopEl.classList.toggle('is-win-maximized');
          }
          syncWinMaximizeState();
          restoreWinWindow();
          setWinSnapOpen(false);
        }
      });
    }

    const winActionEls = appEl.querySelectorAll('[data-win11-action]');
    for (let w = 0; w < winActionEls.length; w += 1) {
      winActionEls[w].addEventListener('click', function () {
        const act = this.getAttribute('data-win11-action');
        if (act === 'minimize' || act === 'close') {
          if (winWindowEl) winWindowEl.hidden = true;
          if (winShortcutsEl) winShortcutsEl.hidden = false;
          closeAllWin11Popovers();
        } else if (act === 'restore') {
          closeAllWin11Popovers();
          restoreWinWindow();
        } else if (act === 'maximize') {
          closeAllWin11Popovers();
          if (winDesktopEl) {
            winDesktopEl.classList.toggle('is-win-maximized');
          }
          syncWinMaximizeState();
          restoreWinWindow();
        } else if (act === 'toggle-snap') {
          setWinSnapOpen(Boolean(winSnapPopoverEl && winSnapPopoverEl.hidden));
        } else if (act === 'toggle-start') {
          setWinStartOpen(Boolean(winStartMenuEl && winStartMenuEl.hidden));
        } else if (act === 'close-start') {
          setWinStartOpen(false, { restoreFocus: true });
        } else if (act === 'toggle-clipboard') {
          setWinClipboardOpen(Boolean(winClipFlyoutEl && winClipFlyoutEl.hidden));
        } else if (act === 'close-clipboard') {
          setWinClipboardOpen(false, { restoreFocus: true });
        } else if (act === 'clear-clipboard') {
          WorkplaceClipboard.clear();
          showWinToast('Windows-klembord gewist', 'Alle gekopieerde fragmenten zijn verwijderd.');
        } else if (act === 'toggle-tray') {
          setWinTrayOpen(Boolean(winTrayFlyoutEl && winTrayFlyoutEl.hidden));
        } else if (act === 'close-tray') {
          setWinTrayOpen(false, { restoreFocus: true });
        } else if (act === 'dismiss-toast') {
          hideWinToast();
        }
      });
    }

    function switchSandboxApp(rawEngineKey, contextDetail) {
      const targetEngine = normalizeSandboxEngine(rawEngineKey);
      if (!isSandbox || !targetEngine || shellDestroyed || sandboxSwitching) {
        return Promise.resolve(false);
      }
      closeAllWin11Popovers();
      restoreWinWindow();
      const ctx = isPlainObject(contextDetail) ? contextDetail : {};
      const customFileName = safeString(ctx.fileName || ctx.name || '').trim();
      const hasExplicitPreset = Boolean(safeString(ctx.preset).trim());
      const targetPreset = hasExplicitPreset
        ? normalizeSandboxPreset(targetEngine, ctx.preset)
        : (activePresetByEngine[targetEngine] || getDefaultSandboxPreset(targetEngine));

      if (targetEngine === currentWinEngineKey && !customFileName && targetPreset === currentSandboxPreset) {
        return Promise.resolve(true);
      }

      // Snapshot active simulator state into sandboxStateCache before switching apps/presets
      if (activeController && typeof activeController.getState === 'function') {
        try {
          const prevKey = currentWinEngineKey + ':' + currentSandboxPreset;
          const rawSnap = cloneSerializableState(activeController.getState());
          const curM = state.missions[0];
          if (rawSnap) {
            sandboxStateCache[prevKey] = {
              engineState: rawSnap,
              stickyChecklist:
                curM && isPlainObject(curM.checklist) ? Object.assign({}, curM.checklist) : null,
              completed: Boolean(curM && curM.completed),
              summary: safeString(curM && curM.summary),
            };
          }
        } catch (_err) {}
      }

      sandboxSwitching = true;
      return ensureEngineLoaded(targetEngine, root, curriculum).then(function (loaded) {
        sandboxSwitching = false;
        if (shellDestroyed) {
          return false;
        }
        if (!loaded) {
          showWinToast('Simulator kon niet worden geladen', 'Controleer de lokale bestanden voor "' + targetEngine + '".');
          return false;
        }
        const buildOpts = Object.assign({}, ctx, { preset: targetPreset, sector: activeSectorId });
        const nextLesson = buildSandboxLesson(targetEngine, buildOpts);
        if (!nextLesson) {
          return false;
        }
        currentSandboxPreset = nextLesson.sandboxPreset || targetPreset;
        activePresetByEngine[targetEngine] = currentSandboxPreset;
        const targetCacheKey = targetEngine + ':' + currentSandboxPreset;
        if (customFileName) {
          delete sandboxStateCache[targetCacheKey];
        }

        mergedLesson = nextLesson;
        const nextState = createShellState(mergedLesson, { modes });
        state.lessonId = nextState.lessonId;
        state.activeIndex = 0;
        state.missions = nextState.missions;

        const cached = !customFileName ? sandboxStateCache[targetCacheKey] : null;
        if (cached && isPlainObject(cached.engineState) && state.missions[0]) {
          const clonedEngineState = cloneSerializableState(cached.engineState);
          state.missions[0].engineState = clonedEngineState;
          if (isPlainObject(state.missions[0].raw)) {
            state.missions[0].raw.initialState = cloneSerializableState(cached.engineState);
            state.missions[0].raw.config = mergeSandboxStateIntoConfig(
              targetEngine,
              state.missions[0].raw.config,
              clonedEngineState
            );
          }
          if (isPlainObject(cached.stickyChecklist)) {
            const sticky = {};
            const skKeys = Object.keys(cached.stickyChecklist);
            for (let sk = 0; sk < skKeys.length; sk += 1) {
              if (cached.stickyChecklist[skKeys[sk]] === true) {
                sticky[skKeys[sk]] = true;
                if (Object.prototype.hasOwnProperty.call(state.missions[0].checklist, skKeys[sk])) {
                  state.missions[0].checklist[skKeys[sk]] = true;
                }
              }
            }
            state.missions[0].stickyChecklist = sticky;
          }
          if (cached.completed) {
            state.missions[0].completed = true;
            state.missions[0].summary = safeString(cached.summary);
          }
        }

        appEl.setAttribute('data-lesson-id', mergedLesson.id);
        appEl.setAttribute('data-onderdeel', mergedLesson.onderdeel);
        if (typeof document !== 'undefined' && mergedLesson.title) {
          document.title = mergedLesson.title + ' — Microsoft 365 (Office 365) | ROC van Amsterdam';
        }
        if (topbarTrackBadgeEl) {
          topbarTrackBadgeEl.textContent = 'Vrije Oefenwerkplaats · ' + mergedLesson.onderdeelLabel;
        }
        if (topbarTitleEl) {
          topbarTitleEl.textContent = mergedLesson.title;
        }
        if (topbarSubtitleEl) {
          topbarSubtitleEl.textContent = mergedLesson.subtitle;
        }
        if (missionEyebrowEl) {
          missionEyebrowEl.textContent = 'Vrije Oefenwerkplaats · ' + mergedLesson.onderdeelLabel;
        }
        if (lesplanPanel) {
          lesplanPanel.innerHTML = renderLesplanHtml(mergedLesson);
        }
        const firstTab = appEl.querySelector('[data-mission-tab]');
        if (firstTab && state.missions[0]) {
          firstTab.setAttribute('data-mission-tab', state.missions[0].id);
          firstTab.setAttribute('title', state.missions[0].title);
          const tabLbl = firstTab.querySelector('[data-role="tab-label"]');
          if (tabLbl) {
            tabLbl.textContent = state.missions[0].title;
          }
        }
        mountMission(0);
        showWinToast(
          mergedLesson.onderdeelLabel + ' geopend',
          customFileName
            ? 'Bestand "' + customFileName + '" geopend in de vrije oefenwerkplaats.'
            : 'Vrije oefenwerkplaats gewisseld — je werk en het Windows-klembord blijven bewaard.'
        );
        return true;
      });
    }

    if (sandboxSwitcherEl) {
      sandboxSwitcherEl.addEventListener('click', function (event) {
        const presetPill =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-sandbox-preset]')
            : null;
        if (presetPill) {
          const chosenPreset = presetPill.getAttribute('data-sandbox-preset');
          if (chosenPreset) {
            switchSandboxApp(currentWinEngineKey, { preset: chosenPreset });
          }
          return;
        }
        const pill =
          event && event.target && typeof event.target.closest === 'function'
            ? event.target.closest('[data-sandbox-switch]')
            : null;
        if (!pill) {
          return;
        }
        const targetEngine = pill.getAttribute('data-sandbox-switch');
        if (targetEngine) {
          switchSandboxApp(targetEngine);
        }
      });
    }

    if (isSandbox && sandboxBpvNoteEl) {
      sandboxBpvNoteEl.addEventListener('input', function () {
        const eng = normalizeSandboxEngine(currentWinEngineKey) || 'word';
        sandboxBpvNotes[eng] = safeString(sandboxBpvNoteEl.value).slice(0, 500);
      });
    }

    if (isSandbox && sandboxBpvCopyBtn) {
      sandboxBpvCopyBtn.addEventListener('click', function () {
        const eng = normalizeSandboxEngine(currentWinEngineKey) || 'word';
        const card = getSandboxBpvCard(eng, activeSectorId, storage);
        const noteText = safeString(sandboxBpvNotes[eng] || (sandboxBpvNoteEl && sandboxBpvNoteEl.value)).trim();
        const lines = [
          card ? card.title : 'BPV-Voorbereidingskaart',
          card && card.sectorLabel ? 'Sectordomein: ' + card.sectorLabel + ' (' + card.sectorCompany + ')' : '',
          card ? 'Stageproduct: ' + card.deliverable : '',
          noteText ? 'Eigen stagenotitie: ' + noteText : 'Eigen stagenotitie: (nog aan te vullen tijdens stagegesprek)',
        ].filter(Boolean);
        const summary = lines.join(' — ');
        WorkplaceClipboard.copy(summary, 'BPV-Transferkaart');
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          try {
            navigator.clipboard.writeText(lines.join('\n')).catch(function () {});
          } catch (_err) {}
        }
        showWinToast('BPV-voorbereiding gekopieerd', 'Je BPV-samenvatting staat op het Windows-klembord (Alt+V) voor je stagegesprek.');
      });
    }

    if (isSandbox && sandboxBpvPrintBtn && sandboxBpvPrintPanel) {
      sandboxBpvPrintBtn.addEventListener('click', function () {
        const eng = normalizeSandboxEngine(currentWinEngineKey) || 'word';
        const card = getSandboxBpvCard(eng, activeSectorId, storage);
        const noteText = safeString(sandboxBpvNotes[eng] || (sandboxBpvNoteEl && sandboxBpvNoteEl.value)).trim();
        const activeM = state.missions[0];
        const progress = activeM ? getChecklistProgress(activeM) : { completed: 0, total: 0 };
        const studentName = storage && typeof storage.getStudentName === 'function' ? storage.getStudentName() : '';
        sandboxBpvPrintPanel.innerHTML =
          '<div class="sandbox-bpv-print__card">' +
          '<div class="sandbox-bpv-print__head">' +
          '<div>' + getRocvaLogoHtml({ variant: 'light', compact: false }) + '</div>' +
          '<span class="sandbox-bpv-print__date">' + escapeHtml(formatDutchDate()) + '</span>' +
          '</div>' +
          '<h1 class="sandbox-bpv-print__title">' + escapeHtml(card ? card.title : 'BPV-Voorbereidingskaart') + '</h1>' +
          '<p class="sandbox-bpv-print__meta">' +
          escapeHtml(
            (studentName ? 'Student: ' + studentName + ' · ' : '') +
            (card && card.sectorLabel ? 'Sectordomein: ' + card.sectorLabel + ' · ' : '') +
            'Oefenstappen voorbereid: ' + progress.completed + ' / ' + progress.total
          ) +
          '</p>' +
          '<p class="sandbox-bpv-print__deliverable"><strong>Beoogd stageproduct:</strong> ' + escapeHtml(card ? card.deliverable : '') + '</p>' +
          '<h2 class="sandbox-bpv-print__sub">Gespreksvragen voor praktijkopleider / BPV-docent</h2>' +
          '<ul class="sandbox-bpv-print__list">' +
          (card ? card.prompts.map(function (pr) { return '<li>' + escapeHtml(pr) + '</li>'; }).join('') : '') +
          '</ul>' +
          '<h2 class="sandbox-bpv-print__sub">Eigen voorbereidingsnotitie</h2>' +
          '<p class="sandbox-bpv-print__note">' +
          escapeHtml(noteText || 'Ruimte voor eigen aantekeningen tijdens het BPV-stagegesprek.') +
          '</p>' +
          '<p class="sandbox-bpv-print__foot">ROC van Amsterdam | Flevoland · MBO College Westpoort — Vrije Oefenwerkplaats (BPV-transferkaart, geen officieel MOS-certificaat).</p>' +
          '</div>';
        appEl.setAttribute('data-sandbox-bpv-print', 'true');
        if (typeof window !== 'undefined' && typeof window.print === 'function') {
          try {
            window.print();
          } catch (_err) {}
        }
        if (typeof setTimeout === 'function') {
          setTimeout(function () {
            appEl.removeAttribute('data-sandbox-bpv-print');
          }, 400);
        } else {
          appEl.removeAttribute('data-sandbox-bpv-print');
        }
      });
    }

    function findLessonMissionIndexForEngine(targetEngine) {
      if (!targetEngine || !Array.isArray(state.missions)) {
        return -1;
      }
      let firstIncomplete = -1;
      let firstAny = -1;
      for (let i = 0; i < state.missions.length; i += 1) {
        const cand = state.missions[i];
        if (cand && cand.engine === targetEngine) {
          if (firstAny === -1) {
            firstAny = i;
          }
          if (!cand.completed && firstIncomplete === -1) {
            firstIncomplete = i;
          }
        }
      }
      return firstIncomplete !== -1 ? firstIncomplete : firstAny;
    }

    function onOpenAppEvent(event) {
      if (shellDestroyed || !event || event.__o365OpenAppHandled) {
        return;
      }
      event.__o365OpenAppHandled = true;
      const detail = isPlainObject(event.detail) ? event.detail : {};
      const targetEngine = resolveTargetEngineFromOpenAppDetail(detail);
      const fileName = safeString(detail.fileName || detail.name || detail.file || detail.title).trim();
      if (!targetEngine) {
        if (fileName) {
          showWinToast('Bestand geselecteerd', '"' + fileName + '" is geopend in Verkenner.');
        }
        return;
      }
      if (isSandbox) {
        switchSandboxApp(targetEngine, { fileName });
        return;
      }
      const matchIdx = findLessonMissionIndexForEngine(targetEngine);
      const targetMeta = WIN11_APP_META[targetEngine];
      const targetLabel = targetMeta ? targetMeta.short : targetEngine;
      if (matchIdx !== -1) {
        const openMatchedMission = function () {
          if (shellDestroyed) {
            return;
          }
          if (matchIdx !== state.activeIndex) {
            mountMission(matchIdx);
          } else {
            restoreWinWindow();
          }
          showWinToast(
            targetLabel + ' geopend',
            (fileName ? '"' + fileName + '" → ' : '') +
              'Opdracht ' +
              (matchIdx + 1) +
              ': ' +
              state.missions[matchIdx].title
          );
        };
        if (getEngine(targetEngine)) {
          openMatchedMission();
        } else {
          ensureEngineLoaded(targetEngine, root, curriculum).then(openMatchedMission);
        }
      } else {
        const activeMeta = WIN11_APP_META[currentWinEngineKey];
        const activeLabel = activeMeta ? activeMeta.short : currentWinEngineKey;
        showWinToast(
          targetLabel,
          (fileName ? '"' + fileName + '": ' : '') +
            'In deze praktijkles werk je in ' +
            activeLabel +
            '.'
        );
      }
    }

    function onDocWinOverlayClick(event) {
      const target = event && event.target ? event.target : null;
      if (target && target.isConnected === false) {
        return;
      }
      if (winStartMenuEl && !winStartMenuEl.hidden) {
        if (!target || (!winStartMenuEl.contains(target) && !(winStartBtn && winStartBtn.contains(target)))) {
          setWinStartOpen(false);
        }
      }
      if (winSnapPopoverEl && !winSnapPopoverEl.hidden) {
        if (!target || (!winSnapPopoverEl.contains(target) && !(winSnapBtn && winSnapBtn.contains(target)))) {
          setWinSnapOpen(false);
        }
      }
      if (winClipFlyoutEl && !winClipFlyoutEl.hidden) {
        if (!target || (!winClipFlyoutEl.contains(target) && !(winClipBtn && winClipBtn.contains(target)))) {
          setWinClipboardOpen(false);
        }
      }
      if (winTrayFlyoutEl && !winTrayFlyoutEl.hidden) {
        if (!target || (!winTrayFlyoutEl.contains(target) && !(winTrayBtn && winTrayBtn.contains(target)))) {
          setWinTrayOpen(false);
        }
      }
    }

    const winTaskbarApps = appEl.querySelectorAll('[data-win11-tbapp], [data-win11-startapp]');
    for (let tb = 0; tb < winTaskbarApps.length; tb += 1) {
      winTaskbarApps[tb].addEventListener('click', function () {
        const clickedApp = this.getAttribute('data-win11-tbapp') || this.getAttribute('data-win11-startapp');
        closeAllWin11Popovers();
        if (isSandbox && clickedApp && clickedApp !== currentWinEngineKey) {
          switchSandboxApp(clickedApp);
          return;
        }
        if (clickedApp === currentWinEngineKey) {
          restoreWinWindow();
          return;
        }
        const matchIdx = !isSandbox ? findLessonMissionIndexForEngine(clickedApp) : -1;
        if (matchIdx !== -1) {
          const targetMeta = WIN11_APP_META[clickedApp];
          const targetLabel = targetMeta ? targetMeta.short : clickedApp;
          const switchToLessonApp = function () {
            if (shellDestroyed) {
              return;
            }
            restoreWinWindow();
            mountMission(matchIdx);
            showWinToast(
              targetLabel + ' geopend',
              'Opdracht ' + (matchIdx + 1) + ': ' + state.missions[matchIdx].title
            );
          };
          if (getEngine(clickedApp)) {
            switchToLessonApp();
          } else {
            ensureEngineLoaded(clickedApp, root, curriculum).then(switchToLessonApp);
          }
          return;
        }
        const activeMeta = WIN11_APP_META[currentWinEngineKey];
        restoreWinWindow();
        setFeedback(
          'Voor deze opdracht werk je in ' + (activeMeta ? activeMeta.short : currentWinEngineKey) + '. Het openstaande werkvenster staat voor je klaar!',
          'info'
        );
      });
    }

    // Document-level ?, Alt+V, Alt+Z, Escape cascade, Win11 overlay outside-click, fullscreen & window listeners
    function onDocKeydown(event) {
      const lowerKey = safeString(event && event.key).toLowerCase();
      if (
        !event.defaultPrevented &&
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        lowerKey === 'v'
      ) {
        event.preventDefault();
        if (winClipFlyoutEl && winClipFlyoutEl.hidden) {
          setWinClipboardOpen(true);
        } else {
          const restoreSimTarget =
            lastFocusedSimEditable &&
            lastFocusedSimEditable.isConnected !== false &&
            (!simulatorHost || simulatorHost.contains(lastFocusedSimEditable))
              ? lastFocusedSimEditable
              : null;
          setWinClipboardOpen(false, { restoreFocus: !restoreSimTarget });
          if (restoreSimTarget && typeof restoreSimTarget.focus === 'function') {
            restoreSimTarget.focus();
          }
        }
        return;
      }
      if (
        !event.defaultPrevented &&
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        lowerKey === 'z'
      ) {
        event.preventDefault();
        setSidebarCollapsed(!sidebarCollapsed, true);
        syncSnapPopoverState();
        return;
      }
      if (
        !event.defaultPrevented &&
        event.key === '?' &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !isEditableEventTarget(event.target)
      ) {
        event.preventDefault();
        if (shortcutsModal && shortcutsModal.hidden) {
          openShortcutsModal((typeof document !== 'undefined' && document.activeElement) || shortcutsBtn);
        } else {
          closeShortcutsModal();
        }
        return;
      }
      if (event.key !== 'Escape') {
        return;
      }
      if (shortcutsModal && !shortcutsModal.hidden) {
        event.preventDefault();
        closeShortcutsModal();
        return;
      }
      if (leescomfortPanel && !leescomfortPanel.hidden) {
        event.preventDefault();
        setLeescomfortOpen(false, true);
        return;
      }
      if (resetConfirmBar && !resetConfirmBar.hidden) {
        event.preventDefault();
        closeResetConfirm(true);
        return;
      }
      if (winSnapPopoverEl && !winSnapPopoverEl.hidden) {
        event.preventDefault();
        setWinSnapOpen(false, { restoreFocus: true });
        return;
      }
      if (winClipFlyoutEl && !winClipFlyoutEl.hidden) {
        event.preventDefault();
        setWinClipboardOpen(false, { restoreFocus: true });
        return;
      }
      if (winTrayFlyoutEl && !winTrayFlyoutEl.hidden) {
        event.preventDefault();
        setWinTrayOpen(false, { restoreFocus: true });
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

    function onWindowPagehide() {
      speech.stop();
    }

    function onWindowStorage(event) {
      if (shellDestroyed) {
        return;
      }
      const key = event && typeof event.key === 'string' ? event.key : '';
      if (!key || key === 'o365_mbo_v1_reading_prefs') {
        if (storage && typeof storage.getReadingPrefs === 'function') {
          applyCurrentReadingPrefs(storage.getReadingPrefs());
        }
      }
    }

    appEl.addEventListener('o365:open-app', onOpenAppEvent);
    if (typeof document !== 'undefined') {
      document.addEventListener('click', onDocWinOverlayClick);
      document.addEventListener('keydown', onDocKeydown);
      document.addEventListener('fullscreenchange', syncFullscreenState);
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', onWindowPagehide);
      window.addEventListener('storage', onWindowStorage);
      window.addEventListener('o365:open-app', onOpenAppEvent);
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

    // Read-only hydrate of saved Leescomfort prefs (ZERO passive writes!)
    if (storage && typeof storage.getReadingPrefs === 'function') {
      applyCurrentReadingPrefs(storage.getReadingPrefs());
    } else {
      applyCurrentReadingPrefs(readingPrefs);
    }

    // Restore mid-lesson completed missions from SafeStorage draft (if any; skipped in Sandbox mode)
    let initialMissionIndex = 0;
    if (
      !isSandbox &&
      state.missions.length > 0 &&
      storage &&
      typeof storage.getLessonDraft === 'function' &&
      mergedLesson.id
    ) {
      const savedDraft = storage.getLessonDraft(mergedLesson.id);
      const draftResult = applyLessonDraft(state, savedDraft);
      if (draftResult.restoredCount > 0) {
        initialMissionIndex = draftResult.firstUnfinishedIndex;
        elapsedSeconds = draftResult.elapsedSeconds || 0;
        if (sessionTimerEl) {
          sessionTimerEl.textContent = formatElapsedTimer(elapsedSeconds);
        }
        if (draftRestoredBar && draftRestoredTextEl) {
          draftRestoredTextEl.textContent =
            'Voortgang hervat: ' +
            draftResult.restoredCount +
            ' van ' +
            state.missions.length +
            ' opdrachten waren al opgeslagen. Je gaat verder bij Opdracht ' +
            (initialMissionIndex + 1) +
            '.';
          draftRestoredBar.hidden = false;
        }
      }
    }

    // Mount initial mission (0 or first unfinished from draft) immediately if missions exist
    if (state.missions.length > 0) {
      mountMission(initialMissionIndex);
    } else {
      syncPracticeModeDom();
      updateHudAndCertificate();
    }

    // Show non-blocking 3-step onboarding tour ONLY in guided non-exam structured lessons when tour_seen is false
    const tourSeen = Boolean(storage && typeof storage.get === 'function' && storage.get('tour_seen', false));
    if (!isSandbox && shouldShowOnboardingTour(mergedLesson, state.practiceMode, tourSeen)) {
      openTour(0);
    }

    const shellHandle = {
      state,
      isSandbox,
      mountMission,
      switchSandboxApp,
      showWinToast,
      getMetrics: function () {
        return calculateScore(state);
      },
      destroy: function () {
        shellDestroyed = true;
        mountToken += 1;
        speech.destroy();
        clearSpotlight();
        clearTourFocus();
        hideWinToast();
        unsubscribeClipboard();
        if (clockInterval !== null && typeof clearInterval === 'function') {
          clearInterval(clockInterval);
        }
        if (sessionTimerInterval !== null && typeof clearInterval === 'function') {
          clearInterval(sessionTimerInterval);
        }
        if (simulatorHost) {
          simulatorHost.removeEventListener('pointerdown', onSimulatorInteractClearSpotlight, true);
          simulatorHost.removeEventListener('click', onSimulatorInteractClearSpotlight, true);
          simulatorHost.removeEventListener('focusin', onSimulatorFocusIn);
          simulatorHost.removeEventListener('copy', onSimulatorCopy);
        }
        appEl.removeEventListener('o365:open-app', onOpenAppEvent);
        teardownActiveController();
        if (typeof document !== 'undefined') {
          document.removeEventListener('click', onDocWinOverlayClick);
          document.removeEventListener('keydown', onDocKeydown);
          document.removeEventListener('fullscreenchange', syncFullscreenState);
        }
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          window.removeEventListener('pagehide', onWindowPagehide);
          window.removeEventListener('storage', onWindowStorage);
          window.removeEventListener('o365:open-app', onOpenAppEvent);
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
    const bootStorage = global.O365 && global.O365.SafeStorage;
    if (
      bootStorage &&
      typeof bootStorage.getReadingPrefs === 'function' &&
      typeof bootStorage.applyReadingPrefsToDocument === 'function'
    ) {
      bootStorage.applyReadingPrefsToDocument(bootStorage.getReadingPrefs(), document);
    }

    const root = sanitizeRoot(document.body.dataset.root);
    const idInfo = resolveLessonId();
    const curriculum = global.O365 && global.O365.CURRICULUM;

    // Vrije Oefenwerkplaats (Sandbox Mode) — strictly portal-only (!isEmbed && !isLocked) and only when no ?id= is given
    if (!modes.isEmbed && !modes.isLocked && idInfo.source === 'none') {
      const sandboxEngine = resolveSandboxQueryEngine();
      if (sandboxEngine) {
        const sandboxPreset = resolveSandboxQueryPreset(sandboxEngine);
        const sandboxSector = resolveActiveSectorId(bootStorage);
        const sandboxLesson = buildSandboxLesson(sandboxEngine, { preset: sandboxPreset, sector: sandboxSector });
        if (sandboxLesson) {
          if (getEngine(sandboxEngine)) {
            return Promise.resolve(mount(appEl, sandboxLesson, { modes, root, isSandbox: true, sector: sandboxSector }));
          }
          appEl.setAttribute('data-lesson-id', sandboxLesson.id);
          appEl.setAttribute('data-level', String(sandboxLesson.level));
          appEl.setAttribute('data-onderdeel', sandboxLesson.onderdeel);
          appEl.setAttribute('data-week', String(sandboxLesson.week));
          appEl.setAttribute('data-shell-status', 'loading');
          appEl.innerHTML =
            '<section class="shell-loading" role="status" aria-live="polite">' +
            '<h1>Vrije Oefenwerkplaats wordt geladen…</h1>' +
            '<p>' + escapeHtml(sandboxLesson.title) + '</p>' +
            '</section>';
          return ensureEngineLoaded(sandboxEngine, root, curriculum).then(function (loaded) {
            if (!loaded) {
              renderPackUnavailableFallback(appEl, sandboxLesson, modes, root);
              return null;
            }
            return mount(appEl, sandboxLesson, { modes, root, isSandbox: true, sector: sandboxSector });
          });
        }
      }
    }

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
    WorkplaceClipboard,
    SANDBOX_APPS,
    SANDBOX_PRESETS,
    SANDBOX_BPV_CARDS,
    getSandboxBpvCard,
    resolveActiveSectorContext,
    M365_UI_CUES,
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
    ensureEngineLoaded,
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
    buildWorkplaceNormStatus,
    getCertificateModeInfo,
    buildDebriefScorecard,
    buildWorkplaceNormComparison,
    getSandboxPresetsForEngine,
    buildSandboxLesson,
    isClipboardPasteTarget,
    isExcludedClipboardChromeInput,
    resolveClipboardPasteTarget,
    cloneSerializableState,
    mergeSandboxStateIntoConfig,
    isSpeechSupported,
    buildSpeechText,
    createSpeechHelper,
    SPOTLIGHT_MAP,
    resolveSpotlightTarget,
    TOUR_STEPS,
    shouldShowOnboardingTour,
    ENGINE_SHORTCUTS,
    SHELL_SHORTCUTS,
    getShortcutsForEngine,
    isEditableEventTarget,
    buildLessonDraftPayload,
    applyLessonDraft,
    needsMissionResetConfirmation,
    resolveNextWeekLesson,
    createLessonSession,
    formatDutchDate,
    mount,
    boot,
  });

  ns.ENGINES = ENGINES;
  ns.LESSONS = LESSONS;
  ns.SimUI = SimUI;
  ns.WorkplaceClipboard = WorkplaceClipboard;
  ns.SANDBOX_APPS = SANDBOX_APPS;
  ns.SANDBOX_PRESETS = SANDBOX_PRESETS;
  ns.buildSandboxLesson = buildSandboxLesson;
  ns.buildWorkplaceNormComparison = buildWorkplaceNormComparison;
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
      WorkplaceClipboard,
      SANDBOX_APPS,
      SANDBOX_PRESETS,
      SANDBOX_BPV_CARDS,
      getSandboxBpvCard,
      resolveActiveSectorContext,
      M365_UI_CUES,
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
      ensureEngineLoaded,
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
      buildWorkplaceNormStatus,
      getCertificateModeInfo,
      buildDebriefScorecard,
      buildWorkplaceNormComparison,
      getSandboxPresetsForEngine,
      buildSandboxLesson,
      isClipboardPasteTarget,
      isExcludedClipboardChromeInput,
      resolveClipboardPasteTarget,
      cloneSerializableState,
      mergeSandboxStateIntoConfig,
      isSpeechSupported,
      buildSpeechText,
      createSpeechHelper,
      SPOTLIGHT_MAP,
      resolveSpotlightTarget,
      TOUR_STEPS,
      shouldShowOnboardingTour,
      ENGINE_SHORTCUTS,
      SHELL_SHORTCUTS,
      getShortcutsForEngine,
      isEditableEventTarget,
      buildLessonDraftPayload,
      applyLessonDraft,
      needsMissionResetConfirmation,
      resolveNextWeekLesson,
      createLessonSession,
      formatDutchDate,
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
