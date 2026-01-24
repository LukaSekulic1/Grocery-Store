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
    
    const manager = await User.findOne({ email: 'jovana.nikolic@example.com' });
    const employee = await User.findOne({ email: 'jelena.pavlovic@example.com' });

    return {
        manager: {
            ...manager._doc,
            token: managerToken
        },
        employee: {
            ...employee,
            token: employeeToken
        }
    };
};

module.exports = {
    loginUser,
    setupTestDatabase,
    teardownTestDatabase,
    getTestUsers,
    usersData,
    nodesData,
    app
};