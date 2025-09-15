// 用户接口
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

// 用户认证接口
export interface AuthUser extends User {
  token: string;
}

// 食材接口
export interface Ingredient {
  id: string;
  name: string;
  category: 'vegetable' | 'meat' | 'seafood' | 'seasoning' | 'grain';
  icon: string;
  selected: boolean;
}

// 食材分类接口
export interface IngredientCategory {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  color: string;
  ingredients: Ingredient[];
}

// 烹饪步骤接口
export interface CookingStep {
  stepNumber: number;
  description: string;
  duration?: number; // 分钟
  tips?: string;
}

// 菜谱接口
export interface Recipe {
  id: string;
  title: string; // 对应数据库的title字段
  name?: string; // 保留兼容性，用于显示
  description: string;
  cookingTime: number; // 总时间（分钟）
  cooking_time?: number; // 对应数据库字段
  instructions: CookingStep[]; // 对应数据库的instructions字段
  steps?: CookingStep[]; // 保留兼容性
  seasonings?: string[];
  ingredients: string[]; // 使用的食材名称
  imageUrl?: string; // 前端使用
  image_url?: string; // 对应数据库字段
  image?: string; // 兼容HomePage生成的数据
  difficulty?: string; // 对应数据库字段
  servings?: number; // 对应数据库字段
  user_id?: string; // 对应数据库字段
  created_at?: string; // 对应数据库字段
  updated_at?: string; // 对应数据库字段
  nutrition?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

// 菜谱记录接口（数据库存储）
export interface RecipeRecord {
  id: string;
  userId: string;
  recipeName: string;
  ingredients: string[];
  recipeContent: Recipe[];
  cookingStyle?: string;

  servings?: number;
  createdAt: Date;
}

// 图片记录接口
export interface ImageRecord {
  id: string;
  recipeRecordId: string;
  imageUrl: string;
  style?: string;
  description?: string;
  filePath: string;
  createdAt: Date;
}

// 用户偏好接口
export interface UserPreferences {
  id: string;
  userId: string;
  favoriteIngredients: string[];
  cookingStyles: string[];

  defaultServings?: number;
  updatedAt: Date;
}

// API请求接口
export interface RecipeGenerationRequest {
  ingredients: string[];
  cookingStyle?: string;

  servings?: number;
}

export interface ImageGenerationRequest {
  recipeId: string;
  recipeName: string;
  style?: 'realistic' | 'artistic' | 'cartoon';
  description?: string;
}

// API响应接口
export interface RecipeGenerationResponse {
  success: boolean;
  recipes: Recipe[];
  recipeId: string;
}

export interface ImageGenerationResponse {
  success: boolean;
  imageUrl: string;
  imageId: string;
}

// 应用状态接口
export interface AppState {
  user: AuthUser | null;
  selectedIngredients: Ingredient[];
  availableCategories: IngredientCategory[];
  generatedRecipes: Recipe[];
  recipeHistory: RecipeRecord[];
  isLoading: boolean;
  error?: string;
  currentView: 'ingredient-selection' | 'recipe-display' | 'history' | 'profile';
}

// 烹饪偏好接口
export interface CookingPreferences {
  cookingStyle: string;
}

// 路由参数接口
export interface RouteParams {
  recipeId?: string;
  userId?: string;
}

// 表单数据接口
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
}

export interface ProfileFormData {
  name: string;
  email: string;
  favoriteIngredients: string[];
  cookingStyles: string[];

  defaultServings: number;
}

// 组件Props接口
export interface IngredientCategoryProps {
  category: IngredientCategory;
  onCategoryClick: (category: IngredientCategory) => void;
  isSelected: boolean;
}

export interface IngredientSelectorProps {
  ingredients: Ingredient[];
  selectedIngredients: Ingredient[];
  onIngredientToggle: (ingredient: Ingredient) => void;
  onClose: () => void;
}

export interface RecipeCardProps {
  recipe: Recipe;
  onViewDetails: (recipe: Recipe) => void;
  onGenerateImage?: (recipe: Recipe) => void;
  onSave?: (recipe: Recipe) => void;
  showSaveButton?: boolean;
}

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// 错误类型
export interface AppError {
  message: string;
  code?: string;
  details?: any;
}

// 分页接口
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 搜索过滤接口
export interface SearchFilters {
  query?: string;
  ingredients?: string[];
  cookingStyle?: string;

  dateRange?: {
    start: Date;
    end: Date;
  };
}