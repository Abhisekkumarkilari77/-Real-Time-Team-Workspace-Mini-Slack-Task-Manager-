const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');
const { getIo } = require('../services/websocketService');
const { uploadBuffer } = require('../services/fileStorageService');

const isWorkspaceMember = (workspace, userId) =>
  workspace.members.some((m) => m.user.toString() === userId.toString());

// @desc    Get messages for a channel
// @route   GET /api/v1/channels/:channelId/messages
// @access  Private
exports.getMessages = async (req, res, next) => {
  try {
    const channelId = req.params.channelId;
    const { threadId, page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100);

    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({ success: false, error: 'Channel not found' });
    }

    const workspace = await Workspace.findById(channel.workspace);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to view this channel' });
    }

    const query = { channel: channelId };
    
    // Support fetching threads or default level messages
    if (threadId) {
      query.threadId = threadId;
    } else {
      query.threadId = null; // fetch main channel chats by default
    }

    const messages = await Message.find(query)
      .populate('sender', 'name avatar isOnline')
      .populate('mentions', 'name avatar')
      .sort(threadId ? { createdAt: 1 } : { createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new message
// @route   POST /api/v1/channels/:channelId/messages
// @access  Private
exports.createMessage = async (req, res, next) => {
  try {
    const { content, attachments, threadId, mentions, workspaceId } = req.body;
    const channelId = req.params.channelId;
    const trimmedContent = typeof content === 'string' ? content.trim() : '';
    const storedUploads = await Promise.all((req.files || []).map((file) => uploadBuffer(file)));
    const uploadedAttachments = storedUploads.map((file) => ({
      fileId: file._id,
      url: `/uploads/${file._id.toString()}`,
      filename: file.filename,
      mimetype: file.contentType,
      size: file.length,
    }));
    const incomingAttachments = Array.isArray(attachments)
      ? attachments.filter((attachment) => attachment?.fileId && attachment?.url && attachment?.filename)
      : [];
    const mergedAttachments = [...incomingAttachments, ...uploadedAttachments];

    if (!trimmedContent && mergedAttachments.length === 0) {
      return res.status(400).json({ success: false, error: 'Message content or attachment is required' });
    }

    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({ success: false, error: 'Channel not found' });
    }

    const effectiveWorkspaceId = workspaceId || channel.workspace.toString();
    const workspace = await Workspace.findById(effectiveWorkspaceId);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to post in this workspace' });
    }

    if (channel.workspace.toString() !== effectiveWorkspaceId.toString()) {
      return res.status(400).json({ success: false, error: 'Channel does not belong to workspace' });
    }

    if (channel.isPrivate && !channel.members.some((id) => id.toString() === req.user.id.toString())) {
      return res.status(403).json({ success: false, error: 'Not allowed to post in this private channel' });
    }

    const contentMentionIds = [];
    if (trimmedContent) {
      const matches = trimmedContent.match(/@[a-fA-F0-9]{24}/g) || [];
      matches.forEach((token) => contentMentionIds.push(token.slice(1)));
    }
    const mentionIds = [
      ...new Set([...(Array.isArray(mentions) ? mentions.map(String) : []), ...contentMentionIds]),
    ];
    const validMentionIds = mentionIds.filter((id) =>
      workspace.members.some((m) => m.user.toString() === id)
    );

    const message = await Message.create({
      content: trimmedContent || '[attachment]',
      sender: req.user.id,
      channel: channelId,
      workspace: effectiveWorkspaceId,
      attachments: mergedAttachments,
      threadId: threadId || null,
      mentions: validMentionIds,
    });

    const populatedMsg = await Message.findById(message._id)
      .populate('sender', 'name avatar isOnline')
      .populate('mentions', 'name avatar');

    // Emit live via socket
    getIo().to(channelId).emit('receive_message', populatedMsg);

    // Create notifications for mentioned users
    if (validMentionIds.length > 0) {
      const notes = validMentionIds.map((m) => ({
        recipient: m,
        sender: req.user.id,
        type: 'mention',
        content: `You were mentioned in a channel by ${req.user.name}`,
        link: `/channels/${channelId}`
      }));
      const createdNotes = await Notification.insertMany(notes);

      // Deliver personal notifications in real time.
      createdNotes.forEach((note) => {
        getIo().to(`user:${note.recipient.toString()}`).emit('notification_created', note);
      });
    }

    res.status(201).json({ success: true, data: populatedMsg });
  } catch (error) {
    next(error);
  }
};

// @desc    React to message
// @route   POST /api/v1/messages/:id/react
// @access  Private
exports.reactToMessage = async (req, res, next) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) return res.status(404).json({ success: false, error: 'Message not found' });
    if (!emoji || typeof emoji !== 'string') {
      return res.status(400).json({ success: false, error: 'Emoji is required' });
    }

    const workspace = await Workspace.findById(message.workspace);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to react to this message' });
    }

    // Check if user already reacted with this emoji
    const existing = message.reactions.find(
      (r) => r.emoji === emoji && r.user.toString() === req.user.id.toString()
    );
    
    if (existing) {
      // Remove reaction if exists
      message.reactions = message.reactions.filter(
        (r) => !(r.emoji === emoji && r.user.toString() === req.user.id.toString())
      );
    } else {
      // Add reaction
      message.reactions.push({ emoji, user: req.user.id });
    }

    await message.save();

    // Emit live update
    getIo().to(message.channel.toString()).emit('message_reaction_update', { messageId: message._id, reactions: message.reactions });

    res.status(200).json({ success: true, count: message.reactions.length, data: message.reactions });
  } catch (error) {
    next(error);
  }
};

// @desc    Pin state toggle
// @route   PUT /api/v1/messages/:id/pin
// @access  Private
exports.togglePin = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ success: false, error: 'Message not found' });

    const workspace = await Workspace.findById(message.workspace);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to pin this message' });
    }
    
    message.isPinned = !message.isPinned;
    await message.save();

    getIo().to(message.channel.toString()).emit('message_pin_update', { messageId: message._id, isPinned: message.isPinned });

    res.status(200).json({ success: true, isPinned: message.isPinned, data: message });
  } catch (error) {
    next(error);
  }
};
