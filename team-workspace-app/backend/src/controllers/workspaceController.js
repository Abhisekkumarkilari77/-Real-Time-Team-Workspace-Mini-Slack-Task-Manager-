const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');

// @desc    Create new workspace
// @route   POST /api/v1/workspaces
// @access  Private
exports.createWorkspace = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'admin' }], // Creator is admin
    });

    // Create default channel for immediate collaboration UX.
    await Channel.create({
      name: 'general',
      description: 'Default channel',
      workspace: workspace._id,
      createdBy: req.user.id,
      isPrivate: false,
      members: [req.user.id],
    });

    res.status(201).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user workspaces
// @route   GET /api/v1/workspaces
// @access  Private
exports.getWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({ 'members.user': req.user.id })
      .populate('members.user', 'name email avatar isOnline');

    res.status(200).json({ success: true, count: workspaces.length, data: workspaces });
  } catch (error) {
    next(error);
  }
};

// @desc    Add member to workspace
// @route   POST /api/v1/workspaces/:workspaceId/members
// @access  Private (Admin)
exports.addMember = async (req, res, next) => {
  try {
    const { userId, role } = req.body;
    const workspace = req.workspace; // from checkWorkspaceRole

    // Check if user already in members
    if (workspace.members.some((m) => m.user.toString() === userId)) {
      return res.status(400).json({ success: false, error: 'User is already a member' });
    }

    workspace.members.push({ user: userId, role: role || 'member' });
    await workspace.save();

    res.status(200).json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};
