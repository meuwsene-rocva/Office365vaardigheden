(function (global) {
  'use strict';

  const ENGINE_NAME = 'outlook';
  const DISPLAY_NAME = 'Microsoft Outlook';
  const ACCENT_COLOR = '#0078D4';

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

  function ico(name) {
    const map = {
      mail: '<rect x="2" y="3.5" width="12" height="9" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 4.2L8 8.5l5.5-4.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
      calendar: '<rect x="2" y="3" width="12" height="11" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2" y1="6.5" x2="14" y2="6.5" stroke="currentColor" stroke-width="1.2"/><line x1="5.5" y1="1.8" x2="5.5" y2="4.2" stroke="currentColor" stroke-width="1.4"/><line x1="10.5" y1="1.8" x2="10.5" y2="4.2" stroke="currentColor" stroke-width="1.4"/>',
      contacts: '<circle cx="6.2" cy="5.5" r="2.3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.2 13c.4-2.3 2-3.5 4-3.5s3.6 1.2 4 3.5" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="11.2" cy="6.2" r="1.7" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 9.8c1.4.2 2.6 1.2 3 3.2" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      rules: '<circle cx="8" cy="8" r="2.3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M12.2 3.8l-1.1 1.1M4.9 11.1l-1.1 1.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      inbox: '<path d="M2.5 4h11l1 5.5V13h-13V9.5L2.5 4z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M1.8 9.5h3.7l1.2 1.8h2.6l1.2-1.8h3.7" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      sent: '<path d="M2 8l12-5-3.2 10.5-3.3-3.5L2 8z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      archive: '<rect x="2" y="2.5" width="12" height="3" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M3 5.5v8h10v-8M6.2 8.5h3.6" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      junk: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="4.2" y1="4.2" x2="11.8" y2="11.8" stroke="currentColor" stroke-width="1.4"/>',
      briefcase: '<rect x="2" y="5" width="12" height="8.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 5V3.5a1 1 0 011-1h3a1 1 0 011 1V5" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      folder: '<path d="M2 4a1 1 0 011-1h3.5l1.5 1.5H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1V4z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      search: '<circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      send: '<path d="M2 2.5L14 8 2 13.5V9.2l7-1.2-7-1.2V2.5z" fill="currentColor"/>',
      attach: '<path d="M10.8 4.2l-5 5a1.6 1.6 0 102.3 2.3l5.3-5.3a2.8 2.8 0 00-4-4L4 7.6a4 4 0 005.6 5.6l4.6-4.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      signature: '<path d="M2.5 12.5h11M3.5 9.8l6.8-6.8 2.2 2.2-6.8 6.8H3.5V9.8z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
      trash: '<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      reply: '<path d="M6.5 4.2L2.5 8l4 3.8V9.2h2.8c2 0 3.3.9 3.7 2.8-.2-3-2-5.2-5-5.2H6.5V4.2z" fill="currentColor"/>',
      replyAll: '<path d="M5.2 4.2L1.5 8l3.7 3.8V9.8L3.4 8l1.8-1.8V4.2zm3.5 0L4.8 8l3.9 3.8V9.2h2.4c1.6 0 2.7.9 3.1 2.8-.2-3-1.8-5.2-4.4-5.2H8.7V4.2z" fill="currentColor"/>',
      forward: '<path d="M9.5 4.2L13.5 8l-4 3.8V9.2H6.7c-2 0-3.3.9-3.7 2.8.2-3 2-5.2 5-5.2h1.5V4.2z" fill="currentColor"/>',
      flag: '<path d="M3.5 2.5v11M3.5 3h8.5l-2 3 2 3H3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
      tag: '<path d="M2.5 8.2V3h5.2l5.8 5.8-5.2 5.2-5.8-5.8z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="5.5" cy="5.8" r="1" fill="currentColor"/>',
      shield: '<path d="M8 2L13 4v4c0 3.2-2.2 5.4-5 6.3-2.8-.9-5-3.1-5-6.3V4l5-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
      compose: '<path d="M2.5 4a1.2 1.2 0 011.2-1.2h8.6A1.2 1.2 0 0113.5 4v6.2M2.5 4.5L8 8.6l5.5-4.1M2.5 4v7.6a1.2 1.2 0 001.2 1.2h4.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 9.8v4.2M9.4 11.9h4.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      move: '<path d="M2 4.5a1 1 0 011-1h3.2l1.4 1.4H13a1 1 0 011 1v6.2a1 1 0 01-1 1H3a1 1 0 01-1-1z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6.5 8.8h4.2M9.2 7.2l1.8 1.6-1.8 1.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      layout: '<rect x="2" y="3" width="12" height="10" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6.5 3v10" stroke="currentColor" stroke-width="1.2"/>',
    };
    return '<svg class="sim-ico" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">' + (map[name] || '') + '</svg>';
  }

  function checkAvgBccViolation(toVal, ccVal, bccVal) {
    const combined = String(toVal || '') + ';' + String(ccVal || '');
    const visibleCount = combined.split(/[;,]/).filter(function (x) {
      return x.trim().indexOf('@') !== -1;
    }).length;
    return visibleCount > 1 && !String(bccVal || '').trim();
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultEmails = [
      {
        id: 'm1',
        folder: 'inbox',
        from: 'stagebegeleider@westpoortlogistiek.nl',
        returnPath: 'stagebegeleider@westpoortlogistiek.nl',
        subject: 'Welkom en weekplanning stage',
        body: 'Hoi, fijn dat je start! Kun je vandaag je urenformulier als bijlage terugsturen?',
        attachment: '',
        isPhishing: false,
        phishingReported: false,
        category: '',
        flagged: false,
        replied: false,
        replyMode: '',
        headersVisible: false,
      },
      {
        id: 'm2',
        folder: 'inbox',
        from: 'support@micr0soft-veiligheid-check.ru',
        returnPath: 'bounce@evil-login-reset.ru',
        subject: 'URGENT: Account binnen 1 uur geblokkeerd!',
        body: 'Klik direct op http://rocva-login.fake-reset.ru en vul je wachtwoord in of je verliest toegang.',
        attachment: 'Factuur_spoed.exe',
        phishingLink: 'rocva-login.fake-reset.ru/wachtwoord-herstel',
        isPhishing: true,
        phishingReported: false,
        category: '',
        flagged: false,
        replied: false,
        replyMode: '',
        headersVisible: false,
      },
    ];

    const emails = Array.isArray(cfg.emails) && cfg.emails.length > 0
      ? cfg.emails.map(function (e, idx) {
          return {
            id: String(e.id || 'm' + (idx + 1)),
            folder: String(e.folder || 'inbox'),
            from: String(e.from || 'collega@rocva.nl'),
            returnPath: String(e.returnPath || e.from || 'collega@rocva.nl'),
            subject: String(e.subject || 'Bericht ' + (idx + 1)),
            body: String(e.body || ''),
            attachment: String(e.attachment || ''),
            phishingLink: String(e.phishingLink || ''),
            isPhishing: Boolean(e.isPhishing),
            phishingReported: Boolean(e.phishingReported),
            category: String(e.category || ''),
            flagged: Boolean(e.flagged),
            replied: Boolean(e.replied),
            replyMode: String(e.replyMode || ''),
            headersVisible: Boolean(e.headersVisible),
          };
        })
      : defaultEmails;

    const rawEvents = Array.isArray(cfg.events) ? cloneDeep(cfg.events) : [
      { id: 'ev1', title: 'Weekstart team', date: '2026-06-15', time: '09:00', room: 'Lokaal B2.04', teamsLink: false, recurring: false, attendees: 'team@rocva.nl' },
    ];
    const events = rawEvents.map(function (ev) {
      return Object.assign({}, ev, { isExisting: true });
    });

    return {
      activeView: String(cfg.initialView || 'mail'), // 'mail' | 'compose' | 'calendar' | 'rules' | 'contacts'
      activeFolder: 'inbox',
      folders: Array.isArray(cfg.folders) && cfg.folders.length > 0
        ? cfg.folders.slice()
        : ['inbox', 'Stage', 'Archief', 'Verzonden', 'Ongewenst'],
      emails,
      selectedEmailId: emails[0] ? emails[0].id : null,
      signature: String(cfg.signature || ''),
      compose: {
        to: String((cfg.compose && cfg.compose.to) || ''),
        cc: String((cfg.compose && cfg.compose.cc) || ''),
        bcc: String((cfg.compose && cfg.compose.bcc) || ''),
        subject: String((cfg.compose && cfg.compose.subject) || ''),
        body: String((cfg.compose && cfg.compose.body) || ''),
        attachment: String((cfg.compose && cfg.compose.attachment) || ''),
        useSignature: Boolean(cfg.compose && cfg.compose.useSignature),
      },
      sentMessages: [],
      rules: Array.isArray(cfg.rules) ? cloneDeep(cfg.rules) : [],
      events,
      sharedCalendarAccess: String(cfg.sharedCalendarAccess || ''),
      contactGroups: Array.isArray(cfg.contactGroups) ? cloneDeep(cfg.contactGroups) : [],
      tasks: Array.isArray(cfg.tasks) ? cloneDeep(cfg.tasks) : [],
      escalatedIncidents: [],
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'sentMail': {
        return state.sentMessages.some(function (m) {
          const toOk = !rule.toIncludes || m.to.toLowerCase().indexOf(String(rule.toIncludes).toLowerCase()) !== -1;
          const bccOk = !rule.requireBcc || m.bcc.trim().length > 0;
          const subjOk = !rule.subjectIncludes || m.subject.toLowerCase().indexOf(String(rule.subjectIncludes).toLowerCase()) !== -1;
          const bodyOk = !rule.bodyMinLength || m.body.trim().length >= Number(rule.bodyMinLength);
          const attOk = !rule.requireAttachment || Boolean(m.attachment);
          const sigOk = !rule.requireSignature || (m.useSignature && state.signature.trim().length >= 5);
          return toOk && bccOk && subjOk && bodyOk && attOk && sigOk;
        });
      }
      case 'signatureConfigured':
        return state.signature.trim().length >= (Number(rule.minLength) || 8);
      case 'emailInFolder': {
        const em = state.emails.find(function (e) { return e.id === rule.emailId; });
        return Boolean(em && em.folder.toLowerCase() === String(rule.folder || '').toLowerCase());
      }
      case 'emailCategorized': {
        const em = state.emails.find(function (e) { return e.id === rule.emailId; });
        return Boolean(em && em.category && (!rule.category || em.category.toLowerCase() === String(rule.category).toLowerCase()));
      }
      case 'emailFlagged': {
        const em = state.emails.find(function (e) { return e.id === rule.emailId; });
        return Boolean(em && em.flagged === true);
      }
      case 'emailReplied': {
        const em = state.emails.find(function (e) { return e.id === rule.emailId; });
        return Boolean(em && em.replied && (!rule.mode || em.replyMode === rule.mode));
      }
      case 'phishingReported': {
        if (rule.emailId) {
          const em = state.emails.find(function (e) { return e.id === rule.emailId; });
          return Boolean(em && em.phishingReported === true);
        }
        const phish = state.emails.filter(function (e) { return e.isPhishing; });
        return phish.length > 0 && phish.every(function (e) { return e.phishingReported === true; });
      }
      case 'headersInspected': {
        const em = rule.emailId
          ? state.emails.find(function (e) { return e.id === rule.emailId; })
          : state.emails.find(function (e) { return e.isPhishing; });
        return Boolean(em && em.headersVisible === true);
      }
      case 'incidentEscalated':
        return state.escalatedIncidents.length >= 1;
      case 'ruleCreated': {
        return state.rules.some(function (r) {
          const cOk = !rule.contains || r.condition.toLowerCase().indexOf(String(rule.contains).toLowerCase()) !== -1;
          const fOk = !rule.targetFolder || r.targetFolder.toLowerCase() === String(rule.targetFolder).toLowerCase();
          return cOk && fOk;
        });
      }
      case 'eventScheduled': {
        return state.events.some(function (ev) {
          if ((ev.isExisting || ev.id === 'ev1') && !rule.allowExisting) return false;
          const tOk = !rule.titleIncludes || ev.title.toLowerCase().indexOf(String(rule.titleIncludes).toLowerCase()) !== -1;
          const rOk = !rule.requireRoom || Boolean(ev.room && ev.room.trim());
          const tmOk = !rule.requireTeamsLink || ev.teamsLink === true;
          const recOk = !rule.requireRecurring || ev.recurring === true;
          const timeOk = !rule.notTime || ev.time !== rule.notTime;
          return tOk && rOk && tmOk && recOk && timeOk;
        });
      }
      case 'sharedCalendar':
        return Boolean(state.sharedCalendarAccess && (!rule.level || state.sharedCalendarAccess === rule.level));
      case 'contactGroupCreated':
        return state.contactGroups.length >= (Number(rule.minCount) || 1);
      case 'taskCreated':
        return state.tasks.length >= (Number(rule.minCount) || 1);
      case 'folderCreated':
        return state.folders.some(function (f) {
          return f.toLowerCase().indexOf(String(rule.nameIncludes || '').toLowerCase()) !== -1;
        });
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

  function folderDisplayLabel(folderName) {
    const low = String(folderName || '').toLowerCase();
    if (low === 'inbox') return 'Postvak IN';
    if (low === 'sent' || low === 'verzonden') return 'Verzonden items';
    if (low === 'junk' || low === 'ongewenst') return 'Ongewenste e-mail';
    if (low === 'drafts' || low === 'concepten') return 'Concepten';
    if (low === 'archive' || low === 'archief') return 'Archief';
    if (low === 'deleted' || low === 'verwijderd') return 'Verwijderde items';
    return folderName;
  }

  const OUTLOOK_LABELS = {
    calAccess: {
      busy: 'Alleen beschikbaarheid',
      titles: 'Titels en locaties',
      details: 'Alle details',
      edit: 'Kan bewerken',
      editor: 'Bewerker (gedeeld)',
    },
  };

  const OUTLOOK_CATEGORIES = [
    { id: 'Belangrijk', color: '#C42B1C', label: 'Belangrijk' },
    { id: 'Project', color: '#0078D4', label: 'Project' },
    { id: 'Stage', color: '#107C41', label: 'Stage' },
    { id: 'Actie', color: '#D97706', label: 'Actie' },
  ];

  function getCategoryColor(catName) {
    const found = OUTLOOK_CATEGORIES.find(function (c) {
      return c.id.toLowerCase() === String(catName || '').toLowerCase();
    });
    return found ? found.color : '#0078D4';
  }

  function formatDutchDate(isoDate) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!m) return String(isoDate || 'Maandag 15 juni 2026');
    const year = Number(m[1]);
    const month = Number(m[2]) - 1;
    const day = Number(m[3]);
    const dt = new Date(Date.UTC(year, month, day));
    if (Number.isNaN(dt.getTime())) return String(isoDate);
    const days = ['Zondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag'];
    const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    return days[dt.getUTCDay()] + ' ' + day + ' ' + months[month] + ' ' + year;
  }

  function extractInspectableLink(em) {
    if (!em) return '';
    if (em.phishingLink && String(em.phishingLink).trim()) {
      return String(em.phishingLink).trim();
    }
    const body = String(em.body || '');
    const httpMatch = /(?:https?:\/\/|www\.)[^\s<>"']+/i.exec(body);
    if (httpMatch) {
      return httpMatch[0].replace(/[.,;!?)]+$/, '');
    }
    if (em.isPhishing) {
      const domMatch = /\b([a-z0-9-]+(?:\.[a-z0-9-]+)+\.(?:ru|tk|xyz|top|click|info|invalid|nl|com)(?:\/[^\s<>"']*)?)/i.exec(body);
      if (domMatch) {
        return domMatch[1].replace(/[.,;!?)]+$/, '');
      }
    }
    return '';
  }

  function formatOutlookLabel(category, value) {
    if (category === 'folder') return folderDisplayLabel(value);
    const map = OUTLOOK_LABELS[category];
    const key = String(value === null || value === undefined ? '' : value);
    return (map && map[key]) || key;
  }

  function getOpenTabsForMission(state, config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const rules = cfg.checks && typeof cfg.checks === 'object' ? cfg.checks : {};
    const openTabs = {};
    const keys = Object.keys(rules);
    for (let i = 0; i < keys.length; i += 1) {
      const rule = rules[keys[i]];
      if (!rule || evaluateSingleRule(state, rule)) continue;
      switch (rule.type) {
        case 'sentMail':
        case 'sentEmail':
        case 'signatureConfigured':
        case 'emailCategorized':
        case 'emailFlagged':
        case 'emailReplied':
        case 'phishingReported':
        case 'headersInspected':
        case 'incidentEscalated':
          openTabs.start = true;
          break;
        case 'emailInFolder':
        case 'ruleCreated':
        case 'folderCreated':
          openTabs.map = true;
          break;
        case 'eventScheduled':
        case 'sharedCalendar':
        case 'contactGroupCreated':
        case 'taskCreated':
          openTabs.beeld = true;
          break;
        default:
          break;
      }
    }
    return openTabs;
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    function pickDefaultFreeTime(eventsList, activeDate) {
      const preferred = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '08:00', '09:00', '12:00', '17:00'];
      for (let i = 0; i < preferred.length; i += 1) {
        const hrPrefix = preferred[i].slice(0, 2);
        const busy = (eventsList || []).some(function (ev) {
          const dateOk = !ev.date || ev.date === activeDate;
          return dateOk && String(ev.time || '').slice(0, 2) === hrPrefix;
        });
        if (!busy) return preferred[i];
      }
      return '10:00';
    }

    const initialEvDate = (state.events[0] && state.events[0].date) || '2026-06-15';
    const ui = {
      contextMenu: null,
      openMenu: null,
      ribbonTab: 'start', // 'start' | 'map' | 'beeld'
      readingPane: 'right', // 'right' | 'bottom' | 'off'
      showFolders: true,
      replyDraft: null, // null | { emailId, mode, to, subject, body }
      lastDraft: null,
      inboxPivot: 'focused', // 'focused' | 'other'
      readIds: {},
      searchQuery: '',
      searchSelStart: null,
      searchSelEnd: null,
      focusReply: false,
      focusSearch: false,
      focusEvTitle: false,
      focusSignature: false,
      evTitle: '',
      evDate: initialEvDate,
      evTime: pickDefaultFreeTime(state.events, initialEvDate),
      evRoom: '',
      evTeams: false,
      evRec: false,
      taskDone: {},
      composeFmt: { bold: false, italic: false, underline: false },
      schedAssistOpen: false,
      previewAttKey: '',
      savedAttachments: {},
    };

    function extractEmailAddress(raw) {
      const s = String(raw || '').trim();
      const angle = s.match(/<([^>]+@[^>]+)>/);
      if (angle && angle[1]) return angle[1].trim();
      const plain = s.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      return plain ? plain[0].trim() : '';
    }

    function isExternalAddress(rawAddr) {
      const email = extractEmailAddress(rawAddr).toLowerCase();
      if (!email || email.indexOf('@') === -1) return false;
      const domain = email.split('@').pop() || '';
      const customInternal = cfg.internalDomain ? String(cfg.internalDomain).trim().toLowerCase() : '';
      if (customInternal && (domain === customInternal || domain.endsWith('.' + customInternal))) {
        return false;
      }
      if (
        domain === 'rocva.nl' ||
        domain.endsWith('.rocva.nl') ||
        domain === 'rocva.example' ||
        domain.endsWith('.rocva.example')
      ) {
        return false;
      }
      return true;
    }

    function isExternalEmailObj(em) {
      if (!em) return false;
      if (em.isExternal === true || em.isPhishing === true) return true;
      return isExternalAddress(em.from);
    }

    function hasExternalRecipient(toVal, ccVal, bccVal) {
      const parts = [String(toVal || ''), String(ccVal || ''), String(bccVal || '')]
        .join(';')
        .split(/[;,]/);
      for (let i = 0; i < parts.length; i += 1) {
        if (isExternalAddress(parts[i])) return true;
      }
      return false;
    }

    function friendlyContactName(fromStr, email) {
      const raw = String(fromStr || '').replace(/<[^>]*>/g, '').trim();
      if (raw && raw.indexOf('@') === -1) return raw;
      const local = (email.split('@')[0] || 'Contact')
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
      const dom = (email.split('@')[1] || '').split('.')[0] || '';
      const domCap = dom ? dom.charAt(0).toUpperCase() + dom.slice(1) : '';
      return domCap ? (local + ' (' + domCap + ')') : local;
    }

    function getDirectoryContacts() {
      const seen = {};
      const list = [];
      const addContact = function (name, emailRaw) {
        const email = extractEmailAddress(emailRaw) || String(emailRaw || '').trim();
        const key = email.toLowerCase();
        if (!key || key.indexOf('@') === -1 || key === 'jij@student.rocva.nl' || seen[key]) return;
        seen[key] = true;
        list.push({
          name: name || friendlyContactName('', email),
          email,
          external: isExternalAddress(email),
        });
      };

      for (let i = 0; i < state.emails.length; i += 1) {
        const em = state.emails[i];
        if (!em || em.isPhishing) continue;
        const addr = extractEmailAddress(em.from);
        if (addr) addContact(friendlyContactName(em.from, addr), addr);
      }

      if (Array.isArray(cfg.contacts)) {
        for (let c = 0; c < cfg.contacts.length; c += 1) {
          const item = cfg.contacts[c];
          if (item && typeof item === 'object') addContact(item.name, item.email);
          else if (typeof item === 'string') addContact('', item);
        }
      }

      addContact('Stagebureau ROCvA', 'stage@rocva.example');
      addContact('Stagebegeleider Leerbedrijf', 'begeleider@leerbedrijf.example');
      addContact('ICT Servicedesk ROCvA', 'ict-servicedesk@rocva.example');
      addContact('Administratie AmstelLogistiek', 'administratie@amstellogistiek.example');

      return list;
    }

    function parseTrailingRecipientToken(rawVal) {
      const s = String(rawVal || '');
      let sepIdx = -1;
      for (let i = s.length - 1; i >= 0; i -= 1) {
        const ch = s.charAt(i);
        if (ch === ';' || ch === ',') {
          sepIdx = i;
          break;
        }
      }
      if (sepIdx === -1) {
        return { prefix: '', token: s.trim() };
      }
      return {
        prefix: s.slice(0, sepIdx + 1) + ' ',
        token: s.slice(sepIdx + 1).trim(),
      };
    }

    function isDangerousAttachmentName(attName) {
      return /\.(docm|xlsm|pptm|exe|vbs|zip|js|bat|scr|msi)$/i.test(String(attName || '').trim());
    }

    function renderAttachmentPreviewCard(sel) {
      if (!sel || !sel.attachment) return '';
      const attKey = sel.id + '::' + sel.attachment;
      if (ui.previewAttKey !== attKey) return '';
      const attName = sel.attachment;
      const isMacro = /\.(docm|xlsm|pptm)$/i.test(attName);
      const isArchive = /\.zip$/i.test(attName);
      const isDangerous = Boolean(sel.isPhishing) || isDangerousAttachmentName(attName);
      const isSaved = Boolean(ui.savedAttachments[attKey]);

      if (isDangerous) {
        const reasonTxt = isMacro
          ? 'Dit Office-bestand bevat ingesloten macro’s (' + escapeHtml(attName) + ') die schadelijke code kunnen uitvoeren zodra macro-inhoud wordt ingeschakeld.'
          : isArchive
            ? 'Dit gecomprimeerde archief (' + escapeHtml(attName) + ') van een niet-geverifieerde bron kan versleutelde malware of uitvoerbare scripts bevatten.'
            : 'Dit bestandstype (' + escapeHtml(attName) + ') is een uitvoerbaar bestand of script en vormt een direct beveiligingsrisico voor het bedrijfsnetwerk.';
        return (
          '<div class="ol-att-preview ol-att-preview--danger" role="region" aria-label="Bijlage-voorvertoning beveiligingswaarschuwing">' +
            '<div class="ol-att-preview__head">' +
              '<strong>' + ico('shield') + ' Microsoft Defender SmartScreen — Voorvertoning geblokkeerd</strong>' +
              '<button type="button" class="sim-btn" data-oact="preview-att" aria-label="Bijlage-voorvertoning sluiten">Sluiten</button>' +
            '</div>' +
            '<p class="ol-att-preview__warn">' + reasonTxt + ' Open dit bestand niet en gebruik <strong>Phishing melden</strong> als je het bericht niet vertrouwt.</p>' +
            '<div class="ol-att-preview__actions">' +
              '<button type="button" class="sim-btn" data-oact="save-att-onedrive" data-val="' + escapeHtml(attName) + '">Opslaan in OneDrive</button>' +
            '</div>' +
          '</div>'
        );
      }

      const lowName = attName.toLowerCase();
      let snippetHtml = '';
      if (lowName.endsWith('.xlsx') || lowName.endsWith('.csv')) {
        snippetHtml =
          '<div class="ol-att-preview__sheet">' +
            '<div><strong>Blad1</strong> · Voorvertoning van ' + escapeHtml(attName) + '</div>' +
            '<table class="ol-att-preview__table"><thead><tr><th>Onderdeel</th><th>Status</th><th>Periode</th></tr></thead>' +
            '<tbody><tr><td>' + escapeHtml(sel.subject.slice(0, 32) || 'Overzicht') + '</td><td>Gecontroleerd</td><td>Huidige week</td></tr></tbody></table>' +
          '</div>';
      } else {
        snippetHtml =
          '<div class="ol-att-preview__doc">' +
            '<strong>' + escapeHtml(attName) + '</strong>' +
            '<p>Zakelijk document afkomstig van ' + escapeHtml(sel.from) + ' behorend bij “' + escapeHtml(sel.subject) + '”. Gescand door Microsoft Defender voor Office 365 (geen macro’s of schadelijke code gedetecteerd).</p>' +
          '</div>';
      }

      return (
        '<div class="ol-att-preview" role="region" aria-label="Bijlage-voorvertoning">' +
          '<div class="ol-att-preview__head">' +
            '<span><strong>Bijlage-voorvertoning:</strong> ' + escapeHtml(attName) + ' <span class="sim-badge sim-badge--ok">Veilig bestand</span></span>' +
            '<button type="button" class="sim-btn" data-oact="preview-att" aria-label="Bijlage-voorvertoning sluiten">Sluiten</button>' +
          '</div>' +
          snippetHtml +
          '<div class="ol-att-preview__actions">' +
            '<button type="button" class="sim-btn sim-btn--primary" data-oact="save-att-onedrive" data-val="' + escapeHtml(attName) + '">' + (isSaved ? '✓ Opgeslagen in OneDrive' : 'Opslaan in OneDrive') + '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderSchedulingAssistant(activeDate) {
      if (!ui.schedAssistOpen) return '';
      const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
      const youBusy = {};
      const colBusy = {};
      const roomBusy = {};
      for (let i = 0; i < state.events.length; i += 1) {
        const ev = state.events[i];
        const dateOk = !ev.date || ev.date === activeDate;
        if (!dateOk) continue;
        const hr = String(ev.time || '').slice(0, 2) + ':00';
        youBusy[hr] = ev.title || 'Bezet';
        if (ev.attendees || ev.isExisting) colBusy[hr] = ev.title || 'Overleg';
        if (ev.room) roomBusy[hr] = ev.room;
      }
      const baseFreeCount = hours.filter(function (h) { return !youBusy[h]; }).length;
      if (baseFreeCount >= 4) {
        if (!colBusy['12:00'] && ui.evTime !== '12:00') colBusy['12:00'] = 'Lunchpauze';
        if (!roomBusy['16:00'] && ui.evTime !== '16:00') roomBusy['16:00'] = 'Gereserveerd';
      }

      const rows = [
        { label: 'Jij', busyMap: youBusy },
        { label: 'Collega / Stagebegeleider', busyMap: colBusy },
        { label: 'Vergaderruimte', busyMap: roomBusy },
      ];

      const headCells = '<th scope="col" class="ol-sched-grid__who">Deelnemer / Ruimte</th>' + hours.map(function (hr) {
        return '<th scope="col">' + hr + '</th>';
      }).join('');

      const bodyRows = rows.map(function (row) {
        const cells = hours.map(function (hr) {
          const anySelfBusy = Boolean(youBusy[hr]);
          const rowIsBusy = Boolean(row.busyMap[hr]);
          const isPicked = ui.evTime === hr && !rowIsBusy && !anySelfBusy;
          if (rowIsBusy) {
            return (
              '<td>' +
                '<button type="button" class="ol-sched-slot ol-sched-slot--busy" data-oact="pick-slot" data-val="' + hr + '" data-busy="true" title="' + escapeHtml(row.label + ' bezet om ' + hr + ' (' + row.busyMap[hr] + ')') + '" aria-label="' + escapeHtml(row.label + ' bezet om ' + hr) + '">Bezet</button>' +
              '</td>'
            );
          }
          return (
            '<td>' +
              '<button type="button" class="ol-sched-slot ol-sched-slot--free' + (isPicked ? ' is-selected' : '') + '" data-oact="pick-slot" data-val="' + hr + '"' + (anySelfBusy ? ' data-busy="true"' : '') + ' aria-pressed="' + isPicked + '" title="Vrij om ' + hr + ' — klik om dit tijdslot te kiezen" aria-label="' + escapeHtml(row.label + ' vrij om ' + hr + ' kiezen') + '">' + (isPicked ? '✓ ' + hr : 'Vrij') + '</button>' +
            '</td>'
          );
        }).join('');
        return '<tr><th scope="row" class="ol-sched-grid__who">' + escapeHtml(row.label) + '</th>' + cells + '</tr>';
      }).join('');

      return (
        '<div class="ol-sched-assist" role="region" aria-label="Planningsassistent beschikbaarheid">' +
          '<div class="ol-sched-assist__head">' +
            '<strong>Planningsassistent (08:00–16:00) — klik op een groen tijdslot om direct te plannen</strong>' +
            '<span class="ol-sched-assist__legend"><span class="ol-sched-dot ol-sched-dot--free" aria-hidden="true"></span>Vrij <span class="ol-sched-dot ol-sched-dot--busy" aria-hidden="true"></span>Bezet</span>' +
          '</div>' +
          '<div class="ol-sched-assist__scroll">' +
            '<table class="ol-sched-grid">' +
              '<thead><tr>' + headCells + '</tr></thead>' +
              '<tbody>' + bodyRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>'
      );
    }

    function getVisibleFolderEmails() {
      const q = String(ui.searchQuery || '').trim().toLowerCase();
      let list = state.emails.filter(function (e) {
        return e.folder.toLowerCase() === state.activeFolder.toLowerCase();
      });
      if (state.activeFolder.toLowerCase() === 'inbox' && !q) {
        if (ui.inboxPivot === 'other') {
          list = list.filter(function (e) {
            return Boolean(e.other) || String(e.category || '').toLowerCase() === 'overige';
          });
        } else {
          list = list.filter(function (e) {
            return !e.other && String(e.category || '').toLowerCase() !== 'overige';
          });
        }
      }
      if (q) {
        list = list.filter(function (e) {
          const hay = (e.subject + ' ' + e.from + ' ' + e.body).toLowerCase();
          return hay.indexOf(q) !== -1;
        });
      }
      return list;
    }

    function syncSelectedEmail() {
      const visible = getVisibleFolderEmails();
      const stillVisible = visible.some(function (e) { return e.id === state.selectedEmailId; });
      if (!stillVisible) {
        state.selectedEmailId = visible[0] ? visible[0].id : null;
        if (state.selectedEmailId) {
          ui.readIds[state.selectedEmailId] = true;
        }
        if (ui.replyDraft && ui.replyDraft.emailId !== state.selectedEmailId) {
          ui.replyDraft = null;
        }
      }
      return visible;
    }

    syncSelectedEmail();
    if (state.selectedEmailId) {
      ui.readIds[state.selectedEmailId] = true;
    }

    function senderInitials(fromStr) {
      const clean = String(fromStr || 'ON').replace(/<[^>]*>/g, '').replace(/@.*/, '').trim();
      const parts = clean.split(/[\s._-]+/).filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return (clean.slice(0, 2) || 'ON').toUpperCase();
    }

    function folderIcon(folderName) {
      const low = String(folderName || '').toLowerCase();
      if (low === 'inbox') return ico('inbox');
      if (low === 'verzonden') return ico('sent');
      if (low === 'archief') return ico('archive');
      if (low === 'ongewenst') return ico('junk');
      if (low === 'stage') return ico('briefcase');
      return ico('folder');
    }

    function fakeMailTime(idx) {
      const times = ['09:42', '08:15', 'Gisteren', 'Ma 14:20', 'Vr 11:05'];
      return times[idx % times.length];
    }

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
            summary: cfg.completionSummary || 'Uitstekend gewerkt in Microsoft Outlook! Alle e-mail-, agenda- en veiligheidstaken zijn afgerond.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function openForwardCompose(em) {
      if (!em) return;
      if (em.isPhishing) {
        recordErr('Stuur nooit een phishingmail door! Meld deze als phishing.');
        render();
        return;
      }
      state.compose = {
        to: '',
        cc: '',
        bcc: '',
        subject: em.subject.indexOf('FW:') === 0 ? em.subject : 'FW: ' + em.subject,
        body: '\n\n--- Doorgestuurd bericht ---\nVan: ' + em.from + '\nOnderwerp: ' + em.subject + '\n\n' + em.body,
        attachment: em.attachment || '',
        useSignature: state.compose.useSignature,
      };
      state.activeView = 'compose';
      ui.replyDraft = null;
      sync('Doorsturen geopend. Vul een ontvanger in bij Aan en klik op Verzenden.');
    }

    function renderMainView() {
      if (state.activeView === 'compose') {
        const sigText = state.signature || 'Met vriendelijke groet, Student — MBO College Westpoort';
        const defAtt = String(cfg.defaultAttachment || 'Urenformulier.pdf');
        const attOptions = [defAtt, 'BPV_Weekverslag.docx', 'Rooster_Westpoort.xlsx'].filter(function (v, idx, arr) {
          return arr.indexOf(v) === idx;
        });
        const attMenu = '<div class="ribbon-menu__section">Bijlage kiezen</div>' + attOptions.map(function (fn) {
          return '<button type="button" class="ribbon-menu__item' + (state.compose.attachment === fn ? ' is-selected' : '') + '" role="menuitem" data-oact="attach-pick" data-val="' + escapeHtml(fn) + '"><span>' + escapeHtml(fn) + '</span>' + (state.compose.attachment === fn ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        }).join('') + (state.compose.attachment ? '<div class="ribbon-menu__divider"></div><button type="button" class="ribbon-menu__item" role="menuitem" data-oact="attach-pick" data-val=""><span>Bijlage verwijderen</span></button>' : '');
        const canRestoreDraft = Boolean(ui.lastDraft) && !state.compose.body && !state.compose.subject;
        const composeHasExtern = hasExternalRecipient(state.compose.to, state.compose.cc, state.compose.bcc);
        return (
          '<div class="outlook-pane">' +
            '<div class="outlook-compose-topbar">' +
              '<button type="button" class="sim-btn sim-btn--primary outlook-send-btn" data-oact="send-mail" title="Verzenden (Ctrl+Enter)">' + ico('send') + '<span>Verzenden</span></button>' +
              '<div class="outlook-compose-tools">' +
                '<button type="button" class="sim-btn" data-oact="attach" aria-pressed="' + Boolean(state.compose.attachment) + '">' + ico('attach') + '<span>' + (state.compose.attachment ? escapeHtml(state.compose.attachment) : 'Bijlage toevoegen (' + escapeHtml(defAtt) + ')') + '</span></button>' +
                ribbonDrop('attach-picker', 'Andere bijlage', attMenu, 'attach') +
                '<button type="button" class="sim-btn" data-oact="toggle-sig" aria-pressed="' + state.compose.useSignature + '">' + ico('signature') + '<span>Handtekening invoegen</span></button>' +
                (canRestoreDraft ? '<button type="button" class="sim-btn" data-oact="restore-draft" title="Vorige concept herstellen"><span>Vorige concept herstellen</span></button>' : '') +
                '<button type="button" class="sim-btn" data-oact="discard-draft" title="Concept verwijderen">' + ico('trash') + '<span>Concept verwijderen</span></button>' +
              '</div>' +
            '</div>' +
            '<div class="ol-mailtip" data-role="ol-compose-mailtip" role="status" style="display:' + (composeHasExtern ? 'flex' : 'none') + ';">' +
              '<span class="ol-extern-badge">[Extern]</span>' +
              '<span>Externe ontvanger — controleer bijlagen en gebruik BCC bij meerdere externe geadresseerden (AVG).</span>' +
            '</div>' +
            '<div class="outlook-compose-sheet">' +
              '<div class="outlook-compose-row"><label class="outlook-compose-pill" for="ol-to">Aan</label><div class="ol-field-wrap"><input id="ol-to" type="text" class="outlook-compose-inline-input" data-oinput="to" autocomplete="off" value="' + escapeHtml(state.compose.to) + '" placeholder="ontvanger@bedrijf.nl"><div class="ol-autocomplete" data-role="ol-autocomplete-to" role="listbox" aria-label="Adresboeksuggesties Aan" style="display:none;"></div></div></div>' +
              '<div class="outlook-compose-row"><label class="outlook-compose-pill" for="ol-cc">CC</label><div class="ol-field-wrap"><input id="ol-cc" type="text" class="outlook-compose-inline-input" data-oinput="cc" autocomplete="off" value="' + escapeHtml(state.compose.cc) + '" placeholder="collega@bedrijf.nl"><div class="ol-autocomplete" data-role="ol-autocomplete-cc" role="listbox" aria-label="Adresboeksuggesties CC" style="display:none;"></div></div></div>' +
              '<div class="outlook-compose-row"><label class="outlook-compose-pill" for="ol-bcc">BCC</label><div class="ol-field-wrap"><input id="ol-bcc" type="text" class="outlook-compose-inline-input" data-oinput="bcc" autocomplete="off" value="' + escapeHtml(state.compose.bcc) + '" placeholder="AVG-veilig voor meerdere externe ontvangers"><div class="ol-autocomplete" data-role="ol-autocomplete-bcc" role="listbox" aria-label="Adresboeksuggesties BCC" style="display:none;"></div></div></div>' +
              '<div class="outlook-compose-row"><input id="ol-subj" type="text" class="outlook-compose-inline-input outlook-compose-inline-input--subject" data-oinput="subject" value="' + escapeHtml(state.compose.subject) + '" placeholder="Onderwerp toevoegen" aria-label="Onderwerp"></div>' +
              '<div class="outlook-compose-fmtbar" role="toolbar" aria-label="Berichtopmaak">' +
                '<span class="outlook-fmt-meta">Aptos · 11</span><span class="outlook-fmt-sep" aria-hidden="true"></span>' +
                '<button type="button" class="outlook-fmt-btn" data-oact="fmt-body" data-val="bold" aria-pressed="' + ui.composeFmt.bold + '" title="Vet" aria-label="Vet"><strong>B</strong></button>' +
                '<button type="button" class="outlook-fmt-btn" data-oact="fmt-body" data-val="italic" aria-pressed="' + ui.composeFmt.italic + '" title="Cursief" aria-label="Cursief"><em>I</em></button>' +
                '<button type="button" class="outlook-fmt-btn" data-oact="fmt-body" data-val="underline" aria-pressed="' + ui.composeFmt.underline + '" title="Onderstrepen" aria-label="Onderstrepen"><u>U</u></button>' +
                '<span class="outlook-fmt-sep" aria-hidden="true"></span>' +
                '<button type="button" class="outlook-fmt-btn outlook-fmt-btn--wide" data-oact="fmt-body" data-val="bullet" title="Opsommingsteken invoegen" aria-label="Opsommingsteken invoegen">• Lijst</button>' +
                ((ui.composeFmt.bold || ui.composeFmt.italic || ui.composeFmt.underline)
                  ? '<span class="outlook-fmt-active-pill" data-ofmt-indicator="true">' + [ui.composeFmt.bold ? 'Vet' : '', ui.composeFmt.italic ? 'Cursief' : '', ui.composeFmt.underline ? 'Onderstreept' : ''].filter(Boolean).join(' · ') + '</span>'
                  : '') +
                '<span class="outlook-fmt-hint">Ctrl+Enter om te verzenden</span>' +
              '</div>' +
              '<textarea id="ol-body" class="outlook-compose-body' + (ui.composeFmt.bold ? ' is-bold' : '') + (ui.composeFmt.italic ? ' is-italic' : '') + (ui.composeFmt.underline ? ' is-underline' : '') + '" data-oinput="body" placeholder="Typ hier je zakelijke e-mailbericht (Geachte...,)..." aria-label="Berichttekst">' + escapeHtml(state.compose.body) + '</textarea>' +
              (state.compose.useSignature
                ? '<div class="outlook-sig-preview" data-osig-preview="true">--<br>' + escapeHtml(sigText) + '</div>'
                : '') +
            '</div>' +
            '<div class="outlook-field"><label for="ol-sig">Handtekening (Instellingen):</label><input id="ol-sig" type="text" class="sim-input" data-oinput="signature" value="' + escapeHtml(state.signature) + '" placeholder="Met vriendelijke groet, [Naam] — Stagiair MBO Westpoort"></div>' +
          '</div>'
        );
      }

      if (state.activeView === 'calendar') {
        const activeDate = ui.evDate || (state.events[0] && state.events[0].date) || '2026-06-15';
        const eventsHtml = state.events.map(function (ev) {
          return (
            '<div class="outlook-event-card">' +
              '<strong>' + escapeHtml(ev.title) + '</strong><br>' +
              '<span>' + escapeHtml(ev.date) + ' om ' + escapeHtml(ev.time) + ' · ' + escapeHtml(ev.room || 'Geen ruimte') + '</span>' +
              (ev.teamsLink ? ' <span class="sim-badge sim-badge--ok">Teams-link</span>' : '') +
              (ev.recurring ? ' <span class="sim-badge">Terugkerend</span>' : '') +
            '</div>'
          );
        }).join('');
        const busyChipsHtml = state.events.map(function (ev) {
          return '<span class="outlook-slot-chip">Bezet: ' + escapeHtml(ev.date) + ' · ' + escapeHtml(ev.time) + '</span>';
        }).join('');
        const timelineHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
        const timelineHtml = timelineHours.map(function (hr) {
          const hrPrefix = hr.slice(0, 2);
          const matching = state.events.filter(function (ev) {
            const dateOk = !ev.date || ev.date === activeDate;
            return dateOk && String(ev.time || '').slice(0, 2) === hrPrefix;
          });
          const isPicked = ui.evTime === hr;
          const slotBody = matching.length > 0
            ? matching.map(function (ev) {
                return '<button type="button" class="ol-cal-ev ol-cal-slot-btn ol-cal-slot-btn--busy" data-oact="pick-slot" data-val="' + hr + '" data-busy="true" title="Bezet door ' + escapeHtml(ev.title) + '"><strong>' + escapeHtml(ev.title) + '</strong><span>' + escapeHtml(ev.time) + ' · ' + escapeHtml(ev.room || 'Geen ruimte') + (ev.teamsLink ? ' · Teams' : '') + '</span></button>';
              }).join('')
            : '<button type="button" class="ol-cal-free ol-cal-slot-btn ol-cal-slot-btn--free' + (isPicked ? ' is-selected' : '') + '" data-oact="pick-slot" data-val="' + hr + '" aria-pressed="' + isPicked + '" title="Klik om tijdslot ' + hr + ' te kiezen">' + (isPicked ? '✓ Gekozen tijdslot (' + hr + ')' : 'Beschikbaar — klik om ' + hr + ' te kiezen') + '</button>';
          return '<div class="ol-cal-row' + (matching.length > 0 ? ' is-busy' : '') + '"><span class="ol-cal-hour">' + hr + '</span><div class="ol-cal-cell">' + slotBody + '</div></div>';
        }).join('');

        return (
          '<div class="outlook-pane">' +
            '<div class="ol-cal-head">' +
              '<h3 style="margin:0;">Agenda &amp; Vergadering plannen</h3>' +
              '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
                '<button type="button" class="sim-btn" data-oact="toggle-sched-assist" aria-pressed="' + Boolean(ui.schedAssistOpen) + '" aria-expanded="' + Boolean(ui.schedAssistOpen) + '">' + ico('calendar') + '<span>Planningsassistent</span></button>' +
                '<span class="ol-cal-datepill">' + escapeHtml(formatDutchDate(activeDate)) + ' · Werkweek</span>' +
              '</div>' +
            '</div>' +
            renderSchedulingAssistant(activeDate) +
            '<div class="ol-cal-timeline" role="region" aria-label="Outlook dagplanning">' + timelineHtml + '</div>' +
            '<div class="outlook-calendar-grid">' + eventsHtml + '</div>' +
            '<div class="outlook-slot-row" aria-label="Bezette tijdsloten">' +
              '<strong style="font-size:12px;">Bezette tijdsloten (vermijd dubbel boeken):</strong>' +
              busyChipsHtml +
            '</div>' +
            '<div class="outlook-form-grid" style="margin-top:8px;">' +
              '<div class="outlook-field"><label for="ol-ev-title">Titel afspraak / vergadering:</label><input id="ol-ev-title" type="text" class="sim-input" data-oinput="ev-title" value="' + escapeHtml(ui.evTitle) + '" placeholder="Bijv. Voortgangsgesprek BPV"></div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                '<input type="date" class="sim-input" data-oinput="ev-date" value="' + escapeHtml(activeDate) + '" aria-label="Datum">' +
                '<input type="time" class="sim-input" data-oinput="ev-time" value="' + escapeHtml(ui.evTime || '10:00') + '" aria-label="Tijd">' +
                '<select class="sim-select" data-oinput="ev-room" aria-label="Vergaderruimte">' +
                  '<option value=""' + (ui.evRoom === '' ? ' selected' : '') + '>Geen fysieke ruimte</option>' +
                  '<option value="Vergaderruimte IJ"' + (ui.evRoom === 'Vergaderruimte IJ' ? ' selected' : '') + '>Vergaderruimte IJ</option>' +
                  '<option value="Lokaal B2.04"' + (ui.evRoom === 'Lokaal B2.04' ? ' selected' : '') + '>Lokaal B2.04</option>' +
                  '<option value="Online (Teams)"' + (ui.evRoom === 'Online (Teams)' ? ' selected' : '') + '>Online (Teams)</option>' +
                '</select>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
                '<label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;"><input type="checkbox" data-oinput="ev-teams"' + (ui.evTeams ? ' checked' : '') + '> Microsoft Teams-vergadering toevoegen</label>' +
                '<label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;"><input type="checkbox" data-oinput="ev-rec"' + (ui.evRec ? ' checked' : '') + '> Wekelijks herhalen</label>' +
                '<button type="button" class="sim-btn sim-btn--primary" data-oact="add-event">Afspraak opslaan</button>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<strong>Agenda delen (machtigingen):</strong>' +
              '<button type="button" class="sim-btn" data-oact="share-cal" data-val="busy" aria-pressed="' + (state.sharedCalendarAccess === 'busy') + '">Alleen bezet/beschikbaar</button>' +
              '<button type="button" class="sim-btn" data-oact="share-cal" data-val="details" aria-pressed="' + (state.sharedCalendarAccess === 'details') + '">Alle details weergeven</button>' +
              '<button type="button" class="sim-btn" data-oact="share-cal" data-val="editor" aria-pressed="' + (state.sharedCalendarAccess === 'editor') + '">Bewerker (gedeeld)</button>' +
            '</div>' +
          '</div>'
        );
      }

      if (state.activeView === 'rules') {
        const rulesList = state.rules.map(function (r) {
          return '<div class="word-inspect-item"><span>Als onderwerp/afzender bevat <strong>"' + escapeHtml(r.condition) + '"</strong> → Verplaats naar <strong>' + escapeHtml(folderDisplayLabel(r.targetFolder)) + '</strong></span><span class="sim-badge sim-badge--ok">Actief</span></div>';
        }).join('');
        const folderOpts = state.folders.map(function (f) {
          return '<option value="' + escapeHtml(f) + '">' + escapeHtml(folderDisplayLabel(f)) + '</option>';
        }).join('');
        return (
          '<div class="outlook-pane">' +
            '<h3 style="margin:0;">Postvakregels (Automatisch ordenen)</h3>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
              '<input type="text" class="sim-input" data-oinput="rule-cond" placeholder="Trefwoord of afzender (bijv. factuur / stage)" aria-label="Regelvoorwaarde">' +
              '<select class="sim-select" data-oinput="rule-folder" aria-label="Doelmap voor regel">' + folderOpts + '</select>' +
              '<button type="button" class="sim-btn sim-btn--primary" data-oact="add-rule">Regel aanmaken &amp; uitvoeren</button>' +
            '</div>' +
            (rulesList || '<p style="margin:0;color:var(--roc-slate);">Nog geen actieve postvakregels.</p>') +
          '</div>'
        );
      }

      if (state.activeView === 'contacts') {
        const tasksListHtml = state.tasks.length > 0
          ? '<div class="outlook-task-list" role="list" aria-label="Opvolgtaken">' +
              state.tasks.map(function (t, idx) {
                const done = Boolean(ui.taskDone[idx]);
                return (
                  '<label class="outlook-task-item' + (done ? ' is-done' : '') + '" role="listitem">' +
                    '<input type="checkbox" data-otask-idx="' + idx + '"' + (done ? ' checked' : '') + '>' +
                    '<span>' + escapeHtml(t) + '</span>' +
                  '</label>'
                );
              }).join('') +
            '</div>'
          : '<p style="margin:4px 0 0;color:var(--roc-slate);">Nog geen taken</p>';
        return (
          '<div class="outlook-pane">' +
            '<h3 style="margin:0;">Contactgroepen &amp; Taken</h3>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<input type="text" class="sim-input" data-oinput="group-name" placeholder="Naam contactgroep (bijv. Projectteam Westpoort)" aria-label="Contactgroep">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-oact="add-group">Contactgroep maken</button>' +
            '</div>' +
            '<div><strong>Groepen:</strong> ' + (state.contactGroups.map(escapeHtml).join(', ') || 'Nog geen groepen') + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<input type="text" class="sim-input" data-oinput="task-title" placeholder="Nieuwe opvolgtaak..." aria-label="Nieuwe taak">' +
              '<button type="button" class="sim-btn" data-oact="add-task">Taak toevoegen</button>' +
            '</div>' +
            '<div><strong>Taken (' + state.tasks.length + '):</strong>' + tasksListHtml + '</div>' +
          '</div>'
        );
      }

      // Mail view
      const q = String(ui.searchQuery || '').trim().toLowerCase();
      const folderEmails = syncSelectedEmail();
      const sel = folderEmails.find(function (e) { return e.id === state.selectedEmailId; }) || folderEmails[0] || null;

      const pivotBarHtml =
        '<div class="outlook-list-head">' +
          '<button type="button" class="outlook-pivot-btn' + (ui.inboxPivot === 'focused' ? ' is-active' : '') + '" data-oact="inbox-pivot" data-val="focused" aria-pressed="' + (ui.inboxPivot === 'focused') + '">Prioriteit</button>' +
          '<button type="button" class="outlook-pivot-btn' + (ui.inboxPivot === 'other' ? ' is-active' : '') + '" data-oact="inbox-pivot" data-val="other" aria-pressed="' + (ui.inboxPivot === 'other') + '">Overige</button>' +
        '</div>' +
        '<div class="outlook-date-group" aria-hidden="true">' + (q ? 'Zoekresultaten voor “' + escapeHtml(ui.searchQuery) + '”' : 'Vandaag') + '</div>';

      const emptyListMsg = q
        ? 'Geen berichten gevonden voor "' + escapeHtml(ui.searchQuery) + '".'
        : (state.activeFolder.toLowerCase() === 'inbox' && ui.inboxPivot === 'other'
          ? 'Geen berichten in Overige. Belangrijke berichten staan in Prioriteit.'
          : 'Geen berichten in map "' + escapeHtml(folderDisplayLabel(state.activeFolder)) + '".');

      const listHtml = pivotBarHtml + (folderEmails.length > 0
        ? folderEmails.map(function (e, idx) {
            const isSel = sel && sel.id === e.id;
            const isUnread = !ui.readIds[e.id] && !isSel;
            const snippet = String(e.body || '').replace(/\s+/g, ' ').trim().slice(0, 68);
            const avTone = e.isPhishing ? 'outlook-msg-avatar--warn' : 'outlook-msg-avatar--' + (idx % 4);
            const isExtMsg = isExternalEmailObj(e);
            return (
              '<button type="button" class="outlook-msg-item' + (isSel ? ' is-selected' : '') + (isUnread ? ' is-unread' : '') + '" draggable="true" data-drag-email="' + escapeHtml(e.id) + '" data-email-id="' + escapeHtml(e.id) + '" title="Sleep naar een map links of klik om te openen">' +
                '<span class="outlook-msg-avatar ' + avTone + '" aria-hidden="true">' + escapeHtml(senderInitials(e.from)) + '</span>' +
                '<span class="outlook-msg-item__body">' +
                  '<span class="outlook-msg-item__top">' +
                    '<span class="outlook-msg-item__sender">' + escapeHtml(e.from) + '</span>' +
                    '<span class="outlook-msg-item__time">' + (isExtMsg ? '<span class="ol-extern-badge">[Extern]</span> ' : '') + (e.attachment ? ico('attach') + ' ' : '') + (e.flagged ? ico('flag') + ' ' : '') + fakeMailTime(idx) + '</span>' +
                  '</span>' +
                  '<strong class="outlook-msg-item__subj">' + escapeHtml(e.subject) + '</strong>' +
                  '<span class="outlook-msg-item__snippet">' + escapeHtml(snippet) + (snippet.length >= 68 ? '…' : '') + '</span>' +
                  (e.category || e.flagged || e.phishingReported
                    ? '<span class="outlook-msg-item__tags">' +
                        (e.category ? '<span class="sim-badge"><span class="outlook-cat-dot" style="background:' + getCategoryColor(e.category) + ';" aria-hidden="true"></span>' + escapeHtml(e.category) + '</span> ' : '') +
                        (e.flagged ? '<span class="sim-badge sim-badge--warn">Vlag</span> ' : '') +
                        (e.phishingReported ? '<span class="sim-badge sim-badge--ok">Phishing gemeld</span>' : '') +
                      '</span>'
                    : '') +
                '</span>' +
              '</button>'
            );
          }).join('')
        : '<div class="outlook-pane">' + emptyListMsg + '</div>');

      const defaultMoveFolder = state.folders.find(function (f) {
        return f.toLowerCase() !== state.activeFolder.toLowerCase();
      }) || state.folders[0] || '';
      const moveOpts = state.folders.map(function (f) {
        const isDef = f === defaultMoveFolder;
        return '<option value="' + escapeHtml(f) + '"' + (isDef ? ' selected' : '') + '>' + escapeHtml(folderDisplayLabel(f)) + '</option>';
      }).join('');

      const replyDraftHtml = (ui.replyDraft && sel && ui.replyDraft.emailId === sel.id)
        ? '<div class="outlook-reply-banner" role="region" aria-label="Inline antwoorden">' +
            '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;margin-bottom:6px;">' +
              '<span><strong>' + (ui.replyDraft.mode === 'reply-all' ? 'Allen beantwoorden' : 'Beantwoorden') + '</strong> aan: ' + escapeHtml(ui.replyDraft.to) + ' · <em>' + escapeHtml(ui.replyDraft.subject) + '</em></span>' +
            '</div>' +
            '<textarea class="outlook-compose-body" style="min-height:84px;border:1px solid #bfdbfe;border-radius:6px;margin-bottom:6px;" data-oinput="reply-body" placeholder="Typ hier je antwoordbericht..." aria-label="Antwoordtekst">' + escapeHtml(ui.replyDraft.body) + '</textarea>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<button type="button" class="sim-btn sim-btn--primary" data-oact="send-reply">Antwoord verzenden</button>' +
              '<button type="button" class="sim-btn" data-oact="cancel-reply">Sluiten</button>' +
            '</div>' +
          '</div>'
        : '';

      const selIdx = sel ? folderEmails.findIndex(function (e) { return e.id === sel.id; }) : 0;
      const inspectLink = sel ? extractInspectableLink(sel) : '';
      const inspectLinkHtml = inspectLink
        ? '<div class="outlook-link-strip">' +
            '<button type="button" class="sim-btn outlook-phish-link" data-oact="inspect-link" data-val="' + escapeHtml(inspectLink) + '" title="Werkelijke bestemming: ' + escapeHtml(inspectLink) + '">' +
              '<span>Koppeling in bericht bekijken</span>' +
              '<span class="outlook-phish-link__url">Werkelijke bestemming: ' + escapeHtml(inspectLink) + '</span>' +
            '</button>' +
          '</div>'
        : '';
      const categoryPickerHtml = sel
        ? OUTLOOK_CATEGORIES.map(function (cat) {
            const isActive = sel.category === cat.id;
            return '<button type="button" class="sim-btn outlook-cat-btn" data-oact="category" data-val="' + cat.id + '" aria-pressed="' + isActive + '" title="Categorie ' + cat.label + ' toewijzen">' +
              '<span class="outlook-cat-dot" style="background:' + cat.color + ';" aria-hidden="true"></span>' +
              '<span>' + (cat.id === 'Belangrijk' ? 'Categorie: Belangrijk' : cat.label) + '</span>' +
            '</button>';
          }).join('')
        : '';

      const selIsExternal = isExternalEmailObj(sel);
      const isAttPreviewOpen = Boolean(sel && sel.attachment && ui.previewAttKey === (sel.id + '::' + sel.attachment));
      const detailHtml = sel
        ? '<div class="outlook-pane outlook-reading-pane">' +
            '<h3 class="outlook-reading-subj">' + escapeHtml(sel.subject) + '</h3>' +
            (selIsExternal
              ? '<div class="ol-mailtip" role="note"><span class="ol-extern-badge">[Extern]</span><span>Externe ontvanger — controleer bijlagen en gebruik BCC bij meerdere externe geadresseerden (AVG).</span></div>'
              : '') +
            '<div class="outlook-reading-header">' +
              '<div class="outlook-reading-sender">' +
                '<span class="outlook-avatar" aria-hidden="true">' + escapeHtml(senderInitials(sel.from)) + '</span>' +
                '<div class="outlook-reading-meta">' +
                  '<strong>' + escapeHtml(sel.from) + (selIsExternal ? ' <span class="ol-extern-badge">[Extern]</span>' : '') + '</strong>' +
                  '<span class="outlook-reading-to">Aan: Jij (student@rocva.nl) · ' + fakeMailTime(Math.max(0, selIdx)) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="outlook-reading-quick">' +
                '<button type="button" class="sim-btn" data-oact="reply" data-val="reply" title="Beantwoorden (Ctrl+R)">' + ico('reply') + '<span>Beantwoorden</span></button>' +
                '<button type="button" class="sim-btn" data-oact="reply" data-val="reply-all" title="Allen beantwoorden (Ctrl+Shift+R)">' + ico('replyAll') + '<span>Allen</span></button>' +
                '<button type="button" class="sim-btn" data-oact="forward" title="Doorsturen">' + ico('forward') + '<span>Doorsturen</span></button>' +
                (sel.attachment
                  ? '<button type="button" class="sim-btn outlook-att-chip" data-oact="preview-att" data-val="' + escapeHtml(sel.attachment) + '" aria-expanded="' + isAttPreviewOpen + '" title="Bijlage-voorvertoning tonen">' + ico('attach') + '<span>' + escapeHtml(sel.attachment) + '</span></button>' +
                    '<button type="button" class="sim-btn outlook-att-open-btn" data-oact="open-att" title="Bijlage direct openen"><span>Openen</span></button>'
                  : '') +
              '</div>' +
            '</div>' +
            renderAttachmentPreviewCard(sel) +
            (sel.headersVisible
              ? '<div class="outlook-headers-card" role="region" aria-label="E-mailheaders"><div class="outlook-headers-card__title">' + ico('shield') + ' <strong>Berichtkoptekst (Internetheaders)</strong></div><code>Return-Path: ' + escapeHtml(sel.returnPath) + '</code><code>SPF / DKIM: <strong class="' + (sel.isPhishing ? 'ol-hdr-fail' : 'ol-hdr-pass') + '">' + (sel.isPhishing ? 'FAIL (verdacht domein!)' : 'PASS') + '</strong></code></div>'
              : '') +
            '<p class="outlook-reading-body">' + escapeHtml(sel.body) + '</p>' +
            inspectLinkHtml +
            replyDraftHtml +
            '<div class="outlook-reading-actions">' +
              '<div class="outlook-reading-actions__row">' +
                '<button type="button" class="sim-btn" data-oact="flag" aria-pressed="' + sel.flagged + '">' + ico('flag') + '<span>Opvolgvlag</span></button>' +
                categoryPickerHtml +
                '<div class="outlook-move-group">' +
                  '<select class="sim-select" data-oinput="move-folder" aria-label="Verplaats bericht naar map">' + moveOpts + '</select>' +
                  '<button type="button" class="sim-btn" data-oact="move-email">' + ico('move') + '<span>Verplaatsen naar map</span></button>' +
                '</div>' +
              '</div>' +
              '<div class="outlook-reading-security" role="group" aria-label="Beveiligingsacties">' +
                '<span class="outlook-reading-security__lbl">' + ico('shield') + ' <span>Beveiliging</span></span>' +
                '<button type="button" class="sim-btn" data-oact="headers" aria-pressed="' + sel.headersVisible + '">' + ico('search') + '<span>Headers inspecteren</span></button>' +
                '<button type="button" class="sim-btn sim-btn--danger" data-oact="report-phishing">' + ico('shield') + '<span>Phishing melden</span></button>' +
                '<button type="button" class="sim-btn" data-oact="escalate"><span>Melden bij ICT-beveiliging</span></button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '<div class="outlook-pane">Selecteer een bericht om te lezen of klik op "+ Nieuwe e-mail".</div>';

      const mailGridCls = 'outlook-mail-grid' + (ui.readingPane === 'bottom' ? ' outlook-mail-grid--bottom' : ui.readingPane === 'off' ? ' outlook-mail-grid--off' : '');
      return '<div class="' + mailGridCls + '"><div class="outlook-msg-list">' + listHtml + '</div>' + (ui.readingPane === 'off' ? '' : detailHtml) + '</div>';
    }

    function ribbonDrop(id, label, menuHtml, iconName) {
      const isOpen = ui.openMenu === id;
      return (
        '<div class="ribbon-drop">' +
          '<button type="button" class="ribbon-drop-btn" data-odrop="' + id + '" aria-haspopup="menu" aria-expanded="' + isOpen + '">' +
            (iconName ? ico(iconName) : '') + '<span>' + label + '</span><span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>' +
          (isOpen ? '<div class="ribbon-menu" role="menu" aria-label="' + escapeHtml(label) + '">' + menuHtml + '</div>' : '') +
        '</div>'
      );
    }

    function renderFileMenuBody() {
      return (
        '<div class="ribbon-menu__section">Bestand — Account &amp; Postvak</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="compose"><span class="ribbon-menu__item-text"><span>+ Nieuwe e-mail opstellen</span><span class="ribbon-menu__sub">E-mail en handtekening instellen</span></span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="rules"><span class="ribbon-menu__item-text"><span>Regels en waarschuwingen beheren</span><span class="ribbon-menu__sub">Automatische postvakregels</span></span></button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="calendar"><span class="ribbon-menu__item-text"><span>Agenda delen &amp; machtigingen</span><span class="ribbon-menu__sub">Bezet/beschikbaar of details</span></span></button>'
      );
    }

    function renderFileMenu(hasOpen) {
      const isOpen = ui.openMenu === 'top-file';
      return (
        '<button type="button" class="sim-ribbon-tab sim-ribbon-tab--file" data-odrop="top-file" aria-haspopup="menu" aria-expanded="' + isOpen + '"' + (hasOpen ? ' data-has-open-step="true" title="Bestand — hier staat een openstaande opdrachtstap"' : '') + '>Bestand' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + ' <span class="ribbon-drop-caret" aria-hidden="true">▾</span></button>'
      );
    }

    function renderOutlookTopDropdown(tabId) {
      const sel = state.emails.find(function (e) { return e.id === state.selectedEmailId; }) || null;
      if (tabId === 'map') {
        return (
          '<div class="ribbon-menu__section">Ga naar e-mailmap</div>' +
          state.folders.map(function (f) {
            const isAct = state.activeFolder.toLowerCase() === f.toLowerCase();
            return '<button type="button" class="ribbon-menu__item' + (isAct ? ' is-selected' : '') + '" role="menuitem" data-ofolder="' + escapeHtml(f) + '"><span>' + escapeHtml(folderDisplayLabel(f)) + '</span>' + (isAct ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
          }).join('') +
          '<div class="ribbon-menu__divider"></div>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="focus-new-folder"><span>+ Nieuwe map maken…</span></button>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="rules"><span>Postvakregels beheren…</span></button>'
        );
      }
      if (tabId === 'beeld') {
        return (
          '<div class="ribbon-menu__section">Leesvenster (Indeling)</div>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'right' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="right"><span>Rechts (Standaard)</span>' + (ui.readingPane === 'right' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'bottom' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="bottom"><span>Onder</span>' + (ui.readingPane === 'bottom' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'off' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="off"><span>Uit (Alleen berichtenlijst)</span>' + (ui.readingPane === 'off' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<div class="ribbon-menu__divider"></div>' +
          '<div class="ribbon-menu__section">Vensters &amp; Onderdelen</div>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="toggle-folders"><span>Mappenvenster weergeven</span>' + (ui.showFolders ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="calendar"><span>Agenda openen</span>' + (state.activeView === 'calendar' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="contacts"><span>Contacten &amp; Taken</span>' + (state.activeView === 'contacts' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>'
        );
      }
      return (
        '<div class="ribbon-menu__section">Bericht &amp; Reageren</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oview="compose"><span>+ Nieuwe e-mail opstellen</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="reply" data-val="reply"><span>Beantwoorden</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="reply" data-val="reply-all"><span>Allen beantwoorden</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="forward"><span>Doorsturen</span></button>' +
        '<div class="ribbon-menu__divider"></div>' +
        '<div class="ribbon-menu__section">Labels &amp; Veiligheid</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="flag"><span>Opvolgvlag</span>' + (sel && sel.flagged ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        OUTLOOK_CATEGORIES.map(function (cat) {
          return '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="category" data-val="' + cat.id + '"><span><span class="outlook-cat-dot" style="background:' + cat.color + ';" aria-hidden="true"></span>Categorie: ' + cat.label + '</span>' + (sel && sel.category === cat.id ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        }).join('') +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="headers"><span>Headers inspecteren</span>' + (sel && sel.headersVisible ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="report-phishing"><span>Phishing melden</span></button>'
      );
    }

    function renderRibbon() {
      const sel = state.emails.find(function (e) { return e.id === state.selectedEmailId; }) || null;
      if (ui.ribbonTab === 'map') {
        const folderJumpMenu = '<div class="ribbon-menu__section">Ga naar e-mailmap</div>' + state.folders.map(function (f) {
          return '<button type="button" class="ribbon-menu__item' + (state.activeFolder.toLowerCase() === f.toLowerCase() ? ' is-selected' : '') + '" role="menuitem" data-ofolder="' + escapeHtml(f) + '"><span>' + escapeHtml(folderDisplayLabel(f)) + '</span>' + (state.activeFolder.toLowerCase() === f.toLowerCase() ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        }).join('');
        return (
          '<div class="sim-toolbar ol-ribbon" role="toolbar" aria-label="Outlook Map-werkbalk">' +
            '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
              ribbonDrop('jumpfolder', 'Map openen: ' + folderDisplayLabel(state.activeFolder), folderJumpMenu, 'folder') +
              '<button type="button" class="sim-btn" data-oact="focus-new-folder">' + ico('folder') + '<span>+ Nieuwe map</span></button>' +
            '</div><span class="sim-toolbar-group__label">Mappen</span></div>' +
            '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
              '<button type="button" class="sim-btn" data-oview="rules">' + ico('rules') + '<span>Postvakregels beheren</span></button>' +
            '</div><span class="sim-toolbar-group__label">Opschonen &amp; Regels</span></div>' +
          '</div>'
        );
      }

      if (ui.ribbonTab === 'beeld') {
        const rpMenu =
          '<div class="ribbon-menu__section">Leesvenster (Indeling)</div>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'right' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="right"><span>Rechts (Standaard)</span>' + (ui.readingPane === 'right' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'bottom' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="bottom"><span>Onder</span>' + (ui.readingPane === 'bottom' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
          '<button type="button" class="ribbon-menu__item' + (ui.readingPane === 'off' ? ' is-selected' : '') + '" role="menuitem" data-oact="reading-pane" data-val="off"><span>Uit (Alleen berichtenlijst)</span>' + (ui.readingPane === 'off' ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        const folderPaneMenu =
          '<div class="ribbon-menu__section">Mappenvenster</div>' +
          '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="toggle-folders"><span>Mappenvenster weergeven</span>' + (ui.showFolders ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        const rpLabel = ui.readingPane === 'bottom' ? 'Onder' : ui.readingPane === 'off' ? 'Uit' : 'Rechts';
        return (
          '<div class="sim-toolbar ol-ribbon" role="toolbar" aria-label="Outlook Beeld-werkbalk">' +
            '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
              ribbonDrop('readpane', 'Leesvenster: ' + rpLabel, rpMenu, 'layout') +
              ribbonDrop('folderpane', 'Mappenvenster', folderPaneMenu, 'folder') +
            '</div><span class="sim-toolbar-group__label">Indeling</span></div>' +
            '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
              '<button type="button" class="sim-btn" data-oview="mail" aria-pressed="' + (state.activeView === 'mail') + '">' + ico('mail') + '<span>Postvak</span></button>' +
              '<button type="button" class="sim-btn" data-oview="calendar" aria-pressed="' + (state.activeView === 'calendar') + '">' + ico('calendar') + '<span>Agenda</span></button>' +
              '<button type="button" class="sim-btn" data-oview="contacts" aria-pressed="' + (state.activeView === 'contacts') + '">' + ico('contacts') + '<span>Contacten &amp; Taken</span></button>' +
            '</div><span class="sim-toolbar-group__label">Onderdelen</span></div>' +
          '</div>'
        );
      }

      // Default 'start' ribbon tab
      const moveMenu = '<div class="ribbon-menu__section">Verplaatsen naar map</div>' + state.folders.map(function (f) {
        return '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="move-direct" data-val="' + escapeHtml(f) + '"><span>' + escapeHtml(folderDisplayLabel(f)) + '</span></button>';
      }).join('');
      const labelsMenu =
        '<div class="ribbon-menu__section">Labels &amp; Opvolging</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="flag"><span>Opvolgvlag aan/uit</span>' + (sel && sel.flagged ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        OUTLOOK_CATEGORIES.map(function (cat) {
          return '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="category" data-val="' + cat.id + '"><span><span class="outlook-cat-dot" style="background:' + cat.color + ';" aria-hidden="true"></span>Categorie: ' + cat.label + '</span>' + (sel && sel.category === cat.id ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>';
        }).join('');
      const secMenu =
        '<div class="ribbon-menu__section">Beveiliging &amp; Phishing</div>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="headers"><span>E-mailheaders inspecteren</span>' + (sel && sel.headersVisible ? '<span class="ribbon-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="report-phishing"><span>Phishing melden</span></button>' +
        '<button type="button" class="ribbon-menu__item" role="menuitem" data-oact="escalate"><span>Melden bij ICT-beveiliging</span></button>';
      return (
        '<div class="sim-toolbar ol-ribbon" role="toolbar" aria-label="Outlook Start-werkbalk">' +
          '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
            '<button type="button" class="sim-btn sim-btn--primary" data-oview="compose">' + ico('compose') + '<span>+ Nieuwe e-mail</span></button>' +
          '</div><span class="sim-toolbar-group__label">Nieuw</span></div>' +
          '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
            '<button type="button" class="sim-btn" data-oact="reply" data-val="reply" title="Beantwoorden (Ctrl+R)">' + ico('reply') + '<span>Beantwoorden</span></button>' +
            '<button type="button" class="sim-btn" data-oact="reply" data-val="reply-all" title="Allen beantwoorden">' + ico('replyAll') + '<span>Allen</span></button>' +
            '<button type="button" class="sim-btn" data-oact="forward" title="Doorsturen">' + ico('forward') + '<span>Doorsturen</span></button>' +
          '</div><span class="sim-toolbar-group__label">Reageren</span></div>' +
          '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
            ribbonDrop('move', 'Verplaatsen', moveMenu, 'move') +
            '<button type="button" class="sim-btn" data-oview="rules">' + ico('rules') + '<span>Regels</span></button>' +
          '</div><span class="sim-toolbar-group__label">Verplaatsen</span></div>' +
          '<div class="sim-toolbar-group"><div class="sim-toolbar-group__row">' +
            ribbonDrop('labels', 'Labels', labelsMenu, 'tag') +
            ribbonDrop('security', 'Beveiliging', secMenu, 'shield') +
          '</div><span class="sim-toolbar-group__label">Labels &amp; Veiligheid</span></div>' +
        '</div>'
      );
    }

    function renderContextMenu() {
      if (!ui.contextMenu) return '';
      const em = state.emails.find(function (e) { return e.id === ui.contextMenu.emailId; });
      if (!em) return '';
      const moveTargets = state.folders.filter(function (f) {
        const fl = f.toLowerCase();
        return fl !== em.folder.toLowerCase() && fl !== 'verzonden' && fl !== 'ongewenst';
      }).slice(0, 3);
      const moveItemsHtml = moveTargets.map(function (f) {
        return '<button type="button" class="office-ctx-item" role="menuitem" data-octx="move" data-val="' + escapeHtml(f) + '"><span>Verplaatsen naar ' + escapeHtml(folderDisplayLabel(f)) + '</span></button>';
      }).join('');
      const ctxCatHtml = OUTLOOK_CATEGORIES.map(function (cat) {
        return '<button type="button" class="office-ctx-item" role="menuitem" data-octx="category" data-val="' + cat.id + '"><span>' + (em.category === cat.id ? '✓ ' : '') + 'Categorie: ' + cat.label + '</span></button>';
      }).join('');
      return (
        '<div class="office-ctx-menu" role="menu" aria-label="Outlook berichtmenu" style="left:' + ui.contextMenu.x + 'px;top:' + ui.contextMenu.y + 'px;">' +
          '<div class="office-ctx-header">Berichtacties</div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-octx="reply" data-val="reply"><span>Beantwoorden</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-octx="reply" data-val="reply-all"><span>Allen beantwoorden</span></button>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-octx="forward"><span>Doorsturen</span></button>' +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item" role="menuitem" data-octx="flag"><span>' + (em.flagged ? '✓ ' : '') + 'Opvolgvlag</span></button>' +
          ctxCatHtml +
          '<button type="button" class="office-ctx-item" role="menuitem" data-octx="headers"><span>' + (em.headersVisible ? '✓ ' : '') + 'Headers inspecteren</span></button>' +
          (moveItemsHtml ? '<div class="office-ctx-divider"></div>' + moveItemsHtml : '') +
          '<div class="office-ctx-divider"></div>' +
          '<button type="button" class="office-ctx-item office-ctx-item--danger" role="menuitem" data-octx="report-phishing"><span>Phishing melden</span></button>' +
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
      const ribbonTabs = [
        { id: 'start', label: 'Start' },
        { id: 'map', label: 'Map' },
        { id: 'beeld', label: 'Beeld' },
      ];
      const openTabs = getOpenTabsForMission(state, cfg);
      const ribbonTabsHtml = renderFileMenu(Boolean(openTabs.file)) + ribbonTabs.map(function (rt) {
        const menuId = 'top-' + rt.id;
        const isOpen = ui.openMenu === menuId;
        const hasOpen = Boolean(openTabs[rt.id]);
        return (
          '<button type="button" class="sim-ribbon-tab" role="tab" aria-selected="' + (ui.ribbonTab === rt.id) + '" aria-haspopup="menu" aria-expanded="' + isOpen + '" data-ortab="' + rt.id + '"' + (hasOpen ? ' data-has-open-step="true" title="' + escapeHtml(rt.label) + ' — hier staat een openstaande opdrachtstap"' : '') + '>' +
            '<span>' + rt.label + '</span>' + (hasOpen ? '<span class="sim-tab-dot" aria-hidden="true"></span>' : '') + '<span class="ribbon-drop-caret" aria-hidden="true">▾</span>' +
          '</button>'
        );
      }).join('');

      let topMenuPortalHtml = '';
      if (ui.openMenu === 'top-file') {
        topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-odrop=&quot;top-file&quot;]" role="menu" aria-label="Bestand menu">' + renderFileMenuBody() + '</div>';
      } else if (ui.openMenu && ui.openMenu.indexOf('top-') === 0) {
        const openTabId = ui.openMenu.slice(4);
        const tabMeta = ribbonTabs.find(function (x) { return x.id === openTabId; });
        if (tabMeta) {
          topMenuPortalHtml = '<div class="ribbon-menu ribbon-menu--topbar" data-top-trigger="[data-ortab=&quot;' + escapeHtml(openTabId) + '&quot;]" role="menu" aria-label="' + escapeHtml(tabMeta.label) + ' menu">' + renderOutlookTopDropdown(openTabId) + '</div>';
        }
      }

      const railItems = [
        { id: 'mail', icon: ico('mail'), label: 'E-mail' },
        { id: 'calendar', icon: ico('calendar'), label: 'Agenda' },
        { id: 'contacts', icon: ico('contacts'), label: 'Personen' },
        { id: 'rules', icon: ico('rules'), label: 'Regels' },
      ];
      const railHtml =
        '<nav class="outlook-app-rail" aria-label="Outlook-navigatiebalk">' +
          railItems.map(function (it) {
            const active = state.activeView === it.id || (it.id === 'mail' && state.activeView === 'compose');
            return '<button type="button" class="outlook-rail-btn' + (active ? ' is-active' : '') + '" data-oview="' + it.id + '" aria-pressed="' + active + '" title="' + it.label + '" aria-label="' + it.label + '">' + it.icon + '</button>';
          }).join('') +
        '</nav>';

      const foldersHtml = state.folders.map(function (f) {
        const cnt = state.emails.filter(function (e) { return e.folder.toLowerCase() === f.toLowerCase(); }).length;
        return '<button type="button" class="outlook-folder-btn' + (state.activeFolder.toLowerCase() === f.toLowerCase() ? ' is-active' : '') + '" data-ofolder="' + escapeHtml(f) + '" data-drop-ofolder="' + escapeHtml(f) + '"><span class="outlook-folder-btn__lbl">' + folderIcon(f) + ' <span>' + escapeHtml(folderDisplayLabel(f)) + '</span></span><span class="sim-badge">' + cnt + '</span></button>';
      }).join('');

      const viewTitleSuffix = state.activeView === 'calendar'
        ? 'Agenda'
        : state.activeView === 'contacts'
          ? 'Contacten & Taken'
          : state.activeView === 'rules'
            ? 'Postvakregels'
            : folderDisplayLabel(state.activeFolder);

      containerEl.innerHTML =
        '<div class="sim-app" data-outlook-root="true" tabindex="-1" style="--sim-app-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="sim-titlebar">' +
            '<div class="sim-titlebar__left">' +
              '<span class="sim-titlebar__title">' + DISPLAY_NAME + ' — ' + escapeHtml(viewTitleSuffix) + '</span>' +
            '</div>' +
            '<div class="sim-titlebar__meta">' +
              '<label class="sim-titlebar__search outlook-title-search">' +
                ico('search') +
                '<input type="search" class="outlook-search-input" data-oinput="mail-search" value="' + escapeHtml(ui.searchQuery) + '" placeholder="Zoeken (Ctrl+E)" aria-label="Zoeken in e-mailberichten">' +
              '</label>' +
              '<span class="sim-profile-badge" aria-hidden="true">MBO</span>' +
            '</div>' +
          '</div>' +
          '<div class="sim-ribbon-bar">' +
            '<div class="sim-ribbon-tabs" role="tablist" aria-label="Outlook-lint">' + ribbonTabsHtml + '</div>' +
            topMenuPortalHtml +
          '</div>' +
          renderRibbon() +
          '<div class="outlook-shell outlook-shell--with-rail' + (!ui.showFolders ? ' outlook-shell--no-folders' : '') + '">' +
            railHtml +
            (ui.showFolders
              ? '<aside class="outlook-folders" aria-label="E-mailmappen">' +
                  '<div class="outlook-folders__head">Favorieten &amp; Mappen</div>' +
                  foldersHtml +
                  '<div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;">' +
                    '<input type="text" class="sim-input" data-oinput="new-folder" placeholder="Nieuwe map..." aria-label="Nieuwe mapnaam">' +
                    '<button type="button" class="sim-btn" data-oact="add-folder">+ Map maken</button>' +
                  '</div>' +
                '</aside>'
              : '') +
            '<div class="outlook-main">' + renderMainView() + '</div>' +
          '</div>' +
          renderContextMenu() +
          '<div class="sim-statusbar">' +
            '<span>Map: ' + escapeHtml(folderDisplayLabel(state.activeFolder)) + ' · Items: ' + state.emails.filter(function (e) { return e.folder.toLowerCase() === state.activeFolder.toLowerCase(); }).length + ' · Leesvenster: ' + (ui.readingPane === 'bottom' ? 'Onder' : ui.readingPane === 'off' ? 'Uit' : 'Rechts') + '</span>' +
            '<span>' + (state.signature ? 'Handtekening ingesteld · ' : '') + '+ Nieuwe e-mail (of Ctrl+N in desktop-Outlook) · Ctrl+R Beantwoorden · Ctrl+E Zoeken · Verbonden met Microsoft Exchange</span>' +
          '</div>' +
        '</div>';

      wireEvents();
      if (ui.focusReply) {
        ui.focusReply = false;
        const repEl = containerEl.querySelector('[data-oinput="reply-body"]');
        if (repEl) repEl.focus();
      } else if (ui.focusSearch) {
        ui.focusSearch = false;
        const srchEl = containerEl.querySelector('[data-oinput="mail-search"]');
        if (srchEl) {
          srchEl.focus();
          const len = srchEl.value.length;
          const s = typeof ui.searchSelStart === 'number' ? Math.min(ui.searchSelStart, len) : len;
          const e = typeof ui.searchSelEnd === 'number' ? Math.min(ui.searchSelEnd, len) : s;
          srchEl.setSelectionRange(s, e);
        }
        ui.searchSelStart = null;
        ui.searchSelEnd = null;
      } else if (ui.focusEvTitle) {
        ui.focusEvTitle = false;
        const evEl = containerEl.querySelector('[data-oinput="ev-title"]');
        if (evEl) evEl.focus();
      } else if (ui.focusSignature) {
        ui.focusSignature = false;
        const sigEl = containerEl.querySelector('[data-oinput="signature"]');
        if (sigEl) sigEl.focus();
      }
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-outlook-root="true"]');

      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.ribbon-menu');
        const appRect = rootApp.getBoundingClientRect();
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          menuEl.classList.remove('ribbon-menu--right');
          menuEl.style.left = '';
          menuEl.style.right = '';
          const trigSel = menuEl.getAttribute('data-top-trigger');
          if (trigSel && menuEl.parentElement) {
            const trigEl = containerEl.querySelector(trigSel);
            if (trigEl) {
              const tRect = trigEl.getBoundingClientRect();
              const pRect = menuEl.parentElement.getBoundingClientRect();
              const desiredLeft = Math.max(6, Math.round(tRect.left - pRect.left));
              menuEl.style.left = desiredLeft + 'px';
            }
          }
          const mRect = menuEl.getBoundingClientRect();
          if (mRect.right > appRect.right - 6) {
            menuEl.classList.add('ribbon-menu--right');
            menuEl.style.left = '';
            const rRect = menuEl.getBoundingClientRect();
            if (rRect.left < appRect.left + 6) {
              menuEl.classList.remove('ribbon-menu--right');
              const pRect = menuEl.parentElement ? menuEl.parentElement.getBoundingClientRect() : appRect;
              menuEl.style.left = Math.round(appRect.left + 6 - pRect.left) + 'px';
              menuEl.style.maxWidth = Math.max(200, Math.round(appRect.width - 12)) + 'px';
            }
          }
        }
      }

      const dropBtns = containerEl.querySelectorAll('[data-odrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-odrop');
          ui.contextMenu = null;
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const rTabBtns = containerEl.querySelectorAll('[data-ortab]');
      for (let i = 0; i < rTabBtns.length; i += 1) {
        rTabBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const tid = this.getAttribute('data-ortab');
          const menuId = 'top-' + tid;
          ui.contextMenu = null;
          if (ui.ribbonTab !== tid) {
            ui.ribbonTab = tid;
            ui.openMenu = null;
          } else {
            ui.openMenu = ui.openMenu === menuId ? null : menuId;
          }
          render();
        });
      }

      const vBtns = containerEl.querySelectorAll('[data-oview]');
      for (let i = 0; i < vBtns.length; i += 1) {
        vBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeView = this.getAttribute('data-oview');
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        });
      }

      const fBtns = containerEl.querySelectorAll('[data-ofolder]');
      for (let i = 0; i < fBtns.length; i += 1) {
        fBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeFolder = this.getAttribute('data-ofolder');
          state.activeView = 'mail';
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.replyDraft = null;
          syncSelectedEmail();
          render();
        });
        fBtns[i].addEventListener('dragover', function (ev) {
          ev.preventDefault();
          if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
          this.classList.add('is-drop-target');
        });
        fBtns[i].addEventListener('dragleave', function () {
          this.classList.remove('is-drop-target');
        });
        fBtns[i].addEventListener('drop', function (ev) {
          ev.preventDefault();
          this.classList.remove('is-drop-target');
          const eid = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || state.selectedEmailId;
          const destFolder = this.getAttribute('data-drop-ofolder');
          const em = state.emails.find(function (e) { return e.id === eid; });
          if (em && destFolder) {
            em.folder = destFolder;
            ui.contextMenu = null;
            syncSelectedEmail();
            sync('Bericht "' + em.subject + '" naar map "' + folderDisplayLabel(destFolder) + '" gesleept.', 'success');
          }
        });
      }

      const eBtns = containerEl.querySelectorAll('[data-email-id]');
      for (let i = 0; i < eBtns.length; i += 1) {
        eBtns[i].addEventListener('click', function () {
          const eid = this.getAttribute('data-email-id');
          state.selectedEmailId = eid;
          ui.readIds[eid] = true;
          ui.contextMenu = null;
          ui.replyDraft = null;
          render();
        });
        eBtns[i].addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const eid = this.getAttribute('data-email-id');
          state.selectedEmailId = eid;
          const rect = rootApp ? rootApp.getBoundingClientRect() : containerEl.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 250)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 290)));
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), emailId: eid };
          render();
        });
        eBtns[i].addEventListener('dragstart', function (ev) {
          const eid = this.getAttribute('data-drag-email');
          state.selectedEmailId = eid;
          ui.contextMenu = null;
          if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', eid);
            ev.dataTransfer.effectAllowed = 'move';
          }
        });
      }

      const ctxBtns = containerEl.querySelectorAll('[data-octx]');
      for (let i = 0; i < ctxBtns.length; i += 1) {
        ctxBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-octx');
          const val = this.getAttribute('data-val');
          const eid = (ui.contextMenu && ui.contextMenu.emailId) || state.selectedEmailId;
          const em = state.emails.find(function (e) { return e.id === eid; });
          ui.contextMenu = null;
          if (!em) {
            render();
            return;
          }
          if (act === 'reply') {
            if (em.isPhishing) {
              recordErr('Beantwoord nooit een phishingmail! Meld deze als phishing.');
              render();
              return;
            }
            const expectsSingle = Object.keys((cfg && cfg.checks) || {}).some(function (k) {
              const r = cfg.checks[k];
              return r && r.type === 'emailReplied' && r.mode === 'reply' && (!r.emailId || r.emailId === em.id);
            });
            em.replied = true;
            em.replyMode = val;
            ui.replyDraft = {
              emailId: em.id,
              mode: val || 'reply',
              to: val === 'reply-all' ? em.from + '; team@rocva.nl' : em.from,
              subject: em.subject.indexOf('Re:') === 0 ? em.subject : 'Re: ' + em.subject,
              body: '',
            };
            ui.focusReply = true;
            state.activeView = 'mail';
            if (val === 'reply-all' && expectsSingle) {
              sync();
              recordErr('Let op: je kiest "Allen beantwoorden" terwijl alleen de afzender een antwoord nodig heeft. In echte Microsoft Outlook veroorzaakt dit onnodige mailstromen (reply-all storm) en kan het gevoelige informatie naar het hele team lekken. Gebruik "Beantwoorden".');
              return;
            }
            sync(val === 'reply-all' ? 'Allen beantwoord via contextmenu.' : 'Beantwoord via contextmenu.');
          } else if (act === 'forward') {
            openForwardCompose(em);
          } else if (act === 'flag') {
            em.flagged = !em.flagged;
            sync(em.flagged ? 'Opvolgvlag geplaatst via contextmenu.' : 'Opvolgvlag verwijderd.');
          } else if (act === 'category') {
            em.category = val || 'Belangrijk';
            sync('Kleurcategorie "' + em.category + '" toegepast via contextmenu.');
          } else if (act === 'headers') {
            em.headersVisible = !em.headersVisible;
            sync(em.headersVisible ? 'E-mailheaders geopend: controleer Return-Path en SPF/DKIM.' : 'Headers verborgen.');
          } else if (act === 'move' && val) {
            em.folder = val;
            syncSelectedEmail();
            sync('Bericht verplaatst naar map "' + folderDisplayLabel(val) + '" via contextmenu.', 'success');
          } else if (act === 'report-phishing') {
            if (!em.isPhishing) {
              recordErr('Dit is een legitieme zakelijke e-mail van ' + em.from + ', geen phishing! Controleer altijd het echte afzenderdomein (Return-Path) en of er sprake is van druk, verdachte links of ongevraagde bijlagen voordat je een collega-mail meldt.');
              render();
              return;
            }
            em.phishingReported = true;
            em.folder = 'Ongewenst';
            syncSelectedEmail();
            sync('Goed gezien! Phishingmail gemeld via contextmenu en verplaatst naar Ongewenst.', 'success');
          }
        });
      }

      function hideAllAutocompleteInPlace() {
        const acLists = containerEl.querySelectorAll('.ol-autocomplete');
        for (let a = 0; a < acLists.length; a += 1) {
          if (acLists[a].style) acLists[a].style.display = 'none';
          acLists[a].innerHTML = '';
        }
      }

      function updateComposeMailTipInPlace() {
        const tipEl = containerEl.querySelector('[data-role="ol-compose-mailtip"]');
        if (!tipEl || !tipEl.style) return;
        const show = hasExternalRecipient(state.compose.to, state.compose.cc, state.compose.bcc);
        tipEl.style.display = show ? 'flex' : 'none';
      }

      function applyAutocompleteChoice(field, pickedEmail) {
        const inp = containerEl.querySelector('[data-oinput="' + field + '"]');
        if (!inp || !pickedEmail) return;
        const parsed = parseTrailingRecipientToken(inp.value);
        const nextVal = parsed.prefix + pickedEmail;
        inp.value = nextVal;
        state.compose[field] = nextVal;
        hideAllAutocompleteInPlace();
        updateComposeMailTipInPlace();
        if (typeof inp.focus === 'function') {
          inp.focus();
        }
        if (typeof inp.setSelectionRange === 'function') {
          inp.setSelectionRange(nextVal.length, nextVal.length);
        }
      }

      function updateAutocompleteInPlace(field, inpEl) {
        const acEl = containerEl.querySelector('[data-role="ol-autocomplete-' + field + '"]');
        if (!acEl || !inpEl) return;
        const parsed = parseTrailingRecipientToken(inpEl.value);
        const needle = parsed.token.toLowerCase();
        if (!needle) {
          if (acEl.style) acEl.style.display = 'none';
          acEl.innerHTML = '';
          return;
        }
        const usedMap = {};
        if (parsed.prefix) {
          const prevParts = parsed.prefix.split(/[;,]/);
          for (let p = 0; p < prevParts.length; p += 1) {
            const addr = extractEmailAddress(prevParts[p]).toLowerCase();
            if (addr) usedMap[addr] = true;
          }
        }
        const contacts = getDirectoryContacts();
        const matches = contacts.filter(function (c) {
          const emLow = c.email.toLowerCase();
          if (usedMap[emLow]) return false;
          return emLow.indexOf(needle) !== -1 || c.name.toLowerCase().indexOf(needle) !== -1;
        }).slice(0, 6);

        if (matches.length === 0 || (matches.length === 1 && matches[0].email.toLowerCase() === needle)) {
          if (acEl.style) acEl.style.display = 'none';
          acEl.innerHTML = '';
          return;
        }

        acEl.innerHTML = matches.map(function (c) {
          return (
            '<button type="button" class="ol-autocomplete__item" role="option" data-ol-ac-field="' + escapeHtml(field) + '" data-ol-ac-email="' + escapeHtml(c.email) + '">' +
              '<span class="ol-autocomplete__main">' +
                '<strong>' + escapeHtml(c.name) + '</strong>' +
                '<span class="ol-autocomplete__addr">&lt;' + escapeHtml(c.email) + '&gt;</span>' +
              '</span>' +
              (c.external ? '<span class="ol-extern-badge">[Extern]</span>' : '') +
            '</button>'
          );
        }).join('');
        if (acEl.style) acEl.style.display = 'flex';

        const items = acEl.querySelectorAll('[data-ol-ac-email]');
        for (let k = 0; k < items.length; k += 1) {
          items[k].addEventListener('mousedown', function (ev) {
            ev.preventDefault();
          });
          items[k].addEventListener('click', function (ev) {
            ev.stopPropagation();
            applyAutocompleteChoice(
              this.getAttribute('data-ol-ac-field') || field,
              this.getAttribute('data-ol-ac-email') || '',
            );
          });
        }
      }

      if (rootApp) {
        rootApp.addEventListener('click', function () {
          hideAllAutocompleteInPlace();
          if (ui.contextMenu || ui.openMenu) {
            ui.contextMenu = null;
            ui.openMenu = null;
            render();
          }
        });
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && (ui.contextMenu || ui.openMenu || ui.replyDraft)) {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.replyDraft = null;
            render();
            return;
          }
          const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
          const isInputEl = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(ev.target && ev.target.isContentEditable);
          if (ev.key === 'Insert' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !isInputEl) {
            const sel = state.emails.find(function (e) { return e.id === state.selectedEmailId; }) || null;
            if (sel) {
              ev.preventDefault();
              sel.flagged = !sel.flagged;
              sync(sel.flagged ? 'Opvolgvlag geplaatst op dit bericht (Insert).' : 'Opvolgvlag verwijderd (Insert).');
            }
            return;
          }
          const mod = ev.ctrlKey || ev.metaKey;
          if (!mod) return;
          const k = String(ev.key || '').toLowerCase();
          if (k === 'e' && !ev.altKey) {
            ev.preventDefault();
            state.activeView = 'mail';
            ui.focusSearch = true;
            render();
            return;
          }
          if (ev.key === 'Enter') {
            if (state.activeView === 'compose') {
              ev.preventDefault();
              const sendBtn = containerEl.querySelector('[data-oact="send-mail"]');
              if (sendBtn) sendBtn.click();
              return;
            }
            if (ui.replyDraft) {
              ev.preventDefault();
              const sendRep = containerEl.querySelector('[data-oact="send-reply"]');
              if (sendRep) sendRep.click();
              return;
            }
          }
          const isComposeBody = tag === 'textarea' && state.activeView === 'compose' && ev.target && typeof ev.target.getAttribute === 'function' && ev.target.getAttribute('data-oinput') === 'body';
          if (isComposeBody && !ev.altKey && (k === 'b' || k === 'i' || k === 'u')) {
            ev.preventDefault();
            const fmtMap = { b: 'bold', i: 'italic', u: 'underline' };
            const fmtNames = { bold: 'Vet', italic: 'Cursief', underline: 'Onderstrepen' };
            const fmtKey = fmtMap[k];
            ui.composeFmt[fmtKey] = !ui.composeFmt[fmtKey];
            render();
            const nextBody = containerEl.querySelector('[data-oinput="body"]');
            if (nextBody) nextBody.focus();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Berichtopmaak: ' + fmtNames[fmtKey] + (ui.composeFmt[fmtKey] ? ' ingeschakeld.' : ' uitgeschakeld.'), 'info');
            }
            return;
          }
          if (isInputEl) return;
          if (!ev.altKey && (k === '1' || k === '2' || k === '3')) {
            ev.preventDefault();
            ui.contextMenu = null;
            ui.openMenu = null;
            state.activeView = k === '1' ? 'mail' : k === '2' ? 'calendar' : 'contacts';
            render();
            if (api && typeof api.showFeedback === 'function') {
              const viewNames = { mail: 'E-mail', calendar: 'Agenda', contacts: 'Personen' };
              api.showFeedback('Weergave gewijzigd naar ' + viewNames[state.activeView] + ' (Ctrl+' + k + ').', 'info');
            }
            return;
          }
          if (k === 'n') {
            ev.preventDefault();
            state.activeView = 'compose';
            render();
          } else if (k === 'r') {
            ev.preventDefault();
            const repBtn = containerEl.querySelector('[data-oact="reply"][data-val="' + (ev.shiftKey ? 'reply-all' : 'reply') + '"]');
            if (repBtn) repBtn.click();
          }
        });
      }

      const searchEl = containerEl.querySelector('[data-oinput="mail-search"]');
      if (searchEl) {
        searchEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
        searchEl.addEventListener('input', function () {
          ui.searchQuery = this.value;
          ui.searchSelStart = typeof this.selectionStart === 'number' ? this.selectionStart : this.value.length;
          ui.searchSelEnd = typeof this.selectionEnd === 'number' ? this.selectionEnd : ui.searchSelStart;
          if (state.activeView !== 'mail') state.activeView = 'mail';
          syncSelectedEmail();
          ui.focusSearch = true;
          render();
        });
        searchEl.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && ui.searchQuery) {
            ev.preventDefault();
            ui.searchQuery = '';
            ui.searchSelStart = 0;
            ui.searchSelEnd = 0;
            syncSelectedEmail();
            ui.focusSearch = true;
            render();
          }
        });
      }

      const taskChks = containerEl.querySelectorAll('[data-otask-idx]');
      for (let ti = 0; ti < taskChks.length; ti += 1) {
        taskChks[ti].addEventListener('change', function () {
          const idx = this.getAttribute('data-otask-idx');
          ui.taskDone[idx] = Boolean(this.checked);
          render();
        });
      }

      // Persist compose field changes + live address book autocomplete & [Extern] MailTip
      const composeFields = ['to', 'cc', 'bcc', 'subject', 'body'];
      composeFields.forEach(function (field) {
        const el = containerEl.querySelector('[data-oinput="' + field + '"]');
        if (el) {
          const isRecipientField = field === 'to' || field === 'cc' || field === 'bcc';
          if (isRecipientField) {
            el.addEventListener('click', function (ev) {
              ev.stopPropagation();
            });
            el.addEventListener('focus', function () {
              const others = ['to', 'cc', 'bcc'];
              for (let o = 0; o < others.length; o += 1) {
                if (others[o] !== field) {
                  const otherAc = containerEl.querySelector('[data-role="ol-autocomplete-' + others[o] + '"]');
                  if (otherAc && otherAc.style) {
                    otherAc.style.display = 'none';
                    otherAc.innerHTML = '';
                  }
                }
              }
              updateAutocompleteInPlace(field, this);
            });
            el.addEventListener('keydown', function (ev) {
              const acEl = containerEl.querySelector('[data-role="ol-autocomplete-' + field + '"]');
              const isOpen = Boolean(acEl && acEl.style && acEl.style.display !== 'none' && acEl.innerHTML);
              if (!isOpen) return;
              if (ev.key === 'Escape') {
                ev.preventDefault();
                ev.stopPropagation();
                hideAllAutocompleteInPlace();
              } else if (ev.key === 'Tab' && !ev.shiftKey) {
                const firstBtn = acEl.querySelector('[data-ol-ac-email]');
                if (firstBtn) {
                  ev.preventDefault();
                  applyAutocompleteChoice(field, firstBtn.getAttribute('data-ol-ac-email') || '');
                }
              }
            });
          }
          el.addEventListener('input', function () {
            state.compose[field] = this.value;
            if (isRecipientField) {
              updateComposeMailTipInPlace();
              updateAutocompleteInPlace(field, this);
            }
          });
        }
      });
      const replyBodyEl = containerEl.querySelector('[data-oinput="reply-body"]');
      if (replyBodyEl && ui.replyDraft) {
        replyBodyEl.addEventListener('input', function () {
          if (ui.replyDraft) ui.replyDraft.body = this.value;
        });
      }
      const sigEl = containerEl.querySelector('[data-oinput="signature"]');
      if (sigEl) {
        sigEl.addEventListener('input', function () {
          state.signature = this.value;
          const prevEl = containerEl.querySelector('[data-osig-preview="true"]');
          if (prevEl) {
            prevEl.textContent = '--\n' + (this.value.trim() || 'Met vriendelijke groet, Student — MBO College Westpoort');
          }
        });
        sigEl.addEventListener('change', function () {
          state.signature = this.value.trim();
          const res = evaluateMission(state, cfg);
          if (api && typeof api.updateChecklist === 'function') {
            api.updateChecklist(res.statusMap);
          }
          if (api && typeof api.showFeedback === 'function') {
            api.showFeedback('E-mailhandtekening opgeslagen.', 'info');
          }
          if (res.allPassed && !completed) {
            completed = true;
            if (api && typeof api.completeMission === 'function') {
              api.completeMission({
                summary: cfg.completionSummary || 'Uitstekend gewerkt in Microsoft Outlook! Alle e-mail-, agenda- en veiligheidstaken zijn afgerond.',
              });
            }
          }
        });
      }

      const evTitleInp = containerEl.querySelector('[data-oinput="ev-title"]');
      if (evTitleInp) {
        evTitleInp.addEventListener('input', function () {
          ui.evTitle = this.value;
        });
      }
      const evDateInp = containerEl.querySelector('[data-oinput="ev-date"]');
      if (evDateInp) {
        evDateInp.addEventListener('change', function () {
          if (this.value) {
            ui.evDate = this.value;
            render();
          }
        });
      }
      const evTimeInp = containerEl.querySelector('[data-oinput="ev-time"]');
      if (evTimeInp) {
        evTimeInp.addEventListener('input', function () {
          if (this.value) ui.evTime = this.value;
        });
        evTimeInp.addEventListener('change', function () {
          if (this.value) ui.evTime = this.value;
        });
      }
      const evRoomSel = containerEl.querySelector('[data-oinput="ev-room"]');
      if (evRoomSel) {
        evRoomSel.addEventListener('change', function () {
          ui.evRoom = this.value;
        });
      }
      const evTeamsChk = containerEl.querySelector('[data-oinput="ev-teams"]');
      if (evTeamsChk) {
        evTeamsChk.addEventListener('change', function () {
          ui.evTeams = Boolean(this.checked);
        });
      }
      const evRecChk = containerEl.querySelector('[data-oinput="ev-rec"]');
      if (evRecChk) {
        evRecChk.addEventListener('change', function () {
          ui.evRec = Boolean(this.checked);
        });
      }

      const enterMap = [
        { inp: 'new-folder', act: 'add-folder' },
        { inp: 'rule-cond', act: 'add-rule' },
        { inp: 'group-name', act: 'add-group' },
        { inp: 'task-title', act: 'add-task' },
        { inp: 'ev-title', act: 'add-event' },
      ];
      for (let eIdx = 0; eIdx < enterMap.length; eIdx += 1) {
        const pair = enterMap[eIdx];
        const inpEl = containerEl.querySelector('[data-oinput="' + pair.inp + '"]');
        if (inpEl) {
          inpEl.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              const targetBtn = containerEl.querySelector('[data-oact="' + pair.act + '"]');
              if (targetBtn) targetBtn.click();
            }
          });
        }
      }

      const actBtns = containerEl.querySelectorAll('[data-oact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-oact');
          const val = this.getAttribute('data-val');
          const sel = state.emails.find(function (e) { return e.id === state.selectedEmailId; });
          ui.openMenu = null;
          ui.contextMenu = null;

          if (act === 'inbox-pivot') {
            ui.inboxPivot = val === 'other' ? 'other' : 'focused';
            syncSelectedEmail();
            render();
          } else if (act === 'discard-draft') {
            state.compose = { to: '', cc: '', bcc: '', subject: '', body: '', attachment: '', useSignature: state.compose.useSignature };
            ui.composeFmt = { bold: false, italic: false, underline: false };
            state.activeView = 'mail';
            sync('Concept verwijderd.');
          } else if (act === 'restore-draft' && ui.lastDraft) {
            state.compose = cloneDeep(ui.lastDraft);
            sync('Vorige concept hersteld. Vul de ontbrekende onderdelen aan en verzend opnieuw.', 'info');
          } else if (act === 'toggle-sched-assist') {
            ui.schedAssistOpen = !ui.schedAssistOpen;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback(ui.schedAssistOpen ? 'Planningsassistent geopend (08:00–16:00). Klik op een vrij groen tijdslot om direct een tijd te kiezen.' : 'Planningsassistent gesloten.', 'info');
            }
          } else if (act === 'attach-pick') {
            state.compose.attachment = val || '';
            sync(state.compose.attachment ? 'Bijlage "' + state.compose.attachment + '" toegevoegd.' : 'Bijlage verwijderd.');
          } else if (act === 'pick-slot' && val) {
            const isBusy = this.getAttribute('data-busy') === 'true';
            const activeDate = ui.evDate || (state.events[0] && state.events[0].date) || '2026-06-15';
            if (isBusy) {
              const hrPrefix = val.slice(0, 2);
              const busyEv = state.events.find(function (e) {
                const dateOk = !e.date || e.date === activeDate;
                return dateOk && String(e.time || '').slice(0, 2) === hrPrefix;
              });
              const evDesc = busyEv ? '"' + busyEv.title + '" (' + busyEv.time + ')' : val;
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Tijdslot ' + val + ' is al bezet door ' + evDesc + '. Kies een vrij tijdslot (Beschikbaar) om dubbel boeken te voorkomen.', 'info');
              }
              return;
            }
            ui.evTime = val;
            ui.focusEvTitle = true;
            render();
            if (api && typeof api.showFeedback === 'function') {
              api.showFeedback('Vrij tijdslot ' + val + ' gekozen. Vul nu de titel in en klik op Afspraak opslaan.', 'info');
            }
          } else if (act === 'inspect-link' && sel) {
            const dest = val || extractInspectableLink(sel);
            if (sel.isPhishing) {
              recordErr('Pas op! Klik nooit op verdachte links in een phishingmail (werkelijke bestemming: ' + dest + '). Controleer altijd eerst het domein en de e-mailheaders en meld het bericht als phishing!');
              return;
            }
            sync('Koppeling gecontroleerd: ' + dest + ' (veilig zakelijk domein).', 'info');
          } else if (act === 'fmt-body') {
            const bodyEl = containerEl.querySelector('[data-oinput="body"]');
            if (val === 'bold' || val === 'italic' || val === 'underline') {
              ui.composeFmt[val] = !ui.composeFmt[val];
              const fmtNames = { bold: 'Vet', italic: 'Cursief', underline: 'Onderstrepen' };
              render();
              const nextBody = containerEl.querySelector('[data-oinput="body"]');
              if (nextBody) nextBody.focus();
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Berichtopmaak: ' + fmtNames[val] + (ui.composeFmt[val] ? ' ingeschakeld.' : ' uitgeschakeld.'), 'info');
              }
            } else if (val === 'bullet' && bodyEl) {
              const cur = bodyEl.value || '';
              const s = typeof bodyEl.selectionStart === 'number' ? bodyEl.selectionStart : cur.length;
              const e = typeof bodyEl.selectionEnd === 'number' ? bodyEl.selectionEnd : cur.length;
              const picked = cur.slice(s, e);
              const inserted = (s > 0 && cur.charAt(s - 1) !== '\n' ? '\n' : '') + '• ' + (picked || '');
              const nextVal = cur.slice(0, s) + inserted + cur.slice(e);
              bodyEl.value = nextVal;
              state.compose.body = nextVal;
              bodyEl.focus();
              const caret = s + inserted.length;
              bodyEl.setSelectionRange(caret, caret);
            }
          } else if (act === 'reading-pane') {
            ui.readingPane = val === 'bottom' || val === 'off' ? val : 'right';
            state.activeView = 'mail';
            sync('Leesvenster ingesteld op: ' + (ui.readingPane === 'bottom' ? 'Onder' : ui.readingPane === 'off' ? 'Uit' : 'Rechts') + '.');
          } else if (act === 'toggle-folders') {
            ui.showFolders = !ui.showFolders;
            sync(ui.showFolders ? 'Mappenvenster zichtbaar gemaakt.' : 'Mappenvenster verborgen.');
          } else if (act === 'focus-new-folder') {
            ui.showFolders = true;
            render();
            const nfInp = containerEl.querySelector('[data-oinput="new-folder"]');
            if (nfInp) nfInp.focus();
          } else if (act === 'move-direct' && sel && val) {
            sel.folder = val;
            syncSelectedEmail();
            sync('Bericht verplaatst naar map "' + folderDisplayLabel(val) + '" via lintmenu.', 'success');
          } else if (act === 'add-folder') {
            const inp = containerEl.querySelector('[data-oinput="new-folder"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een mapnaam in.');
              return;
            }
            const exists = state.folders.some(function (f) {
              return f.toLowerCase() === nm.toLowerCase();
            });
            if (exists) {
              sync('Map "' + nm + '" bestaat al in je postvak.', 'info');
              return;
            }
            state.folders.push(nm);
            sync('Map "' + nm + '" aangemaakt.');
          } else if (act === 'attach') {
            state.compose.attachment = state.compose.attachment ? '' : (cfg.defaultAttachment || 'Urenformulier.pdf');
            sync(state.compose.attachment ? 'Bijlage "' + state.compose.attachment + '" toegevoegd.' : 'Bijlage verwijderd.');
          } else if (act === 'toggle-sig') {
            const sigInp = containerEl.querySelector('[data-oinput="signature"]');
            if (sigInp && sigInp.value.trim()) state.signature = sigInp.value.trim();
            const hasSigRule = Object.keys((cfg && cfg.checks) || {}).some(function (k) {
              const r = cfg.checks[k];
              return r && r.type === 'signatureConfigured';
            });
            if (!state.signature) {
              if (hasSigRule) {
                ui.focusSignature = true;
                sync('Vul eerst je eigen zakelijke handtekening in bij "Handtekening (Instellingen)" onderaan en klik daarna op Handtekening invoegen.', 'info');
                return;
              }
              state.signature = 'Met vriendelijke groet, Student — MBO College Westpoort';
            }
            state.compose.useSignature = !state.compose.useSignature;
            sync(state.compose.useSignature ? 'Zakelijke handtekening ingevoegd.' : 'Handtekening uitgezet.');
          } else if (act === 'send-mail') {
            const toVal = state.compose.to.trim();
            const ccVal = state.compose.cc.trim();
            const bccVal = state.compose.bcc.trim();
            const subjVal = state.compose.subject.trim();
            const bodyVal = state.compose.body.trim();
            const sigInp = containerEl.querySelector('[data-oinput="signature"]');
            if (sigInp && sigInp.value.trim()) state.signature = sigInp.value.trim();

            if (!toVal && !ccVal && !bccVal) {
              recordErr('Vul minimaal een ontvanger in bij Aan of BCC voordat je verzendt.');
              return;
            }
            if (!subjVal) {
              recordErr('Een zakelijke e-mail moet altijd een duidelijk onderwerp bevatten.');
              return;
            }
            // AVG bulk check: multiple visible recipients across Aan + CC when BCC is required
            const requiresBccRule = Boolean(cfg.enforceBccForExternal) || Object.keys((cfg && cfg.checks) || {}).some(function (k) {
              const r = cfg.checks[k];
              return r && (r.type === 'sentMail' || r.type === 'sentEmail') && r.requireBcc === true;
            });
            if (requiresBccRule && checkAvgBccViolation(toVal, ccVal, bccVal)) {
              recordErr('AVG-waarschuwing: zet externe ontvangers in het veld BCC (niet in Aan of CC) zodat e-mailadressen niet voor anderen zichtbaar zijn!');
              return;
            }
            const sentMsg = {
              to: toVal, cc: ccVal, bcc: bccVal, subject: subjVal,
              body: bodyVal, attachment: state.compose.attachment, useSignature: state.compose.useSignature,
            };
            state.sentMessages.push(sentMsg);
            state.emails.push({
              id: 'sent_' + state.sentMessages.length,
              folder: 'Verzonden',
              from: 'jij@student.rocva.nl',
              returnPath: 'jij@student.rocva.nl',
              subject: subjVal,
              body: bodyVal + (state.compose.useSignature ? '\n\n' + state.signature : ''),
              attachment: state.compose.attachment,
              phishingLink: '',
              isPhishing: false, phishingReported: false, category: '', flagged: false, replied: false, replyMode: '', headersVisible: false,
            });
            ui.lastDraft = cloneDeep(sentMsg);

            // Diagnostic coaching: inspect open sentMail checks so students know what is still missing
            const missingReasons = [];
            const pushMissing = function (txt) {
              if (missingReasons.indexOf(txt) === -1) missingReasons.push(txt);
            };
            const checksObj = (cfg && cfg.checks) || {};
            const checkKeys = Object.keys(checksObj);
            for (let ci = 0; ci < checkKeys.length; ci += 1) {
              const r = checksObj[checkKeys[ci]];
              if (!r || (r.type !== 'sentMail' && r.type !== 'sentEmail')) continue;
              if (evaluateSingleRule(state, r)) continue;
              if (r.toIncludes && sentMsg.to.toLowerCase().indexOf(String(r.toIncludes).toLowerCase()) === -1) {
                pushMissing('ontvanger met "' + r.toIncludes + '" in Aan');
              }
              if (r.requireBcc && sentMsg.bcc.trim().length === 0) {
                pushMissing('ontvangers in het veld BCC');
              }
              if (r.subjectIncludes && sentMsg.subject.toLowerCase().indexOf(String(r.subjectIncludes).toLowerCase()) === -1) {
                pushMissing('trefwoord "' + r.subjectIncludes + '" in het onderwerp');
              }
              if (r.bodyMinLength && sentMsg.body.trim().length < Number(r.bodyMinLength)) {
                pushMissing('minimaal ' + Number(r.bodyMinLength) + ' tekens zakelijke berichttekst');
              }
              if (r.requireAttachment && !sentMsg.attachment) {
                pushMissing('de vereiste bijlage');
              }
              if (r.requireSignature && !(sentMsg.useSignature && state.signature.trim().length >= 5)) {
                pushMissing('een ingestelde én ingevoegde zakelijke handtekening');
              }
            }

            if (missingReasons.length > 0) {
              // Keep compose open with draft intact so the student can fix immediately
              state.compose = cloneDeep(sentMsg);
              state.activeView = 'compose';
              sync('Je e-mail is verzonden, maar mist nog: ' + missingReasons.join(', ') + '. Vul dit hieronder direct aan (je concept blijft open) en klik opnieuw op Verzenden.', 'info');
            } else {
              state.compose = { to: '', cc: '', bcc: '', subject: '', body: '', attachment: '', useSignature: state.compose.useSignature };
              state.activeView = 'mail';
              sync('E-mail succesvol verzonden!', 'success');
            }
          } else if (act === 'preview-att' && sel && sel.attachment) {
            const targetKey = sel.id + '::' + sel.attachment;
            ui.previewAttKey = ui.previewAttKey === targetKey ? '' : targetKey;
            render();
          } else if (act === 'save-att-onedrive' && sel && sel.attachment) {
            const attName = sel.attachment;
            if (sel.isPhishing || isDangerousAttachmentName(attName)) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('Geblokkeerd door Microsoft Defender SmartScreen: sla verdachte macro- of uitvoerbare bijlagen (' + attName + ') niet op in OneDrive.', 'warning');
              }
              return;
            }
            const targetKey = sel.id + '::' + attName;
            ui.savedAttachments[targetKey] = true;
            sync('Bijlage "' + attName + '" veilig opgeslagen in OneDrive — ROC van Amsterdam.', 'success');
          } else if (act === 'open-att' && sel) {
            const isMacroAtt = /\.(docm|xlsm|pptm)$/i.test(sel.attachment);
            if (sel.isPhishing || /\.(exe|js|bat|scr|zip|docm|xlsm|pptm|vbs|msi)$/i.test(sel.attachment)) {
              recordErr(
                'Gevaarlijk! Open nooit een verdachte bijlage (' + sel.attachment + ')' +
                (isMacroAtt
                  ? '. Office-bestanden met macro\'s (.docm, .xlsm, .pptm) kunnen verborgen schadelijke code uitvoeren zodra je "Inhoud inschakelen" klikt.'
                  : '. Uitvoerbare bestanden (.exe, .js, .bat, .scr, .vbs, .msi), macro-bestanden (.docm, .xlsm, .pptm) of onbekende archieven (.zip) kunnen ransomware of malware installeren op het werknetwerk.') +
                ' Meld het bericht als phishing!'
              );
              return;
            }
            sync('Veilige bijlage "' + sel.attachment + '" geopend.');
          } else if (act === 'headers' && sel) {
            sel.headersVisible = !sel.headersVisible;
            sync(sel.headersVisible ? 'E-mailheaders geopend: controleer Return-Path en SPF/DKIM.' : 'Headers verborgen.');
          } else if (act === 'report-phishing' && sel) {
            if (!sel.isPhishing) {
              recordErr('Dit is een legitieme zakelijke e-mail van ' + sel.from + ', geen phishing! Controleer altijd het echte afzenderdomein (Return-Path) en of er sprake is van druk, verdachte links of ongevraagde bijlagen voordat je een collega-mail meldt.');
              return;
            }
            sel.phishingReported = true;
            sel.folder = 'Ongewenst';
            syncSelectedEmail();
            sync('Goed gezien! Phishingmail gemeld en verplaatst naar Ongewenst.', 'success');
          } else if (act === 'escalate' && sel) {
            const hasPhishingInMission = state.emails.some(function (e) { return e.isPhishing; });
            if (hasPhishingInMission && !sel.isPhishing) {
              recordErr('Dit is een legitieme zakelijke e-mail van ' + sel.from + '. Escaleer alleen echte verdachte berichten of phishing naar ICT-beveiliging!');
              return;
            }
            state.escalatedIncidents.push(sel.id);
            sync('Beveiligingsincident geëscaleerd naar ICT-beveiliging / FG.', 'success');
          } else if (act === 'flag' && sel) {
            sel.flagged = !sel.flagged;
            sync(sel.flagged ? 'Opvolgvlag geplaatst op dit bericht.' : 'Opvolgvlag verwijderd.');
          } else if (act === 'category' && sel) {
            sel.category = val || 'Belangrijk';
            sync('Kleurcategorie "' + sel.category + '" toegepast.');
          } else if (act === 'reply' && sel) {
            if (sel.isPhishing) {
              recordErr('Beantwoord nooit een phishingmail! Meld deze als phishing.');
              return;
            }
            const expectsSingle = Object.keys((cfg && cfg.checks) || {}).some(function (k) {
              const r = cfg.checks[k];
              return r && r.type === 'emailReplied' && r.mode === 'reply' && (!r.emailId || r.emailId === sel.id);
            });
            sel.replied = true;
            sel.replyMode = val;
            ui.replyDraft = {
              emailId: sel.id,
              mode: val || 'reply',
              to: val === 'reply-all' ? sel.from + '; team@rocva.nl' : sel.from,
              subject: sel.subject.indexOf('Re:') === 0 ? sel.subject : 'Re: ' + sel.subject,
              body: '',
            };
            ui.focusReply = true;
            state.activeView = 'mail';
            if (val === 'reply-all' && expectsSingle) {
              sync();
              recordErr('Let op: je kiest "Allen beantwoorden" terwijl alleen de afzender een antwoord nodig heeft. In echte Microsoft Outlook veroorzaakt dit onnodige mailstromen (reply-all storm) en kan het gevoelige informatie naar het hele team lekken. Gebruik "Beantwoorden".');
              return;
            }
            sync(val === 'reply-all' ? 'Allen beantwoorden geopend op dit bericht.' : 'Antwoordconcept geopend voor alleen de afzender.');
          } else if (act === 'forward' && sel) {
            openForwardCompose(sel);
          } else if (act === 'send-reply' && ui.replyDraft) {
            const draft = ui.replyDraft;
            const bodyTxt = draft.body.trim() || 'Bedankt voor je bericht, ik pak dit direct op.';
            state.sentMessages.push({
              to: draft.to, cc: '', bcc: '', subject: draft.subject,
              body: bodyTxt, attachment: '', useSignature: false,
            });
            state.emails.push({
              id: 'sent_rep_' + state.sentMessages.length,
              folder: 'Verzonden',
              from: 'jij@student.rocva.nl',
              returnPath: 'jij@student.rocva.nl',
              subject: draft.subject,
              body: bodyTxt,
              attachment: '',
              phishingLink: '',
              isPhishing: false, phishingReported: false, category: '', flagged: false, replied: false, replyMode: '', headersVisible: false,
            });
            ui.replyDraft = null;
            sync('Antwoord verzonden en opgeslagen in Verzonden.', 'success');
          } else if (act === 'cancel-reply') {
            ui.replyDraft = null;
            render();
          } else if (act === 'move-email' && sel) {
            const selFolder = containerEl.querySelector('[data-oinput="move-folder"]');
            const dest = selFolder ? selFolder.value : '';
            if (dest) {
              sel.folder = dest;
              syncSelectedEmail();
              sync('Bericht verplaatst naar map "' + folderDisplayLabel(dest) + '".');
            }
          } else if (act === 'add-rule') {
            const cEl = containerEl.querySelector('[data-oinput="rule-cond"]');
            const fEl = containerEl.querySelector('[data-oinput="rule-folder"]');
            const cond = cEl ? cEl.value.trim() : '';
            const dest = fEl ? fEl.value : 'Stage';
            if (!cond) {
              recordErr('Vul eerst een trefwoord of afzender in voor de postvakregel.');
              return;
            }
            state.rules.push({ condition: cond, targetFolder: dest });
            // Apply immediately to matching inbox messages (case-insensitive folder check)
            for (let k = 0; k < state.emails.length; k += 1) {
              const em = state.emails[k];
              if (em.folder.toLowerCase() === 'inbox' && !em.isPhishing) {
                const hay = (em.subject + ' ' + em.from).toLowerCase();
                if (hay.indexOf(cond.toLowerCase()) !== -1) {
                  em.folder = dest;
                }
              }
            }
            syncSelectedEmail();
            sync('Postvakregel aangemaakt en direct uitgevoerd op Postvak IN.', 'success');
          } else if (act === 'add-event') {
            const tEl = containerEl.querySelector('[data-oinput="ev-title"]');
            const dEl = containerEl.querySelector('[data-oinput="ev-date"]');
            const tmEl = containerEl.querySelector('[data-oinput="ev-time"]');
            const rEl = containerEl.querySelector('[data-oinput="ev-room"]');
            const teamsEl = containerEl.querySelector('[data-oinput="ev-teams"]');
            const recEl = containerEl.querySelector('[data-oinput="ev-rec"]');
            const title = tEl ? tEl.value.trim() : '';
            const date = dEl ? dEl.value : (ui.evDate || '2026-06-15');
            const time = tmEl ? tmEl.value : (ui.evTime || '10:00');
            if (!title) {
              recordErr('Geef je afspraak een duidelijke titel.');
              return;
            }
            const timeHour = String(time || '').slice(0, 2);
            const conflictEv = state.events.find(function (e) {
              return e.date === date && (e.time === time || (timeHour && String(e.time || '').slice(0, 2) === timeHour));
            });
            if (conflictEv) {
              recordErr('Agendaconflict! Op ' + date + ' overlapt ' + time + ' met "' + conflictEv.title + '" (' + conflictEv.time + '). Kies een vrij tijdslot.');
              return;
            }
            ui.evDate = date;
            state.events.push({
              id: 'ev' + (state.events.length + 1),
              title,
              date,
              time,
              room: rEl ? rEl.value : '',
              teamsLink: Boolean(teamsEl && teamsEl.checked),
              recurring: Boolean(recEl && recEl.checked),
              isExisting: false,
            });
            ui.evTime = pickDefaultFreeTime(state.events, date);
            ui.evTitle = '';
            ui.evRoom = '';
            ui.evTeams = false;
            ui.evRec = false;
            sync('Afspraak "' + title + '" toegevoegd aan de agenda.', 'success');
          } else if (act === 'share-cal') {
            state.sharedCalendarAccess = val;
            sync('Agendamachtiging ingesteld op: ' + formatOutlookLabel('calAccess', val) + '.');
          } else if (act === 'add-group') {
            const gEl = containerEl.querySelector('[data-oinput="group-name"]');
            const nm = gEl ? gEl.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een naam in voor de contactgroep.');
              return;
            }
            state.contactGroups.push(nm);
            sync('Contactgroep "' + nm + '" aangemaakt.');
          } else if (act === 'add-task') {
            const tkEl = containerEl.querySelector('[data-oinput="task-title"]');
            const nm = tkEl ? tkEl.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een taakomschrijving in.');
              return;
            }
            state.tasks.push(nm);
            sync('Opvolgtaak "' + nm + '" toegevoegd.');
          }
        });
      }
    }

    let cleanupOutside = function () {};
    if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function') {
      cleanupOutside = global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
        if (destroyed) return;
        const acLists = containerEl.querySelectorAll('.ol-autocomplete');
        for (let a = 0; a < acLists.length; a += 1) {
          if (acLists[a].style) acLists[a].style.display = 'none';
          acLists[a].innerHTML = '';
        }
        const isEsc = ev && ev.type === 'keydown' && ev.key === 'Escape';
        if (isEsc) {
          if (ui.contextMenu || ui.openMenu || ui.replyDraft) {
            ui.contextMenu = null;
            ui.openMenu = null;
            ui.replyDraft = null;
            render();
          }
        } else if (ui.contextMenu || ui.openMenu) {
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        }
      });
    }

    function onDocKeydown(ev) {
      if (destroyed || !ev || ev.defaultPrevented || !containerEl || containerEl.isConnected === false) return;
      const mod = ev.ctrlKey || ev.metaKey;
      if (!mod || ev.altKey) return;
      const k = String(ev.key || '').toLowerCase();
      if (k !== 'e') return;
      const target = ev.target || null;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target && target.isContentEditable);
      if (isEditable && (!containerEl.contains || !containerEl.contains(target))) return;
      ev.preventDefault();
      state.activeView = 'mail';
      ui.focusSearch = true;
      render();
    }

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('keydown', onDocKeydown);
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
        ui.contextMenu = null;
        ui.openMenu = null;
        ui.ribbonTab = 'start';
        ui.readingPane = 'right';
        ui.showFolders = true;
        ui.replyDraft = null;
        ui.lastDraft = null;
        ui.inboxPivot = 'focused';
        ui.readIds = {};
        ui.searchQuery = '';
        ui.searchSelStart = null;
        ui.searchSelEnd = null;
        ui.focusReply = false;
        ui.focusSearch = false;
        ui.focusEvTitle = false;
        ui.focusSignature = false;
        ui.evTitle = '';
        ui.evDate = (state.events[0] && state.events[0].date) || '2026-06-15';
        ui.evTime = pickDefaultFreeTime(state.events, ui.evDate);
        ui.evRoom = '';
        ui.evTeams = false;
        ui.evRec = false;
        ui.taskDone = {};
        ui.composeFmt = { bold: false, italic: false, underline: false };
        ui.schedAssistOpen = false;
        ui.previewAttKey = '';
        ui.savedAttachments = {};
        syncSelectedEmail();
        if (state.selectedEmailId) ui.readIds[state.selectedEmailId] = true;
        render();
      },
      destroy: function () {
        destroyed = true;
        cleanupOutside();
        if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
          document.removeEventListener('keydown', onDocKeydown);
        }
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

  const OutlookEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    checkAvgBccViolation,
    folderDisplayLabel,
    formatOutlookLabel,
    getOpenTabsForMission,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.OutlookEngine = OutlookEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, OutlookEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = OutlookEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = OutlookEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
