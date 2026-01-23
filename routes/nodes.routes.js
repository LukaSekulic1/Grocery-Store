const express = require('express');
const router = express.Router();
const validate = require('../utils/validate');
const authorizeManager = require('../utils/authorization');
const authenticateToken = require('../utils/authentication');
const nodeController = require('../controllers/nodes.controller');
const { paramIdSchema } = require('../schemas/nodes.schema');


router.get('/:nodeId/employees', authenticateToken, validate(paramIdSchema), nodeController.getAllEmployeesForNode);
router.get('/:nodeId/employees/tree', authenticateToken, validate(paramIdSchema), nodeController.getEmployeeTreeForNode);
router.get('/:nodeId/managers', authenticateToken, authorizeManager, validate(paramIdSchema), nodeController.getAllManagersForNode);
router.get('/:nodeId/managers/tree', authenticateToken, authorizeManager, validate(paramIdSchema), nodeController.getManagerTreeForNode);

module.exports = router;