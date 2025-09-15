-- 创建收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  recipe_id TEXT NOT NULL,
  recipe_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

-- 为表设置RLS
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- 创建策略允许所有操作（简化权限管理）
CREATE POLICY "Allow all operations" ON favorites
FOR ALL USING (true) WITH CHECK (true);

-- 授权给anon和authenticated角色
GRANT ALL ON favorites TO anon;
GRANT ALL ON favorites TO authenticated;

-- 创建索引提高查询性能
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON favorites(created_at DESC);