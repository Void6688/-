const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  course_no: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    comment: '课程编号'
  },
  course_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '课程名称'
  },
  credit: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: false,
    comment: '学分'
  },
  teacher: {
    type: DataTypes.STRING(50),
    comment: '授课教师'
  },
  semester: {
    type: DataTypes.STRING(50),
    comment: '学期'
  },
  description: {
    type: DataTypes.TEXT,
    comment: '课程描述'
  }
}, {
  tableName: 'courses',
  timestamps: true
})

module.exports = Course
