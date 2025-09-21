# Full Stack Authentication Application

A production-ready authentication system built with React + TypeScript frontend and NestJS + MongoDB backend.

## 🚀 Features

### Frontend (React + TypeScript)

- User signup with email, name, and password validation
- User signin with authentication
- Protected application page with welcome message
- Logout functionality
- Responsive design
- Form validation and error handling

### Backend (NestJS + MongoDB)

- User registration and authentication
- Password hashing with bcrypt
- JWT token-based authentication
- Protected endpoints
- Input validation and sanitization
- Security best practices (CORS, rate limiting, helmet)
- Comprehensive logging
- API documentation with Swagger
- Error handling

### Validation Rules

- **Email**: Valid email format
- **Name**: Minimum 3 characters
- **Password**:
  - Minimum 8 characters
  - At least one letter
  - At least one number
  - At least one special character

## 🛠️ Tech Stack

### Frontend

- React 18
- TypeScript
- React Router
- Axios
- Tailwind CSS
- React Hook Form
- Zod validation

### Backend

- NestJS
- MongoDB with Mongoose
- JWT authentication
- bcrypt for password hashing
- Winston for logging
- Swagger for API documentation
- Class-validator for validation
- Helmet for security headers
- Rate limiting

## 📦 Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your environment variables
npm run start:dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Environment Variables

Create a `.env` file in the backend directory:

```env
DATABASE_URL=mongodb://localhost:27017/auth-app
JWT_SECRET=your-super-secure-jwt-secret
JWT_EXPIRES_IN=7d
PORT=3001
```

## 📚 API Documentation

Once the backend is running, visit `http://localhost:3001/api/docs` for interactive API documentation.

### Main Endpoints

- `POST /auth/signup` - User registration
- `POST /auth/signin` - User authentication
- `GET /auth/profile` - Get user profile (protected)
- `POST /auth/logout` - User logout

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm run test
npm run test:e2e
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 🚀 Deployment

This application includes GitHub Actions CI/CD pipeline for automated testing and deployment.

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- CORS configuration
- Rate limiting
- Input validation and sanitization
- Security headers with Helmet
- Environment variable protection

## 📝 License

MIT License

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request