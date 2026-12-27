(function (global) {
  'use strict';

  const ENGINE_NAME = 'teams';
  const DISPLAY_NAME = 'Microsoft Teams';
  const ACCENT_COLOR = '#5B5FC7';

  function escapeHtml(val) {
    return String(val === null || val === undefined ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTeamsMentions(val) {
    let html = escapeHtml(val);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__([^_]+)__/g, '<u>$1</u>');
    html = html.replace(/~~([^~]+)~~/g, '<s>$1</s>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/(^|\s)(@[A-Za-zÀ-ÿ0-9_-]+)/g, '$1<span class="teams-mention">$2</span>');
    return html;
  }

  function getRocvaMark(size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaMark === 'function') {
      return icons.rocvaMark({ size: size || 16, variant: 'light' });
    }
    return '<span class="collab-rocva-fallback" aria-hidden="true">R</span>';
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultChannels = [
      { id: 'algemeen', name: 'Algemeen', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
      { id: 'stage', name: 'BPV & Projecten', isPrivate: false, tabs: ['Berichten', 'Bestanden'] },
    ];
    const channels = Array.isArray(cfg.channels) && cfg.channels.length > 0
      ? cloneDeep(cfg.channels)
      : defaultChannels;

    const defaultThreads = [
      {
        id: 'th1',
        channelId: channels[0].id,
        author: 'Stagebegeleider',
        type: 'post',
        text: 'Welkom in het team! Plaats vragen over projecten graag als antwoord in deze thread of in het juiste kanaal.',
        replies: [],
      },
    ];

    return {
      teamName: String(cfg.teamName || 'Team MBO College Westpoort'),
      activeSection: String(cfg.initialSection || 'posts'), // 'posts' | 'files' | 'meeting' | 'governance'
      channels,
      activeChannelId: String(cfg.initialChannelId || channels[0].id),
      threads: Array.isArray(cfg.threads) && cfg.threads.length > 0 ? cloneDeep(cfg.threads) : defaultThreads,
      files: Array.isArray(cfg.files) ? cloneDeep(cfg.files) : [
        { id: 'tf1', channelId: channels[0].id, name: 'Projectplanning_Q3.docx', edited: false, pinnedAsTab: false },
      ],
      meeting: {
        joined: Boolean(cfg.meeting && cfg.meeting.joined === true),
        micMuted: false,
        cameraOn: false,
        handRaised: false,
        shareMode: 'none', // 'none' | 'window' | 'screen'
        lobbyEnabled: Boolean(cfg.meeting && cfg.meeting.lobbyEnabled),
        recordingConsentAsked: false,
        recordingStarted: false,
        breakoutRoomsCreated: false,
        scheduledTitle: '',
      },
      governancePolicySaved: false,
      memberRolesConfigured: false,
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'channelCreated': {
        const needle = String(rule.nameIncludes || '').toLowerCase();
        return state.channels.some(function (ch) {
          const privOk = rule.isPrivate === undefined || ch.isPrivate === Boolean(rule.isPrivate);
          return privOk && ch.name.toLowerCase().indexOf(needle) !== -1;
        });
      }
      case 'threadReply': {
        const th = rule.threadId
          ? state.threads.find(function (t) { return t.id === rule.threadId; })
          : state.threads[0];
        if (!th || th.replies.length === 0) return false;
        return th.replies.some(function (rep) {
          const minOk = rep.text.trim().length >= (Number(rule.minLength) || 5);
          const mentionOk = !rule.requireMention || rep.text.indexOf('@') !== -1;
          const incOk = !rule.includes || rep.text.toLowerCase().indexOf(String(rule.includes).toLowerCase()) !== -1;
          return minOk && mentionOk && incOk;
        });
      }
      case 'postCreated': {
        return state.threads.some(function (t) {
          if (t.id === 'th1' && !rule.allowInitial) return false;
          const chOk = !rule.channelId || t.channelId === rule.channelId;
          const chNameOk = !rule.channelNameIncludes || (function () {
            const targetCh = state.channels.find(function (c) { return c.id === t.channelId; });
            return Boolean(targetCh && targetCh.name.toLowerCase().indexOf(String(rule.channelNameIncludes).toLowerCase()) !== -1);
          })();
          const typeOk = !rule.postType || t.type === rule.postType;
          const mentionOk = !rule.requireMention || t.text.indexOf('@') !== -1;
          const minOk = t.text.trim().length >= (Number(rule.minLength) || 8);
          return chOk && chNameOk && typeOk && mentionOk && minOk;
        });
      }
      case 'fileAction': {
        const f = rule.fileId
          ? state.files.find(function (x) { return x.id === rule.fileId; })
          : state.files[0];
        if (!f) return false;
        const edOk = !rule.edited || f.edited === true;
        const pinOk = !rule.pinnedAsTab || f.pinnedAsTab === true;
        return edOk && pinOk;
      }
      case 'tabPinned': {
        return state.channels.some(function (ch) {
          return Array.isArray(ch.tabs) && ch.tabs.some(function (tb) {
            return tb.toLowerCase().indexOf(String(rule.tabIncludes || '').toLowerCase()) !== -1;
          });
        });
      }
      case 'meetingState': {
        const m = state.meeting;
        const jOk = !rule.joined || m.joined === true;
        const muteOk = !rule.micMuted || m.micMuted === true;
        const handOk = !rule.handRaised || m.handRaised === true;
        const shOk = !rule.shareMode || m.shareMode === rule.shareMode;
        const lobOk = !rule.lobbyEnabled || m.lobbyEnabled === true;
        const recOk = !rule.recordingWithConsent || (m.recordingConsentAsked && m.recordingStarted);
        const brOk = !rule.breakoutRoomsCreated || m.breakoutRoomsCreated === true;
        const schOk = !rule.scheduledIncludes || m.scheduledTitle.toLowerCase().indexOf(String(rule.scheduledIncludes).toLowerCase()) !== -1;
        return jOk && muteOk && handOk && shOk && lobOk && recOk && brOk && schOk;
      }
      case 'governance': {
        const pOk = !rule.policySaved || state.governancePolicySaved === true;
        const rOk = !rule.memberRoles || state.memberRolesConfigured === true;
        return pOk && rOk;
      }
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

  // ---------------------------------------------------------------------------
  // Fluent-achtige lijniconen (inline SVG, geen externe bestanden)
  // ---------------------------------------------------------------------------
  const ICON_PATHS = {
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    chat: '<path d="M4 5.5h16v10.5H9.5L4 20V5.5z"/>',
    teams: '<circle cx="9" cy="8.5" r="3"/><path d="M3 19.5c0-3.3 2.7-5.2 6-5.2s6 1.9 6 5.2"/><circle cx="17" cy="9.5" r="2.3"/><path d="M15.8 14.4c2.9.2 5.2 1.7 5.2 4.6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    phone: '<path d="M6.5 3.5l3 .6 1 3.9-2 1.5a11 11 0 0 0 6 6l1.5-2 3.9 1 .6 3a2 2 0 0 1-2 2A17 17 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
    video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3"/>',
    videoOff: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3M3 4l17 17"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    micOff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 4l16 16"/>',
    hand: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 15l-1-3a1.4 1.4 0 0 1 2.6-1L8 13"/>',
    share: '<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M12 14V8.5M9 11l3-3 3 3M8 20.5h8"/>',
    more: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
    send: '<path d="M3.5 19.5l17-7.5-17-7.5 2.6 7.5-2.6 7.5z"/><path d="M6.1 12H12"/>',
    emoji: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.3a4 4 0 0 0 7 0"/><circle cx="9.3" cy="9.8" r="1" fill="currentColor"/><circle cx="14.7" cy="9.8" r="1" fill="currentColor"/>',
    attach: '<path d="M16.5 7.5l-7 7a2 2 0 0 1-2.9-2.9l7.4-7.4a3.6 3.6 0 0 1 5 5l-7.6 7.6a5.1 5.1 0 0 1-7.2-7.2L10.5 3.3"/>',
    format: '<path d="M5 17L10 5h1.2l5 12M7 12.8h7.2"/><path d="M14.5 20.5h6"/>',
    at: '<circle cx="12" cy="12" r="3.4"/><path d="M15.4 12v1.6a2.5 2.5 0 0 0 5 0V12a8.4 8.4 0 1 0-3.4 6.8"/>',
    gif: '<rect x="3" y="6" width="18" height="12" rx="2.2"/><path d="M10 10.2H8.4a1.4 1.4 0 0 0-1.4 1.4v.8a1.4 1.4 0 0 0 1.4 1.4H10v-1.6H9M12.5 10v4M15 14v-4h2.4M15 12h2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    leave: '<path d="M3 13.5c5-4.5 13-4.5 18 0l-2.4 2.4-3-1.4V12a10 10 0 0 0-7.2 0v2.5l-3 1.4L3 13.5z"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3z"/>',
    rec: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    layout: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M12 4.5v15M3 12h9"/>',
    reply: '<path d="M10 8l-6 5 6 5"/><path d="M4 13h10a6 6 0 0 1 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevronDown: '<path d="M6 9.5l6 6 6-6"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    reaction: '<circle cx="11" cy="12" r="7.5"/><path d="M8 13.8a3.6 3.6 0 0 0 6 0"/><circle cx="8.8" cy="10" r=".9" fill="currentColor"/><circle cx="13.2" cy="10" r=".9" fill="currentColor"/><path d="M19.5 3v5M17 5.5h5"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="1.8"/><path d="M5 15V5.8C5 4.8 5.8 4 6.8 4H15"/>',
  };

  function icon(name, extraClass) {
    return '<svg class="teams-ico' + (extraClass ? ' ' + extraClass : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  const AVATAR_COLORS = ['#C4314B', '#5B5FC7', '#0F6CBD', '#038387', '#8764B8', '#CA5010', '#498205', '#B4009E', '#986F0B', '#4F6BED'];

  function hashString(val) {
    const s = String(val || '');
    let h = 0;
    for (let i = 0; i < s.length; i += 1) {
      h = ((h * 31) + s.charCodeAt(i)) % 100003;
    }
    return h;
  }

  function avatarColor(name) {
    if (String(name || '').indexOf('Jij') === 0) return '#0F6CBD';
    return AVATAR_COLORS[hashString(name) % AVATAR_COLORS.length];
  }

  function initialsOf(name) {
    const words = String(name || '?').replace(/[()]/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length === 0) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
  }

  function avatarHtml(name, size) {
    return '<span class="teams-pavatar' + (size === 'sm' ? ' teams-pavatar--sm' : '') + '" style="background:' + avatarColor(name) + ';" aria-hidden="true">' + escapeHtml(initialsOf(name)) + '</span>';
  }

  const SEED_TIMES = ['Gisteren 16:42', 'Gisteren 17:05', 'Vandaag 08:12', 'Vandaag 09:37', 'Vandaag 10:04', 'Vandaag 10:51'];
  const REACTIONS = [
    { emoji: '👍', label: 'Leuk' },
    { emoji: '❤️', label: 'Geweldig' },
    { emoji: '😆', label: 'Grappig' },
    { emoji: '😮', label: 'Verrast' },
    { emoji: '😢', label: 'Verdrietig' },
    { emoji: '✅', label: 'Gezien en akkoord' },
  ];

  function nowLabel() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return 'Vandaag ' + hh + ':' + mm;
  }

  function getTeamsFileBadge(filename) {
    const ext = String(filename || '').split('.').pop().toLowerCase();
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      return { label: 'X', cls: 'teams-fico--xlsx' };
    }
    if (ext === 'pptx' || ext === 'ppt') {
      return { label: 'P', cls: 'teams-fico--pptx' };
    }
    if (ext === 'pdf') {
      return { label: 'PDF', cls: 'teams-fico--pdf' };
    }
    return { label: 'W', cls: 'teams-fico--docx' };
  }

  function buildCoauthorStarter(filename) {
    const name = String(filename || 'Document.docx');
    const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    const ext = name.split('.').pop().toLowerCase();
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
      return base + ' — Gedeeld Excel-overzicht:\nPost | Begroot | Werkelijk | Status\nMaterialen | € 450 | € 420 | Goedgekeurd\nVervoer | € 180 | € 180 | Akkoord';
    }
    if (ext === 'pptx' || ext === 'ppt') {
      return base + ' — Presentatie-overzicht (PowerPoint):\nDia 1: Titel en doel van het project\nDia 2: Belangrijkste resultaten en mijlpalen\nDia 3: Actiepunten en taakverdeling team';
    }
    if (ext === 'pdf') {
      return base + ' — Opmerkingen en controle (PDF):\n• Pagina 1: Tekst gecontroleerd door team.\n• Pagina 2: Akkoord voor definitieve oplevering.';
    }
    return base + ' — Gedeeld Word-document in Teams:\n• Afspraken en taakverdeling afgestemd met het team.\n• Deadline oplevering: vrijdag 15:00 uur.';
  }

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;

    function railForSection(sec) {
      if (sec === 'meeting') return 'agenda';
      if (sec === 'files') return 'teams';
      return 'teams';
    }

    function freshUi() {
      return {
        openMenu: null,
        presence: 'available', // 'available' | 'busy' | 'dnd' | 'away'
        showChannels: true,
        coauthorFileId: null,
        coauthorDrafts: {},
        coauthorSavedAt: {},
        rail: railForSection(state.activeSection),
        drafts: {}, // data-tminput -> tekst/boolean (blijft bewaard tussen renders)
        search: '',
        reactions: {}, // threadId -> { emoji: true }
        times: {}, // threadId / threadId:index -> tijdlabel
        composerExpanded: false,
        mentionPickerOpen: false,
        meetPanel: null, // 'chat' | 'people' | null
        meetChatMsgs: [
          { author: 'Stagebegeleider', text: 'Welkom! Zet je microfoon op dempen als je niet spreekt.' },
          { author: 'Sanne de Vries', text: 'Ik deel straks de planning 👍' },
        ],
        meetLayout: 'gallery', // 'gallery' | 'speaker'
        shareTray: false,
        screenLeakPreview: false,
        lobbyGuestStatus: 'waiting', // 'waiting' | 'admitted' | 'denied'
        govTab: 'members', // 'members' | 'channels' | 'settings' | 'analytics'
        copiedThreadId: null,
      };
    }

    let ui = freshUi();
    let meetingSeconds = 0;
    let meetingTimerId = null;

    function formatMeetingTimer(totalSec) {
      const s = Math.max(0, Math.floor(Number(totalSec) || 0));
      const hh = Math.floor(s / 3600);
      const mm = Math.floor((s % 3600) / 60);
      const ss = s % 60;
      const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      return p2(hh) + ':' + p2(mm) + ':' + p2(ss);
    }

    function stopMeetingTimer() {
      if (meetingTimerId !== null) {
        clearInterval(meetingTimerId);
        meetingTimerId = null;
      }
    }

    function syncMeetingTimer() {
      if (state.meeting.joined && !destroyed) {
        if (meetingSeconds < 1) meetingSeconds = 1;
        if (meetingTimerId === null) {
          meetingTimerId = setInterval(function () {
            if (destroyed || !state.meeting.joined) {
              stopMeetingTimer();
              return;
            }
            meetingSeconds += 1;
            const el = containerEl.querySelector('[data-tm-timer="true"]');
            if (el) el.textContent = formatMeetingTimer(meetingSeconds);
          }, 1000);
        }
      } else {
        stopMeetingTimer();
        meetingSeconds = 0;
      }
    }

    const cleanupOutside = (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function')
      ? global.O365.SimUI.bindOutsideAndEscape(containerEl, function () {
          if (destroyed) return;
          if (ui.openMenu || ui.shareTray || ui.mentionPickerOpen) {
            ui.openMenu = null;
            ui.shareTray = false;
            ui.mentionPickerOpen = false;
            render();
          }
        })
      : function () {};

    function sync(msg, type) {
      if (destroyed) return;
      syncMeetingTimer();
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
            summary: cfg.completionSummary || 'Sterk samengewerkt in Microsoft Teams! Alle kanaal- en vergaderacties zijn geslaagd.',
          });
        }
      }
    }

    function feedback(msg) {
      if (api && typeof api.showFeedback === 'function') {
        api.showFeedback(msg, 'info');
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function curChannel() {
      return state.channels.find(function (c) { return c.id === state.activeChannelId; }) || state.channels[0];
    }

    function presenceInfo() {
      if (ui.presence === 'dnd') return { label: 'Niet storen', cls: 'dnd' };
      if (ui.presence === 'busy') return { label: 'Bezet', cls: 'busy' };
      if (ui.presence === 'away') return { label: 'Afwezig', cls: 'away' };
      if (state.meeting.joined) return { label: 'In een vergadering', cls: 'busy' };
      return { label: 'Beschikbaar', cls: 'available' };
    }

    function threadTime(t, idx) {
      if (ui.times[t.id]) return ui.times[t.id];
      return SEED_TIMES[idx % SEED_TIMES.length];
    }

    function replyTime(t, rIdx) {
      const key = t.id + ':' + rIdx;
      if (ui.times[key]) return ui.times[key];
      return SEED_TIMES[(rIdx + 1) % SEED_TIMES.length];
    }

    function seedReactionCount(t, emoji) {
      if (String(t.author).indexOf('Jij') === 0) return 0;
      const h = hashString(t.id + t.author);
      if (emoji === '👍') return 1 + (h % 3);
      if (emoji === '❤️') return h % 2;
      return 0;
    }

    function menuItem(attrs, label, checked) {
      return '<button type="button" class="collab-menu__item' + (checked ? ' is-selected' : '') + '" role="menuitem" ' + attrs + '><span>' + label + '</span>' + (checked ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
    }

    function renderStatusMenu() {
      const p = presenceInfo();
      return (
        '<div class="teams-profile-card">' +
          '<span class="teams-me-avatar teams-me-avatar--lg" aria-hidden="true">JS<span class="teams-presence teams-presence--' + p.cls + '"></span></span>' +
          '<span class="teams-profile-card__txt"><strong>Jij (Student)</strong><span>student@rocva.nl · ROC van Amsterdam</span><span>' + p.label + '</span></span>' +
        '</div>' +
        '<div class="collab-menu__section">Aanwezigheidsstatus</div>' +
        menuItem('data-tmact="set-presence" data-val="available"', '<span class="teams-presence-inline teams-presence--available"></span>Beschikbaar', ui.presence === 'available') +
        menuItem('data-tmact="set-presence" data-val="busy"', '<span class="teams-presence-inline teams-presence--busy"></span>Bezet', ui.presence === 'busy') +
        menuItem('data-tmact="set-presence" data-val="dnd"', '<span class="teams-presence-inline teams-presence--dnd"></span>Niet storen (meldingen uit)', ui.presence === 'dnd') +
        menuItem('data-tmact="set-presence" data-val="away"', '<span class="teams-presence-inline teams-presence--away"></span>Afwezig weergeven', ui.presence === 'away')
      );
    }

    function renderViewMenu() {
      return (
        '<div class="collab-menu__section">Instellingen en meer · Onderdelen</div>' +
        menuItem('data-tmsec="posts"', 'Berichten &amp; Threads', state.activeSection === 'posts') +
        menuItem('data-tmsec="files"', 'Bestanden &amp; Tabbladen', state.activeSection === 'files') +
        menuItem('data-tmsec="meeting"', 'Online vergadering', state.activeSection === 'meeting') +
        menuItem('data-tmsec="governance"', 'Teambeheer &amp; Rollen', state.activeSection === 'governance') +
        '<div class="collab-menu__divider"></div>' +
        menuItem('data-tmact="toggle-channels"', 'Kanaallijst links tonen', ui.showChannels)
      );
    }

    function renderMeetMenu() {
      const m = state.meeting;
      return (
        '<div class="collab-menu__section">Vergaderacties &amp; AVG</div>' +
        menuItem('data-tmact="toggle-join"', m.joined ? 'Vergadering verlaten' : 'Deelnemen aan vergadering', m.joined) +
        menuItem('data-tmact="toggle-mute"', 'Microfoon dempen', m.micMuted) +
        menuItem('data-tmact="toggle-hand"', 'Hand opsteken', m.handRaised) +
        menuItem('data-tmact="toggle-lobby"', 'Lobby inschakelen', m.lobbyEnabled) +
        '<div class="collab-menu__divider"></div>' +
        menuItem('data-tmact="share-window"', 'Alleen app-venster delen (AVG)', m.shareMode === 'window') +
        menuItem('data-tmact="ask-consent"', 'Opname-toestemming vragen', m.recordingConsentAsked)
      );
    }

    function renderTitleBar() {
      const p = presenceInfo();
      return (
        '<div class="teams-titlebar">' +
          '<div class="teams-titlebar__left">' +
            '<span class="teams-titlebar__logo" aria-hidden="true">T</span>' +
            '<span class="teams-titlebar__org">' + getRocvaMark(16) + '<span>ROC van Amsterdam</span></span>' +
            '<span class="teams-titlebar__nav" aria-hidden="true">' + icon('chevronLeft') + icon('chevronRight') + '</span>' +
          '</div>' +
          '<div class="teams-search" role="search">' +
            icon('search', 'teams-search__ico') +
            '<input type="search" class="teams-search__input" data-tminput="search" value="' + escapeHtml(ui.search) + '" placeholder="Zoeken (Ctrl+E)" aria-label="Zoeken in berichten (Ctrl+E)" title="Zoeken (Ctrl+E)">' +
          '</div>' +
          '<div class="teams-titlebar__right">' +
            '<div class="collab-drop">' +
              '<button type="button" class="teams-tb-btn" data-tmdrop="view" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'view') + '" aria-label="Instellingen en meer" title="Instellingen en meer">' + icon('more') + '</button>' +
              (ui.openMenu === 'view' ? '<div class="collab-menu" role="menu" aria-label="Beeld menu">' + renderViewMenu() + '</div>' : '') +
            '</div>' +
            '<div class="collab-drop">' +
              '<button type="button" class="teams-tb-btn teams-me-btn" data-tmdrop="status" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'status') + '" aria-label="Profiel, status: ' + p.label + '" title="Status: ' + p.label + '">' +
                '<span class="teams-me-avatar" aria-hidden="true">JS<span class="teams-presence teams-presence--' + p.cls + '"></span></span>' +
              '</button>' +
              (ui.openMenu === 'status' ? '<div class="collab-menu teams-profile-menu" role="menu" aria-label="Status menu">' + renderStatusMenu() + '</div>' : '') +
            '</div>' +
            '<span class="teams-winctl" aria-hidden="true"><span>—</span><span>☐</span><span>✕</span></span>' +
          '</div>' +
        '</div>'
      );
    }

    function renderRail() {
      const items = [
        { id: 'activiteit', label: 'Activiteit', ico: 'bell', sec: 'posts', badge: 2 },
        { id: 'chat', label: 'Chat', ico: 'chat', sec: 'posts' },
        { id: 'teams', label: 'Teams', ico: 'teams', sec: 'posts' },
        { id: 'agenda', label: 'Agenda', ico: 'calendar', sec: 'meeting' },
        { id: 'oproepen', label: 'Oproepen', ico: 'phone', sec: 'meeting' },
        { id: 'bestanden', label: 'Bestanden', ico: 'file', sec: 'files' },
        { id: 'apps', label: 'Apps', ico: 'apps', sec: 'governance' },
      ];
      return (
        '<nav class="teams-rail" aria-label="Teams app-balk">' +
          items.map(function (it) {
            const act = ui.rail === it.id;
            return '<button type="button" class="teams-rail__btn' + (act ? ' is-active' : '') + '" data-tmsec="' + it.sec + '" data-tmrail="' + it.id + '" aria-current="' + (act ? 'page' : 'false') + '" title="' + it.label + '">' +
              '<span class="teams-rail__ico">' + icon(it.ico) + (it.badge && !act ? '<span class="teams-rail__badge">' + it.badge + '</span>' : '') + '</span>' +
              '<span class="teams-rail__lbl">' + it.label + '</span>' +
            '</button>';
          }).join('') +
        '</nav>'
      );
    }

    function renderListPane() {
      const teamInitials = initialsOf(state.teamName.replace(/^Team\s+/i, ''));
      const chanList = state.channels.map(function (c) {
        const act = c.id === state.activeChannelId;
        return '<button type="button" class="teams-chan' + (act ? ' is-active' : '') + '" data-tmch="' + escapeHtml(c.id) + '" aria-current="' + (act ? 'true' : 'false') + '">' +
          '<span class="teams-chan__hash" aria-hidden="true">#</span><span class="teams-chan__name">' + escapeHtml(c.name) + '</span>' +
          (c.isPrivate ? '<span class="teams-chan__lock" title="Privékanaal">' + icon('shield', 'teams-ico--xs') + '</span>' : '') +
        '</button>';
      }).join('');
      return (
        '<aside class="teams-listpane" aria-label="Teams-kanalen">' +
          '<div class="teams-listpane__head">' +
            '<strong>Teams</strong>' +
            '<span class="teams-listpane__tools" aria-hidden="true">' + icon('filter') + icon('more') + '</span>' +
          '</div>' +
          '<div class="teams-teamrow">' +
            '<span class="teams-teamtile" aria-hidden="true">' + escapeHtml(teamInitials) + '</span>' +
            '<span class="teams-teamrow__name">' + escapeHtml(state.teamName) + '</span>' +
            '<button type="button" class="teams-icon-btn" data-tmsec="governance" data-tmrail="teams" aria-label="Meer opties: Team beheren" title="Team beheren">' + icon('more') + '</button>' +
          '</div>' +
          '<div class="teams-chanlist">' + chanList + '</div>' +
          '<div class="teams-addchan">' +
            '<span class="teams-addchan__title">' + icon('plus') + 'Kanaal toevoegen</span>' +
            '<input type="text" class="teams-field" data-tminput="new-chan" value="' + escapeHtml(ui.drafts['new-chan'] || '') + '" placeholder="Kanaalnaam" aria-label="Nieuwe kanaalnaam">' +
            '<label class="teams-check"><input type="checkbox" data-tminput="new-chan-priv"' + (ui.drafts['new-chan-priv'] ? ' checked' : '') + '> Privékanaal (beperkte toegang)</label>' +
            '<button type="button" class="teams-btn" data-tmact="add-chan">+ Kanaal toevoegen</button>' +
          '</div>' +
        '</aside>'
      );
    }

    function renderChannelHeader(ch) {
      const pivots = [
        { id: 'posts', label: 'Berichten' },
        { id: 'files', label: 'Bestanden' },
        { id: 'meeting', label: 'Vergadering' },
        { id: 'governance', label: 'Teambeheer' },
      ];
      const extraTabs = (ch.tabs || []).filter(function (tb) { return tb !== 'Berichten' && tb !== 'Bestanden'; });
      const teamInitials = initialsOf(state.teamName.replace(/^Team\s+/i, ''));
      return (
        '<div class="teams-chanhead">' +
          '<div class="teams-chanhead__top">' +
            '<span class="teams-teamtile teams-teamtile--sm" aria-hidden="true">' + escapeHtml(teamInitials) + '</span>' +
            '<span class="teams-chanhead__name">' + escapeHtml(ch.name) + (ch.isPrivate ? ' <span class="teams-chan__lock" title="Privékanaal">' + icon('shield', 'teams-ico--xs') + '</span>' : '') + '</span>' +
            '<span class="teams-chanhead__presence"><span class="teams-chanhead__presence-dot" aria-hidden="true"></span><span>3 teamleden online</span></span>' +
            '<span class="teams-chanhead__spacer"></span>' +
            '<div class="collab-drop teams-meetnow">' +
              '<button type="button" class="teams-meetnow__main" data-tmact="meet-now" title="Nu vergaderen in #' + escapeHtml(ch.name) + '">' + icon('video') + '<span>Nu vergaderen</span></button>' +
              '<button type="button" class="teams-meetnow__chev" data-tmdrop="meet" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'meet') + '" aria-label="Meer vergaderopties">' + icon('chevronDown') + '</button>' +
              (ui.openMenu === 'meet' ? '<div class="collab-menu" role="menu" aria-label="Vergadering menu">' + renderMeetMenu() + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="collab-tabs teams-pivot" role="tablist" aria-label="Teams secties">' +
            pivots.map(function (t) {
              return '<button type="button" class="collab-tab teams-pivot__tab" role="tab" aria-selected="' + (state.activeSection === t.id) + '" data-tmsec="' + t.id + '">' + t.label + '</button>';
            }).join('') +
            extraTabs.map(function (tb) {
              return '<button type="button" class="collab-tab teams-pivot__tab teams-pivot__tab--app" role="tab" aria-selected="false" data-tmsec="files" title="Vastgemaakt tabblad">' + icon('file') + escapeHtml(tb) + '</button>';
            }).join('') +
            '<button type="button" class="teams-pivot__add" data-tmact="focus-add-tab" aria-label="Een tabblad toevoegen" title="Een tabblad toevoegen">' + icon('plus') + '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderReactions(t) {
      const mine = ui.reactions[t.id] || {};
      const chips = REACTIONS.map(function (r) {
        const cnt = seedReactionCount(t, r.emoji) + (mine[r.emoji] ? 1 : 0);
        if (cnt <= 0) return '';
        return '<button type="button" class="teams-chip' + (mine[r.emoji] ? ' is-mine' : '') + '" data-tmact="react" data-tid="' + escapeHtml(t.id) + '" data-val="' + r.emoji + '" aria-pressed="' + Boolean(mine[r.emoji]) + '" title="' + r.label + '"><span class="teams-chip__pill">' + r.emoji + ' ' + cnt + '</span></button>';
      }).join('');
      return chips ? '<div class="teams-post__reactions">' + chips + '</div>' : '';
    }

    function renderHoverBar(t) {
      const mine = ui.reactions[t.id] || {};
      return (
        '<div class="teams-hoverbar" role="toolbar" aria-label="Reageren op bericht">' +
          REACTIONS.slice(0, 5).map(function (r) {
            return '<button type="button" class="teams-hoverbar__btn' + (mine[r.emoji] ? ' is-mine' : '') + '" data-tmact="react" data-tid="' + escapeHtml(t.id) + '" data-val="' + r.emoji + '" aria-label="' + r.label + '" title="' + r.label + '">' + r.emoji + '</button>';
          }).join('') +
          '<button type="button" class="teams-hoverbar__btn" data-tmact="focus-reply" data-tid="' + escapeHtml(t.id) + '" aria-label="Antwoorden" title="Antwoorden">' + icon('reply') + '</button>' +
        '</div>'
      );
    }

    function renderPosts(ch) {
      const needle = ui.search.trim().toLowerCase();
      const allThreads = state.threads;
      const chThreads = allThreads.filter(function (t) {
        if (t.channelId !== ch.id) return false;
        if (!needle) return true;
        const hay = (t.author + ' ' + (t.headline || t.title || '') + ' ' + t.text + ' ' + (t.replies || []).map(function (r) { return r.author + ' ' + r.text; }).join(' ')).toLowerCase();
        return hay.indexOf(needle) !== -1;
      });
      const threadsHtml = chThreads.map(function (t) {
        const idx = allThreads.indexOf(t);
        const repHtml = (t.replies || []).map(function (r, rIdx) {
          return (
            '<div class="teams-reply">' +
              avatarHtml(r.author, 'sm') +
              '<div class="teams-reply__content">' +
                '<div class="teams-post__meta"><strong>' + escapeHtml(r.author) + '</strong><span class="teams-post__time">' + escapeHtml(replyTime(t, rIdx)) + '</span></div>' +
                '<div class="teams-post__body">' + formatTeamsMentions(r.text) + '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
        const nRep = (t.replies || []).length;
        const bannerHeadline = t.headline || t.title || '';
        return (
          '<article class="teams-post' + (t.type === 'announcement' ? ' teams-post--announcement' : '') + '" data-tmpost="' + escapeHtml(t.id) + '">' +
            (t.type === 'announcement'
              ? '<div class="teams-post__banner"><span class="collab-badge collab-badge--warn">Aankondiging</span>' +
                  (bannerHeadline ? '<strong class="teams-post__headline">' + escapeHtml(bannerHeadline) + '</strong>' : '') +
                '</div>'
              : '') +
            '<div class="teams-post__main">' +
              avatarHtml(t.author) +
              '<div class="teams-post__content">' +
                '<div class="teams-post__meta"><strong>' + escapeHtml(t.author) + '</strong><span class="teams-post__time">' + escapeHtml(threadTime(t, idx)) + '</span></div>' +
                '<div class="teams-post__body">' + formatTeamsMentions(t.text) + '</div>' +
                renderReactions(t) +
                '<div class="teams-post__foot">' +
                  '<button type="button" class="teams-copy-btn" data-tmact="copy-msg" data-tid="' + escapeHtml(t.id) + '" aria-label="Kopieer bericht naar werkplek-klembord">' +
                    icon('copy', 'teams-ico--sm') + '<span>Kopieer bericht naar klembord</span>' +
                  '</button>' +
                  (ui.copiedThreadId === t.id
                    ? '<span class="teams-copy-confirm" role="status">Bericht gekopieerd naar het Windows-klembord.</span>'
                    : '') +
                '</div>' +
              '</div>' +
              renderHoverBar(t) +
            '</div>' +
            (nRep > 0 ? '<div class="teams-replies"><span class="teams-replies__count">' + nRep + (nRep === 1 ? ' antwoord' : ' antwoorden') + '</span>' + repHtml + '</div>' : '') +
            '<div class="teams-replybar">' +
              '<span class="teams-replybar__ico" aria-hidden="true">' + icon('reply') + '</span>' +
              '<input type="text" class="teams-replybar__input" data-tminput="reply-' + escapeHtml(t.id) + '" value="' + escapeHtml(ui.drafts['reply-' + t.id] || '') + '" placeholder="Antwoorden (gebruik evt. @naam)" aria-label="Antwoord op thread">' +
              '<button type="button" class="teams-icon-btn teams-replybar__at" data-tmact="reply-mention" data-tid="' + escapeHtml(t.id) + '" aria-label="Iemand vermelden in antwoord (@)" title="Voeg @Stagebegeleider toe">' + icon('at') + '</button>' +
              '<button type="button" class="teams-btn teams-btn--primary" data-tmact="reply" data-tid="' + escapeHtml(t.id) + '">Beantwoorden</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      const searchBanner = needle
        ? '<div class="teams-searchbanner" role="status"><span>' + chThreads.length + ' resultaat/resultaten voor “' + escapeHtml(ui.search.trim()) + '” in #' + escapeHtml(ch.name) + '</span><button type="button" class="teams-btn" data-tmact="clear-search">Zoekopdracht wissen</button></div>'
        : '';

      const emptyHtml = chThreads.length === 0
        ? '<div class="teams-empty">' + icon('chat') + '<strong>' + (needle ? 'Geen berichten gevonden' : 'Start een gesprek in #' + escapeHtml(ch.name)) + '</strong><span>Typ hieronder een bericht. Gebruik @vermeldingen om iemand een melding te sturen.</span></div>'
        : '';

      const mentionSuggestions = ['@Stagebegeleider', '@Sanne de Vries', '@Mohamed El Amrani', '@Team'];
      const mentionPopover = ui.mentionPickerOpen
        ? '<div class="teams-mention-pop" role="menu" aria-label="Collega of team vermelden">' +
            mentionSuggestions.map(function (mName) {
              return '<button type="button" class="teams-mention-pop__item" role="menuitem" data-tmmention="' + escapeHtml(mName) + '">' + escapeHtml(mName) + '</button>';
            }).join('') +
          '</div>'
        : '';

      const isAnn = ui.drafts['post-type'] === 'announcement';
      const composer =
        '<div class="teams-composer' + (ui.composerExpanded ? ' is-expanded' : '') + '">' +
          '<div class="teams-composer__box">' +
            '<div class="teams-composer__top">' +
              '<span class="teams-composer__lbl">Nieuw bericht in #' + escapeHtml(ch.name) + '</span>' +
              '<select class="teams-composer__type" data-tminput="post-type" aria-label="Berichttype">' +
                '<option value="post"' + (!isAnn ? ' selected' : '') + '>Standaard bericht</option>' +
                '<option value="announcement"' + (isAnn ? ' selected' : '') + '>Aankondiging (met banner)</option>' +
              '</select>' +
            '</div>' +
            (isAnn
              ? '<input type="text" class="teams-field teams-composer__headline" data-tminput="post-headline" value="' + escapeHtml(ui.drafts['post-headline'] || '') + '" placeholder="Kop van aankondiging (optioneel, bijv. Belangrijke teamupdate)" aria-label="Kop van aankondiging">'
              : '') +
            (ui.composerExpanded
              ? '<div class="teams-composer__fmt" role="toolbar" aria-label="Tekstopmaak">' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="bold" aria-label="Vet" title="Vet (**tekst**)"><b>B</b></button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="italic" aria-label="Cursief" title="Cursief (*tekst*)"><i>I</i></button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="underline" aria-label="Onderstrepen" title="Onderstrepen (__tekst__)"><u>U</u></button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="strike" aria-label="Doorhalen" title="Doorhalen (~~tekst~~)"><s>S</s></button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="ul" aria-label="Opsomming" title="Opsomming">•</button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="ol" aria-label="Genummerde lijst" title="Genummerde lijst">1.</button>' +
                  '<button type="button" class="teams-fmt-btn" data-tmfmt="quote" aria-label="Citaat" title="Citaat">❝</button>' +
                '</div>'
              : '') +
            '<textarea class="teams-composer__input" data-tminput="post-text" rows="' + (ui.composerExpanded ? 4 : 1) + '" placeholder="Een bericht typen" aria-label="Nieuw kanaalbericht (Enter = plaatsen, Shift+Enter = nieuwe regel)">' + escapeHtml(ui.drafts['post-text'] || '') + '</textarea>' +
            mentionPopover +
            '<div class="teams-composer__tools" role="toolbar" aria-label="Opmaakopties bericht">' +
              '<button type="button" class="teams-icon-btn" data-tmcomp="format" aria-pressed="' + ui.composerExpanded + '" aria-label="Opmaak" title="Opmaak (Ctrl+Shift+X)">' + icon('format') + '</button>' +
              '<button type="button" class="teams-icon-btn" data-tmcomp="emoji" aria-label="Emoji" title="Emoji">' + icon('emoji') + '</button>' +
              '<button type="button" class="teams-icon-btn" data-tmcomp="gif" aria-label="GIF" title="GIF">' + icon('gif') + '</button>' +
              '<button type="button" class="teams-icon-btn" data-tmcomp="attach" aria-label="Bijlage" title="Bestanden bijvoegen">' + icon('attach') + '</button>' +
              '<button type="button" class="teams-icon-btn" data-tmcomp="mention" aria-expanded="' + ui.mentionPickerOpen + '" aria-label="Vermelden (@)" title="Iemand vermelden (@)">' + icon('at') + '</button>' +
              '<span class="teams-composer__spacer"></span>' +
              '<button type="button" class="teams-send" data-tmact="new-post" aria-label="Plaatsen" title="Plaatsen (Enter)">' + icon('send') + '<span>Plaatsen</span></button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const dateDivider = chThreads.length > 0 && !needle
        ? '<div class="teams-date-div" role="separator"><span>Recente berichten · #' + escapeHtml(ch.name) + '</span></div>'
        : '';

      return '<div class="teams-feed">' + searchBanner + dateDivider + threadsHtml + emptyHtml + '</div>' + composer;
    }

    function renderFiles(ch) {
      const coFile = ui.coauthorFileId ? state.files.find(function (x) { return x.id === ui.coauthorFileId; }) : null;
      const coSavedStamp = coFile && ui.coauthorSavedAt[coFile.id] ? ' · ' + ui.coauthorSavedAt[coFile.id] : '';
      return (
        '<div class="teams-files">' +
          '<div class="teams-files__crumb">Bestanden <span aria-hidden="true">›</span> ' + escapeHtml(ch.name) + '</div>' +
          '<div class="teams-files__tabs"><span>Actieve tabbladen:</span>' + ch.tabs.map(function (tb) { return '<span class="collab-badge collab-badge--ok">' + escapeHtml(tb) + '</span>'; }).join('') + '</div>' +
          '<div class="teams-ftable" role="table" aria-label="Bestanden in kanaal">' +
            '<div class="teams-ftable__head" role="row"><span role="columnheader">Naam</span><span role="columnheader">Gewijzigd</span><span role="columnheader">Gewijzigd door</span><span role="columnheader">Acties</span></div>' +
            state.files.map(function (f) {
              const badge = getTeamsFileBadge(f.name);
              return (
                '<div class="teams-ftable__row" role="row">' +
                  '<span class="teams-ftable__name" role="cell"><span class="teams-fico ' + badge.cls + '" aria-hidden="true">' + badge.label + '</span><strong>' + escapeHtml(f.name) + '</strong>' +
                    (f.edited ? ' <span class="collab-badge collab-badge--ok">Samen bewerkt</span>' : '') +
                    (f.pinnedAsTab ? ' <span class="collab-badge collab-badge--ok">Vastgepind als tabblad</span>' : '') +
                  '</span>' +
                  '<span role="cell" class="teams-ftable__muted">' + (f.edited ? 'Zojuist' : 'Gisteren om 16:40') + '</span>' +
                  '<span role="cell" class="teams-ftable__muted">' + (f.edited ? 'Jij en Sanne' : 'Stagebegeleider') + '</span>' +
                  '<span role="cell" class="teams-ftable__acts">' +
                    '<button type="button" class="teams-btn" data-tmact="edit-file" data-fid="' + escapeHtml(f.id) + '">' + (coFile && coFile.id === f.id ? 'Bewerken actief' : 'Samen bewerken') + '</button>' +
                    '<button type="button" class="teams-btn teams-btn--primary" data-tmact="pin-file" data-fid="' + escapeHtml(f.id) + '">Vastpinnen als tabblad</button>' +
                  '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
          (coFile
            ? '<div class="teams-coauthor-box">' +
                '<div class="teams-coauthor-head">' +
                  '<strong class="teams-inline-lbl">' + icon('file', 'teams-ico--sm') + '<span>Live samenwerken in Teams — ' + escapeHtml(coFile.name) + '</span></strong>' +
                  '<span class="collab-badge collab-badge--ok" data-tm-cosaved="true">● Sanne (collega) bewerkt mee · Opgeslagen in SharePoint' + escapeHtml(coSavedStamp) + '</span>' +
                '</div>' +
                '<textarea class="teams-coauthor-textarea" data-tminput="coauthor-body" aria-label="Samen bewerken in ' + escapeHtml(coFile.name) + '" placeholder="Typ hier direct samen met je team in het bestand...">' + escapeHtml(ui.coauthorDrafts[coFile.id] !== undefined ? ui.coauthorDrafts[coFile.id] : buildCoauthorStarter(coFile.name)) + '</textarea>' +
              '</div>'
            : '') +
          '<div class="teams-addtab">' +
            '<input type="text" class="teams-field" data-tminput="new-tab" value="' + escapeHtml(ui.drafts['new-tab'] || '') + '" placeholder="App-tab toevoegen (bijv. Planner of OneNote)" aria-label="Nieuw tabblad">' +
            '<button type="button" class="teams-btn" data-tmact="add-tab">+ Tabblad koppelen</button>' +
          '</div>' +
        '</div>'
      );
    }

    function mbtn(attrs, ico, label, pressed, extraCls) {
      return '<button type="button" class="teams-mbtn' + (extraCls ? ' ' + extraCls : '') + '" ' + attrs + (pressed !== undefined ? ' aria-pressed="' + Boolean(pressed) + '"' : '') + '>' + icon(ico) + '<span>' + label + '</span></button>';
    }

    function renderMeeting(ch) {
      const m = state.meeting;
      const meTile =
        '<div class="teams-tile teams-tile--me' + (m.cameraOn ? ' is-cam' : '') + (!m.micMuted && m.joined ? ' is-speaking' : '') + '">' +
          '<span class="teams-tile__avatar" style="background:#0F6CBD;">JS</span>' +
          (m.handRaised ? '<span class="teams-tile__hand" title="Hand opgestoken">' + icon('hand', 'teams-ico--sm') + '</span>' : '') +
          '<span class="teams-tile__name">' + (m.micMuted ? icon('micOff', 'teams-ico--xs') : '') + '<span class="teams-tile__txt">Jij (' + (m.joined ? 'Verbonden' : 'Wachtkamer') + ')</span></span>' +
          '<span class="collab-badge">' + (m.micMuted ? 'Microfoon gedempt' : 'Microfoon open') + (m.handRaised ? ' · Hand opgestoken' : '') + '</span>' +
        '</div>';
      const others = [
        { name: 'Stagebegeleider', role: 'Organisator' + (m.lobbyEnabled ? ' · Lobby AAN' : ''), muted: false },
        { name: 'Sanne de Vries', role: 'Deelnemer', muted: true },
        { name: 'Mohamed El Amrani', role: 'Deelnemer', muted: true },
      ];
      const othersHtml = others.map(function (p) {
        return (
          '<div class="teams-tile" title="' + escapeHtml(p.name + ' · ' + p.role) + '">' +
            '<span class="teams-tile__avatar" style="background:' + avatarColor(p.name) + ';">' + escapeHtml(initialsOf(p.name)) + '</span>' +
            '<span class="teams-tile__name">' + (p.muted ? icon('micOff', 'teams-ico--xs') : '') + '<span class="teams-tile__txt">' + escapeHtml(p.name) + '</span></span>' +
          '</div>'
        );
      }).join('');
      const sharedFileName = (state.files[0] && state.files[0].name) || 'Projectplanning_Q3.docx';
      const sharedExt = (sharedFileName.split('.').pop() || '').toLowerCase();
      const sharedAppLabel = sharedExt === 'xlsx' || sharedExt === 'xls'
        ? 'Excel'
        : (sharedExt === 'pptx' || sharedExt === 'ppt' ? 'PowerPoint' : (sharedExt === 'pdf' ? 'PDF' : 'Word'));
      const shareTile = m.shareMode === 'window'
        ? '<div class="teams-tile teams-tile--sharing">' +
            '<div class="teams-sharewin" aria-hidden="true"><span class="teams-sharewin__bar">' + escapeHtml(sharedFileName + ' — ' + sharedAppLabel) + '</span><span class="teams-sharewin__line"></span><span class="teams-sharewin__line"></span><span class="teams-sharewin__line teams-sharewin__line--short"></span></div>' +
            '<strong>Je presenteert: gedeeld app-venster</strong>' +
            '<span class="collab-badge collab-badge--ok">AVG-veilig: e-mail &amp; chat verborgen</span>' +
          '</div>'
        : ui.screenLeakPreview
          ? '<div class="teams-tile teams-tile--leak" data-tm-leak-preview="true" role="alert">' +
              '<strong>⚠ AVG-datalek op je gedeelde scherm!</strong>' +
              '<div class="teams-leak-mock" aria-label="Voorbeeld van zichtbare privémeldingen op volledig bureaublad">' +
                '<div class="teams-leak-mock__toast"><strong>Outlook-melding:</strong> Vertrouwelijk — BSN &amp; ziekmelding klant J. Jansen</div>' +
                '<div class="teams-leak-mock__toast"><strong>Privéchat:</strong> Kun je het tijdelijke wachtwoord doorsturen?</div>' +
              '</div>' +
              '<button type="button" class="teams-btn teams-btn--primary" data-tmact="stop-leak-share">Delen stoppen &amp; alleen Venster delen</button>' +
            '</div>'
          : '';
      const breakoutTile = m.breakoutRoomsCreated
        ? '<div class="teams-tile teams-tile--rooms"><strong>Breakout rooms actief</strong><span class="collab-badge collab-badge--ok">Groep 1 &amp; Groep 2 klaar</span></div>'
        : '';

      const guestAdmitted = Boolean(m.lobbyEnabled && ui.lobbyGuestStatus === 'admitted');
      const totalPeople = (m.joined ? 4 : 3) + (guestAdmitted ? 1 : 0);
      let lobbyBlock = '';
      if (m.lobbyEnabled) {
        if (ui.lobbyGuestStatus === 'waiting') {
          lobbyBlock =
            '<div class="teams-meetpanel__sec">Wachten in lobby (1)</div>' +
            '<div class="teams-meetpanel__lobby">' +
              '<div class="teams-meetpanel__row">' + avatarHtml('Gast extern', 'sm') + '<span>gast@extern-mail.nl</span></div>' +
              '<div class="teams-meetpanel__lobby-acts">' +
                '<button type="button" class="teams-btn teams-btn--primary" data-tmact="lobby-admit">Toelaten</button>' +
                '<button type="button" class="teams-btn teams-btn--danger" data-tmact="lobby-deny">Weigeren</button>' +
              '</div>' +
            '</div>';
        } else if (ui.lobbyGuestStatus === 'denied') {
          lobbyBlock =
            '<div class="teams-meetpanel__sec">Lobby (0)</div>' +
            '<div class="teams-meetpanel__note">gast@extern-mail.nl geweigerd in de lobby (AVG-beveiligd).</div>';
        }
      }

      const sidePanel = ui.meetPanel === 'people'
        ? '<aside class="teams-meetpanel" aria-label="Personen"><strong>Personen (' + totalPeople + ')</strong>' +
            lobbyBlock +
            '<div class="teams-meetpanel__sec">In deze vergadering</div>' +
            others.map(function (p) { return '<div class="teams-meetpanel__row">' + avatarHtml(p.name, 'sm') + '<span>' + escapeHtml(p.name) + '</span></div>'; }).join('') +
            (guestAdmitted ? '<div class="teams-meetpanel__row">' + avatarHtml('Gast extern', 'sm') + '<span>gast@extern-mail.nl <span class="collab-badge">Gast toegelaten</span></span></div>' : '') +
            (m.joined ? '<div class="teams-meetpanel__row">' + avatarHtml('Jij (Student)', 'sm') + '<span class="teams-inline-lbl"><span>Jij (Student)</span>' + (m.handRaised ? icon('hand', 'teams-ico--xs') : '') + '</span></div>' : '') +
          '</aside>'
        : ui.meetPanel === 'chat'
          ? '<aside class="teams-meetpanel" aria-label="Vergaderchat"><strong>Vergaderchat</strong>' +
              '<div class="teams-meetpanel__msgs">' +
                ui.meetChatMsgs.map(function (cm) {
                  return '<div class="teams-meetpanel__msg"><b>' + escapeHtml(cm.author) + '</b><span>' + formatTeamsMentions(cm.text) + '</span></div>';
                }).join('') +
              '</div>' +
              '<div class="teams-meetpanel__compose">' +
                '<input type="text" class="teams-field teams-meetpanel__input" data-tminput="meet-chat" value="' + escapeHtml(ui.drafts['meet-chat'] || '') + '" placeholder="Typ een bericht..." aria-label="Bericht in vergaderchat">' +
                '<button type="button" class="teams-btn teams-btn--primary" data-tmact="send-meet-chat" aria-label="Verstuur chatbericht">Verstuur</button>' +
              '</div>' +
            '</aside>'
          : '';

      return (
        '<div class="teams-meeting">' +
          '<div class="teams-callbar teams-meetbar" role="toolbar" aria-label="Teams vergaderbediening">' +
            '<div class="teams-meetbar__title">' +
              (m.recordingStarted ? '<span class="teams-rec-pill" role="status">● OPNAME ACTIEF</span>' : '') +
              '<strong>Vergadering in #' + escapeHtml(ch.name) + '</strong>' +
              '<span class="teams-meetbar__timer" data-tm-timer="true">' + (m.joined ? formatMeetingTimer(Math.max(1, meetingSeconds)) : 'Niet verbonden') + '</span>' +
            '</div>' +
            '<div class="teams-meetbar__group">' +
              mbtn('data-tmmpanel="chat"', 'chat', 'Chat', ui.meetPanel === 'chat') +
              mbtn('data-tmmpanel="people"', 'teams', 'Personen', ui.meetPanel === 'people') +
              mbtn('data-tmact="toggle-hand" title="Hand opsteken (Ctrl+Shift+K)"', 'hand', m.handRaised ? 'Hand omlaag' : 'Hand opsteken', m.handRaised) +
              mbtn('data-tmlayout="toggle"', 'layout', 'Weergave', ui.meetLayout === 'speaker') +
              mbtn('data-tmact="breakout"', 'apps', 'Ruimten', m.breakoutRoomsCreated) +
            '</div>' +
            '<div class="teams-meetbar__group">' +
              mbtn('data-tmact="toggle-camera" title="Camera (Ctrl+Shift+O)"', m.cameraOn ? 'video' : 'videoOff', 'Camera', m.cameraOn) +
              mbtn('data-tmact="toggle-mute" title="Microfoon dempen (Ctrl+Shift+M)"', m.micMuted ? 'micOff' : 'mic', m.micMuted ? 'Dempen opheffen' : 'Microfoon dempen', m.micMuted) +
              mbtn('data-tmmshare="toggle" aria-expanded="' + ui.shareTray + '"', 'share', 'Delen', m.shareMode !== 'none') +
            '</div>' +
            (m.joined
              ? '<button type="button" class="teams-leave" data-tmact="toggle-join" aria-pressed="true">' + icon('leave') + '<span>Verlaten</span></button>'
              : '<button type="button" class="teams-joinbtn" data-tmact="toggle-join" aria-pressed="false">' + icon('video') + '<span>Deelnemen aan vergadering</span></button>') +
          '</div>' +
          (ui.shareTray
            ? '<div class="teams-sharetray" role="group" aria-label="Inhoud delen">' +
                '<span class="teams-sharetray__title">Inhoud delen</span>' +
                '<button type="button" class="teams-sharecard teams-sharecard--safe" data-tmact="share-window" aria-pressed="' + (m.shareMode === 'window') + '">' +
                  '<span class="teams-sharecard__thumb teams-sharecard__thumb--win" aria-hidden="true"><span class="teams-thumb-bar"></span><span class="teams-thumb-line"></span><span class="teams-thumb-line"></span></span>' +
                  '<span><strong>Venster</strong><small>Alleen app-venster delen (AVG-veilig)</small></span>' +
                '</button>' +
                '<button type="button" class="teams-sharecard teams-sharecard--danger" data-tmact="share-screen">' +
                  '<span class="teams-sharecard__thumb teams-sharecard__thumb--screen" aria-hidden="true"><span class="teams-thumb-bar"></span><span class="teams-thumb-line"></span><span class="teams-thumb-toast"></span></span>' +
                  '<span><strong>Scherm</strong><small>Volledig bureaublad delen (incl. e-mail/chat)</small></span>' +
                '</button>' +
              '</div>'
            : '') +
          '<div class="teams-meetbody' + (sidePanel ? ' has-panel' : '') + '">' +
            '<div class="teams-stage-grid teams-stage' + (ui.meetLayout === 'speaker' || m.shareMode === 'window' || ui.screenLeakPreview ? ' teams-stage--speaker' : '') + '" aria-label="Teams vergaderpodium">' +
              shareTile + othersHtml + meTile + breakoutTile +
              (!m.joined ? '<div class="teams-prejoin" role="status">Je bent nog niet verbonden. Kies je audio- en video-instellingen en klik op <strong>Deelnemen aan vergadering</strong>.</div>' : '') +
            '</div>' +
            sidePanel +
          '</div>' +
          '<div class="teams-meetopts" role="group" aria-label="Vergaderopties">' +
            '<span class="teams-meetopts__title">Vergaderopties &amp; opname</span>' +
            '<button type="button" class="teams-btn" data-tmact="toggle-lobby" aria-pressed="' + m.lobbyEnabled + '">' + icon('shield') + 'Lobby inschakelen</button>' +
            '<button type="button" class="teams-btn" data-tmact="ask-consent" aria-pressed="' + m.recordingConsentAsked + '">' + icon('check') + 'Toestemming opname vragen</button>' +
            '<button type="button" class="teams-btn" data-tmact="start-rec" aria-pressed="' + m.recordingStarted + '">' + icon('rec') + 'Opname starten</button>' +
          '</div>' +
          '<div class="teams-schedule">' +
            icon('calendar') +
            '<input type="text" class="teams-field" data-tminput="sched-title" value="' + escapeHtml(ui.drafts['sched-title'] !== undefined ? ui.drafts['sched-title'] : m.scheduledTitle) + '" placeholder="Vergadering inplannen (titel)..." aria-label="Titel vergadering">' +
            '<button type="button" class="teams-btn" data-tmact="schedule-meeting">Vergadering plannen</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderGovernance() {
      const teamInitials = initialsOf(state.teamName.replace(/^Team\s+/i, ''));
      const govTabs = [
        { id: 'members', label: 'Leden' },
        { id: 'channels', label: 'Kanalen (' + state.channels.length + ')' },
        { id: 'settings', label: 'Instellingen' },
        { id: 'analytics', label: 'Analyse' },
      ];
      let govBodyHtml = '';
      if (ui.govTab === 'channels') {
        govBodyHtml =
          '<div class="teams-gov__members" role="table" aria-label="Overzicht kanalen">' +
            '<div class="teams-gov__mrow teams-gov__mrow--head" role="row"><span role="columnheader">Kanaal</span><span role="columnheader">Type &amp; Tabbladen</span></div>' +
            state.channels.map(function (c) {
              return '<div class="teams-gov__mrow" role="row"><span role="cell">#' + escapeHtml(c.name) + '</span><span role="cell">' + (c.isPrivate ? '<span class="teams-inline-lbl">' + icon('shield', 'teams-ico--xs') + '<span>Privékanaal</span></span>' : 'Standaard') + ' · ' + escapeHtml((c.tabs || []).join(', ')) + '</span></div>';
            }).join('') +
          '</div>';
      } else if (ui.govTab === 'settings') {
        govBodyHtml =
          '<div class="teams-gov__members" role="table" aria-label="Teaminstellingen">' +
            '<div class="teams-gov__mrow teams-gov__mrow--head" role="row"><span role="columnheader">Beleidsregel</span><span role="columnheader">Status</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Kanaal- &amp; gastmachtigingen beperken</span><span role="cell">' + (state.memberRolesConfigured ? '✔ Ingesteld (alleen eigenaren)' : 'Nog open voor alle leden') + '</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Teamafspraken &amp; nettiquette</span><span role="cell">' + (state.governancePolicySaved ? '✔ Vastgelegd' : 'Nog niet vastgelegd') + '</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Organisatietenant</span><span role="cell">ROC van Amsterdam (M365 Onderwijs)</span></div>' +
          '</div>';
      } else if (ui.govTab === 'analytics') {
        const totalReplies = state.threads.reduce(function (acc, t) { return acc + (t.replies ? t.replies.length : 0); }, 0);
        govBodyHtml =
          '<div class="teams-gov__members" role="table" aria-label="Teamanalyse">' +
            '<div class="teams-gov__mrow teams-gov__mrow--head" role="row"><span role="columnheader">Statistiek</span><span role="columnheader">Aantal</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Actieve leden &amp; gasten</span><span role="cell">3 gebruikers (1 gast)</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Kanalen</span><span role="cell">' + state.channels.length + ' (' + state.channels.filter(function (c) { return c.isPrivate; }).length + ' privé)</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Berichten &amp; antwoorden</span><span role="cell">' + state.threads.length + ' berichten · ' + totalReplies + ' antwoorden</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">Gedeelde bestanden</span><span role="cell">' + state.files.length + ' bestand(en)</span></div>' +
          '</div>';
      } else {
        govBodyHtml =
          '<div class="teams-gov__members" role="table" aria-label="Leden en gasten">' +
            '<div class="teams-gov__mrow teams-gov__mrow--head" role="row"><span role="columnheader">Naam</span><span role="columnheader">Rol</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">' + avatarHtml('Stagebegeleider', 'sm') + 'Stagebegeleider</span><span role="cell">Eigenaar</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">' + avatarHtml('Jij (Student)', 'sm') + 'Jij (Student)</span><span role="cell">Lid</span></div>' +
            '<div class="teams-gov__mrow" role="row"><span role="cell">' + avatarHtml('Gast extern', 'sm') + 'gast@extern-mail.nl</span><span role="cell">Gast' + (state.memberRolesConfigured ? ' · beperkt' : '') + '</span></div>' +
          '</div>';
      }
      return (
        '<div class="teams-gov">' +
          '<div class="teams-gov__head">' +
            '<span class="teams-teamtile" aria-hidden="true">' + escapeHtml(teamInitials) + '</span>' +
            '<span><strong>' + escapeHtml(state.teamName) + '</strong><small>Team beheren · Teambeheer, Rollen &amp; Digitale Identiteit (Governance)</small></span>' +
          '</div>' +
          '<div class="teams-gov__pivot" role="tablist" aria-label="Teambeheer secties">' +
            govTabs.map(function (gt) {
              const isAct = ui.govTab === gt.id;
              return '<button type="button" class="teams-gov__ptab' + (isAct ? ' is-active' : '') + '" role="tab" aria-selected="' + isAct + '" data-tmgovtab="' + gt.id + '">' + gt.label + '</button>';
            }).join('') +
          '</div>' +
          govBodyHtml +
          '<div class="teams-gov__actions">' +
            '<button type="button" class="teams-btn" data-tmact="set-roles" aria-pressed="' + state.memberRolesConfigured + '">Rollen &amp; gastmachtigingen beperken (Alleen eigenaren maken kanalen)</button>' +
            '<button type="button" class="teams-btn teams-btn--primary" data-tmact="save-gov" aria-pressed="' + state.governancePolicySaved + '">Teamafspraken &amp; nettiquette vastleggen</button>' +
          '</div>' +
        '</div>'
      );
    }

    function render() {
      if (isRendering || destroyed) return;
      isRendering = true;
      let focusKey = null;
      let hadFocus = false;
      try {
        if (typeof document !== 'undefined' && document.activeElement && containerEl.contains(document.activeElement)) {
          hadFocus = true;
          focusKey = document.activeElement.getAttribute('data-tminput');
        }
      } catch (_err) {}
      try {
        renderInternal();
        restoreFocus(hadFocus, focusKey);
      } finally {
        isRendering = false;
      }
    }

    function restoreFocus(hadFocus, focusKey) {
      if (!hadFocus) return;
      try {
        let el = null;
        if (focusKey) {
          el = containerEl.querySelector('[data-tminput="' + focusKey + '"]');
        }
        if (!el) el = containerEl.querySelector('[data-teams-root="true"]');
        if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
      } catch (_err) {}
    }

    function renderRailContextBanner(ch) {
      if (ui.rail === 'activiteit') {
        return (
          '<div class="teams-rail-banner teams-rail-banner--activity" role="region" aria-label="Activiteit overzicht">' +
            '<strong class="teams-inline-lbl">' + icon('bell', 'teams-ico--sm') + '<span>Activiteit — Recente meldingen</span></strong>' +
            '<span>• <strong>Stagebegeleider</strong> plaatste een bericht in #' + escapeHtml(ch.name) + ' · • <strong>Sanne de Vries</strong> bewerkte een gedeeld document.</span>' +
          '</div>'
        );
      }
      if (ui.rail === 'chat') {
        return (
          '<div class="teams-rail-banner teams-rail-banner--chat" role="region" aria-label="Chat overzicht">' +
            '<strong class="teams-inline-lbl">' + icon('chat', 'teams-ico--sm') + '<span>Chat — Directe gesprekken</span></strong>' +
            '<span>Recente 1-op-1 chats: Stagebegeleider (Beschikbaar) · Sanne de Vries. Voor teamopdrachten plaats je een bericht in kanaal #' + escapeHtml(ch.name) + ' hieronder.</span>' +
          '</div>'
        );
      }
      if (ui.rail === 'oproepen') {
        return (
          '<div class="teams-rail-banner teams-rail-banner--calls" role="region" aria-label="Oproepen overzicht">' +
            '<strong class="teams-inline-lbl">' + icon('phone', 'teams-ico--sm') + '<span>Oproepen — Snelkiezer</span></strong>' +
            '<span>Contacten: Stagebegeleider · Sanne de Vries · Mohamed El Amrani. Klik op <em>Deelnemen aan vergadering</em> om een videogesprek te starten.</span>' +
          '</div>'
        );
      }
      return '';
    }

    function renderInternal() {
      const ch = curChannel();
      // Net als in echte Teams krijgt een vergadering het volledige venster (kanaallijst verborgen)
      const showList = ui.showChannels && state.activeSection !== 'meeting';
      let mainHtml = '';
      if (state.activeSection === 'posts') {
        mainHtml = renderPosts(ch);
      } else if (state.activeSection === 'files') {
        mainHtml = renderFiles(ch);
      } else if (state.activeSection === 'meeting') {
        mainHtml = renderMeeting(ch);
      } else {
        mainHtml = renderGovernance();
      }

      const statusHelpBySec = {
        posts: 'Tip: reageer op een bestaande thread of plaats een nieuw bericht (gebruik @ voor vermeldingen).',
        files: 'Tip: open een bestand om samen te bewerken, pin het vast als tabblad of koppel een app-tab.',
        meeting: 'Tip: neem deel, demp je microfoon, deel alleen een app-venster (AVG) en vraag toestemming vóór opname.',
        governance: 'Tip: stel rol- en gastmachtigingen in en leg teamafspraken vast.',
      };

      containerEl.innerHTML =
        '<div class="collab-app teams-app" data-teams-root="true" tabindex="-1" style="--collab-accent: ' + ACCENT_COLOR + ';">' +
          renderTitleBar() +
          '<div class="teams-shell' + (!showList ? ' teams-shell--no-list' : '') + '">' +
            renderRail() +
            (showList ? renderListPane() : '') +
            '<section class="teams-main" aria-label="Kanaal ' + escapeHtml(ch.name) + '">' +
              renderChannelHeader(ch) +
              renderRailContextBanner(ch) +
              '<div class="teams-main__body teams-main__body--' + escapeHtml(state.activeSection) + '">' + mainHtml + '</div>' +
            '</section>' +
          '</div>' +
          '<div class="collab-status teams-status">' +
            '<span>Microsoft Teams · #' + escapeHtml(ch.name) + ' (' + state.channels.length + ' kanalen)</span>' +
            '<span>' + escapeHtml(statusHelpBySec[state.activeSection] || statusHelpBySec.posts) + '</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function insertIntoComposer(txt) {
      const ta = containerEl.querySelector('[data-tminput="post-text"]');
      if (!ta) return;
      const cur = ta.value;
      const sep = cur && !/\s$/.test(cur) ? ' ' : '';
      ta.value = cur + sep + txt;
      ui.drafts['post-text'] = ta.value;
      try {
        ta.focus({ preventScroll: true });
        ta.setSelectionRange(ta.value.length, ta.value.length);
      } catch (_err) {}
    }

    function applyComposerFormat(fmt) {
      const ta = containerEl.querySelector('[data-tminput="post-text"]');
      if (!ta) return;
      const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;
      const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;
      const selected = ta.value.slice(start, end);
      let insert = '';
      if (fmt === 'bold') insert = '**' + (selected || 'vet') + '**';
      else if (fmt === 'italic') insert = '*' + (selected || 'cursief') + '*';
      else if (fmt === 'underline') insert = '__' + (selected || 'onderstreept') + '__';
      else if (fmt === 'strike') insert = '~~' + (selected || 'doorgehaald') + '~~';
      else if (fmt === 'ul') insert = (start > 0 && ta.value.charAt(start - 1) !== '\n' ? '\n' : '') + '• ' + (selected || '');
      else if (fmt === 'ol') insert = (start > 0 && ta.value.charAt(start - 1) !== '\n' ? '\n' : '') + '1. ' + (selected || '');
      else if (fmt === 'quote') insert = (start > 0 && ta.value.charAt(start - 1) !== '\n' ? '\n' : '') + '> ' + (selected || '');
      ta.value = ta.value.slice(0, start) + insert + ta.value.slice(end);
      ui.drafts['post-text'] = ta.value;
      try {
        ta.focus({ preventScroll: true });
        const pos = start + insert.length;
        ta.setSelectionRange(pos, pos);
      } catch (_err) {}
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-teams-root="true"]');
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
          if (ui.openMenu || ui.mentionPickerOpen) {
            ui.openMenu = null;
            ui.mentionPickerOpen = false;
            render();
          }
        });

        // Echte Teams-sneltoetsen (alleen Ctrl/Meta-combinaties, typen blijft ongestoord)
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && (ui.openMenu || ui.shareTray || ui.mentionPickerOpen)) {
            ui.openMenu = null;
            ui.shareTray = false;
            ui.mentionPickerOpen = false;
            render();
            return;
          }
          if (!(ev.ctrlKey || ev.metaKey)) return;
          const k = String(ev.key || '').toLowerCase();
          if (!ev.shiftKey && k === 'e') {
            ev.preventDefault();
            const s = containerEl.querySelector('[data-tminput="search"]');
            if (s) s.focus();
          } else if (ev.shiftKey && k === 'm' && state.activeSection === 'meeting') {
            ev.preventDefault();
            runAction('toggle-mute', null, null);
          } else if (ev.shiftKey && k === 'k' && state.activeSection === 'meeting') {
            ev.preventDefault();
            runAction('toggle-hand', null, null);
          } else if (ev.shiftKey && k === 'o' && state.activeSection === 'meeting') {
            ev.preventDefault();
            runAction('toggle-camera', null, null);
          } else if (ev.shiftKey && k === 'x' && state.activeSection === 'posts') {
            ev.preventDefault();
            ui.composerExpanded = !ui.composerExpanded;
            render();
          }
        });
      }

      const dropBtns = containerEl.querySelectorAll('[data-tmdrop]');
      for (let i = 0; i < dropBtns.length; i += 1) {
        dropBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-tmdrop');
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      const secBtns = containerEl.querySelectorAll('[data-tmsec]');
      for (let i = 0; i < secBtns.length; i += 1) {
        secBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.activeSection = this.getAttribute('data-tmsec');
          const railId = this.getAttribute('data-tmrail');
          if (railId) {
            ui.rail = railId;
          } else if (state.activeSection === 'meeting') {
            if (ui.rail !== 'oproepen') ui.rail = 'agenda';
          } else {
            ui.rail = 'teams';
          }
          ui.openMenu = null;
          ui.shareTray = false;
          ui.mentionPickerOpen = false;
          render();
        });
      }

      const chBtns = containerEl.querySelectorAll('[data-tmch]');
      for (let i = 0; i < chBtns.length; i += 1) {
        chBtns[i].addEventListener('click', function () {
          state.activeChannelId = this.getAttribute('data-tmch');
          ui.openMenu = null;
          ui.mentionPickerOpen = false;
          if (state.activeSection === 'governance') state.activeSection = 'posts';
          ui.rail = 'teams';
          render();
        });
      }

      const govTabBtns = containerEl.querySelectorAll('[data-tmgovtab]');
      for (let gt = 0; gt < govTabBtns.length; gt += 1) {
        govTabBtns[gt].addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.govTab = this.getAttribute('data-tmgovtab') || 'members';
          render();
        });
      }

      // Bewaar concepten in invoervelden zodat tekst niet verdwijnt bij een her-render
      const draftInputs = containerEl.querySelectorAll('[data-tminput]');
      for (let d = 0; d < draftInputs.length; d += 1) {
        const key = draftInputs[d].getAttribute('data-tminput');
        if (key === 'coauthor-body' || key === 'search') continue;
        if (key === 'new-chan-priv') {
          draftInputs[d].addEventListener('change', function () {
            ui.drafts['new-chan-priv'] = Boolean(this.checked);
          });
          continue;
        }
        draftInputs[d].addEventListener('input', function () {
          ui.drafts[key] = this.value;
        });
        draftInputs[d].addEventListener('change', function () {
          ui.drafts[key] = this.value;
          if (key === 'post-type') {
            render();
          }
        });
      }

      // Zoeken in de titelbalk
      const searchInp = containerEl.querySelector('[data-tminput="search"]');
      if (searchInp) {
        searchInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            ui.search = this.value;
            if (ui.search.trim()) {
              state.activeSection = 'posts';
              ui.rail = 'teams';
            }
            render();
          } else if (ev.key === 'Escape') {
            ui.search = '';
            render();
          }
        });
        searchInp.addEventListener('search', function () {
          ui.search = this.value;
          render();
        });
      }

      // Live co-authoring document input inside Teams
      const coArea = containerEl.querySelector('[data-tminput="coauthor-body"]');
      if (coArea && ui.coauthorFileId) {
        coArea.addEventListener('input', function () {
          ui.coauthorDrafts[ui.coauthorFileId] = this.value;
          const stamp = nowLabel();
          ui.coauthorSavedAt[ui.coauthorFileId] = stamp;
          const savedBadge = containerEl.querySelector('[data-tm-cosaved="true"]');
          if (savedBadge) {
            savedBadge.textContent = '● Sanne (collega) bewerkt mee · Opgeslagen in SharePoint · ' + stamp;
          }
        });
      }

      // Enter-to-send for thread replies, new posts, channels, tabs, scheduled meetings, and meeting chat
      const replyInputs = containerEl.querySelectorAll('[data-tminput^="reply-"]');
      for (let r = 0; r < replyInputs.length; r += 1) {
        replyInputs[r].addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const tid = this.getAttribute('data-tminput').slice(6);
            const btn = containerEl.querySelector('[data-tmact="reply"][data-tid="' + tid + '"]');
            if (btn) btn.click();
          }
        });
      }
      const tmEnterPairs = [
        { inp: 'post-text', act: 'new-post' },
        { inp: 'new-chan', act: 'add-chan' },
        { inp: 'new-tab', act: 'add-tab' },
        { inp: 'sched-title', act: 'schedule-meeting' },
        { inp: 'meet-chat', act: 'send-meet-chat' },
      ];
      for (let ep = 0; ep < tmEnterPairs.length; ep += 1) {
        const pair = tmEnterPairs[ep];
        const inpEl = containerEl.querySelector('[data-tminput="' + pair.inp + '"]');
        if (inpEl) {
          inpEl.addEventListener('keydown', function (ev) {
            // Shift+Enter = nieuwe regel in het berichtvak (zoals in echte Teams)
            if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
              ev.preventDefault();
              const btn = containerEl.querySelector('[data-tmact="' + pair.act + '"]');
              if (btn) btn.click();
            }
          });
        }
      }

      // Interactive formatting bar buttons
      const fmtBtns = containerEl.querySelectorAll('[data-tmfmt]');
      for (let fb = 0; fb < fmtBtns.length; fb += 1) {
        fmtBtns[fb].addEventListener('click', function (ev) {
          ev.stopPropagation();
          applyComposerFormat(this.getAttribute('data-tmfmt'));
        });
      }

      // @mention suggestion picker items
      const mentionBtns = containerEl.querySelectorAll('[data-tmmention]');
      for (let mb = 0; mb < mentionBtns.length; mb += 1) {
        mentionBtns[mb].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mTxt = this.getAttribute('data-tmmention') || '@Team';
          ui.mentionPickerOpen = false;
          const cur = ui.drafts['post-text'] || '';
          const sep = cur && !/\s$/.test(cur) ? ' ' : '';
          ui.drafts['post-text'] = cur + sep + mTxt + ' ';
          render();
          const ta = containerEl.querySelector('[data-tminput="post-text"]');
          if (ta) {
            try {
              ta.focus({ preventScroll: true });
              ta.setSelectionRange(ta.value.length, ta.value.length);
            } catch (_err) {}
          }
        });
      }

      // Composer-werkbalk (Opmaak, Emoji, GIF, Bijlage, @)
      const compBtns = containerEl.querySelectorAll('[data-tmcomp]');
      for (let c = 0; c < compBtns.length; c += 1) {
        compBtns[c].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const what = this.getAttribute('data-tmcomp');
          ui.openMenu = null;
          if (what === 'format') {
            ui.composerExpanded = !ui.composerExpanded;
            ui.mentionPickerOpen = false;
            render();
            const ta = containerEl.querySelector('[data-tminput="post-text"]');
            if (ta) ta.focus({ preventScroll: true });
          } else if (what === 'emoji') {
            insertIntoComposer('🙂');
          } else if (what === 'mention') {
            ui.mentionPickerOpen = !ui.mentionPickerOpen;
            render();
          } else if (what === 'gif') {
            feedback('GIF\'s zijn in deze oefenomgeving uitgeschakeld door je organisatie.');
          } else if (what === 'attach') {
            feedback('Bijlagen deel je via het tabblad Bestanden van dit kanaal (één centrale versie in SharePoint).');
          }
        });
      }

      // Vergadering: zijpanelen, weergave en deel-lade
      const panelBtns = containerEl.querySelectorAll('[data-tmmpanel]');
      for (let p = 0; p < panelBtns.length; p += 1) {
        panelBtns[p].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const pid = this.getAttribute('data-tmmpanel');
          ui.meetPanel = ui.meetPanel === pid ? null : pid;
          render();
        });
      }
      const layoutBtn = containerEl.querySelector('[data-tmlayout]');
      if (layoutBtn) {
        layoutBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.meetLayout = ui.meetLayout === 'speaker' ? 'gallery' : 'speaker';
          render();
        });
      }
      const shareBtn = containerEl.querySelector('[data-tmmshare]');
      if (shareBtn) {
        shareBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ui.shareTray = !ui.shareTray;
          render();
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-tmact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          runAction(this.getAttribute('data-tmact'), this.getAttribute('data-val'), this.getAttribute('data-tid'), this);
        });
      }
    }

    function runAction(act, val, tidAttr, btnEl) {
      const ch = curChannel();
      ui.openMenu = null;
      if (act === 'set-presence') {
        ui.presence = val || 'available';
        sync('Aanwezigheidsstatus ingesteld op ' + (ui.presence === 'dnd' ? 'Niet storen (meldingen gedempt)' : ui.presence === 'busy' ? 'Bezet' : ui.presence === 'away' ? 'Afwezig' : 'Beschikbaar') + '.');
      } else if (act === 'toggle-channels') {
        ui.showChannels = !ui.showChannels;
        render();
      } else if (act === 'react') {
        const tid = tidAttr;
        if (!tid || !val) return;
        ui.reactions[tid] = ui.reactions[tid] || {};
        ui.reactions[tid][val] = !ui.reactions[tid][val];
        render();
      } else if (act === 'focus-reply') {
        const inp = containerEl.querySelector('[data-tminput="reply-' + tidAttr + '"]');
        if (inp) inp.focus();
      } else if (act === 'copy-msg') {
        const th = state.threads.find(function (t) { return t.id === tidAttr; });
        if (th) {
          const wpClip = (typeof window !== 'undefined' && window.O365 && window.O365.WorkplaceClipboard) ||
            (global.O365 && global.O365.WorkplaceClipboard);
          if (wpClip && typeof wpClip.copy === 'function') {
            wpClip.copy(String(th.text || ''), 'Teams');
          }
          ui.copiedThreadId = th.id;
          render();
          feedback('Bericht gekopieerd naar het Windows-klembord.');
        }
      } else if (act === 'reply-mention') {
        const tid = tidAttr;
        if (!tid) return;
        const inp = containerEl.querySelector('[data-tminput="reply-' + tid + '"]');
        const cur = (inp ? inp.value : ui.drafts['reply-' + tid]) || '';
        const sep = cur && !/\s$/.test(cur) ? ' ' : '';
        const nextVal = cur + sep + '@Stagebegeleider ';
        ui.drafts['reply-' + tid] = nextVal;
        if (inp) {
          inp.value = nextVal;
          try {
            inp.focus({ preventScroll: true });
            inp.setSelectionRange(nextVal.length, nextVal.length);
          } catch (_err) {}
        }
      } else if (act === 'clear-search') {
        ui.search = '';
        render();
      } else if (act === 'focus-add-tab') {
        state.activeSection = 'files';
        ui.rail = 'teams';
        render();
        const inp = containerEl.querySelector('[data-tminput="new-tab"]');
        if (inp) inp.focus();
      } else if (act === 'meet-now') {
        state.activeSection = 'meeting';
        ui.rail = 'agenda';
        if (!state.meeting.joined) {
          state.meeting.joined = true;
          sync('Nu vergaderen gestart in #' + ch.name + ': je neemt deel aan de Teams-vergadering.');
        } else {
          render();
        }
      } else if (act === 'send-meet-chat') {
        const inp = containerEl.querySelector('[data-tminput="meet-chat"]');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) return;
        ui.meetChatMsgs.push({ author: 'Jij (Student)', text: txt });
        ui.drafts['meet-chat'] = '';
        render();
      } else if (act === 'lobby-admit') {
        ui.lobbyGuestStatus = 'admitted';
        render();
        feedback('Externe gast (gast@extern-mail.nl) toegelaten uit de lobby. Controleer bij vertrouwelijk overleg altijd eerst of externen wel mogen meeluisteren.');
      } else if (act === 'lobby-deny') {
        ui.lobbyGuestStatus = 'denied';
        render();
        feedback('Externe gast (gast@extern-mail.nl) geweigerd in de lobby — goede AVG-controle op wie toegang krijgt tot de vergadering.');
      } else if (act === 'stop-leak-share') {
        ui.screenLeakPreview = false;
        if (!state.meeting.joined) {
          render();
          feedback('Voorbeeld gesloten. Klik eerst op "Deelnemen aan vergadering" en deel daarna alleen een app-venster (AVG-veilig).');
          return;
        }
        state.meeting.shareMode = 'window';
        sync('Volledig bureaublad gestopt! Alleen het specifieke app-venster wordt nu gedeeld (AVG-veilige schermdeel-hygiëne).', 'success');
      } else if (act === 'add-chan') {
        const inp = containerEl.querySelector('[data-tminput="new-chan"]');
        const priv = containerEl.querySelector('[data-tminput="new-chan-priv"]');
        const nm = inp ? inp.value.trim() : '';
        if (!nm) {
          feedback('Typ eerst een duidelijke kanaalnaam in het veld en klik daarna opnieuw op + Kanaal toevoegen.');
          if (inp) inp.focus();
          return;
        }
        const id = 'ch_' + (state.channels.length + 1);
        const isPriv = priv ? Boolean(priv.checked) : Boolean(ui.drafts['new-chan-priv']);
        state.channels.push({ id, name: nm, isPrivate: isPriv, tabs: ['Berichten', 'Bestanden'] });
        state.activeChannelId = id;
        ui.drafts['new-chan'] = '';
        ui.drafts['new-chan-priv'] = false;
        const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
        const privCheck = rules.find(function (r) { return r && r.type === 'channelCreated' && r.isPrivate === true; });
        if (privCheck && !isPriv) {
          sync(
            'Kanaal "#' + nm + '" aangemaakt als standaard kanaal, maar deze opdracht vraagt om een Privékanaal (beperkte toegang). Vink eerst "Privékanaal (beperkte toegang)" aan voor vertrouwelijke onderwerpen.',
            'info'
          );
          return;
        }
        sync('Kanaal "#' + nm + '" aangemaakt.' + (isPriv ? ' (Privékanaal met beperkte toegang)' : ''), 'success');
      } else if (act === 'reply') {
        const tid = tidAttr;
        const inp = containerEl.querySelector('[data-tminput="reply-' + tid + '"]');
        const txt = inp ? inp.value.trim() : '';
        if (txt.length < 3) {
          recordErr('Typ eerst een duidelijk zakelijk antwoord in de thread.');
          return;
        }
        const th = state.threads.find(function (t) { return t.id === tid; });
        if (th) {
          th.replies.push({ author: 'Jij (Student)', text: txt });
          ui.times[th.id + ':' + (th.replies.length - 1)] = nowLabel();
          ui.drafts['reply-' + tid] = '';
          const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
          const repCheck = rules.find(function (r) {
            return r && r.type === 'threadReply' && (!r.threadId || r.threadId === tid);
          });
          if (repCheck && repCheck.requireMention && txt.indexOf('@') === -1) {
            sync(
              'Antwoord geplaatst in de thread, maar zonder @vermelding. Klik op het @-knopje (bijv. @Stagebegeleider) zodat de ontvanger direct een Teams-melding ontvangt.',
              'info'
            );
            return;
          }
          if (repCheck && repCheck.includes && txt.toLowerCase().indexOf(String(repCheck.includes).toLowerCase()) === -1) {
            sync(
              'Antwoord geplaatst in de thread — tip: neem ook "' + repCheck.includes + '" op in je reactie zodat de inhoud aansluit op de opdracht.',
              'info'
            );
            return;
          }
          if (repCheck && txt.length < (Number(repCheck.minLength) || 5)) {
            const reqRepLen = Number(repCheck.minLength) || 5;
            sync(
              'Antwoord geplaatst in de thread, maar het is nog wat kort (' + txt.length + ' tekens). Voor deze opdracht is een duidelijk antwoord van minimaal ' + reqRepLen + ' tekens vereist.',
              'info'
            );
            return;
          }
          sync('Antwoord netjes geplaatst in de bestaande thread.', 'success');
        }
      } else if (act === 'new-post') {
        const tSel = containerEl.querySelector('[data-tminput="post-type"]');
        const inp = containerEl.querySelector('[data-tminput="post-text"]');
        const headInp = containerEl.querySelector('[data-tminput="post-headline"]');
        const txt = inp ? inp.value.trim() : '';
        if (txt.length < 5) {
          recordErr('Schrijf een volledig bericht voordat je het in het kanaal plaatst.');
          return;
        }
        const postType = (tSel && tSel.value) || ui.drafts['post-type'] || 'post';
        const headline = postType === 'announcement'
          ? ((headInp ? headInp.value : ui.drafts['post-headline']) || '').trim()
          : '';
        const newId = 'th_' + (state.threads.length + 1);
        state.threads.push({
          id: newId,
          channelId: ch.id,
          author: 'Jij (Student)',
          type: postType,
          headline,
          text: txt,
          replies: [],
        });
        ui.times[newId] = nowLabel();
        ui.drafts['post-text'] = '';
        ui.drafts['post-headline'] = '';
        ui.drafts['post-type'] = 'post';
        ui.mentionPickerOpen = false;
        ui.search = '';
        const rules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
        const postCheck = rules.find(function (r) { return r && r.type === 'postCreated'; });
        const threadCheck = rules.find(function (r) { return r && r.type === 'threadReply'; });
        if (!postCheck && threadCheck) {
          sync(
            'Je hebt een nieuw gesprek gestart in #' + ch.name + '. Tip voor Microsoft Teams: reageer bij een bestaand onderwerp via "Beantwoorden" in de bestaande thread, zodat alle reacties overzichtelijk bij elkaar blijven.',
            'info'
          );
        } else if (postCheck && postCheck.channelId && postCheck.channelId !== ch.id) {
          const expectedCh = state.channels.find(function (c) { return c.id === postCheck.channelId; });
          sync(
            'Bericht geplaatst in #' + ch.name + ', maar voor deze opdracht hoort het bericht in #' + (expectedCh ? expectedCh.name : postCheck.channelId) + '. In Microsoft Teams houd je onderwerpen per kanaal gescheiden zodat de juiste collega\'s het direct terugvinden.',
            'info'
          );
        } else if (postCheck && postCheck.channelNameIncludes && ch.name.toLowerCase().indexOf(String(postCheck.channelNameIncludes).toLowerCase()) === -1) {
          sync(
            'Bericht geplaatst in #' + ch.name + ', maar voor deze opdracht hoort het bericht in een kanaal met "' + postCheck.channelNameIncludes + '" in de naam. Schakel links eerst naar het juiste kanaal.',
            'info'
          );
        } else if (postCheck && postCheck.postType === 'announcement' && postType !== 'announcement') {
          sync(
            'Bericht geplaatst als gewoon bericht in #' + ch.name + '. Kies voor belangrijke teammededelingen het type "Aankondiging" zodat de opvallende banner direct zichtbaar is voor het hele team.',
            'info'
          );
        } else if (postCheck && postCheck.requireMention && txt.indexOf('@') === -1) {
          sync(
            'Bericht geplaatst in #' + ch.name + ', maar zonder @vermelding. Gebruik in Microsoft Teams een @vermelding (bijv. @Stagebegeleider) zodat de ontvanger direct een melding ontvangt.',
            'info'
          );
        } else if (postCheck && txt.length < (Number(postCheck.minLength) || 8)) {
          const reqPostLen = Number(postCheck.minLength) || 8;
          sync(
            'Bericht geplaatst in #' + ch.name + ', maar het bericht is nog wat kort (' + txt.length + ' tekens). Schrijf voor deze opdracht een duidelijk bericht van minimaal ' + reqPostLen + ' tekens.',
            'info'
          );
        } else {
          sync('Bericht geplaatst in #' + ch.name + '.', 'success');
        }
      } else if (act === 'edit-file') {
        const fid = btnEl ? btnEl.getAttribute('data-fid') : null;
        const f = state.files.find(function (x) { return x.id === fid; });
        if (f) {
          f.edited = true;
          ui.coauthorFileId = f.id;
          sync('Bestand "' + f.name + '" geopend om direct in Teams samen te bewerken.');
        }
      } else if (act === 'pin-file') {
        const fid = btnEl ? btnEl.getAttribute('data-fid') : null;
        const f = state.files.find(function (x) { return x.id === fid; });
        if (f) {
          f.pinnedAsTab = true;
          if (ch.tabs.indexOf(f.name) === -1) ch.tabs.push(f.name);
          sync('Bestand "' + f.name + '" vastgepind als tabblad in #' + ch.name + '.', 'success');
        }
      } else if (act === 'add-tab') {
        const inp = containerEl.querySelector('[data-tminput="new-tab"]');
        const nm = inp ? inp.value.trim() : '';
        if (!nm) {
          feedback('Typ eerst de naam van een app of tabblad (bijv. Planner) en klik daarna opnieuw op + Tabblad koppelen.');
          if (inp) inp.focus();
          return;
        }
        ch.tabs.push(nm);
        ui.drafts['new-tab'] = '';
        sync('Tabblad "' + nm + '" gekoppeld aan #' + ch.name + '.');
      } else if (act === 'toggle-join') {
        state.meeting.joined = !state.meeting.joined;
        if (!state.meeting.joined) {
          state.meeting.shareMode = 'none';
          state.meeting.recordingStarted = false;
          state.meeting.handRaised = false;
          ui.shareTray = false;
          ui.screenLeakPreview = false;
        }
        sync(state.meeting.joined ? 'Deelgenomen aan de Teams-vergadering.' : 'Vergadering verlaten.');
      } else if (act === 'toggle-mute') {
        state.meeting.micMuted = !state.meeting.micMuted;
        sync(state.meeting.micMuted ? 'Microfoon gedempt (goede vergaderetiquette!).' : 'Microfoon ingeschakeld.');
      } else if (act === 'toggle-camera') {
        state.meeting.cameraOn = !state.meeting.cameraOn;
        sync(state.meeting.cameraOn ? 'Camera ingeschakeld (achtergrond vervaagd).' : 'Camera uitgeschakeld.');
      } else if (act === 'toggle-hand') {
        if (!state.meeting.joined) {
          feedback('Klik eerst op "Deelnemen aan vergadering" voordat je je hand opsteekt — net als in echte Microsoft Teams werkt dit pas zodra je in het gesprek zit.');
          return;
        }
        state.meeting.handRaised = !state.meeting.handRaised;
        sync(state.meeting.handRaised ? 'Hand opgestoken om het woord te vragen.' : 'Hand omlaag.');
      } else if (act === 'toggle-lobby') {
        state.meeting.lobbyEnabled = !state.meeting.lobbyEnabled;
        if (state.meeting.lobbyEnabled && ui.lobbyGuestStatus === 'denied') {
          ui.lobbyGuestStatus = 'waiting';
        }
        sync(state.meeting.lobbyEnabled ? 'Lobby ingeschakeld zodat externen eerst worden toegelaten.' : 'Lobby uitgeschakeld.');
      } else if (act === 'share-screen') {
        ui.shareTray = false;
        ui.screenLeakPreview = true;
        render();
        recordErr('Privacyrisico! Als je je volledige bureaublad deelt kunnen vertrouwelijke e-mails of chatmeldingen in beeld komen. Kies "Alleen app-venster delen"!');
      } else if (act === 'share-window') {
        if (!state.meeting.joined) {
          ui.shareTray = false;
          render();
          feedback('Klik eerst op "Deelnemen aan vergadering" voordat je een venster deelt in Microsoft Teams.');
          return;
        }
        state.meeting.shareMode = 'window';
        ui.shareTray = false;
        ui.screenLeakPreview = false;
        sync('Alleen het specifieke app-venster gedeeld (AVG-veilige schermdeel-hygiëne).', 'success');
      } else if (act === 'ask-consent') {
        if (!state.meeting.joined) {
          feedback('Klik eerst op "Deelnemen aan vergadering" voordat je toestemming voor een opname vraagt in Microsoft Teams.');
          return;
        }
        state.meeting.recordingConsentAsked = true;
        sync('Alle deelnemers hebben toestemming gegeven voor de opname (AVG).');
      } else if (act === 'start-rec') {
        if (!state.meeting.joined) {
          feedback('Klik eerst op "Deelnemen aan vergadering" voordat je een vergaderopname start in Microsoft Teams.');
          return;
        }
        if (!state.meeting.recordingConsentAsked) {
          recordErr('AVG-regel: vraag eerst expliciet toestemming aan alle deelnemers voordat je een opname start!');
          return;
        }
        state.meeting.recordingStarted = true;
        sync('Vergaderopname gestart met toestemming van deelnemers.', 'success');
      } else if (act === 'breakout') {
        if (!state.meeting.joined) {
          feedback('Klik eerst op "Deelnemen aan vergadering" voordat je breakout rooms aanmaakt in Microsoft Teams.');
          return;
        }
        state.meeting.breakoutRoomsCreated = true;
        sync('Breakout rooms aangemaakt en deelnemers verdeeld.', 'success');
      } else if (act === 'schedule-meeting') {
        const inp = containerEl.querySelector('[data-tminput="sched-title"]');
        const nm = inp ? inp.value.trim() : '';
        if (!nm) {
          recordErr('Geef de geplande vergadering een duidelijke titel.');
          return;
        }
        state.meeting.scheduledTitle = nm;
        delete ui.drafts['sched-title'];
        sync('Teams-vergadering "' + nm + '" ingepland.');
      } else if (act === 'set-roles') {
        state.memberRolesConfigured = true;
        sync('Kanaal- en gastmachtigingen veilig ingericht.');
      } else if (act === 'save-gov') {
        state.governancePolicySaved = true;
        sync('Teamafspraken voor samenwerking en digitale identiteit vastgelegd.', 'success');
      }
    }

    syncMeetingTimer();
    render();

    return {
      reset: function () {
        stopMeetingTimer();
        meetingSeconds = 0;
        state = createInitialState(cfg);
        completed = false;
        ui = freshUi();
        syncMeetingTimer();
        render();
      },
      destroy: function () {
        destroyed = true;
        stopMeetingTimer();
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

  const TeamsEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    formatTeamsMentions,
    getTeamsFileBadge,
    buildCoauthorStarter,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.TeamsEngine = TeamsEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, TeamsEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = TeamsEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TeamsEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
