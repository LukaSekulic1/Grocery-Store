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

describe("DELETE /api/users/:id", () => {
    it("should let manager delete a user in their node", async () => {
        const userToDelete = await getUserInSameNode(manager.node, [manager._id]);

        const response = await request(app)
            .delete(`/api/users/${userToDelete._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User deleted successfully');

        const deletedUserFromDb = await User.findById(userToDelete._id);
        expect(deletedUserFromDb).toBeNull();
    });

    it("should let manager delete a user in a descendant node", async () => {
        const userToDelete = await getUserInDescendantNode(manager.node);

        const response = await request(app)
            .delete(`/api/users/${userToDelete._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User deleted successfully');

        const deletedUserFromDb = await User.findById(userToDelete._id);
        expect(deletedUserFromDb).toBeNull();
    });

    it("should return 403 if manager tries to delete a user outside their node hierarchy", async () => {
        const userToDelete = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .delete(`/api/users/${userToDelete._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to delete this user'); 
       
        const existingUserFromDb = await User.findById(userToDelete._id);
        expect(existingUserFromDb).not.toBeNull();
    });

    it("should return 404 when trying to delete a non-existent user", async () => {
        const nonExistentUserId = '65b000000000000000000999';

        const response = await request(app)
            .delete(`/api/users/${nonExistentUserId}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not found');
    });

    it("should return 403 if manager tries to delete their own account", async () => {
        const response = await request(app)
            .delete(`/api/users/${manager._id}`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You cannot delete your own account');

        const existingManagerFromDb = await User.findById(manager._id);
        expect(existingManagerFromDb).not.toBeNull();
    });

    it("should return 403 if employee tries to delete a user", async () => {
        const response = await request(app)
            .delete(`/api/users/${manager._id}`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to perform this action');

        const existingUserFromDb = await User.findById(manager._id);
        expect(existingUserFromDb).not.toBeNull();
    });

    it("should return 403 if token is invalid", async () => {
        const response = await request(app)
            .delete(`/api/users/${manager._id}`)
            .set('Authorization', `Bearer invalidtoken123`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid or expired token');
    });
});