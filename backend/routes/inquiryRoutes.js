const express = require('express');
const router = express.Router();
const c = require('../controllers/inquiryController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const admin = [authMiddleware, adminMiddleware];

// Public: contact page, product page "Enquire" and customised design requests
router.post('/', c.createInquiry);

// Admin follow-up system
router.get('/admin', ...admin, c.listInquiries);
router.get('/admin/:id', ...admin, c.getInquiry);
router.post('/admin/:id/follow-ups', ...admin, c.addFollowUp);
router.patch('/admin/:id', ...admin, c.updateInquiry);
router.delete('/admin/:id', ...admin, c.deleteInquiry);

module.exports = router;
