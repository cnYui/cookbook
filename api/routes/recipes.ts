/**
 * Recipes API route - handles recipe generation using Gemini AI
 */
import { Router, type Request, type Response } from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@supabase/supabase-js'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

// 日志记录函数
const log = {
  info: (message: string, data?: any) => {
    console.log(`[RECIPES-INFO] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: any) => {
    console.error(`[RECIPES-ERROR] ${new Date().toISOString()} - ${message}`, error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[RECIPES-WARN] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  }
};

// Initialize Supabase client with service role key for backend operations
const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

const router = Router()

// Initialize Gemini AI only when needed (lazy initialization)
function initializeGeminiAI(): GoogleGenerativeAI {
  if (!process.env.GOOGLE_API_KEY) {
    console.error('GOOGLE_API_KEY environment variable is not set')
    throw new Error('GOOGLE_API_KEY is required for Gemini AI integration')
  }
  console.log('GOOGLE_API_KEY loaded successfully')
  return new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
}

interface RecipeRequest {
  ingredients: string[]
  cookingStyle: string
  cookingTools: string[]
  servings?: number
  language?: 'zh' | 'en'
}

interface Recipe {
  id: string
  name: string
  nameEn: string
  description: string
  descriptionEn: string
  image: string
  difficulty: 'easy' | 'medium' | 'hard'
  cookingTime: number
  servings: number
  rating: number
  ingredients: string[]
  steps: string[]
  stepsEn: string[]
  tips?: string
  tipsEn?: string
}

/**
 * Generate recipes based on user input
 * POST /api/recipes/generate
 */
router.post('/generate', async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('Received recipe generation request:', req.body)
    
    const { ingredients, cookingStyle, cookingTools, servings = 2, language = 'zh' } = req.body as any

    // Validate required fields
    if (!ingredients || ingredients.length === 0) {
      console.warn('Recipe generation failed: No ingredients provided')
      res.status(400).json({
        success: false,
        error: language === 'zh' ? '请提供至少一种食材' : 'Please provide at least one ingredient'
      })
      return
    }

    // Generate recipes using Gemini AI
    console.log('Generating recipes using Gemini AI...')
    
    const geminiAI = initializeGeminiAI()
    const model = geminiAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
    
    const prompt = `请根据以下信息生成3个菜谱，返回JSON格式：

食材：${ingredients.join('、')}
烹饪方式：${cookingStyle || '无特殊要求'}
可用厨具：${cookingTools.join('、')}
份数：${servings}人份
语言：${language === 'zh' ? '中文' : 'English'}

重要提示：
1. 请确保生成的菜谱真实可行，使用提供的食材
2. image字段必须是详细的菜品外观描述，包含：菜名、主要食材、颜色、摆盘方式、烹饪状态等
3. 图片描述要具体生动，便于生成真实的菜谱图片

请严格按照以下JSON格式返回，不要包含任何其他文本：
{
  "recipes": [
    {
      "id": "recipe-{timestamp}-{index}",
      "name": "菜谱中文名",
      "nameEn": "Recipe English Name",
      "description": "菜谱中文描述",
      "descriptionEn": "Recipe English description",
      "image": "详细的菜谱图片描述，包含菜名、主要食材、烹饪方式和菜品外观特征，用于生成真实的菜谱图片",

      "cookingTime": 数字（分钟）,
      "servings": ${servings},
      "rating": 4.0-5.0之间的数字,
      "ingredients": ["食材1 用量", "食材2 用量"],
      "steps": ["步骤1", "步骤2"],
      "stepsEn": ["Step 1", "Step 2"],
      "tips": "烹饪小贴士",
      "tipsEn": "Cooking tips"
    }
  ]
}`
    
    let result, response, text
    try {
      console.log('Calling Gemini AI with prompt length:', prompt.length)
      result = await model.generateContent(prompt)
      console.log('Gemini AI call successful, getting response...')
      response = await result.response
      console.log('Response received, extracting text...')
      text = response.text()
      console.log('Text extracted successfully, length:', text.length)
    } catch (networkError) {
      console.error('Network error calling Gemini AI:', networkError)
      console.error('Error details:', {
        name: networkError.name,
        message: networkError.message,
        stack: networkError.stack
      })
      throw new Error(`Network error: ${networkError.message}`)
    }
    
    console.log('Gemini AI response:', text)
    
    // 增强的JSON清理和解析逻辑 - Vercel优化版
    let cleanText = text.trim()
    
    // 添加调试日志（Vercel环境友好）
    console.log('[Vercel] Original response length:', text.length)
    console.log('[Vercel] Response preview:', text.substring(0, 300))
    
    // 移除Markdown代码块标记和多余空白
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.replace(/^```json\s*/gi, '').replace(/\s*```$/g, '')
    } else if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```\s*/g, '').replace(/\s*```$/g, '')
    }
    
    // 更强健的JSON对象提取
    let jsonMatch = cleanText.match(/^[^{]*({[\s\S]*})[^}]*$/s)
    if (jsonMatch) {
      cleanText = jsonMatch[1]
    } else {
      // 尝试查找数组格式
      jsonMatch = cleanText.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        cleanText = jsonMatch[0]
      }
    }
    
    // 处理常见的JSON格式问题（Vercel环境优化）
    try {
      cleanText = cleanText
        .replace(/\\n/g, '\n')     // 处理转义的换行符
        .replace(/\\t/g, '\t')     // 处理转义的制表符
        .replace(/\\r/g, '\r')     // 处理转义的回车符
        .replace(/\\'/g, "'")      // 处理转义的单引号
        .replace(/\\\\/g, '\\')     // 处理双重转义的反斜杠
        .replace(/,\s*}/g, '}')    // 移除对象末尾的多余逗号
        .replace(/,\s*]/g, ']')    // 移除数组末尾的多余逗号
        .replace(/([^\\])\\([^"'ntr\\])/g, '$1$2') // 移除不必要的转义
        .replace(/\n\s*\n/g, '\n') // 合并多个换行符
        .replace(/\t+/g, ' ')      // 将制表符转换为空格
        .trim()
    } catch (cleanError) {
      console.error('[Vercel] Text cleaning failed:', cleanError)
      // Fallback to original text if cleaning fails
      cleanText = text.trim()
    }
    
    console.log('[Vercel] Cleaned text length:', cleanText.length)
    console.log('[Vercel] Cleaned preview:', cleanText.substring(0, 300))
    
    // Enhanced JSON parsing with multiple fallback strategies for Vercel
    let recipesData
    try {
      console.log('[Vercel] Attempting primary JSON parse...')
      recipesData = JSON.parse(cleanText)
      console.log('[Vercel] Primary JSON parse successful')
    } catch (parseError) {
      console.error('[Vercel] === PRIMARY JSON PARSE FAILED ===')
      console.error('[Vercel] Parse error:', parseError.message)
      console.error('[Vercel] Error position:', parseError.message.match(/position (\d+)/) ? parseError.message.match(/position (\d+)/)[1] : 'unknown')
      console.error('[Vercel] Cleaned text length:', cleanText.length)
      console.error('[Vercel] Cleaned text sample:', cleanText.substring(0, 300) + '...')
      
      // Strategy 1: Try to find and extract valid JSON from the response
      console.log('[Vercel] Attempting Strategy 1: Extract JSON pattern...')
      const jsonMatch = text.match(/{[\s\S]*}/)
      if (jsonMatch) {
        try {
          const extractedJson = jsonMatch[0]
            .replace(/,\s*}/g, '}')
            .replace(/,\s*]/g, ']')
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t')
            .replace(/\\'/g, "'")
            .replace(/\\\\/g, '\\')
          console.log('[Vercel] Strategy 1 - Extracted JSON length:', extractedJson.length)
          recipesData = JSON.parse(extractedJson)
          console.log('[Vercel] Strategy 1 successful')
        } catch (extractError) {
          console.error('[Vercel] Strategy 1 failed:', extractError.message)
          
          // Strategy 2: Try to fix common JSON issues
          console.log('[Vercel] Attempting Strategy 2: Fix common JSON issues...')
          try {
            let fixedJson = cleanText
              .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":') // Add quotes to unquoted keys
              .replace(/:s*'([^']*)'/g, ': "$1"') // Replace single quotes with double quotes
              .replace(/,\s*([}\]])/g, '$1') // Remove trailing commas
              .replace(/([^\\])\\([^"\\nrtbf\/u])/g, '$1\\\\$2') // Fix unescaped backslashes
            
            console.log('[Vercel] Strategy 2 - Fixed JSON length:', fixedJson.length)
            recipesData = JSON.parse(fixedJson)
            console.log('[Vercel] Strategy 2 successful')
          } catch (fixError) {
            console.error('[Vercel] Strategy 2 failed:', fixError.message)
            console.error('[Vercel] === ALL PARSING STRATEGIES FAILED ===')
            console.error('[Vercel] Final error details:', {
              originalLength: text.length,
              cleanedLength: cleanText.length,
              originalPreview: text.substring(0, 200),
              cleanedPreview: cleanText.substring(0, 200)
            })
            throw new Error(`[Vercel] JSON parsing failed: ${parseError.message}`)
          }
        }
      } else {
        console.error('[Vercel] No JSON pattern found in response')
        throw new Error('[Vercel] No valid JSON found in AI response')
      }
    }
    
    if (!recipesData.recipes || !Array.isArray(recipesData.recipes)) {
      throw new Error('Invalid response format: missing recipes array')
    }
    
    // Process recipes to add image URLs
    const processedRecipes = await Promise.all(recipesData.recipes.map(async (recipe: any) => {
      try {
        log.info('Starting image processing for recipe', { recipeName: recipe.name, imagePrompt: recipe.image });
        
        // Step 1: Generate image URL
        const imageUrl = `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(recipe.image)}&image_size=square_hd`;
        log.info('Generated image URL', { url: imageUrl });
        
        // Step 2: Fetch image from external API
        log.info('Fetching image from external API...');
        const response = await axios.get(imageUrl, { 
          responseType: 'arraybuffer',
          timeout: 30000, // 30 second timeout
          headers: {
            'User-Agent': 'Recipe-Generator/1.0'
          }
        });
        log.info('Image fetched successfully', { 
          status: response.status, 
          contentType: response.headers['content-type'],
          dataSize: response.data.byteLength 
        });
        
        // Step 3: Convert to buffer
        const imageBuffer = Buffer.from(response.data);
        log.info('Image buffer created', { bufferSize: imageBuffer.length });
        
        // Step 4: Generate unique file path
        const imagePath = `recipe-images/${uuidv4()}.png`;
        log.info('Generated file path', { path: imagePath });

        // Step 5: Upload to Supabase Storage
        log.info('Starting upload to Supabase Storage...');
        const { data, error } = await supabase.storage
          .from('recipes')
          .upload(imagePath, imageBuffer, {
            contentType: 'image/png',
            upsert: true,
          });

        if (error) {
          log.error('Supabase upload failed', { 
            error: error.message, 
            path: imagePath,
            errorDetails: error 
          });
          throw new Error(`Supabase upload failed: ${error.message}`);
        }

        log.info('Upload successful', { uploadedPath: data.path });
        
        // Step 6: Get public URL
        const { data: publicUrlData } = supabase.storage.from('recipes').getPublicUrl(data.path);
        log.info('Public URL generated', { publicUrl: publicUrlData.publicUrl });

        // Step 7: Verify the URL is valid
        if (!publicUrlData.publicUrl || !publicUrlData.publicUrl.startsWith('http')) {
          throw new Error('Invalid public URL generated');
        }

        log.info('Image processing completed successfully', { 
          recipeName: recipe.name,
          finalUrl: publicUrlData.publicUrl 
        });

        return {
          ...recipe,
          image: publicUrlData.publicUrl,
        };
      } catch (imageError) {
        log.error('Image processing failed', { 
          recipeName: recipe.name, 
          error: imageError.message,
          stack: imageError.stack 
        });
        
        // Return placeholder image on failure
        const placeholderUrl = `https://via.placeholder.com/400x300/f97316/ffffff?text=${encodeURIComponent(recipe.name || 'Image Error')}`;
        log.warn('Using placeholder image', { placeholderUrl });
        
        return {
          ...recipe,
          image: placeholderUrl,
        };
      } 
    }));
    
    log.info('Processed recipes with image URLs', { recipes: processedRecipes });
    console.log('Recipe generation completed successfully using Gemini AI')
    res.json({
      ...recipesData,
      success: true,
      data: {
        recipes: processedRecipes
      }
    })

  } catch (error) {
    console.error('Error generating recipes:', error)
    
    // 根据错误类型返回不同的错误信息
    let errorMessage = 'Failed to generate recipes'
    
    if (error instanceof Error) {
      if (error.message.includes('JSON')) {
        errorMessage = 'Invalid response format from AI service'
      } else if (error.message.includes('API') || error.message.includes('403') || error.message.includes('Forbidden')) {
        errorMessage = 'AI service authentication failed'
      } else if (error.message.includes('Network error') || error.message.includes('fetch failed')) {
        errorMessage = 'Network connection failed'
      } else if (error.message.includes('GOOGLE_API_KEY')) {
        errorMessage = 'AI service configuration error'
      }
    }
    
    // 多语言错误提示
    const { language } = req.body
    if (language === 'zh') {
      if (errorMessage === 'Failed to generate recipes') {
        errorMessage = '生成菜谱失败，请稍后重试'
      } else if (errorMessage === 'Invalid response format from AI service') {
        errorMessage = 'AI服务响应格式错误'
      } else if (errorMessage === 'AI service authentication failed') {
        errorMessage = 'AI服务认证失败，请检查API密钥配置'
      } else if (errorMessage === 'Network connection failed') {
        errorMessage = '网络连接失败，请检查网络连接后重试'
      } else if (errorMessage === 'AI service configuration error') {
        errorMessage = 'AI服务配置错误，请联系管理员'
      }
    }
    
    res.status(500).json({ 
      error: errorMessage,
      details: error instanceof Error ? error.message : 'Unknown error'
    })
  }
})

/**
 * Save recipe to user's collection
 * POST /api/recipes/save
 */
router.post('/save', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, recipes } = req.body as any
    
    log.info('保存菜谱请求', { userId, recipesCount: recipes?.length })
    
    if (!userId || !recipes || !Array.isArray(recipes)) {
      log.warn('保存菜谱失败 - 参数无效', { userId, hasRecipes: !!recipes, isArray: Array.isArray(recipes) })
      res.status(400).json({
        success: false,
        message: '用户ID和菜谱数据是必需的'
      })
      return
    }
    
    if (recipes.length === 0) {
      log.warn('保存菜谱失败 - 菜谱数组为空', { userId })
      res.status(400).json({
        success: false,
        message: '菜谱数据不能为空'
      })
      return
    }
    
    // 批量插入菜谱 - 修复字段映射和数据类型
    const recipesToInsert = recipes.map((recipe: any) => {
      // 映射difficulty值到中文
      let difficultyValue = '中等'; // 默认值
      if (recipe.difficulty) {
        const difficultyMap: { [key: string]: string } = {
          'easy': '简单',
          'medium': '中等', 
          'hard': '困难',
          '简单': '简单',
          '中等': '中等',
          '困难': '困难'
        };
        difficultyValue = difficultyMap[recipe.difficulty.toLowerCase()] || '中等';
      }
      
      return {
        user_id: userId,
        title: recipe.name || recipe.title, // Gemini生成的是name字段
        description: recipe.description,
        ingredients: recipe.ingredients || [], // 直接存储数组，数据库字段是jsonb
        instructions: recipe.steps || recipe.instructions || [], // Gemini生成的是steps字段，直接存储数组
        cooking_time: recipe.cookingTime,
        difficulty: difficultyValue, // 使用映射后的中文值
        servings: recipe.servings || 2,
        image_url: recipe.image || recipe.imageUrl, // Gemini生成的是image字段
        created_at: new Date().toISOString()
      };
    })
    
    const { data, error } = await supabase
      .from('recipes')
      .insert(recipesToInsert)
      .select()
    
    if (error) {
      log.error('保存菜谱时数据库错误', error)
      res.status(500).json({
        success: false,
        message: 'Failed to save recipe to database'
      })
      return
    }
    
    log.info('菜谱保存成功', { userId, savedCount: data?.length })
    
    res.json({
      success: true,
      message: '菜谱保存成功',
      savedRecipes: data
    })

  } catch (error) {
    log.error('保存菜谱失败', error)
    res.status(500).json({
      success: false,
      message: '保存菜谱失败，请稍后重试'
    })
  }
})

/**
 * Get user's saved recipes
 * GET /api/recipes/user/:userId
 */
router.get('/user/:userId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params
    
    log.info('获取用户菜谱请求', { userId })
    
    if (!userId) {
      log.warn('获取用户菜谱失败 - 缺少用户ID')
      res.status(400).json({
        success: false,
        message: '用户ID是必需的'
      })
      return
    }
    
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      log.error('获取用户菜谱时数据库错误', error)
      res.status(500).json({
        success: false,
        message: 'Failed to fetch recipes from database'
      })
      return
    }
    
    // 转换数据格式 - 修复数据类型处理
    const recipes = data.map((recipe: any) => {
      // 由于ingredients和instructions现在直接存储为jsonb数组，不需要JSON.parse
      return {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description,
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
        cookingTime: recipe.cooking_time,
        difficulty: recipe.difficulty,
        servings: recipe.servings,
        imageUrl: recipe.image_url,
        createdAt: recipe.created_at
      }
    })
    
    log.info('获取用户菜谱成功', { userId, recipesCount: recipes.length })
    
    res.json({
      success: true,
      recipes
    })

  } catch (error) {
    log.error('获取用户菜谱失败', error)
    res.status(500).json({
      success: false,
      message: '获取菜谱失败，请稍后重试'
    })
  }
})

export default router