const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getUserById,
  deleteUserAccount,
} = require('../controllers/userController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../utils/validation');

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.delete('/profile', protect, deleteUserAccount);
router.get('/:id', validateObjectId('id'), optionalProtect, getUserById);

module.exports = router;
