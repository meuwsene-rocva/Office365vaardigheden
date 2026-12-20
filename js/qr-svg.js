(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MIN_SUPPORTED_VERSION = 1;
  const MAX_SUPPORTED_VERSION = 10;

  // ISO/IEC 18004 Table 12: 2-bit Error Correction Level indicators
  const ECL_INDICATOR = Object.freeze({
    L: 1,
    M: 0,
    Q: 3,
    H: 2,
  });

  // ISO/IEC 18004 Table 1: Remainder zero bits appended after interleaved codewords (V1..V10)
  const REMAINDER_BITS = Object.freeze([0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0]);

  // ISO/IEC 18004 Annex E Table E.1: Alignment pattern center coordinates (V1..V10)
  const ALIGNMENT_CENTERS = Object.freeze([
    null,
    Object.freeze([]),
    Object.freeze([6, 18]),
    Object.freeze([6, 22]),
    Object.freeze([6, 26]),
    Object.freeze([6, 30]),
    Object.freeze([6, 34]),
    Object.freeze([6, 22, 38]),
    Object.freeze([6, 24, 42]),
    Object.freeze([6, 26, 46]),
    Object.freeze([6, 28, 50]),
  ]);

  // ISO/IEC 18004 Table 9: [totalDataCodewords, ecCodewordsPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  // Index 1..10 corresponds to QR Version 1..10.
  const EC_TABLES = Object.freeze({
    L: Object.freeze([
      null,
      Object.freeze([19, 7, 1, 19, 0, 0]),
      Object.freeze([34, 10, 1, 34, 0, 0]),
      Object.freeze([55, 15, 1, 55, 0, 0]),
      Object.freeze([80, 20, 1, 80, 0, 0]),
      Object.freeze([108, 26, 1, 108, 0, 0]),
      Object.freeze([136, 18, 2, 68, 0, 0]),
      Object.freeze([156, 20, 2, 78, 0, 0]),
      Object.freeze([194, 24, 2, 97, 0, 0]),
      Object.freeze([232, 30, 2, 116, 0, 0]),
      Object.freeze([274, 18, 2, 68, 2, 69]),
    ]),
    M: Object.freeze([
      null,
      Object.freeze([16, 10, 1, 16, 0, 0]),
      Object.freeze([28, 16, 1, 28, 0, 0]),
      Object.freeze([44, 26, 1, 44, 0, 0]),
      Object.freeze([64, 18, 2, 32, 0, 0]),
      Object.freeze([86, 24, 2, 43, 0, 0]),
      Object.freeze([108, 16, 4, 27, 0, 0]),
      Object.freeze([124, 18, 4, 31, 0, 0]),
      Object.freeze([154, 22, 2, 38, 2, 39]),
      Object.freeze([182, 22, 3, 36, 2, 37]),
      Object.freeze([216, 26, 4, 43, 1, 44]),
    ]),
    Q: Object.freeze([
      null,
      Object.freeze([13, 13, 1, 13, 0, 0]),
      Object.freeze([22, 22, 1, 22, 0, 0]),
      Object.freeze([34, 18, 2, 17, 0, 0]),
      Object.freeze([48, 26, 2, 24, 0, 0]),
      Object.freeze([62, 18, 2, 15, 2, 16]),
      Object.freeze([76, 24, 4, 19, 0, 0]),
      Object.freeze([88, 18, 2, 14, 4, 15]),
      Object.freeze([110, 22, 4, 18, 2, 19]),
      Object.freeze([132, 20, 4, 16, 4, 17]),
      Object.freeze([154, 24, 6, 19, 2, 20]),
    ]),
    H: Object.freeze([
      null,
      Object.freeze([9, 17, 1, 9, 0, 0]),
      Object.freeze([16, 28, 1, 16, 0, 0]),
      Object.freeze([26, 22, 2, 13, 0, 0]),
      Object.freeze([36, 16, 4, 9, 0, 0]),
      Object.freeze([46, 22, 2, 11, 2, 12]),
      Object.freeze([60, 28, 4, 15, 0, 0]),
      Object.freeze([66, 26, 4, 13, 1, 14]),
      Object.freeze([86, 26, 4, 14, 2, 15]),
      Object.freeze([100, 24, 4, 12, 4, 13]),
      Object.freeze([122, 28, 6, 15, 2, 16]),
    ]),
  });

  // GF(256) lookup tables over primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGaloisTables() {
    let val = 1;
    for (let i = 0; i < 255; i += 1) {
      GF_EXP[i] = val;
      GF_LOG[val] = i;
      val <<= 1;
      if (val & 0x100) {
        val ^= 0x11d;
      }
    }
    for (let i = 255; i < 512; i += 1) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  const RS_GENERATOR_CACHE = Object.create(null);

  function gfMul(a, b) {
    if (a === 0 || b === 0) {
      return 0;
    }
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    if (RS_GENERATOR_CACHE[degree]) {
      return RS_GENERATOR_CACHE[degree];
    }
    let poly = new Uint8Array([1]);
    for (let i = 0; i < degree; i += 1) {
      const root = GF_EXP[i];
      const next = new Uint8Array(poly.length + 1);
      for (let j = 0; j < poly.length; j += 1) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    RS_GENERATOR_CACHE[degree] = poly;
    return poly;
  }

  function rsComputeRemainder(dataBlock, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < dataBlock.length; i += 1) {
      const factor = dataBlock[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j += 1) {
        rem[j] = rem[j + 1];
      }
      rem[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j += 1) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  /**
   * Pure JS UTF-8 encoder (handles ASCII, Latin-1/Dutch accents, BMP, surrogate pairs,
   * and replaces malformed lone surrogates with U+FFFD).
   */
  function utf8Bytes(text) {
    if (typeof text !== 'string' || text.length === 0) {
      return new Uint8Array(0);
    }
    const out = [];
    for (let i = 0; i < text.length; i += 1) {
      let cp = text.charCodeAt(i);
      if (cp >= 0xd800 && cp <= 0xdbff) {
        if (i + 1 < text.length) {
          const low = text.charCodeAt(i + 1);
          if (low >= 0xdc00 && low <= 0xdfff) {
            cp = 0x10000 + ((cp - 0xd800) << 10) + (low - 0xdc00);
            i += 1;
          } else {
            cp = 0xfffd;
          }
        } else {
          cp = 0xfffd;
        }
      } else if (cp >= 0xdc00 && cp <= 0xdfff) {
        cp = 0xfffd;
      }

      if (cp <= 0x7f) {
        out.push(cp);
      } else if (cp <= 0x7ff) {
        out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      } else if (cp <= 0xffff) {
        out.push(
          0xe0 | (cp >> 12),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      }
    }
    return new Uint8Array(out);
  }

  /**
   * ISO/IEC 18004 BCH(15, 5) format information with generator 0x537 and XOR mask 0x5412.
   */
  function computeFormatBits(ecl, mask) {
    if (typeof ecl !== 'string') {
      return 0;
    }
    const key = ecl.toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(ECL_INDICATOR, key)) {
      return 0;
    }
    if (!Number.isInteger(mask) || mask < 0 || mask > 7) {
      return 0;
    }
    const data = (ECL_INDICATOR[key] << 3) | mask;
    let rem = data << 10;
    for (let bit = 14; bit >= 10; bit -= 1) {
      if ((rem >> bit) & 1) {
        rem ^= 0x537 << (bit - 10);
      }
    }
    return (((data << 10) | rem) ^ 0x5412) & 0x7fff;
  }

  /**
   * ISO/IEC 18004 BCH(18, 6) version information with generator 0x1F25 for versions >= 7.
   */
  function computeVersionBits(version) {
    if (!Number.isInteger(version) || version < 7 || version > 40) {
      return 0;
    }
    let rem = version << 12;
    for (let bit = 17; bit >= 12; bit -= 1) {
      if ((rem >> bit) & 1) {
        rem ^= 0x1f25 << (bit - 12);
      }
    }
    return ((version << 12) | rem) & 0x3ffff;
  }

  function findVersionForPayload(byteLen, ecl, minVersion, maxVersion) {
    const table = EC_TABLES[ecl];
    for (let v = minVersion; v <= maxVersion; v += 1) {
      const totalDataCodewords = table[v][0];
      const cciBits = v <= 9 ? 8 : 16;
      const requiredBits = 4 + cciBits + byteLen * 8;
      if (requiredBits <= totalDataCodewords * 8) {
        return v;
      }
    }
    return 0;
  }

  function buildDataCodewords(payload, version, totalDataCodewords) {
    const totalBits = totalDataCodewords * 8;
    const bits = [];

    function pushBits(value, width) {
      for (let shift = width - 1; shift >= 0; shift -= 1) {
        bits.push((value >> shift) & 1);
      }
    }

    // Byte mode indicator (0100) + Character Count Indicator (8 bits V1-V9, 16 bits V10)
    pushBits(0x4, 4);
    pushBits(payload.length, version <= 9 ? 8 : 16);

    for (let i = 0; i < payload.length; i += 1) {
      pushBits(payload[i], 8);
    }

    // Terminator: up to 4 zero bits
    const terminatorLen = Math.min(4, totalBits - bits.length);
    for (let i = 0; i < terminatorLen; i += 1) {
      bits.push(0);
    }

    // Pad to byte boundary with zero bits
    while (bits.length % 8 !== 0) {
      bits.push(0);
    }

    const codewords = new Uint8Array(totalDataCodewords);
    let byteIndex = 0;
    for (let i = 0; i < bits.length; i += 8) {
      codewords[byteIndex] =
        (bits[i] << 7) |
        (bits[i + 1] << 6) |
        (bits[i + 2] << 5) |
        (bits[i + 3] << 4) |
        (bits[i + 4] << 3) |
        (bits[i + 5] << 2) |
        (bits[i + 6] << 1) |
        bits[i + 7];
      byteIndex += 1;
    }

    // Alternating pad codewords 0xEC, 0x11
    let padToggle = 0;
    while (byteIndex < totalDataCodewords) {
      codewords[byteIndex] = padToggle === 0 ? 0xec : 0x11;
      padToggle ^= 1;
      byteIndex += 1;
    }

    return codewords;
  }

  function interleaveCodewordsToBits(dataCodewords, version, ecSpec) {
    const ecPerBlock = ecSpec[1];
    const g1Blocks = ecSpec[2];
    const g1Data = ecSpec[3];
    const g2Blocks = ecSpec[4];
    const g2Data = ecSpec[5];

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1Blocks; i += 1) {
      const blk = dataCodewords.subarray(offset, offset + g1Data);
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeRemainder(blk, ecPerBlock));
      offset += g1Data;
    }
    for (let i = 0; i < g2Blocks; i += 1) {
      const blk = dataCodewords.subarray(offset, offset + g2Data);
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeRemainder(blk, ecPerBlock));
      offset += g2Data;
    }

    const totalBlocks = g1Blocks + g2Blocks;
    const totalCodewords = dataCodewords.length + totalBlocks * ecPerBlock;
    const remainderBits = REMAINDER_BITS[version];
    const bitStream = new Uint8Array(totalCodewords * 8 + remainderBits);
    let bitPos = 0;

    function writeByte(byteVal) {
      for (let shift = 7; shift >= 0; shift -= 1) {
        bitStream[bitPos] = (byteVal >> shift) & 1;
        bitPos += 1;
      }
    }

    const maxBlockLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxBlockLen; i += 1) {
      for (let b = 0; b < dataBlocks.length; b += 1) {
        if (i < dataBlocks[b].length) {
          writeByte(dataBlocks[b][i]);
        }
      }
    }

    for (let i = 0; i < ecPerBlock; i += 1) {
      for (let b = 0; b < ecBlocks.length; b += 1) {
        writeByte(ecBlocks[b][i]);
      }
    }

    // Trailing remainderBits are already initialized to 0 in Uint8Array.
    return bitStream;
  }

  function createFunctionMatrix(version, size) {
    const modules = new Uint8Array(size * size);
    const isFunction = new Uint8Array(size * size);

    function setFunc(r, c, dark) {
      const idx = r * size + c;
      modules[idx] = dark ? 1 : 0;
      isFunction[idx] = 1;
    }

    // 1. Finder patterns (7x7) + 1-module light separators
    const finderOrigins = [
      [0, 0],
      [0, size - 7],
      [size - 7, 0],
    ];
    for (let f = 0; f < finderOrigins.length; f += 1) {
      const r0 = finderOrigins[f][0];
      const c0 = finderOrigins[f][1];
      for (let dr = -1; dr <= 7; dr += 1) {
        const r = r0 + dr;
        if (r < 0 || r >= size) {
          continue;
        }
        for (let dc = -1; dc <= 7; dc += 1) {
          const c = c0 + dc;
          if (c < 0 || c >= size) {
            continue;
          }
          let dark = false;
          if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
            const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
            dark = dist !== 2;
          }
          setFunc(r, c, dark);
        }
      }
    }

    // 2. Timing patterns (row 6 and col 6 between separators)
    for (let i = 8; i < size - 8; i += 1) {
      const dark = i % 2 === 0;
      setFunc(6, i, dark);
      setFunc(i, 6, dark);
    }

    // 3. Alignment patterns (5x5), skipping the 3 corners overlapping finders
    const centers = ALIGNMENT_CENTERS[version];
    const lastIdx = centers.length - 1;
    for (let i = 0; i < centers.length; i += 1) {
      for (let j = 0; j < centers.length; j += 1) {
        if (
          (i === 0 && j === 0) ||
          (i === 0 && j === lastIdx) ||
          (i === lastIdx && j === 0)
        ) {
          continue;
        }
        const cy = centers[i];
        const cx = centers[j];
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(cy + dr, cx + dc, dist !== 1);
          }
        }
      }
    }

    // 4. Dark module at (4*version + 9, 8) === (size - 8, 8)
    setFunc(size - 8, 8, true);

    // 5. Reserve format information modules (populated after mask evaluation)
    for (let i = 0; i <= 8; i += 1) {
      if (i !== 6) {
        isFunction[8 * size + i] = 1;
        isFunction[i * size + 8] = 1;
      }
    }
    for (let i = size - 8; i < size; i += 1) {
      isFunction[8 * size + i] = 1;
      isFunction[i * size + 8] = 1;
    }

    // 6. Version information blocks for V7..V10 (both copies: top-right 6x3 & bottom-left 3x6)
    if (version >= 7) {
      const vBits = computeVersionBits(version);
      for (let i = 0; i < 18; i += 1) {
        const dark = ((vBits >> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFunc(a, b, dark);
        setFunc(b, a, dark);
      }
    }

    return { modules, isFunction };
  }

  function placeDataBits(modules, isFunction, size, bitStream) {
    let bitIdx = 0;
    let upward = true;

    for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
      if (rightCol === 6) {
        rightCol = 5;
      }
      for (let step = 0; step < size; step += 1) {
        const r = upward ? size - 1 - step : step;
        for (let offset = 0; offset < 2; offset += 1) {
          const c = rightCol - offset;
          const idx = r * size + c;
          if (isFunction[idx] === 0) {
            modules[idx] = bitIdx < bitStream.length ? bitStream[bitIdx] : 0;
            bitIdx += 1;
          }
        }
      }
      upward = !upward;
    }
  }

  function shouldInvertForMask(mask, r, c) {
    switch (mask) {
      case 0:
        return (r + c) % 2 === 0;
      case 1:
        return r % 2 === 0;
      case 2:
        return c % 3 === 0;
      case 3:
        return (r + c) % 3 === 0;
      case 4:
        return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5:
        return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7:
        return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default:
        return false;
    }
  }

  function writeFormatBits(modules, size, formatBits) {
    // Copy 1: around top-left finder (bit 0 at (0,8) .. bit 14 at (8,0))
    for (let i = 0; i <= 5; i += 1) {
      modules[i * size + 8] = (formatBits >> i) & 1;
    }
    modules[7 * size + 8] = (formatBits >> 6) & 1;
    modules[8 * size + 8] = (formatBits >> 7) & 1;
    modules[8 * size + 7] = (formatBits >> 8) & 1;
    for (let i = 9; i <= 14; i += 1) {
      modules[8 * size + (14 - i)] = (formatBits >> i) & 1;
    }

    // Copy 2: top-right horizontal (bit 0..7) & bottom-left vertical (bit 8..14)
    for (let i = 0; i <= 7; i += 1) {
      modules[8 * size + (size - 1 - i)] = (formatBits >> i) & 1;
    }
    for (let i = 8; i <= 14; i += 1) {
      modules[(size - 15 + i) * size + 8] = (formatBits >> i) & 1;
    }
    // Re-assert dark module at (size - 8, 8)
    modules[(size - 8) * size + 8] = 1;
  }

  function computePenaltyScore(modules, size) {
    let penalty = 0;

    // N1: Adjacent same-color runs >= 5 in rows and columns (+3 for 5, +1 each extra)
    for (let r = 0; r < size; r += 1) {
      let runColor = modules[r * size];
      let runLen = 1;
      for (let c = 1; c < size; c += 1) {
        const cur = modules[r * size + c];
        if (cur === runColor) {
          runLen += 1;
        } else {
          if (runLen >= 5) {
            penalty += runLen - 2;
          }
          runColor = cur;
          runLen = 1;
        }
      }
      if (runLen >= 5) {
        penalty += runLen - 2;
      }
    }

    for (let c = 0; c < size; c += 1) {
      let runColor = modules[c];
      let runLen = 1;
      for (let r = 1; r < size; r += 1) {
        const cur = modules[r * size + c];
        if (cur === runColor) {
          runLen += 1;
        } else {
          if (runLen >= 5) {
            penalty += runLen - 2;
          }
          runColor = cur;
          runLen = 1;
        }
      }
      if (runLen >= 5) {
        penalty += runLen - 2;
      }
    }

    // N2: 2x2 same-color blocks (+3 each)
    for (let r = 0; r < size - 1; r += 1) {
      const rowOff = r * size;
      const nextOff = (r + 1) * size;
      for (let c = 0; c < size - 1; c += 1) {
        const v = modules[rowOff + c];
        if (
          v === modules[rowOff + c + 1] &&
          v === modules[nextOff + c] &&
          v === modules[nextOff + c + 1]
        ) {
          penalty += 3;
        }
      }
    }

    // N3: Finder-like 1:1:3:1:1 pattern (1011101) with 4 light modules on either side (+40)
    const limit = size - 11;
    for (let r = 0; r < size; r += 1) {
      const base = r * size;
      for (let c = 0; c <= limit; c += 1) {
        const p = base + c;
        if (
          (modules[p] === 1 &&
            modules[p + 1] === 0 &&
            modules[p + 2] === 1 &&
            modules[p + 3] === 1 &&
            modules[p + 4] === 1 &&
            modules[p + 5] === 0 &&
            modules[p + 6] === 1 &&
            modules[p + 7] === 0 &&
            modules[p + 8] === 0 &&
            modules[p + 9] === 0 &&
            modules[p + 10] === 0) ||
          (modules[p] === 0 &&
            modules[p + 1] === 0 &&
            modules[p + 2] === 0 &&
            modules[p + 3] === 0 &&
            modules[p + 4] === 1 &&
            modules[p + 5] === 0 &&
            modules[p + 6] === 1 &&
            modules[p + 7] === 1 &&
            modules[p + 8] === 1 &&
            modules[p + 9] === 0 &&
            modules[p + 10] === 1)
        ) {
          penalty += 40;
        }
      }
    }

    for (let c = 0; c < size; c += 1) {
      for (let r = 0; r <= limit; r += 1) {
        const p = r * size + c;
        if (
          (modules[p] === 1 &&
            modules[p + size] === 0 &&
            modules[p + size * 2] === 1 &&
            modules[p + size * 3] === 1 &&
            modules[p + size * 4] === 1 &&
            modules[p + size * 5] === 0 &&
            modules[p + size * 6] === 1 &&
            modules[p + size * 7] === 0 &&
            modules[p + size * 8] === 0 &&
            modules[p + size * 9] === 0 &&
            modules[p + size * 10] === 0) ||
          (modules[p] === 0 &&
            modules[p + size] === 0 &&
            modules[p + size * 2] === 0 &&
            modules[p + size * 3] === 0 &&
            modules[p + size * 4] === 1 &&
            modules[p + size * 5] === 0 &&
            modules[p + size * 6] === 1 &&
            modules[p + size * 7] === 1 &&
            modules[p + size * 8] === 1 &&
            modules[p + size * 9] === 0 &&
            modules[p + size * 10] === 1)
        ) {
          penalty += 40;
        }
      }
    }

    // N4: Proportion of dark modules deviation from 50% in 5% increments (+10 per step)
    let darkCount = 0;
    const total = size * size;
    for (let i = 0; i < total; i += 1) {
      darkCount += modules[i];
    }
    const k = Math.floor(Math.abs(darkCount * 20 - total * 10) / total);
    penalty += k * 10;

    return penalty;
  }

  /**
   * Encode text into an ISO/IEC 18004 QR Code Model 2 symbol matrix (Versions 1..10, Byte mode).
   * Returns { version, ecl, size, mask, modules } or null when empty or exceeding capacity.
   */
  function encode(text, options) {
    if (typeof text !== 'string' || text.length === 0) {
      return null;
    }

    const opts = options && typeof options === 'object' ? options : {};
    const requestedEcl =
      opts.ecl === undefined || opts.ecl === null
        ? 'M'
        : typeof opts.ecl === 'string'
          ? opts.ecl.toUpperCase()
          : '';
    if (!Object.prototype.hasOwnProperty.call(EC_TABLES, requestedEcl)) {
      return null;
    }

    const minVersion =
      opts.minVersion === undefined ? MIN_SUPPORTED_VERSION : Number(opts.minVersion);
    const maxVersion =
      opts.maxVersion === undefined ? MAX_SUPPORTED_VERSION : Number(opts.maxVersion);
    if (
      !Number.isInteger(minVersion) ||
      !Number.isInteger(maxVersion) ||
      minVersion < MIN_SUPPORTED_VERSION ||
      maxVersion > MAX_SUPPORTED_VERSION ||
      minVersion > maxVersion
    ) {
      return null;
    }

    const strictEcl = opts.strictEcl === true;
    const payload = utf8Bytes(text);
    if (payload.length === 0) {
      return null;
    }

    let chosenEcl = requestedEcl;
    let version = findVersionForPayload(payload.length, chosenEcl, minVersion, maxVersion);
    if (version === 0 && requestedEcl === 'M' && !strictEcl) {
      chosenEcl = 'L';
      version = findVersionForPayload(payload.length, chosenEcl, minVersion, maxVersion);
    }
    if (version === 0) {
      return null;
    }

    const ecSpec = EC_TABLES[chosenEcl][version];
    const dataCodewords = buildDataCodewords(payload, version, ecSpec[0]);
    const bitStream = interleaveCodewordsToBits(dataCodewords, version, ecSpec);

    const size = 17 + 4 * version;
    const base = createFunctionMatrix(version, size);
    placeDataBits(base.modules, base.isFunction, size, bitStream);

    let bestMask = 0;
    let bestPenalty = Infinity;
    let bestModules = null;

    for (let mask = 0; mask < 8; mask += 1) {
      const candidate = new Uint8Array(base.modules);
      for (let r = 0; r < size; r += 1) {
        const rowOff = r * size;
        for (let c = 0; c < size; c += 1) {
          const idx = rowOff + c;
          if (base.isFunction[idx] === 0 && shouldInvertForMask(mask, r, c)) {
            candidate[idx] ^= 1;
          }
        }
      }
      writeFormatBits(candidate, size, computeFormatBits(chosenEcl, mask));
      const penalty = computePenaltyScore(candidate, size);
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestMask = mask;
        bestModules = candidate;
      }
    }

    return {
      version,
      ecl: chosenEcl,
      size,
      mask: bestMask,
      modules: bestModules,
    };
  }

  function escapeXmlAttr(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sanitizeSvgColor(color, fallback) {
    if (typeof color !== 'string') {
      return fallback;
    }
    const trimmed = color.trim();
    if (
      /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ||
      /^[a-zA-Z]{3,20}$/.test(trimmed)
    ) {
      return trimmed;
    }
    return fallback;
  }

  function sanitizeDimension(value, fallback, min, max) {
    if (value === undefined || value === null || typeof value === 'boolean') {
      return fallback;
    }
    const num = Number(value);
    if (!Number.isFinite(num)) {
      return fallback;
    }
    const rounded = Math.round(num);
    if (rounded < min || rounded > max) {
      return fallback;
    }
    return rounded;
  }

  /**
   * Render a crisp inline SVG QR code with horizontal run-length merged path geometry.
   * Returns '' if input cannot be encoded.
   */
  function renderSvg(text, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const encodeOpts = {
      ecl: opts.ecl === undefined ? 'M' : opts.ecl,
    };
    if (opts.minVersion !== undefined) {
      encodeOpts.minVersion = opts.minVersion;
    }
    if (opts.maxVersion !== undefined) {
      encodeOpts.maxVersion = opts.maxVersion;
    }
    if (opts.strictEcl !== undefined) {
      encodeOpts.strictEcl = opts.strictEcl;
    }

    const encoded = encode(text, encodeOpts);
    if (!encoded) {
      return '';
    }

    const pxSize = sanitizeDimension(opts.size, 180, 16, 2048);
    const quietZone = sanitizeDimension(opts.quietZone, 4, 0, 16);
    const fg = sanitizeSvgColor(opts.fg, '#1B1918');
    const bg = sanitizeSvgColor(opts.bg, '#FFFFFF');
    const ariaLabel =
      typeof opts.ariaLabel === 'string' && opts.ariaLabel.trim().length > 0
        ? opts.ariaLabel
        : 'QR-code';

    const gridSize = encoded.size;
    const viewSize = gridSize + quietZone * 2;
    const modules = encoded.modules;
    const segments = [];

    for (let r = 0; r < gridSize; r += 1) {
      const rowOff = r * gridSize;
      const y = r + quietZone;
      let c = 0;
      while (c < gridSize) {
        if (modules[rowOff + c] === 1) {
          const start = c;
          c += 1;
          while (c < gridSize && modules[rowOff + c] === 1) {
            c += 1;
          }
          const runLen = c - start;
          segments.push(
            'M' + (start + quietZone) + ' ' + y + 'h' + runLen + 'v1h-' + runLen + 'z'
          );
        } else {
          c += 1;
        }
      }
    }

    return (
      '<svg xmlns="' +
      SVG_NS +
      '" viewBox="0 0 ' +
      viewSize +
      ' ' +
      viewSize +
      '" width="' +
      pxSize +
      '" height="' +
      pxSize +
      '" shape-rendering="crispEdges" role="img" aria-label="' +
      escapeXmlAttr(ariaLabel) +
      '"><rect width="' +
      viewSize +
      '" height="' +
      viewSize +
      '" fill="' +
      bg +
      '"/><path d="' +
      segments.join('') +
      '" fill="' +
      fg +
      '"/></svg>'
    );
  }

  const api = Object.freeze({
    utf8Bytes,
    computeFormatBits,
    computeVersionBits,
    encode,
    renderSvg,
  });

  global.O365 = global.O365 || {};
  global.O365.QrSvg = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
