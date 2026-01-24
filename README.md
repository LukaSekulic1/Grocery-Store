# Grocery Store

## ⚙️ Setup Instructions

### 1. Clone the Project

```bash
git clone https://github.com/LukaSekulic1/Grocery-Store.git
cd Grocery-Store
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory with the following:

```env
PORT=3000
DATABASE_URL=mongodb://localhost:27017/grocery-store
JWT_TOKEN=your_secret_jwt_token
```

### 4. MongoDB Setup

- Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
- Ensure MongoDB service is running

### 5. Seed the Database

Initialize the database with organizational structure and sample data:

```bash
npm run seed
```

This creates:

- Complete node hierarchy (offices and stores)
- Sample users across different nodes

> **Test credentials**<br />
> All seeded users share the same password: `Pass1234`<br />
> You can log in using any email from `scripts/users.json`

### 6. Start the Server

**Development mode:**

```bash
npm start
```

The server will be running at: **`http://localhost:3000`**

### 7. Run Tests

Execute the complete test suite:

```bash
npm test
```

---

## 🔑 API Endpoints

### Node Operations

- `GET /api/nodes/:nodeId/employees` - Get employees in specific node
- `GET /api/nodes/:nodeId/employees/tree` - Get employees in node + descendants
- `GET /api/nodes/:nodeId/managers` - Get managers in specific node _(Manager only)_
- `GET /api/nodes/:nodeId/managers/tree` - Get managers in node + descendants _(Manager only)_

### User Management (CRUD)

- `GET /api/users/me` - Get user profile data
- `GET /api/users/:id` - Get specific user
- `POST /api/users/login` - Login and receive JWT token
- `POST /api/users` - Create new user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🔐 Authorization Matrix

| Action                                         | Manager | Employee |
| ---------------------------------------------- | :-----: | :------: |
| View employees in own node                     |   ✅    |    ✅    |
| View employees in descendant nodes             |   ✅    |    ✅    |
| View employees outside hierarchy               |   ❌    |    ❌    |
| View managers in own node                      |   ✅    |    ❌    |
| View managers in descendant nodes              |   ✅    |    ❌    |
| View managers outside hierarchy                |   ❌    |    ❌    |
| Get employee by ID (in hierarchy)              |   ✅    |    ✅    |
| Get manager by ID (in hierarchy)               |   ✅    |    ❌    |
| Get user by ID (outside hierarchy)             |   ❌    |    ❌    |
| Create/Update/Delete users (in hierarchy)      |   ✅    |    ❌    |
| Create/Update/Delete users (outside hierarchy) |   ❌    |    ❌    |

---

## 📁 Project Structure

```
Grocery-Store/
├── controllers/      # Business logic
├── models/           # Mongoose schemas
├── routes/           # API endpoints
├── schemas/          # Validation rules
├── scripts/          # Database seeding
├── tests/            # Jest test suites
├── utils/            # Middleware & helpers
├── app.js            # Express configuration
└── server.js         # Entry point
```
