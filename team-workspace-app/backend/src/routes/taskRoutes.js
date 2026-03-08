const express = require('express');
const { getTasks, createTask, updateTaskStatus } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router({ mergeParams: true }); 

router.route('/')
  .get(protect, getTasks)
  .post(protect, createTask);

router.put('/:id', protect, updateTaskStatus);

module.exports = router;
