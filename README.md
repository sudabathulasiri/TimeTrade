# ⏱ TimeTrade — Non-Monetary Skill Bartering Network

> **"Your time is your currency."**
> Trade skills with your community using Time Credits. 1 hour of skilled work = 1 credit.

---

## 🎨 Interactive 3D & Design Experience

TimeTrade features a highly interactive, custom-designed frontend that brings the time-bartering concept to life:

* **Stopwatch 3D Environment Background:** A pocket stopwatch modeled using Three.js physical materials (brass casing, cream watchface, rotating mechanical hands) that tracks your scroll position. It offsets automatically to frame page headers and slides to the side during CTAs.
* **Shared UI Kit (`client/src/components/ui.jsx`):**
  * `CustomCursor`: A floating dot with a trailing ring that lag-eases toward the mouse and expands over clickable targets.
  * `Reveal`: An Intersection Observer wrapper that fades and lifts panels cleanly into position as they scroll into view.
  * `useTilt`: A mouse-tracking hook that applies dynamic 3D rotation to service cards and testimonials on hover.
  * `CountUp`: Ticks numbers up from 0 to their actual value once visible.
  * `HoverGlow`: Applies dynamic warm borders and lift shadows on mouse-over.

---

## 💬 File Attachments & Messaging

Chat threads support rich communications beyond text:
* **Attachments:** Attach images, PDFs, or documents directly in conversation logs using a paperclip (`📎`) selector.
* **Blob Downloads:** A custom download wrapper fetches attachments as binary Blobs and saves them locally, avoiding proxy/origin browser blockages.
* **Lightbox Zoom:** Fullscreen blur overlays allow clicking images to zoom, view file metadata, and download them.

---

## 📐 Directory Structure

```
timetrade/
├── server/                     # Node.js + Express backend
│   ├── models/
│   │   ├── User.js             # User schema (balance starts at 5 credits)
│   │   ├── Service.js          # Skill/service listing schema
│   │   ├── Transaction.js      # Immutable trade audit log
│   │   └── Message.js          # Chat messages (text or uploads with attachmentUrl/Name/Type)
│   ├── routes/
│   │   ├── auth.js             # POST /register, POST /login, GET /me
│   │   ├── services.js         # CRUD for service listings
│   │   ├── trades.js           # Atomic credit transfer + history
│   │   ├── users.js            # Public profiles, skill updates
│   │   └── messages.js         # Chat messages + Multer attachment upload handler
│   ├── uploads/                # Stores uploaded images, PDFs, and files
│   ├── server.js               # Serves API routes + static uploads under /api/uploads
│   └── package.json
│
└── client/                     # React 18 frontend
    └── src/
        ├── components/
        │   ├── ui.jsx          # Shared UI primitives (cursor, tilt, countup, glow)
        │   ├── Navbar.jsx      # Header nav bar with credit ticker
        │   ├── ServiceCard.jsx # Service listing card with spring 3D tilt
        │   ├── TradeModal.jsx  # Booking confirmation dialog
        │   └── Chat.jsx        # Messages panel with lightbox and attachment capabilities
        ├── pages/
        │   ├── LandingPage.jsx # Welcome page with dynamic 3D clock parallax
        │   ├── Dashboard.jsx   # Services feed with scroll reveals and counter badges
        │   ├── Profile.jsx     # Skills management + transactions history
        │   ├── PostService.jsx # Form to publish a service listing
        │   ├── Chat.jsx        # Outer conversations sidebar
        │   └── SceneBackground.jsx # WebGL canvas, UnrealBloomPass, and scroll waypoints
        └── utils/
            └── api.js          # Axios config (multipart/form-data handler for FormData)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally on port 27017  
  _(Install: https://www.mongodb.com/docs/manual/installation/)_

---

### 1. Clone & install dependencies

```bash
git clone https://github.com/sudabathulasiri/TimeTrade.git
cd timetrade

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

---

### 2. Configure environment variables

```bash
cd server
cp .env.example .env
# Edit .env and set your MONGO_URI and JWT_SECRET
```

`.env` (minimum required):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/timetrade
JWT_SECRET=your_super_secret_key_here
```

---

### 3. Run the application

**Terminal 1 — Backend:**
```bash
cd server
npm run dev       # uses nodemon for hot reload
```

**Terminal 2 — Frontend:**
```bash
cd client
npm start         # opens http://localhost:3000
```

> The React dev server proxies all `/api` requests to `http://localhost:5000` automatically (configured in `client/package.json`).

---

## ⏱ How Time Credits Work

| Action | Credit Change |
|--------|--------------|
| Create a new account | **+5 credits** (welcome bonus) |
| Book someone's service | **−N credits** (deducted from your balance) |
| Someone books your service | **+N credits** (added to your balance) |

**Core rule:** `1 credit = 1 hour of skilled work`

The credit transfer is **atomic** — using MongoDB sessions, both the deduction and addition happen in a single transaction. If anything fails mid-transfer, the entire transaction rolls back.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create account (returns JWT + user with 5 credits) |
| `POST` | `/api/auth/login` | Login (returns JWT) |
| `GET`  | `/api/auth/me` | Get current user (requires Bearer token) |

### Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/services` | List all active services (`?category=Coding`) |
| `GET`  | `/api/services/:id` | Get a single service |
| `POST` | `/api/services` | Post a new service (auth required) |
| `PATCH`| `/api/services/:id` | Update own service |
| `DELETE`| `/api/services/:id` | Deactivate own service |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/messages/:transactionId` | Get messages for a transaction (participants only) |
| `POST` | `/api/messages/:transactionId` | Send message (accepts text message and file upload as `multipart/form-data`) |
| `POST` | `/api/messages/:transactionId/seen` | Mark thread messages as read |

### Static Uploads
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/uploads/:filename` | Fetch or download uploaded image, PDF, or file |

---

## 🏗️ Key Design Decisions

### Atomic Credit Transfer (trades.js)
The most critical piece of logic uses a **MongoDB session** to guarantee atomicity:

```js
const session = await mongoose.startSession();
session.startTransaction();
// ... decrement requester, increment provider, log transaction ...
await session.commitTransaction(); // or abortTransaction() on error
```

### Time Balance Default (User.js)
```js
timeBalance: { type: Number, default: 5, min: 0 }
```
Every new user starts with 5 credits so they can immediately experience the platform.

### Immutable Transactions (Transaction.js)
The `Transaction` collection is an append-only audit log. Completed transactions are never modified or deleted.

---

## 🛠️ Production Build

1. **Build the React frontend:**
   ```bash
   cd client && npm run build
   ```

2. **Serve static files from Express** (configured in `server.js`):
   ```js
   const path = require('path');
   app.use(express.static(path.join(__dirname, '../client/build')));
   app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
   ```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Axios, Three.js, react-hot-toast |
| Styling | Custom CSS design system (warm industrial paper theme) |
| Backend | Node.js, Express 4, Multer (file uploads) |
| Database | MongoDB with Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Socket | Socket.io (real-time chat + typing sync) |

---

## 📄 License

MIT — free to use, fork, and build on.
