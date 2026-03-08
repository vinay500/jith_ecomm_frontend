# NC Techvastra - Premium E-Commerce Platform

NC Techvastra is a feature-rich, high-performance e-commerce application built with the MERN stack (MongoDB, Express, React, Node.js). It specializes in premium electronics and wellness tech, offering a seamless shopping experience with advanced features.

## 🚀 Key Features

### 🛒 Customer Experience
- **Premium UI**: Modern, responsive design using Tailwind CSS, Shadcn/UI, and Framer Motion.
- **Real-time Search**: Instant autocomplete suggestions as you type.
- **Product Reviews**: Customer rating and comment system.
- **Cart Management**: Persistent shopping cart with Redux state.
- **Secure Checkout**: Multi-step flow with Razorpay payment integration and COD support.
- **User Profile**: Management of personal info, order history, and security.

### 📊 Admin & Management
- **Dashboard**: Sales analytics, revenue tracking, and business metrics.
- **Inventory Control**: Real-time stock management with automated updates on orders/cancellations.
- **Product CRUD**: Full catalog management with direct image uploads.
- **Unified User Management**: Admin control over user accounts.
- **Purchase Inward**: System to track supplier invoices and update stock levels.

### 🚚 Delivery System
- **Delivery Dashboard**: Dedicated interface for delivery agents to track and update shipment status.
- **Proof of Delivery**: Support for delivery confirmation and status tracking.

## 🛡️ Security & Performance
- **RBAC**: Role-Based Access Control (User, Admin, Delivery).
- **Security Middleware**: Helmet, Mongo Sanitize, XSS protection, and Rate Limiting.
- **Transaction Support**: Mongoose transactions for critical inventory operations.
- **SEO Ready**: Dynamic meta tags and titles for enhanced search visibility.
- **Robust Error Handling**: Global Error Boundaries and structured logging with Winston.

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Vite, Redux Toolkit (RTK Query), Tailwind CSS, Lucide React.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Multer, Winston.
- **Integrations**: Razorpay (Payments).

## 🏁 Getting Started

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   ```

2. **Install Dependencies**:
   ```bash
   # Root
   npm install
   # Client
   cd client && npm install
   # Server
   cd server && npm install
   ```

3. **Configure Environment**:
   Create a `.env` file in the `server` directory with:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`

4. **Run Application**:
   ```bash
   # From root (if using concurrently) or separately:
   # Client
   npm run dev
   # Server
   npm run dev
   ```

## 📄 License
This project is for demonstration and production readiness purposes.
# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
