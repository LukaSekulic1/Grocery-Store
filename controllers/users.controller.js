const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/users.model');
const Node = require('../models/nodes.model');

const isAuthorizedForNode = (managerNode, targetNode) => {
    return targetNode.hierarchyPath.some(nodeId => nodeId.equals(managerNode)) 
        || targetNode._id.equals(managerNode);
};

const getUserWithNode = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw { 
        status: 404, 
        message: 'User not found' 
    };
    const node = await Node.findById(user.node);
    return { user, node };
};

const createUser = async (req, res, next) => {
    try {
        const { firstName, lastName, email, password, role, node } = req.body;

        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(409).json({ success: false, message: 'Email is already registered' });
        }

        const nodeExists = await Node.findById(node);
        if (!nodeExists) {
            return res.status(404).json({ success: false, message: 'Node not found' });
        }

        const manager = await User.findById(req.user._id);
        if (!manager.node) {
            return res.status(403).json({ success: false, message: 'Manager must belong to a node' });
        }

        if (!isAuthorizedForNode(manager.node, nodeExists)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to create user for this node' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = new User({
            _id: new mongoose.Types.ObjectId(),
            firstName,
            lastName,
            email,
            passwordHash,
            role,
            node
        });

        await newUser.save();
        res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch(err) {
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { _id: user._id, role: user.role },
            process.env.JWT_TOKEN,
            { expiresIn: '7d' }
        );

        res.status(200).json({ success: true, token });
    } catch(err) {
        next(err);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const userId = req.params.id;
        const updateData = req.body;
        delete updateData.passwordHash;

        if (req.user._id === userId) {
            return res.status(403).json({ success: false, message: 'You cannot update your own account' });
        }

        const { user: userToUpdate, node: userNode } = await getUserWithNode(userId);
        const manager = await User.findById(req.user._id);

        if (!isAuthorizedForNode(manager.node, userNode)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to update this user' });
        }

        if (updateData.email && updateData.email !== userToUpdate.email) {
            if (await User.findOne({ email: updateData.email })) {
                return res.status(409).json({ success: false, message: 'Email is already registered' });
            }
        }

        if (updateData.node) {
            const newNode = await Node.findById(updateData.node);
            if (!newNode) {
                return res.status(404).json({ success: false, message: 'New node not found' });
            }
            if (!isAuthorizedForNode(manager.node, newNode)) {
                return res.status(403).json({ success: false, message: 'You are not authorized to assign this node to the user' });
            }
        }

        await User.findByIdAndUpdate(userId, updateData, { new: true });
        res.status(200).json({ success: true, message: 'User updated successfully' });
    } catch(err) {
        next(err);
    }
};

const getUserById = async (req, res, next) => {
    try {
        const { user, node } = await getUserWithNode(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to view this user' });
        }

        if (currentUser.role === 'EMPLOYEE' && user.role === 'MANAGER') {
            return res.status(403).json({ success: false, message: 'Employees cannot view managers' });
        }

        const { passwordHash, ...userData } = user.toObject();
        res.status(200).json({ success: true, data: userData });
    } catch(err) {
        next(err);
    }
};

const deleteUser = async (req, res, next) => {
    try {
        const userId = req.params.id;

        if (req.user._id === userId) {
            return res.status(403).json({ success: false, message: 'You cannot delete your own account' });
        }

        const { node } = await getUserWithNode(userId);
        const currentUser = await User.findById(req.user._id);

        if (!isAuthorizedForNode(currentUser.node, node)) {
            return res.status(403).json({ success: false, message: 'You are not authorized to delete this user' });
        }

        await User.findByIdAndDelete(userId);
        res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch(err) {
        next(err);
    }
};

const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('-passwordHash');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, data: user });
    } catch(err) {
        next(err);
    }
};

module.exports = {
    createUser,
    updateUser,
    login,
    getUserById,
    deleteUser,
    getProfile
};