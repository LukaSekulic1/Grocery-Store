const { 
    setupTestDatabase, 
    teardownTestDatabase, 
    getTestUsers,
    app,
    getDescendantNodeId,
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

describe('POST /api/users', () => {
    it('should let manager create a user in their node', async () => {
        const newUser = {
            firstName: 'Test User',
            lastName: 'Example',
            password: 'TestPass123',
            email: 'testuser@example.com',
            role: 'EMPLOYEE',
            node: manager.node
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User registered successfully');

        const newUserFromDb = await User.findOne({ email: 'testuser@example.com' });
        expect(newUserFromDb).toMatchObject({
            firstName: 'Test User',
            lastName: 'Example',
            email: 'testuser@example.com',
            role: 'EMPLOYEE',
            node: manager.node
        });
    });

    it('should let manager create a user in a descendant node', async () => {
       const descendantNodeId = getDescendantNodeId(manager.node);

        const newUser = {
            firstName: 'Descendant User',
            lastName: 'Example',
            password: 'DescPass123',
            email: 'testuser1@example.com',
            role: 'MANAGER',
            node: descendantNodeId
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('User registered successfully');

        const newUserFromDb = await User.findOne({ email: 'testuser1@example.com' });
        expect(newUserFromDb.firstName).toBe('Descendant User');
        expect(newUserFromDb.lastName).toBe('Example');
        expect(newUserFromDb.email).toBe('testuser1@example.com');
        expect(newUserFromDb.role).toBe('MANAGER');
        expect(newUserFromDb.node.toString()).toBe(descendantNodeId);
    });

    it('should return 403 if employee tries to create a user', async () => {
        const newUser = {
            firstName: 'Invalid User',
            lastName: 'Example',
            password: 'InvalidPass123',
            email: 'invaliduser@example.com',
            role: 'EMPLOYEE',
            node: employee.node
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${employee.token}`)
            .send(newUser)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to perform this action');
    });

    it('should return 403 it token is invalid', async () => {
        const newUser = {
            firstName: 'Invalid Token User',
            lastName: 'Example',
            password: 'InvalidTokenPass123',
            email: 'invalidtokenuser@example.com',
            role: 'EMPLOYEE',
            node: employee.node
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer invalidtoken123`)
            .send(newUser)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid or expired token');
    });

    it('should return 401 if no token is provided', async () => {
        const newUser = {
            firstName: 'No Token User',
            lastName: 'Example',
            password: 'NoTokenPass123',
            email: 'notokenuser@example.com',
            role: 'EMPLOYEE',
            node: employee.node
        };

        const response = await request(app)
            .post('/api/users')
            .send(newUser)
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('No token provided');
    });

    it('should return 409 if email is already registered', async () => {
        const newUser = {
            firstName: 'Duplicate Email User',
            lastName: 'Example',
            password: 'DuplicatePass123',
            email: 'duplicateemailuser@example.com',
            role: 'EMPLOYEE',
            node: manager.node
        };

        await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(201);

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(409);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Email is already registered');
    });

    it('should return 404 if node does not exist', async () => {
        const newUser = {
            firstName: 'Nonexistent Node User',
            lastName: 'Example',
            password: 'NonexistentPass123',
            email: 'nonexistentnodeuser@example.com',
            role: 'EMPLOYEE',
            node: '64f050000100400600000008'
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Node not found');
    });

    it('should return 403 if manager tries to create user outside their node hierarchy', async () => {
        const otherNodeId = getOutsideNodeId(manager.node);

        const newUser = {
            firstName: 'Unauthorized Node User',
            lastName: 'Example',
            password: 'UnauthorizedPass123',
            email: 'unauthorizednodeuser@example.com',
            role: 'EMPLOYEE',
            node: otherNodeId
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(403);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('You are not authorized to create user for this node');
    });

    it("should return 400 if password doesn't meet criteria", async () => {
        const newUser = {
            firstName: 'Weak Password User',
            lastName: 'Example',
            password: 'weak',
            email: 'weakpassworduser@example.com',
            role: 'EMPLOYEE',
            node: employee.node
        };

        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${manager.token}`)
            .send(newUser)
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.errors[0].msg).toBe('Password must be 8-50 characters');
    });
});

describe("POST /api/users/login", () => {
    it("should login user with correct credentials", async () => {
        const loginData = {
            email: employee.email,
            password: employee.password
        };

        const response = await request(app)
            .post('/api/users/login')
            .send(loginData)
            .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body).toHaveProperty('token');
    });

    it("should return 401 for incorrect password", async () => {
        const loginData = {
            email: employee.email,
            password: 'WrongPass123'
        };

        const response = await request(app)
            .post('/api/users/login')
            .send(loginData)
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid email or password');
    });

    it("should return 401 for non-existent email", async () => {
        const loginData = {
            email: 'nonexistent@example.com',
            password: 'SomePass123'
        };

        const response = await request(app)
            .post('/api/users/login')
            .send(loginData)
            .expect(401);

        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid email or password');
    });

    it("should return 400 when email is invalid format", async () => {
        const loginData = {
            email: 'invalidemail',
            password: 'SomePass123'
        };

        const response = await request(app)
            .post('/api/users/login')
            .send(loginData)
            .expect(400);

            
        expect(response.body.success).toBe(false);
        expect(response.body.errors[0].msg).toBe('Invalid email format');
    });
});