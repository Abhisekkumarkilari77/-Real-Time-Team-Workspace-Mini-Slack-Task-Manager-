const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member',
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
});

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a workspace name'],
      trim: true,
      maxlength: [50, 'Name can not be more than 50 characters'],
    },
    owner: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [memberSchema],
    description: {
      type: String,
      maxlength: [500, 'Description can not be more than 500 characters'],
    },
  },
  { timestamps: true }
);

// Global search index
workspaceSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Workspace', workspaceSchema);
