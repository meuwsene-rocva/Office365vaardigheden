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
