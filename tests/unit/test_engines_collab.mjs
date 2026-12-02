import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const OneDriveEngine = require('../../js/engines/engine-onedrive.js');
const TeamsEngine = require('../../js/engines/engine-teams.js');
const ProductivityEngine = require('../../js/engines/engine-productivity.js');
const SecurityAiEngine = require('../../js/engines/engine-security-ai.js');

test('OneDriveEngine: folders, rename, move, AVG share rights, and version restore', () => {
  const cfg = {
    checks: {
      c1: { type: 'folderExists', nameIncludes: 'stage' },
      c2: { type: 'fileRenamed', fileId: 'f1', includes: '2026', noSpaces: true },
      c3: { type: 'fileShared', fileId: 'f2', forbidAnyone: true, role: 'view' },
      c4: { type: 'versionRestored', fileId: 'f1', version: '1.0' },
    },
  };
  const st = OneDriveEngine.createInitialState(cfg);
  assert.equal(OneDriveEngine.evaluateMission(st, cfg).allPassed, false);
  st.folders.push({ id: 'fl3', name: '01_Stage_2026', area: 'onedrive' });
  st.files[0].name = 'Stageverslag_2026.docx';
  st.files[1].share = { scope: 'org', role: 'view', expiry: '2026-07-01' };
  st.files[0].version = '1.0';
  assert.equal(OneDriveEngine.evaluateMission(st, cfg).allPassed, true);
});

test('TeamsEngine: private channel, thread reply with @mention, and AVG meeting rules', () => {
  const cfg = {
    checks: {
      c1: { type: 'channelCreated', nameIncludes: 'directie', isPrivate: true },
      c2: { type: 'threadReply', threadId: 'th1', requireMention: true, minLength: 8 },
      c3: { type: 'meetingState', joined: true, micMuted: true, shareMode: 'window', recordingWithConsent: true },
    },
  };
  const st = TeamsEngine.createInitialState(cfg);
  assert.equal(TeamsEngine.evaluateMission(st, cfg).allPassed, false);
  st.channels.push({ id: 'ch_p', name: 'Directie-overleg', isPrivate: true, tabs: ['Berichten', 'Bestanden'] });
  st.threads[0].replies.push({ author: 'Student', text: '@Begeleider ik heb het verslag geplaatst.' });
  st.meeting.joined = true;
  st.meeting.micMuted = true;
  st.meeting.shareMode = 'window';
  st.meeting.recordingConsentAsked = true;
  st.meeting.recordingStarted = true;
  assert.equal(TeamsEngine.evaluateMission(st, cfg).allPassed, true);
});

test('ProductivityEngine: OneNote tags, Forms branching + org share, and Planner workflow', () => {
  const cfg = {
    checks: {
      c1: { type: 'onenoteSection', nameIncludes: 'notulen' },
      c2: { type: 'formsQuestions', minCount: 2, requireAnyRequired: true, requireBranching: true },
      c3: { type: 'formsShare', scope: 'org', previewSubmitted: true },
      c4: { type: 'plannerCard', cardId: 'k1', bucketId: 'done', requireAssignee: true, requireAllChecklistDone: true },
    },
  };
  const st = ProductivityEngine.createInitialState(cfg);
  assert.equal(ProductivityEngine.evaluateMission(st, cfg).allPassed, false);
  st.onenote.sections.push({ id: 's2', name: 'Projectnotulen', pages: [] });
  st.forms.questions[0].required = true;
  st.forms.questions[0].branchTo = 'Sectie 2';
  st.forms.questions.push({ id: 'q2', text: 'Toelichting?', qType: 'text', required: true, validation: '', branchTo: '' });
  st.forms.shareScope = 'org';
  st.forms.previewSubmitted = true;
  st.planner.cards[0].bucketId = 'done';
  st.planner.cards[0].assignee = 'Fatima';
  st.planner.cards[0].checklist.forEach((ck) => { ck.done = true; });
  assert.equal(ProductivityEngine.evaluateMission(st, cfg).allPassed, true);
});

test('SecurityAiEngine: passphrase, MFA push-fatigue, AVG redaction, phishing flags, and Copilot audit', () => {
  const cfg = {
    checks: {
      c1: { type: 'strongPassphrase', minScore: 80 },
      c2: { type: 'mfaEnabled' },
      c3: { type: 'pushFatigueBlocked', requireReport: true },
      c4: { type: 'avgAllRedacted' },
      c5: { type: 'phishingFlagsFound', anySafeAction: true },
      c6: { type: 'copilotPromptBuilt', requireContext: true, requirePiiScrub: true },
      c7: { type: 'copilotHallucinationsFlagged' },
      c8: { type: 'copilotLabeled' },
    },
  };
  const st = SecurityAiEngine.createInitialState(cfg);
  assert.equal(SecurityAiEngine.evaluateMission(st, cfg).allPassed, false);
  st.mfa.passphrase = 'Westpoort-Stage-2026!';
  st.mfa.authenticatorEnabled = true;
  st.mfa.pushDecision = 'denied';
  st.mfa.reportedIt = true;
  st.avg.spans.forEach((s) => { if (s.isPii) s.redacted = true; });
  st.phishing.flags.forEach((f) => { if (f.isRedFlag) f.marked = true; });
  st.phishing.actionTaken = 'report_ict';
  st.copilot.goal = 'Vat de werkafspraken helder samen';
  st.copilot.context = 'Voor nieuwe stagiairs op de afdeling';
  st.copilot.piiScrubbed = true;
  st.copilot.promptExecuted = true;
  st.copilot.aiOutputs.forEach((o) => { if (o.isHallucination) o.flagged = true; });
  st.copilot.aiLabelAdded = true;
  assert.equal(SecurityAiEngine.evaluateMission(st, cfg).allPassed, true);
});
