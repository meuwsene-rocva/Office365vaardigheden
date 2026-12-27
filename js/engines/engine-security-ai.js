(function (global) {
  'use strict';

  const ENGINE_NAME = 'security-ai';
  const DISPLAY_NAME = 'Veilig Werken, AVG & Copilot (AI)';
  const ACCENT_COLOR = '#6B21A8';

  // Real-app chrome per werkbank: Microsoft sign-in, Word + Purview, Outlook, Microsoft 365 Copilot.
  const MODE_META = {
    mfa: { accent: '#0067B8', app: 'Microsoft-account', where: 'login.microsoftonline.com', glyph: 'ms' },
    avg: { accent: '#185ABD', app: 'Word', where: 'BPV-dossier_klant.docx · Opgeslagen in OneDrive', glyph: 'W' },
    phishing: { accent: '#0F6CBD', app: 'Outlook', where: 'Postvak IN', glyph: 'O' },
    copilot: { accent: '#6B21A8', app: 'Microsoft 365 Copilot', where: 'Chat · Werk', glyph: 'cp' },
  };
  const SEC_ICON_PATHS = {
    key: '<circle cx="6.5" cy="8.5" r="3.2"/><path d="M9.5 8.5H15v2.2M12.5 8.5v2"/>',
    shield: '<path d="M8 2L13 4.2v4.1c0 3-2.1 5.2-5 6.2-2.9-1-5-3.2-5-6.2V4.2z"/><path d="M5.8 8.3l1.6 1.6 3.1-3.2"/>',
    phish: '<path d="M10.5 3.5a2 2 0 100 4 2 2 0 000-4zM10.5 7.5v3.2a3.2 3.2 0 01-6.4 0v-.9"/><path d="M4.1 9.8L2.6 11.2M4.1 9.8l1.6 1.3"/>',
    lock: '<rect x="3.5" y="7.5" width="9" height="6.5" rx="1.4"/><path d="M5.5 7.5V5.3a2.5 2.5 0 015 0v2.2"/>',
    pin: '<path d="M8 14s4.2-3.6 4.2-6.8a4.2 4.2 0 10-8.4 0C3.8 10.4 8 14 8 14z"/><circle cx="8" cy="7.2" r="1.4"/>',
    eye: '<path d="M1.8 8s2.4-4.2 6.2-4.2S14.2 8 14.2 8s-2.4 4.2-6.2 4.2S1.8 8 1.8 8z"/><circle cx="8" cy="8" r="1.8"/>',
    eyeOff: '<path d="M2.2 2.2l11.6 11.6M6.2 4.1A6.6 6.6 0 018 3.8c3.8 0 6.2 4.2 6.2 4.2a11 11 0 01-2.1 2.4M3.9 5.6A10.8 10.8 0 001.8 8s2.4 4.2 6.2 4.2a6.4 6.4 0 002.2-.4"/>',
    search: '<circle cx="7" cy="7" r="4.3"/><path d="M10.3 10.3L14 14"/>',
    warn: '<path d="M8 2.4L14.2 13.4H1.8z"/><path d="M8 6.4v3.4M8 11.6v.1"/>',
    flag: '<path d="M3.8 2.5v11M3.8 3h8.4l-1.9 2.9 1.9 2.9H3.8"/>',
    reply: '<path d="M6.4 4.2L2.6 8l3.8 3.8V9.2h2.8c2 0 3.3.9 3.7 2.8-.2-3-2-5.2-5-5.2H6.4z"/>',
    trash: '<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
    headers: '<rect x="3" y="2.5" width="10" height="11" rx="1.2"/><path d="M5.5 6h5M5.5 8.5h5M5.5 11h3.2"/>',
    block: '<circle cx="8" cy="8" r="5.5"/><path d="M4.2 4.2l7.6 7.6"/>',
    camera: '<rect x="2" y="4.5" width="12" height="8.5" rx="1.5"/><path d="M5.5 4.5L6.5 3h3l1 1.5"/><circle cx="8" cy="8.8" r="2.2"/>',
    tag: '<path d="M2.6 8.4V3h5.4l5.4 5.4-5 5-5.8-5z"/><circle cx="5.6" cy="5.8" r="0.9"/>',
    user: '<circle cx="8" cy="5.4" r="2.5"/><path d="M3.2 13.5c.5-2.6 2.3-4 4.8-4s4.3 1.4 4.8 4"/>',
    thumbUp: '<path d="M5.2 7.2V13H3a.8.8 0 01-.8-.8V8a.8.8 0 01.8-.8zM5.2 7.2L7.7 3a1.3 1.3 0 012.2 1l-.5 2.4h3.1a1.3 1.3 0 011.3 1.6l-.8 3.6a1.5 1.5 0 01-1.5 1.4H5.2"/>',
    thumbDown: '<path d="M5.2 8.8V3H3a.8.8 0 00-.8.8V8a.8.8 0 00.8.8zM5.2 8.8L7.7 13a1.3 1.3 0 002.2-1l-.5-2.4h3.1a1.3 1.3 0 001.3-1.6l-.8-3.6A1.5 1.5 0 0011.5 3H5.2"/>',
    copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.2"/><path d="M3.5 10.5V3.7c0-.6.5-1.2 1.2-1.2h6.8"/>',
    send: '<path d="M2.2 2.8L14 8 2.2 13.2l2.1-4.1L9.5 8 4.3 6.9z"/>',
  };
  function secIco(name, size) {
    const s = size || 15;
    return '<svg class="sec-ico" width="' + s + '" height="' + s + '" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SEC_ICON_PATHS[name] || '') + '</svg>';
  }
  function copilotMarkSvg(size) {
    const s = size || 16;
    return (
      '<svg class="sec-cop-svg" width="' + s + '" height="' + s + '" viewBox="0 0 20 20" aria-hidden="true">' +
        '<path d="M10 2.5C7 2.5 5.4 4.3 4.8 7.5L3 13.8c-.4 1.3.6 2.7 2 2.7h3.2c1.1 0 1.9-.7 2.2-1.8l1.2-4.8z" fill="#0078D4"/>' +
        '<path d="M10 2.5c3 0 4.6 1.8 5.2 5l1.8 6.3c.4 1.3-.6 2.7-2 2.7h-3.2c-1.1 0-1.9-.7-2.2-1.8L8.4 9.9z" fill="#7719AA"/>' +
        '<path d="M7.2 7.2c.6-1.9 1.6-3.2 2.8-3.2s2.2 1.3 2.8 3.2l.8 2.8H6.4z" fill="#0EA5E9"/>' +
        '<circle cx="10" cy="11.2" r="2.2" fill="#FFFFFF"/>' +
      '</svg>'
    );
  }
  const SENS_LABELS = [
    { id: 'Openbaar', color: '#107C10' },
    { id: 'Algemeen', color: '#0F6CBD' },
    { id: 'Vertrouwelijk', color: '#CA5010' },
    { id: 'Zeer vertrouwelijk', color: '#A4262C' },
  ];
  const PII_TYPES = [
    { id: 'bsn', label: 'Burgerservicenummer (BSN)', special: true, re: /\bBSN\b|\b\d{9}\b/i },
    { id: 'medical', label: 'Medische / gezondheidsgegevens', special: true, re: /\b(?:diabetes|diagnose|medicatie|pati[eë]ntnr|allergie|ziekmelding|astma|medisch)\b/i },
    { id: 'empid', label: 'Personeels-, klant- of studentnummer', special: false, re: /\b(?:personeels(?:nr|nummer)|klant(?:nr|nummer)|student(?:nr|nummer)|dossier(?:nr|nummer))\b/i },
    { id: 'iban', label: 'IBAN-bankrekeningnummer', special: false, re: /\b[A-Z]{2}\d{2}\s?[A-Z]{4}\s?\d{6,10}\b/ },
    { id: 'phone', label: 'Telefoonnummer', special: false, re: /(\+31|\b0)\s?6[\s-]?\d{8}\b|\b0\d{2,3}[\s-]\d{6,7}\b/ },
    { id: 'email', label: 'E-mailadres', special: false, re: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i },
    { id: 'address', label: 'Adres / postcode', special: false, re: /\b\d{4}\s?[A-Z]{2}\b|\b[a-z]+(straat|laan|weg|plein|gracht)\s\d+/i },
    { id: 'birth', label: 'Geboortedatum', special: false, re: /\b\d{1,2}[-/]\d{1,2}[-/](19|20)\d{2}\b|geboren|\bgeb\./i },
  ];
  const COPILOT_PII_RULES = [
    { id: 'bsn', label: 'BSN (burgerservicenummer)', re: /\bbsn\b|\b\d{9}\b/i },
    { id: 'iban', label: 'IBAN-bankrekeningnummer', re: /\bNL\d{2}\s?[A-Z]{4}(?:\s?\d){10}\b/i },
    { id: 'phone', label: '06-nummer (telefoonnummer)', re: /\b06(?:[\s-]?\d){8}\b/ },
    { id: 'email', label: 'e-mailadres', re: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|@prive/i },
    { id: 'secret', label: 'gevoelig persoons- of inloggegeven (wachtwoord, geboortedatum, pincode of paspoort)', re: /\b(?:wachtwoord|geboortedatum|pincode|paspoort)\b/i },
  ];

  function classifyPiiSpan(text) {
    const s = String(text || '');
    for (let i = 0; i < PII_TYPES.length; i += 1) {
      if (PII_TYPES[i].re.test(s)) {
        return PII_TYPES[i];
      }
    }
    return { id: 'identity', label: 'Direct persoonsgegeven (naam/identiteit)', special: false };
  }

  function stripSafeCopilotPlaceholders(text) {
    return String(text || '').replace(/\[[^[\]\d@]{2,32}\]/g, ' ');
  }

  function detectCopilotPiiCategory(text) {
    const s = stripSafeCopilotPlaceholders(text);
    for (let i = 0; i < COPILOT_PII_RULES.length; i += 1) {
      if (COPILOT_PII_RULES[i].re.test(s)) {
        return COPILOT_PII_RULES[i];
      }
    }
    return null;
  }

  const COPILOT_SUGGESTIONS = [
    'Vat de veiligheidsregels samen voor nieuwe stagiairs',
    'Schrijf een korte welkomstmail voor nieuwe stagiairs',
    'Maak een checklist voor mijn eerste stagedag',
  ];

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

  function capitalize(s) {
    const t = String(s || '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function initialsOf(name) {
    const parts = String(name || '').replace(/[^A-Za-zÀ-ÿ0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0].charAt(0) + (parts.length > 1 ? parts[1].charAt(0) : '')).toUpperCase();
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  const WEAK_PW_RULES = [
    { re: /welkom|wachtwoord|password/i, label: 'veelgebruikt woord (welkom/wachtwoord/password)' },
    { re: /qwerty|12345|abcdef/i, label: 'voorspelbare toetsenbord- of tekenreeks (qwerty/12345/abcdef)' },
    { re: /(.)\1{3,}/i, label: 'herhaalde tekens (4× hetzelfde teken achter elkaar)' },
  ];

  function analyzePassphrase(pw) {
    const s = String(pw || '');
    let score = 0;
    if (s.length >= 12) score += 35;
    else if (s.length >= 8) score += 15;
    if (/[A-Z]/.test(s)) score += 20;
    if (/[a-z]/.test(s)) score += 15;
    if (/\d/.test(s)) score += 15;
    if (/[^A-Za-z0-9]/.test(s)) score += 15;
    score = Math.min(100, score);

    let weakPattern = '';
    for (let i = 0; i < WEAK_PW_RULES.length; i += 1) {
      if (WEAK_PW_RULES[i].re.test(s)) {
        weakPattern = WEAK_PW_RULES[i].label;
        break;
      }
    }
    if (weakPattern) {
      score = Math.min(score, 45);
    }

    let crackLabel = '';
    let crackTier = '';
    if (s.length > 0) {
      if (weakPattern || score < 50) {
        crackLabel = 'Kraakduur: seconden';
        crackTier = 'danger';
      } else if (score < 80) {
        crackLabel = 'Kraakduur: uren tot dagen';
        crackTier = 'warn';
      } else if (s.length >= 16) {
        crackLabel = 'Kraakduur: eeuwen';
        crackTier = 'ok';
      } else {
        crackLabel = 'Kraakduur: jaren';
        crackTier = 'ok';
      }
    }

    return { score, weakPattern, crackLabel, crackTier };
  }

  function scorePassphrase(pw) {
    return analyzePassphrase(pw).score;
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const hasPushCfg = Boolean(
      cfg.pushFatigue ||
      (cfg.mfa && (cfg.mfa.pushFatigue || cfg.mfa.suspiciousLogin)) ||
      (cfg.checks && typeof cfg.checks === 'object' && Object.values(cfg.checks).some(function (r) {
        return r && (r.type === 'pushFatigueBlocked' || r.type === 'pushAction' || r.type === 'suspiciousLogin' || r.pushAction !== undefined || r.suspiciousLogin !== undefined);
      }))
    );
    const hasChecksObj = Boolean(cfg.checks && typeof cfg.checks === 'object' && Object.keys(cfg.checks).length > 0);
    const pushVisible = (cfg.mfa && cfg.mfa.pushPromptVisible !== undefined)
      ? Boolean(cfg.mfa.pushPromptVisible)
      : (hasChecksObj ? hasPushCfg : true);
    return {
      activeMode: String(cfg.initialMode || 'mfa'), // 'mfa' | 'avg' | 'phishing' | 'copilot'
      mfa: {
        passphrase: '',
        authenticatorEnabled: Boolean(cfg.mfa && cfg.mfa.authenticatorEnabled),
        pushPromptVisible: pushVisible,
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
        channel: String((cfg.phishing && cfg.phishing.channel) || 'E-mail (Outlook)'),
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
      case 'pushAction':
      case 'suspiciousLogin':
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
        const actOk = rule.requiredAction
          ? state.phishing.actionTaken === rule.requiredAction
          : (rule.anySafeAction ? Boolean(state.phishing.actionTaken) : true);
        return Boolean(allRed && noFalse && actOk);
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
        const combined = (c.goal || '') + ' ' + (c.context || '') + ' ' + (c.source || '') + ' ' + (c.expectation || '');
        const noPiiLeak = !Boolean(detectCopilotPiiCategory(combined));
        const runOk = c.promptExecuted === true;
        return gOk && ctxOk && srcOk && expOk && piiOk && noPiiLeak && runOk;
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
      const ok = Boolean(evaluateSingleRule(state, rules[k]));
      statusMap[k] = ok;
      if (!ok) allPassed = false;
    }
    return { statusMap, allPassed };
  }

  // Which part of a phishing message a flag label refers to (sender, link, urgency, ...).
  function classifyFlag(label) {
    const l = String(label || '').toLowerCase();
    if (/afzender|gespoofd|directiedomein|nummer|sticker|naam van de|verzonden door/.test(l)) return 'sender';
    if (/link|url|http|domein|website|koppeling|\.invalid|\.xyz|\.ru|\.top|\.co|\.biz|\.click/.test(l)) return 'link';
    if (/tijd|dreig|spoed|binnen|\bdirect\b|vandaag|urgent|druk|deadline|minuten|haast|onmiddellijk|vernietig/.test(l)) return 'urgency';
    if (/valuta|€|euro/.test(l)) return 'currency';
    if (/wachtwoord|inlog|betaal|bedrag|iban|overmaken|gegevens/.test(l)) return 'request';
    if (/qr/.test(l)) return 'qrcode';
    return '';
  }

  function extractPhishingUrlPreview(message) {
    const src = String(message || '');
    const rx = /(https?:\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:invalid|ru|tk|xyz|info|com|nl|net|org|co|top|biz|click)(?:\/[^\s<),;]*)?)/gi;
    let m;
    while ((m = rx.exec(src)) !== null) {
      if (m.index > 0 && src.charAt(m.index - 1) === '@') continue;
      const proto = m[1] ? m[1].toLowerCase() : '';
      const cleanHostPath = m[2].replace(/[.,;:!?)]+$/, '');
      if (!cleanHostPath) continue;
      const host = cleanHostPath.split('/')[0].toLowerCase();
      const isExternal = !/(?:^|\.)rocva\.nl$/i.test(host);
      const isInsecureHttp = proto === 'http://';
      const displayUrl = proto ? (proto + cleanHostPath) : cleanHostPath;
      return {
        url: displayUrl,
        host,
        proto,
        isExternal,
        isInsecureHttp,
      };
    }
    return null;
  }

  function evaluatePromptQuality(copilot) {
    const c = copilot || {};
    const goalOk = String(c.goal || '').trim().length >= 8;
    const ctxOk = String(c.context || '').trim().length >= 8;
    const srcOk = String(c.source || '').trim().length >= 4;
    const expOk = String(c.expectation || '').trim().length >= 6;
    const score = (goalOk ? 25 : 0) + (ctxOk ? 25 : 0) + (srcOk ? 25 : 0) + (expOk ? 25 : 0);
    const missing = [];
    if (!goalOk) missing.push('Doel');
    if (!ctxOk) missing.push('Context');
    if (!srcOk) missing.push('Bron');
    if (!expOk) missing.push('Verwachting');
    let label = '';
    if (score === 100) {
      label = 'Uitstekend (100%) — complete prompt met Doel, Context, Bron en Verwachting!';
    } else if (score === 0) {
      label = 'Start (0%) — begin met Doel en vul daarna Context, Bron en Verwachting aan.';
    } else {
      const tier = score >= 75 ? 'Goed' : score >= 50 ? 'Redelijk' : 'Basis';
      label = tier + ' (' + score + '%) — voeg nog ' + missing.join(' en ') + ' toe voor een gerichter resultaat.';
    }
    return { score, goalOk, ctxOk, srcOk, expOk, missing, label };
  }

  function isInternalSourceRef(sourceText) {
    return /\.(?:docx?|xlsx?|pptx?|pdf)\b|handboek|dossier|sharepoint|intranet|rocva/i.test(String(sourceText || ''));
  }

  function senderParts(sender) {
    const s = String(sender || '');
    const m = /([^\s<>()"]+@[^\s<>()"]+)/.exec(s);
    if (!m) return { name: s, address: '' };
    const addr = m[1];
    const named = s.replace(addr, '').replace(/[<>()"]/g, '').trim();
    if (named) return { name: named, address: addr };
    const local = addr.split('@')[0];
    const domain = addr.split('@')[1] || '';
    const org = domain.split('.')[0].split(/[-_]/).filter(Boolean).map(capitalize).join(' ');
    return { name: capitalize(local.replace(/[._-]+/g, ' ')) + (org ? ' | ' + org : ''), address: addr };
  }

  function getRocvaMark(size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaMark === 'function') {
      return icons.rocvaMark({ size: size || 18, variant: 'light' });
    }
    return '<span class="collab-rocva-fallback" aria-hidden="true">R</span>';
  }

  function buildPhishingHeaders(sender) {
    const sp = senderParts(sender);
    const addr = sp.address || String(sender || 'onbekend@extern.example');
    const domain = addr.indexOf('@') !== -1 ? addr.split('@')[1] : 'extern-domein.invalid';
    return {
      from: sp.address ? (sp.name + ' <' + sp.address + '>') : addr,
      returnPath: '<bounce-' + domain.replace(/[^a-z0-9]/gi, '').slice(0, 8) + '@mail-relay.' + domain + '>',
      replyTo: 'collect@' + domain,
      spf: 'FAIL (IP 185.220.101.42 niet geautoriseerd voor rocva.nl)',
      dkim: 'FAIL (handtekening ongeldig of ontbreekt)',
      dmarc: 'FAIL (p=reject — afzenderdomein niet geauthenticeerd)',
    };
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;

    function freshUi() {
      return {
        openMenu: null,
        showGuideBanner: false,
        showPw: false,
        showHeaders: false,
        showWhyExternal: false,
        showPhoneQr: false,
        showCopilotSource: false,
        testPending: false,
        testNumber: '47',
        testInput: '',
        testDone: false,
        pushNumber: '',
        sensLabel: 'Algemeen',
        cpFeedback: '',
        cpScope: 'work',
        lastInspectedClaim: null,
        inspectedClaims: {},
      };
    }
    const ui = freshUi();

    function getCopilotPromptRequirements() {
      const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
      const reqs = {
        requireContext: false,
        requireSource: false,
        requireExpectation: false,
        requirePiiScrub: false,
      };
      rules.forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        if (r.type === 'copilotPromptBuilt') {
          if (r.requireContext) reqs.requireContext = true;
          if (r.requireSource) reqs.requireSource = true;
          if (r.requireExpectation) reqs.requireExpectation = true;
          if (r.requirePiiScrub) reqs.requirePiiScrub = true;
        } else if (r.type === 'copilotPiiScrubbed') {
          reqs.requirePiiScrub = true;
        }
      });
      return reqs;
    }

    const cleanupOutside = (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function')
      ? global.O365.SimUI.bindOutsideAndEscape(containerEl, function () {
          if (destroyed) return;
          if (ui.openMenu) {
            ui.openMenu = null;
            render();
          }
        })
      : function () {};

    function evaluateLive() {
      if (destroyed) return;
      const res = evaluateMission(state, cfg);
      if (api && typeof api.updateChecklist === 'function') {
        api.updateChecklist(res.statusMap);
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

    function sync(msg, type) {
      if (destroyed) return;
      render();
      evaluateLive();
      if (msg && api && typeof api.showFeedback === 'function') {
        api.showFeedback(msg, type || 'info');
      }
    }

    function info(msg, type) {
      if (api && typeof api.showFeedback === 'function') api.showFeedback(msg, type || 'info');
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function nowStamp() {
      const d = new Date();
      const days = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
      return days[d.getDay()] + ' ' + d.getDate() + '-' + (d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }

    function clockNow() {
      const d = new Date();
      return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }

    function renderDrop(id, label, menuHtml) {
      return (
        '<div class="collab-drop">' +
          '<button type="button" class="collab-drop-btn sec-appbar__drop" data-sdrop="' + id + '" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === id) + '"><span>' + label + '</span></button>' +
          (ui.openMenu === id ? '<div class="collab-menu" role="menu" aria-label="' + escapeHtml(label.replace(/[▾\s]+$/, '')) + ' menu">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    function renderAppBar() {
      const meta = MODE_META[state.activeMode] || MODE_META.mfa;
      const whereText = state.activeMode === 'copilot'
        ? ('Chat · ' + (ui.cpScope === 'web' ? 'Web' : 'Werk'))
        : meta.where;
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

      let glyph = '';
      if (meta.glyph === 'ms') glyph = '<span class="sec-mslogo sec-mslogo--sm" aria-hidden="true"><span></span><span></span><span></span><span></span></span>';
      else if (meta.glyph === 'cp') glyph = '<span class="sec-cop-glyph sec-cop-glyph--sm sec-cop-glyph--svg" aria-hidden="true">' + copilotMarkSvg(18) + '</span>';
      else glyph = '<span class="sec-app-glyph" aria-hidden="true">' + meta.glyph + '</span>';

      return (
        '<div class="collab-menubar sec-appbar sec-appbar--' + escapeHtml(state.activeMode) + '" role="toolbar" aria-label="Cyber en AI menubalk">' +
          '<span class="sec-appbar__app">' + glyph + '<strong>' + escapeHtml(meta.app) + '</strong></span>' +
          (state.activeMode === 'mfa'
            ? '<span class="sec-appbar__url">' + secIco('lock', 13) + '<span>' + escapeHtml(whereText) + '</span></span>'
            : '<span class="sec-appbar__where" data-sec-where="true">' + escapeHtml(whereText) + '</span>') +
          '<span class="sec-appbar__spacer"></span>' +
          renderDrop('mode', 'Werkbank ▾', modeMenu) +
          renderDrop('audit', 'Beeld &amp; AVG-audit ▾', auditMenu) +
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
      const rawCombined = (c.goal || '') + ' ' + (c.context || '') + ' ' + (c.source || '') + ' ' + (c.expectation || '');
      const piiHit = detectCopilotPiiCategory(rawCombined);
      return {
        text: combined || 'Vul hierboven Doel, Context, Bron en Verwachting in om je Microsoft 365 Copilot-prompt live op te bouwen…',
        hasRisk: Boolean(piiHit),
        piiLabel: piiHit ? piiHit.label : '',
      };
    }

    function pwReqsHtml(pw) {
      return '<span class="collab-badge ' + (pw.length >= 12 ? 'collab-badge--ok' : '') + '">' + (pw.length >= 12 ? '✓ ' : '○ ') + '≥12 tekens</span>' +
        '<span class="collab-badge ' + (/[A-Z]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[A-Z]/.test(pw) ? '✓ ' : '○ ') + 'Hoofdletter</span>' +
        '<span class="collab-badge ' + (/\d/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/\d/.test(pw) ? '✓ ' : '○ ') + 'Cijfer</span>' +
        '<span class="collab-badge ' + (/[^A-Za-z0-9]/.test(pw) ? 'collab-badge--ok' : '') + '">' + (/[^A-Za-z0-9]/.test(pw) ? '✓ ' : '○ ') + 'Symbool</span>';
    }

    function strengthWord(score) {
      return score >= 80 ? 'Sterk' : score >= 50 ? 'Redelijk' : score > 0 ? 'Zwak' : '';
    }

    function phoneShell(appTitle, inner, extraClass) {
      return (
        '<div class="sec-phone' + (extraClass ? ' ' + extraClass : '') + '" aria-label="Smartphone">' +
          '<div class="sec-phone__notch" aria-hidden="true"></div>' +
          '<div class="sec-phone__status" aria-hidden="true"><span>09:41 · 5G</span><span>▂▄▆ 100% ▮</span></div>' +
          (appTitle ? '<div class="sec-phone__apphead">' + appTitle + '</div>' : '') +
          '<div class="sec-phone__screen">' + inner + '</div>' +
        '</div>'
      );
    }

    function renderAuthenticatorScreen() {
      const m = state.mfa;
      const head = '<span class="sec-auth-logo" aria-hidden="true">' + secIco('lock', 14) + '</span><span>Microsoft Authenticator</span>';
      if (ui.testPending || (!m.pushPromptVisible && !m.authenticatorEnabled && !ui.testDone)) {
        return phoneShell(head,
          '<div class="sec-auth-card">' +
            '<strong class="sec-auth-title">Aanmeldingsverzoek goedkeuren?</strong>' +
            '<span class="sec-auth-acct">ROC van Amsterdam<br>student@rocva.nl</span>' +
            '<div class="sec-auth-matchbox" role="status">' +
              '<span>Voer het getal van je pc-scherm in: <strong>' + escapeHtml(ui.testNumber) + '</strong></span>' +
            '</div>' +
            '<label class="sec-auth-label" for="sec-mfa-num">Voer het nummer in dat wordt weergegeven om u aan te melden.</label>' +
            '<input id="sec-mfa-num" type="text" inputmode="numeric" maxlength="2" class="collab-input sec-auth-num" data-sinput="mfa-number" value="' + escapeHtml(ui.testInput) + '" placeholder="' + escapeHtml(ui.testNumber) + '" aria-label="Voer het nummer in dat wordt weergegeven">' +
            '<button type="button" class="collab-btn sec-auth-match-btn" data-sact="phone-auth-match">Bevestig code ' + escapeHtml(ui.testNumber) + ' in Authenticator</button>' +
            '<div class="sec-auth-actions">' +
              '<button type="button" class="collab-btn sec-auth-btn" data-sact="mfa-test-deny">Nee, ik ben het niet</button>' +
              '<button type="button" class="collab-btn sec-auth-btn sec-auth-btn--yes" data-sact="mfa-test-approve">Ja</button>' +
            '</div>' +
          '</div>');
      }
      if (m.pushPromptVisible && m.pushDecision !== 'denied') {
        return phoneShell(head,
          '<div class="sec-auth-card sec-phone-card">' +
            '<span class="sec-auth-alert">5 aanvragen in 2 minuten · 03:14</span>' +
            '<strong class="sec-auth-title">Aanmeldingsverzoek goedkeuren?</strong>' +
            '<span class="sec-auth-acct">ROC van Amsterdam<br>student@rocva.nl</span>' +
            '<div class="sec-auth-telemetry" role="note" aria-label="Verdachte aanmeldgegevens">' +
              '<span class="sec-auth-loc sec-inline-lbl">' + secIco('pin', 14) + '<span>Locatie: Onbekend extern IP · Boekarest (RO) · IP 185.220.101.42</span></span>' +
              '<span class="sec-auth-telemetry__row">App: Microsoft 365 Mail · Chrome op Linux · 03:14</span>' +
            '</div>' +
            '<span class="sec-auth-note">Je bent op dit moment zelf níét aan het aanmelden. Nummervergelijking beschermt je tegen push-moeheid: er staat geen getal op jouw scherm — keur dus nooit goed.</span>' +
            '<label class="sec-auth-label" for="sec-push-num">Voer het nummer in dat wordt weergegeven om u aan te melden.</label>' +
            '<input id="sec-push-num" type="text" inputmode="numeric" maxlength="2" class="collab-input sec-auth-num" data-sinput="push-number" value="' + escapeHtml(ui.pushNumber) + '" placeholder="Nummer" aria-label="Nummer uit aanmeldscherm">' +
            '<div class="sec-auth-actions">' +
              '<button type="button" class="collab-btn sec-auth-btn" data-sact="push-deny" aria-pressed="' + (m.pushDecision === 'denied') + '"><span>Weigeren — Dit was ik niet (Meld bij IT)</span><small>Nee, ik ben het niet</small></button>' +
              '<button type="button" class="collab-btn sec-auth-btn sec-auth-btn--yes" data-sact="push-approve"><span>Goedkeuren</span></button>' +
            '</div>' +
            '<button type="button" class="collab-btn sec-auth-report" data-sact="push-report" aria-pressed="' + m.reportedIt + '">' + (m.reportedIt ? '✓ Gemeld bij ICT (weiger ook de aanvraag)' : 'Melden bij ICT &amp; wachtwoord wijzigen') + '</button>' +
          '</div>');
      }
      if (m.pushPromptVisible && m.pushDecision === 'denied') {
        return phoneShell(head,
          '<div class="sec-auth-card sec-phone-card">' +
            '<strong class="sec-auth-title">Aanvraag geweigerd</strong>' +
            '<span class="sec-auth-acct">Hebt u niet geprobeerd zich aan te melden? Meld de aanvraag dan als verdacht en wijzig uw wachtwoord.</span>' +
            '<button type="button" class="collab-btn sec-auth-report" data-sact="push-report" aria-pressed="' + m.reportedIt + '">' + (m.reportedIt ? '✓ Gemeld bij ICT' : 'Melden bij ICT &amp; wachtwoord wijzigen') + '</button>' +
            '<button type="button" class="collab-btn sec-auth-btn" data-sact="push-deny" aria-pressed="true"><span>Weigeren — Dit was ik niet (Meld bij IT)</span><small>Nee, ik ben het niet</small></button>' +
            (!m.authenticatorEnabled
              ? '<div class="sec-auth-matchbox" role="status"><span>Voer het getal van je pc-scherm in: <strong>' + escapeHtml(ui.testNumber) + '</strong></span></div>' +
                '<button type="button" class="collab-btn sec-auth-match-btn" data-sact="phone-auth-match">Bevestig code ' + escapeHtml(ui.testNumber) + ' in Authenticator</button>'
              : '<span class="collab-badge collab-badge--ok">✓ 2FA Authenticator actief</span>') +
          '</div>');
      }
      return phoneShell(head,
        '<div class="sec-auth-list">' +
          '<div class="sec-auth-acctrow"><span class="sec-auth-av sec-auth-av--svg" aria-hidden="true">' + getRocvaMark(24) + '</span><span><strong>ROC van Amsterdam</strong><br><small>student@rocva.nl</small></span></div>' +
          (m.authenticatorEnabled
            ? '<div class="sec-auth-code"><span>Eenmalige wachtwoordcode</span><strong>' + escapeHtml(ui.testNumber + '4 ' + ui.testNumber.split('').reverse().join('') + '1') + '</strong></div>'
            : '<span class="sec-auth-acct">Nog geen account toegevoegd. Schakel tweestapsverificatie in op het aanmeldscherm.</span>') +
          (!ui.testDone
            ? '<div class="sec-auth-matchbox" role="status"><span>Voer het getal van je pc-scherm in: <strong>' + escapeHtml(ui.testNumber) + '</strong></span></div>' +
              '<button type="button" class="collab-btn sec-auth-match-btn" data-sact="phone-auth-match">Bevestig code ' + escapeHtml(ui.testNumber) + ' in Authenticator</button>'
            : '<span class="collab-badge collab-badge--ok">✓ Code ' + escapeHtml(ui.testNumber) + ' bevestigd · Testaanmelding goedgekeurd</span>') +
        '</div>');
    }

    function renderMfa() {
      const pw = state.mfa.passphrase;
      const analysis = analyzePassphrase(pw);
      const score = analysis.score;
      const barColor = score >= 80 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
      const m = state.mfa;
      const showPcNumber = (m.authenticatorEnabled && ui.testPending) || (!m.pushPromptVisible && !ui.testDone) || (m.pushDecision === 'denied' && !m.authenticatorEnabled);
      return (
        '<div class="collab-body sec-mfa">' +
          '<div class="sec-signin">' +
            '<div class="sec-signin__brand">' +
              '<span class="sec-mslogo" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span>Microsoft</span>' +
              '<span class="sec-signin__tenant">' + getRocvaMark(18) + '<span>ROC van Amsterdam</span></span>' +
            '</div>' +
            '<div class="sec-signin__user">← student@rocva.nl</div>' +
            '<h3 class="sec-signin__title">Wachtwoord invoeren</h3>' +
            '<p class="sec-signin__sub">Stel een nieuwe, sterke wachtwoordzin in voor je school- en stage-account.</p>' +
            '<div class="sec-signin__pwrow">' +
              '<input type="' + (ui.showPw ? 'text' : 'password') + '" class="collab-input sec-signin__input" data-sinput="passphrase" value="' + escapeHtml(pw) + '" placeholder="Nieuw wachtwoord (bijv. Fiets-Westpoort-2026!)" aria-label="Nieuwe wachtwoordzin" autocomplete="new-password">' +
              '<button type="button" class="sec-signin__eye" data-sact="pw-show" aria-pressed="' + ui.showPw + '" aria-label="' + (ui.showPw ? 'Wachtwoord verbergen' : 'Wachtwoord weergeven') + '" title="' + (ui.showPw ? 'Verbergen' : 'Weergeven') + '">' + secIco(ui.showPw ? 'eyeOff' : 'eye', 16) + '</button>' +
            '</div>' +
            '<div class="pw-meter-track" aria-label="Wachtwoordsterkte ' + score + '%"><div class="pw-meter-fill" data-pw-fill="true" style="width:' + score + '%;background:' + barColor + ';"></div></div>' +
            '<div class="pw-req-row" data-pw-reqs="true">' + pwReqsHtml(pw) + '</div>' +
            '<div class="sec-pw-meta">' +
              '<span class="sec-signin__strength" data-pw-label="true">Sterkte: ' + score + '/100' + (strengthWord(score) ? ' · ' + strengthWord(score) : '') + ' (streef naar ≥80: minimaal 12 tekens, hoofdletter, kleine letter, cijfer en symbool).</span>' +
              '<span class="sec-pw-crack' + (analysis.crackTier ? ' sec-pw-crack--' + analysis.crackTier : '') + '" data-pw-crack="true"' + (analysis.crackLabel ? '' : ' hidden') + '>' + escapeHtml(analysis.crackLabel) + '</span>' +
            '</div>' +
            '<div class="sec-pw-weak" data-pw-weak="true" role="alert"' + (analysis.weakPattern ? '' : ' hidden') + '>' +
              (analysis.weakPattern ? 'Zwak patroon gedetecteerd: ' + escapeHtml(analysis.weakPattern) + '. Aanvallers raden dit binnen seconden — kies liever een unieke wachtwoordzin.' : '') +
            '</div>' +
            '<div class="sec-signin__actions"><button type="button" class="collab-btn sec-ms-btn" data-sact="check-pw">Wachtwoord opslaan</button></div>' +
            '<div class="sec-signin__mfa">' +
              '<strong>Uw account veilig houden</strong>' +
              '<span>Microsoft Authenticator — keur aanmeldingen goed met nummervergelijking.</span>' +
              (showPcNumber
                ? '<div class="sec-signin__number" role="status"><span>Aanmeldingsverzoek goedkeuren (Number Matching)</span><strong data-mfa-number="true">' + escapeHtml(ui.testNumber) + '</strong><small>Voer het getal ' + escapeHtml(ui.testNumber) + ' in of bevestig code ' + escapeHtml(ui.testNumber) + ' in Microsoft Authenticator.</small></div>'
                : '') +
              '<button type="button" class="collab-btn' + (m.authenticatorEnabled ? '' : ' sec-ms-btn') + '" data-sact="toggle-mfa" aria-pressed="' + m.authenticatorEnabled + '">' + (m.authenticatorEnabled ? '✓ 2FA Authenticator ACTIEF' : '2FA Authenticator inschakelen') + '</button>' +
            '</div>' +
          '</div>' +
          renderAuthenticatorScreen() +
        '</div>'
      );
    }

    function detectPii() {
      return PII_TYPES.map(function (t) {
        const hits = state.avg.spans.filter(function (sp) { return sp.isPii && t.re.test(sp.text); });
        return { type: t, hits: hits, allRedacted: hits.length > 0 && hits.every(function (sp) { return sp.redacted; }) };
      }).filter(function (d) { return d.hits.length > 0; });
    }

    function renderAvg() {
      const detected = detectPii();
      const label = SENS_LABELS.find(function (l) { return l.id === ui.sensLabel; }) || SENS_LABELS[1];
      const needsHigher = detected.length > 0 && (ui.sensLabel === 'Openbaar' || ui.sensLabel === 'Algemeen');
      const totalPii = state.avg.spans.filter(function (s) { return s.isPii; }).length;
      const redactedPii = state.avg.spans.filter(function (s) { return s.isPii && s.redacted; }).length;
      const allPiiRedacted = totalPii > 0 && redactedPii === totalPii;
      const spansHtml = state.avg.spans.map(function (sp) {
        return (
          '<button type="button" class="sec-span-btn sec-doc-span' + (sp.redacted ? ' is-redacted' : '') + '" data-sact="toggle-redact" data-spid="' + escapeHtml(sp.id) + '" aria-pressed="' + sp.redacted + '" title="' + (sp.redacted ? 'Redactie ongedaan maken' : 'Markeren voor redactie') + '">' +
            (sp.redacted ? '████████ [AVG GEANONIMISEERD]' : escapeHtml(sp.text)) +
          '</button>'
        );
      }).join(' ');

      return (
        '<div class="sec-word">' +
          '<div class="sec-word-ribbon" role="toolbar" aria-label="Word Controleren">' +
            '<span class="sec-word-ribbon__tabs" aria-hidden="true"><span>Bestand</span><span>Start</span><span>Invoegen</span><span class="is-active">Controleren</span></span>' +
            '<div class="sec-word-ribbon__cmds">' +
              '<button type="button" class="collab-btn sec-word-cmd" data-sact="avg-verify">' + secIco('search', 15) + '<span>Redactie controleren</span></button>' +
              '<button type="button" class="collab-btn sec-word-cmd" data-sact="avg-report" aria-pressed="' + state.avg.datalekGemeld + '">' + secIco('warn', 15) + '<span>Datalek-procedure melden bij Functionaris Gegevensbescherming (FG)</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="sec-label-bar" style="--sens:' + label.color + ';">' +
            '<span class="sec-label-bar__ico" aria-hidden="true">' + secIco('shield', 16) + '</span>' +
            '<label class="sec-label-bar__lbl">Vertrouwelijkheid' +
              '<select class="collab-select sec-label-select" data-sinput="sens-label" aria-label="Vertrouwelijkheidslabel">' +
                SENS_LABELS.map(function (l) { return '<option value="' + escapeHtml(l.id) + '"' + (l.id === ui.sensLabel ? ' selected' : '') + '>' + escapeHtml(l.id) + '</option>'; }).join('') +
              '</select>' +
            '</label>' +
            (needsHigher ? '<span class="sec-label-bar__tip">Beleidstip: dit document lijkt gevoelige gegevens te bevatten. Uw organisatie raadt het label <strong>Vertrouwelijk</strong> aan.</span>' : '') +
          '</div>' +
          '<div class="sec-word-body">' +
            '<div class="sec-word-canvas">' +
              '<div class="sec-doc-box sec-a4">' +
                (ui.sensLabel === 'Vertrouwelijk' || ui.sensLabel === 'Zeer vertrouwelijk' ? '<div class="sec-a4__mark" aria-hidden="true">' + escapeHtml(ui.sensLabel.toUpperCase()) + '</div>' : '') +
                '<div class="sec-memo-head"><span>VERTROUWELIJK · BPV-DOSSIER · AVG-CONTROLE</span><span>Status: ' + (state.avg.verified ? 'GEANONIMISEERD ✓' : 'TE CONTROLEREN') + '</span></div>' +
                '<div class="sec-a4__guide" role="status">' +
                  '<span>Klik op een persoonsgegeven in het document om het zwart te lakken (AVG-redactie).</span>' +
                  '<span class="collab-badge' + (allPiiRedacted ? ' collab-badge--ok' : '') + '" data-avg-count="true">Zwartgelakt: ' + redactedPii + ' / ' + totalPii + '</span>' +
                '</div>' +
                '<div class="sec-a4__text">' + spansHtml + '</div>' +
              '</div>' +
            '</div>' +
            '<aside class="sec-purview" aria-label="Gevoelige gegevens">' +
              '<div class="sec-purview__head">' + secIco('shield', 16) + '<strong>Gevoelige gegevens</strong></div>' +
              '<span class="sec-purview__sub">Microsoft Purview heeft dit document gescand.</span>' +
              (detected.length
                ? '<ul class="sec-purview__list">' +
                    detected.map(function (d) {
                      return '<li class="' + (d.allRedacted ? 'is-done' : '') + '"><span class="sec-purview__type">' + escapeHtml(d.type.label) + (d.type.special ? ' <span class="collab-badge collab-badge--danger">Art. 9 AVG</span>' : '') + '</span><span class="sec-purview__state">' + (d.allRedacted ? '✓ Geredigeerd' : d.hits.length + '× gevonden') + '</span></li>';
                    }).join('') +
                  '</ul>'
                : '<span class="sec-purview__sub">Geen standaard gevoelige informatietypen gevonden.</span>') +
              '<span class="sec-purview__note">Namen worden niet altijd automatisch herkend — controleer de tekst zelf ook.</span>' +
            '</aside>' +
          '</div>' +
        '</div>'
      );
    }

    // Builds the message body with clickable highlight hotspots for flags that point at message parts.
    function buildMessageHtml(message, hotByClass) {
      const msg = String(message || '');
      const ranges = [];
      const addAll = function (re, cls, isLink) {
        if (!hotByClass[cls]) return;
        let mm;
        const rx = new RegExp(re.source, re.flags.indexOf('g') === -1 ? re.flags + 'g' : re.flags);
        while ((mm = rx.exec(msg)) !== null) {
          if (isLink && mm.index > 0 && msg.charAt(mm.index - 1) === '@') continue;
          let txt = mm[0];
          if (isLink) txt = txt.replace(/[.,;:!?)]+$/, '');
          if (!txt) { rx.lastIndex += 1; continue; }
          ranges.push({ start: mm.index, end: mm.index + txt.length, cls: cls, link: Boolean(isLink) });
        }
      };
      addAll(/https?:\/\/[^\s]+|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.(invalid|nl|com|net|org|tk|xyz|ru|top|co|info|biz|click)(\/[^\s]*)?/i, 'link', true);
      addAll(/spoed!?|(?:binnen|over) \d+\s*(minuten|min|uur)|vandaag(?:\s+(?:vóór|voor)\s+\d{1,2}:\d{2}(?:\s*uur)?|\s+binnen\s+\d+\s*(?:minuten|min|uur)|\s+nog|\s+vernietigd)?|\bdirect\b|onmiddellijk|anders [^.!?]*/i, 'urgency', false);
      addAll(/wachtwoord|log in|inloggen|maak [^.!?]*over|betaal[^.!?]*|IBAN [A-Z0-9]+/i, 'request', false);
      addAll(/€\s?[\d.,]+/, 'currency', false);
      ranges.sort(function (a, b) {
        if (a.link !== b.link) return a.link ? -1 : 1;
        return a.start - b.start || b.end - a.end;
      });
      const kept = [];
      ranges.forEach(function (r) {
        const overlaps = kept.some(function (k) {
          return r.start < k.end && r.end > k.start;
        });
        if (!overlaps) kept.push(r);
      });
      kept.sort(function (a, b) { return a.start - b.start; });
      let out = '';
      let pos = 0;
      kept.forEach(function (r) {
        out += escapeHtml(msg.slice(pos, r.start));
        const fl = hotByClass[r.cls];
        const text = msg.slice(r.start, r.end);
        out += '<span class="sec-hot' + (r.link ? ' sec-hot--link' : '') + (fl.marked ? ' is-marked' : '') + '" role="button" tabindex="0" data-shot="' + escapeHtml(fl.id) + '" aria-pressed="' + fl.marked + '" title="' + (r.link ? 'Werkelijke koppeling: ' + escapeHtml(text) + ' — klik om als verdacht te markeren' : 'Klik om als verdacht te markeren') + '">' +
          (fl.marked ? '<span class="sec-hot__flag" aria-hidden="true">' + secIco('flag', 13) + '</span>' : '') + escapeHtml(text) +
          (r.link ? '<span class="sec-hot__tip" aria-hidden="true">' + escapeHtml(text) + '</span>' : '') +
        '</span>';
        pos = r.end;
      });
      out += escapeHtml(msg.slice(pos));
      return out;
    }

    function senderHotspot(inner, fl) {
      if (!fl) return '<span class="sec-ol-from__who">' + inner + '</span>';
      return '<span class="sec-hot sec-hot--sender' + (fl.marked ? ' is-marked' : '') + '" role="button" tabindex="0" data-shot="' + escapeHtml(fl.id) + '" aria-pressed="' + fl.marked + '" title="Klik om de afzender als verdacht te markeren">' + (fl.marked ? '<span class="sec-hot__flag" aria-hidden="true">' + secIco('flag', 13) + '</span>' : '') + inner + '</span>';
    }

    function renderQrGraphic(fl) {
      let cells = '';
      // Deterministic pseudo-QR pattern (finder squares in three corners).
      for (let r = 0; r < 11; r += 1) {
        for (let c = 0; c < 11; c += 1) {
          const finder = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
          const on = finder ? !(r === 1 && (c === 1 || c === 9)) && !(r === 9 && c === 1) : ((r * 7 + c * 3 + r * c) % 3 === 0);
          cells += '<span class="' + (on ? 'is-on' : '') + '"></span>';
        }
      }
      const grid = '<span class="sec-qr" aria-hidden="true">' + cells + '</span>';
      if (!fl) return grid;
      return '<span class="sec-hot sec-hot--qr' + (fl.marked ? ' is-marked' : '') + '" role="button" tabindex="0" data-shot="' + escapeHtml(fl.id) + '" aria-pressed="' + fl.marked + '" title="Klik om de QR-code als verdacht te markeren">' + grid + '</span>';
    }

    function renderPhishing() {
      const p = state.phishing;
      const hotByClass = {};
      p.flags.forEach(function (fl) {
        if (!fl.isRedFlag) return;
        const cls = classifyFlag(fl.label);
        if (cls && !hotByClass[cls]) hotByClass[cls] = fl;
      });
      const ch = String(p.channel || '').toLowerCase();
      const kind = /qr|quishing/.test(ch) ? 'qr' : /e-mail|outlook|mail/.test(ch) ? 'mail' : /sms|smishing|whatsapp/.test(ch) ? 'sms' : 'mail';
      const sp = senderParts(p.sender);
      const bodyHtml = buildMessageHtml(p.message, hotByClass);

      let viewer = '';
      if (kind === 'sms') {
        viewer = phoneShell('<span class="sec-sms-back" aria-hidden="true">‹</span>' + senderHotspot('<span class="sec-sms-av" aria-hidden="true">' + secIco('user', 14) + '</span><span>' + escapeHtml(p.sender) + '</span>', hotByClass.sender),
          '<div class="sec-sms">' +
            '<span class="sec-sms-day">Sms/mms · vandaag ' + clockNow() + '</span>' +
            '<div class="sec-sms-bubble">' + bodyHtml + '</div>' +
            '<span class="sec-sms-warn">Deze afzender staat niet in je contacten.</span>' +
          '</div>', 'sec-phone--sms');
      } else if (kind === 'qr') {
        viewer = phoneShell(secIco('camera', 14) + '<span>Camera</span>',
          '<div class="sec-qrscan">' +
            '<div class="sec-qrscan__view">' +
              '<span class="sec-qrscan__frame">' + renderQrGraphic(hotByClass.qrcode) + '</span>' +
              senderHotspot('<span class="sec-qrscan__sticker sec-inline-lbl">' + secIco('tag', 13) + '<span>' + escapeHtml(p.sender) + '</span></span>', hotByClass.sender) +
            '</div>' +
            '<div class="sec-qrscan__pill">' + bodyHtml + '</div>' +
          '</div>', 'sec-phone--qr');
      } else {
        const hdrs = buildPhishingHeaders(p.sender);
        const reportMenu =
          '<div class="collab-menu__section">Rapporteren</div>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-sact="ph-safe" data-val="report_ict"><span class="sec-inline-lbl">' + secIco('phish', 14) + '<span>Phishing melden</span></span>' + (p.actionTaken === 'report_ict' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="collab-menu__item" role="menuitem" data-sact="ph-junk"><span class="sec-inline-lbl">' + secIco('block', 14) + '<span>Ongewenste e-mail melden</span></span></button>';
        const headersDrawer = ui.showHeaders
          ? '<div class="sec-ol-headers" role="region" aria-label="Technische berichtkoptekst">' +
              '<div class="sec-ol-headers__row"><span>From:</span><code>' + escapeHtml(hdrs.from) + '</code></div>' +
              '<div class="sec-ol-headers__row"><span>Return-Path:</span><code>' + escapeHtml(hdrs.returnPath) + '</code></div>' +
              '<div class="sec-ol-headers__row"><span>Reply-To:</span><code>' + escapeHtml(hdrs.replyTo) + '</code></div>' +
              '<div class="sec-ol-headers__row"><span>SPF:</span><code class="is-fail">' + escapeHtml(hdrs.spf) + '</code></div>' +
              '<div class="sec-ol-headers__row"><span>DKIM:</span><code class="is-fail">' + escapeHtml(hdrs.dkim) + '</code></div>' +
              '<div class="sec-ol-headers__row"><span>DMARC:</span><code class="is-fail">' + escapeHtml(hdrs.dmarc) + '</code></div>' +
            '</div>'
          : '';
        const urlInfo = extractPhishingUrlPreview(p.message);
        const urlPreviewBar = urlInfo
          ? '<div class="sec-ol-urlbar' + (urlInfo.isInsecureHttp ? ' sec-ol-urlbar--http' : '') + '" role="note" aria-label="Linkvoorbeeld onderaan venster">' +
              secIco('warn', 13) +
              '<span>Linkvoorbeeld: <code>' + escapeHtml(urlInfo.url) + '</code>' +
                (urlInfo.isInsecureHttp ? ' · <strong class="sec-ol-urlbar__http">Onbeveiligd (http://)</strong>' : '') +
                ' · <strong>' + (urlInfo.isExternal ? 'Extern domein (geen rocva.nl)' : 'Intern domein (rocva.nl)') + '</strong>' +
              '</span>' +
            '</div>'
          : '';
        viewer =
          '<div class="sec-ol">' +
            '<div class="sec-ol-cmd" role="toolbar" aria-label="Outlook opdrachten">' +
              '<button type="button" class="sec-ol-cmd__btn" data-sact="ph-reply">' + secIco('reply', 14) + '<span>Beantwoorden</span></button>' +
              '<button type="button" class="sec-ol-cmd__btn" data-sact="ph-delete">' + secIco('trash', 14) + '<span>Verwijderen</span></button>' +
              '<button type="button" class="sec-ol-cmd__btn' + (ui.showHeaders ? ' is-active' : '') + '" data-sact="ph-headers" aria-expanded="' + ui.showHeaders + '">' + secIco('headers', 14) + '<span>Berichtkoptekst (Headers)</span></button>' +
              '<div class="collab-drop">' +
                '<button type="button" class="collab-drop-btn sec-ol-report" data-sdrop="report" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'report') + '"><span class="sec-inline-lbl">' + secIco('shield', 14) + '<span>Rapporteren ▾</span></span></button>' +
                (ui.openMenu === 'report' ? '<div class="collab-menu" role="menu" aria-label="Rapporteren menu">' + reportMenu + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<div class="sec-ol-read">' +
              '<div class="sec-ol-subject"><span class="sec-ol-ext-tag">[EXTERN]</span> ' + escapeHtml((/^[^.!?]*[.!?]?/.exec(p.message) || [''])[0].slice(0, 70)) + '</div>' +
              '<div class="sec-ol-ext" role="note">' +
                '<span class="sec-inline-lbl">' + secIco('warn', 15) + '<span>Sommige personen die dit bericht hebben ontvangen, ontvangen niet vaak e-mail van ' + escapeHtml(sp.address || p.sender) + '.</span></span>' +
                '<button type="button" class="sec-ol-ext__btn" data-sact="ph-why" aria-expanded="' + Boolean(ui.showWhyExternal) + '">Waarom dit belangrijk is</button>' +
              '</div>' +
              (ui.showWhyExternal
                ? '<div class="sec-ol-why" role="status"><strong>Waarom waarschuwt Microsoft Outlook hiervoor?</strong> Aanvallers gebruiken vaak een onbekend extern e-maildomein dat lijkt op een echte afzender (spoofing / CEO-fraude). Controleer altijd het volledige adres, open <em>Berichtkoptekst (Headers)</em> en verifieer spoedverzoeken telefonisch via een bekend officieel nummer.</div>'
                : '') +
              '<div class="sec-ol-from">' +
                '<span class="sec-ol-av" aria-hidden="true">' + escapeHtml(initialsOf(sp.name)) + '</span>' +
                '<div class="sec-ol-from__meta">' +
                  senderHotspot('<strong>' + escapeHtml(sp.name) + '</strong>' + (sp.address ? ' <span class="sec-ol-addr">&lt;' + escapeHtml(sp.address) + '&gt;</span>' : ''), hotByClass.sender) +
                  '<span class="sec-ol-to">Aan: Jij</span>' +
                '</div>' +
                '<span class="sec-ol-time">' + escapeHtml(nowStamp()) + '</span>' +
              '</div>' +
              headersDrawer +
              '<div class="sec-ol-body">' + bodyHtml + '</div>' +
              urlPreviewBar +
            '</div>' +
          '</div>';
      }

      const totalRedFlags = p.flags.filter(function (fl) { return fl.isRedFlag; }).length;
      const markedRedFlags = p.flags.filter(function (fl) { return fl.isRedFlag && fl.marked; }).length;
      const allRedFlagsFound = totalRedFlags > 0 && markedRedFlags === totalRedFlags;

      const qrUrlInfo = extractPhishingUrlPreview(p.message);
      const combinedPhishText = (String(p.channel || '') + ' ' + String(p.message || '') + ' ' + p.flags.map(function (fl) { return fl.label; }).join(' ')).toLowerCase();
      const showQrToggle = Boolean(qrUrlInfo) || /\bqr\b|quishing|\bsms\b|smishing|link|url|http|koppeling|scan/i.test(combinedPhishText);
      const rawDestUrl = qrUrlInfo ? qrUrlInfo.url : 'inlog-controle.invalid/verificatie';
      const rawDestHost = qrUrlInfo ? qrUrlInfo.host : 'inlog-controle.invalid';
      const isExtHost = qrUrlInfo ? qrUrlInfo.isExternal : true;
      const isHttpHost = Boolean(qrUrlInfo && qrUrlInfo.isInsecureHttp);
      const phoneQrToggleHtml = showQrToggle
        ? '<div class="sec-ph-qrbar">' +
            '<button type="button" class="collab-btn sec-ph-qrpill" data-sact="toggle-phone-qr" aria-expanded="' + Boolean(ui.showPhoneQr) + '" aria-pressed="' + Boolean(ui.showPhoneQr) + '">' +
              '<span>📱 Telefoon / QR-scanner voorbeeld</span>' +
            '</button>' +
            (ui.showPhoneQr
              ? '<div class="sec-ph-qrpreview" role="region" aria-label="Smartphone QR- en domeinvoorbeeld">' +
                  '<div class="sec-ph-qrpreview__top"><span>09:41 · 5G</span><span>' + secIco('camera', 14) + ' Smartphone Camera- &amp; Linkpreview</span></div>' +
                  '<div class="sec-ph-qrpreview__body">' +
                    renderQrGraphic(null) +
                    '<div class="sec-ph-qrpreview__info">' +
                      '<span class="sec-ph-qrpreview__lbl">Ruw bestemmingsdomein vóór openen:</span>' +
                      '<code class="sec-ph-qrpreview__host">' + escapeHtml(rawDestHost) + '</code>' +
                      '<span class="sec-ph-qrpreview__url">Volledige URL: <code>' + escapeHtml(rawDestUrl) + '</code></span>' +
                      '<span class="collab-badge ' + (isExtHost || isHttpHost ? 'collab-badge--danger' : 'collab-badge--ok') + '">' +
                        (isExtHost ? '⚠ Extern / onbekend domein (geen rocva.nl)' : '✓ Intern domein (rocva.nl)') +
                        (isHttpHost ? ' · Onbeveiligd HTTP' : '') +
                      '</span>' +
                      '<span class="sec-ph-qrpreview__tip">Een moderne smartphonecamera toont altijd eerst het echte domein voordat de browser opent — tik nooit door bij een afwijkend domein.</span>' +
                    '</div>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>'
        : '';

      const flagsHtml = p.flags.map(function (fl) {
        return (
          '<button type="button" class="sec-span-btn sec-flag-btn' + (fl.marked ? ' is-flagged' : '') + '" data-sact="toggle-flag" data-flid="' + escapeHtml(fl.id) + '" aria-pressed="' + fl.marked + '">' +
            '<span class="sec-inline-lbl">' + (fl.marked ? secIco('flag', 14) : '<span class="sec-flag-dot" aria-hidden="true"></span>') + '<span>' + escapeHtml(fl.label) + '</span></span>' +
          '</button>'
        );
      }).join('');

      return (
        '<div class="collab-body sec-ph sec-ph--' + kind + '">' +
          '<div class="sec-ph__viewer">' +
            '<div class="sec-ph__hint">' + escapeHtml(p.channel) + ' — klik in het bericht op verdachte onderdelen (afzender, koppeling, tijdsdruk) om ze te markeren.</div>' +
            phoneQrToggleHtml +
            viewer +
          '</div>' +
          '<aside class="collab-card sec-ph__panel" aria-label="Rode vlaggen en vervolgactie">' +
            '<div class="sec-ph__panel-head">' +
              '<strong>Markeer alle echte rode vlaggen:</strong>' +
              '<span class="collab-badge' + (allRedFlagsFound ? ' collab-badge--ok' : '') + '" data-ph-count="true">Gevonden: ' + markedRedFlags + ' / ' + totalRedFlags + '</span>' +
            '</div>' +
            '<div class="sec-ph__flags">' + flagsHtml + '</div>' +
            '<strong>Kies de veilige vervolgactie:</strong>' +
            '<div class="sec-ph__actions">' +
              '<button type="button" class="collab-btn collab-btn--danger" data-sact="ph-unsafe">Direct klikken / bedrag overmaken</button>' +
              '<button type="button" class="collab-btn collab-btn--success" data-sact="ph-safe" data-val="verify_phone" aria-pressed="' + (p.actionTaken === 'verify_phone') + '">Terugbellen via bekend officieel nummer</button>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-sact="ph-safe" data-val="report_ict" aria-pressed="' + (p.actionTaken === 'report_ict') + '">Blokkeren &amp; melden bij ICT-beveiliging</button>' +
            '</div>' +
          '</aside>' +
        '</div>'
      );
    }

    function renderCopilot() {
      const c = state.copilot;
      const reqs = getCopilotPromptRequirements();
      const preview = buildCopilotPromptPreview();
      const pq = evaluatePromptQuality(c);
      const srcName = c.source.trim() || 'Handboek Westpoort.docx';
      const isWorkScope = ui.cpScope !== 'web';
      const showWebInternalWarn = !isWorkScope && isInternalSourceRef(c.source);
      const totalHalls = c.aiOutputs.filter(function (o) { return o.isHallucination; }).length;
      const flaggedHalls = c.aiOutputs.filter(function (o) { return o.isHallucination && o.flagged; }).length;
      const allHallsFound = totalHalls > 0 && flaggedHalls === totalHalls;

      const claims = c.aiOutputs.map(function (o, idx) {
        const isInspected = Boolean(ui.inspectedClaims && ui.inspectedClaims[o.id]) || ui.lastInspectedClaim === o.id;
        let citeHtml = ' <span class="sec-cop-unverified">[Bron controleren]</span>';
        if (o.flagged) {
          citeHtml = ' <span class="sec-cop-unverified">[Geen geverifieerde bron]</span>';
        } else if (isInspected && !o.isHallucination) {
          citeHtml = ' <sup class="sec-cop-cite">' + ((idx % 2) + 1) + '</sup>';
        }
        const showExplain = (o.flagged || ui.lastInspectedClaim === o.id || (isInspected && !o.isHallucination)) && (o.explanation || o.flagged);
        const explainText = o.explanation
          ? o.explanation
          : (o.flagged ? 'Geen betrouwbare bron gevonden voor deze bewering — controleer AI-output altijd tegen officiële werkdocumenten.' : '');
        return (
          '<div class="sec-cop-claimwrap">' +
            '<button type="button" class="sec-span-btn sec-cop-claim' + (o.flagged ? ' is-flagged' : '') + '" data-sact="toggle-hall" data-aoid="' + escapeHtml(o.id) + '" aria-pressed="' + o.flagged + '" title="' + (o.flagged ? 'Markering als onjuist opheffen' : 'Markeren als onjuist / hallucinatie') + '">' +
              '<span class="sec-cop-claim__text">' + (o.flagged ? '<strong>Fout/Hallucinatie gemarkeerd:</strong> ' : '') + escapeHtml(o.text) + citeHtml + '</span>' +
              '<span class="sec-cop-claim__flag" aria-hidden="true">' + secIco('flag', 14) + '</span>' +
            '</button>' +
            (showExplain && explainText
              ? '<div class="sec-cop-claim__explain" data-cp-explain="' + escapeHtml(o.id) + '" role="note"><strong>Factcheck:</strong> ' + escapeHtml(explainText) + '</div>'
              : '') +
          '</div>'
        );
      }).join('');

      const userPrompt = c.promptExecuted
        ? (c.goal + (c.context ? ' — ' + c.context : '') + (c.expectation ? ' (' + c.expectation + ')' : ''))
        : 'Geef me een paar feiten over veilig werken met Microsoft 365 en AI.';

      const promptReflectParts = [];
      if (c.goal.trim()) promptReflectParts.push('Doel: “' + c.goal.trim() + '”');
      if (c.context.trim()) promptReflectParts.push('Context: ' + c.context.trim());
      if (c.source.trim()) promptReflectParts.push('Bron: ' + c.source.trim());
      if (c.expectation.trim()) promptReflectParts.push('Verwachting: ' + c.expectation.trim());

      const sourcesHtml = isWorkScope
        ? '<div class="sec-cop-sources" data-cp-sources="work"><span>Bronnen (Werk · SharePoint)</span><span class="sec-cop-src"><sup>1</sup> ' + escapeHtml(srcName) + '</span><span class="sec-cop-src"><sup>2</sup> SharePoint Intranet ROCvA (Microsoft 365-documentatie)</span></div>'
        : '<div class="sec-cop-sources" data-cp-sources="web"><span>Bronnen (Publiek Web)</span><span class="sec-cop-src"><sup>1</sup> support.microsoft.com</span><span class="sec-cop-src"><sup>2</sup> autoriteitpersoonsgegevens.nl</span><span class="sec-cop-src sec-cop-src--note">Web-modus heeft geen toegang tot interne SharePoint-documenten</span></div>';

      const scenarioSummary = String((mission && (mission.scenario || mission.briefing || mission.title)) || 'Controleer het Copilot-concept tegen het officiële werkplekbeleid van ROC van Amsterdam (AVG-dataminimalisatie, 2FA, versiebeheer in OneDrive/SharePoint en Auteurswet/Creative Commons).');
      const sourceClaimsAuditHtml = c.aiOutputs.map(function (o, idx) {
        const isChecked = Boolean((ui.inspectedClaims && ui.inspectedClaims[o.id]) || ui.lastInspectedClaim === o.id || o.flagged);
        return (
          '<li class="sec-cop-sourcecard__item">' +
            '<strong>Uitspraak ' + (idx + 1) + ':</strong> ' +
            (isChecked && o.explanation
              ? escapeHtml(o.explanation)
              : 'Nog niet geverifieerd — vergelijk deze uitspraak in het antwoord zelf met ' + escapeHtml(srcName) + '.') +
          '</li>'
        );
      }).join('');

      const copilotContextBarHtml =
        '<div class="sec-cop-contextbar">' +
          '<button type="button" class="collab-btn sec-cop-source-btn" data-sact="toggle-copilot-source" aria-expanded="' + Boolean(ui.showCopilotSource) + '" aria-pressed="' + Boolean(ui.showCopilotSource) + '">' +
            '<span>📄 Brondocument &amp; Werkplekcontext</span>' +
            '<span aria-hidden="true">' + (ui.showCopilotSource ? '▴' : '▾') + '</span>' +
          '</button>' +
          '<span class="sec-cop-tonepill">Stijl: Zakelijk concept · Controleer feiten altijd handmatig</span>' +
        '</div>' +
        (ui.showCopilotSource
          ? '<div class="sec-cop-sourcecard" role="region" aria-label="Brondocument en werkplekcontext">' +
              '<div class="sec-cop-sourcecard__head">' +
                '<strong>Referentiedocument: ' + escapeHtml(srcName) + ' (ROCvA / Stagewerkplek)</strong>' +
              '</div>' +
              '<p class="sec-cop-sourcecard__ctx">' + escapeHtml(scenarioSummary) + '</p>' +
              '<div class="sec-cop-sourcecard__rules">' +
                '<span>• <strong>AVG &amp; AI:</strong> Deel nooit echte persoonsgegevens (BSN, IBAN, 06, klantnamen) in prompts; gebruik placeholders zoals [Klantnaam].</span>' +
                '<span>• <strong>M365 &amp; Beveiliging:</strong> Bewaar werkbestanden in OneDrive/SharePoint (versiegeschiedenis + 2FA ≥12 tekens); phishing kan op elk moment en in foutloos Nederlands binnenkomen.</span>' +
                '<span>• <strong>Auteursrecht &amp; Licenties:</strong> Op internetbeelden rust standaard auteursrecht; CC-BY vereist bron- en naamsvermelding, CC0 is publiek domein.</span>' +
              '</div>' +
              '<ul class="sec-cop-sourcecard__list">' + sourceClaimsAuditHtml + '</ul>' +
            '</div>'
          : '');

      const qBarColor = pq.score >= 75 ? '#16a34a' : pq.score >= 50 ? '#d97706' : '#6366f1';

      return (
        '<div class="collab-body sec-cop">' +
          '<div class="sec-cop-scopebar">' +
            '<div class="sec-cop-toggle" role="group" aria-label="Copilot-modus Werk of Web">' +
              '<button type="button" class="sec-cop-toggle__btn' + (isWorkScope ? ' is-active' : '') + '" data-sact="cp-scope" data-val="work" aria-pressed="' + isWorkScope + '">Werk</button>' +
              '<button type="button" class="sec-cop-toggle__btn' + (!isWorkScope ? ' is-active' : '') + '" data-sact="cp-scope" data-val="web" aria-pressed="' + (!isWorkScope) + '">Web</button>' +
            '</div>' +
            '<span class="sec-cop-edp' + (isWorkScope ? ' is-protected' : ' is-public') + '">' + secIco(isWorkScope ? 'shield' : 'warn', 14) + '<span>' + (isWorkScope ? 'Beschermd · ROCvA-bedrijfsgegevens blijven intern' : 'Publiek web · Geen interne documenten of persoonsgegevens delen') + '</span></span>' +
          '</div>' +
          copilotContextBarHtml +
          '<div class="sec-cop-chat">' +
            (!c.promptExecuted
              ? '<div class="sec-cop-hello"><span class="sec-cop-glyph sec-cop-glyph--svg" aria-hidden="true">' + copilotMarkSvg(32) + '</span><strong>Hallo, waarmee kan ik je vandaag helpen?</strong>' +
                  '<div class="sec-cop-sugs">' +
                    COPILOT_SUGGESTIONS.map(function (s) { return '<button type="button" class="sec-cop-sug" data-sact="cp-suggest" data-val="' + escapeHtml(s) + '">' + escapeHtml(s) + '</button>'; }).join('') +
                  '</div>' +
                '</div>'
              : '') +
            '<div class="sec-cop-user"><span class="sec-cop-user__bubble">' + escapeHtml(userPrompt) + '</span><span class="sec-cop-user__av" aria-hidden="true">ST</span></div>' +
            (c.promptExecuted
              ? '<div class="copilot-response-banner" role="status"><strong class="sec-inline-lbl">' + copilotMarkSvg(16) + '<span>Microsoft 365 Copilot (' + (isWorkScope ? 'Werk' : 'Web') + ')</span></strong> heeft een concept opgesteld op basis van jouw prompt (' + escapeHtml(promptReflectParts.join(' · ')) + ') — controleer elke bewering hieronder kritisch op feiten en hallucinaties.</div>'
              : '') +
            '<div class="sec-cop-resp">' +
              '<div class="sec-cop-resp__head">' +
                '<span class="sec-cop-glyph sec-cop-glyph--sm sec-cop-glyph--svg" aria-hidden="true">' + copilotMarkSvg(20) + '</span>' +
                '<strong>Copilot</strong>' +
                '<span class="sec-cop-resp__sub">' + (c.promptExecuted ? 'Antwoord op jouw prompt' : 'Eerder antwoord in dit gesprek') + ' · klik op een bewering die niet klopt</span>' +
                '<span class="collab-badge' + (allHallsFound ? ' collab-badge--ok' : '') + '" data-cp-hall-count="true">Onjuistheden gevonden: ' + flaggedHalls + ' / ' + totalHalls + '</span>' +
              '</div>' +
              '<div class="sec-cop-claims">' + claims + '</div>' +
              sourcesHtml +
              '<div class="sec-cop-foot">' +
                '<span class="sec-cop-disclaimer">Gegenereerd door AI. Controleer op juistheid.</span>' +
                '<span class="sec-cop-foot__btns">' +
                  '<button type="button" class="sec-cop-icon" data-sact="cp-fb" data-val="up" aria-pressed="' + (ui.cpFeedback === 'up') + '" aria-label="Leuk" title="Leuk">' + secIco('thumbUp', 15) + '</button>' +
                  '<button type="button" class="sec-cop-icon" data-sact="cp-fb" data-val="down" aria-pressed="' + (ui.cpFeedback === 'down') + '" aria-label="Niet leuk" title="Niet leuk">' + secIco('thumbDown', 15) + '</button>' +
                  '<button type="button" class="sec-cop-icon sec-cop-icon--text" data-sact="cp-fb" data-val="copy" title="Kopiëren">' + secIco('copy', 14) + '<span>Kopiëren</span></button>' +
                '</span>' +
              '</div>' +
            '</div>' +
            '<div class="collab-card collab-card--subtle sec-cop-use">' +
              '<strong>Antwoord gebruiken in je document: labelen &amp; licentie</strong>' +
              '<div class="sec-cop-use__row">' +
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
          '</div>' +
          '<div class="sec-cop-composer">' +
            '<div class="sec-cop-quality" data-cp-quality="true">' +
              '<div class="sec-cop-quality__head"><strong>Promptkwaliteit (4-delig model)</strong><span class="sec-cop-quality__score" data-cp-qscore="true">' + pq.score + '%</span></div>' +
              '<div class="sec-cop-quality__track" aria-hidden="true"><div class="sec-cop-quality__fill" data-cp-qfill="true" style="width:' + pq.score + '%;background:' + qBarColor + ';"></div></div>' +
              '<span class="sec-cop-quality__lbl" data-cp-qlabel="true">' + escapeHtml(pq.label) + '</span>' +
            '</div>' +
            '<div class="sec-cop-field">' +
              '<label class="sec-cop-field__label" for="sec-cp-goal"><span>1. Doel <small>(vereist, ≥8 tekens)</small></span><span class="collab-badge' + (pq.goalOk ? ' collab-badge--ok' : '') + '" data-cp-status="goal">' + (pq.goalOk ? '✓ Ingevuld' : '○ Nog invullen') + '</span></label>' +
              '<input id="sec-cp-goal" type="text" class="collab-input sec-cop-composer__main" data-sinput="cp-goal" value="' + escapeHtml(c.goal) + '" placeholder="Vraag Copilot iets of typ / voor opties" aria-label="Prompt Doel">' +
            '</div>' +
            '<div class="sec-cop-composer__parts">' +
              '<div class="sec-cop-field">' +
                '<label class="sec-cop-field__label" for="sec-cp-context"><span>2. Context' + (reqs.requireContext ? ' <small>(vereist)</small>' : '') + '</span><span class="collab-badge' + (pq.ctxOk ? ' collab-badge--ok' : '') + '" data-cp-status="context">' + (pq.ctxOk ? '✓' : '○') + '</span></label>' +
                '<input id="sec-cp-context" type="text" class="collab-input" data-sinput="cp-context" value="' + escapeHtml(c.context) + '" placeholder="Context (bijv. Voor nieuwe MBO-stagiairs)" aria-label="Prompt Context">' +
              '</div>' +
              '<div class="sec-cop-field">' +
                '<label class="sec-cop-field__label" for="sec-cp-source"><span>3. Bron' + (reqs.requireSource ? ' <small>(vereist)</small>' : '') + '</span><span class="collab-badge' + (pq.srcOk ? ' collab-badge--ok' : '') + '" data-cp-status="source">' + (pq.srcOk ? '✓' : '○') + '</span></label>' +
                '<input id="sec-cp-source" type="text" class="collab-input" data-sinput="cp-source" value="' + escapeHtml(c.source) + '" placeholder="/ Bron (bijv. Handboek Westpoort.docx)" aria-label="Prompt Bron">' +
              '</div>' +
              '<div class="sec-cop-field">' +
                '<label class="sec-cop-field__label" for="sec-cp-expect"><span>4. Verwachting' + (reqs.requireExpectation ? ' <small>(vereist)</small>' : '') + '</span><span class="collab-badge' + (pq.expOk ? ' collab-badge--ok' : '') + '" data-cp-status="expect">' + (pq.expOk ? '✓' : '○') + '</span></label>' +
                '<input id="sec-cp-expect" type="text" class="collab-input" data-sinput="cp-expect" value="' + escapeHtml(c.expectation) + '" placeholder="Verwachting (bijv. 5 bullets op B1-niveau)" aria-label="Prompt Verwachting">' +
              '</div>' +
            '</div>' +
            '<div class="sec-cop-webwarn" data-cp-webwarn="true" role="alert"' + (showWebInternalWarn ? '' : ' hidden') + '>' +
              secIco('warn', 14) + '<span>Let op: je staat in <strong>Web-modus</strong> maar verwijst naar een intern bestand of SharePoint-bron. Schakel naar <strong>Werk</strong> voor toegang tot interne documenten met Enterprise Data Protection.</span>' +
            '</div>' +
            '<div class="copilot-prompt-preview' + (preview.hasRisk ? ' copilot-prompt-preview--warn' : '') + '" data-cp-preview="true">' +
              '<strong>' + (preview.hasRisk ? 'AVG-let op (' + escapeHtml(preview.piiLabel) + '):' : 'Live Copilot-prompt:') + '</strong> ' + escapeHtml(preview.text) +
            '</div>' +
            '<div class="sec-cop-composer__bar">' +
              '<button type="button" class="collab-btn sec-cop-scrub" data-sact="cp-scrub" aria-pressed="' + c.piiScrubbed + '">' + secIco('shield', 15) + '<span>AVG-check: geen persoonsgegevens in prompt' + (reqs.requirePiiScrub ? ' (vereist)' : '') + '</span></button>' +
              '<button type="button" class="collab-btn sec-cop-send" data-sact="cp-run"><span>Prompt uitvoeren in Copilot</span>' + secIco('send', 14) + '</button>' +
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
        { id: 'mfa', label: 'Wachtwoord & MFA', ico: secIco('key', 15) },
        { id: 'avg', label: 'AVG & Redactie', ico: secIco('shield', 15) },
        { id: 'phishing', label: 'Phishing & Fraude', ico: secIco('phish', 15) },
        { id: 'copilot', label: 'Copilot AI & Licenties', ico: copilotMarkSvg(16) },
      ];
      const tabsHtml = modes.map(function (m) {
        return '<button type="button" class="collab-tab sec-tab" role="tab" aria-selected="' + (state.activeMode === m.id) + '" data-smode="' + m.id + '"><span class="sec-tab__ico" aria-hidden="true">' + m.ico + '</span><span>' + escapeHtml(m.label) + '</span></button>';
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

      const statusHelpByMode = {
        mfa: 'Tip: maak een wachtwoordzin van ≥12 tekens, schakel 2FA in en weiger onbekende pushmeldingen.',
        avg: 'Tip: klik alle persoonsgegevens zwart in het A4-document en klik op Redactie controleren.',
        phishing: 'Tip: markeer de rode vlaggen in het bericht, bekijk de Headers en kies een veilige vervolgactie.',
        copilot: 'Tip: vul alle vereiste promptvelden in, bevestig de AVG-check en controleer de AI-output op fouten.',
      };

      const meta = MODE_META[state.activeMode] || MODE_META.mfa;
      containerEl.innerHTML =
        '<div class="collab-app sec-app sec-app--' + escapeHtml(state.activeMode) + '" data-sec-root="true" tabindex="-1" style="--collab-accent: ' + meta.accent + ';">' +
          '<div class="collab-tabs sec-tabs" role="tablist" aria-label="Veiligheid en AI werkbanken">' + tabsHtml + '</div>' +
          renderAppBar() +
          guideHtml +
          bodyHtml +
          '<div class="collab-status sec-status">' +
            '<span>' + escapeHtml(DISPLAY_NAME) + ' · MBO Raad 3.1 (AVG, Veiligheid &amp; Verantwoorde AI)</span>' +
            '<span>' + escapeHtml(statusHelpByMode[state.activeMode] || statusHelpByMode.mfa) + '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function toggleFlag(flid) {
      const fl = state.phishing.flags.find(function (x) { return x.id === flid; });
      if (!fl) return;
      if (!fl.isRedFlag && !fl.marked) {
        recordErr('Let op: "' + fl.label + '" is op zichzelf geen phishingkenmerk. Zoek de echte signalen (domein, urgentie, link).');
        return;
      }
      fl.marked = !fl.marked;
      sync('Phishingkenmerk bijgewerkt.');
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-sec-root="true"]');
      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.collab-menu');
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.clampPopup === 'function') {
            global.O365.SimUI.clampPopup(menuEl, rootApp);
          } else {
            const appRect = rootApp.getBoundingClientRect();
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
        }
        rootApp.addEventListener('click', function () {
          if (ui.openMenu) {
            ui.openMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && (ui.openMenu || ui.showHeaders || ui.showWhyExternal || ui.showPhoneQr || ui.showCopilotSource)) {
            ev.preventDefault();
            ui.openMenu = null;
            ui.showHeaders = false;
            ui.showWhyExternal = false;
            ui.showPhoneQr = false;
            ui.showCopilotSource = false;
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
          const analysis = analyzePassphrase(pw);
          const sc = analysis.score;
          const fill = containerEl.querySelector('[data-pw-fill="true"]');
          if (fill) {
            fill.style.width = sc + '%';
            fill.style.background = sc >= 80 ? '#16a34a' : sc >= 50 ? '#d97706' : '#dc2626';
          }
          const lbl = containerEl.querySelector('[data-pw-label="true"]');
          if (lbl) {
            lbl.textContent = 'Sterkte: ' + sc + '/100' + (strengthWord(sc) ? ' · ' + strengthWord(sc) : '') + ' (streef naar ≥80: minimaal 12 tekens, hoofdletter, kleine letter, cijfer en symbool).';
          }
          const reqs = containerEl.querySelector('[data-pw-reqs="true"]');
          if (reqs) {
            reqs.innerHTML = pwReqsHtml(pw);
          }
          const crackEl = containerEl.querySelector('[data-pw-crack="true"]');
          if (crackEl) {
            crackEl.textContent = analysis.crackLabel;
            crackEl.hidden = !analysis.crackLabel;
            crackEl.classList.toggle('sec-pw-crack--ok', analysis.crackTier === 'ok');
            crackEl.classList.toggle('sec-pw-crack--warn', analysis.crackTier === 'warn');
            crackEl.classList.toggle('sec-pw-crack--danger', analysis.crackTier === 'danger');
          }
          const weakEl = containerEl.querySelector('[data-pw-weak="true"]');
          if (weakEl) {
            weakEl.hidden = !analysis.weakPattern;
            weakEl.textContent = analysis.weakPattern
              ? ('Zwak patroon gedetecteerd: ' + analysis.weakPattern + '. Aanvallers raden dit binnen seconden — kies liever een unieke wachtwoordzin.')
              : '';
          }
          evaluateLive();
        });
        pwInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-sact="check-pw"]');
            if (btn) btn.click();
          }
        });
      }

      const mfaNum = containerEl.querySelector('[data-sinput="mfa-number"]');
      if (mfaNum) {
        mfaNum.addEventListener('input', function () {
          const clean = this.value.replace(/\D/g, '').slice(0, 2);
          ui.testInput = clean;
          if (this.value !== clean) this.value = clean;
        });
        mfaNum.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-sact="mfa-test-approve"]');
            if (btn) btn.click();
          }
        });
      }
      const pushNum = containerEl.querySelector('[data-sinput="push-number"]');
      if (pushNum) {
        pushNum.addEventListener('input', function () {
          const clean = this.value.replace(/\D/g, '').slice(0, 2);
          ui.pushNumber = clean;
          if (this.value !== clean) this.value = clean;
        });
      }

      const sensSel = containerEl.querySelector('[data-sinput="sens-label"]');
      if (sensSel) {
        sensSel.addEventListener('change', function () {
          ui.sensLabel = this.value;
          render();
          info('Vertrouwelijkheidslabel "' + this.value + '" toegepast op het document.');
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
              prevEl.innerHTML = '<strong>' + (p.hasRisk ? 'AVG-let op (' + escapeHtml(p.piiLabel) + '):' : 'Live Copilot-prompt:') + '</strong> ' + escapeHtml(p.text);
            }
            const statusBadge = containerEl.querySelector('[data-cp-status="' + k + '"]');
            if (statusBadge) {
              const minLen = k === 'source' ? 4 : (k === 'expect' ? 6 : 8);
              const ok = this.value.trim().length >= minLen;
              statusBadge.classList.toggle('collab-badge--ok', ok);
              statusBadge.textContent = k === 'goal' ? (ok ? '✓ Ingevuld' : '○ Nog invullen') : (ok ? '✓' : '○');
            }
            const pq = evaluatePromptQuality(state.copilot);
            const qScoreEl = containerEl.querySelector('[data-cp-qscore="true"]');
            if (qScoreEl) qScoreEl.textContent = pq.score + '%';
            const qFillEl = containerEl.querySelector('[data-cp-qfill="true"]');
            if (qFillEl) {
              qFillEl.style.width = pq.score + '%';
              qFillEl.style.background = pq.score >= 75 ? '#16a34a' : pq.score >= 50 ? '#d97706' : '#6366f1';
            }
            const qLblEl = containerEl.querySelector('[data-cp-qlabel="true"]');
            if (qLblEl) qLblEl.textContent = pq.label;
            const webWarnEl = containerEl.querySelector('[data-cp-webwarn="true"]');
            if (webWarnEl) {
              webWarnEl.hidden = !(ui.cpScope === 'web' && isInternalSourceRef(state.copilot.source));
            }
            if (state.copilot.promptExecuted) {
              evaluateLive();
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
          const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
          const licRule = rules.find(function (r) { return r && r.type === 'licenseSelected' && r.expected; });
          if (!this.value) {
            sync('Geen licentie gekozen. Selecteer een passende auteursrecht- of licentieoptie.', 'info');
          } else if (licRule && licRule.expected !== this.value) {
            const hints = {
              'cc-by': 'Deze casus vraagt om Creative Commons (CC-BY): hergebruik is toegestaan mits je duidelijk de maker en bron vermeldt.',
              'public-domain': 'Deze casus vraagt om Publiek domein (CC0): vrij bruikbaar materiaal waarop geen auteursrecht meer rust.',
              'copyrighted-ask': 'Let op het auteursrecht: beschermd werk zonder open licentie mag je niet zomaar overnemen — kies "Auteursrechtelijk beschermd — eerst toestemming vragen".',
            };
            sync(
              'Licentiekeuze opgeslagen, maar past nog niet bij deze casus. ' +
                (hints[licRule.expected] || 'Controleer in de opdracht welke licentie of toestemming bij deze bron hoort.'),
              'info'
            );
          } else {
            sync('Auteursrecht-/licentiekeuze opgeslagen.', 'success');
          }
        });
      }

      // Clickable red-flag highlights directly on the message parts (sender, link, deadline …)
      const hots = containerEl.querySelectorAll('[data-shot]');
      for (let i = 0; i < hots.length; i += 1) {
        hots[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ev.preventDefault();
          ui.openMenu = null;
          toggleFlag(this.getAttribute('data-shot'));
        });
        hots[i].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            toggleFlag(this.getAttribute('data-shot'));
          }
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
          } else if (act === 'pw-show') {
            ui.showPw = !ui.showPw;
            render();
            const inp = containerEl.querySelector('[data-sinput="passphrase"]');
            if (inp) inp.focus();
          } else if (act === 'check-pw') {
            const inp = containerEl.querySelector('[data-sinput="passphrase"]');
            state.mfa.passphrase = inp ? inp.value : state.mfa.passphrase;
            const analysis = analyzePassphrase(state.mfa.passphrase);
            if (analysis.score < 80) {
              recordErr(
                analysis.weakPattern
                  ? 'Dit wachtwoord is te zwak: het bevat een ' + analysis.weakPattern + ' en is binnen seconden te kraken! Kies een unieke wachtwoordzin van minimaal 12 tekens met hoofdletter, kleine letter, cijfer en symbool.'
                  : 'Dit wachtwoord is nog te zwak! Gebruik een wachtwoordzin van minimaal 12 tekens met hoofdletter, kleine letter, cijfer en symbool.'
              );
              render();
              return;
            }
            sync('Sterke wachtwoordzin ingesteld (' + analysis.crackLabel + ')!', 'success');
          } else if (act === 'toggle-mfa' || act === 'mfa') {
            state.mfa.authenticatorEnabled = !state.mfa.authenticatorEnabled;
            ui.testPending = state.mfa.authenticatorEnabled;
            ui.testDone = false;
            ui.testInput = '';
            ui.testNumber = '47';
            sync(state.mfa.authenticatorEnabled ? 'Tweestapsverificatie (2FA Authenticator) ingeschakeld. Test de aanmelding: voer het getal van het aanmeldscherm in op je telefoon of bevestig code 47.' : '2FA uitgeschakeld.');
          } else if (act === 'phone-auth-match') {
            state.mfa.authenticatorEnabled = true;
            ui.testInput = ui.testNumber;
            ui.testPending = false;
            ui.testDone = true;
            sync('Code ' + ui.testNumber + ' bevestigd in Microsoft Authenticator (Number Matching)! Tweestapsverificatie (2FA) is nu actief.', 'success');
          } else if (act === 'mfa-test-approve') {
            const entered = (ui.testInput || '').trim();
            if (entered !== ui.testNumber) {
              recordErr('Het nummer klopt niet. Voer precies het nummer in dat op het aanmeldscherm staat (nummervergelijking).');
              return;
            }
            ui.testPending = false;
            ui.testDone = true;
            render();
            info('Testaanmelding goedgekeurd met nummervergelijking.', 'success');
          } else if (act === 'mfa-test-deny') {
            ui.testPending = false;
            ui.testDone = false;
            render();
            info('Testaanmelding geweigerd. Je kunt Authenticator later opnieuw testen.');
          } else if (act === 'push-approve') {
            recordErr('Gevaarlijk! Keur NOOIT een onverwachte MFA-pushmelding goed (MFA-push-moeheid). Er staat geen nummer op jouw scherm omdat jij niet aan het aanmelden bent — een aanvaller heeft dan direct toegang tot je account!');
          } else if (act === 'push-deny') {
            state.mfa.pushDecision = 'denied';
            sync('Goed gehandeld! Onverwachte MFA-aanvraag direct geweigerd.', 'success');
          } else if (act === 'push-report') {
            state.mfa.reportedIt = true;
            if (state.mfa.pushPromptVisible && state.mfa.pushDecision !== 'denied') {
              sync('Incident gemeld bij ICT-beveiliging — klik nu ook op "Nee, ik ben het niet" om de openstaande aanmeldingsaanvraag direct te weigeren!', 'info');
            } else {
              sync('Incident gemeld bij ICT-beveiliging en wachtwoordrotatie gestart.', 'success');
            }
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
              if (sp.redacted) {
                const cat = classifyPiiSpan(sp.text);
                const msg = cat.special
                  ? 'Bijzonder persoonsgegeven (art. 9 AVG) — ' + cat.label + ' veilig geanonimiseerd (AVG).'
                  : cat.label + ' veilig geanonimiseerd (AVG).';
                sync(msg, 'success');
              } else {
                sync('Anonimisering ongedaan gemaakt.');
              }
            }
          } else if (act === 'avg-verify') {
            const missedCount = state.avg.spans.filter(function (s) { return s.isPii && !s.redacted; }).length;
            if (missedCount > 0) {
              state.avg.verified = false;
              recordErr(
                'Er ' + (missedCount === 1 ? 'staat nog 1 niet-geanonimiseerd persoonsgegeven' : 'staan nog ' + missedCount + ' niet-geanonimiseerde persoonsgegevens') +
                  ' in de tekst! Controleer elk fragment opnieuw voordat je het document deelt (AVG).'
              );
              return;
            }
            state.avg.verified = true;
            sync('Alle persoonsgegevens zijn volledig geanonimiseerd volgens de AVG!', 'success');
          } else if (act === 'avg-report') {
            state.avg.datalekGemeld = true;
            sync('Mogelijk datalek direct gemeld bij de Functionaris Gegevensbescherming (binnen 72 uur-protocol).', 'success');
          } else if (act === 'toggle-flag') {
            toggleFlag(this.getAttribute('data-flid'));
          } else if (act === 'toggle-phone-qr') {
            ui.showPhoneQr = !ui.showPhoneQr;
            render();
            if (ui.showPhoneQr) {
              info('Telefoon / QR-scanner voorbeeld geopend: controleer altijd het ruwe bestemmingsdomein voordat je een link of QR-code opent.', 'info');
            }
          } else if (act === 'toggle-copilot-source') {
            ui.showCopilotSource = !ui.showCopilotSource;
            render();
            if (ui.showCopilotSource) {
              info('Brondocument & werkplekcontext geopend. Vergelijk elke Copilot-bewering kritisch met het officiële beleid.', 'info');
            }
          } else if (act === 'ph-why') {
            ui.showWhyExternal = !ui.showWhyExternal;
            render();
            if (ui.showWhyExternal) {
              info('Uitleg geopend: controleer bij onbekende externe afzenders altijd het domein en de Berichtkoptekst (Headers).', 'info');
            }
          } else if (act === 'ph-unsafe') {
            recordErr('Onveilige actie! Klik nooit op verdachte links en maak nooit geld over zonder verificatie via een apart officieel telefoonnummer.');
          } else if (act === 'ph-reply') {
            recordErr('Beantwoord een verdachte phishingmail nooit! Daarmee bevestig je aan de aanvaller dat je e-mailadres actief is en lok je verdere oplichting uit.');
          } else if (act === 'ph-delete') {
            render();
            info('Tip: alleen verwijderen waarschuwt ICT-beveiliging en collega\'s niet. Gebruik liever "Rapporteren ▾ → Phishing melden" zodat ICT de afzender voor de hele organisatie blokkeert.', 'info');
          } else if (act === 'ph-headers') {
            ui.showHeaders = !ui.showHeaders;
            render();
            if (ui.showHeaders) {
              info('Berichtkoptekst geopend: let op SPF: FAIL, DKIM: FAIL, DMARC: FAIL en het afwijkende Return-Path domein!', 'info');
            }
          } else if (act === 'ph-junk') {
            render();
            info('Ongewenste e-mail (spam) is voor reclame. Bij phishing met nep-inloglinks of spoedbetalingen kies je "Phishing melden" zodat ICT-beveiliging direct actie onderneemt.', 'info');
          } else if (act === 'ph-safe') {
            state.phishing.actionTaken = val;
            const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
            const reqRule = rules.find(function (r) {
              return r && r.type === 'phishingFlagsFound' && r.requiredAction && !r.anySafeAction;
            });
            if (reqRule && reqRule.requiredAction !== val) {
              const coachMsg = reqRule.requiredAction === 'verify_phone'
                ? 'Goed dat je niet klikt of betaalt! Bij CEO-fraude / spoedoverboeking is terugbellen via een bekend officieel nummer de vereiste stap, zodat je direct controleert of het verzoek echt van de directie komt.'
                : 'Goed dat je voorzichtig bent! Voor deze phishingmail is blokkeren & melden bij ICT-beveiliging vereist, zodat ICT de afzender en koppeling voor alle collega\'s blokkeert.';
              sync(coachMsg, 'info');
            } else {
              sync(val === 'report_ict' ? 'Bericht gemeld als phishing bij ICT-beveiliging.' : 'Veilige vervolgactie gekozen!', 'success');
            }
          } else if (act === 'cp-scope') {
            ui.cpScope = val === 'web' ? 'web' : 'work';
            render();
            info(
              ui.cpScope === 'work'
                ? 'Copilot Werk-modus actief: bedrijfsgegevens blijven binnen het ROCvA-account (Enterprise Data Protection). Blijf persoonsgegevens altijd anonimiseren.'
                : 'Copilot Web-modus actief: zoekresultaten komen van het openbare internet en kunnen geen interne SharePoint-documenten lezen. Voer hier nooit interne documenten of persoonsgegevens in.',
              'info'
            );
          } else if (act === 'cp-suggest') {
            state.copilot.goal = String(val || '');
            render();
            const g = containerEl.querySelector('[data-sinput="cp-goal"]');
            if (g) g.focus();
          } else if (act === 'cp-fb') {
            if (val === 'copy') {
              const allOutputs = Array.isArray(state.copilot.aiOutputs) ? state.copilot.aiOutputs : [];
              const nonFlagged = allOutputs.filter(function (o) { return !o.flagged; });
              const txt = nonFlagged.map(function (o) { return o.text; }).join('\n').trim();
              if (!txt) {
                info('Alle beweringen zijn als onjuist gemarkeerd — er is geen gecontroleerde tekst over om te kopiëren.', 'info');
                return;
              }
              if (global.O365 && global.O365.WorkplaceClipboard && typeof global.O365.WorkplaceClipboard.copy === 'function') {
                global.O365.WorkplaceClipboard.copy(txt, 'Copilot');
              }
              try {
                if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
                  global.navigator.clipboard.writeText(txt).catch(function () { return null; });
                }
              } catch (_e) {
                // Clipboard not available (e.g. sandboxed iframe) — feedback below is enough.
              }
              const skippedCount = allOutputs.length - nonFlagged.length;
              info(
                skippedCount > 0
                  ? 'Gecontroleerd Copilot-antwoord gekopieerd naar het werkplek-klembord (gemarkeerde onjuistheden zijn weggelaten).'
                  : 'Antwoord gekopieerd naar het werkplek-klembord. Controleer het altijd eerst op juistheid voordat je het gebruikt.',
                'info'
              );
            } else {
              ui.cpFeedback = ui.cpFeedback === val ? '' : val;
              render();
              info(val === 'up' ? 'Bedankt voor je feedback.' : 'Bedankt — geef bij een fout antwoord ook aan wélke bewering niet klopt.');
            }
          } else if (act === 'cp-scrub') {
            state.copilot.piiScrubbed = !state.copilot.piiScrubbed;
            if (state.copilot.piiScrubbed) {
              const combinedScrub = (state.copilot.goal || '') + ' ' + (state.copilot.context || '') + ' ' + (state.copilot.source || '') + ' ' + (state.copilot.expectation || '');
              const livePii = detectCopilotPiiCategory(combinedScrub);
              if (livePii) {
                sync(
                  'Let op (AVG): er staat nog ' + livePii.label + ' in je prompt! Vervang echte persoonsgegevens eerst door placeholders zoals [Klantnaam] of [BSN] voordat je de prompt uitvoert.',
                  'info'
                );
              } else {
                sync('AVG-controle bevestigd: prompt bevat geen persoonsgegevens van klanten of studenten.', 'success');
              }
            } else {
              sync('AVG-controle uitgeschakeld. Controleer je prompt opnieuw op persoonsgegevens voordat je deze uitvoert.', 'info');
            }
          } else if (act === 'cp-run') {
            const combined = state.copilot.goal + ' ' + state.copilot.context + ' ' + state.copilot.source + ' ' + state.copilot.expectation;
            const piiHit = detectCopilotPiiCategory(combined);
            if (piiHit) {
              recordErr(
                'AVG-blokkade (' + piiHit.label + ' gedetecteerd)! Voer in echte Microsoft 365 Copilot nooit echte persoons- of inloggegevens in (risico op AVG-datalek). Anonimiseer deze eerst naar bijv. [Klantnaam] of [BSN].'
              );
              return;
            }
            if (state.copilot.goal.trim().length < 8) {
              recordErr('Formuleer eerst een duidelijk Doel (minimaal 8 tekens) voor je Copilot-prompt.');
              return;
            }
            const reqs = getCopilotPromptRequirements();
            const missing = [];
            let firstMissingInput = null;
            if (reqs.requireContext && state.copilot.context.trim().length < 8) {
              missing.push('Context (minimaal 8 tekens)');
              if (!firstMissingInput) firstMissingInput = 'cp-context';
            }
            if (reqs.requireSource && state.copilot.source.trim().length < 4) {
              missing.push('Bron (minimaal 4 tekens)');
              if (!firstMissingInput) firstMissingInput = 'cp-source';
            }
            if (reqs.requireExpectation && state.copilot.expectation.trim().length < 6) {
              missing.push('Verwachting (minimaal 6 tekens)');
              if (!firstMissingInput) firstMissingInput = 'cp-expect';
            }
            if (reqs.requirePiiScrub && !state.copilot.piiScrubbed) {
              missing.push('de AVG-check knop ("AVG-check: geen persoonsgegevens in prompt")');
            }
            if (missing.length > 0) {
              info('Je Copilot-prompt is nog niet compleet. Vul eerst aan: ' + missing.join(', ') + '.', 'info');
              if (firstMissingInput) {
                const targetInp = containerEl.querySelector('[data-sinput="' + firstMissingInput + '"]');
                if (targetInp) targetInp.focus();
              }
              return;
            }
            state.copilot.promptExecuted = true;
            sync('Copilot-prompt veilig uitgevoerd! Controleer hieronder de AI-output op onjuistheden.', 'success');
          } else if (act === 'toggle-hall') {
            const aoid = this.getAttribute('data-aoid');
            const item = state.copilot.aiOutputs.find(function (x) { return x.id === aoid; });
            if (item) {
              ui.lastInspectedClaim = item.id;
              if (!ui.inspectedClaims) ui.inspectedClaims = {};
              ui.inspectedClaims[item.id] = true;
              if (!item.isHallucination && !item.flagged) {
                render();
                recordErr(
                  'Deze bewering is feitelijk juist. Zoek de onjuiste/verzonnen beweringen (hallucinaties) in de AI-output.' +
                    (item.explanation ? ' (' + item.explanation + ')' : '')
                );
                return;
              }
              item.flagged = !item.flagged;
              const remainingHalls = state.copilot.aiOutputs.filter(function (o) { return o.isHallucination && !o.flagged; }).length;
              if (item.flagged) {
                sync(
                  'Hallucinatie gemarkeerd! AI verzint soms overtuigend klinkende feiten — door beweringen eerst te controleren en fouten te markeren voorkom je dat onjuiste informatie in werkdocumenten belandt.' +
                    (item.explanation ? ' ' + item.explanation : '') +
                    (remainingHalls > 0 ? ' Nog ' + remainingHalls + ' onjuiste bewering(en) te vinden.' : ' Alle onjuiste beweringen gevonden!'),
                  'success'
                );
              } else {
                sync('Markering verwijderd. Controleer AI-output altijd tegen een betrouwbare bron voordat je het document deelt.');
              }
            }
          } else if (act === 'cp-label') {
            state.copilot.aiLabelAdded = !state.copilot.aiLabelAdded;
            sync(
              state.copilot.aiLabelAdded
                ? 'Transparant AI-herkomstlabel toegevoegd conform MBO Raad 3.3.'
                : 'AI-herkomstlabel uitgeschakeld. Voeg bij AI-ondersteunde teksten altijd een transparant herkomstlabel toe.',
              state.copilot.aiLabelAdded ? 'success' : 'info'
            );
          } else if (act === 'cp-green') {
            state.copilot.sustainabilityAction = !state.copilot.sustainabilityAction;
            sync(
              state.copilot.sustainabilityAction
                ? 'Duurzaamheidsmaatregel (bewust AI- en datagebruik, MBO Raad 4.4) vastgelegd.'
                : 'Duurzaamheidsmaatregel uitgeschakeld. Leg een bewuste AI- en datakeuze vast om aan MBO Raad 4.4 te voldoen.',
              state.copilot.sustainabilityAction ? 'success' : 'info'
            );
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        const fresh = freshUi();
        Object.keys(fresh).forEach(function (k) { ui[k] = fresh[k]; });
        render();
      },
      destroy: function () {
        destroyed = true;
        cleanupOutside();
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
    analyzePassphrase,
    buildPhishingHeaders,
    classifyFlag,
    extractPhishingUrlPreview,
    detectCopilotPiiCategory,
    evaluatePromptQuality,
    classifyPiiSpan,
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
