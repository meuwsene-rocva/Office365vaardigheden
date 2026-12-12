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

// ---------------------------------------------------------------------------
// Lightweight mock DOM container for genuine mounted-engine behavioral tests
// ---------------------------------------------------------------------------
function createMockContainer() {
  let rawHtml = '';
  let nodes = [];
  let lastFocused = null;
  let lastFocusOpts = null;

  function parseAttributes(attrStr) {
    const attrs = {};
    const rx = /([a-zA-Z0-9_-]+)(?:="([^"]*)")?/g;
    let m;
    while ((m = rx.exec(attrStr)) !== null) {
      attrs[m[1]] = m[2] !== undefined ? m[2] : '';
    }
    return attrs;
  }

  function makeNode(tag, attrs, innerText) {
    const listeners = {};
    const classSet = new Set((attrs.class || '').split(/\s+/).filter(Boolean));
    const node = {
      tagName: tag.toUpperCase(),
      attrs,
      value: attrs.value !== undefined ? attrs.value : (innerText || ''),
      checked: Object.prototype.hasOwnProperty.call(attrs, 'checked'),
      textContent: innerText || '',
      style: {},
      classList: {
        add(c) { classSet.add(c); },
        remove(c) { classSet.delete(c); },
        contains(c) { return classSet.has(c); },
        toggle(c, force) {
          if (force === true) classSet.add(c);
          else if (force === false) classSet.delete(c);
          else if (classSet.has(c)) classSet.delete(c);
          else classSet.add(c);
        },
      },
      getAttribute(name) {
        return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
      },
      setAttribute(name, val) {
        attrs[name] = String(val);
      },
      addEventListener(type, fn) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(fn);
      },
      dispatchEvent(ev) {
        const list = listeners[ev.type] || [];
        const eventObj = Object.assign({
          target: node,
          preventDefault() {},
          stopPropagation() {},
        }, ev);
        list.forEach((fn) => fn.call(node, eventObj));
      },
      click() {
        node.dispatchEvent({ type: 'click' });
      },
      focus(opts) {
        lastFocused = node;
        lastFocusOpts = opts || null;
      },
      select() {},
      setSelectionRange() {},
      getBoundingClientRect() {
        return { left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 };
      },
      parentElement: null,
    };
    return node;
  }

  function rebuildNodes(html) {
    nodes = [];
    const tagRx = /<([a-zA-Z0-9]+)([^>]*)>/g;
    let m;
    while ((m = tagRx.exec(html)) !== null) {
      const tag = m[1].toLowerCase();
      if (tag === 'svg' || tag === 'path' || tag === 'rect' || tag === 'circle' || tag === 'text' || tag === 'br') {
        continue;
      }
      const attrs = parseAttributes(m[2] || '');
      let inner = '';
      if (tag === 'textarea') {
        const endIdx = html.indexOf('</textarea>', m.index + m[0].length);
        if (endIdx !== -1) inner = html.slice(m.index + m[0].length, endIdx);
      }
      nodes.push(makeNode(tag, attrs, inner));
    }
  }

  function matchesSelector(node, sel) {
    const trimmed = sel.trim();
    if (trimmed.startsWith('.')) {
      return node.classList.contains(trimmed.slice(1));
    }
    const attrParts = [...trimmed.matchAll(/\[([a-zA-Z0-9_-]+)(?:(\^)?="([^"]*)")?\]/g)];
    if (attrParts.length > 0) {
      return attrParts.every(([, key, prefix, val]) => {
        const got = node.getAttribute(key);
        if (got === null) return false;
        if (val === undefined) return true;
        return prefix === '^' ? got.startsWith(val) : got === val;
      });
    }
    return false;
  }

  return {
    get innerHTML() {
      return rawHtml;
    },
    set innerHTML(val) {
      rawHtml = String(val || '');
      rebuildNodes(rawHtml);
    },
    querySelectorAll(sel) {
      return nodes.filter((n) => matchesSelector(n, sel));
    },
    querySelector(sel) {
      return nodes.find((n) => matchesSelector(n, sel)) || null;
    },
    get lastFocused() {
      return lastFocused;
    },
    get lastFocusOpts() {
      return lastFocusOpts;
    },
    contains() {
      return false;
    },
  };
}

test('ProductivityEngine (P0.1): Planner live-saves assignee, due date, and bucket without data loss on checklist click', () => {
  const container = createMockContainer();
  const mission = {
    config: {
      initialTool: 'planner',
      checks: {
        c1: { type: 'plannerCard', cardId: 'k1', requireAssignee: true, requireDueDate: true },
      },
    },
  };
  const ctrl = ProductivityEngine.mount(container, mission, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  const assigneeInp = container.querySelector('[data-prinput="pl-assignee"]');
  assert.ok(assigneeInp, 'pl-assignee input should be mounted');
  assigneeInp.value = 'Fatima Benali';
  assigneeInp.dispatchEvent({ type: 'input' });

  const dueInp = container.querySelector('[data-prinput="pl-due"]');
  assert.ok(dueInp, 'pl-due input should be mounted');
  dueInp.value = '2026-12-20';
  dueInp.dispatchEvent({ type: 'change' });

  // Toggle a checklist item BEFORE clicking Taak opslaan — must NOT wipe assignee or due date
  const chkBtn = container.querySelector('[data-pract="pl-chk"]');
  assert.ok(chkBtn, 'checklist button should exist');
  chkBtn.click();

  const st = ctrl.getState();
  assert.equal(st.planner.cards[0].assignee, 'Fatima Benali');
  assert.equal(st.planner.cards[0].dueDate, '2026-12-20');
  assert.equal(st.planner.cards[0].checklist[0].done, true);

  // Add a new checklist item via + Item
  const newChkInp = container.querySelector('[data-prinput="pl-new-chk"]');
  newChkInp.value = 'Eindcontrole uitvoeren';
  container.querySelector('[data-pract="pl-add-chk"]').click();
  assert.equal(ctrl.getState().planner.cards[0].checklist.length, 3);

  ctrl.destroy();
});

test('ProductivityEngine (P1.1 & P1.5): Forms inline title, editable choice options, and OneNote Undo/Redo', () => {
  const container = createMockContainer();
  const ctrl = ProductivityEngine.mount(container, { config: { initialTool: 'forms' } }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  const titleInp = container.querySelector('[data-prinput="fm-title"]');
  assert.ok(titleInp, 'Forms title should be inline editable');
  titleInp.value = 'Stage-evaluatie 2026';
  titleInp.dispatchEvent({ type: 'input' });
  assert.equal(ctrl.getState().forms.title, 'Stage-evaluatie 2026');

  // Switch question 1 to choice and edit/add options
  const typeSel = container.querySelector('[data-prinput="fm-edit-qtype"]');
  assert.ok(typeSel, 'Question type selector should exist');
  typeSel.value = 'choice';
  typeSel.dispatchEvent({ type: 'change' });
  assert.equal(ctrl.getState().forms.questions[0].qType, 'choice');

  const opt0 = container.querySelector('[data-prinput="fm-opt"]');
  assert.ok(opt0, 'Choice option input should exist');
  opt0.value = 'Zeer goed';
  opt0.dispatchEvent({ type: 'input' });
  container.querySelector('[data-pract="fm-add-opt"]').click();
  assert.deepEqual(ctrl.getState().forms.questions[0].options, ['Zeer goed', 'Optie 2', 'Optie 3']);

  ctrl.destroy();

  // OneNote Undo/Redo + formatting
  const onContainer = createMockContainer();
  const onCtrl = ProductivityEngine.mount(onContainer, { config: { initialTool: 'onenote' } }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  const initialContent = onCtrl.getState().onenote.sections[0].pages[0].content;
  const bulletBtn = onContainer.querySelector('[data-pract="on-fmt"][data-val="bullet"]');
  assert.ok(bulletBtn, 'OneNote bullet formatting button should exist');
  bulletBtn.click();
  assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('• '));

  onContainer.querySelector('[data-pract="on-undo"]').click();
  assert.equal(onCtrl.getState().onenote.sections[0].pages[0].content, initialContent);

  onContainer.querySelector('[data-pract="on-redo"]').click();
  assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('• '));
  onCtrl.destroy();
});

test('TeamsEngine (P0.5, P0.8, P1.2, P1.6): private channel draft persistence, <section> landmark, safe formatting, and meeting chat', () => {
  const formatted = TeamsEngine.formatTeamsMentions('<script>alert(1)</script> **Belangrijk** *let op* @Stagebegeleider');
  assert.ok(!formatted.includes('<script>'), 'XSS tags must be escaped');
  assert.ok(formatted.includes('<strong>Belangrijk</strong>'), 'bold markdown renders safely');
  assert.ok(formatted.includes('<em>let op</em>'), 'italic markdown renders safely');
  assert.ok(formatted.includes('<span class="teams-mention">@Stagebegeleider</span>'), '@mention highlighted');

  const container = createMockContainer();
  const ctrl = TeamsEngine.mount(container, { config: {} }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // P0.8: no nested <main class="teams-main">
  assert.ok(container.innerHTML.includes('<section class="teams-main"'));
  assert.ok(!container.innerHTML.includes('<main class="teams-main"'));

  // P0.5: new-chan-priv checkbox persists across re-renders
  const privChk = container.querySelector('[data-tminput="new-chan-priv"]');
  assert.ok(privChk);
  privChk.checked = true;
  privChk.dispatchEvent({ type: 'change' });
  // Trigger a re-render by opening view dropdown
  container.querySelector('[data-tmdrop="view"]').click();
  const privAfter = container.querySelector('[data-tminput="new-chan-priv"]');
  assert.equal(privAfter.checked, true, 'new-chan-priv should stay checked after re-render');

  // P1.2: @mention picker opens on clicking @
  container.querySelector('[data-tmcomp="mention"]').click();
  assert.ok(container.innerHTML.includes('@Stagebegeleider'));

  // P1.6: Governance pivot tabs are clickable
  container.querySelector('[data-tmsec="governance"]').click();
  const analyticsTab = container.querySelector('[data-tmgovtab="analytics"]');
  assert.ok(analyticsTab, 'Governance Analyse tab should be clickable');
  analyticsTab.click();
  assert.ok(container.innerHTML.includes('Teamanalyse'));

  ctrl.destroy();
});

test('OneDriveEngine (P0.3, P0.4, P1.3): deterministic file size, Details sorting, and Undo/Redo', () => {
  const fA = { id: 'f1', name: 'Verslag.docx' };
  const fB = { id: 'f2', name: 'Begroting.xlsx' };
  assert.equal(OneDriveEngine.getFileSizeKb(fA), OneDriveEngine.getFileSizeKb(fA));
  assert.ok(OneDriveEngine.getFileSizeKb(fA) >= 14 && OneDriveEngine.getFileSizeKb(fB) >= 14);

  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, { config: {} }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // Switch to Details view and verify clickable column sorters & accurate status size
  container.querySelector('[data-odact="set-view"][data-val="details"]').click();
  assert.ok(container.querySelector('[data-odact="sort-col"][data-val="size"]'), 'Size column sorter button should exist');
  const expectedSize = OneDriveEngine.getFileSizeKb(ctrl.getState().files[0]) + ' kB';
  assert.ok(container.innerHTML.includes(expectedSize), 'Status bar and details row should use deterministic file size');

  // Create quick file, undo it, redo it
  const initialCount = ctrl.getState().files.length;
  container.querySelector('[data-oddrop="new"]').click();
  container.querySelector('[data-odact="create-file"][data-ext="docx"]').click();
  assert.equal(ctrl.getState().files.length, initialCount + 1);

  container.querySelector('[data-odact="undo"]').click();
  assert.equal(ctrl.getState().files.length, initialCount);

  container.querySelector('[data-odact="redo"]').click();
  assert.equal(ctrl.getState().files.length, initialCount + 1);

  ctrl.destroy();
});

test('SecurityAiEngine (P0.2, P1.4): phishing headers drawer, interactive toolbar errors, and live passphrase checklist', () => {
  const hdrs = SecurityAiEngine.buildPhishingHeaders('directie@westpoort-beveiliging.co');
  assert.ok(hdrs.from.includes('directie@westpoort-beveiliging.co'));
  assert.ok(hdrs.spf.startsWith('FAIL'));
  assert.ok(hdrs.dkim.startsWith('FAIL'));

  const errors = [];
  const container = createMockContainer();
  const phCtrl = SecurityAiEngine.mount(container, {
    config: { initialMode: 'phishing', phishing: { channel: 'E-mail (Outlook)' } },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Toggle Berichtkoptekst (Headers) drawer
  const hdrBtn = container.querySelector('[data-sact="ph-headers"]');
  assert.ok(hdrBtn, 'Headers toggle button should exist');
  hdrBtn.click();
  assert.ok(container.innerHTML.includes('SPF:'), 'Headers drawer should render SPF/DKIM');
  assert.ok(container.innerHTML.includes('FAIL'));

  // Clicking Beantwoorden triggers pedagogical error
  container.querySelector('[data-sact="ph-reply"]').click();
  assert.equal(errors.length, 1);
  phCtrl.destroy();

  // Live passphrase checklist update when score >= 80
  let latestChecklist = null;
  const mfaContainer = createMockContainer();
  const mfaCtrl = SecurityAiEngine.mount(mfaContainer, {
    config: {
      initialMode: 'mfa',
      checks: { c1: { type: 'strongPassphrase', minScore: 80 } },
    },
  }, {
    updateChecklist(map) { latestChecklist = map; },
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  const pwInp = mfaContainer.querySelector('[data-sinput="passphrase"]');
  pwInp.value = 'Westpoort-Stage-2026!';
  pwInp.dispatchEvent({ type: 'input' });
  assert.equal(latestChecklist && latestChecklist.c1, true, 'strongPassphrase should tick off live on input >= 80');
  mfaCtrl.destroy();
});

test('SecurityAiEngine (OPT-4): default phishing channel renders Outlook mail pane while SMS and QR classify accurately', () => {
  const noopCb = { updateChecklist() {}, showFeedback() {}, recordError() {}, completeMission() {} };

  // 1. Default omitted channel (matches n2-veilig-ai-w2-m1 & n4-veilig-ai-w1-m2)
  const defaultContainer = createMockContainer();
  const defCtrl = SecurityAiEngine.mount(defaultContainer, { config: { initialMode: 'phishing' } }, noopCb);
  assert.ok(defaultContainer.querySelector('.sec-ol'), 'Default channel should render Outlook mail pane (.sec-ol)');
  assert.ok(defaultContainer.querySelector('[data-sact="ph-headers"]'), 'Default channel should expose Berichtkoptekst button');
  assert.ok(defaultContainer.querySelector('[data-sact="ph-reply"]'), 'Default channel should expose Beantwoorden button');
  assert.equal(defaultContainer.querySelector('.sec-phone--sms'), null, 'Default channel must NOT render SMS phone');
  defCtrl.destroy();

  // 2. Explicit legacy 'E-mail / SMS-inspectie' channel also renders Outlook mail pane
  const legacyContainer = createMockContainer();
  const legCtrl = SecurityAiEngine.mount(legacyContainer, {
    config: { initialMode: 'phishing', phishing: { channel: 'E-mail / SMS-inspectie' } },
  }, noopCb);
  assert.ok(legacyContainer.querySelector('.sec-ol'), 'E-mail / SMS-inspectie should render Outlook mail pane (.sec-ol)');
  assert.ok(legacyContainer.querySelector('[data-sact="ph-headers"]'));
  assert.ok(legacyContainer.querySelector('[data-sact="ph-reply"]'));
  legCtrl.destroy();

  // 3. Explicit SMS channel still renders SMS phone
  const smsContainer = createMockContainer();
  const smsCtrl = SecurityAiEngine.mount(smsContainer, {
    config: { initialMode: 'phishing', phishing: { channel: 'SMS-bericht (Smishing)' } },
  }, noopCb);
  assert.ok(smsContainer.querySelector('.sec-phone--sms'), 'SMS-bericht (Smishing) should render .sec-phone--sms');
  assert.equal(smsContainer.querySelector('.sec-ol'), null);
  smsCtrl.destroy();

  // 4. Explicit QR channel still renders QR scanner phone
  const qrContainer = createMockContainer();
  const qrCtrl = SecurityAiEngine.mount(qrContainer, {
    config: { initialMode: 'phishing', phishing: { channel: 'QR-code inspectie (Quishing)' } },
  }, noopCb);
  assert.ok(qrContainer.querySelector('.sec-phone--qr'), 'QR-code inspectie (Quishing) should render .sec-phone--qr');
  assert.equal(qrContainer.querySelector('.sec-ol'), null);
  qrCtrl.destroy();
});

test('ProductivityEngine (OPT-4): OneNote Ctrl+Z and Ctrl+Y restore focus to on-content textarea', () => {
  const container = createMockContainer();
  const ctrl = ProductivityEngine.mount(container, { config: { initialTool: 'onenote' } }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // Apply a formatting edit so undo history has an entry
  const h1Btn = container.querySelector('[data-pract="on-fmt"][data-val="heading"]');
  assert.ok(h1Btn, 'OneNote H1 format button should exist');
  h1Btn.click();
  const afterEdit = ctrl.getState().onenote.sections[0].pages[0].content;

  // Press Ctrl+Z on root
  const rootBeforeUndo = container.querySelector('[data-prod-root="true"]');
  rootBeforeUndo.dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false });
  assert.notEqual(ctrl.getState().onenote.sections[0].pages[0].content, afterEdit, 'Ctrl+Z should revert edit');
  assert.equal(
    container.lastFocused && container.lastFocused.getAttribute('data-prinput'),
    'on-content',
    'Ctrl+Z should restore focus to [data-prinput="on-content"]'
  );
  assert.deepEqual(container.lastFocusOpts, { preventScroll: true });

  // Immediately press Ctrl+Y on newly rendered root
  const rootAfterUndo = container.querySelector('[data-prod-root="true"]');
  rootAfterUndo.dispatchEvent({ type: 'keydown', key: 'y', ctrlKey: true, shiftKey: false });
  assert.equal(ctrl.getState().onenote.sections[0].pages[0].content, afterEdit, 'Ctrl+Y should restore edit');
  assert.equal(
    container.lastFocused && container.lastFocused.getAttribute('data-prinput'),
    'on-content',
    'Ctrl+Y should restore focus to [data-prinput="on-content"]'
  );
  ctrl.destroy();
});

test('OneDriveEngine (OPT-4): Ctrl+Z and Ctrl+Y restore focus to [data-od-root="true"]', () => {
  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, { config: {} }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  const initialFiles = ctrl.getState().files.length;
  container.querySelector('[data-oddrop="new"]').click();
  container.querySelector('[data-odact="create-file"][data-ext="docx"]').click();
  assert.equal(ctrl.getState().files.length, initialFiles + 1);

  const rootBeforeUndo = container.querySelector('[data-od-root="true"]');
  assert.ok(rootBeforeUndo, '[data-od-root="true"] should exist');
  rootBeforeUndo.dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false });
  assert.equal(ctrl.getState().files.length, initialFiles, 'Ctrl+Z should undo upload');
  assert.equal(
    container.lastFocused && container.lastFocused.getAttribute('data-od-root'),
    'true',
    'Ctrl+Z should restore focus to [data-od-root="true"]'
  );
  assert.deepEqual(container.lastFocusOpts, { preventScroll: true });

  const rootAfterUndo = container.querySelector('[data-od-root="true"]');
  rootAfterUndo.dispatchEvent({ type: 'keydown', key: 'y', ctrlKey: true, shiftKey: false });
  assert.equal(ctrl.getState().files.length, initialFiles + 1, 'Ctrl+Y should redo upload');
  assert.equal(
    container.lastFocused && container.lastFocused.getAttribute('data-od-root'),
    'true',
    'Ctrl+Y should restore focus to [data-od-root="true"]'
  );
  ctrl.destroy();
});


