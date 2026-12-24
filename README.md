# SportSphere

A sports academy web app with accounts, profiles and pages for training, coaches, schedule, facilities and achievements.

The dashboard, admin panel and most content pages currently show sample data.

## Tech stack
- **Frontend:** React 19, Vite, Tailwind CSS 4, Redux Toolkit, React Router, React Hook Form, Zod, Framer Motion
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), Redis, JWT in httpOnly cookies, Nodemailer

## Setup
You need Node.js 20.19+ (or 22.12+), a MongoDB database and a Redis instance.

### Backend
```bash
cd Backend
npm install
cp .env.example .env   # then fill in the values
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```
The frontend uses `http://localhost:4000` in development. Set `VITE_API_URL` to use another backend.

## Deployment
Set `NODE_ENV=production` and `FRONTEND_URL` on the backend. The frontend host must rewrite all paths to `index.html`.

## API (all under `/user`)
| Method | Path | Access |
|---|---|---|
| POST | `/signup`, `/login` | Public |
| POST | `/forgot-password`, `/reset-password/:token` | Public |
| GET | `/check`, `/getProfile` | Signed in |
| POST | `/logout`, `/change-password` | Signed in |
| PUT | `/updateProfile` | Signed in |
| DELETE | `/deleteProfile` | Signed in |
| GET | `/admin/users` | Admin |
| POST | `/admin/signup` | Admin |

To make the first admin, change that user's `role` to `admin` in MongoDB.
