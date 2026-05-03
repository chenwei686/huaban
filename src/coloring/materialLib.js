export const categories = [
  { id: 'animals', name: '动物', icon: '🐱' },
  { id: 'plants', name: '植物', icon: '🌸' },
  { id: 'vehicles', name: '交通', icon: '🚗' },
  { id: 'people', name: '人物', icon: '👧' },
  { id: 'food', name: '食物', icon: '🍰' }
];

const materials = {
  animals: [
    { id: 'cat', name: '猫', paths: 'M30 60 Q30 20 50 15 Q70 20 70 60 L65 75 L60 60 L55 75 L45 75 L40 60 L35 75 Z M40 35 Q42 32 45 35 M55 35 Q58 32 60 35 M45 45 Q50 50 55 45' },
    { id: 'dog', name: '狗', paths: 'M25 55 Q25 20 50 15 Q75 20 75 55 L70 70 L65 55 L60 70 L40 70 L35 55 L30 70 Z M38 35 Q40 32 43 35 M57 35 Q60 32 62 35 M45 48 Q50 55 55 48 M20 35 Q15 20 25 30 M80 35 Q85 20 75 30' },
    { id: 'rabbit', name: '兔子', paths: 'M30 70 Q25 30 50 25 Q75 30 70 70 L65 80 L60 70 L55 80 L45 80 L40 70 L35 80 Z M35 10 Q30 0 35 5 Q38 0 40 10 L42 25 M60 10 Q62 0 65 5 Q70 0 65 10 L58 25 M42 38 Q45 35 48 38 M52 38 Q55 35 58 38 M45 50 Q50 55 55 50' },
    { id: 'bear', name: '熊', paths: 'M20 65 Q15 25 50 20 Q85 25 80 65 L75 80 L70 65 L65 80 L35 80 L30 65 L25 80 Z M20 20 Q12 10 20 15 M80 20 Q88 10 80 15 M38 38 Q42 35 45 38 M55 38 Q58 35 62 38 M45 52 Q50 58 55 52' },
    { id: 'fish', name: '鱼', paths: 'M20 50 Q35 25 60 30 Q80 35 85 50 Q80 65 60 70 Q35 75 20 50 Z M85 50 L95 40 L95 60 Z M55 42 Q58 38 62 42 M68 45 Q72 42 75 45' },
    { id: 'butterfly', name: '蝴蝶', paths: 'M50 25 L50 80 M30 40 Q15 20 25 40 Q15 60 35 50 M70 40 Q85 20 75 40 Q85 60 65 50 M45 20 Q48 15 50 20 M50 20 Q52 15 55 20 M46 80 L50 85 L54 80' },
    { id: 'frog', name: '青蛙', paths: 'M15 55 Q15 30 50 25 Q85 30 85 55 Q85 70 50 75 Q15 70 15 55 Z M30 30 Q25 15 35 25 Q35 15 40 30 M60 30 Q65 15 65 25 Q75 15 70 30 M38 48 Q42 45 46 48 M54 48 Q58 45 62 48 M45 60 Q50 65 55 60' },
    { id: 'lion', name: '狮子', paths: 'M50 15 Q80 15 85 45 Q85 75 50 80 Q15 75 15 45 Q15 15 50 15 Z M50 10 L55 0 M70 15 L80 5 M85 35 L95 30 M85 55 L95 60 M70 75 L80 85 M50 80 L55 90 M30 75 L20 85 M15 55 L5 60 M15 35 L5 30 M30 15 L20 5 M38 40 Q42 37 46 40 M54 40 Q58 37 62 40 M43 55 Q50 62 57 55' }
  ],
  plants: [
    { id: 'flower', name: '花朵', paths: 'M50 35 Q60 25 50 15 Q40 25 50 35 Z M50 35 Q60 45 70 35 Q60 25 50 35 Z M50 35 Q40 45 30 35 Q40 25 50 35 Z M50 35 Q60 45 50 55 Q40 45 50 35 Z M47 55 L47 85 M47 70 Q35 65 30 55 M47 75 Q60 70 65 60' },
    { id: 'tree', name: '大树', paths: 'M45 45 L45 90 L55 90 L55 45 Z M50 10 Q20 15 25 40 Q30 50 50 45 Q70 50 75 40 Q80 15 50 10 Z M30 30 Q35 25 40 30 M60 30 Q65 25 70 30 M40 20 Q45 15 50 20' },
    { id: 'mushroom', name: '蘑菇', paths: 'M20 55 Q20 15 50 10 Q80 15 80 55 Z M40 55 L40 85 L60 85 L60 55 Z M35 30 Q38 25 42 30 M55 25 Q58 20 62 25 M45 42 Q50 38 55 42' },
    { id: 'cactus', name: '仙人掌', paths: 'M42 25 L42 85 L58 85 L58 25 Z M42 45 L25 45 L25 60 L42 60 M58 35 L75 35 L75 50 L58 50 M48 15 Q45 5 52 10 Q55 5 52 15' },
    { id: 'sunflower', name: '向日葵', paths: 'M50 40 Q55 30 50 20 Q45 30 50 40 Z M50 40 Q60 35 65 25 Q55 30 50 40 Z M50 40 Q60 45 70 40 Q60 35 50 40 Z M50 40 Q60 55 65 55 Q55 45 50 40 Z M50 40 Q45 55 40 55 Q45 45 50 40 Z M50 40 Q40 45 35 40 Q45 35 50 40 Z M50 40 Q40 35 35 25 Q45 30 50 40 Z M47 40 Q47 45 50 47 Q53 45 53 40 Q53 35 50 33 Q47 35 47 40 Z M50 47 L50 85 M50 65 Q38 60 32 50' }
  ],
  vehicles: [
    { id: 'car', name: '汽车', paths: 'M10 55 L10 40 L25 40 L35 25 L65 25 L75 40 L90 40 L90 55 Z M25 55 Q25 65 35 65 Q45 65 45 55 Z M55 55 Q55 65 65 65 Q75 65 75 55 Z M40 25 L40 40 M60 25 L60 40' },
    { id: 'airplane', name: '飞机', paths: 'M50 15 L55 25 L55 50 L85 40 L85 50 L55 60 L55 75 L65 80 L65 85 L50 82 L35 85 L35 80 L45 75 L45 60 L15 50 L15 40 L45 50 L45 25 Z' },
    { id: 'ship', name: '轮船', paths: 'M15 55 L25 35 L75 35 L85 55 Z M35 35 L35 20 L65 20 L65 35 Z M45 20 L45 10 L55 10 L55 20 M10 60 Q25 70 50 60 Q75 70 90 60' },
    { id: 'train', name: '火车', paths: 'M15 30 L15 60 L85 60 L85 30 Z M20 30 L20 15 L45 15 L45 30 M55 30 L55 15 L80 15 L80 30 M30 60 Q30 70 38 70 Q46 70 46 60 Z M54 60 Q54 70 62 70 Q70 70 70 60 Z M78 60 Q78 70 82 70 Q86 70 86 60 Z' },
    { id: 'bike', name: '自行车', paths: 'M25 55 Q25 70 35 70 Q45 70 45 55 Q45 40 35 40 Q25 40 25 55 Z M65 55 Q65 70 75 70 Q85 70 85 55 Q85 40 75 40 Q65 40 65 55 Z M35 55 L50 35 L65 55 M50 35 L55 35 L60 25 M40 45 L60 45' }
  ],
  people: [
    { id: 'boy', name: '男孩', paths: 'M50 20 Q35 20 35 35 Q35 50 50 50 Q65 50 65 35 Q65 20 50 20 Z M50 50 L50 75 M50 60 L30 50 M50 60 L70 50 M50 75 L35 90 M50 75 L65 90 M42 32 Q44 30 46 32 M54 32 Q56 30 58 32 M45 40 Q50 44 55 40' },
    { id: 'girl', name: '女孩', paths: 'M50 20 Q35 20 35 35 Q35 50 50 50 Q65 50 65 35 Q65 20 50 20 Z M35 30 Q30 15 50 10 Q70 15 65 30 M50 50 L50 75 M50 60 L30 50 M50 60 L70 50 M50 75 L35 90 M50 75 L65 90 M42 32 Q44 30 46 32 M54 32 Q56 30 58 32 M45 40 Q50 44 55 40' },
    { id: 'family', name: '家庭', paths: 'M25 25 Q15 25 15 35 Q15 45 25 45 Q35 45 35 35 Q35 25 25 25 Z M75 25 Q65 25 65 35 Q65 45 75 45 Q85 45 85 35 Q85 25 75 25 Z M50 35 Q40 35 40 48 Q40 60 50 60 Q60 60 60 48 Q60 35 50 35 Z M25 45 L25 70 M75 45 L75 70 M50 60 L50 80 M25 55 L15 50 M25 55 L35 50 M75 55 L65 50 M75 55 L85 50 M50 70 L40 85 M50 70 L60 85' }
  ],
  food: [
    { id: 'cake', name: '蛋糕', paths: 'M20 55 L20 70 L80 70 L80 55 Z M20 55 Q20 35 50 30 Q80 35 80 55 Z M47 30 L47 15 L53 15 L53 30 M53 15 Q58 10 55 5 Q52 10 53 15 M40 45 L45 50 L50 45 M55 45 L60 50 L65 45' },
    { id: 'icecream', name: '冰淇淋', paths: 'M40 45 L50 80 L60 45 Z M35 45 Q35 15 50 10 Q65 15 65 45 Z M35 45 L65 45 M45 25 Q48 22 50 25 M55 20 Q58 17 60 20' },
    { id: 'apple', name: '苹果', paths: 'M50 20 Q15 20 15 55 Q15 80 50 85 Q85 80 85 55 Q85 20 50 20 Z M50 20 L50 10 M50 10 Q60 5 65 10' },
    { id: 'watermelon', name: '西瓜', paths: 'M10 60 Q10 20 50 15 Q90 20 90 60 Z M20 55 Q20 30 50 25 Q80 30 80 55 Z M35 40 Q38 37 40 40 M50 35 Q52 32 55 35 M65 40 Q68 37 70 40 M40 50 Q43 47 45 50 M55 48 Q58 45 60 48' },
    { id: 'banana', name: '香蕉', paths: 'M20 30 Q15 50 30 70 Q50 85 75 75 Q85 70 80 60 Q70 65 50 70 Q35 65 30 50 Q25 35 35 25 Q30 20 20 30 Z' }
  ]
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
