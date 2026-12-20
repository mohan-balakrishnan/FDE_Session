# Azure deployment guide: from a blank subscription to a load-balanced app

Follow the files **in order**. Each one is a short, separate guide and ends with a check and a link to the next.

| # | Guide | What you do | Time |
| --- | --- | --- | --- |
| 1 | [Login and subscription](01-login-and-subscription.md) | Sign in to the Azure portal and check the subscription | 5 min |
| 2 | [Resource group](02-resource-group.md) | Create the one folder that holds everything | 3 min |
| 3 | [Virtual network and subnets](03-virtual-network-and-subnets.md) | 1 network with a web subnet and a data subnet | 5 min |
| 4 | [Create the virtual machines](04-create-virtual-machines.md) | Create `vm1` and `vm2`, then connect | 15 min |
| 5 | [Deploy the app](05-deploy-the-app.md) | Put the Welcome to FDE page on both VMs | 5 min |
| 6 | [Load balancer](06-load-balancer.md) | One address in front of both VMs, then a failover demo | 20 min |
| 7 | [Deploy BuildIQ](07-deploy-buildiq.md) | Optional: the full BuildIQ app (website, admin, API, database) on one VM | 15 min |
| 8 | [Clean up](08-clean-up.md) | Delete everything so nothing keeps billing | 2 min |

This follows the 8 steps of every deployment in the session slides: **Plan, Resource group, Network, Compute, Deploy, Open access, Verify, Tear down**.

## Names and values used in every guide

Replace `<yourname>` with your own name, in lowercase.

| Item | Value |
| --- | --- |
| Subscription | the one your trainer or customer gives you. Never your personal one for customer work |
| Region | the one your trainer announces (the slides use **Central India**) |
| Resource group | `rg-<yourname>-lab` |
| Virtual network | `vnet-lab`, address space `10.0.0.0/16` |
| Web subnet | `subnet-web`, `10.0.1.0/24` (the VMs go here) |
| Data subnet | `subnet-data`, `10.0.2.0/24` (kept for a database later) |
| Virtual machines | `vm1` and `vm2`, Ubuntu Server 24.04 LTS, size `Standard_B2s` (use `Standard_B1s` on a free account or if you have no quota) |
| VM user | `azureuser`, SSH key login |
| Ports to open | 22 (SSH, from your IP only) and 80 (web) |
| Load balancer | `lb-fde`, public IP `lb-fde-pip`, pool `pool-fde`, probe `probe-80`, rule `rule-80` |

## Before you start

- A computer with a browser and a terminal, or the Termius app (see the root `README.md`).
- Stuck on sign-in? Pair up with someone. Do not wait.
- **Use one resource group for everything.** One delete at the end cleans it all.

## Ask the customer first

From the slides: *Which subscription? Which region? Any naming or tags? Which network range? Who approves open ports? What is the cost limit?* Ask before you build, and use their answers in place of the values above.
