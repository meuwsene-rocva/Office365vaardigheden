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

  function getFileAppInfo(file) {
    const name = String((file && file.name) || 'Document.docx');
    const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Document';
    const low = name.toLowerCase();
    if (low.endsWith('.xlsx') || low.endsWith('.xls') || low.endsWith('.csv')) {
      return {
        previewApp: 'Excel',
        openAppLabel: 'Excel',
        targetEngine: 'excel',
        summaryTitle: 'Microsoft Excel — Werkbladvoorvertoning (Blad1)',
        summaryBody: 'Bereik A1:D12 van "' + base + '" · Kolommen: Omschrijving, Aantal, Bedrag en Status · Automatische totaalrij met =SOM(C2:C11)' + (file && file.containsPii ? ' · Bevat gevoelige klant-/persoonsgegevens (AVG).' : '.'),
      };
    }
    if (low.endsWith('.pptx') || low.endsWith('.ppt')) {
      return {
        previewApp: 'PowerPoint',
        openAppLabel: 'PowerPoint',
        targetEngine: 'powerpoint',
        summaryTitle: 'Microsoft PowerPoint — Diavoorvertoning (6 dia\'s · 16:9)',
        summaryBody: 'Dia 1: "' + base + '" (titel & projectdoel) · Dia 2–5: Kernpunten, planning en visuele samenvatting · Dia 6: Conclusie & vervolgstappen.',
      };
    }
    if (low.endsWith('.pdf')) {
      return {
        previewApp: 'PDF Reader',
        openAppLabel: 'Word',
        targetEngine: 'word',
        summaryTitle: 'PDF Reader — Documentvoorvertoning (3 pagina\'s · Alleen-lezen)',
        summaryBody: 'Geëxporteerd PDF-bestand "' + base + '" · Opgemaakte pagina\'s met vastgezette lay-out, koptekst en controleerbare tekstlaag (te openen in Word).',
      };
    }
    return {
      previewApp: 'Word',
      openAppLabel: 'Word',
      targetEngine: 'word',
      summaryTitle: 'Microsoft Word — Paginavoorvertoning (A4 · v' + String((file && file.version) || '1.0') + ')',
      summaryBody: 'Document "' + base + '" · Koppen met Kop 1/Kop 2-stijlen, zakelijke alinea\'s en vastgelegde werkafspraken' + (file && file.containsPii ? ' · Let op: bevat persoonsgegevens (AVG).' : '.'),
    };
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

  /* Windows 11 Verkenner-pictogrammen (Fluent-stijl, 20x20, lijnpictogrammen in currentColor). */
  const WEX_ICON_PATHS = {
    cut: '<circle cx="6" cy="14.5" r="2.4"/><circle cx="14" cy="14.5" r="2.4"/><path d="M7.6 12.7 14.5 3M12.4 12.7 5.5 3"/>',
    copy: '<rect x="7" y="6.5" width="9" height="11" rx="1.6"/><path d="M5 13.5V4.6C5 3.7 5.7 3 6.6 3H13"/>',
    paste: '<rect x="4.5" y="4" width="11" height="13.5" rx="1.6"/><rect x="7.5" y="2.5" width="5" height="3" rx="1"/><path d="M7.5 10h5M7.5 13h3.5"/>',
    rename: '<rect x="2.5" y="6" width="12" height="8" rx="1.4"/><path d="M5.5 10h4M17 4v12M15.5 4h3M15.5 16h3"/>',
    share: '<path d="M11.5 4.5 16 9l-4.5 4.5M16 9H9.5C6.5 9 4 11.5 4 14.5V16"/>',
    trash: '<path d="M3.5 5.5h13M8 5.5V4c0-.6.4-1 1-1h2c.6 0 1 .4 1 1v1.5M5 5.5l.8 10.6c.1.8.7 1.4 1.5 1.4h5.4c.8 0 1.4-.6 1.5-1.4L15 5.5M8.5 9v5M11.5 9v5"/>',
    sort: '<path d="M6 3.5v13M3 13.5l3 3 3-3M14 16.5v-13M11 6.5l3-3 3 3"/>',
    view: '<rect x="3" y="3.5" width="14" height="13" rx="1.6"/><path d="M3 8h14M8 8v8.5"/>',
    more: '<circle cx="4.5" cy="10" r=".9"/><circle cx="10" cy="10" r=".9"/><circle cx="15.5" cy="10" r=".9"/>',
    move: '<path d="M2.5 6.2c0-.9.7-1.7 1.7-1.7h3.2l1.6 1.8h6.8c.9 0 1.7.7 1.7 1.7v6.8c0 .9-.7 1.7-1.7 1.7H4.2c-.9 0-1.7-.7-1.7-1.7z"/><path d="M8 11.2h5M11 9l2 2.2-2 2.2"/>',
    history: '<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6M3.5 3.5v3.2h3.2"/><path d="M10 6.5V10l2.5 1.8"/>',
    tag: '<path d="M10.6 3H16c.6 0 1 .4 1 1v5.4c0 .3-.1.5-.3.7l-6.6 6.6c-.4.4-1 .4-1.4 0L3.3 11.3c-.4-.4-.4-1 0-1.4l6.6-6.6c.2-.2.4-.3.7-.3z"/><circle cx="13.3" cy="6.7" r="1.1"/>',
    undo: '<path d="M7 4.5 3.5 8 7 11.5M3.5 8H12a4.5 4.5 0 0 1 0 9H9"/>',
    redo: '<path d="M13 4.5 16.5 8 13 11.5M16.5 8H8a4.5 4.5 0 0 0 0 9h3"/>',
    back: '<path d="M16 10H4.5M9.5 4.8 4.3 10l5.2 5.2"/>',
    forward: '<path d="M4 10h11.5M10.5 4.8l5.2 5.2-5.2 5.2"/>',
    up: '<path d="M10 16V4.5M4.8 9.5 10 4.3l5.2 5.2"/>',
    refresh: '<path d="M16 10a6 6 0 1 1-1.8-4.3M16 3.5v3.3h-3.3"/>',
    chevronRight: '<path d="m7.5 4.5 5.5 5.5-5.5 5.5"/>',
    chevronDown: '<path d="m5 7.5 5 5 5-5"/>',
    search: '<circle cx="8.5" cy="8.5" r="5"/><path d="m12.3 12.3 4.2 4.2"/>',
    close: '<path d="m5 5 10 10M15 5 5 15"/>',
    check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
    open: '<path d="M11 3.5h5.5V9M16.5 3.5 9 11M14 12v3.5c0 .6-.4 1-1 1H4.5c-.6 0-1-.4-1-1V7c0-.6.4-1 1-1H8"/>',
    link: '<path d="M8.5 11.5a3.2 3.2 0 0 0 4.6 0l2.6-2.6a3.2 3.2 0 0 0-4.6-4.6l-.9.9M11.5 8.5a3.2 3.2 0 0 0-4.6 0l-2.6 2.6a3.2 3.2 0 0 0 4.6 4.6l.9-.9"/>',
    people: '<circle cx="7.5" cy="7" r="2.8"/><path d="M2.5 16.5c.4-2.6 2.5-4.3 5-4.3s4.6 1.7 5 4.3"/><circle cx="14" cy="7.8" r="2.1"/><path d="M13.6 12.3c2 .1 3.6 1.6 3.9 3.7"/>',
    shield: '<path d="M10 2.8 4 5v4.6c0 3.6 2.6 6.4 6 7.6 3.4-1.2 6-4 6-7.6V5z"/><path d="m7.4 10 1.8 1.8 3.5-3.6"/>',
    warning: '<path d="M10 3.2 2.8 16h14.4z"/><path d="M10 8.2v3.8M10 14.2v.1"/>',
    restore: '<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6M3.5 3.5v3.2h3.2"/>',
    info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v4.5M10 6.5v.1"/>',
    plus: '<path d="M10 4v12M4 10h12"/>',
    laptop: '<rect x="4" y="4.5" width="12" height="8.5" rx="1.2"/><path d="M2 15.5h16"/>',
    cloudOutline: '<path d="M6 15.5h8.5a3.5 3.5 0 0 0 .4-7A4.8 4.8 0 0 0 5.8 8 3.8 3.8 0 0 0 6 15.5z"/>',
    sync: '<path d="M15.5 8a6 6 0 0 0-10.8-1.6M4.5 12a6 6 0 0 0 10.8 1.6M4.6 3.5v3h3M15.4 16.5v-3h-3"/>',
    details: '<path d="M3 5h14M3 10h14M3 15h14"/>',
    tiles: '<rect x="3" y="3" width="5.8" height="5.8" rx="1"/><rect x="11.2" y="3" width="5.8" height="5.8" rx="1"/><rect x="3" y="11.2" width="5.8" height="5.8" rx="1"/><rect x="11.2" y="11.2" width="5.8" height="5.8" rx="1"/>',
    filter: '<path d="M3 4.5h14l-5.3 6.2v4.8l-3.4 1.5v-6.3z"/>',
    column: '<rect x="3" y="3.5" width="14" height="13" rx="1.5"/><path d="M9 3.5v13M12 10h4M14 8v4"/>',
    upload: '<path d="M10 13V3.5M5.8 7.5 10 3.3l4.2 4.2M4 13.5v2c0 .6.4 1 1 1h10c.6 0 1-.4 1-1v-2"/>',
    lock: '<rect x="4.5" y="9" width="11" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>',
    globe: '<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2 2 2.8 4.4 2.8 7s-.8 5-2.8 7c-2-2-2.8-4.4-2.8-7S8 5 10 3z"/>',
  };

  function wexIcon(name, size, cls) {
    const s = size || 16;
    const body = WEX_ICON_PATHS[name] || WEX_ICON_PATHS.info;
    return (
      '<svg class="wex-ico' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 20 20" fill="none" ' +
        'stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        body +
      '</svg>'
    );
  }

  /* Gekleurde navigatiepictogrammen zoals in het Windows 11-navigatiedeelvenster. */
  function wexNavIcon(name, size) {
    const s = size || 18;
    const open = '<svg class="wex-navico" width="' + s + '" height="' + s + '" viewBox="0 0 20 20" aria-hidden="true" focusable="false">';
    const bodies = {
      home: '<path d="M3 9.2 10 3.5l7 5.7V16c0 .6-.4 1-1 1h-3.5v-4.5h-5V17H4c-.6 0-1-.4-1-1z" fill="#F2B233"/><path d="M2.2 9.6 10 3.2l7.8 6.4" fill="none" stroke="#C17A0B" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
      gallery: '<rect x="2.5" y="4" width="15" height="12" rx="2" fill="#4CA3E8"/><path d="m2.5 14 4.2-4.2 3.3 3.3 2.3-2.3 5.2 4.6V14c0 1.1-.9 2-2 2h-11c-1.1 0-2-.9-2-2z" fill="#1F6FB8"/><circle cx="13.5" cy="7.6" r="1.6" fill="#FFE27A"/>',
      cloud: '<path d="M8.3 6.2a4.6 4.6 0 0 1 7.6 2.6 3.4 3.4 0 0 1-.6 6.7H8z" fill="#0364B8"/><path d="M5.6 8.4a4.4 4.4 0 0 1 7.1 1.3l.3.1a3.1 3.1 0 0 1 4.6 2.4 3.4 3.4 0 0 1-2.3 3.3H5.2a3.2 3.2 0 0 1 .4-6.4z" fill="#28A8EA"/><path d="M5.2 15.5h10.1a3.3 3.3 0 0 0 2.3-3.3L10 13.9z" fill="#1490DF"/>',
      desktop: '<rect x="2.5" y="3.5" width="15" height="10" rx="1.5" fill="#3A96DD"/><rect x="3.8" y="4.8" width="12.4" height="7.4" rx=".6" fill="#7FC4F5"/><path d="M7.5 16.5h5M10 13.5v3" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/>',
      documents: '<path d="M5 2.5h6.8L15.5 6v10.5c0 .6-.4 1-1 1H5c-.6 0-1-.4-1-1v-13c0-.6.4-1 1-1z" fill="#5B8DEF"/><path d="M11.8 2.5V6h3.7" fill="#A9C4FA"/><path d="M6.6 9.5h6.3M6.6 12h6.3M6.6 14.5h4" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round"/>',
      downloads: '<circle cx="10" cy="10" r="7.5" fill="#1AAB8A"/><path d="M10 5.6v7M6.9 9.7 10 12.8l3.1-3.1" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.6 14.6h6.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>',
      pictures: '<rect x="2.5" y="3.5" width="15" height="13" rx="2" fill="#2AA6A0"/><path d="m2.5 14.5 4.5-4.5 3.4 3.4 2.2-2.2 4.9 4.4c-.2.6-.8.9-1.5.9h-11.5c-1.1 0-2-.9-2-2z" fill="#0E7A74"/><circle cx="13.6" cy="7.4" r="1.6" fill="#FFF3B0"/>',
      recycle: '<path d="M5 6h10l-.9 10.2c-.1.7-.7 1.3-1.4 1.3H7.3c-.7 0-1.3-.6-1.4-1.3z" fill="#9CC9F2"/><rect x="4" y="4" width="12" height="2.4" rx="1" fill="#5A9BD8"/><path d="M8 9v6M10 9v6M12 9v6" stroke="#3E7CB8" stroke-width="1" stroke-linecap="round"/>',
      pc: '<rect x="2.5" y="3.5" width="15" height="10" rx="1.5" fill="#3A96DD"/><path d="M7 16.5h6M10 13.5v3" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/>',
      sharepoint: '<circle cx="8.6" cy="7.4" r="5" fill="#036C70"/><circle cx="13.2" cy="11.6" r="4.2" fill="#1A9BA1"/><circle cx="9" cy="15.2" r="3" fill="#37C6D0"/><rect x="2" y="6" width="8.2" height="8.2" rx="1.4" fill="#03787C"/><path d="M7.7 8.3c-.4-.4-1-.6-1.6-.6-.9 0-1.6.5-1.6 1.2 0 1.5 3.2.9 3.2 2.4 0 .7-.7 1.2-1.6 1.2-.7 0-1.3-.3-1.7-.7" fill="none" stroke="#FFFFFF" stroke-width="1.05" stroke-linecap="round"/>',
      shield: '<path d="M10 2.5 4 4.8v4.7c0 3.7 2.6 6.5 6 7.8 3.4-1.3 6-4.1 6-7.8V4.8z" fill="#7160E8"/><path d="m7.3 10 1.9 1.9 3.6-3.7" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      music: '<circle cx="10" cy="10" r="7.5" fill="#E8618C"/><path d="M8.4 13.4V6.6l4.6-1v6.6" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7.4" cy="13.4" r="1.4" fill="#FFFFFF"/><circle cx="12" cy="12.2" r="1.4" fill="#FFFFFF"/>',
    };
    return open + (bodies[name] || bodies.documents) + '</svg>';
  }

  function folderSvg(size, isSharePoint) {
    const s = size || 38;
    /* Windows 11-map: donkergele achterkant met tab, lichtgele voorkant met glanslijn. */
    let svg =
      '<svg class="wex-folder-svg" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' +
        '<path d="M3 9.5A2.5 2.5 0 0 1 5.5 7h9.2c.7 0 1.3.3 1.8.8l2.4 2.4H34.5A2.5 2.5 0 0 1 37 12.7V31a2.5 2.5 0 0 1-2.5 2.5h-29A2.5 2.5 0 0 1 3 31z" fill="#E8A01C"/>' +
        '<path d="M3 15.2c0-1.4 1.1-2.5 2.5-2.5h29c1.4 0 2.5 1.1 2.5 2.5V31a2.5 2.5 0 0 1-2.5 2.5h-29A2.5 2.5 0 0 1 3 31z" fill="#FFC83D"/>' +
        '<path d="M5.5 12.7h29c1.4 0 2.5 1.1 2.5 2.5v.9c0-1.4-1.1-2.5-2.5-2.5h-29C4.1 13.6 3 14.7 3 16.1v-.9c0-1.4 1.1-2.5 2.5-2.5z" fill="#FFE08A"/>';
    if (isSharePoint) {
      svg +=
        '<circle cx="29.5" cy="27" r="6.2" fill="#FFFFFF"/>' +
        '<circle cx="29.5" cy="27" r="5" fill="#038387"/>' +
        '<path d="M27.4 25.2c.9-.9 2.6-.9 3.2 0M26.6 28.5c1.2 1.4 4.4 1.4 5.6-.2" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>';
    }
    return svg + '</svg>';
  }

  function fileSvg(fileName, size) {
    const s = size || 38;
    const low = String(fileName || '').toLowerCase();
    let badge = 'W';
    let bg = '#185ABD';
    let line = '#41A5EE';
    let kind = 'office';
    if (low.endsWith('.xlsx') || low.endsWith('.xls') || low.endsWith('.csv')) {
      badge = 'X';
      bg = '#107C41';
      line = '#33C481';
    } else if (low.endsWith('.pdf')) {
      badge = 'PDF';
      bg = '#D13438';
      line = '#F1707B';
    } else if (low.endsWith('.pptx') || low.endsWith('.ppt')) {
      badge = 'P';
      bg = '#C43E1C';
      line = '#FF8F6B';
    } else if (/\.(png|jpe?g|gif|bmp|webp|svg)$/.test(low)) {
      kind = 'image';
    } else if (!low.endsWith('.docx') && !low.endsWith('.doc')) {
      kind = 'generic';
    }
    const page =
      '<path d="M10 3.5h13.2c.5 0 1 .2 1.4.6l6.8 6.8c.4.4.6.9.6 1.4V35a1.9 1.9 0 0 1-1.9 1.9H10A1.9 1.9 0 0 1 8.1 35V5.4A1.9 1.9 0 0 1 10 3.5z" fill="#FFFFFF" stroke="#C4C4C4" stroke-width="1.1"/>' +
      '<path d="M23.5 3.8v6.3c0 .9.7 1.6 1.6 1.6h6.3" fill="#EDEBE9" stroke="#C4C4C4" stroke-width="1.1"/>';
    if (kind === 'image') {
      return (
        '<svg class="wex-file-svg" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' + page +
          '<rect x="11.5" y="16" width="16.5" height="14" rx="1.6" fill="#7FC4F5"/>' +
          '<path d="m11.5 27.5 4.6-4.8 3.6 3.6 2.4-2.4 5.9 5.4v.1c-.2.5-.7.6-1.2.6H13.1c-.9 0-1.6-.7-1.6-1.6z" fill="#2E8540"/>' +
          '<circle cx="24" cy="19.8" r="1.8" fill="#FFE27A"/>' +
        '</svg>'
      );
    }
    if (kind === 'generic') {
      return (
        '<svg class="wex-file-svg" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' + page +
          '<path d="M12.5 17h14M12.5 21h14M12.5 25h14M12.5 29h9" stroke="#A19F9D" stroke-width="1.3" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    const wide = badge.length > 1;
    return (
      '<svg class="wex-file-svg" width="' + s + '" height="' + s + '" viewBox="0 0 40 40" aria-hidden="true">' + page +
        '<path d="M17 17h11.5M17 21h11.5M17 25h11.5M17 29h8" stroke="' + line + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<rect x="4" y="' + (wide ? 18 : 16) + '" width="' + (wide ? 21 : 15) + '" height="' + (wide ? 12 : 15) + '" rx="2" fill="' + bg + '"/>' +
        '<text x="' + (wide ? 14.5 : 11.5) + '" y="' + (wide ? 27 : 27.6) + '" text-anchor="middle" font-size="' + (wide ? 8 : 11) + '" font-weight="700" fill="#FFFFFF" ' +
          'font-family="Segoe UI, Arial, sans-serif">' + badge + '</text>' +
      '</svg>'
    );
  }

  function normalizeVersionEntry(v) {
    if (v && typeof v === 'object') {
      const verStr = String(v.version !== undefined ? v.version : (v.ver !== undefined ? v.ver : '1.0')).trim();
      const noteStr = String(v.note !== undefined ? v.note : (v.label !== undefined ? v.label : (v.description || ''))).trim();
      return noteStr ? (verStr + ' (' + noteStr + ')') : verStr;
    }
    return String(v === null || v === undefined ? '' : v);
  }

  function normalizeFileMetadata(rawMeta) {
    const src = rawMeta && typeof rawMeta === 'object' ? rawMeta : {};
    const afd = src.afdeling !== undefined
      ? String(src.afdeling)
      : (src.Afdeling !== undefined ? String(src.Afdeling) : 'Algemeen');
    const st = src.status !== undefined
      ? String(src.status)
      : (src.Status !== undefined ? String(src.Status) : 'Concept');
    return Object.assign({}, src, { afdeling: afd, status: st });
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
            versions: Array.isArray(f.versions) && f.versions.length > 0 ? f.versions.map(normalizeVersionEntry) : ['1.0 (Initieel)'],
            metadata: normalizeFileMetadata(f.metadata),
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
        if (!f || !f.metadata || typeof f.metadata !== 'object') return false;
        const fieldKey = String(rule.field || '');
        const fieldLower = fieldKey.toLowerCase();
        let rawVal = f.metadata[fieldKey];
        if (rawVal === undefined) rawVal = f.metadata[fieldLower];
        if (rawVal === undefined) {
          const matchedKey = Object.keys(f.metadata).find(function (k) {
            return k.toLowerCase() === fieldLower;
          });
          if (matchedKey !== undefined) rawVal = f.metadata[matchedKey];
        }
        return String(rawVal || '').toLowerCase().indexOf(String(rule.valueIncludes || '').toLowerCase()) !== -1;
      }
      case 'viewFiltered':
        return Boolean(state.activeViewFilter && (!rule.valueIncludes || state.activeViewFilter.toLowerCase().indexOf(String(rule.valueIncludes).toLowerCase()) !== -1));
      case 'guestsRevoked':
        return state.externalGuests.length > 0 && state.externalGuests.every(function (g) { return g.revoked === true; });
      case 'syncResolved':
      case 'syncConflict':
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
        activeArea: state.activeArea,
        folders: cloneDeep(state.folders),
        files: cloneDeep(state.files),
        currentFolderId: state.currentFolderId,
        selectedFileId: state.selectedFileId,
        selectedFolderId: state.selectedFolderId,
        externalGuests: cloneDeep(state.externalGuests),
        policySaved: Boolean(state.policySaved),
        syncConflictResolved: state.syncConflictResolved,
        metadataColumns: state.metadataColumns.slice(),
      };
    }
    function pushHistory() {
      undoHistory.push(snapshotWorkspace());
    }
    undoHistory.reset(snapshotWorkspace());

    function restoreSnapshot(snap, msg) {
      if (!snap) return;
      if (snap.activeArea) state.activeArea = snap.activeArea;
      state.folders = cloneDeep(snap.folders);
      state.files = cloneDeep(snap.files);
      state.currentFolderId = snap.currentFolderId;
      state.selectedFileId = snap.selectedFileId;
      state.selectedFolderId = snap.selectedFolderId;
      if (Array.isArray(snap.externalGuests)) state.externalGuests = cloneDeep(snap.externalGuests);
      if (snap.policySaved !== undefined) state.policySaved = Boolean(snap.policySaved);
      if (snap.syncConflictResolved !== undefined) state.syncConflictResolved = Boolean(snap.syncConflictResolved);
      if (Array.isArray(snap.metadataColumns)) state.metadataColumns = snap.metadataColumns.slice();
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
      forward: [],
      sortBy: 'name', // 'name' | 'type' | 'modified' | 'size'
      sortDir: 'asc', // 'asc' | 'desc'
      iconSize: 'medium', // 'large' | 'medium'
      compactView: false,
      showExtensions: true,
      showNavPane: true,
      showDetailsPane: false,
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
        forward: [],
        sortBy: 'name',
        sortDir: 'asc',
        iconSize: 'medium',
        compactView: false,
        showExtensions: true,
        showNavPane: true,
        showDetailsPane: false,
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

    function navigateToFolder(fid, keepForward) {
      const fl = getFolderById(fid);
      if (!fl) return;
      if (!keepForward) ui.forward = [];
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
      focusInlineInput('[data-odinput="inline-rename"]', targetType === 'file');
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

    function focusInlineInput(sel, basenameOnly) {
      try {
        const el = containerEl.querySelector(sel);
        if (el) {
          el.focus();
          if (basenameOnly && typeof el.setSelectionRange === 'function') {
            const val = String(el.value || '');
            const dot = val.lastIndexOf('.');
            if (dot > 0) {
              el.setSelectionRange(0, dot);
              return;
            }
          }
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
        const isSpecific = selFile.share.scope === 'specific';
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="OneDrive Delen">' +
            '<div class="wex-dialog__head">' +
              '<strong>Koppeling delen — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            (selFile.containsPii
              ? '<div class="collab-badge collab-badge--danger" style="align-self:flex-start;">AVG-melding: dit bestand bevat persoonsgegevens — deel nooit met "Iedereen met de link".</div>'
              : '') +
            '<div class="wex-dialog__fields">' +
              '<label class="wex-dialog__field"><span>Wie heeft toegang?</span>' +
                '<select class="collab-select" data-odinput="share-scope" aria-label="Deelbereik">' +
                  '<option value="private"' + (selFile.share.scope === 'private' ? ' selected' : '') + '>Privé (niet gedeeld)</option>' +
                  '<option value="specific"' + (selFile.share.scope === 'specific' ? ' selected' : '') + '>Specifieke personen</option>' +
                  '<option value="org"' + (selFile.share.scope === 'org' ? ' selected' : '') + '>Alleen personen binnen organisatie</option>' +
                  '<option value="anyone"' + (selFile.share.scope === 'anyone' ? ' selected' : '') + '>Iedereen met de link (openbaar)</option>' +
                '</select>' +
              '</label>' +
              '<label class="wex-dialog__field"><span>Machtigingen</span>' +
                '<select class="collab-select" data-odinput="share-role" aria-label="Machtigingsrol">' +
                  '<option value="view"' + (selFile.share.role === 'view' ? ' selected' : '') + '>Alleen weergeven (Lezen)</option>' +
                  '<option value="edit"' + (selFile.share.role === 'edit' ? ' selected' : '') + '>Kan bewerken</option>' +
                '</select>' +
              '</label>' +
              '<label class="wex-dialog__field"><span>Vervaldatum instellen</span>' +
                '<input type="date" class="collab-input" data-odinput="share-expiry" value="' + escapeHtml(selFile.share.expiry) + '" aria-label="Vervaldatum deellink">' +
              '</label>' +
              '<label class="wex-dialog__field" data-od-recipient-wrap="true"' + (isSpecific ? '' : ' hidden') + '><span>Ontvanger (e-mailadres)</span>' +
                '<input type="email" class="collab-input" data-odinput="share-recipient" value="' + escapeHtml(selFile.share.recipient || '') + '" placeholder="collega@rocva.nl" aria-label="E-mailadres ontvanger">' +
              '</label>' +
            '</div>' +
            '<div class="wex-dialog__row">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-share">Deelrechten opslaan</button>' +
              '<button type="button" class="wex-icon-btn" data-odact="copy-link">' + wexIcon('link', 15) + '<span>Koppeling kopiëren</span></button>' +
            '</div>' +
            '<div class="wex-share-summary" data-od-share-summary="true" role="status">' +
              escapeHtml(describeShare(selFile.share.scope, selFile.share.role, selFile.share.expiry, selFile.containsPii)) +
            '</div>' +
          '</div>'
        );
      }

      if (ui.activeDialog === 'versions') {
        const rawVerList = Array.isArray(selFile.versions) && selFile.versions.length > 0
          ? selFile.versions
          : ['1.0 (Goedgekeurd)', '2.0 (Huidig)'];
        const verList = rawVerList.map(normalizeVersionEntry);
        const baseKb = getFileSizeKb(selFile);
        const versionsHtml = verList.map(function (v, vIdx) {
          const verMatch = String(v).match(/^(\d+(?:\.\d+)?)/);
          const verNum = verMatch ? verMatch[1] : '';
          const isCurrent = Boolean(verNum && verNum === String(selFile.version));
          const labelText = isCurrent ? String(v) : String(v).replace(/\s*\(Huidig\)/i, '');
          const author = verNum === '1.0' || vIdx === 0 ? 'Stagebegeleider' : 'Jij (Student)';
          const stamp = verNum === '1.0' || vIdx === 0 ? '11-12-2026 14:20' : '12-12-2026 10:' + getFileModifiedMinute(selFile);
          const kb = Math.max(12, baseKb - (verList.length - 1 - vIdx) * 4);
          let actionHtml = '';
          if (isCurrent) {
            actionHtml = '<span class="collab-badge collab-badge--ok">✓ Huidig (v' + escapeHtml(selFile.version) + ')</span>';
          } else if (verNum === '1.0') {
            actionHtml = '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="restore-v1">Versie 1.0 herstellen</button>';
          } else if (verNum) {
            actionHtml = '<button type="button" class="wex-icon-btn" data-odact="restore-version" data-ver="' + escapeHtml(verNum) + '">Versie ' + escapeHtml(verNum) + ' herstellen</button>';
          } else {
            actionHtml = '<span class="collab-badge">Eerdere versie</span>';
          }
          return (
            '<div class="collab-row wex-ver-row">' +
              '<div class="wex-ver-row__info">' +
                '<strong>Versie ' + escapeHtml(labelText) + '</strong>' +
                '<span class="wex-ver-row__meta">' + escapeHtml(author) + ' · ' + escapeHtml(stamp) + ' · ' + kb + ' kB</span>' +
              '</div>' +
              actionHtml +
            '</div>'
          );
        }).join('');
        const firstVerRaw = String(verList[0] || '1.0');
        const lastVerRaw = String(verList[verList.length - 1] || '2.0');
        const firstNumMatch = firstVerRaw.match(/^(\d+(?:\.\d+)?)/);
        const lastNumMatch = lastVerRaw.match(/^(\d+(?:\.\d+)?)/);
        const firstVerTag = 'v' + (firstNumMatch ? firstNumMatch[1] : '1.0');
        const lastVerTag = 'v' + (lastNumMatch ? lastNumMatch[1] : '2.0');
        const firstNote = firstVerRaw.replace(/\s*\(Huidig\)/ig, '').replace(/^\d+(?:\.\d+)?\s*/, '').replace(/^\(|\)$/g, '').trim() || 'Goedgekeurd';
        const lastNote = lastVerRaw.replace(/\s*\(Huidig\)/ig, '').replace(/^\d+(?:\.\d+)?\s*/, '').replace(/^\(|\)$/g, '').trim() || 'Bewerkt';
        const extLow = (String(selFile.name || '').split('.').pop() || '').toLowerCase();
        let addDetail = 'Volledige paragraaf met ondertekende werkafspraken en goedgekeurde tekst.';
        let delDetail = '2 alinea\'s en samenvattingstabel per ongeluk overschreven met concepttekst.';
        if (extLow === 'xlsx' || extLow === 'xls' || extLow === 'csv') {
          addDetail = 'Werkblad met gecontroleerde SOM-formules en goedgekeurde kwartaalcijfers.';
          delDetail = 'Formules in totaalrij en 3 rijen per ongeluk overschreven met voorlopige cijfers.';
        } else if (extLow === 'pptx' || extLow === 'ppt') {
          addDetail = 'Volledige presentatie met 6 opgemaakte dia\'s en goedgekeurde sprekersnotities.';
          delDetail = 'Dia 3 en 4 per ongeluk verwijderd en indeling gewijzigd naar concept.';
        } else if (extLow === 'pdf') {
          addDetail = 'Definitief geëxporteerd PDF-document met ondertekende bijlagen.';
          delDetail = 'Onvolledige conceptexport zonder goedgekeurde bijlage.';
        }
        const diffHtml = verList.length >= 2
          ? '<div class="wex-ver-diff" role="region" aria-label="Verschiloverzicht versies">' +
              '<strong class="wex-ver-diff__title">Visuele vergelijking: ' + escapeHtml(firstVerTag) + ' ↔ ' + escapeHtml(lastVerTag) + ' (' + escapeHtml(selFile.name) + ')</strong>' +
              '<div class="wex-ver-diff__line wex-ver-diff__add">+ ' + escapeHtml(firstVerTag) + ' (' + escapeHtml(firstNote) + '): ' + escapeHtml(addDetail) + '</div>' +
              '<div class="wex-ver-diff__line wex-ver-diff__del">− ' + escapeHtml(lastVerTag) + ' (' + escapeHtml(lastNote) + '): ' + escapeHtml(delDetail) + '</div>' +
            '</div>'
          : '';
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="Versiegeschiedenis">' +
            '<div class="wex-dialog__head">' +
              '<strong>Versiegeschiedenis — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            diffHtml +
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
        const metaStatusVal = (selFile.metadata && (selFile.metadata.status !== undefined ? selFile.metadata.status : selFile.metadata.Status)) || 'Concept';
        const metaAfdelingVal = (selFile.metadata && (selFile.metadata.afdeling !== undefined ? selFile.metadata.afdeling : selFile.metadata.Afdeling)) || 'Algemeen';
        const customCols = (state.metadataColumns || []).filter(function (col) {
          const low = String(col).toLowerCase();
          return low !== 'status' && low !== 'afdeling';
        });
        const customInputsHtml = customCols.map(function (col) {
          const low = String(col).toLowerCase();
          const curVal = (selFile.metadata && (selFile.metadata[col] || selFile.metadata[low])) || '';
          return (
            '<label class="wex-dialog__field"><span>' + escapeHtml(col) + '</span>' +
              '<input type="text" class="collab-input" data-odinput="meta-custom" data-col="' + escapeHtml(col) + '" value="' + escapeHtml(curVal) + '" placeholder="Waarde voor ' + escapeHtml(col) + '…" aria-label="Metadata ' + escapeHtml(col) + '">' +
            '</label>'
          );
        }).join('');
        return (
          '<div class="wex-dialog-overlay" role="dialog" aria-modal="true" aria-label="Bestandseigenschappen en metadata">' +
            '<div class="wex-dialog__head">' +
              '<strong>Eigenschappen &amp; Metadata — ' + escapeHtml(selFile.name) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Sluiten">✕</button>' +
            '</div>' +
            '<div class="wex-dialog__fields">' +
              '<label class="wex-dialog__field"><span>Status</span>' +
                '<select class="collab-select" data-odinput="meta-status" aria-label="Metadata status">' +
                  '<option value="Concept"' + (metaStatusVal === 'Concept' ? ' selected' : '') + '>Status: Concept</option>' +
                  '<option value="Definitief"' + (metaStatusVal === 'Definitief' ? ' selected' : '') + '>Status: Definitief</option>' +
                  '<option value="Vertrouwelijk"' + (metaStatusVal === 'Vertrouwelijk' ? ' selected' : '') + '>Status: Vertrouwelijk</option>' +
                  '<option value="Gearchiveerd"' + (metaStatusVal === 'Gearchiveerd' ? ' selected' : '') + '>Status: Gearchiveerd</option>' +
                '</select>' +
              '</label>' +
              '<label class="wex-dialog__field"><span>Afdeling</span>' +
                '<input type="text" class="collab-input" data-odinput="meta-afdeling" value="' + escapeHtml(metaAfdelingVal) + '" placeholder="Bijv. Logistiek of Administratie" aria-label="Metadata afdeling">' +
              '</label>' +
              customInputsHtml +
            '</div>' +
            '<div class="wex-dialog__row">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-meta">Metadata opslaan</button>' +
            '</div>' +
          '</div>'
        );
      }

      if (ui.activeDialog === 'preview') {
        const appInfo = getFileAppInfo(selFile);
        const trail = getBreadcrumbs(selFile.folderId);
        const rootArea = (trail[0] && trail[0].area === 'sharepoint') ? 'SharePoint – ROC van Amsterdam' : 'OneDrive – ROC van Amsterdam';
        const fullPath = rootArea + (trail.length ? ' › ' + trail.map(function (t) { return t.name; }).join(' › ') : '') + ' › ' + selFile.name;
        const sizeLabel = getFileSizeKb(selFile) + ' kB';
        const modStamp = '12-12-2026 10:' + getFileModifiedMinute(selFile);
        return (
          '<div class="wex-dialog-overlay wex-file-preview" role="dialog" aria-modal="true" aria-label="Microsoft 365 Bestandsvoorvertoning">' +
            '<div class="wex-dialog__head">' +
              '<strong>Microsoft 365 Bestandsvoorvertoning — ' + escapeHtml(appInfo.previewApp) + '</strong>' +
              '<button type="button" class="wex-icon-btn" data-odact="close-dialog" aria-label="Voorvertoning sluiten">✕</button>' +
            '</div>' +
            '<div class="wex-file-preview__hero">' +
              fileSvg(selFile.name, 46) +
              '<div class="wex-file-preview__meta">' +
                '<strong class="wex-file-preview__name">' + escapeHtml(selFile.name) + '</strong>' +
                '<span class="wex-file-preview__path">Pad: ' + escapeHtml(fullPath) + '</span>' +
                '<span class="wex-file-preview__stats">' +
                  escapeHtml(sizeLabel) + ' · Laatst gewijzigd: ' + escapeHtml(modStamp) + ' · Versie v' + escapeHtml(selFile.version) + ' ' +
                  renderScopeBadge(selFile.share) +
                  (selFile.containsPii ? ' <span class="collab-badge collab-badge--danger">⚠ AVG: persoonsgegevens</span>' : '') +
                '</span>' +
              '</div>' +
            '</div>' +
            '<div class="wex-file-preview__doc" role="region" aria-label="Documentvoorbeeld">' +
              '<strong>' + escapeHtml(appInfo.summaryTitle) + '</strong>' +
              '<p>' + escapeHtml(appInfo.summaryBody) + '</p>' +
            '</div>' +
            '<div class="wex-dialog__row">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="open-in-app">' + wexIcon('open', 15) + '<span>Openen in ' + escapeHtml(appInfo.openAppLabel) + '</span></button>' +
              '<button type="button" class="wex-icon-btn" data-odact="copy-filename">' + wexIcon('copy', 15) + '<span>Kopieer bestandsnaam naar klembord</span></button>' +
              '<button type="button" class="wex-icon-btn" data-odact="open-dialog-share">' + wexIcon('share', 15) + '<span>Delen</span></button>' +
              '<button type="button" class="wex-icon-btn" data-odact="open-dialog-meta">' + wexIcon('tag', 15) + '<span>Metadata</span></button>' +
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
          '<button type="button" class="wex-menu-item" data-odact="preview-file" data-fid="' + escapeHtml(cm.targetId) + '"><span>Voorbeeld / Openen</span><span class="wex-menu-kbd">Enter</span></button>' +
          '<div class="wex-menu-divider"></div>' +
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
            '<span class="wex-tree-btn__label">' + wexNavIcon('sharepoint', 18) + '<span>SharePoint-bibliotheek</span></span>' +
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
          '<span class="wex-tree-btn__label">' + wexNavIcon('recycle', 18) + '<span>Prullenbak</span></span>' +
          '<span class="collab-badge">' + deletedFiles.length + '</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn' + (state.activeArea === 'guests' ? ' is-active' : '') + '" data-odtab="guests">' +
          '<span class="wex-tree-btn__label">' + wexNavIcon('shield', 18) + '<span>Externe gasten &amp; Beleid</span></span>' +
        '</button>' +
        '<div class="wex-sidebar__section">Deze pc</div>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Bureaublad">' +
          '<span class="wex-tree-btn__label">' + wexNavIcon('desktop', 18) + '<span>Bureaublad</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Documenten">' +
          '<span class="wex-tree-btn__label">' + wexNavIcon('documents', 18) + '<span>Documenten</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>' +
        '<button type="button" class="wex-tree-btn wex-tree-btn--local" data-odact="local-pc-info" data-val="Downloads">' +
          '<span class="wex-tree-btn__label">' + wexNavIcon('downloads', 18) + '<span>Downloads</span></span><span class="collab-badge">Lokaal</span>' +
        '</button>';

      // Breadcrumbs
      const curFolder = getFolderById(state.currentFolderId);
      const crumbs = getBreadcrumbs(state.currentFolderId);
      let breadcrumbsHtml = '';
      if (state.activeArea === 'recycle') {
        breadcrumbsHtml = '<span class="wex-crumb">' + wexNavIcon('recycle', 16) + '<span>Windows 11</span>' + wexIcon('chevronRight', 13, 'wex-crumb-sep') + '<span>Prullenbak</span></span>';
      } else if (state.activeArea === 'guests') {
        breadcrumbsHtml = '<span class="wex-crumb">' + getRocvaMark(15) + '<span>Microsoft 365 Beheer</span>' + wexIcon('chevronRight', 13, 'wex-crumb-sep') + '<span>Externe gasten &amp; Beleid</span></span>';
      } else {
        breadcrumbsHtml =
          '<button type="button" class="wex-crumb wex-crumb--tenant" data-odtab="' + (state.activeArea === 'sharepoint' ? 'sharepoint' : 'onedrive') + '">' +
            wexNavIcon(state.activeArea === 'sharepoint' ? 'sharepoint' : 'cloud', 16) +
            '<span>' + (state.activeArea === 'sharepoint' ? 'SharePoint - ROC van Amsterdam' : 'OneDrive - ROC van Amsterdam') + '</span>' +
          '</button>' +
          crumbs.map(function (c) {
            return '<span class="wex-crumb-sep" aria-hidden="true">' + wexIcon('chevronRight', 13) + '</span><button type="button" class="wex-crumb" data-odfolder="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</button>';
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
        const binCountLabel = deletedFiles.length === 1 ? '1 verwijderd item' : deletedFiles.length + ' verwijderde items';
        mainCanvasHtml =
          '<div class="collab-card">' +
            '<strong>Windows Prullenbak (' + binCountLabel + ')</strong>' +
            '<div class="wex-recycle-note">Bewaard in OneDrive-prullenbak (30 dagen) — na 30 dagen worden items automatisch definitief verwijderd.</div>' +
            (deletedFiles.length > 0
              ? deletedFiles.map(function (f) {
                  const origFl = getFolderById(f.folderId);
                  return (
                    '<div class="collab-row">' +
                      '<span class="wex-recycle-item">' + fileSvg(f.name, 26) +
                        '<span class="wex-recycle-meta"><strong>' + escapeHtml(f.name) + '</strong><small>Oorspronkelijke locatie: ' + escapeHtml(origFl ? origFl.name : 'Mijn bestanden') + ' · Bewaard (30 dagen)</small></span>' +
                      '</span>' +
                      '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="restore-file" data-fid="' + escapeHtml(f.id) + '">' + wexIcon('restore', 15) + '<span>Herstellen</span></button>' +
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
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="save-policy" aria-pressed="' + state.policySaved + '">' + wexIcon('shield', 15) + '<span>Databeheerprocedure vastleggen (geen anonieme links, vervaldatum 30 dgn)</span></button>' +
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
          if (state.activeArea === 'sharepoint' && state.activeViewFilter) {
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

        const syncCheckList = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
        const hasSyncRule = syncCheckList.some(function (r) {
          return r && (r.type === 'syncResolved' || r.type === 'syncConflict');
        });
        const syncBanner = (state.hasSyncConflict || hasSyncRule) && !state.syncConflictResolved
          ? '<div class="collab-card" style="border-color:var(--roc-warning);background:var(--roc-warning-bg);">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
                '<strong class="wex-inline-lbl">' + wexIcon('warning', 16) + '<span>OneDrive synchronisatieconflict gedetecteerd</span></strong>' +
                '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="resolve-sync">' + wexIcon('sync', 15) + '<span>Versies samenvoegen &amp; oplossen</span></button>' +
              '</div>' +
              '<div class="wex-sync-compare">' +
                '<div class="wex-sync-ver"><strong class="wex-inline-lbl">' + wexIcon('laptop', 15) + '<span>Laptop-versie (lokaal)</span></strong><span>Gewijzigd: vandaag 10:14 · offline bewerkt</span><span>Bevat jouw laatste paragraaf-updates.</span></div>' +
                '<div class="wex-sync-ver"><strong class="wex-inline-lbl">' + wexNavIcon('cloud', 16) + '<span>OneDrive Cloud-versie</span></strong><span>Gewijzigd: vandaag 10:18 · collega op SharePoint</span><span>Bevat opmerkingen van je stagebegeleider.</span></div>' +
              '</div>' +
            '</div>'
          : '';

        const cutFile = state.clipboardFileId
          ? state.files.find(function (f) { return f.id === state.clipboardFileId && !f.deleted; }) || null
          : null;

        const moveBannerHtml = cutFile
          ? '<div class="wex-move-banner" role="status">' +
              '<span class="wex-move-banner__text wex-inline-lbl">' + wexIcon('cut', 15) + '<span><strong>' + escapeHtml(cutFile.name) + '</strong> geselecteerd — klik op een map om direct te verplaatsen, of gebruik <em>Hier plakken</em>.</span></span>' +
              '<div class="wex-move-banner__actions">' +
                '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="paste-file">' + wexIcon('paste', 15) + '<span>Hier plakken</span></button>' +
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
            const rawVal = meta[col] !== undefined ? meta[col] : meta[low];
            const val = rawVal && String(rawVal).trim() ? String(rawVal).trim() : 'Niet ingevuld';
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
                  : '<button type="button" class="wex-icon-btn wex-details-name" data-odselect-folder="' + escapeHtml(fl.id) + '" data-odopen-dbl="' + escapeHtml(fl.id) + '">' + folderSvg(20, fl.area === 'sharepoint') + '<strong>' + escapeHtml(fl.name) + '</strong>' + (cutFile ? ' <span class="collab-badge collab-badge--ok wex-inline-lbl">' + wexIcon('paste', 13) + '<span>Plak hier</span></span>' : '') + '</button>') +
                '<span class="wex-sync-pill" title="Gesynchroniseerd met OneDrive">' + wexIcon('check', 14, 'wex-sync-ok') + '</span>' +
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
                      (cutFile ? '<span class="collab-badge collab-badge--ok wex-inline-lbl">' + wexIcon('paste', 13) + '<span>Plak hier</span></span>' : '<span class="collab-badge">' + flCount + ' item(s)</span>') +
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
          const syncIcon = f.share && f.share.scope === 'anyone'
            ? wexIcon('globe', 14, 'wex-sync-public')
            : wexIcon('cloudOutline', 15, 'wex-sync-cloud');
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
            '<span>Windows 11 Verkenner: selecteer een bestand voor <strong>Verplaatsen</strong>, <strong>Delen</strong>, <strong>Versies</strong> en <strong>Metadata</strong>, of gebruik <strong>Knippen</strong> → klik op een map.</span>' +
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
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="preview-file"' + (selFile ? '' : ' disabled') + '><span class="wex-inline-lbl">' + wexIcon('open', 15) + '<span>Voorbeeld / Openen…</span></span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-move"' + (selFile ? '' : ' disabled') + '><span class="wex-inline-lbl">' + wexIcon('move', 15) + '<span>Verplaatsen naar map…</span></span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-versions"' + (selFile ? '' : ' disabled') + '><span class="wex-inline-lbl">' + wexIcon('history', 15) + '<span>Versiegeschiedenis…</span></span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odact="open-dialog-meta"' + (selFile ? '' : ' disabled') + '><span class="wex-inline-lbl">' + wexIcon('tag', 15) + '<span>Eigenschappen &amp; Metadata…</span></span></button>' +
        '<div class="wex-menu-divider"></div>' +
        '<div class="wex-menu__section">Locaties</div>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odtab="sharepoint"><span class="wex-inline-lbl">' + wexNavIcon('sharepoint', 15) + '<span>SharePoint-bibliotheek openen</span></span></button>' +
        '<button type="button" class="wex-menu-item" role="menuitem" data-odtab="recycle"><span class="wex-inline-lbl">' + wexNavIcon('recycle', 15) + '<span>Prullenbak openen (' + deletedFiles.length + ')</span></span></button>';

      const selectionStatusText = selFile
        ? ' · 1 item geselecteerd (' + escapeHtml(selFile.name) + ', ' + getFileSizeKb(selFile) + ' kB)'
        : (selFolder ? ' · 1 map geselecteerd (' + escapeHtml(selFolder.name) + ')' : '');

      let statusHelpText = 'Tip: klik op een bestand voor opties, of gebruik + Nieuw voor een map.';
      if (state.clipboardFileId) {
        statusHelpText = 'Tip: klik op een map om het geknipte bestand direct te verplaatsen.';
      } else if (state.activeArea === 'recycle') {
        statusHelpText = 'Tip: klik op Herstellen om een verwijderd bestand terug te zetten.';
      } else if (state.activeArea === 'guests') {
        statusHelpText = 'Tip: trek onveilige gasttoegang in en leg de databeheerprocedure vast.';
      } else if (state.activeArea === 'sharepoint') {
        statusHelpText = 'Tip: voeg metadatakolommen toe of open Metadata bij een bestand.';
      } else if (selFile) {
        statusHelpText = 'Tip: dubbelklik voor voorvertoning, of gebruik Verplaatsen, Delen, Versies of Metadata.';
      } else if (selFolder) {
        statusHelpText = 'Tip: klik op Openen (of dubbelklik) om deze map te openen.';
      }

      const showDirectMetaBtns = Boolean(selFile || state.activeArea === 'sharepoint');
      const statusBarRules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
      const hasStatusBarSyncCheck = statusBarRules.some(function (r) {
        return r && (r.type === 'syncResolved' || r.type === 'syncConflict');
      });
      const hasUnresolvedSync = Boolean((state.hasSyncConflict || hasStatusBarSyncCheck) && !state.syncConflictResolved);

      const buildFileSnippet = function (file) {
        const low = String(file.name || '').toLowerCase();
        if (low.endsWith('.xlsx') || low.endsWith('.xls') || low.endsWith('.csv')) {
          return 'Werkblad: A1:D12 · Kolommen met cijfers & totaalrij' + (file.containsPii ? ' (bevat persoonsgegevens)' : '');
        }
        if (low.endsWith('.pptx') || low.endsWith('.ppt')) {
          return 'Presentatie: 6 dia\'s · Titel, kernpunten en afsluiting';
        }
        if (low.endsWith('.pdf')) {
          return 'PDF-document: 3 pagina\'s · Alleen-lezen weergave';
        }
        return 'Documentvoorbeeld: Kop, alinea\'s en afspraken (v' + escapeHtml(file.version) + ')';
      };

      const renderDetailsPane = function () {
        if (!ui.showDetailsPane) return '';
        if (selFile) {
          const customRows = (state.metadataColumns || []).filter(function (col) {
            const low = String(col).toLowerCase();
            return low !== 'status' && low !== 'afdeling';
          }).map(function (col) {
            const low = String(col).toLowerCase();
            const rawVal = selFile.metadata && (selFile.metadata[col] !== undefined ? selFile.metadata[col] : selFile.metadata[low]);
            return '<dt>' + escapeHtml(col) + '</dt><dd>' + escapeHtml(rawVal && String(rawVal).trim() ? String(rawVal).trim() : 'Niet ingevuld') + '</dd>';
          }).join('');
          return (
            '<aside class="wex-detailspane" data-od-detailspane="true" aria-label="Windows Verkenner detailvenster">' +
              '<div class="wex-detailspane__preview">' +
                fileSvg(selFile.name, 48) +
                '<strong>' + escapeHtml(selFile.name) + '</strong>' +
                '<span class="wex-detailspane__sub">' + escapeHtml(getFileSizeKb(selFile) + ' kB') + '</span>' +
                (selFile.containsPii ? '<span class="collab-badge collab-badge--danger wex-detailspane__pii">⚠ AVG: bevat persoonsgegevens</span>' : '') +
                '<div class="wex-detailspane__snippet">' + escapeHtml(buildFileSnippet(selFile)) + '</div>' +
              '</div>' +
              '<dl class="wex-detailspane__meta">' +
                '<dt>Cloudstatus</dt><dd class="wex-inline-lbl">' + wexIcon('check', 14, 'wex-sync-ok') + '<span>Gesynchroniseerd</span></dd>' +
                '<dt>Versie</dt><dd>v' + escapeHtml(selFile.version) + '</dd>' +
                '<dt>Toegang</dt><dd>' + renderScopeBadge(selFile.share) + '</dd>' +
                '<dt>Status / Afdeling</dt><dd>' + escapeHtml((selFile.metadata && selFile.metadata.status) || 'Concept') + ' · ' + escapeHtml((selFile.metadata && selFile.metadata.afdeling) || 'Algemeen') + '</dd>' +
                customRows +
              '</dl>' +
              '<div class="wex-detailspane__actions">' +
                '<button type="button" class="wex-icon-btn" data-odact="preview-file">' + wexIcon('open', 15) + '<span>Voorbeeld / Openen</span></button>' +
                '<button type="button" class="wex-icon-btn" data-odact="open-dialog-share">' + wexIcon('share', 15) + '<span>Delen</span></button>' +
                '<button type="button" class="wex-icon-btn" data-odact="open-dialog-versions">' + wexIcon('history', 15) + '<span>Versies</span></button>' +
                '<button type="button" class="wex-icon-btn" data-odact="open-dialog-meta">' + wexIcon('tag', 15) + '<span>Metadata</span></button>' +
              '</div>' +
            '</aside>'
          );
        }
        if (selFolder) {
          const fCount = state.files.filter(function (f) { return !f.deleted && f.folderId === selFolder.id; }).length;
          const subCount = state.folders.filter(function (fl) { return fl.parentId === selFolder.id; }).length;
          const cloudLoc = selFolder.area === 'sharepoint' ? 'SharePoint – ROC van Amsterdam' : 'OneDrive – ROC van Amsterdam';
          return (
            '<aside class="wex-detailspane" data-od-detailspane="true" aria-label="Windows Verkenner detailvenster">' +
              '<div class="wex-detailspane__preview">' +
                folderSvg(48, selFolder.area === 'sharepoint') +
                '<strong>' + escapeHtml(selFolder.name) + '</strong>' +
                '<span class="wex-detailspane__sub">Bestandsmap</span>' +
              '</div>' +
              '<dl class="wex-detailspane__meta">' +
                '<dt>Inhoud</dt><dd>' + fCount + (fCount === 1 ? ' bestand' : ' bestanden') + (subCount > 0 ? ' · ' + subCount + (subCount === 1 ? ' submap' : ' submappen') : '') + '</dd>' +
                '<dt>Cloudlocatie</dt><dd>' + escapeHtml(cloudLoc) + '</dd>' +
                '<dt>Cloudstatus</dt><dd class="wex-inline-lbl">' + wexIcon('check', 14, 'wex-sync-ok') + '<span>Gesynchroniseerd</span></dd>' +
              '</dl>' +
              '<div class="wex-detailspane__actions">' +
                '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="open-selected-folder">' + wexIcon('open', 15) + '<span>Openen</span></button>' +
                (selFolder.id !== 'root' && selFolder.id !== 'sp-team'
                  ? '<button type="button" class="wex-icon-btn" data-odact="start-rename">' + wexIcon('rename', 15) + '<span>Naam wijzigen</span></button>'
                  : '') +
              '</div>' +
            '</aside>'
          );
        }
        return (
          '<aside class="wex-detailspane" data-od-detailspane="true" aria-label="Windows Verkenner detailvenster">' +
            '<div class="wex-detailspane__empty">' + folderSvg(44) + '<p>Selecteer een bestand of map om eigenschappen, deelrechten en versies te bekijken.</p></div>' +
          '</aside>'
        );
      };

      containerEl.innerHTML =
        '<div class="wex-app" data-od-root="true" tabindex="-1">' +
          '<div class="wex-tabs" role="tablist" aria-label="Windows 11 Bestandsverkenner tabbladen">' +
            tabsHtml +
            '<span class="wex-winctl" aria-hidden="true"><span>—</span><span>▢</span><span>✕</span></span>' +
          '</div>' +
          '<div class="wex-addressbar">' +
            '<div class="wex-nav-arrows">' +
              '<button type="button" class="wex-icon-btn" data-odact="nav-back" aria-label="Terug" title="Terug"' + (ui.history.length > 1 ? '' : ' disabled') + '>' + wexIcon('back', 15) + '</button>' +
              '<button type="button" class="wex-icon-btn" data-odact="nav-forward" aria-label="Vooruit" title="Vooruit"' + (ui.forward.length > 0 ? '' : ' disabled') + '>' + wexIcon('forward', 15) + '</button>' +
              '<button type="button" class="wex-icon-btn" data-odact="nav-up" aria-label="Map omhoog" title="Een niveau omhoog (Alt+↑)"' + (canGoUp ? '' : ' disabled') + '>' + wexIcon('up', 15) + '</button>' +
              '<button type="button" class="wex-icon-btn" data-odact="refresh" aria-label="Vernieuwen" title="Map vernieuwen">' + wexIcon('refresh', 15) + '</button>' +
            '</div>' +
            '<div class="wex-breadcrumbs" aria-label="Mappad">' + breadcrumbsHtml + '</div>' +
            '<input type="search" class="wex-search" data-odinput="search" value="' + escapeHtml(state.searchQuery) + '" placeholder="Zoeken in map…" aria-label="Zoeken in huidige map">' +
          '</div>' +
          '<div class="wex-commandbar" role="toolbar" aria-label="Bestandsverkenner opdrachtbalk">' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-oddrop="new" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'new') + '">' + wexIcon('plus', 15) + '<span>Nieuw</span><span class="wex-caret" aria-hidden="true">▾</span></button>' +
              (ui.openMenu === 'new' ? '<div class="wex-menu" role="menu" aria-label="Nieuw menu">' + newMenuHtml + '</div>' : '') +
            '</div>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            (selFolder
              ? '<button type="button" class="wex-icon-btn wex-icon-btn--primary" data-odact="open-selected-folder" title="Geselecteerde map openen (Enter)">' + wexIcon('open', 15) + '<span>Openen</span></button>'
              : '<button type="button" class="wex-icon-btn" data-odact="preview-file" title="Bestandsvoorvertoning openen (Dubbelklik of Enter)"' + (selFile ? '' : ' disabled') + '>' + wexIcon('open', 15) + '<span>Voorbeeld / Openen</span></button>') +
            '<button type="button" class="wex-icon-btn" data-odact="cut-file" title="Knippen (Ctrl+X)"' + (selFile ? '' : ' disabled') + '>' + wexIcon('cut', 15) + '<span>Knippen</span></button>' +
            '<button type="button" class="wex-icon-btn" data-odact="paste-file" title="Plakken in huidige map (Ctrl+V)"' + (state.clipboardFileId ? '' : ' disabled') + '>' + wexIcon('paste', 15) + '<span>Plakken</span></button>' +
            '<button type="button" class="wex-icon-btn" data-odact="start-rename" title="Naam wijzigen (F2)"' + (canRename ? '' : ' disabled') + '>' + wexIcon('rename', 15) + '<span aria-hidden="true">Naam wijzigen</span><span class="wex-vh">✏ Naam wijzigen</span></button>' +
            '<button type="button" class="wex-icon-btn" data-odact="open-dialog-share" title="OneDrive deelrechten instellen"' + (selFile ? '' : ' disabled') + '>' + wexIcon('share', 15) + '<span>Delen</span></button>' +
            '<button type="button" class="wex-icon-btn" data-odact="open-dialog-move" title="Bestand verplaatsen naar een andere map"' + (selFile ? '' : ' disabled') + '>' + wexIcon('move', 15) + '<span>Verplaatsen</span></button>' +
            (showDirectMetaBtns
              ? '<button type="button" class="wex-icon-btn" data-odact="open-dialog-versions" title="Versiegeschiedenis bekijken of herstellen"' + (selFile ? '' : ' disabled') + '>' + wexIcon('history', 15) + '<span aria-hidden="true">Versies</span><span class="wex-vh">🕒 Versies</span></button>' +
                '<button type="button" class="wex-icon-btn" data-odact="open-dialog-meta" title="Eigenschappen en SharePoint-metadata bewerken"' + (selFile ? '' : ' disabled') + '>' + wexIcon('tag', 15) + '<span aria-hidden="true">Metadata</span><span class="wex-vh">🏷 Metadata</span></button>'
              : '') +
            '<button type="button" class="wex-icon-btn wex-icon-btn--danger" data-odact="delete-file" title="Naar Prullenbak (Del)"' + (selFile ? '' : ' disabled') + '>' + wexIcon('trash', 15) + '<span>Verwijderen</span></button>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            '<button type="button" class="wex-icon-btn" data-odact="undo" title="Ongedaan maken (Ctrl+Z)" aria-label="Ongedaan maken"' + (undoHistory.canUndo() ? '' : ' disabled') + '>' + wexIcon('undo', 15) + '</button>' +
            '<button type="button" class="wex-icon-btn" data-odact="redo" title="Opnieuw uitvoeren (Ctrl+Y)" aria-label="Opnieuw uitvoeren"' + (undoHistory.canRedo() ? '' : ' disabled') + '>' + wexIcon('redo', 15) + '</button>' +
            '<span class="wex-cmd-sep" aria-hidden="true"></span>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="sort" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'sort') + '">' + wexIcon('sort', 15) + '<span>Sorteren</span><span class="wex-caret" aria-hidden="true">▾</span></button>' +
              (ui.openMenu === 'sort' ? '<div class="wex-menu" role="menu" aria-label="Sorteren menu">' + sortMenuHtml + '</div>' : '') +
            '</div>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="view" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'view') + '">' + wexIcon('view', 15) + '<span>Weergeven</span><span class="wex-caret" aria-hidden="true">▾</span></button>' +
              (ui.openMenu === 'view' ? '<div class="wex-menu" role="menu" aria-label="Weergeven menu">' + viewMenuHtml + '</div>' : '') +
            '</div>' +
            '<div class="wex-dropdown-wrap">' +
              '<button type="button" class="wex-icon-btn" data-oddrop="more" aria-label="Meer bestandsacties" aria-haspopup="menu" aria-expanded="' + (ui.openMenu === 'more') + '">' + wexIcon('more', 15) + '<span>Meer</span><span class="wex-caret" aria-hidden="true">▾</span></button>' +
              (ui.openMenu === 'more' ? '<div class="wex-menu" role="menu" aria-label="Meer acties menu">' + moreMenuHtml + '</div>' : '') +
            '</div>' +
            '<span class="wex-cmd-spacer" aria-hidden="true"></span>' +
            '<button type="button" class="wex-icon-btn wex-details-toggle" data-odact="toggle-details-pane" aria-pressed="' + Boolean(ui.showDetailsPane) + '" title="Detailvenster weergeven of verbergen (Alt+Shift+P)">' + wexIcon('details', 15) + '<span>Details</span></button>' +
          '</div>' +
          '<div class="wex-body-split' + (!ui.showNavPane ? ' wex-body-split--no-sidebar' : '') + (ui.showDetailsPane ? ' wex-body-split--with-details' : '') + '">' +
            (ui.showNavPane ? '<aside class="wex-sidebar" aria-label="Windows Verkenner navigatiedeelvenster">' + sidebarHtml + '</aside>' : '') +
            '<div class="wex-canvas-wrap" data-wex-canvas="true">' +
              mainCanvasHtml +
              renderContextMenu() +
            '</div>' +
            renderDetailsPane() +
          '</div>' +
          '<div class="wex-statusbar">' +
            '<span>' + itemCount + (itemCount === 1 ? ' item' : ' items') +
              selectionStatusText +
              (state.clipboardFileId ? ' · 1 bestand geknipt' : '') +
              ' · <span class="wex-status-tip">' + escapeHtml(statusHelpText) + '</span>' +
            '</span>' +
            '<div class="wex-statusbar__right">' +
              '<span class="wex-sync-pill wex-sync-pill--bar' + (hasUnresolvedSync ? ' is-conflict' : ' is-ok') + '" data-od-sync-status="true" role="status">' +
                (hasUnresolvedSync ? '⚠ Synchronisatieconflict ( actie vereist )' : '☁ OneDrive: Up-to-date') +
              '</span>' +
              '<span class="wex-tenant-badge">' + wexNavIcon('cloud', 16) + '<span>OneDrive – ROC van Amsterdam</span></span>' +
              '<button type="button" class="wex-view-toggle' + (state.viewMode === 'details' ? ' is-active' : '') + '" data-odact="set-view" data-val="details" aria-pressed="' + (state.viewMode === 'details') + '" title="Detailsweergave" aria-label="Detailsweergave">' + wexIcon('details', 15) + '</button>' +
              '<button type="button" class="wex-view-toggle' + (state.viewMode === 'tiles' ? ' is-active' : '') + '" data-odact="set-view" data-val="tiles" aria-pressed="' + (state.viewMode === 'tiles') + '" title="Grote pictogrammen" aria-label="Pictogramweergave">' + wexIcon('tiles', 15) + '</button>' +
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
          state.selectedFolderId = null;
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeDialog = null;
          ui.creatingFolder = false;
          ui.renamingType = null;
          ui.renamingId = null;
          if (area === 'sharepoint' || area === 'onedrive') {
            const destFolder = area === 'sharepoint'
              ? state.folders.find(function (f) { return f.area === 'sharepoint'; })
              : (state.folders.find(function (f) { return f.id === 'root'; }) || state.folders.find(function (f) { return f.area === 'onedrive'; }));
            if (destFolder) state.currentFolderId = destFolder.id;
            const qNeedle = state.searchQuery.trim().toLowerCase();
            const vNeedle = area === 'sharepoint' && state.activeViewFilter ? state.activeViewFilter.toLowerCase() : '';
            const firstVisible = state.files.find(function (f) {
              if (f.deleted || f.folderId !== state.currentFolderId) return false;
              if (qNeedle && f.name.toLowerCase().indexOf(qNeedle) === -1) return false;
              if (vNeedle) {
                const metaText = (f.name + ' ' + Object.values(f.metadata || {}).join(' ')).toLowerCase();
                if (metaText.indexOf(vNeedle) === -1) return false;
              }
              return true;
            });
            state.selectedFileId = firstVisible ? firstVisible.id : null;
          } else {
            state.selectedFileId = null;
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

      // File selection (+ double-click opens Microsoft 365 Bestandsvoorvertoning)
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
          ui.activeDialog = 'preview';
          render();
        });
      }
      const fileRowsAndTiles = containerEl.querySelectorAll('[data-ctx-type="file"]');
      for (let fr = 0; fr < fileRowsAndTiles.length; fr += 1) {
        fileRowsAndTiles[fr].addEventListener('dblclick', function (ev) {
          if (ui.renamingId) return;
          ev.stopPropagation();
          const fid = this.getAttribute('data-ctx-id');
          if (!fid) return;
          state.selectedFileId = fid;
          state.selectedFolderId = null;
          ui.contextMenu = null;
          ui.openMenu = null;
          ui.activeDialog = 'preview';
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
          const recWrap = containerEl.querySelector('[data-od-recipient-wrap="true"]');
          const scopeVal = scEl ? scEl.value : 'private';
          if (recWrap) {
            recWrap.hidden = scopeVal !== 'specific';
          }
          const curSel = state.files.find(function (f) { return f.id === state.selectedFileId && !f.deleted; });
          shareSummaryEl.textContent = describeShare(
            scopeVal,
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
          } else if (ev.altKey && ev.shiftKey && ev.key.toLowerCase() === 'p') {
            ev.preventDefault();
            ui.showDetailsPane = !ui.showDetailsPane;
            render();
            focusExplorerRoot();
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
          } else if (ev.key === 'Enter' && state.selectedFolderId && (ev.target === rootApp || (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-odselect-folder')))) {
            ev.preventDefault();
            navigateToFolder(state.selectedFolderId);
          } else if (ev.key === 'Enter' && state.selectedFileId && !state.selectedFolderId && (ev.target === rootApp || (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-odselect')))) {
            ev.preventDefault();
            ui.activeDialog = 'preview';
            render();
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
          if (fidAttr && (act.indexOf('open-dialog-') === 0 || act === 'delete-file' || act === 'preview-file')) {
            state.selectedFileId = fidAttr;
            state.selectedFolderId = null;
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
          } else if (act === 'toggle-details-pane') {
            ui.showDetailsPane = !ui.showDetailsPane;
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
              const leftId = ui.history.pop();
              const prevId = ui.history[ui.history.length - 1];
              if (prevId) {
                if (leftId) ui.forward.push(leftId);
                navigateToFolder(prevId, true);
              }
            }
          } else if (act === 'nav-forward') {
            const nextId = ui.forward.pop();
            if (nextId) navigateToFolder(nextId, true);
          } else if (act === 'refresh') {
            const curFl = getFolderById(state.currentFolderId);
            sync('"' + (curFl ? curFl.name : 'Deze map') + '" is vernieuwd — alle bestanden zijn gesynchroniseerd met OneDrive.', 'info');
          } else if (act === 'copy-link' && selFile) {
            if (!selFile.share || selFile.share.scope === 'private') {
              sync('Er is nog geen koppeling: kies eerst wie toegang krijgt en klik op "Deelrechten opslaan".', 'info');
            } else {
              sync('Koppeling naar "' + selFile.name + '" gekopieerd. ' + describeShare(selFile.share.scope, selFile.share.role, selFile.share.expiry, selFile.containsPii) + '.', 'success');
            }
          } else if (act === 'toggle-view') {
            state.viewMode = state.viewMode === 'tiles' ? 'details' : 'tiles';
            ui.contextMenu = null;
            render();
          } else if (act === 'preview-file' && selFile) {
            ui.activeDialog = 'preview';
            ui.contextMenu = null;
            render();
          } else if (act === 'copy-filename' && selFile) {
            const wpClip = (typeof window !== 'undefined' && window.O365 && window.O365.WorkplaceClipboard) ||
              (global.O365 && global.O365.WorkplaceClipboard);
            if (wpClip && typeof wpClip.copy === 'function') {
              wpClip.copy(selFile.name, 'OneDrive');
            }
            sync('Bestandsnaam "' + selFile.name + '" gekopieerd naar het Windows-klembord.', 'info');
          } else if (act === 'open-in-app' && selFile) {
            const appInfo = getFileAppInfo(selFile);
            if (containerEl && typeof containerEl.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
              containerEl.dispatchEvent(new CustomEvent('o365:open-app', {
                bubbles: true,
                detail: { engine: appInfo.targetEngine, fileName: selFile.name },
              }));
            }
            sync('"' + selFile.name + '" geopend in Microsoft ' + appInfo.openAppLabel + '.', 'info');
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
            const recEl = containerEl.querySelector('[data-odinput="share-recipient"]');
            const scope = scEl ? scEl.value : 'private';
            const role = rlEl ? rlEl.value : 'view';
            const expiry = exEl ? exEl.value : '';
            const recipient = scope === 'specific' && recEl ? recEl.value.trim() : '';
            if (selFile.containsPii && scope === 'anyone') {
              recordErr('AVG-datalek geblokkeerd! Dit bestand bevat persoonsgegevens en mag NOOIT gedeeld worden met "Iedereen met de link". Kies "Specifieke personen" of "Alleen organisatie".');
              return;
            }
            const shareRules = cfg.checks && typeof cfg.checks === 'object' ? Object.values(cfg.checks) : [];
            const matchingRules = shareRules.filter(function (r) {
              return r && r.type === 'fileShared' && (!r.fileId || r.fileId === selFile.id);
            });
            const forbidAnyoneRule = matchingRules.some(function (r) { return Boolean(r.forbidAnyone); });
            selFile.share = { scope, role, expiry, recipient };
            ui.activeDialog = null;
            pushHistory();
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
            const missingTips = [];
            matchingRules.forEach(function (r) {
              if (r.requireExpiry && !expiry.trim()) {
                missingTips.push('stel ook een vervaldatum in zodat tijdelijke toegang automatisch verloopt');
              }
              if (r.role === 'view' && role !== 'view') {
                missingTips.push('beperk de machtiging naar "Alleen weergeven (Lezen)" zodat niemand het bestand ongewenst aanpast');
              } else if (r.role === 'edit' && role !== 'edit') {
                missingTips.push('zet de machtiging op "Kan bewerken" zodat je teamgenoten kunnen meewerken');
              }
              if (r.scope && r.scope !== scope) {
                const scopeLabel = r.scope === 'org'
                  ? 'Alleen personen binnen organisatie'
                  : r.scope === 'specific'
                    ? 'Specifieke personen'
                    : r.scope === 'private'
                      ? 'Privé (niet gedeeld)'
                      : 'Iedereen met de link';
                missingTips.push('kies bij "Wie heeft toegang?" voor "' + scopeLabel + '"');
              }
            });
            if (missingTips.length > 0) {
              sync(
                'Deelrechten voor "' + selFile.name + '" opgeslagen, maar nog niet volledig: ' + missingTips.join('; ') + '.',
                'info'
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
            pushHistory();
            sync('Vorige versie (1.0) van "' + selFile.name + '" hersteld.', 'success');
          } else if (act === 'restore-version' && selFile) {
            const targetVer = this.getAttribute('data-ver');
            if (targetVer) {
              selFile.version = targetVer;
              ui.activeDialog = null;
              pushHistory();
              sync('Versie ' + targetVer + ' van "' + selFile.name + '" hersteld.', 'success');
            }
          } else if (act === 'save-meta' && selFile) {
            const stEl = containerEl.querySelector('[data-odinput="meta-status"]');
            const afdEl = containerEl.querySelector('[data-odinput="meta-afdeling"]');
            if (stEl) {
              selFile.metadata.status = stEl.value;
              if (Object.prototype.hasOwnProperty.call(selFile.metadata, 'Status')) {
                selFile.metadata.Status = stEl.value;
              }
            }
            if (afdEl && afdEl.value.trim()) {
              selFile.metadata.afdeling = afdEl.value.trim();
              if (Object.prototype.hasOwnProperty.call(selFile.metadata, 'Afdeling')) {
                selFile.metadata.Afdeling = afdEl.value.trim();
              }
            }
            const customEls = containerEl.querySelectorAll('[data-odinput="meta-custom"]');
            for (let ci = 0; ci < customEls.length; ci += 1) {
              const colName = customEls[ci].getAttribute('data-col');
              if (colName) {
                const cVal = customEls[ci].value.trim();
                selFile.metadata[colName] = cVal;
                const low = colName.toLowerCase();
                if (low !== colName) selFile.metadata[low] = cVal;
              }
            }
            ui.activeDialog = null;
            pushHistory();
            sync('SharePoint-metadata bijgewerkt (Status: "' + selFile.metadata.status + '", Afdeling: "' + selFile.metadata.afdeling + '").', 'success');
          } else if (act === 'add-col') {
            const inp = containerEl.querySelector('[data-odinput="new-col"]');
            const nm = inp ? inp.value.trim() : '';
            if (!nm) {
              recordErr('Vul eerst een naam in voor de nieuwe metadatakolom.');
              return;
            }
            const duplicate = (state.metadataColumns || []).some(function (col) {
              return String(col).toLowerCase() === nm.toLowerCase();
            });
            if (duplicate) {
              if (api && typeof api.showFeedback === 'function') {
                api.showFeedback('De metadatakolom "' + nm + '" bestaat al in deze SharePoint-bibliotheek. Kies een unieke kolomnaam.', 'info');
              }
              if (inp && typeof inp.focus === 'function') inp.focus();
              return;
            }
            state.metadataColumns.push(nm);
            pushHistory();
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
              pushHistory();
              sync('Externe gasttoegang voor ' + g.name + ' ingetrokken.', 'success');
            }
          } else if (act === 'save-policy') {
            state.policySaved = true;
            pushHistory();
            sync('Databeheerprocedure vastgelegd voor de organisatie.', 'success');
          } else if (act === 'resolve-sync') {
            state.syncConflictResolved = true;
            pushHistory();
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
    normalizeVersionEntry,
    getFileSizeKb,
    getFileAppInfo,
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
