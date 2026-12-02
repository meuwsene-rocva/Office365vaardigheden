(function (global) {
  'use strict';

  const ENGINE_NAME = 'onedrive';
  const DISPLAY_NAME = 'OneDrive & SharePoint';
  const ACCENT_COLOR = '#038387';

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

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultFolders = [
      { id: 'root', name: 'Mijn bestanden', area: 'onedrive' },
      { id: 'sp-team', name: 'SharePoint — Teamdocumenten', area: 'sharepoint' },
    ];
    const folders = Array.isArray(cfg.folders) && cfg.folders.length > 0
      ? cloneDeep(cfg.folders)
      : defaultFolders;

    const defaultFiles = [
      {
        id: 'f1',
        name: 'Document1_oud_def2.docx',
        folderId: 'root',
        deleted: false,
        containsPii: false,
        share: { scope: 'private', role: 'view', expiry: '' },
        version: '2.0',
        versions: ['1.0 (Goedgekeurd)', '2.0 (Foutief overschreven)'],
        metadata: { afdeling: 'Algemeen', status: 'Concept' },
      },
      {
        id: 'f2',
        name: 'Klantgegevens_BPV.xlsx',
        folderId: 'root',
        deleted: false,
        containsPii: true,
        share: { scope: 'anyone', role: 'edit', expiry: '' },
        version: '1.0',
        versions: ['1.0 (Initieel)'],
        metadata: { afdeling: 'Administratie', status: 'Vertrouwelijk' },
      },
    ];

    const files = Array.isArray(cfg.files) && cfg.files.length > 0
      ? cfg.files.map(function (f, idx) {
          return {
            id: String(f.id || 'f' + (idx + 1)),
            name: String(f.name || 'Bestand_' + (idx + 1) + '.docx'),
            folderId: String(f.folderId || folders[0].id),
            deleted: Boolean(f.deleted),
            containsPii: Boolean(f.containsPii),
            share: {
              scope: String((f.share && f.share.scope) || 'private'),
              role: String((f.share && f.share.role) || 'view'),
              expiry: String((f.share && f.share.expiry) || ''),
            },
            version: String(f.version || '1.0'),
            versions: Array.isArray(f.versions) ? f.versions.slice() : ['1.0 (Initieel)'],
            metadata: Object.assign({ afdeling: 'Algemeen', status: 'Concept' }, f.metadata || {}),
          };
        })
      : defaultFiles;

    return {
      activeArea: String(cfg.initialArea || 'onedrive'), // 'onedrive' | 'sharepoint' | 'recycle' | 'guests'
      currentFolderId: String(cfg.initialFolderId || folders[0].id),
      folders,
      files,
      selectedFileId: files.find(function (f) { return !f.deleted; }) ? files.find(function (f) { return !f.deleted; }).id : (files[0] ? files[0].id : null),
      metadataColumns: Array.isArray(cfg.metadataColumns) ? cfg.metadataColumns.slice() : ['Afdeling', 'Status'],
      activeViewFilter: String(cfg.activeViewFilter || ''),
      externalGuests: Array.isArray(cfg.externalGuests) ? cloneDeep(cfg.externalGuests) : [
        { id: 'g1', name: 'oud-stagiair@extern-mail.nl', access: 'Bewerken (verlopen stage)', revoked: false },
      ],
      policySaved: Boolean(cfg.policySaved),
      syncConflictResolved: Boolean(cfg.syncConflictResolved),
      hasSyncConflict: Boolean(cfg.hasSyncConflict),
    };
  }

  function evaluateSingleRule(state, rule) {
    if (!rule || typeof rule !== 'object') return false;
    switch (rule.type) {
      case 'folderExists': {
        const needle = String(rule.nameIncludes || '').toLowerCase();
        return state.folders.some(function (f) {
          const areaOk = !rule.area || f.area === rule.area;
          return areaOk && f.name.toLowerCase().indexOf(needle) !== -1;
        });
      }
      case 'fileRenamed': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        if (!f) return false;
        const incOk = !rule.includes || f.name.toLowerCase().indexOf(String(rule.includes).toLowerCase()) !== -1;
        const excOk = !rule.excludes || f.name.toLowerCase().indexOf(String(rule.excludes).toLowerCase()) === -1;
        const noSpacesOk = !rule.noSpaces || f.name.indexOf(' ') === -1;
        return incOk && excOk && noSpacesOk;
      }
      case 'fileInFolder': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        if (!f || f.deleted) return false;
        const folder = state.folders.find(function (fl) { return fl.id === f.folderId; });
        if (!folder) return false;
        if (rule.folderId) return folder.id === rule.folderId;
        return folder.name.toLowerCase().indexOf(String(rule.folderNameIncludes || '').toLowerCase()) !== -1;
      }
      case 'fileShared': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        if (!f) return false;
        const scOk = !rule.scope || f.share.scope === rule.scope;
        const notAnyoneOk = !rule.forbidAnyone || f.share.scope !== 'anyone';
        const roleOk = !rule.role || f.share.role === rule.role;
        const expOk = !rule.requireExpiry || Boolean(f.share.expiry && f.share.expiry.trim());
        return scOk && notAnyoneOk && roleOk && expOk;
      }
      case 'versionRestored': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        return Boolean(f && f.version === String(rule.version || '1.0'));
      }
      case 'fileRestored': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        return Boolean(f && f.deleted === false);
      }
      case 'metadataColumnAdded':
        return state.metadataColumns.some(function (c) {
          return c.toLowerCase().indexOf(String(rule.nameIncludes || '').toLowerCase()) !== -1;
        });
      case 'fileMetadata': {
        const f = state.files.find(function (x) { return x.id === rule.fileId; });
        if (!f || !f.metadata) return false;
        return String(f.metadata[rule.field] || '').toLowerCase().indexOf(String(rule.valueIncludes || '').toLowerCase()) !== -1;
      }
      case 'viewFiltered':
        return Boolean(state.activeViewFilter && (!rule.valueIncludes || state.activeViewFilter.toLowerCase().indexOf(String(rule.valueIncludes).toLowerCase()) !== -1));
      case 'guestsRevoked':
        return state.externalGuests.length > 0 && state.externalGuests.every(function (g) { return g.revoked === true; });
      case 'syncResolved':
        return state.syncConflictResolved === true;
      case 'policySaved':
        return state.policySaved === true;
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
            summary: cfg.completionSummary || 'Prima gewerkt in OneDrive & SharePoint! Bestanden, rechten en structuur zijn op orde.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function render() {
      const tabs = [
        { id: 'onedrive', label: 'Mijn bestanden (OneDrive)' },
        { id: 'sharepoint', label: 'SharePoint-bibliotheek' },
        { id: 'recycle', label: 'Prullenbak' },
        { id: 'guests', label: 'Externe gasten & Beleid' },
      ];
      const tabsHtml = tabs.map(function (t) {
        return '<button type="button" class="collab-tab" role="tab" aria-selected="' + (state.activeArea === t.id) + '" data-odtab="' + t.id + '">' + t.label + '</button>';
      }).join('');

      const folderNavHtml = state.folders.map(function (fl) {
        const cnt = state.files.filter(function (f) { return !f.deleted && f.folderId === fl.id; }).length;
        return '<button type="button" class="collab-nav-btn' + (state.currentFolderId === fl.id && (state.activeArea === 'onedrive' || state.activeArea === 'sharepoint') ? ' is-active' : '') + '" data-odfolder="' + escapeHtml(fl.id) + '"><span>' + escapeHtml(fl.name) + '</span><span class="collab-badge">' + cnt + '</span></button>';
      }).join('');

      let mainHtml = '';

      if (state.activeArea === 'recycle') {
        const deletedFiles = state.files.filter(function (f) { return f.deleted; });
        mainHtml =
          '<div class="collab-card">' +
            '<strong>Prullenbak (' + deletedFiles.length + ' item(s))</strong>' +
            (deletedFiles.length > 0
              ? deletedFiles.map(function (f) {
                  return '<div class="collab-row"><span>' + escapeHtml(f.name) + '</span><button type="button" class="collab-btn collab-btn--success" data-odact="restore-file" data-fid="' + escapeHtml(f.id) + '">Herstellen</button></div>';
                }).join('')
              : '<p style="margin:0;color:var(--roc-slate);">De prullenbak is leeg.</p>') +
          '</div>';
      } else if (state.activeArea === 'guests') {
        mainHtml =
          '<div class="collab-card">' +
            '<strong>Audit: Externe gasttoegang (AVG)</strong>' +
            state.externalGuests.map(function (g) {
              return (
                '<div class="collab-row">' +
                  '<span><strong>' + escapeHtml(g.name) + '</strong> — ' + escapeHtml(g.access) + ' ' +
                    (g.revoked ? '<span class="collab-badge collab-badge--ok">Toegang ingetrokken</span>' : '<span class="collab-badge collab-badge--danger">Actief risico</span>') +
                  '</span>' +
                  (!g.revoked ? '<button type="button" class="collab-btn collab-btn--danger" data-odact="revoke-guest" data-gid="' + escapeHtml(g.id) + '">Gasttoegang intrekken</button>' : '') +
                '</div>'
              );
            }).join('') +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:8px;border-top:1px solid var(--roc-border);">' +
              '<button type="button" class="collab-btn collab-btn--primary" data-odact="save-policy" aria-pressed="' + state.policySaved + '">Databeheerprocedure vastleggen (geen anonieme links, vervaldatum 30 dgn)</button>' +
            '</div>' +
          '</div>';
      } else {
        const visibleFiles = state.files.filter(function (f) {
          if (f.deleted) return false;
          if (f.folderId !== state.currentFolderId) return false;
          if (state.activeViewFilter) {
            const needle = state.activeViewFilter.toLowerCase();
            const metaText = (f.name + ' ' + Object.values(f.metadata || {}).join(' ')).toLowerCase();
            if (metaText.indexOf(needle) === -1) return false;
          }
          return true;
        });

        const selFile = state.files.find(function (f) { return f.id === state.selectedFileId && !f.deleted; }) || visibleFiles[0] || null;

        const filesHtml = visibleFiles.length > 0
          ? visibleFiles.map(function (f) {
              const scopeBadge = f.share.scope === 'anyone'
                ? '<span class="collab-badge collab-badge--danger">Iedereen met link!</span>'
                : f.share.scope === 'org'
                  ? '<span class="collab-badge collab-badge--ok">Alleen organisatie</span>'
                  : f.share.scope === 'specific'
                    ? '<span class="collab-badge collab-badge--ok">Specifieke personen</span>'
                    : '<span class="collab-badge">Privé</span>';
              return (
                '<div class="collab-row' + (selFile && selFile.id === f.id ? ' is-selected' : '') + '">' +
                  '<button type="button" class="collab-btn" style="border:none;background:transparent;padding:0;text-align:left;" data-odselect="' + escapeHtml(f.id) + '">' +
                    '<strong>' + escapeHtml(f.name) + '</strong>' +
                  '</button>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                    '<span class="collab-badge">v' + escapeHtml(f.version) + '</span>' +
                    '<span class="collab-badge">' + escapeHtml((f.metadata && f.metadata.status) || 'Concept') + '</span>' +
                    scopeBadge +
                  '</div>' +
                '</div>'
              );
            }).join('')
          : '<p style="margin:0;color:var(--roc-slate);">Geen bestanden in deze map (of verbergfilter actief).</p>';

        const folderOptions = state.folders.map(function (fl) {
          return '<option value="' + escapeHtml(fl.id) + '"' + (selFile && selFile.folderId === fl.id ? ' selected' : '') + '>' + escapeHtml(fl.name) + '</option>';
        }).join('');

        const detailCard = selFile
          ? '<div class="collab-card collab-card--subtle">' +
              '<strong>Geselecteerd bestand: ' + escapeHtml(selFile.name) + '</strong>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                '<input type="text" class="collab-input" data-odinput="rename" value="' + escapeHtml(selFile.name) + '" aria-label="Bestand hernoemen">' +
                '<button type="button" class="collab-btn" data-odact="rename">Hernoemen</button>' +
                '<select class="collab-select" data-odinput="move-dest" aria-label="Doelmap">' + folderOptions + '</select>' +
                '<button type="button" class="collab-btn" data-odact="move-file">Verplaatsen (2-tap)</button>' +
                '<button type="button" class="collab-btn collab-btn--danger" data-odact="delete-file">Verwijderen</button>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-top:8px;border-top:1px solid var(--roc-border);">' +
                '<strong>Delen &amp; Rechten:</strong>' +
                '<select class="collab-select" data-odinput="share-scope" aria-label="Deelbereik">' +
                  '<option value="private"' + (selFile.share.scope === 'private' ? ' selected' : '') + '>Privé (niet gedeeld)</option>' +
                  '<option value="specific"' + (selFile.share.scope === 'specific' ? ' selected' : '') + '>Specifieke personen</option>' +
                  '<option value="org"' + (selFile.share.scope === 'org' ? ' selected' : '') + '>Alleen personen binnen organisatie</option>' +
                  '<option value="anyone"' + (selFile.share.scope === 'anyone' ? ' selected' : '') + '>Iedereen met de link (openbaar)</option>' +
                '</select>' +
                '<select class="collab-select" data-odinput="share-role" aria-label="Machtigingsrol">' +
                  '<option value="view"' + (selFile.share.role === 'view' ? ' selected' : '') + '>Alleen weergeven (Lezen)</option>' +
                  '<option value="edit"' + (selFile.share.role === 'edit' ? ' selected' : '') + '>Kan bewerken</option>' +
                '</select>' +
                '<input type="date" class="collab-input" data-odinput="share-expiry" value="' + escapeHtml(selFile.share.expiry) + '" aria-label="Vervaldatum deellink">' +
                '<button type="button" class="collab-btn collab-btn--primary" data-odact="save-share">Deelrechten opslaan</button>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-top:8px;border-top:1px solid var(--roc-border);">' +
                '<strong>Versiegeschiedenis &amp; Metadata:</strong>' +
                '<button type="button" class="collab-btn" data-odact="restore-v1">Versie 1.0 herstellen</button>' +
                '<select class="collab-select" data-odinput="meta-status" aria-label="Metadata status">' +
                  '<option value="Concept"' + (selFile.metadata.status === 'Concept' ? ' selected' : '') + '>Status: Concept</option>' +
                  '<option value="Definitief"' + (selFile.metadata.status === 'Definitief' ? ' selected' : '') + '>Status: Definitief</option>' +
                  '<option value="Vertrouwelijk"' + (selFile.metadata.status === 'Vertrouwelijk' ? ' selected' : '') + '>Status: Vertrouwelijk</option>' +
                  '<option value="Gearchiveerd"' + (selFile.metadata.status === 'Gearchiveerd' ? ' selected' : '') + '>Status: Gearchiveerd</option>' +
                '</select>' +
                '<button type="button" class="collab-btn" data-odact="save-meta">Metadata opslaan</button>' +
              '</div>' +
            '</div>'
          : '';

        const spMetaBar = state.activeArea === 'sharepoint'
          ? '<div class="collab-card">' +
              '<strong>SharePoint Metadatakolommen (' + escapeHtml(state.metadataColumns.join(', ')) + ') &amp; Weergavefilter</strong>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                '<input type="text" class="collab-input" data-odinput="new-col" placeholder="Nieuwe kolom (bijv. Bewaartermijn / Project)" aria-label="Nieuwe metadatakolom">' +
                '<button type="button" class="collab-btn" data-odact="add-col">+ Kolom toevoegen</button>' +
                '<input type="text" class="collab-input" data-odinput="view-filter" value="' + escapeHtml(state.activeViewFilter) + '" placeholder="Filter weergave (bijv. Definitief)" aria-label="Weergavefilter">' +
                '<button type="button" class="collab-btn" data-odact="apply-view-filter">Weergave filteren</button>' +
              '</div>' +
            '</div>'
          : '';

        const syncBanner = state.hasSyncConflict && !state.syncConflictResolved
          ? '<div class="collab-row" style="border-color:var(--roc-warning);background:var(--roc-warning-bg);">' +
              '<span><strong>Synchronisatieconflict gedetecteerd:</strong> twee versies van hetzelfde bestand op laptop en OneDrive.</span>' +
              '<button type="button" class="collab-btn collab-btn--primary" data-odact="resolve-sync">Versies samenvoegen &amp; conflict oplossen</button>' +
            '</div>'
          : '';

        mainHtml =
          syncBanner +
          spMetaBar +
          '<div class="collab-card"><div class="collab-list">' + filesHtml + '</div></div>' +
          detailCard;
      }

      containerEl.innerHTML =
        '<div class="collab-app" style="--collab-accent: ' + ACCENT_COLOR + ';">' +
          '<div class="collab-header">' +
            '<span class="collab-header__title">' + DISPLAY_NAME + ' — Cloudbeheer</span>' +
            '<span class="collab-header__meta">Mappen: ' + state.folders.length + ' · Kolommen: ' + state.metadataColumns.length + '</span>' +
          '</div>' +
          '<div class="collab-tabs" role="tablist" aria-label="OneDrive en SharePoint">' + tabsHtml + '</div>' +
          '<div class="collab-toolbar">' +
            '<input type="text" class="collab-input" data-odinput="new-folder" placeholder="Nieuwe mapnaam (bijv. 01_Stage_2026)" aria-label="Nieuwe mapnaam">' +
            '<button type="button" class="collab-btn collab-btn--primary" data-odact="create-folder">+ Nieuwe map</button>' +
          '</div>' +
          '<div class="collab-split">' +
            '<aside class="collab-nav" aria-label="Cloudmappen">' + folderNavHtml + '</aside>' +
            '<div class="collab-body">' + mainHtml + '</div>' +
          '</div>' +
          '<div class="collab-status">' +
            '<span>Actieve weergave: ' + escapeHtml(state.activeArea) + '</span>' +
            '<span>Tip: deel persoonsgegevens nooit met "Iedereen met de link".</span>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const tabBtns = containerEl.querySelectorAll('[data-odtab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function () {
          state.activeArea = this.getAttribute('data-odtab');
          if (state.activeArea === 'sharepoint') {
            const sp = state.folders.find(function (f) { return f.area === 'sharepoint'; });
            if (sp) state.currentFolderId = sp.id;
          } else if (state.activeArea === 'onedrive') {
            const od = state.folders.find(function (f) { return f.area === 'onedrive'; });
            if (od) state.currentFolderId = od.id;
          }
          render();
        });
      }

      const folderBtns = containerEl.querySelectorAll('[data-odfolder]');
      for (let i = 0; i < folderBtns.length; i += 1) {
        folderBtns[i].addEventListener('click', function () {
          const fid = this.getAttribute('data-odfolder');
          const fl = state.folders.find(function (x) { return x.id === fid; });
          state.currentFolderId = fid;
          if (fl) state.activeArea = fl.area === 'sharepoint' ? 'sharepoint' : 'onedrive';
          render();
        });
      }

      const selBtns = containerEl.querySelectorAll('[data-odselect]');
      for (let i = 0; i < selBtns.length; i += 1) {
        selBtns[i].addEventListener('click', function () {
          state.selectedFileId = this.getAttribute('data-odselect');
          render();
        });
      }

      const actBtns = containerEl.querySelectorAll('[data-odact]');
      for (let i = 0; i < actBtns.length; i += 1) {
        actBtns[i].addEventListener('click', function () {
          const act = this.getAttribute('data-odact');
          const selFile = state.files.find(function (f) { return f.id === state.selectedFileId; });

          if (act === 'create-folder') {
            const inp = containerEl.querySelector('[data-odinput="new-folder"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een duidelijke mapnaam in.');
              return;
            }
            const id = 'fl_' + (state.folders.length + 1);
            const area = state.activeArea === 'sharepoint' ? 'sharepoint' : 'onedrive';
            state.folders.push({ id, name: nm, area });
            sync('Map "' + nm + '" aangemaakt in ' + (area === 'sharepoint' ? 'SharePoint' : 'OneDrive') + '.');
          } else if (act === 'rename' && selFile) {
            const inp = containerEl.querySelector('[data-odinput="rename"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Bestandsnaam mag niet leeg zijn.');
              return;
            }
            selFile.name = nm;
            sync('Bestand hernoemd naar "' + nm + '".');
          } else if (act === 'move-file' && selFile) {
            const destSel = containerEl.querySelector('[data-odinput="move-dest"]');
            const destId = destSel ? destSel.value : '';
            if (destId) {
              selFile.folderId = destId;
              sync('Bestand verplaatst naar de gekozen map.', 'success');
            }
          } else if (act === 'delete-file' && selFile) {
            selFile.deleted = true;
            sync('Bestand verplaatst naar de Prullenbak.');
          } else if (act === 'restore-file') {
            const fid = this.getAttribute('data-fid');
            const f = state.files.find(function (x) { return x.id === fid; });
            if (f) {
              f.deleted = false;
              sync('Bestand "' + f.name + '" hersteld uit de Prullenbak.', 'success');
            }
          } else if (act === 'save-share' && selFile) {
            const scEl = containerEl.querySelector('[data-odinput="share-scope"]');
            const rlEl = containerEl.querySelector('[data-odinput="share-role"]');
            const exEl = containerEl.querySelector('[data-odinput="share-expiry"]');
            const scope = scEl ? scEl.value : 'private';
            const role = rlEl ? rlEl.value : 'view';
            const expiry = exEl ? exEl.value : '';
            if (selFile.containsPii && scope === 'anyone') {
              recordErr('AVG-datalek geblokkeerd! Dit bestand bevat persoonsgegevens en mag NOOIT gedeeld worden met "Iedereen met de link". Kies "Specifieke personen" of "Alleen organisatie".');
              return;
            }
            selFile.share = { scope, role, expiry };
            sync('Deelrechten voor "' + selFile.name + '" veilig opgeslagen.', 'success');
          } else if (act === 'restore-v1' && selFile) {
            selFile.version = '1.0';
            sync('Vorige versie (1.0) van "' + selFile.name + '" hersteld.', 'success');
          } else if (act === 'save-meta' && selFile) {
            const stEl = containerEl.querySelector('[data-odinput="meta-status"]');
            if (stEl) selFile.metadata.status = stEl.value;
            sync('SharePoint-metadata bijgewerkt naar "' + selFile.metadata.status + '".');
          } else if (act === 'add-col') {
            const inp = containerEl.querySelector('[data-odinput="new-col"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een naam in voor de nieuwe metadatakolom.');
              return;
            }
            state.metadataColumns.push(nm);
            sync('Metadatakolom "' + nm + '" toegevoegd aan de bibliotheek.');
          } else if (act === 'apply-view-filter') {
            const inp = containerEl.querySelector('[data-odinput="view-filter"]');
            state.activeViewFilter = inp ? inp.value.trim() : '';
            sync(state.activeViewFilter ? 'Weergave gefilterd op "' + state.activeViewFilter + '".' : 'Weergavefilter gewist.');
          } else if (act === 'revoke-guest') {
            const gid = this.getAttribute('data-gid');
            const g = state.externalGuests.find(function (x) { return x.id === gid; });
            if (g) {
              g.revoked = true;
              sync('Externe gasttoegang voor ' + g.name + ' ingetrokken.', 'success');
            }
          } else if (act === 'save-policy') {
            state.policySaved = true;
            sync('Databeheerprocedure vastgelegd voor de organisatie.', 'success');
          } else if (act === 'resolve-sync') {
            state.syncConflictResolved = true;
            sync('Synchronisatieconflict veilig opgelost met behoud van wijzigingen.', 'success');
          }
        });
      }
    }

    render();

    return {
      reset: function () {
        state = createInitialState(cfg);
        completed = false;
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

  const OneDriveEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
  };

  const ns = (global.O365 = global.O365 || {});
  ns.OneDriveEngine = OneDriveEngine;
  if (typeof ns.registerEngine === 'function') {
    ns.registerEngine(ENGINE_NAME, OneDriveEngine);
  } else {
    ns.ENGINES = ns.ENGINES || {};
    ns.ENGINES[ENGINE_NAME] = OneDriveEngine;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = OneDriveEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
