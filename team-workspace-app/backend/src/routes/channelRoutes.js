const express = require('express');
const { createChannel, getChannels } = require('../controllers/channelController');
const { protect } = require('../middleware/authMiddleware');
const { checkWorkspaceRole } = require('../middleware/roleMiddleware');

const messageRouter = require('./messageRoutes');

const router = express.Router({ mergeParams: true }); // Important for getting :workspaceId

router.use('/:channelId/messages', messageRouter);

router.route('/')
  .post(protect, checkWorkspaceRole('admin', 'member'), createChannel)
  .get(protect, checkWorkspaceRole('admin', 'member'), getChannels);

module.exports = router;
