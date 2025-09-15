import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, User, Mail, Phone, MapPin, Camera, Edit3, Save, X, Shield, Bell, Globe, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface UserProfile {
  avatar: string;
  username: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  joinDate: string;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  loginAlerts: boolean;
}

interface PreferenceSettings {
  language: 'zh' | 'en';
  theme: 'light' | 'dark' | 'auto';
  units: 'metric' | 'imperial';
  dietaryRestrictions: string[];
}

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [activeTab, setActiveTab] = useState<'basic' | 'security' | 'preferences'>('basic');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 检查用户登录状态
  useEffect(() => {
    const checkUserLogin = () => {
      try {
        const storedUserInfo = localStorage.getItem('userInfo');
        if (storedUserInfo) {
          const parsedUserInfo = JSON.parse(storedUserInfo);
          setUserInfo(parsedUserInfo);
          // 使用真实用户信息更新profile
          setProfile(prev => ({
            ...prev,
            username: parsedUserInfo.username || prev.username,
            email: parsedUserInfo.email || prev.email
          }));
        } else {
          // 未登录，重定向到登录页面
          navigate('/login');
          return;
        }
      } catch (error) {
        console.error('Error parsing user info:', error);
        navigate('/login');
        return;
      }
      setIsLoading(false);
    };

    checkUserLogin();
  }, [navigate]);

  // 如果正在加载，显示加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  // 用户基础信息
  const [profile, setProfile] = useState<UserProfile>({
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20chef%20avatar%20portrait%20friendly%20smile%20cooking%20hat&image_size=square',
    username: 'chef_master',
    email: 'chef@example.com',
    phone: '+86 138 0013 8000',
    location: '北京市朝阳区',
    bio: '热爱烹饪的美食达人，擅长中式和西式料理。',
    joinDate: '2024-01-15'
  });

  // 安全设置
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    emailNotifications: true,
    smsNotifications: false,
    loginAlerts: true
  });

  // 偏好设置
  const [preferences, setPreferences] = useState<PreferenceSettings>({
    language: 'zh',
    theme: 'light',
    units: 'metric',
    dietaryRestrictions: ['vegetarian']
  });

  // 密码修改表单
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // 处理头像上传
  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfile(prev => ({ ...prev, avatar: e.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // 处理基础信息保存
  const handleSaveProfile = async () => {
    setSaving(true);
    
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIsEditing(false);
      setSaveMessage(language === 'zh' ? '个人信息已保存' : 'Profile saved successfully');
      
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage(language === 'zh' ? '保存失败，请重试' : 'Save failed, please try again');
    } finally {
      setSaving(false);
    }
  };

  // 处理安全设置保存
  const handleSaveSecurity = async () => {
    setSaving(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaveMessage(language === 'zh' ? '安全设置已更新' : 'Security settings updated');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage(language === 'zh' ? '更新失败，请重试' : 'Update failed, please try again');
    } finally {
      setSaving(false);
    }
  };

  // 处理偏好设置保存
  const handleSavePreferences = async () => {
    setSaving(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLanguage(preferences.language);
      setSaveMessage(language === 'zh' ? '偏好设置已更新' : 'Preferences updated');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage(language === 'zh' ? '更新失败，请重试' : 'Update failed, please try again');
    } finally {
      setSaving(false);
    }
  };

  // 处理密码修改
  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSaveMessage(language === 'zh' ? '新密码确认不匹配' : 'New password confirmation does not match');
      return;
    }

    setSaving(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordChange(false);
      setSaveMessage(language === 'zh' ? '密码已更新' : 'Password updated successfully');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage(language === 'zh' ? '密码更新失败' : 'Password update failed');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'basic', label: language === 'zh' ? '基础信息' : 'Basic Info', icon: User },
    { id: 'security', label: language === 'zh' ? '账号安全' : 'Security', icon: Shield },
    { id: 'preferences', label: language === 'zh' ? '偏好设置' : 'Preferences', icon: Bell }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-orange-100">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-yellow-200/30 to-orange-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-4xl mx-auto p-4">
        {/* 头部导航 */}
        <div className="flex items-center justify-between mb-8 pt-4">
          <Link 
            to="/" 
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{language === 'zh' ? '返回首页' : 'Back to Home'}</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {/* 语言切换 */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'zh' | 'en')}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
            >
              <option value="zh">中文</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* 保存状态提示 */}
        {saveMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center space-x-2 text-green-700">
            <Check className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{saveMessage}</span>
          </div>
        )}

        {/* 主要内容区域 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-orange-200 shadow-xl overflow-hidden">
          {/* 用户头部信息 */}
          <div className="bg-gradient-to-r from-orange-400 to-yellow-400 p-8 text-white">
            <div className="flex items-center space-x-6">
              {/* 头像 */}
              <div className="relative">
                <img
                  src={profile.avatar}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-white text-orange-500 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
              
              {/* 用户信息 */}
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-2">{profile.username}</h1>
                <p className="text-white/90 mb-1">{profile.email}</p>
                <p className="text-white/80 text-sm">
                  {language === 'zh' ? '加入时间：' : 'Joined: '}
                  {new Date(profile.joinDate).toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US')}
                </p>
              </div>
            </div>
          </div>

          {/* 标签页导航 */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-orange-400 text-orange-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* 标签页内容 */}
          <div className="p-8">
            {/* 基础信息标签页 */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {language === 'zh' ? '基础信息' : 'Basic Information'}
                  </h2>
                  <button
                    onClick={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
                    disabled={isSaving}
                    className="flex items-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : isEditing ? (
                      <Save className="w-4 h-4" />
                    ) : (
                      <Edit3 className="w-4 h-4" />
                    )}
                    <span>
                      {isSaving ? (language === 'zh' ? '保存中...' : 'Saving...') :
                       isEditing ? (language === 'zh' ? '保存' : 'Save') :
                       (language === 'zh' ? '编辑' : 'Edit')}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 用户名 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '用户名' : 'Username'}
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={profile.username}
                        onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                        disabled={!isEditing}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>

                  {/* 邮箱 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '邮箱' : 'Email'}
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                        disabled={!isEditing}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>

                  {/* 手机号 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '手机号' : 'Phone'}
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                        disabled={!isEditing}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>

                  {/* 位置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '位置' : 'Location'}
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={profile.location}
                        onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                        disabled={!isEditing}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 个人简介 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'zh' ? '个人简介' : 'Bio'}
                  </label>
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    disabled={!isEditing}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 resize-none"
                    placeholder={language === 'zh' ? '介绍一下自己...' : 'Tell us about yourself...'}
                  />
                </div>

                {isEditing && (
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      {language === 'zh' ? '取消' : 'Cancel'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 安全设置标签页 */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {language === 'zh' ? '账号安全' : 'Account Security'}
                  </h2>
                </div>

                {/* 密码修改 */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-800">
                      {language === 'zh' ? '修改密码' : 'Change Password'}
                    </h3>
                    <button
                      onClick={() => setShowPasswordChange(!showPasswordChange)}
                      className="text-orange-600 hover:text-orange-700 transition-colors"
                    >
                      {showPasswordChange ? (
                        <X className="w-5 h-5" />
                      ) : (
                        <Edit3 className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {showPasswordChange && (
                    <div className="space-y-4">
                      {/* 当前密码 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {language === 'zh' ? '当前密码' : 'Current Password'}
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.current ? 'text' : 'password'}
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                            className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* 新密码 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {language === 'zh' ? '新密码' : 'New Password'}
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.new ? 'text' : 'password'}
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                            className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* 确认新密码 */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {language === 'zh' ? '确认新密码' : 'Confirm New Password'}
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            className="w-full pr-12 pl-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={handlePasswordChange}
                        disabled={isSaving}
                        className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
                      >
                        {isSaving ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <span>{language === 'zh' ? '更新密码' : 'Update Password'}</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* 安全选项 */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    {language === 'zh' ? '安全选项' : 'Security Options'}
                  </h3>

                  {/* 双因素认证 */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-800">
                        {language === 'zh' ? '双因素认证' : 'Two-Factor Authentication'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {language === 'zh' ? '为您的账户添加额外的安全保护' : 'Add an extra layer of security to your account'}
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securitySettings.twoFactorEnabled}
                        onChange={(e) => setSecuritySettings(prev => ({ ...prev, twoFactorEnabled: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>

                  {/* 邮件通知 */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-800">
                        {language === 'zh' ? '邮件通知' : 'Email Notifications'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {language === 'zh' ? '接收账户活动的邮件通知' : 'Receive email notifications about account activity'}
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securitySettings.emailNotifications}
                        onChange={(e) => setSecuritySettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>

                  {/* 登录提醒 */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-800">
                        {language === 'zh' ? '登录提醒' : 'Login Alerts'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {language === 'zh' ? '当有新设备登录时通知您' : 'Get notified when someone signs in from a new device'}
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securitySettings.loginAlerts}
                        onChange={(e) => setSecuritySettings(prev => ({ ...prev, loginAlerts: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleSaveSecurity}
                  disabled={isSaving}
                  className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
                >
                  {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>{language === 'zh' ? '保存安全设置' : 'Save Security Settings'}</span>
                  )}
                </button>
              </div>
            )}

            {/* 偏好设置标签页 */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {language === 'zh' ? '偏好设置' : 'Preferences'}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 语言设置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '语言' : 'Language'}
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        value={preferences.language}
                        onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value as 'zh' | 'en' }))}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
                      >
                        <option value="zh">中文</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                  </div>

                  {/* 主题设置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '主题' : 'Theme'}
                    </label>
                    <select
                      value={preferences.theme}
                      onChange={(e) => setPreferences(prev => ({ ...prev, theme: e.target.value as any }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
                    >
                      <option value="light">{language === 'zh' ? '浅色' : 'Light'}</option>
                      <option value="dark">{language === 'zh' ? '深色' : 'Dark'}</option>
                      <option value="auto">{language === 'zh' ? '自动' : 'Auto'}</option>
                    </select>
                  </div>

                  {/* 单位设置 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {language === 'zh' ? '计量单位' : 'Units'}
                    </label>
                    <select
                      value={preferences.units}
                      onChange={(e) => setPreferences(prev => ({ ...prev, units: e.target.value as any }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
                    >
                      <option value="metric">{language === 'zh' ? '公制' : 'Metric'}</option>
                      <option value="imperial">{language === 'zh' ? '英制' : 'Imperial'}</option>
                    </select>
                  </div>


                </div>

                {/* 饮食限制 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    {language === 'zh' ? '饮食限制' : 'Dietary Restrictions'}
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { id: 'vegetarian', label: language === 'zh' ? '素食' : 'Vegetarian' },
                      { id: 'vegan', label: language === 'zh' ? '纯素' : 'Vegan' },
                      { id: 'gluten-free', label: language === 'zh' ? '无麸质' : 'Gluten-free' },
                      { id: 'dairy-free', label: language === 'zh' ? '无乳制品' : 'Dairy-free' },
                      { id: 'nut-free', label: language === 'zh' ? '无坚果' : 'Nut-free' },
                      { id: 'low-sodium', label: language === 'zh' ? '低钠' : 'Low-sodium' }
                    ].map((restriction) => (
                      <label key={restriction.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferences.dietaryRestrictions.includes(restriction.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setPreferences(prev => ({
                                ...prev,
                                dietaryRestrictions: [...prev.dietaryRestrictions, restriction.id]
                              }));
                            } else {
                              setPreferences(prev => ({
                                ...prev,
                                dietaryRestrictions: prev.dietaryRestrictions.filter(id => id !== restriction.id)
                              }));
                            }
                          }}
                          className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-400 focus:ring-2"
                        />
                        <span className="text-sm text-gray-700">{restriction.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleSavePreferences}
                  disabled={isSaving}
                  className="w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2"
                >
                  {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>{language === 'zh' ? '保存偏好设置' : 'Save Preferences'}</span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;