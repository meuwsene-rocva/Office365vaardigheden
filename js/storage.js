(function (global) {
  'use strict';

  const STORAGE_PREFIX = 'o365_mbo_v1_';
  const CANONICAL_ONDERDELEN = Object.freeze([
    'word',
    'excel',
    'powerpoint',
    'outlook',
    'onedrive-sharepoint',
    'teams',
    'onenote-forms-planner',
    'veilig-ai',
  ]);
  const WEEKS_PER_MODULE = 5;
  const PASS_THRESHOLD = 80;
  const KEY_STUDENT_NAME = 'student_name';
  const KEY_RESULTS = 'results';
  const KEY_READING_PREFS = 'reading_prefs';
  const KEY_TOUR_SEEN = 'tour_seen';
  const DRAFT_KEY_PREFIX = 'draft_';
  const DRAFT_VERSION = 1;
  const DRAFT_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
  const MAX_DRAFT_MISSIONS = 12;
  const MAX_ERROR_LOG = 30;
  const MAX_DRAFT_SUMMARY_LEN = 300;
  const MAX_DRAFT_ERROR_LEN = 240;
  const MAX_DRAFT_ELAPSED_SECONDS = 28800;
  const MAX_DRAFT_HINTS_USED = 500;
  const VALID_LESSON_ID_RE = /^[a-z0-9][a-z0-9-]{1,48}$/i;
  const PROBE_KEY = STORAGE_PREFIX + '__probe__';
  const UNSAFE_OBJECT_KEYS = new Set([
    '__proto__',
    'constructor',
    'prototype',
    'toString',
    'valueOf',
    'hasOwnProperty',
    'isPrototypeOf',
    'propertyIsEnumerable',
    'toLocaleString',
    '__defineGetter__',
    '__defineSetter__',
    '__lookupGetter__',
    '__lookupSetter__',
  ]);

  function resolveDefaultBackend() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch (_err) {
      return null;
    }
    try {
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage;
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  function hasStorageInterface(backend) {
    return Boolean(
      backend &&
      typeof backend === 'object' &&
      typeof backend.getItem === 'function' &&
      typeof backend.setItem === 'function' &&
      typeof backend.removeItem === 'function'
    );
  }

  function probeBackend(backend) {
    if (!hasStorageInterface(backend)) {
      return false;
    }
    try {
      backend.setItem(PROBE_KEY, '1');
      const readBack = backend.getItem(PROBE_KEY);
      backend.removeItem(PROBE_KEY);
      return readBack === '1';
    } catch (_err) {
      try {
        backend.removeItem(PROBE_KEY);
      } catch (_cleanupErr) {}
      return false;
    }
  }

  function normalizeLevel(level) {
    if (typeof level === 'number') {
      return Number.isInteger(level) && level >= 1 && level <= 4 ? level : null;
    }
    if (typeof level === 'string') {
      const trimmed = level.trim();
      if (!/^[1-4]$/.test(trimmed)) {
        return null;
      }
      return Number(trimmed);
    }
    return null;
  }

  function toNonNegativeInt(value) {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      typeof value === 'boolean' ||
      typeof value === 'symbol'
    ) {
      return 0;
    }
    let num;
    try {
      num = Number(value);
    } catch (_err) {
      return 0;
    }
    if (!Number.isFinite(num) || num < 0) {
      return 0;
    }
    return Math.round(num);
  }

  function toClampedScore(value) {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      typeof value === 'boolean' ||
      typeof value === 'symbol'
    ) {
      return 0;
    }
    let num;
    try {
      num = Number(value);
    } catch (_err) {
      return 0;
    }
    if (!Number.isFinite(num)) {
      return 0;
    }
    return Math.max(0, Math.min(100, Math.round(num)));
  }

  function normalizeTimestamp(value) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) {
        return date.toISOString();
      }
    }
    return new Date().toISOString();
  }

  function isPlainObject(value) {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value));
  }

  function isSafeKey(key) {
    return typeof key === 'string' && key.length > 0 && !UNSAFE_OBJECT_KEYS.has(key);
  }

  function cloneSafePlainObject(obj) {
    const copy = {};
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (isSafeKey(k)) {
        Object.defineProperty(copy, k, {
          value: obj[k],
          enumerable: true,
          writable: true,
          configurable: true,
        });
      }
    }
    return copy;
  }

  function getModuleLessonIds(level, onderdeelSlug) {
    const lvl = normalizeLevel(level);
    if (lvl === null) {
      return [];
    }
    const slug = typeof onderdeelSlug === 'string' ? onderdeelSlug.trim().toLowerCase() : '';
    if (lvl === 1) {
      if (slug === '' || slug === 'basis' || slug === 'basiscursus') {
        const ids = [];
        for (let w = 1; w <= WEEKS_PER_MODULE; w += 1) {
          ids.push('n1-basis-w' + w);
        }
        return ids;
      }
      return [];
    }
    if (!CANONICAL_ONDERDELEN.includes(slug)) {
      return [];
    }
    const ids = [];
    for (let w = 1; w <= WEEKS_PER_MODULE; w += 1) {
      ids.push('n' + lvl + '-' + slug + '-w' + w);
    }
    return ids;
  }

  function getLevelLessonIds(level) {
    const lvl = normalizeLevel(level);
    if (lvl === null) {
      return [];
    }
    if (lvl === 1) {
      return getModuleLessonIds(1, 'basis');
    }
    const ids = [];
    for (let i = 0; i < CANONICAL_ONDERDELEN.length; i += 1) {
      const slug = CANONICAL_ONDERDELEN[i];
      for (let w = 1; w <= WEEKS_PER_MODULE; w += 1) {
        ids.push('n' + lvl + '-' + slug + '-w' + w);
      }
    }
    return ids;
  }

  function isResultCompleted(res) {
    if (!isPlainObject(res)) {
      return false;
    }
    if (res.passed === true) {
      return true;
    }
    const totalM = toNonNegativeInt(res.totalMissions);
    const doneM = toNonNegativeInt(res.completedMissions);
    if (totalM > 0) {
      return doneM >= totalM;
    }
    return typeof res.score === 'number' && Number.isFinite(res.score);
  }

  function normalizeReadingPrefs(raw) {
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
    const clean = normalizeReadingPrefs(prefs);
    const targetDoc =
      doc === undefined ? (typeof document !== 'undefined' ? document : null) : doc;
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

  function normalizeValidLessonId(lessonId) {
    if (typeof lessonId !== 'string') {
      return null;
    }
    const id = lessonId.trim();
    if (!isSafeKey(id) || !VALID_LESSON_ID_RE.test(id)) {
      return null;
    }
    return id;
  }

  function sanitizeLessonDraft(raw, nowMs) {
    try {
      if (!isPlainObject(raw)) {
        return null;
      }
      if (!Object.prototype.hasOwnProperty.call(raw, 'version') || raw.version !== DRAFT_VERSION) {
        return null;
      }
      if (
        !Object.prototype.hasOwnProperty.call(raw, 'savedAt') ||
        typeof raw.savedAt !== 'string' ||
        raw.savedAt.trim().length === 0
      ) {
        return null;
      }
      const savedDate = new Date(raw.savedAt.trim());
      const savedTime = savedDate.getTime();
      if (Number.isNaN(savedTime)) {
        return null;
      }
      const currentMs = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
      if (currentMs - savedTime > DRAFT_MAX_AGE_MS) {
        return null;
      }
      if (!Object.prototype.hasOwnProperty.call(raw, 'missions') || !isPlainObject(raw.missions)) {
        return null;
      }

      const cleanMissions = {};
      const missionKeys = Object.keys(raw.missions);
      let completedCount = 0;

      for (let i = 0; i < missionKeys.length && completedCount < MAX_DRAFT_MISSIONS; i += 1) {
        const rawMid = missionKeys[i];
        if (typeof rawMid !== 'string') {
          continue;
        }
        const mid = rawMid.trim();
        if (!isSafeKey(mid) || mid.length > 80 || /[\r\n\0]/.test(mid)) {
          continue;
        }
        if (Object.prototype.hasOwnProperty.call(cleanMissions, mid)) {
          continue;
        }
        const entry = raw.missions[rawMid];
        if (
          !isPlainObject(entry) ||
          !Object.prototype.hasOwnProperty.call(entry, 'completed') ||
          entry.completed !== true
        ) {
          continue;
        }

        const errors = toNonNegativeInt(
          Object.prototype.hasOwnProperty.call(entry, 'errors') ? entry.errors : 0
        );
        const rawSummary =
          Object.prototype.hasOwnProperty.call(entry, 'summary') && typeof entry.summary === 'string'
            ? entry.summary
            : '';
        const summary = rawSummary.trim().slice(0, MAX_DRAFT_SUMMARY_LEN);

        const errorLog = [];
        const rawErrorLog = Object.prototype.hasOwnProperty.call(entry, 'errorLog')
          ? entry.errorLog
          : null;
        if (Array.isArray(rawErrorLog)) {
          for (let j = 0; j < rawErrorLog.length && errorLog.length < MAX_ERROR_LOG; j += 1) {
            const item = rawErrorLog[j];
            if (typeof item !== 'string') {
              continue;
            }
            const cleanedItem = item.trim().slice(0, MAX_DRAFT_ERROR_LEN);
            if (cleanedItem.length > 0) {
              errorLog.push(cleanedItem);
            }
          }
        }

        Object.defineProperty(cleanMissions, mid, {
          value: {
            completed: true,
            errors,
            summary,
            errorLog,
          },
          enumerable: true,
          writable: true,
          configurable: true,
        });
        completedCount += 1;
      }

      if (completedCount === 0) {
        return null;
      }

      const elapsedSeconds = Math.min(
        MAX_DRAFT_ELAPSED_SECONDS,
        toNonNegativeInt(
          Object.prototype.hasOwnProperty.call(raw, 'elapsedSeconds') ? raw.elapsedSeconds : 0
        )
      );
      const hintsUsed = Math.min(
        MAX_DRAFT_HINTS_USED,
        toNonNegativeInt(Object.prototype.hasOwnProperty.call(raw, 'hintsUsed') ? raw.hintsUsed : 0)
      );
      const usedGuidedHelp = Boolean(
        Object.prototype.hasOwnProperty.call(raw, 'usedGuidedHelp') && raw.usedGuidedHelp
      );
      const usedSpiekbriefje = Boolean(
        Object.prototype.hasOwnProperty.call(raw, 'usedSpiekbriefje') && raw.usedSpiekbriefje
      );
      const rawPracticeMode = Object.prototype.hasOwnProperty.call(raw, 'practiceMode')
        ? raw.practiceMode
        : null;
      const practiceMode =
        rawPracticeMode === 'guided' || rawPracticeMode === 'independent' ? rawPracticeMode : null;

      return {
        version: DRAFT_VERSION,
        savedAt: savedDate.toISOString(),
        missions: cleanMissions,
        elapsedSeconds,
        hintsUsed,
        usedGuidedHelp,
        usedSpiekbriefje,
        practiceMode,
      };
    } catch (_err) {
      return null;
    }
  }

  function createStorage(backend) {
    const resolvedBackend = backend === undefined ? resolveDefaultBackend() : backend;
    let persistent = probeBackend(resolvedBackend);
    const memoryMap = new Map();
    const trackedFullKeys = new Set([
      STORAGE_PREFIX + KEY_STUDENT_NAME,
      STORAGE_PREFIX + KEY_RESULTS,
      STORAGE_PREFIX + KEY_READING_PREFS,
      STORAGE_PREFIX + KEY_TOUR_SEEN,
    ]);

    function hydrateMemoryFromBackend() {
      if (!hasStorageInterface(resolvedBackend)) {
        return;
      }
      const candidateKeys = new Set(trackedFullKeys);
      try {
        if (typeof resolvedBackend.length === 'number' && typeof resolvedBackend.key === 'function') {
          for (let i = 0; i < resolvedBackend.length; i += 1) {
            const k = resolvedBackend.key(i);
            if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) {
              candidateKeys.add(k);
            }
          }
        }
      } catch (_err) {}

      candidateKeys.forEach(function (fullKey) {
        if (!memoryMap.has(fullKey)) {
          try {
            const existing = resolvedBackend.getItem(fullKey);
            if (typeof existing === 'string') {
              memoryMap.set(fullKey, existing);
            }
          } catch (_err) {}
        }
      });
    }

    function isPersistent() {
      return persistent;
    }

    function hasStoredKey(key) {
      if (typeof key !== 'string' || key.length === 0) {
        return false;
      }
      const fullKey = STORAGE_PREFIX + key;
      if (persistent) {
        try {
          const existing = resolvedBackend.getItem(fullKey);
          if (existing !== null && existing !== undefined) {
            trackedFullKeys.add(fullKey);
            return true;
          }
          return false;
        } catch (_err) {
          hydrateMemoryFromBackend();
          persistent = false;
          return memoryMap.has(fullKey);
        }
      }
      return memoryMap.has(fullKey);
    }

    function get(key, fallback) {
      const defaultFallback = fallback === undefined ? null : fallback;
      if (typeof key !== 'string' || key.length === 0) {
        return defaultFallback;
      }
      const fullKey = STORAGE_PREFIX + key;
      let raw = null;

      if (persistent) {
        try {
          raw = resolvedBackend.getItem(fullKey);
          if (raw !== null && raw !== undefined) {
            trackedFullKeys.add(fullKey);
          }
        } catch (_err) {
          hydrateMemoryFromBackend();
          persistent = false;
          raw = memoryMap.has(fullKey) ? memoryMap.get(fullKey) : null;
        }
      } else {
        raw = memoryMap.has(fullKey) ? memoryMap.get(fullKey) : null;
      }

      if (raw === null || raw === undefined) {
        return defaultFallback;
      }

      try {
        return JSON.parse(raw);
      } catch (_err) {
        return defaultFallback;
      }
    }

    function remove(key) {
      if (typeof key !== 'string' || key.length === 0) {
        return;
      }
      const fullKey = STORAGE_PREFIX + key;
      if (persistent) {
        try {
          resolvedBackend.removeItem(fullKey);
          memoryMap.delete(fullKey);
        } catch (_err) {
          hydrateMemoryFromBackend();
          memoryMap.delete(fullKey);
          persistent = false;
        }
      } else {
        memoryMap.delete(fullKey);
      }
    }

    function set(key, value) {
      if (typeof key !== 'string' || key.length === 0) {
        return false;
      }
      if (value === undefined) {
        remove(key);
        return true;
      }

      let serialized;
      try {
        serialized = JSON.stringify(value);
      } catch (_err) {
        return false;
      }

      if (typeof serialized !== 'string') {
        return false;
      }

      const fullKey = STORAGE_PREFIX + key;
      trackedFullKeys.add(fullKey);

      if (persistent) {
        try {
          resolvedBackend.setItem(fullKey, serialized);
          memoryMap.set(fullKey, serialized);
          return true;
        } catch (_err) {
          hydrateMemoryFromBackend();
          memoryMap.set(fullKey, serialized);
          persistent = false;
          return true;
        }
      }

      memoryMap.set(fullKey, serialized);
      return true;
    }

    function getStudentName() {
      const stored = get(KEY_STUDENT_NAME, '');
      return typeof stored === 'string' ? stored : '';
    }

    function setStudentName(name) {
      let raw = '';
      if (name !== null && name !== undefined) {
        try {
          raw = String(name);
        } catch (_err) {
          raw = '';
        }
      }
      const cleaned = raw.trim().slice(0, 120);
      set(KEY_STUDENT_NAME, cleaned);
      return cleaned;
    }

    function getReadingPrefs() {
      return normalizeReadingPrefs(get(KEY_READING_PREFS, null));
    }

    function setReadingPrefs(partial) {
      const current = getReadingPrefs();
      const merged = {
        largeText: current.largeText,
        dyslexia: current.dyslexia,
      };
      if (isPlainObject(partial)) {
        try {
          if (
            Object.prototype.hasOwnProperty.call(partial, 'largeText') &&
            partial.largeText !== undefined
          ) {
            merged.largeText = Boolean(partial.largeText);
          }
        } catch (_err) {}
        try {
          if (
            Object.prototype.hasOwnProperty.call(partial, 'dyslexia') &&
            partial.dyslexia !== undefined
          ) {
            merged.dyslexia = Boolean(partial.dyslexia);
          }
        } catch (_err) {}
      }
      const next = normalizeReadingPrefs(merged);
      set(KEY_READING_PREFS, next);
      return next;
    }

    function clearLessonDraft(lessonId) {
      const id = normalizeValidLessonId(lessonId);
      if (!id) {
        return false;
      }
      remove(DRAFT_KEY_PREFIX + id);
      return true;
    }

    function saveLessonDraft(lessonId, draft) {
      const id = normalizeValidLessonId(lessonId);
      if (!id) {
        return false;
      }
      if (!isPlainObject(draft)) {
        clearLessonDraft(id);
        return false;
      }
      const candidate = cloneSafePlainObject(draft);
      if (
        !Object.prototype.hasOwnProperty.call(candidate, 'version') ||
        candidate.version === undefined
      ) {
        candidate.version = DRAFT_VERSION;
      }
      if (!Object.prototype.hasOwnProperty.call(candidate, 'savedAt') || !candidate.savedAt) {
        candidate.savedAt = new Date().toISOString();
      }
      const sanitized = sanitizeLessonDraft(candidate);
      if (!sanitized) {
        clearLessonDraft(id);
        return false;
      }
      return set(DRAFT_KEY_PREFIX + id, sanitized);
    }

    function getLessonDraft(lessonId, nowMs) {
      const id = normalizeValidLessonId(lessonId);
      if (!id) {
        return null;
      }
      const key = DRAFT_KEY_PREFIX + id;
      if (!hasStoredKey(key)) {
        return null;
      }
      const raw = get(key, null);
      const clean = sanitizeLessonDraft(raw, nowMs);
      if (!clean) {
        remove(key);
        return null;
      }
      return clean;
    }

    function readRawResultsMap() {
      const stored = get(KEY_RESULTS, null);
      if (!isPlainObject(stored)) {
        return {};
      }
      const clean = {};
      const keys = Object.keys(stored);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (isSafeKey(k) && isPlainObject(stored[k])) {
          Object.defineProperty(clean, k, {
            value: cloneSafePlainObject(stored[k]),
            enumerable: true,
            writable: true,
            configurable: true,
          });
        }
      }
      return clean;
    }

    function saveLessonResult(lessonId, data) {
      if (typeof lessonId !== 'string') {
        return null;
      }
      const id = lessonId.trim();
      if (!isSafeKey(id)) {
        return null;
      }
      const payload = isPlainObject(data) ? data : {};

      const score = toClampedScore(payload.score);
      const errors = toNonNegativeInt(payload.errors);
      const totalMissions = toNonNegativeInt(payload.totalMissions);
      const rawCompleted = toNonNegativeInt(payload.completedMissions);
      const completedMissions = totalMissions > 0 ? Math.min(totalMissions, rawCompleted) : rawCompleted;
      const passed =
        typeof payload.passed === 'boolean'
          ? payload.passed
          : score >= PASS_THRESHOLD && (totalMissions === 0 || completedMissions >= totalMissions);
      const timestamp = normalizeTimestamp(payload.timestamp);

      const results = readRawResultsMap();
      const prev = Object.prototype.hasOwnProperty.call(results, id) ? results[id] : null;
      const prevAttempts = prev ? (toNonNegativeInt(prev.attempts) || 1) : 0;
      const shouldCountAttempt = payload.countAttempt !== false;
      const nextAttempts = shouldCountAttempt
        ? prevAttempts + 1
        : (prev ? Math.max(1, prevAttempts) : 1);
      const prevBest = prev ? toClampedScore(prev.bestScore !== undefined ? prev.bestScore : prev.score) : 0;
      const independentMode =
        typeof payload.independentMode === 'boolean'
          ? payload.independentMode
          : Boolean(prev && prev.independentMode === true);
      const hintsUsed =
        payload.hintsUsed !== undefined && payload.hintsUsed !== null
          ? toNonNegativeInt(payload.hintsUsed)
          : 0;
      const attentionPoints = [];
      if (Array.isArray(payload.attentionPoints)) {
        const seenPoints = new Set();
        for (let i = 0; i < payload.attentionPoints.length && attentionPoints.length < 3; i += 1) {
          const rawPt = payload.attentionPoints[i];
          if (typeof rawPt !== 'string') {
            continue;
          }
          const cleanedPt = rawPt.trim().slice(0, 120);
          if (cleanedPt.length > 0 && !seenPoints.has(cleanedPt)) {
            seenPoints.add(cleanedPt);
            attentionPoints.push(cleanedPt);
          }
        }
      }
      const next = {
        score,
        passed,
        errors,
        completedMissions,
        totalMissions,
        timestamp,
        attempts: nextAttempts,
        bestScore: Math.max(prevBest, score),
        lastScore: score,
        lastTimestamp: timestamp,
        independentMode,
        hintsUsed,
        attentionPoints,
      };

      Object.defineProperty(results, id, {
        value: next,
        enumerable: true,
        writable: true,
        configurable: true,
      });
      set(KEY_RESULTS, results);
      return cloneSafePlainObject(next);
    }

    function getLessonResult(lessonId) {
      if (typeof lessonId !== 'string') {
        return null;
      }
      const id = lessonId.trim();
      if (!isSafeKey(id)) {
        return null;
      }
      const results = readRawResultsMap();
      if (!Object.prototype.hasOwnProperty.call(results, id)) {
        return null;
      }
      return cloneSafePlainObject(results[id]);
    }

    function getAllResults() {
      return readRawResultsMap();
    }

    function getModuleStats(level, onderdeelSlug) {
      const ids = getModuleLessonIds(level, onderdeelSlug);
      if (ids.length === 0) {
        return {
          completed: 0,
          passed: 0,
          total: 0,
          avgScore: 0,
          certificateReady: false,
        };
      }

      const results = readRawResultsMap();
      let completed = 0;
      let passed = 0;
      let completedScoreCount = 0;
      let scoreSum = 0;

      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        const res = Object.prototype.hasOwnProperty.call(results, id) ? results[id] : null;
        if (isPlainObject(res)) {
          const done = isResultCompleted(res);
          if (done) {
            completed += 1;
            if (typeof res.score === 'number' && Number.isFinite(res.score)) {
              completedScoreCount += 1;
              scoreSum += Math.max(0, Math.min(100, Math.round(res.score)));
            }
          }
          if (res.passed === true) {
            passed += 1;
          }
        }
      }

      const avgScore = completedScoreCount > 0 ? Math.round(scoreSum / completedScoreCount) : 0;
      const examId = ids[WEEKS_PER_MODULE - 1];
      const examResult = Object.prototype.hasOwnProperty.call(results, examId) ? results[examId] : null;
      const examScore =
        examResult && typeof examResult.score === 'number' && Number.isFinite(examResult.score)
          ? Math.max(0, Math.min(100, Math.round(examResult.score)))
          : null;
      const certificateReady = Boolean(
        examResult &&
        examResult.passed === true &&
        examScore !== null &&
        examScore >= PASS_THRESHOLD
      );

      return {
        completed,
        passed,
        total: WEEKS_PER_MODULE,
        avgScore,
        certificateReady,
      };
    }

    function getLevelStats(level) {
      const ids = getLevelLessonIds(level);
      if (ids.length === 0) {
        return { completed: 0, passed: 0, total: 0 };
      }

      const results = readRawResultsMap();
      let completed = 0;
      let passed = 0;

      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        const res = Object.prototype.hasOwnProperty.call(results, id) ? results[id] : null;
        if (isPlainObject(res)) {
          if (isResultCompleted(res)) {
            completed += 1;
          }
          if (res.passed === true) {
            passed += 1;
          }
        }
      }

      return {
        completed,
        passed,
        total: ids.length,
      };
    }

    const BPV_REFLECTION_PREFIX = 'bpv_reflection_';
    const BACKUP_VERSION = 1;
    const MAX_BACKUP_JSON_LENGTH = 524288;

    function listUnprefixedKeys() {
      const fullKeys = new Set(trackedFullKeys);
      memoryMap.forEach(function (_val, k) {
        if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) {
          fullKeys.add(k);
        }
      });
      if (persistent && hasStorageInterface(resolvedBackend)) {
        try {
          const len = typeof resolvedBackend.length === 'number' ? resolvedBackend.length : 0;
          if (len > 0 && typeof resolvedBackend.key === 'function') {
            for (let i = 0; i < len; i += 1) {
              const k = resolvedBackend.key(i);
              if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) {
                fullKeys.add(k);
              }
            }
          }
        } catch (_err) {}
      }
      const unprefixed = [];
      fullKeys.forEach(function (fullKey) {
        if (typeof fullKey === 'string' && fullKey.startsWith(STORAGE_PREFIX)) {
          const shortKey = fullKey.slice(STORAGE_PREFIX.length);
          if (shortKey.length > 0 && shortKey !== '__probe__') {
            unprefixed.push(shortKey);
          }
        }
      });
      return unprefixed;
    }

    function sanitizeReflectionRecord(rawRecord) {
      if (!isPlainObject(rawRecord) || !isPlainObject(rawRecord.items)) {
        return null;
      }
      const cleanItems = {};
      const itemKeys = Object.keys(rawRecord.items);
      for (let i = 0; i < itemKeys.length; i += 1) {
        const ik = itemKeys[i];
        if (!/^\d{1,2}$/.test(ik) || !isSafeKey(ik)) {
          continue;
        }
        const entry = rawRecord.items[ik];
        if (!isPlainObject(entry)) {
          continue;
        }
        const status =
          entry.status === 'mastered' || entry.status === 'practice'
            ? entry.status
            : '';
        const note = typeof entry.note === 'string' ? entry.note.trim().slice(0, 200) : '';
        if (status || note) {
          Object.defineProperty(cleanItems, ik, {
            value: { status, note },
            enumerable: true,
            writable: true,
            configurable: true,
          });
        }
      }
      return {
        items: cleanItems,
        updatedAt: normalizeTimestamp(rawRecord.updatedAt),
      };
    }

    function exportBackup() {
      const studentName = getStudentName();
      const results = readRawResultsMap();
      const reflections = {};
      const keys = listUnprefixedKeys();
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        if (!key.startsWith(BPV_REFLECTION_PREFIX)) {
          continue;
        }
        const lessonId = key.slice(BPV_REFLECTION_PREFIX.length);
        if (!isSafeKey(lessonId) || !VALID_LESSON_ID_RE.test(lessonId)) {
          continue;
        }
        const rawVal = get(key, null);
        const cleanVal = sanitizeReflectionRecord(rawVal);
        if (cleanVal) {
          Object.defineProperty(reflections, lessonId, {
            value: cleanVal,
            enumerable: true,
            writable: true,
            configurable: true,
          });
        }
      }
      return {
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        studentName,
        results,
        reflections,
      };
    }

    function importBackup(rawJsonOrObj) {
      let parsed = null;
      if (typeof rawJsonOrObj === 'string') {
        if (rawJsonOrObj.length === 0 || rawJsonOrObj.length > MAX_BACKUP_JSON_LENGTH) {
          return {
            ok: false,
            importedLessons: 0,
            importedReflections: 0,
            error: 'Ongeldige bestandsgrootte voor back-up.',
          };
        }
        try {
          parsed = JSON.parse(rawJsonOrObj);
        } catch (_err) {
          return {
            ok: false,
            importedLessons: 0,
            importedReflections: 0,
            error: 'Het gekozen bestand bevat geen geldige JSON.',
          };
        }
      } else if (isPlainObject(rawJsonOrObj)) {
        parsed = rawJsonOrObj;
      } else {
        return {
          ok: false,
          importedLessons: 0,
          importedReflections: 0,
          error: 'Ongeldig back-upformaat.',
        };
      }

      if (!isPlainObject(parsed) || parsed.version !== BACKUP_VERSION) {
        return {
          ok: false,
          importedLessons: 0,
          importedReflections: 0,
          error: 'Niet-ondersteunde back-upversie (verwacht versie 1).',
        };
      }

      if (
        !Object.prototype.hasOwnProperty.call(parsed, 'results') ||
        !isPlainObject(parsed.results)
      ) {
        return {
          ok: false,
          importedLessons: 0,
          importedReflections: 0,
          error: 'Back-up mist het geldige resultatenoverzicht.',
        };
      }

      if (
        Object.prototype.hasOwnProperty.call(parsed, 'reflections') &&
        parsed.reflections !== undefined &&
        !isPlainObject(parsed.reflections)
      ) {
        return {
          ok: false,
          importedLessons: 0,
          importedReflections: 0,
          error: 'Back-up bevat een ongeldig reflectie-overzicht.',
        };
      }

      if (typeof parsed.studentName === 'string' && parsed.studentName.trim().length > 0) {
        setStudentName(parsed.studentName);
      }

      const existingResults = readRawResultsMap();
      const incomingIds = Object.keys(parsed.results);
      let importedLessons = 0;

      for (let i = 0; i < incomingIds.length; i += 1) {
        const lid = incomingIds[i];
        if (!isSafeKey(lid) || !VALID_LESSON_ID_RE.test(lid)) {
          continue;
        }
        const entry = parsed.results[lid];
        if (!isPlainObject(entry)) {
          continue;
        }

        const score = toClampedScore(entry.score);
        const errors = toNonNegativeInt(entry.errors);
        const totalMissions = toNonNegativeInt(entry.totalMissions);
        const rawCompleted = toNonNegativeInt(entry.completedMissions);
        const completedMissions = totalMissions > 0 ? Math.min(totalMissions, rawCompleted) : rawCompleted;
        const meetsPassRule =
          score >= PASS_THRESHOLD && (totalMissions === 0 || completedMissions >= totalMissions);
        const passed =
          typeof entry.passed === 'boolean' ? entry.passed && meetsPassRule : meetsPassRule;
        const timestamp = normalizeTimestamp(entry.timestamp);
        const attempts = Math.max(1, toNonNegativeInt(entry.attempts) || 1);
        const bestScore = Math.max(
          score,
          toClampedScore(entry.bestScore !== undefined ? entry.bestScore : score)
        );
        const lastScore = toClampedScore(entry.lastScore !== undefined ? entry.lastScore : score);
        const lastTimestamp = normalizeTimestamp(entry.lastTimestamp || timestamp);
        const independentMode = Boolean(entry.independentMode === true);
        const hintsUsed = toNonNegativeInt(entry.hintsUsed);
        const attentionPoints = [];
        if (Array.isArray(entry.attentionPoints)) {
          const seenPts = new Set();
          for (let p = 0; p < entry.attentionPoints.length && attentionPoints.length < 3; p += 1) {
            const rawPt = entry.attentionPoints[p];
            if (typeof rawPt !== 'string') {
              continue;
            }
            const cleanPt = rawPt.trim().slice(0, 120);
            if (cleanPt.length > 0 && !seenPts.has(cleanPt)) {
              seenPts.add(cleanPt);
              attentionPoints.push(cleanPt);
            }
          }
        }

        const prev = Object.prototype.hasOwnProperty.call(existingResults, lid)
          ? existingResults[lid]
          : null;
        const prevBest = prev
          ? toClampedScore(prev.bestScore !== undefined ? prev.bestScore : prev.score)
          : 0;
        const prevAttempts = prev ? (toNonNegativeInt(prev.attempts) || 1) : 0;

        let mergedRecord;
        if (prev && prev.passed === true && !passed) {
          mergedRecord = Object.assign(cloneSafePlainObject(prev), {
            bestScore: Math.max(prevBest, bestScore),
            attempts: Math.max(prevAttempts, attempts),
          });
        } else {
          mergedRecord = {
            score,
            passed,
            errors,
            completedMissions,
            totalMissions,
            timestamp,
            attempts: Math.max(prevAttempts, attempts),
            bestScore: Math.max(prevBest, bestScore),
            lastScore,
            lastTimestamp,
            independentMode: independentMode || Boolean(prev && prev.independentMode === true),
            hintsUsed,
            attentionPoints,
          };
        }

        Object.defineProperty(existingResults, lid, {
          value: mergedRecord,
          enumerable: true,
          writable: true,
          configurable: true,
        });
        importedLessons += 1;
      }

      if (importedLessons > 0) {
        set(KEY_RESULTS, existingResults);
      }

      let importedReflections = 0;
      if (isPlainObject(parsed.reflections)) {
        const refIds = Object.keys(parsed.reflections);
        for (let r = 0; r < refIds.length; r += 1) {
          const refId = refIds[r];
          if (!isSafeKey(refId) || !VALID_LESSON_ID_RE.test(refId)) {
            continue;
          }
          const cleanRef = sanitizeReflectionRecord(parsed.reflections[refId]);
          if (cleanRef) {
            set(BPV_REFLECTION_PREFIX + refId, cleanRef);
            importedReflections += 1;
          }
        }
      }

      return {
        ok: true,
        importedLessons,
        importedReflections,
        error: '',
      };
    }

    function resetAll() {
      memoryMap.clear();

      if (hasStorageInterface(resolvedBackend)) {
        const keysToRemove = new Set(trackedFullKeys);
        try {
          const len = typeof resolvedBackend.length === 'number' ? resolvedBackend.length : 0;
          if (len > 0 && typeof resolvedBackend.key === 'function') {
            for (let i = 0; i < len; i += 1) {
              try {
                const k = resolvedBackend.key(i);
                if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) {
                  keysToRemove.add(k);
                }
              } catch (_keyErr) {
                persistent = false;
              }
            }
          }
        } catch (_enumErr) {
          persistent = false;
        }

        keysToRemove.forEach(function (k) {
          if (typeof k === 'string' && k.startsWith(STORAGE_PREFIX)) {
            try {
              resolvedBackend.removeItem(k);
            } catch (_removeErr) {
              persistent = false;
            }
          }
        });
      }

      trackedFullKeys.clear();
      trackedFullKeys.add(STORAGE_PREFIX + KEY_STUDENT_NAME);
      trackedFullKeys.add(STORAGE_PREFIX + KEY_RESULTS);
      trackedFullKeys.add(STORAGE_PREFIX + KEY_READING_PREFS);
      trackedFullKeys.add(STORAGE_PREFIX + KEY_TOUR_SEEN);
    }

    return Object.freeze({
      isPersistent,
      get,
      set,
      remove,
      getStudentName,
      setStudentName,
      getReadingPrefs,
      setReadingPrefs,
      normalizeReadingPrefs,
      applyReadingPrefsToDocument,
      sanitizeLessonDraft,
      saveLessonDraft,
      getLessonDraft,
      clearLessonDraft,
      saveLessonResult,
      getLessonResult,
      getAllResults,
      getModuleStats,
      getLevelStats,
      exportBackup,
      importBackup,
      resetAll,
    });
  }

  const SafeStorage = createStorage();

  global.O365 = global.O365 || {};
  global.O365.SafeStorage = SafeStorage;
  global.O365.STORAGE_PREFIX = STORAGE_PREFIX;
  global.O365.createStorage = createStorage;
  global.O365.normalizeReadingPrefs = normalizeReadingPrefs;
  global.O365.applyReadingPrefsToDocument = applyReadingPrefsToDocument;
  global.O365.sanitizeLessonDraft = sanitizeLessonDraft;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      SafeStorage,
      STORAGE_PREFIX,
      createStorage,
      normalizeReadingPrefs,
      applyReadingPrefsToDocument,
      sanitizeLessonDraft,
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
