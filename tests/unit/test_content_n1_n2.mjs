import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const CURRICULUM = require('../../js/curriculum-index.js');
const ENGINES = {
  word: require('../../js/engines/engine-word.js'),
  excel: require('../../js/engines/engine-excel.js'),
  powerpoint: require('../../js/engines/engine-powerpoint.js'),
  outlook: require('../../js/engines/engine-outlook.js'),
  onedrive: require('../../js/engines/engine-onedrive.js'),
  teams: require('../../js/engines/engine-teams.js'),
  productivity: require('../../js/engines/engine-productivity.js'),
  'security-ai': require('../../js/engines/engine-security-ai.js'),
};

const NVT_RE = /(?:^|[^0-9.])(2\.3|2\.5|3\.4|4\.3)(?:[^0-9.]|$)/;
const FORBIDDEN_COPY_PATTERNS = [
  { re: /Bestanden & Tabs/i, label: 'Bestanden & Tabs' },
  { re: /tabblad\s+["']?Presenteren["']?/i, label: 'tabblad "Presenteren"' },
  { re: /Overgangen \/ Animaties/i, label: 'Overgangen / Animaties' },
  { re: /\+ Nieuw bericht/i, label: '+ Nieuw bericht' },
  { re: /100 pagina['’]s printen/i, label: "100 pagina's printen" },
];
const W5_CUSTOM_KEYS = {
  'security-ai': ['mfa', 'phishing', 'avg', 'copilot'],
  teams: ['channels', 'threads', 'files'],
  productivity: ['onenote', 'planner', 'forms'],
  powerpoint: ['slides'],
  outlook: ['emails', 'events', 'contactGroups', 'tasks'],
  onedrive: ['folders', 'files'],
};

function assertCleanStudentCopy(lesson) {
  const texts = [
    lesson.title,
    lesson.subtitle,
    ...lesson.spiekbriefje.flatMap((s) => [s.titel, s.tekst]),
    ...lesson.missions.flatMap((m) => [m.title, m.briefing, m.hint, ...m.checklist.map((c) => c.label)]),
  ];
  for (const txt of texts) {
    assert.equal(/\btf1\b/.test(txt), false, `${lesson.id} leaks internal ID tf1 in student copy: ${txt}`);
    for (const pat of FORBIDDEN_COPY_PATTERNS) {
      assert.equal(pat.re.test(txt), false, `${lesson.id} contains outdated UI copy (${pat.label}): ${txt}`);
    }
  }
}

function validatePack(relPack, expectedLevel, expectedOnderdeel) {
  const lessons = require(path.join(REPO, relPack));
  assert.equal(lessons.length, 5, `${relPack} must contain 5 weekly lessons`);
  for (let i = 0; i < 5; i += 1) {
    const l = lessons[i];
    assert.equal(l.level, expectedLevel);
    assert.equal(l.onderdeel, expectedOnderdeel);
    assert.equal(l.week, i + 1);
    assert.equal(l.isExam, i === 4);
    assert.equal(l.durationMinutes, 90);
    const totalMin = l.lesopbouw.reduce((acc, p) => acc + p.minuten, 0);
    assert.equal(totalMin, 90, `${l.id} lesopbouw must sum to 90`);
    assert.ok(l.leerdoelen.length >= 3);
    assert.ok(l.spiekbriefje.length >= 2, `${l.id} must have >=2 spiekbriefje items`);
    assert.ok(l.bpvReflectie.length >= 2);
    assert.ok(l.missions.length >= 3);
    assertCleanStudentCopy(l);
    for (const dc of l.digCompRefs) {
      assert.equal(NVT_RE.test(dc), false, `${l.id} contains forbidden NVT code: ${dc}`);
    }
    const meta = CURRICULUM.getLesson(l.id);
    assert.ok(meta, `${l.id} missing from CURRICULUM`);
    const htmlPath = path.join(REPO, meta.standaloneUrl);
    assert.ok(fs.existsSync(htmlPath), `Missing locked HTML ${meta.standaloneUrl}`);
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.ok(html.includes(`data-lesson-id="${l.id}"`));
    assert.ok(html.includes('data-locked="true"'));
    assert.ok(!html.includes('index.html'), `${meta.standaloneUrl} must not link to index.html`);

    for (const m of l.missions) {
      assert.ok(Array.isArray(m.checklist) && m.checklist.length >= 2, `${m.id} must have >=2 checklist items`);
      const chkIds = m.checklist.map((c) => c.id).sort();
      const ruleIds = Object.keys(m.config.checks || {}).sort();
      assert.deepEqual(chkIds, ruleIds, `${m.id} checklist IDs must match config.checks 1-to-1`);
      if (m.engine === 'word') {
        assert.ok(Array.isArray(m.config.blocks) && m.config.blocks.length >= 2, `${m.id} Word mission must have >=2 blocks`);
      }
      if (l.isExam) {
        assert.ok(
          typeof m.config.completionSummary === 'string' && m.config.completionSummary.trim().length >= 15,
          `${m.id} Week 5 Praktijkproef must provide workplace completionSummary`
        );
        const reqKeys = W5_CUSTOM_KEYS[m.engine];
        if (reqKeys) {
          assert.ok(
            reqKeys.some((k) => m.config && m.config[k] !== undefined),
            `${m.id} (${m.engine}) Week 5 Praktijkproef must provide custom workspace data`
          );
        }
      }
      if (m.engine === 'security-ai') {
        assert.ok(
          W5_CUSTOM_KEYS['security-ai'].some((k) => m.config && m.config[k] !== undefined),
          `${m.id} security-ai mission must provide custom workspace data`
        );
      }
      const eng = ENGINES[m.engine];
      assert.ok(eng, `Invalid engine ${m.engine}`);
      const init = eng.createInitialState(m.config);
      const res = eng.evaluateMission(init, m.config);
      assert.equal(res.allPassed, false, `${m.id} must not autocomplete initially`);
      for (const chk of m.checklist) {
        assert.equal(res.statusMap[chk.id], false, `${m.id}/${chk.id} must start false`);
      }
    }
  }
}

test('MBO Niveau 1 (5-week Basiscursus) content pack and locked HTML files', () => {
  validatePack('js/data/n1-basiscursus.js', 1, 'basis');
  const n1 = require('../../js/data/n1-basiscursus.js');
  const w5Engines = new Set(n1[4].missions.map((m) => m.engine));
  assert.ok(w5Engines.has('excel') && w5Engines.has('powerpoint'), 'n1-basis-w5 must combine excel + powerpoint');
  const w3m1 = n1[2].missions.find((m) => m.id === 'n1-basis-w3-m1');
  assert.ok(w3m1 && !w3m1.briefing.includes('"Vet" of een opsomming'), 'n1-basis-w3-m1 briefing must match bullet validator');
});

test('MBO Niveau 2 (8 onderdelen x 5 weken = 40 lessons) content packs and locked HTML files', () => {
  for (const slug of CURRICULUM.CANONICAL_SLUGS) {
    validatePack(`js/data/n2-${slug}.js`, 2, slug);
  }
  const n2Sec = require('../../js/data/n2-veilig-ai.js');
  const w1m3 = n2Sec[0].missions.find((m) => m.id === 'n2-veilig-ai-w1-m3');
  const w5m1 = n2Sec[4].missions.find((m) => m.id === 'n2-veilig-ai-w5-m1');
  const w5m3 = n2Sec[4].missions.find((m) => m.id === 'n2-veilig-ai-w5-m3');
  assert.ok(Object.values(w1m3.config.checks).some((c) => c.type === 'mfaEnabled'), 'n2-veilig-ai-w1-m3 must verify mfaEnabled');
  assert.ok(Object.values(w5m1.config.checks).some((c) => c.type === 'mfaEnabled'), 'n2-veilig-ai-w5-m1 must verify mfaEnabled');
  assert.ok(Object.values(w5m3.config.checks).some((c) => c.type === 'copilotLabeled'), 'n2-veilig-ai-w5-m3 must verify copilotLabeled');
  assert.equal(/phishing-detectie/i.test(w5m1.title), false, 'n2-veilig-ai-w5-m1 title must match MFA scope');
  const n2Od = require('../../js/data/n2-onedrive-sharepoint.js');
  const odW5m1 = n2Od[4].missions.find((m) => m.id === 'n2-onedrive-sharepoint-w5-m1');
  assert.ok(Object.values(odW5m1.config.checks).some((c) => c.type === 'fileRenamed'), 'n2-onedrive-sharepoint-w5-m1 must verify fileRenamed');
});
