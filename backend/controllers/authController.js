const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const svgCaptcha = require('svg-captcha')
const { User } = require('../models')

// 存储验证码的临时对象（生产环境建议使用 Redis）
const captchaStore = new Map()

// 生成验证码
exports.getCaptcha = async (req, res, next) => {
  try {
    const captcha = svgCaptcha.create({
      size: 4, // 验证码长度
      ignoreChars: '0oO1ilI', // 忽略容易混淆的字符
      noise: 2, // 干扰线条数
      color: true, // 验证码字符颜色
      background: '#f0f0f0' // 背景颜色
    })

    // 生成唯一标识
    const captchaId = Date.now() + Math.random().toString(36).substring(2)
    
    // 存储验证码（5分钟过期）
    captchaStore.set(captchaId, {
      text: captcha.text.toLowerCase(),
      expires: Date.now() + 5 * 60 * 1000
    })

    // 清理过期验证码
    for (const [key, value] of captchaStore.entries()) {
      if (value.expires < Date.now()) {
        captchaStore.delete(key)
      }
    }

    res.json({
      code: 200,
      data: {
        captchaId,
        captchaSvg: captcha.data
      }
    })
  } catch (error) {
    next(error)
  }
}

// 验证验证码
const verifyCaptcha = (captchaId, captchaCode) => {
  if (!captchaId || !captchaCode) {
    return false
  }

  const captcha = captchaStore.get(captchaId)
  if (!captcha) {
    return false
  }

  // 检查是否过期
  if (captcha.expires < Date.now()) {
    captchaStore.delete(captchaId)
    return false
  }

  // 验证码验证后立即删除（一次性使用）
  captchaStore.delete(captchaId)
  
  return captcha.text === captchaCode.toLowerCase()
}

// 注册
exports.register = async (req, res, next) => {
  try {
    const { username, password, role, real_name, email, phone, captchaId, captchaCode } = req.body

    // 验证验证码
    if (!verifyCaptcha(captchaId, captchaCode)) {
      return res.status(400).json({
        code: 400,
        message: '验证码错误或已过期'
      })
    }

    // 检查用户是否已存在
    const existUser = await User.findOne({ where: { username } })
    if (existUser) {
      return res.status(400).json({
        code: 400,
        message: '用户名已存在'
      })
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10)

    // 创建用户
    const user = await User.create({
      username,
      password: hashedPassword,
      role: role || 'teacher',
      real_name,
      email,
      phone
    })

    res.json({
      code: 200,
      message: '注册成功',
      data: {
        id: user.id,
        username: user.username
      }
    })
  } catch (error) {
    next(error)
  }
}

// 登录
exports.login = async (req, res, next) => {
  try {
    const { username, password, captchaId, captchaCode } = req.body

    // 验证验证码
    if (!verifyCaptcha(captchaId, captchaCode)) {
      return res.status(400).json({
        code: 400,
        message: '验证码错误或已过期'
      })
    }

    // 查找用户
    const user = await User.findOne({ where: { username } })
    if (!user) {
      return res.status(400).json({
        code: 400,
        message: '用户名或密码错误'
      })
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(400).json({
        code: 400,
        message: '用户名或密码错误'
      })
    }

    // 检查用户状态
    if (user.status === 0) {
      return res.status(403).json({
        code: 403,
        message: '账号已被禁用'
      })
    }

    // 生成 JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    )

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        userInfo: {
          id: user.id,
          username: user.username,
          role: user.role,
          real_name: user.real_name,
          email: user.email
        }
      }
    })
  } catch (error) {
    next(error)
  }
}

// 获取当前用户信息
exports.getUserInfo = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    })

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      })
    }

    res.json({
      code: 200,
      data: user
    })
  } catch (error) {
    next(error)
  }
}
