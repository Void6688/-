const { Score, Student, Course, sequelize } = require('../models')
const { Op } = require('sequelize')

// 获取成绩列表
exports.getScores = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, studentKeyword, courseKeyword, semester } = req.query
    
    const where = {}
    
    // 学期筛选
    if (semester) {
      where.semester = semester
    }

    // 构建查询条件（包含关联查询）
    const include = [
      {
        model: Student,
        as: 'student',
        attributes: ['id', 'student_no', 'name', 'class_name'],
        where: studentKeyword ? {
          [Op.or]: [
            { student_no: { [Op.like]: `%${studentKeyword}%` } },
            { name: { [Op.like]: `%${studentKeyword}%` } }
          ]
        } : undefined
      },
      {
        model: Course,
        as: 'course',
        attributes: ['id', 'course_no', 'course_name', 'credit'],
        where: courseKeyword ? {
          course_name: { [Op.like]: `%${courseKeyword}%` }
        } : undefined
      }
    ]

    const { count, rows } = await Score.findAndCountAll({
      where,
      include,
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize),
      order: [['created_at', 'DESC']],
      distinct: true
    })

    // 格式化数据
    const formattedData = rows.map(item => ({
      id: item.id,
      student_id: item.student_id,
      course_id: item.course_id,
      score: parseFloat(item.score),
      semester: item.semester,
      exam_date: item.exam_date,
      student_no: item.student?.student_no,
      student_name: item.student?.name,
      course_no: item.course?.course_no,
      course_name: item.course?.course_name,
      created_at: item.created_at
    }))

    res.json({
      code: 200,
      data: {
        list: formattedData,
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    })
  } catch (error) {
    next(error)
  }
}

// 添加成绩
exports.addScore = async (req, res, next) => {
  try {
    const { student_id, course_id, score, semester, exam_date } = req.body

    // 验证学生是否存在
    const student = await Student.findByPk(student_id)
    if (!student) {
      return res.status(404).json({
        code: 404,
        message: '学生不存在'
      })
    }

    // 验证课程是否存在
    const course = await Course.findByPk(course_id)
    if (!course) {
      return res.status(404).json({
        code: 404,
        message: '课程不存在'
      })
    }

    // 检查是否已存在该学生该课程的成绩
    const existScore = await Score.findOne({
      where: { student_id, course_id, semester }
    })
    
    if (existScore) {
      return res.status(400).json({
        code: 400,
        message: '该学生该课程本学期成绩已存在'
      })
    }

    const newScore = await Score.create({
      student_id,
      course_id,
      score,
      semester,
      exam_date
    })

    res.json({
      code: 200,
      message: '添加成功',
      data: newScore
    })
  } catch (error) {
    next(error)
  }
}

// 更新成绩
exports.updateScore = async (req, res, next) => {
  try {
    const { id } = req.params
    const { student_id, course_id, score, semester, exam_date } = req.body

    const scoreRecord = await Score.findByPk(id)
    if (!scoreRecord) {
      return res.status(404).json({
        code: 404,
        message: '成绩记录不存在'
      })
    }

    await scoreRecord.update({
      student_id,
      course_id,
      score,
      semester,
      exam_date
    })

    res.json({
      code: 200,
      message: '更新成功',
      data: scoreRecord
    })
  } catch (error) {
    next(error)
  }
}

// 删除成绩
exports.deleteScore = async (req, res, next) => {
  try {
    const { id } = req.params

    const score = await Score.findByPk(id)
    if (!score) {
      return res.status(404).json({
        code: 404,
        message: '成绩记录不存在'
      })
    }

    await score.destroy()

    res.json({
      code: 200,
      message: '删除成功'
    })
  } catch (error) {
    next(error)
  }
}

// 获取统计数据
exports.getStatistics = async (req, res, next) => {
  try {
    const { courseId, className, semester } = req.query
    
    const where = {}
    if (semester) {
      where.semester = semester
    }
    if (courseId) {
      where.course_id = courseId
    }

    const studentWhere = {}
    if (className) {
      studentWhere.class_name = className
    }

    // 基础统计
    const stats = await Score.findOne({
      where,
      include: className ? [{
        model: Student,
        as: 'student',
        where: studentWhere,
        attributes: []
      }] : [],
      attributes: [
        [sequelize.fn('AVG', sequelize.col('score')), 'average'],
        [sequelize.fn('MAX', sequelize.col('score')), 'max'],
        [sequelize.fn('MIN', sequelize.col('score')), 'min'],
        [sequelize.fn('COUNT', sequelize.col('score.id')), 'count']
      ],
      raw: true
    })

    // 及格率
    const passCount = await Score.count({
      where: {
        ...where,
        score: { [Op.gte]: 60 }
      },
      include: className ? [{
        model: Student,
        as: 'student',
        where: studentWhere,
        attributes: []
      }] : []
    })

    const passRate = stats.count > 0 
      ? ((passCount / stats.count) * 100).toFixed(2)
      : 0

    // Top 10 学生
    const topStudents = await Score.findAll({
      where,
      include: [{
        model: Student,
        as: 'student',
        attributes: ['id', 'student_no', 'name', 'class_name'],
        where: studentWhere
      }],
      attributes: [
        'student_id',
        [sequelize.fn('AVG', sequelize.col('score')), 'average_score'],
        [sequelize.fn('COUNT', sequelize.col('score.id')), 'total_courses']
      ],
      group: ['student_id'],
      order: [[sequelize.fn('AVG', sequelize.col('score')), 'DESC']],
      limit: 10,
      raw: true
    })

    res.json({
      code: 200,
      data: {
        average: parseFloat(stats.average || 0).toFixed(2),
        max: parseFloat(stats.max || 0),
        min: parseFloat(stats.min || 0),
        passRate: parseFloat(passRate),
        topStudents: topStudents.map(item => ({
          student_no: item['student.student_no'],
          name: item['student.name'],
          class_name: item['student.class_name'],
          average_score: parseFloat(item.average_score).toFixed(2),
          total_courses: item.total_courses,
          excellent_count: 0 // 需要额外计算
        }))
      }
    })
  } catch (error) {
    next(error)
  }
}

// 获取课程统计
exports.getCourseStatistics = async (req, res, next) => {
  try {
    const { id } = req.params

    const stats = await Score.findOne({
      where: { course_id: id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('score')), 'average'],
        [sequelize.fn('MAX', sequelize.col('score')), 'max'],
        [sequelize.fn('MIN', sequelize.col('score')), 'min'],
        [sequelize.fn('COUNT', sequelize.col('score.id')), 'count']
      ],
      raw: true
    })

    const passCount = await Score.count({
      where: {
        course_id: id,
        score: { [Op.gte]: 60 }
      }
    })

    res.json({
      code: 200,
      data: {
        average: parseFloat(stats.average || 0).toFixed(2),
        max: parseFloat(stats.max || 0),
        min: parseFloat(stats.min || 0),
        passRate: stats.count > 0 ? ((passCount / stats.count) * 100).toFixed(2) : 0
      }
    })
  } catch (error) {
    next(error)
  }
}
