const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const User = require('../models/users.model');
const Node = require('../models/nodes.model');
const usersData = require('../scripts/users.json');
const nodesData = require('../scripts/nodes.json');

const loginUser = async (email, password) => {
    const response = await request(app)
        .post('/api/users/login')
        .send({ email, password });
    return response.body.token;
};

const setupTestDatabase = async () => {
    await mongoose.connect(global.__MONGO_URI__, {
        dbName: global.__MONGO_DB_NAME__,
    });
    
    await User.deleteMany({});
    await Node.deleteMany({});
    
    await User.insertMany(usersData);
    await Node.insertMany(nodesData);
};

const teardownTestDatabase = async () => {
    await mongoose.connection.close();
};

const getTestUsers = async () => {
    const managerToken = await loginUser('jovana.nikolic@example.com', 'Pass1234');
    const employeeToken = await loginUser('jelena.pavlovic@example.com', 'Pass1234');
    
    const manager = await User.findOne({ email: 'jovana.nikolic@example.com' }).lean();
    const employee = await User.findOne({ email: 'jelena.pavlovic@example.com' }).lean();

    return {
        manager: {
            ...manager,
            token: managerToken,
            password: 'Pass1234'
        },
        employee: {
            ...employee,
            token: employeeToken,
            password: 'Pass1234'
        }
    };
};

const getUserInSameNode = async (nodeId, excludeIds = []) => {
    return await User.findOne({ 
        node: nodeId, 
        _id: { $nin: excludeIds } 
    });
};

const getDescendantNodeId = (nodeId) => {
    return nodesData.find(n => 
        n.hierarchyPath.includes(nodeId.toString()) && 
        n._id !== nodeId.toString()
    )?._id;
};

const getUserInDescendantNode = async (nodeId, filters = {}) => {
    const descendantNodeId = getDescendantNodeId(nodeId);
    if (!descendantNodeId) return null;
    
    return await User.findOne({ 
        node: descendantNodeId,
        ...filters
    });
};

const getOutsideNodeId = (nodeId) => {
    return nodesData.find(n => 
        !n.hierarchyPath.includes(nodeId.toString()) && 
        n._id.toString() !== nodeId.toString()
    )?._id;
};

const getUserOutsideHierarchy = async (nodeId, excludeIds = []) => {
    const outsideNodeId = getOutsideNodeId(nodeId);
    if (!outsideNodeId) return null;
    
    return await User.findOne({ 
        node: outsideNodeId,
        _id: { $nin: excludeIds }
    });
};

const getDescendantNodeIds = (nodeId) => {
    return nodesData
        .filter(n => n.hierarchyPath.includes(nodeId.toString()))
        .map(n => n._id);
};


module.exports = {
    loginUser,
    setupTestDatabase,
    teardownTestDatabase,
    getTestUsers,
    usersData,
    nodesData,
    app,
    getUserInSameNode,
    getDescendantNodeId,
    getUserInDescendantNode,
    getOutsideNodeId,
    getUserOutsideHierarchy,
    getDescendantNodeIds
};