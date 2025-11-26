import request from '../utils/request'

// 获取成绩列表
export const getScores = (params) => {
  return request({
    url: '/scores',
    method: 'get',
    params
  })
}

// 添加成绩
export const addScore = (data) => {
  return request({
    url: '/scores',
    method: 'post',
    data
  })
}

// 更新成绩
export const updateScore = (id, data) => {
  return request({
    url: `/scores/${id}`,
    method: 'put',
    data
  })
}

// 删除成绩
export const deleteScore = (id) => {
  return request({
    url: `/scores/${id}`,
    method: 'delete'
  })
}

// 获取统计数据
export const getStatistics = (params) => {
  return request({
    url: '/statistics',
    method: 'get',
    params
  })
}

// 获取课程统计
export const getCourseStatistics = (courseId) => {
  return request({
    url: `/statistics/course/${courseId}`,
    method: 'get'
  })
}

// 获取学生统计
export const getStudentStatistics = (studentId) => {
  return request({
    url: `/statistics/student/${studentId}`,
    method: 'get'
  })
}

// 获取班级统计
export const getClassStatistics = (className) => {
  return request({
    url: `/statistics/class/${className}`,
    method: 'get'
  })
}
