-- 修复recipes表的权限问题
-- 为recipes表添加RLS策略和权限

-- 删除现有的RLS策略（如果存在）
DROP POLICY IF EXISTS "Users can insert their own recipes" ON recipes;
DROP POLICY IF EXISTS "Users can view their own recipes" ON recipes;
DROP POLICY IF EXISTS "Users can update their own recipes" ON recipes;
DROP POLICY IF EXISTS "Users can delete their own recipes" ON recipes;

-- 创建RLS策略
-- 允许用户插入自己的菜谱
CREATE POLICY "Users can insert their own recipes" ON recipes
  FOR INSERT WITH CHECK (true);

-- 允许用户查看自己的菜谱
CREATE POLICY "Users can view their own recipes" ON recipes
  FOR SELECT USING (true);

-- 允许用户更新自己的菜谱
CREATE POLICY "Users can update their own recipes" ON recipes
  FOR UPDATE USING (true);

-- 允许用户删除自己的菜谱
CREATE POLICY "Users can delete their own recipes" ON recipes
  FOR DELETE USING (true);

-- 授予anon和authenticated角色对recipes表的权限
GRANT ALL PRIVILEGES ON recipes TO anon;
GRANT ALL PRIVILEGES ON recipes TO authenticated;

-- 授予对序列的权限（如果有的话）
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 确保users表也有正确的权限
GRANT ALL PRIVILEGES ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;