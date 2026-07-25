# P&A Table Supper Club Platform

Welcome to **P&A Table**, a premium invitation-only supper club platform designed for culinary artists, designers, and visionaries. The platform curates intimate, themed dining events (exactly 10 guests per table) in secret locations, using a Node.js/Express backend, React/Vite/Tailwind v4/Ant Design frontend, and local JSON file storage.

---

## 📂 Project Structure

```
pnatable/
├── data/               # Persistent JSON files (Database)
├── uploads/            # Multer uploads (menu items, themes, QR codes)
│   ├── images/
│   └── qrcodes/
├── server/             # Express Node MVC Backend
│   ├── controllers/    # Route controllers & logic handlers
│   ├── middleware/     # Auth gates & file uploads
│   ├── routes/         # Consolidated API routes
│   └── utils/          # Database helpers, code generators
└── client/             # React 19 + Vite Frontend
    ├── src/
    │   ├── components/ # Shared visual components
    │   ├── context/    # Global auth & state handlers
    │   ├── pages/      # Views (Lounge, Admin, Apply, Menu)
    │   ├── services/   # Axios configurations
    │   └── index.css   # Tailwind v4 configuration
    └── vite.config.js  # Vite compilation & proxying rules
```

---

## 🔑 Default Credentials

### Admin Dashboard Access
* **Role**: Admin
* **Email**: `admin@pandatable.com`
* **Password**: `admin123`

### Member Lounge Access (Generate via Admin Approval)
1. Submit an application through the **Apply** page: `/apply`.
2. Login as the Administrator at `/login/admin` to review submissions.
3. Approve the applicant, assign them an upcoming **Supper Event**, and generate their seat number (e.g. Seat 01-10).
4. Copy the generated **Invitation Code** (e.g. `INV-XXXXXXXX`) or **Member ID** (e.g. `PAT-XXXX`).
5. Log in at `/login/member` using the email address and invitation code.

---

## ⚡ Setup & Run Instructions

Ensure Node.js (v18+) is installed on your system.

### 1. Initialize Database
Initialize the local JSON files and seed the default admin account:
```bash
cd server
npm run seed
```

### 2. Run Backend Server
Start the Express server on `http://localhost:5000`:
```bash
# Inside 'server' directory
npm start
```

### 3. Run Frontend Client
Open a second terminal window, install client dependencies, and start Vite on `http://localhost:3000`:
```bash
cd client
npm install
npm run dev
```

---

## 🛡️ API Endpoints Summary

All routes are mounted at `/api`. Protected routes require a `Bearer JWT` token.

| Method | Endpoint | Description | Auth Role |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/admin/login` | Authenticates Admin credentials | Public |
| **POST** | `/api/auth/member/login` | Authenticates Member invitation keys | Public |
| **POST** | `/api/applications` | Submit supper club application | Public |
| **GET** | `/api/applications` | Fetch all applications | Admin |
| **PUT** | `/api/applications/:id` | Approve/Reject application + assign Event | Admin |
| **DELETE** | `/api/applications/:id` | Delete an application | Admin |
| **GET** | `/api/members/me` | Fetch currently logged-in member profile | Member / Admin |
| **POST** | `/api/members/resend-invite` | Simulate resending invitation | Admin |
| **GET** | `/api/events` | List all supper events | Public |
| **POST** | `/api/events` | Create a supper event | Admin |
| **PUT** | `/api/events/:id` | Edit event details | Admin |
| **DELETE** | `/api/events/:id` | Cancel event and unassign members | Admin |
| **GET** | `/api/themes` | List dining atmosphere themes | Public |
| **POST** | `/api/themes` | Register a theme (with file upload) | Admin |
| **GET** | `/api/menu` | List menu items (filter by `?eventId=`) | Public |
| **POST** | `/api/menu` | Register a dish (with file upload) | Admin |
| **PUT** | `/api/bookings/:id` | Edit reservation seats / RSVP directly | Admin |
| **PUT** | `/api/bookings/rsvp` | Toggle seat presence (Confirm/Decline) | Member |
| **GET** | `/api/dashboard/stats` | Compile statistics dashboards metrics | Admin |

---

## 🛠️ Tech Stack & Dependencies

* **Frontend**: React 19, Vite, Ant Design (Modals, Timelines, Uploads), Tailwind CSS v4 (Atmosphere tokens & glassmorphism), Framer Motion, Axios, React Hook Form, Yup.
* **Backend**: Express, JWT, BcryptJS, Multer (image uploads), QRCode (creates scannable PNG seat keys), CORS.
