# Looply

> Stamp cards for Indian cafes, salons and bakeries that live on the customer's phone, with no app to install. **Demo: [heetsanghvvii.github.io/looply](https://heetsanghvvii.github.io/looply/)** · **[Read the PRD](docs/PRD.md)** · **[Business plan](docs/Business_Plan.pdf)**
>
> Product by [Heet Sanghvi](https://github.com/heetsanghvvii), Product Manager.
>
> **Status:** prototype. Every business, customer and number in the demo is made up. There are no real users yet.

![Owner's view of a made-up cafe: customers, stamps, rewards and how many came back within 30 days](docs/screenshots/overview.png)

| Customer's card | Staff terminal |
|---|---|
| <img src="docs/screenshots/customer-card.png" width="300" alt="A full stamp card on a phone, with a free coffee ready to claim"> | <img src="docs/screenshots/terminal.png" width="300" alt="Staff terminal after adding a stamp"> |

## The product thinking

Short version below. Scope cuts, unit economics, risks and roadmap are in the [PRD](docs/PRD.md). All money figures are assumptions, not results.

| | |
|---|---|
| **Problem** | Paper stamp cards get lost, and the owner never learns who came back. |
| **Users** | The owner who pays, the staff who have seconds at the counter, and the customer who won't install an app for one cafe. |
| **Insight** | Most Indian phones are Android, so the web card is the default. Apple Wallet is a bonus and Google Wallet is on the roadmap. |
| **Scope call** | Join, stamp, redeem, and one number that matters: who came back within 30 days. No points, tiers, payments or marketplace. |
| **Business** | Assumed ₹799 per outlet a month (Starter) or ₹1,499 with win-back (Growth). About 5 extra visits a month cover Starter, before the cost of free rewards. |
| **AI** | None in v1, on purpose: a stamp count must be exact. Later, AI can spot regulars who are drifting away and draft an offer. The owner approves it before it goes out. |
| **Kill criterion** | If fewer than 30% of pilot customers return for a second stamp within 30 days, stop or rethink. |

## Try it in a minute

1. In **Business**, open the **Terminal**, pick Diya Sharma and redeem their full card.
2. Switch to **Customer** to see the card change, then choose **Join as new**.
3. Go back to the terminal and type the new card's code to add a stamp.

**What works:** joining, stamps, rewards, the activity log, and the QR codes and links.

**What doesn't yet:** data stays in one browser, so a card made on your phone won't show up on your laptop. Staff type the card code; there is no camera scanner. PINs and staff roles are not enforced. Apple Wallet is off in the demo and has not been tested with real Apple certificates.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000, with the optional wallet server
npm run build:pages  # the static demo, built for /looply/
```

No keys or accounts needed. React, TypeScript, Vite and a small Express server.

- [Apple Wallet setup](docs/APPLE_WALLET.md)
- [Database schema](src/lib/schema.sql): Postgres, designed but not connected
