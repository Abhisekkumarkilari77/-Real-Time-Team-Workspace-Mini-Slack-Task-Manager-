const express = require('express');
const {
  createWorkspace,
  getWorkspaces,
  addMember,
} = require('../controllers/workspaceController');
const { protect } = require('../middleware/authMiddleware');
const { checkWorkspaceRole } = require('../middleware/roleMiddleware');

// Include other resource routers
const channelRouter = require('./channelRoutes');
const taskRouter = require('./taskRoutes');

const router = express.Router();

// Re-route into other resource routers
router.use('/:workspaceId/channels', channelRouter);
router.use('/:workspaceId/tasks', taskRouter);

router.route('/')
  .post(protect, createWorkspace)
  .get(protect, getWorkspaces);

router.post('/:workspaceId/members', protect, checkWorkspaceRole('admin'), addMember);

module.exports = router;
