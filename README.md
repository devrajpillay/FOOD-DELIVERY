# Hiccups

Hiccups is a React storefront and staff dashboard backed by Express and MongoDB. The admin UI lives in `admin/` and is served with the storefront.

## Run locally

Use Node.js 20.19 or later. From the project directory:

```sh
npm ci --prefix backend
npm ci --prefix frontend
cp backend/.env.example backend/.env
```

Set `JWT_SECRET` in `backend/.env` to a fresh random value of at least 32 characters. Generate one with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`. Point `MONGO_URI` at your MongoDB instance or set `LOCAL_MONGO=1` to use the bundled development launcher. It downloads MongoDB on first use and keeps its data in `backend/.local/mongo`.

To load the bundled dishes into an empty catalog and provision a staff account, enter your own admin credentials in the command below. Run setup before starting the backend when using `LOCAL_MONGO=1`.

```sh
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='replace-with-your-password' npm --prefix backend run setup -- --seed
```

For a seed-only setup, omit the admin variables. To add the six cuisine dishes to an existing menu, run `npm --prefix backend run setup -- --add-cuisines`. This preserves existing dishes and prices. To reset an existing administrator’s password, supply the credentials again and use `--reset-admin-password`. Choose an email that hasn’t already been registered as a customer.

Build and start the complete app:

```sh
npm --prefix frontend run build
npm --prefix backend start
```

Open `http://localhost:4000/` for the storefront and `http://localhost:4000/admin` for staff sign-in. For frontend hot reload, use `npm --prefix frontend run dev` while the backend runs on port 4000. Set `API_PROXY_TARGET` if your backend uses another address.

Checkout accepts cash on delivery. The meal scanner uses the existing n8n integration. Set `VITE_MEAL_SCAN_URL` before building to use a different webhook.

When deploying the frontend separately, build with `VITE_API_URL` set to the backend origin and configure `CORS_ORIGIN` on the backend with the frontend origin. Keep your MongoDB data and `backend/uploads/` on persistent storage.
