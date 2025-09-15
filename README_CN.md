# 个人菜谱网页应用

一个基于 React + Express + Supabase 的智能菜谱生成应用，使用 Google Gemini AI 根据用户提供的食材和偏好生成个性化菜谱。

## 🌟 功能特色

- **智能菜谱生成**：基于 Google Gemini AI，根据现有食材、烹饪方式和工具生成个性化菜谱
- **用户系统**：完整的用户注册、登录和个人资料管理
- **收藏功能**：保存喜欢的菜谱，随时查看历史记录
- **响应式设计**：支持桌面端和移动端，提供优秀的用户体验
- **多语言支持**：支持中英文菜谱生成

## 🚀 在线体验

**部署地址**：[https://traecookbookz19o-35jnahdr9-yuis-projects-ca00e53c.vercel.app](https://traecookbookz19o-35jnahdr9-yuis-projects-ca00e53c.vercel.app)

## 🛠️ 技术栈

### 前端
- **React 18** - 用户界面框架
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **React Router** - 客户端路由

### 后端
- **Express.js** - Node.js Web 框架
- **TypeScript** - 服务端类型安全
- **Supabase** - 后端即服务，提供数据库和认证
- **Google Gemini AI** - 智能菜谱生成

### 部署
- **Vercel** - 前端和 API 部署平台
- **Supabase** - 数据库托管

## 📦 本地开发

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 环境变量配置
创建 `.env` 文件并配置以下变量：
```env
# Google Gemini AI
GOOGLE_API_KEY=your_google_api_key

# 服务器配置
PORT=3001
NODE_ENV=development

# Supabase 配置
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 启动开发服务器
```bash
# 启动前端开发服务器
npm run client:dev

# 启动后端 API 服务器
npm run server:dev

# 同时启动前后端
npm run dev
```

### 构建生产版本
```bash
npm run build
```

## 📱 主要功能

### 1. 智能菜谱生成
- 输入现有食材
- 选择烹饪方式（中式、西式、日式等）
- 选择可用厨具
- AI 生成详细菜谱，包括食材用量、制作步骤和小贴士

### 2. 用户管理
- 用户注册和登录
- 个人资料管理
- 安全的身份验证

### 3. 收藏系统
- 保存喜欢的菜谱
- 查看历史生成记录
- 个人菜谱库管理

## 🗄️ 数据库结构

### 用户表 (users)
- id, username, email, password
- avatar_url, created_at, updated_at

### 菜谱表 (recipes)
- id, user_id, title, description
- ingredients, instructions, cooking_time
- difficulty, servings, image_url

### 收藏表 (favorites)
- id, user_id, recipe_data
- created_at

## 🔧 API 接口

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/check-username` - 检查用户名可用性

### 菜谱相关
- `POST /api/recipes/generate` - 生成菜谱
- `POST /api/recipes/save` - 保存菜谱
- `GET /api/recipes/user/:userId` - 获取用户菜谱

### 收藏相关
- `POST /api/favorites` - 添加收藏
- `DELETE /api/favorites/:recipeId` - 删除收藏
- `GET /api/favorites/:userId` - 获取用户收藏

### 系统
- `GET /api/health` - 健康检查

## 🚀 部署说明

本项目部署在 Vercel 平台，支持自动部署：

1. 推送代码到 GitHub
2. Vercel 自动检测变更并部署
3. 环境变量在 Vercel 控制台配置

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请通过 GitHub Issues 联系。