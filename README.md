# EventHive API

> A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

[![Node.js LTS](https://img.shields.io/badge/node.js-22.x%20%7C%2024.x%20LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/en) [![TypeScript](https://img.shields.io/badge/typescript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org) [![Express](https://img.shields.io/badge/express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com) [![Zod](https://img.shields.io/badge/zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev)

---

## 🔗 Quick Links

- **Live Deployment URL:** [api_domain_url](https://your-api-domain.com)
- **Interview Video:** [Watch Video 1](https://google.com), [Watch Video 2](https://google.com)

---

## 📖 Project Overview

Explain the system's purpose, key business logic, and architecture in 3–5 concise bullet points:

- **Core Functionality:** Describe main features (e.g., JWT authentication with role-based access control, resource CRUD operations, pagination, filtering).
- **Architecture:** Built using a **Feature-Based Modular Layered Architecture** (`Routes` → `Zod Validation` → `Controllers` → `Services` → `Database`) for clean separation of concerns and maintainability.
- **Type Safety & Validation:** End-to-end strict TypeScript combined with runtime schema and environment validation via **Zod**.
- **Error Handling:** Centralized global error handler returning standardized HTTP status codes and consistent JSON error payloads.

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript (Strict Mode)
- **Framework:** Express.js
- **Validation:** Zod
- **Database:** _PostgreSQL with NeonDB_
- **Authentication:** _JSON Web Tokens (JWT) & bcrypt_

---

## 📁 Project Structure

```text
EventHive
|    src/
|    ├── config/          # Zod-validated environment variables & database connection
|    ├── common/          # Shared middlewares (auth, error handler, validate) & utilities
|    │   └── middlewares/
|    │   └── utils/
|    │   └── types/
|    ├── modules/         # Feature-based domain modules (auth, users, events, bookings etc.)
|    │   └── auth/
|    │       ├── auth.routes.ts
|    │       ├── auth.controller.ts
|    │       ├── auth.service.ts
|    │       └── auth.repository.ts
|    │   └── users/
|    │       ├── user.routes.ts
|    │       ├── user.controller.ts
|    │       ├── user.service.ts
|    │       └── user.repository.ts
|    │   └── events/
|    │       ├── event.routes.ts
|    │       ├── event.controller.ts
|    │       ├── event.service.ts
|    │       └── event.repository.ts
|    │   └── bookings/
|    │       ├── booking.routes.ts
|    │       ├── booking.controller.ts
|    │       ├── booking.service.ts
|    │       └── booking.repository.ts
|    ├── app.ts           # Express app configuration & route mounting
|    └── server.ts        # Server entry point
├── .env
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

---

## 🚀 Local Setup & Installation

### Prerequisites

- **Node.js** (`v22+` or `v24+` LTS recommended)
- **npm** (`v10+`)
- **Database** _PostgreSQL/NeonDB instance_

### Step-by-Step Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com
   cd your-repo-name
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy the example environment file and populate your local credentials:

   ```bash
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:5000/api/v1`.

---

## 🔐 Environment Variables (`.env.example`)

Create a `.env` file in the root directory based on `.env.example`. All variables are validated at startup via `src/config/env.ts`:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/mydb?schema=public

# Authentication & Security
JWT_SECRET=your_super_secret_jwt_key_min_16_chars
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

| Variable         | Required |    Default    | Description                                                   |
| :--------------- | :------: | :-----------: | :------------------------------------------------------------ |
| `NODE_ENV`       |    No    | `development` | Application environment (`development`, `production`, `test`) |
| `PORT`           |    No    |    `5000`     | Port number the HTTP server listens on                        |
| `DATABASE_URL`   | **Yes**  |       —       | Database connection string                                    |
| `JWT_SECRET`     | **Yes**  |       —       | Secret key used to sign JWT tokens (min 16 characters)        |
| `JWT_EXPIRES_IN` |    No    |     `7d`      | Expiration window for access tokens                           |

---

## 📡 API Endpoint Documentation

**Base URL:** `https://your-api-domain.com` (or `http://localhost:5000/api/v1`)

### Authentication Header

For protected endpoints, include the Bearer token in the `Authorization` header:

```http
Authorization: Bearer <your_access_token>
```

### Standard Response Format

All API responses follow a predictable JSON envelope:

**Success Response:**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "body.email",
      "message": "Invalid email address"
    }
  ]
}
```

---

### Endpoints Summary

| Method   | Endpoint         |  Access   | Description                          |
| :------- | :--------------- | :-------: | :----------------------------------- |
| `GET`    | `/health`        |  Public   | Health check endpoint                |
| `POST`   | `/auth/register` |  Public   | Register a new user account          |
| `POST`   | `/auth/login`    |  Public   | Authenticate user & return JWT       |
| `GET`    | `/users/me`      | Protected | Get currently logged-in user profile |
| `PATCH`  | `/users/:id`     | Protected | Update user details                  |
| `DELETE` | `/users/:id`     |   Admin   | Delete a user account                |

---

### Detailed Endpoints

#### 1. Register User

- **Endpoint:** `POST /auth/register`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "Arafath Apon",
    "email": "arafath@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": "usr_123456",
      "name": "Arafath Apon",
      "email": "arafath@example.com",
      "role": "USER",
      "createdAt": "2026-11-29T00:00:00.000Z"
    }
  }
  ```
- **Error Responses:** `400 Bad Request` (Zod validation error), `409 Conflict` (Email already exists).

---

#### 2. Login User

- **Endpoint:** `POST /auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "arafath@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "usr_123456",
        "name": "Arafath Apon",
        "email": "arafath@example.com"
      }
    }
  }
  ```
- **Error Responses:** `400 Bad Request`, `401 Unauthorized` (Invalid credentials).

---

#### 3. Get Current User Profile

- **Endpoint:** `GET /users/me`
- **Access:** Protected (Requires Bearer Token)
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Profile fetched successfully",
    "data": {
      "id": "usr_123456",
      "name": "Arafath Apon",
      "email": "arafath@example.com",
      "role": "USER"
    }
  }
  ```
- **Error Responses:** `401 Unauthorized` (Missing or invalid token).

---

## 🧪 Available Scripts

| Command         | Description                                                 |
| :-------------- | :---------------------------------------------------------- |
| `npm run dev`   | Starts the development server with hot-reload (`tsx watch`) |
| `npm run build` | Compiles TypeScript (`src/`) into JavaScript (`dist/`)      |
| `npm start`     | Runs the compiled production server (`node dist/server.js`) |
| `npm test`      | Runs the test suite                                         |

---

## 👤 Author

**Md Arafath Rahman Khan**

- GitHub: [@Arafath-Rahman](https://github.com/Arafath-Rahman)
- LinkedIn: [@mdarafathrahmankhan](https://www.linkedin.com/in/mdarafathrahmankhan/)
