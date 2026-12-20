#!/bin/bash
# BuildIQ one-shot setup for an Ubuntu 22.04 or 24.04 VM.
# Run from the app folder as your normal user (it uses sudo where needed):
#     bash setup.sh                 # auto-detects the VM address
#     bash setup.sh 20.1.2.3        # or pass the address learners will open
# It installs Node 22, MongoDB 7/8 (replica set, needed for transactions) and nginx, points the backend at that
# database, loads demo data, BUILDS the website and admin (production build), and serves them with nginx:
#   website :5173   admin :5175   (both forward /api and /health to the backend on :4000)
# The built apps call the address they were opened from, so no IP is baked into them.
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
RUN_USER="$(id -un)"
NODE_BIN_DIR=""

# ---------- 1. address learners will use ----------
HOST="${1:-}"
if [ -z "$HOST" ]; then   # Azure instance metadata gives the public IP if the VM has one
  HOST="$(curl -s -m 2 -H Metadata:true 'http://169.254.169.254/metadata/instance/network/interface/0/ipv4/ipAddress/0/publicIpAddress?api-version=2021-02-01&format=text' || true)"
fi
if [ -z "$HOST" ]; then HOST="$(hostname -I | awk '{print $1}')"; fi
echo ">> Using address: $HOST (used for the final links and CORS only)"

# ---------- 2. Node 22 ----------
echo ">> Installing Node 22"
sudo apt-get update -y
sudo apt-get install -y curl gnupg ca-certificates
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
NODE_BIN_DIR="$(dirname "$(command -v node)")"

# ---------- 3. MongoDB 7 as a single-node replica set ----------
. /etc/os-release
case "$VERSION_CODENAME" in
  jammy) MV=7.0 ;;   # Ubuntu 22.04
  noble) MV=8.0 ;;   # Ubuntu 24.04
  *) echo "Unsupported Ubuntu release: $VERSION_CODENAME (use 22.04 or 24.04)"; exit 1 ;;
esac
echo ">> Installing MongoDB $MV"
curl -fsSL "https://www.mongodb.org/static/pgp/server-$MV.asc" | sudo gpg --dearmor --yes -o "/usr/share/keyrings/mongodb-$MV.gpg"
echo "deb [signed-by=/usr/share/keyrings/mongodb-$MV.gpg] https://repo.mongodb.org/apt/ubuntu $VERSION_CODENAME/mongodb-org/$MV multiverse" | sudo tee "/etc/apt/sources.list.d/mongodb-org-$MV.list" >/dev/null
sudo apt-get update -y
sudo apt-get install -y mongodb-org
if ! grep -q '^replication:' /etc/mongod.conf; then
  printf '\nreplication:\n  replSetName: rs0\n' | sudo tee -a /etc/mongod.conf >/dev/null
fi
sudo systemctl enable --now mongod
sudo systemctl restart mongod
echo ">> Waiting for MongoDB"
for i in $(seq 1 30); do mongosh --quiet --eval 'db.runCommand({ping:1}).ok' >/dev/null 2>&1 && break; sleep 2; done
mongosh --quiet --eval 'try { rs.status().ok } catch (e) { rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]}) }' >/dev/null
for i in $(seq 1 30); do [ "$(mongosh --quiet --eval 'db.hello().isWritablePrimary')" = "true" ] && break; sleep 2; done

# ---------- 4. hand the database address to the app ----------
set_env() {  # set_env FILE KEY VALUE  -> replace the line or append it
  local f="$1" k="$2" v="$3"
  touch "$f"
  if grep -q "^$k=" "$f"; then sed -i.bak "s|^$k=.*|$k=\"$v\"|" "$f" && rm -f "$f.bak"; else echo "$k=\"$v\"" >> "$f"; fi
}
for a in backend frontend admin; do
  [ -f "$APP_DIR/$a/.env.local" ] || cp "$APP_DIR/$a/.env.example" "$APP_DIR/$a/.env.local"
done
B="$APP_DIR/backend/.env.local"
set_env "$B" MONGO_URI    "mongodb://127.0.0.1:27017/buildestate_local?replicaSet=rs0"
set_env "$B" BACKEND_URL  "http://$HOST:4000"
set_env "$B" FRONTEND_URL "http://$HOST:5173"
set_env "$B" ADMIN_URL    "http://$HOST:5175"
set_env "$B" LOCAL_URLS   "http://$HOST:5173,http://$HOST:5175,http://$HOST:4000,http://localhost:5173,http://localhost:5175"
# Empty = the built website/admin call whatever address they were opened from (nginx forwards to the backend).
set_env "$APP_DIR/frontend/.env.local" VITE_API_BASE_URL ""
set_env "$APP_DIR/admin/.env.local" VITE_API_URL ""

# ---------- 5. install packages, load data, build ----------
echo ">> Installing app packages (a few minutes)"
for a in backend frontend admin; do (cd "$APP_DIR/$a" && npm ci --no-audit --no-fund); done
echo ">> Loading admin account and demo data"
(cd "$APP_DIR/backend" && node scripts/createAdmin.js && node scripts/seedDemoData.js)
echo ">> Building website and admin (production build)"
(cd "$APP_DIR/frontend" && npm run build)
(cd "$APP_DIR/admin" && npm run build)

# ---------- 6. backend as a service, website and admin served by nginx ----------
# older versions of this script ran Vite dev servers; remove them if present
sudo systemctl disable --now buildiq-frontend buildiq-admin 2>/dev/null || true
sudo rm -f /etc/systemd/system/buildiq-frontend.service /etc/systemd/system/buildiq-admin.service

echo ">> Installing nginx and publishing the builds"
sudo apt-get install -y nginx
sudo rm -f /etc/nginx/sites-enabled/default
sudo mkdir -p /var/www/buildiq/site /var/www/buildiq/admin
sudo rsync -a --delete "$APP_DIR/frontend/dist/" /var/www/buildiq/site/
sudo rsync -a --delete "$APP_DIR/admin/dist/" /var/www/buildiq/admin/
sudo tee /etc/nginx/conf.d/buildiq.conf >/dev/null <<'EOF'
map $http_upgrade $buildiq_conn { default upgrade; '' close; }
server {
  listen 5173;
  root /var/www/buildiq/site;
  index index.html;
  include /etc/nginx/buildiq-proxy.conf;
  location / { try_files $uri /index.html; }
}
server {
  listen 5175;
  root /var/www/buildiq/admin;
  index index.html;
  include /etc/nginx/buildiq-proxy.conf;
  location / { try_files $uri /index.html; }
}
EOF
sudo tee /etc/nginx/buildiq-proxy.conf >/dev/null <<'EOF'
location ~ ^/(api|health)(/|$) {
  proxy_pass http://127.0.0.1:4000;
  proxy_http_version 1.1;
  proxy_set_header Host $http_host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection $buildiq_conn;
  proxy_buffering off;
  proxy_read_timeout 300s;
}
EOF
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

sudo tee /etc/systemd/system/buildiq-backend.service >/dev/null <<EOF
[Unit]
Description=BuildIQ backend
After=network.target mongod.service
[Service]
User=$RUN_USER
WorkingDirectory=$APP_DIR/backend
Environment=PATH=$NODE_BIN_DIR:/usr/bin:/bin
ExecStart=$NODE_BIN_DIR/node server.js
Restart=always
[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable buildiq-backend
sudo systemctl restart buildiq-backend
sleep 6

echo
curl -s -m 5 "localhost:5173/health/server-info" && echo
echo "DONE. In the Azure firewall (NSG) allow ports 5173 and 5175 (4000 is not needed), then open:"
echo "  Website: http://$HOST:5173"
echo "  Admin:   http://$HOST:5175"
echo "  Demo user password: Demo@12345"
