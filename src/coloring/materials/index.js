import animals from './animals.js';
import plants from './plants.js';
import vehicles from './vehicles.js';
import people from './people.js';
import food from './food.js';
import construction from './construction.js';
import dinosaurs from './dinosaurs.js';
import ocean from './ocean.js';
import animeGirls from './animeGirls.js';

export const categories = [
  { id: 'animals', name: '动物', icon: '🐱' },
  { id: 'anime-girls', name: '动漫', icon: '🎀' },
  { id: 'construction', name: '工程车', icon: '🚜' },
  { id: 'dinosaurs', name: '恐龙', icon: '🦕' },
  { id: 'vehicles', name: '交通', icon: '🚗' },
  { id: 'ocean', name: '海洋', icon: '🐬' },
  { id: 'plants', name: '植物', icon: '🌸' },
  { id: 'people', name: '人物', icon: '👧' },
  { id: 'food', name: '食物', icon: '🍰' }
];

const materials = {
  animals,
  'anime-girls': animeGirls,
  construction,
  dinosaurs,
  vehicles,
  ocean,
  plants,
  people,
  food
};

export function getMaterialsByCategory(categoryId) {
  return materials[categoryId] || [];
}

export function getMaterial(categoryId, materialId) {
  return (materials[categoryId] || []).find(m => m.id === materialId);
}

export function generateSVG(material, size = 200) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">
    <path d="${material.paths}" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function drawMaterialToCanvas(ctx, material, canvasWidth, canvasHeight) {
  const svgViewBox = 100;
  const scale = Math.min(canvasWidth, canvasHeight) * 0.8 / svgViewBox;
  const w = svgViewBox * scale;
  const h = svgViewBox * scale;
  const offsetX = (canvasWidth - w) / 2;
  const offsetY = (canvasHeight - h) / 2;

  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  ctx.strokeStyle = '#333';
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
    } catch (e) {
      console.warn('Path parse error:', trimmed, e);
    }
  }

  ctx.restore();
  return Promise.resolve();
}
