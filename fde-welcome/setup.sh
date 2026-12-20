#!/bin/bash
# FDE welcome page: installs nginx and serves a "Welcome to FDE" page.
# The top bar shows this machine's name, its local (private) IP and the public IP it was opened with.
# nginx fills these in on every request, so the same page is correct on any VM. No other software needed.
#
# This one file is everything: it contains the page too. Copy just setup.sh to the VM and run:   bash setup.sh
set -euo pipefail

echo ">> Installing nginx"
sudo apt-get update -y
sudo apt-get install -y nginx curl

echo ">> Publishing the page"
sudo mkdir -p /var/www/fde
sudo tee /var/www/fde/index.html >/dev/null <<'HTML'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Welcome to FDE</title>
<style>
  /* Colours: navy, amber and green from the FDE session slides; rounded cards, pill badge and mint hero from the BuildIQ site. */
  :root{--navy:#273F52;--amber:#F5B942;--green:#15C872;--green-deep:#009763;--ink:#111827;--muted:#5F6B76;--mint:#EAF7F2;--line:#D5DEE3}
  *{box-sizing:border-box}
  html,body{overflow-x:hidden}
  body{margin:0;min-height:100vh;display:flex;flex-direction:column;font-family:Poppins,Calibri,"Segoe UI",system-ui,-apple-system,sans-serif;color:var(--ink);background:#fff}

  /* top bar: which machine answered */
  .bar{background:var(--navy);color:#fff;padding:12px clamp(16px,4vw,48px)}
  .bar-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px 16px}
  .chip{display:flex;flex-direction:column;gap:2px;min-width:0;padding:8px 14px;border-left:3px solid var(--amber)}
  .chip small{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--amber);font-weight:600}
  .chip b{font-size:clamp(16px,2.4vw,20px);font-weight:600;overflow-wrap:anywhere}

  /* hero */
  .hero{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:clamp(32px,7vw,88px) clamp(16px,4vw,48px);
        background:radial-gradient(900px 420px at 50% -10%,#D6F5E6 0%,rgba(234,247,242,.6) 45%,#fff 100%)}
  .hero>div{width:100%;max-width:960px;min-width:0}
  .pill{display:inline-flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border:1px solid var(--line);border-radius:999px;background:#fff;
        box-shadow:0 2px 8px rgba(39,63,82,.06);font-size:14px;font-weight:500;color:var(--navy)}
  .pill i{font-style:normal;background:var(--green);color:#fff;border-radius:999px;padding:3px 12px;font-size:12px;font-weight:700;letter-spacing:.04em}
  h1{margin:22px 0 14px;font-size:clamp(38px,8vw,84px);line-height:1.05;font-weight:700;color:var(--navy);letter-spacing:-.02em}
  h1 span{color:var(--green)}
  .lead{margin:0 auto;max-width:640px;font-size:clamp(16px,2.2vw,20px);color:var(--muted);line-height:1.6}
  .cards{margin:clamp(28px,5vw,48px) auto 0;max-width:900px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;text-align:left}
  .card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 22px;box-shadow:0 6px 20px rgba(39,63,82,.07)}
  .card h3{margin:0 0 6px;font-size:18px;color:var(--navy)}
  .card h3:before{content:"";display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--green-deep);margin-right:10px}
  .card p{margin:0;font-size:15px;color:var(--muted);line-height:1.5}
  footer{text-align:center;padding:16px;color:var(--muted);font-size:13px;border-top:1px solid var(--line);background:#fff}
</style>
</head>
<body>
  <div class="bar"><div class="bar-in">
    <div class="chip"><small>Name</small><b>{{NAME}}</b></div>
    <div class="chip"><small>Local IP</small><b>{{LOCAL_IP}}</b></div>
    <div class="chip"><small>Public IP (this VM)</small><b>{{PUBLIC_IP}}</b></div>
    <div class="chip"><small>Opened via</small><b>{{OPENED_VIA}}</b></div>
  </div></div>

  <main class="hero"><div>
    <div class="pill"><i>LIVE</i>Forward Deployed Engineer Program</div>
    <h1>Welcome to <span>FDE</span></h1>
    <p class="lead">Your first app, running in the cloud. The bar above shows which machine is answering this page.</p>
    <div class="cards">
      <div class="card"><h3>Read it</h3><p>Understand the group, network, VM and rules.</p></div>
      <div class="card"><h3>Build it</h3><p>Create a small environment on your own.</p></div>
      <div class="card"><h3>Fix it</h3><p>Follow the path and find why a site will not open.</p></div>
    </div>
  </div></main>

  <footer>Served by nginx. Behind a load balancer, Name, Local IP and Public IP change with the VM that answers; Opened via stays the same.</footer>
</body>
</html>
HTML

echo ">> Detecting this VM's own public IP"
VM_PUB="$(curl -s -m 2 -H Metadata:true 'http://169.254.169.254/metadata/instance/network/interface/0/ipv4/ipAddress/0/publicIpAddress?api-version=2021-02-01&format=text' || true)"
[ -n "$VM_PUB" ] || VM_PUB="$(curl -s -m 4 https://api.ipify.org || true)"
case "$VM_PUB" in *[!0-9.]*|"") VM_PUB='$fde_opened_via' ;; esac   # not found: fall back to the address you opened

echo ">> Configuring nginx"
sudo tee /etc/nginx/conf.d/fde.conf >/dev/null <<'EOF'
# Only let plain host/IP characters into the page (the Host header comes from the visitor).
map $host $fde_opened_via {
  default "unknown";
  "~^[A-Za-z0-9.:\-\[\]]+$" $host;
}
server {
  listen 80 default_server;
  listen [::]:80 default_server;
  root /var/www/fde;
  index index.html;
  location / {
    sub_filter_once off;
    sub_filter '{{NAME}}'      '$hostname';
    sub_filter '{{LOCAL_IP}}'  '$server_addr';
    sub_filter '{{PUBLIC_IP}}'  '__VM_PUBLIC_IP__';
    sub_filter '{{OPENED_VIA}}' '$fde_opened_via';
    add_header Cache-Control "no-store";
    try_files $uri /index.html;
  }
}
EOF
sudo sed -i "s|__VM_PUBLIC_IP__|$VM_PUB|" /etc/nginx/conf.d/fde.conf
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx

# ---- what this machine looks like (the page shows the same values) ----
NAME="$(hostname)"
LOCAL_IP="$(hostname -I | awk '{print $1}')"
PUB="$VM_PUB"; case "$PUB" in '$'*) PUB="" ;; esac
echo
echo "DONE. This machine:"
echo "  Name:      $NAME"
echo "  Local IP:  $LOCAL_IP"
echo "  Public IP: ${PUB:-unknown}"
echo "Allow inbound port 80 in the Azure network security group, then open:  http://${PUB:-<your-public-ip>}/"
