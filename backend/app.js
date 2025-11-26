const express = require('express')
const cors = require('cors')
require('dotenv').config()

const { syncDatabase } = require('./models')
const errorHandler = require('./middleware/errorHandler')

// 导入路由
const authRoutes = require('./routes/auth')
const studentRoutes = require('./routes/students')
const courseRoutes = require('./routes/courses')
const scoreRoutes = require('./routes/scores')
const statisticsRoutes = require('./routes/statistics')

const app = express()

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 请求日志
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
  next()
})

// 路由
app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/scores', scoreRoutes)
app.use('/api/statistics', statisticsRoutes)

// 根路由
app.get('/', (req, res) => {
  res.json({
    message: '学生成绩管理系统 API',
    version: '1.0.0'
  })
})

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在'
  })
})

// 错误处理中间件
app.use(errorHandler)

const PORT = process.env.PORT || 3000

// 启动服务器
const startServer = async () => {
  try {
    // 同步数据库
    await syncDatabase()
    
    app.listen(PORT, () => {
      console.log(`🚀 服务器运行在 http://localhost:${PORT}`)
      console.log(`📚 API 文档: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('启动服务器失败:', error)
    process.exit(1)
  }
}

startServer()

module.exports = app
