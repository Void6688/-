const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Score = sequelize.define('Score', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  student_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '学生ID'
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '课程ID'
  },
  score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    comment: '成绩'
  },
  semester: {
    type: DataTypes.STRING(50),
    comment: '学期'
  },
  exam_date: {
    type: DataTypes.DATEONLY,
    comment: '考试日期'
  }
}, {
  tableName: 'scores',
  timestamps: true
})

module.exports = Score
