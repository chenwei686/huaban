export class GestureHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.scale = 1;
    this.minScale = 0.5;
    this.maxScale = 3;
    this.offsetX = 0;
    this.offsetY = 0;
    this.isGesturing = false;
    this.lastDist = 0;
    this.lastCenter = null;
    this.onGestureStart = null;
    this.onGestureEnd = null;
  }

  getPointerDistance(p1, p2) {
    const dx = p2.clientX - p1.clientX;
    const dy = p2.clientY - p1.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  getPointerCenter(p1, p2) {
    return {
      x: (p1.clientX + p2.clientX) / 2,
      y: (p1.clientY + p2.clientY) / 2
    };
  }

  update(activePointers) {
    if (activePointers.size < 2) {
      if (this.isGesturing) {
        this.isGesturing = false;
        if (this.onGestureEnd) this.onGestureEnd();
      }
      return false;
    }

    const pts = Array.from(activePointers.values());
    const dist = this.getPointerDistance(pts[0], pts[1]);
    const center = this.getPointerCenter(pts[0], pts[1]);

    if (!this.isGesturing) {
      this.isGesturing = true;
      this.lastDist = dist;
      this.lastCenter = center;
      if (this.onGestureStart) this.onGestureStart();
      return true;
    }

    const scaleFactor = dist / this.lastDist;
    const newScale = Math.max(this.minScale, Math.min(this.maxScale, this.scale * scaleFactor));

    if (this.lastCenter) {
      this.offsetX += center.x - this.lastCenter.x;
      this.offsetY += center.y - this.lastCenter.y;
    }

    this.scale = newScale;
    this.lastDist = dist;
    this.lastCenter = center;

    this._applyTransform();
    return true;
  }

  _applyTransform() {
    const container = this.canvas.parentElement;
    container.style.transform = `scale(${this.scale}) translate(${this.offsetX / this.scale}px, ${this.offsetY / this.scale}px)`;
    container.style.transformOrigin = 'center center';
  }

  reset() {
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.isGesturing = false;
    this._applyTransform();
  }
}
