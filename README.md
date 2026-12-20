# FDE session: the two demo apps

**New to Azure? Start with the step-by-step guides in the [doc/](doc/README.md) folder:** login and subscription, resource group, virtual network and subnets, virtual machines, deploy the app, load balancer, deploy BuildIQ, clean up.

| App | Folder | What it is | Port | Setup file |
| --- | --- | --- | --- | --- |
| **Welcome page** | `fde-welcome/` | One page, "Welcome to FDE". The top bar shows the machine's name, local IP and public IP. Only nginx is needed. | 80 | `fde-welcome/setup.sh` |
| **BuildIQ** | `BuildIQ/buildiq-app/` | A real estate site with an admin panel, an API and a MongoDB database. | 5173 (website), 5175 (admin) | `BuildIQ/buildiq-app/setup.sh` |

Both run on an **Ubuntu 22.04 or 24.04 VM**, and both can share one VM. Logins for BuildIQ are in `BuildIQ/buildiq-app/LOGIN_AND_ROLES.md`. Running BuildIQ on your own Mac or Windows computer is in `BuildIQ/buildiq-app/SETUP.md`.

Replace `<key.pem>` with your key file, and `<your-public-ip>` with the VM's public IP. The default VM user is `azureuser`.

## 1. Before you start

1. Create an Ubuntu VM in Azure. Note its **public IP** and download its **`.pem` key**.
2. In the VM's **network security group**, allow inbound:
   - **22** (SSH), from your own IP only
   - **80** (welcome page)
   - **5173** and **5175** (BuildIQ)
3. Put the key file somewhere safe. Never share it and never commit it to git.

## 1b. Easiest way: use the Termius app (SSH and file copy, no commands)

[Termius](https://termius.com) is a free SSH app for Mac and Windows. It connects, copies files by drag and drop, and does not need the key permission fix in step 2. Use it instead of steps 2, 3 and the `scp`/`rsync` commands if you prefer clicking.

**Connect**
1. Install Termius from https://termius.com/download and sign in (the free plan is enough).
2. Open **Keychain**, click **+**, choose **Key**, and import your `.pem` file. Give it a name such as `fde-key`.
3. Open **Hosts**, click **+ New Host**, and fill in:
   - **Label:** any name, for example `fde-vm`
   - **Address:** `<your-public-ip>`
   - **Username:** `azureuser`
   - **Key:** pick `fde-key`
4. Double-click the host to connect. Accept the host fingerprint the first time. You get a terminal on the server, where you type the commands from steps 4 and 5.

**Copy files (this replaces `scp`)**
1. Open the **SFTP** tab in Termius and pick your host. Your computer is on the left and the server is on the right.
2. Drag `fde-welcome/setup.sh` from the left to the server's home folder on the right.
3. For BuildIQ, drag the `buildiq-app` folder over. Do not drag `node_modules` (delete it from the folder first if present).
4. Go back to the **terminal** tab and run the commands from step 4 or 5, for example `bash setup.sh`.

If the host does not connect, check that port 22 is allowed in the network security group (step 1) and that the username is `azureuser`.

## 2. Fix the key file permissions (command line only; Termius does not need this)

SSH refuses a key that other users can read. You will see `WARNING: UNPROTECTED PRIVATE KEY FILE!` and `Permission denied (publickey)`.

**Mac or Linux**
```sh
chmod 600 <key.pem>
```

**Windows (PowerShell)**
```powershell
icacls .\<key.pem> /inheritance:r
icacls .\<key.pem> /grant:r "$($env:USERNAME):R"
```

## 3. Connect to the server

```sh
ssh -i <key.pem> azureuser@<your-public-ip>
```
The first time, type `yes` when it asks about the host. Type `exit` to leave. SSH works the same in Mac Terminal and Windows PowerShell.

## 4. App 1: Welcome to FDE page

Copy the one file to the VM, then run it:
```sh
scp -i <key.pem> fde-welcome/setup.sh azureuser@<your-public-ip>:~/
ssh -i <key.pem> azureuser@<your-public-ip> "bash setup.sh"
```
Or, once connected to the VM: `bash setup.sh`.

- It installs nginx, writes the page and starts nginx. It is safe to run again.
- At the end it prints the machine's name, local IP and public IP, and the link.
- Open `http://<your-public-ip>/`. The top bar shows the name, local IP and the address you opened.

## 5. App 2: BuildIQ

**On your computer, copy the folder to the VM** (do not copy `node_modules`).

Mac:
```sh
rsync -az --exclude node_modules -e "ssh -i <key.pem>" BuildIQ/buildiq-app azureuser@<your-public-ip>:~/
```
Windows (delete any `node_modules` folders first):
```powershell
scp -i <key.pem> -r BuildIQ\buildiq-app azureuser@<your-public-ip>:~/
```

**On the VM**
```sh
cd ~/buildiq-app
cp backend/.env.example backend/.env.local     # skip if .env.local already exists
nano backend/.env.local                        # set ADMIN_PASSWORD and JWT_SECRET, then Ctrl+O, Enter, Ctrl+X
bash setup.sh <your-public-ip>
```
- It installs Node 22, MongoDB (as a replica set) and nginx, loads demo data, builds the website and admin, and starts everything. It takes a few minutes.
- Set `ADMIN_PASSWORD` to the one in `LOGIN_AND_ROLES.md` so the logins match.
- Open `http://<your-public-ip>:5173` (website) and `http://<your-public-ip>:5175` (admin).

## 6. File permissions you may need

| Situation | What to do |
| --- | --- |
| `./setup.sh` says `Permission denied` | Run it with bash instead: `bash setup.sh`. Or make it executable once: `chmod +x setup.sh`. |
| `Permission denied` for a command in the script | The script uses `sudo` itself. Run it as your normal user (`azureuser`), not as root. |
| Key file error (`UNPROTECTED PRIVATE KEY FILE`) | See step 2. |
| `.env.local` is not found | Files starting with a dot are hidden. Use `ls -a`, or Cmd + Shift + . in Mac Finder. |
| nginx cannot read the site files | The scripts copy the pages into `/var/www/` for you. Do not serve files from your home folder. |
| Windows blocks `npm` scripts | Open PowerShell as Administrator once and run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |

## 7. Check that it is running

On the VM:
```sh
systemctl is-active nginx mongod buildiq-backend     # each should print "active"
curl -s localhost/ | head -5                         # the welcome page
curl -s localhost:5173/health/server-info            # BuildIQ API answers
```
Restart BuildIQ: `sudo systemctl restart buildiq-backend`. Restart nginx: `sudo systemctl restart nginx`.

## 8. Common problems

| Problem | Fix |
| --- | --- |
| Page does not open from your browser | Port not allowed in the network security group. Add the rule for 80, 5173 or 5175. |
| `Connection timed out` on SSH | Port 22 is blocked, or the VM is stopped. Check the NSG and start the VM. |
| `Permission denied (publickey)` | Wrong key or user name, or the key permissions (step 2). The user is `azureuser`. |
| Page shows `::1` or `localhost` as the public IP | You opened it from the VM itself. Open it by the public IP from your own computer. |
| Port 80 is already in use | Another web server is running. Stop it, then run `bash setup.sh` again. |

## 9. Load balancer demo (two VMs)

Detailed portal steps, settings, health checks and a failure demo are in [doc/06-load-balancer.md](doc/06-load-balancer.md).

## 10. When you are done

Delete the VM's **resource group** in the Azure portal, or run `az group delete --name <your-group> --yes`. A forgotten VM keeps billing.
