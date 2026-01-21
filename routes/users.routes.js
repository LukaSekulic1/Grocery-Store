const express = require('express');
const router = express.Router();
const userController = require('../controllers/users.controller');
const validate = require('../utils/validate');
const { registerSchema, loginSchema } = require('../schemas/users.schema');

router.post('/register', validate(registerSchema), userController.register);
router.post('/login', validate(loginSchema), userController.login);

module.exports = router;