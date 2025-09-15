import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff, ChefHat, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreeToTerms?: string;
  general?: string;
}

interface PasswordStrength {
  score: number;
  feedback: string[];
  color: string;
  label: string;
}

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    feedback: [],
    color: 'gray',
    label: ''
  });

  // 检查用户名可用性
  const checkUsernameAvailability = async (username: string) => {
    if (username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setCheckingUsername(true);
    
    try {
      const response = await fetch(`/api/auth/check-username?username=${encodeURIComponent(username)}`);
      const data = await response.json();
      
      if (response.ok) {
        setUsernameAvailable(data.available);
      } else {
        // 如果检查失败，假设用户名可用
        setUsernameAvailable(true);
      }
    } catch (error) {
      console.error('Username check error:', error);
      // 网络错误时假设用户名可用
      setUsernameAvailable(true);
    } finally {
      setCheckingUsername(false);
    }
  };

  // 密码强度检测
  const checkPasswordStrength = (password: string): PasswordStrength => {
    if (!password) {
      return {
        score: 0,
        feedback: [],
        color: 'gray',
        label: language === 'zh' ? '请输入密码' : 'Enter password'
      };
    }

    let score = 0;
    const feedback: string[] = [];

    // 长度检查
    if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push(language === 'zh' ? '至少8个字符' : 'At least 8 characters');
    }

    // 包含小写字母
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      feedback.push(language === 'zh' ? '包含小写字母' : 'Include lowercase letters');
    }

    // 包含大写字母
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      feedback.push(language === 'zh' ? '包含大写字母' : 'Include uppercase letters');
    }

    // 包含数字
    if (/\d/.test(password)) {
      score += 1;
    } else {
      feedback.push(language === 'zh' ? '包含数字' : 'Include numbers');
    }

    // 包含特殊字符
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      feedback.push(language === 'zh' ? '包含特殊字符' : 'Include special characters');
    }

    let color = 'red';
    let label = language === 'zh' ? '弱' : 'Weak';

    if (score >= 4) {
      color = 'green';
      label = language === 'zh' ? '强' : 'Strong';
    } else if (score >= 3) {
      color = 'yellow';
      label = language === 'zh' ? '中等' : 'Medium';
    }

    return { score, feedback, color, label };
  };

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // 用户名验证
    if (!formData.username.trim()) {
      newErrors.username = language === 'zh' ? '请输入用户名' : 'Please enter username';
    } else if (formData.username.length < 3) {
      newErrors.username = language === 'zh' ? '用户名至少3个字符' : 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = language === 'zh' ? '用户名只能包含字母、数字和下划线' : 'Username can only contain letters, numbers and underscores';
    } else if (usernameAvailable === false) {
      newErrors.username = language === 'zh' ? '用户名已被占用' : 'Username is already taken';
    }

    // 邮箱验证
    if (!formData.email.trim()) {
      newErrors.email = language === 'zh' ? '请输入邮箱' : 'Please enter email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = language === 'zh' ? '请输入有效的邮箱地址' : 'Please enter a valid email address';
    }

    // 密码验证
    if (!formData.password) {
      newErrors.password = language === 'zh' ? '请输入密码' : 'Please enter password';
    } else if (passwordStrength.score < 3) {
      newErrors.password = language === 'zh' ? '密码强度不够' : 'Password is not strong enough';
    }

    // 确认密码验证
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = language === 'zh' ? '请确认密码' : 'Please confirm password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = language === 'zh' ? '两次输入的密码不一致' : 'Passwords do not match';
    }

    // 协议验证
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = language === 'zh' ? '请同意用户协议' : 'Please agree to the terms';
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

    // 用户名可用性检查
    if (field === 'username' && typeof value === 'string') {
      setUsernameAvailable(null);
      if (value.length >= 3) {
        checkUsernameAvailability(value);
      }
    }

    // 密码强度检查
    if (field === 'password' && typeof value === 'string') {
      setPasswordStrength(checkPasswordStrength(value));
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
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        // 注册成功，跳转到登录页面
        alert(language === 'zh' ? '注册成功！请登录您的账户。' : 'Registration successful! Please sign in to your account.');
        navigate('/login');
      } else {
        // 注册失败
        setErrors({
          general: data.message || (language === 'zh' ? '注册失败' : 'Registration failed')
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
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

        {/* 注册卡片 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border border-orange-200 shadow-xl">
          {/* 头部 */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ChefHat className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {language === 'zh' ? '创建账户' : 'Create Account'}
            </h1>
            <p className="text-gray-600">
              {language === 'zh' ? '加入我们，开始您的烹饪之旅' : 'Join us and start your cooking journey'}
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

          {/* 注册表单 */}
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
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80 transition-all ${
                    errors.username ? 'border-red-300' : 'border-orange-200'
                  }`}
                />
                {/* 用户名可用性指示器 */}
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {checkingUsername && (
                    <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin"></div>
                  )}
                  {!checkingUsername && usernameAvailable === true && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {!checkingUsername && usernameAvailable === false && (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </div>
              {errors.username && (
                <p className="mt-1 text-sm text-red-600">{errors.username}</p>
              )}
              {!errors.username && usernameAvailable === true && (
                <p className="mt-1 text-sm text-green-600">
                  {language === 'zh' ? '用户名可用' : 'Username is available'}
                </p>
              )}
            </div>

            {/* 邮箱输入框 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'zh' ? '邮箱' : 'Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className={`w-5 h-5 transition-colors ${
                    focusedField === 'email' ? 'text-orange-500' : 'text-gray-400'
                  }`} />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder={language === 'zh' ? '请输入邮箱地址' : 'Enter your email address'}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80 transition-all ${
                    errors.email ? 'border-red-300' : 'border-orange-200'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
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
              
              {/* 密码强度指示器 */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          passwordStrength.color === 'red' ? 'bg-red-500' :
                          passwordStrength.color === 'yellow' ? 'bg-yellow-500' :
                          passwordStrength.color === 'green' ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                        style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                      ></div>
                    </div>
                    <span className={`text-sm font-medium ${
                      passwordStrength.color === 'red' ? 'text-red-600' :
                      passwordStrength.color === 'yellow' ? 'text-yellow-600' :
                      passwordStrength.color === 'green' ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {passwordStrength.label}
                    </span>
                  </div>
                  {passwordStrength.feedback.length > 0 && (
                    <ul className="text-xs text-gray-600 space-y-1">
                      {passwordStrength.feedback.map((item, index) => (
                        <li key={index} className="flex items-center space-x-1">
                          <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* 确认密码输入框 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'zh' ? '确认密码' : 'Confirm Password'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield className={`w-5 h-5 transition-colors ${
                    focusedField === 'confirmPassword' ? 'text-orange-500' : 'text-gray-400'
                  }`} />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder={language === 'zh' ? '请再次输入密码' : 'Enter your password again'}
                  className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white/80 transition-all ${
                    errors.confirmPassword ? 'border-red-300' : 'border-orange-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
              )}
              {!errors.confirmPassword && formData.confirmPassword && formData.password === formData.confirmPassword && (
                <p className="mt-1 text-sm text-green-600 flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>{language === 'zh' ? '密码匹配' : 'Passwords match'}</span>
                </p>
              )}
            </div>

            {/* 用户协议 */}
            <div>
              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreeToTerms}
                  onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                  className="mt-1 w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-400 focus:ring-2"
                />
                <span className="text-sm text-gray-700 leading-relaxed">
                  {language === 'zh' ? '我已阅读并同意' : 'I have read and agree to the'}
                  <Link to="/terms" className="text-orange-600 hover:text-orange-700 mx-1">
                    {language === 'zh' ? '用户协议' : 'Terms of Service'}
                  </Link>
                  {language === 'zh' ? '和' : 'and'}
                  <Link to="/privacy" className="text-orange-600 hover:text-orange-700 mx-1">
                    {language === 'zh' ? '隐私政策' : 'Privacy Policy'}
                  </Link>
                </span>
              </label>
              {errors.agreeToTerms && (
                <p className="mt-1 text-sm text-red-600">{errors.agreeToTerms}</p>
              )}
            </div>

            {/* 注册按钮 */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-orange-400 to-yellow-400 text-white py-3 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{language === 'zh' ? '注册中...' : 'Creating account...'}</span>
                </>
              ) : (
                <span>{language === 'zh' ? '创建账户' : 'Create Account'}</span>
              )}
            </button>
          </form>

          {/* 登录链接 */}
          <div className="mt-8 text-center">
            <p className="text-gray-600">
              {language === 'zh' ? '已有账户？' : 'Already have an account?'}
              <Link 
                to="/login" 
                className="ml-1 text-orange-600 hover:text-orange-700 font-medium transition-colors"
              >
                {language === 'zh' ? '立即登录' : 'Sign in now'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;