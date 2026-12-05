# FixMate Server 🛠️

Backend REST API and Stripe Webhook service for **FixMate**. Built with Node.js, Express.js, MongoDB (Mongoose), and the Stripe API, it handles service creation, booking workflows, role-based access, and secure payment verification.

- **Live Client URL:** https://fixmate-woad.vercel.app/

---

## 🚀 Tech Stack

- **Runtime & Framework:** Node.js (ES Modules), Express.js
- **Database:** MongoDB & Mongoose ORM
- **Payment Gateway:** Stripe (Checkout Session & Webhook)
- **Middleware & Security:** CORS, Dotenv, Raw-body Parser

---

## 🛠️ Features & Core Responsibilities

- **Service Management:** Create new repair services, list approved services, and update admin approval status (`pending`, `approved`, `rejected`).
- **Booking Management:** Create bookings, assign technicians, and track job statuses (`pending`, `assigned`, `in_progress`, `completed`, `cancelled`).
- **Stripe Webhook Integration:** Uses `express.raw()` middleware to verify Stripe webhook signatures and automatically marks booking payments as `paid` upon `checkout.session.completed`.

---

## 📁 Project Structure

```text
fixmate-server/
├── node_modules/
├── .env
├── .gitignore
├── index.js
├── package.json
└── README.md

