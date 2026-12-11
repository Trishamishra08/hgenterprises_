const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, adminMiddleware, pageController.listPages);
router.get('/:pageId', pageController.getPage);
router.put('/:pageId', authMiddleware, adminMiddleware, pageController.updatePage);
router.delete('/:pageId', authMiddleware, adminMiddleware, pageController.resetPage);

module.exports = router;
