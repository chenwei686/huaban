import { DrawingCanvas } from './canvas/DrawingCanvas.js';
import { History } from './canvas/history.js';
import { GestureHandler } from './canvas/gestureHandler.js';
import { createColorPicker } from './ui/colorPicker.js';
import { createSizePicker } from './ui/sizePicker.js';
import { showConfirm } from './ui/confirmDialog.js';
import { setupAutoSave } from './storage/autosave.js';
import { saveDrawing, loadAllDrawings, loadDrawing, removeDrawing } from './storage/db.js';
import { exportPNG } from './export/pngExport.js';
import { floodFill } from './coloring/floodFill.js';
import { categories, getMaterialsByCategory, generateSVG, drawMaterialToCanvas } from './coloring/materialLib.js';

const app = {
  drawingCanvas: null,
  history: new History(20),
  gestureHandler: null,
  currentId: null,
  selectedMaterial: null,
  triggerAutoSave: null,

  init() {
    const canvas = document.getElementById('drawing-canvas');
    const container = document.getElementById('canvas-container');

    this.drawingCanvas = new DrawingCanvas(canvas, container);
    this.gestureHandler = new GestureHandler(canvas);

    const initialColor = createColorPicker(
      document.getElementById('color-picker'),
      (color) => this.drawingCanvas.setColor(color)
    );
    this.drawingCanvas.setColor(initialColor);

    const initialSize = createSizePicker(
      document.getElementById('size-picker'),
      (size) => this.drawingCanvas.setSize(size)
    );
    this.drawingCanvas.setSize(initialSize);

    this.drawingCanvas.onDrawEnd = () => {
      this.history.push(this.drawingCanvas.getImageData());
      this.triggerAutoSave();
    };

    this.drawingCanvas.onFill = (pixelX, pixelY) => {
      floodFill(this.drawingCanvas.ctx, pixelX, pixelY, this.drawingCanvas.currentColor);
      this.history.push(this.drawingCanvas.getImageData());
      this.triggerAutoSave();
    };

    this._tplSnapshot = null;

    this.drawingCanvas.onTemplateStart = () => {
      if (!this.selectedMaterial) return;
      this._tplSnapshot = this.drawingCanvas.getImageData();
    };

    this.drawingCanvas.onTemplatePreview = (startX, startY, curX, curY) => {
      if (!this.selectedMaterial || !this._tplSnapshot) return;
      this.drawingCanvas.putImageData(this._tplSnapshot);
      var dx = curX - startX;
      var dy = curY - startY;
      var radius = Math.sqrt(dx * dx + dy * dy);
      if (radius < 5) return;
      this._stampMaterial(this.selectedMaterial, startX, startY, radius);
    };

    this.drawingCanvas.onTemplateEnd = (startX, startY, curX, curY) => {
      if (!this.selectedMaterial) return;
      if (!this._tplSnapshot) return;
      this.drawingCanvas.putImageData(this._tplSnapshot);
      var dx = curX - startX;
      var dy = curY - startY;
      var radius = Math.sqrt(dx * dx + dy * dy);
      if (radius < 5) {
        // tap without drag — use default size
        var dpr = window.devicePixelRatio || 1;
        radius = Math.min(this.drawingCanvas.canvas.width, this.drawingCanvas.canvas.height) * 0.12 / dpr;
      }
      this._stampMaterial(this.selectedMaterial, startX, startY, radius);
      this.history.push(this.drawingCanvas.getImageData());
      this.triggerAutoSave();
      this._tplSnapshot = null;
    };

    this.history.push(this.drawingCanvas.getImageData());

    this.triggerAutoSave = setupAutoSave(
      () => this.getCurrentDrawing(),
      (data) => saveDrawing(data)
    );

    this._bindToolbar();
    this._bindActions();
    this._bindGallery();
    this._bindKeyboard();
  },

  _bindToolbar() {
    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.drawingCanvas.setTool(btn.dataset.tool);

        if (btn.dataset.tool === 'template') {
          this._showMaterialSelector();
        }
      });
    });

    document.getElementById('btn-undo').addEventListener('click', () => this.undo());
    document.getElementById('btn-redo').addEventListener('click', () => this.redo());
  },

  _bindActions() {
    document.getElementById('btn-new').addEventListener('click', () => this.newCanvas());
    document.getElementById('btn-clear').addEventListener('click', () => this.clearCanvas());
    document.getElementById('btn-save').addEventListener('click', () => this.manualSave());
  },

  _bindGallery() {
    document.getElementById('btn-gallery').addEventListener('click', () => this.openGallery());
    document.getElementById('gallery-back').addEventListener('click', () => {
      document.getElementById('gallery-page').classList.add('hidden');
    });
  },

  _bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.redo(); else this.undo();
      }
    });
  },

  undo() {
    const state = this.history.undo();
    if (state) this.drawingCanvas.putImageData(state);
  },

  redo() {
    const state = this.history.redo();
    if (state) this.drawingCanvas.putImageData(state);
  },

  async clearCanvas() {
    const ok = await showConfirm('确定要清空画布吗？');
    if (!ok) return;
    this.drawingCanvas.clear();
    this.history.push(this.drawingCanvas.getImageData());
    this.triggerAutoSave();
  },

  async newCanvas() {
    await this.manualSave();
    this.currentId = null;
    this.drawingCanvas.clear();
    this.history.clear();
    this.history.push(this.drawingCanvas.getImageData());
  },

  async manualSave() {
    const data = this.getCurrentDrawing();
    if (data) {
      await saveDrawing(data);
    }
  },

  async exportImage() {
    await exportPNG(this.drawingCanvas.canvas);
  },

  getCurrentDrawing() {
    return {
      id: this.currentId || (this.currentId = this._uuid()),
      title: '未命名',
      canvasData: this.drawingCanvas.getDataURL(),
      thumbnail: this.drawingCanvas.getDataURL(),
      backgroundColor: this.drawingCanvas.backgroundColor,
      createdAt: this._createdAt || Date.now(),
      updatedAt: Date.now()
    };
  },

  async openGallery() {
    const page = document.getElementById('gallery-page');
    const grid = document.getElementById('gallery-grid');
    grid.innerHTML = '';

    const drawings = await loadAllDrawings();
    drawings.sort((a, b) => b.updatedAt - a.updatedAt);

    if (drawings.length === 0) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;padding:32px;">还没有画作，开始创作吧！</p>';
    } else {
      var self = this;
      drawings.forEach(function (d) {
        var item = document.createElement('div');
        item.className = 'gallery-item';

        var img = document.createElement('img');
        img.className = 'gallery-item-img';
        img.src = d.thumbnail;
        img.alt = d.title;
        item.appendChild(img);

        var time = document.createElement('div');
        time.className = 'gallery-item-time';
        time.textContent = self._formatTime(d.updatedAt);
        item.appendChild(time);

        var actions = document.createElement('div');
        actions.className = 'gallery-item-actions';

        var btnOpen = document.createElement('button');
        btnOpen.className = 'gallery-btn-open';
        btnOpen.textContent = '打开';
        btnOpen.addEventListener('click', function (e) {
          e.stopPropagation();
          self.loadDrawingData(d);
          page.classList.add('hidden');
        });

        var btnDelete = document.createElement('button');
        btnDelete.className = 'gallery-btn-delete';
        btnDelete.textContent = '删除';
        btnDelete.addEventListener('click', function (e) {
          e.stopPropagation();
          self._deleteDrawing(d.id, item);
        });

        actions.appendChild(btnOpen);
        actions.appendChild(btnDelete);
        item.appendChild(actions);
        grid.appendChild(item);
      });
    }

    page.classList.remove('hidden');
  },

  async loadDrawingData(drawing) {
    this.currentId = drawing.id;
    this._createdAt = drawing.createdAt;

    const img = new Image();
    img.onload = () => {
      this.drawingCanvas.ctx.save();
      this.drawingCanvas.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.drawingCanvas.ctx.clearRect(0, 0, this.drawingCanvas.canvas.width, this.drawingCanvas.canvas.height);
      this.drawingCanvas.ctx.drawImage(img, 0, 0, this.drawingCanvas.canvas.width, this.drawingCanvas.canvas.height);
      this.drawingCanvas.ctx.restore();
      this.history.clear();
      this.history.push(this.drawingCanvas.getImageData());
    };
    img.src = drawing.canvasData;
  },

  _formatTime(ts) {
    var d = new Date(ts);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  },

  _downloadDrawing(drawing) {
    var dataURL = drawing.canvasData;
    var parts = dataURL.split(',');
    var mime = parts[0].match(/:(.*?);/)[1];
    var b64 = atob(parts[1]);
    var arr = new Uint8Array(b64.length);
    for (var i = 0; i < b64.length; i++) {
      arr[i] = b64.charCodeAt(i);
    }
    var blob = new Blob([arr], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = (drawing.title || '画作') + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  },

  async _deleteDrawing(id, itemEl) {
    var ok = await showConfirm('确定删除这幅画作吗？');
    if (!ok) return;
    await removeDrawing(id);
    if (itemEl.parentNode) itemEl.parentNode.removeChild(itemEl);
    var grid = document.getElementById('gallery-grid');
    if (!grid.children.length) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;padding:32px;">还没有画作，开始创作吧！</p>';
    }
  },

  _stampMaterial(material, cssX, cssY, cssRadius) {
    var ctx = this.drawingCanvas.ctx;
    var dpr = window.devicePixelRatio || 1;

    // cssRadius is the drag distance in CSS pixels, convert to canvas pixels
    var radius = cssRadius * dpr;
    var size = radius * 2;
    var scale = size / 100;
    var offsetX = cssX * dpr - size / 2;
    var offsetY = cssY * dpr - size / 2;

    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = this.drawingCanvas.currentColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const subpaths = material.paths.split(/(?=M)/);
    for (const sp of subpaths) {
      const trimmed = sp.trim();
      if (!trimmed) continue;
      try {
        const path = new Path2D(trimmed);
        ctx.stroke(path);
      } catch (e) { /* skip bad paths */ }
    }

    ctx.restore();
  },

  _showMaterialSelector() {
    let panel = document.getElementById('material-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'material-panel';
      panel.className = 'dialog-overlay';
      panel.innerHTML = `
        <div class="gallery-panel">
          <div class="gallery-header">
            <h2>选择模板</h2>
            <button class="icon-btn" id="material-close">✕</button>
          </div>
          <div id="material-categories" style="display:flex;gap:8px;margin-bottom:12px;overflow-x:auto;padding-bottom:4px;"></div>
          <div id="material-grid" class="gallery-grid"></div>
        </div>
      `;
      document.getElementById('app').appendChild(panel);

      panel.querySelector('#material-close').addEventListener('click', () => {
        panel.classList.add('hidden');
      });
    }

    const catContainer = panel.querySelector('#material-categories');
    const grid = panel.querySelector('#material-grid');

    catContainer.innerHTML = '';
    let activeCat = categories[0].id;

    var self = this;

    function renderCategory(catId) {
      activeCat = catId;
      catContainer.querySelectorAll('button').forEach(b => {
        b.style.background = b.dataset.id === catId ? 'var(--accent)' : 'var(--card)';
        b.style.color = b.dataset.id === catId ? 'white' : 'var(--fg)';
      });
      const items = getMaterialsByCategory(catId);
      grid.innerHTML = '';
      items.forEach(m => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.style.display = 'flex';
        div.style.alignItems = 'center';
        div.style.justifyContent = 'center';
        div.innerHTML = generateSVG(m, 100);
        div.addEventListener('click', () => {
          self.selectedMaterial = m;
          panel.classList.add('hidden');
        });
        grid.appendChild(div);
      });
    }

    categories.forEach((cat, i) => {
      const btn = document.createElement('button');
      btn.dataset.id = cat.id;
      btn.textContent = cat.icon + ' ' + cat.name;
      btn.style.cssText = 'padding:8px 16px;border:1px solid var(--border);border-radius:8px;cursor:pointer;font-size:14px;white-space:nowrap;background:' + (i === 0 ? 'var(--accent)' : 'var(--card)') + ';color:' + (i === 0 ? 'white' : 'var(--fg)') + ';';
      btn.addEventListener('click', () => renderCategory(cat.id));
      catContainer.appendChild(btn);
    });

    renderCategory(activeCat);
    panel.classList.remove('hidden');
  },

  _uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});