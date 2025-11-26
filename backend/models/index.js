const sequelize = require('../config/database')
const User = require('./User')
const Student = require('./Student')
const Course = require('./Course')
const Score = require('./Score')

// 定义关联关系
Student.hasMany(Score, { foreignKey: 'student_id', as: 'scores' })
Score.belongsTo(Student, { foreignKey: 'student_id', as: 'student' })

Course.hasMany(Score, { foreignKey: 'course_id', as: 'scores' })
Score.belongsTo(Course, { foreignKey: 'course_id', as: 'course' })

// 同步数据库
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true })
    console.log('✅ 数据库表同步成功')
  } catch (error) {
    console.error('❌ 数据库表同步失败:', error)
  }
}

module.exports = {
  sequelize,
  User,
  Student,
  Course,
  Score,
  syncDatabase
}
