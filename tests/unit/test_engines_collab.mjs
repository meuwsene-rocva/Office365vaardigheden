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






test('SecurityAiEngine (R7-3 Phishing): .invalid link hotspots, classifyFlag priority, urlPreviewBar, DMARC header, and ph-safe coaching', () => {
  // 1. classifyFlag priority on n4-veilig-ai-w1-m2 (fl1 gespoofd directiedomein vs fl3 externe link)
  assert.equal(SecurityAiEngine.classifyFlag('Gespoofd directiedomein (amsteladvies-bestuur.invalid)'), 'sender');
  assert.equal(SecurityAiEngine.classifyFlag('Verdacht verzoek om spoedoverboeking en externe link'), 'link');

  // 2. extractPhishingUrlPreview preserves http://, strips trailing '.', distinguishes rocva.nl vs external
  const httpInfo = SecurityAiEngine.extractPhishingUrlPreview('Log in via http://m365-check.ru/login.');
  assert.equal(httpInfo.url, 'http://m365-check.ru/login');
  assert.equal(httpInfo.isInsecureHttp, true);
  assert.equal(httpInfo.isExternal, true);

  const internalInfo = SecurityAiEngine.extractPhishingUrlPreview('Mail info@fake.invalid of ga naar https://portaal.rocva.nl/start.');
  assert.equal(internalInfo.url, 'https://portaal.rocva.nl/start');
  assert.equal(internalInfo.isExternal, false);
  assert.equal(internalInfo.isInsecureHttp, false);

  // 3. Outlook .invalid phishing mission renders clickable .sec-hot--link, DMARC header, exact URL bar, and targeted ph-safe coaching
  const container = createMockContainer();
  const feedbackLog = [];
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'phishing',
      phishing: {
        channel: 'E-mail (Outlook — Directie-escalatie)',
        sender: 'ceo-directie@amsteladvies-bestuur.invalid',
        message: 'Vertrouwelijk — boek binnen 20 minuten € 18.750 over en bevestig via directie-overboeking.invalid/bevestig.',
        flags: [
          { id: 'fl1', label: 'Gespoofd directiedomein (amsteladvies-bestuur.invalid)', isRedFlag: true },
          { id: 'fl2', label: 'Geheimhouding + extreme tijdsdruk ("binnen 20 minuten, niet bellen")', isRedFlag: true },
          { id: 'fl3', label: 'Verdacht verzoek om spoedoverboeking en externe link', isRedFlag: true },
          { id: 'fl4', label: 'Vermelding van een lopende bespreking', isRedFlag: false },
        ],
      },
      checks: {
        c1: { type: 'phishingFlagsFound' },
        c2: { type: 'phishingFlagsFound', requiredAction: 'verify_phone' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    // .invalid link renders as clickable hotspot targeting fl3
    const linkHot = container.querySelector('.sec-hot--link');
    assert.ok(linkHot, 'Outlook .invalid phishing link should render as clickable .sec-hot--link');
    assert.equal(linkHot.getAttribute('data-shot'), 'fl3');
    assert.ok(container.innerHTML.includes('directie-overboeking.invalid/bevestig'));
    assert.ok(!container.innerHTML.includes('directie-overboeking.invalid/bevestig.</code>'), 'Trailing period should be stripped from URL preview');

    // Headers drawer renders DMARC: FAIL
    container.querySelector('[data-sact="ph-headers"]').click();
    assert.ok(container.innerHTML.includes('DMARC:'), 'Headers drawer should display DMARC row');
    assert.ok(container.innerHTML.includes('FAIL (p=reject'), 'Headers drawer should display DMARC FAIL policy');

    // Clicking report_ict when verify_phone is required yields targeted 'info' coaching
    feedbackLog.length = 0;
    container.querySelector('[data-sact="ph-safe"][data-val="report_ict"]').click();
    assert.ok(
      feedbackLog.some((f) => f.type === 'info' && /CEO-fraude|officieel nummer/i.test(f.msg)),
      'Choosing wrong safe action should give targeted info coaching explaining verify_phone'
    );
  } finally {
    ctrl.destroy();
  }
});

test('SecurityAiEngine (R7-3 Copilot): synced PII preview, Werk/Web grounding, Quality Meter, and Hallucination Audit explanations', () => {
  const container = createMockContainer();
  const errors = [];
  const feedbackLog = [];
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'copilot',
      copilot: {
        aiOutputs: [
          { id: 'ao1', text: 'OneDrive bewaart versiegeschiedenis automatisch.', isHallucination: false, explanation: 'Staat bevestigd in de Microsoft 365-documentatie.' },
          { id: 'ao2', text: 'Microsoft geeft gratis onbeperkte cloudopslag van 999 TB aan iedereen.', isHallucination: true, explanation: 'Onjuist: standaard M365-onderwijsopslag heeft vaste quota.' },
        ],
      },
      checks: {
        c1: { type: 'copilotHallucinationsFound' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  try {
    // Hallucination live counter & [Bron controleren] on unverified claim only
    const hallCount = container.querySelector('[data-cp-hall-count="true"]');
    assert.ok(hallCount && container.innerHTML.includes('Onjuistheden gevonden: 0 / 1'));
    assert.ok(container.innerHTML.includes('[Bron controleren]'), 'Unverified hallucination claim should show [Bron controleren]');

    // Grounded sources in Werk mode vs Web mode + internal-doc warning
    assert.ok(container.querySelector('[data-cp-sources="work"]'), 'Default Copilot scope should ground in Werk/SharePoint sources');
    const srcInp = container.querySelector('[data-sinput="cp-source"]');
    srcInp.value = 'Handboek_Stage.docx';
    srcInp.dispatchEvent({ type: 'input' });
    container.querySelector('[data-sact="cp-scope"][data-val="web"]').click();
    assert.ok(container.querySelector('[data-cp-sources="web"]'), 'Switching to Web should switch sources to public web');
    assert.ok(container.querySelector('[data-sec-where="true"]') && container.innerHTML.includes('Chat · Web'), 'App bar should reflect Web mode');
    assert.equal(container.querySelector('[data-cp-webwarn="true"]').getAttribute('hidden'), null, 'Web mode with .docx source should display internal-doc warning');

    // Synced PII preview: [BSN] placeholder has NO warn class; raw email DOES have warn class
    const goalInp = container.querySelector('[data-sinput="cp-goal"]');
    goalInp.value = 'Vat de klacht van [Klantnaam] met [BSN] samen';
    goalInp.dispatchEvent({ type: 'input' });
    assert.equal(container.querySelector('[data-cp-preview="true"]').classList.contains('copilot-prompt-preview--warn'), false, 'Bracketed [BSN] must not trigger live preview warning');

    goalInp.value = 'Mail de klacht naar jan.de.vries@gmail.com direct';
    goalInp.dispatchEvent({ type: 'input' });
    assert.equal(container.querySelector('[data-cp-preview="true"]').classList.contains('copilot-prompt-preview--warn'), true, 'Raw email must trigger synced live preview warning');
    assert.equal(container.querySelector('[data-cp-qscore="true"]').textContent, '50%', 'Goal + Source filled should show 50% prompt quality');

    // Clicking true claim shows its explanation and records error
    container.querySelector('[data-sact="toggle-hall"][data-aoid="ao1"]').click();
    assert.ok(errors.some((e) => e.includes('Microsoft 365-documentatie')));
    assert.ok(container.querySelector('[data-cp-explain="ao1"]'), 'True claim explanation should render when inspected');

    // Flagging hallucination renders explanation and updates counter to 1 / 1
    container.querySelector('[data-sact="toggle-hall"][data-aoid="ao2"]').click();
    assert.ok(container.innerHTML.includes('Onjuistheden gevonden: 1 / 1'));
    assert.ok(container.querySelector('[data-cp-explain="ao2"]') && container.innerHTML.includes('vaste quota'));
  } finally {
    ctrl.destroy();
  }
});

test('SecurityAiEngine (R7-3 MFA & AVG): weak password penalty, MFA telemetry + nudge, and Purview Art. 9 AVG medical/empid', () => {
  // Weak-pattern password scoring
  assert.ok(SecurityAiEngine.scorePassphrase('Welkom12345!') < 50, 'Welkom12345! must score < 50');
  assert.ok(SecurityAiEngine.scorePassphrase('Wachtwoord1!') < 50, 'Wachtwoord1! must score < 50');
  assert.ok(SecurityAiEngine.scorePassphrase('Aa1!aaaaaaaa') < 50, 'Repeated-char Aa1!aaaaaaaa must score < 50');
  assert.ok(SecurityAiEngine.scorePassphrase('Westpoort-Stage-2026!') >= 80, 'Genuine passphrase must score >= 80');

  // Direct Purview classification checks for N2/N3 real spans
  assert.equal(SecurityAiEngine.classifyPiiSpan('diabetes type 2 (patiëntnr 88421)').id, 'medical');
  assert.equal(SecurityAiEngine.classifyPiiSpan('K. Bakker (personeelsnr 44102)').id, 'empid');

  const container = createMockContainer();
  const feedbackLog = [];
  const errors = [];
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'mfa',
      mfa: { pushPromptVisible: true },
      avg: {
        spans: [
          { id: 's1', text: 'Diagnose: chronische astma en medicatie-overzicht', isPii: true },
          { id: 's2', text: 'Personeelsnummer: 482910', isPii: true },
          { id: 's3', text: 'Stageperiode week 12', isPii: false },
        ],
      },
      checks: {
        c1: { type: 'pushFatigueBlocked', requireReport: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  try {
    // MFA push-fatigue telemetry visible
    assert.ok(container.innerHTML.includes('Boekarest (RO)') && container.innerHTML.includes('185.220.101.42'));

    // Reporting before denying gives 'info' nudge telling student to also deny
    container.querySelector('[data-sact="push-report"]').click();
    assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('weigeren')));

    // Weak password rejected on check-pw with weak-pattern explanation
    const pwInp = container.querySelector('[data-sinput="passphrase"]');
    pwInp.value = 'Welkom12345!';
    pwInp.dispatchEvent({ type: 'input' });
    container.querySelector('[data-sact="check-pw"]').click();
    assert.ok(errors.some((e) => /woordenboek|zwak/i.test(e)));

    // Switch to AVG mode: Purview recognizes medical (Art. 9 AVG) and empid
    container.querySelector('[data-smode="avg"]').click();
    assert.ok(container.innerHTML.includes('Medische / gezondheidsgegevens') && container.innerHTML.includes('Art. 9 AVG'));
    assert.ok(container.innerHTML.includes('Personeels-, klant- of studentnummer'));

    feedbackLog.length = 0;
    container.querySelector('[data-sact="toggle-redact"][data-spid="s1"]').click();
    assert.ok(feedbackLog.some((f) => f.msg.includes('art. 9 AVG') && f.msg.includes('Medische / gezondheidsgegevens')));
  } finally {
    ctrl.destroy();
  }
});

test('ProductivityEngine (R7-3): Forms interactive preview/validation/branching/submit/orange theme, Planner polish, and OneNote interactive tags/template/onenoteTag', () => {
  // 1. OneNote: onenoteTag alias, clickable tag chips, meeting template & toggle-off copy
  const onContainer = createMockContainer();
  const onFeedback = [];
  const onCtrl = ProductivityEngine.mount(onContainer, {
    config: {
      initialTool: 'onenote',
      checks: {
        c1: { type: 'onenoteTag', tag: 'Taak' },
        c2: { type: 'onenotePage', meetingLinked: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { onFeedback.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    onContainer.querySelector('[data-pract="on-tag"][data-val="Taak"]').click();
    assert.equal(onCtrl.evaluate().statusMap.c1, true, 'onenoteTag rule should evaluate true when Taak tag is present');
    // Clickable Taak chip marks todoChecked without deleting Taak from tags
    const taakChip = onContainer.querySelector('[data-pract="on-tag-chip"][data-val="Taak"]');
    assert.ok(taakChip, 'Taak chip on page should be a clickable button');
    taakChip.click();
    assert.equal(onCtrl.getState().onenote.sections[0].pages[0].todoChecked, true);
    assert.equal(onCtrl.evaluate().statusMap.c1, true, 'Checking Taak chip must keep Taak tag for mission evaluation');

    // Toggle meetingLinked ON appends Dutch meeting-notes template; toggling OFF shows unlinked copy
    onContainer.querySelector('[data-pract="on-link-meeting"]').click();
    assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('Agenda:'));
    assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('Actiepunten:'));
    onFeedback.length = 0;
    onContainer.querySelector('[data-pract="on-link-meeting"]').click();
    assert.ok(onFeedback.some((f) => f.msg.includes('ontkoppeld')), 'Toggling meeting details OFF should say ontkoppeld');
  } finally {
    onCtrl.destroy();
  }

  // 2. Forms: interactive preview does NOT auto-submit; validates required & number 1-10; dynamic branching; real Responses; orange theme
  const fmContainer = createMockContainer();
  const fmErrors = [];
  const fmCtrl = ProductivityEngine.mount(fmContainer, {
    config: {
      initialTool: 'forms',
      forms: {
        title: 'Stage-evaluatie',
        sections: 2,
        questions: [
          { id: 'q1', text: 'Beoordeling begeleiding', qType: 'rating', required: true, validation: '', branchTo: 'Sectie 2 (Vervolgvraag)' },
          { id: 'q2', text: 'Cijfer 1 tot 10', qType: 'text', required: true, validation: 'Getal 1–10', branchTo: '' },
        ],
      },
      checks: {
        c1: { type: 'formsShare', previewSubmitted: true },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { fmErrors.push(msg); },
    completeMission() {},
  });

  try {
    // Pure M365 orange swatch (no rocva red #ed1a3b)
    assert.ok(fmContainer.querySelector('[data-pract="fm-theme"][data-val="orange"]'), 'Forms should offer orange theme swatch');
    assert.equal(fmContainer.querySelector('[data-pract="fm-theme"][data-val="rocva"]'), null, 'Forms must not offer rocva red swatch');

    // Clicking Voorbeeld opens preview without auto-submitting
    fmContainer.querySelector('[data-pract="fm-preview"]').click();
    assert.equal(fmCtrl.getState().forms.previewSubmitted, false, 'Opening Voorbeeld must NOT auto-set previewSubmitted');
    assert.ok(fmContainer.querySelector('[data-forms-preview="true"]'), 'Preview card should render');

    // Submitting with empty required answers is blocked via recordError
    fmContainer.querySelector('[data-pract="fm-prev-submit"]').click();
    assert.equal(fmCtrl.getState().forms.previewSubmitted, false);
    assert.ok(fmErrors.some((e) => e.includes('verplicht')));

    // Picking low rating (2 stars) triggers dynamic Sectie 2 branching
    fmContainer.querySelector('[data-pract="fm-prev-pick"][data-qid="q1"][data-val="2"]').click();
    assert.ok(fmContainer.querySelector('[data-prev-branch="active"]'), 'Low rating should trigger dynamic Sectie 2 branching');

    // Typing out-of-range value "99" fails validation on submit
    const q2Inp = fmContainer.querySelector('[data-prinput="fm-prev-inp"][data-qid="q2"]');
    q2Inp.value = '99';
    q2Inp.dispatchEvent({ type: 'input' });
    fmErrors.length = 0;
    fmContainer.querySelector('[data-pract="fm-prev-submit"]').click();
    assert.equal(fmCtrl.getState().forms.previewSubmitted, false);
    assert.ok(fmErrors.some((e) => e.includes('1 en 10')));

    // Valid answer "8" submits cleanly and renders REAL answers (2,00 and “8”) in Antwoorden tab
    const q2Inp2 = fmContainer.querySelector('[data-prinput="fm-prev-inp"][data-qid="q2"]');
    q2Inp2.value = '8';
    q2Inp2.dispatchEvent({ type: 'input' });
    fmContainer.querySelector('[data-pract="fm-prev-submit"]').click();
    assert.equal(fmCtrl.getState().forms.previewSubmitted, true);

    fmContainer.querySelector('[data-fmpivot="responses"]').click();
    assert.ok(fmContainer.innerHTML.includes('2,00'), 'Responses tab should render real submitted rating 2,00');
    assert.ok(fmContainer.innerHTML.includes('“8”'), 'Responses tab should render real submitted text answer “8”');
  } finally {
    fmCtrl.destroy();
  }

  // 3. Planner: unified Urgent #c50f1f label color, checklist bar, quickMoveBar bucket-rename sync, clickable board quick-complete
  const plContainer = createMockContainer();
  const plCtrl = ProductivityEngine.mount(plContainer, {
    config: {
      initialTool: 'planner',
      planner: {
        buckets: [
          { id: 'todo', name: 'Te doen' },
          { id: 'done', name: 'Afgerond' },
        ],
        cards: [
          { id: 'k1', bucketId: 'todo', title: 'Checklist testen', assignee: '', dueDate: '', overdue: true, labels: ['Urgent'], checklist: [{ id: 'ck1', text: 'Stap 1', done: true }, { id: 'ck2', text: 'Stap 2', done: false }] },
        ],
      },
      checks: { c1: { type: 'plannerNoOverdueInTodo' } },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    assert.ok(plContainer.innerHTML.includes('--lbl:#c50f1f'), 'Urgent label on board card should use #c50f1f');
    assert.ok(plContainer.querySelector('.prod-pl-ckbar'), 'Checklist progress bar should render on card');

    // Renaming bucket syncs quickMoveBar label live
    const bkInp = plContainer.querySelector('[data-prinput="pl-bucket-name"][data-bid="done"]');
    bkInp.value = 'Klaar gezet';
    bkInp.dispatchEvent({ type: 'input' });
    assert.equal(plContainer.querySelector('[data-pl-quick-label="done"]').textContent, 'Klaar gezet');

    // Clicking board progress circle moves card directly to done bucket and clears overdue
    plContainer.querySelector('[data-pract="pl-toggle-done"][data-cid="k1"]').click();
    assert.equal(plCtrl.getState().planner.cards[0].bucketId, 'done');
    assert.equal(plCtrl.getState().planner.cards[0].overdue, false);
  } finally {
    plCtrl.destroy();
  }
});

test('OneDriveEngine (R7-3): Alt+Shift+P Details Pane, Version diff + multi-version restore + Undo, custom metadata, Share nudges, and Recycle Bin pluralization', () => {
  const container = createMockContainer();
  const feedbackLog = [];
  const ctrl = OneDriveEngine.mount(container, {
    config: {
      initialArea: 'onedrive',
      folders: [
        { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
        { id: 'sub1', name: 'Stage2026', area: 'onedrive', parentId: 'root' },
        { id: 'sp-team', name: 'SharePoint — Team', area: 'sharepoint', parentId: null },
      ],
      files: [
        {
          id: 'f1',
          name: 'Klantlijst.xlsx',
          folderId: 'root',
          containsPii: true,
          version: '2.0',
          versions: ['1.0 (Goedgekeurd)', '2.0 (Huidig)'],
          metadata: { afdeling: 'Administratie', status: 'Concept' },
        },
        { id: 'f2', name: 'Verwijderd1.docx', folderId: 'sub1', deleted: true },
        { id: 'f3', name: 'Verwijderd2.docx', folderId: 'root', deleted: true },
      ],
      metadataColumns: ['Afdeling', 'Status', 'Bewaartermijn'],
      checks: {
        c1: { type: 'fileShared', fileId: 'f1', scope: 'org', role: 'view', requireExpiry: true },
        c2: { type: 'fileMetadata', fileId: 'f1', field: 'Bewaartermijn', valueIncludes: '5 jaar' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    // 1. Alt+Shift+P toggles Details Pane showing PII badge & document snippet
    assert.equal(container.querySelector('[data-od-detailspane="true"]'), null);
    container.querySelector('[data-od-root="true"]').dispatchEvent({ type: 'keydown', key: 'P', altKey: true, shiftKey: true });
    assert.ok(container.querySelector('[data-od-detailspane="true"]'), 'Alt+Shift+P should open Details Pane');
    assert.ok(container.innerHTML.includes('AVG: bevat persoonsgegevens'), 'Details Pane should display red AVG/PII badge');

    // Selecting folder updates Details Pane to folder summary
    container.querySelector('[data-odselect-folder="sub1"]').click();
    assert.ok(container.innerHTML.includes('Bestandsmap') && container.innerHTML.includes('Stage2026'));

    // Re-select f1 for version/meta/share checks
    container.querySelector('[data-odselect="f1"]').click();

    // 2. Version History shows visual diff, restores v1.0, allows restoring v2.0 back, and supports Ctrl+Z undo
    container.querySelector('[data-odact="open-dialog-versions"]').click();
    assert.ok(container.innerHTML.includes('Visuele vergelijking'), 'Version History should render visual diff');
    container.querySelector('[data-odact="restore-v1"]').click();
    assert.equal(ctrl.getState().files[0].version, '1.0');
    container.querySelector('[data-odact="open-dialog-versions"]').click();
    const restoreV2Btn = container.querySelector('[data-odact="restore-version"][data-ver="2.0"]');
    assert.ok(restoreV2Btn, 'Non-current v2.0 should offer restore-version button');
    restoreV2Btn.click();
    assert.equal(ctrl.getState().files[0].version, '2.0');
    // Ctrl+Z undoes restore-version back to 1.0
    container.querySelector('[data-od-root="true"]').dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true });
    assert.equal(ctrl.getState().files[0].version, '1.0', 'Ctrl+Z should undo version restore');

    // 3. SharePoint Metadata dialog edits Afdeling and custom column Bewaartermijn
    container.querySelector('[data-odact="open-dialog-meta"]').click();
    container.querySelector('[data-odinput="meta-afdeling"]').value = 'Logistiek';
    container.querySelector('[data-odinput="meta-custom"][data-col="Bewaartermijn"]').value = '5 jaar';
    container.querySelector('[data-odact="save-meta"]').click();
    assert.equal(ctrl.getState().files[0].metadata.afdeling, 'Logistiek');
    assert.equal(ctrl.getState().files[0].metadata.Bewaartermijn, '5 jaar');
    assert.equal(ctrl.evaluate().statusMap.c2, true);

    // 4. Share dialog has visible labels, Copy Link button, and missing-expiry 'info' nudge
    container.querySelector('[data-odact="open-dialog-share"]').click();
    assert.ok(container.innerHTML.includes('Wie heeft toegang?') && container.querySelector('[data-odact="copy-link"]'));
    container.querySelector('[data-odinput="share-scope"]').value = 'org';
    container.querySelector('[data-odinput="share-role"]').value = 'view';
    container.querySelector('[data-odinput="share-expiry"]').value = '';
    feedbackLog.length = 0;
    container.querySelector('[data-odact="save-share"]').click();
    assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('vervaldatum')), 'Missing expiry should emit didactic info nudge');

    // 5. Recycle Bin uses plural "2 verwijderde items" + 30-day retention note + original folder location
    container.querySelector('[data-odtab="recycle"]').click();
    assert.ok(container.innerHTML.includes('2 verwijderde items'));
    assert.ok(container.innerHTML.includes('30 dagen'));
    assert.ok(container.innerHTML.includes('Oorspronkelijke locatie: Stage2026'));
  } finally {
    ctrl.destroy();
  }
});

test('TeamsEngine (R7-3): visual screen-leak preview, Lobby Toelaten/Weigeren, ask-consent pre-join guard, channelNameIncludes, reply/channel nudges, coauthor starter & headline', () => {
  // Adaptive coauthor starter
  assert.ok(TeamsEngine.buildCoauthorStarter('Begroting_Q4.xlsx').includes('Excel-overzicht'));
  assert.ok(TeamsEngine.buildCoauthorStarter('Kickoff.pptx').includes('Dia 1:'));

  const container = createMockContainer();
  const feedbackLog = [];
  const errors = [];
  const ctrl = TeamsEngine.mount(container, {
    config: {
      initialSection: 'posts',
      checks: {
        c1: { type: 'channelCreated', nameIncludes: 'Vertrouwelijk', isPrivate: true },
        c2: { type: 'threadReply', threadId: 'th1', requireMention: true },
        c3: { type: 'postCreated', channelNameIncludes: 'Vertrouwelijk', postType: 'announcement' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  try {
    // 1. Reply without @ triggers didactic 'info' nudge; quick @ button inserts @Stagebegeleider
    container.querySelector('[data-tminput="reply-th1"]').value = 'Ik kijk er zo naar';
    container.querySelector('[data-tmact="reply"][data-tid="th1"]').click();
    assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('@vermelding')));
    container.querySelector('[data-tmact="reply-mention"][data-tid="th1"]').click();
    assert.ok(container.querySelector('[data-tminput="reply-th1"]').value.includes('@Stagebegeleider'));

    // 2. Creating non-private channel when isPrivate:true required emits didactic 'info' nudge
    feedbackLog.length = 0;
    container.querySelector('[data-tminput="new-chan"]').value = 'OpenbaarTest';
    container.querySelector('[data-tmact="add-chan"]').click();
    assert.ok(feedbackLog.some((f) => f.type === 'info' && f.msg.includes('Privékanaal')));

    // Create private channel 'Vertrouwelijk HR' and post announcement with custom headline
    container.querySelector('[data-tminput="new-chan"]').value = 'Vertrouwelijk HR';
    const privCb = container.querySelector('[data-tminput="new-chan-priv"]');
    privCb.checked = true;
    privCb.dispatchEvent({ type: 'change' });
    container.querySelector('[data-tmact="add-chan"]').click();

    const typeSel = container.querySelector('[data-tminput="post-type"]');
    typeSel.value = 'announcement';
    typeSel.dispatchEvent({ type: 'change' });
    const headInp = container.querySelector('[data-tminput="post-headline"]');
    assert.ok(headInp, 'Switching composer to announcement should reveal optional headline input');
    headInp.value = 'Nieuwe AVG-afspraken';
    headInp.dispatchEvent({ type: 'input' });
    container.querySelector('[data-tminput="post-text"]').value = 'Lees voor vrijdag de bijgewerkte privacyregels door.';
    container.querySelector('[data-tmact="new-post"]').click();
    assert.equal(ctrl.evaluate().statusMap.c3, true, 'postCreated.channelNameIncludes should pass on newly created channel');
    assert.ok(container.innerHTML.includes('Nieuwe AVG-afspraken'), 'Custom announcement headline should render in banner');

    // 3. Meeting: pre-join guard on ask-consent, visual AVG screen-leak preview + stop-leak-share, Lobby Weigeren
    container.querySelector('[data-tmsec="meeting"]').click();
    feedbackLog.length = 0;
    container.querySelector('[data-tmact="ask-consent"]').click();
    assert.equal(ctrl.getState().meeting.recordingConsentAsked, false, 'ask-consent must be guarded until joined');
    assert.ok(feedbackLog.some((f) => f.msg.includes('Deelnemen aan vergadering')));

    // Join, enable lobby, deny guest in People panel
    container.querySelector('[data-tmact="toggle-join"]').click();
    container.querySelector('[data-tmact="toggle-lobby"]').click();
    container.querySelector('[data-tmmpanel="people"]').click();
    const denyBtn = container.querySelector('[data-tmact="lobby-deny"]');
    assert.ok(denyBtn && container.querySelector('[data-tmact="lobby-admit"]'), 'Lobby should expose interactive Toelaten and Weigeren buttons');
    denyBtn.click();
    assert.ok(container.innerHTML.includes('geweigerd in de lobby'));

    // Screen share triggers visual AVG leak preview; clicking recovery switches cleanly to window
    container.querySelector('[data-tmmshare="toggle"]').click();
    container.querySelector('[data-tmact="share-screen"]').click();
    assert.ok(container.querySelector('[data-tm-leak-preview="true"]'), 'share-screen should render visual AVG leak preview');
    assert.ok(errors.some((e) => e.includes('Privacyrisico')));
    container.querySelector('[data-tmact="stop-leak-share"]').click();
    assert.equal(container.querySelector('[data-tm-leak-preview="true"]'), null);
    assert.equal(ctrl.getState().meeting.shareMode, 'window');
  } finally {
    ctrl.destroy();
  }
});

test('ProductivityEngine (R7-5 Wave 3): Forms choice/date + Validatie (1–10) never soft-locks Preview on n4-onenote-forms-planner-w5-m1 while text still validates 1–10', () => {
  const n4ProdLessons = require('../../js/data/n4-onenote-forms-planner.js');
  const w5Lesson = n4ProdLessons.find((l) => l.id === 'n4-onenote-forms-planner-w5');
  assert.ok(w5Lesson, 'n4-onenote-forms-planner-w5 lesson should exist');
  const origMission = w5Lesson.missions.find((m) => m.id === 'n4-onenote-forms-planner-w5-m1');
  assert.ok(origMission, 'n4-onenote-forms-planner-w5-m1 mission should exist');

  // 1. Reproduce exact exam workflow: add choice question, mark required + Validatie (1–10) on choice, submit Preview cleanly
  const missionClone = structuredClone(origMission);
  const container = createMockContainer();
  const feedbackLog = [];
  const errors = [];
  const ctrl = ProductivityEngine.mount(container, missionClone, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbackLog.push({ msg, type }); },
    recordError(msg) { errors.push(msg); },
    completeMission() {},
  });

  try {
    // Add a new choice question (default type when clicking + Nieuwe toevoegen)
    container.querySelector('[data-pract="fm-new"]').click();
    const qTextInp = container.querySelector('[data-prinput="fm-qtext"]');
    qTextInp.value = 'Welke afdeling meldt het incident?';
    container.querySelector('[data-pract="fm-add-q"]').click();

    const qs = ctrl.getState().forms.questions;
    assert.equal(qs.length, 2);
    const choiceQ = qs[1];
    assert.equal(choiceQ.qType, 'choice');

    // Mark both questions required and toggle Validatie (1–10) on the choice question
    container.querySelector('[data-pract="fm-req"][data-qid="q1"]').click();
    container.querySelector('[data-pract="fm-req"][data-qid="' + choiceQ.id + '"]').click();

    feedbackLog.length = 0;
    const moreBtns = container.querySelectorAll('.prod-fq__more');
    moreBtns[1].click();
    container.querySelector('[data-pract="fm-val"][data-qid="' + choiceQ.id + '"]').click();
    assert.ok(
      feedbackLog.some((f) => f.type === 'info' && f.msg.includes('Validatie') && /tekst|score/i.test(f.msg)),
      'Toggling Validatie on choice question should keep Validatie text and emit M365 info tip'
    );

    // Add a date question too and enable required + Validatie (1–10) on date
    container.querySelector('[data-pract="fm-new"]').click();
    container.querySelector('[data-pract="fm-pick-type"][data-val="date"]').click();
    container.querySelector('[data-prinput="fm-qtext"]').value = 'Gewenste oplosdatum';
    container.querySelector('[data-pract="fm-add-q"]').click();
    const dateQ = ctrl.getState().forms.questions[2];
    assert.equal(dateQ.qType, 'date');
    container.querySelector('[data-pract="fm-req"][data-qid="' + dateQ.id + '"]').click();
    const moreBtnsAfter = container.querySelectorAll('.prod-fq__more');
    moreBtnsAfter[2].click();
    container.querySelector('[data-pract="fm-val"][data-qid="' + dateQ.id + '"]').click();

    // Also enable Validatie (1–10) on text q1 so we verify text still enforces 1–10 while choice & date do not soft-lock
    const moreBtnsText = container.querySelectorAll('.prod-fq__more');
    moreBtnsText[0].click();
    container.querySelector('[data-pract="fm-val"][data-qid="q1"]').click();

    // Open Voorbeeld, fill choice + date + invalid text '99' -> must reject '99'
    container.querySelector('[data-pract="fm-preview"]').click();
    const q1Prev = container.querySelector('[data-prinput="fm-prev-inp"][data-qid="q1"]');
    q1Prev.value = '99';
    q1Prev.dispatchEvent({ type: 'input' });
    container.querySelector('[data-pract="fm-prev-pick"][data-qid="' + choiceQ.id + '"]').click();
    const datePrev = container.querySelector('[data-prinput="fm-prev-inp"][data-qid="' + dateQ.id + '"]');
    datePrev.value = '2026-06-15';
    datePrev.dispatchEvent({ type: 'input' });

    errors.length = 0;
    container.querySelector('[data-pract="fm-prev-submit"]').click();
    assert.equal(ctrl.getState().forms.previewSubmitted, false, 'Text question with Validatie (1–10) must still reject 99');
    assert.ok(errors.some((e) => e.includes('1 en 10')), 'Rejecting 99 should report 1 en 10 error');

    // Fix text q1 to '8' while choice ('Optie 1') and date ('2026-06-15') both have Validatie (1–10) -> must submit cleanly
    errors.length = 0;
    const q1PrevValid = container.querySelector('[data-prinput="fm-prev-inp"][data-qid="q1"]');
    q1PrevValid.value = '8';
    q1PrevValid.dispatchEvent({ type: 'input' });
    container.querySelector('[data-pract="fm-prev-submit"]').click();
    assert.equal(errors.length, 0, 'Choice and date questions with Validatie (1–10) must not soft-lock Voorbeeld submit');
    assert.equal(ctrl.getState().forms.previewSubmitted, true, 'Voorbeeld → Verzenden must succeed with valid text 8 + choice + date');
  } finally {
    ctrl.destroy();
  }
});

test('SecurityAiEngine (R7-5 Wave 3): all 7 N2–N4 phishing missions render clickable .sec-hot--link, n3-w5-m1 maps fl3 cleanly, n2-w5-m2 preserves € 3,95, strict boolean statusMap, and /i weak password check', () => {
  const n2Lessons = require('../../js/data/n2-veilig-ai.js');
  const n3Lessons = require('../../js/data/n3-veilig-ai.js');
  const n4Lessons = require('../../js/data/n4-veilig-ai.js');
  const allMissions = [...n2Lessons, ...n3Lessons, ...n4Lessons].flatMap((l) => l.missions);

  const phishingIds = [
    'n2-veilig-ai-w2-m1',
    'n2-veilig-ai-w2-m2',
    'n2-veilig-ai-w2-m3',
    'n2-veilig-ai-w5-m2',
    'n3-veilig-ai-w5-m1',
    'n4-veilig-ai-w1-m2',
    'n4-veilig-ai-w5-m1',
  ];

  for (const id of phishingIds) {
    const orig = allMissions.find((m) => m.id === id);
    assert.ok(orig, `Phishing mission ${id} should exist`);
    const clone = structuredClone(orig);
    clone.config.initialMode = 'phishing';
    const container = createMockContainer();
    const ctrl = SecurityAiEngine.mount(container, clone, {
      updateChecklist() {},
      showFeedback() {},
      recordError() {},
      completeMission() {},
    });

    try {
      const linkHot = container.querySelector('.sec-hot--link');
      assert.ok(linkHot, `${id} must render clickable .sec-hot--link hotspot`);
      const targetFlagId = linkHot.getAttribute('data-shot');
      assert.ok(targetFlagId, `${id} .sec-hot--link must target a flag id`);

      if (id === 'n3-veilig-ai-w5-m1') {
        assert.equal(targetFlagId, 'fl3', 'n3-veilig-ai-w5-m1 .sec-hot--link must map to fl3');
        assert.ok(
          (linkHot.getAttribute('title') || '').includes('portaal-factuurcheck.invalid/akkoord') &&
          /<span[^>]*sec-hot--link[^>]*data-shot="fl3"[^>]*>portaal-factuurcheck\.invalid\/akkoord/.test(container.innerHTML),
          'n3-veilig-ai-w5-m1 .sec-hot--link must contain full URL mapped to fl3'
        );
        assert.ok(
          /<span[^>]*data-shot="fl2"[^>]*>vandaag vóór 16:00 uur<\/span>/.test(container.innerHTML),
          'n3-veilig-ai-w5-m1 urgency hotspot must stay bounded to "vandaag vóór 16:00 uur"'
        );
        assert.ok(
          !/<span[^>]*data-shot="fl4"[^>]*>[^<]*IBAN/.test(container.innerHTML),
          'n3-veilig-ai-w5-m1 safe flag fl4 must never hijack fake IBAN hotspot'
        );
      }

      if (id === 'n2-veilig-ai-w5-m2') {
        assert.ok(container.innerHTML.includes('€ 3,95'), 'n2-veilig-ai-w5-m2 must keep € 3,95 intact without splitting at decimal comma');
        assert.ok(!container.innerHTML.includes('€ 3</span>,95'), 'n2-veilig-ai-w5-m2 must not split € 3,95 across span boundary');
        assert.equal(targetFlagId, 'fl3', 'n2-veilig-ai-w5-m2 .sec-hot--link must map to fl3');
      }

      linkHot.click();
      const markedFlag = ctrl.getState().phishing.flags.find((f) => f.id === targetFlagId);
      assert.equal(markedFlag && markedFlag.marked, true, `${id} clicking .sec-hot--link must mark ${targetFlagId}`);
    } finally {
      ctrl.destroy();
    }
  }

  // Strict boolean statusMap on n2-veilig-ai-w5-m2 when allRed && noFalse with empty or wrong actionTaken
  const n2w5m2 = allMissions.find((m) => m.id === 'n2-veilig-ai-w5-m2');
  const stEmpty = SecurityAiEngine.createInitialState(n2w5m2.config);
  stEmpty.phishing.flags.forEach((f) => { if (f.isRedFlag) f.marked = true; });
  const resEmpty = SecurityAiEngine.evaluateMission(stEmpty, n2w5m2.config);
  assert.strictEqual(resEmpty.statusMap.c2, false, 'statusMap.c2 must be strict boolean false when actionTaken is empty');

  const stWrong = SecurityAiEngine.createInitialState(n2w5m2.config);
  stWrong.phishing.flags.forEach((f) => { if (f.isRedFlag) f.marked = true; });
  stWrong.phishing.actionTaken = 'verify_phone';
  const resWrong = SecurityAiEngine.evaluateMission(stWrong, n2w5m2.config);
  assert.strictEqual(resWrong.statusMap.c2, false, 'statusMap.c2 must be strict boolean false when actionTaken does not match requiredAction');

  // Case-insensitive repeated-character check in WEAK_PW_RULES
  assert.ok(SecurityAiEngine.scorePassphrase('Aaaa1234!5678') <= 45, 'Mixed-case repeated characters Aaaa1234!5678 must be flagged weak (<=45)');
  assert.ok(SecurityAiEngine.scorePassphrase('Westpoort-Stage-2026!') >= 80, 'Strong passphrase must remain >=80');
});

test('OneDriveEngine (R7-5 Wave 3): symmetric case-insensitive fileMetadata lookup resolves lowercase rule.field against capitalized metadata key', () => {
  const cfg = {
    files: [
      {
        id: 'f1',
        name: 'Archief_2026.docx',
        folderId: 'root',
        metadata: { Bewaartermijn: '5 jaar', status: 'Definitief' },
      },
    ],
    checks: {
      c1: { type: 'fileMetadata', fileId: 'f1', field: 'bewaartermijn', valueIncludes: '5 jaar' },
      c2: { type: 'fileMetadata', fileId: 'f1', field: 'Status', valueIncludes: 'Definitief' },
      c3: { type: 'fileMetadata', fileId: 'f1', field: 'bewaartermijn', valueIncludes: '10 jaar' },
    },
  };
  const st = OneDriveEngine.createInitialState(cfg);
  const res = OneDriveEngine.evaluateMission(st, cfg);
  assert.strictEqual(res.statusMap.c1, true, 'Lowercase rule.field should match capitalized metadata key Bewaartermijn');
  assert.strictEqual(res.statusMap.c2, true, 'Capitalized rule.field should match lowercase metadata key status');
  assert.strictEqual(res.statusMap.c3, false, 'Non-matching metadata value must still fail');
});

test('SecurityAiEngine (R8-3 E-P0-1, E-P0-2, E-P0-3): uniform Copilot [Bron controleren], Purview safe-span filtering, and phishing decoy hotspot exclusion', () => {
  // E-P0-1: No visual giveaway before click/inspection on Copilot claims
  const copContainer = createMockContainer();
  const copErrors = [];
  const copCtrl = SecurityAiEngine.mount(copContainer, {
    config: {
      initialMode: 'copilot',
      copilot: {
        aiOutputs: [
          { id: 'ao1', text: 'OneDrive bewaart versiegeschiedenis automatisch.', isHallucination: false, explanation: 'Bevestigd in M365-documentatie.' },
          { id: 'ao2', text: 'Microsoft geeft gratis 999 TB onbeperkte opslag.', isHallucination: true, explanation: 'Onjuist: vaste onderwijsquota.' },
        ],
      },
      checks: { c1: { type: 'copilotHallucinationsFlagged' } },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { copErrors.push(msg); },
    completeMission() {},
  });

  try {
    const initialUnverified = copContainer.innerHTML.match(/\[Bron controleren\]/g) || [];
    assert.equal(initialUnverified.length, 2, 'ALL unflagged Copilot claims must display uniform [Bron controleren] before inspection');
    assert.equal(copContainer.querySelector('.sec-cop-cite'), null, 'Verified citation superscript must NOT appear before claim is inspected');

    // Inspecting true claim reveals citation superscript + Factcheck explanation
    copContainer.querySelector('[data-sact="toggle-hall"][data-aoid="ao1"]').click();
    assert.ok(copErrors.length >= 1, 'Clicking valid claim should record an error');
    assert.ok(copContainer.querySelector('.sec-cop-cite'), 'Verified citation superscript should appear after inspecting true claim');
    assert.ok(copContainer.querySelector('[data-cp-explain="ao1"]'), 'True claim explanation should render after inspection');
    assert.equal((copContainer.innerHTML.match(/\[Bron controleren\]/g) || []).length, 1, 'Uninspected hallucination must still show [Bron controleren]');

    // Flagging hallucination reveals explanation and updates badge
    copContainer.querySelector('[data-sact="toggle-hall"][data-aoid="ao2"]').click();
    assert.ok(copContainer.innerHTML.includes('[Geen geverifieerde bron]'), 'Flagged hallucination should show [Geen geverifieerde bron]');
    assert.ok(copContainer.querySelector('[data-cp-explain="ao2"]'), 'Flagged hallucination explanation should render');
  } finally {
    copCtrl.destroy();
  }

  // Load real N2 & N4 Veilig-AI lesson packs for live E-P0-2 and E-P0-3 checks
  const prevWin = globalThis.window;
  const prevO365 = globalThis.O365;
  const loadedLessons = [];
  globalThis.window = globalThis;
  globalThis.O365 = { registerLessons(arr) { loadedLessons.push(...arr); } };
  try {
    delete require.cache[require.resolve('../../js/data/n2-veilig-ai.js')];
    delete require.cache[require.resolve('../../js/data/n3-veilig-ai.js')];
    delete require.cache[require.resolve('../../js/data/n4-veilig-ai.js')];
    require('../../js/data/n2-veilig-ai.js');
    require('../../js/data/n3-veilig-ai.js');
    require('../../js/data/n4-veilig-ai.js');
  } finally {
    globalThis.window = prevWin;
    globalThis.O365 = prevO365;
  }
  const allMissions = loadedLessons.flatMap((l) => l.missions || []);

  // E-P0-2: Purview detectPii() must ignore isPii: false spans on n2-veilig-ai-w3-m3 (sp5) and n4-veilig-ai-w2-m1 (sp3)
  for (const avgId of ['n2-veilig-ai-w3-m3', 'n4-veilig-ai-w2-m1']) {
    const orig = allMissions.find((m) => m.id === avgId);
    assert.ok(orig, `AVG mission ${avgId} should exist`);
    const clone = structuredClone(orig);
    clone.config.initialMode = 'avg';
    const avgContainer = createMockContainer();
    const avgCtrl = SecurityAiEngine.mount(avgContainer, clone, {
      updateChecklist() {},
      showFeedback() {},
      recordError() {},
      completeMission() {},
    });
    try {
      const piiSpans = avgCtrl.getState().avg.spans.filter((sp) => sp.isPii);
      assert.ok(piiSpans.length > 0, `${avgId} should have real PII spans`);
      for (const sp of piiSpans) {
        avgContainer.querySelector(`[data-sact="toggle-redact"][data-spid="${sp.id}"]`).click();
      }
      assert.ok(avgContainer.innerHTML.includes('✓ Geredigeerd'), `${avgId} Purview list must mark detected PII as ✓ Geredigeerd`);
      assert.ok(!avgContainer.innerHTML.includes('× gevonden'), `${avgId} Purview must NOT show remaining false-positive hits on isPii: false spans`);
    } finally {
      avgCtrl.destroy();
    }
  }

  // E-P0-3: Phishing hotByClass must exclude isRedFlag: false decoys (QR graphic & euro decoys)
  for (const phId of ['n2-veilig-ai-w2-m3', 'n2-veilig-ai-w2-m2', 'n3-veilig-ai-w5-m1']) {
    const orig = allMissions.find((m) => m.id === phId);
    assert.ok(orig, `Phishing mission ${phId} should exist`);
    const clone = structuredClone(orig);
    clone.config.initialMode = 'phishing';
    const phContainer = createMockContainer();
    const phCtrl = SecurityAiEngine.mount(phContainer, clone, {
      updateChecklist() {},
      showFeedback() {},
      recordError() {},
      completeMission() {},
    });
    try {
      const decoyIds = new Set(phCtrl.getState().phishing.flags.filter((f) => !f.isRedFlag).map((f) => f.id));
      const hotNodes = phContainer.querySelectorAll('[data-shot]');
      for (const node of hotNodes) {
        const sid = node.getAttribute('data-shot');
        assert.equal(decoyIds.has(sid), false, `${phId} must never wire safe decoy flag ${sid} to a clickable hotspot`);
      }
      if (phId === 'n2-veilig-ai-w2-m3') {
        assert.equal(phContainer.querySelector('.sec-hot--qr'), null, 'n2-veilig-ai-w2-m3 safe QR decoy must not become clickable .sec-hot--qr trap');
      }
    } finally {
      phCtrl.destroy();
    }
  }
});

test('SecurityAiEngine (R8-3 E-P1-4): live passphrase downgrade, digit input sync, toggle-ON/OFF copy + live-PII warning, and license WAAROM coaching', () => {
  // 1. Live passphrase evaluateLive() on delete + digit input sync on mfa-number and push-number
  let latestStatus = {};
  const mfaContainer = createMockContainer();
  const mfaCtrl = SecurityAiEngine.mount(mfaContainer, {
    config: {
      initialMode: 'mfa',
      mfa: { pushPromptVisible: true },
      checks: { c1: { type: 'strongPassphrase', minScore: 80 } },
    },
  }, {
    updateChecklist(st) { latestStatus = st; },
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    const pwInp = mfaContainer.querySelector('[data-sinput="passphrase"]');
    pwInp.value = 'Westpoort-Stage-2026!';
    pwInp.dispatchEvent({ type: 'input' });
    assert.strictEqual(latestStatus.c1, true, 'Strong passphrase input should mark c1 true');

    pwInp.value = 'kort';
    pwInp.dispatchEvent({ type: 'input' });
    assert.strictEqual(latestStatus.c1, false, 'Deleting passphrase below score 80 must immediately update checklist c1 back to false');

    const pushInp = mfaContainer.querySelector('[data-sinput="push-number"]');
    pushInp.value = 'ab4z9x';
    pushInp.dispatchEvent({ type: 'input' });
    assert.equal(pushInp.value, '49', 'push-number input must sync sanitized digits back to this.value');

    mfaContainer.querySelector('[data-sact="toggle-mfa"]').click();
    const mfaNumInp = mfaContainer.querySelector('[data-sinput="mfa-number"]');
    mfaNumInp.value = 'x7y8z';
    mfaNumInp.dispatchEvent({ type: 'input' });
    assert.equal(mfaNumInp.value, '78', 'mfa-number input must sync sanitized digits back to this.value');
  } finally {
    mfaCtrl.destroy();
  }

  // 2. Copilot cp-scrub live-PII warning & toggle-off copy, cp-label/cp-green toggle-off copy, and cp-license WAAROM coaching
  const fb = [];
  const cpContainer = createMockContainer();
  const cpCtrl = SecurityAiEngine.mount(cpContainer, {
    config: {
      initialMode: 'copilot',
      checks: {
        c1: { type: 'licenseSelected', expected: 'cc-by' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { fb.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    const goalInp = cpContainer.querySelector('[data-sinput="cp-goal"]');
    goalInp.value = 'Mail de klant jan.jansen@gmail.com over het project';
    goalInp.dispatchEvent({ type: 'input' });

    fb.length = 0;
    cpContainer.querySelector('[data-sact="cp-scrub"]').click();
    assert.ok(
      fb.some((f) => f.type === 'info' && /Let op \(AVG\)/i.test(f.msg)),
      'Clicking cp-scrub ON while live PII is present must emit AVG warning'
    );

    fb.length = 0;
    cpContainer.querySelector('[data-sact="cp-scrub"]').click();
    assert.ok(
      fb.some((f) => f.type === 'info' && /uitgeschakeld/i.test(f.msg)),
      'Toggling cp-scrub OFF must emit toggle-off message'
    );

    cpContainer.querySelector('[data-sact="cp-label"]').click();
    fb.length = 0;
    cpContainer.querySelector('[data-sact="cp-label"]').click();
    assert.ok(fb.some((f) => f.type === 'info' && /uitgeschakeld/i.test(f.msg)), 'Toggling cp-label OFF must emit toggle-off copy');

    cpContainer.querySelector('[data-sact="cp-green"]').click();
    fb.length = 0;
    cpContainer.querySelector('[data-sact="cp-green"]').click();
    assert.ok(fb.some((f) => f.type === 'info' && /uitgeschakeld/i.test(f.msg)), 'Toggling cp-green OFF must emit toggle-off copy');

    fb.length = 0;
    const licSel = cpContainer.querySelector('[data-sinput="cp-license"]');
    licSel.value = 'public-domain';
    licSel.dispatchEvent({ type: 'change' });
    assert.ok(
      fb.some((f) => f.type === 'info' && /CC-BY/i.test(f.msg)),
      'Selecting wrong license must emit WAAROM info coaching pointing to expected license'
    );
  } finally {
    cpCtrl.destroy();
  }
});

test('OneDriveEngine (R8-3 E-P1-2, E-P2-1): tab-switch selection sync, SharePoint-scoped viewFilter, Undo activeArea+policySaved, basename rename, dedup col, adaptive diff & 1 item singular', () => {
  const fb = [];
  const container = createMockContainer();
  const ctrl = OneDriveEngine.mount(container, {
    config: {
      folders: [
        { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
        { id: 'sp-team', name: 'SharePoint Team', area: 'sharepoint', parentId: null },
      ],
      files: [
        {
          id: 'f_od',
          name: 'Begroting_Q4.xlsx',
          folderId: 'root',
          version: '3.0',
          versions: ['1.0 (Goedgekeurd)', '2.0 (Concept)', '3.0 (Huidig)'],
          share: { scope: 'private', role: 'view', expiry: '' },
          metadata: { status: 'Concept', afdeling: 'Financiën' },
          deleted: false,
        },
        {
          id: 'f_sp',
          name: 'Handleiding_SP.docx',
          folderId: 'sp-team',
          version: '1.0',
          versions: ['1.0 (Initieel)'],
          share: { scope: 'org', role: 'view', expiry: '' },
          metadata: { status: 'UniekeSPStatus', afdeling: 'ICT' },
          deleted: false,
        },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { fb.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    // 1. Singular "1 item" in status bar (not "1 items")
    assert.ok(container.innerHTML.includes('1 item ·') || container.innerHTML.includes('<span>1 item</span>') || /\b1 item\b/.test(container.innerHTML), 'Folder with 1 file should display "1 item"');
    assert.ok(!container.innerHTML.includes('1 items'), 'Status bar must not say "1 items"');

    // 2. Adaptive Version History diff shows v1.0 <-> v3.0 and Excel-specific copy for .xlsx
    container.querySelector('[data-odselect="f_od"]').click();
    container.querySelector('[data-odact="open-dialog-versions"]').click();
    assert.ok(container.innerHTML.includes('v1.0 ↔ v3.0'), 'Version diff should reflect actual oldest/newest versions v1.0 ↔ v3.0');
    assert.ok(container.innerHTML.includes('SOM-formules'), 'Version diff for .xlsx should show Excel-adapted copy');
    container.querySelector('[data-odact="close-dialog"]').click();

    // 3. Basename-only selection on inline file rename
    let selRangeArgs = null;
    const origQS = container.querySelector;
    container.querySelector = function (sel) {
      const node = origQS.call(container, sel);
      if (sel === '[data-odinput="inline-rename"]' && node) {
        node.setSelectionRange = function (a, b) { selRangeArgs = [a, b]; };
      }
      return node;
    };
    container.querySelector('[data-odact="start-rename"]').click();
    container.querySelector = origQS;
    assert.deepEqual(selRangeArgs, [0, 12], 'Inline file rename of Begroting_Q4.xlsx must select basename 0..12 only');
    container.querySelector('[data-odact="cancel-inline"]').click();

    // 4. Tab switch re-syncs selectedFileId and scopes activeViewFilter to SharePoint only
    container.querySelector('[data-odtab="sharepoint"]').click();
    assert.equal(ctrl.getState().selectedFileId, 'f_sp', 'Switching to SharePoint must select first visible SharePoint file, not stale OneDrive file');
    assert.equal(ctrl.getState().selectedFolderId, null);

    // Block case-insensitive duplicate SharePoint column
    const colCountBefore = ctrl.getState().metadataColumns.length;
    container.querySelector('[data-odinput="new-col"]').value = 'Bewaartermijn';
    container.querySelector('[data-odact="add-col"]').click();
    assert.equal(ctrl.getState().metadataColumns.length, colCountBefore + 1);
    fb.length = 0;
    container.querySelector('[data-odinput="new-col"]').value = 'bewaartermijn';
    container.querySelector('[data-odact="add-col"]').click();
    assert.equal(ctrl.getState().metadataColumns.length, colCountBefore + 1, 'Case-insensitive duplicate SharePoint column must be blocked');
    assert.ok(fb.some((f) => f.type === 'info' && /bestaat al/i.test(f.msg)));

    // Apply SharePoint view filter, then switch back to OneDrive -> f_od must NOT be hidden!
    container.querySelector('[data-odinput="view-filter"]').value = 'UniekeSPStatus';
    container.querySelector('[data-odact="apply-view-filter"]').click();
    container.querySelector('[data-odtab="onedrive"]').click();
    assert.equal(ctrl.getState().selectedFileId, 'f_od', 'OneDrive file must remain visible and selected despite SharePoint activeViewFilter');
    assert.ok(container.innerHTML.includes('Begroting_Q4.xlsx'), 'SharePoint activeViewFilter must not hide OneDrive files');

    // Switching to recycle/guests clears selectedFileId
    container.querySelector('[data-odtab="recycle"]').click();
    assert.equal(ctrl.getState().selectedFileId, null, 'Switching to recycle must clear selectedFileId');
    container.querySelector('[data-odtab="guests"]').click();
    assert.equal(ctrl.getState().selectedFileId, null, 'Switching to guests must clear selectedFileId');

    // save-policy pushes Undo history and Ctrl+Z restores policySaved & activeArea
    container.querySelector('[data-odact="save-policy"]').click();
    assert.strictEqual(ctrl.getState().policySaved, true);
    container.querySelector('[data-od-root="true"]').dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true });
    assert.strictEqual(ctrl.getState().policySaved, false, 'Ctrl+Z should undo save-policy');
    assert.equal(ctrl.getState().activeArea, 'sharepoint', 'Ctrl+Z should also restore activeArea from previous snapshot');
  } finally {
    ctrl.destroy();
  }
});

test('TeamsEngine (R8-3 E-P1-3, E-P2-1): meeting leave resets active states, minLength coaching on post/reply, dynamic share preview & headline search', () => {
  const fb = [];
  const container = createMockContainer();
  const ctrl = TeamsEngine.mount(container, {
    config: {
      initialSection: 'posts',
      files: [{ id: 'f1', name: 'Rooster_Westpoort.xlsx', edited: false, pinnedAsTab: false }],
      checks: {
        c1: { type: 'postCreated', minLength: 15 },
        c2: { type: 'threadReply', threadId: 'th1', minLength: 12 },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { fb.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    // 1. Short new-post and reply emit 'info' minLength coaching instead of false green success
    fb.length = 0;
    container.querySelector('[data-tminput="post-text"]').value = 'Kort ok';
    container.querySelector('[data-tmact="new-post"]').click();
    assert.ok(
      fb.some((f) => f.type === 'info' && /minimaal 15 tekens/i.test(f.msg)),
      'new-post below mission minLength must emit info coaching'
    );

    fb.length = 0;
    container.querySelector('[data-tminput="reply-th1"]').value = 'Top!';
    container.querySelector('[data-tmact="reply"][data-tid="th1"]').click();
    assert.ok(
      fb.some((f) => f.type === 'info' && /minimaal 12 tekens/i.test(f.msg)),
      'reply below mission minLength must emit info coaching'
    );

    // 2. Announcement headline is searchable via Ctrl+E / search box
    const typeSel = container.querySelector('[data-tminput="post-type"]');
    typeSel.value = 'announcement';
    typeSel.dispatchEvent({ type: 'change' });
    container.querySelector('[data-tminput="post-headline"]').value = 'Brandveiligheid';
    container.querySelector('[data-tminput="post-text"]').value = 'Controle vindt vrijdag om 10:00 plaats.';
    container.querySelector('[data-tmact="new-post"]').click();

    const searchInp = container.querySelector('[data-tminput="search"]');
    searchInp.value = 'Brandveiligheid';
    searchInp.dispatchEvent({ type: 'change' });
    assert.ok(container.innerHTML.includes('Brandveiligheid'), 'Teams search must match announcement headline');

    // 3. Dynamic shared-window filename + meeting leave resets shareMode, recordingStarted & handRaised
    container.querySelector('[data-tmsec="meeting"]').click();
    container.querySelector('[data-tmact="toggle-join"]').click();
    container.querySelector('[data-tmact="toggle-hand"]').click();
    container.querySelector('[data-tmmshare="toggle"]').click();
    container.querySelector('[data-tmact="share-window"]').click();
    assert.ok(container.innerHTML.includes('Rooster_Westpoort.xlsx — Excel'), 'Shared window preview should show state.files[0].name and Excel label');
    container.querySelector('[data-tmact="ask-consent"]').click();
    container.querySelector('[data-tmact="start-rec"]').click();
    assert.strictEqual(ctrl.getState().meeting.recordingStarted, true);
    assert.strictEqual(ctrl.getState().meeting.handRaised, true);
    assert.equal(ctrl.getState().meeting.shareMode, 'window');

    // Leave meeting -> resets shareMode, recordingStarted, handRaised
    container.querySelector('[data-tmact="toggle-join"]').click();
    const afterLeave = ctrl.getState().meeting;
    assert.strictEqual(afterLeave.joined, false);
    assert.equal(afterLeave.shareMode, 'none', 'Leaving meeting must reset shareMode to none');
    assert.strictEqual(afterLeave.recordingStarted, false, 'Leaving meeting must stop recording');
    assert.strictEqual(afterLeave.handRaised, false, 'Leaving meeting must lower raised hand');
    assert.ok(!container.innerHTML.includes('OPNAME ACTIEF'), 'OPNAME ACTIEF badge must disappear after leaving meeting');
  } finally {
    ctrl.destroy();
  }
});

test('ProductivityEngine (R8-3 E-P1-5): OneNote unsaved Ctrl+Z/Y guard, Planner overdue/chk/empty-item fixes, Forms Meer AVG guard & empty-search notices', () => {
  // 1. OneNote unsaved textarea typing before blur is preserved for Ctrl+Z -> Ctrl+Y
  const onContainer = createMockContainer();
  const onCtrl = ProductivityEngine.mount(onContainer, { config: { initialTool: 'onenote' } }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    const initialContent = onCtrl.getState().onenote.sections[0].pages[0].content;
    const area = onContainer.querySelector('[data-prinput="on-content"]');
    area.value = initialContent + '\nOnopgeslagen typwerk';
    area.dispatchEvent({ type: 'input' });
    assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('Onopgeslagen typwerk'));

    onContainer.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: 'z', ctrlKey: true, shiftKey: false });
    assert.equal(onCtrl.getState().onenote.sections[0].pages[0].content, initialContent, 'Ctrl+Z should revert unsaved typing to initial content');

    onContainer.querySelector('[data-prod-root="true"]').dispatchEvent({ type: 'keydown', key: 'y', ctrlKey: true, shiftKey: false });
    assert.ok(onCtrl.getState().onenote.sections[0].pages[0].content.includes('Onopgeslagen typwerk'), 'Ctrl+Y should restore unsaved typing');
  } finally {
    onCtrl.destroy();
  }

  // 2. Planner pl-save-card clears overdue on future dueDate, pl-chk toggle-off copy, empty pl-add-chk nudge+focus, empty search notice
  const plFb = [];
  const plContainer = createMockContainer();
  const plCtrl = ProductivityEngine.mount(plContainer, {
    config: {
      initialTool: 'planner',
      planner: {
        cards: [
          {
            id: 'k1',
            bucketId: 'todo',
            title: 'Stageverslag afronden',
            assignee: 'Sam',
            dueDate: '2020-01-01',
            overdue: true,
            checklist: [{ id: 'ck1', text: 'Inleiding nakijken', done: false }],
          },
        ],
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { plFb.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });
  try {
    // Set future dueDate without change event, then click pl-save-card while staying in todo
    plContainer.querySelector('[data-prinput="pl-due"]').value = '2099-12-31';
    plContainer.querySelector('[data-pract="pl-save-card"]').click();
    assert.strictEqual(plCtrl.getState().planner.cards[0].overdue, false, 'pl-save-card must clear overdue when dueDate is in the future');

    // Toggle subtask ON -> afgevinkt; OFF -> heropend
    plFb.length = 0;
    plContainer.querySelector('[data-pract="pl-chk"][data-ckid="ck1"]').click();
    assert.ok(plFb.some((f) => /afgevinkt/i.test(f.msg)));
    plFb.length = 0;
    plContainer.querySelector('[data-pract="pl-chk"][data-ckid="ck1"]').click();
    assert.ok(plFb.some((f) => /heropend/i.test(f.msg)), 'Unchecking Planner subtask must say heropend');

    // Empty pl-add-chk emits info nudge and focuses pl-new-chk
    plFb.length = 0;
    plContainer.querySelector('[data-prinput="pl-new-chk"]').value = '   ';
    plContainer.querySelector('[data-pract="pl-add-chk"]').click();
    assert.ok(plFb.some((f) => f.type === 'info' && /controlelijstitem/i.test(f.msg)));
    assert.equal(plContainer.lastFocused && plContainer.lastFocused.getAttribute('data-prinput'), 'pl-new-chk');

    // Empty Planner search renders Geen resultaten + Wis filter button
    const plSearch = plContainer.querySelector('[data-prinput="suite-search"]');
    plSearch.value = 'zzzz_onvindbaar';
    plSearch.dispatchEvent({ type: 'change' });
    assert.ok(plContainer.innerHTML.includes('Geen resultaten voor'), 'Planner empty search should show Geen resultaten notice');
    const clearPl = plContainer.querySelector('[data-pract="clear-search"]');
    assert.ok(clearPl, 'Planner empty search should offer Wis filter button');
    clearPl.click();
    assert.ok(plContainer.innerHTML.includes('Stageverslag afronden'), 'Clicking Wis filter should restore Planner cards');
  } finally {
    plCtrl.destroy();
  }

  // 3. Forms Meer menu fm-share-org toggling back to 'anyone' triggers AVG warning + Forms empty search notice
  const fmErrors = [];
  const fmContainer = createMockContainer();
  const fmCtrl = ProductivityEngine.mount(fmContainer, {
    config: {
      initialTool: 'forms',
      checks: { c1: { type: 'formsShare', scope: 'org' } },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError(msg) { fmErrors.push(msg); },
    completeMission() {},
  });
  try {
    // Open Meer menu -> toggle fm-share-org ON -> open Meer menu -> toggle fm-share-org OFF (back to anyone)
    fmContainer.querySelector('[data-prdrop="actions"]').click();
    fmContainer.querySelector('[data-pract="fm-share-org"]').click();
    assert.equal(fmCtrl.getState().forms.shareScope, 'org');

    fmContainer.querySelector('[data-prdrop="actions"]').click();
    fmContainer.querySelector('[data-pract="fm-share-org"]').click();
    assert.equal(fmCtrl.getState().forms.shareScope, 'anyone');
    assert.ok(
      fmErrors.some((e) => /overdeling/i.test(e)),
      'Toggling fm-share-org back to anyone via Meer menu must trigger AVG oversharing warning'
    );

    // Forms empty search shows Geen resultaten + Wis filter
    const fmSearch = fmContainer.querySelector('[data-prinput="suite-search"]');
    fmSearch.value = 'zzzz_onvindbaar';
    fmSearch.dispatchEvent({ type: 'change' });
    assert.ok(fmContainer.innerHTML.includes('Geen resultaten voor'), 'Forms empty search should show Geen resultaten notice');
    const clearFm = fmContainer.querySelector('[data-pract="clear-search"]');
    assert.ok(clearFm, 'Forms empty search should render Wis filter button');
    clearFm.click();
    assert.ok(!fmContainer.innerHTML.includes('Geen resultaten voor'), 'Clicking Wis filter should restore Forms questions');
  } finally {
    fmCtrl.destroy();
  }
});

test('SecurityAiEngine (R10): Smartphone Authenticator Number Matching, push-fatigue phone alert, Phishing QR preview, and Copilot source card', () => {
  // 1. MFA mode renders Smartphone Companion (.sec-phone) & 1-click phone-auth-match
  const mfaContainer = createMockContainer();
  const mfaCtrl = SecurityAiEngine.mount(mfaContainer, {
    config: { initialMode: 'mfa' },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    assert.ok(mfaContainer.innerHTML.includes('sec-phone'), 'MFA mode must render Smartphone Companion');
    assert.ok(mfaContainer.innerHTML.includes('Microsoft Authenticator'), 'Phone companion must show Microsoft Authenticator');
    mfaContainer.querySelector('[data-sact="toggle-mfa"]').click();
    const matchBtn = mfaContainer.querySelector('[data-sact="phone-auth-match"]');
    assert.ok(matchBtn, 'Enabling 2FA must reveal phone Number Matching button');
    matchBtn.click();
    assert.equal(mfaCtrl.getState().mfa.authenticatorEnabled, true);
  } finally {
    mfaCtrl.destroy();
  }

  // 2. Phishing QR / Smishing phone inspector toggles raw domain preview
  const phContainer = createMockContainer();
  const phCtrl = SecurityAiEngine.mount(phContainer, {
    config: {
      initialMode: 'phishing',
      phishing: {
        channel: 'SMS / QR-code op balieposter',
        message: 'Van: IT Servicedesk <it@rocva-login.invalid>\nOnderwerp: Scan de QR-code\n\nScan vandaag nog de QR-code via https://rocva-login.invalid/herstel om blokkering te voorkomen.',
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    const qrBtn = phContainer.querySelector('[data-sact="toggle-phone-qr"]');
    assert.ok(qrBtn, 'Phishing item with QR/link must render phone QR scanner toggle');
    qrBtn.click();
    assert.ok(phContainer.innerHTML.includes('rocva-login.invalid'), 'Phone QR preview must expose raw destination domain');
  } finally {
    phCtrl.destroy();
  }

  // 3. Copilot source document card opens without leaking hallucination labels before claim verification
  const copContainer = createMockContainer();
  const copCtrl = SecurityAiEngine.mount(copContainer, {
    config: {
      initialMode: 'copilot',
      copilot: {
        aiOutputs: [
          { id: 'a1', text: 'Bewaar documenten in OneDrive.', isHallucination: false, explanation: 'Staat in paragraaf 2.' },
          { id: 'a2', text: 'Deel BSN vrij in openbare prompts.', isHallucination: true, explanation: 'Verboden onder AVG.' },
        ],
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    const srcBtn = copContainer.querySelector('[data-sact="toggle-copilot-source"]');
    assert.ok(srcBtn, 'Copilot mode must render Brondocument & Werkplekcontext button');
    srcBtn.click();
    assert.ok(copContainer.innerHTML.includes('Handboek Westpoort.docx'), 'Source card must display default reference document title');
    assert.ok(!copContainer.innerHTML.includes('Verboden onder AVG.'), 'Uninspected claim explanation must NOT be revealed before inspection');
    const srcInput = copContainer.querySelector('[data-sinput="cp-source"]');
    assert.ok(srcInput, 'Copilot mode must render cp-source input');
    srcInput.value = 'ICT-Beleid_ROCvA_2026.docx';
    srcInput.dispatchEvent({ type: 'input', target: srcInput, bubbles: true });
    srcBtn.click(); // close and reopen or re-render check
    const srcBtn2 = copContainer.querySelector('[data-sact="toggle-copilot-source"]');
    if (srcBtn2 && srcBtn2.getAttribute('aria-expanded') === 'false') srcBtn2.click();
    assert.ok(copContainer.innerHTML.includes('ICT-Beleid_ROCvA_2026.docx'), 'Source card must reflect student-selected reference document title');
  } finally {
    copCtrl.destroy();
  }
});

test('OneDriveEngine, TeamsEngine & ProductivityEngine (R10): File Preview + o365:open-app, sync pill, Teams clipboard copy, and Forms live branching preview', () => {
  const prevO365 = globalThis.O365;
  const copiedItems = [];
  globalThis.O365 = Object.assign({}, prevO365, {
    WorkplaceClipboard: {
      copy(text, src) {
        copiedItems.push({ text, src });
      },
    },
  });

  // 1. OneDrive File Preview, sync pill, clipboard copy & o365:open-app CustomEvent
  const odContainer = createMockContainer();
  let launchedDetail = null;
  const origDispatch = odContainer.dispatchEvent ? odContainer.dispatchEvent.bind(odContainer) : null;
  odContainer.dispatchEvent = (ev) => {
    if (ev && ev.type === 'o365:open-app') {
      launchedDetail = ev.detail || null;
    }
    return origDispatch ? origDispatch(ev) : true;
  };
  const odCtrl = OneDriveEngine.mount(odContainer, {
    config: {
      files: [{ id: 'f1', name: 'Offerte_Westpoort.docx', folderId: 'root', share: 'private', version: 2 }],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    assert.ok(odContainer.innerHTML.includes('OneDrive: Up-to-date'), 'Statusbar must show OneDrive sync pill');
    odContainer.querySelector('[data-odselect="f1"]').click();
    odContainer.querySelector('[data-odact="preview-file"]').click();
    assert.ok(odContainer.innerHTML.includes('Microsoft 365 Bestandsvoorvertoning'), 'Clicking preview-file must open file preview dialog');
    odContainer.querySelector('[data-odact="copy-filename"]').click();
    assert.ok(copiedItems.some((c) => c.text === 'Offerte_Westpoort.docx' && c.src === 'OneDrive'));
    odContainer.querySelector('[data-odact="open-in-app"]').click();
    assert.deepEqual(launchedDetail, { engine: 'word', fileName: 'Offerte_Westpoort.docx' });
  } finally {
    odCtrl.destroy();
  }

  // 2. Teams message copy to WorkplaceClipboard + online presence pill
  const tmContainer = createMockContainer();
  const tmCtrl = TeamsEngine.mount(tmContainer, { config: {} }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    assert.ok(tmContainer.innerHTML.includes('teamleden online'), 'Teams channel header must display online presence pill');
    const copyBtn = tmContainer.querySelector('[data-tmact="copy-msg"]');
    assert.ok(copyBtn, 'Teams post must expose copy-msg button');
    copyBtn.click();
    assert.ok(copiedItems.some((c) => c.src === 'Teams' && c.text.length > 0), 'Teams copy-msg must push post text to WorkplaceClipboard');
  } finally {
    tmCtrl.destroy();
    globalThis.O365 = prevO365;
  }

  // 3. Forms Preview interactive branching path highlight
  const fmContainer = createMockContainer();
  const fmCtrl = ProductivityEngine.mount(fmContainer, {
    config: {
      initialTool: 'forms',
      forms: {
        questions: [
          { id: 'q1', qType: 'choice', text: 'Welke afdeling?', required: true, options: ['Logistiek', 'ICT'], branchTo: 'Vraag 2' },
          { id: 'q2', qType: 'text', text: 'Welke software gebruik je?', required: false, branchTo: '' },
        ],
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    fmContainer.querySelector('[data-pract="fm-preview"]').click();
    const optBtn = fmContainer.querySelector('[data-pract="fm-prev-pick"][data-qid="q1"]');
    assert.ok(optBtn, 'Forms preview must render choice pick button');
    optBtn.click();
    assert.ok(fmContainer.innerHTML.includes('Vertakking actief'), 'Selecting branched option in Forms preview must highlight active branch path');
    assert.ok(fmContainer.querySelector('[data-branch-target="true"]'), 'Target branched question must receive data-branch-target="true"');
  } finally {
    fmCtrl.destroy();
  }
});

test('SecurityAiEngine (R10-1 / F49): phishingFlagsFound anySafeAction requires safe action, Escape closes drawers, and Copilot copy syncs non-flagged claims to WorkplaceClipboard', () => {
  // 1. phishingFlagsFound validator: anySafeAction must NOT short-circuit when requiredAction is omitted
  const phCfg = {
    initialMode: 'phishing',
    phishing: {
      flags: [
        { id: 'f1', label: 'Vals domein', isRedFlag: true, marked: false },
        { id: 'f2', label: 'Urgentie', isRedFlag: true, marked: false },
        { id: 'f3', label: 'Normale aanhef', isRedFlag: false, marked: false },
      ],
    },
    checks: {
      cFlagsOnly: { type: 'phishingFlagsFound' },
      cAnySafe: { type: 'phishingFlagsFound', anySafeAction: true },
      cSpecific: { type: 'phishingFlagsFound', requiredAction: 'verify_phone' },
    },
  };
  const phSt = SecurityAiEngine.createInitialState(phCfg);
  phSt.phishing.flags[0].marked = true;
  phSt.phishing.flags[1].marked = true;
  let evalRes = SecurityAiEngine.evaluateMission(phSt, phCfg);
  assert.equal(evalRes.statusMap.cFlagsOnly, true, 'Rule without requiredAction or anySafeAction passes once all red flags are marked');
  assert.equal(evalRes.statusMap.cAnySafe, false, 'anySafeAction: true must stay false while actionTaken is empty');
  assert.equal(evalRes.statusMap.cSpecific, false);

  phSt.phishing.actionTaken = 'report_ict';
  evalRes = SecurityAiEngine.evaluateMission(phSt, phCfg);
  assert.equal(evalRes.statusMap.cAnySafe, true, 'anySafeAction: true must pass on report_ict');
  assert.equal(evalRes.statusMap.cSpecific, false, 'requiredAction: verify_phone must still reject report_ict');

  phSt.phishing.actionTaken = 'verify_phone';
  evalRes = SecurityAiEngine.evaluateMission(phSt, phCfg);
  assert.equal(evalRes.statusMap.cAnySafe, true, 'anySafeAction: true must pass on verify_phone');
  assert.equal(evalRes.statusMap.cSpecific, true);

  // 2. Escape closes showHeaders, showWhyExternal, showPhoneQr, and showCopilotSource drawers
  const prevO365 = globalThis.O365;
  const copied = [];
  globalThis.O365 = Object.assign({}, prevO365, {
    WorkplaceClipboard: {
      copy(text, src) {
        copied.push({ text, src });
        return { id: 'c1', text, sourceLabel: src };
      },
    },
  });

  const container = createMockContainer();
  const feedbacks = [];
  const ctrl = SecurityAiEngine.mount(container, {
    config: {
      initialMode: 'phishing',
      phishing: {
        channel: 'E-mail (Outlook)',
        sender: 'it@rocva-check.invalid',
        message: 'Bevestig je account direct via https://rocva-check.invalid/login om blokkering te voorkomen.',
      },
      copilot: {
        aiOutputs: [
          { id: 'ao1', text: 'Bewaar stagebestanden veilig in OneDrive.', isHallucination: false, explanation: 'Correct volgens beleid.' },
          { id: 'ao2', text: 'Deel BSN-nummers vrij in publieke AI-prompts.', isHallucination: true, explanation: 'Strijdig met AVG.' },
        ],
      },
    },
  }, {
    updateChecklist() {},
    showFeedback(msg, type) { feedbacks.push({ msg, type }); },
    recordError() {},
    completeMission() {},
  });

  try {
    container.querySelector('[data-sact="ph-headers"]').click();
    container.querySelector('[data-sact="ph-why"]').click();
    assert.equal(container.querySelector('[data-sact="ph-headers"]').getAttribute('aria-expanded'), 'true');
    assert.equal(container.querySelector('[data-sact="ph-why"]').getAttribute('aria-expanded'), 'true');

    let escPrevented = false;
    container.querySelector('[data-sec-root="true"]').dispatchEvent({
      type: 'keydown',
      key: 'Escape',
      preventDefault() { escPrevented = true; },
    });
    assert.equal(escPrevented, true, 'Escape must call preventDefault when phishing drawers are open');
    assert.equal(container.querySelector('[data-sact="ph-headers"]').getAttribute('aria-expanded'), 'false');
    assert.equal(container.querySelector('[data-sact="ph-why"]').getAttribute('aria-expanded'), 'false');

    // Switch to Copilot -> open source drawer -> Escape closes it
    container.querySelector('[data-smode="copilot"]').click();
    container.querySelector('[data-sact="toggle-copilot-source"]').click();
    assert.equal(container.querySelector('[data-sact="toggle-copilot-source"]').getAttribute('aria-expanded'), 'true');
    container.querySelector('[data-sec-root="true"]').dispatchEvent({
      type: 'keydown',
      key: 'Escape',
      preventDefault() {},
    });
    assert.equal(container.querySelector('[data-sact="toggle-copilot-source"]').getAttribute('aria-expanded'), 'false');

    // 3. Flag hallucination ao2 -> Kopiëren copies ONLY non-flagged ao1 to WorkplaceClipboard
    container.querySelector('[data-sact="toggle-hall"][data-aoid="ao2"]').click();
    copied.length = 0;
    feedbacks.length = 0;
    container.querySelector('[data-sact="cp-fb"][data-val="copy"]').click();
    assert.equal(copied.length, 1, 'Copilot copy must push entry to WorkplaceClipboard');
    assert.equal(copied[0].src, 'Copilot');
    assert.equal(copied[0].text, 'Bewaar stagebestanden veilig in OneDrive.', 'Flagged hallucination must be excluded from copied text');
    assert.ok(feedbacks.some((f) => /weggelaten/i.test(f.msg)), 'Feedback must confirm flagged inaccuracies were excluded');
  } finally {
    ctrl.destroy();
  }

  // Phone QR drawer in SMS/QR channel also closes on Escape
  const qrContainer = createMockContainer();
  const qrCtrl = SecurityAiEngine.mount(qrContainer, {
    config: {
      initialMode: 'phishing',
      phishing: {
        channel: 'SMS / QR-code op balieposter',
        message: 'Scan de QR-code via https://rocva-login.invalid/herstel.',
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });
  try {
    qrContainer.querySelector('[data-sact="toggle-phone-qr"]').click();
    assert.equal(qrContainer.querySelector('[data-sact="toggle-phone-qr"]').getAttribute('aria-expanded'), 'true');
    qrContainer.querySelector('[data-sec-root="true"]').dispatchEvent({
      type: 'keydown',
      key: 'Escape',
      preventDefault() {},
    });
    assert.equal(qrContainer.querySelector('[data-sact="toggle-phone-qr"]').getAttribute('aria-expanded'), 'false');
  } finally {
    qrCtrl.destroy();
    globalThis.O365 = prevO365;
  }
});

test('OneDriveEngine, ProductivityEngine & TeamsEngine (R10-1 / F49): object Version History & PascalCase metadata, onenoteTag any-tag + Ctrl+E across Forms/Planner, and Teams announcement title fallback', () => {
  // 1. OneDrive normalizeVersionEntry + PascalCase { Afdeling, Status } normalization
  assert.equal(OneDriveEngine.normalizeVersionEntry({ version: '2.0', note: 'Maatregelen aangevuld' }), '2.0 (Maatregelen aangevuld)');
  assert.equal(OneDriveEngine.normalizeVersionEntry('1.0 (Eerste concept)'), '1.0 (Eerste concept)');

  const odContainer = createMockContainer();
  const odCtrl = OneDriveEngine.mount(odContainer, {
    config: {
      files: [
        {
          id: 'f1',
          name: 'Stageplan_Westpoort.docx',
          folderId: 'root',
          version: '2.0',
          versions: [
            { version: '2.0', note: 'Maatregelen aangevuld' },
            { version: '1.0', note: 'Eerste concept' },
          ],
          metadata: { Afdeling: 'Westpoort', Status: 'Definitief' },
        },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    assert.equal(odCtrl.getState().files[0].metadata.afdeling, 'Westpoort', 'PascalCase Afdeling must normalize into lowercase afdeling');
    assert.equal(odCtrl.getState().files[0].metadata.status, 'Definitief', 'PascalCase Status must normalize into lowercase status');

    odContainer.querySelector('[data-odselect="f1"]').click();
    odContainer.querySelector('[data-odact="open-dialog-versions"]').click();
    assert.equal(odContainer.innerHTML.includes('[object Object]'), false, 'Version History must never render [object Object]');
    assert.ok(odContainer.innerHTML.includes('2.0 (Maatregelen aangevuld)'), 'Version History must format object version 2.0');
    assert.ok(odContainer.innerHTML.includes('1.0 (Eerste concept)'), 'Version History must format object version 1.0');
    const restoreBtn = odContainer.querySelector('[data-odact="restore-v1"]');
    assert.ok(restoreBtn, 'Normalized object version 1.0 must expose restore-v1 button');
    restoreBtn.click();
    assert.equal(odCtrl.getState().files[0].version, '1.0');

    odContainer.querySelector('[data-odact="open-dialog-meta"]').click();
    assert.equal(odContainer.querySelector('[data-odinput="meta-afdeling"]').value, 'Westpoort');
    assert.match(odContainer.innerHTML, /<option value="Definitief"\s+selected>/, 'Metadata dialog must preselect normalized Definitief status');
  } finally {
    odCtrl.destroy();
  }

  // 2. Productivity onenoteTag without rule.tag + Ctrl+E suite-search across OneNote, Forms, AND Planner
  const prContainer = createMockContainer();
  const prCtrl = ProductivityEngine.mount(prContainer, {
    config: {
      initialTool: 'onenote',
      checks: {
        cAnyTag: { type: 'onenoteTag' },
      },
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    assert.equal(prCtrl.evaluate().statusMap.cAnyTag, false, 'onenoteTag without tag must start false when no page has tags');
    prContainer.querySelector('[data-pract="on-tag"][data-val="Vraag"]').click();
    assert.equal(prCtrl.evaluate().statusMap.cAnyTag, true, 'onenoteTag without tag must pass when any tag is applied');

    for (const toolId of ['onenote', 'forms', 'planner']) {
      prContainer.querySelector('[data-prtool="' + toolId + '"]').click();
      let prevented = false;
      prContainer.querySelector('[data-prod-root="true"]').dispatchEvent({
        type: 'keydown',
        key: 'e',
        ctrlKey: true,
        shiftKey: false,
        altKey: false,
        preventDefault() { prevented = true; },
      });
      assert.equal(prevented, true, 'Ctrl+E must call preventDefault in ' + toolId);
      assert.equal(
        prContainer.lastFocused && prContainer.lastFocused.getAttribute('data-prinput'),
        'suite-search',
        'Ctrl+E must focus suite-search in ' + toolId
      );
    }
  } finally {
    prCtrl.destroy();
  }

  // 3. Teams announcement renders t.title fallback when t.headline is omitted
  const tmContainer = createMockContainer();
  const tmCtrl = TeamsEngine.mount(tmContainer, {
    config: {
      channels: [{ id: 'ch1', name: 'Algemeen', isPrivate: false }],
      threads: [
        {
          id: 'th1',
          channelId: 'ch1',
          type: 'announcement',
          title: 'Welkom in onze projectomgeving',
          author: 'Stagecoördinator',
          text: 'Gebruik dit kanaal voor weekupdates.',
          replies: [],
        },
      ],
    },
  }, {
    updateChecklist() {},
    showFeedback() {},
    recordError() {},
    completeMission() {},
  });

  try {
    assert.ok(
      tmContainer.innerHTML.includes('<strong class="teams-post__headline">Welkom in onze projectomgeving</strong>'),
      'Teams announcement banner must render t.title when t.headline is absent'
    );
  } finally {
    tmCtrl.destroy();
  }
});

test('Collab CSS (R10-1 / F49): WCAG 2.1 AA contrast tokens and zero url()/@import in css/engines-collab.css', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const cssPath = path.resolve(process.cwd(), 'css/engines-collab.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.equal(/url\s*\(|@import/i.test(css), false, 'css/engines-collab.css must contain zero url() or @import');

  const extTag = /\.sec-ol-ext-tag\s*\{([^}]*)\}/.exec(css);
  assert.ok(extTag && /#fef08a/i.test(extTag[1]) && /#713f12/i.test(extTag[1]), '.sec-ol-ext-tag must use high-contrast #713f12 on #fef08a');

  const prodAv = /(?:^|\n)\.prod-avatar\s*\{([^}]*)\}/.exec(css);
  assert.ok(prodAv && /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.26\s*\)/.test(prodAv[1]), '.prod-avatar must use rgba(0, 0, 0, 0.26) backdrop');

  const prodTenant = /(?:^|\n)\.prod-suitebar__tenant\s*\{([^}]*)\}/.exec(css);
  assert.ok(prodTenant && /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\.26\s*\)/.test(prodTenant[1]), '.prod-suitebar__tenant must use rgba(0, 0, 0, 0.26) backdrop');

  const onMeta = /\.prod-on-page__meta\s*\{([^}]*)\}/.exec(css);
  assert.ok(onMeta && /#475569/i.test(onMeta[1]), '.prod-on-page__meta must use #475569');

  const onSaved = /\.prod-on-saved\s*\{([^}]*)\}/.exec(css);
  assert.ok(onSaved && /#047857/i.test(onSaved[1]), '.prod-on-saved must use #047857');

  const copBar = /\.sec-appbar--copilot\s*\{([^}]*)\}/.exec(css);
  assert.ok(copBar && /background-color\s*:\s*#5b3fd9/i.test(copBar[1]), '.sec-appbar--copilot must include solid #5b3fd9 fallback');
});
