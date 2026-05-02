const { validationResult } = require('express-validator');
const Task = require('../models/task.model');
const Project = require('../models/project.model');
const { AppError } = require('../utils/errorHandler');

// GET /api/projects/:projectId/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, assignedTo, search } = req.query;
    const filter = { project: req.params.projectId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('comments.user', 'name email avatar')
      .populate('project', 'name');

    if (!task) return next(new AppError('Task not found', 404));
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// POST /api/projects/:projectId/tasks
exports.createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return next(new AppError(errors.array()[0].msg, 400));

    const { title, description, status, priority, assignedTo, dueDate, tags } = req.body;

    // Validate assignedTo is a project member
    if (assignedTo) {
      const project = await Project.findById(req.params.projectId);
      const isValidAssignee =
        project.owner.toString() === assignedTo ||
        project.members.some((m) => m.user.toString() === assignedTo);
      if (!isValidAssignee) {
        return next(new AppError('Assignee must be a project member', 400));
      }
    }

    const task = await Task.create({
      title, description, status, priority, assignedTo, dueDate, tags,
      project: req.params.projectId,
      createdBy: req.user._id,
    });

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email avatar');

    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate, tags } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, assignedTo, dueDate, tags },
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('comments.user', 'name email avatar');

    if (!task) return next(new AppError('Task not found', 404));
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks/:id/comments
exports.addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return next(new AppError('Comment text is required', 400));

    const task = await Task.findById(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));

    task.comments.push({ user: req.user._id, text: text.trim() });
    await task.save();
    await task.populate('comments.user', 'name email avatar');

    res.status(201).json({ success: true, comments: task.comments });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id/comments/:commentId
exports.deleteComment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));

    const comment = task.comments.id(req.params.commentId);
    if (!comment) return next(new AppError('Comment not found', 404));

    if (comment.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this comment', 403));
    }

    comment.deleteOne();
    await task.save();
    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard — current user's dashboard stats
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // All projects user belongs to
    const projects = await Project.find({
      $or: [{ owner: userId }, { 'members.user': userId }],
    }).select('_id name');

    const projectIds = projects.map((p) => p._id);

    // My tasks (assigned to me)
    const myTasks = await Task.find({ assignedTo: userId, project: { $in: projectIds } })
      .populate('project', 'name color')
      .sort('dueDate');

    const now = new Date();
    const stats = {
      totalProjects: projects.length,
      totalTasks: myTasks.length,
      tasksByStatus: {
        todo: myTasks.filter((t) => t.status === 'todo').length,
        'in-progress': myTasks.filter((t) => t.status === 'in-progress').length,
        'in-review': myTasks.filter((t) => t.status === 'in-review').length,
        done: myTasks.filter((t) => t.status === 'done').length,
      },
      overdue: myTasks.filter((t) => t.dueDate && t.status !== 'done' && new Date(t.dueDate) < now).length,
      upcomingTasks: myTasks
        .filter((t) => t.status !== 'done' && t.dueDate)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5),
      recentTasks: myTasks.slice(0, 5),
    };

    res.json({ success: true, stats });
  } catch (error) {
    next(error);
  }
};
