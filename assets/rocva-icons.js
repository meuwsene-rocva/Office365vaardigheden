(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const FONT_STACK = "'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const APP_COLORS = Object.freeze({
    basis: '#ED1A3B',
    word: '#185ABD',
    excel: '#107C41',
    powerpoint: '#C43E1C',
    outlook: '#0078D4',
    'onedrive-sharepoint': '#038387',
    teams: '#5B5FC7',
    'onenote-forms-planner': '#7719AA',
    'veilig-ai': '#6B21A8',
  });

  const APP_ALIAS_MAP = Object.freeze({
    basis: 'basis',
    basiscursus: 'basis',
    word: 'word',
    excel: 'excel',
    powerpoint: 'powerpoint',
    outlook: 'outlook',
    'onedrive-sharepoint': 'onedrive-sharepoint',
    onedrive: 'onedrive-sharepoint',
    sharepoint: 'onedrive-sharepoint',
    teams: 'teams',
    'onenote-forms-planner': 'onenote-forms-planner',
    productivity: 'onenote-forms-planner',
    onenote: 'onenote-forms-planner',
    forms: 'onenote-forms-planner',
    planner: 'onenote-forms-planner',
    'veilig-ai': 'veilig-ai',
    'security-ai': 'veilig-ai',
    security: 'veilig-ai',
    copilot: 'veilig-ai',
  });

  const UI_ICON_PATHS = Object.freeze({
    check: '<path d="M5 13l4 4L19 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21.5V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 1.5V5.5z"/>',
    award: '<circle cx="12" cy="8.5" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5L17 21l-1.5-7.5"/>',
    printer: '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    fullscreen: '<path d="M8 3H4a1 1 0 0 0-1 1v4"/><path d="M16 3h4a1 1 0 0 1 1 1v4"/><path d="M8 21H4a1 1 0 0 1-1-1v-4"/><path d="M16 21h4a1 1 0 0 0 1-1v-4"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    'sound-on': '<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    'sound-off': '<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/>',
    warning: '<path d="M10.3 3.6L2.2 17.7A2 2 0 0 0 3.9 20.5h16.2a2 2 0 0 0 1.7-2.8L13.7 3.6a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/>',
    embed: '<path d="M8 7l-5 5 5 5"/><path d="M16 7l5 5-5 5"/><path d="M14 4l-4 16"/>',
    teacher: '<path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11.2V16c0 1.8 2.7 3 6 3s6-1.2 6-3v-4.8"/><path d="M22 9v6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.3 1.4 1.5 2.4h4.6c.2-1 .8-1.8 1.5-2.4A6 6 0 0 0 12 3z"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    shield: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z"/>',
  });

  const UI_ICON_NAMES = Object.freeze(Object.keys(UI_ICON_PATHS));

  function sanitizeSize(value, fallback) {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      typeof value === 'boolean' ||
      typeof value === 'symbol'
    ) {
      return fallback;
    }
    let num;
    try {
      num = Number(value);
    } catch (_err) {
      return fallback;
    }
    if (!Number.isFinite(num) || num <= 0) {
      return fallback;
    }
    return Math.max(12, Math.min(256, Math.round(num)));
  }

  function resolveAppKey(slugOrEngine) {
    if (typeof slugOrEngine !== 'string') {
      return 'basis';
    }
    const normalized = slugOrEngine.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(APP_ALIAS_MAP, normalized)) {
      return APP_ALIAS_MAP[normalized];
    }
    return 'basis';
  }

  function getAppColor(slugOrEngine) {
    const canonical = resolveAppKey(slugOrEngine);
    return APP_COLORS[canonical];
  }

  function rocvaMark(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const safeSize = sanitizeSize(opts.size, 24);
    const variant = opts.variant === 'dark' ? 'dark' : 'light';
    const borderStroke = variant === 'dark' ? ' stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="1"' : '';

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 32 32" width="' + safeSize + '" height="' + safeSize + '" role="img" aria-label="ROC van Amsterdam" class="rocva-mark rocva-mark--' + variant + '">' +
      '<title>ROC van Amsterdam | Flevoland · MBO College Westpoort</title>' +
      '<rect x="1.5" y="1.5" width="29" height="29" rx="6" fill="#ED1A3B"' + borderStroke + '/>' +
      '<path d="M22.5 1.5h2a6 6 0 0 1 6 6v2l-8-8z" fill="#B20D27"/>' +
      '<text x="16" y="20.4" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="11.5" font-weight="800" letter-spacing="-0.4">roc</text>' +
      '<rect x="6" y="24.2" width="20" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.9"/>' +
      '</svg>'
    );
  }

  function rocvaLogo(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const variant = opts.variant === 'dark' ? 'dark' : 'light';
    const compact = Boolean(opts.compact);

    const titleFill = variant === 'dark' ? '#FFFFFF' : '#1B1918';
    const regionFill = variant === 'dark' ? '#FF8093' : '#ED1A3B';
    const subFill = variant === 'dark' ? '#D1D8E0' : '#424242';
    const emblemStroke = variant === 'dark' ? ' stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1"' : '';

    if (compact) {
      return (
        '<svg xmlns="' + SVG_NS + '" viewBox="0 0 286 36" width="286" height="36" role="img" aria-label="ROC van Amsterdam - Flevoland - MBO College Westpoort" class="rocva-logo rocva-logo--' + variant + ' rocva-logo--compact">' +
        '<title>ROC van Amsterdam | Flevoland · MBO College Westpoort</title>' +
        '<rect x="2" y="2" width="32" height="32" rx="6.5" fill="#ED1A3B"' + emblemStroke + '/>' +
        '<path d="M24 2h3.5a6.5 6.5 0 0 1 6.5 6.5V12L24 2z" fill="#B20D27"/>' +
        '<text x="18" y="21.2" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="12" font-weight="800" letter-spacing="-0.4">roc</text>' +
        '<rect x="7" y="25.5" width="22" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.92"/>' +
        '<rect x="40" y="5.5" width="2.2" height="25" rx="1.1" fill="#ED1A3B"/>' +
        '<text x="48" y="16" fill="' + titleFill + '" font-family="' + FONT_STACK + '" font-size="12.5" font-weight="800">ROC van Amsterdam <tspan fill="' + regionFill + '">| Flevoland</tspan></text>' +
        '<text x="48" y="30" fill="' + subFill + '" font-family="' + FONT_STACK + '" font-size="10.5" font-weight="600">MBO College Westpoort</text>' +
        '</svg>'
      );
    }

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 364 48" width="364" height="48" role="img" aria-label="ROC van Amsterdam - Flevoland - MBO College Westpoort" class="rocva-logo rocva-logo--' + variant + '">' +
      '<title>ROC van Amsterdam | Flevoland · MBO College Westpoort</title>' +
      '<rect x="2" y="4" width="40" height="40" rx="8" fill="#ED1A3B"' + emblemStroke + '/>' +
      '<path d="M30 4h4a8 8 0 0 1 8 8v4L30 4z" fill="#B20D27"/>' +
      '<text x="22" y="27.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="15" font-weight="800" letter-spacing="-0.5">roc</text>' +
      '<rect x="8.5" y="33.5" width="27" height="2.6" rx="1.3" fill="#FFFFFF" fill-opacity="0.92"/>' +
      '<rect x="50" y="8" width="2.6" height="32" rx="1.3" fill="#ED1A3B"/>' +
      '<text x="60" y="21.5" fill="' + titleFill + '" font-family="' + FONT_STACK + '" font-size="15.5" font-weight="800">ROC van Amsterdam <tspan fill="' + regionFill + '">| Flevoland</tspan></text>' +
      '<text x="60" y="38.5" fill="' + subFill + '" font-family="' + FONT_STACK + '" font-size="12" font-weight="600">MBO College Westpoort</text>' +
      '</svg>'
    );
  }

  function renderAppIconBody(canonical) {
    switch (canonical) {
      case 'word':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#185ABD"/>' +
          '<rect x="10" y="5" width="14" height="18" rx="2" fill="#41A5EE"/>' +
          '<rect x="10" y="10" width="14" height="4.5" fill="#2B7CD3"/>' +
          '<rect x="10" y="14.5" width="14" height="4.5" fill="#185ABD"/>' +
          '<rect x="15" y="8" width="6.5" height="1.6" rx="0.8" fill="#FFFFFF" fill-opacity="0.9"/>' +
          '<rect x="15" y="11.5" width="6.5" height="1.6" rx="0.8" fill="#FFFFFF" fill-opacity="0.9"/>' +
          '<rect x="15" y="15" width="6.5" height="1.6" rx="0.8" fill="#FFFFFF" fill-opacity="0.9"/>' +
          '<rect x="15" y="18.5" width="4.5" height="1.6" rx="0.8" fill="#FFFFFF" fill-opacity="0.9"/>' +
          '<rect x="3.5" y="7.5" width="12.5" height="13" rx="2.5" fill="#103F91"/>' +
          '<path d="M5.6 10.6h1.7l1 4.8 1.2-4.8h1.3l1.2 4.8 1-4.8h1.7l-1.9 7.2h-1.6l-1.1-4.4-1.1 4.4H7.4l-1.8-7.2z" fill="#FFFFFF"/>'
        );

      case 'excel':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#107C41"/>' +
          '<rect x="10" y="5" width="14" height="18" rx="2" fill="#33C481"/>' +
          '<rect x="10" y="10" width="14" height="4.5" fill="#21A366"/>' +
          '<rect x="10" y="14.5" width="14" height="4.5" fill="#107C41"/>' +
          '<rect x="17" y="5" width="7" height="5" rx="1" fill="#21A366"/>' +
          '<rect x="17" y="10" width="7" height="4.5" fill="#185C37" fill-opacity="0.55"/>' +
          '<rect x="17" y="14.5" width="7" height="8.5" rx="1" fill="#185C37" fill-opacity="0.72"/>' +
          '<rect x="3.5" y="7.5" width="12.5" height="13" rx="2.5" fill="#0B5A2F"/>' +
          '<path d="M6.4 10.5h2l1.4 2.4 1.4-2.4h2l-2.3 3.6 2.4 3.7h-2l-1.5-2.5-1.5 2.5h-2l2.4-3.7-2.3-3.6z" fill="#FFFFFF"/>'
        );

      case 'powerpoint':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#C43E1C"/>' +
          '<circle cx="16.5" cy="14" r="8" fill="#FF8F6B"/>' +
          '<path d="M16.5 6a8 8 0 0 1 8 8h-8V6z" fill="#F3704B"/>' +
          '<path d="M16.5 14h8a8 8 0 0 1-8 8v-8z" fill="#D35230"/>' +
          '<rect x="3.5" y="7.5" width="12.5" height="13" rx="2.5" fill="#9E2F12"/>' +
          '<path d="M7.1 10.5h3.1c1.8 0 3 1 3 2.6s-1.2 2.6-3 2.6H8.8v2.1H7.1v-7.3zm1.7 1.4v2.4h1.3c.9 0 1.4-.4 1.4-1.2s-.5-1.2-1.4-1.2H8.8z" fill="#FFFFFF"/>'
        );

      case 'outlook':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#0078D4"/>' +
          '<rect x="10" y="6.5" width="14" height="15" rx="2" fill="#FFFFFF"/>' +
          '<path d="M10 9l7 5 7-5v10.5a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V9z" fill="#28A8EA"/>' +
          '<path d="M10 9l7 4.8L24 9" fill="none" stroke="#0078D4" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<rect x="3.5" y="7.5" width="12.5" height="13" rx="2.5" fill="#005A9E"/>' +
          '<circle cx="9.75" cy="14" r="3.2" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>'
        );

      case 'onedrive-sharepoint':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#038387"/>' +
          '<path d="M11 10.5a5 5 0 0 1 9.4 1.7 3.6 3.6 0 0 1 2.8 3.5c0 2-1.6 3.6-3.6 3.6H11a3.8 3.8 0 0 1 0-7.6v-1.2z" fill="#7CE8EB" fill-opacity="0.85"/>' +
          '<path d="M8.5 19.8h10.8a3.2 3.2 0 0 0 .3-6.4 4.5 4.5 0 0 0-8.6-1 3.7 3.7 0 0 0-2.5 7.4z" fill="#FFFFFF"/>'
        );

      case 'teams':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#5B5FC7"/>' +
          '<circle cx="20.5" cy="10.2" r="2.2" fill="#A6A9F0"/>' +
          '<path d="M17.8 13.4h4.5a1.8 1.8 0 0 1 1.8 1.8v3.1a2.7 2.7 0 0 1-2.7 2.7h-1.8a2.5 2.5 0 0 1-1.8-.8v-6.8z" fill="#A6A9F0"/>' +
          '<circle cx="15.8" cy="9.2" r="2.7" fill="#FFFFFF"/>' +
          '<path d="M11.6 13h8.4a2 2 0 0 1 2 2v3.6a3.9 3.9 0 0 1-3.9 3.9h-2.6a3.9 3.9 0 0 1-3.9-3.9V13z" fill="#FFFFFF"/>' +
          '<rect x="3.5" y="7.5" width="12" height="13" rx="2.5" fill="#464EB8"/>' +
          '<path d="M6.4 10.6h6.2v1.6h-2.2v5.6H8.6v-5.6H6.4v-1.6z" fill="#FFFFFF"/>'
        );

      case 'onenote-forms-planner':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#7719AA"/>' +
          '<rect x="5" y="5.5" width="14.5" height="17" rx="2.2" fill="#FFFFFF"/>' +
          '<rect x="19.5" y="6.8" width="3.5" height="4.2" rx="1" fill="#C98AEF"/>' +
          '<rect x="19.5" y="12" width="3.5" height="4.2" rx="1" fill="#A652D9"/>' +
          '<rect x="19.5" y="17.2" width="3.5" height="4.2" rx="1" fill="#8C36C4"/>' +
          '<rect x="7.5" y="8.8" width="2.4" height="2.4" rx="0.6" fill="#7719AA"/>' +
          '<rect x="11.2" y="9.2" width="6.2" height="1.6" rx="0.8" fill="#7719AA"/>' +
          '<rect x="7.5" y="13" width="2.4" height="2.4" rx="0.6" fill="#9333EA"/>' +
          '<rect x="11.2" y="13.4" width="6.2" height="1.6" rx="0.8" fill="#9333EA"/>' +
          '<rect x="7.5" y="17.2" width="2.4" height="2.4" rx="0.6" fill="#A855F7"/>' +
          '<rect x="11.2" y="17.6" width="4.8" height="1.6" rx="0.8" fill="#A855F7"/>'
        );

      case 'veilig-ai':
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#6B21A8"/>' +
          '<path d="M14 4.5l7.5 2.8v5.5c0 4.8-3.1 8.6-7.5 10.4-4.4-1.8-7.5-5.6-7.5-10.4V7.3L14 4.5z" fill="#FFFFFF"/>' +
          '<path d="M14 8.2l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2L14 8.2z" fill="#6B21A8"/>' +
          '<circle cx="18.2" cy="9.8" r="1.1" fill="#A855F7"/>'
        );

      case 'basis':
      default:
        return (
          '<rect x="1" y="1" width="26" height="26" rx="6" fill="#ED1A3B"/>' +
          '<path d="M19 1h2a6 6 0 0 1 6 6v2L19 1z" fill="#B20D27"/>' +
          '<rect x="6.5" y="6.5" width="6.5" height="6.5" rx="1.4" fill="#FFFFFF"/>' +
          '<rect x="15" y="6.5" width="6.5" height="6.5" rx="1.4" fill="#FFFFFF" fill-opacity="0.82"/>' +
          '<rect x="6.5" y="15" width="6.5" height="6.5" rx="1.4" fill="#FFFFFF" fill-opacity="0.9"/>' +
          '<rect x="15" y="15" width="6.5" height="6.5" rx="1.4" fill="#FFFFFF"/>'
        );
    }
  }

  function rocvaHeroGraphic(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const variant = opts.variant === 'docent' || opts.variant === 'embed' ? opts.variant : 'portal';

    if (variant === 'docent') {
      return (
        '<svg xmlns="' + SVG_NS + '" viewBox="0 0 360 184" width="360" height="184" aria-hidden="true" focusable="false" class="rocva-hero-graphic rocva-hero-graphic--docent">' +
        '<path d="M210 8 L352 8 L352 176 L154 176 Z" fill="#ED1A3B" fill-opacity="0.2"/>' +
        '<path d="M268 8 L352 8 L352 94 Z" fill="#ED1A3B" fill-opacity="0.4"/>' +
        '<rect x="20" y="16" width="320" height="152" rx="14" fill="#231E1F" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.2"/>' +
        '<rect x="20" y="16" width="320" height="6" rx="3" fill="#ED1A3B"/>' +
        '<rect x="36" y="34" width="34" height="34" rx="7" fill="#ED1A3B"/>' +
        '<path d="M60 34h3a7 7 0 0 1 7 7v3L60 34z" fill="#B20D27"/>' +
        '<text x="53" y="55" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13" font-weight="800" letter-spacing="-0.4">roc</text>' +
        '<rect x="43" y="60" width="20" height="2" rx="1" fill="#FFFFFF" fill-opacity="0.9"/>' +
        '<text x="82" y="48" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="12.5" font-weight="800">90-Minuten Lesmodel</text>' +
        '<text x="82" y="64" fill="#D1D5DB" font-family="' + FONT_STACK + '" font-size="10.5" font-weight="600">125 lessen · MBO Niveaus 1–4 · DigComp 3.0</text>' +
        '<rect x="36" y="82" width="288" height="12" rx="6" fill="#322C2D"/>' +
        '<rect x="36" y="82" width="34" height="12" rx="6" fill="#64748B"/>' +
        '<rect x="73" y="82" width="48" height="12" rx="3" fill="#0369A1"/>' +
        '<rect x="124" y="82" width="146" height="12" rx="3" fill="#ED1A3B"/>' +
        '<rect x="273" y="82" width="30" height="12" rx="3" fill="#0D8A52"/>' +
        '<rect x="306" y="82" width="18" height="12" rx="6" fill="#7719AA"/>' +
        '<rect x="36" y="108" width="90" height="44" rx="8" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.12"/>' +
        '<text x="44" y="127" fill="#FF8093" font-family="' + FONT_STACK + '" font-size="13.5" font-weight="800">50 min</text>' +
        '<text x="44" y="142" fill="#E5E7EB" font-family="' + FONT_STACK + '" font-size="8.6" font-weight="600">Praktijksimulator</text>' +
        '<rect x="135" y="108" width="90" height="44" rx="8" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.12"/>' +
        '<text x="143" y="127" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13.5" font-weight="800">17</text>' +
        '<text x="143" y="142" fill="#E5E7EB" font-family="' + FONT_STACK + '" font-size="8.6" font-weight="600">MBO Raad 3.1</text>' +
        '<rect x="234" y="108" width="90" height="44" rx="8" fill="#ED1A3B" fill-opacity="0.18" stroke="#ED1A3B" stroke-opacity="0.55"/>' +
        '<text x="242" y="127" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13.5" font-weight="800">≥ 80%</text>' +
        '<text x="242" y="142" fill="#FECDD3" font-family="' + FONT_STACK + '" font-size="8.6" font-weight="600">A4 Certificaat</text>' +
        '</svg>'
      );
    }

    if (variant === 'embed') {
      return (
        '<svg xmlns="' + SVG_NS + '" viewBox="0 0 360 184" width="360" height="184" aria-hidden="true" focusable="false" class="rocva-hero-graphic rocva-hero-graphic--embed">' +
        '<path d="M196 8 L352 8 L352 176 L138 176 Z" fill="#ED1A3B" fill-opacity="0.2"/>' +
        '<path d="M268 8 L352 8 L352 92 Z" fill="#ED1A3B" fill-opacity="0.38"/>' +
        '<rect x="20" y="16" width="320" height="152" rx="14" fill="#231E1F" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.2"/>' +
        '<rect x="20" y="16" width="320" height="30" rx="14" fill="#181415"/>' +
        '<rect x="20" y="34" width="320" height="12" fill="#181415"/>' +
        '<circle cx="38" cy="31" r="4" fill="#ED1A3B"/>' +
        '<circle cx="52" cy="31" r="4" fill="#F59E0B"/>' +
        '<circle cx="66" cy="31" r="4" fill="#10B981"/>' +
        '<rect x="84" y="24" width="166" height="14" rx="7" fill="#FFFFFF" fill-opacity="0.1"/>' +
        '<text x="94" y="34" fill="#E5E7EB" font-family="' + FONT_STACK + '" font-size="8.5" font-weight="700">Canvas LMS · ?embed=true</text>' +
        '<rect x="262" y="23" width="64" height="16" rx="8" fill="#ED1A3B"/>' +
        '<text x="294" y="34" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="8.5" font-weight="800">1-KLIK</text>' +
        '<rect x="34" y="58" width="292" height="96" rx="9" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.14"/>' +
        '<rect x="34" y="58" width="292" height="4" rx="2" fill="#ED1A3B"/>' +
        '<rect x="46" y="72" width="26" height="26" rx="6" fill="#ED1A3B"/>' +
        '<text x="59" y="88.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="10" font-weight="800">roc</text>' +
        '<text x="82" y="84" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="11.5" font-weight="800">Vergrendelde Praktijkles</text>' +
        '<text x="82" y="98" fill="#D1D5DB" font-family="' + FONT_STACK + '" font-size="9.5" font-weight="600">Geen zijnavigatie · Direct opslaan als PDF</text>' +
        '<rect x="46" y="112" width="84" height="28" rx="6" fill="#185ABD"/>' +
        '<text x="88" y="129.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="9.5" font-weight="700">Word · Excel</text>' +
        '<rect x="138" y="112" width="84" height="28" rx="6" fill="#5B5FC7"/>' +
        '<text x="180" y="129.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="9.5" font-weight="700">Teams · Mail</text>' +
        '<rect x="230" y="112" width="84" height="28" rx="6" fill="#038387"/>' +
        '<text x="272" y="129.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="9.5" font-weight="700">Cloud · AI</text>' +
        '</svg>'
      );
    }

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 360 192" width="360" height="192" aria-hidden="true" focusable="false" class="rocva-hero-graphic rocva-hero-graphic--portal">' +
      '<path d="M188 6 L354 6 L354 186 L122 186 Z" fill="#ED1A3B" fill-opacity="0.22"/>' +
      '<path d="M276 6 L354 6 L354 88 Z" fill="#ED1A3B" fill-opacity="0.45"/>' +
      '<rect x="18" y="16" width="324" height="160" rx="14" fill="#231E1F" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.2"/>' +
      '<rect x="18" y="16" width="324" height="6" rx="3" fill="#ED1A3B"/>' +
      '<rect x="34" y="34" width="36" height="36" rx="7.5" fill="#ED1A3B"/>' +
      '<path d="M60 34h2.5a7.5 7.5 0 0 1 7.5 7.5V44L60 34z" fill="#B20D27"/>' +
      '<text x="52" y="56.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13.5" font-weight="800" letter-spacing="-0.4">roc</text>' +
      '<rect x="41" y="61.5" width="22" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.92"/>' +
      '<text x="82" y="49" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13" font-weight="800">ROC van Amsterdam <tspan fill="#FF8093">| Flevoland</tspan></text>' +
      '<text x="82" y="65" fill="#D1D5DB" font-family="' + FONT_STACK + '" font-size="10.5" font-weight="600">MBO College Westpoort · 8 M365 Simulatoren</text>' +
      '<g transform="translate(34, 84)">' +
        '<rect x="0" y="0" width="34" height="34" rx="7" fill="#185ABD"/><text x="17" y="22" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="14" font-weight="800">W</text>' +
        '<rect x="42" y="0" width="34" height="34" rx="7" fill="#107C41"/><text x="59" y="22" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="14" font-weight="800">X</text>' +
        '<rect x="84" y="0" width="34" height="34" rx="7" fill="#C43E1C"/><text x="101" y="22" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="14" font-weight="800">P</text>' +
        '<rect x="126" y="0" width="34" height="34" rx="7" fill="#0078D4"/><text x="143" y="22" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="14" font-weight="800">O</text>' +
        '<rect x="168" y="0" width="34" height="34" rx="7" fill="#038387"/><path d="M177 22h16a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-1 4 4 0 0 0-2.7 8z" fill="#FFFFFF"/>' +
        '<rect x="210" y="0" width="34" height="34" rx="7" fill="#5B5FC7"/><text x="227" y="22" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="14" font-weight="800">T</text>' +
        '<rect x="252" y="0" width="40" height="34" rx="7" fill="#7719AA"/><text x="272" y="21.5" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="11.5" font-weight="800">AI+</text>' +
      '</g>' +
      '<rect x="34" y="132" width="292" height="30" rx="8" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.12"/>' +
      '<rect x="44" y="141" width="12" height="12" rx="3" fill="#ED1A3B"/>' +
      '<text x="64" y="150.5" fill="#F3F4F6" font-family="' + FONT_STACK + '" font-size="10.5" font-weight="700">375 praktijkoefeningen · Live feedback · A4 PDF</text>' +
      '</svg>'
    );
  }

  function rocvaSeal(options) {
    const opts = options && typeof options === 'object' ? options : {};
    const safeSize = sanitizeSize(opts.size, 76);
    const label = typeof opts.label === 'string' && opts.label.trim() ? opts.label.trim().slice(0, 14) : 'BEHAALD';
    const safeLabel = label.replace(/[<>&"]/g, '');
    const labelFontSize = safeLabel.length > 9 ? '6.6' : '8.2';
    const labelTracking = safeLabel.length > 9 ? '0.25' : '0.5';

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 88 88" width="' + safeSize + '" height="' + safeSize + '" aria-hidden="true" focusable="false" class="rocva-seal">' +
      '<circle cx="44" cy="44" r="41" fill="#FEF1F3" stroke="#ED1A3B" stroke-width="3"/>' +
      '<circle cx="44" cy="44" r="35" fill="#FFFFFF" stroke="#1B1918" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<rect x="26" y="16" width="36" height="25" rx="6" fill="#ED1A3B"/>' +
      '<path d="M52 16h4a6 6 0 0 1 6 6v4L52 16z" fill="#B20D27"/>' +
      '<text x="44" y="33" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="13.5" font-weight="800" letter-spacing="-0.4">roc</text>' +
      '<rect x="12" y="45" width="64" height="16" rx="8" fill="#1B1918"/>' +
      '<text x="44" y="55.8" text-anchor="middle" fill="#FFFFFF" font-family="' + FONT_STACK + '" font-size="' + labelFontSize + '" font-weight="800" letter-spacing="' + labelTracking + '">' + safeLabel + '</text>' +
      '<text x="44" y="70.5" text-anchor="middle" fill="#B20D27" font-family="' + FONT_STACK + '" font-size="6.4" font-weight="800" letter-spacing="0.35">WESTPOORT</text>' +
      '</svg>'
    );
  }

  function appIcon(slugOrEngine, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const safeSize = sanitizeSize(opts.size, 28);
    const canonical = resolveAppKey(slugOrEngine);

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 28 28" width="' + safeSize + '" height="' + safeSize + '" aria-hidden="true" focusable="false" class="o365-app-icon o365-app-icon--' + canonical + '">' +
      renderAppIconBody(canonical) +
      '</svg>'
    );
  }

  function uiIcon(name, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const safeSize = sanitizeSize(opts.size, 20);
    const key = typeof name === 'string' ? name.trim().toLowerCase() : '';
    const isKnown = Object.prototype.hasOwnProperty.call(UI_ICON_PATHS, key);
    const safeClass = isKnown ? key : 'unknown';
    const body = isKnown ? UI_ICON_PATHS[key] : UI_ICON_PATHS.info;

    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 24 24" width="' + safeSize + '" height="' + safeSize + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" class="o365-ui-icon o365-ui-icon--' + safeClass + '">' +
      body +
      '</svg>'
    );
  }

  const Icons = Object.freeze({
    APP_COLORS,
    UI_ICON_NAMES,
    rocvaLogo,
    rocvaMark,
    rocvaHeroGraphic,
    rocvaSeal,
    appIcon,
    uiIcon,
    getAppColor,
  });

  global.O365 = global.O365 || {};
  global.O365.Icons = Icons;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Icons;
  }
})(typeof window !== 'undefined' ? window : globalThis);
