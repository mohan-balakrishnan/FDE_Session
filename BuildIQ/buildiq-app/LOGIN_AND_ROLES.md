# BuildIQ: logins and roles

There are three kinds of visitor: **Guest** (no login), **User** and **Admin**. Each role with a login has one account.

## Where to sign in

| App | On the VM (use your VM's public IP) | On your own computer |
| --- | --- | --- |
| Website (Guest and User) | `http://<your-public-ip>:5173` | http://localhost:5173 |
| Admin panel (Admin only) | `http://<your-public-ip>:5175` | http://localhost:5175 |

## Accounts

### Admin (one account)
| | |
| --- | --- |
| Email | `admin@buildiq.com` |
| Password | `Local1a1eddb0#Aa1` (same as `ADMIN_PASSWORD` in `backend/.env.local`) |
| Signs in at | the Admin panel (port 5175) |

The admin is the account whose email matches `ADMIN_EMAIL` in `backend/.env.local`. `setup.sh` creates it from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. There is only one admin. Change either value and run `node scripts/createAdmin.js` in `backend/` to create a new one.

### User (one account)
| | |
| --- | --- |
| Email | `orion@buildiq.com` |
| Password | `Demo@12345` |
| Signs in at | the website (port 5173) |

Created by `node scripts/seedDemoData.js`. The demo bookings and sample inquiries belong to this account.

Anyone can also create their own account with **Sign Up** on the website.

## What each role can do

### Guest (not signed in)
- Browse and filter listings and open a listing's details.
- Use AI property search and the location trends.
- Book a viewing without an account.
- Send an inquiry through the contact form and subscribe to the newsletter.

### User (signed in on the website)
Everything a Guest can do, plus:
- Book a viewing under their account, see upcoming and past bookings, cancel one, and leave feedback.
- Submit their own listing (up to 4 photos), then view, edit or delete **only their own** listings. New listings go to the admin for review.
- Edit their profile and see or end their signed-in sessions.
- Reset a forgotten password by email.

### Admin (signed in on the Admin panel)
The panel has these sections:
- **Dashboard:** overview numbers.
- **Properties:** review, edit and archive listings.
- **Appointments:** see all bookings, change status, add meeting links.
- **Users:** see users, suspend or ban them, with a reason.
- **Leads:** inquiries from the contact form.
- **Subscribers:** newsletter list. Admins can suppress an address but cannot opt anyone in.
- **Reviews.**
- **Activity:** a log of what admins did.
- **AI models:** the AI model catalog. Models start inactive until tested and activated.

Listings and accounts are archived, not permanently deleted.

## How sign-in works
- Passwords are stored hashed.
- Admin and user sessions are kept apart. The browser keeps a short-lived token in memory and a refresh cookie that scripts cannot read.
- When a page loads, it asks the server to restore an earlier sign-in. If nobody is signed in the server answers **401**. That 401 in the browser console is expected and is not an error.
- Failed sign-ins are limited per IP address (default 10 logins and 5 sign-ups per 15 minutes, unless `LOGIN_RATE_LIMIT_MAX` and `REGISTRATION_RATE_LIMIT_MAX` in `backend/.env.local` are raised).
- Email verification is off by default (`REQUIRE_EMAIL_VERIFICATION`). Sending real email needs the Brevo key in `backend/.env.local`.
