# Priority Notification System

A frontend notification management system built for Afford Medicals. This project implements a priority-based inbox algorithm that ranks notifications intelligently and pairs it with a modern, responsive React frontend.

**Roll Number:** RA2311003020451

## 📁 Project Structure

This repository is divided into two main stages:

```text
RA2311003020451/
├── logging_middleware/       
└── notification_app_fe/     
```

## 🚀 Features

### 1. Priority Inbox Algorithm
Implemented a sophisticated ranking algorithm that scores notifications based on two factors:
*   **Type Weight:** `Placement` (High) > `Result` (Medium) > `Event` (Low).

### 2. Custom Logging Middleware
*   A custom `log(stack, level, package, message)` function that posts structured data back to a remote tracking server.

### 3. Modern React Frontend
*   Built with **React, Vite, and Material UI v5**.
*   **All Notifications Page:** View all messages with instant filtering by type.
*   **Priority Inbox Page:** Features a dynamic slider to instantly adjust and view the Top N ranked notifications.
*   Includes fallback dummy data to ensure the UI remains fully functional even if the remote API server times out or is unreachable.

## 🛠️ Tech Stack

*   **Frontend:** React, TypeScript

## 💻 How to Run

### Run the React Frontend
The frontend is powered by Vite for instant startup times.

```bash
cd notification_app_fe
npm install
npm run dev
```
Then open `http://localhost:3000` in your browser.

### Run the CLI Algorithm
To test the core sorting algorithm directly from the terminal:

```bash
cd logging_middleware
npm install axios  
npx ts-node priority_inbox.ts
```
*(Optional: add a number at the end, like `npx ts-node priority_inbox.ts 10`, to fetch the top 10 instead of 5).*
