const express = require('express');
const Message = require('../models/Message');
const Task = require('../models/Task');
const User = require('../models/User');
const Channel = require('../models/Channel');
const Workspace = require('../models/Workspace');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @desc    Global search using MongoDB Text Indexes
// @route   GET /api/v1/search
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { q, workspaceId, type = 'all' } = req.query; // type can be users, channels, messages, tasks, all

    if (!q) {
      return res.status(400).json({ success: false, error: 'Please provide a search term (q)' });
    }
    if (!workspaceId) {
      return res.status(400).json({ success: false, error: 'workspaceId is required' });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ success: false, error: 'Workspace not found' });
    }
    if (!workspace.members.some((m) => m.user.toString() === req.user.id.toString())) {
      return res.status(403).json({ success: false, error: 'Not allowed to search this workspace' });
    }

    let results = {};

    // Base queries
    const textQuery = { $text: { $search: q } };
    
    if (type === 'all' || type === 'messages') {
      results.messages = await Message.find(
        { ...textQuery, workspace: workspaceId },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(10)
        .populate('sender', 'name avatar');
    }

    if (type === 'all' || type === 'users') {
      const memberIds = workspace.members.map((m) => m.user);
      results.users = await User.find({ ...textQuery, _id: { $in: memberIds } }, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .limit(10)
        .select('name email avatar isOnline');
    }

    if (type === 'all' || type === 'channels') {
       const chanQuery = { ...textQuery, workspace: workspaceId };
       results.channels = await Channel.find(chanQuery, { score: { $meta: 'textScore' } })
         .sort({ score: { $meta: 'textScore' } })
         .limit(10);
    }
    
    if (type === 'all' || type === 'tasks') {
      const taskQuery = { ...textQuery, workspace: workspaceId };
      results.tasks = await Task.find(taskQuery, { score: { $meta: 'textScore' } })
         .sort({ score: { $meta: 'textScore' } })
         .limit(10);
    }

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
