# API Documentation

## Base URL
```md
http://localhost:3333/
```

## Authentication
This API uses JWT authentication. To access protected endpoints, include the token in the `Authorization` header:

```md
Authorization: Bearer <token>
```

---

## Endpoints

### 1. Authentication

#### Register a new user
```md
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
_No content (empty response body)_

#### Login
```md
POST /auth/login
```

**Request Body (with email):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Request Body (with username):**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Response**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsIn..."
}
```

#### Get authenticated user info
```md
GET /auth/me
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Request Body:**
_No content (empty request body)_

**Response:**
```json
{
  "name": "John Doe",
  "username": "john_doe",
  "email": "john@example.com",
  "created_at": "2025-01-01T12:00:00Z",
}
```

---

### 2. Password Reset

#### Create password reset code
```md
PUT /auth/create-reset-code
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "reset_code": "XXXXXX"
}
```

#### Reset password with verification code
```md
PUT /auth/reset-password
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "code": "XXXXXX",
  "new_password": "new_password123"
}
```

**Response:**
_No content (empty response body)_

### Reset password when user is already logged in
```md
PUT /auth/reset-password-logged-in
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "old_password": "old_password123",
  "new_password": "new_password123"
}
```

**Response:**
_No content (empty response body)_

---

### 3. Users

#### Update a user
```md
PUT /users/{id}
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Johnathan Doe"
}
```

**Response:**
_No content (empty response body)_

#### Delete a user
```md
DELETE /users/{id}
```

**Headers:**
```md
Authorization: Bearer <token>
```

**Response:**
_No content (empty response body)_

---

## Notes
- All responses follow the JSON format.
- Timestamps are in UTC format.
- To access protected endpoints, the JWT token must be sent in the `Authorization` header.

---

## Contact
If you have any questions or need support, contact us at: `support@example.com`.
