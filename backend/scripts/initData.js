const bcrypt = require('bcrypt')
const { User, Student, Course, Score, syncDatabase } = require('../models')

const initData = async () => {
  try {
    console.log('开始初始化数据库...')
    
    // 同步数据库表
    await syncDatabase()

    // 创建管理员账号
    const adminPassword = await bcrypt.hash('admin123', 10)
    await User.findOrCreate({
      where: { username: 'admin' },
      defaults: {
        username: 'admin',
        password: adminPassword,
        role: 'admin',
        real_name: '系统管理员',
        email: 'admin@example.com'
      }
    })

    // 创建测试教师账号
    const teacherPassword = await bcrypt.hash('teacher123', 10)
    await User.findOrCreate({
      where: { username: 'teacher' },
      defaults: {
        username: 'teacher',
        password: teacherPassword,
        role: 'teacher',
        real_name: '张老师',
        email: 'teacher@example.com'
      }
    })

    console.log('✅ 初始用户创建成功')
    console.log('   管理员账号: admin / admin123')
    console.log('   教师账号: teacher / teacher123')

    // 创建示例学生
    const students = [
      { student_no: 'S001', name: '张三', gender: '男', age: 20, class_name: '一班', phone: '13800138001', email: 'zhangsan@example.com' },
      { student_no: 'S002', name: '李四', gender: '女', age: 19, class_name: '一班', phone: '13800138002', email: 'lisi@example.com' },
      { student_no: 'S003', name: '王五', gender: '男', age: 20, class_name: '二班', phone: '13800138003', email: 'wangwu@example.com' },
      { student_no: 'S004', name: '赵六', gender: '女', age: 19, class_name: '二班', phone: '13800138004', email: 'zhaoliu@example.com' },
      { student_no: 'S005', name: '钱七', gender: '男', age: 21, class_name: '三班', phone: '13800138005', email: 'qianqi@example.com' }
    ]

    for (const student of students) {
      await Student.findOrCreate({
        where: { student_no: student.student_no },
        defaults: student
      })
    }

    console.log('✅ 示例学生创建成功')

    // 创建示例课程
    const courses = [
      { course_no: 'C001', course_name: '高等数学', credit: 4.0, teacher: '王教授', semester: '2024-2025第一学期', description: '微积分基础课程' },
      { course_no: 'C002', course_name: '大学英语', credit: 3.0, teacher: '李老师', semester: '2024-2025第一学期', description: '英语综合能力培养' },
      { course_no: 'C003', course_name: '计算机基础', credit: 3.5, teacher: '张老师', semester: '2024-2025第一学期', description: '计算机基础知识' },
      { course_no: 'C004', course_name: '大学物理', credit: 4.0, teacher: '赵教授', semester: '2024-2025第一学期', description: '物理基础理论' },
      { course_no: 'C005', course_name: '程序设计', credit: 4.0, teacher: '刘老师', semester: '2024-2025第一学期', description: 'Python编程基础' }
    ]

    for (const course of courses) {
      await Course.findOrCreate({
        where: { course_no: course.course_no },
        defaults: course
      })
    }

    console.log('✅ 示例课程创建成功')

    // 创建示例成绩（为每个学生的每门课程创建成绩）
    const studentRecords = await Student.findAll()
    const courseRecords = await Course.findAll()

    for (const student of studentRecords) {
      for (const course of courseRecords) {
        const existScore = await Score.findOne({
          where: {
            student_id: student.id,
            course_id: course.id,
            semester: '2024-2025第一学期'
          }
        })

        if (!existScore) {
          // 随机生成60-100之间的成绩
          const score = Math.floor(Math.random() * 41) + 60
          await Score.create({
            student_id: student.id,
            course_id: course.id,
            score: score,
            semester: '2024-2025第一学期',
            exam_date: '2024-12-20'
          })
        }
      }
    }

    console.log('✅ 示例成绩创建成功')
    console.log('✅ 数据库初始化完成！')
    
    process.exit(0)
  } catch (error) {
    console.error('❌ 初始化失败:', error)
    process.exit(1)
  }
}

initData()
