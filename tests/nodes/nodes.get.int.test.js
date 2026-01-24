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

describe("GET /api/nodes/:nodeId/employees", () => {
    it("should let manager get all employees in their node", async () => {
        const response = await request(app)
            .get(`/api/nodes/${manager.node}/employees`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        console.log(response.body.data);
        response.body.data.forEach(user => {
            expect(user.node).toBe(manager.node.toString());
        });
    });

    it("should let employee get all employees in their node", async () => {
        const response = await request(app)
            .get(`/api/nodes/${employee.node}/employees`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.node).toBe(employee.node.toString());
        });
    });

    it("should return 403 if manager tries to get employees outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/employees`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node');
    });

    it("should return 403 if employee tries to get employees outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(employee.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/employees`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node');
    });

    it("should let manager see employees in descendant node", async () => {
        const descendantUser = await getUserInDescendantNode(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/employees`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.node).toBe(descendantUser.node.toString());
        });
    });

    it("should let employee see employees in descendant node", async () => {
        const descendantUser = await getUserInDescendantNode(employee.node);

        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/employees`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.node).toBe(descendantUser.node.toString());
        });
    });

    it("should return 404 for non-existent node", async () => {
        const nonExistentNodeId = '65b000000000000000000999';

        const response = await request(app)
            .get(`/api/nodes/${nonExistentNodeId}/employees`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Node not found');
    });
});

describe("GET /api/nodes/:nodeId/employees/tree", () => {
    it("should let manager get all employees in their node hierarchy", async () => {
        const response = await request(app)
            .get(`/api/nodes/${manager.node}/employees/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.role).toBe('EMPLOYEE');
        });
    });

    it("should let employee get all employees in their node hierarchy", async () => {
        const response = await request(app)
            .get(`/api/nodes/${employee.node}/employees/tree`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.role).toBe('EMPLOYEE');
        });
    });

    it("should let manager see all employees in descendant nodes", async () => {
        const descendantUser = await getUserInDescendantNode(manager.node);
       
        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/employees/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.role).toBe('EMPLOYEE');
        });
    });

    it("should let employee see all employees in descendant nodes", async () => {
        const descendantUser = await getUserInDescendantNode(employee.node);

        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/employees/tree`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);

        response.body.data.forEach(user => {
            expect(user.role).toBe('EMPLOYEE');
        });
    });

    it("should return 403 if manager tries to get employees outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/employees/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node hierarchy');
    });

    it("should return 403 if employee tries to get employees outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(employee.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/employees/tree`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node hierarchy');
    });

    it("should return 404 for non-existent node", async () => {
        const nonExistentNodeId = '65b000000000000000000999';

        const response = await request(app)
            .get(`/api/nodes/${nonExistentNodeId}/employees/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Node not found');
    });
});

describe("GET /api/nodes/:nodeId/managers", () => {
    it("should let manager get all managers in their node", async () => {
        const response = await request(app)
            .get(`/api/nodes/${manager.node}/managers`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.node).toBe(manager.node.toString());
            expect(user.role).toBe('MANAGER');
        });
    });

    it("should let manager get all managers in descendant node", async () => {
        const descendantUser = await getUserInDescendantNode(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/managers`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);
        response.body.data.forEach(user => {
            expect(user.node).toBe(descendantUser.node.toString());
            expect(user.role).toBe('MANAGER');
        });
    });

    it("should return 403 if manager tries to get managers outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/managers`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node');
    });

    it("should return 404 for non-existent node", async () => {
        const nonExistentNodeId = '65b000000000000000000999';

        const response = await request(app)
            .get(`/api/nodes/${nonExistentNodeId}/managers`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Node not found');
    });

    it("should return 403 if employee tries to get managers", async () => {
        const response = await request(app)
            .get(`/api/nodes/${employee.node}/managers`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to perform this action');
    });
});

describe("GET /api/nodes/:nodeId/managers/tree", () => {
    it("should let manager get all managers in their node hierarchy", async () => {
        const response = await request(app)
            .get(`/api/nodes/${manager.node}/managers/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);

        response.body.data.forEach(user => {
            expect(user.role).toBe('MANAGER');
        });
    });

    it("should let manager get all managers in descendant nodes", async () => {
        const descendantUser = await getUserInDescendantNode(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${descendantUser.node}/managers/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);

        response.body.data.forEach(user => {
            expect(user.role).toBe('MANAGER');
        });
    });

    it("should return 403 if manager tries to get managers outside their node hierarchy", async () => {
        const userOutside = await getUserOutsideHierarchy(manager.node);

        const response = await request(app)
            .get(`/api/nodes/${userOutside.node}/managers/tree`)
            .set('Authorization', `Bearer ${manager.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to view users in this node hierarchy');
    });

    it("should return 403 if employee tries to get managers", async () => {
        const response = await request(app)
            .get(`/api/nodes/${employee.node}/managers/tree`)
            .set('Authorization', `Bearer ${employee.token}`)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to perform this action');
    });

    it("should return 404 for non-existent node", async () => {
        const nonExistentNodeId = '65b000000000000000000999';
        const response = await request(app)
            .get(`/api/nodes/${nonExistentNodeId}/managers/tree`)
            .set('Authorization', `Bearer ${manager.token}`)    
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Node not found');
    });
});