# Delight Captures — Photography Booking Website

A clean, mobile-friendly single-page website for **Delight Captures** featuring a full-screen animated hero, a photo & video portfolio gallery with a lightbox popup, and a direct appointment booking form backed by Node.js, Express, and MySQL.

---

## Project Structure

```text
DelightCaptures/
├── database/
│   └── schema.sql            # Creates the delight_captures database and bookings table
├── server/
│   ├── .env.example          # Environment template for MySQL & Express
│   └── src/
│       ├── index.js          # Express API entry point
│       ├── config/db.js      # MySQL connection pool
│       └── routes/bookings.js
└── client/
    ├── public/media/         # Replaceable placeholder photos & videos
    └── src/
        ├── config/siteConfig.js  # Single config file for brand name, tagline, contact, socials & media
        └── components/           # Hero, Gallery, MediaModal, BookingForm, Footer
```

---

## Customizing Your Brand & Media

1. **Change the Brand Name / Tagline / Contact Info / Social Links:**
   Open `client/src/config/siteConfig.js` and edit `brandName` (or `tagline`, `contact`, `socials`). Changing `brandName` automatically updates the hero headline, footer brand, and browser tab title.
2. **Replace Placeholder Photos & Videos:**
   All photos and videos live in one folder: `client/public/media/`.
   - Replace `hero-bg.jpg`, `shoot-1.jpg`–`shoot-4.jpg`, or `reel-1.mp4`–`reel-2.mp4` with your own files (or add new entries in `siteConfig.js` under `gallery.items`).

---

## Step-by-Step Setup Instructions

### 1. Prerequisites
Make sure you have installed:
- **Node.js** (v18 or newer) — https://nodejs.org/
- **MySQL** (v8.0 or newer, or MariaDB) — https://dev.mysql.com/downloads/

### 2. Create the Database and Table
Run the SQL script in `database/schema.sql` using MySQL Workbench, phpMyAdmin, or the MySQL CLI:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `delight_captures` database and the `bookings` table.

### 3. Configure & Start the Backend (Express API)
1. Open a terminal and move into the `server` folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from `.env.example`:
   - On Windows PowerShell:
     ```powershell
     Copy-Item .env.example .env
     ```
   - On macOS/Linux:
     ```bash
     cp .env.example .env
     ```
4. Open `server/.env` and update `DB_USER` and `DB_PASSWORD` to match your local MySQL credentials.
5. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 4. Start the Frontend (React + Vite)
1. Open a **second terminal** and move into the `client` folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the URL shown in the terminal (by default `http://localhost:5173`) in your browser.
5. **View Client Bookings (Admin Page):** Open `http://localhost:5173/admin` directly (it is not linked on the public site) and enter the `ADMIN_PASSCODE` configured in `server/.env` to view and manage customer bookings.

---

## Production Build
To create an optimized production build of the frontend:
```bash
cd client
npm run build
```
