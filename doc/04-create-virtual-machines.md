# 4. Create the virtual machines (`vm1` and `vm2`)

**Goal:** two small Linux VMs in `subnet-web`, reachable by SSH from your computer.

**Slide step:** 4, Compute. *Create the VM: size, image, disk.* The slides say: smallest size that works, Linux, SSH from your IP only.

> **Ask the customer:** which VM size and operating system are approved? Use their answer in place of the values below.

Do the whole guide **once for `vm1`**, then repeat it for **`vm2`**. Only the name changes.

## 4.1 Start the wizard

1. Search **Virtual machines** and open it.
2. Click **Create**, then **Azure virtual machine**.

## 4.2 Basics tab

| Field | Value |
| --- | --- |
| Subscription | the one from guide 1 |
| Resource group | `rg-<yourname>-lab` |
| Virtual machine name | `vm1` (then `vm2`) |
| Region | the **same** region as the network |
| Availability options | No infrastructure redundancy required |
| Security type | Standard |
| Image | **Ubuntu Server 24.04 LTS - x64 Gen2** |
| VM architecture | x64 |
| Size | **Standard_B2s** (2 vCPU, 4 GB). If you have no quota, or you use a free account, pick **Standard_B1s** (1 vCPU, 1 GB). It is enough for the Welcome page. See guide 1, section 1.4b |
| Authentication type | **SSH public key** |
| Username | `azureuser` |
| SSH public key source | **Generate new key pair** |
| Key pair name | `vm-key` (the same key can be used for both VMs, see the note below) |
| Public inbound ports | **Allow selected ports** |
| Select inbound ports | **SSH (22)** and **HTTP (80)** |

The VM name becomes the machine's own name, which the Welcome page shows. That is why we name them `vm1` and `vm2`.

**Using one key for both VMs:** for `vm2`, choose **Use existing key stored in Azure** and pick `vm-key`. Then you keep a single `.pem` file for both.

## 4.3 Disks tab

| Field | Value |
| --- | --- |
| OS disk type | **Standard SSD** (the cheapest that is fast enough) |
| Delete with VM | ticked (so deleting the VM removes its disk) |

Leave the rest as it is.

## 4.4 Networking tab

| Field | Value |
| --- | --- |
| Virtual network | `vnet-lab` |
| Subnet | **`subnet-web`** (10.0.1.0/24) |
| Public IP | **Create new** (leave the defaults, Standard SKU) |
| NIC network security group | **Basic** |
| Public inbound ports | **Allow selected ports**, **SSH (22)** and **HTTP (80)** |
| Delete public IP and NIC when VM is deleted | ticked |
| Load balancing options | **None** (you add the load balancer in guide 6) |

## 4.5 Management, Monitoring, Advanced, Tags

Leave everything as it is. Add tags only if the customer requires them.

## 4.6 Review and create

1. Click **Review + create**. Wait for **Validation passed**.
2. Check the price shown. Choose the smallest size that works, since a bigger size costs more per hour.
3. Click **Create**.
4. A box asks **Generate new key pair**. Click **Download private key and create resource**.
5. A `.pem` file downloads. **Keep it safe.** You cannot download it again, and it is the only way to log in.
6. Wait for **Your deployment is complete**, then click **Go to resource**.
7. Copy the **Public IP address** from the VM's Overview page.

**Now repeat from 4.1 for `vm2`.**

## 4.7 Lock SSH to your own IP only (recommended)

The slides say SSH should be allowed **only from your IP**. Do this on each VM:

1. Open the VM, then **Networking**, then **Network settings**.
2. In the inbound rules, open the **SSH** rule (port 22).
3. Change **Source** from **Any** to **My IP address**.
4. Click **Save**.

Leave the HTTP (port 80) rule open to **Any**, so the site can be reached.

If your home or office IP changes, SSH will stop working. Edit this rule again with the new address.

## 4.8 Connect to the VM

**Fix the key file permissions first** (SSH refuses a key that other users can read):

- Mac or Linux: `chmod 600 <key.pem>`
- Windows (PowerShell):
  ```powershell
  icacls .\<key.pem> /inheritance:r
  icacls .\<key.pem> /grant:r "$($env:USERNAME):R"
  ```

**Connect:**
```sh
ssh -i <key.pem> azureuser@<vm-public-ip>
```
Type `yes` the first time. You should see a prompt like `azureuser@vm1:~$`. Type `exit` to leave.

Prefer clicking? Use the Termius app. See the root `README.md`, section 1b.

## 4.9 Check the result

The portal should show, in `rg-<yourname>-lab`:

| Resource | Type |
| --- | --- |
| `vnet-lab` | Virtual network |
| `vm1`, `vm2` | Virtual machine, status **Running** |
| `vm1-nsg`-style names | Network security group (one per VM) |
| `vm1-ip`-style names | Public IP address (one per VM) |
| network interfaces and disks | one each per VM |

## Check before moving on

- [ ] `vm1` and `vm2` both show **Running**
- [ ] Both are in `vnet-lab`, in `subnet-web`
- [ ] I have the `.pem` key and the public IP of each VM
- [ ] I can SSH into each VM

## If something goes wrong

| Problem | Fix |
| --- | --- |
| Size not available in this region | Try another size or another region (the "Size not available" fault from the slides). |
| SSH: `UNPROTECTED PRIVATE KEY FILE` | Fix the key permissions (see 4.8). |
| SSH: `Permission denied (publickey)` | Wrong key or user name. The user is `azureuser`. |
| SSH: `Connection timed out` | Port 22 is blocked, your IP changed, or the VM is stopped. Check the SSH rule and the VM status. |

Next: [5. Deploy the app](05-deploy-the-app.md)
