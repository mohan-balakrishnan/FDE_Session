# 1. Login to the Azure portal and verify the subscription

**Goal:** be signed in, and be sure you are working in the right subscription with enough permission and quota.

**Slide step:** 1, Plan. *Pick the subscription, region and names.*

## 1.1 Sign in

1. Open https://portal.azure.com in your browser.
2. Sign in with the account your trainer or customer gave you. A free account also works for the labs.
3. If asked, complete multi-factor sign-in.
4. You land on the **Home** page.

## 1.2 Check you are in the right subscription

1. In the top search box type **Subscriptions** and open it.
2. Find the subscription you must use. Check:
   - **Status** is **Active** (not Disabled or Expired).
   - The **Subscription name** matches what you were told to use.
3. If you see several subscriptions, note the name of the right one. You will pick it again in every "Create" form.

> **Rule:** the customer decides the subscription. Ask which one. Never use your personal subscription for customer work.

## 1.3 Check your permission

1. Open the subscription, then **Access control (IAM)**.
2. Click **View my access**.
3. You need **Owner** or **Contributor** to create resources. **Reader** is not enough.

If you only see Reader, ask the subscription owner to give you Contributor.

## 1.4 Check the quota for the VM size

1. Open the subscription, then **Usage + quotas**.
2. In the filter pick the **region** you will use, and search for **Standard B Family vCPUs** (or **Total Regional vCPUs**).
3. You need at least **4 free vCPUs** for two `Standard_B2s` VMs.

If the quota is full or the size is not offered in the region, try another size or another region. This is the "Size not available" fault from the slides.

### 1.4b If you do not have enough quota

Pick the **first fix that works**, in this order:

1. **Use a smaller or free-tier size.** The welcome page only needs 1 vCPU. Create the VMs as **`Standard_B1s`** (1 vCPU, 1 GB) instead of `Standard_B2s`. A free Azure account includes a free allowance of small Linux VMs (about 750 hours a month for 12 months, on sizes such as `Standard_B1s`, `Standard_B2pts_v2` and `Standard_B2ats_v2`). The offer changes over time, so check the **Free services** list on your account page.
   - The allowance is shared by all your VMs of that size. One VM running all month uses it up, so a second VM is paid from your free credit. For a lab that runs a few hours, the cost is small.
   - `Standard_B1s` is enough for the **Welcome to FDE page** and the load balancer demo. It is **not enough for BuildIQ**, which needs about 4 GB (`Standard_B2s`).
2. **Try another region.** Quota is per region, and some regions are full. Create everything (resource group, network, VMs) in the new region instead.
3. **Try another size family.** In **Usage + quotas** look for a family that shows free vCPUs, and pick a size from it in the VM wizard (use **See all sizes**).
4. **Ask for more quota.**
   1. Open the subscription, then **Usage + quotas**.
   2. Find the family (for example **Standard B Family vCPUs**) and click the **pencil** icon (or **Request adjustment**).
   3. Enter the new limit (for example `8`) and click **Submit**.
   4. Small requests are usually approved within minutes. You get a message in the portal.
5. **Free trial accounts can have hard limits.** If the request is refused, upgrade the subscription to **Pay-as-you-go** (Subscriptions, then **Upgrade**). You keep your remaining free credit and the free monthly services, and the quota limits rise.
6. **Still blocked?** Ask the subscription owner (the customer or your trainer) to raise the quota, or to give you another subscription.

If the VM wizard says **This size is currently unavailable in this region**, that is a capacity problem, not a quota problem. Choose another size or another region.

## 1.5 Check the resource providers (usually automatic)

1. Open the subscription, then **Resource providers**.
2. Check that **Microsoft.Compute** and **Microsoft.Network** show **Registered**.
3. If one shows **NotRegistered**, select it and click **Register**.

## Check before moving on

- [ ] I am signed in to portal.azure.com
- [ ] The subscription is Active and is the right one
- [ ] I have Owner or Contributor
- [ ] There are free vCPUs in my region, or I chose a smaller size or another region (1.4b)

Next: [2. Resource group](02-resource-group.md)
