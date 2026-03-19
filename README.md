# SnapCentral Photography 📸

A full-stack **Photography Studio Management System** built with **Node.js**, **Express**, **MySQL**, and a custom **Admin CMS**. Includes a beautiful, fully responsive public-facing website with booking, gallery, and session tracking features.

---

## 🌟 Features

### Public Website
- 🎬 **Cinematic Hero Section** — animated shimmering title, subtitle, and call-to-action buttons
- 🖼️ **Dynamic Portfolio Gallery** — filterable by category, loaded from CMS
- 📅 **Booking System** — full reservation form with auto date calculation
- 🔍 **Session Tracker** — check booking status via reference number
- 📱 **Fully Responsive** — mobile-first design, works on all screen sizes
- ✨ **AOS Animations** — smooth scroll-triggered effects throughout

### Admin CMS Dashboard
- 🔐 **Secure Admin Login** — bcrypt-hashed passwords, session-based auth
- 🏠 **Hero Section Editor** — upload background image, edit title & subtitle
- 🛠️ **Services Manager** — add, edit, delete photography services
- 🖼️ **Portfolio Manager** — upload and manage gallery images with categories
- 📋 **Bookings Manager** — view, update status, delete bookings
- 👥 **Testimonials Manager** — manage customer reviews
- 🌐 **Social Links Manager** — update all social media links from dashboard
- ⚙️ **Site Settings** — update contact info, studio details, etc.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express.js |
| **Database** | MySQL (mysql2) |
| **Auth** | bcryptjs, express-session |
| **File Uploads** | Multer |
| **Frontend** | HTML5, CSS3, Vanilla JS |
| **UI Framework** | Bootstrap 5.3 |
| **Icons** | Bootstrap Icons |
| **Animations** | AOS (Animate On Scroll) |
| **Fonts** | Google Fonts (Outfit, Playfair Display) |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MySQL](https://www.mysql.com/) 8.0+

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/SnapCentral_Photography.git
cd SnapCentral_Photography
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=snapcentral
SESSION_SECRET=your_super_secret_key
PORT=3000
```

### 4. Set Up the Database
In your MySQL client, run the schema:
```bash
mysql -u root -p < database/schema.sql
```

### 5. Start the Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### 6. Access the Site
| URL | Description |
|-----|------------|
| `http://localhost:3000` | Public Website |
| `http://localhost:3000/gallery` | Photo Gallery |
| `http://localhost:3000/booking` | Book a Session |
| `http://localhost:3000/status` | Check Booking Status |
| `http://localhost:3000/admin/login` | Admin Panel Login |

---

## 📁 Project Structure

```
SnapCentral_Photography/
├── config/
│   └── db.js                  # Database connection
├── controllers/
│   ├── adminController.js     # Admin CMS logic
│   └── publicController.js    # Public API logic
├── middlewares/
│   ├── authMiddleware.js      # Session auth guard
│   └── uploadMiddleware.js    # Multer file upload config
├── routes/
│   ├── adminRoutes.js         # /api/admin/* routes
│   └── publicRoutes.js        # /api/* routes
├── public/
│   ├── css/
│   │   └── style.css          # Global styles + responsive
│   ├── js/
│   │   ├── main.js            # Public site JavaScript
│   │   └── admin.js           # Admin panel JavaScript
│   ├── uploads/               # User-uploaded images (gitignored)
│   ├── index.html             # Homepage
│   ├── gallery.html           # Gallery page
│   ├── booking.html           # Booking form
│   ├── status.html            # Booking status tracker
│   ├── admin.html             # Admin dashboard
│   ├── admin-login.html       # Admin login
│   ├── privacy.html           # Privacy policy
│   └── terms.html             # Terms of service
├── database/
│   └── schema.sql             # MySQL database schema
├── templates/                 # Email templates (if any)
├── utils/                     # Helper utilities
├── server.js                  # Express app entry point
├── package.json
├── .gitignore
└── README.md
```

---

## 🔐 Default Admin Access

After setting up the database, create an admin account by running the setup script or manually inserting a hashed password into the `admin_users` table.

> ⚠️ **Never commit your `.env` file or admin credentials to GitHub!**

---

## 📸 Screenshots

> _Add screenshots of your homepage, admin dashboard, and mobile view here._

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute.

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you'd like to change.

---

<p align="center">Made with ❤️ by the SnapCentral Team</p>
