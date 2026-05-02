const express = require('express');
const { body } = require('express-validator');
const router = express.Router({ mergeParams: true });
const taskController = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireProjectMember } = require('../middleware/role.middleware');

router.use(protect);

// Dashboard (no project context)
router.get('/dashboard', taskController.getDashboard);

// Project-scoped tasks
router.route('/')
  .get(requireProjectMember, taskController.getTasks)
  .post(
    requireProjectMember,
    [
      body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 2, max: 150 }),
      body('status').optional().isIn(['todo', 'in-progress', 'in-review', 'done']),
      body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
    ],
    taskController.createTask
  );

// Individual task routes (no projectId needed, checked internally)
router.route('/:id')
  .get(taskController.getTask)
  .put(taskController.updateTask)
  .delete(taskController.deleteTask);

router.post('/:id/comments', taskController.addComment);
router.delete('/:id/comments/:commentId', taskController.deleteComment);

module.exports = router;
