const Node = require('../models/nodes.model');
const User = require('../models/users.model');
const mongoose = require('mongoose');

const getAllEmployeesForNode = async (req, res, next) => {
    try {
        const { nodeId } = req.params;

        const node = await Node.findById(nodeId);
        if (!node) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const employees = await User.find({ node: nodeId, role: 'EMPLOYEE' });

        res.json({ success: true, data: employees });
    }
    catch (err){
        next(err);
    }
};

const getEmployeeTreeForNode = async (req, res, next) => {
    try {
        const { nodeId } = req.params;

        const node = await Node.findById(nodeId);
        if (!node) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const descendantNodes = await Node.find({
            hierarchyPath: nodeId
        }).select('_id');

        const nodeIds = [
            new mongoose.Types.ObjectId(nodeId), 
            ...descendantNodes.map(n => n._id)
        ];

        const employees = await User.find({
            node: { $in: nodeIds },
            role: 'EMPLOYEE'
        });

        res.json({ success: true, data: employees });
    }
    catch (err) {
        next(err);
    }
}

const getAllManagersForNode = async (req, res, next) => {
    try {
        const { nodeId } = req.params;

        const node = await Node.findById(nodeId);
        if (!node) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const managers = await User.find({ node: nodeId, role: 'MANAGER' });

        res.json({ success: true, data: managers });
    }
    catch (err) {
        next(err);
    }
}

const getManagerTreeForNode = async (req, res, next) => {
    try {
        const { nodeId } = req.params;

        const node = await Node.findById(nodeId);
        if (!node) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const descendantNodes = await Node.find({
            hierarchyPath: nodeId
        }).select('_id');

        const nodeIds = [
            new mongoose.Types.ObjectId(nodeId), 
            ...descendantNodes.map(n => n._id)
        ];

        const managers = await User.find({
            node: { $in: nodeIds },
            role: 'MANAGER'
        });

        res.json({ success: true, data: managers });
    }
    catch (err) {
        next(err);
    }
}

module.exports = {
    getAllEmployeesForNode,
    getEmployeeTreeForNode,
    getAllManagersForNode,
    getManagerTreeForNode
};