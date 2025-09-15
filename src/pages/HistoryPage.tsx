import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, Search, Calendar, ExternalLink, Trash2, CheckSquare, Square, Clock, ChefHat } from 'lucide-react';

interface FavoriteRecipe {
  id: string;
  name: string;
  image: string;
  description: string;
  cookingTime: number;
  createdAt: string;
}

const HistoryPage: React.FC = () => {
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [favorites, setFavorites] = useState<FavoriteRecipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  // 获取收藏的菜谱
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        // 从localStorage获取用户信息
        const userInfoStr = localStorage.getItem('userInfo');
        if (!userInfoStr) {
          console.log('用户未登录');
          setLoading(false);
          return;
        }
        
        const userInfo = JSON.parse(userInfoStr);
        
        // 调用新的收藏API获取收藏的菜谱
        const response = await fetch(`/api/favorites/${userInfo.id}`);
        if (!response.ok) {
          throw new Error('获取收藏菜谱失败');
        }
        
        const data = await response.json();
        // 转换数据格式以匹配前端期望的格式
        const favorites = data.favorites.map((fav: any) => ({
          id: fav.recipe.id,
          name: fav.recipe.name,
          nameEn: fav.recipe.nameEn,
          description: fav.recipe.description,
          descriptionEn: fav.recipe.descriptionEn,
          image: fav.recipe.image,
          difficulty: fav.recipe.difficulty,
          cookingTime: fav.recipe.cookingTime,
          servings: fav.recipe.servings,
          rating: fav.recipe.rating,
          ingredients: fav.recipe.ingredients,
          steps: fav.recipe.steps,
          stepsEn: fav.recipe.stepsEn,
          tips: fav.recipe.tips,
          tipsEn: fav.recipe.tipsEn,
          createdAt: fav.createdAt
        }));
        setFavorites(favorites);
        
      } catch (error) {
        console.error('获取收藏菜谱失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  // 图片懒加载
  const handleImageLoad = (itemId: string) => {
    setLoadedImages(prev => new Set([...prev, itemId]));
  };

  // 时间格式化
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return language === 'zh' ? `${diffInMinutes}分钟前` : `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return language === 'zh' ? `${hours}小时前` : `${hours} hours ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return language === 'zh' ? `${days}天前` : `${days} days ago`;
    }
  };



  // 过滤收藏菜谱
  const filteredFavorites = favorites.filter(item => {
    const matchesSearch = searchTerm === '' || item.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  // 切换选择模式
  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedItems(new Set());
  };

  // 切换单个项目选择
  const toggleItemSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedItems.size === filteredFavorites.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredFavorites.map(item => item.id)));
    }
  };

  // 删除选中项目
  const deleteSelectedItems = async () => {
    if (selectedItems.size === 0) return;
    
    const confirmed = window.confirm(
      language === 'zh' 
        ? `确定要删除选中的 ${selectedItems.size} 条收藏吗？`
        : `Are you sure you want to delete ${selectedItems.size} selected favorite${selectedItems.size > 1 ? 's' : ''}?`
    );
    
    if (confirmed) {
      try {
        const token = localStorage.getItem('token');
        // 获取用户信息
        const userInfoStr = localStorage.getItem('userInfo');
        if (!userInfoStr) {
          console.error('用户未登录');
          return;
        }
        const userInfo = JSON.parse(userInfoStr);
        
        const deletePromises = Array.from(selectedItems).map(recipeId =>
          fetch(`/api/favorites/${recipeId}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: userInfo.id })
          })
        );

        await Promise.all(deletePromises);
        setFavorites(prev => prev.filter(item => !selectedItems.has(item.id)));
        setSelectedItems(new Set());
        setIsSelectionMode(false);
      } catch (error) {
        console.error('Error deleting selected favorites:', error);
      }
    }
  };

  // 删除单个收藏
  const deleteFavorite = async (recipeId: string) => {
    const confirmed = window.confirm(
      language === 'zh' ? '确定要删除这个收藏吗？' : 'Are you sure you want to delete this favorite?'
    );
    
    if (confirmed) {
      try {
        // 获取用户信息
        const userInfoStr = localStorage.getItem('userInfo');
        if (!userInfoStr) {
          console.error('用户未登录');
          return;
        }
        const userInfo = JSON.parse(userInfoStr);
        
        const response = await fetch(`/api/favorites/${recipeId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: userInfo.id })
        });

        if (response.ok) {
          setFavorites(prev => prev.filter(item => item.id !== recipeId));
        } else {
          console.error('Failed to delete favorite');
        }
      } catch (error) {
        console.error('Error deleting favorite:', error);
      }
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
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">
                    {language === 'zh' ? '我的收藏' : 'My Favorites'}
                  </h1>
                </div>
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
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="container mx-auto px-4 py-8">
        {/* 搜索和筛选区域 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-orange-200">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* 搜索框 */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={language === 'zh' ? '搜索收藏的菜谱...' : 'Search favorite recipes...'}
                className="w-full pl-10 pr-4 py-3 border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80"
              />
            </div>
            

            
            {/* 批量操作按钮 */}
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleSelectionMode}
                className={`px-4 py-3 rounded-xl font-medium transition-all ${
                  isSelectionMode
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-white border border-orange-200 text-gray-700 hover:bg-orange-50'
                }`}
              >
                {isSelectionMode 
                  ? (language === 'zh' ? '取消选择' : 'Cancel')
                  : (language === 'zh' ? '批量删除' : 'Batch Delete')
                }
              </button>
              
              {isSelectionMode && (
                <>
                  <button
                    onClick={toggleSelectAll}
                    className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all font-medium"
                  >
                    {selectedItems.size === filteredFavorites.length
                      ? (language === 'zh' ? '取消全选' : 'Deselect All')
                      : (language === 'zh' ? '全选' : 'Select All')
                    }
                  </button>
                  <button
                    onClick={deleteSelectedItems}
                    disabled={selectedItems.size === 0}
                    className="px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all font-medium"
                  >
                    {language === 'zh' ? `删除 (${selectedItems.size})` : `Delete (${selectedItems.size})`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 收藏菜谱列表 */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">{language === 'zh' ? '加载中...' : 'Loading...'}</p>
            </div>
          ) : (
            filteredFavorites.map((item) => (
              <div key={item.id} className="bg-white/80 backdrop-blur-sm rounded-2xl border border-orange-200 hover:shadow-lg transition-all duration-300 group">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* 选择框 */}
                    {isSelectionMode && (
                      <button
                        onClick={() => toggleItemSelection(item.id)}
                        className="mt-1 text-gray-400 hover:text-orange-500 transition-colors"
                      >
                        {selectedItems.has(item.id) ? (
                          <CheckSquare className="w-5 h-5 text-orange-500" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                    )}
                    
                    {/* 缩略图 */}
                    <div className="relative w-24 h-16 flex-shrink-0 rounded-lg overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          loadedImages.has(item.id) ? 'opacity-100' : 'opacity-0'
                        }`}
                        onLoad={() => handleImageLoad(item.id)}
                        loading="lazy"
                      />
                      {!loadedImages.has(item.id) && (
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-yellow-100 flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                    
                    {/* 内容信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-1 truncate">
                            {item.name}
                          </h3>
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                            {item.description}
                          </p>
                          <div className="flex items-center space-x-3 text-sm text-gray-500">

                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{item.cookingTime}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="w-4 h-4" />
                              <span>{formatTime(item.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* 操作按钮 */}
                        <div className="flex items-center space-x-2 ml-4">
                          <Link
                            to={`/recipe/${item.id}`}
                            className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                            title={language === 'zh' ? '查看菜谱' : 'View recipe'}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          {!isSelectionMode && (
                            <button
                              onClick={() => deleteFavorite(item.id)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title={language === 'zh' ? '删除收藏' : 'Delete favorite'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* 空状态 */}
        {!loading && filteredFavorites.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full flex items-center justify-center">
              <Heart className="w-12 h-12 text-orange-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {language === 'zh' ? '暂无收藏菜谱' : 'No favorite recipes'}
            </h3>
            <p className="text-gray-600 mb-6">
              {language === 'zh' 
                ? '您还没有收藏任何菜谱，快去发现并收藏喜欢的菜谱吧！' 
                : 'You haven\'t favorited any recipes yet. Go discover and save your favorite dishes!'}
            </p>
            <Link
               to="/"
               className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-orange-400 to-yellow-400 text-white font-medium rounded-xl hover:from-orange-500 hover:to-yellow-500 transition-all duration-300 shadow-lg hover:shadow-xl"
             >
               <ChefHat className="w-5 h-5 mr-2" />
               {language === 'zh' ? '开始探索' : 'Start exploring'}
             </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoryPage;