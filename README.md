# Assignment Workflow Portal - Backend

This is the Node.js backend server for the Assignment Workflow Portal application.

## Features

- JWT-based authentication for teachers and students
- RESTful API endpoints for assignments and submissions
- Role-based access control (RBAC)
- Assignment workflow states: Draft → Published → Completed
- MongoDB database with Mongoose ODM
- Input validation and error handling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Navigate to the server directory:
```bash
cd Server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Server directory with the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/assignment_portal
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Note:** Replace `your_super_secret_jwt_key_change_this_in_production` with a strong, random secret key in production.

## Running the Server

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:5000` by default.

## Seeding Initial Users

To create demo users (teacher and student), run:

```bash
npm run seed
```

This will create:
- **Teacher**: teacher@example.com / password123
- **Student**: student@example.com / password123

Alternatively, you can use the registration endpoint (`POST /api/auth/register`) to create users.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user (for initial setup)
- `POST /api/auth/login` - Login and get JWT token

### Assignments (Protected - Teacher only for create/update/delete)
- `GET /api/assignments` - Get all assignments (filtered by role and status)
- `GET /api/assignments/:id` - Get a single assignment
- `POST /api/assignments` - Create a new assignment (Teacher only)
- `PUT /api/assignments/:id` - Update an assignment (Teacher only, Draft only)
- `PATCH /api/assignments/:id/status` - Update assignment status (Teacher only)
- `DELETE /api/assignments/:id` - Delete an assignment (Teacher only, Draft only)
- `GET /api/assignments/:id/submissions` - Get all submissions for an assignment (Teacher only)

### Submissions
- `POST /api/submissions` - Submit an answer (Student only)
- `GET /api/submissions/assignment/:assignmentId` - Get student's submission for an assignment
- `GET /api/submissions/my-submissions` - Get all submissions by the logged-in student
- `PATCH /api/submissions/:id/review` - Mark submission as reviewed (Teacher only)

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Database Models

### User
- name: String
- email: String (unique)
- password: String (hashed)
- role: String (enum: 'teacher', 'student')

### Assignment
- title: String
- description: String
- dueDate: Date
- status: String (enum: 'Draft', 'Published', 'Completed')
- createdBy: ObjectId (reference to User)

### Submission
- assignment: ObjectId (reference to Assignment)
- student: ObjectId (reference to User)
- answer: String
- reviewed: Boolean

## Workflow States

1. **Draft**: Assignment is being created/edited. Can be edited or deleted.
2. **Published**: Assignment is visible to students. Students can submit answers. Cannot be deleted.
3. **Completed**: Assignment is locked after review. No further changes allowed.

## Security Features

- Password hashing using bcryptjs
- JWT token-based authentication
- Role-based access control middleware
- Input validation
- Protection against duplicate submissions (one per student per assignment)
- Due date validation for submissions

## Notes

- The `/api/auth/register` endpoint is included for initial setup. In production, you may want to restrict this or implement an admin registration system.
- MongoDB connection string can be changed to use MongoDB Atlas for cloud deployment.
- CORS is enabled for development. Configure appropriately for production.

