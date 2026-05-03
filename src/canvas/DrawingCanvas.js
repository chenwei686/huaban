export class DrawingCanvas {
  constructor(canvasEl, containerEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d', { willReadFrequently: true });
    this.container = containerEl;

    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.currentTool = 'brush';
    this.currentColor = '#FF0000';
    this.currentSize = 5;
    this.backgroundColor = '#FFFFFF';

    this._bound = {};
    this._lastSnapshot = null;
    this._isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this._tplStartX = 0;
    this._tplStartY = 0;

    this._resize();
    this._bindEvents();
  }

  _resize() {
    const rect = this.container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const maxPixels = 4096;
    let w = Math.round(rect.width * dpr);
    let h = Math.round(rect.height * dpr);
    if (w > maxPixels) { h = Math.round(h * maxPixels / w); w = maxPixels; }
    if (h > maxPixels) { w = Math.round(w * maxPixels / h); h = maxPixels; }

    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._fillBackground();
  }

  _fillBackground() {
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  _bindEvents() {
    // === Touch Events: primary for finger drawing on iPad ===
    this._bound.touchstart = (e) => this._onTouchStart(e);
    this._bound.touchmove = (e) => this._onTouchMove(e);
    this._bound.touchend = (e) => this._onTouchEnd(e);
    this._bound.touchcancel = (e) => this._onTouchEnd(e);
    this.canvas.addEventListener('touchstart', this._bound.touchstart, { passive: false });
    this.canvas.addEventListener('touchmove', this._bound.touchmove, { passive: false });
    this.canvas.addEventListener('touchend', this._bound.touchend, { passive: false });
    this.canvas.addEventListener('touchcancel', this._bound.touchcancel, { passive: false });

    // === Pointer Events: for Apple Pencil / mouse only ===
    this._bound.pointerdown = (e) => this._onPointerDown(e);
    this._bound.pointermove = (e) => this._onPointerMove(e);
    this._bound.pointerup = (e) => this._onPointerUp(e);
    this._bound.pointercancel = (e) => this._onPointerUp(e);
    this.canvas.addEventListener('pointerdown', this._bound.pointerdown);
    this.canvas.addEventListener('pointermove', this._bound.pointermove);
    this.canvas.addEventListener('pointerup', this._bound.pointerup);
    this.canvas.addEventListener('pointercancel', this._bound.pointercancel);

    // Prevent context menu (long press)
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.style.webkitTouchCallout = 'none';
    this.canvas.style.webkitUserSelect = 'none';

    // Resize handling
    this._bound.resize = () => this._handleResize();
    window.addEventListener('resize', this._bound.resize);
    window.addEventListener('orientationchange', () => {
      this._lastSnapshot = this.getDataURL();
      setTimeout(() => this._handleResize(), 150);
    });
  }

  // ---- Touch Event handlers (iPad finger drawing) ----

  _getTouchPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const touch = e.touches[0] || e.changedTouches[0];
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top
    };
  }

  _onTouchStart(e) {
    if (e.touches.length > 1) return; // ignore multi-touch for drawing

    e.preventDefault();

    // Fill tool: handle via touch events for iOS 12 compat (no Pointer Events)
    if (this.currentTool === 'fill') {
      const pos = this._getTouchPos(e);
      const dpr = window.devicePixelRatio || 1;
      const pixelX = Math.round(pos.x * dpr);
      const pixelY = Math.round(pos.y * dpr);
      if (this.onFill) this.onFill(pixelX, pixelY);
      return;
    }

    // Template tool: start drag placement
    if (this.currentTool === 'template') {
      const pos = this._getTouchPos(e);
      this._tplStartX = pos.x;
      this._tplStartY = pos.y;
      if (this.onTemplateStart) this.onTemplateStart(pos.x, pos.y);
      return;
    }

    const pos = this._getTouchPos(e);
    this.isDrawing = true;
    this.lastX = pos.x;
    this.lastY = pos.y;

    this._applyTool();

    // Draw dot at start
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, this.ctx.lineWidth / 2, 0, Math.PI * 2);
    this.ctx.fillStyle = this.currentTool === 'eraser' ? 'rgba(0,0,0,1)' : this.currentColor;
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);

    if (this.onDrawStart) this.onDrawStart();
  }

  _onTouchMove(e) {
    if (this.currentTool === 'template' && this.onTemplatePreview) {
      if (e.touches.length > 1) return;
      e.preventDefault();
      const pos = this._getTouchPos(e);
      this.onTemplatePreview(this._tplStartX, this._tplStartY, pos.x, pos.y);
      return;
    }

    if (!this.isDrawing) return;
    if (e.touches.length > 1) { this.isDrawing = false; return; }

    e.preventDefault();

    const pos = this._getTouchPos(e);
    const midX = (this.lastX + pos.x) / 2;
    const midY = (this.lastY + pos.y) / 2;

    this._applyTool();
    this.ctx.quadraticCurveTo(this.lastX, this.lastY, midX, midY);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(midX, midY);

    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  _onTouchEnd(e) {
    if (this.currentTool === 'template' && this.onTemplateEnd) {
      const pos = this._getTouchPos(e);
      this.onTemplateEnd(this._tplStartX, this._tplStartY, pos.x, pos.y);
      return;
    }

    if (!this.isDrawing) return;
    this.isDrawing = false;
    this.ctx.beginPath();
    if (this.onDrawEnd) this.onDrawEnd();
  }

  // ---- Pointer Event handlers (Apple Pencil / mouse) ----

  _getPointerPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  _onPointerDown(e) {
    // On touch devices, let Touch Events handle finger input
    // Only handle pen (Apple Pencil) and mouse here
    if (this._isTouchDevice && e.pointerType === 'touch') {
      // Fill tool needs pointer events for coordinate accuracy
      if (this.currentTool === 'fill') {
        this._handleFill(e);
      }
      return;
    }

    if (this.currentTool === 'fill') {
      this._handleFill(e);
      return;
    }

    // Template tool: start drag placement
    if (this.currentTool === 'template') {
      const pos = this._getPointerPos(e);
      this._tplStartX = pos.x;
      this._tplStartY = pos.y;
      if (this.onTemplateStart) this.onTemplateStart(pos.x, pos.y);
      return;
    }

    e.preventDefault();
    this.canvas.setPointerCapture(e.pointerId);

    const pos = this._getPointerPos(e);
    this.isDrawing = true;
    this.lastX = pos.x;
    this.lastY = pos.y;

    this._applyTool();

    // Apple Pencil pressure
    let lw = this.currentSize;
    if (e.pointerType === 'pen') {
      const pressure = e.pressure > 0.1 ? e.pressure : 0.5;
      lw = this.currentSize * pressure * 2;
    }
    this.ctx.lineWidth = lw;

    // Draw dot at start
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, lw / 2, 0, Math.PI * 2);
    this.ctx.fillStyle = this.currentTool === 'eraser' ? 'rgba(0,0,0,1)' : this.currentColor;
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);

    if (this.onDrawStart) this.onDrawStart();
  }

  _onPointerMove(e) {
    if (this._isTouchDevice && e.pointerType === 'touch') return;

    if (this.currentTool === 'template' && this.onTemplatePreview) {
      const pos = this._getPointerPos(e);
      this.onTemplatePreview(this._tplStartX, this._tplStartY, pos.x, pos.y);
      return;
    }

    if (!this.isDrawing) return;

    e.preventDefault();

    const pos = this._getPointerPos(e);
    const midX = (this.lastX + pos.x) / 2;
    const midY = (this.lastY + pos.y) / 2;

    this._applyTool();

    if (e.pointerType === 'pen') {
      const pressure = e.pressure > 0.1 ? e.pressure : 0.5;
      this.ctx.lineWidth = this.currentSize * pressure * 2;
    }

    this.ctx.quadraticCurveTo(this.lastX, this.lastY, midX, midY);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(midX, midY);

    this.lastX = pos.x;
    this.lastY = pos.y;
  }

  _onPointerUp(e) {
    if (this._isTouchDevice && e.pointerType === 'touch') return;

    if (this.currentTool === 'template' && this.onTemplateEnd) {
      const pos = this._getPointerPos(e);
      this.onTemplateEnd(this._tplStartX, this._tplStartY, pos.x, pos.y);
      return;
    }

    if (!this.isDrawing) return;
    this.isDrawing = false;
    this.ctx.beginPath();
    if (this.onDrawEnd) this.onDrawEnd();
  }

  _handleFill(e) {
    e.preventDefault();
    const pos = this._getPointerPos(e);
    const dpr = window.devicePixelRatio || 1;
    const pixelX = Math.round(pos.x * dpr);
    const pixelY = Math.round(pos.y * dpr);

    // floodFill is called from main.js, just expose coordinates
    if (this.onFill) {
      this.onFill(pixelX, pixelY);
    }
  }

  _applyTool() {
    const ctx = this.ctx;
    switch (this.currentTool) {
      case 'brush':
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = this.currentColor;
        ctx.lineWidth = this.currentSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        break;
      case 'eraser':
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = this.currentSize * 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        break;
      case 'fill':
      case 'template':
        break;
    }
  }

  clear() {
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
    this._fillBackground();
  }

  getImageData() { return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height); }
  putImageData(data) { this.ctx.putImageData(data, 0, 0); }
  getDataURL() { return this.canvas.toDataURL('image/png'); }

  setTool(tool) {
    this.currentTool = tool;
    this.ctx.globalCompositeOperation = 'source-over';
  }
  setColor(color) { this.currentColor = color; }
  setSize(size) { this.currentSize = size; }
  setBackgroundColor(color) { this.backgroundColor = color; }

  getCanvasSize() {
    const rect = this.container.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  get dpr() { return window.devicePixelRatio || 1; }

  _handleResize() {
    const snapshot = this._lastSnapshot || this.getDataURL();
    this._lastSnapshot = null;
    this._resize();
    if (snapshot) {
      const img = new Image();
      img.onload = () => {
        this.ctx.save();
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
        this.ctx.restore();
      };
      img.src = snapshot;
    }
  }

  destroy() {
    this.canvas.removeEventListener('touchstart', this._bound.touchstart);
    this.canvas.removeEventListener('touchmove', this._bound.touchmove);
    this.canvas.removeEventListener('touchend', this._bound.touchend);
    this.canvas.removeEventListener('touchcancel', this._bound.touchcancel);
    this.canvas.removeEventListener('pointerdown', this._bound.pointerdown);
    this.canvas.removeEventListener('pointermove', this._bound.pointermove);
    this.canvas.removeEventListener('pointerup', this._bound.pointerup);
    this.canvas.removeEventListener('pointercancel', this._bound.pointercancel);
    window.removeEventListener('resize', this._bound.resize);
  }
}
