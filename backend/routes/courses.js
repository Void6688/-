const express = require('express')
const router = express.Router()
const courseController = require('../controllers/courseController')
const { authMiddleware } = require('../middleware/auth')

// 所有路由都需要认证
router.use(authMiddleware)

router.get('/', courseController.getCourses)
router.get('/:id', courseController.getCourseById)
router.post('/', courseController.addCourse)
router.put('/:id', courseController.updateCourse)
router.delete('/:id', courseController.deleteCourse)

module.exports = router
