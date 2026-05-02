const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireProjectAdmin, requireProjectMember } = require('../middleware/role.middleware');

router.use(protect);

router.route('/')
  .get(projectController.getProjects)
  .post(
    [
      body('name').trim().notEmpty().withMessage('Project name is required').isLength({ min: 2, max: 100 }),
      body('description').optional().isLength({ max: 500 }),
    ],
    projectController.createProject
  );

router.route('/:id')
  .get(projectController.getProject)
  .put(requireProjectAdmin, projectController.updateProject)
  .delete(requireProjectAdmin, projectController.deleteProject);

router.post('/:id/members', requireProjectAdmin, projectController.addMember);
router.delete('/:id/members/:userId', requireProjectAdmin, projectController.removeMember);
router.put('/:id/members/:userId/role', requireProjectAdmin, projectController.updateMemberRole);

module.exports = router;
