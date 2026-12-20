# 2. Create the resource group

**Goal:** one folder that holds the network, the VMs and the load balancer.

**Slide step:** 2, Resource group. *One project, one folder. Delete the group and everything inside goes too.*

## 2.1 Create it in the portal

1. In the search box type **Resource groups** and open it.
2. Click **Create**.
3. **Basics** tab:
   - **Subscription:** the one you verified in guide 1.
   - **Resource group:** `rg-<yourname>-lab` (for example `rg-demo-lab`).
   - **Region:** the region your trainer announced (the slides use **Central India**).
4. **Tags** tab: leave empty, unless the customer has a tagging rule. Many firms enforce tags, so ask.
5. Click **Review + create**, then **Create**.

## 2.2 Or create it with the command line

In the Azure Cloud Shell (the `>_` icon at the top of the portal) or any terminal with the Azure CLI:

```sh
az group create --name rg-<yourname>-lab --location centralindia
```

## Notes

- Use **this one group for all three labs**. One delete at the end cleans everything, so nothing keeps billing.
- The group's region only says where its information is stored. Each resource picks its own region, so choose the **same region** for everything in this guide set.

## Check before moving on

- [ ] `rg-<yourname>-lab` shows in **Resource groups**
- [ ] I know which region I chose (write it down)

Next: [3. Virtual network and subnets](03-virtual-network-and-subnets.md)
