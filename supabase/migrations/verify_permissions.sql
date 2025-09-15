-- 验证favorites表的权限设置
SELECT grantee, table_name, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema = 'public' 
AND table_name = 'favorites'
AND grantee IN ('anon', 'authenticated') 
ORDER BY table_name, grantee;

-- 验证RLS策略
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'favorites';