const express = require('express');
const router = express.Router();
const {
  sendRequest,
  getProjectRequests,
  acceptRequest,
  rejectRequest,
  getMyRequests,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../utils/validation');

router.post('/send', protect, sendRequest);
router.get('/my', protect, getMyRequests);
router.get('/project/:projectId', protect, validateObjectId('projectId'), getProjectRequests);
router.put('/accept/:requestId', protect, validateObjectId('requestId'), acceptRequest);
router.put('/reject/:requestId', protect, validateObjectId('requestId'), rejectRequest);

module.exports = router;
