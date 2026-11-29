# Student Management System — Web Development 3 Capstone

A full-stack Student Management System built with React, Node.js, Express, and MongoDB. It demonstrates REST APIs, MVC-style organization, authentication, role-based authorization (RBAC), CRUD operations, validation, error handling, and API testing.

## A. Problem Statement

Educational institutions manage student information, courses, and attendance across multiple records. Manual or disconnected records can make it difficult to maintain accurate student data, give teachers timely access to class information, and allow students to review their own academic details.

The Student Management System provides one web application for these tasks.

**Target users**
- **Admin:** manages users, students, and courses.
- **Teacher:** views student/course information and records attendance.
- **Student:** views their own profile, enrolled courses, and attendance.

**Real-world use case:** An administrator creates teacher/student accounts and courses. A teacher records attendance for a course on a particular date. A student signs in to view their profile, courses, and attendance history.

## B. Solution & Technology Stack

### Implemented features
- Student self-registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control for Admin, Teacher, and Student.
- Admin dashboard with user and course counts.
- Admin user management: list users and create teacher/student accounts.
- Course CRUD: create, list, update, and delete courses (Admin).
- Student directory (Admin and Teacher).
- Attendance recording and updating (Admin and Teacher).
- Students can view only their own attendance and profile.
- Course list and student course/attendance views.
- Input validation, centralized error handling, and protected routes.

### Technology stack

| Technology | Use |
|---|---|
| React + Vite | Frontend interface |
| React Router | Client-side navigation |
| Axios | HTTP requests to backend |
| Node.js | JavaScript server runtime |
| Express.js | REST API framework |
| MongoDB Atlas / MongoDB | Database |
| Mongoose | MongoDB schemas and queries |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| express-validator | Request validation |
| dotenv | Environment configuration |
| cors | Cross-origin requests |
| Postman | API testing |
| Git + GitHub | Version control |

### Architecture

The React frontend calls the Express REST API. Authentication returns a JWT. Protected API requests send the token as a Bearer token. Authentication middleware verifies the token; role middleware checks whether the user is allowed to perform the action. Controllers use Mongoose models to read/write MongoDB.

## C. How to Run the Application

### Prerequisites
- Node.js 20 or newer (LTS recommended)
- npm
- MongoDB Atlas account or local MongoDB server
- Git (optional, for cloning)
- VS Code
- Postman (for API testing)

### 1. Clone or extract the project

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd student-management-system-capstone
```

If using the downloaded ZIP, extract it and open the `student-management-system-capstone` folder in VS Code.

### 2. Configure the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update the values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/student_management
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Do not commit `.env` to GitHub. Add your real MongoDB connection string and a long random JWT secret.

### 3. Seed the first administrator

From the `backend` folder:

```bash
npm run seed:admin
```

This creates the default administrator if it does not already exist.

**Default local admin credentials**
- Email: `admin@example.com`
- Password: `Admin@12345`

Change this password after your first login. The seed script does not overwrite an existing admin.

### 4. Start the backend

```bash
npm run dev
```

Backend URL: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

### 5. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` using `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then run:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

### 6. First-time usage
1. Log in using the administrator credentials above.
2. Create teacher accounts from **Users**.
3. Create student accounts from **Users**, or use the public student registration page.
4. Create courses and assign a teacher.
5. Log in as a teacher and record attendance.
6. Log in as a student to view their profile, courses, and attendance.

### 7. Database setup
1. Create a MongoDB Atlas cluster or start a local MongoDB server.
2. For Atlas, create a database user and allow your development IP in Network Access.
3. Copy the connection string and replace the username/password placeholders.
4. Put it in `backend/.env` as `MONGO_URI`.
5. Start the backend. Mongoose creates the collections when records are first inserted.

### Application URLs
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`

## D. Actors / User Roles

### 1. Admin
**Responsibilities:** oversees the application, creates teacher/student accounts, manages courses, and can view student records and attendance.

**Permissions:** admin-only user listing/creation, course create/update/delete, student directory, attendance management, and dashboard statistics.

### 2. Teacher
**Responsibilities:** reviews the student directory and course list, and records attendance for students.

**Permissions:** view students and courses; create/update attendance. Teachers cannot create admin accounts or manage users/courses.

### 3. Student
**Responsibilities:** maintains their account by registering/logging in and reviews their own academic information.

**Permissions:** view own profile, available courses, and own attendance. A student cannot view another student's private attendance or modify records.

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`  
For protected endpoints, send header: `Authorization: Bearer <JWT_TOKEN>`  
Request and response examples below show the intended API contract. IDs must be replaced with actual MongoDB ObjectIds returned by your application.

### Public / Authentication APIs

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/health` | API health check | Public |
| POST | `/auth/register` | Register a student | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Current user's profile | Any logged-in role |

**Register request — `POST /auth/register`**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "Student@123"
}
```
Expected response (201):
```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "user": {
      "_id": "REPLACE_WITH_USER_ID",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "role": "student"
    },
    "token": "JWT_TOKEN"
  }
}
```

**Login request — `POST /auth/login`**
```json
{
  "email": "aarav@example.com",
  "password": "Student@123"
}
```
Expected response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "REPLACE_WITH_USER_ID",
      "name": "Aarav Sharma",
      "email": "aarav@example.com",
      "role": "student"
    },
    "token": "JWT_TOKEN"
  }
}
```

### Admin APIs

| Method | Endpoint | Purpose | Authorization |
|---|---|---|---|
| GET | `/admin/dashboard` | Dashboard counts | Admin |
| GET | `/admin/users` | List users | Admin |
| POST | `/admin/users` | Create teacher/student | Admin |
| GET | `/students` | Student directory | Admin |
| POST | `/courses` | Create course | Admin |
| GET | `/courses` | List courses | Admin, Teacher, Student |
| PUT | `/courses/:id` | Update course | Admin |
| DELETE | `/courses/:id` | Delete course | Admin |
| GET | `/attendance` | List attendance records | Admin, Teacher |
| POST | `/attendance` | Record attendance | Admin, Teacher |
| PUT | `/attendance/:id` | Update attendance | Admin, Teacher |

**Create user request — `POST /admin/users`**
```json
{
  "name": "Riya Verma",
  "email": "riya.teacher@example.com",
  "password": "Teacher@123",
  "role": "teacher"
}
```
Expected response (201): `success`, a message, and the created user object (password is never returned).

**Create course request — `POST /courses`**
```json
{
  "title": "Database Management Systems",
  "code": "CSE201",
  "description": "Introduction to relational databases",
  "teacher": "REPLACE_WITH_TEACHER_OBJECT_ID"
}
```
Expected response (201): `success`, a message, and the created course object.

**Record attendance request — `POST /attendance`**
```json
{
  "student": "REPLACE_WITH_STUDENT_OBJECT_ID",
  "course": "REPLACE_WITH_COURSE_OBJECT_ID",
  "date": "2026-11-24",
  "status": "present",
  "remarks": "Present in class"
}
```
Expected response (201): `success`, a message, and the saved attendance record.

### Teacher APIs

| Method | Endpoint | Purpose | Authorization |
|---|---|---|---|
| GET | `/students` | View student directory | Teacher |
| GET | `/courses` | View courses | Teacher |
| GET | `/attendance` | View attendance records | Teacher |
| POST | `/attendance` | Record attendance | Teacher |
| PUT | `/attendance/:id` | Update attendance | Teacher |

Teachers can view student/course information and maintain attendance. They cannot create users or modify courses.

### Student APIs

| Method | Endpoint | Purpose | Authorization |
|---|---|---|---|
| GET | `/auth/me` | View own profile | Student |
| GET | `/courses` | View courses | Student |
| GET | `/attendance/my` | View own attendance | Student |

Students cannot supply another student's ID to retrieve their attendance. The backend identifies the student from the verified JWT.

### Common error responses

| Status | Meaning |
|---|---|
| 400 | Invalid input or malformed ID |
| 401 | Missing/invalid/expired token or invalid login |
| 403 | Authenticated role is not permitted |
| 404 | Requested record not found |
| 409 | Duplicate email or duplicate attendance |
| 500 | Unexpected server error |

Example unauthorized response:
```json
{
  "success": false,
  "message": "Authentication required"
}
```

## Project Folder Structure

```text
student-management-system-capstone/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Testing with Postman

1. Start MongoDB and backend.
2. Send `POST /api/auth/login` with the seeded admin credentials.
3. Copy `data.token`.
4. In Postman, select **Authorization → Bearer Token** and paste the token.
5. Test admin dashboard, create user, create course, and attendance endpoints.
6. Register a student using `/api/auth/register`, log in as that student, and test `/api/attendance/my`.
7. Try an admin endpoint with a student token; it should return `403 Forbidden`.

## Security Notes
- Passwords are stored as bcrypt hashes.
- JWT secret and database credentials belong in `.env`.
- `.env` and `node_modules` must not be committed.
- Public registration creates only the `student` role; users cannot self-register as admin.
- The backend enforces role checks. Frontend route hiding is not a substitute for API authorization.

## Future Scope
- Timetable and examination management.
- Marks and grades.
- Fee payment tracking.
- Email notifications.
- CSV/PDF reports.
- Deployment and automated tests.

## Contributors
Add all team members' names, roles, and contributions here before submission.

## License
For academic and educational use.
#   w e b - d e v - 3 - c a p s t o n e  
 