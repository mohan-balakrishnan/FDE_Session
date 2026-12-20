# BuildIQ

A real estate web app: browse listings, request viewings, and manage everything from an admin panel.

| Folder | What it is | Port |
| --- | --- | --- |
| `frontend/` | Public website (React + TypeScript) | 5173 |
| `admin/` | Admin panel (React + TypeScript) | 5175 |
| `backend/` | API (Node.js, Express) | 4000 |
| `shared/` | Code shared by the apps | n/a |

The database is MongoDB. It must run as a replica set (the backend uses transactions).

## Set it up

Step-by-step guides are in [SETUP.md](SETUP.md): running on a **Mac or Windows** computer, and deploying to a **Linux VM**. Logins and roles are in [LOGIN_AND_ROLES.md](LOGIN_AND_ROLES.md).

Quick version on an Ubuntu 22.04 or 24.04 VM: `bash setup.sh <vm-public-ip>` installs everything, loads demo data and starts the apps. Then open ports 5173 and 5175 in the VM's firewall.

## Settings

Each app has an `.env.local` file (copy `.env.example` if missing). Keep these files private.

## License

MIT. See [LICENSE](LICENSE).
