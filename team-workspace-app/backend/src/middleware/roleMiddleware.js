const Workspace = require('../models/Workspace');

exports.checkWorkspaceRole = (...roles) => {
  return async (req, res, next) => {
    try {
      const workspaceId = req.params.workspaceId || req.body.workspaceId;
      if (!workspaceId) {
        return res.status(400).json({ success: false, error: 'Workspace ID is required' });
      }

      const workspace = await Workspace.findById(workspaceId);
      if (!workspace) {
        return res.status(404).json({ success: false, error: 'Workspace not found' });
      }

      // Find user in workspace members
      const member = workspace.members.find(
        (m) => m.user.toString() === req.user.id
      );

      if (!member) {
        return res.status(403).json({ success: false, error: 'Not a member of this workspace' });
      }

      if (roles.length && !roles.includes(member.role)) {
        return res.status(403).json({ success: false, error: 'User role not authorized for this action' });
      }

      // Pass workspace and role to next logic
      req.workspace = workspace;
      req.memberRole = member.role;
      next();
    } catch (error) {
      next(error);
    }
  };
};
