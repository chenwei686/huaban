const COLORS = [
  '#FF0000', '#FF8C00', '#FFD700', '#32CD32', '#1E90FF', '#9B59B6',
  '#FF69B4', '#8B4513', '#000000', '#FFFFFF'
];

export function createColorPicker(container, onSelect) {
  container.innerHTML = '';
  var _overlay = null;
  var _hue = 0;
  var _sat = 100;
  var _light = 50;
  var _hueCanvas = null;
  var _lightCanvas = null;
  var _hueDragging = false;
  var _lightDragging = false;

  // Preset swatches
  COLORS.forEach(function (color, i) {
    var swatch = document.createElement('div');
    swatch.className = 'color-swatch' + (i === 0 ? ' active' : '');
    swatch.style.background = color;
    if (color === '#FFFFFF') {
      swatch.style.border = '2px solid #ddd';
    }
    swatch.addEventListener('click', function () {
      container.querySelectorAll('.color-swatch').forEach(function (s) { s.classList.remove('active'); });
      swatch.classList.add('active');
      onSelect(color);
      closePicker();
    });
    container.appendChild(swatch);
  });

  // More colors button
  var moreBtn = document.createElement('div');
  moreBtn.className = 'color-wheel-btn';
  moreBtn.title = '更多颜色';
  moreBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><defs><linearGradient id="rb"><stop offset="0%" stop-color="#f00"/><stop offset="17%" stop-color="#ff0"/><stop offset="33%" stop-color="#0f0"/><stop offset="50%" stop-color="#0ff"/><stop offset="67%" stop-color="#00f"/><stop offset="83%" stop-color="#f0f"/><stop offset="100%" stop-color="#f00"/></linearGradient></defs><rect x="3" y="10" width="18" height="4" rx="2" fill="url(#rb)"/></svg>';
  moreBtn.addEventListener('click', function () {
    if (_overlay && !_overlay.classList.contains('hidden')) {
      closePicker();
    } else {
      openPicker();
    }
  });
  container.appendChild(moreBtn);

  function openPicker() {
    if (!_overlay) buildPicker();
    drawHueBar();
    drawLightBar();
    _overlay.classList.remove('hidden');
  }

  function closePicker() {
    if (_overlay) {
      _overlay.classList.add('hidden');
      _hueDragging = false;
      _lightDragging = false;
    }
  }

  function buildPicker() {
    _overlay = document.createElement('div');
    _overlay.className = 'color-picker-overlay hidden';

    var panel = document.createElement('div');
    panel.className = 'color-picker-panel';

    // Hue bar
    var hueWrap = document.createElement('div');
    hueWrap.className = 'color-bar-wrap';
    var hueLabel = document.createElement('div');
    hueLabel.className = 'color-bar-label';
    hueLabel.textContent = '色相';
    _hueCanvas = document.createElement('canvas');
    _hueCanvas.className = 'color-bar-canvas';
    _hueCanvas.width = 280;
    _hueCanvas.height = 30;
    hueWrap.appendChild(hueLabel);
    hueWrap.appendChild(_hueCanvas);

    // Lightness bar
    var lightWrap = document.createElement('div');
    lightWrap.className = 'color-bar-wrap';
    var lightLabel = document.createElement('div');
    lightLabel.className = 'color-bar-label';
    lightLabel.textContent = '明暗';
    _lightCanvas = document.createElement('canvas');
    _lightCanvas.className = 'color-bar-canvas';
    _lightCanvas.width = 280;
    _lightCanvas.height = 30;
    lightWrap.appendChild(lightLabel);
    lightWrap.appendChild(_lightCanvas);

    // Preview + confirm
    var previewRow = document.createElement('div');
    previewRow.className = 'color-picker-preview-row';
    var previewBox = document.createElement('div');
    previewBox.className = 'color-picker-preview';
    var previewColor = document.createElement('div');
    previewColor.className = 'color-picker-preview-color';
    previewBox.appendChild(previewColor);
    var doneBtn = document.createElement('button');
    doneBtn.className = 'color-picker-done';
    doneBtn.textContent = '确定';
    previewRow.appendChild(previewBox);
    previewRow.appendChild(doneBtn);

    panel.appendChild(hueWrap);
    panel.appendChild(lightWrap);
    panel.appendChild(previewRow);
    _overlay.appendChild(panel);
    document.body.appendChild(_overlay);

    function updatePreview() {
      var hex = hslToHex(_hue, _sat, _light);
      previewColor.style.background = hex;
    }

    function emitColor() {
      var hex = hslToHex(_hue, _sat, _light);
      previewColor.style.background = hex;
      onSelect(hex);
    }

    doneBtn.addEventListener('click', function () {
      emitColor();
      closePicker();
    });

    // ---- Hue bar events ----
    function pickHue(clientX) {
      var rect = _hueCanvas.getBoundingClientRect();
      var x = clientX - rect.left;
      var ratio = Math.max(0, Math.min(1, x / rect.width));
      _hue = ratio * 360;
      drawHueBar();
      drawLightBar();
      emitColor();
    }

    _hueCanvas.addEventListener('mousedown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      _hueDragging = true;
      pickHue(e.clientX);
    });
    _hueCanvas.addEventListener('touchstart', function (e) {
      e.preventDefault();
      e.stopPropagation();
      _hueDragging = true;
      pickHue(e.touches[0].clientX);
    }, { passive: false });

    // ---- Lightness bar events ----
    function pickLight(clientX) {
      var rect = _lightCanvas.getBoundingClientRect();
      var x = clientX - rect.left;
      var ratio = Math.max(0, Math.min(1, x / rect.width));
      _light = 5 + ratio * 90; // 5-95 range
      drawLightBar();
      emitColor();
    }

    _lightCanvas.addEventListener('mousedown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      _lightDragging = true;
      pickLight(e.clientX);
    });
    _lightCanvas.addEventListener('touchstart', function (e) {
      e.preventDefault();
      e.stopPropagation();
      _lightDragging = true;
      pickLight(e.touches[0].clientX);
    }, { passive: false });

    // ---- Global move/end ----
    document.addEventListener('mousemove', function (e) {
      if (_hueDragging) pickHue(e.clientX);
      if (_lightDragging) pickLight(e.clientX);
    });
    document.addEventListener('touchmove', function (e) {
      if (_hueDragging) { e.preventDefault(); pickHue(e.touches[0].clientX); }
      if (_lightDragging) { e.preventDefault(); pickLight(e.touches[0].clientX); }
    }, { passive: false });
    document.addEventListener('mouseup', function () {
      _hueDragging = false;
      _lightDragging = false;
    });
    document.addEventListener('touchend', function () {
      _hueDragging = false;
      _lightDragging = false;
    });

    // Close on backdrop click
    _overlay.addEventListener('mousedown', function (e) {
      if (e.target === _overlay) closePicker();
    });
    _overlay.addEventListener('touchstart', function (e) {
      if (e.target === _overlay) closePicker();
    }, { passive: true });

    drawHueBar();
    drawLightBar();
    updatePreview();
  }

  function drawHueBar() {
    var canvas = _hueCanvas;
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Rainbow gradient
    var grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#ff0000');
    grad.addColorStop(0.17, '#ffff00');
    grad.addColorStop(0.33, '#00ff00');
    grad.addColorStop(0.5, '#00ffff');
    grad.addColorStop(0.67, '#0000ff');
    grad.addColorStop(0.83, '#ff00ff');
    grad.addColorStop(1, '#ff0000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Indicator
    var ix = (_hue / 360) * w;
    ctx.beginPath();
    ctx.arc(ix, h / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#333333';
    ctx.stroke();
    // Fill center with selected hue
    ctx.beginPath();
    ctx.arc(ix, h / 2, 5, 0, Math.PI * 2);
    var hueHex = hslToHex(_hue, 100, 50);
    ctx.fillStyle = hueHex;
    ctx.fill();
  }

  function drawLightBar() {
    var canvas = _lightCanvas;
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    var darkHex = hslToHex(_hue, 100, 5);
    var midHex = hslToHex(_hue, 100, 50);
    var lightHex = hslToHex(_hue, 100, 95);

    var grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, darkHex);
    grad.addColorStop(0.5, midHex);
    grad.addColorStop(1, lightHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Indicator
    var ratio = (_light - 5) / 90;
    var ix = ratio * w;
    ctx.beginPath();
    ctx.arc(ix, h / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#333333';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ix, h / 2, 5, 0, Math.PI * 2);
    ctx.fillStyle = hslToHex(_hue, 100, _light);
    ctx.fill();
  }

  function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;

    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  return COLORS[0];
}
