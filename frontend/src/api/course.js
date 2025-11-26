import request from '../utils/request'

// 获取课程列表
export const getCourses = (params) => {
  return request({
    url: '/courses',
    method: 'get',
    params
  })
}

// 添加课程
export const addCourse = (data) => {
  return request({
    url: '/courses',
    method: 'post',
    data
  })
}

// 获取课程详情
export const getCourseById = (id) => {
  return request({
    url: `/courses/${id}`,
    method: 'get'
  })
}

// 更新课程信息
export const updateCourse = (id, data) => {
  return request({
    url: `/courses/${id}`,
    method: 'put',
    data
  })
}

// 删除课程
export const deleteCourse = (id) => {
  return request({
    url: `/courses/${id}`,
    method: 'delete'
  })
}
