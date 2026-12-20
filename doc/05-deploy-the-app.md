# 5. Deploy the app (Welcome to FDE page) on both VMs

**Goal:** both VMs serve the same **Welcome to FDE** page on port 80. The top bar shows which VM answered.

**Slide steps:** 5, Deploy. *Install and start the application.* 6, Open access. 7, Verify.

> **Ask the customer:** how does the code reach the machine? Here we copy one setup file and run it.

The app is one file, `fde-welcome/setup.sh`. It installs nginx, writes the page and starts it. It is safe to run again.

Do these steps on **`vm1`**, then on **`vm2`**.

## 5.1 Copy the setup file to the VM

**Termius (click):** open the **SFTP** tab, pick the VM, and drag `fde-welcome/setup.sh` into the VM's home folder.

**Command line:**
```sh
scp -i <key.pem> fde-welcome/setup.sh azureuser@<vm-public-ip>:~/
```

## 5.2 Run it on the VM

Connect to the VM (see guide 4, step 4.8), then run:
```sh
bash setup.sh
```

It takes about a minute. At the end it prints what it found:
```
DONE. This machine:
  Name:      vm1
  Local IP:  10.0.1.4
  Public IP: 20.x.x.x
```

## 5.3 Check that port 80 is open

The VM's firewall (network security group) must allow port 80. If you ticked **HTTP (80)** while creating the VM, it does. If not:

1. Open the VM, then **Networking**, then **Network settings**.
2. Click **Create port rule**, then **Inbound port rule**.
3. Set **Destination port ranges** `80`, **Protocol** TCP, **Action** Allow, **Priority** `310`, **Name** `allow-http-80`.
4. Click **Add**.

## 5.4 Verify

1. Open `http://<vm-public-ip>/` in your browser.
2. You see **Welcome to FDE**. The top bar shows:

| Field | What it shows |
| --- | --- |
| Name | `vm1` (or `vm2`) |
| Local IP | the VM's private address in `10.0.1.x` |
| Public IP (this VM) | the VM's own public address |
| Opened via | the address you typed |

3. Repeat for `vm2` and check that it shows `vm2` and a different Local IP.

## Check before moving on

- [ ] `http://<vm1-public-ip>/` shows `vm1`
- [ ] `http://<vm2-public-ip>/` shows `vm2`

## If something goes wrong

| Problem | Fix |
| --- | --- |
| The page does not open from your browser | Port 80 is not allowed (see 5.3), or the VM is stopped. |
| `bash: setup.sh: No such file` | You are in a different folder. Run `ls` and `cd` to where you copied it. |
| Page shows `::1` or `localhost` | You opened it from the VM itself. Open it by the public IP from your own computer. |
| Port 80 is already in use | Another web server runs on the VM. Stop it, then run `bash setup.sh` again. |
| The name shows the wrong text | Set it with `sudo hostnamectl set-hostname vm1`, then run `sudo systemctl restart nginx`. |

Next: [6. Load balancer](06-load-balancer.md)
