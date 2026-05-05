# Secure Blogging Platform API

A Node.js backend API for a blogging system with JWT authentication, multi-user support, posts, comments, and role-based access.

## Features

- User registration and login with JWT authentication
- Refresh tokens for session management
- Role-based access control (user/admin)
- CRUD operations for posts
- Comments on posts
- Trending posts based on comment count
- Rate limiting
- Input validation with Joi
- Password hashing with bcrypt

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up MongoDB and update `.env` with your database URI
4. Update JWT secrets in `.env`
5. Run the server: `npm start` or `npm run dev` for development

## API Endpoints

### Auth
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login and get tokens
- POST /api/auth/refresh - Refresh access token

### Posts
- GET /api/posts - Get all posts with comments
- GET /api/posts/trending - Get trending posts
- POST /api/posts - Create a new post (auth required)
- PUT /api/posts/:id - Update a post (auth required, owner or admin)
- DELETE /api/posts/:id - Delete a post (auth required, owner or admin)

### Comments
- POST /api/comments/:postId - Add a comment to a post (auth required)
- GET /api/comments/:postId - Get comments for a post

## Usage

Use tools like Postman or curl to interact with the API. Include the access token in the Authorization header as `Bearer <token>` for protected routes.