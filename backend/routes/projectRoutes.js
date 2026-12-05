const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  deleteProject,
  updateProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../utils/validation');

router.post('/create', protect, createProject);
router.get('/', getProjects);
router.get('/:id', validateObjectId('id'), getProjectById);
router.delete('/:id', protect, validateObjectId('id'), deleteProject);
router.put('/:id', protect, validateObjectId('id'), updateProject);

module.exports = router;
