import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Sparkles, ArrowRight, Plus, X } from 'lucide-react';
import { INGREDIENT_CATEGORIES } from '../data/ingredients';
import { IngredientCategory, Ingredient, CookingPreferences } from '../types';

// 厨具数据结构
interface CookingTool {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  selected: boolean;
}

// 常见厨具数据
const COOKING_TOOLS: CookingTool[] = [
  { id: 'oven', name: '烤箱', nameEn: 'Oven', icon: '🔥', selected: false },
  { id: 'air-fryer', name: '空气炸锅', nameEn: 'Air Fryer', icon: '💨', selected: false },
  { id: 'steamer', name: '蒸锅', nameEn: 'Steamer', icon: '♨️', selected: false },
  { id: 'wok', name: '炒锅', nameEn: 'Wok', icon: '🍳', selected: false },
  { id: 'rice-cooker', name: '电饭煲', nameEn: 'Rice Cooker', icon: '🍚', selected: false },
  { id: 'pressure-cooker', name: '高压锅', nameEn: 'Pressure Cooker', icon: '⚡', selected: false },
  { id: 'microwave', name: '微波炉', nameEn: 'Microwave', icon: '📡', selected: false },
  { id: 'grill', name: '烧烤架', nameEn: 'Grill', icon: '🔥', selected: false }
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showIngredientSelector, setShowIngredientSelector] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<IngredientCategory | null>(null);
  const [cookingPreferences, setCookingPreferences] = useState<CookingPreferences>({
    cookingStyle: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState('');
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  
  // 用户状态管理
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);
  
  // 检查用户登录状态
  useEffect(() => {
    const checkLoginStatus = () => {
      const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
      const user = localStorage.getItem('user');
      
      if (loggedIn && user) {
        try {
          const userData = JSON.parse(user);
          setIsLoggedIn(true);
          setUserInfo(userData);
        } catch (error) {
          console.error('解析用户信息失败:', error);
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('user');
        }
      }
    };
    
    checkLoginStatus();
  }, []);
  
  // 自定义食材相关状态
  const [customIngredients, setCustomIngredients] = useState<{[categoryId: string]: Ingredient[]}>({});
  const [showAddIngredientModal, setShowAddIngredientModal] = useState(false);
  const [addIngredientCategory, setAddIngredientCategory] = useState<string>('');
  const [newIngredientName, setNewIngredientName] = useState('');
  
  // 厨具相关状态
  const [selectedCookingTools, setSelectedCookingTools] = useState<CookingTool[]>([]);
  const [customCookingTools, setCustomCookingTools] = useState<CookingTool[]>([]);
  const [showAddToolModal, setShowAddToolModal] = useState(false);
  const [newToolName, setNewToolName] = useState('');
  const [newToolNameEn, setNewToolNameEn] = useState('');
  
  // 合并原始分类和自定义食材
  const getCategoriesWithCustomIngredients = () => {
    return INGREDIENT_CATEGORIES.map(category => ({
      ...category,
      ingredients: [
        ...category.ingredients,
        ...(customIngredients[category.id] || [])
      ]
    }));
  };

  // 处理食材分类点击
  const handleCategoryClick = (category: IngredientCategory) => {
    // 获取包含自定义食材的完整分类数据
    const categoryWithCustomIngredients = {
      ...category,
      ingredients: [
        ...category.ingredients,
        ...(customIngredients[category.id] || [])
      ]
    };
    
    setCurrentCategory(categoryWithCustomIngredients);
    setActiveCategory(category.id);
    setShowIngredientSelector(true);
  };

  // 处理食材选择
  const handleIngredientToggle = (ingredient: Ingredient) => {
    setSelectedIngredients(prev => {
      const exists = prev.find(item => item.id === ingredient.id);
      if (exists) {
        return prev.filter(item => item.id !== ingredient.id);
      } else {
        return [...prev, { ...ingredient, selected: true }];
      }
    });
  };

  // 移除已选食材
  const removeIngredient = (ingredientId: string) => {
    setSelectedIngredients(prev => prev.filter(item => item.id !== ingredientId));
  };

  // 关闭食材选择器
  const closeIngredientSelector = () => {
    setShowIngredientSelector(false);
    setActiveCategory(null);
    setCurrentCategory(null);
  };
  
  // 打开添加自定义食材模态框
  const handleAddCustomIngredient = (categoryId: string) => {
    setAddIngredientCategory(categoryId);
    setShowAddIngredientModal(true);
  };
  
  // 添加自定义食材
  const addCustomIngredient = () => {
    if (!newIngredientName.trim() || !addIngredientCategory) return;
    
    // 根据分类ID映射到正确的category类型
    const getCategoryType = (categoryId: string): 'vegetable' | 'meat' | 'seafood' | 'seasoning' | 'grain' => {
      switch (categoryId) {
        case 'vegetable': return 'vegetable';
        case 'meat': return 'meat';
        case 'seafood': return 'seafood';
        case 'seasoning': return 'seasoning';
        case 'grain': return 'grain';
        default: return 'vegetable';
      }
    };
    
    const newIngredient: Ingredient = {
      id: `custom-${Date.now()}`,
      name: newIngredientName.trim(),
      category: getCategoryType(addIngredientCategory),
      icon: '🥘', // 默认图标
      selected: false
    };
    
    setCustomIngredients(prev => ({
      ...prev,
      [addIngredientCategory]: [
        ...(prev[addIngredientCategory] || []),
        newIngredient
      ]
    }));
    
    // 更新当前分类显示的食材列表，确保立即显示新添加的食材
    if (currentCategory && currentCategory.id === addIngredientCategory) {
      setCurrentCategory(prev => prev ? {
        ...prev,
        ingredients: [
          ...prev.ingredients,
          newIngredient
        ]
      } : null);
    }
    
    // 重置状态
    setNewIngredientName('');
    setShowAddIngredientModal(false);
    setAddIngredientCategory('');
  };
  
  // 关闭添加食材模态框
  const closeAddIngredientModal = () => {
    setShowAddIngredientModal(false);
    setNewIngredientName('');
    setAddIngredientCategory('');
  };
  
  // 删除自定义食材
  const removeCustomIngredient = (categoryId: string, ingredientId: string, e?: React.MouseEvent) => {
    // 阻止事件冒泡，避免触发食材选择
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    setCustomIngredients(prev => ({
      ...prev,
      [categoryId]: (prev[categoryId] || []).filter(ingredient => ingredient.id !== ingredientId)
    }));
    
    // 如果该食材已被选中，也要从已选列表中移除
    setSelectedIngredients(prev => prev.filter(item => item.id !== ingredientId));
    
    // 更新当前分类显示的食材列表，确保删除后立即刷新界面
    if (currentCategory && currentCategory.id === categoryId) {
      setCurrentCategory(prev => prev ? {
        ...prev,
        ingredients: prev.ingredients.filter(ingredient => ingredient.id !== ingredientId)
      } : null);
    }
  };
  
  // 获取所有厨具（包含自定义厨具）
  const getAllCookingTools = () => {
    return [...COOKING_TOOLS, ...customCookingTools];
  };
  
  // 处理厨具选择
  const handleCookingToolToggle = (tool: CookingTool) => {
    setSelectedCookingTools(prev => {
      const exists = prev.find(item => item.id === tool.id);
      if (exists) {
        return prev.filter(item => item.id !== tool.id);
      } else {
        return [...prev, { ...tool, selected: true }];
      }
    });
  };
  
  // 移除已选厨具
  const removeCookingTool = (toolId: string) => {
    setSelectedCookingTools(prev => prev.filter(item => item.id !== toolId));
  };
  
  // 添加自定义厨具
  const addCustomCookingTool = () => {
    if (!newToolName.trim()) return;
    
    const newTool: CookingTool = {
      id: `custom-tool-${Date.now()}`,
      name: newToolName.trim(),
      nameEn: newToolNameEn.trim() || newToolName.trim(),
      icon: '🔧', // 默认图标
      selected: false
    };
    
    setCustomCookingTools(prev => [...prev, newTool]);
    
    // 重置状态
    setNewToolName('');
    setNewToolNameEn('');
    setShowAddToolModal(false);
  };
  
  // 关闭添加厨具模态框
  const closeAddToolModal = () => {
    setShowAddToolModal(false);
    setNewToolName('');
    setNewToolNameEn('');
  };
  
  // 删除自定义厨具
  const removeCustomCookingTool = (toolId: string) => {
    setCustomCookingTools(prev => prev.filter(tool => tool.id !== toolId));
    setSelectedCookingTools(prev => prev.filter(tool => tool.id !== toolId));
  };

  // 路由跳转函数
  const handleLogin = () => {
    navigate('/login');
  };

  const handleRegister = () => {
    navigate('/register');
  };

  // 生成菜谱
  const handleGenerateRecipes = async () => {
    if (selectedIngredients.length === 0) {
      alert(language === 'zh' ? '请至少选择一种食材' : 'Please select at least one ingredient');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(language === 'zh' ? '正在准备菜谱...' : 'Preparing recipes...');
    
    try {
      const requestData = {
        ingredients: selectedIngredients.map(i => i.name),
        cookingStyle: cookingPreferences.cookingStyle || '',
        cookingTools: selectedCookingTools.map(t => t.name),
        language: language
      };

      console.log('发送请求数据:', requestData);
      setGenerationProgress(language === 'zh' ? '正在发送请求...' : 'Sending request...');

      const response = await fetch('/api/recipes/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData)
      });

      setGenerationProgress(language === 'zh' ? '正在处理AI响应...' : 'Processing AI response...');
      
      let rawRecipes;
      try {
        rawRecipes = await response.json();
      } catch (parseError) {
        console.error('=== JSON解析错误 ===');
        console.error('解析错误:', parseError);
        console.error('响应状态:', response.status);
        console.error('响应头:', Object.fromEntries(response.headers.entries()));
        throw new Error(`API响应解析失败: ${parseError instanceof Error ? parseError.message : '未知错误'}`);
      }
      
      // 检查响应状态和错误信息
      if (!response.ok) {
        const errorMessage = rawRecipes?.error || rawRecipes?.message || `HTTP error! status: ${response.status}`;
        console.error('=== API错误响应 ===');
        console.error('状态码:', response.status);
        console.error('错误信息:', errorMessage);
        console.error('完整响应:', rawRecipes);
        throw new Error(errorMessage);
      }
      console.log('=== API响应调试信息 ===');
      console.log('API返回的原始数据类型:', typeof rawRecipes);
      console.log('API返回的原始数据:', rawRecipes);
      console.log('是否为数组:', Array.isArray(rawRecipes));
      
      if (rawRecipes && typeof rawRecipes === 'object') {
        console.log('数据结构分析:');
        console.log('- 顶层键:', Object.keys(rawRecipes));
        if (rawRecipes.recipes && Array.isArray(rawRecipes.recipes)) {
          console.log('- recipes字段存在，包含', rawRecipes.recipes.length, '个菜谱');
          console.log('- 第一个菜谱示例:', rawRecipes.recipes[0]);
        }
      }
      
      setGenerationProgress(language === 'zh' ? '正在优化菜谱数据...' : 'Optimizing recipe data...');
      
      // 检查rawRecipes的结构并提取菜谱数组
      let recipesArray;
      if (Array.isArray(rawRecipes)) {
        recipesArray = rawRecipes;
        console.log('直接使用数组格式的数据');
      } else if (rawRecipes && rawRecipes.success && rawRecipes.data && rawRecipes.data.recipes && Array.isArray(rawRecipes.data.recipes)) {
        recipesArray = rawRecipes.data.recipes;
        console.log('从data.recipes字段提取数组数据');
      } else if (rawRecipes && rawRecipes.recipes && Array.isArray(rawRecipes.recipes)) {
        recipesArray = rawRecipes.recipes;
        console.log('从recipes字段提取数组数据');
      } else if (rawRecipes && rawRecipes.data && Array.isArray(rawRecipes.data)) {
        recipesArray = rawRecipes.data;
        console.log('从data字段提取数组数据');
      } else if (rawRecipes && typeof rawRecipes === 'object') {
        recipesArray = [rawRecipes];
        console.log('将单个对象包装为数组');
      } else {
        throw new Error('无法解析API返回的数据结构');
      }
      
      console.log('=== 数据适配过程 ===');
      console.log('提取的菜谱数组:', recipesArray);
      console.log('菜谱数量:', recipesArray.length);
      
      // 适配菜谱数据结构，添加缺失字段
      const adaptedRecipes = recipesArray.map((recipe: any, index: number) => {
        console.log(`处理第${index + 1}个菜谱:`, recipe);
        
        // 检查必要字段
        const requiredFields = ['id', 'name', 'image', 'description'];
        const missingFields = requiredFields.filter(field => !recipe[field]);
        if (missingFields.length > 0) {
          console.warn(`菜谱${index + 1}缺少字段:`, missingFields);
        }
        
        // 生成菜谱相关的图片提示词
        const recipeName = recipe.name || `菜谱${index + 1}`;
        const recipeDesc = recipe.description || '美味菜谱';
        
        // 构建专门的菜谱图片提示词，确保生成的是真正的菜谱图片
        const recipeImagePrompt = `${recipeName} 菜谱 美食摄影 精美菜品 restaurant quality food photography delicious ${recipeName} recipe dish cooking food`;
        
        const imageUrl = `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(recipeImagePrompt)}&image_size=square_hd`;
        console.log(`菜谱${index + 1}图片生成:`);
        console.log('- 菜谱名称:', recipeName);
        console.log('- 菜谱描述:', recipeDesc);
        console.log('- 生成的图片提示词:', recipeImagePrompt);
        console.log('- URL编码后的提示词:', encodeURIComponent(recipeImagePrompt));
        console.log('- 完整图片生成URL:', imageUrl);
        
        // 确保steps字段格式正确（转换为CookingStep数组）
        const processedSteps = recipe.steps || [];
        const formattedInstructions = processedSteps.map((step: any, stepIndex: number) => {
          if (typeof step === 'string') {
            return {
              stepNumber: stepIndex + 1,
              description: step
            };
          } else if (step && typeof step === 'object') {
            return {
              stepNumber: step.stepNumber || stepIndex + 1,
              description: step.description || step.text || String(step),
              duration: step.duration,
              tips: step.tips
            };
          }
          return {
            stepNumber: stepIndex + 1,
            description: String(step)
          };
        });
        
        const adaptedRecipe = {
          ...recipe,
          id: recipe.id || `recipe-${Date.now()}-${index}`, // 确保每个菜谱都有唯一ID
          // 数据库字段
          title: recipe.name || `菜谱${index + 1}`, // 数据库使用title字段
          cooking_time: recipe.cookingTime || 30, // 数据库使用cooking_time字段
          instructions: formattedInstructions, // 数据库使用instructions字段，确保格式正确
          image_url: imageUrl, // 数据库使用image_url字段
          servings: recipe.servings || 2, // 数据库字段
          difficulty: recipe.difficulty || '简单', // 数据库字段
          ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [], // 确保是数组格式
          // 前端显示字段（保持兼容性）
          name: recipe.name || `菜谱${index + 1}`, // 前端显示使用name字段
          nameEn: recipe.nameEn || `Recipe ${index + 1}`, // 确保有英文名称
          description: recipe.description || '美味菜谱', // 确保有描述
          descriptionEn: recipe.descriptionEn || 'Delicious recipe', // 确保有英文描述
          cookingTime: recipe.cookingTime || 30, // 前端显示使用cookingTime字段
          steps: formattedInstructions, // 前端显示使用steps字段，与instructions保持一致
          rating: recipe.rating || 4.5, // 确保有评分
          isFavorite: false, // 添加收藏状态字段
          tags: recipe.tags || [], // 添加标签字段
          image: imageUrl, // 前端显示使用image字段
          imageUrl: imageUrl // 前端显示使用imageUrl字段
        };
        
        console.log(`菜谱${index + 1}适配结果:`, adaptedRecipe);
        return adaptedRecipe;
      });
      
      console.log('=== 最终适配结果 ===');
      console.log('适配后的菜谱数据:', adaptedRecipes);
      console.log('适配后菜谱数量:', adaptedRecipes.length);
      
      setGenerationProgress(language === 'zh' ? '菜谱生成完成！正在跳转...' : 'Recipes generated! Redirecting...');

      // 保存菜谱数据到localStorage（无论是否登录都保存，确保数据持久化）
      const recipesData = {
        recipes: adaptedRecipes,
        timestamp: Date.now(),
        searchParams: requestData
      };
      localStorage.setItem('generatedRecipes', JSON.stringify(recipesData));

      // 检查用户登录状态
      const userInfo = localStorage.getItem('userInfo');
      let savedRecipes = adaptedRecipes;
      
      if (userInfo) {
        // 用户已登录，保存菜谱到数据库
        try {
          const user = JSON.parse(userInfo);
          // 验证用户数据结构
          if (!user || !user.id) {
            throw new Error('Invalid user data');
          }
          setGenerationProgress(language === 'zh' ? '正在生成...' : 'Generating...');
          
          // 批量保存菜谱到数据库
          const savePromises = adaptedRecipes.map(async (recipe) => {
            try {
              const response = await fetch('/api/recipes/save', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  userId: user.id,
                  recipes: [recipe]
                })
              });
              
              if (response.ok) {
                const result = await response.json();
                console.log('菜谱保存成功:', result);
                // 后端返回的是savedRecipes数组，取第一个元素的id
                const savedRecipe = result.savedRecipes?.[0];
                if (savedRecipe && savedRecipe.id) {
                  return { ...recipe, id: savedRecipe.id, saved: true };
                } else {
                  console.warn('保存成功但未返回ID:', result);
                  return { ...recipe, saved: true };
                }
              } else {
                console.warn('菜谱保存失败:', recipe.name);
                return { ...recipe, saved: false };
              }
            } catch (error) {
              console.error('保存菜谱时出错:', error);
              return { ...recipe, saved: false };
            }
          });
          
          savedRecipes = await Promise.all(savePromises);
          console.log('菜谱保存完成，成功保存:', savedRecipes.filter(r => r.saved).length, '个菜谱');
          
        } catch (error) {
          console.error('保存菜谱到数据库时出错:', error);
          // 即使保存失败，也继续显示菜谱
        }
      } else {
        // 用户未登录，菜谱仅保存在本地
        console.log('用户未登录，菜谱仅保存在本地存储中');
        localStorage.setItem('tempRecipes', JSON.stringify(adaptedRecipes));
      }

      // 添加短暂延迟让用户看到完成状态
      setTimeout(() => {
        navigate('/recipes', {
          state: {
            recipes: savedRecipes,
            searchParams: requestData,
            isLoggedIn: !!userInfo
          }
        });
      }, 500);
      
    } catch (error) {
      console.error('=== 菜谱生成错误 ===');
      console.error('错误类型:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('错误信息:', error instanceof Error ? error.message : error);
      console.error('错误堆栈:', error instanceof Error ? error.stack : 'No stack trace');
      console.error('请求参数:', {
        selectedIngredients,
        selectedCookingTools,
        cookingPreferences,
        language
      });
      
      let errorMessage;
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch')) {
          errorMessage = language === 'zh' ? '网络连接失败，请检查网络后重试' : 'Network connection failed, please check your connection and try again';
        } else if (error.message.includes('JSON解析失败') || error.message.includes('API响应解析失败')) {
          errorMessage = language === 'zh' ? 'API响应格式错误，请稍后重试' : 'API response format error, please try again later';
        } else if (error.message.includes('无法解析API返回的数据结构')) {
          errorMessage = language === 'zh' ? 'API返回的数据格式不正确' : 'API returned incorrect data format';
        } else {
          errorMessage = error.message;
        }
      } else {
        errorMessage = language === 'zh' ? '生成菜谱失败，请重试' : 'Failed to generate recipes, please try again';
      }
      
      setGenerationProgress('');
      alert(errorMessage);
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
        setGenerationProgress('');
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100">
      {/* 头部区域 */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-orange-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-xl flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">一人食🍽️</h1>

              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'zh' | 'en')}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
              >
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
              {isLoggedIn && userInfo ? (
                <div className="flex items-center space-x-3">
                  <span className="text-gray-700 font-medium">
                    {language === 'zh' ? `欢迎，${userInfo.username}` : `Welcome, ${userInfo.username}`}
                  </span>
                  <button 
                    onClick={() => navigate('/history')}
                    className="text-gray-600 hover:text-orange-600 transition-colors px-3 py-1 rounded-lg hover:bg-orange-50"
                  >
                    {language === 'zh' ? '查看收藏' : 'View Favorites'}
                  </button>
                  <button 
                    onClick={() => {
                      localStorage.removeItem('userInfo');
                      localStorage.removeItem('isLoggedIn');
                      setIsLoggedIn(false);
                      setUserInfo(null);
                    }}
                    className="text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    {language === 'zh' ? '退出' : 'Logout'}
                  </button>
                </div>
              ) : (
                <>
                  <button 
                    onClick={handleLogin}
                    className="text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    {language === 'zh' ? '登录' : 'Login'}
                  </button>
                  <button 
                    onClick={handleRegister}
                    className="bg-gradient-to-r from-orange-400 to-yellow-400 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all"
                  >
                    {language === 'zh' ? '注册' : 'Sign Up'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="container mx-auto px-4 py-8">
        {/* 欢迎区域 */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
            {language === 'zh' ? '告诉我你有什么食材' : 'Tell me what ingredients you have'}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {language === 'zh' 
              ? '选择你现有的食材，我们的AI助手将为你推荐最适合的美味菜谱' 
              : 'Select your available ingredients, and our AI assistant will recommend the most suitable delicious recipes for you'
            }
          </p>
        </div>

        {/* 已选食材展示 */}
        {selectedIngredients.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-orange-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <span className="w-2 h-2 bg-orange-400 rounded-full mr-3"></span>
              {language === 'zh' ? `已选食材 (${selectedIngredients.length})` : `Selected Ingredients (${selectedIngredients.length})`}
            </h3>
            <div className="flex flex-wrap gap-3">
              {selectedIngredients.map((ingredient) => (
                <div
                  key={ingredient.id}
                  className="bg-gradient-to-r from-orange-100 to-yellow-100 border border-orange-200 rounded-xl px-4 py-2 flex items-center space-x-2 group hover:shadow-md transition-all"
                >
                  <span className="text-lg">{ingredient.icon}</span>
                  <span className="text-gray-700 font-medium">{ingredient.name}</span>
                  <button
                    onClick={() => removeIngredient(ingredient.id)}
                    className="w-5 h-5 bg-orange-200 hover:bg-red-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <X className="w-3 h-3 text-gray-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 食材分类选择 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 sm:p-6 md:p-8 mb-8 border border-orange-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            {language === 'zh' ? '食材分类' : 'Ingredient Categories'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {getCategoriesWithCustomIngredients().map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category)}
                className={`ingredient-category-btn ${
                  activeCategory === category.id
                    ? 'ring-2 ring-orange-400 bg-gradient-to-br from-orange-100 to-yellow-100'
                    : 'hover:bg-gradient-to-br hover:from-orange-50 hover:to-yellow-50'
                }`}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl mb-3">{category.icon}</div>
                <div className="text-sm sm:text-base md:text-lg font-semibold text-gray-800">{language === 'en' ? category.nameEn : category.name}</div>
                <div className="text-xs sm:text-sm text-gray-600 mt-1">
                    {category.ingredients.length} {language === 'en' ? 'items' : '种食材'}
                  </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="w-5 h-5 text-orange-500" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 烹饪偏好设置 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 mb-8 border border-orange-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            {language === 'zh' ? '烹饪偏好' : 'Cooking Preferences'}
          </h3>
          <div className="space-y-6">
            {/* 烹饪方式标签输入 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {language === 'zh' ? '烹饪方式标签' : 'Cooking Style Tags'}
              </label>
              <input
                type="text"
                value={cookingPreferences.cookingStyle}
                onChange={(e) => setCookingPreferences(prev => ({ ...prev, cookingStyle: e.target.value }))}
                placeholder={language === 'zh' ? '输入烹饪标签，如：#水煮 #健身餐 #清淡' : 'Enter cooking tags, e.g.: #boiled #fitness #light #quick'}
                className="w-full px-4 py-3 border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80"
              />
            </div>
            
            {/* 厨具选择 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {language === 'zh' ? '可用厨具' : 'Available Cooking Tools'}
              </label>
              
              {/* 已选厨具展示 */}
              {selectedCookingTools.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedCookingTools.map((tool) => (
                      <div
                        key={tool.id}
                        className="bg-gradient-to-r from-orange-100 to-yellow-100 border border-orange-200 rounded-lg px-3 py-1 flex items-center space-x-2 group hover:shadow-md transition-all"
                      >
                        <span className="text-sm">{tool.icon}</span>
                        <span className="text-sm text-gray-700 font-medium">{language === 'en' ? tool.nameEn : tool.name}</span>
                        <button
                          onClick={() => removeCookingTool(tool.id)}
                          className="w-4 h-4 bg-orange-200 hover:bg-red-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X className="w-2 h-2 text-gray-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 厨具选择按钮网格 */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {getAllCookingTools().map((tool) => {
                  const isSelected = selectedCookingTools.some(item => item.id === tool.id);
                  const isCustomTool = tool.id.startsWith('custom-tool-');
                  return (
                    <div key={tool.id} className="relative group">
                      <button
                        onClick={() => handleCookingToolToggle(tool)}
                        className={`w-full p-3 rounded-xl border-2 transition-all text-center relative ${
                          isSelected
                            ? 'border-orange-400 bg-gradient-to-br from-orange-100 to-yellow-100'
                            : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                        }`}
                      >
                        <div className="text-lg sm:text-xl md:text-2xl mb-2">{tool.icon}</div>
                        <div className="text-xs sm:text-sm font-medium text-gray-800">
                          {language === 'en' ? tool.nameEn : tool.name}
                        </div>
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </button>
                      {isCustomTool && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeCustomCookingTool(tool.id);
                          }}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg z-10"
                          title={language === 'zh' ? '删除自定义厨具' : 'Remove custom tool'}
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      )}
                    </div>
                  );
                })}
                
                {/* 添加自定义厨具按钮 */}
                <button
                  onClick={() => setShowAddToolModal(true)}
                  className="p-3 rounded-xl border-2 border-dashed border-orange-300 hover:border-orange-400 hover:bg-orange-50 transition-all text-center group"
                >
                  <div className="text-lg sm:text-xl md:text-2xl mb-2 text-orange-400 group-hover:text-orange-500">
                    <Plus className="w-6 h-6 mx-auto" />
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-orange-600 group-hover:text-orange-700">
                    {language === 'zh' ? '添加厨具' : 'Add Tool'}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 生成菜谱按钮 */}
        <div className="text-center">
          <button
            onClick={handleGenerateRecipes}
            disabled={selectedIngredients.length === 0 || isGenerating}
            className="btn-primary btn-lg inline-flex items-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{generationProgress || (language === 'zh' ? '正在生成菜谱...' : 'Generating recipes...')}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>{language === 'zh' ? '生成美味菜谱' : 'Generate Delicious Recipes'}</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
          


        </div>
      </main>

      {/* 食材选择弹窗 */}
      {showIngredientSelector && currentCategory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{currentCategory.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{currentCategory.name}</h3>
                    <p className="text-gray-600">
                      {language === 'zh' ? '选择你拥有的食材' : 'Select the ingredients you have'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={closeIngredientSelector}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto max-h-96">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {currentCategory.ingredients.map((ingredient) => {
                  const isSelected = selectedIngredients.some(item => item.id === ingredient.id);
                  const isCustomIngredient = ingredient.id.startsWith('custom-');
                  return (
                    <div key={ingredient.id} className="relative group">
                      <button
                        onClick={() => handleIngredientToggle(ingredient)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-center ${
                          isSelected
                            ? 'border-orange-400 bg-gradient-to-br from-orange-100 to-yellow-100'
                            : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                        }`}
                      >
                        <div className="text-2xl mb-2">{ingredient.icon}</div>
                        <div className="text-sm font-medium text-gray-800">{ingredient.name}</div>
                        {isSelected && (
                          <div className="w-5 h-5 bg-orange-400 rounded-full flex items-center justify-center mx-auto mt-2">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </button>
                      {isCustomIngredient && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeCustomIngredient(currentCategory.id, ingredient.id, e);
                          }}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg z-10"
                          title="删除自定义食材"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      )}
                    </div>
                  );
                })}
                
                {/* 添加自定义食材按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddCustomIngredient(currentCategory.id);
                  }}
                  className="p-4 rounded-xl border-2 border-dashed border-orange-300 hover:border-orange-400 hover:bg-orange-50 transition-all text-center group"
                >
                  <div className="text-2xl mb-2 text-orange-400 group-hover:text-orange-500">
                    <Plus className="w-8 h-8 mx-auto" />
                  </div>
                  <div className="text-sm font-medium text-orange-600 group-hover:text-orange-700">
                    {language === 'zh' ? '添加食材' : 'Add Ingredient'}
                  </div>
                </button>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={closeIngredientSelector}
                className="w-full btn-primary"
              >
                {language === 'zh' ? '确认选择' : 'Confirm Selection'} ({selectedIngredients.filter(item => 
                  currentCategory.ingredients.some(ing => ing.id === item.id)
                ).length})
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* 添加自定义食材模态框 */}
      {showAddIngredientModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">
                  {language === 'zh' ? '添加自定义食材' : 'Add Custom Ingredient'}
                </h3>
                <button
                  onClick={closeAddIngredientModal}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'zh' ? '食材名称' : 'Ingredient Name'}
                </label>
                <input
                  type="text"
                  value={newIngredientName}
                  onChange={(e) => setNewIngredientName(e.target.value)}
                  placeholder={language === 'zh' ? '请输入食材名称' : 'Please enter ingredient name'}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addCustomIngredient();
                    }
                  }}
                  autoFocus
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={closeAddIngredientModal}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {language === 'zh' ? '取消' : 'Cancel'}
                </button>
                <button
                  onClick={addCustomIngredient}
                  disabled={!newIngredientName.trim()}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-400 to-yellow-400 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {language === 'zh' ? '添加' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 添加自定义厨具模态框 */}
      {showAddToolModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">
                  {language === 'zh' ? '添加自定义厨具' : 'Add Custom Cooking Tool'}
                </h3>
                <button
                  onClick={closeAddToolModal}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'zh' ? '厨具名称（中文）' : 'Tool Name (Chinese)'}
                  </label>
                  <input
                    type="text"
                    value={newToolName}
                    onChange={(e) => setNewToolName(e.target.value)}
                    placeholder={language === 'zh' ? '请输入厨具名称' : 'Please enter tool name'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'zh' ? '厨具名称（英文）' : 'Tool Name (English)'}
                  </label>
                  <input
                    type="text"
                    value={newToolNameEn}
                    onChange={(e) => setNewToolNameEn(e.target.value)}
                    placeholder={language === 'zh' ? '请输入英文名称（可选）' : 'Please enter English name (optional)'}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addCustomCookingTool();
                      }
                    }}
                  />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={closeAddToolModal}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {language === 'zh' ? '取消' : 'Cancel'}
                </button>
                <button
                  onClick={addCustomCookingTool}
                  disabled={!newToolName.trim()}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-400 to-yellow-400 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {language === 'zh' ? '添加' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;