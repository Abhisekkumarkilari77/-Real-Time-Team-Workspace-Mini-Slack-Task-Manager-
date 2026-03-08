const Channel = require('../models/Channel');
const mongoose = require('mongoose');

// @desc    Create new channel
// @route   POST /api/v1/workspaces/:workspaceId/channels
// @access  Private
exports.createChannel = async (req, res, next) => {
  try {
    const { name, description, isPrivate, members } = req.body;
    const workspaceId = req.params.workspaceId;
    const workspaceMemberIds = req.workspace.members.map((m) => m.user.toString());

    let channelMembers = [];
    if (isPrivate) {
      const inputMembers = Array.isArray(members) ? members : [];
      channelMembers = Array.from(
        new Set(
          [...inputMembers.map(String), req.user.id.toString()].filter((id) =>
            workspaceMemberIds.includes(id)
          )
        )
      );
    } else {
      channelMembers = workspaceMemberIds;
    }

    const channel = await Channel.create({
      name,
      description,
      workspace: workspaceId,
      isPrivate: isPrivate || false,
      members: channelMembers.map((id) => new mongoose.Types.ObjectId(id)),
      createdBy: req.user.id,
    });

    res.status(201).json({ success: true, data: channel });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all channels for a workspace
// @route   GET /api/v1/workspaces/:workspaceId/channels
// @access  Private
exports.getChannels = async (req, res, next) => {
  try {
    const workspaceId = req.params.workspaceId;

    // Build query based on privacy. If private, user must be in members array
    const query = {
      workspace: workspaceId,
      $or: [{ isPrivate: false }, { members: req.user.id }],
    };

    const channels = await Channel.find(query).sort({ createdAt: 1 });

    res.status(200).json({ success: true, count: channels.length, data: channels });
  } catch (error) {
    next(error);
  }
};
