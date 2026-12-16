# StockWise: AI-Powered Inventory Management System

StockWise is a full-stack inventory management application where each registered user manages a private inventory, tracks stock levels and value, and asks an AI assistant questions about their own products.

**Live Demo:** https://stockwise-frontend-tau.vercel.app/
**Backend API:** https://stockwise-backend-q2rr.onrender.com

## Screenshots

**Dashboard**

<img width="914" height="529" alt="dashboard" src="https://github.com/user-attachments/assets/4970c111-e64f-4d6c-80d3-895edb0f0e22" />


**Smart restock recommendations**

<img width="910" height="529" alt="restock recommendations" src="https://github.com/user-attachments/assets/2d794b82-d9f5-4c10-8f8e-d97cfa4a4921" />


**AI inventory assistant**

<img width="911" height="528" alt="AI-assisstant" src="https://github.com/user-attachments/assets/8c94c6b6-21ff-42d3-9142-3e815b67344b" />


## Features

- **Authentication:** User registration and login with JWT; passwords hashed with bcryptjs.
- **Multi-user data isolation:** Every product query is scoped to the logged-in user, so users can only view and modify their own inventory.
- **Protected API routes:** Product, restock and AI assistant endpoints require a valid token through authentication middleware.
- **Dashboard:** Total products, total stock quantity, inventory value and low-stock count.
- **Product management:** Create, view, update and delete products (name, category, quantity, price, target stock).
- **Search and filtering:** Search by product name and filter by category.
- **Low-stock monitoring:** Flags products with a quantity of 5 units or fewer.
- **Smart restock recommendations:** Calculates suggested reorder quantities from current stock and user-defined target stock levels.
- **AI inventory assistant:** Answers inventory questions and gives calculations and recommendations using the logged-in user's own product data (Groq API).
- **Session handling:** Login persists in the browser, with logout support.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS, Axios |
| Backend | Node.js, Express.js, JWT, bcryptjs |
| Database | MongoDB Atlas, Mongoose |
| AI | Groq API (`groq-sdk`), model `openai/gpt-oss-20b` |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

- The React frontend (Vercel) calls the Express REST API (Render) through Axios, using an environment variable for the API URL.
- The backend verifies the JWT on protected routes and filters all database queries by the authenticated user.
- The AI assistant endpoint retrieves only the logged-in user's products and uses them as context for the Groq model.
- MongoDB Atlas stores users and products.
- Secrets (database URI, JWT secret, Groq API key) live only in backend environment variables.

## API Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register a new user |
| POST | `/api/auth/login` | No | Log in and receive a JWT |
| GET | `/api/products` | Yes | Get the user's products |
| POST | `/api/products` | Yes | Add a product |
| PUT | `/api/products/:id` | Yes | Update a product |
| DELETE | `/api/products/:id` | Yes | Delete a product |
| GET | `/api/products/restock` | Yes | Get restock recommendations |
| POST | `/api/ai/ask` | Yes | Ask the AI inventory assistant |

## Running Locally

### Prerequisites
- Node.js and npm
- A MongoDB Atlas account or a local MongoDB instance
- A Groq API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/riya-bajaj1/stockwise-inventory-management.git
cd stockwise-inventory-management
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
GROQ_API_KEY=your_groq_api_key
```

Start the backend:

```bash
npm start
```

It runs on `http://localhost:5000`.

> **Note:** In MongoDB Atlas, open Network Access and add your IP address, otherwise the backend cannot connect.

### 3. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown by Vite.

## Environment Variables

| Variable | Location | Description |
|---|---|---|
| `MONGO_URI` | backend/.env | MongoDB connection string |
| `JWT_SECRET` | backend/.env | Secret used to sign JWTs |
| `GROQ_API_KEY` | backend/.env | Groq API key for the AI assistant |
| `VITE_API_URL` | frontend/.env | Backend API base URL |

**Note:** `VITE_API_URL` is a public frontend environment variable. Never store secrets such as `JWT_SECRET` or `GROQ_API_KEY` in frontend environment variables.

**Security:** Never commit `.env` files, database credentials, JWT secrets or API keys to GitHub.

## Deployment

- **Frontend:** Vercel, using `VITE_API_URL` to reach the hosted backend.
- **Backend:** Render, with environment variables configured in the Render dashboard.
- **Database:** MongoDB Atlas.

> The backend runs on Render's free tier, so the first request after a period of inactivity may take up to a minute while the service wakes up.

## Planned Improvements

These are planned and not part of the current implementation.

- Historical stock tracking and inventory analytics.
- CSV/Excel import and export.
- Low-stock notifications.
- Role-based access for employees.
