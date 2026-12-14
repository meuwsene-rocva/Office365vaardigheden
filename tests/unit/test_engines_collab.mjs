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

test('OneDriveEngine (R2 B1, B2, B5): direct command-bar buttons, 2-tap move after Cut, version badge fix after v1.0 restore, and clickable Deze pc', () => {
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, {
    config: {
      folders: [
        { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
        { id: 'fl_stage', name: 'Stage_2026', area: 'onedrive', parentId: 'root' },
      ],
      files: [
        { id: 'f1', name: 'Verslag.docx', folderId: 'root', version: '2.0', versions: ['1.0 (Goedgekeurd)', '2.0 (Huidig)'], share: { scope: 'private', role: 'view', expiry: '' }, metadata: { status: 'Concept', afdeling: 'Stage' }, deleted: false },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  // Select f1 -> direct Verplaatsen, Versies, Metadata buttons visible on command bar
  container.querySelector('[data-odselect="f1"]').click();
  assert.ok(container.querySelector('.wex-commandbar') !== null || container.innerHTML.includes('📁 Verplaatsen'));
  assert.ok(container.innerHTML.includes('🕒 Versies'), 'Versies button should be directly visible when a file is selected');
  assert.ok(container.innerHTML.includes('🏷 Metadata'), 'Metadata button should be directly visible when a file is selected');

  // Open Versies dialog -> restore v1.0 -> reopen Versies -> badge must show ✓ Huidig (v1.0) and NOT Huidig on v2.0
  container.querySelector('[data-odact="open-dialog-versions"]').click();
  assert.ok(container.innerHTML.includes('✓ Huidig (v2.0)'), 'v2.0 should initially be marked Huidig');
  container.querySelector('[data-odact="restore-v1"]').click();
  assert.equal(ctrl.getState().files[0].version, '1.0');

  container.querySelector('[data-odact="open-dialog-versions"]').click();
  assert.ok(container.innerHTML.includes('✓ Huidig (v1.0)'), 'v1.0 should be marked ✓ Huidig (v1.0) after restore');
  assert.equal(container.querySelector('[data-odact="restore-v1"]'), null, 'restore-v1 button should not appear once v1.0 is active');
  assert.ok(!container.innerHTML.includes('2.0 (Huidig)'), 'v2.0 label must not falsely display (Huidig) when v1.0 is active');
  container.querySelector('[data-odact="close-dialog"]').click();

  // 2-tap move: click Cut -> move banner appears -> 1-tap click on Stage_2026 moves f1 immediately
  container.querySelector('[data-odact="cut-file"]').click();
  assert.ok(container.innerHTML.includes('wex-move-banner'), '2-tap move banner should appear after Cut');
  container.querySelector('[data-odselect-folder="fl_stage"]').click();
  assert.equal(ctrl.getState().files[0].folderId, 'fl_stage', 'Single tap on folder after Cut should move file directly');
  assert.equal(ctrl.getState().clipboardFileId, null, 'Clipboard should clear after move');

  // Clickable Deze pc item gives local vs cloud educational feedback
  const localBtn = container.querySelector('[data-odact="local-pc-info"][data-val="Bureaublad"]');
  assert.ok(localBtn, 'Deze pc Bureaublad button should be clickable');
  localBtn.click();
  assert.ok(feedbackLog.some((f) => f.msg.includes('lokaal') && f.msg.includes('OneDrive')), 'Clicking Deze pc item should explain local vs OneDrive cloud');

  ctrl.destroy();
});

test('SecurityAiEngine (R2 B3, B9): Copilot cp-run validates required cfg.checks fields and AVG/Phishing show live counters', () => {
  const feedbackLog = [];
  const errors = [];
  let latestChecklist = null;
  const container = createMockContainer();
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'copilot',
      checks: {
        c1: { type: 'copilotPromptBuilt', requireContext: true, requireSource: true, requireExpectation: true, requirePiiScrub: true },
      },
    },
  }, {
    updateChecklist(map) { latestChecklist = map; },
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Visible field titles with status badges
  assert.ok(container.innerHTML.includes('1. Doel'), 'Copilot Doel label should be visible');
  assert.ok(container.innerHTML.includes('2. Context'), 'Copilot Context label should be visible');
  assert.ok(container.innerHTML.includes('3. Bron'), 'Copilot Bron label should be visible');
  assert.ok(container.innerHTML.includes('4. Verwachting'), 'Copilot Verwachting label should be visible');

  // Fill ONLY Doel and click cp-run -> must NOT mark promptExecuted or show green success
  const goalInp = container.querySelector('[data-sinput="cp-goal"]');
  goalInp.value = 'Vat de werkafspraken helder samen';
  goalInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-run"]').click();

  assert.equal(ctrl.getState().copilot.promptExecuted, false, 'cp-run must not execute when required Context/Bron/Verwachting/AVG-check are missing');
  assert.equal(errors.length, 0, 'Missing optional-looking required fields should give helpful info, not punish with error');
  assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('Context') && f.msg.includes('Bron')), 'Feedback should specifically name missing required parts');

  // Fill remaining required parts + AVG check -> now cp-run succeeds and checklist passes
  const ctxInp = container.querySelector('[data-sinput="cp-context"]');
  ctxInp.value = 'Voor nieuwe MBO-stagiairs op Westpoort';
  ctxInp.dispatchEvent({ type: 'input' });
  const srcInp = container.querySelector('[data-sinput="cp-source"]');
  srcInp.value = 'Handboek.docx';
  srcInp.dispatchEvent({ type: 'input' });
  const expInp = container.querySelector('[data-sinput="cp-expect"]');
  expInp.value = '5 korte bullets';
  expInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-scrub"]').click();
  container.querySelector('[data-sact="cp-run"]').click();

  assert.equal(ctrl.getState().copilot.promptExecuted, true);
  assert.equal(latestChecklist && latestChecklist.c1, true, 'Checklist c1 should pass once all required fields are complete');

  // Post-run input edit should trigger evaluateLive() immediately
  ctxInp.value = 'kort';
  ctxInp.dispatchEvent({ type: 'input' });
  assert.equal(latestChecklist && latestChecklist.c1, false, 'Editing after promptExecuted should re-evaluate live');

  // Switch to AVG mode -> top guide and live redaction counter present
  container.querySelector('[data-smode="avg"]').click();
  assert.ok(container.innerHTML.includes('Zwartgelakt: 0 / 3'), 'AVG mode should show live redaction counter');

  // Switch to Phishing mode -> clickable Waarom dit belangrijk is + red-flag counter
  container.querySelector('[data-smode="phishing"]').click();
  assert.ok(container.innerHTML.includes('Gevonden: 0 / 3'), 'Phishing mode should show live red-flag counter');
  const whyBtn = container.querySelector('[data-sact="ph-why"]');
  assert.ok(whyBtn, 'Waarom dit belangrijk is should be a clickable button');
  whyBtn.click();
  assert.ok(container.innerHTML.includes('spoofing / CEO-fraude'), 'Clicking Waarom dit belangrijk is should open explanation');

  ctrl.destroy();
});

test('ProductivityEngine (R2 B4, B7, B8, B12): Planner 2-tap bucket buttons, Forms option delete & clearer label, OneNote readable heading & no error on empty + clicks', () => {
  const errors = [];
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = ProductivityEngine.mount(container, { config: { initialTool: 'planner' } }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // ROCvA tenant mark in prod-suitebar
  assert.ok(container.innerHTML.includes('prod-suitebar__tenant'), 'prod-suitebar should include ROCvA tenant mark');

  // Planner 2-tap bucket quick-move buttons above board
  const moveDoneBtn = container.querySelector('[data-pract="pl-quick-move"][data-bucket="done"]');
  assert.ok(moveDoneBtn, 'Planner 2-tap move button for Afgerond bucket should exist');
  moveDoneBtn.click();
  assert.equal(ctrl.getState().planner.cards[0].bucketId, 'done', '2-tap bucket button should move selected card directly');

  // Empty + Bucket click gives friendly info + focus, NO error penalty
  container.querySelector('[data-pract="pl-add-bucket"]').click();
  assert.equal(errors.length, 0, 'Empty + Bucket click must not record an error');
  assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-prinput'), 'pl-new-bucket');

  // Switch to Forms: Validatie/Vertakking label + option delete (>2 options)
  container.querySelector('[data-prtool="forms"]').click();
  assert.ok(container.innerHTML.includes('⋯ Validatie / Vertakking'), 'Forms more button should clearly label Validatie / Vertakking');
  const typeSel = container.querySelector('[data-prinput="fm-edit-qtype"]');
  typeSel.value = 'choice';
  typeSel.dispatchEvent({ type: 'change' });
  container.querySelector('[data-pract="fm-add-opt"]').click();
  assert.equal(ctrl.getState().forms.questions[0].options.length, 3);
  const delOptBtn = container.querySelector('[data-pract="fm-del-opt"]');
  assert.ok(delOptBtn, 'Choice option delete button should appear when >2 options exist');
  delOptBtn.click();
  assert.equal(ctrl.getState().forms.questions[0].options.length, 2);

  // Switch to OneNote: H1 Kop uses readable Dutch heading without raw ##, empty + Sectie gives info not error
  container.querySelector('[data-prtool="onenote"]').click();
  container.querySelector('[data-pract="on-fmt"][data-val="heading"]').click();
  const noteContent = ctrl.getState().onenote.sections[0].pages[0].content;
  assert.ok(!noteContent.includes('## '), 'OneNote H1 Kop should not insert raw Markdown ##');
  assert.ok(noteContent.includes('KOP:'), 'OneNote H1 Kop should insert readable Dutch heading');

  container.querySelector('[data-pract="on-add-sec"]').click();
  assert.equal(errors.length, 0, 'Empty + Sectie click must not record an error');
  assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-prinput'), 'on-new-sec');

  ctrl.destroy();
});

test('TeamsEngine (R2 B6, B8): extension-based file icons, distinct rail banners, and no error on empty + Kanaal', () => {
  // Pure extension icon helper check
  assert.deepEqual(TeamsEngine.getTeamsFileBadge('Verslag.docx'), { label: 'W', cls: 'teams-fico--docx' });
  assert.deepEqual(TeamsEngine.getTeamsFileBadge('Begroting.xlsx'), { label: 'X', cls: 'teams-fico--xlsx' });
  assert.deepEqual(TeamsEngine.getTeamsFileBadge('Pitch.pptx'), { label: 'P', cls: 'teams-fico--pptx' });
  assert.deepEqual(TeamsEngine.getTeamsFileBadge('Handleiding.pdf'), { label: 'PDF', cls: 'teams-fico--pdf' });

  const errors = [];
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = TeamsEngine.mount(container, {
    config: {
      files: [
        { id: 'f1', name: 'Begroting.xlsx', edited: false, pinnedAsTab: false },
        { id: 'f2', name: 'Handboek.pdf', edited: false, pinnedAsTab: false },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Empty + Kanaal click gives friendly info + focus, NO error penalty
  container.querySelector('[data-tmact="add-chan"]').click();
  assert.equal(errors.length, 0, 'Empty + Kanaal click must not record an error');
  assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-tminput'), 'new-chan');
  assert.ok(feedbackLog.length > 0, 'Empty + Kanaal click should show helpful info message');

  // Switch to Bestanden -> renders X and PDF icons with extension classes
  container.querySelector('[data-tmsec="files"]').click();
  assert.ok(container.innerHTML.includes('teams-fico--xlsx'), 'Excel file should render with teams-fico--xlsx');
  assert.ok(container.innerHTML.includes('teams-fico--pdf'), 'PDF file should render with teams-fico--pdf');

  // Activiteit rail item renders distinct context banner
  container.querySelector('[data-tmrail="activiteit"]').click();
  assert.ok(container.innerHTML.includes('teams-rail-banner--activity'), 'Activiteit rail should show distinct activity banner');

  ctrl.destroy();
});

test('SecurityAiEngine (R2 Iter 2): typing BSN/PII after successful Copilot cp-run immediately resets copilotPromptBuilt to false', () => {
  let latestChecklist = null;
  const container = createMockContainer();
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'copilot',
      checks: {
        c1: { type: 'copilotPromptBuilt', requireContext: true, requireSource: true, requireExpectation: true, requirePiiScrub: true },
      },
    },
  }, {
    updateChecklist(map) { latestChecklist = map; },
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  const goalInp = container.querySelector('[data-sinput="cp-goal"]');
  const ctxInp = container.querySelector('[data-sinput="cp-context"]');
  const srcInp = container.querySelector('[data-sinput="cp-source"]');
  const expInp = container.querySelector('[data-sinput="cp-expect"]');

  goalInp.value = 'Vat de werkafspraken helder samen';
  goalInp.dispatchEvent({ type: 'input' });
  ctxInp.value = 'Voor nieuwe MBO-stagiairs op Westpoort';
  ctxInp.dispatchEvent({ type: 'input' });
  srcInp.value = 'Handboek.docx';
  srcInp.dispatchEvent({ type: 'input' });
  expInp.value = '5 korte bullets';
  expInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-scrub"]').click();
  container.querySelector('[data-sact="cp-run"]').click();

  assert.equal(ctrl.getState().copilot.promptExecuted, true);
  assert.equal(latestChecklist && latestChecklist.c1, true, 'copilotPromptBuilt should pass after valid cp-run');

  // Typing a BSN into goal after cp-run must immediately invalidate copilotPromptBuilt via live re-evaluation
  goalInp.value = 'Vat samen voor klant met BSN 123456789';
  goalInp.dispatchEvent({ type: 'input' });
  assert.equal(latestChecklist && latestChecklist.c1, false, 'Typing a BSN after cp-run must immediately reset copilotPromptBuilt to false');

  // Removing the BSN restores the valid state on live re-evaluation
  goalInp.value = 'Vat de werkafspraken helder samen';
  goalInp.dispatchEvent({ type: 'input' });
  assert.equal(latestChecklist && latestChecklist.c1, true, 'Removing the BSN should restore copilotPromptBuilt to true');

  ctrl.destroy();
});

test('SecurityAiEngine (R5-3 P0-2): expanded PII categories, avg-verify remaining count, and hallucination rationale', () => {
  // Pure helper checks across all PII categories + safe prompt
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Stuur naar jan.jansen@gmail.com')?.id, 'email');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Bel klant op 06-12345678')?.id, 'phone');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Rekening NL91ABNA0417164300')?.id, 'iban');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('BSN 123456789')?.id, 'bsn');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Mijn geboortedatum en pincode')?.id, 'secret');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Vat de veiligheidsregels samen voor nieuwe stagiairs'), null);

  const errors = [];
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = SecurityAiEngine.mount(container, {
    config: { initialMode: 'copilot' },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Email in prompt -> blocked with specific category + AVG rationale
  const goalInp = container.querySelector('[data-sinput="cp-goal"]');
  goalInp.value = 'Schrijf mail naar klant.test@bedrijf.nl over stage';
  goalInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-run"]').click();
  assert.equal(ctrl.getState().copilot.promptExecuted, false);
  assert.ok(errors.some((e) => e.includes('e-mailadres') && e.includes('AVG')), 'Should name e-mailadres and AVG');

  // Dutch IBAN in prompt -> blocked with IBAN category
  goalInp.value = 'Controleer betaling voor NL91ABNA0417164300';
  goalInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-run"]').click();
  assert.ok(errors.some((e) => e.includes('IBAN')), 'Should name IBAN category');

  // Safe prompt executes cleanly -> flag hallucination explains WHY
  goalInp.value = 'Vat de werkafspraken helder samen voor nieuwe stagiairs';
  goalInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-run"]').click();
  assert.equal(ctrl.getState().copilot.promptExecuted, true);

  const hallBtn = container.querySelector('[data-sact="toggle-hall"][data-aoid="ao2"]');
  assert.ok(hallBtn, 'Hallucination toggle button should exist');
  hallBtn.click();
  assert.ok(feedbackLog.some((f) => f.msg.includes('Hallucinatie') && f.msg.includes('werkdocumenten')), 'Flagging hallucination should explain workplace risk');

  // Switch to AVG -> avg-verify reports exact remaining count (3, then 1)
  container.querySelector('[data-smode="avg"]').click();
  container.querySelector('[data-sact="avg-verify"]').click();
  assert.ok(errors.some((e) => e.includes('3 niet-geanonimiseerde persoonsgegevens')), 'avg-verify should report exact count 3');

  container.querySelector('[data-sact="toggle-redact"][data-spid="sp2"]').click();
  container.querySelector('[data-sact="toggle-redact"][data-spid="sp4"]').click();
  container.querySelector('[data-sact="avg-verify"]').click();
  assert.ok(errors.some((e) => e.includes('1 niet-geanonimiseerd persoonsgegeven')), 'avg-verify should report exact count 1');

  ctrl.destroy();
});

test('TeamsEngine (R5-3 P0-3): threadReply vs new-post guidance, wrong channel/type/mention nudges, and pre-join meeting guard', () => {
  // 1. Mission expects threadReply -> starting new-post gives Teams thread guidance (info, not blind success)
  const fb1 = [];
  const c1 = createMockContainer();
  const ctrl1 = TeamsEngine.mount(c1, {
    config: {
      checks: {
        chk1: { type: 'threadReply', threadId: 'th1', minLength: 5 },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { fb1.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  const postInp1 = c1.querySelector('[data-tminput="post-text"]');
  postInp1.value = 'Dit is een nieuw los gesprek in het kanaal';
  c1.querySelector('[data-tmact="new-post"]').click();
  assert.ok(fb1.some((f) => f.type === 'info' && f.msg.includes('Beantwoorden') && f.msg.includes('thread')), 'Should nudge to reply inside existing thread');
  ctrl1.destroy();

  // 2. Mission expects postCreated in ch2 as announcement with @mention -> wrong channel nudge + meeting pre-join guard
  const fb2 = [];
  const c2 = createMockContainer();
  const ctrl2 = TeamsEngine.mount(c2, {
    config: {
      checks: {
        chk1: { type: 'postCreated', channelId: 'ch2', postType: 'announcement', requireMention: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { fb2.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  const postInp2 = c2.querySelector('[data-tminput="post-text"]');
  postInp2.value = 'Belangrijk bericht in het verkeerde kanaal';
  c2.querySelector('[data-tmact="new-post"]').click();
  assert.ok(fb2.some((f) => f.type === 'info' && f.msg.includes('#')), 'Should nudge about expected channel');

  // Switch to meeting tab: pre-join mute/camera work, while raise hand / breakout / start-rec are guarded
  c2.querySelector('[data-tmsec="meeting"]').click();
  c2.querySelector('[data-tmact="toggle-mute"]').click();
  assert.equal(ctrl2.getState().meeting.micMuted, true, 'Pre-join mute should work realistically');

  c2.querySelector('[data-tmact="toggle-hand"]').click();
  assert.equal(ctrl2.getState().meeting.handRaised, false, 'Raise hand must not activate before joining');
  c2.querySelector('[data-tmact="breakout"]').click();
  assert.equal(ctrl2.getState().meeting.breakoutRoomsCreated, false, 'Breakout rooms must not activate before joining');
  assert.ok(fb2.some((f) => f.msg.includes('Deelnemen aan vergadering')), 'Pre-join guard should direct student to join first');

  ctrl2.destroy();
});

test('OneDriveEngine (R5-3 P0-6): illegal filename chars rejected, non-PII oversharing warned, and same-folder move informed', () => {
  const errors = [];
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, {
    config: {
      folders: [
        { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
        { id: 'fl_stage', name: 'Stage_2026', area: 'onedrive', parentId: 'root' },
      ],
      files: [
        { id: 'f1', name: 'Verslag.docx', folderId: 'root', containsPii: false, version: '1.0', versions: ['1.0 (Huidig)'], share: { scope: 'private', role: 'view', expiry: '' }, metadata: { status: 'Concept', afdeling: 'Stage' }, deleted: false },
      ],
      checks: {
        c1: { type: 'fileShared', fileId: 'f1', forbidAnyone: true, role: 'view' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Illegal folder name with ':' and '?' -> rejected with OneDrive sync error
  const initialFolders = ctrl.getState().folders.length;
  container.querySelector('[data-oddrop="new"]').click();
  container.querySelector('[data-odact="start-new-folder"]').click();
  const newFldInp = container.querySelector('[data-odinput="inline-new-folder"]');
  newFldInp.value = 'Stage:2026?';
  newFldInp.dispatchEvent({ type: 'keydown', key: 'Enter' });
  assert.equal(ctrl.getState().folders.length, initialFolders, 'Illegal folder name must not be created');
  assert.ok(errors.some((e) => e.includes('synchronisatie')), 'Illegal folder error should explain OneDrive sync');

  // Non-PII file shared with 'anyone' when forbidAnyone: true -> oversharing warning via recordError
  container.querySelector('[data-odselect="f1"]').click();
  container.querySelector('[data-odact="open-dialog-share"]').click();
  const scEl = container.querySelector('[data-odinput="share-scope"]');
  scEl.value = 'anyone';
  container.querySelector('[data-odact="save-share"]').click();
  assert.ok(errors.some((e) => e.includes('overdeling')), 'Sharing non-PII file with anyone under forbidAnyone should warn about oversharing');
  assert.ok(!feedbackLog.some((f) => f.msg.includes('veilig opgeslagen')), 'Must not falsely claim veilig opgeslagen');

  // Moving file to its current folder ('root') -> informs student instead of silent no-op
  container.querySelector('[data-odact="open-dialog-move"]').click();
  const mvSel = container.querySelector('[data-odinput="move-dest"]');
  mvSel.value = 'root';
  container.querySelector('[data-odact="move-file"]').click();
  assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('staat al in de map')), 'Same-folder move should inform student');

  ctrl.destroy();
});

test('ProductivityEngine (R5-3 P1-2): Forms org oversharing warning, specific setting feedback, OneNote Ctrl+B/I/U, and Planner overdue rationale', () => {
  const errors = [];
  const feedbackLog = [];
  const container = createMockContainer();
  const ctrl = ProductivityEngine.mount(container, {
    config: {
      initialTool: 'forms',
      checks: {
        c1: { type: 'formsShare', scope: 'org' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  // Specific Microsoft Forms question-setting feedback
  container.querySelector('[data-pract="fm-req"]').click();
  assert.ok(feedbackLog.some((f) => f.msg.includes('Verplicht') && f.msg.includes('indienen')), 'fm-req should explain Verplicht');
  container.querySelector('.prod-fq__more').click();
  container.querySelector('[data-pract="fm-val"]').click();
  assert.ok(feedbackLog.some((f) => f.msg.includes('Validatie')), 'fm-val should explain Validatie');
  container.querySelector('.prod-fq__more').click();
  container.querySelector('[data-pract="fm-branch"]').click();
  assert.ok(feedbackLog.some((f) => f.msg.includes('Vertakking')), 'fm-branch should explain Vertakking');

  // Forms share-anyone when org scope required -> warns via recordError
  const shareAnyoneBtn = container.querySelector('[data-pract="fm-share-anyone"]');
  assert.ok(shareAnyoneBtn, 'fm-share-anyone button should be visible when sharePanel is open');
  shareAnyoneBtn.click();
  assert.ok(errors.some((e) => e.includes('overdeling') && e.includes('organisatie')), 'fm-share-anyone should warn when org scope is required');

  // OneNote Ctrl+B/I/U toggles editor classes and restores focus
  container.querySelector('[data-prtool="onenote"]').click();
  container.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: 'b', ctrlKey: true, shiftKey: false });
  assert.ok(container.innerHTML.includes('prod-on-body--bold'), 'Ctrl+B should toggle bold class in OneNote');
  assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-prinput'), 'on-content');

  // Planner: moving an overdue card explains why overdue status is cleared/updated
  container.querySelector('[data-prtool="planner"]').click();
  const overdueCard = ctrl.getState().planner.cards.find((c) => c.overdue);
  if (overdueCard) {
    const cardBtn = container.querySelector('[data-plcard="' + overdueCard.id + '"]');
    if (cardBtn) cardBtn.click();
    container.querySelector('[data-pract="pl-quick-move"][data-bucket="done"]').click();
    assert.ok(feedbackLog.some((f) => f.msg.includes('Verlopen')), 'Moving overdue Planner card should explain why overdue status cleared');
  }

  ctrl.destroy();
});

test('SecurityAiEngine (R5-5 Iter 2): bracketed non-numeric placeholders pass PII check while raw/numeric PII and spaced 06 numbers remain blocked', () => {
  // Safe bracketed non-numeric anonymization placeholders must pass
  assert.equal(
    SecurityAiEngine.detectCopilotPiiCategory('Vat dossier voor [Klantnaam] met [BSN] en [Geboortedatum] samen'),
    null
  );
  assert.equal(
    SecurityAiEngine.detectCopilotPiiCategory('Gebruik [Pincode], [Paspoort] en [Wachtwoord] als voorbeeldlabels'),
    null
  );

  // Raw PII, bracketed numeric PII, unbracketed BSN, and multi-space 06 numbers must still be detected
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('BSN 123456789')?.id, 'bsn');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('[123456789]')?.id, 'bsn');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Geef het BSN nummer')?.id, 'bsn');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('Bel 06 12 34 56 78')?.id, 'phone');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('[06-12345678]')?.id, 'phone');
  assert.equal(SecurityAiEngine.detectCopilotPiiCategory('[jan.jansen@gmail.com]')?.id, 'email');

  // evaluateMission() marks copilotPromptBuilt (noPiiLeak) true when prompt uses [BSN] / [Klantnaam]
  const cfg = {
    initialMode: 'copilot',
    checks: {
      c1: { type: 'copilotPromptBuilt', requireContext: true, requireSource: false, requireExpectation: false, requirePiiScrub: false },
    },
  };
  const st = SecurityAiEngine.createInitialState(cfg);
  st.copilot.goal = 'Vat dossier voor [Klantnaam] met [BSN] samen';
  st.copilot.context = 'Voor het teamoverleg zonder echte persoonsgegevens';
  st.copilot.promptExecuted = true;
  assert.equal(SecurityAiEngine.evaluateMission(st, cfg).statusMap.c1, true, 'evaluateMission should pass noPiiLeak for [Klantnaam]/[BSN]');

  // Mounted cp-run also accepts [Klantnaam] and [BSN] cleanly without triggering AVG-blokkade
  const errors = [];
  let latestChecklist = null;
  const container = createMockContainer();
  const ctrl = SecurityAiEngine.mount(container, { config: cfg }, {
    updateChecklist(map) { latestChecklist = map; },
    showFeedback() {},
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });
  const goalInp = container.querySelector('[data-sinput="cp-goal"]');
  const ctxInp = container.querySelector('[data-sinput="cp-context"]');
  goalInp.value = 'Vat dossier voor [Klantnaam] met [BSN] en [Geboortedatum] samen';
  goalInp.dispatchEvent({ type: 'input' });
  ctxInp.value = 'Voor nieuwe stagiairs op ROC van Amsterdam';
  ctxInp.dispatchEvent({ type: 'input' });
  container.querySelector('[data-sact="cp-run"]').click();

  assert.equal(errors.length, 0, 'cp-run must not block anonymized [Klantnaam]/[BSN]/[Geboortedatum] placeholders');
  assert.equal(ctrl.getState().copilot.promptExecuted, true);
  assert.equal(latestChecklist && latestChecklist.c1, true);

  ctrl.destroy();
});

test('ProductivityEngine (R6-2): OneNote Ctrl+1/Ctrl+2/Ctrl+E shortcuts, datestamp separator, Forms singular "1 vraag", and Planner footer tip', () => {
  const container = createMockContainer();
  const ctrl = ProductivityEngine.mount(container, {
    config: {
      initialTool: 'onenote',
      forms: {
        title: 'Korte Stagecheck',
        questions: [
          { id: 'q1', text: 'Hoe bevalt je stageplek?', qType: 'text', required: false, validation: '', branchTo: '' },
        ],
      },
      checks: {
        c1: { type: 'onenoteTag', tag: 'Taak' },
        c2: { type: 'onenoteTag', tag: 'Belangrijk' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // OneNote tooltips include (Ctrl+1), (Ctrl+2), (Ctrl+E)
  const taakBtn = container.querySelector('[data-pract="on-tag"][data-val="Taak"]');
  const belBtn = container.querySelector('[data-pract="on-tag"][data-val="Belangrijk"]');
  const searchInp = container.querySelector('[data-prinput="suite-search"]');
  assert.ok(taakBtn && taakBtn.getAttribute('title').includes('Ctrl+1'), 'Taak button should advertise (Ctrl+1)');
  assert.ok(belBtn && belBtn.getAttribute('title').includes('Ctrl+2'), 'Belangrijk button should advertise (Ctrl+2)');
  assert.ok(searchInp && searchInp.getAttribute('title').includes('Ctrl+E'), 'Suite search should advertise (Ctrl+E)');

  // OneNote datestamp has separator between date and time (never glued digits)
  assert.ok(container.innerHTML.includes('prod-on-stamp__sep'), 'OneNote datestamp should render explicit separator span');
  assert.ok(!/\d{4}\d{2}:\d{2}/.test(container.innerHTML), 'OneNote date and time must never be glued without separator');

  // Ctrl+1 toggles Taak, Ctrl+2 toggles Belangrijk
  container.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: '1', ctrlKey: true, shiftKey: false });
  assert.ok(ctrl.getState().onenote.sections[0].pages[0].tags.includes('Taak'), 'Ctrl+1 should add Tag: Taak');
  container.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: '2', ctrlKey: true, shiftKey: false });
  assert.ok(ctrl.getState().onenote.sections[0].pages[0].tags.includes('Belangrijk'), 'Ctrl+2 should add Tag: Belangrijk');
  // Pressing Ctrl+1 again toggles Taak off
  container.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: '1', ctrlKey: true, shiftKey: false });
  assert.ok(!ctrl.getState().onenote.sections[0].pages[0].tags.includes('Taak'), 'Second Ctrl+1 should toggle Tag: Taak off');

  // Ctrl+E focuses suite search
  container.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: 'e', ctrlKey: true, shiftKey: false });
  assert.equal(container.lastFocused && container.lastFocused.getAttribute('data-prinput'), 'suite-search', 'Ctrl+E should focus suite-search');

  // Forms singular "1 vraag"
  container.querySelector('[data-prtool="forms"]').click();
  assert.ok(container.innerHTML.includes('1 vraag ·'), 'Forms with 1 question should display singular "1 vraag"');
  assert.ok(!container.innerHTML.includes('1 vragen'), 'Forms with 1 question must not display "1 vragen"');

  // Planner footer tip
  container.querySelector('[data-prtool="planner"]').click();
  assert.ok(container.innerHTML.includes('of bewerk de taakdetails hieronder'), 'Planner status tip should refer to taakdetails hieronder');
  assert.ok(!container.innerHTML.includes('bewerk details rechts'), 'Planner status tip must not say "bewerk details rechts"');

  ctrl.destroy();
});

test('OneDriveEngine (R6-2): SharePoint-bibliotheek in left nav, Alt+ArrowUp navigation, tooltip (Alt+↑), and ✏ Naam wijzigen', () => {
  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, {
    config: {
      folders: [
        { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
        { id: 'sub1', name: 'Stage_2026', area: 'onedrive', parentId: 'root' },
      ],
      initialFolderId: 'sub1',
      files: [
        { id: 'f1', name: 'Verslag.docx', folderId: 'sub1', containsPii: false, version: '1.0', versions: ['1.0'], share: { scope: 'private', role: 'view', expiry: '' }, metadata: { status: 'Concept', afdeling: 'Stage' }, deleted: false },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  // Left nav includes SharePoint-bibliotheek synced via data-odtab="sharepoint"
  const navSpBtn = container.querySelectorAll('[data-odtab="sharepoint"]').find((el) => el.classList.contains('wex-tree-btn'));
  assert.ok(navSpBtn, 'Left nav pane should include SharePoint-bibliotheek button');

  // Command bar label & nav-up tooltip
  assert.ok(container.innerHTML.includes('✏ Naam wijzigen'), 'Rename button should read ✏ Naam wijzigen');
  assert.ok(!container.innerHTML.includes('✏ Hernoemen'), 'Old ✏ Hernoemen label should be replaced');
  const navUpBtn = container.querySelector('[data-odact="nav-up"]');
  assert.ok(navUpBtn && navUpBtn.getAttribute('title').includes('Alt+↑'), 'Nav-up tooltip should include (Alt+↑)');

  // Alt+ArrowUp navigates from sub1 up to root
  assert.equal(ctrl.getState().currentFolderId, 'sub1');
  container.querySelector('[data-od-root="true"]').dispatchEvent({ type: 'keydown', key: 'ArrowUp', altKey: true });
  assert.equal(ctrl.getState().currentFolderId, 'root', 'Alt+ArrowUp should navigate up to parent folder');

  // Clicking SharePoint-bibliotheek in left nav switches activeArea to sharepoint
  const navSpAfter = container.querySelectorAll('[data-odtab="sharepoint"]').find((el) => el.classList.contains('wex-tree-btn'));
  assert.ok(navSpAfter, 'SharePoint-bibliotheek should stay present in left nav after navigating up');
  navSpAfter.click();
  assert.equal(ctrl.getState().activeArea, 'sharepoint', 'Left nav SharePoint-bibliotheek should activate sharepoint area');

  ctrl.destroy();
});

test('TeamsEngine (R6-2): createInitialState honors optional config.meeting.joined === true', () => {
  const defaultState = TeamsEngine.createInitialState({});
  assert.equal(defaultState.meeting.joined, false, 'Default meeting.joined should remain false');

  const joinedState = TeamsEngine.createInitialState({ meeting: { joined: true } });
  assert.equal(joinedState.meeting.joined, true, 'config.meeting.joined === true should initialize meeting.joined as true');

  const container = createMockContainer();
  const ctrl = TeamsEngine.mount(container, {
    config: {
      initialSection: 'meeting',
      meeting: { joined: true },
      checks: {
        c1: { type: 'meetingState', joined: true, shareMode: 'window' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    // With joined: true, share-window works directly without pre-join guard blocking it
    container.querySelector('[data-tmmshare="toggle"]').click();
    container.querySelector('[data-tmact="share-window"]').click();
    assert.equal(ctrl.getState().meeting.shareMode, 'window', 'Pre-joined meeting should allow share-window immediately');
  } finally {
    ctrl.destroy();
  }
});





