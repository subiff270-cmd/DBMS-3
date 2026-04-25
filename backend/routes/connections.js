const express = require('express');
const router = express.Router();
const {
  sendRequest, respondToRequest, getConnections,
  getPendingRequests, getConnectionStatus, removeConnection
} = require('../controllers/connectionController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getConnections);
router.get('/pending', authenticateToken, getPendingRequests);
router.get('/status/:userId', authenticateToken, getConnectionStatus);
router.post('/request', authenticateToken, sendRequest);
router.put('/:connectionId/respond', authenticateToken, respondToRequest);
router.delete('/:connectionId', authenticateToken, removeConnection);

module.exports = router;
