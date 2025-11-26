const express = require('express')
const router = express.Router()
const scoreController = require('../controllers/scoreController')
const { authMiddleware } = require('../middleware/auth')

// 所有路由都需要认证
router.use(authMiddleware)

router.get('/', scoreController.getStatistics)
router.get('/course/:id', scoreController.getCourseStatistics)

module.exports = router
