import * as React from 'react';
import { useState, useEffect } from 'react';
import { ChefHat, Clock, Users, Star, Heart, ArrowLeft, Search, Filter, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Recipe, CookingStep } from '../types';

// 扩展Recipe接口以支持页面特定的字段
interface RecipeWithExtras extends Recipe {
  nameEn?: string;
  image?: string;
  descriptionEn?: string;
  rating?: number;
  tags?: string[];
  isFavorite?: boolean;
  stepsEn?: CookingStep[];
  tips?: string;
  tipsEn?: string;
  saved?: boolean; // 保存状态
}



const RecipesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [recipes, setRecipes] = useState<RecipeWithExtras[]>([]);
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [favoriteRecipes, setFavoriteRecipes] = useState<any[]>([]);

  // 检查用户登录状态
  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (storedUserInfo) {
      try {
        setUserInfo(JSON.parse(storedUserInfo));
      } catch (error) {
        console.error('解析用户信息失败:', error);
      }
    }
  }, []);

  // 加载用户收藏的菜谱
  useEffect(() => {
    const loadFavoriteRecipes = () => {
      try {
        const storedFavorites = localStorage.getItem('favoriteRecipes');
        if (storedFavorites) {
          setFavoriteRecipes(JSON.parse(storedFavorites));
        }
      } catch (error) {
        console.error('加载收藏菜谱失败:', error);
      }
    };
    
    loadFavoriteRecipes();
  }, [userInfo]);

  // 从路由状态或localStorage获取菜谱数据
  useEffect(() => {
    const state = location.state as { recipes?: RecipeWithExtras[], searchParams?: any, savedRecipes?: RecipeWithExtras[], isLoggedIn?: boolean } | null;
    
    if (state?.recipes) {
      // 优先使用路由传递的数据
      setRecipes(state.recipes);
      // 如果有搜索参数，设置对应的语言
      if (state.searchParams?.language) {
        setLanguage(state.searchParams.language);
      }
      
      // 同时更新localStorage以确保数据持久化
      const recipesData = {
        recipes: state.recipes,
        timestamp: Date.now(),
        searchParams: state.searchParams || {}
      };
      localStorage.setItem('generatedRecipes', JSON.stringify(recipesData));
    } else {
      // 尝试从localStorage加载数据
      try {
        const storedData = localStorage.getItem('generatedRecipes');
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.recipes && Array.isArray(parsedData.recipes)) {
            setRecipes(parsedData.recipes);
            // 设置语言
            if (parsedData.searchParams?.language) {
              setLanguage(parsedData.searchParams.language);
            }
            setError(null); // 清除错误状态
          } else {
            throw new Error('Invalid data format');
          }
        } else {
          throw new Error('No stored data');
        }
      } catch (error) {
        console.error('从localStorage加载菜谱数据失败:', error);
        setError(language === 'zh' ? '没有找到菜谱数据，请返回首页重新生成' : 'No recipe data found, please go back to home page and generate again');
      }
    }
  }, [location.state, language]);



  // 图片懒加载
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  const handleImageLoad = (recipeId: string) => {
    setLoadedImages(prev => new Set([...prev, recipeId]));
  };

  // 过滤菜谱
  const filteredRecipes = recipes.filter(recipe => {
    const recipeName = recipe.name || recipe.title || '';
    const recipeDesc = recipe.description || '';
    const matchesSearch = searchTerm === '' || 
      recipeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipeDesc.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === '' || selectedCategory === 'all' || 
      (recipe.tags && recipe.tags.includes(selectedCategory));
    
    return matchesSearch && matchesCategory;
  });

  // 切换收藏状态
  const toggleFavorite = async (recipeId: string) => {
    if (!userInfo) {
      alert('请登录');
      return;
    }

    try {
      const recipe = recipes.find(r => r.id === recipeId);
      if (!recipe) return;

      const isFavorited = favoriteRecipes.some(fav => fav.id === recipeId);
      
      if (isFavorited) {
        // 取消收藏
        const response = await fetch(`/api/favorites/${recipeId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: userInfo.id })
        });
        
        if (response.ok) {
          const updatedFavorites = favoriteRecipes.filter(fav => fav.id !== recipeId);
          setFavoriteRecipes(updatedFavorites);
          localStorage.setItem('favoriteRecipes', JSON.stringify(updatedFavorites));
        }
      } else {
        // 添加收藏
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            userId: userInfo.id,
            recipe: {
              id: recipe.id,
              name: recipe.name,
              nameEn: recipe.nameEn,
              description: recipe.description,
              descriptionEn: recipe.descriptionEn,
              image: recipe.image,
              difficulty: recipe.difficulty,
              cookingTime: recipe.cookingTime,
              servings: recipe.servings,
              rating: recipe.rating,
              ingredients: recipe.ingredients,
              steps: recipe.steps,
              stepsEn: recipe.stepsEn,
              tips: recipe.tips,
              tipsEn: recipe.tipsEn
            }
          })
        });
        
        if (response.ok) {
          const newFavorite = {
            id: recipe.id,
            name: recipe.name,
            nameEn: recipe.nameEn,
            description: recipe.description,
            descriptionEn: recipe.descriptionEn,
            image: recipe.image,
            difficulty: recipe.difficulty,
            cookingTime: recipe.cookingTime,
            servings: recipe.servings,
            rating: recipe.rating,
            ingredients: recipe.ingredients,
            steps: recipe.steps,
            stepsEn: recipe.stepsEn,
            tips: recipe.tips,
            tipsEn: recipe.tipsEn,
            createdAt: new Date().toISOString()
          };
          const updatedFavorites = [...favoriteRecipes, newFavorite];
          setFavoriteRecipes(updatedFavorites);
          localStorage.setItem('favoriteRecipes', JSON.stringify(updatedFavorites));
        }
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
    }
  };

  // 更新localStorage中的菜谱数据
  const updateLocalStorageRecipes = (updatedRecipes: RecipeWithExtras[]) => {
    try {
      const storedData = localStorage.getItem('generatedRecipes');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        parsedData.recipes = updatedRecipes;
        parsedData.timestamp = Date.now();
        localStorage.setItem('generatedRecipes', JSON.stringify(parsedData));
      }
    } catch (error) {
      console.error('更新localStorage失败:', error);
    }
  };





  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100">
      {/* 头部导航 */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-orange-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                to="/" 
                className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>{language === 'zh' ? '返回首页' : 'Back to Home'}</span>
              </Link>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-xl flex items-center justify-center">
                  <ChefHat className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">
                    {language === 'zh' ? '菜谱大全' : 'Recipe Collection'}
                  </h1>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {userInfo && (
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg text-sm">
                    <User className="w-4 h-4 text-gray-600" />
                    <span className="text-gray-700">{userInfo.username}</span>
                  </div>
                </div>
              )}
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'zh' | 'en')}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
              >
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="container mx-auto px-4 py-8">
        {/* 搜索和筛选区域 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative flex-1 lg:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={language === 'zh' ? '搜索菜谱...' : 'Search recipes...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
              >
                <option value="">{language === 'zh' ? '所有分类' : 'All Categories'}</option>
                <option value="breakfast">{language === 'zh' ? '早餐' : 'Breakfast'}</option>
                <option value="lunch">{language === 'zh' ? '午餐' : 'Lunch'}</option>
                <option value="dinner">{language === 'zh' ? '晚餐' : 'Dinner'}</option>
                <option value="dessert">{language === 'zh' ? '甜品' : 'Dessert'}</option>
                <option value="snack">{language === 'zh' ? '小食' : 'Snack'}</option>
              </select>
            </div>
          </div>
        </div>

        {/* 错误状态 */}
        {error && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-r from-red-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {language === 'zh' ? '获取菜谱失败' : 'Failed to get recipes'}
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Link 
              to="/" 
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-orange-400 to-yellow-400 text-white rounded-xl hover:shadow-lg transition-all font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'zh' ? '返回首页' : 'Back to Home'}
            </Link>
          </div>
        )}

        {/* 菜谱网格 */}
        {!error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecipes.map((recipe) => (
            <div key={recipe.id} className="bg-white/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-orange-200 hover:shadow-xl transition-all duration-300 group">
              {/* 菜谱图片 */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={recipe.image || recipe.imageUrl || recipe.image_url}
                  alt={language === 'en' ? recipe.nameEn : (recipe.name || recipe.title)}
                  className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-105 ${
                    loadedImages.has(recipe.id) ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => {
                    console.log(`图片加载成功: ${recipe.id}`, recipe.image);
                    handleImageLoad(recipe.id);
                  }}
                  onError={(e) => {
                    console.error(`图片加载失败: ${recipe.id}`, {
                      src: recipe.image,
                      error: e,
                      recipeName: recipe.name
                    });
                    // 设置为已加载状态以显示占位符
                    handleImageLoad(recipe.id);
                    // 替换为占位图片
                    const img = e.target as HTMLImageElement;
                    img.src = `https://via.placeholder.com/400x300/f97316/ffffff?text=${encodeURIComponent(recipe.name || recipe.title || 'Recipe')}`;
                  }}
                  loading="lazy"
                />
                {!loadedImages.has(recipe.id) && (
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-yellow-100 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
                
                {/* 收藏按钮 */}
                <button
                  onClick={() => toggleFavorite(recipe.id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all"
                >
                  <Heart className={`w-4 h-4 ${recipe.isFavorite ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
                </button>
                

              </div>
              
              {/* 菜谱信息 */}
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {language === 'en' ? recipe.nameEn : (recipe.name || recipe.title)}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {language === 'en' ? recipe.descriptionEn : recipe.description}
                </p>
                
                {/* 菜谱元信息 */}
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{recipe.cookingTime}{language === 'zh' ? '分钟' : 'min'}</span>
                  </div>
                </div>
                
                {/* 查看详情按钮 */}
                <button 
                  onClick={() => navigate(`/recipe/${recipe.id}`, { state: { recipe } })}
                  className="w-full bg-gradient-to-r from-orange-400 to-yellow-400 text-white py-3 rounded-xl hover:shadow-lg transition-all font-medium"
                >
                  {language === 'zh' ? '查看详情' : 'View Details'}
                </button>
              </div>
            </div>
            ))}
          </div>
        )}
        
        {/* 空状态 */}
        {!error && !loading && filteredRecipes.length === 0 && recipes.length > 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {language === 'zh' ? '没有找到相关菜谱' : 'No recipes found'}
            </h3>
            <p className="text-gray-600">
              {language === 'zh' ? '尝试调整搜索条件或筛选选项' : 'Try adjusting your search terms or filters'}
            </p>
          </div>
        )}
        
        {/* 加载状态 */}
        {loading && (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">
              {language === 'zh' ? '正在加载...' : 'Loading...'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default RecipesPage;