const Project = require('../models/project.model');
const { AppError } = require('../utils/errorHandler');

// Check if user is project admin (owner or has admin role in members)
const requireProjectAdmin = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId || req.params.id);

    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    if (!project.isAdmin(req.user._id)) {
      return next(new AppError('Only project admins can perform this action', 403));
    }

    req.project = project;
    next();
  } catch (error) {
    next(error);
  }
};

// Check if user is project member (any role)
const requireProjectMember = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id || req.body.project;
    const project = await Project.findById(projectId);

    if (!project) {
      return next(new AppError('Project not found', 404));
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.isMember(req.user._id);

    if (!isOwner && !isMember) {
      return next(new AppError('You are not a member of this project', 403));
    }

    req.project = project;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireProjectAdmin, requireProjectMember };
