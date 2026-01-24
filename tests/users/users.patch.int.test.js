const { 
    setupTestDatabase, 
    teardownTestDatabase, 
    getTestUsers,
    app,
    getUserInSameNode,   
    getUserInDescendantNode, 
    getUserOutsideHierarchy,
    getOutsideNodeId 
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

describe("PATCH /api/users/:id", () => {
    it("should let manager update a user's details in their node", async () => {
        const userToUpdate = await getUserInSameNode(manager.node, [manager._id]);

        const updatedData = {
            firstName: 'UpdatedFirstName',
            lastName: 'UpdatedLastName',
            email: 'updatedemail@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User updated successfully');

        const updatedUserFromDb = await User.findById(userToUpdate._id);

        expect(updatedUserFromDb.firstName).toBe('UpdatedFirstName');
        expect(updatedUserFromDb.lastName).toBe('UpdatedLastName');
        expect(updatedUserFromDb.email).toBe('updatedemail@example.com');
    });

    it("should let manager update a user's details in a descendant node", async () => {
        const userToUpdate = await getUserInDescendantNode(manager.node);

        const updatedData = {
            firstName: 'DescendantUpdatedFirstName',
            lastName: 'DescendantUpdatedLastName',
            email: 'descendant.updatedemail@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User updated successfully');

        const updatedUserFromDb = await User.findById(userToUpdate._id);

        expect(updatedUserFromDb.firstName).toBe('DescendantUpdatedFirstName');
        expect(updatedUserFromDb.lastName).toBe('DescendantUpdatedLastName');
        expect(updatedUserFromDb.email).toBe('descendant.updatedemail@example.com');
    });

    it("should not let manager update their own account", async () => {
        const updatedData = {
            firstName: 'ShouldNotUpdate',
            lastName: 'ShouldNotUpdate',
            email: 'shouldnotupdate@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${manager._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You cannot update your own account');
    });

    it("should return 403 if employee tries to update a user", async () => {
        const updatedData = {
            firstName: 'EmployeeUpdateAttempt',
            lastName: 'EmployeeUpdateAttempt',
            email: 'employee.updateattempt@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${employee._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .send(updatedData)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to perform this action');
    });

    it("should return 403 if manager tries to update a user outside their node hierarchy", async () => {
        const otherNodeUser = await getUserOutsideHierarchy(manager.node);

        const updatedData = {
            firstName: 'UnauthorizedUpdate',
            lastName: 'UnauthorizedUpdate',
            email: 'unauthorized.update@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${otherNodeUser._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to update this user');
    });

    it("should return 409 if updating email to one that already exists", async () => {
        const anotherUser = await User.findOne({ _id: { $ne: manager._id } });
        const userToUpdate = await getUserInSameNode(manager.node, [manager._id, anotherUser._id]);

        const updatedData = {
            email: anotherUser.email
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(409);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Email is already registered');
    });

    it("should return 404 if try to update non existent node", async () => {
        const userToUpdate = await getUserInSameNode(manager.node, [manager._id]);

        const updatedData = {
            node: "64f999999999999999999999"
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('New node not found');
    });

    it("should return 403 if manager tries to assign user to a node outside their hierarchy", async () => {
        const otherNodeId = getOutsideNodeId(manager.node);
        const userToUpdate = await getUserInSameNode(manager.node, [manager._id]);

        const updatedData = {
            node: otherNodeId
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to assign this node to the user');
    });

    it("should return 404 if user to update does not exist", async () => {
        const updatedData = {
            firstName: 'NonExistent',
            lastName: 'User',
            email: 'nonexistent.user@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/64f999999999999999999999`)
            .set('Authorization', `Bearer ${manager.token}`)
            .send(updatedData)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not found');
    });

    it("should return 403 if token is missing", async () => {
        const userToUpdate = await getUserInSameNode(manager.node, [manager._id]);

        const updatedData = {
            firstName: 'NoToken',
            lastName: 'User',
            email: 'no.token.user@example.com'
        };

        const response = await request(app)
            .patch(`/api/users/${userToUpdate._id}`)
            .send(updatedData)
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('No token provided');
    });
});