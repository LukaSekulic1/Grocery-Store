const express = require('express');
const router = express.Router();
const userController = require('../controllers/users.controller');
const validate = require('../utils/validate');
const authenticateToken = require('../utils/authentication');
const authorizeManager = require('../utils/authorization');
const { createUserSchema, loginSchema, updateUserSchema, paramIdSchema } = require('../schemas/users.schema');

router.get('/me', authenticateToken, userController.getProfile);
router.get('/:id', authenticateToken, validate(paramIdSchema), userController.getUserById);

router.post('/', authenticateToken, authorizeManager, validate(createUserSchema), userController.createUser);
router.post('/login', validate(loginSchema), userController.login);

router.patch('/:id', authenticateToken, authorizeManager, validate(updateUserSchema), userController.updateUser);

router.delete('/:id', authenticateToken, authorizeManager, validate(paramIdSchema), userController.deleteUser);

module.exports = router;