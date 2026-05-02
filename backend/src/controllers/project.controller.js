const { validationResult } = require('express-validator');
const Project = require('../models/project.model');
const Task = require('../models/task.model');
const User = require('../models/user.model');
const { AppError } = require('../utils/errorHandler');

// GET /api/projects — all projects user is part of
exports.getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort('-createdAt');

    // Attach task stats
    const projectIds = projects.map((p) => p._id);
    const taskStats = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      {
        $group: {
          _id: '$project',
          total: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        },
      },
    ]);

    const statsMap = {};
    taskStats.forEach((s) => { statsMap[s._id.toString()] = s; });

    const enriched = projects.map((p) => {
      const stats = statsMap[p._id.toString()] || { total: 0, done: 0 };
      return { ...p.toJSON(), taskStats: stats };
    });

    res.json({ success: true, count: enriched.length, projects: enriched });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) return next(new AppError('Project not found', 404));

    const isOwner = project.owner._id.toString() === req.user._id.toString();
    const isMember = project.isMember(req.user._id);
    if (!isOwner && !isMember) return next(new AppError('Access denied', 403));

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects
exports.createProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return next(new AppError(errors.array()[0].msg, 400));

    const { name, description, dueDate, color } = req.body;
    const project = await Project.create({
      name, description, dueDate, color,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });

    await project.populate('owner', 'name email avatar');
    await project.populate('members.user', 'name email avatar');

    res.status(201).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id
exports.updateProject = async (req, res, next) => {
  try {
    const { name, description, status, dueDate, color } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { name, description, status, dueDate, color },
      { new: true, runValidators: true }
    )
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id
exports.deleteProject = async (req, res, next) => {
  try {
    await Task.deleteMany({ project: req.params.id });
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:id/members — add member by email
exports.addMember = async (req, res, next) => {
  try {
    const { email, role = 'member' } = req.body;
    const project = req.project;

    const user = await User.findOne({ email });
    if (!user) return next(new AppError('No user found with that email', 404));

    const alreadyMember = project.isMember(user._id) ||
      project.owner.toString() === user._id.toString();
    if (alreadyMember) return next(new AppError('User is already a member', 409));

    project.members.push({ user: user._id, role });
    await project.save();
    await project.populate('members.user', 'name email avatar');

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/projects/:id/members/:userId — remove member
exports.removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const project = req.project;

    if (project.owner.toString() === userId) {
      return next(new AppError('Cannot remove project owner', 400));
    }

    project.members = project.members.filter(
      (m) => m.user.toString() !== userId
    );
    await project.save();

    res.json({ success: true, message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/projects/:id/members/:userId/role
exports.updateMemberRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const project = req.project;

    const member = project.members.find((m) => m.user.toString() === userId);
    if (!member) return next(new AppError('Member not found', 404));

    member.role = role;
    await project.save();
    await project.populate('members.user', 'name email avatar');

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};
