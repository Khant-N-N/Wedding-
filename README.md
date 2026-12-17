# Romantic Luxury Wedding Invitation + RSVP Admin

A React + TypeScript + Vite wedding invitation with a Node.js/Express API, MongoDB storage, and a private RSVP admin dashboard.

## Requirements

- Node.js 20.19+ (or 22.12+)
- MongoDB Atlas database (or a local MongoDB server)

## 1. Configure MongoDB and the API

1. Create a MongoDB Atlas cluster and a database user.
2. Allow your development IP in Atlas Network Access. For production, configure network access appropriately for your hosting provider; do not leave the database publicly exposed without restrictions.
3. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `CLIENT_ORIGIN`, `JWT_SECRET`, and `ADMIN_EMAIL`.
4. Generate a bcrypt password hash for the admin password:

   ```bash
   cd backend
   npm install
   node -e "import('bcryptjs').then(async b => console.log(await b.hash('Choose-A-Strong-Password', 12)))"
   ```

   Put the printed hash in `ADMIN_PASSWORD_HASH`. Replace the sample password in the command with your own strong password. Do not commit `.env` or share the hash.

5. Start the API:

   ```bash
   npm run dev
   ```

   The API runs at `http://localhost:5000` by default.

## 2. Configure and run the website

In the project root, copy `.env.example` to `.env`. For local development it can remain:

```env
VITE_API_URL=http://localhost:5000
```

Then run:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The invitation is at `/` and the private admin dashboard is at `/admin`.

## 3. Admin dashboard

Sign in at `http://localhost:5173/admin` using `ADMIN_EMAIL` and the original password whose bcrypt hash you stored in `backend/.env`.

The dashboard includes:

- Total RSVP responses
- Accepts and declines
- Total confirmed guest count
- Search and attendance filters
- CSV export (opens in Excel)
- Delete response

Admin sessions use a signed JWT held in the browser's session storage and expire after 8 hours. The API does not expose a public endpoint for reading guest data.

## 4. Production deployment

Deploy the frontend and backend separately, and use MongoDB Atlas for the database.

- Frontend: deploy the project root to Vercel or Netlify. Set `VITE_API_URL` to your deployed API origin.
- Backend: deploy the `backend` folder to a Node.js host. Set `MONGODB_URI`, `CLIENT_ORIGIN` (your exact frontend origin), `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH` in the host's environment settings.
- Add the frontend domain to the backend CORS allowlist via `CLIENT_ORIGIN`.
- In MongoDB Atlas, configure network access for your backend host and use a database user with only the required database permissions.
- Use HTTPS for both deployed services.

Do not put MongoDB credentials, JWT secrets, admin passwords, or other private keys in frontend variables. Variables prefixed with `VITE_` are bundled into public browser code.

## API overview

- `POST /api/rsvps` — public guest RSVP submission (rate-limited and validated)
- `POST /api/auth/login` — admin sign-in
- `GET /api/rsvps` — protected RSVP list and summary statistics
- `DELETE /api/rsvps/:id` — protected delete
- `GET /api/health` — API health check

## Customization

Edit couple names, date, venue, and invitation text near the top of `src/App.tsx`. Add your licensed background music as `public/music.mp3`.
