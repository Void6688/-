const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_no: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    comment: '学号'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '姓名'
  },
  gender: {
    type: DataTypes.ENUM('男', '女'),
    allowNull: false,
    comment: '性别'
  },
  age: {
    type: DataTypes.INTEGER,
    comment: '年龄'
  },
  class_name: {
    type: DataTypes.STRING(50),
    comment: '班级'
  },
  phone: {
    type: DataTypes.STRING(20),
    comment: '联系电话'
  },
  email: {
    type: DataTypes.STRING(100),
    comment: '邮箱'
  },
  address: {
    type: DataTypes.STRING(255),
    comment: '地址'
  }
}, {
  tableName: 'students',
  timestamps: true
})

module.exports = Student
