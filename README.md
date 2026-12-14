# StockWise – Inventory Management System

StockWise is a full-stack inventory management application designed to help businesses manage products, monitor stock levels, and track inventory value through a centralized dashboard.

**Live Demo:** https://stockwise-frontend-tau.vercel.app/

**GitHub Repository:** https://github.com/riya-bajaj1/stockwise-inventory-management

## Features

- **Dashboard Overview:** Displays total products, total stock quantity, inventory value, and low-stock count.
- **Product Management:** Add, view, update, and delete products.
- **Search:** Find products by name.
- **Category Filtering:** Filter products by category.
- **Low-Stock Monitoring:** Identifies products with a quantity of 5 units or fewer.
- **Persistent Database:** Stores inventory data in MongoDB Atlas.
- **REST API:** Uses Express.js endpoints to perform inventory operations.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| HTTP Client | Axios |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## Architecture

The application uses a separately deployed frontend and backend:

1. React frontend is hosted on Vercel.
2. Express backend API is hosted on Render.
3. MongoDB Atlas stores the product data.
4. Axios connects the frontend to the backend API using an environment variable.

## Running Locally

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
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

Create a `.env` file inside the `backend` folder:

```env
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
node server.js
```

The backend runs on:

`http://localhost:5000`

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Environment Variables

| Variable | Location | Description |
|---|---|---|
| `MONGO_URI` | `backend/.env` | MongoDB connection string |
| `VITE_API_URL` | `frontend/.env` | Backend API base URL |

**Security:** Never commit `.env` files, database credentials, or secret keys to GitHub.

## Deployment

- **Frontend:** Deployed separately on Vercel.
- **Backend:** Deployed separately on Render.
- **Database:** MongoDB Atlas.

The deployed frontend uses `VITE_API_URL` to communicate with the hosted backend.

## Future Enhancements

- AI-powered natural-language inventory assistant.
- Smart stock replenishment recommendations.
- AI-generated inventory insights and summaries.

*These AI capabilities are planned enhancements and are not part of the current implementation.*