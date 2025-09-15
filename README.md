# Personal Recipe Web Application

[中文版本](./README_CN.md) | English

An intelligent recipe generation application built with React + Express + Supabase, powered by Google Gemini AI to generate personalized recipes based on user-provided ingredients and preferences.

## 🌟 Features

- **Smart Recipe Generation**: Powered by Google Gemini AI, generates personalized recipes based on available ingredients, cooking styles, and tools
- **User System**: Complete user registration, login, and profile management
- **Favorites**: Save favorite recipes and view history
- **Responsive Design**: Supports both desktop and mobile with excellent user experience
- **Multi-language Support**: Supports both Chinese and English recipe generation

## 🚀 Live Demo

**Deployment URL**: [https://traecookbookz19o-35jnahdr9-yuis-projects-ca00e53c.vercel.app](https://traecookbookz19o-35jnahdr9-yuis-projects-ca00e53c.vercel.app)

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing

### Backend
- **Express.js** - Node.js web framework
- **TypeScript** - Server-side type safety
- **Supabase** - Backend-as-a-Service for database and authentication
- **Google Gemini AI** - Intelligent recipe generation

### Deployment
- **Vercel** - Frontend and API deployment platform
- **Supabase** - Database hosting

## 📦 Local Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Install Dependencies
```bash
npm install
```

### Environment Configuration
Create a `.env` file and configure the following variables:
```env
# Google Gemini AI
GOOGLE_API_KEY=your_google_api_key

# Server Configuration
PORT=3001
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Start Development Server
```bash
# Start frontend development server
npm run client:dev

# Start backend API server
npm run server:dev

# Start both frontend and backend
npm run dev
```

### Build for Production
```bash
npm run build
```

## 📱 Main Features

### 1. Smart Recipe Generation
- Input available ingredients
- Select cooking style (Chinese, Western, Japanese, etc.)
- Choose available kitchen tools
- AI generates detailed recipes with ingredient amounts, cooking steps, and tips

### 2. User Management
- User registration and login
- Profile management
- Secure authentication

### 3. Favorites System
- Save favorite recipes
- View generation history
- Personal recipe library management

## 🗄️ Database Structure

### Users Table
- id, username, email, password
- avatar_url, created_at, updated_at

### Recipes Table
- id, user_id, title, description
- ingredients, instructions, cooking_time
- difficulty, servings, image_url

### Favorites Table
- id, user_id, recipe_data
- created_at

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/check-username` - Check username availability

### Recipes
- `POST /api/recipes/generate` - Generate recipe
- `POST /api/recipes/save` - Save recipe
- `GET /api/recipes/user/:userId` - Get user recipes

### Favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites/:recipeId` - Remove from favorites
- `GET /api/favorites/:userId` - Get user favorites

### System
- `GET /api/health` - Health check

## 🚀 Deployment

This project is deployed on Vercel with automatic deployment:

1. Push code to GitHub
2. Vercel automatically detects changes and deploys
3. Environment variables are configured in Vercel dashboard

## 📄 License

MIT License

## 🤝 Contributing

Issues and Pull Requests are welcome!

## 📞 Contact

For questions or suggestions, please contact via GitHub Issues.
