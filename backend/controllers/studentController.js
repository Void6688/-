const { Student } = require('../models')
const { Op } = require('sequelize')

// 获取学生列表
exports.getStudents = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, keyword, className } = req.query
    
    const where = {}
    
    // 关键字搜索（学号或姓名）
    if (keyword) {
      where[Op.or] = [
        { student_no: { [Op.like]: `%${keyword}%` } },
        { name: { [Op.like]: `%${keyword}%` } }
      ]
    }
    
    // 班级筛选
    if (className) {
      where.class_name = className
    }

    const { count, rows } = await Student.findAndCountAll({
      where,
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      order: [['created_at', 'DESC']]
    })

    res.json({
      code: 200,
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    })
  } catch (error) {
    next(error)
  }
}

// 获取单个学生
exports.getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params
    const student = await Student.findByPk(id)

    if (!student) {
      return res.status(404).json({
        code: 404,
        message: '学生不存在'
      })
    }

    res.json({
      code: 200,
      data: student
    })
  } catch (error) {
    next(error)
  }
}

// 添加学生
exports.addStudent = async (req, res, next) => {
  try {
    const { student_no, name, gender, age, class_name, phone, email, address } = req.body

    const student = await Student.create({
      student_no,
      name,
      gender,
      age,
      class_name,
      phone,
      email,
      address
    })

    res.json({
      code: 200,
      message: '添加成功',
      data: student
    })
  } catch (error) {
    next(error)
  }
}

// 更新学生
exports.updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params
    const { student_no, name, gender, age, class_name, phone, email, address } = req.body

    const student = await Student.findByPk(id)
    if (!student) {
      return res.status(404).json({
        code: 404,
        message: '学生不存在'
      })
    }

    await student.update({
      student_no,
      name,
      gender,
      age,
      class_name,
      phone,
      email,
      address
    })

    res.json({
      code: 200,
      message: '更新成功',
      data: student
    })
  } catch (error) {
    next(error)
  }
}

// 删除学生
exports.deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params

    const student = await Student.findByPk(id)
    if (!student) {
      return res.status(404).json({
        code: 404,
        message: '学生不存在'
      })
    }

    await student.destroy()

    res.json({
      code: 200,
      message: '删除成功'
    })
  } catch (error) {
    next(error)
  }
}
