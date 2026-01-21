const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/users.model');
const Node = require('../models/nodes.model');

const register = async (req, res, next) => {
    try{
        const { firstName, lastName, email, password, role, node = null } = req.body;

        const emailExists = await User.findOne({ email });
        if(emailExists){
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        const nodeExists = await Node.findById(node);
        if (!nodeExists) {
            return res.status(404).json({
                success: false,
                message: 'Node not found'
            });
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

        return res.status(201).json({
            success: true,
            message: 'User registered successfully'
        });
    }
    catch(err){
        next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Login successful'
        });
    }
    catch(err){
        next(err);
    }
};

module.exports = {
    register,
    login
};
