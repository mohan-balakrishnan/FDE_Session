# 6. Load balancer: one address in front of both VMs

**Goal:** put two VMs behind **one address**, then show that the site survives a failure.

**Slide steps:** 6, Open access (public IP, port rules, load balancer) and 7, Verify. This is Lab 3 in the slides.

Show two VMs behind one address. Each VM runs the **Welcome to FDE** page. Its top bar shows who answered:

| Top bar field | Meaning |
| --- | --- |
| Name | the VM that answered (`vm1` or `vm2`) |
| Local IP | that VM's private address |
| Public IP (this VM) | that VM's own public address |
| Opened via | the address you typed in the browser (the load balancer's IP) |

```
Users --> Load balancer (one public IP) --> vm1  (nginx, port 80)
                                        \-> vm2  (nginx, port 80)
          a health probe checks both; traffic goes only to healthy VMs
```

**Time needed:** about 15 minutes to build, 5 minutes to demo.

## 6.0 Before you start

Check that guides 1 to 5 are done:

- [ ] `vm1` and `vm2` are **Running**, in `vnet-lab`, in `subnet-web` (guides 3 and 4)
- [ ] `http://<vm1-public-ip>/` shows **vm1**, and `http://<vm2-public-ip>/` shows **vm2** (guide 5)
- [ ] The resource group is `rg-<yourname>-lab` (guide 2)

---

## 6.1 Create the load balancer

Portal: search **Load balancers**, then click **Create**.

### 6.1.1 Basics tab
- **Resource group:** the same one as the VMs
- **Name:** `lb-fde`
- **Region:** the same as the VMs
- **SKU:** Standard
- **Type:** Public
- **Tier:** Regional

Click **Next: Frontend IP configuration**.

### 6.1.2 Frontend IP configuration tab
1. Click **+ Add a frontend IP configuration**. A panel opens on the right.
2. Fill in:
   - **Name:** `lb-fde-ip`
   - **IP version:** IPv4
   - **IP type:** IP address
   - **Gateway Load Balancer:** None
3. Under **Public IP address**, click **Create new**. A small panel opens:
   - **Name:** `lb-fde-pip`
   - **SKU:** Standard (already set)
   - **Tier:** Regional
   - **Assignment:** Static
   - Leave the zone and routing preference at their defaults.
   - Click **OK**.
4. Click **Add**. The frontend appears in the list.

This public IP is the one address everyone will use.

### 6.1.3 Backend pools tab
1. Click **+ Add a backend pool**. A panel opens on the right.
2. Fill in:
   - **Name:** `pool-fde`
   - **Virtual network:** the network that holds your two VMs
   - **Backend Pool Configuration:** NIC
   - **IP version:** IPv4
3. Under **Virtual machines**, click **+ Add**. Tick **both VMs** (`vm1` and `vm2`), then click **Add**.
4. Check that both VMs appear in the table with their private IPs.
5. Click **Save**.

If a VM is missing from the list, it is in a different virtual network or region.

### 6.1.4 Inbound rules tab
1. Click **+ Add a load balancing rule**. A panel opens on the right.
2. Fill in:
   - **Name:** `rule-80`
   - **IP version:** IPv4
   - **Frontend IP address:** `lb-fde-ip`
   - **Backend pool:** `pool-fde`
   - **Protocol:** TCP
   - **Port:** `80` (it starts as 0 and shows a red error until you change it)
   - **Backend port:** `80`
3. Next to **Health probe**, click **Create new**. A small panel opens:
   - **Name:** `probe-80`
   - **Protocol:** HTTP
   - **Port:** `80`
   - **Path:** `/`
   - **Interval:** 5 seconds
   - Click **Save**.
4. Back in the rule panel, set:
   - **Session persistence:** None
   - **Idle timeout:** 4 (leave it)
   - **Enable TCP Reset** and **Enable Floating IP:** leave unticked
   - **Outbound SNAT:** leave the recommended option
5. Click **Save**.

### 6.1.5 Finish
1. **Outbound rules** and **Tags** tabs: leave empty.
2. Click **Review + create**, then **Create**.
3. Wait for "Your deployment is complete".

---

## 6.2 Allow port 80 on both VMs

A Standard load balancer blocks traffic until the VMs' network security group allows it. Do this on **each** VM.

1. Open the VM, then **Networking**, then **Network settings**.
2. Click **Create port rule**, then **Inbound port rule**.
3. Set:
   - **Destination port ranges:** `80`
   - **Protocol:** TCP
   - **Action:** Allow
   - **Priority:** `310`
   - **Name:** `allow-http-80`
4. Click **Add**.

Do not delete the default rule `AllowAzureLoadBalancerInBound`. It lets the health probe through.

---

## 6.3 Check that both VMs are healthy

1. Open `lb-fde`, then **Backend pools**, then `pool-fde`. Both VMs must be listed.
2. Open `lb-fde`, then **Insights** (under Monitoring). Each VM shows **green** when the probe passes.
   Or open **Metrics**, choose **Health Probe Status**, and look for 100.
3. This can take about a minute after you create the rule. Wait, then refresh.

If a VM stays red, open its own public IP. If the page does not load, nginx is not running. On that VM run `sudo systemctl status nginx`.

---

## 6.4 Show the load balancing

1. Open `lb-fde`, then **Frontend IP configuration**, and copy the public IP.
2. Open `http://<load-balancer-ip>/` in a browser. The top bar shows one VM. **Opened via** is the load balancer's IP.
3. Show that both VMs answer. Run this on your computer:
   ```sh
   for i in 1 2 3 4 5 6 7 8; do curl -s http://<load-balancer-ip>/ | grep "<b>" | head -1; done
   ```
   The Name changes between `vm1` and `vm2`.
   In a browser, use a **private window**, or a hard refresh (Cmd + Shift + R on Mac, Ctrl + F5 on Windows).

### Why one VM can answer several times in a row
This is normal. The load balancer does not alternate strictly. For each **new connection** it picks a VM using a hash of the connection details, so the choice is random. A browser also reuses one connection for repeated refreshes, so they all go to the same VM. Over many requests the split comes out roughly even.

---

## 6.5 Show that the site survives a failure

**Before you start:** show that both `vm1` and `vm2` answer (6.4).

> **Careful on vm1:** the BuildIQ website and admin on vm1 are also served by nginx. Stopping nginx on vm1 takes them down (ports 5173 and 5175) until you start it again.

1. Connect to **vm1** (Termius, or `ssh -i <key.pem> azureuser@<vm1-public-ip>`).
2. Stop the web server:
   ```sh
   sudo systemctl stop nginx
   ```
3. **Wait 15 to 20 seconds.** The load balancer probes every 5 seconds and marks a VM unhealthy after 2 failed probes.
4. Refresh `http://<load-balancer-ip>/` several times, or run the curl loop from 6.4.
   **Every answer is now `vm2`.** The site never went down.
5. In the portal open `lb-fde`, then **Insights**. vm1 is red and vm2 is green.
6. Open `http://<vm1-public-ip>/` directly. It does not answer. That is the failed machine.
7. **Bring vm1 back:**
   ```sh
   sudo systemctl start nginx
   ```
   After about 10 seconds the probe passes again and both VMs answer. BuildIQ on vm1 is back too.

**What to say:** one VM failed and users saw no outage. The health probe took the failed VM out of rotation and sent everything to the healthy one. When it recovered, it was added back automatically.

Optional, for more effect: stop vm1 in the portal instead (**Virtual machines**, `vm1`, **Stop**). It takes a minute or two to be marked down. Start it again afterwards.

---

## 6.6 Common problems

| Problem | Fix |
| --- | --- |
| The load balancer address times out | Port 80 is not allowed on the VMs (6.2), or the VMs are not in the backend pool (6.1.3). |
| Both VMs show unhealthy | The probe must be HTTP, port 80, path `/`. Check nginx runs on each VM. |
| The backend pool shows 0 VMs | Open `pool-fde`, click **+ Add** under Virtual machines, tick both VMs, then **Save**. |
| A VM is missing from the "add" list | It is in a different virtual network or region than the load balancer. |
| Always the same VM answers | The browser keeps one connection. Use the curl loop or a private window. |
| Probe takes long to turn green | Wait about a minute after saving. |
| `apt install` fails on a VM after the load balancer is created | That VM has no public IP of its own. Not needed once the VMs are set up. |

---

## 6.7 Done

You now have one load balancer address, two VMs, a health probe, and a failover demo.

Next: [7. Deploy BuildIQ](07-deploy-buildiq.md) (optional, a bigger app on one VM), or go straight to [8. Clean up](08-clean-up.md).
