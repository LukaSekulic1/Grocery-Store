const Node = require('../models/nodes.model');
const User = require('../models/users.model');
const mongoose = require('mongoose');

const isAuthorizedForNode = (userNode, targetNode) => {
    return targetNode.hierarchyPath.some(nodeId => nodeId.equals(userNode)) 
        || targetNode._id.equals(userNode);
};

const getAllEmployeesForNode = async (req, res, next) => {
    try {
        const { nodeId } = req.params;

        const node = await Node.findById(nodeId);
        if (!node) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const currentUser = await User.findById(req.user._id);
        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view users in this node' });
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

        const currentUser = await User.findById(req.user._id);
        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view users in this node hierarchy' });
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

        const currentUser = await User.findById(req.user._id);
        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view users in this node' });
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

        const currentUser = await User.findById(req.user._id);
        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view users in this node hierarchy' });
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