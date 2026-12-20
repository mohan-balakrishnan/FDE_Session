# 3. Create the virtual network and two subnets

**Goal:** one private network (`vnet-lab`) with two subnets: a **web** subnet for the VMs and a **data** subnet kept for a database.

**Slide step:** 3, Network. *Virtual network, subnet, firewall rules.* The slides use a `10.0.0.0/16` network with a web subnet `10.0.1.0/24` and a data subnet `10.0.2.0/24`.

## What you are building

```
vnet-lab  10.0.0.0/16        (the building)
 |- subnet-web   10.0.1.0/24 (one floor: vm1 and vm2 go here)
 `- subnet-data  10.0.2.0/24 (one floor: kept for a database later)
```

| Range | Size | Meaning |
| --- | --- | --- |
| `10.0.0.0/16` | about 65,000 addresses | the whole network |
| `10.0.1.0/24` | 256 addresses (5 are reserved by Azure) | one subnet |
| `10.0.1.4` | one address | one VM |

You do not need to do the maths. `/16` and `/24` only say how big.

> **Ask the customer:** which address range is free? If `10.0.0.0/16` already exists elsewhere in their company, pick another, so the networks do not clash.

## 3.1 Create the network

1. Search **Virtual networks** and open it, then click **Create**.
2. **Basics** tab:
   - **Subscription:** the same as before.
   - **Resource group:** `rg-<yourname>-lab`.
   - **Virtual network name:** `vnet-lab`.
   - **Region:** the **same** region as the resource group.
3. **Security** tab: leave everything off (Bastion, firewall, DDoS).
4. **IP addresses** tab:
   1. **IPv4 address space:** set it to `10.0.0.0/16`.
   2. There is a subnet called `default`. Click it, rename it to `subnet-web`, and set **Starting address** `10.0.1.0` with **Size** `/24`. Click **Save**.
   3. Click **+ Add a subnet**. Name it `subnet-data`, **Starting address** `10.0.2.0`, **Size** `/24`. Click **Add**.
5. **Tags** tab: leave empty (or the customer's tags).
6. Click **Review + create**, then **Create**.

## 3.2 Check the result

1. Open `vnet-lab`, then **Subnets**.
2. You should see exactly two subnets:

| Name | Address range | Available addresses |
| --- | --- | --- |
| `subnet-web` | `10.0.1.0/24` | 251 |
| `subnet-data` | `10.0.2.0/24` | 251 |

If you also see a `default` subnet, delete it: select it, then **Delete**.

## Notes

- The **firewall rules** (network security group) are created together with each VM in the next guide. You do not create them by hand here.
- Both VMs go in **`subnet-web`**. The load balancer needs them in the same network.

## Check before moving on

- [ ] `vnet-lab` exists with address space `10.0.0.0/16`
- [ ] It has two subnets: `subnet-web` and `subnet-data`

Next: [4. Create the virtual machines](04-create-virtual-machines.md)
