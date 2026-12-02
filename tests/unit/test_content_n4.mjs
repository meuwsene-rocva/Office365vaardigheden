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
    const lessons = require(path.join(REPO, rel));
    for (const l of lessons) {
      assert.ok(!allTitles.has(l.title.toLowerCase()), `Duplicate lesson title: ${l.title}`);
      allTitles.add(l.title.toLowerCase());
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

  assert.equal(allTitles.size, 125);
  assert.equal(allMissionIds.size, 375);
});
