/**
 * Favorites API routes - handles user favorite recipes
 */
import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'

// 日志记录函数
const log = {
  info: (message: string, data?: any) => {
    console.log(`[FAVORITES-INFO] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: any) => {
    console.error(`[FAVORITES-ERROR] ${new Date().toISOString()} - ${message}`, error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[FAVORITES-WARN] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  }
};

const router = Router()

/**
 * Add recipe to favorites
 * POST /api/favorites
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, recipe } = req.body
    
    log.info('添加收藏请求', { userId, recipeId: recipe?.id })
    
    if (!userId || !recipe) {
      log.warn('添加收藏失败 - 参数无效', { userId, hasRecipe: !!recipe })
      res.status(400).json({
        success: false,
        message: '用户ID和菜谱数据是必需的'
      })
      return
    }
    
    // 检查是否已经收藏
    const { data: existingFavorite, error: checkError } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('recipe_id', recipe.id)
      .single()
    
    if (checkError && checkError.code !== 'PGRST116') {
      log.error('检查收藏状态时数据库错误', checkError)
      res.status(500).json({
        success: false,
        message: '检查收藏状态失败'
      })
      return
    }
    
    if (existingFavorite) {
      log.warn('添加收藏失败 - 已经收藏', { userId, recipeId: recipe.id })
      res.status(409).json({
        success: false,
        message: '该菜谱已经在收藏列表中'
      })
      return
    }
    
    // 添加到收藏
    const { data, error } = await supabase
      .from('favorites')
      .insert({
        user_id: userId,
        recipe_id: recipe.id,
        recipe_name: recipe.name || recipe.title || '未命名菜谱',
        recipe_description: recipe.description || recipe.summary || null,
        recipe_image: recipe.image || recipe.imageUrl || null,
        recipe_data: recipe
      })
      .select()
      .single()
    
    if (error) {
      log.error('添加收藏时数据库错误', error)
      res.status(500).json({
        success: false,
        message: '添加收藏失败'
      })
      return
    }
    
    log.info('添加收藏成功', { userId, recipeId: recipe.id })
    
    res.json({
      success: true,
      message: '添加收藏成功',
      favorite: data
    })

  } catch (error) {
    log.error('添加收藏失败', error)
    res.status(500).json({
      success: false,
      message: '添加收藏失败，请稍后重试'
    })
  }
})

/**
 * Remove recipe from favorites
 * DELETE /api/favorites/:recipeId
 */
router.delete('/:recipeId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { recipeId } = req.params
    const { userId } = req.body
    
    log.info('移除收藏请求', { userId, recipeId })
    
    if (!userId || !recipeId) {
      log.warn('移除收藏失败 - 参数无效', { userId, recipeId })
      res.status(400).json({
        success: false,
        message: '用户ID和菜谱ID是必需的'
      })
      return
    }
    
    const { data, error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('recipe_id', recipeId)
      .select()
    
    if (error) {
      log.error('移除收藏时数据库错误', error)
      res.status(500).json({
        success: false,
        message: '移除收藏失败'
      })
      return
    }
    
    if (!data || data.length === 0) {
      log.warn('移除收藏失败 - 收藏不存在', { userId, recipeId })
      res.status(404).json({
        success: false,
        message: '收藏不存在'
      })
      return
    }
    
    log.info('移除收藏成功', { userId, recipeId })
    
    res.json({
      success: true,
      message: '移除收藏成功'
    })

  } catch (error) {
    log.error('移除收藏失败', error)
    res.status(500).json({
      success: false,
      message: '移除收藏失败，请稍后重试'
    })
  }
})

/**
 * Get user's favorite recipes
 * GET /api/favorites/:userId
 */
router.get('/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params
    
    log.info('获取收藏列表请求', { userId })
    
    if (!userId) {
      log.warn('获取收藏列表失败 - 缺少用户ID')
      res.status(400).json({
        success: false,
        message: '用户ID是必需的'
      })
      return
    }
    
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      log.error('获取收藏列表时数据库错误', error)
      res.status(500).json({
        success: false,
        message: '获取收藏列表失败'
      })
      return
    }
    
    // 转换数据格式
    const favorites = data.map((favorite: any) => ({
      id: favorite.id,
      recipeId: favorite.recipe_id,
      recipe: favorite.recipe_data,
      createdAt: favorite.created_at
    }))
    
    log.info('获取收藏列表成功', { userId, favoritesCount: favorites.length })
    
    res.json({
      success: true,
      favorites
    })

  } catch (error) {
    log.error('获取收藏列表失败', error)
    res.status(500).json({
      success: false,
      message: '获取收藏列表失败，请稍后重试'
    })
  }
})

export default router