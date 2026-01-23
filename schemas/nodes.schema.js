const { param } = require('express-validator');

const paramIdSchema = [
    param('nodeId')
        .notEmpty().withMessage('node ID is required')
        .isMongoId().withMessage('node ID must be a valid MongoDB ID'),
];

module.exports = {
    paramIdSchema,
};