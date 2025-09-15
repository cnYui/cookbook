import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables')
}

// 服务端使用 service role key，拥有完整权限
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

// 数据库类型定义
export interface User {
  id: string
  username: string
  email: string
  password: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Recipe {
  id: string
  user_id: string
  title: string
  description?: string
  ingredients: any[]
  instructions: any[]
  cooking_time?: number
  difficulty?: '简单' | '中等' | '困难'
  servings?: number
  image_url?: string
  created_at: string
  updated_at: string
}