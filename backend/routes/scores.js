const express = require('express')
const router = express.Router()
const scoreController = require('../controllers/scoreController')
const { authMiddleware } = require('../middleware/auth')

// 所有路由都需要认证
router.use(authMiddleware)

router.get('/', scoreController.getScores)
router.post('/', scoreController.addScore)
router.put('/:id', scoreController.updateScore)
router.delete('/:id', scoreController.deleteScore)

module.exports = router
