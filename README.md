# FinConfidence 🚀
> **WealthTech & Investment Solutions** — Bridging the gap between financial literacy and financial confidence.

FinConfidence is a full-stack wealth intelligence platform that turns simulated or uploaded financial data into unified "Wealth Office" dashboards, goal-based trajectories, risk-mismatch alerts, spend diagnostics, and plain-language AI insights powered by Google Gemini.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite) + Tailwind CSS + Recharts + Lucide Icons
- **Backend**: Node.js + Express + Zod + Morgan
- **Database**: MongoDB + Mongoose
- **Authentication**: Firebase Authentication (Google OAuth) + Firebase Admin SDK
- **AI Insights**: Google Gemini API (Backend-only)

---

## 📁 Repository Structure

```text
finconfidence/
├── client/                     # React (Vite) Frontend
│   ├── .env.example            # Client environment variables template
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── components/         # TopNav, ProtectedRoute, Modals, Charts
│       ├── context/            # AuthContext (Google OAuth & token management)
│       ├── lib/                # firebase.js, apiClient.js
│       └── pages/              # Landing, Dashboard, Onboarding, Goals, Spend
├── server/                     # Express Backend API
│   ├── .env.example            # Server environment variables template
│   └── src/
│       ├── config/             # MongoDB and Firebase Admin configurations
│       ├── middleware/         # verifyAuth (Bearer token verification), error handlers
│       ├── models/             # User, Holding, Transaction, Goal, Insight
│       ├── routes/             # auth, quiz, portfolio, goals, spend, insights
│       └── services/           # riskScoring, goalMath, geminiClient, etc.
└── README.md
```

---

## ⚙️ Prerequisites & Setup

### 1. Firebase Project Setup
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project (e.g. `finconfidence-app`).
2. Navigate to **Authentication** > **Sign-in method** > Enable **Google**.
3. Under **Authentication** > **Settings** > **Authorized domains**, make sure `localhost` is listed.
4. Go to **Project Settings** (gear icon) > **General** > **Your apps** > Click `</>` (Web App) > Register App.
5. Copy the `firebaseConfig` keys into `client/.env`.
6. Go to **Project Settings** > **Service Accounts** > Click **Generate new private key**. Save this file as `server/serviceAccountKey.json`.

---

### 2. Environment Variables Configuration

#### Client (`client/.env`)
```bash
cp client/.env.example client/.env
```
Fill in:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=http://localhost:5000/api
```

#### Server (`server/.env`)
```bash
cp server/.env.example server/.env
```
Fill in:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/finconfidence # Or MongoDB Atlas URI
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
GEMINI_API_KEY=your_google_gemini_api_key
```

---

## 🏃 Running the Application

### 1. Start MongoDB
Ensure MongoDB is running locally (default `mongodb://localhost:27017`) or configure your MongoDB Atlas URI in `server/.env`.

### 2. Start the Backend API Server
```bash
cd server
npm install
npm run dev
```
The server will start on `http://localhost:5000`. Test health: `http://localhost:5000/api/health`.

### 3. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
The client will start on `http://localhost:5173`.

---

## 🔐 Security Features

- **Backend-Only Secrets**: Firebase Admin service account keys and Gemini API keys are strictly kept on the server and loaded via `dotenv`.
- **Bearer Token Verification**: Every protected backend endpoint validates the Firebase ID token in the `Authorization: Bearer <token>` header with `admin.auth().verifyIdToken()`.
- **Strict CORS & Input Validation**: Cross-origin requests are limited to the client origin, and all payload schemas are validated via Zod.
