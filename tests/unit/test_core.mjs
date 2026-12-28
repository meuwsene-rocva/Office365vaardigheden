import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const require = createRequire(import.meta.url);

const { STORAGE_PREFIX, createStorage } = require(path.join(ROOT_DIR, 'js', 'storage.js'));
const Icons = require(path.join(ROOT_DIR, 'assets', 'rocva-icons.js'));
const CURRICULUM = require(path.join(ROOT_DIR, 'js', 'curriculum-index.js'));
const GameCore = require(path.join(ROOT_DIR, 'js', 'game-core.js'));
const PortalApp = require(path.join(ROOT_DIR, 'js', 'portal.js'));

function createMockBackend(initialEntries) {
  const store = new Map(initialEntries || []);
  return {
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] || null;
    },
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      store.set(k, String(v));
    },
    removeItem(k) {
      store.delete(k);
    },
    _raw: store,
  };
}

// =============================================================================
// 1. SafeStorage (js/storage.js)
// =============================================================================
describe('SafeStorage (js/storage.js)', () => {
  it('uses canonical prefix o365_mbo_v1_ and round-trips values cleanly', () => {
    assert.equal(STORAGE_PREFIX, 'o365_mbo_v1_');
    const backend = createMockBackend();
    const st = createStorage(backend);
    assert.equal(st.isPersistent(), true);

    assert.equal(st.set('custom_obj', { a: 1, tags: ['word', 'excel'] }), true);
    assert.deepEqual(st.get('custom_obj'), { a: 1, tags: ['word', 'excel'] });
    assert.equal(backend._raw.has('o365_mbo_v1_custom_obj'), true);

    st.remove('custom_obj');
    assert.equal(st.get('custom_obj', 'fallback'), 'fallback');
  });

  it('falls back cleanly to in-memory storage when localStorage throws SecurityError', () => {
    const throwingBackend = {
      getItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
      setItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
      removeItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
    };
    const st = createStorage(throwingBackend);
    assert.equal(st.isPersistent(), false);
    assert.equal(st.setStudentName('  Fatima Benali  '), 'Fatima Benali');
    assert.equal(st.getStudentName(), 'Fatima Benali');
    st.saveLessonResult('n1-basis-w1', { score: 90, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 });
    assert.equal(st.getLessonResult('n1-basis-w1').score, 90);
  });

  it('hydrates prior data losslessly into memory on mid-session QuotaExceededError', () => {
    const backend = createMockBackend();
    let failWrites = false;
    const flakyBackend = {
      get length() {
        return backend.length;
      },
      key(i) {
        return backend.key(i);
      },
      getItem(k) {
        return backend.getItem(k);
      },
      setItem(k, v) {
        if (failWrites) {
          throw new Error('QuotaExceededError');
        }
        backend.setItem(k, v);
      },
      removeItem(k) {
        backend.removeItem(k);
      },
    };
    const st = createStorage(flakyBackend);
    assert.equal(st.isPersistent(), true);
    st.setStudentName('Kevin de Groot');
    st.saveLessonResult('n2-word-w1', { score: 85, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 });

    failWrites = true;
    st.saveLessonResult('n2-word-w2', { score: 95, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 });
    assert.equal(st.isPersistent(), false);
    assert.equal(st.getStudentName(), 'Kevin de Groot');
    assert.equal(st.getLessonResult('n2-word-w1').score, 85);
    assert.equal(st.getLessonResult('n2-word-w2').score, 95);
  });

  it('resetAll removes only o365_mbo_v1_* keys and preserves unrelated Canvas keys', () => {
    const backend = createMockBackend([['canvas_lms_token', 'keep-me']]);
    const st = createStorage(backend);
    st.setStudentName('Nadia');
    st.saveLessonResult('n1-basis-w1', { score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 });
    st.resetAll();

    assert.equal(st.getStudentName(), '');
    assert.equal(st.getLessonResult('n1-basis-w1'), null);
    assert.equal(backend.getItem('canvas_lms_token'), 'keep-me');
  });

  it('trims, caps student names at 120 chars, and survives Symbol/null/undefined', () => {
    const st = createStorage(null);
    assert.equal(st.setStudentName('   ' + 'A'.repeat(160) + '   '), 'A'.repeat(120));
    assert.equal(st.getStudentName().length, 120);
    assert.equal(st.setStudentName(null), '');
    assert.equal(st.setStudentName(undefined), '');
    assert.doesNotThrow(() => st.setStudentName(Symbol('x')));
    assert.equal(st.setStudentName({ toString() { throw new Error('hostile'); } }), '');
  });

  it('clamps scores, tracks attempts, preserves passing results, and calculates module/level stats accurately', () => {
    const st = createStorage(null);

    const low = st.saveLessonResult('n2-excel-w5', { score: -50, passed: false, errors: 10, completedMissions: 3, totalMissions: 3 });
    assert.equal(low.score, 0);
    assert.equal(low.attempts, 1);

    const near = st.saveLessonResult('n2-excel-w5', { score: 79, passed: false, errors: 4, completedMissions: 3, totalMissions: 3 });
    assert.equal(near.score, 79);
    assert.equal(near.passed, false);
    assert.equal(st.getModuleStats(2, 'excel').certificateReady, false);

    const high = st.saveLessonResult('n2-excel-w5', { score: 140, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 });
    assert.equal(high.score, 100);
    assert.equal(high.passed, true);
    assert.equal(high.attempts, 3);
    assert.equal(st.getModuleStats(2, 'excel').certificateReady, true);

    // Subsequent explicit save updates stored result while preserving bestScore & attempts
    const afterFail = st.saveLessonResult('n2-excel-w5', { score: 60, passed: false, errors: 8, completedMissions: 3, totalMissions: 3 });
    assert.equal(afterFail.score, 60);
    assert.equal(afterFail.passed, false);
    assert.equal(afterFail.bestScore, 100);
    assert.equal(afterFail.attempts, 4);

    // Re-saving passing result restores passed status
    const restored = st.saveLessonResult('n2-excel-w5', { score: 90, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 });
    assert.equal(restored.score, 90);
    assert.equal(restored.passed, true);
    assert.equal(restored.bestScore, 100);
    assert.equal(restored.attempts, 5);

    assert.equal(st.getLevelStats(1).total, 5);
    assert.equal(st.getLevelStats(2).total, 40);
    assert.equal(st.getLevelStats(2).passed, 1);
  });

  it('blocks prototype pollution keys cleanly', () => {
    const st = createStorage(null);
    assert.equal(st.saveLessonResult('__proto__', { score: 100, passed: true }), null);
    assert.equal(st.saveLessonResult('constructor', { score: 100, passed: true }), null);
    assert.equal(st.saveLessonResult('toString', { score: 100, passed: true }), null);
    assert.equal(({}).polluted, undefined);
  });
});

// =============================================================================
// 2. CURRICULUM (js/curriculum-index.js)
// =============================================================================
describe('CURRICULUM (js/curriculum-index.js)', () => {
  it('enforces exact 4 levels / 25 modules / 125 lessons / 90-minute structure', () => {
    assert.equal(CURRICULUM.LEVELS.length, 4);
    assert.equal(CURRICULUM.CANONICAL_SLUGS.length, 8);
    assert.equal(CURRICULUM.ONDERDELEN.length, 9);
    assert.equal(CURRICULUM.MODULES.length, 25);
    assert.equal(CURRICULUM.LESSONS.length, 125);

    assert.equal(CURRICULUM.getLessonsByLevel(1).length, 5);
    assert.equal(CURRICULUM.getLessonsByLevel(2).length, 40);
    assert.equal(CURRICULUM.getLessonsByLevel(3).length, 40);
    assert.equal(CURRICULUM.getLessonsByLevel(4).length, 40);

    const ids = new Set();
    const titles = new Set();
    const subtitles = new Set();
    const leerdoelen = new Set();

    for (const lesson of CURRICULUM.LESSONS) {
      ids.add(lesson.id);
      titles.add(lesson.title);
      subtitles.add(lesson.subtitle);
      assert.equal(lesson.durationMinutes, 90);
      assert.equal(lesson.lesopbouw.length, 5);
      const mins = lesson.lesopbouw.map((p) => p.minuten);
      assert.deepEqual(mins, [10, 15, 50, 10, 5]);
      assert.equal(mins.reduce((a, b) => a + b, 0), 90);
      assert.equal(lesson.isExam, lesson.week === 5);
      assert.ok(!/\b(?:TODO|TBD|Lorem ipsum|placeholder)\b/i.test(lesson.title + ' ' + lesson.subtitle));
      for (const ld of lesson.leerdoelen) {
        leerdoelen.add(ld);
      }
    }

    assert.equal(ids.size, 125);
    assert.equal(titles.size, 125);
    assert.equal(subtitles.size, 125);
    assert.equal(leerdoelen.size, 375);
  });

  it('verifies dual-engine assets for n1-basis-w5', () => {
    const w5 = CURRICULUM.getLesson('n1-basis-w5');
    assert.ok(w5);
    assert.equal(w5.isExam, true);
    assert.deepEqual(w5.engines, ['excel', 'powerpoint']);
    assert.deepEqual(w5.engineScripts, [
      'js/engines/excel-formula.js',
      'js/engines/engine-excel.js',
      'js/engines/engine-powerpoint.js',
    ]);
    assert.deepEqual(w5.engineStyles, ['css/engines-office.css']);
    assert.equal(w5.standaloneUrl, 'lessen/niveau-1/week-5.html');
  });

  it('enforces MBO Raad 3.1 / DigComp 3.0 compliance (17 active, 0 forbidden, no EU emblem)', () => {
    const forbidden = ['2.3', '2.5', '3.4', '4.3'];
    assert.equal(CURRICULUM.DIGCOMP_MATRIX.activeCount, 17);
    assert.equal(CURRICULUM.DIGCOMP_MATRIX.competences.length, 17);
    assert.equal(CURRICULUM.DIGCOMP_MATRIX.euEmblemAllowed, false);

    for (const code of forbidden) {
      assert.equal(CURRICULUM.DIGCOMP_MATRIX.activeCodes.includes(code), false);
      assert.equal(CURRICULUM.getCompetence(code), null);
    }

    const usedCodes = new Set();
    for (const lesson of CURRICULUM.LESSONS) {
      for (const ref of lesson.digCompRefs) {
        const code = ref.split(' ')[0];
        assert.equal(forbidden.includes(code), false, `Forbidden DigComp code ${code} found in ${lesson.id}`);
        usedCodes.add(code);
      }
    }
    assert.equal(usedCodes.size, 17);
  });

  it('filters lessons accurately and safely handles hostile inputs', () => {
    assert.equal(CURRICULUM.filterLessons({ level: 'alle', onderdeel: 'alle', week: 'alle' }).length, 125);
    assert.equal(CURRICULUM.filterLessons({ level: 3, onderdeel: 'excel' }).length, 5);
    assert.equal(CURRICULUM.filterLessons({ examOnly: true }).length, 25);
    assert.ok(CURRICULUM.filterLessons({ query: 'VERT.ZOEKEN' }).length >= 1);
    assert.deepEqual(CURRICULUM.filterLessons({ level: 99 }), []);
    assert.equal(CURRICULUM.getLesson('__proto__'), null);
  });
});

// =============================================================================
// 3. Icons & Offline Static Hygiene
// =============================================================================
describe('Icons & Offline Static Hygiene', () => {
  it('renders ROCvA inline SVG logos, rocvaMark emblem, all app icons, and all 19 UI icons safely', () => {
    const lightLogo = Icons.rocvaLogo({ variant: 'light', compact: false });
    const darkCompact = Icons.rocvaLogo({ variant: 'dark', compact: true });
    assert.ok(lightLogo.startsWith('<svg') && lightLogo.endsWith('</svg>'));
    assert.ok(lightLogo.includes('ROC van Amsterdam') && lightLogo.includes('Flevoland') && lightLogo.includes('MBO College Westpoort'));
    assert.ok(lightLogo.includes('role="img"') && lightLogo.includes('aria-label='));
    assert.ok(lightLogo.includes('viewBox='));
    assert.ok(!/eu-emblem|european union/i.test(lightLogo));

    assert.ok(darkCompact.startsWith('<svg') && darkCompact.endsWith('</svg>'));
    assert.ok(darkCompact.includes('rocva-logo--compact') && darkCompact.includes('rocva-logo--dark'));
    assert.ok(darkCompact.includes('ROC van Amsterdam') && darkCompact.includes('Flevoland') && darkCompact.includes('MBO College Westpoort'));
    assert.ok(darkCompact.includes('role="img"') && darkCompact.includes('aria-label='));
    assert.ok(!/eu-emblem|european union/i.test(darkCompact));

    const markDefault = Icons.rocvaMark();
    const markDark = Icons.rocvaMark({ size: 22, variant: 'dark' });
    assert.ok(markDefault.startsWith('<svg') && markDefault.endsWith('</svg>'));
    assert.ok(markDefault.includes('viewBox="0 0 32 32"') && markDefault.includes('width="24"') && markDefault.includes('height="24"'));
    assert.ok(markDefault.includes('role="img"') && markDefault.includes('aria-label="ROC van Amsterdam"'));
    assert.ok(markDefault.includes('rocva-mark--light'));
    assert.ok(!/eu-emblem|european union/i.test(markDefault));
    assert.ok(markDark.includes('width="22"') && markDark.includes('height="22"') && markDark.includes('rocva-mark--dark'));

    const appAliases = [
      'basis',
      'basiscursus',
      'word',
      'excel',
      'powerpoint',
      'outlook',
      'onedrive-sharepoint',
      'onedrive',
      'sharepoint',
      'teams',
      'onenote-forms-planner',
      'productivity',
      'veilig-ai',
      'security-ai',
    ];
    for (const alias of appAliases) {
      const svg = Icons.appIcon(alias, { size: 32 });
      assert.ok(svg.startsWith('<svg') && svg.includes('aria-hidden="true"'), `Invalid app icon for ${alias}`);
    }

    assert.equal(Icons.UI_ICON_NAMES.length, 19);
    const uiSvgs = new Set(Icons.UI_ICON_NAMES.map((name) => Icons.uiIcon(name, { size: 20 })));
    assert.equal(uiSvgs.size, 19);

    // Hostile coercion safety
    const throwingObj = { valueOf() { throw new Error('boom'); } };
    assert.ok(Icons.rocvaMark({ size: throwingObj }).includes('width="24"'));
    assert.ok(Icons.rocvaMark({ size: Symbol('bad') }).includes('width="24"'));
    assert.ok(Icons.appIcon(Symbol('bad'), { size: throwingObj }).startsWith('<svg'));
    assert.ok(Icons.uiIcon('__proto__', { size: Symbol('bad') }).startsWith('<svg'));

    // Bespoke ROC van Amsterdam | Flevoland hero graphics & quality seal
    for (const variant of ['portal', 'docent', 'embed']) {
      const heroSvg = Icons.rocvaHeroGraphic({ variant });
      assert.ok(heroSvg.startsWith('<svg') && heroSvg.endsWith('</svg>'));
      assert.ok(heroSvg.includes('rocva-hero-graphic--' + variant));
      assert.ok(heroSvg.includes('#ED1A3B') && heroSvg.includes('aria-hidden="true"'));
      assert.equal(/\burl\s*\(/i.test(heroSvg), false);
    }
    const sealSvg = Icons.rocvaSeal({ size: 68, label: 'PRAKTIJKPROEF' });
    assert.ok(sealSvg.startsWith('<svg') && sealSvg.endsWith('</svg>'));
    assert.ok(sealSvg.includes('width="68"') && sealSvg.includes('PRAKTIJKPROEF') && sealSvg.includes('#ED1A3B'));
    assert.ok(!Icons.rocvaSeal({ label: '<script>' }).includes('<script>'));
    assert.ok(Icons.rocvaSeal({ size: throwingObj }).includes('width="76"'));
  });

  it('maintains exact hex parity across Icons, css/tokens.css, and CURRICULUM', () => {
    const tokensCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'tokens.css'), 'utf8');
    const tokenPairs = [
      ['basis', '--app-basis'],
      ['word', '--app-word'],
      ['excel', '--app-excel'],
      ['powerpoint', '--app-powerpoint'],
      ['outlook', '--app-outlook'],
      ['onedrive-sharepoint', '--app-onedrive'],
      ['teams', '--app-teams'],
      ['onenote-forms-planner', '--app-productivity'],
      ['veilig-ai', '--app-security'],
    ];
    for (const [slug, cssVar] of tokenPairs) {
      const expectedHex = Icons.APP_COLORS[slug];
      assert.equal(CURRICULUM.ONDERDELEN_BY_SLUG[slug].accentColor, expectedHex);
      assert.ok(tokensCss.includes(`${cssVar}: ${expectedHex};`), `Mismatch for ${cssVar}`);
    }
  });

  it('enforces zero external URLs, zero @import/url(, zero fetch/XHR, and zero eslint-disable across ALL css/*.css and js/**/*.js', () => {
    function walkFiles(dirAbs, ext) {
      const results = [];
      for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
        const full = path.join(dirAbs, entry.name);
        if (entry.isDirectory()) {
          results.push(...walkFiles(full, ext));
        } else if (entry.isFile() && entry.name.endsWith(ext)) {
          results.push(path.relative(ROOT_DIR, full));
        }
      }
      return results.sort();
    }

    const cssFiles = walkFiles(path.join(ROOT_DIR, 'css'), '.css');
    assert.ok(cssFiles.length >= 5, `Expected at least 5 CSS files, found ${cssFiles.length}`);
    for (const rel of cssFiles) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      assert.equal(/https?:\/\//i.test(content), false, `External URL found in ${rel}`);
      assert.equal(/@import\b/i.test(content), false, `@import found in ${rel}`);
      assert.equal(/\burl\s*\(/i.test(content), false, `url() found in ${rel}`);
    }

    const htmlFiles = ['index.html', 'les.html', 'docent.html', 'embed.html'];
    for (const rel of htmlFiles) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      assert.ok(content.includes('<html lang="nl">'), `Missing lang="nl" in ${rel}`);
      assert.equal(/type=["']module["']/i.test(content), false, `ES module script found in ${rel}`);
      assert.equal(/<(?:script|link|img)[^>]+(?:src|href)=["']https?:\/\//i.test(content), false, `External asset in ${rel}`);
    }

    const jsFiles = [
      ...walkFiles(path.join(ROOT_DIR, 'js'), '.js'),
      ...walkFiles(path.join(ROOT_DIR, 'assets'), '.js'),
    ];
    assert.ok(jsFiles.length >= 14, `Expected at least 14 JS files, found ${jsFiles.length}`);
    for (const rel of jsFiles) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      assert.equal(/\bfetch\s*\(/i.test(content), false, `fetch() found in ${rel}`);
      assert.equal(/\bXMLHttpRequest\b/.test(content), false, `XMLHttpRequest found in ${rel}`);
      assert.equal(/eslint-disable/.test(content), false, `eslint-disable found in ${rel}`);
    }
  });

  it('enforces CSS comment hygiene across all css/*.css files (no premature */, nested /*, or **/* globs)', () => {
    function auditCssComments(cssText) {
      const issues = [];
      let inComment = false;
      let commentStartLine = 0;
      let quote = null;
      let line = 1;
      let braceDepth = 0;
      let stripped = '';

      for (let i = 0; i < cssText.length; i += 1) {
        const ch = cssText[i];
        const next = cssText[i + 1];

        if (ch === '\n') {
          line += 1;
        }

        if (inComment) {
          if (ch === '/' && next === '*') {
            issues.push(`line ${line}: nested /* inside CSS block comment (opened at line ${commentStartLine})`);
            i += 1;
            continue;
          }
          if (ch === '*' && next === '/') {
            inComment = false;
            commentStartLine = 0;
            i += 1;
            continue;
          }
          continue;
        }

        if (quote) {
          stripped += ch;
          if (ch === '\\' && i + 1 < cssText.length) {
            if (next === '\n') {
              line += 1;
            }
            stripped += next;
            i += 1;
            continue;
          }
          if (ch === quote) {
            quote = null;
          }
          continue;
        }

        if (ch === '"' || ch === "'") {
          quote = ch;
          stripped += ch;
          continue;
        }

        if (ch === '/' && next === '*') {
          inComment = true;
          commentStartLine = line;
          i += 1;
          continue;
        }

        if (ch === '*' && next === '/') {
          issues.push(`line ${line}: unmatched closing */ outside CSS block comment`);
          i += 1;
          continue;
        }

        if (ch === '{') {
          braceDepth += 1;
        } else if (ch === '}') {
          braceDepth -= 1;
          if (braceDepth < 0) {
            issues.push(`line ${line}: unexpected closing brace }`);
          }
        }
        stripped += ch;
      }

      if (inComment) {
        issues.push(`line ${commentStartLine}: unclosed /* CSS block comment at EOF`);
      }
      if (quote) {
        issues.push(`line ${line}: unclosed CSS string literal ${quote}`);
      }
      if (braceDepth !== 0) {
        issues.push(`unbalanced CSS braces (final depth ${braceDepth})`);
      }
      if (/\*\*\s*\/\*/.test(cssText) || /\*\*\//.test(cssText)) {
        issues.push('glob sequence (**/* or **/) found in CSS source');
      }

      return { issues, stripped };
    }

    // Self-check detector against synthetic defects & safe quoted strings
    assert.ok(auditCssComments('/* Loaded by lessen/**/*.html */\n#app { color: red; }').issues.length >= 2);
    assert.ok(auditCssComments('/* outer /* nested */\nbody {}').issues.length >= 1);
    assert.ok(auditCssComments('/* premature */ trailing */\nbody {}').issues.length >= 1);
    assert.ok(auditCssComments('/* unclosed comment\nbody {}').issues.length >= 1);
    assert.deepEqual(auditCssComments('/* valid */\n.a::before { content: "/* */"; }').issues, []);

    const cssDir = path.join(ROOT_DIR, 'css');
    const diskCssFiles = fs
      .readdirSync(cssDir)
      .filter((name) => name.endsWith('.css'))
      .sort()
      .map((name) => `css/${name}`);
    for (const requiredFile of ['css/tokens.css', 'css/portal.css', 'css/game-ui.css']) {
      assert.ok(diskCssFiles.includes(requiredFile), `Missing required stylesheet ${requiredFile}`);
    }

    for (const rel of diskCssFiles) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      const result = auditCssComments(content);
      assert.deepEqual(result.issues, [], `CSS comment/syntax issues in ${rel}: ${result.issues.join('; ')}`);
      if (rel === 'css/game-ui.css') {
        assert.ok(
          result.stripped.trimStart().startsWith('#app {'),
          'css/game-ui.css must preserve #app default accent rule as its first parsed rule'
        );
      }
    }
  });
});

// =============================================================================
// 4. GameShell (js/game-core.js)
// =============================================================================
describe('GameShell (js/game-core.js)', () => {
  it('validates registerEngine & registerLessons and rejects prototype pollution and non-string keys', () => {
    assert.equal(GameCore.registerEngine('__proto__', { mount() {} }), false);
    assert.equal(GameCore.registerEngine('constructor', { mount() {} }), false);
    assert.equal(GameCore.registerEngine('toString', { mount() {} }), false);
    assert.equal(GameCore.registerEngine(123, { mount() {} }), false);
    assert.equal(GameCore.registerEngine(Symbol('eng'), { mount() {} }), false);
    assert.equal(GameCore.registerEngine({ toString() { return 'word'; } }, { mount() {} }), false);
    assert.equal(GameCore.registerEngine('missing-mount', {}), false);
    assert.equal(GameCore.registerEngine('unit-test-eng', { mount() {} }), true);
    assert.ok(GameCore.getEngine('unit-test-eng'));
    assert.equal(GameCore.getEngine(123), null);

    assert.equal(
      GameCore.registerLessons([
        { id: '__proto__' },
        { id: 'constructor' },
        { id: 123, missions: [] },
        { id: Symbol('l'), missions: [] },
        { id: 'unit-test-l1', missions: [] },
      ]),
      1
    );
    assert.ok(GameCore.getLessonDefinition('unit-test-l1'));
    assert.equal(GameCore.getLessonDefinition('__proto__'), null);
    assert.equal(GameCore.getLessonDefinition(123), null);
  });

  it('sanitizes relative roots and asset paths strictly against injection, over-depth traversal, whitespace & dotfiles', () => {
    assert.equal(GameCore.sanitizeRoot(''), '');
    assert.equal(GameCore.sanitizeRoot('./'), '');
    assert.equal(GameCore.sanitizeRoot('../..'), '../../');
    assert.equal(GameCore.sanitizeRoot('../../'), '../../');
    assert.equal(GameCore.sanitizeRoot('../../..'), '../../../');
    assert.equal(GameCore.sanitizeRoot('../../../'), '../../../');

    // Reject single-hop and over-depth traversal (only "", "../../", "../../../" allowed)
    assert.equal(GameCore.sanitizeRoot('..'), '');
    assert.equal(GameCore.sanitizeRoot('../'), '');
    assert.equal(GameCore.sanitizeRoot('../../../../'), '');
    assert.equal(GameCore.sanitizeRoot('../../../../../'), '');
    assert.equal(GameCore.sanitizeRoot(123), '');
    assert.equal(GameCore.sanitizeRoot(Symbol('root')), '');

    // Reject schemes, absolute paths, backslashes, mixed traversal
    assert.equal(GameCore.sanitizeRoot('http://evil.example/'), '');
    assert.equal(GameCore.sanitizeRoot('https://evil.example/'), '');
    assert.equal(GameCore.sanitizeRoot('//evil.example/'), '');
    assert.equal(GameCore.sanitizeRoot('javascript:alert(1)'), '');
    assert.equal(GameCore.sanitizeRoot('/absolute/path/'), '');
    assert.equal(GameCore.sanitizeRoot('..\\..\\'), '');
    assert.equal(GameCore.sanitizeRoot('../../evil/'), '');

    // Asset paths: allow exact canonical relative JS/CSS paths; reject padded whitespace, newlines, dotfiles, double slashes
    assert.equal(GameCore.isSafeRelativeAssetPath('js/engines/engine-word.js'), true);
    assert.equal(GameCore.isSafeRelativeAssetPath('css/engines-office.css'), true);
    assert.equal(GameCore.isSafeRelativeAssetPath('assets/rocva-icons.js'), true);
    assert.equal(GameCore.isSafeRelativeAssetPath('https://cdn.example/x.js'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/../secret.js'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/a/.js'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/.hidden.js'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/engines//engine-word.js'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('  js/engines/engine-word.js  '), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/engines/engine-word.js\n'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath('js/engines/evil.html'), false);
    assert.equal(GameCore.isSafeRelativeAssetPath(123), false);
  });

  it('detects embed/locked modes including iframe auto-detection and SecurityError window.top', () => {
    assert.deepEqual(
      { e: GameCore.detectModes({ search: '', bodyDataset: {}, isInIframe: false }).isEmbed, l: GameCore.detectModes({ search: '', bodyDataset: {}, isInIframe: false }).isLocked },
      { e: false, l: false }
    );
    assert.equal(GameCore.detectModes({ search: '?embed=true', bodyDataset: {}, isInIframe: false }).isEmbed, true);
    assert.equal(GameCore.detectModes({ search: '?embed=1', bodyDataset: {}, isInIframe: false }).isLocked, true);
    assert.equal(GameCore.detectModes({ search: '?embed=false&lock=0', bodyDataset: {}, isInIframe: false }).isEmbed, false);
    assert.equal(GameCore.detectModes({ search: '?lock=1', bodyDataset: {}, isInIframe: false }).isLocked, true);
    assert.equal(GameCore.detectModes({ search: '', bodyDataset: { locked: 'true' }, isInIframe: false }).isLocked, true);
    assert.equal(GameCore.detectModes({ search: '', bodyDataset: {}, isInIframe: true }).isEmbed, true);

    const crossOriginWin = {
      self: {},
      get top() {
        throw new Error('SecurityError: Blocked a frame with origin');
      },
    };
    const crossModes = GameCore.detectModes({ search: '', bodyDataset: {}, win: crossOriginWin });
    assert.equal(crossModes.isInIframe, true);
    assert.equal(crossModes.isEmbed, true);
    assert.equal(crossModes.isLocked, true);
  });

  it('enforces body[data-lesson-id] precedence over ?id= to block locked lesson hijacking', () => {
    const lockedRes = GameCore.resolveLessonId({
      bodyDataset: { lessonId: 'n2-word-w1' },
      search: '?id=n4-excel-w5',
    });
    assert.equal(lockedRes.lessonId, 'n2-word-w1');
    assert.equal(lockedRes.source, 'body');

    const queryRes = GameCore.resolveLessonId({
      bodyDataset: {},
      search: '?id=n3-excel-w2',
    });
    assert.equal(queryRes.lessonId, 'n3-excel-w2');
    assert.equal(queryRes.source, 'query');

    const emptyRes = GameCore.resolveLessonId({ bodyDataset: {}, search: '' });
    assert.equal(emptyRes.source, 'none');
    assert.equal(emptyRes.isValidKey, false);
  });

  it('plans dynamic assets cleanly (0 scripts when pre-registered; exact dual-engine order for n1-basis-w5)', () => {
    const mockEngines = Object.assign(Object.create(null), { mockeng: { mount() {} } });
    const mockLessons = Object.assign(Object.create(null), {
      'mock-ready': { id: 'mock-ready', missions: [{ id: 'm1', engine: 'mockeng' }] },
    });
    const readyPlan = GameCore.getRequiredAssetsForLesson('mock-ready', CURRICULUM, mockEngines, mockLessons);
    assert.equal(readyPlan.found, true);
    assert.equal(readyPlan.alreadyReady, true);
    assert.deepEqual(readyPlan.scriptsToLoad, []);
    assert.deepEqual(readyPlan.stylesToLoad, []);

    const n1w5Plan = GameCore.getRequiredAssetsForLesson('n1-basis-w5', CURRICULUM, Object.create(null), Object.create(null));
    assert.equal(n1w5Plan.found, true);
    assert.equal(n1w5Plan.alreadyReady, false);
    assert.deepEqual(n1w5Plan.scriptsToLoad, [
      'js/engines/excel-formula.js',
      'js/engines/engine-excel.js',
      'js/engines/engine-powerpoint.js',
      'js/data/n1-basiscursus.js',
    ]);
    assert.deepEqual(n1w5Plan.stylesToLoad, ['css/engines-office.css']);
  });

  it('enforces deterministic scoring, 0-floor, 79% vs 80% boundary, and certificate print validation', () => {
    const sampleLesson = {
      id: 'n2-word-w5',
      missions: [
        { id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Stap 1' }, { id: 'c2', label: 'Stap 2' }] },
        { id: 'm2', engine: 'word', checklist: [{ id: 'c3', label: 'Stap 3' }, { id: 'c4', label: 'Stap 4' }] },
      ],
    };

    const st = GameCore.createShellState(sampleLesson);
    assert.equal(GameCore.calculateScore(st).score, 0);
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, false);

    // 50 errors clamp strictly at 0 (never negative)
    for (let i = 0; i < 50; i += 1) {
      GameCore.applyMissionError(st, 'm1');
    }
    assert.equal(GameCore.calculateScore(st).score, 0);

    // Reset and test exact 79% vs 80% boundary
    GameCore.applyLessonReset(st);
    GameCore.applyMissionCompletion(st, 'm1', 'Klaar 1');
    // Partial multi-mission (50%, only 1/2 complete) -> locked
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, false);
    assert.equal(GameCore.canUnlockCertificate({ score: 90, completedMissions: 1, totalMissions: 2 }).unlocked, false);
    assert.equal(GameCore.canUnlockCertificate({ score: 79, completedMissions: 2, totalMissions: 2 }).unlocked, false);
    assert.equal(GameCore.canUnlockCertificate({ score: 80, completedMissions: 2, totalMissions: 2 }).unlocked, true);
    assert.equal(GameCore.canUnlockCertificate({ score: 100, completedMissions: 0, totalMissions: 0 }).unlocked, false);

    // Complete m2 with 4 errors -> 100 - 20 = 80% -> unlocked
    for (let e = 0; e < 4; e += 1) {
      GameCore.applyMissionError(st, 'm2');
    }
    const comp1 = GameCore.applyMissionCompletion(st, 'm2', 'Klaar 2');
    assert.equal(comp1.newlyCompleted, true);
    assert.equal(comp1.metrics.score, 80);
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, true);

    // Idempotent double-completion
    const comp2 = GameCore.applyMissionCompletion(st, 'm2', 'Dubbel');
    assert.equal(comp2.newlyCompleted, false);

    // Certificate print validation blocks empty/whitespace name, allows valid name
    assert.equal(GameCore.validateCertificatePrint(st, '').allowed, false);
    assert.equal(GameCore.validateCertificatePrint(st, '   ').allowed, false);
    const okPrint = GameCore.validateCertificatePrint(st, '  Daan Vermeulen  ');
    assert.equal(okPrint.allowed, true);
    assert.equal(okPrint.trimmedName, 'Daan Vermeulen');
  });

  it('runs a full headless multi-mission session: fail (<80%) -> reset -> pass (100%) -> print gate -> SafeStorage', () => {
    const isolatedStorage = createStorage(null);
    let printCount = 0;
    const lessonDef = {
      id: 'n2-word-w5',
      missions: [
        { id: 'm1', engine: 'word', checklist: [{ id: 'a1', label: 'Kop 1' }, { id: 'a2', label: 'Opslaan' }] },
        { id: 'm2', engine: 'word', checklist: [{ id: 'b1', label: 'Tabel' }] },
      ],
    };

    const session = GameCore.createLessonSession(lessonDef, {
      storage: isolatedStorage,
      printFn: () => {
        printCount += 1;
      },
    });

    const api1 = session.createMissionApi('m1');
    const api2 = session.createMissionApi('m2');

    // Trigger 5 errors -> 75% (< 80%)
    for (let i = 0; i < 5; i += 1) {
      api1.recordError('Fout ' + (i + 1));
    }
    api1.updateChecklist({ a1: true, a2: true, __proto__: true });
    api1.completeMission({ summary: 'Opdracht 1 afgerond' });
    api2.updateChecklist({ b1: true });
    api2.completeMission({ summary: 'Opdracht 2 afgerond' });

    assert.equal(session.getMetrics().score, 75);
    assert.equal(session.getCertificateStatus().unlocked, false);
    assert.equal(session.attemptPrintCertificate('Samira').printed, false);
    assert.equal(printCount, 0);

    // Reset mission 1 and complete cleanly -> 100%
    session.resetMission('m1');
    api1.updateChecklist({ a1: true, a2: true });
    api1.completeMission({ summary: 'Foutloos opgelost!' });

    assert.equal(session.getMetrics().score, 100);
    assert.equal(session.getCertificateStatus().unlocked, true);

    // Empty name still blocks print
    assert.equal(session.attemptPrintCertificate('   ').printed, false);
    assert.equal(printCount, 0);

    // Valid name prints once and persists student name + passing result
    const res = session.attemptPrintCertificate('Samira El Amrani');
    assert.equal(res.printed, true);
    assert.equal(printCount, 1);
    assert.equal(isolatedStorage.getStudentName(), 'Samira El Amrani');
    const stored = isolatedStorage.getLessonResult('n2-word-w5');
    assert.equal(stored.score, 100);
    assert.equal(stored.passed, true);
  });

  it('escapes XSS payloads and survives hostile coercion in escapeHtml', () => {
    assert.equal(
      GameCore.escapeHtml('<script>alert("x"&\'y\')</script>'),
      '&lt;script&gt;alert(&quot;x&quot;&amp;&#39;y&#39;)&lt;/script&gt;'
    );
    assert.equal(GameCore.escapeHtml(Symbol('hostile')), '');
    assert.equal(GameCore.escapeHtml({ toString() { throw new Error('boom'); } }), '');
  });

  it('protects completed missions from post-completion applyChecklistUpdate corruption', () => {
    const lessonDef = {
      id: 'n2-word-w1',
      missions: [
        { id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Stap 1' }, { id: 'c2', label: 'Stap 2' }] },
        { id: 'm2', engine: 'word', checklist: [{ id: 'c3', label: 'Stap 3' }, { id: 'c4', label: 'Stap 4' }] },
      ],
    };
    const st = GameCore.createShellState(lessonDef);
    GameCore.applyChecklistUpdate(st, 'm1', { c1: true, c2: true });
    GameCore.applyMissionCompletion(st, 'm1', 'Opdracht 1 voltooid');
    GameCore.applyChecklistUpdate(st, 'm2', { c3: true, c4: true });
    GameCore.applyMissionCompletion(st, 'm2', 'Opdracht 2 voltooid');

    assert.equal(GameCore.calculateScore(st).score, 100);
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, true);

    // Post-completion checklist update MUST be ignored
    const postRes = GameCore.applyChecklistUpdate(st, 'm1', { c1: false, c2: false });
    assert.equal(postRes.changed, false);
    assert.equal(st.missions[0].checklist.c1, true);
    assert.equal(st.missions[0].checklist.c2, true);
    assert.equal(postRes.metrics.score, 100);
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, true);

    // Defense-in-depth: even if checklist flags were directly mutated on a completed mission, calculateScore holds full credit
    st.missions[0].checklist.c1 = false;
    assert.equal(GameCore.calculateScore(st).score, 100);
    assert.equal(GameCore.canUnlockCertificate(st).unlocked, true);
  });

  it('blocks Infinity/NaN certificate bypasses and prevents NaN score corruption', () => {
    const infGate = GameCore.canUnlockCertificate({ score: Infinity, completedMissions: 3, totalMissions: 3 });
    assert.equal(infGate.unlocked, false);
    assert.equal(infGate.score, 0);
    assert.ok(infGate.reasons.length > 0);

    const negInfGate = GameCore.canUnlockCertificate({ score: -Infinity, completedMissions: 3, totalMissions: 3 });
    assert.equal(negInfGate.unlocked, false);
    assert.equal(negInfGate.score, 0);
    assert.ok(negInfGate.reasons.length > 0);

    const nanGate = GameCore.canUnlockCertificate({ score: NaN, completedMissions: 3, totalMissions: 3 });
    assert.equal(nanGate.unlocked, false);
    assert.equal(nanGate.score, 0);
    assert.ok(nanGate.reasons.length > 0);

    const infErrScore = GameCore.calculateScore(
      { totalMissions: 1, completedMissions: 1, errors: Infinity },
      { errorPenalty: 0 }
    );
    assert.equal(Number.isFinite(infErrScore.score), true);
    assert.equal(Number.isNaN(infErrScore.score), false);
    assert.equal(infErrScore.totalErrors, 0);

    const nanInputs = GameCore.calculateScore({
      totalMissions: NaN,
      completedMissions: Infinity,
      errors: NaN,
      totalChecks: Infinity,
      completedChecks: NaN,
    });
    assert.equal(nanInputs.score, 0);
    assert.equal(nanInputs.totalMissions, 0);
    assert.equal(nanInputs.completedMissions, 0);
    assert.equal(nanInputs.totalErrors, 0);
  });

  it('survives Symbol() and throwing toPrimitive/toString/valueOf across all GameShell APIs', () => {
    const hostile = {
      toString() {
        throw new Error('boom-toString');
      },
      valueOf() {
        throw new Error('boom-valueOf');
      },
      [Symbol.toPrimitive]() {
        throw new Error('boom-toPrimitive');
      },
    };
    const sym = Symbol('hostile');

    const scoreHostile = GameCore.calculateScore(
      {
        totalMissions: hostile,
        completedMissions: sym,
        errors: hostile,
        totalChecks: sym,
        completedChecks: hostile,
      },
      { errorPenalty: hostile }
    );
    assert.equal(scoreHostile.score, 0);

    const certHostile = GameCore.canUnlockCertificate({
      score: hostile,
      completedMissions: sym,
      totalMissions: 3,
      errors: hostile,
    });
    assert.equal(certHostile.unlocked, false);
    assert.equal(certHostile.score, 0);
    assert.ok(certHostile.reasons.length > 0);

    const certSymScore = GameCore.canUnlockCertificate({
      score: sym,
      completedMissions: 3,
      totalMissions: 3,
    });
    assert.equal(certSymScore.unlocked, false);
    assert.equal(certSymScore.score, 0);

    const planHostile = GameCore.validateLesopbouw([
      { fase: hostile, minuten: hostile, beschrijving: sym },
      { fase: sym, minuten: sym, beschrijving: hostile },
    ]);
    assert.equal(planHostile.valid, false);
    assert.equal(planHostile.totalMinutes, 0);

    const regWithHostile = Object.assign(Object.create(null), {
      'n1-basis-w1': { id: 'n1-basis-w1', durationMinutes: hostile, level: sym, week: hostile, missions: [] },
    });
    const metaHostile = GameCore.resolveLessonMeta('n1-basis-w1', CURRICULUM, regWithHostile);
    assert.equal(metaHostile.durationMinutes, 90);
    assert.equal(metaHostile.level, 1);
    assert.equal(metaHostile.week, 1);

    const dateSym = GameCore.formatDutchDate(sym);
    const dateHostile = GameCore.formatDutchDate(hostile);
    assert.equal(typeof dateSym, 'string');
    assert.ok(dateSym.length > 4);
    assert.equal(typeof dateHostile, 'string');
    assert.ok(dateHostile.length > 4);
  });
});

// =============================================================================
// 5. PortalApp (js/portal.js)
// =============================================================================
describe('PortalApp (js/portal.js)', () => {
  it('neutralizes XSS in escapeHtml and escapeAttr', () => {
    assert.equal(PortalApp.escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.equal(PortalApp.escapeAttr('a`b\nc"d'), 'a&#96;b c&quot;d');
    assert.equal(PortalApp.escapeHtml(Symbol('s')), '');
  });

  it('normalizes base URLs and rejects javascript:, data:, and file: schemes', () => {
    assert.equal(
      PortalApp.normalizeBaseUrl('https://meuwsene-rocva.github.io/Office365vaardigheden/embed.html'),
      'https://meuwsene-rocva.github.io/Office365vaardigheden/'
    );
    assert.equal(
      PortalApp.normalizeBaseUrl('http://127.0.0.1:8080/embed.html?foo=1#bar'),
      'http://127.0.0.1:8080/'
    );
    assert.equal(PortalApp.normalizeBaseUrl('javascript:alert(1)'), PortalApp.DEFAULT_BASE_URL);
    assert.equal(PortalApp.normalizeBaseUrl('data:text/html,<script>alert(1)</script>'), PortalApp.DEFAULT_BASE_URL);
    assert.equal(PortalApp.normalizeBaseUrl('file:///home/user/embed.html'), PortalApp.DEFAULT_BASE_URL);
    assert.equal(PortalApp.getDefaultBaseUrl({ protocol: 'file:', href: 'file:///tmp/embed.html' }), PortalApp.DEFAULT_BASE_URL);
  });

  it('returns exact onderdelen per level (1 for N1, 8 for N2-N4, 0 for invalid)', () => {
    assert.deepEqual(PortalApp.getOnderdelenForLevel(1, CURRICULUM).map((o) => o.slug), ['basis']);
    assert.deepEqual(PortalApp.getOnderdelenForLevel(2, CURRICULUM).map((o) => o.slug), CURRICULUM.CANONICAL_SLUGS);
    assert.deepEqual(PortalApp.getOnderdelenForLevel(3, CURRICULUM).map((o) => o.slug), CURRICULUM.CANONICAL_SLUGS);
    assert.deepEqual(PortalApp.getOnderdelenForLevel(4, CURRICULUM).map((o) => o.slug), CURRICULUM.CANONICAL_SLUGS);
    assert.deepEqual(PortalApp.getOnderdelenForLevel(9, CURRICULUM), []);
  });

  it('builds canonical standalone & player Canvas embed URLs and sanitized iframe snippets', () => {
    const n1Url = PortalApp.buildLessonEmbedUrl({ level: 1, onderdeel: 'basis', week: 3 });
    assert.equal(n1Url, 'https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-1/week-3.html?embed=true');

    const n3Url = PortalApp.buildLessonEmbedUrl({ level: 3, onderdeel: 'excel', week: 5 });
    assert.equal(n3Url, 'https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-3/excel/week-5.html?embed=true');

    const playerUrl = PortalApp.buildLessonEmbedUrl({ level: 3, onderdeel: 'excel', week: 5 }, undefined, 'player');
    assert.equal(playerUrl, 'https://meuwsene-rocva.github.io/Office365vaardigheden/les.html?id=n3-excel-w5&embed=true&lock=1');

    assert.equal(PortalApp.buildLessonEmbedUrl({ level: 1, onderdeel: 'excel', week: 1 }), '');
    assert.equal(PortalApp.buildLessonEmbedUrl({ level: 2, onderdeel: 'basis', week: 1 }), '');

    const snippet = PortalApp.buildEmbedSnippet({
      level: 3,
      onderdeel: 'excel',
      week: 5,
      height: 9999,
      title: 'Test " onload="alert(1)',
      baseUrl: 'javascript:alert(1)',
    });
    assert.match(snippet, /^<iframe src="https:\/\/meuwsene-rocva\.github\.io\/Office365vaardigheden\/lessen\/niveau-3\/excel\/week-5\.html\?embed=true"/);
    assert.ok(snippet.includes('height="1400"'));
    assert.ok(snippet.includes('&quot; onload=&quot;alert(1)'));
    assert.equal(snippet.includes('javascript:'), false);

    const lowClamp = PortalApp.buildEmbedSnippet({ level: 1, onderdeel: 'basis', week: 1, height: 100 });
    assert.ok(lowClamp.includes('height="500"'));
  });

  it('computes cross-level stats, parses initial level safely, and formats Dutch dates', () => {
    const st = createStorage(null);
    st.saveLessonResult('n1-basis-w1', { score: 90, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 });
    st.saveLessonResult('n1-basis-w5', { score: 85, passed: true, errors: 1, completedMissions: 3, totalMissions: 3 });
    st.saveLessonResult('n2-word-w5', { score: 75, passed: false, errors: 5, completedMissions: 3, totalMissions: 3 });

    const overall = PortalApp.computeOverallStats(st, CURRICULUM);
    assert.equal(overall.totalLessons, 125);
    assert.equal(overall.totalModules, 25);
    assert.equal(overall.completedLessons, 3);
    assert.equal(overall.passedLessons, 2);
    assert.equal(overall.certificatesReady, 1);

    assert.equal(PortalApp.parseInitialLevel('?level=3', ''), 3);
    assert.equal(PortalApp.parseInitialLevel('', '#niveau-2'), 2);
    assert.equal(PortalApp.parseInitialLevel('', '#level-4'), 4);
    assert.equal(PortalApp.parseInitialLevel('?level=99', ''), 1);
    assert.equal(PortalApp.parseInitialLevel('?level=__proto__', ''), 1);

    const dateStr = PortalApp.formatDutchDate(new Date(Date.UTC(2026, 11, 1, 12, 0, 0)));
    assert.ok(dateStr.includes('2026') && dateStr.includes('december'));

    // Hostile coercion safety for PortalApp.formatDutchDate
    const hostileDate = {
      toString() {
        throw new Error('boom-toString');
      },
      valueOf() {
        throw new Error('boom-valueOf');
      },
      [Symbol.toPrimitive]() {
        throw new Error('boom-toPrimitive');
      },
    };
    const dateFromSym = PortalApp.formatDutchDate(Symbol('hostile'));
    const dateFromHostile = PortalApp.formatDutchDate(hostileDate);
    assert.equal(typeof dateFromSym, 'string');
    assert.ok(dateFromSym.length > 4);
    assert.equal(typeof dateFromHostile, 'string');
    assert.ok(dateFromHostile.length > 4);
  });

  it('resolves most recently practiced lesson via getResumeLesson and ignores unknown IDs', () => {
    const emptySt = createStorage(null);
    assert.equal(PortalApp.getResumeLesson(emptySt, CURRICULUM), null);

    const st = createStorage(null);
    st.saveLessonResult('n1-basis-w1', {
      score: 90,
      passed: true,
      errors: 1,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: '2026-12-01T09:00:00Z',
    });
    st.saveLessonResult('n3-excel-w2', {
      score: 65,
      passed: false,
      errors: 3,
      completedMissions: 2,
      totalMissions: 3,
      timestamp: '2026-12-12T10:30:00Z',
    });
    st.saveLessonResult('unknown-lesson-id', {
      score: 100,
      passed: true,
      timestamp: '2026-12-20T12:00:00Z',
    });

    const recent = PortalApp.getResumeLesson(st, CURRICULUM);
    assert.ok(recent);
    assert.equal(recent.lesson.id, 'n3-excel-w2');
    assert.equal(recent.result.score, 65);
    assert.equal(recent.result.passed, false);
  });
});

// =============================================================================
// 6. Shared SimUI (js/game-core.js)
// =============================================================================
describe('SimUI (js/game-core.js)', () => {
  it('exposes SimUI on GameCore and GameCore.GameShell', () => {
    assert.ok(GameCore.SimUI);
    assert.equal(GameCore.SimUI, GameCore.GameShell.SimUI);
    assert.equal(typeof GameCore.SimUI.clampPopup, 'function');
    assert.equal(typeof GameCore.SimUI.bindOutsideAndEscape, 'function');
    assert.equal(typeof GameCore.SimUI.createHistory, 'function');
  });

  it('manages undo/redo history with deep-clone isolation, tail truncation, and capacity limits', () => {
    const hist = GameCore.SimUI.createHistory(3);
    assert.equal(hist.current(), null);
    assert.equal(hist.canUndo(), false);
    assert.equal(hist.canRedo(), false);
    assert.equal(hist.undo(), null);
    assert.equal(hist.redo(), null);

    const initObj = { text: 'v0', nested: { n: 0 } };
    hist.reset(initObj);
    initObj.nested.n = 999; // Mutating original must NOT mutate stored snapshot
    assert.deepEqual(hist.current(), { text: 'v0', nested: { n: 0 } });
    assert.equal(hist.canUndo(), false);

    hist.push({ text: 'v1', nested: { n: 1 } });
    hist.push({ text: 'v2', nested: { n: 2 } });
    assert.equal(hist.canUndo(), true);
    assert.equal(hist.canRedo(), false);
    assert.deepEqual(hist.undo(), { text: 'v1', nested: { n: 1 } });
    assert.equal(hist.canRedo(), true);
    assert.deepEqual(hist.redo(), { text: 'v2', nested: { n: 2 } });
    assert.equal(hist.canRedo(), false);

    // Undo once then push -> redo tail must be truncated
    hist.undo();
    hist.push({ text: 'v2b', nested: { n: 22 } });
    assert.equal(hist.canRedo(), false);
    assert.deepEqual(hist.current(), { text: 'v2b', nested: { n: 22 } });

    // Capacity limit (3): pushing v3 and v4 evicts v0 and v1
    hist.push({ text: 'v3', nested: { n: 3 } });
    hist.push({ text: 'v4', nested: { n: 4 } });
    assert.deepEqual(hist.undo(), { text: 'v3', nested: { n: 3 } });
    assert.deepEqual(hist.undo(), { text: 'v2b', nested: { n: 22 } });
    assert.equal(hist.canUndo(), false);
    assert.equal(hist.undo(), null);

    // Reset with no args clears history
    hist.reset();
    assert.equal(hist.current(), null);
  });

  it('binds outside-click and Escape dismissal and cleans up listeners cleanly', () => {
    const listeners = { click: new Set(), keydown: new Set() };
    const origDoc = globalThis.document;
    globalThis.document = {
      addEventListener(type, fn) {
        if (listeners[type]) listeners[type].add(fn);
      },
      removeEventListener(type, fn) {
        if (listeners[type]) listeners[type].delete(fn);
      },
    };

    try {
      const insideNode = { id: 'inside' };
      const outsideNode = { id: 'outside' };
      const rootEl = {
        contains(target) {
          return target === insideNode;
        },
      };
      let dismissCount = 0;
      const cleanup = GameCore.SimUI.bindOutsideAndEscape(rootEl, () => {
        dismissCount += 1;
      });

      assert.equal(listeners.click.size, 1);
      assert.equal(listeners.keydown.size, 1);

      // Inside click -> ignored
      for (const fn of listeners.click) fn({ target: insideNode });
      assert.equal(dismissCount, 0);

      // Outside click -> dismisses
      for (const fn of listeners.click) fn({ target: outsideNode });
      assert.equal(dismissCount, 1);

      // Non-Escape key -> ignored
      for (const fn of listeners.keydown) fn({ key: 'Enter' });
      assert.equal(dismissCount, 1);

      // Escape key -> dismisses
      for (const fn of listeners.keydown) fn({ key: 'Escape' });
      assert.equal(dismissCount, 2);

      // Cleanup detaches both listeners and is idempotent
      cleanup();
      cleanup();
      assert.equal(listeners.click.size, 0);
      assert.equal(listeners.keydown.size, 0);
    } finally {
      if (origDoc === undefined) {
        delete globalThis.document;
      } else {
        globalThis.document = origDoc;
      }
    }
  });

  it('clamps popup horizontally inside bounds without overflow and survives null inputs', () => {
    assert.deepEqual(GameCore.SimUI.clampPopup(null, null), { clamped: false, dx: 0 });

    const boundsEl = {
      getBoundingClientRect() {
        return { left: 10, right: 365, width: 355 };
      },
    };

    // Right-edge overflow -> shifts left
    const rightOverflowPopup = {
      style: {},
      parentElement: {
        getBoundingClientRect() {
          return { left: 260, right: 360, width: 100 };
        },
      },
      getBoundingClientRect() {
        return { left: 260, right: 440, width: 180 };
      },
    };
    const rightRes = GameCore.SimUI.clampPopup(rightOverflowPopup, boundsEl);
    assert.equal(rightRes.clamped, true);
    assert.equal(rightRes.dx, -81);
    assert.equal(rightOverflowPopup.style.left, '-81px');
    assert.equal(rightOverflowPopup.style.right, 'auto');

    // Left-edge overflow -> shifts right
    const leftOverflowPopup = {
      style: {},
      parentElement: {
        getBoundingClientRect() {
          return { left: 10, right: 110, width: 100 };
        },
      },
      getBoundingClientRect() {
        return { left: -20, right: 140, width: 160 };
      },
    };
    const leftRes = GameCore.SimUI.clampPopup(leftOverflowPopup, boundsEl);
    assert.equal(leftRes.clamped, true);
    assert.equal(leftRes.dx, 36);
    assert.equal(leftOverflowPopup.style.left, '6px');

    // Already within bounds -> no shift
    const fitsPopup = {
      style: {},
      getBoundingClientRect() {
        return { left: 40, right: 240, width: 200 };
      },
    };
    const fitsRes = GameCore.SimUI.clampPopup(fitsPopup, boundsEl);
    assert.equal(fitsRes.clamped, false);
    assert.equal(fitsRes.dx, 0);
  });
});

// =============================================================================
// 7. Student Guidance, Inline Hint, Checklist Progress & N1/N3/N4 Hint Fixes
// =============================================================================
describe('Student Guidance & Lesson Hint Alignment (G-01..G-05, Survey 3 P1)', () => {
  it('computes live checklist progress, percent, and first open next-step spotlight accurately', () => {
    const emptyProg = GameCore.getChecklistProgress(null);
    assert.deepEqual(emptyProg, {
      total: 0,
      completed: 0,
      percent: 0,
      nextId: null,
      nextIndex: -1,
      nextLabel: '',
      allDone: false,
    });

    const sampleLesson = {
      id: 'n1-basis-w1',
      missions: [
        {
          id: 'm1',
          engine: 'onedrive',
          hint: 'Klik op Nieuw om een map te maken.',
          checklist: [
            { id: 'c1', label: 'Map Stage gemaakt' },
            { id: 'c2', label: 'Bestand hernoemd' },
            { id: 'c3', label: 'Bestand verplaatst' },
          ],
        },
      ],
    };

    const st = GameCore.createShellState(sampleLesson);
    const m = st.missions[0];

    // Initial state: 0/3 done, next step is c1 (Stap 1)
    const p0 = GameCore.getChecklistProgress(m);
    assert.equal(p0.total, 3);
    assert.equal(p0.completed, 0);
    assert.equal(p0.percent, 0);
    assert.equal(p0.nextId, 'c1');
    assert.equal(p0.nextIndex, 0);
    assert.equal(p0.nextLabel, 'Map Stage gemaakt');
    assert.equal(p0.allDone, false);
    assert.equal(GameCore.buildStartFeedback(m), 'Start met stap 1/3: Map Stage gemaakt');

    // Complete step 1 -> next step shifts to c2 (Stap 2)
    GameCore.applyChecklistUpdate(st, 'm1', { c1: true });
    const p1 = GameCore.getChecklistProgress(m);
    assert.equal(p1.completed, 1);
    assert.equal(p1.percent, 33);
    assert.equal(p1.nextId, 'c2');
    assert.equal(p1.nextIndex, 1);
    assert.equal(p1.nextLabel, 'Bestand hernoemd');
    assert.equal(GameCore.buildStartFeedback(m), 'Start met stap 2/3: Bestand hernoemd');

    // Complete out of order (c3 while c2 still open) -> next step remains c2
    GameCore.applyChecklistUpdate(st, 'm1', { c3: true });
    const p2 = GameCore.getChecklistProgress(m);
    assert.equal(p2.completed, 2);
    assert.equal(p2.percent, 67);
    assert.equal(p2.nextId, 'c2');
    assert.equal(p2.nextIndex, 1);
    assert.equal(p2.allDone, false);

    // Complete remaining step c2 -> 100%, no next step
    GameCore.applyChecklistUpdate(st, 'm1', { c2: true });
    const p3 = GameCore.getChecklistProgress(m);
    assert.equal(p3.completed, 3);
    assert.equal(p3.percent, 100);
    assert.equal(p3.nextId, null);
    assert.equal(p3.nextIndex, -1);
    assert.equal(p3.allDone, true);
  });

  it('includes inline hint, checklist progress/next-step, error nudge, completion CTAs, and hides duplicate .sim-winctl', () => {
    const coreSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');
    const uiCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');

    // G-01: Inline hint toggle + Spiekbriefje preserved
    assert.ok(coreSrc.includes('data-action="toggle-inline-hint"'));
    assert.ok(coreSrc.includes('Hint voor deze opdracht'));
    assert.ok(coreSrc.includes('data-action="toggle-spiekbriefje"'));

    // G-02: Checklist counter, progress bar, step numbers, data-next spotlight
    assert.ok(coreSrc.includes('data-role="checklist-counter"'));
    assert.ok(coreSrc.includes('data-role="checklist-progress-bar"'));
    assert.ok(coreSrc.includes('data-next='));
    assert.ok(coreSrc.includes('Volgende stap'));

    // G-03 & G-04: Error nudge button & completion CTAs
    assert.ok(coreSrc.includes('data-action="open-inline-hint"'));
    assert.ok(coreSrc.includes('data-action="feedback-next-mission"'));
    assert.ok(coreSrc.includes('data-action="scroll-to-certificate"'));
    assert.ok(coreSrc.includes('Bekijk &amp; download je PDF-certificaat'));

    // G-05 & R-01: Taskbar dimming/tooltip, no duplicate badge, hide .win11-window .sim-winctl
    assert.ok(coreSrc.includes('In deze opdracht werk je in '));
    assert.equal(coreSrc.includes('Windows 11 Simulatie'), false);
    assert.ok(uiCss.includes('.win11-window .sim-winctl'));
  });

  it('verifies corrected N1, N3, and N4 lesson hints and jargon clarifications', () => {
    const n1Lessons = require(path.join(ROOT_DIR, 'js', 'data', 'n1-basiscursus.js'));
    const n3WordLessons = require(path.join(ROOT_DIR, 'js', 'data', 'n3-word.js'));
    const n4WordLessons = require(path.join(ROOT_DIR, 'js', 'data', 'n4-word.js'));

    function findMission(lessons, missionId) {
      for (const lesson of lessons) {
        for (const m of lesson.missions || []) {
          if (m.id === missionId) return m;
        }
      }
      return null;
    }

    // n4-word-w5-m3: explicitly mentions Verzendlijsten, Bestand, and Documentcontrole
    const n4m3 = findMission(n4WordLessons, 'n4-word-w5-m3');
    assert.ok(n4m3, 'n4-word-w5-m3 must exist');
    assert.ok(n4m3.hint.includes('Verzendlijsten'), 'n4-word-w5-m3 hint must mention Verzendlijsten');
    assert.ok(n4m3.hint.includes('Bestand'), 'n4-word-w5-m3 hint must mention Bestand');
    assert.ok(n4m3.hint.includes('Documentcontrole'), 'n4-word-w5-m3 hint must mention Documentcontrole');

    // n4-word-w5-m2: harmonized with briefing (Bestand -> Opslaan als sjabloon (.dotx))
    const n4m2 = findMission(n4WordLessons, 'n4-word-w5-m2');
    assert.ok(n4m2, 'n4-word-w5-m2 must exist');
    assert.ok(n4m2.hint.includes('Bestand → Opslaan als sjabloon (.dotx)'), 'n4-word-w5-m2 hint must reference Bestand for .dotx');
    assert.equal(n4m2.hint.includes('Verzendlijsten'), false, 'n4-word-w5-m2 hint must not contradict briefing with Verzendlijsten');

    // n3-word-w5-m3: mentions Controleren tab
    const n3m3 = findMission(n3WordLessons, 'n3-word-w5-m3');
    assert.ok(n3m3, 'n3-word-w5-m3 must exist');
    assert.ok(n3m3.hint.includes('Controleren'), 'n3-word-w5-m3 hint must mention Controleren');

    // n1-basis-w2-m3: clarifies headers and .exe jargon
    const n1w2m3 = findMission(n1Lessons, 'n1-basis-w2-m3');
    assert.ok(n1w2m3, 'n1-basis-w2-m3 must exist');
    assert.ok(n1w2m3.briefing.includes('afzendergegevens (headers)'), 'n1-basis-w2-m3 briefing must clarify headers');
    assert.ok(n1w2m3.briefing.includes('gevaarlijk programmabestand (.exe)'), 'n1-basis-w2-m3 briefing must clarify .exe');

    // n1-basis-w4-m1: clarifies thread jargon
    const n1w4m1 = findMission(n1Lessons, 'n1-basis-w4-m1');
    assert.ok(n1w4m1, 'n1-basis-w4-m1 must exist');
    assert.ok(n1w4m1.briefing.includes('gesprekslijn (thread)'), 'n1-basis-w4-m1 briefing must clarify thread');
  });
});

describe('Round 5: Praktijkproef Mode, Mistake Coaching, Shortcuts & Portal Continuity', () => {
  it('resolves practiceMode defaults (guided vs independent on isExam) and honors ?mode=independent / ?exam=1', () => {
    const regularLesson = {
      id: 'n2-word-w2',
      isExam: false,
      missions: [{ id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Kop 1 toepassen' }] }],
    };
    const examLesson = {
      id: 'n2-word-w5',
      isExam: true,
      missions: [{ id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Inhoudsopgave invoegen' }] }],
    };

    const stRegular = GameCore.createShellState(regularLesson);
    assert.equal(stRegular.practiceMode, 'guided');
    assert.equal(stRegular.hintsUsed, 0);

    const stExam = GameCore.createShellState(examLesson);
    assert.equal(stExam.practiceMode, 'independent');

    const modesFromParam = GameCore.detectModes({ search: '?embed=true&mode=independent', bodyDataset: {}, isInIframe: false });
    assert.equal(modesFromParam.practiceModeParam, 'independent');
    const stFromParam = GameCore.createShellState(regularLesson, { modes: modesFromParam });
    assert.equal(stFromParam.practiceMode, 'independent');

    const modesFromExam = GameCore.detectModes({ search: '?exam=1', bodyDataset: {}, isInIframe: false });
    assert.equal(modesFromExam.examParam, true);
    assert.equal(modesFromExam.practiceModeParam, 'independent');

    // URL query params take precedence over bodyDataset.practiceMode
    const guidedOverridesBody = GameCore.detectModes({
      search: '?mode=guided',
      bodyDataset: { practiceMode: 'independent' },
      isInIframe: false,
    });
    assert.equal(guidedOverridesBody.practiceModeParam, 'guided');

    const independentOverridesBody = GameCore.detectModes({
      search: '?mode=independent',
      bodyDataset: { practiceMode: 'guided' },
      isInIframe: false,
    });
    assert.equal(independentOverridesBody.practiceModeParam, 'independent');

    const bodyFallback = GameCore.detectModes({
      search: '',
      bodyDataset: { practiceMode: 'independent' },
      isInIframe: false,
    });
    assert.equal(bodyFallback.practiceModeParam, 'independent');

    assert.ok(
      GameCore.buildStartFeedback(stExam.missions[0], 'independent').includes('Zelfstandig / Praktijkproef-modus'),
      'independent start feedback must be neutral without step-by-step giveaway'
    );
    assert.equal(
      GameCore.buildStartFeedback(stRegular.missions[0], 'guided'),
      'Start met stap 1/1: Kop 1 toepassen'
    );
  });

  it('captures deduplicated errorLog entries up to 15, clears on reset, and collects top 3 attentionPoints', () => {
    const lesson = {
      id: 'n3-excel-w2',
      isExam: false,
      missions: [
        { id: 'm1', engine: 'excel', checklist: [{ id: 'c1', label: 'Formule =SOM(B2:B5)' }] },
        { id: 'm2', engine: 'excel', checklist: [{ id: 'c2', label: 'Absolute verwijzing $B$1' }] },
      ],
    };
    const st = GameCore.createShellState(lesson);
    assert.deepEqual(st.missions[0].errorLog, []);

    // Duplicate message increments count
    GameCore.applyMissionError(st, 'm1', 'Gebruik een formule met = in plaats van een los getal.');
    GameCore.applyMissionError(st, 'm1', 'Gebruik een formule met = in plaats van een los getal.');
    GameCore.applyMissionError(st, 'm1', 'Controleer het celbereik B2:B5.');
    assert.equal(st.missions[0].errors, 3);
    assert.equal(st.missions[0].errorLog.length, 2);
    assert.equal(st.missions[0].errorLog[0].count, 2);
    assert.equal(st.missions[0].errorLog[0].stepLabel, 'Stap 1');

    // Cap at 15 unique entries
    for (let i = 0; i < 20; i += 1) {
      GameCore.applyMissionError(st, 'm2', 'Unieke foutmelding nummer ' + i + ' met extra uitleg '.repeat(4));
    }
    assert.equal(st.missions[1].errorLog.length, 15);

    const points = GameCore.collectLessonAttentionPoints(st, 3);
    assert.equal(points.length, 3);
    assert.equal(points[0], 'Gebruik een formule met = in plaats van een los getal.');
    for (const pt of points) {
      assert.ok(pt.length <= 120, 'attentionPoint must be truncated to <= 120 chars');
    }

    // Backwards compatibility: calling applyMissionError without 3rd param still works
    GameCore.applyMissionError(st, 'm1');
    assert.equal(st.missions[0].errors, 4);

    // Reset clears errorLog
    GameCore.applyMissionReset(st, 'm1');
    assert.deepEqual(st.missions[0].errorLog, []);
    assert.equal(st.missions[0].errors, 0);

    st.hintsUsed = 3;
    GameCore.applyLessonReset(st);
    assert.deepEqual(st.missions[1].errorLog, []);
    assert.equal(st.hintsUsed, 0);
  });

  it('wraps recognized M365 keyboard shortcuts in <kbd> without altering Dutch words', () => {
    const input = GameCore.escapeHtml(
      'Gebruik Ctrl+B voor vet, Ctrl+Shift+V om zonder opmaak te plakken, Alt+H, F4 voor $-tekens, F12, Esc, Tab en Enter op de tab Start (geen Tabel of Escape of Enterprise).'
    );
    const out = GameCore.formatShortcutsHtml(input);
    assert.ok(out.includes('<kbd>Ctrl+B</kbd>'));
    assert.ok(out.includes('<kbd>Ctrl+Shift+V</kbd>'));
    assert.ok(out.includes('<kbd>Alt+H</kbd>'));
    assert.ok(out.includes('<kbd>F4</kbd>'));
    assert.ok(out.includes('<kbd>F12</kbd>'));
    assert.ok(out.includes('<kbd>Esc</kbd>'));
    assert.ok(out.includes('<kbd>Tab</kbd>'));
    assert.ok(out.includes('<kbd>Enter</kbd>'));
    assert.ok(out.includes('de tab Start'), 'lowercase Dutch word "tab" must not be wrapped');
    assert.ok(out.includes('Tabel'), 'Dutch word "Tabel" must not be partially wrapped');
    assert.ok(out.includes('Escape'), '"Escape" must not be partially wrapped');
    assert.ok(out.includes('Enterprise'), '"Enterprise" must not be partially wrapped');
  });

  it('persists independentMode, hintsUsed, attentionPoints (<=3, <=120 chars), and BPV reflections in SafeStorage', () => {
    const store = createStorage(null);
    const longMsg = 'A'.repeat(160);
    const saved = store.saveLessonResult('n2-word-w5', {
      score: 90,
      passed: true,
      errors: 2,
      completedMissions: 3,
      totalMissions: 3,
      independentMode: true,
      hintsUsed: 1,
      attentionPoints: [longMsg, longMsg, 'Punt 2', 'Punt 3', 'Punt 4'],
    });

    assert.equal(saved.independentMode, true);
    assert.equal(saved.hintsUsed, 1);
    assert.equal(saved.attentionPoints.length, 3);
    assert.equal(saved.attentionPoints[0].length, 120);
    assert.equal(saved.attentionPoints[1], 'Punt 2');
    assert.equal(saved.attentionPoints[2], 'Punt 3');

    const loaded = store.getLessonResult('n2-word-w5');
    assert.deepEqual(loaded.attentionPoints, saved.attentionPoints);
    assert.equal(loaded.independentMode, true);

    // BPV reflection persistence & resetAll cleanup
    store.set('bpv_reflection_n2-word-w5', { items: { '0': { status: 'mastered', note: 'Gebruikt bij stageverslag' } } });
    const bpv = store.get('bpv_reflection_n2-word-w5', null);
    assert.equal(bpv.items['0'].status, 'mastered');
    store.resetAll();
    assert.equal(store.get('bpv_reflection_n2-word-w5', null), null);
  });

  it('recommends next uncompleted week and surfaces <80% retry lessons via PortalApp.getNextRecommendedLesson', () => {
    const store = createStorage(null);
    assert.equal(PortalApp.getNextRecommendedLesson(store, CURRICULUM), null);

    // Save a <80% lesson first, then a passed Week 2 lesson more recently
    store.saveLessonResult('n2-excel-w1', {
      score: 65,
      passed: false,
      errors: 7,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: '2026-12-10T10:00:00.000Z',
    });
    store.saveLessonResult('n2-word-w2', {
      score: 95,
      passed: true,
      errors: 1,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: '2026-12-14T10:00:00.000Z',
    });

    const rec = PortalApp.getNextRecommendedLesson(store, CURRICULUM);
    assert.ok(rec);
    assert.equal(rec.mode, 'next');
    assert.equal(rec.lesson.id, 'n2-word-w3');
    assert.equal(rec.previousLesson.id, 'n2-word-w2');
    assert.equal(rec.retryLessons.length, 1);
    assert.equal(rec.retryLessons[0].lesson.id, 'n2-excel-w1');
  });

  it('keeps buildLessonEmbedUrl byte-identical by default and appends &mode=independent only when examMode is true', () => {
    const lesson = { level: 3, onderdeel: 'excel', week: 5, title: 'Praktijkproef Excel' };
    const defaultStandalone = PortalApp.buildLessonEmbedUrl(lesson, '', 'standalone');
    assert.equal(defaultStandalone, 'lessen/niveau-3/excel/week-5.html?embed=true');

    const examStandalone = PortalApp.buildLessonEmbedUrl(lesson, '', 'standalone', true);
    assert.equal(examStandalone, 'lessen/niveau-3/excel/week-5.html?embed=true&mode=independent');

    const examPlayer = PortalApp.buildLessonEmbedUrl({ ...lesson, examMode: true }, '', 'player');
    assert.equal(examPlayer, 'les.html?id=n3-excel-w5&embed=true&lock=1&mode=independent');

    const snippetDefault = PortalApp.buildEmbedSnippet({ lesson, baseUrl: '', mode: 'standalone' });
    assert.equal(snippetDefault.includes('mode=independent'), false);

    const snippetExam = PortalApp.buildEmbedSnippet({ lesson, baseUrl: '', mode: 'standalone', examMode: true });
    assert.ok(snippetExam.includes('lessen/niveau-3/excel/week-5.html?embed=true&amp;mode=independent'));
  });
});

// =============================================================================
// 8. Round 7 (F32): Shell Didactics, Workspace Recovery & Portal/Teacher Continuity
// =============================================================================
describe('Round 7 (F32): Shell Didactics, Progressive Hints, Werkopdracht, Praktijktransfer & Portal Continuity', () => {
  it('builds a 3-step progressive hint ladder calibrated by MBO level (N1=2 tiers open, N2-N4=1 tier open)', () => {
    const lessonN1 = {
      id: 'n1-basis-w1',
      level: 1,
      onderdeel: 'basis',
      leerdoelen: [
        'Maakt logische werkmappen aan in OneDrive voor school- en stagebestanden.',
        'Hernoemt losse bestanden netjes.',
      ],
      spiekbriefje: [
        { titel: 'Sneltoets map', tekst: 'Gebruik Ctrl+Shift+N of + Nieuw om een map te maken.' },
      ],
      missions: [
        {
          id: 'm1',
          engine: 'onedrive',
          title: 'Opdracht 1: Map Stage',
          briefing: 'Maak een map Stage aan in Mijn bestanden.',
          hint: 'Klik op "+ Nieuw" in Mijn bestanden of druk op Ctrl+Shift+N en typ Stage.',
          checklist: [
            { id: 'c1', label: 'Map Stage aangemaakt' },
            { id: 'c2', label: 'Map Werkbonnen aangemaakt' },
          ],
        },
      ],
    };

    const stN1 = GameCore.createShellState(lessonN1);
    const ladderN1 = GameCore.buildProgressiveHints(stN1.missions[0], lessonN1);
    assert.equal(ladderN1.level, 1);
    assert.equal(ladderN1.initialUnlocked, 2, 'N1 must open Trap 1 + Trap 2 immediately');
    assert.equal(ladderN1.tiers.length, 3);
    assert.ok(ladderN1.tiers[0].text.includes('stap 1/2: Map Stage aangemaakt'));
    assert.ok(ladderN1.tiers[0].text.includes('Maakt logische werkmappen aan'));
    assert.ok(ladderN1.tiers[1].text.includes('Mijn bestanden'));
    assert.ok(ladderN1.tiers[1].html.includes('<kbd>Ctrl+Shift+N</kbd>'));
    assert.notEqual(ladderN1.tiers[1].text, lessonN1.missions[0].hint, 'Trap 2 must orient without dumping full Trap 3 recipe');
    assert.equal(ladderN1.tiers[2].text, lessonN1.missions[0].hint);

    // Completing step 1 dynamically shifts Trap 1 to step 2
    GameCore.applyChecklistUpdate(stN1, 'm1', { c1: true });
    const ladderAfterStep1 = GameCore.buildProgressiveHints(stN1.missions[0], lessonN1);
    assert.ok(ladderAfterStep1.tiers[0].text.includes('stap 2/2: Map Werkbonnen aangemaakt'));

    // N3 opens at Trap 1 only
    const lessonN3 = { ...lessonN1, level: 3 };
    const ladderN3 = GameCore.buildProgressiveHints(stN1.missions[0], lessonN3);
    assert.equal(ladderN3.level, 3);
    assert.equal(ladderN3.initialUnlocked, 1, 'N2-N4 must start at Trap 1');

    // Explicit mission.hints override & graceful null handling
    const explicit = GameCore.buildProgressiveHints(
      { id: 'mx', hints: ['Eigen trap 1', 'Eigen trap 2 met F4', 'Eigen trap 3'] },
      { level: 4 }
    );
    assert.equal(explicit.tiers[0].text, 'Eigen trap 1');
    assert.ok(explicit.tiers[1].html.includes('<kbd>F4</kbd>'));
    assert.equal(explicit.tiers[2].text, 'Eigen trap 3');

    const safeNull = GameCore.buildProgressiveHints(null, null);
    assert.equal(safeNull.tiers.length, 3);
    assert.ok(safeNull.tiers[0].text.length > 0 && safeNull.tiers[2].text.length > 0);
  });

  it('parses Werkopdracht safely across Dutch abbreviations, file extensions, colons, Excel ranges, and 1-to-1 leerdoelen', () => {
    const meta = {
      subtitle: 'Stageplanning in Microsoft Outlook',
      mosRefs: ['MO-400', 'Outlook Agenda'],
      digCompRefs: ['2.3 (verboden test)', '2.2 (Niveau B)'],
      leerdoelen: ['Leerdoel 1', 'Leerdoel 2 voor opdracht 2', 'Leerdoel 3'],
      missions: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }],
    };

    // Guard Dutch abbreviation "bijv." so it does NOT split mid-sentence
    const abbrevParsed = GameCore.parseWerkopdracht(
      {
        id: 'm2',
        briefing: 'Plan op tabblad Agenda een vergadering (niet 09:00) in een ruimte (bijv. Vergaderzaal A) met Teams-link.',
      },
      meta
    );
    assert.equal(abbrevParsed.situatie, 'Stageplanning in Microsoft Outlook');
    assert.ok(abbrevParsed.doel.includes('(bijv. Vergaderzaal A)'));
    assert.equal(abbrevParsed.leerdoel, 'Leerdoel 2 voor opdracht 2', 'Must bind 1-to-1 leerdoelen[idx]');
    assert.equal(abbrevParsed.normBadge.includes('2.3'), false, 'Must NEVER emit forbidden NVT DigComp code');
    assert.ok(abbrevParsed.normBadge.includes('MO-400') && abbrevParsed.normBadge.includes('MBO Raad 2.2 (Niveau B)'));

    // Multi-sentence with file extension ".docx" splits cleanly at sentence end
    const docParsed = GameCore.parseWerkopdracht(
      {
        id: 'm1',
        briefing: 'In Mijn bestanden staat het bestand "doc1_oud.docx". Hernoem dit bestand naar "Werkbon_2026.docx".',
      },
      meta
    );
    assert.equal(docParsed.situatie, 'In Mijn bestanden staat het bestand "doc1_oud.docx".');
    assert.equal(docParsed.doel, 'Hernoem dit bestand naar "Werkbon_2026.docx".');

    // Colon lead splits cleanly while Excel range B2:B5 does NOT trigger colon split
    const colonParsed = GameCore.parseWerkopdracht(
      {
        id: 'm1',
        briefing: 'Maak je voorstelbrief voor Kringloopcentrum De Brug goed leesbaar: zet regel 1 op stijl "Titel".',
      },
      meta
    );
    assert.equal(colonParsed.situatie, 'Maak je voorstelbrief voor Kringloopcentrum De Brug goed leesbaar.');
    assert.equal(colonParsed.doel, 'Zet regel 1 op stijl "Titel".');

    const excelParsed = GameCore.parseWerkopdracht(
      {
        id: 'm3',
        briefing: 'Bereken in cel B6 de totale omzet met =SOM(B2:B5) en formatteer als valuta.',
      },
      meta
    );
    assert.equal(excelParsed.doel, 'Bereken in cel B6 de totale omzet met =SOM(B2:B5) en formatteer als valuta.');
    assert.equal(excelParsed.leerdoel, 'Leerdoel 3');
  });

  it('builds Praktijktransfer takeaway with resultText, 1-to-1 leerdoel, and M365 practiceTip', () => {
    const meta = {
      leerdoelen: ['Doel A', 'Doel B'],
      spiekbriefje: [
        { titel: 'Tip 1', tekst: 'Druk op F2 om snel te hernoemen.' },
        { titel: 'Tip 2', tekst: 'Gebruik Ctrl+S om direct op te slaan.' },
      ],
      missions: [{ id: 'm1' }, { id: 'm2' }],
    };
    const m2 = {
      id: 'm2',
      summary: 'Bestand succesvol verplaatst naar Stage!',
      raw: { id: 'm2', config: {} },
    };
    const takeaway = GameCore.buildMissionTakeaway(m2, meta, 1);
    assert.equal(takeaway.resultText, 'Bestand succesvol verplaatst naar Stage!');
    assert.equal(takeaway.leerdoel, 'Doel B');
    assert.equal(takeaway.practiceTip, 'Tip 2: Gebruik Ctrl+S om direct op te slaan.');

    const explicitTip = GameCore.buildMissionTakeaway(
      { id: 'm1', raw: { config: { completionSummary: 'Klaar!', practiceTip: 'Eigen praktijktip.' } } },
      meta,
      0
    );
    assert.equal(explicitTip.resultText, 'Klaar!');
    assert.equal(explicitTip.practiceTip, 'Eigen praktijktip.');
  });

  it('enforces usedGuidedHelp certificate integrity and builds diagnostic debrief scorecard', () => {
    const examLesson = {
      id: 'n3-excel-w5',
      isExam: true,
      missions: [
        { id: 'm1', title: 'Opdracht 1: Formules', engine: 'excel', checklist: [{ id: 'c1', label: 'SOM' }] },
        { id: 'm2', title: 'Opdracht 2: Grafiek', engine: 'excel', checklist: [{ id: 'c2', label: 'Grafiek' }] },
      ],
    };
    const st = GameCore.createShellState(examLesson);
    assert.equal(st.practiceMode, 'independent');
    assert.equal(st.usedGuidedHelp, false);
    assert.equal(GameCore.getCertificateModeInfo(st).isPureIndependent, true);
    assert.equal(GameCore.getCertificateModeInfo(st).label, 'Zelfstandig behaald (0 hints)');

    // Toggling to guided and back to independent MUST prevent awarding pure independent badge
    st.practiceMode = 'guided';
    st.usedGuidedHelp = true;
    st.practiceMode = 'independent';
    const afterToggle = GameCore.getCertificateModeInfo(st);
    assert.equal(afterToggle.isPureIndependent, false);
    assert.equal(afterToggle.label, 'Afgerond met tussentijdse oefenhulp');

    // Full lesson reset clears usedGuidedHelp when restarting in independent mode
    GameCore.applyLessonReset(st);
    assert.equal(st.usedGuidedHelp, false);
    assert.equal(GameCore.getCertificateModeInfo(st).isPureIndependent, true);

    // Diagnostic debrief scorecard reflects per-mission error counts & improve flag
    GameCore.applyMissionCompletion(st, 'm1', 'Klaar');
    GameCore.applyMissionError(st, 'm2', 'Verkeerd bereik');
    GameCore.applyMissionError(st, 'm2', 'Verkeerd bereik');
    GameCore.applyMissionCompletion(st, 'm2', 'Klaar');
    const card = GameCore.buildDebriefScorecard(st, 125);
    assert.equal(card.elapsedFormatted, '02:05');
    assert.equal(card.rows.length, 2);
    assert.equal(card.rows[0].statusLabel, 'Foutloos');
    assert.equal(card.rows[0].canImprove, false);
    assert.equal(card.rows[1].statusLabel, '2 fouten');
    assert.equal(card.rows[1].canImprove, true);
  });

  it('collects prioritized portal attentionPoints and supports multi-token portal search', () => {
    const store = createStorage(null);
    assert.deepEqual(PortalApp.collectPortalAttentionPoints(store, CURRICULUM, 3), []);

    store.saveLessonResult('n2-word-w1', {
      score: 90,
      passed: true,
      errors: 1,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: '2026-12-16T10:00:00.000Z',
      attentionPoints: ['Gebruik Kop 1 in plaats van losse vetgedrukte tekst.'],
    });
    store.saveLessonResult('n3-excel-w2', {
      score: 65,
      passed: false,
      errors: 4,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: '2026-12-15T10:00:00.000Z',
      attentionPoints: [
        'Zet $-tekens vast bij absolute verwijzingen.',
        'Controleer het bereik in VERT.ZOEKEN.',
      ],
    });

    const pts = PortalApp.collectPortalAttentionPoints(store, CURRICULUM, 3);
    assert.equal(pts.length, 3);
    // Failed (<80%) lessons are prioritized first
    assert.equal(pts[0].lessonId, 'n3-excel-w2');
    assert.equal(pts[0].point, 'Zet $-tekens vast bij absolute verwijzingen.');
    assert.equal(pts[2].lessonId, 'n2-word-w1');

    const excelLesson = CURRICULUM.getLesson('n3-excel-w3');
    assert.equal(PortalApp.matchesPortalSearch(excelLesson, ''), true);
    assert.equal(PortalApp.matchesPortalSearch(excelLesson, 'excel niveau 3'), true);
    assert.equal(PortalApp.matchesPortalSearch(excelLesson, 'onbestaandzoekwoordxyz'), false);
  });

  it('verifies Round 7 shell, portal, docent, and embed structural & brand-copy contracts', () => {
    const coreSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');
    const uiCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');

    // P0 #1: ec1d50e unconditional wrap override removed
    assert.equal(
      /\.shell-topbar__badges\s*\{\s*flex-wrap:\s*wrap;\s*overflow:\s*visible;\s*\}/.test(uiCss),
      false,
      'Unconditional .shell-topbar__badges wrap override must be removed'
    );
    assert.ok(uiCss.includes('.shell-mobile-jump'));

    // P0 #2-#4 & P1 #5-#6: shell features present
    assert.ok(coreSrc.includes('data-action="next-hint-tier"'));
    assert.ok(coreSrc.includes('data-role="mission-takeaway"'));
    assert.ok(coreSrc.includes('Terugkerend aandachtspunt'));
    assert.ok(coreSrc.includes('spiek-emergency-hint'));
    assert.ok(coreSrc.includes('data-action="debrief-retry-mission"'));
    assert.ok(coreSrc.includes('shellDestroyed || sessionCompleted'));

    // P1 #7, P2 #9, P2 #10: HTML contracts & aligned ROCvA | Flevoland fallback brand text
    assert.ok(indexHtml.includes('id="portal-search-input"'));
    assert.ok(indexHtml.includes('data-panel="attention-points"'));
    assert.ok(docentHtml.includes('data-action="toggle-exam-only"'));
    assert.ok(docentHtml.includes('data-filter-by-mos="MO-110"'));
    assert.ok(embedHtml.includes('data-role="embed-exam-note"'));

    for (const [name, html] of [['index.html', indexHtml], ['docent.html', docentHtml], ['embed.html', embedHtml]]) {
      assert.ok(
        html.includes('data-rocva-logo="light">ROC van Amsterdam | Flevoland · MBO College Westpoort</span>'),
        `${name} must have aligned ROC van Amsterdam | Flevoland header fallback brand text`
      );
    }
  });

  it('verifies open-source LICENSE and independence, non-MOS, attribution & privacy disclaimers', () => {
    const licenseText = fs.readFileSync(path.join(ROOT_DIR, 'LICENSE'), 'utf8');
    const readmeText = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8');
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');
    const lesHtml = fs.readFileSync(path.join(ROOT_DIR, 'les.html'), 'utf8');
    const coreSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');

    // Dual LICENSE (MIT + CC BY 4.0) with explicit trademark & ROCvA branding exclusions
    assert.ok(licenseText.includes('MIT License'), 'LICENSE must include MIT License for code');
    assert.ok(licenseText.includes('Permission is hereby granted, free of charge'), 'LICENSE must contain verbatim MIT text');
    assert.ok(licenseText.includes('CC BY 4.0'), 'LICENSE must include CC BY 4.0 for educational content');
    assert.ok(licenseText.includes('Microsoft Corporation'), 'LICENSE must exclude Microsoft trademarks');
    assert.ok(licenseText.includes('ROC van Amsterdam | Flevoland'), 'LICENSE must exclude ROCvA branding from open reuse');

    // README disclaimers & attribution
    assert.ok(readmeText.includes('niet** verbonden aan'), 'README must include Microsoft independence disclaimer');
    assert.ok(readmeText.includes('geen** officieel *Microsoft Office Specialist (MOS)*-certificaat'), 'README must clarify practice certificates are not official MOS certificates');
    assert.ok(readmeText.includes('Joint Research Centre (JRC)'), 'README must attribute DigComp 3.0 to JRC');
    assert.ok(readmeText.includes('localStorage'), 'README must explain localStorage privacy model');

    // HTML footers & non-MOS passport / certificate wording
    for (const [name, html] of [['index.html', indexHtml], ['docent.html', docentHtml], ['embed.html', embedHtml], ['les.html', lesHtml]]) {
      assert.ok(html.includes('Microsoft Corporation'), `${name} footer must include Microsoft independence disclaimer`);
      assert.ok(html.includes('localStorage'), `${name} footer must include localStorage privacy note`);
      assert.ok(html.includes('MIT') && html.includes('CC BY 4.0'), `${name} footer must state MIT & CC BY 4.0 license`);
    }
    assert.equal(indexHtml.includes('officieel certificaat'), false, 'index.html must not call practice certificate an official certificate');
    assert.equal(indexHtml.includes('Officieel voortgangsoverzicht'), false, 'index.html passport must not be titled Officieel voortgangsoverzicht');
    assert.ok(indexHtml.includes('geen officieel Microsoft Office Specialist (MOS)-certificaat'), 'index.html passport footer must include non-MOS clarification');
    assert.ok(docentHtml.includes('Europese Commissie / JRC'), 'docent.html must include full JRC DigComp 3.0 attribution');
    assert.ok(coreSrc.includes('Oefencertificaat Praktijkproef'), 'game-core.js must label exam certificate as Oefencertificaat Praktijkproef');
    assert.ok(coreSrc.includes('geen officieel Microsoft Office Specialist (MOS)-certificaat'), 'game-core.js certificate footer must include non-MOS disclaimer');
  });
});



// =============================================================================
// 9. Round 8 (F37): Print/PDF, WCAG AA, Progress Continuity, Backup & A11y
// =============================================================================
describe('Round 8 (F37): Progress Continuity, Leerdoel Override, Offline Backup & Print/WCAG Contracts', () => {
  it('S-04: counts 1 attempt per full 3-mission pass, preserves passed results on partial replays, and excludes partial progress from retries & avgScore', () => {
    const store = createStorage(null);
    const lessonDef = {
      id: 'n2-word-w1',
      missions: [
        { id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Stap 1' }] },
        { id: 'm2', engine: 'word', checklist: [{ id: 'c2', label: 'Stap 2' }] },
        { id: 'm3', engine: 'word', checklist: [{ id: 'c3', label: 'Stap 3' }] },
      ],
    };

    // First-try pass across 3 missions must record attempts === 1 (not 3)
    const session1 = GameCore.createLessonSession(lessonDef, { storage: store });
    for (const [mid, cid] of [['m1', 'c1'], ['m2', 'c2'], ['m3', 'c3']]) {
      const api = session1.createMissionApi(mid);
      api.updateChecklist({ [cid]: true });
      api.completeMission({ summary: 'Klaar ' + mid });
    }
    const afterFirstPass = store.getLessonResult('n2-word-w1');
    assert.equal(afterFirstPass.passed, true);
    assert.equal(afterFirstPass.score, 100);
    assert.equal(afterFirstPass.attempts, 1, 'First-try 3-mission pass must count as 1 attempt');

    // Re-opening and completing only 1/3 missions must NOT overwrite the stored passing result
    const replaySession = GameCore.createLessonSession(lessonDef, { storage: store });
    const replayApi1 = replaySession.createMissionApi('m1');
    replayApi1.updateChecklist({ c1: true });
    replayApi1.completeMission({ summary: 'Deel 1 opnieuw' });
    const afterPartialReplay = store.getLessonResult('n2-word-w1');
    assert.equal(afterPartialReplay.passed, true);
    assert.equal(afterPartialReplay.score, 100);
    assert.equal(afterPartialReplay.completedMissions, 3);
    assert.equal(afterPartialReplay.attempts, 1);

    // Completing all 3 missions in the new run increments attempts from 1 to 2
    for (const [mid, cid] of [['m2', 'c2'], ['m3', 'c3']]) {
      const api = replaySession.createMissionApi(mid);
      api.updateChecklist({ [cid]: true });
      api.completeMission({ summary: 'Klaar ' + mid });
    }
    const afterSecondFullPass = store.getLessonResult('n2-word-w1');
    assert.equal(afterSecondFullPass.attempts, 2);

    // Explicit resetLesson inside same session allows the next attempt to count
    replaySession.resetLesson();
    for (const [mid, cid] of [['m1', 'c1'], ['m2', 'c2'], ['m3', 'c3']]) {
      const api = replaySession.createMissionApi(mid);
      api.updateChecklist({ [cid]: true });
      api.completeMission({ summary: 'Klaar ' + mid });
    }
    assert.equal(store.getLessonResult('n2-word-w1').attempts, 3);

    // Partial 1/3 lesson on week 2 must NOT dilute module avgScore and must NOT appear in retryLessons
    store.saveLessonResult('n2-word-w2', {
      score: 33,
      passed: false,
      errors: 0,
      completedMissions: 1,
      totalMissions: 3,
      countAttempt: false,
      timestamp: '2026-12-20T10:00:00.000Z',
    });
    const partialRes = store.getLessonResult('n2-word-w2');
    assert.equal(partialRes.attempts, 1);
    assert.equal(PortalApp.isIncompletePartialResult(partialRes), true);
    assert.equal(PortalApp.isIncompletePartialResult(afterFirstPass), false);

    // Calling saveLessonResult with countAttempt: false preserves existing attempt count
    const partialRes2 = store.saveLessonResult('n2-word-w2', {
      score: 67,
      passed: false,
      errors: 0,
      completedMissions: 2,
      totalMissions: 3,
      countAttempt: false,
    });
    assert.equal(partialRes2.attempts, 1);

    const modStats = store.getModuleStats(2, 'word');
    assert.equal(modStats.completed, 1);
    assert.equal(modStats.avgScore, 100, 'Incomplete 1/3 or 2/3 lesson must not dilute completed module avgScore');

    const rec = PortalApp.getNextRecommendedLesson(store, CURRICULUM);
    assert.ok(rec);
    assert.equal(rec.retryLessons.length, 0, 'Incomplete partial lesson must not be flagged as <80% retry');
  });

  it('S-05: resolveMissionLeerdoel prefers explicit mission.leerdoel or mission.raw.leerdoel across Werkopdracht, Hints & Takeaway', () => {
    const meta = {
      level: 3,
      onderdeel: 'excel',
      subtitle: 'Formules in Excel',
      leerdoelen: ['Fallback doel 1', 'Fallback doel 2', 'Fallback doel 3'],
      missions: [{ id: 'm1' }, { id: 'm2' }, { id: 'm3' }],
    };

    const mExplicit = {
      id: 'm2',
      index: 1,
      leerdoel: 'Expliciet opdrachtspecifiek leerdoel voor X.ZOEKEN.',
      briefing: 'Gebruik X.ZOEKEN in cel D2.',
      hint: 'Typ =X.ZOEKEN(A2;F2:F6;G2:G6).',
      checklist: [{ id: 'c1', label: 'Formule ingevoerd' }],
    };

    assert.equal(
      GameCore.resolveMissionLeerdoel(mExplicit, meta, 1),
      'Expliciet opdrachtspecifiek leerdoel voor X.ZOEKEN.'
    );
    assert.equal(
      GameCore.parseWerkopdracht(mExplicit, meta, 1).leerdoel,
      'Expliciet opdrachtspecifiek leerdoel voor X.ZOEKEN.'
    );
    assert.ok(
      GameCore.buildProgressiveHints(mExplicit, meta, 1).tiers[0].text.includes(
        'Expliciet opdrachtspecifiek leerdoel voor X.ZOEKEN.'
      )
    );
    assert.equal(
      GameCore.buildMissionTakeaway(mExplicit, meta, 1).leerdoel,
      'Expliciet opdrachtspecifiek leerdoel voor X.ZOEKEN.'
    );

    const mRawExplicit = {
      id: 'm3',
      index: 2,
      raw: { id: 'm3', leerdoel: 'Leerdoel uit raw-object.' },
    };
    assert.equal(GameCore.resolveMissionLeerdoel(mRawExplicit, meta, 2), 'Leerdoel uit raw-object.');

    const mFallback = { id: 'm1', index: 0, leerdoel: '   ' };
    assert.equal(GameCore.resolveMissionLeerdoel(mFallback, meta, 0), 'Fallback doel 1');
  });

  it('S-09: SafeStorage.exportBackup and importBackup round-trip studentName, results, and BPV reflections safely against invalid input and prototype pollution', () => {
    const store = createStorage(null);
    store.setStudentName('Samira El Amrani');
    store.saveLessonResult('n1-basis-w1', {
      score: 95,
      passed: true,
      errors: 1,
      completedMissions: 3,
      totalMissions: 3,
      independentMode: true,
      hintsUsed: 0,
      attentionPoints: ['Gebruik F2 om bestanden te hernoemen.'],
    });
    store.set('bpv_reflection_n1-basis-w1', {
      items: { '0': { status: 'mastered', note: 'Direct toegepast op mijn stageplek' } },
      updatedAt: '2026-12-20T09:00:00.000Z',
    });

    const exported = store.exportBackup();
    assert.equal(exported.version, 1);
    assert.equal(exported.studentName, 'Samira El Amrani');
    assert.equal(exported.results['n1-basis-w1'].score, 95);
    assert.equal(exported.reflections['n1-basis-w1'].items['0'].status, 'mastered');

    const jsonStr = JSON.stringify(exported);
    store.resetAll();
    assert.equal(store.getStudentName(), '');
    assert.equal(store.getLessonResult('n1-basis-w1'), null);
    assert.equal(store.get('bpv_reflection_n1-basis-w1', null), null);

    const restored = store.importBackup(jsonStr);
    assert.equal(restored.ok, true);
    assert.equal(restored.importedLessons, 1);
    assert.equal(restored.importedReflections, 1);
    assert.equal(store.getStudentName(), 'Samira El Amrani');
    assert.equal(store.getLessonResult('n1-basis-w1').score, 95);
    assert.equal(store.getLessonResult('n1-basis-w1').passed, true);
    assert.equal(store.get('bpv_reflection_n1-basis-w1', null).items['0'].note, 'Direct toegepast op mijn stageplek');

    // Existing passed lesson must not be downgraded by a failed backup entry
    const downgradeAttempt = store.importBackup({
      version: 1,
      studentName: '',
      results: {
        'n1-basis-w1': { score: 40, passed: false, errors: 12, completedMissions: 3, totalMissions: 3 },
        'n2-excel-w1': { score: 999, passed: true, errors: -5, completedMissions: 3, totalMissions: 3 },
      },
      reflections: {},
    });
    assert.equal(downgradeAttempt.ok, true);
    assert.equal(store.getLessonResult('n1-basis-w1').passed, true);
    assert.equal(store.getLessonResult('n1-basis-w1').score, 95);
    assert.equal(store.getLessonResult('n2-excel-w1').score, 100, 'Out-of-range score must clamp to 100');
    assert.equal(store.getLessonResult('n2-excel-w1').errors, 0, 'Negative errors must clamp to 0');

    // Reject invalid JSON, wrong version, missing results, and block prototype pollution
    assert.equal(store.importBackup('{not-valid-json').ok, false);
    assert.equal(store.importBackup({ version: 2, results: {} }).ok, false);
    assert.equal(store.importBackup({ version: 1, results: [] }).ok, false);
    assert.equal(store.importBackup({ version: 1, results: {}, reflections: 'bad' }).ok, false);

    const pollutedPayload =
      '{"version":1,"results":{"__proto__":{"polluted":true},"constructor":{"polluted":true},"n2-word-w1":{"score":85,"passed":true,"completedMissions":3,"totalMissions":3}},"reflections":{"__proto__":{"items":{"0":{"status":"mastered","note":"x"}}}}}';
    const pollRes = store.importBackup(pollutedPayload);
    assert.equal(pollRes.ok, true);
    assert.equal(pollRes.importedLessons, 1);
    assert.equal(pollRes.importedReflections, 0);
    assert.equal(({}).polluted, undefined);
  });

  it('S-01..S-03, S-06..S-08, S-10..S-12: verifies WCAG AA red fills, print styles, keyboard/search contracts, BPV docent rendering, and aligned meta tags', () => {
    const portalCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'portal.css'), 'utf8');
    const gameCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const portalJs = fs.readFileSync(path.join(ROOT_DIR, 'js', 'portal.js'), 'utf8');
    const coreJs = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');
    const lesHtml = fs.readFileSync(path.join(ROOT_DIR, 'les.html'), 'utf8');

    // S-01 / S-02 / S-08 print CSS contracts
    assert.ok(portalCss.includes('button.matrix-filter-btn'), 'docent.html print must restore Dekking text');
    assert.ok(portalCss.includes('grid-template-columns: 1.2fr 0.72fr 1.58fr !important'), 'passport print must stay single-row meta');
    assert.ok(gameCss.includes('.print-locked-notice'), 'les.html must style print-only locked notice');
    assert.ok(gameCss.includes('[data-panel="lesplan"]:not([hidden])'), 'open Lesplan must be printable');

    // S-03 WCAG AA: zero white-on-bright-red (--roc-red) rules on primary controls/badges
    assert.equal(/\.btn--primary\s*\{\s*background-color:\s*var\(--roc-red\);/.test(portalCss), false);
    assert.equal(/\.shell-btn--primary\s*\{\s*background-color:\s*var\(--roc-red\);/.test(gameCss), false);
    assert.equal(/#app\[data-practice-mode="independent"\]\s+\.practice-mode-bar__pill\s*\{\s*color:\s*var\(--roc-red\);/.test(gameCss), false);

    // S-06, S-07, S-09, S-10 DOM/JS contracts
    assert.ok(portalJs.includes('data-jump-level='), 'portal.js must render clickable cross-level search jump buttons');
    assert.ok(portalJs.includes('data-action="reset-portal-filters"'), 'portal.js must render filter reset action');
    assert.ok(portalJs.includes('data-role="docent-bpv-reflectie"'), 'portal.js must render BPV-reflectievragen on docent.html when present');
    assert.ok(coreJs.includes('data-action="close-lesplan"'), 'game-core.js must provide a Lesplan close button');
    assert.ok(coreJs.includes('data-win11-action="maximize" aria-pressed="false"'), 'Win11 maximize button must declare aria-pressed');
    assert.ok(coreJs.includes('data-action="toggle-fullscreen" aria-pressed="false" aria-label="Volledig scherm" title="Volledig scherm"'), 'fullscreen button must expose title tooltip');

    // S-08, S-09, S-12 HTML contracts
    assert.ok(indexHtml.includes('data-action="export-backup"') && indexHtml.includes('data-action="import-backup-trigger"'));
    assert.ok(embedHtml.includes('class="page-hero__logo-print"'), 'embed.html must render ROCvA print logo');
    for (const [name, html] of [['index.html', indexHtml], ['docent.html', docentHtml], ['embed.html', embedHtml], ['les.html', lesHtml]]) {
      assert.ok(
        html.includes('ROC van Amsterdam | Flevoland · MBO College Westpoort'),
        `${name} meta/brand copy must include ROC van Amsterdam | Flevoland · MBO College Westpoort`
      );
    }
  });
});

// =============================================================================
// 10. Round 8 (F42): Curriculum Index Parity & Standalone HTML Meta Sync
// =============================================================================
describe('Round 8 (F42): Curriculum Index Parity (leerdoelen + bpvReflectie) & Standalone HTML Meta Sync', () => {
  it('mirrors all 375 globally unique leerdoelen and all 125 bpvReflectie arrays 100% from js/data/*.js into js/curriculum-index.js without external URLs or forbidden NVT codes', () => {
    const dataDir = path.join(ROOT_DIR, 'js', 'data');
    const dataFiles = fs
      .readdirSync(dataDir)
      .filter((f) => f.endsWith('.js'))
      .sort();
    assert.equal(dataFiles.length, 25, 'Expected exactly 25 js/data/*.js lesson packs');

    const registered = Object.create(null);
    for (const file of dataFiles) {
      const lessons = require(path.join(dataDir, file));
      assert.ok(Array.isArray(lessons) && lessons.length === 5, `${file} must export 5 weekly lessons`);
      for (const lesson of lessons) {
        registered[lesson.id] = lesson;
      }
    }

    assert.equal(Object.keys(registered).length, 125, 'Expected 125 registered lessons across all 25 data packs');
    assert.equal(CURRICULUM.LESSONS.length, 125, 'Expected 125 lessons in CURRICULUM');

    const uniqueLeerdoelen = new Set();
    const urlPattern = /https?:\/\//i;
    const nvtPattern = /\b(?:2\.3|2\.5|3\.4|4\.3)\b/;

    for (const meta of CURRICULUM.LESSONS) {
      const dataLesson = registered[meta.id];
      assert.ok(dataLesson, `Authoritative data pack missing lesson ${meta.id}`);

      // Exact 3-item leerdoelen parity
      assert.ok(Array.isArray(meta.leerdoelen), `${meta.id} meta.leerdoelen must be an array`);
      assert.equal(meta.leerdoelen.length, 3, `${meta.id} meta.leerdoelen must contain 3 items`);
      assert.deepEqual(
        meta.leerdoelen,
        dataLesson.leerdoelen,
        `${meta.id} CURRICULUM leerdoelen must match js/data/*.js 100%`
      );
      for (const ld of meta.leerdoelen) {
        assert.equal(typeof ld, 'string');
        assert.ok(ld.trim().length > 0, `${meta.id} leerdoel must be non-empty`);
        assert.equal(urlPattern.test(ld), false, `${meta.id} leerdoel must not contain external URL`);
        assert.equal(nvtPattern.test(ld), false, `${meta.id} leerdoel must not reference forbidden NVT DigComp code`);
        uniqueLeerdoelen.add(ld);
      }

      // Exact >=2-item bpvReflectie parity
      assert.ok(Array.isArray(meta.bpvReflectie), `${meta.id} meta.bpvReflectie must be an array`);
      assert.ok(meta.bpvReflectie.length >= 2, `${meta.id} meta.bpvReflectie must contain >= 2 reflection questions`);
      assert.deepEqual(
        meta.bpvReflectie,
        dataLesson.bpvReflectie,
        `${meta.id} CURRICULUM bpvReflectie must match js/data/*.js 100%`
      );
      for (const q of meta.bpvReflectie) {
        assert.equal(typeof q, 'string');
        assert.ok(q.trim().length > 0, `${meta.id} bpvReflectie question must be non-empty`);
        assert.equal(urlPattern.test(q), false, `${meta.id} bpvReflectie must not contain external URL`);
        assert.equal(nvtPattern.test(q), false, `${meta.id} bpvReflectie must not reference forbidden NVT DigComp code`);
      }
    }

    assert.equal(uniqueLeerdoelen.size, 375, 'All 375 mirrored leerdoelen must be globally unique');

    // Verify js/curriculum-index.js source itself remains 100% free of http(s) URLs
    const indexSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'curriculum-index.js'), 'utf8');
    assert.equal(urlPattern.test(indexSrc), false, 'js/curriculum-index.js must not contain http(s) URLs');
  });

  it('aligns <meta name="description"> across all 125 locked standalone lessen/**/*.html files without altering locked chrome', () => {
    function walkHtml(dirAbs) {
      const out = [];
      for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
        const full = path.join(dirAbs, entry.name);
        if (entry.isDirectory()) {
          out.push(...walkHtml(full));
        } else if (entry.isFile() && entry.name.endsWith('.html')) {
          out.push(full);
        }
      }
      return out.sort();
    }

    const lessenFiles = walkHtml(path.join(ROOT_DIR, 'lessen'));
    assert.equal(lessenFiles.length, 125, 'Expected exactly 125 standalone HTML files under lessen/');

    const metaDescRe = /<meta\s+name="description"\s+content="([^"]*)">/;
    for (const fileAbs of lessenFiles) {
      const rel = path.relative(ROOT_DIR, fileAbs);
      const html = fs.readFileSync(fileAbs, 'utf8');
      const match = metaDescRe.exec(html);
      assert.ok(match, `${rel} must contain a <meta name="description"> tag`);
      assert.ok(
        match[1].includes('ROC van Amsterdam | Flevoland · MBO College Westpoort'),
        `${rel} <meta name="description"> must include "ROC van Amsterdam | Flevoland · MBO College Westpoort"`
      );
      assert.equal(
        match[1].includes('ROC van Amsterdam · MBO College Westpoort'),
        false,
        `${rel} <meta name="description"> must not retain legacy "ROC van Amsterdam · MBO College Westpoort"`
      );
      assert.ok(html.includes('data-locked="true"'), `${rel} must remain locked (data-locked="true")`);
      assert.ok(html.includes('id="app"'), `${rel} must preserve #app mount container`);
      assert.equal(/<(?:header|nav|footer)\b/i.test(html), false, `${rel} must not add chrome outside #app`);
    }
  });
});

describe('Round 8 Iter 2: SafeStorage.importBackup passed-rule consistency', () => {
  it('blocks forged passed:true entries with low score or incomplete missions and preserves local-passed downgrade shield', () => {
    const store = createStorage(null);
    const res = store.importBackup({
      version: 1,
      results: {
        'n2-excel-w4': { score: -50, passed: true, completedMissions: 0, totalMissions: 3 },
        'n2-excel-w3': { score: 79, passed: true, completedMissions: 3, totalMissions: 3 },
        'n2-excel-w2': { score: 100, passed: true, completedMissions: 1, totalMissions: 3 },
        'n2-word-w1': { score: 90, passed: false, completedMissions: 3, totalMissions: 3 },
      },
      reflections: {},
    });
    assert.equal(res.ok, true);
    assert.equal(res.importedLessons, 4);

    assert.equal(store.getLessonResult('n2-excel-w4').score, 0);
    assert.equal(store.getLessonResult('n2-excel-w4').passed, false);
    assert.equal(store.getLessonResult('n2-excel-w3').score, 79);
    assert.equal(store.getLessonResult('n2-excel-w3').passed, false);
    assert.equal(store.getLessonResult('n2-excel-w2').score, 100);
    assert.equal(store.getLessonResult('n2-excel-w2').passed, false);
    assert.equal(store.getLessonResult('n2-word-w1').passed, false);

    assert.deepEqual(store.getModuleStats(2, 'excel'), {
      completed: 1,
      passed: 0,
      total: 5,
      avgScore: 79,
      certificateReady: false,
    });

    const soloStore = createStorage(null);
    soloStore.importBackup({
      version: 1,
      results: {
        'n2-excel-w4': { score: -50, passed: true, completedMissions: 0, totalMissions: 3 },
      },
      reflections: {},
    });
    assert.deepEqual(soloStore.getModuleStats(2, 'excel'), {
      completed: 0,
      passed: 0,
      total: 5,
      avgScore: 0,
      certificateReady: false,
    });

    const shieldStore = createStorage(null);
    shieldStore.saveLessonResult('n2-excel-w1', {
      score: 100,
      passed: true,
      errors: 0,
      completedMissions: 3,
      totalMissions: 3,
    });
    shieldStore.importBackup({
      version: 1,
      results: {
        'n2-excel-w1': { score: 0, passed: true, completedMissions: 0, totalMissions: 3 },
      },
      reflections: {},
    });
    assert.equal(shieldStore.getLessonResult('n2-excel-w1').score, 100);
    assert.equal(shieldStore.getLessonResult('n2-excel-w1').passed, true);
    assert.equal(shieldStore.getLessonResult('n2-excel-w1').completedMissions, 3);
  });
});

// =============================================================================
// 11. Round 9 (F43-F47): SafeStorage Prefs/Drafts, Offline QR SVG, Shell & Portal
// =============================================================================
const StorageModR9 = require(path.join(ROOT_DIR, 'js', 'storage.js'));
const QrSvgR9 = require(path.join(ROOT_DIR, 'js', 'qr-svg.js'));

describe('Round 9 (F43): SafeStorage Reading Prefs & Mid-Lesson Drafts (js/storage.js)', () => {
  it('normalizes reading prefs safely and applies/removes data-reading-* attributes strictly when true', () => {
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(null), { largeText: false, dyslexia: false });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(undefined), { largeText: false, dyslexia: false });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs('true'), { largeText: false, dyslexia: false });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(123), { largeText: false, dyslexia: false });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(true), { largeText: false, dyslexia: false });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(['largeText']), { largeText: false, dyslexia: false });
    assert.deepEqual(
      StorageModR9.normalizeReadingPrefs({ largeText: true, dyslexia: false, extra: 'ignored' }),
      { largeText: true, dyslexia: false }
    );
    assert.deepEqual(
      StorageModR9.normalizeReadingPrefs({ largeText: 1, dyslexia: 'yes' }),
      { largeText: true, dyslexia: true }
    );

    // Prototype-inherited keys and prototype-pollution payloads must be ignored
    const inherited = Object.create({ largeText: true, dyslexia: true });
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(inherited), { largeText: false, dyslexia: false });
    const parsedProto = JSON.parse('{"__proto__":{"largeText":true},"constructor":{"dyslexia":true}}');
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(parsedProto), { largeText: false, dyslexia: false });
    assert.equal(({}).largeText, undefined);
    assert.equal(({}).dyslexia, undefined);

    // Hostile getter must not throw and degrades cleanly to false for that field
    const hostile = {
      get largeText() {
        throw new Error('hostile getter');
      },
      dyslexia: true,
    };
    assert.deepEqual(StorageModR9.normalizeReadingPrefs(hostile), { largeText: false, dyslexia: true });

    // applyReadingPrefsToDocument sets attributes strictly when true and removes when false
    const attrs = new Map();
    const fakeDoc = {
      documentElement: {
        setAttribute(name, val) {
          attrs.set(name, String(val));
        },
        removeAttribute(name) {
          attrs.delete(name);
        },
      },
    };

    const applied1 = StorageModR9.applyReadingPrefsToDocument({ largeText: true, dyslexia: false }, fakeDoc);
    assert.deepEqual(applied1, { largeText: true, dyslexia: false });
    assert.equal(attrs.get('data-reading-large'), 'true');
    assert.equal(attrs.has('data-reading-dyslexia'), false);

    const applied2 = StorageModR9.applyReadingPrefsToDocument({ largeText: false, dyslexia: true }, fakeDoc);
    assert.deepEqual(applied2, { largeText: false, dyslexia: true });
    assert.equal(attrs.has('data-reading-large'), false);
    assert.equal(attrs.get('data-reading-dyslexia'), 'true');

    const applied3 = StorageModR9.applyReadingPrefsToDocument({ largeText: true, dyslexia: true }, fakeDoc);
    assert.deepEqual(applied3, { largeText: true, dyslexia: true });
    assert.equal(attrs.get('data-reading-large'), 'true');
    assert.equal(attrs.get('data-reading-dyslexia'), 'true');

    const applied4 = StorageModR9.applyReadingPrefsToDocument(null, fakeDoc);
    assert.deepEqual(applied4, { largeText: false, dyslexia: false });
    assert.equal(attrs.has('data-reading-large'), false);
    assert.equal(attrs.has('data-reading-dyslexia'), false);

    // Null document does not throw and returns sanitized prefs
    assert.deepEqual(
      StorageModR9.applyReadingPrefsToDocument({ largeText: true, dyslexia: false }, null),
      { largeText: true, dyslexia: false }
    );
  });

  it('merges partial reading prefs, avoids passive writes on init, cleans prefs/tour/drafts on resetAll, and survives SecurityError sandbox', () => {
    const backend = createMockBackend([['canvas_lms_session', 'preserve-me']]);
    const st = createStorage(backend);

    // Zero passive writes during initialization or read
    assert.equal(backend._raw.size, 1);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'reading_prefs'), false);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'tour_seen'), false);
    assert.deepEqual(st.getReadingPrefs(), { largeText: false, dyslexia: false });
    assert.equal(backend._raw.size, 1);

    // Partial merges preserve unspecified preference
    assert.deepEqual(st.setReadingPrefs({ largeText: true }), { largeText: true, dyslexia: false });
    assert.deepEqual(st.setReadingPrefs({ dyslexia: true }), { largeText: true, dyslexia: true });
    assert.deepEqual(st.setReadingPrefs({ largeText: undefined, extra: true }), { largeText: true, dyslexia: true });
    assert.deepEqual(st.setReadingPrefs({ largeText: false }), { largeText: false, dyslexia: true });
    assert.deepEqual(st.getReadingPrefs(), { largeText: false, dyslexia: true });

    // Store tour_seen and a mid-lesson draft, then verify resetAll removes all o365_mbo_v1_* keys only
    assert.equal(st.set('tour_seen', true), true);
    assert.equal(
      st.saveLessonDraft('n2-word-w1', {
        missions: { m1: { completed: true, errors: 1, summary: 'Kop 1 klaar', errorLog: ['Let op stijl'] } },
        elapsedSeconds: 95,
      }),
      true
    );
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'reading_prefs'), true);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'tour_seen'), true);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-word-w1'), true);

    st.resetAll();
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'reading_prefs'), false);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'tour_seen'), false);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-word-w1'), false);
    assert.deepEqual(st.getReadingPrefs(), { largeText: false, dyslexia: false });
    assert.equal(st.get('tour_seen', false), false);
    assert.equal(st.getLessonDraft('n2-word-w1'), null);
    assert.equal(backend.getItem('canvas_lms_session'), 'preserve-me');

    // SecurityError sandbox fallback keeps reading prefs and drafts functional in-memory
    const sandboxBackend = {
      getItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
      setItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
      removeItem() {
        throw new Error('SecurityError: sandboxed iframe');
      },
    };
    const sandboxStore = createStorage(sandboxBackend);
    assert.equal(sandboxStore.isPersistent(), false);
    assert.deepEqual(sandboxStore.setReadingPrefs({ largeText: true, dyslexia: true }), {
      largeText: true,
      dyslexia: true,
    });
    assert.deepEqual(sandboxStore.getReadingPrefs(), { largeText: true, dyslexia: true });
    assert.equal(
      sandboxStore.saveLessonDraft('n1-basis-w1', {
        missions: { m1: { completed: true, errors: 0, summary: 'Klaar', errorLog: [] } },
      }),
      true
    );
    assert.equal(sandboxStore.getLessonDraft('n1-basis-w1').missions.m1.completed, true);
    sandboxStore.resetAll();
    assert.deepEqual(sandboxStore.getReadingPrefs(), { largeText: false, dyslexia: false });
    assert.equal(sandboxStore.getLessonDraft('n1-basis-w1'), null);
  });

  it('sanitizes, persists, expires (30-day TTL), and cleans mid-lesson drafts against invalid IDs, corrupt JSON, zero completed, and prototype pollution', () => {
    const DAY_30_MS = 30 * 24 * 60 * 60 * 1000;
    const baseMs = Date.parse('2026-12-01T12:00:00.000Z');
    const savedAt = new Date(baseMs).toISOString();

    // Reject malformed / invalid draft structures
    assert.equal(StorageModR9.sanitizeLessonDraft(null, baseMs), null);
    assert.equal(StorageModR9.sanitizeLessonDraft({ version: 2, savedAt, missions: { m1: { completed: true } } }, baseMs), null);
    assert.equal(StorageModR9.sanitizeLessonDraft({ version: 1, savedAt: 'not-a-date', missions: { m1: { completed: true } } }, baseMs), null);
    assert.equal(StorageModR9.sanitizeLessonDraft({ version: 1, savedAt, missions: [] }, baseMs), null);
    assert.equal(
      StorageModR9.sanitizeLessonDraft({ version: 1, savedAt, missions: { m1: { completed: false } } }, baseMs),
      null
    );

    // Completed-only filtering, prototype-pollution stripping, and telemetry clamping
    const pollutedRaw = JSON.parse(
      '{"version":1,"savedAt":"' +
      savedAt +
      '","elapsedSeconds":999999,"hintsUsed":9999,"usedGuidedHelp":1,"usedSpiekbriefje":false,"practiceMode":"invalid","missions":{"__proto__":{"completed":true},"constructor":{"completed":true},"prototype":{"completed":true},"m1":{"completed":true,"errors":-7,"summary":"' +
      'S'.repeat(350) +
      '","errorLog":["  Fout 1  ","",123,"' +
      'E'.repeat(280) +
      '"]},"m2":{"completed":false,"errors":2},"m3":{"completed":"true"}}}'
    );
    const clean = StorageModR9.sanitizeLessonDraft(pollutedRaw, baseMs);
    assert.ok(clean);
    assert.deepEqual(Object.keys(clean.missions), ['m1']);
    assert.equal(clean.missions.m1.completed, true);
    assert.equal(clean.missions.m1.errors, 0);
    assert.equal(clean.missions.m1.summary.length, 300);
    assert.deepEqual(clean.missions.m1.errorLog, ['Fout 1', 'E'.repeat(240)]);
    assert.equal(clean.elapsedSeconds, 28800);
    assert.equal(clean.hintsUsed, 500);
    assert.equal(clean.usedGuidedHelp, true);
    assert.equal(clean.usedSpiekbriefje, false);
    assert.equal(clean.practiceMode, null);
    assert.equal(({}).completed, undefined);

    // Exact 30-day TTL boundary (inclusive at 30d, expired at 30d + 1ms)
    assert.ok(StorageModR9.sanitizeLessonDraft(clean, baseMs + DAY_30_MS));
    assert.equal(StorageModR9.sanitizeLessonDraft(clean, baseMs + DAY_30_MS + 1), null);

    // Instance saveLessonDraft / getLessonDraft / clearLessonDraft behavior
    const backend = createMockBackend();
    const st = createStorage(backend);

    // Reject invalid lesson IDs
    for (const badId of ['', '   ', '__proto__', 'constructor', '../n2-word-w1', 'bad id', 123, null]) {
      assert.equal(st.saveLessonDraft(badId, { missions: { m1: { completed: true } } }), false);
      assert.equal(st.getLessonDraft(badId), null);
      assert.equal(st.clearLessonDraft(badId), false);
    }

    // Valid save & read round-trip
    assert.equal(
      st.saveLessonDraft('n2-excel-w2', {
        savedAt,
        missions: {
          m1: { completed: true, errors: 2, summary: 'Formule ok', errorLog: ['Let op $'] },
          m2: { completed: false, errors: 1, summary: 'Nog bezig', errorLog: [] },
        },
        elapsedSeconds: 140,
        hintsUsed: 3,
        practiceMode: 'guided',
      }),
      true
    );
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-excel-w2'), true);
    const loaded = st.getLessonDraft('n2-excel-w2', baseMs + 1000);
    assert.ok(loaded);
    assert.deepEqual(Object.keys(loaded.missions), ['m1']);
    assert.equal(loaded.elapsedSeconds, 140);
    assert.equal(loaded.hintsUsed, 3);
    assert.equal(loaded.practiceMode, 'guided');

    // Saving a 0-completed-mission draft returns false AND clears any prior draft
    assert.equal(
      st.saveLessonDraft('n2-excel-w2', {
        savedAt,
        missions: { m1: { completed: false } },
      }),
      false
    );
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-excel-w2'), false);
    assert.equal(st.getLessonDraft('n2-excel-w2', baseMs + 1000), null);

    // Expired draft is auto-removed on read
    assert.equal(
      st.saveLessonDraft('n2-excel-w3', {
        savedAt,
        missions: { m1: { completed: true, errors: 0, summary: 'Ok', errorLog: [] } },
      }),
      true
    );
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-excel-w3'), true);
    assert.equal(st.getLessonDraft('n2-excel-w3', baseMs + DAY_30_MS + 1), null);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-excel-w3'), false);

    // Corrupt JSON draft is auto-removed on read
    backend.setItem(STORAGE_PREFIX + 'draft_n2-excel-w4', '{not-valid-json');
    assert.equal(st.getLessonDraft('n2-excel-w4', baseMs), null);
    assert.equal(backend._raw.has(STORAGE_PREFIX + 'draft_n2-excel-w4'), false);

    // Explicit clearLessonDraft removes valid draft
    assert.equal(
      st.saveLessonDraft('n2-excel-w5', {
        savedAt,
        missions: { m1: { completed: true, errors: 0, summary: 'Ok', errorLog: [] } },
      }),
      true
    );
    assert.equal(st.clearLessonDraft('n2-excel-w5'), true);
    assert.equal(st.getLessonDraft('n2-excel-w5', baseMs), null);
  });
});

describe('Round 9 (F44): Pure Offline ISO/IEC 18004 QR SVG Encoder (js/qr-svg.js)', () => {
  it('encodes UTF-8 bytes accurately for ASCII, Dutch accents, euro sign, emoji, and lone surrogates', () => {
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes('HELLO')), [0x48, 0x45, 0x4c, 0x4c, 0x4f]);
    assert.deepEqual(
      Array.from(QrSvgR9.utf8Bytes('éën café')),
      Array.from(Buffer.from('éën café', 'utf8'))
    );
    assert.deepEqual(
      Array.from(QrSvgR9.utf8Bytes('€12,50')),
      [0xe2, 0x82, 0xac, 0x31, 0x32, 0x2c, 0x35, 0x30]
    );
    assert.deepEqual(
      Array.from(QrSvgR9.utf8Bytes('🚀')),
      [0xf0, 0x9f, 0x9a, 0x80]
    );

    // Malformed lone surrogates must emit UTF-8 U+FFFD (0xEF 0xBF 0xBD)
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes('\uD800')), [0xef, 0xbf, 0xbd]);
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes('\uDC00')), [0xef, 0xbf, 0xbd]);
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes('\uD800A')), [0xef, 0xbf, 0xbd, 0x41]);
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes('')), []);
    assert.deepEqual(Array.from(QrSvgR9.utf8Bytes(null)), []);
  });

  it('computes exact ISO/IEC 18004 BCH(15,5) format bits and BCH(18,6) version bits', () => {
    assert.equal(QrSvgR9.computeFormatBits('L', 0), 0x77c4);
    assert.equal(QrSvgR9.computeFormatBits('M', 0), 0x5412);
    assert.equal(QrSvgR9.computeFormatBits('M', 7), 0x4aa0);
    assert.equal(QrSvgR9.computeFormatBits('Q', 0), 0x355f);
    assert.equal(QrSvgR9.computeFormatBits('H', 0), 0x1689);
    assert.equal(QrSvgR9.computeFormatBits('X', 0), 0);
    assert.equal(QrSvgR9.computeFormatBits('M', -1), 0);
    assert.equal(QrSvgR9.computeFormatBits('M', 8), 0);

    assert.equal(QrSvgR9.computeVersionBits(6), 0);
    assert.equal(QrSvgR9.computeVersionBits(1), 0);
    assert.equal(QrSvgR9.computeVersionBits(7), 0x07c94);
    assert.equal(QrSvgR9.computeVersionBits(8), 0x085bc);
    assert.equal(QrSvgR9.computeVersionBits(9), 0x09a99);
    assert.equal(QrSvgR9.computeVersionBits(10), 0x0a4d3);
    assert.equal(QrSvgR9.computeVersionBits(41), 0);
  });

  it('encodes V1..V10 matrices with EC-M/EC-L fallback, strictEcl, capacity boundaries, and valid finder/timing/dark-module geometry', () => {
    function assertQrGeometry(symbol, label) {
      assert.ok(symbol, `${label}: expected non-null encoded symbol`);
      const { version, size, mask, modules } = symbol;
      assert.equal(size, 17 + 4 * version, `${label}: size formula mismatch`);
      assert.equal(modules.length, size * size, `${label}: module count mismatch`);
      assert.ok(mask >= 0 && mask <= 7, `${label}: invalid mask ${mask}`);

      // 3 finder patterns (7x7) + 1-module light separators
      const origins = [
        [0, 0],
        [0, size - 7],
        [size - 7, 0],
      ];
      for (const [r0, c0] of origins) {
        for (let dr = -1; dr <= 7; dr += 1) {
          const r = r0 + dr;
          if (r < 0 || r >= size) {
            continue;
          }
          for (let dc = -1; dc <= 7; dc += 1) {
            const c = c0 + dc;
            if (c < 0 || c >= size) {
              continue;
            }
            let expected = 0;
            if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
              const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
              expected = dist === 2 ? 0 : 1;
            }
            assert.equal(
              modules[r * size + c],
              expected,
              `${label}: finder/separator mismatch at (${r},${c})`
            );
          }
        }
      }

      // Alternating timing patterns on row 6 and col 6
      for (let i = 8; i < size - 8; i += 1) {
        const expected = i % 2 === 0 ? 1 : 0;
        assert.equal(modules[6 * size + i], expected, `${label}: horizontal timing mismatch at col ${i}`);
        assert.equal(modules[i * size + 6], expected, `${label}: vertical timing mismatch at row ${i}`);
      }

      // Fixed ISO/IEC 18004 dark module at (size - 8, 8)
      assert.equal(modules[(size - 8) * size + 8], 1, `${label}: dark module (size-8, 8) must be 1`);
    }

    const v1 = QrSvgR9.encode('HELLO WORLD');
    assertQrGeometry(v1, 'V1 HELLO WORLD');
    assert.equal(v1.version, 1);
    assert.equal(v1.ecl, 'M');
    assert.equal(v1.size, 21);

    const urlV6 = 'https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-2/word/week-1.html';
    const encV6 = QrSvgR9.encode(urlV6);
    assertQrGeometry(encV6, 'V6 GitHub Pages URL');
    assert.equal(encV6.version, 6);
    assert.equal(encV6.ecl, 'M');

    const urlV7 =
      'https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-4/onenote-forms-planner/week-5.html?mode=independent';
    const encV7 = QrSvgR9.encode(urlV7);
    assertQrGeometry(encV7, 'V7 GitHub Pages Exam URL');
    assert.equal(encV7.version, 7);
    assert.equal(encV7.ecl, 'M');
    // Verify V7 version information bits in both copies (top-right 6x3 & bottom-left 3x6)
    const v7Bits = QrSvgR9.computeVersionBits(7);
    for (let bit = 0; bit < 18; bit += 1) {
      const expected = (v7Bits >> bit) & 1;
      const a = Math.floor(bit / 3);
      const b = encV7.size - 11 + (bit % 3);
      assert.equal(encV7.modules[a * encV7.size + b], expected);
      assert.equal(encV7.modules[b * encV7.size + a], expected);
    }

    // V10 EC-M max (213 B)
    const enc213 = QrSvgR9.encode('a'.repeat(213));
    assertQrGeometry(enc213, 'V10 EC-M 213B');
    assert.equal(enc213.version, 10);
    assert.equal(enc213.ecl, 'M');

    // EC-M -> EC-L auto-fallback above 213 B: 214 B fits in V9 EC-L (max 230 B), 231..271 B uses V10 EC-L
    const enc214 = QrSvgR9.encode('a'.repeat(214));
    assertQrGeometry(enc214, 'V9 EC-L fallback 214B');
    assert.equal(enc214.version, 9);
    assert.equal(enc214.ecl, 'L');

    const enc231 = QrSvgR9.encode('a'.repeat(231));
    assertQrGeometry(enc231, 'V10 EC-L fallback 231B');
    assert.equal(enc231.version, 10);
    assert.equal(enc231.ecl, 'L');

    const enc271 = QrSvgR9.encode('a'.repeat(271));
    assertQrGeometry(enc271, 'V10 EC-L max 271B');
    assert.equal(enc271.version, 10);
    assert.equal(enc271.ecl, 'L');

    // strictEcl: true disables EC-M -> EC-L fallback at 214 B
    assert.equal(QrSvgR9.encode('a'.repeat(214), { ecl: 'M', strictEcl: true }), null);

    // Over-capacity (272 B) and empty / invalid input return null
    assert.equal(QrSvgR9.encode('a'.repeat(272)), null);
    assert.equal(QrSvgR9.encode(''), null);
    assert.equal(QrSvgR9.encode(null), null);
  });

  it('renders crisp inline SVG with zero external URLs, zero url(#), XML-escaped aria-label, and sanitized colors', () => {
    const svg = QrSvgR9.renderSvg(
      'https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-1/week-1.html',
      {
        size: 180,
        fg: '#1B1918',
        bg: '#FFFFFF',
        ariaLabel: 'QR <Les "1" & \'A\'>',
      }
    );

    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'));
    assert.ok(svg.includes('<rect ') && svg.includes('<path d="M'));
    assert.ok(svg.includes('shape-rendering="crispEdges"'));
    assert.ok(svg.includes('role="img"'));
    assert.ok(svg.includes('aria-label="QR &lt;Les &quot;1&quot; &amp; &#39;A&#39;&gt;"'));
    assert.equal(svg.includes('<Les'), false);
    assert.equal(/\burl\s*\(/i.test(svg), false);

    // Zero external URLs outside the static XML namespace declaration
    const withoutXmlns = svg.replace('xmlns="http://www.w3.org/2000/svg"', '');
    assert.equal(/https?:\/\//i.test(withoutXmlns), false);

    // Color injection payloads fall back strictly to safe hex defaults
    const injectedSvg = QrSvgR9.renderSvg('HELLO WORLD', {
      fg: 'url(#evil)" onclick="alert(1)',
      bg: 'javascript:alert(2)',
    });
    assert.ok(injectedSvg.includes('fill="#FFFFFF"') && injectedSvg.includes('fill="#1B1918"'));
    assert.equal(injectedSvg.includes('onclick'), false);
    assert.equal(injectedSvg.includes('url(#'), false);
    assert.equal(injectedSvg.includes('javascript:'), false);

    assert.equal(QrSvgR9.renderSvg(''), '');
    assert.equal(QrSvgR9.renderSvg('a'.repeat(272)), '');
  });
});

describe('Round 9 (F46): Lesson Shell UX & Inclusivity Pure Contracts (js/game-core.js)', () => {
  it('Voorlezen: detects Web Speech API support and builds exam-neutral speech text for briefing, checklist, and feedback', () => {
    assert.equal(GameCore.isSpeechSupported(null), false);
    assert.equal(GameCore.isSpeechSupported({}), false);
    assert.equal(GameCore.isSpeechSupported({ speechSynthesis: { speak() {} } }), false);
    assert.equal(
      GameCore.isSpeechSupported({
        speechSynthesis: { speak() {}, cancel() {} },
        SpeechSynthesisUtterance: function FakeUtterance() {},
      }),
      true
    );

    const lessonMeta = {
      id: 'n2-word-w1',
      level: 2,
      onderdeel: 'word',
      subtitle: 'Stageverslag opmaken · Microsoft Word',
      leerdoelen: ['Past kopstijlen toe in Word.'],
      missions: [
        {
          id: 'm1',
          engine: 'word',
          title: 'Opdracht 1: Kopstijl',
          briefing: 'Ga naar Start → Stijlen · Kop 1 en maak de titel op.',
          checklist: [
            { id: 'c1', label: 'Titel op Kop 1 gezet' },
            { id: 'c2', label: 'Document opgeslagen → PDF' },
          ],
        },
      ],
    };
    const st = GameCore.createShellState(lessonMeta);
    GameCore.applyChecklistUpdate(st, 'm1', { c1: true, c2: false });

    const guidedBriefing = GameCore.buildSpeechText(st.missions[0], lessonMeta, 0, 'guided', 'briefing');
    assert.ok(guidedBriefing.includes('Opdracht 1: Kopstijl'));
    assert.ok(guidedBriefing.includes('Start, daarna Stijlen, Kop 1'));
    assert.equal(guidedBriefing.includes('→'), false);
    assert.equal(guidedBriefing.includes('·'), false);
    assert.ok(
      guidedBriefing.includes('Actieve stap 2 van 2: Document opgeslagen, daarna PDF'),
      'Guided mode must read active next step'
    );

    const independentBriefing = GameCore.buildSpeechText(st.missions[0], lessonMeta, 0, 'independent', 'briefing');
    assert.ok(independentBriefing.includes('Opdracht 1: Kopstijl'));
    assert.equal(
      independentBriefing.includes('Actieve stap'),
      false,
      'Independent / exam mode must omit active next-step hint'
    );

    const checklistSpeech = GameCore.buildSpeechText(st.missions[0], lessonMeta, 0, 'guided', 'checklist');
    assert.ok(checklistSpeech.includes('Voltooid: Titel op Kop 1 gezet.'));
    assert.ok(checklistSpeech.includes('Nog te doen: Document opgeslagen, daarna PDF.'));

    const feedbackStr = GameCore.buildSpeechText('Klik op Start → Uitlijnen · Centreren', null, 0, 'guided', 'feedback');
    assert.equal(feedbackStr, 'Klik op Start, daarna Uitlijnen, Centreren');
    const feedbackObj = GameCore.buildSpeechText(
      { feedbackText: 'Tip: Bestand → Opslaan als · PDF' },
      null,
      0,
      'guided',
      'feedback'
    );
    assert.equal(feedbackObj, 'Tip: Bestand, daarna Opslaan als, PDF');
  });

  it('Visuele spotlight: resolves 814/814 checklist rules across all 25 data packs (375 missions), supports onenoteTag alias, rejects unknown rules, and enforces anti-spoiler zone targeting', () => {
    const dataDir = path.join(ROOT_DIR, 'js', 'data');
    const dataFiles = fs
      .readdirSync(dataDir)
      .filter((f) => f.endsWith('.js'))
      .sort();
    assert.equal(dataFiles.length, 25, 'Expected exactly 25 js/data/*.js lesson packs');

    let totalLessons = 0;
    let totalMissions = 0;
    let totalRules = 0;

    for (const file of dataFiles) {
      const lessons = require(path.join(dataDir, file));
      for (const lesson of lessons) {
        totalLessons += 1;
        for (const mission of lesson.missions) {
          totalMissions += 1;
          const checksMap = (mission.config && mission.config.checks) || {};
          for (const chk of mission.checklist) {
            totalRules += 1;
            const rule = checksMap[chk.id];
            assert.ok(
              rule && typeof rule.type === 'string' && rule.type.length > 0,
              `Missing rule definition for ${lesson.id}/${mission.id}/${chk.id}`
            );
            const desc = GameCore.resolveSpotlightTarget(mission.engine, rule, null);
            assert.ok(
              desc,
              `resolveSpotlightTarget returned null for ${mission.engine}::${rule.type} (${lesson.id}/${mission.id}/${chk.id})`
            );
            assert.ok(
              (typeof desc.tabSelector === 'string' && desc.tabSelector.length > 0) ||
                (Array.isArray(desc.controlSelectors) && desc.controlSelectors.length > 0),
              `resolveSpotlightTarget returned no selectors for ${mission.engine}::${rule.type}`
            );
            for (const sel of desc.controlSelectors) {
              assert.equal(typeof sel, 'string');
              assert.ok(sel.trim().length > 0, `Empty selector in ${mission.engine}::${rule.type}`);
            }
          }
        }
      }
    }

    assert.equal(totalLessons, 125);
    assert.equal(totalMissions, 375);
    assert.equal(totalRules, 814);

    // productivity::onenoteTag alias
    const onenoteTagDesc = GameCore.resolveSpotlightTarget(
      'productivity',
      { type: 'onenoteTag', tag: 'todo' },
      null
    );
    assert.ok(onenoteTagDesc);
    assert.equal(onenoteTagDesc.tabSelector, '[data-prtool="onenote"]');
    assert.ok(onenoteTagDesc.controlSelectors.some((s) => s.includes('[data-pract="on-tag"]')));

    // Unknown rule / unknown engine returns null when no DOM container is provided
    assert.equal(GameCore.resolveSpotlightTarget('word', { type: 'nonExistentRuleXyz' }, null), null);
    assert.equal(GameCore.resolveSpotlightTarget('unknown-engine', { type: 'blockStyle' }, null), null);

    // Anti-spoiler zone targeting on security-ai rules (never exposes specific winning IDs/indices/answers)
    const antiSpoilerCases = [
      {
        rule: { type: 'avgAllRedacted', targetIds: ['pii-bsn-99', 'pii-iban-42'] },
        expectedZone: '.sec-doc-box',
        forbiddenTokens: ['pii-bsn-99', 'pii-iban-42', 'data-pii'],
      },
      {
        rule: { type: 'phishingFlagsFound', flagIds: ['flag-domain-7', 'flag-urgent-3'] },
        expectedZone: '.sec-ph__flags',
        forbiddenTokens: ['flag-domain-7', 'flag-urgent-3', 'data-flag'],
      },
      {
        rule: { type: 'copilotHallucinationsFlagged', claimIds: ['claim-fake-4'] },
        expectedZone: '.sec-cop-claims',
        forbiddenTokens: ['claim-fake-4', 'data-claim'],
      },
      {
        rule: { type: 'licenseSelected', expected: 'CC-BY-4.0' },
        expectedZone: '[data-sinput="cp-license"]',
        forbiddenTokens: ['CC-BY-4.0', 'option[value'],
      },
    ];
    for (const tc of antiSpoilerCases) {
      const desc = GameCore.resolveSpotlightTarget('security-ai', tc.rule, null);
      assert.ok(desc, `Missing anti-spoiler descriptor for ${tc.rule.type}`);
      assert.ok(
        desc.controlSelectors.includes(tc.expectedZone),
        `${tc.rule.type} must target neutral zone ${tc.expectedZone}`
      );
      const joined = desc.controlSelectors.join(' ') + ' ' + desc.label;
      for (const token of tc.forbiddenTokens) {
        assert.equal(
          joined.includes(token),
          false,
          `${tc.rule.type} spotlight leaked spoiler token "${token}"`
        );
      }
    }
  });

  it('Sneltoetsenkaart (?): returns verified arrays for all 8 engines (zero Excel Shift+F11, Productivity sub-tool aware) and guards editable targets', () => {
    const engines = [
      'word',
      'excel',
      'powerpoint',
      'outlook',
      'onedrive',
      'teams',
      'productivity',
      'security-ai',
    ];
    for (const eng of engines) {
      const rows = GameCore.getShortcutsForEngine(eng);
      assert.ok(Array.isArray(rows) && rows.length > 0, `Expected non-empty shortcuts for ${eng}`);
      for (const row of rows) {
        assert.equal(typeof row.keys, 'string');
        assert.ok(row.keys.trim().length > 0);
        assert.equal(typeof row.action, 'string');
        assert.ok(row.action.trim().length > 0);
      }
    }

    // Excel must NEVER advertise Shift+F11
    const excelShortcuts = GameCore.getShortcutsForEngine('excel');
    for (const row of excelShortcuts) {
      assert.equal(/shift\s*\+\s*f11/i.test(row.keys + ' ' + row.action), false);
    }

    // Productivity sub-tool filtering: OneNote vs Forms/Planner
    const oneNoteShortcuts = GameCore.getShortcutsForEngine('productivity', 'onenote');
    const formsShortcuts = GameCore.getShortcutsForEngine('productivity', 'forms');
    const plannerShortcuts = GameCore.getShortcutsForEngine('productivity', 'planner');
    assert.ok(oneNoteShortcuts.some((r) => r.keys.includes('Ctrl+1')));
    assert.ok(formsShortcuts.length > 0 && formsShortcuts.length < oneNoteShortcuts.length);
    assert.ok(plannerShortcuts.length > 0 && plannerShortcuts.length < oneNoteShortcuts.length);
    assert.equal(formsShortcuts.some((r) => r.keys.includes('Ctrl+1')), false);
    assert.equal(plannerShortcuts.some((r) => r.keys.includes('Ctrl+1')), false);

    assert.deepEqual(GameCore.getShortcutsForEngine('unknown'), []);
    assert.ok(Array.isArray(GameCore.SHELL_SHORTCUTS) && GameCore.SHELL_SHORTCUTS.some((r) => r.keys === '?'));

    // isEditableEventTarget blocks inputs/textareas/selects/contenteditable and allows buttons/divs
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'INPUT' }), true);
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'TEXTAREA' }), true);
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'SELECT' }), true);
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'DIV', isContentEditable: true }), true);
    assert.equal(
      GameCore.isEditableEventTarget({
        tagName: 'SPAN',
        getAttribute(attr) {
          return attr === 'contenteditable' ? 'true' : null;
        },
      }),
      true
    );
    assert.equal(
      GameCore.isEditableEventTarget({
        tagName: 'SPAN',
        closest(sel) {
          return sel.includes('contenteditable') ? {} : null;
        },
      }),
      true
    );
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'BUTTON' }), false);
    assert.equal(GameCore.isEditableEventTarget({ tagName: 'DIV', isContentEditable: false }), false);
    assert.equal(GameCore.isEditableEventTarget(null), false);
    assert.equal(GameCore.isEditableEventTarget(undefined), false);
  });

  it('3-Stappen Rondleiding: exposes exact 3 TOUR_STEPS and shows tour strictly for guided non-exam lessons before tourSeen', () => {
    assert.equal(GameCore.TOUR_STEPS.length, 3);
    assert.deepEqual(
      GameCore.TOUR_STEPS.map((s) => s.step),
      [1, 2, 3]
    );
    for (const step of GameCore.TOUR_STEPS) {
      assert.ok(typeof step.title === 'string' && step.title.length > 0);
      assert.ok(typeof step.text === 'string' && step.text.length > 0);
      assert.ok(typeof step.focusSelector === 'string' && step.focusSelector.length > 0);
    }

    assert.equal(GameCore.shouldShowOnboardingTour({ isExam: false }, 'guided', false), true);
    assert.equal(GameCore.shouldShowOnboardingTour({ isExam: true }, 'guided', false), false);
    assert.equal(GameCore.shouldShowOnboardingTour({ isExam: false }, 'independent', false), false);
    assert.equal(GameCore.shouldShowOnboardingTour({ isExam: false }, 'guided', true), false);
    assert.equal(GameCore.shouldShowOnboardingTour({ isExam: true }, 'independent', true), false);
  });

  it('Tussentijds opslaan: round-trips completed missions only via buildLessonDraftPayload -> SafeStorage -> applyLessonDraft', () => {
    const lessonDef = {
      id: 'n2-word-w2',
      missions: [
        { id: 'm1', engine: 'word', checklist: [{ id: 'c1', label: 'Stap 1' }] },
        { id: 'm2', engine: 'word', checklist: [{ id: 'c2a', label: 'Stap 2A' }, { id: 'c2b', label: 'Stap 2B' }] },
        { id: 'm3', engine: 'word', checklist: [{ id: 'c3', label: 'Stap 3' }] },
      ],
    };

    const st = GameCore.createShellState(lessonDef);
    // 0 completed missions -> null payload
    assert.equal(GameCore.buildLessonDraftPayload(st, 30), null);

    // Complete m1 with 1 error; leave m2 partial (not completed) and m3 untouched
    GameCore.applyMissionError(st, 'm1', 'Gebruik Kop 1');
    GameCore.applyChecklistUpdate(st, 'm1', { c1: true });
    GameCore.applyMissionCompletion(st, 'm1', 'Opdracht 1 voltooid');
    GameCore.applyChecklistUpdate(st, 'm2', { c2a: true, c2b: false });
    st.hintsUsed = 2;
    st.usedSpiekbriefje = true;

    const payload = GameCore.buildLessonDraftPayload(st, 185);
    assert.ok(payload);
    assert.deepEqual(Object.keys(payload.missions), ['m1']);
    assert.equal(payload.elapsedSeconds, 185);
    assert.equal(payload.hintsUsed, 2);
    assert.equal(payload.usedSpiekbriefje, true);

    const store = createStorage(createMockBackend());
    assert.equal(store.saveLessonDraft('n2-word-w2', payload), true);
    const loaded = store.getLessonDraft('n2-word-w2');
    assert.ok(loaded);

    const restoredState = GameCore.createShellState(lessonDef);
    const applyRes = GameCore.applyLessonDraft(restoredState, loaded);
    assert.deepEqual(applyRes, {
      restoredCount: 1,
      firstUnfinishedIndex: 1,
      elapsedSeconds: 185,
    });
    assert.equal(restoredState.missions[0].completed, true);
    assert.equal(restoredState.missions[0].errors, 1);
    assert.equal(restoredState.missions[0].summary, 'Opdracht 1 voltooid');
    assert.equal(restoredState.missions[0].checklist.c1, true);
    assert.equal(restoredState.missions[0].errorLog.length, 1);
    assert.equal(restoredState.missions[0].errorLog[0].message, 'Gebruik Kop 1');
    assert.equal(restoredState.missions[1].completed, false);
    assert.equal(restoredState.missions[2].completed, false);
    assert.equal(restoredState.hintsUsed, 2);
    assert.equal(restoredState.usedSpiekbriefje, true);

    // Non-sequential completion (m1 + m3 done, m2 unfinished) -> firstUnfinishedIndex === 1
    GameCore.applyChecklistUpdate(st, 'm3', { c3: true });
    GameCore.applyMissionCompletion(st, 'm3', 'Opdracht 3 voltooid');
    const nonSeqPayload = GameCore.buildLessonDraftPayload(st, 240);
    const nonSeqState = GameCore.createShellState(lessonDef);
    const nonSeqRes = GameCore.applyLessonDraft(nonSeqState, nonSeqPayload);
    assert.equal(nonSeqRes.restoredCount, 2);
    assert.equal(nonSeqRes.firstUnfinishedIndex, 1);

    // Full completion (3/3) -> buildLessonDraftPayload returns null and applyLessonDraft skips full or 0-match drafts
    GameCore.applyChecklistUpdate(st, 'm2', { c2a: true, c2b: true });
    GameCore.applyMissionCompletion(st, 'm2', 'Opdracht 2 voltooid');
    assert.equal(GameCore.buildLessonDraftPayload(st, 300), null);

    const fullDraft = {
      version: 1,
      savedAt: new Date().toISOString(),
      missions: {
        m1: { completed: true, errors: 0, summary: '', errorLog: [] },
        m2: { completed: true, errors: 0, summary: '', errorLog: [] },
        m3: { completed: true, errors: 0, summary: '', errorLog: [] },
      },
      elapsedSeconds: 300,
    };
    const skipFullState = GameCore.createShellState(lessonDef);
    assert.equal(GameCore.applyLessonDraft(skipFullState, fullDraft).restoredCount, 0);
    assert.equal(skipFullState.missions[0].completed, false);

    const zeroMatchDraft = {
      version: 1,
      savedAt: new Date().toISOString(),
      missions: { m99: { completed: true, errors: 0, summary: '', errorLog: [] } },
      elapsedSeconds: 50,
    };
    assert.equal(GameCore.applyLessonDraft(skipFullState, zeroMatchDraft).restoredCount, 0);
  });

  it('Veilige Opnieuw & Volgende week: preserves 1-click partial reset (test_f04_06), resolves Weeks 1..4 -> 2..5 (null for Week 5), and enforces !modes.isLocked && !modes.isEmbed gating', () => {
    // Protecting test_f04_06: partial progress (completed: false, errors > 0, checks done > 0) MUST NOT require confirmation
    assert.equal(GameCore.needsMissionResetConfirmation(null), false);
    assert.equal(
      GameCore.needsMissionResetConfirmation({
        completed: false,
        errors: 3,
        checklist: { c1: true, c2: false },
      }),
      false
    );
    assert.equal(GameCore.needsMissionResetConfirmation({ completed: true, errors: 0 }), true);

    // Volgende week -> Weeks 1..4 resolve to Weeks 2..5 for N1 basis and N2-N4 canonical slugs; Week 5 -> null
    for (let w = 1; w <= 4; w += 1) {
      const n1Next = GameCore.resolveNextWeekLesson({ level: 1, onderdeel: 'basis', week: w }, CURRICULUM);
      assert.ok(n1Next, `Expected next week for N1 week ${w}`);
      assert.equal(n1Next.id, 'n1-basis-w' + (w + 1));
      assert.equal(n1Next.week, w + 1);
      assert.equal(n1Next.href, 'les.html?id=n1-basis-w' + (w + 1));
      assert.ok(n1Next.title.length > 0);
    }
    assert.equal(GameCore.resolveNextWeekLesson({ level: 1, onderdeel: 'basis', week: 5 }, CURRICULUM), null);

    for (const [level, slug] of [[2, 'word'], [3, 'excel'], [4, 'veilig-ai']]) {
      for (let w = 1; w <= 4; w += 1) {
        const next = GameCore.resolveNextWeekLesson({ level, onderdeel: slug, week: w }, CURRICULUM);
        assert.ok(next, `Expected next week for n${level}-${slug}-w${w}`);
        assert.equal(next.id, `n${level}-${slug}-w${w + 1}`);
        assert.equal(next.week, w + 1);
        assert.equal(next.href, `les.html?id=n${level}-${slug}-w${w + 1}`);
      }
      assert.equal(GameCore.resolveNextWeekLesson({ level, onderdeel: slug, week: 5 }, CURRICULUM), null);
    }
    assert.equal(GameCore.resolveNextWeekLesson(null, CURRICULUM), null);
    assert.equal(GameCore.resolveNextWeekLesson({ level: 5, onderdeel: 'word', week: 1 }, CURRICULUM), null);

    // Source verification: Volgende week -> strictly gated by !modes.isLocked && !modes.isEmbed
    const coreSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');
    assert.ok(
      /!modes\.isLocked\s*&&\s*!modes\.isEmbed\s*\?\s*resolveNextWeekLesson\(/.test(coreSrc),
      'js/game-core.js must gate resolveNextWeekLesson behind !modes.isLocked && !modes.isEmbed'
    );
    assert.ok(
      coreSrc.includes('data-portal-only="true" data-action="next-week-lesson"'),
      'Volgende week link must carry data-portal-only="true" and data-action="next-week-lesson"'
    );
  });
});

describe('Round 9 (F47): Portal App Filter, Digibord-Lesklok, Offline Klasoverzicht + CSV, Direct Share & HTML/CSS Hygiene', () => {
  it('App filter matches N1 (including dual-engine n1-basis-w5) and all N2-N4 lessons accurately', () => {
    assert.equal(PortalApp.APP_FILTER_OPTIONS.length, 9);

    const n1Expected = {
      'n1-basis-w1': ['onedrive-sharepoint'],
      'n1-basis-w2': ['outlook'],
      'n1-basis-w3': ['word'],
      'n1-basis-w4': ['teams'],
      'n1-basis-w5': ['excel', 'powerpoint'],
    };
    for (const [lessonId, expectedSlugs] of Object.entries(n1Expected)) {
      const lesson = CURRICULUM.getLesson(lessonId);
      assert.ok(lesson, `Missing ${lessonId}`);
      assert.equal(PortalApp.lessonMatchesAppFilter(lesson, 'alle'), true);
      for (const slug of expectedSlugs) {
        assert.equal(
          PortalApp.lessonMatchesAppFilter(lesson, slug),
          true,
          `${lessonId} must match app filter "${slug}"`
        );
      }
      assert.equal(PortalApp.lessonMatchesAppFilter(lesson, 'veilig-ai'), false);
      assert.equal(PortalApp.lessonMatchesAppFilter(lesson, 'onenote-forms-planner'), false);
    }

    // Dual-engine n1-basis-w5 matches BOTH excel and powerpoint, not word
    const n1w5 = CURRICULUM.getLesson('n1-basis-w5');
    assert.equal(PortalApp.lessonMatchesAppFilter(n1w5, 'excel'), true);
    assert.equal(PortalApp.lessonMatchesAppFilter(n1w5, 'powerpoint'), true);
    assert.equal(PortalApp.lessonMatchesAppFilter(n1w5, 'word'), false);

    // Every N2-N4 lesson matches 'alle' and its own canonical onderdeel slug, not an unrelated slug
    for (const lesson of CURRICULUM.LESSONS) {
      if (lesson.level >= 2) {
        assert.equal(PortalApp.lessonMatchesAppFilter(lesson, 'alle'), true);
        assert.equal(PortalApp.lessonMatchesAppFilter(lesson, lesson.onderdeel), true);
        const unrelated = lesson.onderdeel === 'word' ? 'excel' : 'word';
        assert.equal(PortalApp.lessonMatchesAppFilter(lesson, unrelated), false);
      }
    }
  });

  it('90-min Digibord-lesklok sums to exact 90 min (5400s) and transitions cleanly across all 5 phases, jump, and reset', () => {
    assert.equal(PortalApp.LESSON_CLOCK_PHASES.length, 5);
    assert.deepEqual(
      PortalApp.LESSON_CLOCK_PHASES.map((p) => p.minutes),
      [10, 15, 50, 10, 5]
    );
    assert.deepEqual(
      PortalApp.LESSON_CLOCK_PHASES.map((p) => p.seconds),
      [600, 900, 3000, 600, 300]
    );
    assert.equal(
      PortalApp.LESSON_CLOCK_PHASES.reduce((acc, p) => acc + p.minutes, 0),
      90
    );
    assert.equal(
      PortalApp.LESSON_CLOCK_PHASES.reduce((acc, p) => acc + p.seconds, 0),
      5400
    );

    assert.equal(PortalApp.formatClockTime(0), '00:00');
    assert.equal(PortalApp.formatClockTime(65), '01:05');
    assert.equal(PortalApp.formatClockTime(600), '10:00');
    assert.equal(PortalApp.formatClockTime(3000), '50:00');
    assert.equal(PortalApp.formatClockTime(5400), '90:00');
    assert.equal(PortalApp.formatClockTime(-10), '00:00');
    assert.equal(PortalApp.formatClockTime(NaN), '00:00');

    let state = PortalApp.createLessonClockState();
    assert.deepEqual(state, {
      phaseIndex: 0,
      remainingSeconds: 600,
      running: false,
      finished: false,
      muted: false,
    });
    assert.equal(PortalApp.getClockTotalRemaining(state), 5400);

    // Simulate all 5400 seconds and confirm exact phase transition ticks
    state.running = true;
    const transitionTicks = [];
    let finishedTick = -1;
    for (let tick = 1; tick <= 5400; tick += 1) {
      const step = PortalApp.advanceClockSecond(state);
      state = step.state;
      assert.equal(PortalApp.getClockTotalRemaining(state), 5400 - tick);
      if (step.phaseChanged) {
        transitionTicks.push(tick);
      }
      if (step.finished && finishedTick === -1) {
        finishedTick = tick;
      }
    }
    assert.deepEqual(transitionTicks, [600, 1500, 4500, 5100]);
    assert.equal(finishedTick, 5400);
    assert.equal(state.finished, true);
    assert.equal(state.running, false);
    assert.equal(state.remainingSeconds, 0);

    // Advancing after finish stays finished idempotently
    const afterDone = PortalApp.advanceClockSecond(state);
    assert.equal(afterDone.finished, true);
    assert.equal(afterDone.phaseChanged, false);
    assert.equal(afterDone.state.remainingSeconds, 0);

    // Jump & clamping
    const jumped = PortalApp.jumpToClockPhase({ ...state, running: true, muted: true }, 2);
    assert.equal(jumped.phaseIndex, 2);
    assert.equal(jumped.remainingSeconds, 3000);
    assert.equal(jumped.finished, false);
    assert.equal(PortalApp.getClockTotalRemaining(jumped), 3900);
    assert.equal(PortalApp.jumpToClockPhase(jumped, -3).phaseIndex, 0);
    assert.equal(PortalApp.jumpToClockPhase(jumped, 99).phaseIndex, 4);

    // Reset restores phase 0 (600s) stopped while preserving muted setting
    const reset = PortalApp.resetClockState(jumped);
    assert.deepEqual(reset, {
      phaseIndex: 0,
      remainingSeconds: 600,
      running: false,
      finished: false,
      muted: true,
    });
  });

  it('Offline Klasoverzicht validates backups, blocks forged passed:true & prototype pollution, computes KPIs/5-week pills, and exports formula-safe Dutch Excel CSV', () => {
    // Reject oversized (>524288 B), malformed JSON, wrong version, and invalid results
    assert.equal(
      PortalApp.parseStudentBackupForClass('x'.repeat(524289), 'huge.json', CURRICULUM).ok,
      false
    );
    assert.equal(
      PortalApp.parseStudentBackupForClass('{corrupt', 'bad.json', CURRICULUM).ok,
      false
    );
    assert.equal(
      PortalApp.parseStudentBackupForClass({ version: 2, results: {} }, 'v2.json', CURRICULUM).ok,
      false
    );
    assert.equal(
      PortalApp.parseStudentBackupForClass({ version: 1, results: [] }, 'arr.json', CURRICULUM).ok,
      false
    );

    // Prototype pollution stripping + forged passed:true blocking (meetsPassRule)
    const rawStudent1 =
      '{"version":1,"exportedAt":"2026-12-20T09:30:00.000Z","studentName":"=HYPERLINK(\\"http://evil\\")","results":{"__proto__":{"polluted":true},"constructor":{"polluted":true},"prototype":{"polluted":true},"n1-basis-w1":{"score":90,"passed":true,"errors":1,"completedMissions":3,"totalMissions":3},"n1-basis-w2":{"score":75,"passed":true,"errors":5,"completedMissions":3,"totalMissions":3},"n1-basis-w3":{"score":100,"passed":true,"errors":0,"completedMissions":1,"totalMissions":3},"n1-basis-w5":{"score":85,"passed":true,"errors":2,"completedMissions":3,"totalMissions":3}},"reflections":{"n1-basis-w1":{"items":{}}}}';
    const parsed1 = PortalApp.parseStudentBackupForClass(rawStudent1, 'student1.json', CURRICULUM);
    assert.equal(parsed1.ok, true);
    assert.equal(({}).polluted, undefined);
    assert.equal(parsed1.record.reflectionCount, 1);
    assert.equal(parsed1.record.results['n1-basis-w1'].passed, true);
    assert.equal(parsed1.record.results['n1-basis-w2'].passed, false, 'Score < 80 must block forged passed:true');
    assert.equal(parsed1.record.results['n1-basis-w3'].passed, false, 'Incomplete missions must block forged passed:true');
    assert.equal(parsed1.record.results['n1-basis-w5'].passed, true);

    const parsed2 = PortalApp.parseStudentBackupForClass(
      {
        version: 1,
        exportedAt: '2026-12-20T10:00:00.000Z',
        studentName: 'Samira; "Team A"',
        results: {
          'n1-basis-w1': { score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3 },
          'n1-basis-w2': { score: 80, passed: true, errors: 4, completedMissions: 3, totalMissions: 3 },
        },
        reflections: {},
      },
      'samira.json',
      CURRICULUM
    );
    assert.equal(parsed2.ok, true);

    // Compute class overview for Niveau 1 (5-week scope)
    const overview = PortalApp.computeClassOverview([parsed1, parsed2], { level: '1', onderdeel: 'alle' }, CURRICULUM);
    assert.equal(overview.isFiveWeekScope, true);
    assert.equal(overview.scopedLessons.length, 5);
    assert.equal(overview.kpis.studentCount, 2);
    assert.equal(overview.kpis.totalScopedLessons, 5);
    assert.equal(overview.kpis.totalExamsPassed, 1);
    assert.equal(overview.kpis.totalExamsPossible, 2);
    assert.equal(overview.kpis.avgPassedLessons, 2);
    // Student 1 scored avg(90, 75, 85)=83 (partial w3 excluded); Student 2 avg(100, 80)=90 -> class avg Math.round((83+90)/2)=87
    assert.equal(overview.rows[0].avgScore, 83);
    assert.equal(overview.rows[1].avgScore, 90);
    assert.equal(overview.kpis.avgScore, 87);
    assert.deepEqual(
      overview.rows[0].weekStatuses.map((ws) => ws.state),
      ['passed', 'retry', 'partial', 'open', 'passed']
    );

    // sanitizeCsvCell neutralizes formula injection (including leading whitespace) and applies RFC 4180 quoting
    assert.equal(PortalApp.sanitizeCsvCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
    assert.equal(PortalApp.sanitizeCsvCell('+1+1'), "'+1+1");
    assert.equal(PortalApp.sanitizeCsvCell('-2+3'), "'-2+3");
    assert.equal(PortalApp.sanitizeCsvCell('@CMD'), "'@CMD");
    assert.equal(PortalApp.sanitizeCsvCell('\t=1+1'), "'\t=1+1");
    assert.equal(PortalApp.sanitizeCsvCell('\r=1+1'), '"\'\r=1+1"');
    assert.equal(PortalApp.sanitizeCsvCell('   =EVIL()'), "'   =EVIL()");
    assert.equal(PortalApp.sanitizeCsvCell('  +cmd'), "'  +cmd");
    assert.equal(PortalApp.sanitizeCsvCell('Samira; "Team A"'), '"Samira; ""Team A"""');
    assert.equal(PortalApp.sanitizeCsvCell('Fatima Benali'), 'Fatima Benali');

    // buildClassOverviewCsv: UTF-8 BOM, ';' delimiter, '\r\n' CRLF, formula-safe rows
    const csv = PortalApp.buildClassOverviewCsv([parsed1, parsed2], { level: '1', onderdeel: 'alle' }, CURRICULUM);
    assert.equal(csv.startsWith('\uFEFF'), true, 'CSV must begin with UTF-8 BOM');
    assert.equal(csv.includes('\r\n'), true, 'CSV must use CRLF line endings');
    const lines = csv.slice(1).split('\r\n');
    assert.equal(lines.length, 3);
    assert.ok(lines[0].includes('Student;Bestand;Exportdatum;Selectie'));
    assert.ok(lines[0].endsWith(';Week 1;Week 2;Week 3;Week 4;Week 5 (Praktijkproef)'));
    assert.ok(
      lines[1].startsWith('"\'=HYPERLINK(""http://evil"")";'),
      'Formula-injected student name must be neutralized and RFC-4180 escaped'
    );
    assert.ok(lines[2].startsWith('"Samira; ""Team A""";'));
  });

  it('Direct share URL preserves backwards-compatible buildLessonEmbedUrl and verifies embed.html, docent.html, and screen-scoped Leescomfort CSS hygiene', () => {
    const lessonN1 = { level: 1, onderdeel: 'basis', week: 3, title: 'Word Basis' };
    const lessonN3 = { level: 3, onderdeel: 'excel', week: 5, title: 'Praktijkproef Excel' };

    // Direct share URL defaults empty baseUrl to GitHub Pages absolute URL and omits embed=true
    assert.equal(
      PortalApp.buildDirectLessonUrl(lessonN1, '', 'standalone', false),
      PortalApp.DEFAULT_BASE_URL + 'lessen/niveau-1/week-3.html'
    );
    assert.equal(
      PortalApp.buildDirectLessonUrl(lessonN3, '', 'standalone', true),
      PortalApp.DEFAULT_BASE_URL + 'lessen/niveau-3/excel/week-5.html?mode=independent'
    );
    assert.equal(
      PortalApp.buildDirectLessonUrl(lessonN3, 'https://school.example/o365/', 'player', false),
      'https://school.example/o365/les.html?id=n3-excel-w5&lock=1'
    );
    assert.equal(
      PortalApp.buildDirectLessonUrl(lessonN3, 'https://school.example/o365/', 'player', true),
      'https://school.example/o365/les.html?id=n3-excel-w5&lock=1&mode=independent'
    );
    assert.equal(PortalApp.buildDirectLessonUrl({ level: 9, onderdeel: 'word', week: 1 }), '');

    // Backwards compatibility of buildLessonEmbedUrl (relative when baseUrl === '', retains ?embed=true)
    assert.equal(
      PortalApp.buildLessonEmbedUrl(lessonN1, '', 'standalone', false),
      'lessen/niveau-1/week-3.html?embed=true'
    );
    assert.equal(
      PortalApp.buildLessonEmbedUrl(lessonN3, '', 'player', true),
      'les.html?id=n3-excel-w5&embed=true&lock=1&mode=independent'
    );

    // embed.html: exact 4 <select> controls and js/qr-svg.js loaded strictly before js/portal.js
    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');
    const embedSelects = embedHtml.match(/<select\b/gi) || [];
    assert.equal(embedSelects.length, 4, 'embed.html must preserve exact 4 <select> controls');
    const qrScriptPos = embedHtml.indexOf('src="js/qr-svg.js"');
    const portalScriptPos = embedHtml.indexOf('src="js/portal.js"');
    assert.ok(qrScriptPos > 0 && portalScriptPos > 0, 'embed.html must load both js/qr-svg.js and js/portal.js');
    assert.ok(qrScriptPos < portalScriptPos, 'embed.html must load js/qr-svg.js strictly before js/portal.js');

    // docent.html: zero <select> controls above #filter-level (first <select> in DOM must be #filter-level)
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const docentSelectTags = docentHtml.match(/<select\b[^>]*>/gi) || [];
    assert.ok(docentSelectTags.length >= 2, 'docent.html must contain filter <select> controls');
    assert.ok(
      docentSelectTags[0].includes('id="filter-level"'),
      'First <select> in docent.html must be #filter-level (zero <select> above it)'
    );
    const filterLevelSelectPos = docentHtml.indexOf(docentSelectTags[0]);
    const beforeFilterLevel = docentHtml.slice(0, filterLevelSelectPos);
    assert.equal(
      /<select\b/i.test(beforeFilterLevel),
      false,
      'docent.html must have zero <select> elements above #filter-level'
    );

    // css/game-ui.css must still start with #app { after comments, and all data-reading-large / data-reading-dyslexia
    // rules in css/portal.css and css/game-ui.css must be strictly nested inside @media screen { ... }
    function assertReadingRulesScopedToMediaScreen(cssText, relPath) {
      let inComment = false;
      let quote = null;
      let braceDepth = 0;
      let screenMediaDepth = null;
      let headerBuf = '';
      let matchedLarge = 0;
      let matchedDyslexia = 0;

      for (let i = 0; i < cssText.length; i += 1) {
        const ch = cssText[i];
        const next = cssText[i + 1];

        if (inComment) {
          if (ch === '*' && next === '/') {
            inComment = false;
            i += 1;
          }
          continue;
        }
        if (quote) {
          if (ch === '\\' && i + 1 < cssText.length) {
            i += 1;
            continue;
          }
          if (ch === quote) {
            quote = null;
          }
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          headerBuf += ch;
          continue;
        }
        if (ch === '/' && next === '*') {
          inComment = true;
          i += 1;
          continue;
        }
        if (ch === '{') {
          const prelude = headerBuf.trim();
          const enteringDepth = braceDepth + 1;
          if (/^@media\b/i.test(prelude) && /\bscreen\b/i.test(prelude) && !/\bprint\b/i.test(prelude)) {
            if (screenMediaDepth === null) {
              screenMediaDepth = enteringDepth;
            }
          }
          if (prelude.includes('data-reading-large')) {
            matchedLarge += 1;
            assert.ok(
              screenMediaDepth !== null && braceDepth >= screenMediaDepth,
              `${relPath}: data-reading-large rule outside @media screen (${prelude.slice(0, 80)})`
            );
          }
          if (prelude.includes('data-reading-dyslexia')) {
            matchedDyslexia += 1;
            assert.ok(
              screenMediaDepth !== null && braceDepth >= screenMediaDepth,
              `${relPath}: data-reading-dyslexia rule outside @media screen (${prelude.slice(0, 80)})`
            );
          }
          braceDepth = enteringDepth;
          headerBuf = '';
        } else if (ch === '}') {
          if (screenMediaDepth !== null && braceDepth === screenMediaDepth) {
            screenMediaDepth = null;
          }
          braceDepth -= 1;
          headerBuf = '';
        } else if (ch === ';') {
          headerBuf = '';
        } else {
          headerBuf += ch;
        }
      }

      assert.ok(matchedLarge >= 1, `${relPath} must define @media screen data-reading-large rules`);
      assert.ok(matchedDyslexia >= 1, `${relPath} must define @media screen data-reading-dyslexia rules`);
    }

    assert.throws(() => {
      assertReadingRulesScopedToMediaScreen('html[data-reading-large="true"] .site-main { font-size: 2rem; }', 'synthetic-top');
    });
    assert.throws(() => {
      assertReadingRulesScopedToMediaScreen('@media print { html[data-reading-dyslexia="true"] .site-main { letter-spacing: 0.1em; } }', 'synthetic-print');
    });

    const portalCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'portal.css'), 'utf8');
    const gameUiCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const gameUiNoComments = gameUiCss.replace(/\/\*[\s\S]*?\*\//g, '').trimStart();
    assert.ok(gameUiNoComments.startsWith('#app {'), 'css/game-ui.css must still start with #app {');
    assertReadingRulesScopedToMediaScreen(portalCss, 'css/portal.css');
    assertReadingRulesScopedToMediaScreen(gameUiCss, 'css/game-ui.css');
  });
});

// =============================================================================
// Round 9 (Iter 2): Adversarial Security, Spotlight & Storage Hardening
// =============================================================================
describe('Round 9 (Iter 2): Adversarial Security, Spotlight & Storage Hardening', () => {
  it('parseStudentBackupForClass enforces strict finite numbers, blocks forged passes & Symbol throws, and caps UTF-8 byte length', () => {
    const forgedPayload = {
      version: 1,
      studentName: 'Adversarial Test',
      results: {
        // Ghost 0% coercion attempts — MUST be skipped cleanly without throwing
        'n2-word-w1': { score: null, completedMissions: 3, totalMissions: 3 },
        'n2-word-w2': { score: '', completedMissions: 3, totalMissions: 3 },
        'n2-word-w3': { score: false, completedMissions: 3, totalMissions: 3 },
        'n2-word-w4': { score: [], completedMissions: 3, totalMissions: 3 },
        'n2-excel-w1': { score: Symbol('x'), completedMissions: 3, totalMissions: 3 },
        'n2-excel-w2': { score: '   ', completedMissions: 3, totalMissions: 3 },
        // Forged passed:true attempts via invalid/omitted totalMissions or boolean missions
        'n2-word-w5': { score: 85, passed: true, completedMissions: 1, totalMissions: null },
        'n2-excel-w5': { score: 85, passed: true, completedMissions: 1, totalMissions: -3 },
        'n2-outlook-w5': { score: 85, passed: true, completedMissions: 1, totalMissions: 0 },
        'n2-powerpoint-w5': { score: 85, passed: true, completedMissions: true, totalMissions: true },
        'n2-teams-w5': { score: 85, passed: true, completedMissions: 1 },
        // Valid legacy backup omitting BOTH totalMissions and completedMissions remains backwards-compatible
        'n2-onedrive-sharepoint-w1': { score: 88, passed: true },
        'n2-onedrive-sharepoint-w2': { score: 79, passed: true },
        // Valid Symbol in bestScore/errors must not throw
        'n2-onedrive-sharepoint-w3': {
          score: 92,
          bestScore: Symbol('b'),
          errors: Symbol('e'),
          passed: true,
          completedMissions: 3,
          totalMissions: 3,
        },
      },
    };

    const parsed = PortalApp.parseStudentBackupForClass(forgedPayload, 'forged.json', CURRICULUM);
    assert.equal(parsed.ok, true);
    const res = parsed.record.results;

    // Ghost 0% scores & Symbol score skipped cleanly
    assert.equal('n2-word-w1' in res, false, 'score: null must be skipped');
    assert.equal('n2-word-w2' in res, false, 'score: "" must be skipped');
    assert.equal('n2-word-w3' in res, false, 'score: false must be skipped');
    assert.equal('n2-word-w4' in res, false, 'score: [] must be skipped');
    assert.equal('n2-excel-w1' in res, false, 'score: Symbol must be skipped without throwing');
    assert.equal('n2-excel-w2' in res, false, 'whitespace-only score must be skipped');

    // Forged Week-5 Praktijkproef passes MUST all be blocked
    assert.equal(res['n2-word-w5'].passed, false, 'totalMissions: null must block forged pass');
    assert.equal(res['n2-excel-w5'].passed, false, 'totalMissions: -3 must block forged pass');
    assert.equal(res['n2-outlook-w5'].passed, false, 'totalMissions: 0 must block forged pass');
    assert.equal(res['n2-powerpoint-w5'].passed, false, 'boolean missions must block forged pass');
    assert.equal(res['n2-teams-w5'].passed, false, 'completedMissions without totalMissions must block forged pass');

    // Legacy backups omitting both mission counts remain valid based on score >= 80
    assert.equal(res['n2-onedrive-sharepoint-w1'].passed, true);
    assert.equal(res['n2-onedrive-sharepoint-w2'].passed, false);
    assert.equal(res['n2-onedrive-sharepoint-w3'].passed, true);
    assert.equal(res['n2-onedrive-sharepoint-w3'].bestScore, 92);
    assert.equal(res['n2-onedrive-sharepoint-w3'].errors, 0);

    // Overview KPIs must report 0 passed exams for forged Word W5
    const wordOv = PortalApp.computeClassOverview([parsed], { level: '2', onderdeel: 'word' }, CURRICULUM);
    assert.equal(wordOv.rows[0].examsPassed, 0);
    assert.equal(wordOv.rows[0].passed, 0);
    assert.equal(wordOv.rows[0].completed, 1, 'Only w5 was retained; w1..w4 ghost scores were dropped');

    // Multi-byte UTF-8 payload: UTF-16 length 200,035 <= 524,288 yet UTF-8 byte length 600,035 > 524,288 -> MUST reject
    const multiByteHuge = '{"version":1,"results":{},"pad":"' + '\u20AC'.repeat(200000) + '"}';
    assert.ok(multiByteHuge.length <= 524288, 'Test string UTF-16 length should be <= 512 KB');
    assert.ok(Buffer.byteLength(multiByteHuge, 'utf8') > 524288, 'Test string UTF-8 bytes must exceed 512 KB');
    const hugeRes = PortalApp.parseStudentBackupForClass(multiByteHuge, 'euro.json', CURRICULUM);
    assert.equal(hugeRes.ok, false, 'Multi-byte UTF-8 backup > 512 KB must be rejected');
  });

  it('strips C0/DEL control chars from studentName and neutralizes LF/VT/FF/C0 formula-injection payloads in CSV export', () => {
    const ctrlBackup = {
      version: 1,
      studentName: "\u0001=CMD|' /C calc'!A0",
      results: {
        'n2-word-w1': { score: 90, passed: true, completedMissions: 3, totalMissions: 3 },
      },
    };
    const parsed = PortalApp.parseStudentBackupForClass(ctrlBackup, 'ctrl.json', CURRICULUM);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.record.studentName, "=CMD|' /C calc'!A0", 'C0 control char must be stripped from studentName');

    const csv = PortalApp.buildClassOverviewCsv([parsed.record], { level: '2', onderdeel: 'word' }, CURRICULUM);
    const dataRow = csv.slice(1).split('\r\n')[1];
    assert.ok(
      dataRow.startsWith("'=CMD|") || dataRow.startsWith("\"'=CMD|"),
      `Expected neutralized CSV row prefix, got: ${JSON.stringify(dataRow.slice(0, 32))}`
    );
    assert.equal(dataRow.includes('\u0001'), false, 'No C0 control char may survive into CSV');

    // Direct sanitizeCsvCell checks for LF, VT, FF, NUL, SOH, DEL
    assert.equal(PortalApp.sanitizeCsvCell('\n=1+1'), '"\'\n=1+1"');
    assert.equal(PortalApp.sanitizeCsvCell('\v=1+1'), "'=1+1");
    assert.equal(PortalApp.sanitizeCsvCell('\f=1+1'), "'=1+1");
    assert.equal(PortalApp.sanitizeCsvCell('\u0001=1+1'), "'=1+1");
    assert.equal(PortalApp.sanitizeCsvCell('\u0000+2+2'), "'+2+2");
    assert.equal(PortalApp.sanitizeCsvCell('\u007f@SUM(A1)'), "'@SUM(A1)");
    assert.equal(PortalApp.sanitizeCsvCell('\ngewone tekst'), '"\'\ngewone tekst"');
  });

  it('OneDrive spotlight includes SharePoint/OneDrive tab fallback after Recycle Bin restore and spotlight CSS/JS clears sticky header', () => {
    const odRules = [
      { type: 'fileShared', fileId: 'f1' },
      { type: 'fileInFolder', fileId: 'f1', folderId: 'sp-team' },
      { type: 'fileRenamed', fileId: 'f1' },
      { type: 'versionRestored', fileId: 'f1', version: '1.0' },
    ];

    for (const rule of odRules) {
      const desc = GameCore.resolveSpotlightTarget('onedrive', rule, null);
      assert.ok(desc, `Expected descriptor for onedrive::${rule.type}`);
      assert.ok(
        desc.preconditionSelector.includes('[data-odselect="f1"]'),
        `${rule.type} must prioritize file selection first`
      );
      assert.ok(
        desc.preconditionSelector.includes('.wex-tab[data-odtab="sharepoint"]:not([aria-selected="true"])'),
        `${rule.type} must include SharePoint tab fallback`
      );
      assert.ok(
        desc.preconditionSelector.includes('.wex-tab[data-odtab="onedrive"]:not([aria-selected="true"])'),
        `${rule.type} must include Mijn bestanden tab fallback`
      );
      assert.ok(
        desc.preconditionSelector.indexOf('[data-odselect]') <
          desc.preconditionSelector.indexOf('.wex-tab[data-odtab="sharepoint"]'),
        `${rule.type} must check file selection BEFORE tab fallback`
      );
    }

    // Mock DOM on Prullenbak (0 [data-odselect] nodes, SharePoint tab unselected) -> resolves to SharePoint tab
    const sharePointTabEl = {
      className: 'wex-tab',
      disabled: false,
      hidden: false,
      classList: { contains: (c) => c === 'wex-tab' },
      getAttribute: (attr) => (attr === 'data-odtab' ? 'sharepoint' : attr === 'aria-selected' ? 'false' : null),
    };
    const recycleMockContainer = {
      querySelector(sel) {
        if (sel === '.wex-tab[data-odtab="sharepoint"]:not([aria-selected="true"])') {
          return sharePointTabEl;
        }
        return null;
      },
    };
    const resolvedRecycle = GameCore.resolveSpotlightTarget(
      'onedrive',
      { type: 'versionRestored', fileId: 'f1', version: '1.0' },
      recycleMockContainer
    );
    assert.equal(resolvedRecycle.stage, 'precondition');
    assert.equal(resolvedRecycle.element, sharePointTabEl);
    assert.ok(
      resolvedRecycle.preconditionMessage.includes('SharePoint'),
      `Expected Dutch tab guidance message, got: ${resolvedRecycle.preconditionMessage}`
    );

    // Mock DOM on SharePoint with f1 visible -> resolves to f1 file row first
    const fileRowEl = {
      className: 'wex-icon-btn wex-details-name',
      disabled: false,
      hidden: false,
      classList: { contains: () => false },
      getAttribute: () => null,
    };
    const spMockContainer = {
      querySelector(sel) {
        if (sel === '[data-odselect="f1"]') {
          return fileRowEl;
        }
        if (sel === '.wex-tab[data-odtab="onedrive"]:not([aria-selected="true"])') {
          return sharePointTabEl;
        }
        return null;
      },
    };
    const resolvedFile = GameCore.resolveSpotlightTarget(
      'onedrive',
      { type: 'versionRestored', fileId: 'f1', version: '1.0' },
      spMockContainer
    );
    assert.equal(resolvedFile.stage, 'precondition');
    assert.equal(resolvedFile.element, fileRowEl);
    assert.ok(resolvedFile.preconditionMessage.includes('Selecteer eerst het bestand'));

    // Verify spotlight scroll-margin-top in css/game-ui.css and block: 'center' in js/game-core.js
    const gameUiCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const pulseBlockMatch = gameUiCss.match(/\.o365-spotlight-pulse\s*\{[^}]*\}/);
    assert.ok(pulseBlockMatch, 'css/game-ui.css must define .o365-spotlight-pulse');
    assert.ok(
      /scroll-margin-top\s*:\s*96px\s*;/.test(pulseBlockMatch[0]),
      '.o365-spotlight-pulse must set scroll-margin-top: 96px'
    );
    assert.ok(
      /scroll-margin-bottom\s*:\s*24px\s*;/.test(pulseBlockMatch[0]),
      '.o365-spotlight-pulse must set scroll-margin-bottom: 24px'
    );

    const gameCoreSrc = fs.readFileSync(path.join(ROOT_DIR, 'js', 'game-core.js'), 'utf8');
    assert.ok(
      /spotlightEl\.scrollIntoView\(\{[\s\S]{0,160}block:\s*'center'/.test(gameCoreSrc),
      "js/game-core.js spotlightEl.scrollIntoView must use block: 'center'"
    );
  });

  it('SafeStorage.sanitizeLessonDraft catches hostile throwing getters and createSpeechHelper guards rapid same-scope stop/restart', () => {
    const { SafeStorage } = require(path.join(ROOT_DIR, 'js', 'storage.js'));
    const nowIso = new Date().toISOString();

    const hostileTop = {};
    Object.defineProperty(hostileTop, 'version', {
      enumerable: true,
      get() {
        throw new Error('hostile version getter');
      },
    });
    assert.equal(SafeStorage.sanitizeLessonDraft(hostileTop), null);

    const hostileMissions = {};
    Object.defineProperty(hostileMissions, 'm1', {
      enumerable: true,
      get() {
        throw new Error('hostile mission getter');
      },
    });
    assert.equal(
      SafeStorage.sanitizeLessonDraft({
        version: 1,
        savedAt: nowIso,
        missions: hostileMissions,
      }),
      null
    );

    const hostileEntry = {};
    Object.defineProperty(hostileEntry, 'completed', {
      enumerable: true,
      get() {
        throw new Error('hostile completed getter');
      },
    });
    assert.equal(
      SafeStorage.sanitizeLessonDraft({
        version: 1,
        savedAt: nowIso,
        missions: { m1: hostileEntry },
      }),
      null
    );

    // createSpeechHelper rapid same-scope stop/restart race guard
    const spokenUtterances = [];
    const mockWin = {
      speechSynthesis: {
        speak(u) {
          spokenUtterances.push(u);
        },
        cancel() {},
        getVoices() {
          return [];
        },
      },
      SpeechSynthesisUtterance: function MockUtterance(text) {
        this.text = text;
        this.lang = '';
        this.rate = 1;
        this.onend = null;
        this.onerror = null;
      },
    };

    const helper = GameCore.createSpeechHelper(mockWin);
    const scopeHistory = [];
    helper.onStateChange((s) => scopeHistory.push(s));

    assert.equal(helper.speak('Eerste opdracht', { scope: 'briefing' }), true);
    assert.equal(helper.getActiveScope(), 'briefing');
    const firstUtter = spokenUtterances[0];

    // Stop and immediately restart the SAME scope before stale firstUtter.onerror arrives
    helper.stop();
    assert.equal(helper.getActiveScope(), '');
    assert.equal(helper.speak('Tweede opdracht', { scope: 'briefing' }), true);
    assert.equal(helper.getActiveScope(), 'briefing');
    const secondUtter = spokenUtterances[1];

    // Late async onerror & onend from cancelled first utterance MUST NOT clear activeScope
    firstUtter.onerror();
    firstUtter.onend();
    assert.equal(helper.getActiveScope(), 'briefing', 'Stale onerror/onend must not clear active speech scope');
    assert.equal(helper.isSpeaking('briefing'), true);

    // Genuine onend from current utterance clears activeScope cleanly
    secondUtter.onend();
    assert.equal(helper.getActiveScope(), '');
    assert.equal(helper.isSpeaking(), false);
    assert.deepEqual(scopeHistory, ['briefing', '', 'briefing', '']);
  });
});

// =============================================================================
// Round 10: Windows 11 WorkplaceClipboard, Vrije Oefenwerkplaats (Sandbox),
// Debrief Workplace Norm Comparison & Topbar/Sidebar Polish
// =============================================================================
describe('Round 10: WorkplaceClipboard, Sandbox Mode, Debrief Norm Comparison & Topbar/Sidebar Polish', () => {
  it('WorkplaceClipboard manages in-memory deduplicated history (max 8 items, max 600 chars), notifications, and editable paste', () => {
    const clip = GameCore.WorkplaceClipboard;
    assert.ok(clip && typeof clip.copy === 'function', 'GameCore.WorkplaceClipboard must be exported');
    clip.clear();
    assert.deepEqual(clip.getItems(), []);

    const events = [];
    const unsubscribe = clip.subscribe((action, entry) => {
      events.push({ action, text: entry ? entry.text : '' });
    });

    assert.equal(clip.copy('   ', 'Word'), null, 'Blank text must not create a clipboard item');

    const longText = 'A'.repeat(750);
    const e1 = clip.copy(longText, 'Word');
    assert.ok(e1 && e1.text.length === 600, 'Clipboard item text must be capped at 600 characters');
    assert.equal(e1.sourceLabel, 'Word');

    for (let i = 1; i <= 9; i += 1) {
      clip.copy('Fragment ' + i, 'Excel');
    }
    const items = clip.getItems();
    assert.equal(items.length, 8, 'Clipboard history must retain at most 8 items');
    assert.equal(items[0].text, 'Fragment 9', 'Newest copied item must appear first');

    // Re-copying an existing item deduplicates and promotes it to the top
    clip.copy('Fragment 4', 'Teams');
    assert.equal(clip.getItems()[0].text, 'Fragment 4');
    assert.equal(clip.getItems()[0].sourceLabel, 'Teams');
    assert.equal(clip.getItems().length, 8);

    // Paste into <input> splices at selection range and dispatches input + change
    const fired = [];
    const mockInput = {
      tagName: 'INPUT',
      type: 'text',
      disabled: false,
      readOnly: false,
      value: 'Hallo !',
      selectionStart: 6,
      selectionEnd: 6,
      focus() {},
      setSelectionRange(s, e) {
        this.selectionStart = s;
        this.selectionEnd = e;
      },
      dispatchEvent(ev) {
        fired.push(ev.type);
      },
    };
    assert.equal(clip.pasteText(mockInput, 'ROCvA'), true);
    assert.equal(mockInput.value, 'Hallo ROCvA!');
    assert.ok(fired.includes('input') && fired.includes('change'), 'pasteText must dispatch input and change');

    // Paste into contenteditable appends with clean whitespace separation
    const mockEditable = {
      tagName: 'DIV',
      isContentEditable: true,
      textContent: 'Eerste zin.',
      getAttribute(attr) {
        return attr === 'contenteditable' ? 'true' : null;
      },
      focus() {},
      dispatchEvent() {},
    };
    assert.equal(clip.pasteText(mockEditable, 'Tweede zin.'), true);
    assert.equal(mockEditable.textContent, 'Eerste zin. Tweede zin.');

    // Reject disabled/readonly targets
    assert.equal(clip.pasteText({ tagName: 'INPUT', disabled: true, value: '' }, 'X'), false);

    unsubscribe();
    const countBeforeClear = events.length;
    clip.clear();
    assert.equal(clip.getItems().length, 0);
    assert.equal(events.length, countBeforeClear, 'Unsubscribed listener must not receive further events');
  });

  it('SANDBOX_APPS and buildSandboxLesson produce valid 90-minute Sandbox workspaces for all 8 engines without polluting CURRICULUM.LESSONS', () => {
    assert.equal(CURRICULUM.LESSONS.length, 125, 'CURRICULUM.LESSONS must remain strictly 125 lessons');
    assert.equal(Array.isArray(GameCore.SANDBOX_APPS) && GameCore.SANDBOX_APPS.length, 8);

    const expectedEngines = ['word', 'excel', 'powerpoint', 'outlook', 'onedrive', 'teams', 'productivity', 'security-ai'];
    for (const eng of expectedEngines) {
      const lesson = GameCore.buildSandboxLesson(eng, { fileName: 'Stageplan_Westpoort.docx' });
      assert.ok(lesson, `buildSandboxLesson('${eng}') must return a lesson definition`);
      assert.equal(lesson.isSandbox, true);
      assert.equal(lesson.primaryEngine, eng);
      assert.equal(lesson.durationMinutes, 90);
      assert.equal(GameCore.validateLesopbouw(lesson.lesopbouw).valid, true);
      assert.equal(Array.isArray(lesson.missions) && lesson.missions.length, 1);
      assert.equal(lesson.missions[0].engine, eng);
    }

    assert.equal(GameCore.buildSandboxLesson(''), null);
    assert.equal(GameCore.buildSandboxLesson('onbekend'), null);
    assert.equal(GameCore.buildSandboxLesson(null), null);
  });

  it('buildWorkplaceNormComparison contrasts student execution against BPV & Microsoft 365 workplace standards', () => {
    const lessonDef = {
      id: 'n2-excel-w1',
      level: 2,
      week: 1,
      onderdeel: 'excel',
      primaryEngine: 'excel',
      mosRefs: ['MO-200'],
      digCompRefs: ['3.1', '2.3'], // 2.3 is forbidden NVT and must be filtered out
      missions: [
        {
          id: 'm1',
          title: 'Begroting opstellen',
          engine: 'excel',
          checklist: [
            { id: 'c1', label: 'SOM-formule ingevoerd' },
            { id: 'c2', label: 'Valutanotatie toegepast' },
          ],
        },
      ],
    };

    const state = GameCore.createShellState(lessonDef, { isEmbed: false, isLocked: false }, 'guided');
    const initialCmp = GameCore.buildWorkplaceNormComparison(state, lessonDef);
    assert.equal(initialCmp.engine, 'excel');
    assert.equal(initialCmp.meetsNorm, false);
    assert.equal(initialCmp.student.stepsLabel, '0/2');
    assert.ok(initialCmp.workplace.criteria.length >= 3);
    assert.ok(initialCmp.workplace.standards.includes('MO-200'));
    assert.ok(initialCmp.workplace.standards.includes('MBO Raad 3.1'));
    assert.ok(!initialCmp.workplace.standards.some((s) => s.includes('2.3')), 'Forbidden NVT DigComp code must be filtered out');

    GameCore.applyChecklistUpdate(state, 'm1', { c1: true, c2: true });
    GameCore.applyMissionCompletion(state, 'm1', 'Begroting voltooid');
    const passedCmp = GameCore.buildWorkplaceNormComparison(state, lessonDef);
    assert.equal(passedCmp.meetsNorm, true);
    assert.equal(passedCmp.student.stepsLabel, '2/2');
    assert.equal(passedCmp.student.score, 100);
    assert.ok(passedCmp.student.masteredItems.some((item) => item.includes('Begroting opstellen')));
  });

  it('enforces 1440px topbar breakpoint, single collapsed-sidebar toggle, and clean .no-print Sandbox launchers on index.html and docent.html', () => {
    const gameCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');

    assert.ok(gameCss.includes('@media (min-width: 1440px)'), 'css/game-ui.css must use 1440px single-row topbar breakpoint');
    assert.ok(gameCss.includes('@media (max-width: 1439px)'), 'css/game-ui.css must use 1439px 2-row topbar breakpoint for Chromebooks');
    assert.ok(!gameCss.includes('@media (min-width: 1120px)'), 'css/game-ui.css must not retain cramped 1120px topbar breakpoint');
    assert.ok(
      gameCss.includes('#app[data-sidebar-collapsed="true"] .mission-tabs-row [data-action="toggle-sidebar"]'),
      'css/game-ui.css must hide duplicate toggle-sidebar button in .mission-tabs-row when sidebar is collapsed'
    );

    for (const [name, html] of [['index.html', indexHtml], ['docent.html', docentHtml]]) {
      for (const eng of ['word', 'excel', 'powerpoint', 'outlook', 'onedrive', 'teams', 'productivity', 'security-ai']) {
        assert.ok(
          html.includes(`data-sandbox-app="${eng}"`) && html.includes(`les.html?sandbox=${eng}`),
          `${name} must render Sandbox launcher card for ${eng}`
        );
      }
    }
  });
});

// =============================================================================
// Round 10 (R10-5): Full Curriculum Audit, Sandbox Presets/Persistence,
// Clipboard Chrome Filtering, Live Werkpleknorm, Portal/Docent/Embed & Plan
// =============================================================================
describe('Round 10 (R10-5): Curriculum Optimization, Sandbox Presets, Live Werkpleknorm & Portal/Docent/Embed', () => {
  it('buildWorkplaceNormStatus accurately reports ok, warn, and recover margins around the 80% norm', () => {
    const s0 = GameCore.buildWorkplaceNormStatus(0);
    assert.equal(s0.status, 'ok');
    assert.equal(s0.maxScore, 100);
    assert.equal(s0.remainingMargin, 4);

    const s3 = GameCore.buildWorkplaceNormStatus(3);
    assert.equal(s3.status, 'warn');
    assert.equal(s3.maxScore, 85);
    assert.equal(s3.remainingMargin, 1);

    const s4 = GameCore.buildWorkplaceNormStatus(4);
    assert.equal(s4.status, 'warn');
    assert.equal(s4.maxScore, 80);
    assert.equal(s4.remainingMargin, 0);

    const s5 = GameCore.buildWorkplaceNormStatus(5);
    assert.equal(s5.status, 'recover');
    assert.equal(s5.maxScore, 75);
    assert.equal(s5.remainingMargin, 0);
  });

  it('SANDBOX_PRESETS, getSandboxPresetsForEngine, and mergeSandboxStateIntoConfig preserve edits across all 8 engines', () => {
    const engines = ['word', 'excel', 'powerpoint', 'outlook', 'onedrive', 'teams', 'productivity', 'security-ai'];
    for (const eng of engines) {
      const presets = GameCore.getSandboxPresetsForEngine(eng);
      assert.ok(Array.isArray(presets) && presets.length >= 2, `Expected >=2 sandbox presets for ${eng}`);
      for (const p of presets) {
        const lesson = GameCore.buildSandboxLesson(eng, { preset: p.id });
        assert.ok(lesson && lesson.isSandbox === true, `Sandbox preset ${eng}:${p.id} must build a sandbox lesson`);
        assert.equal(lesson.missions.length, 1);
        assert.equal(lesson.missions[0].checklist.length, 3, `Sandbox ${eng}:${p.id} must expose 3 suggestion tasks`);
      }
    }

    const mergedWord = GameCore.mergeSandboxStateIntoConfig(
      'word',
      { docTitle: 'Oud.docx', blocks: [{ id: 'b1', text: 'Oud' }] },
      { docTitle: 'Stageplan_Nieuw.docx', blocks: [{ id: 'b1', text: 'Bijgewerkt' }] }
    );
    assert.equal(mergedWord.docTitle, 'Stageplan_Nieuw.docx');
    assert.equal(mergedWord.blocks[0].text, 'Bijgewerkt');
  });

  it('excludes Excel namebox and search chrome inputs from clipboard paste target resolution', () => {
    const namebox = {
      tagName: 'INPUT',
      type: 'text',
      disabled: false,
      readOnly: false,
      getAttribute(attr) { return attr === 'data-xinput' ? 'namebox' : null; },
    };
    const searchInput = {
      tagName: 'INPUT',
      type: 'search',
      disabled: false,
      readOnly: false,
      getAttribute(attr) { return attr === 'type' ? 'search' : null; },
    };
    const formulaInput = {
      tagName: 'INPUT',
      type: 'text',
      disabled: false,
      readOnly: false,
      isConnected: true,
      getAttribute(attr) { return attr === 'data-xinput' ? 'formula' : null; },
    };

    assert.equal(GameCore.isExcludedClipboardChromeInput(namebox), true);
    assert.equal(GameCore.isExcludedClipboardChromeInput(searchInput), true);
    assert.equal(GameCore.isExcludedClipboardChromeInput(formulaInput), false);

    const mockHost = {
      contains(el) { return el === formulaInput || el === namebox; },
      querySelectorAll(sel) {
        return sel === '[data-xinput="formula"]' ? [formulaInput] : [];
      },
    };
    assert.equal(
      GameCore.resolveClipboardPasteTarget(mockHost, namebox),
      formulaInput,
      'resolveClipboardPasteTarget must skip namebox and fall back to formula bar'
    );
  });

  it('PortalApp supports Canvas assignment HTML, 5-week module links, in-memory demo class bottlenecks, and smart module CTAs', () => {
    const lesson = CURRICULUM.getLesson('n2-excel-w1');
    const modLessons = CURRICULUM.getLessonsByModule(2, 'excel');

    const canvasHtml = PortalApp.buildCanvasAssignmentHtml({
      lesson,
      baseUrl: 'https://meuwsene-rocva.github.io/Office365vaardigheden/',
      height: 820,
      mode: 'standalone',
    });
    assert.ok(canvasHtml.includes('<iframe'), 'Canvas assignment HTML must include iframe embed');
    assert.ok(canvasHtml.includes('80%'), 'Canvas assignment HTML must state 80% workplace norm');
    assert.ok(canvasHtml.includes(lesson.title), 'Canvas assignment HTML must include lesson title');

    const weekLinks = PortalApp.buildModuleWeekLinksText(modLessons, {
      baseUrl: 'https://meuwsene-rocva.github.io/Office365vaardigheden/',
      mode: 'standalone',
    });
    for (let w = 1; w <= 5; w += 1) {
      assert.ok(weekLinks.includes(`Week ${w}`), `Module pack text must include Week ${w}`);
    }

    const demoBackups = PortalApp.buildDemoClassBackups();
    assert.equal(demoBackups.length, 3, 'Demo class must provide 3 realistic student backups');
    const parsed = demoBackups.map((d) => PortalApp.parseStudentBackupForClass(d.payload, d.fileName, CURRICULUM));
    assert.ok(parsed.every((p) => p && p.ok === true), 'All 3 demo student backups must parse cleanly');
    const overview = PortalApp.computeClassOverview(
      parsed.map((p) => p.record),
      { level: 'alle', onderdeel: 'alle' },
      CURRICULUM
    );
    assert.equal(overview.kpis.studentCount, 3);
    assert.ok(Array.isArray(overview.bottlenecks) && overview.bottlenecks.length >= 1, 'Demo class must surface at least 1 bottleneck lesson');
    assert.ok(Array.isArray(overview.recurringAttentionPoints) && overview.recurringAttentionPoints.length >= 1, 'Demo class overview must expose recurringAttentionPoints');

    // Smart CTA: draft > retry > unstarted > exam > completed
    const store = createStorage(null);
    const startCta = PortalApp.resolveModuleSmartCta(modLessons, store);
    assert.equal(startCta.kind, 'start');
    assert.equal(startCta.lesson.id, 'n2-excel-w1');

    store.saveLessonResult('n2-excel-w1', { score: 65, passed: false, errors: 7, completedMissions: 3, totalMissions: 3 });
    const retryCta = PortalApp.resolveModuleSmartCta(modLessons, store);
    assert.equal(retryCta.kind, 'retry');
    assert.equal(retryCta.lesson.id, 'n2-excel-w1');
  });

  it('enforces Round 10 curriculum hygiene (125/125 3-tip spiekbriefje, 0 official-cert phrasing, synced lesopbouw, OPTIMALISATIEPLAN.md & CSS classes)', () => {
    const dataDir = path.join(ROOT_DIR, 'js', 'data');
    const currById = Object.fromEntries(CURRICULUM.LESSONS.map((l) => [l.id, l]));
    let totalChecks = 0;

    for (const file of fs.readdirSync(dataDir).filter((f) => f.endsWith('.js')).sort()) {
      const lessons = require(path.join(dataDir, file));
      for (const l of lessons) {
        assert.equal(
          Array.isArray(l.spiekbriefje) && l.spiekbriefje.length,
          3,
          `${l.id} must have exactly 3 mission-linked spiekbriefje tips`
        );
        assert.equal(
          /offici(?:ee|ë)le?\s+(?:mos-?)?certificaat/i.test(JSON.stringify(l)),
          false,
          `${l.id} must use A4 PDF-oefencertificaat instead of officieel certificaat`
        );
        assert.deepEqual(
          l.lesopbouw,
          currById[l.id].lesopbouw,
          `${l.id} lesopbouw must stay 100% synced with js/curriculum-index.js`
        );
        for (const m of l.missions) {
          totalChecks += Object.keys((m.config && m.config.checks) || {}).length;
        }
      }
    }
    assert.equal(totalChecks, 814, 'Total deterministic validation rules across all 375 missions must remain exact 814');

    const planMd = fs.readFileSync(path.join(ROOT_DIR, 'OPTIMALISATIEPLAN.md'), 'utf8');
    const readmeMd = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8');
    const gameCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    assert.ok(planMd.includes('Kritische Evaluatie') && planMd.includes('Implementatieplan'));
    assert.equal(/\b(?:2\.3|2\.5|3\.4|4\.3)\b/.test(readmeMd), false, 'README.md must not list forbidden bare NVT DigComp codes');
    assert.equal(/\b(?:2\.3|2\.5|3\.4|4\.3)\b/.test(planMd), false, 'OPTIMALISATIEPLAN.md must not list forbidden bare NVT DigComp codes');
    for (const cls of [
      '.sandbox-preset-bar',
      '.mission-norm-live',
      '.mission-error-log__spotlight-btn',
      '.win11-clip-capture-btn',
      '.win11-tray-quickgrid',
      '.win11-tray-toggle',
    ]) {
      assert.ok(gameCss.includes(cls), `css/game-ui.css must define ${cls}`);
    }
  });
});

// =============================================================================
// Round 11 (Fase 2): 375/375 Werkplekterugkoppeling, BPV-Sandboxtransfer & MBO-Sectordomeinen
// =============================================================================
describe('Round 11 (Fase 2): Workplace Summaries, BPV Sandbox Transfer & MBO Sector Profiles', () => {
  it('verifies 375/375 unique workplace completionSummary values and 240/240 N3/N4 two-sentence Situatie + Doel briefings', () => {
    const dataDir = path.join(ROOT_DIR, 'js', 'data');
    const dataFiles = fs.readdirSync(dataDir).filter((f) => f.endsWith('.js')).sort();
    assert.equal(dataFiles.length, 25, 'js/data/ must keep exact 25 module files');

    let totalMissions = 0;
    let totalChecks = 0;
    let n3n4Missions = 0;
    const seenSummaries = new Set();

    for (const file of dataFiles) {
      const lessons = require(path.join(dataDir, file));
      for (const lesson of lessons) {
        for (const m of lesson.missions) {
          totalMissions += 1;
          totalChecks += Object.keys((m.config && m.config.checks) || {}).length;
          const summary = m.config && typeof m.config.completionSummary === 'string'
            ? m.config.completionSummary.trim()
            : '';
          const minLen = lesson.level >= 2 && lesson.week <= 4 ? 60 : 40;
          assert.ok(
            summary.length >= minLen,
            `${m.id} must have a rich workplace config.completionSummary (>= ${minLen} chars), got ${summary.length}`
          );
          assert.equal(
            seenSummaries.has(summary),
            false,
            `${m.id} must have a unique mission-specific completionSummary`
          );
          seenSummaries.add(summary);

          if (lesson.level === 3 || lesson.level === 4) {
            n3n4Missions += 1;
            const parsed = GameCore.parseWerkopdracht(m, lesson);
            assert.ok(
              parsed.situatie && parsed.situatie.length >= 20,
              `${m.id} (N${lesson.level}) must parse a rich Situatie opener`
            );
            assert.notEqual(
              parsed.situatie.trim(),
              String(lesson.subtitle || '').trim(),
              `${m.id} (N${lesson.level}) Situatie must come from its own two-sentence briefing, not subtitle fallback`
            );
            assert.ok(
              parsed.doel && parsed.doel.length >= 20,
              `${m.id} (N${lesson.level}) must retain a concrete Doel sentence`
            );
          }
        }
      }
    }

    assert.equal(totalMissions, 375, 'Must verify all 375 missions');
    assert.equal(seenSummaries.size, 375, 'All 375 missions must have unique completionSummary entries');
    assert.equal(n3n4Missions, 240, 'Must verify all 240 N3/N4 missions');
    assert.equal(totalChecks, 814, 'All 814 deterministic validation rules must remain intact');
  });

  it('verifies all 8 Sandbox BPV-Stageproduct presets start at 0/3 across all 5 sectors and solve cleanly to 3/3 in their real engines', () => {
    const SectorProfiles = require(path.join(ROOT_DIR, 'js', 'sector-profiles.js'));
    require(path.join(ROOT_DIR, 'js', 'engines', 'excel-formula.js'));
    const engines = {
      word: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-word.js')),
      excel: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-excel.js')),
      powerpoint: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-powerpoint.js')),
      outlook: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-outlook.js')),
      onedrive: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-onedrive.js')),
      teams: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-teams.js')),
      productivity: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-productivity.js')),
      'security-ai': require(path.join(ROOT_DIR, 'js', 'engines', 'engine-security-ai.js')),
    };

    const solvers = {
      word(st) {
        st.blocks[0].style = 'heading1';
        st.tables.push({ id: 't1', headers: ['Taak', 'Uren'], rows: [['Overleg', '4'], ['Verslag', '4']] });
        st.pageNumbers = true;
      },
      excel(st) {
        st.cells.B7 = { raw: '=SOM(B2:B6)', format: 'general' };
        st.cells.B8 = { raw: '=GEMIDDELDE(B2:B6)', format: 'general' };
        st.cells.C2.format = 'currency';
      },
      powerpoint(st) {
        st.slides[0].title = 'BPV Eindpresentatie Westpoort';
        st.slides[0].notes = 'Welkom bij mijn BPV eindpresentatie voor mijn praktijkopleider.';
        st.slides[1].objects.find((o) => o.type === 'image').altText = 'Foto van mijn stagewerkplek op de afdeling';
      },
      outlook(st) {
        st.signature = 'Met vriendelijke groet, Student Westpoort';
        st.sentMessages.push({
          to: 'f.elidrissi@rocva-stage.nl',
          bcc: '',
          subject: 'Bevestiging BPV-eindgesprek',
          body: 'Akkoord!',
          useSignature: true,
        });
        st.events.push({
          id: 'ev2',
          title: 'BPV Eindgesprek',
          date: '2026-06-22',
          time: '14:00',
          room: '',
          attendees: 'f.elidrissi@rocva-stage.nl',
          teamsLink: true,
          recurring: false,
        });
      },
      onedrive(st) {
        st.folders.push({ id: 'f-bewijs', name: '03_Bewijsstukken', area: 'onedrive', parentId: 'root' });
        st.files[0].name = 'BPV_Stageverslag_definitief.docx';
        st.files[0].share.scope = 'org';
      },
      teams(st) {
        st.threads.push({
          id: 'th2',
          channelId: 'bpv',
          author: 'Student',
          type: 'post',
          text: '@Praktijkopleider Mijn BPV-update staat klaar.',
          replies: [],
        });
        st.files[0].edited = true;
        st.meeting.joined = true;
        st.meeting.micMuted = true;
      },
      productivity(st) {
        st.onenote.sections[0].pages[0].tags.push('Taak');
        st.forms.questions.push({ id: 'q2', text: 'Wat is een leerpunt?', qType: 'text', required: true });
        st.planner.cards[0].bucketId = 'done';
      },
      'security-ai'(st) {
        st.avg.spans.forEach((s) => {
          if (s.isPii) {
            s.redacted = true;
          }
        });
        st.avg.verified = true;
        st.copilot.aiLabelAdded = true;
      },
    };

    const sectorIds = SectorProfiles.SECTOR_PROFILES.map((p) => p.id);
    assert.deepEqual(sectorIds, ['algemeen', 'techniek-logistiek', 'zorg-welzijn', 'economie-retail', 'ict-creatief']);

    for (const eng of Object.keys(engines)) {
      const presets = GameCore.getSandboxPresetsForEngine(eng);
      assert.ok(
        presets.some((p) => p.id === 'bpv' && p.label.includes('BPV')),
        `${eng} must expose a bpv preset in getSandboxPresetsForEngine`
      );
      const bpvCard = GameCore.getSandboxBpvCard(eng, 'zorg-welzijn');
      assert.ok(bpvCard && bpvCard.title && bpvCard.deliverable, `${eng} must provide a BPV transfer card`);
      assert.equal(bpvCard.prompts.length, 3, `${eng} BPV card must provide 3 stagegesprek prompts`);

      for (const sec of sectorIds) {
        const lesson = GameCore.buildSandboxLesson(eng, { preset: 'bpv', sector: sec });
        assert.equal(lesson.sandboxPreset, 'bpv');
        const m = lesson.missions[0];
        const st = engines[eng].createInitialState(m.config);
        const ev0 = engines[eng].evaluateMission(st, m.config);
        const sm0 = ev0.statusMap || ev0;
        assert.equal(Object.keys(sm0).length, 3, `${eng} (${sec}) BPV preset must define 3 checks`);
        assert.equal(
          Object.values(sm0).filter(Boolean).length,
          0,
          `${eng} (${sec}) BPV preset must start with 0/3 checks passed`
        );
      }

      const solveLesson = GameCore.buildSandboxLesson(eng, { preset: 'bpv', sector: 'techniek-logistiek' });
      const solveMission = solveLesson.missions[0];
      const solveState = engines[eng].createInitialState(solveMission.config);
      solvers[eng](solveState);
      const ev1 = engines[eng].evaluateMission(solveState, solveMission.config);
      const sm1 = ev1.statusMap || ev1;
      assert.equal(
        Object.values(sm1).every(Boolean),
        true,
        `${eng} BPV preset must solve cleanly to 3/3`
      );
    }
  });

  it('verifies SectorProfiles API, SafeStorage round-trip/reset, byte-identical algemeen embed URLs, and HTML/CSS guardrails', () => {
    const SectorProfiles = require(path.join(ROOT_DIR, 'js', 'sector-profiles.js'));
    assert.equal(SectorProfiles.normalizeSectorId('unknown'), 'algemeen');
    assert.equal(SectorProfiles.normalizeSectorId('ZORG-WELZIJN'), 'zorg-welzijn');
    assert.equal(SectorProfiles.getSectorContextForEngine('algemeen', 'word'), null);

    const allEngines = ['word', 'excel', 'powerpoint', 'outlook', 'onedrive', 'teams', 'productivity', 'security-ai'];
    for (const sec of ['techniek-logistiek', 'zorg-welzijn', 'economie-retail', 'ict-creatief']) {
      for (const eng of allEngines) {
        const ctx = SectorProfiles.getSectorContextForEngine(sec, eng);
        assert.ok(ctx && ctx.company && ctx.docExample && ctx.qualityFocus && ctx.bpvQuestion, `${sec}/${eng} must provide full context`);
      }
    }

    assert.equal(
      SectorProfiles.applySectorToUrl('les.html?sandbox=word', 'algemeen'),
      'les.html?sandbox=word',
      'algemeen must leave URLs byte-identical'
    );
    assert.equal(
      SectorProfiles.applySectorToUrl('les.html?sandbox=word', 'zorg-welzijn'),
      'les.html?sandbox=word&sector=zorg-welzijn'
    );
    assert.equal(
      SectorProfiles.applySectorToUrl('javascript:alert(1)', 'zorg-welzijn'),
      '',
      'applySectorToUrl must block javascript: URLs'
    );

    const store = createStorage(createMockBackend());
    assert.equal(SectorProfiles.getActiveSector(store, ''), 'algemeen');
    SectorProfiles.saveActiveSector(store, 'economie-retail');
    assert.equal(SectorProfiles.getActiveSector(store, ''), 'economie-retail');
    assert.equal(SectorProfiles.getActiveSector(store, '?sector=ict-creatief'), 'ict-creatief');
    store.resetAll();
    assert.equal(SectorProfiles.getActiveSector(store, ''), 'algemeen', 'resetAll must clear saved sector_profile');

    const sampleLesson = CURRICULUM.getLesson('n2-excel-w1');
    const baseDefault = PortalApp.buildLessonEmbedUrl(sampleLesson, '', 'standalone', false);
    const algDefault = PortalApp.buildLessonEmbedUrl(sampleLesson, '', 'standalone', false, 'algemeen');
    assert.equal(algDefault, baseDefault, 'Default algemeen embed URL must be 100% byte-identical');
    assert.equal(algDefault.includes('sector='), false);
    const zorgPlayer = PortalApp.buildLessonEmbedUrl(sampleLesson, '', 'player', false, 'zorg-welzijn');
    assert.equal(zorgPlayer, 'les.html?id=n2-excel-w1&embed=true&lock=1&sector=zorg-welzijn');

    // HTML & CSS structural invariants
    for (const page of ['index.html', 'docent.html', 'embed.html', 'les.html']) {
      const html = fs.readFileSync(path.join(ROOT_DIR, page), 'utf8');
      const secPos = html.indexOf('src="js/sector-profiles.js"');
      assert.ok(secPos !== -1, `${page} must load js/sector-profiles.js`);
      const nextScript = page === 'les.html' ? 'src="js/game-core.js"' : 'src="js/portal.js"';
      assert.ok(secPos < html.indexOf(nextScript), `${page} must load js/sector-profiles.js before ${nextScript}`);
    }

    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');
    const embedSelects = (embedHtml.match(/<select\b/gi) || []).length;
    assert.equal(embedSelects, 4, 'embed.html must preserve exact 4 <select> controls');
    assert.ok(embedHtml.indexOf('src="js/qr-svg.js"') < embedHtml.indexOf('src="js/portal.js"'));

    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const beforeLesplannen = docentHtml.slice(0, docentHtml.indexOf('id="lesplannen-overzicht"'));
    assert.equal((beforeLesplannen.match(/<select\b/gi) || []).length, 0, 'docent.html must keep 0 <select> elements before #lesplannen-overzicht');

    const gameCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');
    const portalCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'portal.css'), 'utf8');
    for (const [name, css] of [['game-ui.css', gameCss], ['portal.css', portalCss]]) {
      assert.equal(/url\s*\(/i.test(css), false, `${name} must contain zero url() calls`);
      assert.equal(/@import\b/i.test(css), false, `${name} must contain zero @import rules`);
    }
    assert.ok(gameCss.includes('#app[data-sandbox-bpv-print="true"] [data-panel="sandbox-bpv-print"]'));
    assert.ok(portalCss.includes('.sector-pill[aria-pressed="true"]'));
    assert.ok(portalCss.includes('.sandbox-bpv-chip'));
  });
});

// =============================================================================
// 13. Round 12 (Fase 3): Adaptieve Instapscan, Variant B (25/25) & Governance
// =============================================================================
describe('Round 12 (Fase 3): Adaptieve 15-Minuten Instapscan, Parallelle Praktijkproef Variant B (25/25) & Governance', () => {
  it('verifies Instapscan 8 micro-tasks, NL/EN Excel formula, filename hygiene, AVG PII scrub, N1-N4 placement, Keuzedelen & SafeStorage reset', () => {
    const Instapscan = require(path.join(ROOT_DIR, 'js', 'instapscan.js'));
    assert.equal(Instapscan.SCAN_TASKS.length, 8, 'Instapscan must define 8 micro-tasks across all 8 apps');

    const slugs = Instapscan.SCAN_TASKS.map((t) => t.slug);
    assert.deepEqual(slugs, [
      'word',
      'excel',
      'powerpoint',
      'outlook',
      'onedrive-sharepoint',
      'teams',
      'onenote-forms-planner',
      'veilig-ai',
    ]);

    // Real NL/EN Excel formula evaluator (anti-hardcoding)
    assert.equal(Instapscan.evaluateExcelSumFormula('=SOM(B2:B4)'), true);
    assert.equal(Instapscan.evaluateExcelSumFormula('=SUM(B2:B4)'), true);
    assert.equal(Instapscan.evaluateExcelSumFormula('=som( $b$2 : $b$4 )'), true);
    assert.equal(Instapscan.evaluateExcelSumFormula('=SOM(B2;B3;B4)'), true);
    assert.equal(Instapscan.evaluateExcelSumFormula('=450'), false);
    assert.equal(Instapscan.evaluateExcelSumFormula('450'), false);
    assert.equal(Instapscan.evaluateExcelSumFormula('=SOM(A1:A3)'), false);

    // Clean OneDrive filename hygiene evaluator
    assert.equal(Instapscan.evaluateCleanFilename('2026_Stageverslag_v2.docx'), true);
    assert.equal(Instapscan.evaluateCleanFilename('Stageverslag_2026-def.pdf'), true);
    assert.equal(Instapscan.evaluateCleanFilename('stage verslag oud.docx'), false);
    assert.equal(Instapscan.evaluateCleanFilename('Stageverslag_oud_2026.docx'), false);
    assert.equal(Instapscan.evaluateCleanFilename('stage 2026.docx'), false);
    assert.equal(Instapscan.evaluateCleanFilename('a.txt'), false);

    // Interactive AVG PII scrub evaluator
    const secTask = Instapscan.getTaskById('scan-security-ai');
    assert.ok(secTask && secTask.step2 && Array.isArray(secTask.step2.tokens));
    assert.equal(Instapscan.evaluatePiiScrub(['naam', 'bsn', 'tel'], secTask.step2.tokens), true);
    assert.equal(Instapscan.evaluatePiiScrub(['naam', 'bsn'], secTask.step2.tokens), false);
    assert.equal(Instapscan.evaluatePiiScrub(['naam', 'bsn', 'tel', 'onderwerp'], secTask.step2.tokens), false);

    // Full scoring & Keuzedeel mapping: 0/16 starter vs 16/16 advanced
    const emptyReport = Instapscan.computeScanReport({});
    assert.equal(emptyReport.totalScore, 0);
    assert.equal(emptyReport.maxScore, 16);
    assert.equal(emptyReport.overallLevel, 1);
    assert.equal(emptyReport.keuzedelen.basis.readinessPct, 0);
    assert.equal(emptyReport.keuzedelen.gevorderd.readinessPct, 0);

    const perfectAnswers = {};
    for (const task of Instapscan.SCAN_TASKS) {
      let s1 = task.step1.expected || '';
      let s2 = task.step2.expected || '';
      if (task.step1.kind === 'formula-input') {
        s1 = '=SOM(B2:B4)';
      } else if (task.step1.kind === 'filename-input') {
        s1 = '2026_Stageverslag_v2.docx';
      }
      if (task.step2.kind === 'pii-scrub') {
        s2 = task.step2.tokens.filter((tok) => tok.isPii).map((tok) => tok.id);
      }
      perfectAnswers[task.id] = { step1: s1, step2: s2 };
    }
    const fullReport = Instapscan.computeScanReport(perfectAnswers);
    assert.equal(fullReport.totalScore, 16);
    assert.equal(fullReport.maxScore, 16);
    assert.equal(fullReport.overallLevel, 4);
    assert.equal(fullReport.keuzedelen.basis.readinessPct, 100);
    assert.equal(fullReport.keuzedelen.gevorderd.readinessPct, 100);
    assert.equal(fullReport.perApp.length, 8);
    assert.ok(fullReport.perApp.every((row) => row.recommendedLevel === 4 && row.recommendedLessonId));

    // SafeStorage round-trip & resetAll cleanup (zero edits to js/storage.js)
    const store = createStorage(createMockBackend());
    assert.equal(Instapscan.loadScanState(store), null);
    Instapscan.saveScanState(store, { version: 1, completed: true, answers: perfectAnswers });
    const loaded = Instapscan.loadScanState(store);
    assert.ok(loaded && loaded.completed === true && loaded.answers['scan-excel'].step1 === '=SOM(B2:B4)');
    store.resetAll();
    assert.equal(Instapscan.loadScanState(store), null, 'resetAll must clear saved instapscan_v1 state');
  });

  it('verifies all 25/25 Week-5 ExamVariants (75 Variant-B missions) start at 0% in real engines, match Variant-A check keys/types, and all 11/11 Excel Variant-B missions solve to 100%', () => {
    const ExamVariants = require(path.join(ROOT_DIR, 'js', 'exam-variants.js'));
    require(path.join(ROOT_DIR, 'js', 'engines', 'excel-formula.js'));
    const engines = {
      word: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-word.js')),
      excel: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-excel.js')),
      powerpoint: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-powerpoint.js')),
      outlook: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-outlook.js')),
      onedrive: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-onedrive.js')),
      teams: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-teams.js')),
      productivity: require(path.join(ROOT_DIR, 'js', 'engines', 'engine-productivity.js')),
      'security-ai': require(path.join(ROOT_DIR, 'js', 'engines', 'engine-security-ai.js')),
    };

    const dataDir = path.join(ROOT_DIR, 'js', 'data');
    const dataFiles = fs.readdirSync(dataDir).filter((f) => f.endsWith('.js')).sort();
    const byId = Object.create(null);
    for (const f of dataFiles) {
      const list = require(path.join(dataDir, f));
      for (const les of list) {
        byId[les.id] = les;
      }
    }

    const week5Ids = Object.keys(byId).filter((id) => byId[id].isExam || byId[id].week === 5).sort();
    assert.equal(week5Ids.length, 25, 'Expected exactly 25 Week-5 Praktijkproef lessons');

    const excelSolvers = {
      'n1-basis-w5-m1'(st) {
        st.cells.B5 = { raw: '=SOM(B2:B4)', format: 'currency' };
      },
      'n1-basis-w5-m2'(st) {
        st.cells.B6 = { raw: '=GEMIDDELDE(B2:B4)', format: 'general' };
        st.chart = { type: 'bar', title: 'Overzicht', altText: 'Staafdiagram' };
      },
      'n2-excel-w5-m1'(st) {
        st.cells.D2 = { raw: '=B2*C2', format: 'general' };
        st.cells.D3 = { raw: '=B3*C3', format: 'general' };
        st.cells.D4 = { raw: '=B4*C4', format: 'general' };
        st.cells.D5 = { raw: '=SOM(D2:D4)', format: 'currency' };
      },
      'n2-excel-w5-m2'(st) {
        st.cells.B6 = { raw: '=GEMIDDELDE(B2:B5)', format: 'general' };
        st.cells.B7 = { raw: '=MAX(B2:B5)', format: 'general' };
      },
      'n2-excel-w5-m3'(st) {
        st.sortState = { col: 'B', dir: 'desc' };
        st.chart = { type: 'bar', title: 'Verkoopoverzicht regio', altText: 'Verkoop per vestiging' };
        st.sheetName = 'Eindoverzicht';
      },
      'n3-excel-w5-m1'(st) {
        st.cells.C2 = { raw: '=B2*$E$1', format: 'general' };
        st.cells.C3 = { raw: '=B3*$E$1', format: 'general' };
        st.cells.C4 = { raw: '=B4*$E$1', format: 'general' };
        st.cells.D2 = { raw: '=ALS(B2>=800;"Target";"Onder")', format: 'general' };
        st.cells.D4 = { raw: '=ALS(B4>=800;"Target";"Onder")', format: 'general' };
      },
      'n3-excel-w5-m2'(st) {
        st.cells.C6 = { raw: '=SOM.ALS(B2:B4;"West";C2:C4)', format: 'general' };
        st.cells.E2 = { raw: '=VERT.ZOEKEN("K12";A2:C4;3;ONWAAR)', format: 'general' };
      },
      'n3-excel-w5-m3'(st) {
        st.tableFormatted = true;
        st.conditionalFormat = true;
        st.chart = { type: 'bar', title: 'Kwartaalomzet per vestiging', altText: 'Staafdiagram van kwartaalomzet per vestiging' };
      },
      'n4-excel-w5-m1'(st) {
        st.cells.D2 = { raw: '=X.ZOEKEN("R-02";A2:A4;B2:B4)', format: 'general' };
        st.cells.E2 = { raw: '=ALS(EN(B3>=30;C3>=10);"Promoten";"Behouden")', format: 'general' };
      },
      'n4-excel-w5-m2'(st) {
        st.cells.B2 = { raw: 95, format: 'general' };
        st.dataValidation = { cell: 'B2', type: 'number', min: 1, max: 100 };
        st.goalSeek = { solved: true, targetCell: 'B5', targetValue: 290 };
      },
      'n4-excel-w5-m3'(st) {
        st.pivot = { agg: 'SUM', slicerValue: 'Oost' };
        st.sheetProtected = true;
      },
    };

    let variantBMissionCount = 0;
    let excelSolvedCount = 0;

    for (const id of week5Ids) {
      const lessonA = byId[id];
      assert.equal(ExamVariants.hasVariantB(id), true, `Missing Variant B for ${id}`);
      const lessonB = ExamVariants.applyVariantToLesson(lessonA, 'B');
      assert.equal(lessonB.examVariant, 'B');
      assert.equal(lessonB.missions.length, lessonA.missions.length);

      for (let i = 0; i < lessonA.missions.length; i += 1) {
        const mA = lessonA.missions[i];
        const mB = lessonB.missions[i];
        variantBMissionCount += 1;

        const keysA = Object.keys((mA.config && mA.config.checks) || {}).sort();
        const keysB = Object.keys((mB.config && mB.config.checks) || {}).sort();
        assert.deepEqual(keysB, keysA, `Variant B check IDs must match Variant A in ${mA.id}`);
        for (const k of keysA) {
          assert.equal(mB.config.checks[k].type, mA.config.checks[k].type, `Variant B check type must match in ${mA.id}.${k}`);
        }
        assert.notEqual(
          JSON.stringify(mA.config) + mA.briefing,
          JSON.stringify(mB.config) + mB.briefing,
          `Variant B must differ from Variant A in ${mA.id}`
        );

        const eng = engines[mB.engine];
        assert.ok(eng, `Missing engine ${mB.engine}`);
        const st0 = eng.createInitialState(mB.config);
        const ev0 = eng.evaluateMission(st0, mB.config);
        const sm0 = ev0.statusMap || ev0;
        const initialPassed = Object.values(sm0).filter(Boolean).length;
        assert.equal(initialPassed, 0, `Variant B mission ${mB.id} must start at 0% (got ${initialPassed})`);

        if (mB.engine === 'excel') {
          const solver = excelSolvers[mB.id];
          assert.ok(solver, `Missing Excel Variant B solver for ${mB.id}`);
          solver(st0);
          const ev1 = eng.evaluateMission(st0, mB.config);
          const sm1 = ev1.statusMap || ev1;
          assert.equal(
            Object.values(sm1).every(Boolean),
            true,
            `Excel Variant B mission ${mB.id} must solve to 100% (got ${JSON.stringify(sm1)})`
          );
          excelSolvedCount += 1;
        }
      }
    }

    assert.equal(variantBMissionCount, 75, 'Expected 75 Variant-B Week-5 missions');
    assert.equal(excelSolvedCount, 11, 'Expected all 11 Excel Variant-B Week-5 missions solved cleanly');

    // Verify Excel Variant B checklist labels & hints match Variant B values (never stale Variant A numbers)
    const vbN1 = ExamVariants.applyVariantToLesson(byId['n1-basis-w5'], 'B');
    assert.ok(vbN1.missions[0].checklist.find((c) => c.id === 'c1').label.includes('84'));
    assert.ok(vbN1.missions[1].checklist.find((c) => c.id === 'c1').label.includes('28'));
    const vbN3 = ExamVariants.applyVariantToLesson(byId['n3-excel-w5'], 'B');
    assert.ok(vbN3.missions[0].checklist.find((c) => c.id === 'c1').label.includes('90'));
    assert.ok(vbN3.missions[1].checklist.find((c) => c.id === 'c1').label.includes('2200'));
    assert.ok(vbN3.missions[1].checklist.find((c) => c.id === 'c2').label.includes('1050'));
    const vbN4 = ExamVariants.applyVariantToLesson(byId['n4-excel-w5'], 'B');
    assert.ok(vbN4.missions[0].checklist.find((c) => c.id === 'c1').label.includes('42'));
    assert.ok(vbN4.missions[1].checklist.find((c) => c.id === 'c2').label.includes('290'));
    assert.ok(vbN4.missions[1].hint.includes('290'));
    assert.ok(vbN4.missions[2].checklist.find((c) => c.id === 'c1').label.includes('Oost'));
    assert.ok(vbN4.missions[2].hint.includes('Oost'));

    // URL & Embed byte-identity guarantees
    assert.equal(ExamVariants.normalizeVariant('b'), 'B');
    assert.equal(ExamVariants.normalizeVariant('anything'), 'A');
    assert.equal(ExamVariants.parseVariantFromSearch('?id=n2-excel-w5&variant=B'), 'B');
    assert.equal(ExamVariants.applyVariantToUrl('les.html?id=n2-excel-w5', 'A'), 'les.html?id=n2-excel-w5');
    assert.equal(ExamVariants.applyVariantToUrl('les.html?id=n2-excel-w5', 'B'), 'les.html?id=n2-excel-w5&variant=B');
    assert.equal(ExamVariants.applyVariantToUrl('javascript:alert(1)', 'B'), '');

    const w5Lesson = CURRICULUM.getLesson('n3-excel-w5');
    const w1Lesson = CURRICULUM.getLesson('n3-excel-w1');
    const baseEmbed = PortalApp.buildLessonEmbedUrl(w5Lesson, '', 'standalone', false, 'algemeen');
    const varAEmbed = PortalApp.buildLessonEmbedUrl(w5Lesson, '', 'standalone', false, 'algemeen', 'A');
    assert.equal(varAEmbed, baseEmbed, 'Variant A embed URL must be 100% byte-identical');
    assert.equal(varAEmbed.includes('variant='), false);
    const varBPlayer = PortalApp.buildLessonEmbedUrl(w5Lesson, '', 'player', true, 'algemeen', 'B');
    assert.equal(varBPlayer, 'les.html?id=n3-excel-w5&embed=true&lock=1&mode=independent&variant=B');
    const w1WithB = PortalApp.buildLessonEmbedUrl(w1Lesson, '', 'player', false, 'algemeen', 'B');
    assert.equal(w1WithB.includes('variant='), false, 'Week 1-4 URLs must never include variant=B');
  });

  it('verifies Fase 3 HTML/CSS/Governance contracts and executes scripts/parity-check.mjs cleanly', () => {
    const { execFileSync } = require('node:child_process');
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const docentHtml = fs.readFileSync(path.join(ROOT_DIR, 'docent.html'), 'utf8');
    const embedHtml = fs.readFileSync(path.join(ROOT_DIR, 'embed.html'), 'utf8');
    const lesHtml = fs.readFileSync(path.join(ROOT_DIR, 'les.html'), 'utf8');
    const portalCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'portal.css'), 'utf8');
    const gameCss = fs.readFileSync(path.join(ROOT_DIR, 'css', 'game-ui.css'), 'utf8');

    assert.ok(indexHtml.indexOf('src="js/instapscan.js"') !== -1 && indexHtml.indexOf('src="js/instapscan.js"') < indexHtml.indexOf('src="js/portal.js"'));
    for (const [name, html, target] of [
      ['index.html', indexHtml, 'src="js/portal.js"'],
      ['docent.html', docentHtml, 'src="js/portal.js"'],
      ['embed.html', embedHtml, 'src="js/portal.js"'],
      ['les.html', lesHtml, 'src="js/game-core.js"'],
    ]) {
      const pos = html.indexOf('src="js/exam-variants.js"');
      assert.ok(pos !== -1 && pos < html.indexOf(target), `${name} must load js/exam-variants.js before ${target}`);
    }

    assert.equal((embedHtml.match(/<select\b/gi) || []).length, 4, 'embed.html must preserve exact 4 <select> controls');
    assert.ok(embedHtml.includes('data-variant-pick="B"'), 'embed.html must expose accessible Variant B pill');
    const beforeLesplannen = docentHtml.slice(0, docentHtml.indexOf('id="lesplannen-overzicht"'));
    assert.equal((beforeLesplannen.match(/<select\b/gi) || []).length, 0);

    assert.ok(portalCss.includes('body[data-instapscan-print="true"] [data-panel="instapscan-print"]'));
    assert.ok(gameCss.includes('.shell-badge--variant'));
    assert.equal(/url\s*\(/i.test(portalCss) || /@import\b/i.test(portalCss), false);
    assert.equal(/url\s*\(/i.test(gameCss) || /@import\b/i.test(gameCss), false);

    // Governance docs hygiene (zero bare NVT codes or placeholders)
    const nvtRe = new RegExp('\\b(?:' + ['2.3', '2.5', '3.4', '4.3'].map((s) => s.replace('.', '\\.')).join('|') + ')\\b');
    const phRe = /\b(?:TODO|TBD|FIXME|XXX)\b/;
    for (const docName of ['ONDERHOUDSGIDS.md', 'OPTIMALISATIEPLAN.md', 'README.md']) {
      const txt = fs.readFileSync(path.join(ROOT_DIR, docName), 'utf8');
      assert.equal(nvtRe.test(txt), false, `${docName} must not contain bare NVT codes`);
      assert.equal(phRe.test(txt), false, `${docName} must not contain placeholder markers`);
    }

    // Run zero-dependency scripts/parity-check.mjs --json
    const stdout = execFileSync(process.execPath, [path.join(ROOT_DIR, 'scripts', 'parity-check.mjs'), '--json'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    const report = JSON.parse(stdout);
    assert.equal(report.failed, 0, `parity-check.mjs reported failures: ${stdout}`);
    assert.ok(report.passed >= 10 && report.passed === report.total);
  });
});
