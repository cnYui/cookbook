import * as React from 'react';
import { useState } from 'react';
import { ArrowLeft, User, Lock, Eye, EyeOff, ChefHat, Mail, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface FormData {
  username: string;
  password: string;
  rememberMe: boolean;
}

interface FormErrors {
  username?: string;
  password?: string;
  general?: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // 用户名验证
    if (!formData.username.trim()) {
      newErrors.username = language === 'zh' ? '请输入用户名' : 'Please enter username';
    } else if (formData.username.length < 3) {
      newErrors.username = language === 'zh' ? '用户名至少3个字符' : 'Username must be at least 3 characters';
    }

    // 密码验证
    if (!formData.password) {
      newErrors.password = language === 'zh' ? '请输入密码' : 'Please enter password';
    } else if (formData.password.length < 6) {
      newErrors.password = language === 'zh' ? '密码至少6个字符' : 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理输入变化
  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // 清除对应字段的错误
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // 处理表单提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        // 登录成功，保存用户信息到localStorage
        localStorage.setItem('userInfo', JSON.stringify(data.user));
        localStorage.setItem('isLoggedIn', 'true');
        // 生成一个简单的token用于API调用
        localStorage.setItem('token', `user_${data.user.id}_${Date.now()}`);
        
        // 跳转到首页
        navigate('/');
      } else {
        // 登录失败
        setErrors({
          general: data.message || (language === 'zh' ? '登录失败' : 'Login failed')
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrors({
        general: language === 'zh' ? '网络错误，请稍后重试' : 'Network error, please try again later'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-yellow-200/30 to-orange-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link 
            to="/" 
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{language === 'zh' ? '返回首页' : 'Back to Home'}</span>
          </Link>
        </div>

        {/* 登录卡片 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-orange-200 shadow-xl">
          {/* 头部 */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {language === 'zh' ? '欢迎回来' : 'Welcome Back'}
            </h1>
            <p className="text-gray-600">
              {language === 'zh' ? '登录您的账户继续使用' : 'Sign in to your account to continue'}
            </p>
          </div>

          {/* 语言切换 */}
          <div className="flex justify-center mb-6">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'zh' | 'en')}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
            >
              <option value="zh">中文</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* 全局错误提示 */}
          {errors.general && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{errors.general}</span>
            </div>
          )}

          {/* 登录表单 */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 用户名输入框 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'zh' ? '用户名' : 'Username'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className={`w-5 h-5 transition-colors ${
                    focusedField === 'username' ? 'text-orange-500' : 'text-gray-400'
                  }`} />
                </div>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  placeholder={language === 'zh' ? '请输入用户名' : 'Enter your username'}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80 transition-all ${
                    errors.username ? 'border-red-300' : 'border-orange-200'
                  }`}
                />
              </div>
              {errors.username && (
                <p className="mt-1 text-sm text-red-600">{errors.username}</p>
              )}
            </div>

            {/* 密码输入框 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'zh' ? '密码' : 'Password'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className={`w-5 h-5 transition-colors ${
                    focusedField === 'password' ? 'text-orange-500' : 'text-gray-400'
                  }`} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder={language === 'zh' ? '请输入密码' : 'Enter your password'}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80 transition-all ${
                    errors.password ? 'border-red-300' : 'border-orange-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* 记住登录状态 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={(e) => handleInputChange('rememberMe', e.target.checked)}
                  className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-400 focus:ring-2"
                />
                <span className="text-sm text-gray-700">
                  {language === 'zh' ? '记住登录状态' : 'Remember me'}
                </span>
              </label>
              <Link 
                to="/forgot-password" 
                className="text-sm text-orange-600 hover:text-orange-700 transition-colors"
              >
                {language === 'zh' ? '忘记密码？' : 'Forgot password?'}
              </Link>
            </div>

            {/* 登录按钮 */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-orange-400 to-yellow-400 text-white py-3 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{language === 'zh' ? '登录中...' : 'Signing in...'}</span>
                </>
              ) : (
                <span>{language === 'zh' ? '登录' : 'Sign In'}</span>
              )}
            </button>
          </form>

          {/* 注册链接 */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              {language === 'zh' ? '还没有账户？' : "Don't have an account?"}
              <Link 
                to="/register" 
                className="ml-1 text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                {language === 'zh' ? '立即注册' : 'Sign up now'}
              </Link>
            </p>
          </div>


        </div>
      </div>
    </div>
  );
};

export default LoginPage;