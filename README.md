# Shopify Back-in-Stock SMS Alerter

A full-stack custom Shopify Application designed to recover lost revenue by notifying customers via SMS when out-of-stock products are restocked.

Built using **Shopify's Remix Template**, **Node.js**, **Prisma (SQLite)**, and the **Twilio Messaging API**.

![Status](https://img.shields.io/badge/Status-Production%20Ready-success)
![Stack](https://img.shields.io/badge/Stack-Remix%20%7C%20Node%20%7C%20Prisma-blue)

## Project Overview

This application solves a critical e-commerce problem: **Inventory churn.**
Instead of manually emailing customers, this app listens for real-time inventory changes in the Shopify Admin and instantly triggers SMS alerts to subscribed customers.

**Key Technical Features:**
* **Event-Driven Architecture:** Uses Shopify Webhooks (`products/update`) to listen for inventory changes in real-time, eliminating the need for resource-heavy database polling.
* **Third-Party API Integration:** Fully integrated with **Twilio** to handle global SMS delivery, including E.164 phone number formatting and Alphanumeric Sender IDs (e.g., "StockAlert").
* **Custom Database Schema:** Utilizes **Prisma ORM** to manage a relational database of customer subscriptions, product variants, and notification statuses (`PENDING` vs `SENT`).
* **Embedded App UX:** Built with **Shopify Polaris** and **App Bridge** to feel native within the Shopify Admin dashboard.

## 🛠 Tech Stack

* **Frontend:** React, Remix, Tailwind CSS
* **Backend:** Node.js, Shopify Admin API (GraphQL/REST)
* **Database:** Prisma (SQLite for dev / PostgreSQL for prod)
* **Integrations:** Twilio SMS API, Shopify Webhooks
* **Tools:** Shopify CLI, Ngrok (Tunneling), Dotenv

## ⚙️ How It Works

1.  **Subscription:** A customer visits a "Sold Out" product on the storefront and enters their mobile number.
2.  **Storage:** The app saves the `VariantID` and `PhoneNumber` to the Prisma database with a status of `PENDING`.
3.  **Trigger:** When a merchant updates inventory in Shopify Admin, a `products/update` webhook fires.
4.  **Processing:** The Node.js backend receives the payload, checks the database for waiting customers, and verifies the new stock level.
5.  **Notification:** If stock > 0, the app calls the Twilio API to send the SMS and updates the database record to `SENT`.

## 📂 Project Structure

```bash
├── app
│   ├── routes
│   │   ├── webhooks.jsx      # Inventory update listener
│   │   ├── api.notify.jsx    # Subscription API endpoint
│   │   └── _index.jsx        # Admin Dashboard UI
│   ├── db.server.js          # Prisma Client instance
│   └── shopify.server.js     # Shopify Auth & Session handling
├── prisma
│   └── schema.prisma         # Database models
├── .env                      # API Keys (Twilio & Shopify)
└── package.json