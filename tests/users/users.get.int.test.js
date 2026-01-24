const { 
    setupTestDatabase, 
    teardownTestDatabase, 
    getTestUsers,
    app,
    getUserInSameNode,       
    getUserInDescendantNode, 
    getUserOutsideHierarchy
} = require('../testHelpers');
const request = require('supertest');
const User = require('../../models/users.model');

let manager;
let employee;

beforeAll(async () => {
    await setupTestDatabase();
    const users = await getTestUsers();
    manager = users.manager;
    employee = users.employee;
});

afterAll(async () => {
    await teardownTestDatabase();
});

describe("GET /api/users/me", () => {
    it("should return the authenticated user's details", async () => {
        const response = await request(app)
            .get('/api/users/me')
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            _id: employee._id.toString(),
            firstName: employee.firstName,
            lastName: employee.lastName,
            email: employee.email,
            role: employee.role,
            node: employee.node.toString()
        });
    });

    it("should return 401 if no token is provided", async () => {
        const response = await request(app)
            .get('/api/users/me')
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('No token provided');
    });
});

describe("GET /api/users/:id", () => {
    it("should let manager get a user's details in their node", async () => {
        const userToGet = await getUserInSameNode(manager.node, [manager._id]);

        const response = await request(app)
            .get(`/api/users/${userToGet._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            _id: userToGet._id.toString(),
            firstName: userToGet.firstName,
            lastName: userToGet.lastName,
            email: userToGet.email,
            role: userToGet.role,
            node: userToGet.node.toString()
        });
    });

    it("should let manager get a user's details in a descendant node", async () => {
        const userToGet = await getUserInDescendantNode(manager.node);

        const response = await request(app)
            .get(`/api/users/${userToGet._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            _id: userToGet._id.toString(),
            firstName: userToGet.firstName,
            lastName: userToGet.lastName,
            email: userToGet.email,
            role: userToGet.role,
            node: userToGet.node.toString()
        });
    });

    it("should let manager get another manager's details in a descendant node", async () => {
        const anotherManager = await getUserInDescendantNode(manager.node, { role: 'MANAGER' });

        const response = await request(app)
            .get(`/api/users/${anotherManager._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            _id: anotherManager._id.toString(),
            firstName: anotherManager.firstName,
            lastName: anotherManager.lastName,
            email: anotherManager.email,
            role: anotherManager.role,
            node: anotherManager.node.toString()
        });
    });

    it("should return 404 if user does not exist", async () => {
        const nonExistentUserId = '65b000000000000000000999';

        const response = await request(app)
            .get(`/api/users/${nonExistentUserId}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not found');
    });

    it("should let employee get another employee's details in the same node", async () => {
        const userToGet = await getUserInSameNode(employee.node, [employee._id]);

        const response = await request(app)
            .get(`/api/users/${userToGet._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toMatchObject({
            _id: userToGet._id.toString(),
            firstName: userToGet.firstName,
            lastName: userToGet.lastName,
            email: userToGet.email,
            role: userToGet.role,
            node: userToGet.node.toString()
        });
    });

    it("should return 403 if employee tries to get a manager details", async () => {
        const managerToGet = await User.findOne({ role: 'MANAGER' });

        const response = await request(app)
            .get(`/api/users/${managerToGet._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view this user');
    });

    it("should return 403 if employee tries to get a user from another node", async () => {
        const userToGet = await User.findOne({ node: { $ne: employee.node } });

        const response = await request(app)
            .get(`/api/users/${userToGet._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);
       
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view this user');
    });
    
    it("should return 403 if employee tries to get manager from own node", async () => {
        const managerToGet = await User.findOne({ role: 'MANAGER', node: employee.node });

        const response = await request(app)
            .get(`/api/users/${managerToGet._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Employees cannot view managers');
    });

    it("should return 403 if manager tries to get a user outside their node hierarchy", async () => {
        const userToGet = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .get(`/api/users/${userToGet._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view this user');
    });
});