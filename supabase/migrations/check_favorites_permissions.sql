-- 检查favorites表的权限
SELECT grantee, table_name, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND table_name = 'favorites'
AND grantee IN ('anon', 'authenticated') 
ORDER BY table_name, grantee;

-- 如果权限不足，执行以下语句
-- GRANT SELECT, INSERT, UPDATE, DELETE ON favorites TO authenticated;
-- GRANT SELECT ON favorites TO anon;