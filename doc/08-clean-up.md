# 8. Clean up (tear down)

**Goal:** delete everything you created, so nothing keeps billing.

**Slide step:** 8, Tear down. *Delete the group when finished.* A forgotten VM keeps costing money. A Standard public IP and a load balancer also cost money while they exist.

> **Ask the customer:** who signs off before we remove it? On a customer project, get a yes before you delete.

Because everything is in **one resource group**, you only need **one delete**.

## 7.1 Delete in the portal

1. Search **Resource groups** and open it.
2. Click your group, `rg-<yourname>-lab`.
3. Look at the list of resources once, to be sure it is the right group (network, two VMs, load balancer, public IPs, and BuildIQ if you deployed it).
4. Click **Delete resource group**.
5. Type the **group name** to confirm.
6. Click **Delete**.
7. Wait a few minutes.

## 7.2 Or delete with one command

```sh
az group delete --name rg-<yourname>-lab --yes
```

## 7.3 Check it is gone

1. Go back to **Resource groups**. Your group is no longer listed.
2. Search **Virtual machines**, **Load balancers** and **Public IP addresses**. Each list is empty (or has none of your resources).
3. Optional: open **Cost Management** later to confirm the cost stops growing.

## Also remove from your own computer

- The downloaded `.pem` key file, if you will not reuse it.
- The line for the old VM address in `~/.ssh/known_hosts`, if you want a clean start next time.

## Check

- [ ] The resource group is gone
- [ ] No VM, load balancer or public IP of mine remains

You have now done every step: **Plan, Resource group, Network, Compute, Deploy, Open access, Verify, Tear down.**
