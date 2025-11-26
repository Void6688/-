<template>
  <div class="auth-container">
    <div class="auth-box">
      <!-- Logo 和标题 -->
      <div class="auth-header">
        <div class="logo">
          <el-icon :size="50" color="#409eff"><Reading /></el-icon>
        </div>
        <h1 class="title">学生成绩管理系统</h1>
        <p class="subtitle">Student Score Management System</p>
      </div>

      <!-- Tab 切换 -->
      <el-tabs v-model="activeTab" class="auth-tabs">
        <!-- 登录 -->
        <el-tab-pane label="登录" name="login">
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="auth-form"
            size="large"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
                clearable
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>
            
            <el-form-item prop="captchaCode">
              <div class="captcha-wrapper">
                <el-input
                  v-model="loginForm.captchaCode"
                  placeholder="请输入验证码"
                  prefix-icon="PictureFilled"
                  clearable
                  maxlength="4"
                  @keyup.enter="handleLogin"
                />
                <div 
                  class="captcha-image" 
                  v-html="loginCaptchaSvg"
                  @click="refreshLoginCaptcha"
                  title="点击刷新验证码"
                ></div>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                class="submit-btn"
                :loading="loading"
                @click="handleLogin"
              >
                <span v-if="!loading">登 录</span>
                <span v-else>登录中...</span>
              </el-button>
            </el-form-item>

            <div class="tips">
              <span>测试账号：admin / admin123</span>
            </div>
          </el-form>
        </el-tab-pane>

        <!-- 注册 -->
        <el-tab-pane label="注册" name="register">
          <el-form
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            class="auth-form"
            size="large"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
                clearable
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码（6-20位）"
                prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请确认密码"
                prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>

            <el-form-item prop="real_name">
              <el-input
                v-model="registerForm.real_name"
                placeholder="请输入真实姓名"
                prefix-icon="UserFilled"
                clearable
              />
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱（可选）"
                prefix-icon="Message"
                clearable
              />
            </el-form-item>

            <el-form-item prop="captchaCode">
              <div class="captcha-wrapper">
                <el-input
                  v-model="registerForm.captchaCode"
                  placeholder="请输入验证码"
                  prefix-icon="PictureFilled"
                  clearable
                  maxlength="4"
                />
                <div 
                  class="captcha-image" 
                  v-html="registerCaptchaSvg"
                  @click="refreshRegisterCaptcha"
                  title="点击刷新验证码"
                ></div>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                class="submit-btn"
                :loading="registerLoading"
                @click="handleRegister"
              >
                <span v-if="!registerLoading">注 册</span>
                <span v-else>注册中...</span>
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, register, getCaptcha } from '../api/auth'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const activeTab = ref('login')
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const loading = ref(false)
const registerLoading = ref(false)

// 验证码
const loginCaptchaSvg = ref('')
const loginCaptchaId = ref('')
const registerCaptchaSvg = ref('')
const registerCaptchaId = ref('')

// 登录表单
const loginForm = reactive({
  username: '',
  password: '',
  captchaCode: ''
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  captchaCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码为4位', trigger: 'blur' }
  ]
}

// 注册表单
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  real_name: '',
  email: '',
  role: 'teacher',
  captchaCode: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ],
  real_name: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  captchaCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码为4位', trigger: 'blur' }
  ]
}

// 获取登录验证码
const refreshLoginCaptcha = async () => {
  try {
    const res = await getCaptcha()
    if (res.code === 200) {
      loginCaptchaSvg.value = res.data.captchaSvg
      loginCaptchaId.value = res.data.captchaId
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 获取注册验证码
const refreshRegisterCaptcha = async () => {
  try {
    const res = await getCaptcha()
    if (res.code === 200) {
      registerCaptchaSvg.value = res.data.captchaSvg
      registerCaptchaId.value = res.data.captchaId
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const res = await login({
          ...loginForm,
          captchaId: loginCaptchaId.value
        })
        if (res.code === 200) {
          userStore.setToken(res.data.token)
          userStore.setUserInfo(res.data.userInfo)
          ElMessage.success('登录成功')
          router.push('/')
        } else {
          ElMessage.error(res.message || '登录失败')
          // 刷新验证码
          refreshLoginCaptcha()
          loginForm.captchaCode = ''
        }
      } catch (error) {
        console.error('登录失败:', error)
        // 刷新验证码
        refreshLoginCaptcha()
        loginForm.captchaCode = ''
      } finally {
        loading.value = false
      }
    }
  })
}

// 注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      registerLoading.value = true
      try {
        const { confirmPassword, ...data } = registerForm
        const res = await register({
          ...data,
          captchaId: registerCaptchaId.value
        })
        if (res.code === 200) {
          ElMessage.success('注册成功，请登录')
          activeTab.value = 'login'
          // 清空注册表单
          registerForm.username = ''
          registerForm.password = ''
          registerForm.confirmPassword = ''
          registerForm.real_name = ''
          registerForm.email = ''
          registerForm.captchaCode = ''
          // 刷新登录验证码
          refreshLoginCaptcha()
        } else {
          ElMessage.error(res.message || '注册失败')
          // 刷新验证码
          refreshRegisterCaptcha()
          registerForm.captchaCode = ''
        }
      } catch (error) {
        console.error('注册失败:', error)
        // 刷新验证码
        refreshRegisterCaptcha()
        registerForm.captchaCode = ''
      } finally {
        registerLoading.value = false
      }
    }
  })
}

// 页面加载时获取验证码
onMounted(() => {
  refreshLoginCaptcha()
  refreshRegisterCaptcha()
})
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.auth-container::before {
  content: '';
  position: absolute;
  width: 400px;
  height: 400px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  top: -100px;
  left: -100px;
}

.auth-container::after {
  content: '';
  position: absolute;
  width: 300px;
  height: 300px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  bottom: -80px;
  right: -80px;
}

.auth-box {
  width: 100%;
  max-width: 450px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.2);
  padding: 40px;
  position: relative;
  z-index: 1;
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  margin-bottom: 15px;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.title {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  margin: 8px 0 0;
  font-size: 14px;
  color: #909399;
}

.auth-tabs {
  margin-bottom: 20px;
}

.auth-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

.auth-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 500;
}

.auth-form {
  padding: 10px 0;
}

.auth-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.auth-form :deep(.el-input__wrapper) {
  padding: 12px 15px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  transition: all 0.3s;
}

.auth-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}

.auth-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #409eff inset;
}

.captcha-wrapper {
  display: flex;
  gap: 10px;
  align-items: center;
}

.captcha-wrapper .el-input {
  flex: 1;
}

.captcha-image {
  width: 120px;
  height: 44px;
  cursor: pointer;
  border-radius: 4px;
  overflow: hidden;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  border: 1px solid #dcdfe6;
}

.captcha-image:hover {
  border-color: #409eff;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.3);
}

.captcha-image :deep(svg) {
  width: 100%;
  height: 100%;
}

.submit-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 2px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.3s;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.submit-btn:active {
  transform: translateY(0);
}

.tips {
  text-align: center;
  margin-top: 10px;
  font-size: 13px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .auth-box {
    padding: 30px 25px;
  }

  .title {
    font-size: 24px;
  }

  .subtitle {
    font-size: 13px;
  }

  .auth-tabs :deep(.el-tabs__item) {
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .auth-container {
    padding: 15px;
  }

  .auth-box {
    padding: 25px 20px;
  }

  .title {
    font-size: 22px;
  }

  .logo :deep(.el-icon) {
    font-size: 40px !important;
  }

  .auth-form :deep(.el-input__wrapper) {
    padding: 10px 12px;
  }

  .submit-btn {
    height: 40px;
    font-size: 15px;
  }
}
</style>
