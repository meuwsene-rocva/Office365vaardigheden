(function (global) {
  'use strict';

  const ERROR_CODES = Object.freeze({
    NAME: '#NAAM?',
    VALUE: '#WAARDE!',
    REF: '#VERW!',
    DIV0: '#DEEL/0!',
    NA: '#N/B',
  });

  const ERROR_NORMALIZATION = Object.assign(Object.create(null), {
    '#NAAM?': '#NAAM?',
    '#NAME?': '#NAAM?',
    '#WAARDE!': '#WAARDE!',
    '#VALUE!': '#WAARDE!',
    '#VERW!': '#VERW!',
    '#REF!': '#VERW!',
    '#DEEL/0!': '#DEEL/0!',
    '#DIV/0!': '#DEEL/0!',
    '#N/B': '#N/B',
    '#N/A': '#N/B',
    '#GETAL!': '#WAARDE!',
    '#NUM!': '#WAARDE!',
  });

  // All 35 canonical Dutch <-> English function names plus helpful MBO/MOS aliases
  const NL_TO_CANONICAL = Object.assign(Object.create(null), {
    SOM: 'SUM',
    GEMIDDELDE: 'AVERAGE',
    ALS: 'IF',
    AANTAL: 'COUNT',
    AANTALARG: 'COUNTA',
    'AANTAL.LEEG': 'COUNTBLANK',
    'AANTAL.ALS': 'COUNTIF',
    'AANTAL.ALS.VOORWAARDEN': 'COUNTIFS',
    'SOM.ALS': 'SUMIF',
    'SOM.ALS.VOORWAARDEN': 'SUMIFS',
    'GEMIDDELDE.ALS': 'AVERAGEIF',
    'ALS.VOORWAARDEN': 'IFS',
    EN: 'AND',
    OF: 'OR',
    NIET: 'NOT',
    'VERT.ZOEKEN': 'VLOOKUP',
    'X.ZOEKEN': 'XLOOKUP',
    INDEX: 'INDEX',
    VERGELIJKEN: 'MATCH',
    LINKS: 'LEFT',
    RECHTS: 'RIGHT',
    DEEL: 'MID',
    HOOFDLETTERS: 'UPPER',
    'KLEINE.LETTERS': 'LOWER',
    LENGTE: 'LEN',
    'TEKST.SAMENV': 'CONCAT',
    'TEKST.COMBINEREN': 'TEXTJOIN',
    UNIEK: 'UNIQUE',
    SORTEREN: 'SORT',
    FILTER: 'FILTER',
    VANDAAG: 'TODAY',
    AFRONDEN: 'ROUND',
    BET: 'PMT',
    MIN: 'MIN',
    MAX: 'MAX',
    // Extra helpful MOS Expert aliases
    'ALS.FOUT': 'IFERROR',
    ISFOUT: 'ISERROR',
    SOMPRODUCT: 'SUMPRODUCT',
    'AFRONDEN.NAAR.BOVEN': 'ROUNDUP',
    'AFRONDEN.NAAR.BENEDEN': 'ROUNDDOWN',
    'SPATIES.WISSEN': 'TRIM',
    BEGINLETTERS: 'PROPER',
    'TEKST.SAMENVOEGEN': 'CONCAT',
    CONCATENATE: 'CONCAT',
    WORTEL: 'SQRT',
    REST: 'MOD',
    ABS: 'ABS',
    JAAR: 'YEAR',
    MAAND: 'MONTH',
    DAG: 'DAY',
    'HORIZ.ZOEKEN': 'HLOOKUP',
  });

  const CANONICAL_FUNCTIONS = new Set([
    'SUM',
    'AVERAGE',
    'IF',
    'COUNT',
    'COUNTA',
    'COUNTBLANK',
    'COUNTIF',
    'COUNTIFS',
    'SUMIF',
    'SUMIFS',
    'AVERAGEIF',
    'IFS',
    'AND',
    'OR',
    'NOT',
    'VLOOKUP',
    'HLOOKUP',
    'XLOOKUP',
    'INDEX',
    'MATCH',
    'LEFT',
    'RIGHT',
    'MID',
    'UPPER',
    'LOWER',
    'LEN',
    'CONCAT',
    'TEXTJOIN',
    'UNIQUE',
    'SORT',
    'FILTER',
    'TODAY',
    'ROUND',
    'ROUNDUP',
    'ROUNDDOWN',
    'PMT',
    'MIN',
    'MAX',
    'IFERROR',
    'ISERROR',
    'SUMPRODUCT',
    'TRIM',
    'PROPER',
    'SQRT',
    'MOD',
    'ABS',
    'YEAR',
    'MONTH',
    'DAY',
  ]);

  class ExcelError extends Error {
    constructor(code, detail) {
      const normalized = normalizeErrorCode(code) || ERROR_CODES.VALUE;
      super(detail ? normalized + ': ' + detail : normalized);
      this.name = 'ExcelError';
      this.code = normalized;
    }
  }

  function normalizeErrorCode(val) {
    if (typeof val !== 'string') {
      return null;
    }
    const upper = val.trim().toUpperCase();
    return Object.prototype.hasOwnProperty.call(ERROR_NORMALIZATION, upper)
      ? ERROR_NORMALIZATION[upper]
      : null;
  }

  function canonicalizeFunctionName(name) {
    if (typeof name !== 'string') {
      return '';
    }
    const upper = name.trim().toUpperCase();
    if (!upper) {
      return '';
    }
    if (Object.prototype.hasOwnProperty.call(NL_TO_CANONICAL, upper)) {
      return NL_TO_CANONICAL[upper];
    }
    return upper;
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    const s = letters.toUpperCase();
    for (let i = 0; i < s.length; i += 1) {
      idx = idx * 26 + (s.charCodeAt(i) - 64);
    }
    return idx - 1; // 0-based
  }

  function indexToColLetters(index) {
    if (!Number.isInteger(index) || index < 0) {
      return null;
    }
    let n = index + 1;
    let out = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function parseCellRef(refStr) {
    const m = /^(\$?)([A-Za-z]{1,3})(\$?)([1-9]\d*)$/.exec(refStr);
    if (!m) {
      return null;
    }
    return {
      absCol: m[1] === '$',
      colLetters: m[2].toUpperCase(),
      col: colLettersToIndex(m[2]),
      absRow: m[3] === '$',
      row: parseInt(m[4], 10),
      normalized: m[2].toUpperCase() + m[4],
      raw: refStr.toUpperCase(),
    };
  }

  function hasTopLevelSemicolon(expr) {
    let inString = false;
    for (let i = 0; i < expr.length; i += 1) {
      const ch = expr[i];
      if (ch === '"') {
        if (inString && expr[i + 1] === '"') {
          i += 1;
        } else {
          inString = !inString;
        }
      } else if (!inString && ch === ';') {
        return true;
      }
    }
    return false;
  }

  const SINGLE_ARG_FUNCTIONS = new Set([
    'ABS',
    'SQRT',
    'LEN',
    'UPPER',
    'LOWER',
    'TRIM',
    'PROPER',
    'NOT',
    'ISERROR',
    'YEAR',
    'MONTH',
    'DAY',
    'UNIQUE',
    'COUNTBLANK',
  ]);

  function tokenize(rawFormula) {
    if (typeof rawFormula !== 'string') {
      throw new ExcelError(ERROR_CODES.VALUE, 'Formule moet tekst zijn');
    }
    let src = rawFormula.trim();
    if (src.startsWith('=')) {
      src = src.slice(1).trim();
    }
    if (!src) {
      throw new ExcelError(ERROR_CODES.VALUE, 'Lege formule');
    }

    const useSemicolon = hasTopLevelSemicolon(src);
    const tokens = [];
    let i = 0;
    const len = src.length;
    const parenStack = [];

    function allowDecimalComma() {
      if (useSemicolon || parenStack.length === 0) {
        return true;
      }
      const top = parenStack[parenStack.length - 1];
      if (top.kind === 'group') {
        return true;
      }
      return top.kind === 'func' && SINGLE_ARG_FUNCTIONS.has(top.canonical);
    }

    while (i < len) {
      const ch = src[i];

      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }

      // String literal
      if (ch === '"') {
        let str = '';
        i += 1;
        let closed = false;
        while (i < len) {
          if (src[i] === '"') {
            if (src[i + 1] === '"') {
              str += '"';
              i += 2;
            } else {
              closed = true;
              i += 1;
              break;
            }
          } else {
            str += src[i];
            i += 1;
          }
        }
        if (!closed) {
          throw new ExcelError(ERROR_CODES.VALUE, 'Niet-gesloten tekstreeks');
        }
        tokens.push({ type: 'STRING', value: str });
        continue;
      }

      // Error literal (e.g. #DEEL/0!, #VERW!, #N/B, #NAAM?, #WAARDE!)
      if (ch === '#') {
        const rest = src.slice(i);
        const errMatch = /^#(?:DEEL\/0!|DIV\/0!|NAAM\?|NAME\?|WAARDE!|VALUE!|VERW!|REF!|N\/B|N\/A|GETAL!|NUM!)/i.exec(rest);
        if (!errMatch) {
          throw new ExcelError(ERROR_CODES.NAME, 'Ongeldige foutcode');
        }
        tokens.push({ type: 'ERROR', value: normalizeErrorCode(errMatch[0]) || ERROR_CODES.VALUE });
        i += errMatch[0].length;
        continue;
      }

      // Number literal (supports Dutch decimal comma with ';', outside parens, inside grouping parens, or inside 1-arg functions)
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(src[i + 1] || ''))) {
        let numStr = '';
        let hasDec = false;
        while (i < len) {
          const c = src[i];
          if (/\d/.test(c)) {
            numStr += c;
            i += 1;
          } else if (c === '.' && !hasDec) {
            hasDec = true;
            numStr += '.';
            i += 1;
          } else if (c === ',' && !hasDec && allowDecimalComma() && /\d/.test(src[i + 1] || '')) {
            hasDec = true;
            numStr += '.';
            i += 1;
          } else {
            break;
          }
        }
        // Optional scientific notation
        if ((src[i] === 'e' || src[i] === 'E') && /[+\-\d]/.test(src[i + 1] || '')) {
          numStr += src[i];
          i += 1;
          if (src[i] === '+' || src[i] === '-') {
            numStr += src[i];
            i += 1;
          }
          if (!/\d/.test(src[i] || '')) {
            throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige exponent');
          }
          while (i < len && /\d/.test(src[i])) {
            numStr += src[i];
            i += 1;
          }
        }
        let val = Number(numStr);
        if (!Number.isFinite(val)) {
          throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldig getal');
        }
        if (src[i] === '%') {
          val = val / 100;
          i += 1;
        }
        tokens.push({ type: 'NUMBER', value: val });
        continue;
      }

      // Two-char comparison operators
      const two = src.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>') {
        tokens.push({ type: 'OP', value: two });
        i += 2;
        continue;
      }

      // Single-char operators & punctuation
      if ('+-*/^&=<>'.indexOf(ch) !== -1) {
        tokens.push({ type: 'OP', value: ch });
        i += 1;
        continue;
      }
      if (ch === '(') {
        const prevTok = tokens.length > 0 ? tokens[tokens.length - 1] : null;
        if (prevTok && prevTok.type === 'FUNC') {
          parenStack.push({ kind: 'func', canonical: canonicalizeFunctionName(prevTok.value) });
        } else {
          parenStack.push({ kind: 'group', canonical: '' });
        }
        tokens.push({ type: 'LPAREN', value: '(' });
        i += 1;
        continue;
      }
      if (ch === ')') {
        if (parenStack.length > 0) {
          parenStack.pop();
        }
        tokens.push({ type: 'RPAREN', value: ')' });
        i += 1;
        continue;
      }
      if (ch === ':') {
        tokens.push({ type: 'COLON', value: ':' });
        i += 1;
        continue;
      }
      if (ch === ';' || ch === ',') {
        if (useSemicolon && ch === ',') {
          throw new ExcelError(ERROR_CODES.VALUE, 'Gebruik puntkomma (;) als scheidingsteken tussen argumenten');
        }
        tokens.push({ type: 'SEP', value: ch });
        i += 1;
        continue;
      }

      // Identifiers, Booleans, Cell references, Function names
      if (/[A-Za-z_$]/.test(ch)) {
        let ident = '';
        while (i < len && /[A-Za-z0-9_$.]/.test(src[i])) {
          ident += src[i];
          i += 1;
        }
        // Lookahead for '(' => function call
        let look = i;
        while (look < len && /\s/.test(src[look])) {
          look += 1;
        }
        if (src[look] === '(') {
          tokens.push({ type: 'FUNC', value: ident.toUpperCase() });
          continue;
        }
        const upper = ident.toUpperCase();
        if (upper === 'WAAR' || upper === 'TRUE') {
          tokens.push({ type: 'BOOL', value: true });
          continue;
        }
        if (upper === 'ONWAAR' || upper === 'FALSE') {
          tokens.push({ type: 'BOOL', value: false });
          continue;
        }
        const cell = parseCellRef(ident);
        if (cell) {
          tokens.push({ type: 'CELL', value: cell });
          continue;
        }
        throw new ExcelError(ERROR_CODES.NAME, 'Onbekende naam: ' + ident);
      }

      throw new ExcelError(ERROR_CODES.VALUE, 'Onverwacht teken: ' + ch);
    }

    return tokens;
  }

  function parse(formulaStr) {
    const tokens = tokenize(formulaStr);
    let pos = 0;

    function peek() {
      return tokens[pos] || null;
    }

    function consume() {
      const tok = tokens[pos] || null;
      pos += 1;
      return tok;
    }

    function parseComparison() {
      let left = parseConcat();
      while (peek() && peek().type === 'OP' && ['=', '<>', '<', '<=', '>', '>='].indexOf(peek().value) !== -1) {
        const op = consume().value;
        const right = parseConcat();
        left = { type: 'BinaryOp', op, left, right };
      }
      return left;
    }

    function parseConcat() {
      let left = parseAddSub();
      while (peek() && peek().type === 'OP' && peek().value === '&') {
        const op = consume().value;
        const right = parseAddSub();
        left = { type: 'BinaryOp', op, left, right };
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = { type: 'BinaryOp', op, left, right };
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        left = { type: 'BinaryOp', op, left, right };
      }
      return left;
    }

    function parsePower() {
      let left = parseUnary();
      while (peek() && peek().type === 'OP' && peek().value === '^') {
        const op = consume().value;
        const right = parseUnary();
        left = { type: 'BinaryOp', op, left, right };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const arg = parseUnary();
        return { type: 'UnaryOp', op, arg };
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) {
        throw new ExcelError(ERROR_CODES.VALUE, 'Onvolledige formule');
      }
      if (tok.type === 'NUMBER') {
        consume();
        return { type: 'Number', value: tok.value };
      }
      if (tok.type === 'STRING') {
        consume();
        return { type: 'String', value: tok.value };
      }
      if (tok.type === 'BOOL') {
        consume();
        return { type: 'Boolean', value: tok.value };
      }
      if (tok.type === 'ERROR') {
        consume();
        return { type: 'Error', code: tok.value };
      }
      if (tok.type === 'CELL') {
        const start = consume().value;
        if (peek() && peek().type === 'COLON') {
          consume();
          const endTok = peek();
          if (!endTok || endTok.type !== 'CELL') {
            throw new ExcelError(ERROR_CODES.REF, 'Ongeldig celbereik');
          }
          const end = consume().value;
          return { type: 'Range', start, end };
        }
        return { type: 'Cell', ref: start };
      }
      if (tok.type === 'FUNC') {
        const rawName = consume().value;
        const open = consume();
        if (!open || open.type !== 'LPAREN') {
          throw new ExcelError(ERROR_CODES.VALUE, 'Verwachte "(" na functie');
        }
        const args = [];
        if (peek() && peek().type !== 'RPAREN') {
          args.push(parseComparison());
          while (peek() && peek().type === 'SEP') {
            consume();
            if (peek() && (peek().type === 'SEP' || peek().type === 'RPAREN')) {
              args.push({ type: 'EmptyArg' });
            } else {
              args.push(parseComparison());
            }
          }
        }
        const close = consume();
        if (!close || close.type !== 'RPAREN') {
          throw new ExcelError(ERROR_CODES.VALUE, 'Ontbrekend haakje ")"');
        }
        return {
          type: 'FunctionCall',
          rawName,
          name: canonicalizeFunctionName(rawName),
          args,
        };
      }
      if (tok.type === 'LPAREN') {
        consume();
        const expr = parseComparison();
        const close = consume();
        if (!close || close.type !== 'RPAREN') {
          throw new ExcelError(ERROR_CODES.VALUE, 'Ontbrekend haakje ")"');
        }
        return expr;
      }
      throw new ExcelError(ERROR_CODES.VALUE, 'Onverwacht token in formule');
    }

    const ast = parseComparison();
    if (pos < tokens.length) {
      throw new ExcelError(ERROR_CODES.VALUE, 'Extra tekens na einde formule');
    }
    return ast;
  }

  function expandRangeCoords(start, end) {
    const r1 = Math.min(start.row, end.row);
    const r2 = Math.max(start.row, end.row);
    const c1 = Math.min(start.col, end.col);
    const c2 = Math.max(start.col, end.col);
    const rows = r2 - r1 + 1;
    const cols = c2 - c1 + 1;
    if (rows * cols > 10000) {
      throw new ExcelError(ERROR_CODES.REF, 'Bereik te groot');
    }
    const matrix = [];
    for (let r = r1; r <= r2; r += 1) {
      const rowArr = [];
      for (let c = c1; c <= c2; c += 1) {
        rowArr.push(indexToColLetters(c) + String(r));
      }
      matrix.push(rowArr);
    }
    return { matrix, rows, cols };
  }

  function toNumberStrict(val) {
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) {
        throw new ExcelError(ERROR_CODES.VALUE);
      }
      return val;
    }
    if (typeof val === 'boolean') {
      return val ? 1 : 0;
    }
    if (val === '' || val === null || val === undefined) {
      return 0;
    }
    if (typeof val === 'string') {
      const err = normalizeErrorCode(val);
      if (err) {
        throw new ExcelError(err);
      }
      const trimmed = val.trim();
      if (trimmed === '') {
        return 0;
      }
      // Accept numeric strings like "12.5" or "12,5"
      const normalized = trimmed.replace(',', '.');
      if (/^[+-]?\d+(?:\.\d+)?$/.test(normalized)) {
        return Number(normalized);
      }
      throw new ExcelError(ERROR_CODES.VALUE, 'Tekst kan niet worden omgerekend naar getal: ' + val);
    }
    throw new ExcelError(ERROR_CODES.VALUE);
  }

  function toBoolean(val) {
    if (typeof val === 'boolean') {
      return val;
    }
    if (typeof val === 'number') {
      return val !== 0;
    }
    if (typeof val === 'string') {
      const u = val.trim().toUpperCase();
      if (u === 'WAAR' || u === 'TRUE') {
        return true;
      }
      if (u === 'ONWAAR' || u === 'FALSE') {
        return false;
      }
    }
    throw new ExcelError(ERROR_CODES.VALUE);
  }

  function isBlank(val) {
    return val === '' || val === null || val === undefined;
  }

  function isNumericValue(val) {
    return typeof val === 'number' && Number.isFinite(val);
  }

  function compareScalar(a, b) {
    let na = a;
    let nb = b;
    if (isBlank(na) && typeof nb === 'number') {
      na = 0;
    }
    if (isBlank(nb) && typeof na === 'number') {
      nb = 0;
    }
    if (typeof na === 'number' && typeof nb === 'number') {
      return na < nb ? -1 : na > nb ? 1 : 0;
    }
    if (typeof na === 'boolean' && typeof nb === 'boolean') {
      return na === nb ? 0 : na ? 1 : -1;
    }
    const sa = String(na === null || na === undefined ? '' : na).toLowerCase();
    const sb = String(nb === null || nb === undefined ? '' : nb).toLowerCase();
    if (sa < sb) {
      return -1;
    }
    if (sa > sb) {
      return 1;
    }
    return 0;
  }

  function equalsExcel(a, b) {
    if (isBlank(a) && isBlank(b)) {
      return true;
    }
    if ((isBlank(a) && b === 0) || (a === 0 && isBlank(b))) {
      return true;
    }
    if (typeof a === 'number' && typeof b === 'number') {
      return Math.abs(a - b) < 1e-12;
    }
    if (typeof a === 'boolean' && typeof b === 'boolean') {
      return a === b;
    }
    if (typeof a === 'string' && typeof b === 'string') {
      return a.toLowerCase() === b.toLowerCase();
    }
    return false;
  }

  function compileWildcardRegex(pattern) {
    const escaped = String(pattern)
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp('^' + escaped + '$', 'i');
  }

  function parseExcelDate(val) {
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      return { year: val.getFullYear(), month: val.getMonth() + 1, day: val.getDate() };
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      if (val < 0) {
        throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige datumwaarde');
      }
      const ms = Date.UTC(1899, 11, 30) + Math.floor(val) * 86400000;
      const dt = new Date(ms);
      if (Number.isNaN(dt.getTime())) {
        throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige datumwaarde');
      }
      return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
    }
    if (typeof val !== 'string') {
      throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige datum');
    }
    const s = val.trim();
    if (!s) {
      throw new ExcelError(ERROR_CODES.VALUE, 'Lege datum');
    }
    let y = 0;
    let m = 0;
    let d = 0;
    const isoM = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s].*)?$/.exec(s);
    const nlM = !isoM ? /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s) : null;
    if (isoM) {
      y = parseInt(isoM[1], 10);
      m = parseInt(isoM[2], 10);
      d = parseInt(isoM[3], 10);
    } else if (nlM) {
      d = parseInt(nlM[1], 10);
      m = parseInt(nlM[2], 10);
      y = parseInt(nlM[3], 10);
    } else {
      throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldig datumformaat: ' + s);
    }
    if (m < 1 || m > 12 || d < 1 || d > 31) {
      throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige datum: ' + s);
    }
    const check = new Date(y, m - 1, d);
    if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
      throw new ExcelError(ERROR_CODES.VALUE, 'Ongeldige kalenderdatum: ' + s);
    }
    return { year: y, month: m, day: d };
  }

  function buildCriteriaMatcher(criteria) {
    if (typeof criteria === 'number') {
      return function (v) {
        return typeof v === 'number' && Math.abs(v - criteria) < 1e-12;
      };
    }
    if (typeof criteria === 'boolean') {
      return function (v) {
        return v === criteria;
      };
    }
    const raw = String(criteria === null || criteria === undefined ? '' : criteria).trim();
    const opMatch = /^(<=|>=|<>|<|>|=)(.*)$/.exec(raw);
    if (opMatch) {
      const op = opMatch[1];
      const rhsRaw = opMatch[2].trim();
      if ((op === '=' || op === '<>') && (rhsRaw.indexOf('*') !== -1 || rhsRaw.indexOf('?') !== -1)) {
        const re = compileWildcardRegex(rhsRaw);
        return function (v) {
          const matched = re.test(String(v === null || v === undefined ? '' : v));
          return op === '<>' ? !matched : matched;
        };
      }
      const rhsNumStr = rhsRaw.replace(',', '.');
      const isNum = rhsNumStr !== '' && /^[+-]?\d+(?:\.\d+)?$/.test(rhsNumStr);
      const rhsVal = isNum ? Number(rhsNumStr) : rhsRaw.toLowerCase();
      return function (v) {
        if (isNum) {
          let numV = null;
          if (typeof v === 'number') {
            numV = v;
          } else if (typeof v === 'string' && v.trim() !== '') {
            const parsed = Number(v.trim().replace(',', '.'));
            if (Number.isFinite(parsed)) {
              numV = parsed;
            }
          }
          if (numV === null) {
            return op === '<>';
          }
          if (op === '=') return Math.abs(numV - rhsVal) < 1e-12;
          if (op === '<>') return Math.abs(numV - rhsVal) >= 1e-12;
          if (op === '<') return numV < rhsVal;
          if (op === '<=') return numV <= rhsVal + 1e-12;
          if (op === '>') return numV > rhsVal;
          if (op === '>=') return numV >= rhsVal - 1e-12;
        } else {
          const sv = String(v === null || v === undefined ? '' : v).toLowerCase();
          if (op === '=') return sv === rhsVal;
          if (op === '<>') return sv !== rhsVal;
          if (op === '<') return sv < rhsVal;
          if (op === '<=') return sv <= rhsVal;
          if (op === '>') return sv > rhsVal;
          if (op === '>=') return sv >= rhsVal;
        }
        return false;
      };
    }
    // Wildcard matching (* and ?)
    if (raw.indexOf('*') !== -1 || raw.indexOf('?') !== -1) {
      const re = compileWildcardRegex(raw);
      return function (v) {
        return re.test(String(v === null || v === undefined ? '' : v));
      };
    }
    const numStr = raw.replace(',', '.');
    if (numStr !== '' && /^[+-]?\d+(?:\.\d+)?$/.test(numStr)) {
      const targetNum = Number(numStr);
      return function (v) {
        if (typeof v === 'number') {
          return Math.abs(v - targetNum) < 1e-12;
        }
        return String(v === null || v === undefined ? '' : v).toLowerCase() === raw.toLowerCase();
      };
    }
    const lower = raw.toLowerCase();
    return function (v) {
      return String(v === null || v === undefined ? '' : v).toLowerCase() === lower;
    };
  }

  function roundHalfAway(val, digits) {
    const d = Math.trunc(digits);
    const factor = Math.pow(10, d);
    if (!Number.isFinite(factor) || factor === 0) {
      return 0;
    }
    const sign = val < 0 ? -1 : 1;
    return (sign * Math.round(Math.abs(val) * factor + 1e-12)) / factor;
  }

  function evaluate(formulaStr, getCellValue, visitedSet) {
    const usedFunctions = [];
    const usedFnSet = new Set();
    const referencedCells = [];
    const refCellSet = new Set();

    const activeVisited = new Set();
    if (visitedSet && typeof visitedSet[Symbol.iterator] === 'function') {
      for (const item of visitedSet) {
        if (typeof item === 'string') {
          activeVisited.add(item.replace(/\$/g, '').toUpperCase());
        }
      }
    }

    const getter = typeof getCellValue === 'function' ? getCellValue : function () { return ''; };

    function recordRef(norm) {
      if (!refCellSet.has(norm)) {
        refCellSet.add(norm);
        referencedCells.push(norm);
      }
    }

    function readCell(normRef) {
      recordRef(normRef);
      if (activeVisited.has(normRef)) {
        throw new ExcelError(ERROR_CODES.REF, 'Kringverwijzing gedetecteerd bij ' + normRef);
      }
      const nextVisited = new Set(activeVisited);
      nextVisited.add(normRef);
      const raw = getter(normRef, nextVisited);
      if (typeof raw === 'string') {
        const err = normalizeErrorCode(raw);
        if (err) {
          throw new ExcelError(err);
        }
      }
      return raw === undefined || raw === null ? '' : raw;
    }

    function evalRangeAsMatrix(node) {
      if (node.type === 'Range') {
        const exp = expandRangeCoords(node.start, node.end);
        const values = [];
        for (let r = 0; r < exp.rows; r += 1) {
          const rowVals = [];
          for (let c = 0; c < exp.cols; c += 1) {
            rowVals.push(readCell(exp.matrix[r][c]));
          }
          values.push(rowVals);
        }
        return values;
      }
      const val = evalNode(node);
      if (Array.isArray(val)) {
        if (val.length > 0 && Array.isArray(val[0])) {
          return val;
        }
        return val.map(function (v) { return [v]; });
      }
      return [[val]];
    }

    function flattenArgValues(argNodes) {
      const out = [];
      for (let i = 0; i < argNodes.length; i += 1) {
        const n = argNodes[i];
        if (n.type === 'EmptyArg') {
          continue;
        }
        if (n.type === 'Range') {
          const mat = evalRangeAsMatrix(n);
          for (let r = 0; r < mat.length; r += 1) {
            for (let c = 0; c < mat[r].length; c += 1) {
              out.push(mat[r][c]);
            }
          }
        } else {
          const v = evalNode(n);
          if (Array.isArray(v)) {
            for (let j = 0; j < v.length; j += 1) {
              if (Array.isArray(v[j])) {
                for (let k = 0; k < v[j].length; k += 1) {
                  out.push(v[j][k]);
                }
              } else {
                out.push(v[j]);
              }
            }
          } else {
            out.push(v);
          }
        }
      }
      return out;
    }

    function evalRangeFlat(node) {
      const mat = evalRangeAsMatrix(node);
      const flat = [];
      for (let r = 0; r < mat.length; r += 1) {
        for (let c = 0; c < mat[r].length; c += 1) {
          flat.push(mat[r][c]);
        }
      }
      return flat;
    }

    function evalFunction(node) {
      const fn = node.name;
      if (!CANONICAL_FUNCTIONS.has(fn)) {
        throw new ExcelError(ERROR_CODES.NAME, 'Onbekende functie: ' + node.rawName);
      }
      if (!usedFnSet.has(fn)) {
        usedFnSet.add(fn);
        usedFunctions.push(fn);
      }
      const args = node.args;

      switch (fn) {
        case 'IF': {
          if (args.length < 2 || args.length > 3) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const cond = toBoolean(evalNode(args[0]));
          if (cond) {
            return args[1].type === 'EmptyArg' ? 0 : evalNode(args[1]);
          }
          if (args.length < 3 || args[2].type === 'EmptyArg') {
            return false;
          }
          return evalNode(args[2]);
        }

        case 'IFS': {
          if (args.length < 2 || args.length % 2 !== 0) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          for (let i = 0; i < args.length; i += 2) {
            if (toBoolean(evalNode(args[i]))) {
              return evalNode(args[i + 1]);
            }
          }
          throw new ExcelError(ERROR_CODES.NA);
        }

        case 'IFERROR': {
          if (args.length !== 2) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          try {
            return evalNode(args[0]);
          } catch (_err) {
            return evalNode(args[1]);
          }
        }

        case 'ISERROR': {
          if (args.length !== 1) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          try {
            const v = evalNode(args[0]);
            return Boolean(normalizeErrorCode(v));
          } catch (_err) {
            return true;
          }
        }

        case 'AND': {
          const vals = flattenArgValues(args);
          if (vals.length === 0) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          for (let i = 0; i < vals.length; i += 1) {
            if (!toBoolean(vals[i])) {
              return false;
            }
          }
          return true;
        }

        case 'OR': {
          const vals = flattenArgValues(args);
          if (vals.length === 0) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          for (let i = 0; i < vals.length; i += 1) {
            if (toBoolean(vals[i])) {
              return true;
            }
          }
          return false;
        }

        case 'NOT': {
          if (args.length !== 1) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          return !toBoolean(evalNode(args[0]));
        }

        case 'SUM': {
          const vals = flattenArgValues(args);
          let sum = 0;
          for (let i = 0; i < vals.length; i += 1) {
            if (isNumericValue(vals[i])) {
              sum += vals[i];
            }
          }
          return sum;
        }

        case 'AVERAGE': {
          const vals = flattenArgValues(args);
          let sum = 0;
          let count = 0;
          for (let i = 0; i < vals.length; i += 1) {
            if (isNumericValue(vals[i])) {
              sum += vals[i];
              count += 1;
            }
          }
          if (count === 0) {
            throw new ExcelError(ERROR_CODES.DIV0);
          }
          return sum / count;
        }

        case 'MIN': {
          const vals = flattenArgValues(args).filter(isNumericValue);
          return vals.length === 0 ? 0 : Math.min.apply(null, vals);
        }

        case 'MAX': {
          const vals = flattenArgValues(args).filter(isNumericValue);
          return vals.length === 0 ? 0 : Math.max.apply(null, vals);
        }

        case 'COUNT': {
          const vals = flattenArgValues(args);
          let c = 0;
          for (let i = 0; i < vals.length; i += 1) {
            if (isNumericValue(vals[i])) {
              c += 1;
            }
          }
          return c;
        }

        case 'COUNTA': {
          const vals = flattenArgValues(args);
          let c = 0;
          for (let i = 0; i < vals.length; i += 1) {
            if (!isBlank(vals[i])) {
              c += 1;
            }
          }
          return c;
        }

        case 'COUNTBLANK': {
          const vals = flattenArgValues(args);
          let c = 0;
          for (let i = 0; i < vals.length; i += 1) {
            if (isBlank(vals[i])) {
              c += 1;
            }
          }
          return c;
        }

        case 'COUNTIF': {
          if (args.length !== 2) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const rangeVals = evalRangeFlat(args[0]);
          const matcher = buildCriteriaMatcher(evalNode(args[1]));
          let c = 0;
          for (let i = 0; i < rangeVals.length; i += 1) {
            if (matcher(rangeVals[i])) {
              c += 1;
            }
          }
          return c;
        }

        case 'COUNTIFS': {
          if (args.length < 2 || args.length % 2 !== 0) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const ranges = [];
          const matchers = [];
          for (let i = 0; i < args.length; i += 2) {
            ranges.push(evalRangeFlat(args[i]));
            matchers.push(buildCriteriaMatcher(evalNode(args[i + 1])));
          }
          const len0 = ranges[0].length;
          for (let r = 1; r < ranges.length; r += 1) {
            if (ranges[r].length !== len0) {
              throw new ExcelError(ERROR_CODES.VALUE);
            }
          }
          let count = 0;
          for (let idx = 0; idx < len0; idx += 1) {
            let ok = true;
            for (let p = 0; p < ranges.length; p += 1) {
              if (!matchers[p](ranges[p][idx])) {
                ok = false;
                break;
              }
            }
            if (ok) {
              count += 1;
            }
          }
          return count;
        }

        case 'SUMIF': {
          if (args.length < 2 || args.length > 3) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const critVals = evalRangeFlat(args[0]);
          const matcher = buildCriteriaMatcher(evalNode(args[1]));
          const sumVals = args.length === 3 ? evalRangeFlat(args[2]) : critVals;
          let sum = 0;
          const n = Math.min(critVals.length, sumVals.length);
          for (let i = 0; i < n; i += 1) {
            if (matcher(critVals[i]) && isNumericValue(sumVals[i])) {
              sum += sumVals[i];
            }
          }
          return sum;
        }

        case 'SUMIFS': {
          if (args.length < 3 || args.length % 2 === 0) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const sumVals = evalRangeFlat(args[0]);
          const ranges = [];
          const matchers = [];
          for (let i = 1; i < args.length; i += 2) {
            ranges.push(evalRangeFlat(args[i]));
            matchers.push(buildCriteriaMatcher(evalNode(args[i + 1])));
          }
          for (let r = 0; r < ranges.length; r += 1) {
            if (ranges[r].length !== sumVals.length) {
              throw new ExcelError(ERROR_CODES.VALUE);
            }
          }
          let sum = 0;
          for (let idx = 0; idx < sumVals.length; idx += 1) {
            let ok = true;
            for (let p = 0; p < ranges.length; p += 1) {
              if (!matchers[p](ranges[p][idx])) {
                ok = false;
                break;
              }
            }
            if (ok && isNumericValue(sumVals[idx])) {
              sum += sumVals[idx];
            }
          }
          return sum;
        }

        case 'AVERAGEIF': {
          if (args.length < 2 || args.length > 3) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const critVals = evalRangeFlat(args[0]);
          const matcher = buildCriteriaMatcher(evalNode(args[1]));
          const avgVals = args.length === 3 ? evalRangeFlat(args[2]) : critVals;
          let sum = 0;
          let count = 0;
          const n = Math.min(critVals.length, avgVals.length);
          for (let i = 0; i < n; i += 1) {
            if (matcher(critVals[i]) && isNumericValue(avgVals[i])) {
              sum += avgVals[i];
              count += 1;
            }
          }
          if (count === 0) {
            throw new ExcelError(ERROR_CODES.DIV0);
          }
          return sum / count;
        }

        case 'VLOOKUP': {
          if (args.length < 3 || args.length > 4) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const lookupVal = evalNode(args[0]);
          const table = evalRangeAsMatrix(args[1]);
          const colIdx = Math.trunc(toNumberStrict(evalNode(args[2])));
          const approx = args.length === 4 && args[3].type !== 'EmptyArg' ? toBoolean(evalNode(args[3])) : true;
          if (colIdx < 1) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          if (table.length === 0 || colIdx > table[0].length) {
            throw new ExcelError(ERROR_CODES.REF);
          }
          if (!approx) {
            for (let r = 0; r < table.length; r += 1) {
              if (equalsExcel(table[r][0], lookupVal)) {
                return table[r][colIdx - 1];
              }
            }
            throw new ExcelError(ERROR_CODES.NA);
          }
          let bestRow = -1;
          for (let r = 0; r < table.length; r += 1) {
            if (compareScalar(table[r][0], lookupVal) <= 0) {
              bestRow = r;
            } else {
              break;
            }
          }
          if (bestRow === -1) {
            throw new ExcelError(ERROR_CODES.NA);
          }
          return table[bestRow][colIdx - 1];
        }

        case 'HLOOKUP': {
          if (args.length < 3 || args.length > 4) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const lookupVal = evalNode(args[0]);
          const table = evalRangeAsMatrix(args[1]);
          const rowIdx = Math.trunc(toNumberStrict(evalNode(args[2])));
          const approx = args.length === 4 && args[3].type !== 'EmptyArg' ? toBoolean(evalNode(args[3])) : true;
          if (rowIdx < 1) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          if (table.length === 0 || rowIdx > table.length) {
            throw new ExcelError(ERROR_CODES.REF);
          }
          const header = table[0];
          if (!approx) {
            for (let c = 0; c < header.length; c += 1) {
              if (equalsExcel(header[c], lookupVal)) {
                return table[rowIdx - 1][c];
              }
            }
            throw new ExcelError(ERROR_CODES.NA);
          }
          let bestCol = -1;
          for (let c = 0; c < header.length; c += 1) {
            if (compareScalar(header[c], lookupVal) <= 0) {
              bestCol = c;
            } else {
              break;
            }
          }
          if (bestCol === -1) {
            throw new ExcelError(ERROR_CODES.NA);
          }
          return table[rowIdx - 1][bestCol];
        }

        case 'XLOOKUP': {
          if (args.length < 3 || args.length > 6) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const lookupVal = evalNode(args[0]);
          const lookupArr = evalRangeFlat(args[1]);
          const returnArr = evalRangeFlat(args[2]);
          const hasNotFound = args.length >= 4 && args[3].type !== 'EmptyArg';
          const matchMode = args.length >= 5 && args[4].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[4])))
            : 0;
          if (lookupArr.length !== returnArr.length) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          let foundIdx = -1;
          if (matchMode === 0) {
            for (let i = 0; i < lookupArr.length; i += 1) {
              if (equalsExcel(lookupArr[i], lookupVal)) {
                foundIdx = i;
                break;
              }
            }
          } else if (matchMode === -1) {
            let bestVal = null;
            for (let i = 0; i < lookupArr.length; i += 1) {
              if (compareScalar(lookupArr[i], lookupVal) <= 0) {
                if (bestVal === null || compareScalar(lookupArr[i], bestVal) > 0) {
                  bestVal = lookupArr[i];
                  foundIdx = i;
                }
              }
            }
          } else if (matchMode === 1) {
            let bestVal = null;
            for (let i = 0; i < lookupArr.length; i += 1) {
              if (compareScalar(lookupArr[i], lookupVal) >= 0) {
                if (bestVal === null || compareScalar(lookupArr[i], bestVal) < 0) {
                  bestVal = lookupArr[i];
                  foundIdx = i;
                }
              }
            }
          } else if (matchMode === 2) {
            const matcher = buildCriteriaMatcher(String(lookupVal));
            for (let i = 0; i < lookupArr.length; i += 1) {
              if (matcher(lookupArr[i])) {
                foundIdx = i;
                break;
              }
            }
          }
          if (foundIdx === -1) {
            if (hasNotFound) {
              return evalNode(args[3]);
            }
            throw new ExcelError(ERROR_CODES.NA);
          }
          return returnArr[foundIdx];
        }

        case 'INDEX': {
          if (args.length < 2 || args.length > 3) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const mat = evalRangeAsMatrix(args[0]);
          const rowNum = args[1].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[1])))
            : 0;
          const colNum = args.length === 3 && args[2].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[2])))
            : (args.length === 2 ? 1 : 0);
          if (mat.length === 1 && args.length === 2) {
            if (rowNum === 0) {
              return mat[0].slice();
            }
            if (rowNum < 1 || rowNum > mat[0].length) {
              throw new ExcelError(ERROR_CODES.REF);
            }
            return mat[0][rowNum - 1];
          }
          if (rowNum === 0 && colNum === 0) {
            return mat.map(function (r) { return r.slice(); });
          }
          if (rowNum === 0) {
            if (colNum < 1 || colNum > mat[0].length) {
              throw new ExcelError(ERROR_CODES.REF);
            }
            return mat.map(function (r) { return r[colNum - 1]; });
          }
          if (colNum === 0) {
            if (rowNum < 1 || rowNum > mat.length) {
              throw new ExcelError(ERROR_CODES.REF);
            }
            return mat[rowNum - 1].slice();
          }
          if (rowNum < 1 || rowNum > mat.length || colNum < 1 || colNum > mat[0].length) {
            throw new ExcelError(ERROR_CODES.REF);
          }
          return mat[rowNum - 1][colNum - 1];
        }

        case 'MATCH': {
          if (args.length < 2 || args.length > 3) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const lookupVal = evalNode(args[0]);
          const arr = evalRangeFlat(args[1]);
          const matchType = args.length === 3 && args[2].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[2])))
            : 1;
          if (matchType === 0) {
            for (let i = 0; i < arr.length; i += 1) {
              if (equalsExcel(arr[i], lookupVal)) {
                return i + 1;
              }
            }
            throw new ExcelError(ERROR_CODES.NA);
          }
          if (matchType === 1) {
            let best = -1;
            for (let i = 0; i < arr.length; i += 1) {
              if (compareScalar(arr[i], lookupVal) <= 0) {
                best = i + 1;
              } else {
                break;
              }
            }
            if (best === -1) {
              throw new ExcelError(ERROR_CODES.NA);
            }
            return best;
          }
          let bestDesc = -1;
          for (let i = 0; i < arr.length; i += 1) {
            if (compareScalar(arr[i], lookupVal) >= 0) {
              bestDesc = i + 1;
            } else {
              break;
            }
          }
          if (bestDesc === -1) {
            throw new ExcelError(ERROR_CODES.NA);
          }
          return bestDesc;
        }

        case 'LEFT': {
          const text = String(evalNode(args[0]));
          const n = args.length >= 2 ? Math.trunc(toNumberStrict(evalNode(args[1]))) : 1;
          if (n < 0) throw new ExcelError(ERROR_CODES.VALUE);
          return text.slice(0, n);
        }

        case 'RIGHT': {
          const text = String(evalNode(args[0]));
          const n = args.length >= 2 ? Math.trunc(toNumberStrict(evalNode(args[1]))) : 1;
          if (n < 0) throw new ExcelError(ERROR_CODES.VALUE);
          return n === 0 ? '' : text.slice(-n);
        }

        case 'MID': {
          if (args.length !== 3) throw new ExcelError(ERROR_CODES.VALUE);
          const text = String(evalNode(args[0]));
          const start = Math.trunc(toNumberStrict(evalNode(args[1])));
          const n = Math.trunc(toNumberStrict(evalNode(args[2])));
          if (start < 1 || n < 0) throw new ExcelError(ERROR_CODES.VALUE);
          return text.slice(start - 1, start - 1 + n);
        }

        case 'UPPER':
          return String(evalNode(args[0])).toUpperCase();

        case 'LOWER':
          return String(evalNode(args[0])).toLowerCase();

        case 'LEN':
          return String(evalNode(args[0])).length;

        case 'TRIM':
          return String(evalNode(args[0])).trim().replace(/\s+/g, ' ');

        case 'PROPER':
          return String(evalNode(args[0])).replace(/\w\S*/g, function (w) {
            return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
          });

        case 'CONCAT': {
          const vals = flattenArgValues(args);
          return vals.map(function (v) { return v === null || v === undefined ? '' : String(v); }).join('');
        }

        case 'TEXTJOIN': {
          if (args.length < 3) throw new ExcelError(ERROR_CODES.VALUE);
          const delim = String(evalNode(args[0]));
          const ignoreEmpty = toBoolean(evalNode(args[1]));
          const rest = flattenArgValues(args.slice(2));
          const filtered = ignoreEmpty ? rest.filter(function (v) { return !isBlank(v); }) : rest;
          return filtered.map(function (v) { return String(v); }).join(delim);
        }

        case 'UNIQUE': {
          const vals = evalRangeFlat(args[0]);
          const seen = [];
          const out = [];
          for (let i = 0; i < vals.length; i += 1) {
            const v = vals[i];
            if (isBlank(v)) continue;
            const dup = seen.some(function (s) { return equalsExcel(s, v); });
            if (!dup) {
              seen.push(v);
              out.push(v);
            }
          }
          return out;
        }

        case 'SORT': {
          if (args.length < 1 || args.length > 3) throw new ExcelError(ERROR_CODES.VALUE);
          const mat = evalRangeAsMatrix(args[0]);
          const sortIndex = args.length >= 2 && args[1].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[1])))
            : 1;
          const order = args.length >= 3 && args[2].type !== 'EmptyArg'
            ? Math.trunc(toNumberStrict(evalNode(args[2])))
            : 1;
          const dir = order < 0 ? -1 : 1;
          const colCount = mat.length > 0 ? mat[0].length : 0;
          if (colCount <= 1) {
            if (sortIndex < 1 || sortIndex > Math.max(1, colCount)) {
              throw new ExcelError(ERROR_CODES.VALUE);
            }
            const vals = [];
            for (let r = 0; r < mat.length; r += 1) {
              if (mat[r].length > 0 && !isBlank(mat[r][0])) {
                vals.push(mat[r][0]);
              }
            }
            return vals.sort(function (a, b) { return compareScalar(a, b) * dir; });
          }
          if (sortIndex < 1 || sortIndex > colCount) {
            throw new ExcelError(ERROR_CODES.VALUE);
          }
          const keyIdx = sortIndex - 1;
          const nonBlankRows = mat.filter(function (row) {
            return row.some(function (v) { return !isBlank(v); });
          });
          return nonBlankRows.slice().sort(function (ra, rb) {
            return compareScalar(ra[keyIdx], rb[keyIdx]) * dir;
          });
        }

        case 'FILTER': {
          if (args.length < 2 || args.length > 3) throw new ExcelError(ERROR_CODES.VALUE);
          const mat = evalRangeAsMatrix(args[0]);
          const include = evalRangeFlat(args[1]);
          const out = [];
          const colCount = mat.length > 0 ? mat[0].length : 0;
          if (mat.length === include.length) {
            for (let r = 0; r < mat.length; r += 1) {
              if (include[r] === true || (typeof include[r] === 'number' && include[r] !== 0)) {
                out.push(colCount === 1 ? mat[r][0] : mat[r].slice());
              }
            }
          } else if (mat.length === 1 && colCount === include.length) {
            for (let c = 0; c < colCount; c += 1) {
              if (include[c] === true || (typeof include[c] === 'number' && include[c] !== 0)) {
                out.push(mat[0][c]);
              }
            }
          } else {
            const arr = evalRangeFlat(args[0]);
            const n = Math.min(arr.length, include.length);
            for (let i = 0; i < n; i += 1) {
              if (include[i] === true || (typeof include[i] === 'number' && include[i] !== 0)) {
                out.push(arr[i]);
              }
            }
          }
          if (out.length === 0) {
            if (args.length === 3 && args[2].type !== 'EmptyArg') {
              return evalNode(args[2]);
            }
            throw new ExcelError(ERROR_CODES.NA);
          }
          return out;
        }

        case 'TODAY': {
          const d = new Date();
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return yyyy + '-' + mm + '-' + dd;
        }

        case 'YEAR': {
          if (args.length !== 1) throw new ExcelError(ERROR_CODES.VALUE);
          return parseExcelDate(evalNode(args[0])).year;
        }

        case 'MONTH': {
          if (args.length !== 1) throw new ExcelError(ERROR_CODES.VALUE);
          return parseExcelDate(evalNode(args[0])).month;
        }

        case 'DAY': {
          if (args.length !== 1) throw new ExcelError(ERROR_CODES.VALUE);
          return parseExcelDate(evalNode(args[0])).day;
        }

        case 'ROUND': {
          if (args.length !== 2) throw new ExcelError(ERROR_CODES.VALUE);
          return roundHalfAway(toNumberStrict(evalNode(args[0])), toNumberStrict(evalNode(args[1])));
        }

        case 'ROUNDUP': {
          if (args.length !== 2) throw new ExcelError(ERROR_CODES.VALUE);
          const v = toNumberStrict(evalNode(args[0]));
          const d = Math.trunc(toNumberStrict(evalNode(args[1])));
          const f = Math.pow(10, d);
          return (v < 0 ? -1 : 1) * Math.ceil(Math.abs(v) * f - 1e-12) / f;
        }

        case 'ROUNDDOWN': {
          if (args.length !== 2) throw new ExcelError(ERROR_CODES.VALUE);
          const v = toNumberStrict(evalNode(args[0]));
          const d = Math.trunc(toNumberStrict(evalNode(args[1])));
          const f = Math.pow(10, d);
          return (v < 0 ? -1 : 1) * Math.floor(Math.abs(v) * f + 1e-12) / f;
        }

        case 'ABS':
          return Math.abs(toNumberStrict(evalNode(args[0])));

        case 'SQRT': {
          const v = toNumberStrict(evalNode(args[0]));
          if (v < 0) throw new ExcelError(ERROR_CODES.VALUE);
          return Math.sqrt(v);
        }

        case 'MOD': {
          const a = toNumberStrict(evalNode(args[0]));
          const b = toNumberStrict(evalNode(args[1]));
          if (b === 0) throw new ExcelError(ERROR_CODES.DIV0);
          return a - b * Math.floor(a / b);
        }

        case 'PMT': {
          if (args.length < 3) throw new ExcelError(ERROR_CODES.VALUE);
          const rate = toNumberStrict(evalNode(args[0]));
          const nper = toNumberStrict(evalNode(args[1]));
          const pv = toNumberStrict(evalNode(args[2]));
          const fv = args.length >= 4 && args[3].type !== 'EmptyArg' ? toNumberStrict(evalNode(args[3])) : 0;
          const type = args.length >= 5 && args[4].type !== 'EmptyArg' ? toNumberStrict(evalNode(args[4])) : 0;
          if (nper === 0) throw new ExcelError(ERROR_CODES.DIV0);
          if (rate === 0) {
            return -(pv + fv) / nper;
          }
          const pvif = Math.pow(1 + rate, nper);
          let pmt = (rate / (pvif - 1)) * -(pv * pvif + fv);
          if (type === 1) {
            pmt /= 1 + rate;
          }
          return pmt;
        }

        case 'SUMPRODUCT': {
          const arrays = args.map(evalRangeFlat);
          if (arrays.length === 0) throw new ExcelError(ERROR_CODES.VALUE);
          const len0 = arrays[0].length;
          let sum = 0;
          for (let i = 0; i < len0; i += 1) {
            let prod = 1;
            for (let a = 0; a < arrays.length; a += 1) {
              const v = arrays[a][i];
              prod *= isNumericValue(v) ? v : (v === true ? 1 : 0);
            }
            sum += prod;
          }
          return sum;
        }

        default:
          throw new ExcelError(ERROR_CODES.NAME, 'Niet ondersteunde functie: ' + fn);
      }
    }

    function evalNode(node) {
      if (!node) {
        throw new ExcelError(ERROR_CODES.VALUE);
      }
      switch (node.type) {
        case 'Number':
        case 'String':
        case 'Boolean':
          return node.value;
        case 'Error':
          throw new ExcelError(node.code);
        case 'EmptyArg':
          return '';
        case 'Cell':
          return readCell(node.ref.normalized);
        case 'Range':
          return evalRangeFlat(node);
        case 'UnaryOp': {
          const v = toNumberStrict(evalNode(node.arg));
          return node.op === '-' ? -v : v;
        }
        case 'BinaryOp': {
          const leftVal = evalNode(node.left);
          const rightVal = evalNode(node.right);
          // Vectorized comparison for FILTER(A1:A5, B1:B5="Noord") or B1:B5>=10
          if (Array.isArray(leftVal) && !Array.isArray(rightVal)) {
            return leftVal.map(function (lv) {
              return evalBinaryScalar(node.op, lv, rightVal);
            });
          }
          if (!Array.isArray(leftVal) && Array.isArray(rightVal)) {
            return rightVal.map(function (rv) {
              return evalBinaryScalar(node.op, leftVal, rv);
            });
          }
          if (Array.isArray(leftVal) && Array.isArray(rightVal)) {
            const n = Math.min(leftVal.length, rightVal.length);
            const out = [];
            for (let i = 0; i < n; i += 1) {
              out.push(evalBinaryScalar(node.op, leftVal[i], rightVal[i]));
            }
            return out;
          }
          return evalBinaryScalar(node.op, leftVal, rightVal);
        }
        case 'FunctionCall':
          return evalFunction(node);
        default:
          throw new ExcelError(ERROR_CODES.VALUE);
      }
    }

    function evalBinaryScalar(op, l, r) {
      if (op === '&') {
        return String(l === null || l === undefined ? '' : l) + String(r === null || r === undefined ? '' : r);
      }
      if (op === '=') return equalsExcel(l, r);
      if (op === '<>') return !equalsExcel(l, r);
      if (op === '<') return compareScalar(l, r) < 0;
      if (op === '<=') return compareScalar(l, r) <= 0;
      if (op === '>') return compareScalar(l, r) > 0;
      if (op === '>=') return compareScalar(l, r) >= 0;

      const ln = toNumberStrict(l);
      const rn = toNumberStrict(r);
      if (op === '+') return ln + rn;
      if (op === '-') return ln - rn;
      if (op === '*') return ln * rn;
      if (op === '/') {
        if (Math.abs(rn) < 1e-15) {
          throw new ExcelError(ERROR_CODES.DIV0);
        }
        return ln / rn;
      }
      if (op === '^') return Math.pow(ln, rn);
      throw new ExcelError(ERROR_CODES.VALUE);
    }

    let ast = null;
    try {
      ast = parse(formulaStr);
      const value = evalNode(ast);
      return {
        value,
        error: null,
        ast,
        usedFunctions,
        referencedCells,
      };
    } catch (err) {
      const code = err instanceof ExcelError ? err.code : ERROR_CODES.VALUE;
      return {
        value: code,
        error: code,
        ast,
        usedFunctions,
        referencedCells,
      };
    }
  }

  function shiftReferences(formulaStr, dRow, dCol) {
    if (typeof formulaStr !== 'string') {
      return '';
    }
    const rowDelta = Number.isFinite(dRow) ? Math.trunc(dRow) : 0;
    const colDelta = Number.isFinite(dCol) ? Math.trunc(dCol) : 0;

    let out = '';
    let i = 0;
    const len = formulaStr.length;

    while (i < len) {
      const ch = formulaStr[i];
      // Preserve string literals untouched
      if (ch === '"') {
        out += ch;
        i += 1;
        while (i < len) {
          out += formulaStr[i];
          if (formulaStr[i] === '"') {
            if (formulaStr[i + 1] === '"') {
              out += formulaStr[i + 1];
              i += 2;
              continue;
            }
            i += 1;
            break;
          }
          i += 1;
        }
        continue;
      }

      // Match potential identifier / cell reference (skip scientific notation like 1E2 or 1.E2)
      if (/[A-Za-z$]/.test(ch) && !(i > 0 && /[\d.]/.test(formulaStr[i - 1]))) {
        const start = i;
        while (i < len && /[A-Za-z0-9_$.]/.test(formulaStr[i])) {
          i += 1;
        }
        const token = formulaStr.slice(start, i);
        // Check if followed by '(' (function call -> do not shift!)
        let look = i;
        while (look < len && /\s/.test(formulaStr[look])) {
          look += 1;
        }
        const isFunc = formulaStr[look] === '(';
        const cell = !isFunc ? parseCellRef(token) : null;
        if (cell) {
          const newCol = cell.absCol ? cell.col : cell.col + colDelta;
          const newRow = cell.absRow ? cell.row : cell.row + rowDelta;
          const newColLetters = indexToColLetters(newCol);
          if (!newColLetters || newRow < 1) {
            out += ERROR_CODES.REF;
          } else {
            out += (cell.absCol ? '$' : '') + newColLetters + (cell.absRow ? '$' : '') + String(newRow);
          }
        } else {
          out += token;
        }
        continue;
      }

      out += ch;
      i += 1;
    }

    return out;
  }

  const ExcelFormula = Object.freeze({
    ERROR_CODES,
    NL_TO_CANONICAL,
    ExcelError,
    parse,
    evaluate,
    canonicalizeFunctionName,
    shiftReferences,
    parseCellRef,
    colLettersToIndex,
    indexToColLetters,
  });

  const ns = (global.O365 = global.O365 || {});
  ns.ExcelFormula = ExcelFormula;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExcelFormula;
  }
})(typeof window !== 'undefined' ? window : globalThis);
