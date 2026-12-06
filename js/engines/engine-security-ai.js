(function (global) {
  'use strict';

  const ENGINE_NAME = 'security-ai';
  const DISPLAY_NAME = 'Veilig Werken, AVG & Copilot (AI)';
  const ACCENT_COLOR = '#6B21A8';

  function escapeHtml(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function scorePassphrase(pw) {
    const s = String(pw || '');
    let score = 0;
    if (s.length >= 12) score += 35;
    else if (s.length >= 8) score += 15;
    if (/[A-Z]/.test(s)) score += 20;
    if (/[a-z]/.test(s)) score += 15;
    if (/\d/.test(s)) score += 15;
    if (/[^A-Za-z0-9]/.test(s)) score += 15;
    return Math.min(100, score);
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    return {
      activeMode: String(cfg.initialMode || 'mfa'), // 'mfa' | 'avg' | 'phishing' | 'copilot'
      mfa: {
        passphrase: '',
        authenticatorEnabled: Boolean(cfg.mfa && cfg.mfa.authenticatorEnabled),
        pushPromptVisible: Boolean(cfg.mfa && cfg.mfa.pushPromptVisible !== undefined ? cfg.mfa.pushPromptVisible : true),
        pushDecision: '', // 'denied' | 'approved'
        reportedIt: false,
      },
      avg: {
        spans: Array.isArray(cfg.avg && cfg.avg.spans) && cfg.avg.spans.length > 0
          ? cloneDeep(cfg.avg.spans)
          : [
              { id: 'sp1', text: 'Klantrapportage mei 2026:', isPii: false, redacted: false },
              { id: 'sp2', text: 'BSN 123456789', isPii: true, redacted: false },
              { id: 'sp3', text: 'betreft aanvraag werkplekaanpassing voor', isPii: false, redacted: false },
              { id: 'sp4', text: 'Jan Jansen (06-12345678)', isPii: true, redacted: false },
              { id: 'sp5', text: 'e-mail: j.jansen@prive-mail.nl', isPii: true, redacted: false },
              { id: 'sp6', text: 'Afdeling: Logistiek Westpoort.', isPii: false, redacted: false },
            ],
        datalekGemeld: false,
        verified: false,
      },
      phishing: {
        channel: String((cfg.phishing && cfg.phishing.channel) || 'E-mail / SMS-inspectie'),
        sender: String((cfg.phishing && cfg.phishing.sender) || 'directie@westpoort-beveiliging.co'),
        message: String((cfg.phishing && cfg.phishing.message) || 'Spoed! Maak binnen 30 minuten € 4.850 over naar IBAN NL99FAKE0123456789 en log in via http://m365-check.ru/login.'),
        flags: Array.isArray(cfg.phishing && cfg.phishing.flags) && cfg.phishing.flags.length > 0
          ? cloneDeep(cfg.phishing.flags)
          : [
              { id: 'fl1', label: 'Vreemd afzenderdomein (.co / niet-officieel)', isRedFlag: true, marked: false },
              { id: 'fl2', label: 'Extreme tijdsdruk ("binnen 30 minuten")', isRedFlag: true, marked: false },
              { id: 'fl3', label: 'Verdachte onbeveiligde link (http://...ru)', isRedFlag: true, marked: false },
              { id: 'fl4', label: 'Reguliere werkdagvermelding', isRedFlag: false, marked: false },
            ],
        actionTaken: '', // 'verify_phone' | 'report_ict' | 'block'
      },
      copilot: {
        goal: '',
        context: '',
        source: '',
        expectation: '',
        piiScrubbed: false,
        promptExecuted: false,
        aiOutputs: Array.isArray(cfg.copilot && cfg.copilot.aiOutputs) && cfg.copilot.aiOutputs.length > 0
          ? cloneDeep(cfg.copilot.aiOutputs)
          : [
              { id: 'ao1', text: 'Microsoft 365 biedt versiegeschiedenis in OneDrive en SharePoint.', isHallucination: false, flagged: false },
              { id: 'ao2', text: 'Volgens de AVG mag je zonder toestemming BSN-nummers in publieke chatbots plakken.', isHallucination: true, flagged: false },
              { id: 'ao3', text: 'In Excel kun je Nederlandse en Engelse functies gebruiken zoals SOM en ALS.', isHallucination: false, flagged: false },
              { id: 'ao4', text: 'De wet verplicht elke MBO-student om 100 pagina’s op papier uit te printen.', isHallucination: true, flagged: false },
            ],
        aiLabelAdded: false,
        licenseChoice: '', // 'cc-by' | 'public-domain' | 'copyrighted-ask'
        sustainabilityAction: false,
      },
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'strongPassphrase':
        return scorePassphrase(state.mfa.passphrase) >= (Number(rule.minScore) || 80);
      case 'mfaEnabled':
        return state.mfa.authenticatorEnabled === true;
      case 'pushFatigueBlocked':
        return state.mfa.pushDecision === 'denied' && (!rule.requireReport || state.mfa.reportedIt === true);
      case 'avgAllRedacted': {
        const pii = state.avg.spans.filter(function (s) { return s.isPii; });
        const nonPii = state.avg.spans.filter(function (s) { return !s.isPii; });
        return pii.length > 0 &&
          pii.every(function (s) { return s.redacted === true; }) &&
          nonPii.every(function (s) { return s.redacted === false; });
      }
      case 'avgVerified':
        return state.avg.verified === true;
      case 'datalekGemeld':
        return state.avg.datalekGemeld === true;
      case 'phishingFlagsFound': {
        const reds = state.phishing.flags.filter(function (f) { return f.isRedFlag; });
        const safe = state.phishing.flags.filter(function (f) { return !f.isRedFlag; });
        const allRed = reds.length > 0 && reds.every(function (f) { return f.marked === true; });
        const noFalse = safe.every(function (f) { return f.marked === false; });
        const actOk = !rule.requiredAction || state.phishing.actionTaken === rule.requiredAction || (rule.anySafeAction && Boolean(state.phishing.actionTaken));
        return allRed && noFalse && actOk;
      }
      case 'copilotPiiScrubbed':
        return state.copilot.piiScrubbed === true;
      case 'copilotPromptBuilt': {
        const c = state.copilot;
        const gOk = c.goal.trim().length >= 8;
        const ctxOk = !rule.requireContext || c.context.trim().length >= 8;
        const srcOk = !rule.requireSource || c.source.trim().length >= 4;
        const expOk = !rule.requireExpectation || c.expectation.trim().length >= 6;
        const piiOk = !rule.requirePiiScrub || c.piiScrubbed === true;
        const runOk = c.promptExecuted === true;
        return gOk && ctxOk && srcOk && expOk && piiOk && runOk;
      }
      case 'copilotHallucinationsFlagged': {
        const halls = state.copilot.aiOutputs.filter(function (o) { return o.isHallucination; });
        const valid = state.copilot.aiOutputs.filter(function (o) { return !o.isHallucination; });
        return halls.length > 0 &&
          halls.every(function (o) { return o.flagged === true; }) &&
          valid.every(function (o) { return o.flagged === false; });
      }
      case 'copilotLabeled':
        return state.copilot.aiLabelAdded === true;
      case 'licenseSelected':
        return Boolean(state.copilot.licenseChoice && (!rule.expected || state.copilot.licenseChoice === rule.expected));
      case 'sustainabilityAction':
        return state.copilot.sustainabilityAction === true;
      default:
        return false;
    }
  }

  function evaluateMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const statusMap = {};
    const keys = Object.keys(rules);
    let allPassed = keys.length > 0;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      const ok = evaluateSingleRule(state, rules[k]);
      statusMap[k] = ok;
      if (!ok) allPassed = false;
    }
    return { statusMap, allPassed };
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const ui = {
      openMenu: null,
      showGuideBanner: false,
    };

    function sync(msg, type) {
      if (destroyed) return;
      render();
      const res = evaluateMission(state, cfg);
      if (api && typeof api.updateChecklist === 'function') {
        api.updateChecklist(res.statusMap);
      }
      if (msg && api && typeof api.showFeedback === 'function') {
        api.showFeedback(msg, type || 'info');
      }
      if (res.allPassed && !completed) {
        completed = true;
        if (api && typeof api.completeMission === 'function') {
          api.completeMission({
            summary: cfg.completionSummary || 'Uitstekend! Je hebt veilig, AVG-bewust en kritisch met AI gewerkt.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function renderMenuBar() {
      const modeMenu =
        '<div class="collab-menu__section">Werkbank kiezen</div>' +
        '<button type="button" class="collab-menu__item' + (state.activeMode === 'mfa' ? ' is-selected' : '') + '" role="menuitem" data-smode="mfa"><span>Wachtwoord &amp; MFA</span>' + (state.activeMode === 'mfa' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeMode === 'avg' ? ' is-selected' : '') + '" role="menuitem" data-smode="avg"><span>AVG &amp; Redactie</span>' + (state.activeMode === 'avg' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeMode === 'phishing' ? ' is-selected' : '') + '" role="menuitem" data-smode="phishing"><span>Phishing &amp; Fraude</span>' + (state.activeMode === 'phishing' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeMode === 'copilot' ? ' is-selected' : '') + '" role="menuitem" data-smode="copilot"><span>Copilot AI &amp; Licenties</span>' + (state.activeMode === 'copilot' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
      const auditMenu =
        '<div class="collab-menu__section">Beeld &amp; Richtlijnen</div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-sact="toggle-guide"><span>MBO Raad 3.1 / AVG-spiekbalk tonen</span>' + (ui.showGuideBanner ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<div class="collab-menu__divider"></div>' +
        '<div class="collab-menu__section">Snelle veiligheidsacties</div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-sact="toggle-mfa"><span>2FA Authenticator aan/uit</span>' + (state.mfa.authenticatorEnabled ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-sact="cp-scrub"><span>AVG-check AI-prompt bevestigen</span>' + (state.copilot.piiScrubbed ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
      return (
        '<div class="collab-menubar" role="toolbar" aria-label="Cyber en AI menubalk">' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-sdrop="mode" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'mode') + '"><span>Werkbank ▾</span></button>' +
            (ui.openMenu === 'mode' ? '<div class="collab-menu" role="menu" aria-label="Werkbank menu">' + modeMenu + '</div>' : '') +
          '</div>' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-sdrop="audit" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'audit') + '"><span>Beeld &amp; AVG-audit ▾</span></button>' +
            (ui.openMenu === 'audit' ? '<div class="collab-menu" role="menu" aria-label="Beeld en Audit menu">' + auditMenu + '</div>' : '') +
          '</div>' +
        '</div>'
      );
    }

    function buildCopilotPromptPreview() {
      const c = state.copilot;
      const parts = [
        c.goal ? 'Doel: ' + c.goal : '',
        c.context ? 'Context: ' + c.context : '',
        c.source ? 'Bron: ' + c.source : '',
        c.expectation ? 'Verwachting: ' + c.expectation : '',
      ].filter(Boolean);
      const combined = parts.join(' | ');
      const hasRisk = /\bbsn\b|\b\d{9}\b|@prive|wachtwoord/i.test(combined);
      return {
        text: combined || 'Vul hierboven Doel, Context, Bron en Verwachting in om je Microsoft 365 Copilot-prompt live op te bouwen…',
        hasRisk,
      };
    }

    function renderMfa() {
      const pw = state.mfa.passphrase;
      const score = scorePassphrase(pw);
      const barColor = score >= 80 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
      return (
        '<div class="collab-body">' +
          '<div class="collab-card">' +
            '<strong>1. Sterke wachtwoordzin &amp; 2FA (Authenticator)</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
              '<input type="text" class="collab-input" style="flex:1 1 240px;" data-sinput="passphrase" value="' + escapeHtml(pw) + '" placeholder="Bijv. Fiets-Westpoort-2026! (≥12 tekens, hoofdletter, cijfer, teken)" aria-label="Nieuwe wachtwoordzin">' +
              '<button type="button" class="collab-btn collab-btn--primary" data-sact="check-pw">Wachtwoord opslaan</button>' +
              '<button type="button" class="collab-btn" data-sact="toggle-mfa" aria-pressed="' + state.mfa.authenticatorEnabled + '">' + (state.mfa.authenticatorEnabled ? '2FA Authenticator ACTIEF' : '2FA Authenticator inschakelen') + '</button>' +
            '</div>' +
            '<div class="pw-meter-track" aria-label="Wachtwoordsterkte ' + score + '%"><div class="pw-meter-fill" data-pw-fill="true" style="width:' + score + '%;background:' + barColor + ';"></div></div>' +
            '<div class="pw-req-row" data-pw-reqs="true">' +
              '<span class="collab-badge ' + (pw.length >= 12 ? 'collab-badge--ok' : '') + '">' + (pw.length >= 12 ? '✓ ' : '○ ') + '≥12 tekens</span>' +
              '<span class="collab-badge ' + (/[A-Z]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[A-Z]/.test(pw) ? '✓ ' : '○ ') + 'Hoofdletter</span>' +
              '<span class="collab-badge ' + (/\d/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/\d/.test(pw) ? '✓ ' : '○ ') + 'Cijfer</span>' +
              '<span class="collab-badge ' + (/[^A-Za-z0-9]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[^A-Za-z0-9]/.test(pw) ? '✓ ' : '○ ') + 'Symbool</span>' +
            '</div>' +
            '<span data-pw-label="true" style="font-size:12px;color:var(--roc-slate);">Sterkte: ' + score + '/100 (streef naar ≥80: minimaal 12 tekens, hoofdletter, kleine letter, cijfer en symbool).</span>' +
          '</div>' +
          (state.mfa.pushPromptVisible
            ? '<div class="sec-phone-card">' +
                '<div class="sec-phone-card__bar"><span>23:14 · Smartphone</span><span>Microsoft Authenticator</span></div>' +
                '<strong>Onverwachte aanmeldingsmelding (MFA-push-moeheid!)</strong>' +
                '<p style="margin:0;font-size:13px;">Je telefoon trilt 5 keer achter elkaar met een inlogverzoek vanuit een onbekende locatie terwijl je zelf niet inlogt.</p>' +
                '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                  '<button type="button" class="collab-btn collab-btn--danger" data-sact="push-approve">Goedkeuren (snel van melding af)</button>' +
                  '<button type="button" class="collab-btn collab-btn--success" data-sact="push-deny" aria-pressed="' + (state.mfa.pushDecision === 'denied') + '">Weigeren — Ik was dit niet!</button>' +
                  '<button type="button" class="collab-btn" data-sact="push-report" aria-pressed="' + state.mfa.reportedIt + '">Melden bij ICT &amp; wachtwoord wijzigen</button>' +
                '</div>' +
              '</div>'
            : '') +
        '</div>'
      );
    }

    function renderAvg() {
      const spansHtml = state.avg.spans.map(function (sp) {
        return (
          '<button type="button" class="sec-span-btn' + (sp.redacted ? ' is-redacted' : '') + '" data-sact="toggle-redact" data-spid="' + escapeHtml(sp.id) + '" aria-pressed="' + sp.redacted + '">' +
            (sp.redacted ? '████████ [AVG GEANONIMISEERD]' : escapeHtml(sp.text)) +
          '</button>'
        );
      }).join('');

      return (
        '<div class="collab-body">' +
          '<div class="collab-card">' +
            '<strong>AVG / Privacy Redactietool — Klik op alle persoonsgegevens (PII) om te anonimiseren</strong>' +
            '<div class="sec-doc-box">' +
              '<div class="sec-memo-head"><span>VERTROUWELIJK · BPV-DOSSIER · AVG-CONTROLE</span><span>Status: ' + (state.avg.verified ? 'GEANONIMISEERD ✓' : 'TE CONTROLEREN') + '</span></div>' +
              spansHtml +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<button type="button" class="collab-btn collab-btn--primary" data-sact="avg-verify">Redactie controleren</button>' +
              '<button type="button" class="collab-btn" data-sact="avg-report" aria-pressed="' + state.avg.datalekGemeld + '">Datalek-procedure melden bij Functionaris Gegevensbescherming (FG)</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    function renderPhishing() {
      const p = state.phishing;
      const flagsHtml = p.flags.map(function (fl) {
        return (
          '<button type="button" class="sec-span-btn' + (fl.marked ? ' is-flagged' : '') + '" data-sact="toggle-flag" data-flid="' + escapeHtml(fl.id) + '" aria-pressed="' + fl.marked + '">' +
            (fl.marked ? '🚩 ' : '○ ') + escapeHtml(fl.label) +
          '</button>'
        );
      }).join('');

      return (
        '<div class="collab-body">' +
          '<div class="collab-card">' +
            '<strong>Forensische inspectie — ' + escapeHtml(p.channel) + '</strong>' +
            '<div class="collab-row"><span><strong>Afzender:</strong> ' + escapeHtml(p.sender) + '</span></div>' +
            '<div class="collab-row"><span>' + escapeHtml(p.message) + '</span></div>' +
            '<strong>Markeer alle echte rode vlaggen:</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + flagsHtml + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<strong>Kies de veilige vervolgactie:</strong>' +
              '<button type="button" class="collab-btn collab-btn--danger" data-sact="ph-unsafe">Direct klikken / bedrag overmaken</button>' +
              '<button type="button" class="collab-btn collab-btn--success" data-sact="ph-safe" data-val="verify_phone" aria-pressed="' + (p.actionTaken === 'verify_phone') + '">Terugbellen via bekend officieel nummer</button>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-sact="ph-safe" data-val="report_ict" aria-pressed="' + (p.actionTaken === 'report_ict') + '">Blokkeren &amp; melden bij ICT-beveiliging</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    function renderCopilot() {
      const c = state.copilot;
      const preview = buildCopilotPromptPreview();
      const outHtml = c.aiOutputs.map(function (o) {
        return (
          '<button type="button" class="sec-span-btn' + (o.flagged ? ' is-flagged' : '') + '" style="text-align:left;" data-sact="toggle-hall" data-aoid="' + escapeHtml(o.id) + '" aria-pressed="' + o.flagged + '">' +
            (o.flagged ? '⚠ Fout/Hallucinatie gemarkeerd: ' : '• ') + escapeHtml(o.text) +
          '</button>'
        );
      }).join('');

      return (
        '<div class="collab-body">' +
          '<div class="collab-card">' +
            '<strong>1. Microsoft 365 Copilot Prompt-bouwer (Doel + Context + Bron + Verwachting)</strong>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">' +
              '<input type="text" class="collab-input" data-sinput="cp-goal" value="' + escapeHtml(c.goal) + '" placeholder="Doel (bijv. Vat de veiligheidsregels samen)" aria-label="Prompt Doel">' +
              '<input type="text" class="collab-input" data-sinput="cp-context" value="' + escapeHtml(c.context) + '" placeholder="Context (bijv. Voor nieuwe MBO-stagiairs)" aria-label="Prompt Context">' +
              '<input type="text" class="collab-input" data-sinput="cp-source" value="' + escapeHtml(c.source) + '" placeholder="Bron (bijv. Handboek Westpoort.docx)" aria-label="Prompt Bron">' +
              '<input type="text" class="collab-input" data-sinput="cp-expect" value="' + escapeHtml(c.expectation) + '" placeholder="Verwachting (bijv. 5 korte bullets op B1-niveau)" aria-label="Prompt Verwachting">' +
            '</div>' +
            '<div class="copilot-prompt-preview' + (preview.hasRisk ? ' copilot-prompt-preview--warn' : '') + '" data-cp-preview="true">' +
              '<strong>Live Copilot-prompt:</strong> ' + escapeHtml(preview.text) +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="collab-btn" data-sact="cp-scrub" aria-pressed="' + c.piiScrubbed + '">AVG-check: geen persoonsgegevens in prompt</button>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-sact="cp-run">Prompt uitvoeren in Copilot</button>' +
            '</div>' +
          '</div>' +
          '<div class="collab-card collab-card--subtle">' +
            '<strong>2. AI-output factchecken (klik op hallucinaties/onjuiste beweringen), labelen &amp; licentie</strong>' +
            (c.promptExecuted
              ? '<div class="copilot-response-banner" role="status"><strong>✦ Microsoft 365 Copilot</strong> heeft op basis van jouw prompt een concept opgesteld — controleer elke bewering hieronder kritisch op feiten en hallucinaties.</div>'
              : '') +
            '<div style="display:flex;flex-direction:column;gap:6px;">' + outHtml + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<button type="button" class="collab-btn" data-sact="cp-label" aria-pressed="' + c.aiLabelAdded + '">AI-label toevoegen ("Mede gegenereerd met AI en gecontroleerd")</button>' +
              '<select class="collab-select" data-sinput="cp-license" aria-label="Auteursrecht en licentie">' +
                '<option value="">Kies juiste licentie / auteursrecht...</option>' +
                '<option value="cc-by"' + (c.licenseChoice === 'cc-by' ? ' selected' : '') + '>Creative Commons (CC-BY met bronvermelding)</option>' +
                '<option value="public-domain"' + (c.licenseChoice === 'public-domain' ? ' selected' : '') + '>Publiek domein (CC0)</option>' +
                '<option value="copyrighted-ask"' + (c.licenseChoice === 'copyrighted-ask' ? ' selected' : '') + '>Auteursrechtelijk beschermd — eerst toestemming vragen</option>' +
              '</select>' +
              '<button type="button" class="collab-btn" data-sact="cp-green" aria-pressed="' + c.sustainabilityAction + '">Duurzaam AI- &amp; databeleid toepassen (MBO Raad 4.4)</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    function render() {
      if (isRendering || destroyed) return;
      isRendering = true;
      try {
        renderInternal();
      } finally {
        isRendering = false;
      }
    }

    function renderInternal() {
      const modes = [
        { id: 'mfa', label: 'Wachtwoord & MFA' },
        { id: 'avg', label: 'AVG & Redactie' },
        { id: 'phishing', label: 'Phishing & Fraude' },
        { id: 'copilot', label: 'Copilot AI & Licenties' },
      ];
      const tabsHtml = modes.map(function (m) {
        return '<button type="button" class="collab-tab" role="tab" aria-selected="' + (state.activeMode === m.id) + '" data-smode="' + m.id + '">' + m.label + '</button>';
      }).join('');

      const bodyHtml = state.activeMode === 'mfa'
        ? renderMfa()
        : state.activeMode === 'avg'
          ? renderAvg()
          : state.activeMode === 'phishing'
            ? renderPhishing()
            : renderCopilot();

      const guideHtml = ui.showGuideBanner
        ? '<div class="collab-toolbar" role="note"><strong>Richtlijn MBO Raad 3.1 / AVG:</strong> Gebruik unieke wachtwoordzinnen (≥12 tekens) + 2FA, anonimiseer altijd BSN/namen vóór AI-gebruik of delen, en factcheck AI-output op bronnen.</div>'
        : '';

      containerEl.innerHTML =
        '<div class="collab-app" data-sec-root="true" style="--collab-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="collab-header">' +
            '<span class="collab-header__title">' + DISPLAY_NAME + ' — Cyber- &amp; AI-Werkplaats</span>' +
            '<span class="collab-header__meta">MBO Raad 3.1 (AVG, Veiligheid &amp; Verantwoorde AI)</span>' +
          '</div>' +
          renderMenuBar() +
          '<div class="collab-tabs" role="tablist" aria-label="Veiligheid en AI werkbanken">' + tabsHtml + '</div>' +
          guideHtml +
          bodyHtml +
          '<div class="collab-status">' +
            '<span>Actieve module: ' + escapeHtml(state.activeMode.toUpperCase()) + '</span>' +
            '<span>Gebruik Werkbank ▾ of Beeld &amp; AVG-audit ▾ in de bovenbalk.</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-sec-root="true"]');
      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.collab-menu');
        const appRect = rootApp.getBoundingClientRect();
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          menuEl.classList.remove('collab-menu--right');
          menuEl.style.left = '';
          menuEl.style.right = '';
          const mRect = menuEl.getBoundingClientRect();
          if (mRect.right > appRect.right - 6) {
            menuEl.classList.add('collab-menu--right');
            const rRect = menuEl.getBoundingClientRect();
            if (rRect.left < appRect.left + 6) {
              menuEl.classList.remove('collab-menu--right');
              const pRect = menuEl.parentElement ? menuEl.parentElement.getBoundingClientRect() : appRect;
              menuEl.style.left = Math.round(appRect.left + 6 - pRect.left) + 'px';
              menuEl.style.maxWidth = Math.max(200, Math.round(appRect.width - 12)) + 'px';
            }
          }
        }
        rootApp.addEventListener('click', function () {
          if (ui.openMenu) {
            ui.openMenu = null;
            render();
          }
        });
      }

      const dropBtns = containerEl.querySelectorAll('[data-sdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-sdrop');
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const modeBtns = containerEl.querySelectorAll('[data-smode]');
      for (let i = 0; i < modeBtns.length; i += 1) {
        modeBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeMode = this.getAttribute('data-smode');
          ui.openMenu = null;
          render();
        });
      }

      const pwInp = containerEl.querySelector('[data-sinput="passphrase"]');
      if (pwInp) {
        pwInp.addEventListener('input', function () {
          const pw = this.value;
          state.mfa.passphrase = pw;
          const sc = scorePassphrase(pw);
          const fill = containerEl.querySelector('[data-pw-fill="true"]');
          if (fill) {
            fill.style.width = sc + '%';
            fill.style.background = sc >= 80 ? '#16a34a' : sc >= 50 ? '#d97706' : '#dc2626';
          }
          const lbl = containerEl.querySelector('[data-pw-label="true"]');
          if (lbl) {
            lbl.textContent = 'Sterkte: ' + sc + '/100 (streef naar ≥80: minimaal 12 tekens, hoofdletter, kleine letter, cijfer en symbool).';
          }
          const reqs = containerEl.querySelector('[data-pw-reqs="true"]');
          if (reqs) {
            reqs.innerHTML =
              '<span class="collab-badge ' + (pw.length >= 12 ? 'collab-badge--ok' : '') + '">' + (pw.length >= 12 ? '✓ ' : '○ ') + '≥12 tekens</span>' +
              '<span class="collab-badge ' + (/[A-Z]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[A-Z]/.test(pw) ? '✓ ' : '○ ') + 'Hoofdletter</span>' +
              '<span class="collab-badge ' + (/\d/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/\d/.test(pw) ? '✓ ' : '○ ') + 'Cijfer</span>' +
              '<span class="collab-badge ' + (/[^A-Za-z0-9]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[^A-Za-z0-9]/.test(pw) ? '✓ ' : '○ ') + 'Symbool</span>';
          }
        });
        pwInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-sact="check-pw"]');
            if (btn) btn.click();
          }
        });
      }

      ['goal', 'context', 'source', 'expect'].forEach(function (k) {
        const el = containerEl.querySelector('[data-sinput="cp-' + k + '"]');
        if (el) {
          el.addEventListener('input', function () {
            const targetKey = k === 'expect' ? 'expectation' : k;
            state.copilot[targetKey] = this.value;
            const prevEl = containerEl.querySelector('[data-cp-preview="true"]');
            if (prevEl) {
              const p = buildCopilotPromptPreview();
              prevEl.classList.toggle('copilot-prompt-preview--warn', p.hasRisk);
              prevEl.innerHTML = '<strong>' + (p.hasRisk ? '⚠ AVG-let op in prompt:' : 'Live Copilot-prompt:') + '</strong> ' + escapeHtml(p.text);
            }
          });
          el.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              const btn = containerEl.querySelector('[data-sact="cp-run"]');
              if (btn) btn.click();
            }
          });
        }
      });

      const licSel = containerEl.querySelector('[data-sinput="cp-license"]');
      if (licSel) {
        licSel.addEventListener('change', function () {
          state.copilot.licenseChoice = this.value;
          sync('Auteursrecht-/licentiekeuze opgeslagen.');
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-sact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-sact');
          const val = this.getAttribute('data-val');
          ui.openMenu = null;

          if (act === 'toggle-guide') {
            ui.showGuideBanner = !ui.showGuideBanner;
            render();
          } else if (act === 'check-pw') {
            const inp = containerEl.querySelector('[data-sinput="passphrase"]');
            state.mfa.passphrase = inp ? inp.value : state.mfa.passphrase;
            if (scorePassphrase(state.mfa.passphrase) < 80) {
              recordErr('Dit wachtwoord is nog te zwak! Gebruik een wachtwoordzin van minimaal 12 tekens met hoofdletter, kleine letter, cijfer en symbool.');
              render();
              return;
            }
            sync('Sterke wachtwoordzin ingesteld!', 'success');
          } else if (act === 'toggle-mfa') {
            state.mfa.authenticatorEnabled = !state.mfa.authenticatorEnabled;
            sync(state.mfa.authenticatorEnabled ? 'Tweestapsverificatie (2FA Authenticator) ingeschakeld.' : '2FA uitgeschakeld.');
          } else if (act === 'push-approve') {
            recordErr('Gevaarlijk! Keur NOOIT een onverwachte MFA-pushmelding goed (MFA-push-moeheid). Een aanvaller heeft dan direct toegang tot je account!');
          } else if (act === 'push-deny') {
            state.mfa.pushDecision = 'denied';
            sync('Goed gehandeld! Onverwachte MFA-aanvraag direct geweigerd.', 'success');
          } else if (act === 'push-report') {
            state.mfa.reportedIt = true;
            sync('Incident gemeld bij ICT-beveiliging en wachtwoordrotatie gestart.', 'success');
          } else if (act === 'toggle-redact') {
            const spid = this.getAttribute('data-spid');
            const sp = state.avg.spans.find(function (x) { return x.id === spid; });
            if (sp) {
              if (!sp.isPii && !sp.redacted) {
                recordErr('"' + sp.text + '" bevat geen direct persoonsgegeven. Anonimiseer alleen echte persoonsgegevens (BSN, naam, telefoon, e-mail) zodat het document bruikbaar blijft.');
                return;
              }
              sp.redacted = !sp.redacted;
              if (!sp.redacted) {
                state.avg.verified = false;
              }
              sync(sp.redacted ? 'Persoonsgegeven veilig geanonimiseerd (AVG).' : 'Anonimisering ongedaan gemaakt.');
            }
          } else if (act === 'avg-verify') {
            const missed = state.avg.spans.some(function (s) { return s.isPii && !s.redacted; });
            if (missed) {
              state.avg.verified = false;
              recordErr('Er staan nog niet-geanonimiseerde persoonsgegevens in de tekst! Controleer elk fragment opnieuw.');
              return;
            }
            state.avg.verified = true;
            sync('Alle persoonsgegevens zijn volledig geanonimiseerd volgens de AVG!', 'success');
          } else if (act === 'avg-report') {
            state.avg.datalekGemeld = true;
            sync('Mogelijk datalek direct gemeld bij de Functionaris Gegevensbescherming (binnen 72 uur-protocol).', 'success');
          } else if (act === 'toggle-flag') {
            const flid = this.getAttribute('data-flid');
            const fl = state.phishing.flags.find(function (x) { return x.id === flid; });
            if (fl) {
              if (!fl.isRedFlag && !fl.marked) {
                recordErr('Let op: "' + fl.label + '" is op zichzelf geen phishingkenmerk. Zoek de echte signalen (domein, urgentie, link).');
                return;
              }
              fl.marked = !fl.marked;
              sync('Phishingkenmerk bijgewerkt.');
            }
          } else if (act === 'ph-unsafe') {
            recordErr('Onveilige actie! Klik nooit op verdachte links en maak nooit geld over zonder verificatie via een apart officieel telefoonnummer.');
          } else if (act === 'ph-safe') {
            state.phishing.actionTaken = val;
            sync('Veilige vervolgactie gekozen!', 'success');
          } else if (act === 'cp-scrub') {
            state.copilot.piiScrubbed = !state.copilot.piiScrubbed;
            sync('AVG-controle bevestigd: prompt bevat geen persoonsgegevens van klanten of studenten.');
          } else if (act === 'cp-run') {
            const combined = (state.copilot.goal + ' ' + state.copilot.context + ' ' + state.copilot.source + ' ' + state.copilot.expectation).toLowerCase();
            if (/\bbsn\b|\b\d{9}\b|@prive|wachtwoord/i.test(combined)) {
              recordErr('AVG-blokkade! Je prompt bevat gevoelige gegevens (zoals een BSN of privégegevens). Verwijder deze eerst!');
              return;
            }
            if (state.copilot.goal.trim().length < 8) {
              recordErr('Formuleer eerst een duidelijk Doel (minimaal 8 tekens) voor je Copilot-prompt.');
              return;
            }
            state.copilot.promptExecuted = true;
            sync('Copilot-prompt veilig uitgevoerd! Controleer hieronder de AI-output op onjuistheden.', 'success');
          } else if (act === 'toggle-hall') {
            const aoid = this.getAttribute('data-aoid');
            const item = state.copilot.aiOutputs.find(function (x) { return x.id === aoid; });
            if (item) {
              if (!item.isHallucination && !item.flagged) {
                recordErr('Deze bewering is feitelijk juist. Zoek de onjuiste/verzonnen beweringen (hallucinaties) in de AI-output.');
                return;
              }
              item.flagged = !item.flagged;
              sync('AI-factcheck bijgewerkt.');
            }
          } else if (act === 'cp-label') {
            state.copilot.aiLabelAdded = !state.copilot.aiLabelAdded;
            sync('Transparant AI-herkomstlabel toegevoegd conform MBO Raad 3.3.');
          } else if (act === 'cp-green') {
            state.copilot.sustainabilityAction = !state.copilot.sustainabilityAction;
            sync('Duurzaamheidsmaatregel (bewust AI- en datagebruik, MBO Raad 4.4) vastgelegd.');
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.openMenu = null;
        ui.showGuideBanner = false;
        render();
      },
      destroy: function () {
        destroyed = true;
        containerEl.innerHTML = '';
      },
      getState: function () {
        return cloneDeep(state);
      },
      evaluate: function () {
        return evaluateMission(state, cfg);
      },
    };
  }

  const SecurityAiEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    scorePassphrase,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.SecurityAiEngine = SecurityAiEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, SecurityAiEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = SecurityAiEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityAiEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
