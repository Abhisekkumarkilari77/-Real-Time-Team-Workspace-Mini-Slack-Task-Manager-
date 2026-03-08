const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a task title'],
      trim: true,
    },
    description: {
      type: String,
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done'],
      default: 'todo',
    },
    workspace: {
      type: mongoose.Schema.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    channel: {
      type: mongoose.Schema.ObjectId,
      ref: 'Channel', // Optional: tasks can be linked to specific channels
    },
    assignees: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Global Search
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ workspace: 1, status: 1 });

module.exports = mongoose.model('Task', taskSchema);
