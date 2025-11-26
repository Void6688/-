const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '用户名'
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '密码'
  },
  role: {
    type: DataTypes.ENUM('admin', 'teacher', 'student'),
    defaultValue: 'teacher',
    comment: '角色：admin-管理员, teacher-教师, student-学生'
  },
  real_name: {
    type: DataTypes.STRING(50),
    comment: '真实姓名'
  },
  email: {
    type: DataTypes.STRING(100),
    comment: '邮箱'
  },
  phone: {
    type: DataTypes.STRING(20),
    comment: '电话'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：1-正常，0-禁用'
  }
}, {
  tableName: 'users',
  timestamps: true
})

module.exports = User
