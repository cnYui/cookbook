#!/bin/bash

# 设置Vercel环境变量
echo "Setting up Vercel environment variables..."

# 从.env文件读取变量并添加到Vercel
echo "https://ilhajwqczpfspzegqwif.supabase.co" | vercel env add SUPABASE_URL production
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsaGFqd3FjenBmc3B6ZWdxd2lmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0Njc0MjksImV4cCI6MjA3MzA0MzQyOX0.NN2uQUd03E_QLCRyOFaMzVykssZscCuxJD1o-F7tZEg" | vercel env add SUPABASE_ANON_KEY production
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsaGFqd3FjenBmc3B6ZWdxd2lmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzQ2NzQyOSwiZXhwIjoyMDczMDQzNDI5fQ.b8y3JkraiAMZ5y35QyYcZZXciDU-sFs64QzvHM79ry8" | vercel env add SUPABASE_SERVICE_ROLE_KEY production
echo "production" | vercel env add NODE_ENV production

echo "Environment variables setup completed!"