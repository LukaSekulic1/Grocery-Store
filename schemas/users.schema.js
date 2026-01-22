const { body, param } = require('express-validator');

const createUserSchema = [
    body('firstName')
        .trim()
        .notEmpty().withMessage('First name is required')
        .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
    body('lastName')
        .trim()
        .notEmpty().withMessage('Last name is required')
        .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')    
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail()
        .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters'),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8, max: 50 }).withMessage('Password must be 8-50 characters')
        .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number'),
    body('role')
        .trim()
        .toUpperCase()
        .notEmpty().withMessage('Role is required')
        .isIn(['EMPLOYEE', 'MANAGER']).withMessage('Role must be either EMPLOYEE or MANAGER'),
    body('node')
        .trim()
        .notEmpty().withMessage('Node is required')
        .isMongoId().withMessage('Node must be a valid MongoDB ID'),
];

const loginSchema = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail()
        .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters'),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8, max: 50 }).withMessage('Password must be 8-50 characters')
        .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number')
]

const updateUserSchema = [
    param('id')
        .notEmpty().withMessage('User ID is required')
        .isMongoId().withMessage('User ID must be a valid MongoDB ID'),
    body('firstName')
        .optional()
        .trim()
        .notEmpty().withMessage('First name cannot be empty')
        .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
    body('lastName')
        .optional()
        .trim()
        .notEmpty().withMessage('Last name cannot be empty')
        .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
    body('email')
        .optional()
        .trim()
        .notEmpty().withMessage('Email cannot be empty')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail()
        .isLength({ max: 100 }).withMessage('Email cannot exceed 100 characters'),
    body('role')
        .optional()
        .trim()
        .toUpperCase()
        .notEmpty().withMessage('Role cannot be empty')
        .isIn(['EMPLOYEE', 'MANAGER']).withMessage('Role must be either EMPLOYEE or MANAGER'),
    body('node')
        .optional()
        .isMongoId().withMessage('Node must be a valid MongoDB ID'),
];

const paramIdSchema = [
    param('id')
        .notEmpty().withMessage('User ID is required')
        .isMongoId().withMessage('User ID must be a valid MongoDB ID'),
];

module.exports = {
    createUserSchema,
    loginSchema,
    updateUserSchema,
    paramIdSchema
};