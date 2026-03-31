# KTU-SELL: Campus Digital Marketplace

A Minimum Viable Product (MVP) for a multi-purpose school e-commerce application designed for students, staff, and vendors within a school environment.

## 🌟 Features
- **Role-Based Authentication**: Buyer, Seller, and Admin roles.
- **Product Management**: Sellers can add and manage their products.
- **Marketplace Explorer**: Buyers can easily discover available products seamlessly.
- **Shopping Cart & Checkout**: Add items, adjust quantities, and checkout.
- **Order Management**: Sellers can update order statuses while Buyers track them.
- **Admin Dashboard**: Specialized interface for school management admin to approve/block vendors.
- **Dynamic Vanilla CSS UI**: Beautiful custom UI design without the use of frameworks, highly responsive and premium feeling.

## 🛠️ Technology Stack
- **Frontend**: React.js, React Router DOM, Axios, Lucide React (Icons)
- **Backend**: Node.js, Express.js, JWT Auth
- **Database / Auth**: Supabase (PostgreSQL)
- **Payments**: Paystack API Integrated using `react-paystack`

## 🚀 Setup & Installation Guide

This project requires **Node.js** to be installed on your machine.
Instead of MongoDB, this app now securely uses **Supabase** (PostgreSQL & Auth serverless backend). 
Payments are handled via **Paystack**.

### 0. Supabase & Environment Setup
1. Create a project at [Supabase.com](https://supabase.com).
2. Go to the SQL Editor in your Supabase dashboard and run the code provided in the `supabase_schema.sql` file.
3. Obtain your Supabase **Project URL** and **Service Role Key**.
4. Create a Paystack account and obtain your Test **Public Key** and Test **Secret Key**.
5. Update your backend `.env` variables and update the public key in `frontend/src/pages/Cart.js`.

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server (runs on `http://localhost:5000`):
   ```bash
   npm run dev
   ```
   *Make sure your MongoDB server is running locally on port `27017`.*

### 2. Frontend Setup
1. Open a NEW terminal window and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development environment:
   ```bash
   npm start
   ```
   *The app will automatically open in your default browser at `http://localhost:3000`.*

## 👥 Usage Roles
- **Admins**: Create an account, then change the role field directly in MongoDB Compass to `"admin"`. Log in to approve seller accounts.
- **Sellers**: Register as a seller. Wait for admin approval before you can access your shop and add products.
- **Buyers (Students/Staff)**: View all products, add to cart, and checkout easily.
