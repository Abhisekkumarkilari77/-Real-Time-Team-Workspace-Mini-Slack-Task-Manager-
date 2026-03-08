const Task = require('../models/Task');
const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');
const Notification = require('../models/Notification');
const { getIo } = require('../services/websocketService');

const isWorkspaceMember = (workspace, userId) =>
  workspace.members.some((m) => m.user.toString() === userId.toString());

// @desc    Get tasks for workspace
// @route   GET /api/v1/workspaces/:workspaceId/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;
    const { status, channelId } = req.query;
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to view tasks for this workspace' });
    }

    const query = { workspace: workspaceId };
    
    // Support filtering
    if (status) query.status = status;
    if (channelId) query.channel = channelId;

    const tasks = await Task.find(query)
      .populate('assignees', 'name avatar')
      .populate('createdBy', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new task
// @route   POST /api/v1/workspaces/:workspaceId/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignees, channelId, dueDate, status } = req.body;
    const { workspaceId } = req.params;
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to create task in this workspace' });
    }

    if (channelId) {
      const channel = await Channel.findById(channelId);
      if (!channel || channel.workspace.toString() !== workspaceId.toString()) {
        return res.status(400).json({ success: false, error: 'Invalid channel for this workspace' });
      }
    }

    const safeAssignees = (Array.isArray(assignees) ? assignees : []).filter((userId) =>
      workspace.members.some((m) => m.user.toString() === userId.toString())
    );

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      workspace: workspaceId,
      channel: channelId,
      assignees: safeAssignees,
      dueDate,
      createdBy: req.user.id,
    });

    if (safeAssignees.length) {
      const notes = await Notification.insertMany(
        safeAssignees.map((recipient) => ({
          recipient,
          sender: req.user.id,
          type: 'task_assign',
          content: `You were assigned a task: ${title}`,
          link: `/tasks/${task._id}`,
        }))
      );
      notes.forEach((note) => {
        getIo().to(`user:${note.recipient.toString()}`).emit('notification_created', note);
      });
    }

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    let task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }
    const workspace = await Workspace.findById(task.workspace);
    if (!workspace || !isWorkspaceMember(workspace, req.user.id)) {
      return res.status(403).json({ success: false, error: 'Not allowed to update this task' });
    }

    const validStatuses = ['todo', 'in_progress', 'done'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    task.status = status;
    await task.save();

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};
