(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const A4_WIDTH_MM = 210;
  const A4_HEIGHT_MM = 297;
  const PADDING_MM = 15;
  const DEFAULT_FONT_SIZE = 24;

  const textInput = document.getElementById('textInput');
  const layerCountInput = document.getElementById('layerCount');
  const strokeWidthInput = document.getElementById('strokeWidth');
  const color1Input = document.getElementById('color1');
  const color2Input = document.getElementById('color2');
  const color1Hex = document.getElementById('color1Hex');
  const color2Hex = document.getElementById('color2Hex');
  const fillColorInput = document.getElementById('fillColor');
  const fillColorHex = document.getElementById('fillColorHex');
  const bgColorInput = document.getElementById('bgColor');
  const transparentBgCheckbox = document.getElementById('transparentBg');
  const pathInput = document.getElementById('pathInput');
  const fontSelect = document.getElementById('fontSelect');
  const fontFileInput = document.getElementById('fontFile');
  const fontFileNameEl = document.getElementById('fontFileName');
  const fontUploadRow = document.getElementById('fontUploadRow');
  const svg = document.getElementById('strokeSvg');
  const a4Container = document.getElementById('a4Container');

  var customFontFamily = null;
  var customFontUrl = null;
  var customFontDataUrl = null;
  var customFontStyleEl = null;

  function syncColorToHex(colorInput, hexInput) {
    if (!colorInput || !hexInput) return;
    hexInput.value = colorInput.value;
  }
  function syncHexToColor(hexInput, colorInput) {
    if (!hexInput || !colorInput) return;
    const v = hexInput.value.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(v)) {
      colorInput.value = v;
    }
  }

  color1Input.addEventListener('input', () => syncColorToHex(color1Input, color1Hex));
  color2Input.addEventListener('input', () => syncColorToHex(color2Input, color2Hex));
  fillColorInput.addEventListener('input', () => syncColorToHex(fillColorInput, fillColorHex));
  color1Hex.addEventListener('input', () => syncHexToColor(color1Hex, color1Input));
  color2Hex.addEventListener('input', () => syncHexToColor(color2Hex, color2Input));
  fillColorHex.addEventListener('input', () => syncHexToColor(fillColorHex, fillColorInput));

  function getColor1() {
    return color1Input.value;
  }
  function getColor2() {
    return color2Input.value;
  }
  function getFillColor() {
    return fillColorInput.value;
  }
  function getBgColor() {
    return bgColorInput.value;
  }

  bgColorInput.addEventListener('input', render);
  transparentBgCheckbox.addEventListener('change', render);
  pathInput.addEventListener('input', render);
  pathInput.addEventListener('change', render);
  textInput.addEventListener('input', render);
  textInput.addEventListener('change', render);
  layerCountInput.addEventListener('input', render);
  layerCountInput.addEventListener('change', render);
  strokeWidthInput.addEventListener('input', render);
  strokeWidthInput.addEventListener('change', render);
  color1Input.addEventListener('input', render);
  color2Input.addEventListener('input', render);
  color1Hex.addEventListener('change', () => { syncHexToColor(color1Hex, color1Input); render(); });
  color2Hex.addEventListener('change', () => { syncHexToColor(color2Hex, color2Input); render(); });
  fillColorInput.addEventListener('input', render);
  fillColorHex.addEventListener('change', () => { syncHexToColor(fillColorHex, fillColorInput); render(); });
  fontSelect.addEventListener('change', onFontSelectChange);
  fontFileInput.addEventListener('change', onFontFileChange);

  function isTransparentBg() {
    return transparentBgCheckbox && transparentBgCheckbox.checked;
  }

  function getFontFormat(filename) {
    const ext = (filename || '').split('.').pop().toLowerCase();
    if (ext === 'ttf') return { mime: 'font/ttf', format: 'truetype' };
    if (ext === 'otf') return { mime: 'font/opentype', format: 'opentype' };
    if (ext === 'woff') return { mime: 'font/woff', format: 'woff' };
    if (ext === 'woff2') return { mime: 'font/woff2', format: 'woff2' };
    return { mime: 'font/ttf', format: 'truetype' };
  }

  function arrayBufferToBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var binary = '';
    for (var i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function onFontSelectChange() {
    if (fontUploadRow) fontUploadRow.classList.toggle('visible', fontSelect.value === 'custom');
    render();
  }

  function onFontFileChange() {
    var file = fontFileInput && fontFileInput.files && fontFileInput.files[0];
    if (!file) {
      customFontFamily = null;
      customFontUrl = null;
      customFontDataUrl = null;
      if (customFontStyleEl && customFontStyleEl.parentNode) customFontStyleEl.parentNode.removeChild(customFontStyleEl);
      customFontStyleEl = null;
      if (fontFileNameEl) fontFileNameEl.textContent = '';
      render();
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var arr = reader.result;
      var blob = new Blob([arr], { type: getFontFormat(file.name).mime });
      var url = URL.createObjectURL(blob);
      if (customFontUrl) URL.revokeObjectURL(customFontUrl);
      customFontUrl = url;
      var base64 = arrayBufferToBase64(arr);
      var fmt = getFontFormat(file.name);
      customFontDataUrl = 'data:' + fmt.mime + ';base64,' + base64;
      var familyName = 'CustomFont';
      if (customFontStyleEl && customFontStyleEl.parentNode) customFontStyleEl.parentNode.removeChild(customFontStyleEl);
      customFontStyleEl = document.createElement('style');
      customFontStyleEl.textContent = '@font-face { font-family: "' + familyName + '"; src: url("' + customFontDataUrl + '") format("' + fmt.format + '"); }';
      document.head.appendChild(customFontStyleEl);
      customFontFamily = familyName;
      if (fontFileNameEl) fontFileNameEl.textContent = file.name;
      fontSelect.value = 'custom';
      if (fontUploadRow) fontUploadRow.classList.add('visible');
      render();
    };
    reader.readAsArrayBuffer(file);
  }

  function getSelectedFontFamily() {
    if (fontSelect.value === 'custom' && customFontFamily) return customFontFamily;
    if (fontSelect.value === 'custom') return 'sans-serif';
    return fontSelect.value || 'sans-serif';
  }

  function setBackground() {
    if (isTransparentBg()) {
      a4Container.style.backgroundColor = 'transparent';
      a4Container.classList.add('transparent-bg');
    } else {
      a4Container.style.backgroundColor = getBgColor();
      a4Container.classList.remove('transparent-bg');
    }
  }

  function parsePathData(raw) {
    const s = (raw || '').trim();
    const dMatch = s.match(/\bd\s*=\s*["']([^"']+)["']/);
    if (dMatch) return dMatch[1].trim();
    if (/^[MLHVCSQTAZmlhvcsqtaz0-9\s.,\-]/.test(s)) return s;
    return '';
  }

  function getPathBBox(pathD) {
    const tmp = document.createElementNS(SVG_NS, 'svg');
    tmp.setAttribute('width', '1');
    tmp.setAttribute('height', '1');
    tmp.style.position = 'absolute';
    tmp.style.left = '-9999px';
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathD);
    tmp.appendChild(path);
    document.body.appendChild(tmp);
    const bbox = path.getBBox();
    document.body.removeChild(tmp);
    return bbox;
  }

  function render() {
    setBackground();
    const text = (textInput.value || '').trim();
    const pathData = parsePathData(pathInput ? pathInput.value : '');
    const hasText = text.length > 0;
    const lines = hasText ? text.split(/\r?\n/).filter(function (l) { return l.length > 0; }) : [];
    const hasPath = pathData.length > 0;
    const layerCount = Math.max(0, Math.min(50, parseInt(layerCountInput.value, 10) || 0));
    const strokeWidthPerLayer = Math.max(0.5, parseFloat(strokeWidthInput.value) || 2);
    const fillColor = getFillColor();
    const c1 = getColor1();
    const c2 = getColor2();
    const strokeWidthMm = strokeWidthPerLayer * 0.8;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const contentWidth = A4_WIDTH_MM - 2 * PADDING_MM;
    const contentHeight = A4_HEIGHT_MM - 2 * PADDING_MM;
    const centerX = A4_WIDTH_MM / 2;
    const centerY = A4_HEIGHT_MM / 2;

    if (!hasText && !hasPath) {
      const t = document.createElementNS(SVG_NS, 'text');
      t.setAttribute('x', centerX);
      t.setAttribute('y', centerY);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('dominant-baseline', 'middle');
      t.setAttribute('fill', '#666');
      t.setAttribute('font-size', '8');
      t.textContent = 'Enter text or paste an SVG path';
      svg.appendChild(t);
      return;
    }

    const contentBlocks = [];
    if (hasText && lines.length > 0) {
      const fontSize = Math.min(DEFAULT_FONT_SIZE, contentWidth / 6, contentHeight / 6);
      const lineHeight = fontSize * 1.2;
      const startY = lines.length <= 1 ? 0 : -((lines.length - 1) / 2) * lineHeight;
      const textEl = document.createElementNS(SVG_NS, 'text');
      textEl.setAttribute('text-anchor', 'middle');
      textEl.setAttribute('font-size', fontSize);
      textEl.setAttribute('font-weight', 'bold');
      textEl.setAttribute('font-family', getSelectedFontFamily());
      textEl.setAttribute('x', 0);
      textEl.setAttribute('y', startY);
      lines.forEach(function (line, i) {
        const tspan = document.createElementNS(SVG_NS, 'tspan');
        tspan.setAttribute('x', 0);
        tspan.setAttribute('dy', i === 0 ? 0 : lineHeight);
        tspan.textContent = line;
        textEl.appendChild(tspan);
      });
      contentBlocks.push({ type: 'text', el: textEl, height: lines.length * lineHeight });
    }

    if (hasPath) {
      let bbox;
      try {
        bbox = getPathBBox(pathData);
      } catch (e) {
        const t = document.createElementNS(SVG_NS, 'text');
        t.setAttribute('x', centerX);
        t.setAttribute('y', centerY);
        t.setAttribute('text-anchor', 'middle');
        t.setAttribute('dominant-baseline', 'middle');
        t.setAttribute('fill', '#c00');
        t.setAttribute('font-size', '6');
        t.textContent = 'Invalid path data';
        svg.appendChild(t);
        return;
      }
      const pathEl = document.createElementNS(SVG_NS, 'path');
      pathEl.setAttribute('d', pathData);
      const w = bbox.width || 1;
      const h = bbox.height || 1;
      const pathHeight = h;
      contentBlocks.push({
        type: 'path',
        el: pathEl,
        bbox: bbox,
        height: pathHeight
      });
    }

    const totalHeight = contentBlocks.reduce(function (sum, b) { return sum + b.height; }, 0);
    const gap = 8;
    const startOffsetY = totalHeight > 0 ? -totalHeight / 2 - (contentBlocks.length - 1) * (gap / 2) : 0;
    let currentY = startOffsetY;

    contentBlocks.forEach(function (block) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('transform', `translate(${centerX}, ${centerY})`);

      if (block.type === 'text') {
        const textEl = block.el;
        g.setAttribute('transform', `translate(${centerX}, ${centerY + currentY})`);
        currentY += block.height + gap;

        for (let i = layerCount; i >= 1; i--) {
          const strokeEl = textEl.cloneNode(true);
          strokeEl.setAttribute('fill', 'none');
          strokeEl.setAttribute('stroke', (layerCount - i) % 2 === 0 ? c1 : c2);
          strokeEl.setAttribute('stroke-width', (i * strokeWidthMm).toFixed(2));
          strokeEl.setAttribute('stroke-linejoin', 'round');
          strokeEl.setAttribute('stroke-linecap', 'round');
          g.appendChild(strokeEl);
        }
        const fillEl = textEl.cloneNode(true);
        fillEl.setAttribute('fill', fillColor);
        fillEl.setAttribute('stroke', 'none');
        g.appendChild(fillEl);
      } else {
        const pathEl = block.el;
        const bbox = block.bbox;
        const cx = bbox.x + bbox.width / 2;
        const cy = bbox.y + bbox.height / 2;
        g.setAttribute('transform', `translate(${centerX}, ${centerY + currentY}) translate(${-cx}, ${-cy})`);
        currentY += block.height + gap;

        for (let i = layerCount; i >= 1; i--) {
          const strokePath = pathEl.cloneNode(true);
          strokePath.setAttribute('fill', 'none');
          strokePath.setAttribute('stroke', (layerCount - i) % 2 === 0 ? c1 : c2);
          strokePath.setAttribute('stroke-width', (i * strokeWidthMm).toFixed(2));
          strokePath.setAttribute('stroke-linejoin', 'round');
          strokePath.setAttribute('stroke-linecap', 'round');
          g.appendChild(strokePath);
        }
        const fillPath = pathEl.cloneNode(true);
        fillPath.setAttribute('fill', fillColor);
        fillPath.setAttribute('stroke', 'none');
        g.appendChild(fillPath);
      }

      svg.appendChild(g);
    });
  }

  function getExportSvgString() {
    const vb = svg.getAttribute('viewBox') || '0 0 210 297';
    const transparent = isTransparentBg();
    let inner = '';
    if (getSelectedFontFamily() === 'CustomFont' && customFontDataUrl) {
      var fmt = 'truetype';
      if (customFontDataUrl.indexOf('woff2') !== -1) fmt = 'woff2';
      else if (customFontDataUrl.indexOf('woff') !== -1) fmt = 'woff';
      else if (customFontDataUrl.indexOf('opentype') !== -1) fmt = 'opentype';
      inner += '<defs><style type="text/css"><![CDATA[@font-face{font-family:"CustomFont";src:url("' + customFontDataUrl + '") format("' + fmt + '");}]]></style></defs>';
    }
    if (!transparent) {
      inner += '<rect width="210" height="297" fill="' + getBgColor() + '"/>';
    }
    inner += svg.innerHTML;
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="210mm" height="297mm">' + inner + '</svg>';
  }

  function downloadSvg() {
    const blob = new Blob([getExportSvgString()], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'layered-strokes.svg';
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPng() {
    const scale = 4;
    const w = 210 * scale;
    const h = 297 * scale;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!isTransparentBg()) {
      ctx.fillStyle = getBgColor();
      ctx.fillRect(0, 0, w, h);
    }
    const svgString = getExportSvgString();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = function () {
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const link = document.createElement('a');
      link.download = 'layered-strokes.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  document.getElementById('downloadSvg').addEventListener('click', downloadSvg);
  document.getElementById('downloadPng').addEventListener('click', downloadPng);

  onFontSelectChange();
  render();
})();
