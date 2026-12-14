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
const W5_CUSTOM_KEYS = {
  'security-ai': ['mfa', 'phishing', 'avg', 'copilot'],
  teams: ['channels', 'threads', 'files'],
  productivity: ['onenote', 'planner', 'forms'],
  powerpoint: ['slides'],
  outlook: ['emails', 'events', 'contactGroups', 'tasks'],
  onedrive: ['folders', 'files'],
};

test('MBO Niveau 4 (8 onderdelen x 5 weken = 40 lessons, MO-111/211 Expert + Governance) and global uniqueness across all 125 lessons', () => {
  const allTitles = new Set();
  const allMissionIds = new Set();
  const allMissionTitles = new Set();
  const allMissionBriefings = new Set();

  const allPacks = ['js/data/n1-basiscursus.js'].concat(
    [2, 3, 4].flatMap((lvl) => CURRICULUM.CANONICAL_SLUGS.map((slug) => `js/data/n${lvl}-${slug}.js`))
  );
  assert.equal(allPacks.length, 25);

  for (const rel of allPacks) {
    const raw = fs.readFileSync(path.join(REPO, rel), 'utf8');
    assert.equal(/https?:\/\//i.test(raw), false, `External URL found in ${rel}`);
    const lessons = require(path.join(REPO, rel));
    for (const l of lessons) {
      assert.ok(!allTitles.has(l.title.toLowerCase()), `Duplicate lesson title: ${l.title}`);
      allTitles.add(l.title.toLowerCase());
      assert.ok(l.spiekbriefje.length >= 2, `${l.id} must have >=2 spiekbriefje items`);
      for (const m of l.missions) {
        assert.ok(!allMissionIds.has(m.id), `Duplicate mission id: ${m.id}`);
        allMissionIds.add(m.id);
        assert.ok(!allMissionTitles.has(m.title.toLowerCase()), `Duplicate mission title: ${m.title}`);
        allMissionTitles.add(m.title.toLowerCase());
        assert.ok(!allMissionBriefings.has(m.briefing.toLowerCase()), `Duplicate mission briefing in ${m.id}`);
        allMissionBriefings.add(m.briefing.toLowerCase());
      }
    }
  }

  // Specific N4 checks
  for (const slug of CURRICULUM.CANONICAL_SLUGS) {
    const lessons = require(path.join(REPO, `js/data/n4-${slug}.js`));
    assert.equal(lessons.length, 5);
    for (let i = 0; i < 5; i += 1) {
      const l = lessons[i];
      assert.equal(l.level, 4);
      assert.equal(l.week, i + 1);
      assert.equal(l.isExam, i === 4);
      assert.equal(l.durationMinutes, 90);
      assert.equal(l.lesopbouw.reduce((a, b) => a + b.minuten, 0), 90);
      for (const dc of l.digCompRefs) {
        assert.equal(NVT_RE.test(dc), false);
      }
      const meta = CURRICULUM.getLesson(l.id);
      assert.ok(fs.existsSync(path.join(REPO, meta.standaloneUrl)));
      for (const m of l.missions) {
        assert.ok(Array.isArray(m.checklist) && m.checklist.length >= 2, `${m.id} must have >=2 checklist items`);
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
        const init = eng.createInitialState(m.config);
        const res = eng.evaluateMission(init, m.config);
        assert.equal(res.allPassed, false, `${m.id} must not autocomplete initially`);
        for (const chk of m.checklist) {
          assert.equal(res.statusMap[chk.id], false, `${m.id}/${chk.id} must start false`);
        }
      }
    }
  }

  const n4Sec = require('../../js/data/n4-veilig-ai.js');
  const w1m1 = n4Sec[0].missions.find((m) => m.id === 'n4-veilig-ai-w1-m1');
  assert.ok(Object.values(w1m1.config.checks).some((c) => c.type === 'mfaEnabled'), 'n4-veilig-ai-w1-m1 must verify mfaEnabled');

  assert.equal(allTitles.size, 125);
  assert.equal(allMissionIds.size, 375);
  assert.equal(allMissionTitles.size, 375);
  assert.equal(allMissionBriefings.size, 375);
});
