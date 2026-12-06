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
    return escapeHtml(val).replace(/(^|\s)(@[A-Za-zÀ-ÿ0-9_-]+)/g, '$1<span class="teams-mention">$2</span>');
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
        joined: false,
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
          const typeOk = !rule.postType || t.type === rule.postType;
          const mentionOk = !rule.requireMention || t.text.indexOf('@') !== -1;
          const minOk = t.text.trim().length >= (Number(rule.minLength) || 8);
          return chOk && typeOk && mentionOk && minOk;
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

  function mount(containerEl, mission, api) {
    const cfg = (mission && mission.config) || {};
    let state = createInitialState(cfg);
    let completed = false;
    let destroyed = false;
    let isRendering = false;
    const ui = {
      openMenu: null,
      presence: 'available', // 'available' | 'busy' | 'dnd'
      showChannels: true,
      coauthorFileId: null,
      coauthorDrafts: {},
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
            summary: cfg.completionSummary || 'Sterk samengewerkt in Microsoft Teams! Alle kanaal- en vergaderacties zijn geslaagd.',
          });
        }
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

    function renderMenuBar() {
      const m = state.meeting;
      const presLabel = ui.presence === 'dnd' ? 'Niet storen' : ui.presence === 'busy' ? 'Bezet' : 'Beschikbaar';
      const presColor = ui.presence === 'dnd' ? '#dc2626' : ui.presence === 'busy' ? '#ea580c' : '#16a34a';
      const statusMenu =
        '<div class="collab-menu__section">Aanwezigheidsstatus</div>' +
        '<button type="button" class="collab-menu__item' + (ui.presence === 'available' ? ' is-selected' : '') + '" role="menuitem" data-tmact="set-presence" data-val="available"><span>Beschikbaar</span>' + (ui.presence === 'available' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (ui.presence === 'busy' ? ' is-selected' : '') + '" role="menuitem" data-tmact="set-presence" data-val="busy"><span>Bezet</span>' + (ui.presence === 'busy' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (ui.presence === 'dnd' ? ' is-selected' : '') + '" role="menuitem" data-tmact="set-presence" data-val="dnd"><span>Niet storen (meldingen uit)</span>' + (ui.presence === 'dnd' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
      const viewMenu =
        '<div class="collab-menu__section">Onderdelen</div>' +
        '<button type="button" class="collab-menu__item' + (state.activeSection === 'posts' ? ' is-selected' : '') + '" role="menuitem" data-tmsec="posts"><span>Berichten &amp; Threads</span>' + (state.activeSection === 'posts' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeSection === 'files' ? ' is-selected' : '') + '" role="menuitem" data-tmsec="files"><span>Bestanden &amp; Tabbladen</span>' + (state.activeSection === 'files' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeSection === 'meeting' ? ' is-selected' : '') + '" role="menuitem" data-tmsec="meeting"><span>Online vergadering</span>' + (state.activeSection === 'meeting' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item' + (state.activeSection === 'governance' ? ' is-selected' : '') + '" role="menuitem" data-tmsec="governance"><span>Teambeheer &amp; Rollen</span>' + (state.activeSection === 'governance' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<div class="collab-menu__divider"></div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="toggle-channels"><span>Kanaallijst links tonen</span>' + (ui.showChannels ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';
      const meetMenu =
        '<div class="collab-menu__section">Vergaderacties &amp; AVG</div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="toggle-join"><span>' + (m.joined ? 'Vergadering verlaten' : 'Deelnemen aan vergadering') + '</span>' + (m.joined ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="toggle-mute"><span>Microfoon dempen</span>' + (m.micMuted ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="toggle-hand"><span>Hand opsteken</span>' + (m.handRaised ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="toggle-lobby"><span>Lobby inschakelen</span>' + (m.lobbyEnabled ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<div class="collab-menu__divider"></div>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="share-window"><span>Alleen app-venster delen (AVG)</span>' + (m.shareMode === 'window' ? '<span class="collab-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="collab-menu__item" role="menuitem" data-tmact="ask-consent"><span>Opname-toestemming vragen</span>' + (m.recordingConsentAsked ? '<span class="collab-menu__check">✓</span>' : '') + '</button>';

      return (
        '<div class="collab-menubar" role="toolbar" aria-label="Teams menubalk">' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-tmdrop="status" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'status') + '"><span class="collab-status-dot" style="background:' + presColor + ';" aria-hidden="true"></span><span>Status: ' + presLabel + ' ▾</span></button>' +
            (ui.openMenu === 'status' ? '<div class="collab-menu" role="menu" aria-label="Status menu">' + statusMenu + '</div>' : '') +
          '</div>' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-tmdrop="view" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'view') + '"><span>Beeld &amp; Indeling ▾</span></button>' +
            (ui.openMenu === 'view' ? '<div class="collab-menu" role="menu" aria-label="Beeld menu">' + viewMenu + '</div>' : '') +
          '</div>' +
          '<div class="collab-drop">' +
            '<button type="button" class="collab-drop-btn" data-tmdrop="meet" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'meet') + '"><span>Vergadering ▾</span></button>' +
            (ui.openMenu === 'meet' ? '<div class="collab-menu" role="menu" aria-label="Vergadering menu">' + meetMenu + '</div>' : '') +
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
      const ch = curChannel();
      const tabs = [
        { id: 'posts', label: 'Berichten' },
        { id: 'files', label: 'Bestanden & Tabs' },
        { id: 'meeting', label: 'Vergadering' },
        { id: 'governance', label: 'Teambeheer' },
      ];
      const tabsHtml = tabs.map(function (t) {
        return '<button type="button" class="collab-tab" role="tab" aria-selected="' + (state.activeSection === t.id) + '" data-tmsec="' + t.id + '">' + t.label + '</button>';
      }).join('');

      const chanList = state.channels.map(function (c) {
        return '<button type="button" class="collab-nav-btn' + (c.id === state.activeChannelId ? ' is-active' : '') + '" data-tmch="' + escapeHtml(c.id) + '"><span># ' + escapeHtml(c.name) + '</span>' + (c.isPrivate ? '<span class="collab-badge">Privé</span>' : '') + '</button>';
      }).join('');

      let mainHtml = '';

      if (state.activeSection === 'posts') {
        const chThreads = state.threads.filter(function (t) { return t.channelId === ch.id; });
        const threadsHtml = chThreads.map(function (t) {
          const repHtml = (t.replies || []).map(function (r) {
            return '<div style="margin-left:16px;padding:6px 10px;border-left:3px solid var(--app-teams);background:var(--roc-surface-subtle);border-radius:4px;"><strong>' + escapeHtml(r.author) + ':</strong> ' + formatTeamsMentions(r.text) + '</div>';
          }).join('');
          return (
            '<div class="collab-card">' +
              '<div>' + (t.type === 'announcement' ? '<span class="collab-badge collab-badge--warn">Aankondiging</span> ' : '') + '<strong>' + escapeHtml(t.author) + '</strong></div>' +
              '<p style="margin:0;">' + formatTeamsMentions(t.text) + '</p>' +
              repHtml +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                '<input type="text" class="collab-input" style="flex:1 1 200px;" data-tminput="reply-' + escapeHtml(t.id) + '" placeholder="Antwoord in deze thread (gebruik evt. @naam)..." aria-label="Antwoord op thread">' +
                '<button type="button" class="collab-btn collab-btn--primary" data-tmact="reply" data-tid="' + escapeHtml(t.id) + '">Beantwoorden</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        mainHtml =
          threadsHtml +
          '<div class="collab-card collab-card--subtle">' +
            '<strong>Nieuw gesprek of aankondiging starten in #' + escapeHtml(ch.name) + '</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              '<select class="collab-select" data-tminput="post-type" aria-label="Berichttype">' +
                '<option value="post">Standaard bericht</option>' +
                '<option value="announcement">Aankondiging (met banner)</option>' +
              '</select>' +
              '<input type="text" class="collab-input" style="flex:1 1 220px;" data-tminput="post-text" placeholder="Typ bericht of @vermelding (bijv. @Team)..." aria-label="Nieuw kanaalbericht">' +
              '<button type="button" class="collab-btn collab-btn--primary" data-tmact="new-post">Plaatsen</button>' +
            '</div>' +
          '</div>';
      } else if (state.activeSection === 'files') {
        const coFile = ui.coauthorFileId ? state.files.find(function (x) { return x.id === ui.coauthorFileId; }) : null;
        mainHtml =
          '<div class="collab-card">' +
            '<strong>Actieve tabbladen in #' + escapeHtml(ch.name) + ':</strong> ' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + ch.tabs.map(function (tb) { return '<span class="collab-badge collab-badge--ok">' + escapeHtml(tb) + '</span>'; }).join('') + '</div>' +
            '<div class="collab-list">' +
              state.files.map(function (f) {
                return (
                  '<div class="collab-row">' +
                    '<span><strong>' + escapeHtml(f.name) + '</strong> ' +
                      (f.edited ? '<span class="collab-badge collab-badge--ok">Samen bewerkt</span> ' : '') +
                      (f.pinnedAsTab ? '<span class="collab-badge collab-badge--ok">Vastgepind als tabblad</span>' : '') +
                    '</span>' +
                    '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                      '<button type="button" class="collab-btn" data-tmact="edit-file" data-fid="' + escapeHtml(f.id) + '">' + (coFile && coFile.id === f.id ? 'Bewerken actief' : 'Samen bewerken') + '</button>' +
                      '<button type="button" class="collab-btn collab-btn--primary" data-tmact="pin-file" data-fid="' + escapeHtml(f.id) + '">Vastpinnen als tabblad</button>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
            (coFile
              ? '<div class="teams-coauthor-box">' +
                  '<div class="teams-coauthor-head">' +
                    '<strong>📄 Live samenwerken in Teams — ' + escapeHtml(coFile.name) + '</strong>' +
                    '<span class="collab-badge collab-badge--ok">● Sanne (collega) bewerkt mee · Automatisch opgeslagen</span>' +
                  '</div>' +
                  '<textarea class="teams-coauthor-textarea" data-tminput="coauthor-body" aria-label="Samen bewerken in ' + escapeHtml(coFile.name) + '" placeholder="Typ hier direct samen met je team in het bestand...">' + escapeHtml(ui.coauthorDrafts[coFile.id] || 'Projectplanning Week 1 — Gedeelde afspraken:\n• Taakverdeling goedgekeurd door het team.\n• Deadline inleveren: vrijdag 15:00 uur.') + '</textarea>' +
                '</div>'
              : '') +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<input type="text" class="collab-input" data-tminput="new-tab" placeholder="App-tab toevoegen (bijv. Planner of OneNote)" aria-label="Nieuw tabblad">' +
              '<button type="button" class="collab-btn" data-tmact="add-tab">+ Tabblad koppelen</button>' +
            '</div>' +
          '</div>';
      } else if (state.activeSection === 'meeting') {
        const m = state.meeting;
        mainHtml =
          '<div class="collab-card">' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">' +
              '<strong>Online vergadering — Bediening &amp; Schermdeel-hygiëne</strong>' +
              (m.recordingStarted ? '<span class="teams-rec-pill" role="status">● OPNAME ACTIEF</span>' : '') +
            '</div>' +
            '<div class="teams-stage-grid" aria-label="Teams vergaderpodium">' +
              '<div class="teams-video-tile">' +
                '<span class="teams-avatar">SB</span>' +
                '<strong>Stagebegeleider</strong>' +
                '<span class="collab-badge">Presentator' + (m.lobbyEnabled ? ' · Lobby AAN' : '') + '</span>' +
              '</div>' +
              '<div class="teams-video-tile">' +
                '<span class="teams-avatar" style="background:#0078D4;">JIJ</span>' +
                '<strong>Jij (' + (m.joined ? 'Verbonden' : 'Wachtkamer') + ')</strong>' +
                '<span class="collab-badge">' + (m.micMuted ? 'Microfoon gedempt' : 'Microfoon open') + (m.handRaised ? ' · Hand opgestoken' : '') + '</span>' +
              '</div>' +
              (m.shareMode === 'window'
                ? '<div class="teams-video-tile teams-video-tile--sharing">' +
                    '<strong>Gedeeld app-venster</strong>' +
                    '<span class="collab-badge collab-badge--ok">AVG-veilig: e-mail &amp; chat verborgen</span>' +
                  '</div>'
                : '') +
              (m.breakoutRoomsCreated
                ? '<div class="teams-video-tile">' +
                    '<strong>Breakout rooms actief</strong>' +
                    '<span class="collab-badge collab-badge--ok">Groep 1 &amp; Groep 2 klaar</span>' +
                  '</div>'
                : '') +
            '</div>' +
            '<div class="teams-callbar" role="toolbar" aria-label="Teams vergaderbediening">' +
              '<button type="button" class="teams-call-btn" data-tmact="toggle-join" aria-pressed="' + m.joined + '">' + (m.joined ? '● In vergadering' : 'Deelnemen aan vergadering') + '</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="toggle-mute" aria-pressed="' + m.micMuted + '">' + (m.micMuted ? '🔇 Microfoon gedempt' : '🎙 Microfoon dempen') + '</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="toggle-hand" aria-pressed="' + m.handRaised + '">' + (m.handRaised ? '✋ Hand opgestoken' : '✋ Hand opsteken') + '</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="toggle-lobby" aria-pressed="' + m.lobbyEnabled + '">🛡 Lobby inschakelen</button>' +
              '<button type="button" class="teams-call-btn teams-call-btn--safe" data-tmact="share-window" aria-pressed="' + (m.shareMode === 'window') + '">🪟 Alleen app-venster delen (AVG-veilig)</button>' +
              '<button type="button" class="teams-call-btn teams-call-btn--danger" data-tmact="share-screen">🖥 Volledig bureaublad delen (incl. e-mail/chat)</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="ask-consent" aria-pressed="' + m.recordingConsentAsked + '">✓ Toestemming opname vragen</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="start-rec" aria-pressed="' + m.recordingStarted + '">⏺ Opname starten</button>' +
              '<button type="button" class="teams-call-btn" data-tmact="breakout" aria-pressed="' + m.breakoutRoomsCreated + '">🧩 Breakout rooms aanmaken</button>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<input type="text" class="collab-input" data-tminput="sched-title" value="' + escapeHtml(m.scheduledTitle) + '" placeholder="Vergadering inplannen (titel)..." aria-label="Titel vergadering">' +
              '<button type="button" class="collab-btn" data-tmact="schedule-meeting">Vergadering plannen</button>' +
            '</div>' +
          '</div>';
      } else {
        mainHtml =
          '<div class="collab-card">' +
            '<strong>Teambeheer, Rollen &amp; Digitale Identiteit (Governance)</strong>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<button type="button" class="collab-btn" data-tmact="set-roles" aria-pressed="' + state.memberRolesConfigured + '">Rollen &amp; gastmachtigingen beperken (Alleen eigenaren maken kanalen)</button>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-tmact="save-gov" aria-pressed="' + state.governancePolicySaved + '">Teamafspraken &amp; nettiquette vastleggen</button>' +
            '</div>' +
          '</div>';
      }

      containerEl.innerHTML =
        '<div class="collab-app" data-teams-root="true" style="--collab-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="collab-header">' +
            '<span class="collab-header__title">' + DISPLAY_NAME + ' — ' + escapeHtml(state.teamName) + '</span>' +
            '<span class="collab-header__meta">Kanaal: #' + escapeHtml(ch.name) + ' · Kanalen: ' + state.channels.length + '</span>' +
          '</div>' +
          renderMenuBar() +
          '<div class="collab-tabs" role="tablist" aria-label="Teams secties">' + tabsHtml + '</div>' +
          '<div class="collab-split' + (!ui.showChannels ? ' collab-split--no-nav' : '') + '">' +
            (ui.showChannels
              ? '<aside class="collab-nav" aria-label="Teams-kanalen">' +
                  chanList +
                  '<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">' +
                    '<input type="text" class="collab-input" data-tminput="new-chan" placeholder="Nieuw kanaal..." aria-label="Nieuwe kanaalnaam">' +
                    '<label style="display:inline-flex;align-items:center;gap:6px;min-height:44px;font-size:12px;"><input type="checkbox" data-tminput="new-chan-priv"> Privékanaal (beperkte toegang)</label>' +
                    '<button type="button" class="collab-btn" data-tmact="add-chan">+ Kanaal toevoegen</button>' +
                  '</div>' +
                '</aside>'
              : '') +
            '<div class="collab-body">' + mainHtml + '</div>' +
          '</div>' +
          '<div class="collab-status">' +
            '<span>Status vergadering: ' + (state.meeting.joined ? 'Actief' : 'Niet gestart') + (state.meeting.micMuted ? ' · Gedempt' : '') + '</span>' +
            '<span>Tip: druk op Enter om direct te antwoorden · Gebruik Status ▾ of Beeld &amp; Indeling ▾ in de bovenbalk.</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('[data-teams-root="true"]');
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
          ui.openMenu = null;
          render();
        });
      }

      const chBtns = containerEl.querySelectorAll('[data-tmch]');
      for (let i = 0; i < chBtns.length; i += 1) {
        chBtns[i].addEventListener('click', function () {
          state.activeChannelId = this.getAttribute('data-tmch');
          ui.openMenu = null;
          render();
        });
      }

      // Live co-authoring document input inside Teams
      const coArea = containerEl.querySelector('[data-tminput="coauthor-body"]');
      if (coArea && ui.coauthorFileId) {
        coArea.addEventListener('input', function () {
          ui.coauthorDrafts[ui.coauthorFileId] = this.value;
        });
      }

      // Enter-to-send for thread replies, new posts, channels, tabs, and scheduled meetings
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
      ];
      for (let ep = 0; ep < tmEnterPairs.length; ep += 1) {
        const pair = tmEnterPairs[ep];
        const inpEl = containerEl.querySelector('[data-tminput="' + pair.inp + '"]');
        if (inpEl) {
          inpEl.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              const btn = containerEl.querySelector('[data-tmact="' + pair.act + '"]');
              if (btn) btn.click();
            }
          });
        }
      }

      const actBtns = containerEl.querySelectorAll('[data-tmact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-tmact');
          const val = this.getAttribute('data-val');
          const ch = curChannel();
          ui.openMenu = null;
          if (act === 'set-presence') {
            ui.presence = val || 'available';
            sync('Aanwezigheidsstatus ingesteld op ' + (ui.presence === 'dnd' ? 'Niet storen (meldingen gedempt)' : ui.presence === 'busy' ? 'Bezet' : 'Beschikbaar') + '.');
          } else if (act === 'toggle-channels') {
            ui.showChannels = !ui.showChannels;
            render();
          } else if (act === 'add-chan') {
            const inp = containerEl.querySelector('[data-tminput="new-chan"]');
            const priv = containerEl.querySelector('[data-tminput="new-chan-priv"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een duidelijke kanaalnaam in.');
              return;
            }
            const id = 'ch_' + (state.channels.length + 1);
            state.channels.push({ id, name: nm, isPrivate: Boolean(priv && priv.checked), tabs: ['Berichten', 'Bestanden'] });
            state.activeChannelId = id;
            sync('Kanaal "#' + nm + '" aangemaakt.');
          } else if (act === 'reply') {
            const tid = this.getAttribute('data-tid');
            const inp = containerEl.querySelector('[data-tminput="reply-' + tid + '"]');
            const txt = inp ? inp.value.trim() : '';
            if (txt.length < 3) {
              recordErr('Typ eerst een duidelijk zakelijk antwoord in de thread.');
              return;
            }
            const th = state.threads.find(function (t) { return t.id === tid; });
            if (th) {
              th.replies.push({ author: 'Jij (Student)', text: txt });
              sync('Antwoord netjes geplaatst in de bestaande thread.', 'success');
            }
          } else if (act === 'new-post') {
            const tSel = containerEl.querySelector('[data-tminput="post-type"]');
            const inp = containerEl.querySelector('[data-tminput="post-text"]');
            const txt = inp ? inp.value.trim() : '';
            if (txt.length < 5) {
              recordErr('Schrijf een volledig bericht voordat je het in het kanaal plaatst.');
              return;
            }
            state.threads.push({
              id: 'th_' + (state.threads.length + 1),
              channelId: ch.id,
              author: 'Jij (Student)',
              type: tSel ? tSel.value : 'post',
              text: txt,
              replies: [],
            });
            sync('Bericht geplaatst in #' + ch.name + '.', 'success');
          } else if (act === 'edit-file') {
            const fid = this.getAttribute('data-fid');
            const f = state.files.find(function (x) { return x.id === fid; });
            if (f) {
              f.edited = true;
              ui.coauthorFileId = f.id;
              sync('Bestand "' + f.name + '" geopend om direct in Teams samen te bewerken.');
            }
          } else if (act === 'pin-file') {
            const fid = this.getAttribute('data-fid');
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
              recordErr('Vul eerst de naam van de app of het tabblad in (bijv. Planner).');
              return;
            }
            ch.tabs.push(nm);
            sync('Tabblad "' + nm + '" gekoppeld aan #' + ch.name + '.');
          } else if (act === 'toggle-join') {
            state.meeting.joined = !state.meeting.joined;
            sync(state.meeting.joined ? 'Deelgenomen aan de Teams-vergadering.' : 'Vergadering verlaten.');
          } else if (act === 'toggle-mute') {
            state.meeting.micMuted = !state.meeting.micMuted;
            sync(state.meeting.micMuted ? 'Microfoon gedempt (goede vergaderetiquette!).' : 'Microfoon ingeschakeld.');
          } else if (act === 'toggle-hand') {
            state.meeting.handRaised = !state.meeting.handRaised;
            sync(state.meeting.handRaised ? 'Hand opgestoken om het woord te vragen.' : 'Hand omlaag.');
          } else if (act === 'toggle-lobby') {
            state.meeting.lobbyEnabled = !state.meeting.lobbyEnabled;
            sync(state.meeting.lobbyEnabled ? 'Lobby ingeschakeld zodat externen eerst worden toegelaten.' : 'Lobby uitgeschakeld.');
          } else if (act === 'share-screen') {
            recordErr('Privacyrisico! Als je je volledige bureaublad deelt kunnen vertrouwelijke e-mails of chatmeldingen in beeld komen. Kies "Alleen app-venster delen"!');
          } else if (act === 'share-window') {
            state.meeting.shareMode = 'window';
            sync('Alleen het specifieke app-venster gedeeld (AVG-veilige schermdeel-hygiëne).', 'success');
          } else if (act === 'ask-consent') {
            state.meeting.recordingConsentAsked = true;
            sync('Alle deelnemers hebben toestemming gegeven voor de opname (AVG).');
          } else if (act === 'start-rec') {
            if (!state.meeting.recordingConsentAsked) {
              recordErr('AVG-regel: vraag eerst expliciet toestemming aan alle deelnemers voordat je een opname start!');
              return;
            }
            state.meeting.recordingStarted = true;
            sync('Vergaderopname gestart met toestemming van deelnemers.', 'success');
          } else if (act === 'breakout') {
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
            sync('Teams-vergadering "' + nm + '" ingepland.');
          } else if (act === 'set-roles') {
            state.memberRolesConfigured = true;
            sync('Kanaal- en gastmachtigingen veilig ingericht.');
          } else if (act === 'save-gov') {
            state.governancePolicySaved = true;
            sync('Teamafspraken voor samenwerking en digitale identiteit vastgelegd.', 'success');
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
        ui.presence = 'available';
        ui.showChannels = true;
        ui.coauthorFileId = null;
        ui.coauthorDrafts = {};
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

  const TeamsEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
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
