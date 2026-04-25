const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, searchAlumni, getAllSkills } = require('../controllers/profileController');
const { authenticateToken } = require('../middleware/auth');
const { validateProfile } = require('../middleware/validate');

router.get('/search', authenticateToken, searchAlumni);
router.get('/skills', authenticateToken, getAllSkills);
router.get('/me', authenticateToken, (req, res, next) => {
  req.params.userId = req.user.id;
  getProfile(req, res, next);
});
router.get('/:userId', authenticateToken, getProfile);
router.put('/me', authenticateToken, validateProfile, updateProfile);

module.exports = router;
