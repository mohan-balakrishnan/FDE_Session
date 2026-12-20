# 7. Deploy BuildIQ (website, admin, API and database) on a VM

**Goal:** run the full BuildIQ real estate app on one VM, from a copied folder and one setup command.

**Slide steps:** 5, Deploy. 6, Open access. 7, Verify.

BuildIQ has four parts, all on **one VM**:

| Part | Technology | Port |
| --- | --- | --- |
| Website | React, served by nginx | **5173** (public) |
| Admin panel | React, served by nginx | **5175** (public) |
| API | Node.js (Express) | 4000 (inside the VM only) |
| Database | MongoDB, running as a replica set | 27017 (inside the VM only) |

> **Optional guide.** BuildIQ is a bigger app. Do the earlier guides first. Use **one VM** for it. It is not part of the load balancer demo, because its database lives on the VM, so two VMs would each hold different data.

## 7.0 Before you start

- [ ] A VM from guide 4, running **Ubuntu 22.04 or 24.04** with at least **4 GB of memory** (`Standard_B2s`). `Standard_B1s` is **not** enough.
- [ ] You can SSH into the VM (guide 4, step 4.8).
- [ ] The BuildIQ folder `buildiq-app` on your computer.
- [ ] The admin password, from `LOGIN_AND_ROLES.md` in the app folder.

## 7.1 Open the ports

BuildIQ uses ports **5173** and **5175**. Port 4000 is **not** needed, because nginx forwards to it inside the VM.

On the VM, open **Networking**, then **Network settings**, and add two inbound rules (**Create port rule**, **Inbound port rule**):

| Name | Destination port | Protocol | Action | Priority |
| --- | --- | --- | --- | --- |
| `allow-buildiq-web` | `5173` | TCP | Allow | `320` |
| `allow-buildiq-admin` | `5175` | TCP | Allow | `330` |

Leave the SSH (22) and HTTP (80) rules as they are.

## 7.2 Copy the app to the VM

Copy the whole `buildiq-app` folder, but **not** the `node_modules` folders (they are large and rebuilt on the VM).

**Termius (click):** open the **SFTP** tab, pick the VM, and drag the `buildiq-app` folder to the VM's home folder. Delete any `node_modules` folders inside it first.

**Mac, command line:**
```sh
rsync -az --exclude node_modules -e "ssh -i <key.pem>" buildiq-app azureuser@<vm-public-ip>:~/
```

**Windows (PowerShell):** delete the `node_modules` folders first, then
```powershell
scp -i <key.pem> -r buildiq-app azureuser@<vm-public-ip>:~/
```

**Or from GitHub:** on the VM run `git clone <your-repo-url> buildiq-app`.

## 7.3 Create the settings file

Connect to the VM and go into the app folder:
```sh
ssh -i <key.pem> azureuser@<vm-public-ip>
cd ~/buildiq-app
```

**If the folder already has `backend/.env.local`** (you copied it from a working copy), skip to 7.4.

**If not** (for example you cloned from GitHub, which never contains `.env.local`):
```sh
cp backend/.env.example backend/.env.local
nano backend/.env.local
```
Change these two lines, then save with Ctrl + O, Enter, and exit with Ctrl + X:
```
JWT_SECRET="any-long-random-text-you-make-up-at-least-32-characters"
ADMIN_PASSWORD="the-password-from-LOGIN_AND_ROLES.md"
```
Leave the rest. `setup.sh` fills in the database address and the addresses for you.

Brevo, ImageKit, NVIDIA and Firecrawl lines are placeholders. Email, photo upload and AI search need your own keys and will not work without them. Everything else works.

## 7.4 Run the setup

```sh
bash setup.sh <vm-public-ip>
```

It takes a few minutes, and does all of this by itself:

1. Installs **Node 22**, **MongoDB** (as a replica set) and **nginx**.
2. Points the backend at the local database.
3. Installs the app packages.
4. Creates the admin account and loads the demo data.
5. **Builds** the website and admin (a production build).
6. Starts the API as a service, and serves the website on 5173 and the admin on 5175 through nginx.

At the end it prints the links. Watch the output for any red error text.

## 7.5 Verify

1. Open `http://<vm-public-ip>:5173`. You see the BuildIQ website with a **Served by** bar at the top showing the VM name, private IP and public IP.
2. Open `http://<vm-public-ip>:5175`. You see the admin sign-in page.
3. Sign in:

| Role | Where | Email | Password |
| --- | --- | --- | --- |
| Admin | port 5175 | `admin@buildiq.com` | the `ADMIN_PASSWORD` you set |
| User | port 5173 | `orion@buildiq.com` | `Demo@12345` |

More about roles: `LOGIN_AND_ROLES.md` in the app folder.

4. On the VM, check the services:
   ```sh
   systemctl is-active nginx mongod buildiq-backend
   ```
   Each line should say `active`.

> A **401** line in the browser console on the admin page is normal. The page asks the server to restore a login, and nobody is signed in yet.

## Check before moving on

- [ ] The website opens on port 5173 and the admin on 5175
- [ ] I can sign in as the admin and as the user
- [ ] The three services show `active`

## If something goes wrong

| Problem | Fix |
| --- | --- |
| The page does not open | Ports 5173 or 5175 are not allowed (7.1), or `setup.sh` did not finish. |
| `setup.sh` stops with an error | Read the last lines. Fix the cause, then run `bash setup.sh <vm-public-ip>` again. It is safe to repeat. |
| Out of memory or the setup freezes | The VM is too small. Use a size with 4 GB (`Standard_B2s`). |
| Admin login says invalid password | The admin is created once with the password in `.env.local` at that time. Set the right `ADMIN_PASSWORD`, delete the database (`mongosh buildestate_local --eval "db.dropDatabase()"`), then run `bash setup.sh <vm-public-ip>` again. |
| Port 5173 or 5175 already in use | An older copy of the app is running. Run `sudo systemctl restart nginx`. |
| Website shows no listings | The API is down. Run `sudo systemctl status buildiq-backend` and `sudo journalctl -u buildiq-backend -n 30`. |
| The VM's IP changed after a stop and start | Run `bash setup.sh <new-ip>` again. |

Restart commands: `sudo systemctl restart buildiq-backend` and `sudo systemctl restart nginx`.

Next: [8. Clean up](08-clean-up.md)
