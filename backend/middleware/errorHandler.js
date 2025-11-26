const errorHandler = (err, req, res, next) => {
  console.error('错误:', err)

  // Sequelize 验证错误
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      code: 400,
      message: '数据验证失败',
      errors: err.errors.map(e => e.message)
    })
  }

  // Sequelize 唯一约束错误
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      code: 400,
      message: '数据已存在',
      errors: err.errors.map(e => e.message)
    })
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      code: 401,
      message: '无效的令牌'
    })
  }

  // 默认错误
  res.status(500).json({
    code: 500,
    message: err.message || '服务器内部错误'
  })
}

module.exports = errorHandler
