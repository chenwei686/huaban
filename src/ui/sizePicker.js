const MIN_SIZE = 1;
const MAX_SIZE = 32;
const DEFAULT_SIZE = 5;

export function createSizePicker(container, onSelect) {
  container.innerHTML = '';

  const preview = document.createElement('div');
  preview.className = 'size-preview';
  const dot = document.createElement('div');
  dot.className = 'size-preview-dot';
  preview.appendChild(dot);

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'size-slider';
  slider.min = MIN_SIZE;
  slider.max = MAX_SIZE;
  slider.value = DEFAULT_SIZE;
  slider.title = '画笔粗细';

  function update(val) {
    var size = Math.max(4, val * 0.8);
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    onSelect(parseInt(val, 10));
  }

  slider.addEventListener('input', function () {
    update(slider.value);
  });

  // touch-friendly: also respond to change event
  slider.addEventListener('change', function () {
    update(slider.value);
  });

  container.appendChild(preview);
  container.appendChild(slider);

  update(DEFAULT_SIZE);
  return DEFAULT_SIZE;
}
