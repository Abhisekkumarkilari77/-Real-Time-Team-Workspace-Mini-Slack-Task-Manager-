const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema({
  emoji: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
});

const attachmentSchema = new mongoose.Schema({
  fileId: {
    type: mongoose.Schema.ObjectId,
    required: true,
  },
  url: { type: String, required: true },
  filename: { type: String, required: true },
  mimetype: { type: String },
  size: { type: Number },
});

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    channel: {
      type: mongoose.Schema.ObjectId,
      ref: 'Channel',
      required: true,
    },
    workspace: {
      type: mongoose.Schema.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    attachments: [attachmentSchema],
    reactions: [reactionSchema],
    isPinned: {
      type: Boolean,
      default: false,
    },
    threadId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Message', // Reference to parent message if this is a reply
      default: null,
    },
    mentions: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

// Global search index
messageSchema.index({ content: 'text' });
// Thread fetching optimization
messageSchema.index({ threadId: 1, createdAt: 1 });
messageSchema.index({ channel: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
