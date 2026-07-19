# Ecommerce API Backend

A high-performance, secure, and production-ready RESTful API built with Node.js, Express, and TypeScript. Featuring multi-source validation, advanced role-gating, robust error handling, and cryptographically secure session rotation.

---

## 🚀 Key Features

*   **Robust Security Headers & CORS:** Configured with `helmet` and custom `cors` settings for tight cross-origin constraints.
*   **Decoupled Architecture:** Clean separation of concerns between Controllers (HTTP layer) and Services (business logic).
*   **Advanced Request Validation:** Integrated Zod middleware checking `body`, `query`, and `params` simultaneously with support for automatic type coercion.
*   **Sliding Sessions & Cryptographic Rotation:** Session token generation and database-backed sliding expiration containing automatic reuse/replay breach detection.
*   **Granular Role Gating:** Custom modular authentication and authorization middleware protecting endpoints by role (`BUYER`, `SELLER`, `SERVICE`, `ADMIN`).
*   **High-Performance Logging:** Streamlined pipeline funneling HTTP traffic audit trails (`morgan`) into low-overhead structured JSON logs (`pino`).

---

## 🛠️ Tech Stack

*   **Runtime:** Node.js (v24+)
*   **Language:** TypeScript
*   **Framework:** Express.js
*   **Database ORM:** Prisma Client
*   **Validation:** Zod
*   **Security & Utils:** Helmet, Cookie-Parser, Crypto (Native)
*   **Logging:** Pino, Pino-Pretty, Morgan

---

## 📋 Prerequisites

Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v24.x or higher)
*   [npm](https://www.npmjs.com/) or yarn
*   A running relational database instance supported by Prisma (PostgreSQL, MySQL, SQLite, etc.)

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory and populate it with your specific details:

```env
NODE_ENV=development
PORT=8080
CORS_ORIGIN=http://localhost:8080

# Database configuration URL used by Prisma
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db?schema=public"

# Session configurations (Generated using crypto)
SESSION_DURATION_MS=2592000000 # 30 days in milliseconds
SESSION_COOKIE_NAME="session cookies name"

# JWT
ACCESS_TOKEN_SECRET="generated secret"
```

## 🏃 Getting Started

### 1. Install Dependencies
```bash
npm install
```
### 2. Configure Your Database
Generate the Prisma client based on your schema and run your initial database migrations:
```bash
npx prisma generate
npx prisma migrate dev --name init
```
### 3. Run the Server
```bash
npm run dev
```


## 🛣️ API Endpoints Architecture

### Base URL: `/api/v1`

| Endpoint | Method | Middleware Stack | Access Control | Description |
| :--- | :--- | :--- | :--- | :--- |
| `/health` | `GET` | None | Public | Server health monitoring status |
| `/auth/signup` | `POST` | `validate(signupSchema)` | Public | Registers a new account |
| `/auth/refresh` | `POST` | None | Public (Valid Cookie) | Seamless sliding session token rotation |