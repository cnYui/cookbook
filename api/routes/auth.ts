/**
 * User authentication API routes
 * Handle user registration, login, token management, etc.
 */
import { Router, type Request, type Response } from 'express'
import { supabase } from '../lib/supabase.js'

// 日志记录函数
const log = {
  info: (message: string, data?: any) => {
    console.log(`[AUTH-INFO] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: any) => {
    console.error(`[AUTH-ERROR] ${new Date().toISOString()} - ${message}`, error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[AUTH-WARN] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  }
};

const router = Router()

/**
 * User Registration
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password } = req.body

    log.info('用户注册请求', { username, email });

    // 验证必填字段
    if (!username || !email || !password) {
      log.warn('注册失败 - 缺少必填字段', { username, email, hasPassword: !!password });
      res.status(400).json({
        success: false,
        message: '用户名、邮箱和密码都是必填项'
      })
      return
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      res.status(400).json({
        success: false,
        message: '邮箱格式不正确'
      })
      return
    }

    // 验证密码长度
    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: '密码长度至少6位'
      })
      return
    }

    // 检查用户名是否已存在
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      log.error('检查用户名时数据库错误', checkError);
      throw checkError;
    }

    if (existingUser) {
      log.warn('注册失败 - 用户名已存在', { username });
      res.status(409).json({
        success: false,
        message: '用户名已存在'
      })
      return
    }

    // 检查邮箱是否已存在
    const { data: existingEmail, error: emailCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (emailCheckError && emailCheckError.code !== 'PGRST116') {
      log.error('检查邮箱时数据库错误', emailCheckError);
      throw emailCheckError;
    }

    if (existingEmail) {
      log.warn('注册失败 - 邮箱已被注册', { email });
      res.status(409).json({
        success: false,
        message: '邮箱已被注册'
      })
      return
    }

    // 创建新用户（简单存储，不加密密码）
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        username,
        email,
        password // 按要求不加密
      })
      .select('id, username, email, created_at')
      .single()

    if (error) {
      log.error('创建用户时数据库错误', error);
      res.status(500).json({
        success: false,
        message: '注册失败，请稍后重试'
      })
      return
    }

    log.info('用户注册成功', { userId: newUser.id, username });
    res.status(201).json({
      success: true,
      message: '注册成功',
      user: newUser
    })

  } catch (error) {
    log.error('注册失败', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    })
  }
})

/**
 * User Login
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body

    log.info('用户登录请求', { username });

    // 验证必填字段
    if (!username || !password) {
      log.warn('登录失败 - 缺少必填字段', { username, hasPassword: !!password });
      res.status(400).json({
        success: false,
        message: '用户名和密码都是必填项'
      })
      return
    }

    // 查找用户（支持用户名或邮箱登录）
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, email, password, avatar_url, created_at')
      .or(`username.eq.${username},email.eq.${username}`)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        log.warn('登录失败 - 用户名或密码错误', { username });
        res.status(401).json({
          success: false,
          message: '用户名或密码错误'
        })
        return
      } else {
        log.error('登录时数据库错误', error);
        throw error;
      }
    }

    if (!user) {
      log.warn('登录失败 - 用户不存在', { username });
      res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      })
      return
    }

    // 验证密码（简单比较）
    if (user.password !== password) {
      res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      })
      return
    }

    // 登录成功，返回用户信息（不包含密码）
    const { password: _, ...userInfo } = user
    
    log.info('用户登录成功', { userId: user.id, username: user.username });
    res.status(200).json({
      success: true,
      message: '登录成功',
      user: userInfo
    })

  } catch (error) {
    log.error('登录失败', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    })
  }
})

/**
 * User Logout
 * POST /api/auth/logout
 */
router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  try {
    // 简单的登出响应（前端负责清除本地存储）
    res.status(200).json({
      success: true,
      message: '登出成功'
    })
  } catch (error) {
    console.error('登出异常:', error)
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    })
  }
})

// 检查用户名可用性接口
router.get('/check-username', async (req: Request, res: Response) => {
  try {
    const { username } = req.query;
    
    log.info('检查用户名可用性', { username });
    
    if (!username || typeof username !== 'string') {
      log.warn('检查用户名失败 - 缺少用户名参数');
      return res.status(400).json({
        success: false,
        message: '用户名参数无效'
      });
    }

    // 检查用户名是否已存在
    const { data: existingUser, error } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 表示没有找到记录
      log.error('检查用户名时数据库错误', error);
      return res.status(500).json({
        success: false,
        message: '数据库查询失败'
      });
    }

    const available = !existingUser;
    
    log.info('用户名可用性检查完成', { username, available });
    
    res.json({
      success: true,
      available,
      message: available ? '用户名可用' : '用户名已被占用'
    });
  } catch (error) {
    log.error('检查用户名可用性失败', error);
    res.status(500).json({
      success: false,
      message: '检查用户名失败'
    });
  }
});

export default router
