const { Course } = require('../models')
const { Op } = require('sequelize')

// 获取课程列表
exports.getCourses = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, keyword } = req.query
    
    const where = {}
    
    // 关键字搜索（课程编号或课程名称）
    if (keyword) {
      where[Op.or] = [
        { course_no: { [Op.like]: `%${keyword}%` } },
        { course_name: { [Op.like]: `%${keyword}%` } }
      ]
    }

    const { count, rows } = await Course.findAndCountAll({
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

// 获取单个课程
exports.getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params
    const course = await Course.findByPk(id)

    if (!course) {
      return res.status(404).json({
        code: 404,
        message: '课程不存在'
      })
    }

    res.json({
      code: 200,
      data: course
    })
  } catch (error) {
    next(error)
  }
}

// 添加课程
exports.addCourse = async (req, res, next) => {
  try {
    const { course_no, course_name, credit, teacher, semester, description } = req.body

    const course = await Course.create({
      course_no,
      course_name,
      credit,
      teacher,
      semester,
      description
    })

    res.json({
      code: 200,
      message: '添加成功',
      data: course
    })
  } catch (error) {
    next(error)
  }
}

// 更新课程
exports.updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params
    const { course_no, course_name, credit, teacher, semester, description } = req.body

    const course = await Course.findByPk(id)
    if (!course) {
      return res.status(404).json({
        code: 404,
        message: '课程不存在'
      })
    }

    await course.update({
      course_no,
      course_name,
      credit,
      teacher,
      semester,
      description
    })

    res.json({
      code: 200,
      message: '更新成功',
      data: course
    })
  } catch (error) {
    next(error)
  }
}

// 删除课程
exports.deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params

    const course = await Course.findByPk(id)
    if (!course) {
      return res.status(404).json({
        code: 404,
        message: '课程不存在'
      })
    }

    await course.destroy()

    res.json({
      code: 200,
      message: '删除成功'
    })
  } catch (error) {
    next(error)
  }
}
