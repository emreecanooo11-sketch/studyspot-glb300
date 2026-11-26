(function (global) {
  'use strict';

  /**
   * Minimal zero-dependency ISO/IEC 18004 QR Code encoder (Byte mode, EC Level M, Versions 1-6).
   * Exposes window.StudySpotQR.toSVG(text, opts) and helpers for verification.
   */

  // EC Level M specifications for Versions 1..6 (all Group 1 blocks only)
  // [version, size, totalCodewords, dataCodewords, ecPerBlock, numBlocks, alignmentCoords, remainderBits]
  var VERSION_SPECS = [
    null,
    { version: 1, size: 21, totalCW: 26, dataCW: 16, ecPerBlock: 10, blocks: 1, align: [], rem: 0 },
    { version: 2, size: 25, totalCW: 44, dataCW: 28, ecPerBlock: 16, blocks: 1, align: [6, 18], rem: 7 },
    { version: 3, size: 29, totalCW: 70, dataCW: 44, ecPerBlock: 26, blocks: 1, align: [6, 22], rem: 7 },
    { version: 4, size: 33, totalCW: 100, dataCW: 64, ecPerBlock: 18, blocks: 2, align: [6, 26], rem: 7 },
    { version: 5, size: 37, totalCW: 134, dataCW: 86, ecPerBlock: 24, blocks: 2, align: [6, 30], rem: 7 },
    { version: 6, size: 41, totalCW: 172, dataCW: 108, ecPerBlock: 16, blocks: 4, align: [6, 34], rem: 7 }
  ];

  // GF(256) with primitive polynomial 0x11d (x^8 + x^4 + x^3 + x^2 + 1)
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) {
        x ^= 0x11d;
      }
    }
    for (var j = 255; j < 512; j++) {
      GF_EXP[j] = GF_EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    var poly = [1];
    for (var i = 0; i < degree; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var work = new Uint8Array(data.length + ecCount);
    work.set(data, 0);
    for (var i = 0; i < data.length; i++) {
      var coef = work[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          work[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return work.slice(data.length);
  }

  function toUtf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(text);
    }
    var utf8 = unescape(encodeURIComponent(text));
    var out = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) {
      out[i] = utf8.charCodeAt(i);
    }
    return out;
  }

  function selectVersion(byteLen) {
    for (var v = 1; v < VERSION_SPECS.length; v++) {
      var spec = VERSION_SPECS[v];
      // 4 bits mode + 8 bits byte length + 8 * byteLen <= dataCW * 8
      var maxBytes = spec.dataCW - 2; // floor((dataCW*8 - 12)/8) = dataCW - 2
      if (byteLen <= maxBytes) {
        return spec;
      }
    }
    throw new Error('QR payload too long (' + byteLen + ' bytes; max 106 bytes for Version 6 EC Level M)');
  }

  function encodeDataBits(bytes, spec) {
    var bits = [];
    function pushBits(val, count) {
      for (var i = count - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    }

    // Byte mode indicator: 0100
    pushBits(0b0100, 4);
    // Character count indicator: 8 bits for Versions 1..9 in Byte mode
    pushBits(bytes.length, 8);
    // Data bytes
    for (var i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    var totalDataBits = spec.dataCW * 8;
    // Terminator (up to 4 zero bits)
    var termBits = Math.min(4, totalDataBits - bits.length);
    pushBits(0, termBits);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) {
      bits.push(0);
    }

    // Pad bytes alternating 0xEC and 0x11
    var padBytes = [0xec, 0x11];
    var padIdx = 0;
    while (bits.length < totalDataBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    var dataCodewords = new Uint8Array(spec.dataCW);
    for (var c = 0; c < spec.dataCW; c++) {
      var byteVal = 0;
      for (var b = 0; b < 8; b++) {
        byteVal = (byteVal << 1) | bits[c * 8 + b];
      }
      dataCodewords[c] = byteVal;
    }
    return dataCodewords;
  }

  function buildCodewordsBitStream(dataCodewords, spec) {
    var numBlocks = spec.blocks;
    var blockDataLen = Math.floor(spec.dataCW / numBlocks);
    var dataBlocks = [];
    var ecBlocks = [];

    for (var b = 0; b < numBlocks; b++) {
      var start = b * blockDataLen;
      var slice = dataCodewords.slice(start, start + blockDataLen);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEC(slice, spec.ecPerBlock));
    }

    var interleaved = [];
    for (var i = 0; i < blockDataLen; i++) {
      for (var b1 = 0; b1 < numBlocks; b1++) {
        interleaved.push(dataBlocks[b1][i]);
      }
    }
    for (var j = 0; j < spec.ecPerBlock; j++) {
      for (var b2 = 0; b2 < numBlocks; b2++) {
        interleaved.push(ecBlocks[b2][j]);
      }
    }

    var bitStream = [];
    for (var k = 0; k < interleaved.length; k++) {
      var cw = interleaved[k];
      for (var bit = 7; bit >= 0; bit--) {
        bitStream.push((cw >>> bit) & 1);
      }
    }
    for (var r = 0; r < spec.rem; r++) {
      bitStream.push(0);
    }
    return bitStream;
  }

  function createMatrix(size) {
    var modules = new Array(size);
    var isFunc = new Array(size);
    for (var r = 0; r < size; r++) {
      modules[r] = new Uint8Array(size);
      isFunc[r] = new Uint8Array(size);
    }
    return { size: size, modules: modules, isFunc: isFunc };
  }

  function setFunc(grid, r, c, dark) {
    if (r < 0 || r >= grid.size || c < 0 || c >= grid.size) return;
    grid.modules[r][c] = dark ? 1 : 0;
    grid.isFunc[r][c] = 1;
  }

  function placeFinderAndSeparator(grid, top, left) {
    for (var dr = -1; dr <= 7; dr++) {
      for (var dc = -1; dc <= 7; dc++) {
        var r = top + dr;
        var c = left + dc;
        if (r < 0 || r >= grid.size || c < 0 || c >= grid.size) continue;
        var isDark =
          dr >= 0 &&
          dr <= 6 &&
          dc >= 0 &&
          dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(grid, r, c, isDark);
      }
    }
  }

  function placeAlignment(grid, centerR, centerC) {
    for (var dr = -2; dr <= 2; dr++) {
      for (var dc = -2; dc <= 2; dc++) {
        var dist = Math.max(Math.abs(dr), Math.abs(dc));
        setFunc(grid, centerR + dr, centerC + dc, dist !== 1);
      }
    }
  }

  function placeFunctionPatterns(grid, spec) {
    var size = grid.size;
    // 3 finder patterns + separators
    placeFinderAndSeparator(grid, 0, 0);
    placeFinderAndSeparator(grid, 0, size - 7);
    placeFinderAndSeparator(grid, size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      var dark = i % 2 === 0;
      setFunc(grid, 6, i, dark);
      setFunc(grid, i, 6, dark);
    }

    // Alignment patterns
    var coords = spec.align;
    for (var a = 0; a < coords.length; a++) {
      for (var b = 0; b < coords.length; b++) {
        var r = coords[a];
        var c = coords[b];
        if ((r <= 8 && c <= 8) || (r <= 8 && c >= size - 9) || (r >= size - 9 && c <= 8)) {
          continue;
        }
        placeAlignment(grid, r, c);
      }
    }

    // Dark module
    setFunc(grid, size - 8, 8, true);

    // Reserve format information areas (will be written after masking)
    for (var k = 0; k < 9; k++) {
      if (k !== 6) {
        setFunc(grid, 8, k, false);
        setFunc(grid, k, 8, false);
      }
    }
    for (var m = size - 8; m < size; m++) {
      setFunc(grid, 8, m, false);
    }
    for (var n = size - 7; n < size; n++) {
      setFunc(grid, n, 8, false);
    }
  }

  function placeDataBits(grid, bitStream) {
    var size = grid.size;
    var bitIdx = 0;
    var dir = -1; // -1 = upward, +1 = downward
    var col = size - 1;

    while (col > 0) {
      if (col === 6) {
        col--;
      }
      var row = dir === -1 ? size - 1 : 0;
      while (row >= 0 && row < size) {
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (!grid.isFunc[row][c]) {
            grid.modules[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          }
        }
        row += dir;
      }
      dir = -dir;
      col -= 2;
    }
  }

  function maskCondition(maskId, r, c) {
    switch (maskId) {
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

  function computeFormatBits(maskId) {
    // EC Level M indicator is 00 (0), maskId is 0..7
    var data = (0 << 3) | maskId;
    var rem = data << 10;
    var poly = 0x537; // x^10 + x^8 + x^5 + x^4 + x^2 + x + 1
    for (var i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) {
        rem ^= poly << (i - 10);
      }
    }
    var format = ((data << 10) | rem) ^ 0x5412;
    return format;
  }

  function applyMaskAndFormat(baseGrid, maskId) {
    var size = baseGrid.size;
    var grid = createMatrix(size);
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        grid.isFunc[r][c] = baseGrid.isFunc[r][c];
        var val = baseGrid.modules[r][c];
        if (!grid.isFunc[r][c] && maskCondition(maskId, r, c)) {
          val ^= 1;
        }
        grid.modules[r][c] = val;
      }
    }

    var fmt = computeFormatBits(maskId);
    function fmtBit(i) {
      return (fmt >>> i) & 1;
    }

    // Top-left format copy (bits 14..0)
    var tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (var i = 0; i < 15; i++) {
      var bit = fmtBit(14 - i);
      grid.modules[tlCoords[i][0]][tlCoords[i][1]] = bit;
    }

    // Bottom-left (bits 14..8) & Top-right (bits 7..0) format copy
    for (var j = 0; j < 7; j++) {
      grid.modules[size - 1 - j][8] = fmtBit(14 - j);
    }
    for (var k = 0; k < 8; k++) {
      grid.modules[8][size - 8 + k] = fmtBit(7 - k);
    }

    return grid;
  }

  function evaluatePenalty(grid) {
    var size = grid.size;
    var m = grid.modules;
    var score = 0;

    // Rule 1: 5+ consecutive same-color modules in row/col
    for (var r = 0; r < size; r++) {
      var rowRun = 1;
      var colRun = 1;
      for (var i = 1; i < size; i++) {
        if (m[r][i] === m[r][i - 1]) {
          rowRun++;
        } else {
          if (rowRun >= 5) score += 3 + (rowRun - 5);
          rowRun = 1;
        }
        if (m[i][r] === m[i - 1][r]) {
          colRun++;
        } else {
          if (colRun >= 5) score += 3 + (colRun - 5);
          colRun = 1;
        }
      }
      if (rowRun >= 5) score += 3 + (rowRun - 5);
      if (colRun >= 5) score += 3 + (colRun - 5);
    }

    // Rule 2: 2x2 same-color blocks
    for (var r2 = 0; r2 < size - 1; r2++) {
      for (var c2 = 0; c2 < size - 1; c2++) {
        var v = m[r2][c2];
        if (v === m[r2][c2 + 1] && v === m[r2 + 1][c2] && v === m[r2 + 1][c2 + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3: 1011101 with 0000 on either side
    function checkFinderLike(arr) {
      var hits = 0;
      for (var i = 0; i <= arr.length - 11; i++) {
        // 00001011101
        if (
          arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 &&
          arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1
        ) {
          hits++;
        }
        // 10111010000
        if (
          arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 &&
          arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 &&
          arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0
        ) {
          hits++;
        }
      }
      return hits * 40;
    }

    var colBuf = new Uint8Array(size);
    for (var r3 = 0; r3 < size; r3++) {
      score += checkFinderLike(m[r3]);
      for (var c3 = 0; c3 < size; c3++) {
        colBuf[c3] = m[c3][r3];
      }
      score += checkFinderLike(colBuf);
    }

    // Rule 4: Dark module proportion
    var darkCount = 0;
    for (var r4 = 0; r4 < size; r4++) {
      for (var c4 = 0; c4 < size; c4++) {
        if (m[r4][c4]) darkCount++;
      }
    }
    var percent = (darkCount * 100) / (size * size);
    var prev5 = Math.floor(percent / 5) * 5;
    var next5 = Math.ceil(percent / 5) * 5;
    score += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;

    return score;
  }

  function encodeMatrix(text) {
    var bytes = toUtf8Bytes(String(text || ''));
    var spec = selectVersion(bytes.length);
    var dataCW = encodeDataBits(bytes, spec);
    var bitStream = buildCodewordsBitStream(dataCW, spec);

    var baseGrid = createMatrix(spec.size);
    placeFunctionPatterns(baseGrid, spec);
    placeDataBits(baseGrid, bitStream);

    var bestGrid = null;
    var bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var masked = applyMaskAndFormat(baseGrid, mask);
      var penalty = evaluatePenalty(masked);
      if (penalty < bestScore) {
        bestScore = penalty;
        bestGrid = masked;
      }
    }
    return { version: spec.version, size: spec.size, modules: bestGrid.modules };
  }

  function escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function toSVG(text, opts) {
    var options = opts || {};
    var size = typeof options.size === 'number' ? options.size : 180;
    var margin = typeof options.margin === 'number' ? options.margin : 4;
    var dark = options.dark || '#0f172a';
    var light = options.light || '#ffffff';
    var ariaLabel = options.ariaLabel || ('QR code for ' + String(text || ''));

    var encoded = encodeMatrix(text);
    var moduleCount = encoded.size;
    var total = moduleCount + margin * 2;
    var modules = encoded.modules;

    var parts = [];
    for (var r = 0; r < moduleCount; r++) {
      var c = 0;
      while (c < moduleCount) {
        if (modules[r][c]) {
          var run = 1;
          while (c + run < moduleCount && modules[r][c + run]) {
            run++;
          }
          parts.push('M' + (c + margin) + ',' + (r + margin) + 'h' + run + 'v1h-' + run + 'z');
          c += run;
        } else {
          c++;
        }
      }
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      total +
      ' ' +
      total +
      '" width="' +
      size +
      '" height="' +
      size +
      '" shape-rendering="crispEdges" role="img" aria-label="' +
      escapeAttr(ariaLabel) +
      '">' +
      '<rect width="' +
      total +
      '" height="' +
      total +
      '" fill="' +
      escapeAttr(light) +
      '"/>' +
      '<path d="' +
      parts.join('') +
      '" fill="' +
      escapeAttr(dark) +
      '"/>' +
      '</svg>'
    );
  }

  var api = {
    toSVG: toSVG,
    encodeMatrix: encodeMatrix
  };

  if (typeof global !== 'undefined') {
    global.StudySpotQR = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
