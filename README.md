# SpineLab Chiropractic Centre

Full-stack appointment booking website for SpineLab Chiropractic Centre with customer and admin roles.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: MySQL
- Authentication: JWT
- Password hashing: bcrypt

## Project Structure

```text
spinelab/
  client/                 React + Tailwind frontend
  server/                 Express API
  database/schema.sql     MySQL database schema and starter data
  README.md
```

## Features

- Customer registration, login, profile updates
- Admin login with protected admin routes
- JWT route protection by role
- bcrypt password hashing
- Book appointments by service, date, and available time slot
- Prevents double booking for pending and approved appointments
- Customer appointment list with upcoming/history sections
- Customer cancellation for pending/approved appointments
- Admin dashboard metrics
- Admin appointment filters and actions
- Admin rescheduling
- Customer management and appointment history
- Service management
- Availability slot management
- Responsive Tailwind UI with validation and status messages

## Setup

1. Create the MySQL database:

```bash
mysql -u root -p < database/schema.sql
```

2. Configure the backend:

```bash
cd server
cp .env.example .env
```

Update `server/.env` with your MySQL credentials and a strong `JWT_SECRET`.

3. Install dependencies:

```bash
npm install --prefix server
npm install --prefix client
```

If you prefer pnpm or yarn, run the equivalent install commands in `server/` and `client/`.

4. Create or update the admin account:

```bash
npm run seed:admin --prefix server
```

Default admin credentials from `.env.example`:

```text
Email: admin@spinelab.local
Password: Admin123!
```

Change these values in `.env` before seeding for real use.

5. Start the backend:

```bash
npm run dev --prefix server
```

The API runs at `http://localhost:5000`.

6. Start the frontend:

```bash
npm run dev --prefix client
```

The website runs at `http://localhost:5173`.

## Environment Variables

Backend variables live in `server/.env`:

```text
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=spinelab_chiro
```

Frontend variables live in `client/.env`:

```text
VITE_API_URL=http://localhost:5000/api
```

## Main API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `GET /api/services`
- `POST /api/services`
- `PUT /api/services/:id`
- `DELETE /api/services/:id`
- `GET /api/availability`
- `POST /api/availability`
- `PUT /api/availability/:id`
- `DELETE /api/availability/:id`
- `POST /api/appointments`
- `GET /api/appointments/my`
- `PATCH /api/appointments/:id/cancel`
- `GET /api/appointments`
- `PATCH /api/appointments/:id/status`
- `PATCH /api/appointments/:id/reschedule`
- `GET /api/customers`
- `GET /api/customers/:id/appointments`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `GET /api/admin/dashboard`

## Notes

- Admin routes require a JWT for a user with role `admin`.
- Customer booking/profile/appointment routes require a JWT for role `customer`.
- Double booking is checked inside a transaction with row locking against availability and active appointments.
- Availability rows represent bookable time slots using `date`, `start_time`, and `end_time`.
