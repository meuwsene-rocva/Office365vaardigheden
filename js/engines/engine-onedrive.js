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

  function getFileSizeKb(file) {
    const s = String((file && file.id) || '') + ':' + String((file && file.name) || '');
    let hash = 0;
    for (let i = 0; i < s.length; i += 1) {
      hash = ((hash * 31) + s.charCodeAt(i)) % 997;
    }
    return 14 + (hash % 68);
  }

  function getFileModifiedMinute(file) {
    const s = String((file && file.id) || '') + String((file && file.version) || '');
    let hash = 0;
    for (let i = 0; i < s.length; i += 1) {
      hash = ((hash * 17) + s.charCodeAt(i)) % 45;
    }
    return 10 + hash;
  }

  function getRocvaMark(size) {
    const icons = global.O365 && global.O365.Icons;
    if (icons && typeof icons.rocvaMark === 'function') {
      return icons.rocvaMark({ size: size || 16, variant: 'light' });
    }
    return '<span class="collab-rocva-fallback" aria-hidden="true">R</span>';
  }

  function makeHistory(limit) {
    const sim = global.O365 && global.O365.SimUI;
    if (sim && typeof sim.createHistory === 'function') {
      return sim.createHistory(limit || 40);
    }
    const maxLen = limit || 40;
    let entries = [];
    let idx = -1;
    return {
      push: function (snap) {
        if (idx < entries.length - 1) entries = entries.slice(0, idx + 1);
        entries.push(cloneDeep(snap));
        if (entries.length > maxLen) entries = entries.slice(entries.length - maxLen);
        idx = entries.length - 1;
        return cloneDeep(entries[idx]);
      },
      undo: function () {
        if (idx <= 0) return null;
        idx -= 1;
        return cloneDeep(entries[idx]);
      },
      redo: function () {
        if (idx < 0 || idx >= entries.length - 1) return null;
        idx += 1;
        return cloneDeep(entries[idx]);
      },
      canUndo: function () { return idx > 0; },
      canRedo: function () { return idx >= 0 && idx < entries.length - 1; },
      reset: function (snap) {
        entries = snap !== undefined ? [cloneDeep(snap)] : [];
        idx = snap !== undefined ? 0 : -1;
      },
      current: function () { return idx >= 0 ? cloneDeep(entries[idx]) : null; },
    };
  }

  function folderSvg(size, isSharePoint) {
    const s = size || 38;
    if (isSharePoint) {
      return (
        '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' +
          '<path d="M4 11a3 3 0 0 1 3-3h9l3 3.5h14a3 3 0 0 1 3 3V31a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V11z" fill="#038387"/>' +
          '<path d="M4 15.5h32V31a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V15.5z" fill="#14B8A6"/>' +
          '<circle cx="20" cy="24.5" r="4.2" fill="#FFFFFF" opacity="0.9"/>' +
        '</svg>'
      );
    }
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<path d="M4 11a3 3 0 0 1 3-3h9.5l3 3.5H33a3 3 0 0 1 3 3V31a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V11z" fill="#E3A008"/>' +
        '<path d="M4 15.5h32V31a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V15.5z" fill="#FACC15"/>' +
        '<path d="M4 15.5h32v2H4z" fill="#FEF08A" opacity="0.75"/>' +
      '</svg>'
    );
  }

  function fileSvg(fileName, size) {
    const s = size || 38;
    const low = String(fileName || '').toLowerCase();
    let badge = 'DOC';
    let bg = '#185ABD';
    if (low.endsWith('.xlsx') || low.endsWith('.xls') || low.endsWith('.csv')) {
      badge = 'XLS';
      bg = '#107C41';
    } else if (low.endsWith('.pdf')) {
      badge = 'PDF';
      bg = '#C81E1E';
    } else if (low.endsWith('.pptx') || low.endsWith('.ppt')) {
      badge = 'PPT';
      bg = '#C43E1C';
    } else if (!low.endsWith('.docx') && !low.endsWith('.doc')) {
      badge = 'FILE';
      bg = '#475569';
    }
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<path d="M9 5a2.5 2.5 0 0 1 2.5-2.5H24l8.5 8.5v24A2.5 2.5 0 0 1 30 37.5H11.5A2.5 2.5 0 0 1 9 35V5z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.6"/>' +
        '<path d="M24 2.5V11h8.5" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.4"/>' +
        '<rect x="6" y="21" width="23" height="11" rx="2.5" fill="' + bg + '"/>' +
        '<text x="17.5" y="29" text-anchor="middle" font-size="7.5" font-weight="800" fill="#FFFFFF" font-family="sans-serif">' + badge + '</text>' +
      '</svg>'
    );
  }

  function createInitialState(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const defaultFolders = [
      { id: 'root', name: 'Mijn bestanden', area: 'onedrive', parentId: null },
      { id: 'sp-team', name: 'SharePoint — Teamdocumenten', area: 'sharepoint', parentId: null },
    ];
    const rawFolders = Array.isArray(cfg.folders) && cfg.folders.length > 0
      ? cloneDeep(cfg.folders)
      : defaultFolders;

    const hasRoot = rawFolders.some(function (fl) { return fl.id === 'root'; });
    const hasSp = rawFolders.some(function (fl) { return fl.id === 'sp-team'; });
    const folders = rawFolders.map(function (fl) {
      let parentId = fl.parentId !== undefined ? fl.parentId : null;
      if (fl.parentId === undefined) {
        if (fl.id === 'root' || fl.id === 'sp-team') {
          parentId = null;
        } else if (fl.area === 'sharepoint' && hasSp) {
          parentId = 'sp-team';
        } else if (hasRoot) {
          parentId = 'root';
        }
      }
      return {
        id: String(fl.id),
        name: String(fl.name),
        area: String(fl.area || 'onedrive'),
        parentId,
      };
    });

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

    const initialArea = String(cfg.initialArea || 'onedrive');
    const initialFolderId = cfg.initialFolderId
      ? String(cfg.initialFolderId)
      : (initialArea === 'sharepoint' && hasSp ? 'sp-team' : folders[0].id);

    const firstVisible = files.find(function (f) { return !f.deleted && f.folderId === initialFolderId; }) ||
      files.find(function (f) { return !f.deleted; }) ||
      null;

    return {
      activeArea: initialArea, // 'onedrive' | 'sharepoint' | 'recycle' | 'guests'
      currentFolderId: initialFolderId,
      folders,
      files,
      selectedFileId: firstVisible ? firstVisible.id : null,
      selectedFolderId: null,
      viewMode: 'tiles', // 'tiles' | 'details'
      searchQuery: '',
      clipboardFileId: null,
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

    const undoHistory = makeHistory(40);
    function snapshotWorkspace() {
      return {
        folders: cloneDeep(state.folders),
        files: cloneDeep(state.files),
        currentFolderId: state.currentFolderId,
        selectedFileId: state.selectedFileId,
        selectedFolderId: state.selectedFolderId,
      };
    }
    function pushHistory() {
      undoHistory.push(snapshotWorkspace());
    }
    undoHistory.reset(snapshotWorkspace());

    function restoreSnapshot(snap, msg) {
      if (!snap) return;
      state.folders = cloneDeep(snap.folders);
      state.files = cloneDeep(snap.files);
      state.currentFolderId = snap.currentFolderId;
      state.selectedFileId = snap.selectedFileId;
      state.selectedFolderId = snap.selectedFolderId;
      ui.creatingFolder = false;
      ui.renamingType = null;
      ui.renamingId = null;
      ui.activeDialog = null;
      ui.contextMenu = null;
      ui.openMenu = null;
      sync(msg, 'info');
    }

    function focusExplorerRoot() {
      const rootEl = containerEl.querySelector('[data-od-root="true"]') || containerEl.querySelector('.wex-app');
      if (rootEl && typeof rootEl.focus === 'function') {
        rootEl.focus({ preventScroll: true });
      }
    }

    function applyUndo() {
      if (!undoHistory.canUndo()) return;
      restoreSnapshot(undoHistory.undo(), 'Laatste actie ongedaan gemaakt (Ctrl+Z).');
      focusExplorerRoot();
    }

    function applyRedo() {
      if (!undoHistory.canRedo()) return;
      restoreSnapshot(undoHistory.redo(), 'Actie opnieuw uitgevoerd (Ctrl+Y).');
      focusExplorerRoot();
    }

    // Transient Windows 11 Explorer UI states
    let ui = {
      openMenu: null, // 'new' | 'sort' | 'view' | 'more' | null
      creatingFolder: false,
      draftFolderName: 'Nieuwe map',
      renamingType: null, // 'file' | 'folder' | null
      renamingId: null,
      activeDialog: null, // 'share' | 'versions' | 'move' | 'meta' | null
      contextMenu: null, // { x, y, targetType: 'canvas' | 'file' | 'folder', targetId }
      history: [state.currentFolderId],
      sortBy: 'name', // 'name' | 'type' | 'modified' | 'size'
      sortDir: 'asc', // 'asc' | 'desc'
      iconSize: 'medium', // 'large' | 'medium'
      compactView: false,
      showExtensions: true,
      showNavPane: true,
    };

    const cleanupOutside = (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.bindOutsideAndEscape === 'function')
      ? global.O365.SimUI.bindOutsideAndEscape(containerEl, function (ev) {
          if (destroyed) return;
          const isEsc = Boolean(ev && ev.key === 'Escape');
          let changed = false;
          if (ui.openMenu) { ui.openMenu = null; changed = true; }
          if (ui.contextMenu) { ui.contextMenu = null; changed = true; }
          if (isEsc && ui.activeDialog) { ui.activeDialog = null; changed = true; }
          if (isEsc && ui.creatingFolder) { ui.creatingFolder = false; changed = true; }
          if (isEsc && ui.renamingId) { ui.renamingType = null; ui.renamingId = null; changed = true; }
          if (changed) render();
        })
      : function () {};

    function resetUi() {
      ui = {
        openMenu: null,
        creatingFolder: false,
        draftFolderName: 'Nieuwe map',
        renamingType: null,
        renamingId: null,
        activeDialog: null,
        contextMenu: null,
        history: [state.currentFolderId],
        sortBy: 'name',
        sortDir: 'asc',
        iconSize: 'medium',
        compactView: false,
        showExtensions: true,
        showNavPane: true,
      };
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
            summary: cfg.completionSummary || 'Prima gewerkt in Windows Verkenner & OneDrive! Mappen, bestanden en rechten staan netjes op orde.',
          });
        }
      }
    }

    function recordErr(msg) {
      if (api && typeof api.recordError === 'function') {
        api.recordError(msg);
      }
    }

    function getFolderById(fid) {
      return state.folders.find(function (fl) { return fl.id === fid; }) || null;
    }

    function getBreadcrumbs(folderId) {
      const trail = [];
      let cur = getFolderById(folderId);
      let guard = 0;
      while (cur && guard < 12) {
        trail.unshift(cur);
        cur = cur.parentId ? getFolderById(cur.parentId) : null;
        guard += 1;
      }
      return trail;
    }

    function navigateToFolder(fid) {
      const fl = getFolderById(fid);
      if (!fl) return;
      state.currentFolderId = fl.id;
      state.activeArea = fl.area === 'sharepoint' ? 'sharepoint' : 'onedrive';
      state.selectedFolderId = null;
      const inNewFolder = state.files.find(function (f) { return !f.deleted && f.folderId === fl.id; });
      state.selectedFileId = inNewFolder ? inNewFolder.id : null;
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.activeDialog = null;
      ui.creatingFolder = false;
      ui.renamingType = null;
      ui.renamingId = null;
      if (ui.history[ui.history.length - 1] !== fl.id) {
        ui.history.push(fl.id);
      }
      render();
    }

    function startNewFolderInline() {
      if (state.activeArea !== 'onedrive' && state.activeArea !== 'sharepoint') {
        state.activeArea = 'onedrive';
        const rootFl = getFolderById('root') || state.folders[0];
        if (rootFl) state.currentFolderId = rootFl.id;
      }
      ui.openMenu = null;
      ui.contextMenu = null;
      ui.activeDialog = null;
      ui.renamingType = null;
      ui.renamingId = null;
      ui.creatingFolder = true;
      ui.draftFolderName = 'Nieuwe map';
      render();
      focusInlineInput('[data-odinput="inline-new-folder"]');
    }

    function createQuickFile(ext) {
      if (state.activeArea !== 'onedrive' && state.activeArea !== 'sharepoint') {
        state.activeArea = 'onedrive';
        const rootFl = getFolderById('root') || state.folders[0];
        if (rootFl) state.currentFolderId = rootFl.id;
      }
      const nextNum = state.files.length + 1;
      const base = ext === 'xlsx' ? 'Nieuwe_Werkmap_' : 'Nieuw_Document_';
      const newId = 'f_new_' + nextNum + '_' + Date.now().toString(36).slice(-3);
      const fileName = base + nextNum + '.' + ext;
      state.files.push({
        id: newId,
        name: fileName,
        folderId: state.currentFolderId,
        deleted: false,
        containsPii: false,
        share: { scope: 'private', role: 'view', expiry: '' },
        version: '1.0',
        versions: ['1.0 (Initieel)'],
        metadata: { afdeling: 'Algemeen', status: 'Concept' },
      });
      state.selectedFileId = newId;
      state.selectedFolderId = null;
      ui.openMenu = null;
      ui.contextMenu = null;
      pushHistory();
      sync('Nieuw bestand "' + fileName + '" aangemaakt in huidige map.', 'success');
    }

    const ILLEGAL_FILENAME_RE = /[\\/:*?"<>|]/;

    function commitNewFolder(rawName) {
      const nm = String(rawName || '').trim();
      if (!nm) {
        recordErr('Vul eerst een duidelijke mapnaam in en druk op Enter.');
        return;
      }
      if (ILLEGAL_FILENAME_RE.test(nm)) {
        recordErr('Ongeldige mapnaam: de tekens \\ / : * ? " < > | worden niet ondersteund door Windows en OneDrive en veroorzaken synchronisatiefouten. Gebruik letters, cijfers, koppeltekens (-) of underscores (_).');
        return;
      }
      const curFl = getFolderById(state.currentFolderId);
      const area = state.activeArea === 'sharepoint' || (curFl && curFl.area === 'sharepoint') ? 'sharepoint' : 'onedrive';
      const id = 'fl_' + (state.folders.length + 1) + '_' + Date.now().toString(36).slice(-3);
      state.folders.push({
        id,
        name: nm,
        area,
        parentId: curFl ? curFl.id : null,
      });
      state.selectedFolderId = id;
      state.selectedFileId = null;
      ui.creatingFolder = false;
      pushHistory();
      sync('Nieuwe map "' + nm + '" aangemaakt in ' + (curFl ? curFl.name : 'OneDrive') + '. Dubbelklik op een map of klik op Openen om deze te openen.', 'success');
    }

    function startInlineRename(targetType, targetId) {
      ui.contextMenu = null;
      ui.openMenu = null;
      ui.creatingFolder = false;
      ui.activeDialog = null;
      ui.renamingType = targetType;
      ui.renamingId = targetId;
      render();
      focusInlineInput('[data-odinput="inline-rename"]');
    }

    function commitInlineRename(rawName) {
      const nm = String(rawName || '').trim();
      if (!nm) {
        recordErr('Naam mag niet leeg zijn. Typ een geldige naam en druk op Enter.');
        return;
      }
      if (ILLEGAL_FILENAME_RE.test(nm)) {
        recordErr('Ongeldige bestands- of mapnaam: de tekens \\ / : * ? " < > | blokkeren Windows- en OneDrive-synchronisatie. Gebruik letters, cijfers, koppeltekens (-) of underscores (_).');
        return;
      }
      if (ui.renamingType === 'file') {
        const f = state.files.find(function (x) { return x.id === ui.renamingId; });
        if (f) {
          f.name = nm;
          ui.renamingType = null;
          ui.renamingId = null;
          pushHistory();
          sync('Bestand hernoemd naar "' + nm + '".', 'success');
          return;
        }
      } else if (ui.renamingType === 'folder') {
        const fl = getFolderById(ui.renamingId);
        if (fl) {
          fl.name = nm;
          ui.renamingType = null;
          ui.renamingId = null;
          pushHistory();
          sync('Map hernoemd naar "' + nm + '".', 'success');
          return;
        }
      }
      ui.renamingType = null;
      ui.renamingId = null;
      render();
    }

    function moveFileToFolder(fileId, destFolderId) {
      const f = state.files.find(function (x) { return x.id === fileId && !x.deleted; });
      const dest = getFolderById(destFolderId);
      if (!f || !dest) return;
      if (f.folderId === dest.id) {
        ui.activeDialog = null;
        render();
        if (api && typeof api.showFeedback === 'function') {
          api.showFeedback('"' + f.name + '" staat al in de map "' + dest.name + '". Kies een andere doelmap om het bestand te verplaatsen.', 'info');
        }
        return;
      }
      f.folderId = dest.id;
      if (state.clipboardFileId === f.id) {
        state.clipboardFileId = null;
      }
      ui.activeDialog = null;
      ui.contextMenu = null;
      pushHistory();
      sync('"' + f.name + '" verplaatst naar map "' + dest.name + '".', 'success');
    }

    function focusInlineInput(sel) {
      try {
        const el = containerEl.querySelector(sel);
        if (el) {
          el.focus();
          if (typeof el.select === 'function') {
            el.select();
          }
        }
      } catch (_err) {}
    }

    function renderScopeBadge(share) {
      if (share.scope === 'anyone') return '<span class="collab-badge collab-badge--danger">Openbaar!</span>';
      if (share.scope === 'org') return '<span class="collab-badge collab-badge--ok">Organisatie</span>';
      if (share.scope === 'specific') return '<span class="collab-badge collab-badge--ok">Specifiek</span>';
      return '<span class="collab-badge">Privé</span>';
    }

    function describeShare(scope, role, expiry, containsPii) {
      if (scope === 'private') {
        return 'Privé — alleen jij hebt toegang tot dit bestand.';
      }
      const roleTxt = role === 'edit' ? 'Kan bewerken' : 'Alleen weergeven';
      const expTxt = expiry ? ' · Vervalt op ' + expiry : ' · Geen vervaldatum';
      if (scope === 'anyone') {
        return (containsPii
          ? '⚠ AVG-risico: Iedereen met de link kan dit bestand met persoonsgegevens openen!'
          : 'Openbare koppeling: iedereen met de link') + ' · ' + roleTxt + expTxt;
      }
      if (scope === 'org') {
        return 'Alleen personen binnen ROC van Amsterdam · ' + roleTxt + expTxt;
      }
      return 'Specifieke personen (alleen uitgenodigde ontvangers) · ' + roleTxt + expTxt;
    }

    function renderActiveDialog(selFile) {
      if (!ui.activeDialog || !selFile) return '';

      if (ui.activeDialog === 'share') {
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="OneDrive Delen">' +
            '<div class="wex-dialog__head">' +
              '<strong>Koppeling delen — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            (selFile.containsPii
              ? '<div class="collab-badge collab-badge--danger" style="align-self:flex-start;">AVG-melding: dit bestand bevat persoonsgegevens — deel nooit met "Iedereen met de link".</div>'
              : '') +
            '<div class="wex-dialog__row">' +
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
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-share">Deelrechten opslaan</button>' +
            '</div>' +
            '<div class="wex-share-summary" data-od-share-summary="true" role="status">' +
              escapeHtml(describeShare(selFile.share.scope, selFile.share.role, selFile.share.expiry, selFile.containsPii)) +
            '</div>' +
          '</div>'
        );
      }

      if (ui.activeDialog === 'versions') {
        const versionsHtml = (selFile.versions || ['1.0 (Goedgekeurd)', '2.0 (Huidig)']).map(function (v) {
          const verMatch = String(v).match(/^(\d+(?:\.\d+)?)/);
          const verNum = verMatch ? verMatch[1] : '';
          const isCurrent = Boolean(verNum && verNum === String(selFile.version));
          const labelText = isCurrent ? String(v) : String(v).replace(/\s*\(Huidig\)/i, '');
          let actionHtml = '';
          if (isCurrent) {
            actionHtml = '<span class="collab-badge collab-badge--ok">✓ Huidig (v' + escapeHtml(selFile.version) + ')</span>';
          } else if (verNum === '1.0') {
            actionHtml = '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="restore-v1">Versie 1.0 herstellen</button>';
          } else {
            actionHtml = '<span class="collab-badge">Eerdere versie (v' + escapeHtml(verNum || v) + ')</span>';
          }
          return '<div class="collab-row"><span><strong>Versie ' + escapeHtml(labelText) + '</strong></span>' + actionHtml + '</div>';
        }).join('');
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="Versiegeschiedenis">' +
            '<div class="wex-dialog__head">' +
              '<strong>Versiegeschiedenis — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            versionsHtml +
          '</div>'
        );
      }

      if (ui.activeDialog === 'move') {
        const folderOpts = state.folders.map(function (fl) {
          return '<option value="' + escapeHtml(fl.id) + '"' + (selFile.folderId === fl.id ? ' selected' : '') + '>' + escapeHtml(fl.name) + '</option>';
        }).join('');
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="Bestand verplaatsen">' +
            '<div class="wex-dialog__head">' +
              '<strong>Verplaatsen naar map — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            '<div class="wex-dialog__row">' +
              '<select class="collab-select" data-odinput="move-dest" aria-label="Doelmap kiezen">' + folderOpts + '</select>' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="move-file">Hierheen verplaatsen</button>' +
            '</div>' +
          '</div>'
        );
      }

      if (ui.activeDialog === 'meta') {
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="Bestandseigenschappen en metadata">' +
            '<div class="wex-dialog__head">' +
              '<strong>Eigenschappen &amp; Metadata — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            '<div class="wex-dialog__row">' +
              '<select class="collab-select" data-odinput="meta-status" aria-label="Metadata status">' +
                '<option value="Concept"' + (selFile.metadata.status === 'Concept' ? ' selected' : '') + '>Status: Concept</option>' +
                '<option value="Definitief"' + (selFile.metadata.status === 'Definitief' ? ' selected' : '') + '>Status: Definitief</option>' +
                '<option value="Vertrouwelijk"' + (selFile.metadata.status === 'Vertrouwelijk' ? ' selected' : '') + '>Status: Vertrouwelijk</option>' +
                '<option value="Gearchiveerd"' + (selFile.metadata.status === 'Gearchiveerd' ? ' selected' : '') + '>Status: Gearchiveerd</option>' +
              '</select>' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-meta">Metadata opslaan</button>' +
            '</div>' +
          '</div>'
        );
      }

      return '';
    }

    function renderContextMenu() {
      if (!ui.contextMenu) return '';
      const cm = ui.contextMenu;
      let itemsHtml = '';
      if (cm.targetType === 'canvas') {
        itemsHtml =
          '<button type="button" class="wex-menu-item" data-odact="start-new-folder"><span>Nieuw ▸ Map</span><span class="wex-menu-kbd">Ctrl+Shift+N</span></button>' +
          '<button type="button" class="wex-menu-item" data-odact="paste-file"' + (state.clipboardFileId ? '' : ' disabled') + '><span>Plakken in deze map</span><span class="wex-menu-kbd">Ctrl+V</span></button>' +
          '<div class="wex-menu-divider"></div>' +
          '<button type="button" class="wex-menu-item" data-odact="toggle-view"><span>Weergave: ' + (state.viewMode === 'tiles' ? 'Details' : 'Pictogrammen') + '</span></button>';
      } else if (cm.targetType === 'folder') {
        itemsHtml =
          '<button type="button" class="wex-menu-item" data-odact="ctx-open-folder" data-fid="' + escapeHtml(cm.targetId) + '"><span>Map openen</span><span class="wex-menu-kbd">Enter</span></button>' +
          (state.clipboardFileId
            ? '<button type="button" class="wex-menu-item" data-odact="ctx-paste-into" data-fid="' + escapeHtml(cm.targetId) + '"><span>Geknipt bestand hier plakken</span></button>'
            : '') +
          '<div class="wex-menu-divider"></div>' +
          '<button type="button" class="wex-menu-item" data-odact="ctx-rename-folder" data-fid="' + escapeHtml(cm.targetId) + '"><span>Naam wijzigen</span><span class="wex-menu-kbd">F2</span></button>';
      } else if (cm.targetType === 'file') {
        itemsHtml =
          '<button type="button" class="wex-menu-item" data-odact="ctx-rename-file" data-fid="' + escapeHtml(cm.targetId) + '"><span>Naam wijzigen</span><span class="wex-menu-kbd">F2</span></button>' +
          '<button type="button" class="wex-menu-item" data-odact="ctx-cut-file" data-fid="' + escapeHtml(cm.targetId) + '"><span>Knippen</span><span class="wex-menu-kbd">Ctrl+X</span></button>' +
          '<button type="button" class="wex-menu-item" data-odact="open-dialog-move" data-fid="' + escapeHtml(cm.targetId) + '"><span>Verplaatsen naar map…</span></button>' +
          '<div class="wex-menu-divider"></div>' +
          '<button type="button" class="wex-menu-item" data-odact="open-dialog-share" data-fid="' + escapeHtml(cm.targetId) + '"><span>Delen (OneDrive-rechten)…</span></button>' +
          '<button type="button" class="wex-menu-item" data-odact="open-dialog-versions" data-fid="' + escapeHtml(cm.targetId) + '"><span>Versiegeschiedenis…</span></button>' +
          '<button type="button" class="wex-menu-item" data-odact="open-dialog-meta" data-fid="' + escapeHtml(cm.targetId) + '"><span>Eigenschappen &amp; Metadata…</span></button>' +
          '<div class="wex-menu-divider"></div>' +
          '<button type="button" class="wex-menu-item wex-menu-item--danger" data-odact="delete-file" data-fid="' + escapeHtml(cm.targetId) + '"><span>Verwijderen (Prullenbak)</span><span class="wex-menu-kbd">Del</span></button>';
      }
      return (
        '<div class="wex-context-menu" role="menu" style="left:' + cm.x + 'px;top:' + cm.y + 'px;">' +
          itemsHtml +
        '</div>'
      );
    }

    let isRendering = false;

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
      const deletedFiles = state.files.filter(function (f) { return f.deleted; });
      const tabs = [
        { id: 'onedrive', label: 'Mijn bestanden (OneDrive)' },
        { id: 'sharepoint', label: 'SharePoint-bibliotheek' },
        { id: 'recycle', label: 'Prullenbak (' + deletedFiles.length + ')' },
        { id: 'guests', label: 'Externe gasten & Beleid' },
      ];
      const tabsHtml = tabs.map(function (t) {
        return '<button type="button" class="wex-tab" role="tab" aria-selected="' + (state.activeArea === t.id) + '" data-odtab="' + t.id + '">' + t.label + '</button>';
      }).join('');

      // Left Windows 11 Navigation Tree
      const rootFolders = state.folders.filter(function (fl) { return !fl.parentId; });
      let sidebarHtml = '<div class="wex-sidebar__section">OneDrive &amp; Cloud</div>';
      rootFolders.forEach(function (rootFl) {
        const cnt = state.files.filter(function (f) { return !f.deleted && f.folderId === rootFl.id; }).length;
        const isAct = state.activeArea === (rootFl.area === 'sharepoint' ? 'sharepoint' : 'onedrive') && state.currentFolderId === rootFl.id;
        sidebarHtml +=
          '<button type="button" class="wex-tree-btn' + (isAct ? ' is-active' : '') + '" data-odfolder="' + escapeHtml(rootFl.id) + '" data-drop-folder="' + escapeHtml(rootFl.id) + '">' +
            '<span class="wex-tree-btn__label">' + folderSvg(18, rootFl.area === 'sharepoint') + '<span>' + escapeHtml(rootFl.name) + '</span></span>' +
            '<span class="collab-badge">' + cnt + '</span>' +
          '</button>';

        const children = state.folders.filter(function (ch) { return ch.parentId === rootFl.id; });
        children.forEach(function (ch) {
          const chCnt = state.files.filter(function (f) { return !f.deleted && f.folderId === ch.id; }).length;
          const chAct = state.activeArea === (ch.area === 'sharepoint' ? 'sharepoint' : 'onedrive') && state.currentFolderId === ch.id;
          sidebarHtml +=
            '<button type="button" class="wex-tree-btn wex-tree-btn--nested' + (chAct ? ' is-active' : '') + '" data-odfolder="' + escapeHtml(ch.id) + '" data-drop-folder="' + escapeHtml(ch.id) + '">' +
              '<span class="wex-tree-btn__label">' + folderSvg(17, ch.area === 'sharepoint') + '<span>' + escapeHtml(ch.name) + '</span></span>' +
              '<span class="collab-badge">' + chCnt + '</span>' +
            '</button>';
        });
      });

      const hasSpRoot = rootFolders.some(function (fl) { return fl.area === 'sharepoint'; });
      if (!hasSpRoot) {
        sidebarHtml +=
          '<button type="button" class="wex-tree-btn' + (state.activeArea === 'sharepoint' ? ' is-active' : '') + '" data-odtab="sharepoint">' +
            '<span class="wex-tree-btn__label">' + folderSvg(18, true) + '<span>SharePoint-bibliotheek</span></span>' +
          '</button>';
      }

      // Any deeply nested folders beyond level 2
      const shownIds = {};
      rootFolders.forEach(function (r) {
        shownIds[r.id] = true;
        state.folders.forEach(function (c) {
          if (c.parentId === r.id) shownIds[c.id] = true;
        });
      });
      state.folders.forEach(function (fl) {
        if (shownIds[fl.id]) return;
        const cnt = state.files.filter(function (f) { return !f.deleted && f.folderId === fl.id; }).length;
        const isAct = state.activeArea === (fl.area === 'sharepoint' ? 'sharepoint' : 'onedrive') && state.currentFolderId === fl.id;
        sidebarHtml +=
          '<button type="button" class="wex-tree-btn wex-tree-btn--nested' + (isAct ? ' is-active' : '') + '" data-odfolder="' + escapeHtml(fl.id) + '" data-drop-folder="' + escapeHtml(fl.id) + '">' +
            '<span class="wex-tree-btn__label">' + folderSvg(17, fl.area === 'sharepoint') + '<span>' + escapeHtml(fl.name) + '</span></span>' +
            '<span class="collab-badge">' + cnt + '</span>' +
          '</button>';
      });

      sidebarHtml +=
        '<div class="wex-sidebar__section">Beheer</div>' +
        '<button type="button" class="wex-tree-btn' + (state.activeArea === 'recycle' ? ' is-active' : '') + '" data-odtab="recycle">' +
          '<span class="wex-tree-btn__label"><span>🗑 Prullenbak</span></span>' +
          '<span class="collab-badge">' + deletedFiles.length + '</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn' + (state.activeArea === 'guests' ? ' is-active' : '') + '" data-odtab="guests">' +
          '<span class="wex-tree-btn__label"><span>🛡 Externe gasten &amp; Beleid</span></span>' +
        '</button>' +
        '<div class="wex-sidebar__section">Deze pc</div>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Bureaublad">' +
          '<span class="wex-tree-btn__label"><span>🖥 Bureaublad</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Documenten">' +
          '<span class="wex-tree-btn__label"><span>📄 Documenten</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Downloads">' +
          '<span class="wex-tree-btn__label"><span>⬇ Downloads</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>';

      // Breadcrumbs
      const curFolder = getFolderById(state.currentFolderId);
      const crumbs = getBreadcrumbs(state.currentFolderId);
      let breadcrumbsHtml = '';
      if (state.activeArea === 'recycle') {
        breadcrumbsHtml = '<span class="wex-crumb">Windows 11 ▸ Prullenbak</span>';
      } else if (state.activeArea === 'guests') {
        breadcrumbsHtml = '<span class="wex-crumb">' + getRocvaMark(15) + ' Microsoft 365 Beheer ▸ Externe gasten &amp; Beleid</span>';
      } else {
        breadcrumbsHtml =
          '<button type="button" class="wex-crumb wex-crumb--tenant" data-odtab="' + (state.activeArea === 'sharepoint' ? 'sharepoint' : 'onedrive') + '">' +
            getRocvaMark(15) +
            '<span>' + (state.activeArea === 'sharepoint' ? 'SharePoint - ROCvA' : 'OneDrive - ROCvA') + '</span>' +
          '</button>' +
          crumbs.map(function (c) {
            return '<span class="wex-crumb-sep">▸</span><button type="button" class="wex-crumb" data-odfolder="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</button>';
          }).join('');
      }

      const selFile = state.files.find(function (f) { return f.id === state.selectedFileId && !f.deleted; }) || null;
      const selFolder = state.selectedFolderId ? getFolderById(state.selectedFolderId) : null;
      const canGoUp = Boolean((state.activeArea === 'onedrive' || state.activeArea === 'sharepoint') && curFolder && curFolder.parentId);
      const canRename = Boolean(selFile || (selFolder && selFolder.id !== 'root' && selFolder.id !== 'sp-team'));

      let mainCanvasHtml = '';
      let itemCount = 0;

      if (state.activeArea === 'recycle') {
        itemCount = deletedFiles.length;
        mainCanvasHtml =
          '<div class="collab-card">' +
            '<strong>Windows Prullenbak (' + deletedFiles.length + ' verwijderd item)</strong>' +
            (deletedFiles.length > 0
              ? deletedFiles.map(function (f) {
                  return (
                    '<div class="collab-row">' +
                      '<span style="display:inline-flex;align-items:center;gap:8px;">' + fileSvg(f.name, 26) + '<strong>' + escapeHtml(f.name) + '</strong></span>' +
                      '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="restore-file" data-fid="' + escapeHtml(f.id) + '">Herstellen</button>' +
                    '</div>'
                  );
                }).join('')
              : '<div class="wex-empty"><strong>De Prullenbak is leeg.</strong><span>Alle bestanden zijn hersteld of nog actief in je mappen.</span></div>') +
          '</div>';
      } else if (state.activeArea === 'guests') {
        itemCount = state.externalGuests.length;
        mainCanvasHtml =
          '<div class="collab-card">' +
            '<strong>Audit: Externe gasttoegang &amp; Anti-oversharing (AVG)</strong>' +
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
            '<div style="display:flex;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid var(--roc-border);">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-policy" aria-pressed="' + state.policySaved + '">Databeheerprocedure vastleggen (geen anonieme links, vervaldatum 30 dgn)</button>' +
            '</div>' +
          '</div>';
      } else {
        const queryNeedle = state.searchQuery.trim().toLowerCase();
        const childFolders = state.folders.filter(function (fl) {
          if (fl.parentId !== state.currentFolderId) return false;
          if (queryNeedle && fl.name.toLowerCase().indexOf(queryNeedle) === -1) return false;
          return true;
        }).sort(function (a, b) {
          const cmp = a.name.localeCompare(b.name, 'nl');
          return ui.sortDir === 'desc' ? -cmp : cmp;
        });

        const visibleFiles = state.files.filter(function (f) {
          if (f.deleted) return false;
          if (f.folderId !== state.currentFolderId) return false;
          if (queryNeedle && f.name.toLowerCase().indexOf(queryNeedle) === -1) return false;
          if (state.activeViewFilter) {
            const needle = state.activeViewFilter.toLowerCase();
            const metaText = (f.name + ' ' + Object.values(f.metadata || {}).join(' ')).toLowerCase();
            if (metaText.indexOf(needle) === -1) return false;
          }
          return true;
        }).sort(function (a, b) {
          let cmp = 0;
          if (ui.sortBy === 'type') {
            const ea = (a.name.split('.').pop() || '').toLowerCase();
            const eb = (b.name.split('.').pop() || '').toLowerCase();
            cmp = ea.localeCompare(eb, 'nl') || a.name.localeCompare(b.name, 'nl');
          } else if (ui.sortBy === 'size') {
            cmp = getFileSizeKb(a) - getFileSizeKb(b) || a.name.localeCompare(b.name, 'nl');
          } else if (ui.sortBy === 'modified') {
            cmp = getFileModifiedMinute(a) - getFileModifiedMinute(b) || a.name.localeCompare(b.name, 'nl');
          } else {
            cmp = a.name.localeCompare(b.name, 'nl');
          }
          return ui.sortDir === 'desc' ? -cmp : cmp;
        });

        itemCount = childFolders.length + visibleFiles.length;

        const syncBanner = state.hasSyncConflict && !state.syncConflictResolved
          ? '<div class="collab-card" style="border-color:var(--roc-warning);background:var(--roc-warning-bg);">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
                '<strong>⚠ OneDrive synchronisatieconflict gedetecteerd</strong>' +
                '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="resolve-sync">Versies samenvoegen &amp; oplossen</button>' +
              '</div>' +
              '<div class="wex-sync-compare">' +
                '<div class="wex-sync-ver"><strong>💻 Laptop-versie (lokaal)</strong><span>Gewijzigd: vandaag 10:14 · offline bewerkt</span><span>Bevat jouw laatste paragraaf-updates.</span></div>' +
                '<div class="wex-sync-ver"><strong>☁ OneDrive Cloud-versie</strong><span>Gewijzigd: vandaag 10:18 · collega op SharePoint</span><span>Bevat opmerkingen van je stagebegeleider.</span></div>' +
              '</div>' +
            '</div>'
          : '';

        const cutFile = state.clipboardFileId
          ? state.files.find(function (f) { return f.id === state.clipboardFileId && !f.deleted; }) || null
          : null;

        const moveBannerHtml = cutFile
          ? '<div class="wex-move-banner" role="status">' +
              '<span class="wex-move-banner__text">✂ <strong>' + escapeHtml(cutFile.name) + '</strong> geselecteerd — klik op een map om direct te verplaatsen, of gebruik <em>Hier plakken</em>.</span>' +
              '<div class="wex-move-banner__actions">' +
                '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="paste-file">📋 Hier plakken</button>' +
                '<button type="button" class="wex-icon-btn" data-odact="cancel-cut">Annuleren</button>' +
              '</div>' +
            '</div>'
          : '';

        const renderSharePointMetaBadges = function (f) {
          if (state.activeArea !== 'sharepoint') return '';
          const meta = f.metadata || {};
          const parts = [];
          if (meta.status) {
            parts.push('<span class="collab-badge wex-sp-meta-badge">Status: ' + escapeHtml(meta.status) + '</span>');
          }
          if (meta.afdeling) {
            parts.push('<span class="collab-badge wex-sp-meta-badge">Afdeling: ' + escapeHtml(meta.afdeling) + '</span>');
          }
          (state.metadataColumns || []).forEach(function (col) {
            const low = String(col).toLowerCase();
            if (low === 'status' || low === 'afdeling') return;
            const val = meta[col] || meta[low] || 'Ingesteld';
            parts.push('<span class="collab-badge wex-sp-meta-badge">' + escapeHtml(col) + ': ' + escapeHtml(val) + '</span>');
          });
          return parts.join('');
        };

        const spMetaBar = state.activeArea === 'sharepoint'
          ? '<div class="collab-card collab-card--subtle">' +
              '<strong>SharePoint Metadatakolommen (' + escapeHtml(state.metadataColumns.join(', ')) + ') &amp; Weergavefilter</strong>' +
              '<div class="wex-dialog__row">' +
                '<input type="text" class="collab-input" data-odinput="new-col" placeholder="Nieuwe kolom (bijv. Bewaartermijn)" aria-label="Nieuwe metadatakolom">' +
                '<button type="button" class="collab-btn" data-odact="add-col">+ Kolom toevoegen</button>' +
                '<input type="text" class="collab-input" data-odinput="view-filter" value="' + escapeHtml(state.activeViewFilter) + '" placeholder="Filter weergave (bijv. Definitief)" aria-label="Weergavefilter">' +
                '<button type="button" class="collab-btn" data-odact="apply-view-filter">Weergave filteren</button>' +
              '</div>' +
            '</div>'
          : '';

        const tileSvgSize = ui.iconSize === 'large' ? 54 : 42;

        // Inline New Folder Tile (just like Windows 11 Verkenner!)
        const inlineNewFolderHtml = ui.creatingFolder
          ? '<div class="wex-tile is-selected">' +
              folderSvg(tileSvgSize, state.activeArea === 'sharepoint') +
              '<div class="wex-inline-edit">' +
                '<input type="text" class="wex-inline-edit__input" data-odinput="inline-new-folder" value="' + escapeHtml(ui.draftFolderName) + '" aria-label="Naam van nieuwe map">' +
                '<div class="wex-inline-edit__actions">' +
                  '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="commit-new-folder" aria-label="Map aanmaken bevestigen">✓ Opslaan</button>' +
                  '<button type="button" class="wex-icon-btn" data-odact="cancel-inline" aria-label="Annuleren">✕</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          : '';

        // Folders inside active Explorer pane
        const foldersItemsHtml = childFolders.map(function (fl) {
          const flCount = state.files.filter(function (f) { return !f.deleted && f.folderId === fl.id; }).length;
          const isSel = state.selectedFolderId === fl.id;
          const isRenaming = ui.renamingType === 'folder' && ui.renamingId === fl.id;
          const pasteReadyCls = cutFile ? ' is-paste-ready' : '';

          if (state.viewMode === 'details') {
            return (
              '<div class="wex-details-row wex-details-row--win11' + (isSel ? ' is-selected' : '') + pasteReadyCls + '" data-ctx-type="folder" data-ctx-id="' + escapeHtml(fl.id) + '" data-drop-folder="' + escapeHtml(fl.id) + '">' +
                (isRenaming
                  ? '<div class="wex-dialog__row"><input type="text" class="wex-inline-edit__input" data-odinput="inline-rename" value="' + escapeHtml(fl.name) + '" aria-label="Mapnaam wijzigen"><button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="commit-rename">✓</button><button type="button" class="wex-icon-btn" data-odact="cancel-inline">✕</button></div>'
                  : '<button type="button" class="wex-icon-btn wex-details-name" data-odselect-folder="' + escapeHtml(fl.id) + '" data-odopen-dbl="' + escapeHtml(fl.id) + '">' + folderSvg(20, fl.area === 'sharepoint') + '<strong>' + escapeHtml(fl.name) + '</strong>' + (cutFile ? ' <span class="collab-badge collab-badge--ok">📋 Plak hier</span>' : '') + '</button>') +
                '<span class="wex-sync-pill" title="Gesynchroniseerd met OneDrive">✔</span>' +
                '<span class="wex-details-cell wex-col-modified">12-12-2026 09:40</span>' +
                '<span class="wex-details-cell wex-col-type">Bestandsmap</span>' +
                '<span class="wex-details-cell wex-col-size">' + flCount + ' item(s)</span>' +
              '</div>'
            );
          }

          return (
            '<div class="wex-tile' + (isSel ? ' is-selected' : '') + pasteReadyCls + '" data-ctx-type="folder" data-ctx-id="' + escapeHtml(fl.id) + '" data-drop-folder="' + escapeHtml(fl.id) + '">' +
              (isRenaming
                ? folderSvg(tileSvgSize, fl.area === 'sharepoint') +
                  '<div class="wex-inline-edit">' +
                    '<input type="text" class="wex-inline-edit__input" data-odinput="inline-rename" value="' + escapeHtml(fl.name) + '" aria-label="Mapnaam wijzigen">' +
                    '<div class="wex-inline-edit__actions">' +
                      '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="commit-rename">✓</button>' +
                      '<button type="button" class="wex-icon-btn" data-odact="cancel-inline">✕</button>' +
                    '</div>' +
                  '</div>'
                : '<button type="button" class="wex-tile__btn" data-odselect-folder="' + escapeHtml(fl.id) + '" data-odopen-dbl="' + escapeHtml(fl.id) + '" title="' + (cutFile ? 'Klik om het geknipte bestand direct naar deze map te verplaatsen' : 'Dubbelklik om map te openen, of sleep een bestand hierop') + '">' +
                    folderSvg(tileSvgSize, fl.area === 'sharepoint') +
                    '<span class="wex-tile__name">' + escapeHtml(fl.name) + '</span>' +
                    '<span class="wex-tile__meta">' +
                      (cutFile ? '<span class="collab-badge collab-badge--ok">📋 Plak hier</span>' : '<span class="collab-badge">' + flCount + ' item(s)</span>') +
                    '</span>' +
                  '</button>') +
            '</div>'
          );
        }).join('');

        // Files inside active Explorer pane
        const filesItemsHtml = visibleFiles.map(function (f) {
          const isSel = state.selectedFileId === f.id;
          const isCut = state.clipboardFileId === f.id;
          const isRenaming = ui.renamingType === 'file' && ui.renamingId === f.id;
          const dispName = ui.showExtensions ? f.name : f.name.replace(/\.[^.]+$/, '');
          const lowExt = (f.name.split('.').pop() || '').toLowerCase();
          const typeLabel = lowExt === 'xlsx' ? 'Microsoft Excel-werkblad' : (lowExt === 'pptx' ? 'Microsoft PowerPoint' : (lowExt === 'pdf' ? 'PDF-document' : 'Microsoft Word-document'));
          const sizeLabel = getFileSizeKb(f) + ' kB';
          const modMin = getFileModifiedMinute(f);
          const syncIcon = f.share && f.share.scope === 'anyone' ? '🌐' : '☁';
          const spBadgesHtml = renderSharePointMetaBadges(f);

          if (state.viewMode === 'details') {
            return (
              '<div class="wex-details-row wex-details-row--win11' + (isSel ? ' is-selected' : '') + (isCut ? ' is-cut' : '') + '" draggable="' + (!isRenaming) + '" data-drag-file="' + escapeHtml(f.id) + '" data-ctx-type="file" data-ctx-id="' + escapeHtml(f.id) + '">' +
                (isRenaming
                  ? '<div class="wex-dialog__row"><input type="text" class="wex-inline-edit__input" data-odinput="inline-rename" value="' + escapeHtml(f.name) + '" aria-label="Bestandsnaam wijzigen"><button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="commit-rename">✓ Opslaan</button><button type="button" class="wex-icon-btn" data-odact="cancel-inline">✕</button></div>'
                  : '<button type="button" class="wex-icon-btn wex-details-name" data-odselect="' + escapeHtml(f.id) + '">' + fileSvg(f.name, 20) + '<strong>' + escapeHtml(dispName) + '</strong></button>') +
                '<span class="wex-sync-pill" title="OneDrive-status · Versie ' + escapeHtml(f.version) + '">' + syncIcon + ' ' + renderScopeBadge(f.share) + spBadgesHtml + '</span>' +
                '<span class="wex-details-cell wex-col-modified">12-12-2026 10:' + modMin + '</span>' +
                '<span class="wex-details-cell wex-col-type">' + typeLabel + '</span>' +
                '<span class="wex-details-cell wex-col-size">' + sizeLabel + '</span>' +
              '</div>'
            );
          }

          return (
            '<div class="wex-tile' + (isSel ? ' is-selected' : '') + (isCut ? ' is-cut' : '') + '" draggable="' + (!isRenaming) + '" data-drag-file="' + escapeHtml(f.id) + '" data-ctx-type="file" data-ctx-id="' + escapeHtml(f.id) + '">' +
              (isRenaming
                ? fileSvg(f.name, tileSvgSize) +
                  '<div class="wex-inline-edit">' +
                    '<input type="text" class="wex-inline-edit__input" data-odinput="inline-rename" value="' + escapeHtml(f.name) + '" aria-label="Bestandsnaam wijzigen">' +
                    '<div class="wex-inline-edit__actions">' +
                      '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="commit-rename">✓ Opslaan</button>' +
                      '<button type="button" class="wex-icon-btn" data-odact="cancel-inline">✕</button>' +
                    '</div>' +
                  '</div>'
                : '<button type="button" class="wex-tile__btn" data-odselect="' + escapeHtml(f.id) + '" title="Sleep naar een map of gebruik Verplaatsen / Knippen in de werkbalk">' +
                    fileSvg(f.name, tileSvgSize) +
                    '<span class="wex-tile__name">' + escapeHtml(dispName) + '</span>' +
                    '<span class="wex-tile__meta">' +
                      '<span class="collab-badge">v' + escapeHtml(f.version) + '</span>' +
                      renderScopeBadge(f.share) +
                      spBadgesHtml +
                    '</span>' +
                  '</button>') +
            '</div>'
          );
        }).join('');

        const emptyHtml = (!ui.creatingFolder && childFolders.length === 0 && visibleFiles.length === 0)
          ? '<div class="wex-empty">' +
              '<strong>Deze map is nog leeg</strong>' +
              '<span>Klik met je <strong>rechtermuisknop</strong> hierbinnen → <em>Nieuw ▸ Map</em>, druk op <strong>+ Nieuw ▾</strong> in de werkbalk, of plak een geknipt bestand (Ctrl+V).</span>' +
            '</div>'
          : '';

        const sortInd = function (col) {
          if (ui.sortBy !== col) return '';
          return ' <span class="wex-sort-arrow" aria-hidden="true">' + (ui.sortDir === 'desc' ? '▼' : '▲') + '</span>';
        };
        const itemsContainerHtml = state.viewMode === 'details'
          ? '<div class="wex-details-list' + (ui.compactView ? ' wex-details-list--compact' : '') + '" data-ctx-type="canvas">' +
              '<div class="wex-details-head wex-details-head--win11">' +
                '<button type="button" class="wex-details-sort' + (ui.sortBy === 'name' ? ' is-sorted' : '') + '" data-odact="sort-col" data-val="name">Naam' + sortInd('name') + '</button>' +
                '<span class="wex-details-head__static">' + (state.activeArea === 'sharepoint' ? 'Status &amp; Metadata' : 'Status') + '</span>' +
                '<button type="button" class="wex-details-sort wex-col-modified' + (ui.sortBy === 'modified' ? ' is-sorted' : '') + '" data-odact="sort-col" data-val="modified">Gewijzigd' + sortInd('modified') + '</button>' +
                '<button type="button" class="wex-details-sort wex-col-type' + (ui.sortBy === 'type' ? ' is-sorted' : '') + '" data-odact="sort-col" data-val="type">Type' + sortInd('type') + '</button>' +
                '<button type="button" class="wex-details-sort wex-col-size' + (ui.sortBy === 'size' ? ' is-sorted' : '') + '" data-odact="sort-col" data-val="size">Grootte' + sortInd('size') + '</button>' +
              '</div>' +
              inlineNewFolderHtml +
              foldersItemsHtml +
              filesItemsHtml +
              emptyHtml +
            '</div>'
          : '<div class="wex-grid' + (ui.iconSize === 'large' ? ' wex-grid--large' : '') + '" data-ctx-type="canvas">' +
              inlineNewFolderHtml +
              foldersItemsHtml +
              filesItemsHtml +
              emptyHtml +
            '</div>';

        mainCanvasHtml =
          syncBanner +
          moveBannerHtml +
          spMetaBar +
          '<div class="wex-canvas-hint">' +
            '<span>Windows 11 Verkenner: selecteer een bestand voor <strong>📁 Verplaatsen</strong>, <strong>🔗 Delen</strong>, <strong>🕒 Versies</strong> en <strong>🏷 Metadata</strong>, of gebruik <strong>✂ Knippen</strong> → klik op een map.</span>' +
          '</div>' +
          renderActiveDialog(selFile) +
          itemsContainerHtml;
      }

      const newMenuHtml =
        '<div class="wex-menu__section">Nieuw item maken</div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="start-new-folder"><span style="display:inline-flex;align-items:center;gap:6px;">' + folderSvg(18, false) + ' Map</span><span class="wex-menu-kbd">Ctrl+Shift+N</span></button>' +
        '<div class="wex-menu-divider"></div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="create-file" data-ext="docx"><span style="display:inline-flex;align-items:center;gap:6px;">' + fileSvg('Nieuw.docx', 18) + ' Word-document (.docx)</span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="create-file" data-ext="xlsx"><span style="display:inline-flex;align-items:center;gap:6px;">' + fileSvg('Nieuw.xlsx', 18) + ' Excel-werkmap (.xlsx)</span></button>';

      const sortMenuHtml =
        '<div class="wex-menu__section">Sorteren op</div>' +
        '<button type="button" class="wex-menu-item' + (ui.sortBy === 'name' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-by" data-val="name"><span>Naam</span>' + (ui.sortBy === 'name' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (ui.sortBy === 'modified' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-by" data-val="modified"><span>Gewijzigd</span>' + (ui.sortBy === 'modified' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (ui.sortBy === 'type' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-by" data-val="type"><span>Bestandstype (.docx / .xlsx)</span>' + (ui.sortBy === 'type' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (ui.sortBy === 'size' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-by" data-val="size"><span>Grootte</span>' + (ui.sortBy === 'size' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<div class="wex-menu-divider"></div>' +
        '<div class="wex-menu__section">Volgorde</div>' +
        '<button type="button" class="wex-menu-item' + (ui.sortDir === 'asc' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-dir" data-val="asc"><span>Oplopend (A → Z)</span>' + (ui.sortDir === 'asc' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (ui.sortDir === 'desc' ? ' is-selected' : '') + '" role="menuitem" data-odact="sort-dir" data-val="desc"><span>Aflopend (Z → A)</span>' + (ui.sortDir === 'desc' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>';

      const viewMenuHtml =
        '<div class="wex-menu__section">Indeling</div>' +
        '<button type="button" class="wex-menu-item' + (state.viewMode === 'tiles' && ui.iconSize === 'large' ? ' is-selected' : '') + '" role="menuitem" data-odact="set-view" data-val="large"><span>Grote pictogrammen</span>' + (state.viewMode === 'tiles' && ui.iconSize === 'large' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (state.viewMode === 'tiles' && ui.iconSize === 'medium' ? ' is-selected' : '') + '" role="menuitem" data-odact="set-view" data-val="tiles"><span>Middelgrote tegels</span>' + (state.viewMode === 'tiles' && ui.iconSize === 'medium' ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (state.viewMode === 'details' && !ui.compactView ? ' is-selected' : '') + '" role="menuitem" data-odact="set-view" data-val="details"><span>Details (Lijstweergave)</span>' + (state.viewMode === 'details' && !ui.compactView ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item' + (state.viewMode === 'details' && ui.compactView ? ' is-selected' : '') + '" role="menuitem" data-odact="set-view" data-val="compact"><span>Compacte weergave</span>' + (state.viewMode === 'details' && ui.compactView ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<div class="wex-menu-divider"></div>' +
        '<div class="wex-menu__section">Weergeven</div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="toggle-extensions"><span>Bestandsextensies (.docx/.xlsx)</span>' + (ui.showExtensions ? '<span class="wex-menu__check">✓</span>' : '') + '</button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="toggle-navpane"><span>Navigatiedeelvenster links</span>' + (ui.showNavPane ? '<span class="wex-menu__check">✓</span>' : '') + '</button>';

      const moreMenuHtml =
        '<div class="wex-menu__section">Bestandsopties' + (selFile ? ' (' + escapeHtml(selFile.name) + ')' : '') + '</div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-move"' + (selFile ? '' : ' disabled') + '><span>📁 Verplaatsen naar map…</span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-versions"' + (selFile ? '' : ' disabled') + '><span>🕒 Versiegeschiedenis…</span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-meta"' + (selFile ? '' : ' disabled') + '><span>🏷 Eigenschappen &amp; Metadata…</span></button>' +
        '<div class="wex-menu-divider"></div>' +
        '<div class="wex-menu__section">Locaties</div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odtab="sharepoint"><span>SharePoint-bibliotheek openen</span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odtab="recycle"><span>Prullenbak openen (' + deletedFiles.length + ')</span></button>';

      const selectionStatusText = selFile
        ? ' · 1 item geselecteerd (' + escapeHtml(selFile.name) + ', ' + getFileSizeKb(selFile) + ' kB)'
        : (selFolder ? ' · 1 map geselecteerd (' + escapeHtml(selFolder.name) + ')' : '');

      let statusHelpText = 'Tip: klik op een bestand voor opties, of gebruik + Nieuw ▾ voor een map.';
      if (state.clipboardFileId) {
        statusHelpText = 'Tip: klik op een map om het geknipte bestand direct te verplaatsen.';
      } else if (state.activeArea === 'recycle') {
        statusHelpText = 'Tip: klik op Herstellen om een verwijderd bestand terug te zetten.';
      } else if (state.activeArea === 'guests') {
        statusHelpText = 'Tip: trek onveilige gasttoegang in en leg de databeheerprocedure vast.';
      } else if (state.activeArea === 'sharepoint') {
        statusHelpText = 'Tip: voeg metadatakolommen toe of open 🏷 Metadata bij een bestand.';
      } else if (selFile) {
        statusHelpText = 'Tip: gebruik 📁 Verplaatsen, 🔗 Delen, 🕒 Versies of 🏷 Metadata.';
      } else if (selFolder) {
        statusHelpText = 'Tip: klik op 📂 Openen (of dubbelklik) om deze map te openen.';
      }

      const showDirectMetaBtns = Boolean(selFile || state.activeArea === 'sharepoint');

      containerEl.innerHTML =
        '<div class="wex-app" data-od-root="true" tabindex="-1">' +
          '<div class="wex-tabs" role="tablist" aria-label="Windows 11 Bestandsverkenner tabbladen">' +
            tabsHtml +
            '<span class="wex-winctl" aria-hidden="true"><span>—</span><span>▢</span><span>✕</span></span>' +
          '</div>' +
          '<div class="wex-addressbar">' +
            '<div class="wex-nav-arrows">' +
              '<button type="button" class="wex-icon-btn" data-odact="nav-back" aria-label="Terug" title="Terug"' + (ui.history.length > 1 ? '' : ' disabled') + '>←</button>' +
              '<button type="button" class="wex-icon-btn" data-odact="nav-up" aria-label="Map omhoog" title="Een niveau omhoog (Alt+↑)"' + (canGoUp ? '' : ' disabled') + '>↑</button>' +
            '</div>' +
            '<div class="wex-breadcrumbs" aria-label="Mappad">' + breadcrumbsHtml + '</div>' +
            '<input type="search" class="wex-search" data-odinput="search" value="' + escapeHtml(state.searchQuery) + '" placeholder="Zoeken in map…" aria-label="Zoeken in huidige map">' +
          '</div>' +
          '<div class="wex-commandbar" role="toolbar" aria-label="Bestandsverkenner opdrachtbalk">' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-oddrop="new" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'new') + '">+ Nieuw ▾</button>' +
              (ui.openMenu === 'new' ? '<div class="wex-menu" role="menu" aria-label="Nieuw menu">' + newMenuHtml + '</div>' : '') +
            '</div>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            (selFolder ? '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="open-selected-folder" title="Geselecteerde map openen (Enter)">📂 Openen</button>' : '') +
            '<button type="button" class="wex-icon-btn" data-odact="cut-file" title="Knippen (Ctrl+X)"' + (selFile ? '' : ' disabled') + '>✂ Knippen</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="paste-file" title="Plakken in huidige map (Ctrl+V)"' + (state.clipboardFileId ? '' : ' disabled') + '>📋 Plakken</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="start-rename" title="Naam wijzigen (F2)"' + (canRename ? '' : ' disabled') + '>✏ Naam wijzigen</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="open-dialog-share" title="OneDrive deelrechten instellen"' + (selFile ? '' : ' disabled') + '>🔗 Delen</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="open-dialog-move" title="Bestand verplaatsen naar een andere map"' + (selFile ? '' : ' disabled') + '>📁 Verplaatsen</button>' +
            (showDirectMetaBtns
              ? '<button type="button" class="wex-icon-btn" data-odact="open-dialog-versions" title="Versiegeschiedenis bekijken of herstellen"' + (selFile ? '' : ' disabled') + '>🕒 Versies</button>' +
                '<button type="button" class="wex-icon-btn" data-odact="open-dialog-meta" title="Eigenschappen en SharePoint-metadata bewerken"' + (selFile ? '' : ' disabled') + '>🏷 Metadata</button>'
              : '') +
            '<button type="button" class="wex-icon-btn wex-icon-btn--danger" data-odact="delete-file" title="Naar Prullenbak (Del)"' + (selFile ? '' : ' disabled') + '>🗑 Verwijderen</button>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            '<button type="button" class="wex-icon-btn" data-odact="undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken"' + (undoHistory.canUndo() ? '' : ' disabled') + '>↩</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="redo" title="Opnieuw uitvoeren (Ctrl+Y)" aria-label="Opnieuw uitvoeren"' + (undoHistory.canRedo() ? '' : ' disabled') + '>↪</button>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="sort" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'sort') + '">⇅ Sorteren ▾</button>' +
              (ui.openMenu === 'sort' ? '<div class="wex-menu" role="menu" aria-label="Sorteren menu">' + sortMenuHtml + '</div>' : '') +
            '</div>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="view" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'view') + '">☰ Weergeven ▾</button>' +
              (ui.openMenu === 'view' ? '<div class="wex-menu" role="menu" aria-label="Weergeven menu">' + viewMenuHtml + '</div>' : '') +
            '</div>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="more" aria-label="Meer bestandsacties" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'more') + '">••• Meer ▾</button>' +
              (ui.openMenu === 'more' ? '<div class="wex-menu" role="menu" aria-label="Meer acties menu">' + moreMenuHtml + '</div>' : '') +
            '</div>' +
          '</div>' +
          '<div class="wex-body-split' + (!ui.showNavPane ? ' wex-body-split--no-sidebar' : '') + '">' +
            (ui.showNavPane ? '<aside class="wex-sidebar" aria-label="Windows Verkenner navigatiedeelvenster">' + sidebarHtml + '</aside>' : '') +
            '<div class="wex-canvas-wrap" data-wex-canvas="true">' +
              mainCanvasHtml +
              renderContextMenu() +
            '</div>' +
          '</div>' +
          '<div class="wex-statusbar">' +
            '<span>' + itemCount + ' items' +
              selectionStatusText +
              (state.clipboardFileId ? ' · 1 bestand geknipt' : '') +
              ' · <span class="wex-status-tip">' + escapeHtml(statusHelpText) + '</span>' +
            '</span>' +
            '<div class="wex-statusbar__right">' +
              '<span class="wex-tenant-badge">' + getRocvaMark(15) + '<span>☁ OneDrive – ROCvA · Gesynchroniseerd</span></span>' +
              '<button type="button" class="wex-view-toggle' + (state.viewMode === 'details' ? ' is-active' : '') + '" data-odact="set-view" data-val="details" aria-pressed="' + (state.viewMode === 'details') + '" title="Detailsweergave" aria-label="Detailsweergave">☰</button>' +
              '<button type="button" class="wex-view-toggle' + (state.viewMode === 'tiles' ? ' is-active' : '') + '" data-odact="set-view" data-val="tiles" aria-pressed="' + (state.viewMode === 'tiles') + '" title="Grote pictogrammen" aria-label="Pictogramweergave">⊞</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      wireEvents();
    }

    function wireEvents() {
      const rootApp = containerEl.querySelector('.wex-app');
      const canvasWrap = containerEl.querySelector('[data-wex-canvas="true"]');

      // Clamp any open Windows 11 command-bar dropdown menu inside rootApp via shared SimUI.clampPopup
      if (rootApp) {
        const openMenus = containerEl.querySelectorAll('.wex-menu');
        for (let m = 0; m < openMenus.length; m += 1) {
          const menuEl = openMenus[m];
          if (global.O365 && global.O365.SimUI && typeof global.O365.SimUI.clampPopup === 'function') {
            global.O365.SimUI.clampPopup(menuEl, rootApp);
          } else {
            const appRect = rootApp.getBoundingClientRect();
            menuEl.classList.remove('wex-menu--right');
            menuEl.style.left = '';
            menuEl.style.right = '';
            const mRect = menuEl.getBoundingClientRect();
            if (mRect.right > appRect.right - 6) {
              menuEl.classList.add('wex-menu--right');
              const rRect = menuEl.getBoundingClientRect();
              if (rRect.left < appRect.left + 6) {
                menuEl.classList.remove('wex-menu--right');
                const pRect = menuEl.parentElement ? menuEl.parentElement.getBoundingClientRect() : appRect;
                menuEl.style.left = Math.round(appRect.left + 6 - pRect.left) + 'px';
                menuEl.style.maxWidth = Math.max(200, Math.round(appRect.width - 12)) + 'px';
              }
            }
          }
        }
        rootApp.addEventListener('click', function () {
          if (ui.openMenu || ui.contextMenu) {
            ui.openMenu = null;
            ui.contextMenu = null;
            render();
          }
        });
      }

      // Command-bar dropdown toggles (+ Nieuw, Sorteren, Weergeven, Meer)
      const dropBtns = containerEl.querySelectorAll('[data-oddrop]');
      for (let db = 0; db < dropBtns.length; db += 1) {
        dropBtns[db].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const mid = this.getAttribute('data-oddrop');
          ui.contextMenu = null;
          ui.openMenu = ui.openMenu === mid ? null : mid;
          render();
        });
      }

      // Tabs
      const tabBtns = containerEl.querySelectorAll('[data-odtab]');
      for (let i = 0; i < tabBtns.length; i += 1) {
        tabBtns[i].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const area = this.getAttribute('data-odtab');
          state.activeArea = area;
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeDialog = null;
          ui.creatingFolder = false;
          ui.renamingType = null;
          ui.renamingId = null;
          if (area === 'sharepoint') {
            const sp = state.folders.find(function (f) { return f.area === 'sharepoint'; });
            if (sp) state.currentFolderId = sp.id;
          } else if (area === 'onedrive') {
            const od = state.folders.find(function (f) { return f.id === 'root'; }) || state.folders.find(function (f) { return f.area === 'onedrive'; });
            if (od) state.currentFolderId = od.id;
          }
          render();
        });
      }

      // Navigation pane & breadcrumb folder clicks
      const folderNavBtns = containerEl.querySelectorAll('[data-odfolder]');
      for (let j = 0; j < folderNavBtns.length; j += 1) {
        folderNavBtns[j].addEventListener('click', function () {
          navigateToFolder(this.getAttribute('data-odfolder'));
        });
      }

      // File selection (+ double-click opens quick properties/actions like Windows 11)
      const selFileBtns = containerEl.querySelectorAll('[data-odselect]');
      for (let s = 0; s < selFileBtns.length; s += 1) {
        selFileBtns[s].addEventListener('click', function (ev) {
          ev.stopPropagation();
          state.selectedFileId = this.getAttribute('data-odselect');
          state.selectedFolderId = null;
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        });
        selFileBtns[s].addEventListener('dblclick', function (ev) {
          ev.stopPropagation();
          state.selectedFileId = this.getAttribute('data-odselect');
          state.selectedFolderId = null;
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeDialog = 'meta';
          render();
        });
      }

      // Folder single-click select (or direct 1-tap move when a file is cut!) + double-click open
      const selFolderBtns = containerEl.querySelectorAll('[data-odselect-folder]');
      for (let sf = 0; sf < selFolderBtns.length; sf += 1) {
        selFolderBtns[sf].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const targetFolderId = this.getAttribute('data-odselect-folder');
          if (state.clipboardFileId && targetFolderId) {
            moveFileToFolder(state.clipboardFileId, targetFolderId);
            return;
          }
          state.selectedFolderId = targetFolderId;
          state.selectedFileId = null;
          ui.contextMenu = null;
          ui.openMenu = null;
          render();
        });
        selFolderBtns[sf].addEventListener('dblclick', function (ev) {
          ev.stopPropagation();
          navigateToFolder(this.getAttribute('data-odopen-dbl'));
        });
      }

      // Search box inside Address Bar
      const searchInp = containerEl.querySelector('[data-odinput="search"]');
      if (searchInp) {
        searchInp.addEventListener('input', function () {
          state.searchQuery = this.value;
        });
        searchInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            state.searchQuery = this.value;
            render();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ev.stopPropagation();
            if (state.searchQuery || this.value) {
              state.searchQuery = '';
              this.value = '';
              render();
            }
          }
        });
        searchInp.addEventListener('change', function () {
          state.searchQuery = this.value;
          render();
        });
      }

      // SharePoint metadata & filter Enter shortcuts
      const spColInp = containerEl.querySelector('[data-odinput="new-col"]');
      if (spColInp) {
        spColInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-odact="add-col"]');
            if (btn) btn.click();
          }
        });
      }
      const spFilterInp = containerEl.querySelector('[data-odinput="view-filter"]');
      if (spFilterInp) {
        spFilterInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            const btn = containerEl.querySelector('[data-odact="apply-view-filter"]');
            if (btn) btn.click();
          }
        });
      }

      // Live preview inside OneDrive Share dialog
      const shareSummaryEl = containerEl.querySelector('[data-od-share-summary="true"]');
      if (shareSummaryEl) {
        const updateShareSummary = function () {
          const scEl = containerEl.querySelector('[data-odinput="share-scope"]');
          const rlEl = containerEl.querySelector('[data-odinput="share-role"]');
          const exEl = containerEl.querySelector('[data-odinput="share-expiry"]');
          const curSel = state.files.find(function (f) { return f.id === state.selectedFileId && !f.deleted; });
          shareSummaryEl.textContent = describeShare(
            scEl ? scEl.value : 'private',
            rlEl ? rlEl.value : 'view',
            exEl ? exEl.value : '',
            Boolean(curSel && curSel.containsPii)
          );
        };
        ['share-scope', 'share-role', 'share-expiry'].forEach(function (inpName) {
          const el = containerEl.querySelector('[data-odinput="' + inpName + '"]');
          if (el) {
            el.addEventListener('change', updateShareSummary);
            el.addEventListener('input', updateShareSummary);
          }
        });
      }

      // Inline New Folder input (Enter commits, Escape cancels)
      const inlineNewInp = containerEl.querySelector('[data-odinput="inline-new-folder"]');
      if (inlineNewInp) {
        inlineNewInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        inlineNewInp.addEventListener('input', function () {
          ui.draftFolderName = this.value;
        });
        inlineNewInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            commitNewFolder(this.value);
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ui.creatingFolder = false;
            render();
          }
        });
      }

      // Inline Rename input (Enter commits, Escape cancels)
      const inlineRenInp = containerEl.querySelector('[data-odinput="inline-rename"]');
      if (inlineRenInp) {
        inlineRenInp.addEventListener('click', function (ev) { ev.stopPropagation(); });
        inlineRenInp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            commitInlineRename(this.value);
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            ui.renamingType = null;
            ui.renamingId = null;
            render();
          }
        });
      }

      // Real Windows 11 Right-Click Context Menu!
      if (canvasWrap && (state.activeArea === 'onedrive' || state.activeArea === 'sharepoint')) {
        canvasWrap.addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          const targetEl = ev.target && ev.target.closest ? ev.target.closest('[data-ctx-type]') : null;
          const targetType = targetEl ? targetEl.getAttribute('data-ctx-type') : 'canvas';
          const targetId = targetEl ? targetEl.getAttribute('data-ctx-id') : null;
          if (targetType === 'file' && targetId) {
            state.selectedFileId = targetId;
            state.selectedFolderId = null;
          } else if (targetType === 'folder' && targetId) {
            state.selectedFolderId = targetId;
            state.selectedFileId = null;
          }
          const rect = canvasWrap.getBoundingClientRect();
          const relX = Math.max(8, Math.min(ev.clientX - rect.left, Math.max(8, rect.width - 245)));
          const relY = Math.max(8, Math.min(ev.clientY - rect.top, Math.max(8, rect.height - 190)));
          ui.openMenu = null;
          ui.contextMenu = { x: Math.round(relX), y: Math.round(relY), targetType, targetId };
          render();
        });

        canvasWrap.addEventListener('click', function () {
          if (ui.creatingFolder) {
            const nf = containerEl.querySelector('[data-odinput="inline-new-folder"]');
            const nm = nf ? nf.value.trim() : '';
            if (nm) {
              commitNewFolder(nm);
            } else {
              ui.creatingFolder = false;
              render();
            }
            return;
          }
          if (ui.renamingId) {
            const rn = containerEl.querySelector('[data-odinput="inline-rename"]');
            const nm = rn ? rn.value.trim() : '';
            if (nm) {
              commitInlineRename(nm);
            } else {
              ui.renamingType = null;
              ui.renamingId = null;
              render();
            }
            return;
          }
          if (ui.contextMenu || ui.openMenu) {
            ui.contextMenu = null;
            ui.openMenu = null;
            render();
          }
        });
      }

      // Real HTML5 Drag-and-Drop of files onto yellow folders (both canvas & sidebar!)
      const dragFiles = containerEl.querySelectorAll('[data-drag-file]');
      for (let d = 0; d < dragFiles.length; d += 1) {
        dragFiles[d].addEventListener('dragstart', function (ev) {
          const fid = this.getAttribute('data-drag-file');
          state.selectedFileId = fid;
          if (ev.dataTransfer) {
            ev.dataTransfer.setData('text/plain', fid);
            ev.dataTransfer.effectAllowed = 'move';
          }
        });
      }

      const dropTargets = containerEl.querySelectorAll('[data-drop-folder]');
      for (let dt = 0; dt < dropTargets.length; dt += 1) {
        dropTargets[dt].addEventListener('dragover', function (ev) {
          ev.preventDefault();
          if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
          this.classList.add('is-drop-target');
        });
        dropTargets[dt].addEventListener('dragleave', function () {
          this.classList.remove('is-drop-target');
        });
        dropTargets[dt].addEventListener('drop', function (ev) {
          ev.preventDefault();
          this.classList.remove('is-drop-target');
          const fid = (ev.dataTransfer && ev.dataTransfer.getData('text/plain')) || state.selectedFileId;
          const destId = this.getAttribute('data-drop-folder');
          if (fid && destId) {
            moveFileToFolder(fid, destId);
          }
        });
      }

      // Keyboard shortcuts inside Windows 11 Verkenner
      if (rootApp) {
        rootApp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            if (ui.activeDialog || ui.openMenu || ui.contextMenu || ui.creatingFolder || ui.renamingId) {
              ev.preventDefault();
              ui.contextMenu = null;
              ui.openMenu = null;
              ui.activeDialog = null;
              ui.creatingFolder = false;
              ui.renamingType = null;
              ui.renamingId = null;
              render();
            }
            return;
          }
          const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select') {
            return;
          }
          if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && ev.key.toLowerCase() === 'z') {
            ev.preventDefault();
            applyUndo();
          } else if ((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === 'y' || (ev.shiftKey && ev.key.toLowerCase() === 'z'))) {
            ev.preventDefault();
            applyRedo();
          } else if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && ev.key.toLowerCase() === 'n') {
            ev.preventDefault();
            startNewFolderInline();
          } else if (ev.key === 'F2') {
            ev.preventDefault();
            if (state.selectedFileId) startInlineRename('file', state.selectedFileId);
            else if (state.selectedFolderId && state.selectedFolderId !== 'root' && state.selectedFolderId !== 'sp-team') {
              startInlineRename('folder', state.selectedFolderId);
            }
          } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'x' && state.selectedFileId) {
            ev.preventDefault();
            state.clipboardFileId = state.selectedFileId;
            sync('Bestand geknipt (Ctrl+X). Open de doelmap en druk op Plakken (Ctrl+V).', 'info');
          } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'v' && state.clipboardFileId) {
            ev.preventDefault();
            moveFileToFolder(state.clipboardFileId, state.currentFolderId);
          } else if (ev.key === 'Enter' && state.selectedFolderId) {
            ev.preventDefault();
            navigateToFolder(state.selectedFolderId);
          } else if (ev.key === 'Backspace' || (ev.altKey && ev.key === 'ArrowUp')) {
            const curFl = getFolderById(state.currentFolderId);
            if (curFl && curFl.parentId) {
              ev.preventDefault();
              navigateToFolder(curFl.parentId);
            }
          } else if (ev.key === 'Delete' && state.selectedFileId) {
            ev.preventDefault();
            const f = state.files.find(function (x) { return x.id === state.selectedFileId; });
            if (f) {
              f.deleted = true;
              state.selectedFileId = null;
              pushHistory();
              sync('"' + f.name + '" verplaatst naar de Prullenbak.', 'info');
            }
          }
        });
      }

      // Action buttons (command bar, dialogs, context menu, SharePoint, Recycle Bin, Guests)
      const actBtns = containerEl.querySelectorAll('[data-odact]');
      for (let a = 0; a < actBtns.length; a += 1) {
        actBtns[a].addEventListener('click', function (ev) {
          ev.stopPropagation();
          const act = this.getAttribute('data-odact');
          const valAttr = this.getAttribute('data-val');
          const fidAttr = this.getAttribute('data-fid');
          if (fidAttr && (act.indexOf('open-dialog-') === 0 || act === 'delete-file')) {
            state.selectedFileId = fidAttr;
          }
          const selFile = state.files.find(function (f) { return f.id === state.selectedFileId && !f.deleted; });
          ui.openMenu = null;

          if (act === 'start-new-folder') {
            startNewFolderInline();
          } else if (act === 'create-file') {
            createQuickFile(this.getAttribute('data-ext') || 'docx');
          } else if (act === 'open-selected-folder' && state.selectedFolderId) {
            navigateToFolder(state.selectedFolderId);
          } else if (act === 'undo') {
            applyUndo();
          } else if (act === 'redo') {
            applyRedo();
          } else if (act === 'sort-col') {
            const col = valAttr === 'type' || valAttr === 'modified' || valAttr === 'size' ? valAttr : 'name';
            if (ui.sortBy === col) {
              ui.sortDir = ui.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
              ui.sortBy = col;
              ui.sortDir = 'asc';
            }
            const colNames = { name: 'naam', modified: 'wijzigingsdatum', type: 'bestandstype', size: 'grootte' };
            sync('Gesorteerd op ' + colNames[col] + ' (' + (ui.sortDir === 'desc' ? 'aflopend' : 'oplopend') + ').');
          } else if (act === 'sort-by') {
            ui.sortBy = (valAttr === 'type' || valAttr === 'modified' || valAttr === 'size') ? valAttr : 'name';
            const colNames = { name: 'naam', modified: 'wijzigingsdatum', type: 'bestandstype', size: 'grootte' };
            sync('Gesorteerd op ' + colNames[ui.sortBy] + '.');
          } else if (act === 'sort-dir') {
            ui.sortDir = valAttr === 'desc' ? 'desc' : 'asc';
            sync('Sorteervolgorde ingesteld op ' + (ui.sortDir === 'desc' ? 'aflopend (Z → A)' : 'oplopend (A → Z)') + '.');
          } else if (act === 'set-view') {
            if (valAttr === 'large') {
              state.viewMode = 'tiles';
              ui.iconSize = 'large';
              ui.compactView = false;
            } else if (valAttr === 'tiles') {
              state.viewMode = 'tiles';
              ui.iconSize = 'medium';
              ui.compactView = false;
            } else if (valAttr === 'compact') {
              state.viewMode = 'details';
              ui.compactView = true;
            } else {
              state.viewMode = 'details';
              ui.compactView = false;
            }
            ui.contextMenu = null;
            render();
          } else if (act === 'toggle-extensions') {
            ui.showExtensions = !ui.showExtensions;
            sync(ui.showExtensions ? 'Bestandsextensies (.docx/.xlsx) weergegeven.' : 'Bestandsextensies verborgen.');
          } else if (act === 'toggle-navpane') {
            ui.showNavPane = !ui.showNavPane;
            render();
          } else if (act === 'commit-new-folder') {
            const inp = containerEl.querySelector('[data-odinput="inline-new-folder"]');
            commitNewFolder(inp ? inp.value : ui.draftFolderName);
          } else if (act === 'cancel-inline') {
            ui.creatingFolder = false;
            ui.renamingType = null;
            ui.renamingId = null;
            render();
          } else if (act === 'start-rename') {
            if (selFile) startInlineRename('file', selFile.id);
            else if (state.selectedFolderId && state.selectedFolderId !== 'root' && state.selectedFolderId !== 'sp-team') {
              startInlineRename('folder', state.selectedFolderId);
            }
          } else if (act === 'ctx-rename-file' && fidAttr) {
            startInlineRename('file', fidAttr);
          } else if (act === 'ctx-rename-folder' && fidAttr) {
            startInlineRename('folder', fidAttr);
          } else if (act === 'commit-rename') {
            const inp = containerEl.querySelector('[data-odinput="inline-rename"]');
            commitInlineRename(inp ? inp.value : '');
          } else if (act === 'ctx-open-folder' && fidAttr) {
            navigateToFolder(fidAttr);
          } else if (act === 'cut-file' && selFile) {
            state.clipboardFileId = selFile.id;
            ui.contextMenu = null;
            sync('"' + selFile.name + '" geknipt. Klik direct op een map om te verplaatsen, of klik op Plakken (Ctrl+V).', 'info');
          } else if (act === 'ctx-cut-file' && fidAttr) {
            state.clipboardFileId = fidAttr;
            ui.contextMenu = null;
            sync('Bestand geknipt. Klik direct op een map om te verplaatsen, of klik op Plakken (Ctrl+V).', 'info');
          } else if (act === 'cancel-cut') {
            state.clipboardFileId = null;
            sync('Verplaatsen geannuleerd.', 'info');
          } else if (act === 'local-pc-info') {
            const loc = valAttr || 'Deze pc';
            sync('"' + loc + '" staat lokaal op deze pc (niet in de cloud). Bewaar school- en stagebestanden in OneDrive of SharePoint voor automatische opslag en veilige back-up.', 'info');
          } else if (act === 'paste-file' && state.clipboardFileId) {
            moveFileToFolder(state.clipboardFileId, state.currentFolderId);
          } else if (act === 'ctx-paste-into' && state.clipboardFileId && fidAttr) {
            moveFileToFolder(state.clipboardFileId, fidAttr);
          } else if (act === 'nav-up') {
            const cur = getFolderById(state.currentFolderId);
            if (cur && cur.parentId) navigateToFolder(cur.parentId);
          } else if (act === 'nav-back') {
            if (ui.history.length > 1) {
              ui.history.pop();
              const prevId = ui.history[ui.history.length - 1];
              if (prevId) navigateToFolder(prevId);
            }
          } else if (act === 'toggle-view') {
            state.viewMode = state.viewMode === 'tiles' ? 'details' : 'tiles';
            ui.contextMenu = null;
            render();
          } else if (act === 'open-dialog-share' && selFile) {
            ui.activeDialog = 'share';
            ui.contextMenu = null;
            render();
          } else if (act === 'open-dialog-versions' && selFile) {
            ui.activeDialog = 'versions';
            ui.contextMenu = null;
            render();
          } else if (act === 'open-dialog-move' && selFile) {
            ui.activeDialog = 'move';
            ui.contextMenu = null;
            render();
          } else if (act === 'open-dialog-meta' && selFile) {
            ui.activeDialog = 'meta';
            ui.contextMenu = null;
            render();
          } else if (act === 'close-dialog') {
            ui.activeDialog = null;
            render();
          } else if (act === 'move-file' && selFile) {
            const destSel = containerEl.querySelector('[data-odinput="move-dest"]');
            if (destSel && destSel.value) {
              moveFileToFolder(selFile.id, destSel.value);
            }
          } else if (act === 'delete-file' && selFile) {
            selFile.deleted = true;
            state.selectedFileId = null;
            ui.contextMenu = null;
            ui.activeDialog = null;
            pushHistory();
            sync('"' + selFile.name + '" verplaatst naar de Prullenbak.', 'info');
          } else if (act === 'restore-file' && fidAttr) {
            const f = state.files.find(function (x) { return x.id === fidAttr; });
            if (f) {
              f.deleted = false;
              pushHistory();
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
            const shareRules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
            const forbidAnyoneRule = shareRules.some(function (r) {
              return r && r.type === 'fileShared' && r.forbidAnyone && (!r.fileId || r.fileId === selFile.id);
            });
            selFile.share = { scope, role, expiry };
            ui.activeDialog = null;
            if (scope === 'anyone' && (role === 'edit' || forbidAnyoneRule)) {
              render();
              const res = evaluateMission(state, cfg);
              if (api && typeof api.updateChecklist === 'function') {
                api.updateChecklist(res.statusMap);
              }
              recordErr(
                role === 'edit'
                  ? 'Pas op voor overdeling! Met "Iedereen met de link" + "Bewerken" kan iedereen met de URL zonder inloggen wijzigingen aanbrengen in "' + selFile.name + '". Kies liever "Alleen organisatie" of "Specifieke personen" met alleen de nodige rechten.'
                  : 'Pas op voor overdeling! Voor "' + selFile.name + '" is "Iedereen met de link" te ruim — ook buitenstaanders kunnen de link doorsturen en openen. Kies "Alleen organisatie" of "Specifieke personen".'
              );
              return;
            }
            sync(
              scope === 'anyone'
                ? 'Deelrechten voor "' + selFile.name + '" opgeslagen (let op: iedereen met de link kan dit bestand bekijken).'
                : 'Deelrechten voor "' + selFile.name + '" veilig opgeslagen.',
              'success'
            );
          } else if (act === 'restore-v1' && selFile) {
            selFile.version = '1.0';
            ui.activeDialog = null;
            sync('Vorige versie (1.0) van "' + selFile.name + '" hersteld.', 'success');
          } else if (act === 'save-meta' && selFile) {
            const stEl = containerEl.querySelector('[data-odinput="meta-status"]');
            if (stEl) selFile.metadata.status = stEl.value;
            ui.activeDialog = null;
            sync('SharePoint-metadata bijgewerkt naar "' + selFile.metadata.status + '".', 'success');
          } else if (act === 'add-col') {
            const inp = containerEl.querySelector('[data-odinput="new-col"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een naam in voor de nieuwe metadatakolom.');
              return;
            }
            state.metadataColumns.push(nm);
            sync('Metadatakolom "' + nm + '" toegevoegd aan SharePoint.', 'success');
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
        resetUi();
        undoHistory.reset(snapshotWorkspace());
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

  const OneDriveEngine = {
    name: ENGINE_NAME,
    displayName: DISPLAY_NAME,
    accentColor: ACCENT_COLOR,
    mount,
    createInitialState,
    evaluateMission,
    getFileSizeKb,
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
