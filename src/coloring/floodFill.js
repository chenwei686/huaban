export function floodFill(ctx, startX, startY, fillColor, tolerance = 30) {
  const canvas = ctx.canvas;
  const w = canvas.width;
  const h = canvas.height;

  const sx = Math.round(startX);
  const sy = Math.round(startY);

  if (sx < 0 || sx >= w || sy < 0 || sy >= h) return;

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const idx = (sy * w + sx) * 4;
  const targetR = data[idx];
  const targetG = data[idx + 1];
  const targetB = data[idx + 2];
  const targetA = data[idx + 3];

  const fill = hexToRgb(fillColor);

  if (targetR === fill.r && targetG === fill.g && targetB === fill.b && targetA === 255) return;

  const visited = new Uint8Array(w * h);
  const stack = [sx, sy];
  let filled = 0;
  const maxFill = w * h;

  while (stack.length > 0) {
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || x >= w || y < 0 || y >= h) continue;

    const pos = y * w + x;
    if (visited[pos]) continue;
    visited[pos] = 1;

    const i = pos * 4;
    if (!colorMatch(data[i], data[i + 1], data[i + 2], data[i + 3], targetR, targetG, targetB, targetA, tolerance)) continue;

    data[i] = fill.r;
    data[i + 1] = fill.g;
    data[i + 2] = fill.b;
    data[i + 3] = 255;
    filled++;
    if (filled >= maxFill) break;

    stack.push(x + 1, y);
    stack.push(x - 1, y);
    stack.push(x, y + 1);
    stack.push(x, y - 1);
  }

  ctx.putImageData(imageData, 0, 0);
}

function colorMatch(r1, g1, b1, a1, r2, g2, b2, a2, tolerance) {
  return Math.abs(r1 - r2) <= tolerance &&
         Math.abs(g1 - g2) <= tolerance &&
         Math.abs(b1 - b2) <= tolerance &&
         Math.abs(a1 - a2) <= tolerance;
}

function hexToRgb(hex) {
  const num = parseInt(hex.slice(1), 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}
