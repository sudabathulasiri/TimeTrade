# ⏱ TimeTrade — Non-Monetary Skill Bartering Network

> **"Your time is your currency."**
> Trade skills with your community using Time Credits. 1 hour of skilled work = 1 credit.

---

## 📐 Directory Structure

```
timetrade/
├── server/                     # Node.js + Express backend
│   ├── models/
│   │   ├── User.js             # User schema (balance starts at 5 credits)
│   │   ├── Service.js          # Skill/service listing schema
│   │   ├── Transaction.js      # Immutable trade audit log
│   │   └── Message.js          # Chat messages for transactions
│   ├── routes/
│   │   ├── auth.js             # POST /register, POST /login, GET /me
│   │   ├── services.js         # CRUD for service listings
│   │   ├── trades.js           # Atomic credit transfer + history
│   │   ├── users.js            # Public profiles, skill updates
│   │   └── messages.js         # Chat messages for trades
│   ├── middleware/
│   │   └── auth.js             # JWT verification middleware
│   ├── utils/
│   │   └── email.js            # Email utilities
│   ├── server.js               # Express entry point
│   ├── .env.example            # Environment variable template
│   └── package.json
│
└── client/                     # React 18 frontend
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Navbar.jsx      # Sticky nav with live credit balance
        │   ├── ServiceCard.jsx # Individual service listing card
        │   ├── TradeModal.jsx  # Credit transfer confirmation dialog
        │   └── Chat.jsx        # Chat component for messaging
        ├── context/
        │   └── AuthContext.jsx # Global user state + balance via Context API
        ├── pages/
        │   ├── LandingPage.jsx # Welcome page
        │   ├── Auth.jsx        # Login + Register pages
        │   ├── Dashboard.jsx   # Services feed + balance hero
        │   ├── Profile.jsx     # Skills, listings, transaction history
        │   ├── PostService.jsx # Form to offer a new skill
        │   ├── Chat.jsx        # Chat page for conversations
        │   ├── ForgotPassword.jsx # Password reset request
        │   ├── ResetPassword.jsx # Password reset form
        │   └── hello.jsx       # Test/hello page
        ├── utils/
        │   └── api.js          # Axios instance (baseURL + auth header)
        ├── styles/
        │   └── global.css      # Full design system (industrial-warm aesthetic)
        ├── App.jsx             # Router + PrivateRoute guard
        ├── index.js
        └── package.json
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
git clone https://github.com/yourname/timetrade.git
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
# or: npm start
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

The credit transfer is **atomic** — using MongoDB sessions, both the deduction and addition happen in a single transaction. If anything fails mid-transfer, the entire operation rolls back. No credits are ever lost.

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
| `POST` | `/api/messages/:transactionId` | Send a message in a transaction (participants only) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/users/:id` | Public profile |
| `PATCH`| `/api/users/me` | Update own profile (name, skills, bio) |
| `GET`  | `/api/users/:id/services` | Services offered by a user |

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

This prevents race conditions where two simultaneous trades could over-draw a user's balance.

### Time Balance Default (User.js)
```js
timeBalance: { type: Number, default: 5, min: 0 }
```
Every new user starts with 5 credits so they can immediately experience the platform without needing to post a service first.

### Immutable Transactions (Transaction.js)
The `Transaction` collection is an append-only audit log. Completed transactions are never modified or deleted — ratings are added but balances are never recalculated from this log (balances live on the User document and are updated atomically during trades).

---

## 🛠️ Production Deployment

1. **Build the React frontend:**
   ```bash
   cd client && npm run build
   ```

2. **Serve the build from Express** (add to `server.js`):
   ```js
   const path = require('path');
   app.use(express.static(path.join(__dirname, '../client/build')));
   app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
   ```

3. **Set production env vars:**
   ```
   NODE_ENV=production
   MONGO_URI=mongodb+srv://...  (MongoDB Atlas)
   JWT_SECRET=<long random string>
   CLIENT_URL=https://your-domain.com
   ```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Axios, react-hot-toast |
| Styling | Custom CSS design system (no Tailwind dependency in source) |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| State | React Context API + hooks |

---

## 📄 License

MIT — free to use, fork, and build on.
