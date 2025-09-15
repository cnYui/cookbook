import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Clock, Users, ChefHat, Star, Bookmark, Share2, Camera, Download, Play, Pause } from 'lucide-react';
import { Recipe, CookingStep } from '../types';

// 模拟菜谱数据
const mockRecipes: Recipe[] = [
  {
    id: '1',
    name: '番茄炒鸡蛋',
    title: '番茄炒鸡蛋',
    description: '经典家常菜，酸甜可口，营养丰富，老少皆宜的美味佳肴。',
    cookingTime: 15,
    cooking_time: 15,
    ingredients: ['鸡蛋', '西红柿', '葱', '盐', '糖', '生抽'],
    seasonings: ['盐', '糖', '生抽', '香油'],
    instructions: [
      {
        stepNumber: 1,
        description: '将鸡蛋打散，加入少许盐调味，搅拌均匀备用。',
        duration: 2,
        tips: '打蛋时可以加一点点水，炒出来更嫩滑'
      },
      {
        stepNumber: 2,
        description: '西红柿洗净切块，葱切段备用。',
        duration: 3,
        tips: '西红柿可以先用开水烫一下去皮，口感更好'
      },
      {
        stepNumber: 3,
        description: '热锅下油，倒入蛋液快速炒熟盛起备用。',
        duration: 3,
        tips: '油温要够热，蛋液下锅后快速搅拌'
      },
      {
        stepNumber: 4,
        description: '锅内留底油，下西红柿块炒出汁水，加糖和生抽调味。',
        duration: 5,
        tips: '炒西红柿要有耐心，充分出汁才香'
      },
      {
        stepNumber: 5,
        description: '倒入炒好的鸡蛋，快速翻炒均匀，撒葱花即可出锅。',
        duration: 2,
        tips: '最后炒制时间不要太长，保持鸡蛋嫩滑'
      }
    ],
    steps: [
      {
        stepNumber: 1,
        description: '将鸡蛋打散，加入少许盐调味，搅拌均匀备用。',
        duration: 2,
        tips: '打蛋时可以加一点点水，炒出来更嫩滑'
      },
      {
        stepNumber: 2,
        description: '西红柿洗净切块，葱切段备用。',
        duration: 3,
        tips: '西红柿可以先用开水烫一下去皮，口感更好'
      },
      {
        stepNumber: 3,
        description: '热锅下油，倒入蛋液快速炒熟盛起备用。',
        duration: 3,
        tips: '油温要够热，蛋液下锅后快速搅拌'
      },
      {
        stepNumber: 4,
        description: '锅内留底油，下西红柿块炒出汁水，加糖和生抽调味。',
        duration: 5,
        tips: '炒西红柿要有耐心，充分出汁才香'
      },
      {
        stepNumber: 5,
        description: '倒入炒好的鸡蛋，快速翻炒均匀，撒葱花即可出锅。',
        duration: 2,
        tips: '最后炒制时间不要太长，保持鸡蛋嫩滑'
      }
    ],
    nutrition: {
      calories: 180,
      protein: 12,
      carbs: 8,
      fat: 11
    }
  },
  {
    id: '2',
    name: '宫保鸡丁',
    title: '宫保鸡丁',
    description: '川菜经典，麻辣鲜香，鸡肉嫩滑，花生酥脆，口感层次丰富。',
    cookingTime: 25,
    cooking_time: 25,
    ingredients: ['鸡胸肉', '花生米', '干辣椒', '花椒', '葱', '姜', '蒜'],
    seasonings: ['生抽', '老抽', '料酒', '醋', '糖', '盐', '淀粉'],
    instructions: [
      {
        stepNumber: 1,
        description: '鸡胸肉切丁，用料酒、生抽、淀粉腌制15分钟',
        duration: 15,
        tips: '鸡肉切丁要均匀，腌制时间充足才入味'
      },
      {
        stepNumber: 2,
        description: '花生米过油炸至金黄酥脆，捞起沥油备用',
        duration: 3,
        tips: '花生米要用小火慢炸，避免外焦内生'
      },
      {
        stepNumber: 3,
        description: '调制宫保汁：生抽、老抽、醋、糖、盐调匀',
        duration: 2,
        tips: '宫保汁的比例很重要，酸甜适中'
      },
      {
        stepNumber: 4,
        description: '热锅下油，爆香干辣椒和花椒，下鸡丁炒至变色',
        duration: 3,
        tips: '火候要大，快速炒制保持鸡肉嫩滑'
      },
      {
        stepNumber: 5,
        description: '倒入宫保汁炒匀，最后加入花生米和葱段即可',
        duration: 2,
        tips: '最后调味要快，保持花生的酥脆'
      }
    ],
    steps: [
      {
        stepNumber: 1,
        description: '鸡胸肉切丁，用料酒、生抽、淀粉腌制15分钟。',
        duration: 15,
        tips: '鸡肉切丁要均匀，腌制时间充足才入味'
      },
      {
        stepNumber: 2,
        description: '花生米过油炸至金黄酥脆，捞起沥油备用。',
        duration: 3,
        tips: '花生米要用小火慢炸，避免外焦内生'
      },
      {
        stepNumber: 3,
        description: '调制宫保汁：生抽、老抽、醋、糖、盐调匀。',
        duration: 2,
        tips: '宫保汁的比例很重要，酸甜适中'
      },
      {
        stepNumber: 4,
        description: '热锅下油，爆香干辣椒和花椒，下鸡丁炒至变色。',
        duration: 3,
        tips: '火候要大，快速炒制保持鸡肉嫩滑'
      },
      {
        stepNumber: 5,
        description: '倒入宫保汁炒匀，最后加入花生米和葱段即可。',
        duration: 2,
        tips: '最后调味要快，保持花生的酥脆'
      }
    ],
    nutrition: {
      calories: 320,
      protein: 28,
      carbs: 12,
      fat: 18
    }
  }
];

const RecipePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentStep = currentRecipe?.steps?.[currentStepIndex];

  // 获取菜谱数据
  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id) {
        setError('菜谱ID不存在');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // 优先使用从路由state传递的recipe数据
        const stateRecipe = location.state?.recipe;
        console.log('RecipePage - 路由参数ID:', id);
        console.log('RecipePage - 路由state数据:', location.state);
        console.log('RecipePage - stateRecipe:', stateRecipe);
        
        if (stateRecipe && stateRecipe.id === id) {
          console.log('RecipePage - 使用路由state中的菜谱数据');
          setCurrentRecipe(stateRecipe);
          setLoading(false);
          return;
        }
        
        // 其次尝试从localStorage获取生成的菜谱数据
        const storedRecipes = localStorage.getItem('generatedRecipes') || localStorage.getItem('tempRecipes');
        if (storedRecipes) {
          try {
            const recipes = JSON.parse(storedRecipes);
            // 验证数据结构
            if (!Array.isArray(recipes)) {
              console.error('Invalid recipes data structure in localStorage');
            } else {
              const recipe = recipes.find((r: Recipe) => r.id === id);
              if (recipe) {
                console.log('RecipePage - 从localStorage找到菜谱数据');
                setCurrentRecipe(recipe);
                setLoading(false);
                return;
              }
            }
          } catch (parseError) {
            console.error('Error parsing stored recipes:', parseError);
          }
        }

        // 如果localStorage中没有，尝试从后端API获取
        const token = localStorage.getItem('token');
        if (token) {
          const response = await fetch(`/api/recipes/user`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.recipes) {
              const recipe = data.recipes.find((r: Recipe) => r.id === id);
              if (recipe) {
                setCurrentRecipe(recipe);
                setLoading(false);
                return;
              }
            }
          }
        }

        // 如果都没有找到，使用mock数据作为fallback
        const mockRecipe = mockRecipes.find(r => r.id === id);
        if (mockRecipe) {
          setCurrentRecipe(mockRecipe);
        } else {
          setError('菜谱不存在');
        }
      } catch (err) {
        console.error('获取菜谱失败:', err);
        setError('获取菜谱失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, location.state]);

  // 计时器效果
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            // 播放提示音或显示通知
            alert('计时完成！');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeRemaining]);

  // 开始步骤计时
  const startStepTimer = () => {
    if (currentStep?.duration) {
      setTimeRemaining(currentStep.duration * 60); // 转换为秒
      setIsTimerRunning(true);
    }
  };

  // 暂停/继续计时
  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  // 重置计时器
  const resetTimer = () => {
    setIsTimerRunning(false);
    if (currentStep?.duration) {
      setTimeRemaining(currentStep.duration * 60);
    }
  };

  // 格式化时间显示
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 下一步
  const nextStep = () => {
    if (currentRecipe?.steps && currentStepIndex < currentRecipe.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
      setIsTimerRunning(false);
      setTimeRemaining(0);
    }
  };

  // 上一步
  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
      setIsTimerRunning(false);
      setTimeRemaining(0);
    }
  };

  // 当步骤改变时重置计时器状态
  useEffect(() => {
    setIsTimerRunning(false);
    setTimeRemaining(0);
  }, [currentStepIndex]);



  // 收藏菜谱
  const toggleSave = () => {
    setIsSaved(!isSaved);
    // TODO: 调用API保存到用户收藏
  };

  // 分享菜谱
  const shareRecipe = () => {
    // TODO: 实现分享功能
    if (navigator.share) {
      navigator.share({
        title: currentRecipe.name,
        text: currentRecipe.description,
        url: window.location.href
      });
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(window.location.href);
      alert('链接已复制到剪贴板');
    }
  };

  // 生成菜谱图片
  const generateImage = () => {
    // TODO: 调用图片生成API
    alert('正在生成菜谱图片...');
  };

  // 返回菜谱列表页面
  const goBack = () => {
    // 确保返回时保持数据一致性，不传递state让RecipesPage从localStorage加载数据
    navigate('/recipes');
  };

  // 加载状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🍳</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">加载中...</h2>
          <p className="text-gray-600">正在获取菜谱详情</p>
        </div>
      </div>
    );
  }

  // 错误状态
  if (error || !currentRecipe) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{error || '菜谱不存在'}</h2>
          <p className="text-gray-600 mb-6">请检查菜谱链接或返回菜谱列表</p>
          <button onClick={goBack} className="btn-primary">
            返回菜谱列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100">
      {/* 头部导航 */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-orange-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={goBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回</span>
            </button>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSave}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved ? 'bg-orange-100 text-orange-600' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={shareRecipe}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={generateImage}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
            {/* 菜谱信息卡片 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-orange-200">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-800 mb-3">{currentRecipe.name}</h1>
                  <p className="text-gray-600 text-lg mb-4">{currentRecipe.description}</p>
                  
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-5 h-5 text-orange-500" />
                      <span className="text-gray-700">{currentRecipe.cookingTime} 分钟</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Users className="w-5 h-5 text-orange-500" />
                      <span className="text-gray-700">2-3人份</span>
                    </div>
                  </div>
                </div>
                
                <div className="ml-6">
                  <div className="w-32 h-32 bg-gradient-to-br from-orange-200 to-yellow-200 rounded-2xl flex items-center justify-center">
                    <span className="text-4xl">🍳</span>
                  </div>
                </div>
              </div>

              {/* 食材列表 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">主要食材</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentRecipe.ingredients?.map((ingredient, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gradient-to-r from-orange-100 to-yellow-100 border border-orange-200 rounded-full text-sm text-gray-700"
                      >
                        {ingredient}
                      </span>
                    )) || (
                      <span className="text-gray-500 text-sm">暂无食材信息</span>
                    )}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">调料</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentRecipe.seasonings?.map((seasoning, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 border border-gray-200 rounded-full text-sm text-gray-700"
                      >
                        {seasoning}
                      </span>
                    )) || (
                      <span className="text-gray-500 text-sm">暂无调料信息</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 营养信息 */}
              {currentRecipe.nutrition && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowNutrition(!showNutrition)}
                    className="flex items-center space-x-2 text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    <span className="font-medium">营养信息</span>
                    <span className={`transform transition-transform ${
                      showNutrition ? 'rotate-180' : ''
                    }`}>▼</span>
                  </button>
                  
                  {showNutrition && (
                    <div className="mt-3 grid grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-orange-50 rounded-lg">
                        <div className="text-lg font-bold text-orange-600">{currentRecipe.nutrition.calories}</div>
                        <div className="text-sm text-gray-600">卡路里</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-lg font-bold text-blue-600">{currentRecipe.nutrition.protein}g</div>
                        <div className="text-sm text-gray-600">蛋白质</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-lg font-bold text-green-600">{currentRecipe.nutrition.carbs}g</div>
                        <div className="text-sm text-gray-600">碳水</div>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded-lg">
                        <div className="text-lg font-bold text-yellow-600">{currentRecipe.nutrition.fat}g</div>
                        <div className="text-sm text-gray-600">脂肪</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 烹饪步骤 */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-orange-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">烹饪步骤</h2>
                <div className="text-sm text-gray-600">
                  第 {currentStepIndex + 1} 步，共 {currentRecipe.steps?.length || 0} 步
                </div>
              </div>

              {/* 当前步骤 */}
              {currentStep ? (
                <div className="bg-gradient-to-r from-orange-100 to-yellow-100 rounded-2xl p-6 mb-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                          {currentStep.stepNumber}
                        </div>
                        {currentStep.duration && (
                          <div className="flex items-center space-x-2 text-orange-700">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm font-medium">{currentStep.duration} 分钟</span>
                          </div>
                        )}
                      </div>
                      <p className="text-gray-800 text-lg leading-relaxed mb-3">
                        {currentStep.description}
                      </p>
                      {currentStep.tips && (
                        <div className="bg-white/60 rounded-lg p-3">
                          <div className="flex items-start space-x-2">
                            <span className="text-yellow-500 text-sm">💡</span>
                            <p className="text-sm text-gray-700">
                              <span className="font-medium">小贴士：</span>{currentStep.tips}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 计时器 */}
                  {currentStep.duration && (
                    <div className="flex items-center space-x-4">
                      <div className="bg-white rounded-lg px-4 py-2">
                        <span className="text-2xl font-mono font-bold text-gray-800">
                          {formatTime(timeRemaining || currentStep.duration * 60)}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        {!isTimerRunning ? (
                          <button
                            onClick={timeRemaining > 0 ? toggleTimer : startStepTimer}
                            className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            <span>{timeRemaining > 0 ? '继续' : '开始'}</span>
                          </button>
                        ) : (
                          <button
                            onClick={toggleTimer}
                            className="flex items-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition-colors"
                          >
                            <Pause className="w-4 h-4" />
                            <span>暂停</span>
                          </button>
                        )}
                        {timeRemaining > 0 && (
                          <button
                            onClick={resetTimer}
                            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
                          >
                            重置
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 rounded-2xl p-6 mb-6 text-center">
                  <p className="text-gray-500">暂无步骤信息</p>
                </div>
              )}

              {/* 步骤导航 */}
              <div className="flex items-center justify-between">
                <button
                  onClick={prevStep}
                  disabled={currentStepIndex === 0}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一步
                </button>
                
                <div className="flex space-x-2">
                  {currentRecipe.steps?.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStepIndex(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentStepIndex
                          ? 'bg-orange-500'
                          : index < currentStepIndex
                          ? 'bg-green-500'
                          : 'bg-gray-300'
                      }`}
                    />
                  )) || null}
                </div>
                
                <button
                  onClick={nextStep}
                  disabled={currentStepIndex === (currentRecipe.steps?.length || 1) - 1}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {currentStepIndex === (currentRecipe.steps?.length || 1) - 1 ? '完成' : '下一步'}
                </button>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RecipePage;