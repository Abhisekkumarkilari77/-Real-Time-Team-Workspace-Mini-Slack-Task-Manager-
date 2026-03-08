const express = require('express');
const { getMessages, createMessage, reactToMessage, togglePin } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router({ mergeParams: true });

// Routes configured assuming use in channel route and message route standalone
// POST: /api/v1/channels/:channelId/messages
// GET: /api/v1/channels/:channelId/messages
router.route('/')
  .post(protect, upload.array('files', 5), createMessage)
  .get(protect, getMessages);

router.post('/:id/react', protect, reactToMessage);
router.put('/:id/pin', protect, togglePin);

module.exports = router;
