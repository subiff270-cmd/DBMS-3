const express = require('express');
const router = express.Router();
const { addCareer, updateCareer, deleteCareer, getCareers } = require('../controllers/careerController');
const { authenticateToken } = require('../middleware/auth');

router.get('/me', authenticateToken, getCareers);
router.get('/:userId', authenticateToken, getCareers);
router.post('/', authenticateToken, addCareer);
router.put('/:id', authenticateToken, updateCareer);
router.delete('/:id', authenticateToken, deleteCareer);

module.exports = router;
