# EventHive API

> A scalable, modular backend platform for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

[![Node.js LTS](https://img.shields.io/badge/node.js-22.x%20%7C%2024.x%20LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/en) [![TypeScript](https://img.shields.io/badge/typescript-7.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://typescriptlang.org) [![Express](https://img.shields.io/badge/express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com) [![Zod](https://img.shields.io/badge/zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev)

---

## 🔗 Quick Links

- **Live Deployment URL:** [Deployed API URL](https://b8-a2-solution.vercel.app/)
- **Interview Video:** [1. RBAC](https://drive.google.com/file/d/1KsMi4D2mDwNwmtCQP6RQ2FqoysIcW4IT/view?usp=sharing), [2. SQL Injections](https://drive.google.com/file/d/1mx3jO9KSnkrAb15rKN-7GDfBbUZh0y-g/view?usp=sharing)

---

## 🛠️ Tech Stack & Architecture

- **Runtime & Language:** Node.js (LTS), TypeScript (`strict: true`)
- **Framework:** Express 5.x (Modular & Layered Architecture: `Route → Controller → Service`)
- **Database:** PostgreSQL using native `pg` connection pooling & parameterized queries
- **Security & Validation:** `jsonwebtoken` (JWT), `bcrypt`, `zod`, centralized `AppError` handling

---

## 🚀 Setup & Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Arafath-Rahman/B8A2-Solution
   cd B8A2-Solution
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory based on `.env.example`:

   ```env
   PORT=5000
   DATABASE_URL=postgresql://user:password@host:5432/eventhive
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   ```

4. **Run the application**

   ```bash
   # Development
   npm run dev

   # Production build
   npm run build && npm start
   ```

---

## 🔐 Authentication & Headers

Protected endpoints require a valid JWT token passed via the `Authorization` header:

- `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`

### Roles

- **`attendee`**: Browse/search events, book tickets, view and cancel own bookings.
- **`organizer`**: All attendee permissions (except booking own events), plus create, update, and delete own events.

---

## 🌐 API Endpoints Reference

### Standard Response Formats

**Success:**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error:**

```json
{
  "success": false,
  "message": "Error description",
  "errors": [{ "field": "field_name", "message": "Validation message" }]
}
```

---

### 🔹 Authentication Module

| Method | Endpoint              | Access | Description                                         |
| :----- | :-------------------- | :----- | :-------------------------------------------------- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`role` defaults to `attendee`) |
| `POST` | `/api/v1/auth/login`  | Public | Authenticate user and receive JWT token             |

#### 1. `POST /api/v1/auth/signup`

- **Body:** `{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }`
- **Responses:** `201 Created` | `400 Bad Request` | `409 Conflict` (Email exists)

#### 2. `POST /api/v1/auth/login`

- **Body:** `{ "email": "sarah@eventhive.com", "password": "securePassword123" }`
- **Responses:** `200 OK` (Returns `token` & `user`) | `400 Bad Request` | `401 Unauthorized`

---

### 🔹 Events Module

| Method   | Endpoint             | Access              | Description                                        |
| :------- | :------------------- | :------------------ | :------------------------------------------------- |
| `POST`   | `/api/v1/events`     | `organizer`         | Create a new event                                 |
| `GET`    | `/api/v1/events`     | Public              | List all events (supports `?search=keyword`)       |
| `GET`    | `/api/v1/events/:id` | Public              | Get single event details with organizer info       |
| `PATCH`  | `/api/v1/events/:id` | `organizer` (Owner) | Update event fields & recalculate available seats  |
| `DELETE` | `/api/v1/events/:id` | `organizer` (Owner) | Delete event (blocked if confirmed bookings exist) |

#### 3. `POST /api/v1/events`

- **Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.0
  }
  ```
- **Responses:** `201 Created` | `400 Bad Request` | `401 Unauthorized` | `403 Forbidden`

#### 4. `GET /api/v1/events`

- **Query Params:** `search` (optional) — Case-insensitive partial match on `title` or `description`. Defaults to newest first (`created_at DESC`).
- **Responses:** `200 OK`

#### 5. `GET /api/v1/events/:id`

- **Responses:** `200 OK` (Includes nested `organizer` object) | `400 Bad Request` | `404 Not Found`

#### 6. `PATCH /api/v1/events/:id`

- **Body (any subset):** `{ "title": "TypeScript Masterclass", "total_seats": 60 }`
- **Rules:** Adjusts `available_seats = new_total_seats - sold_tickets`. Rejects with `400` if `total_seats` is less than tickets already sold.
- **Responses:** `200 OK` | `400 Bad Request` | `401 Unauthorized` | `403 Forbidden` | `404 Not Found`

#### 7. `DELETE /api/v1/events/:id`

- **Rules:** Rejects with `400` if confirmed bookings exist. Cascades deletion to cancelled bookings.
- **Responses:** `200 OK` (`"data": null`) | `400 Bad Request` | `401 Unauthorized` | `403 Forbidden` | `404 Not Found`

---

### 🔹 Bookings Module

| Method  | Endpoint                      | Access                | Description                                  |
| :------ | :---------------------------- | :-------------------- | :------------------------------------------- |
| `POST`  | `/api/v1/bookings`            | Authenticated         | Book tickets for an upcoming event           |
| `GET`   | `/api/v1/bookings`            | Authenticated         | Get logged-in user's booking history         |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Authenticated (Owner) | Cancel a confirmed booking and restore seats |

#### 8. `POST /api/v1/bookings`

- **Body:** `{ "event_id": 1, "tickets_booked": 2 }`
- **Rules:** Decrements `available_seats` and calculates `total_price = event.price * tickets_booked`. Organizers cannot book their own events (`403`). Cannot book past events or exceed available seats (`400`).
- **Responses:** `201 Created` | `400 Bad Request` | `401 Unauthorized` | `403 Forbidden` | `404 Not Found`

#### 9. `GET /api/v1/bookings`

- **Responses:** `200 OK` (Returns user's bookings newest first with nested `event` details) | `401 Unauthorized`

#### 10. `PATCH /api/v1/bookings/:id/cancel`

- **Rules:** Marks booking `cancelled` and restores `tickets_booked` to `available_seats`. Rejects if already cancelled (`409`) or event has passed (`400`).
- **Responses:** `200 OK` | `400 Bad Request` | `401 Unauthorized` | `403 Forbidden` | `404 Not Found` | `409 Conflict`

## 👤 Author

**Md Arafath Rahman Khan**

- GitHub: [@Arafath-Rahman](https://github.com/Arafath-Rahman)
- LinkedIn: [@mdarafathrahmankhan](https://www.linkedin.com/in/mdarafathrahmankhan/)
