import { IngredientCategory, Ingredient } from '../types';

// 预设食材分类数据
export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  {
    id: 'vegetable',
    name: '蔬菜类',
    nameEn: 'Vegetables',
    icon: '🥬',
    color: 'vegetable',
    ingredients: [
      { id: 'cabbage', name: '白菜', category: 'vegetable', icon: '🥬', selected: false },
      { id: 'spinach', name: '菠菜', category: 'vegetable', icon: '🥬', selected: false },
      { id: 'lettuce', name: '生菜', category: 'vegetable', icon: '🥬', selected: false },
      { id: 'tomato', name: '西红柿', category: 'vegetable', icon: '🍅', selected: false },
      { id: 'potato', name: '土豆', category: 'vegetable', icon: '🥔', selected: false },
      { id: 'carrot', name: '胡萝卜', category: 'vegetable', icon: '🥕', selected: false },
      { id: 'onion', name: '洋葱', category: 'vegetable', icon: '🧅', selected: false },
      { id: 'garlic', name: '大蒜', category: 'vegetable', icon: '🧄', selected: false },
      { id: 'ginger', name: '生姜', category: 'vegetable', icon: '🫚', selected: false },
      { id: 'cucumber', name: '黄瓜', category: 'vegetable', icon: '🥒', selected: false },
      { id: 'eggplant', name: '茄子', category: 'vegetable', icon: '🍆', selected: false },
      { id: 'bell-pepper', name: '青椒', category: 'vegetable', icon: '🫑', selected: false },
      { id: 'broccoli', name: '西兰花', category: 'vegetable', icon: '🥦', selected: false },
      { id: 'mushroom', name: '蘑菇', category: 'vegetable', icon: '🍄', selected: false },
      { id: 'corn', name: '玉米', category: 'vegetable', icon: '🌽', selected: false }
    ]
  },
  {
    id: 'meat',
    name: '肉类',
    nameEn: 'Meat',
    icon: '🥩',
    color: 'meat',
    ingredients: [
      { id: 'pork', name: '猪肉', category: 'meat', icon: '🥩', selected: false },
      { id: 'beef', name: '牛肉', category: 'meat', icon: '🥩', selected: false },
      { id: 'chicken', name: '鸡肉', category: 'meat', icon: '🍗', selected: false },
      { id: 'duck', name: '鸭肉', category: 'meat', icon: '🦆', selected: false },
      { id: 'lamb', name: '羊肉', category: 'meat', icon: '🥩', selected: false },
      { id: 'egg', name: '鸡蛋', category: 'meat', icon: '🥚', selected: false },
      { id: 'bacon', name: '培根', category: 'meat', icon: '🥓', selected: false },
      { id: 'sausage', name: '香肠', category: 'meat', icon: '🌭', selected: false }
    ]
  },
  {
    id: 'seafood',
    name: '海鲜类',
    nameEn: 'Seafood',
    icon: '🐟',
    color: 'seafood',
    ingredients: [
      { id: 'fish', name: '鱼', category: 'seafood', icon: '🐟', selected: false },
      { id: 'salmon', name: '三文鱼', category: 'seafood', icon: '🐟', selected: false },
      { id: 'shrimp', name: '虾', category: 'seafood', icon: '🦐', selected: false },
      { id: 'crab', name: '螃蟹', category: 'seafood', icon: '🦀', selected: false },
      { id: 'lobster', name: '龙虾', category: 'seafood', icon: '🦞', selected: false },
      { id: 'squid', name: '鱿鱼', category: 'seafood', icon: '🦑', selected: false },
      { id: 'scallop', name: '扇贝', category: 'seafood', icon: '🐚', selected: false },
      { id: 'oyster', name: '牡蛎', category: 'seafood', icon: '🦪', selected: false }
    ]
  },
  {
    id: 'seasoning',
    name: '调料类',
    nameEn: 'Seasonings',
    icon: '🧂',
    color: 'seasoning',
    ingredients: [
      { id: 'salt', name: '盐', category: 'seasoning', icon: '🧂', selected: false },
      { id: 'sugar', name: '糖', category: 'seasoning', icon: '🍯', selected: false },
      { id: 'soy-sauce', name: '生抽', category: 'seasoning', icon: '🥢', selected: false },
      { id: 'dark-soy-sauce', name: '老抽', category: 'seasoning', icon: '🥢', selected: false },
      { id: 'vinegar', name: '醋', category: 'seasoning', icon: '🍶', selected: false },
      { id: 'cooking-wine', name: '料酒', category: 'seasoning', icon: '🍶', selected: false },
      { id: 'sesame-oil', name: '香油', category: 'seasoning', icon: '🫗', selected: false },
      { id: 'chili-oil', name: '辣椒油', category: 'seasoning', icon: '🌶️', selected: false },
      { id: 'black-pepper', name: '黑胡椒', category: 'seasoning', icon: '🧂', selected: false },
      { id: 'star-anise', name: '八角', category: 'seasoning', icon: '⭐', selected: false }
    ]
  },
  {
    id: 'grain',
    name: '主食类',
    nameEn: 'Grains',
    icon: '🌾',
    color: 'grain',
    ingredients: [
      { id: 'rice', name: '米饭', category: 'grain', icon: '🍚', selected: false },
      { id: 'noodles', name: '面条', category: 'grain', icon: '🍜', selected: false },
      { id: 'bread', name: '面包', category: 'grain', icon: '🍞', selected: false },
      { id: 'dumpling-wrapper', name: '饺子皮', category: 'grain', icon: '🥟', selected: false },
      { id: 'tofu', name: '豆腐', category: 'grain', icon: '🧈', selected: false },
      { id: 'bean-sprouts', name: '豆芽', category: 'grain', icon: '🌱', selected: false }
    ]
  }
];

// 烹饪方式选项
export const COOKING_STYLES = [
  // 传统中式菜系
  { id: 'home-style', name: '家常菜', description: '简单易做的家庭料理' },
  { id: 'sichuan', name: '川菜', description: '麻辣鲜香的四川菜系' },
  { id: 'cantonese', name: '粤菜', description: '清淡鲜美的广东菜系' },
  { id: 'hunan', name: '湘菜', description: '香辣浓郁的湖南菜系' },
  { id: 'shandong', name: '鲁菜', description: '醇厚大气的山东菜系' },
  { id: 'jiangsu', name: '苏菜', description: '清淡甜润的江苏菜系' },
  
  // 国际菜系
  { id: 'french', name: '法餐', description: '精致优雅的法式料理' },
  { id: 'italian', name: '意餐', description: '浓郁香醇的意大利菜' },
  { id: 'japanese', name: '日料', description: '清淡精致的日式料理' },
  { id: 'korean', name: '韩料', description: '酸辣开胃的韩式料理' },
  { id: 'thai', name: '泰餐', description: '酸甜香辣的泰式料理' },
  
  // 健康烹饪方式
  { id: 'boiled', name: '水煮', description: '清淡健康的水煮菜品' },
  { id: 'steamed', name: '蒸制', description: '营养保留的蒸制菜品' },
  { id: 'baked', name: '烘烤', description: '少油健康的烘烤菜品' },
  { id: 'grilled', name: '烧烤', description: '香味浓郁的烤制菜品' },
  
  // 特殊需求
  { id: 'fitness', name: '健身餐', description: '高蛋白低脂的健身料理' },
  { id: 'vegetarian', name: '素食', description: '营养均衡的素食料理' },
  { id: 'low-fat', name: '低脂', description: '清淡少油的低脂菜品' },
  { id: 'low-carb', name: '低碳', description: '控制碳水的减脂菜品' },
  
  // 传统烹饪方法
  { id: 'stir-fry', name: '炒菜', description: '快速翻炒的菜品' },
  { id: 'soup', name: '汤品', description: '营养丰富的汤类' },
  { id: 'braised', name: '红烧', description: '色泽红亮的炖煮菜品' },
  { id: 'cold-dish', name: '凉菜', description: '清爽开胃的凉拌菜' },
  { id: 'fried', name: '油炸', description: '酥脆可口的炸制菜品' }
];



// 用餐人数选项
export const SERVING_OPTIONS = [
  { value: 1, label: '1人份' },
  { value: 2, label: '2人份' },
  { value: 3, label: '3人份' },
  { value: 4, label: '4人份' },
  { value: 6, label: '6人份' },
  { value: 8, label: '8人份' }
];

// 图片风格选项
export const IMAGE_STYLES = [
  { id: 'realistic', name: '写实风格', description: '真实的菜品照片效果' },
  { id: 'artistic', name: '艺术风格', description: '富有艺术感的呈现' },
  { id: 'cartoon', name: '卡通风格', description: '可爱的卡通插画风格' }
];

// 营养成分标签
export const NUTRITION_LABELS = {
  calories: '卡路里',
  protein: '蛋白质',
  carbs: '碳水化合物',
  fat: '脂肪'
};

// 时间单位
export const TIME_UNITS = {
  minute: '分钟',
  hour: '小时'
};

// 默认用户偏好
export const DEFAULT_PREFERENCES = {
  cookingStyle: 'home-style',

  servings: 2,
  favoriteIngredients: [],
  cookingStyles: ['home-style']
};