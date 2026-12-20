# BuildIQ: setup and deployment guide

Run BuildIQ on your own **Mac or Windows** computer, or deploy it to a **Linux VM**. Logins are in [LOGIN_AND_ROLES.md](LOGIN_AND_ROLES.md).

## What you need

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | 22.12 or newer (with npm) | runs the backend and builds the website and admin |
| MongoDB | 7 or newer, **as a replica set** | the database. The backend uses transactions, so a plain MongoDB will not work |
| Git | any | to download the code |

Check what you have:

```sh
node -v
npm -v
git --version
```

## Part 1. Install the tools

### Mac
1. Install Node.js 22 from https://nodejs.org (the LTS installer), or with Homebrew: `brew install node@22`.
2. Install MongoDB and its shell with Homebrew:
   ```sh
   brew tap mongodb/brew
   brew install mongodb-community@7.0 mongosh
   ```

### Windows
1. Install Node.js 22 from https://nodejs.org (the LTS installer). Keep "Add to PATH" ticked.
2. Install Git from https://git-scm.com/download/win.
3. Install **MongoDB Community Server** from https://www.mongodb.com/try/download/community. Choose the **Complete** setup and tick **Install MongoDB as a Service**.
4. Install the **MongoDB Shell** (`mongosh`) from https://www.mongodb.com/try/download/shell, and use the **PowerShell** terminal for every command in this guide.

## Part 2. Start the database (replica set)

BuildIQ needs MongoDB to run as a **replica set** (it uses transactions). You turn this on once.

### Mac
1. Open the config file `/opt/homebrew/etc/mongod.conf` (on an Intel Mac it is `/usr/local/etc/mongod.conf`).
2. Add these two lines at the end of the file, and save:
   ```yaml
   replication:
     replSetName: rs0
   ```
3. Start (or restart) MongoDB:
   ```sh
   brew services restart mongodb-community@7.0
   ```
4. Run once, to create the replica set:
   ```sh
   mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
   ```

### Windows
1. Open the config file `C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg` in Notepad **as Administrator**.
2. Add these two lines at the end of the file, and save:
   ```yaml
   replication:
     replSetName: rs0
   ```
3. Open PowerShell **as Administrator** and restart the service:
   ```powershell
   net stop MongoDB
   net start MongoDB
   ```
4. Run once, to create the replica set:
   ```powershell
   mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
   ```

After this, MongoDB starts as a replica set every time. You do not repeat step 4.

## Part 3. Get the code and set it up

```sh
git clone <your-repo-url>
cd buildiq-app
```

### 3.1 Create the three settings files

**Mac**
```sh
cp backend/.env.example backend/.env.local
cp frontend/.env.example frontend/.env.local
cp admin/.env.example admin/.env.local
```

**Windows (PowerShell)**
```powershell
Copy-Item backend\.env.example backend\.env.local
Copy-Item frontend\.env.example frontend\.env.local
Copy-Item admin\.env.example admin\.env.local
```

### 3.2 Edit `backend/.env.local`
Open the file in any editor and change these lines. Leave the rest as it is.

```
MONGO_URI="mongodb://127.0.0.1:27017/buildestate_local?replicaSet=rs0"
JWT_SECRET="any-long-random-text-you-make-up-at-least-32-characters"
ADMIN_EMAIL="admin@buildiq.com"
ADMIN_PASSWORD="the-admin-password-from-LOGIN_AND_ROLES.md"
```

Notes:
- The database name must end in `_local` or `_demo` (as above). The demo-data script refuses to run on any other name.
- The Brevo, ImageKit, NVIDIA and Firecrawl lines are placeholders. Email, photo upload and AI search need your own keys and will not work without them. Everything else works.

`frontend/.env.local` and `admin/.env.local` already work as copied. For reference, the frontend has `VITE_API_BASE_URL=http://localhost:4000` and the admin has `DEV_API_TARGET=http://localhost:4000` and an empty `VITE_API_URL`.

### 3.3 Install packages and load demo data
Run each block from the `buildiq-app` folder. The commands are the same on Mac and Windows.

```sh
cd backend
npm ci
node scripts/createAdmin.js
node scripts/seedDemoData.js
cd ..

cd frontend
npm ci
cd ..

cd admin
npm ci
cd ..
```

`createAdmin.js` creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. `seedDemoData.js` adds 14 listings, one demo user and sample bookings. Both are safe to run twice.

## Part 4. Run the three apps
Open **three terminals** in the `buildiq-app` folder and leave them running.

| Terminal | Commands | Opens at |
| --- | --- | --- |
| 1: API | `cd backend` then `npm start` | http://localhost:4000 |
| 2: Website | `cd frontend` then `npm run dev` | http://localhost:5173 |
| 3: Admin | `cd admin` then `npm run dev` | http://localhost:5175 |

Sign in with the accounts in [LOGIN_AND_ROLES.md](LOGIN_AND_ROLES.md). A **401** line in the browser console on the admin page is normal (see that file).

Stop an app with `Ctrl + C`.

## Part 5. Deploy to a Linux VM (Ubuntu 22.04 or 24.04)

`setup.sh` installs everything on the VM (Node 22, MongoDB as a replica set, nginx), loads the demo data, builds the website and admin, and starts them as services.

1. Create an Ubuntu VM in Azure. Note its **public IP** and the SSH key (`.pem`) file.
2. In the VM's **network security group** allow inbound ports **22** (SSH, from your IP only), **5173** and **5175**.
3. Copy the project to the VM. Do not copy `node_modules`.

   **Mac**
   ```sh
   rsync -az --exclude node_modules -e "ssh -i /path/to/key.pem" buildiq-app azureuser@<your-public-ip>:~/
   ```
   **Windows (PowerShell)**: delete any `node_modules` folders first, then
   ```powershell
   scp -i C:\path\to\key.pem -r buildiq-app azureuser@<your-public-ip>:~/
   ```
   Or on the VM itself: `git clone <your-repo-url>`.
4. Log in: `ssh -i /path/to/key.pem azureuser@<your-public-ip>`
5. Create the settings files and set the admin password (same as Part 3.1 and 3.2, but on the VM):
   ```sh
   cd ~/buildiq-app
   cp backend/.env.example backend/.env.local
   nano backend/.env.local     # set JWT_SECRET and ADMIN_PASSWORD
   ```
   You do not need to set `MONGO_URI`; the script sets it.
6. Run the setup (takes a few minutes):
   ```sh
   bash setup.sh <your-public-ip>
   ```
7. Open `http://<your-public-ip>:5173` (website) and `http://<your-public-ip>:5175` (admin).

The page header shows which server answered, with its private and public IP.

**When you are done, delete the VM's resource group** so it stops billing.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Transaction numbers are only allowed on a replica set member` or the API will not start | MongoDB is not running as a replica set. Redo Part 2. |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running. Start the MongoDB service (Mac: `brew services start mongodb-community@7.0`; Windows: `net start MongoDB` in an Administrator PowerShell). |
| Demo-data script says it refuses to run | The database name in `MONGO_URI` must end in `_local` or `_demo`. |
| Admin login says invalid password | The admin is created once. Fix `ADMIN_PASSWORD` in `backend/.env.local`, then delete the admin in the database or recreate the database, and run `createAdmin.js` again. |
| `Port 4000 is already in use` (or 5173 or 5175) | Another program uses it. Close it, or stop the old copy of this app. |
| Website loads but listings are empty | The API is not running, or the demo data was not loaded. Check terminal 1 and rerun `seedDemoData.js`. |
| Browser shows an old version after a change | Hard-refresh: `Cmd + Shift + R` (Mac) or `Ctrl + F5` (Windows). |
| VM site does not open | Check the network security group allows 5173 and 5175, and `sudo systemctl status nginx buildiq-backend mongod` on the VM. |
