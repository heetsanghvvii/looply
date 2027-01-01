# PRD: Looply

**Owner:** Heet Sanghvi (Product) · **Status:** Prototype with made-up data, no real users · **Demo:** [heetsanghvvii.github.io/looply](https://heetsanghvvii.github.io/looply/)

Every price, cost and rate here is an **assumption** to be tested. None is a result.

## 1. Problem

Small cafes, salons and bakeries live on repeat visits, but most can't see them.

- Paper stamp cards get lost or left at home.
- The owner can't tell who came back, who stopped coming, or whether the free coffee paid for itself.
- An own-brand app is costly to build, and few people will install one for a single cafe.

## 2. Users

| Persona | Job to be done |
|---|---|
| **Owner** (pays) | "Show me whether customers come back, and help me bring back the ones who stopped." |
| **Counter staff** (uses it most) | "Let me add a stamp in a few seconds while there's a queue." |
| **Customer** | "Give me my free coffee without another app or another card." |

First market: single-outlet and small-chain cafes, salons and bakeries in Mumbai, where customers can visit at least once a month.

## 3. Key insight

Most Indian phones are Android. A product built around Apple Wallet would leave out most customers at the counter.

So the **web card is the default**: scan, type a name, done, on any phone. Apple Wallet is a bonus for iPhone users, and Google Wallet is on the roadmap.

## 4. Solution (v1 scope)

| Step | What happens |
|---|---|
| **Join** | The customer scans the counter QR, types a name, and gets a card. Phone number is optional. |
| **Stamp** | Staff find the customer by card code or name and add a stamp. |
| **Redeem** | When the card is full, staff redeem the reward. Extra stamps carry over. |
| **See** | The owner sees cards, stamps, rewards, and how many customers came back within 30 days. |
| **Trust** | Every stamp and reward is logged with the staff member's name. |

### What the prototype covers

All five steps work in one browser. Still to build before a pilot: a shared database, sign-in, PIN checks and role limits. A database schema is written but not connected.

## 5. Out of scope (and why)

| Cut | Reason |
|---|---|
| Native app | The install is the problem being solved |
| Points, tiers and cashback | Harder for staff to explain. "Buy 6, get 1 free" needs no training |
| Payments and billing integration | Slow to build for each system. v1 must work next to any till |
| A marketplace of shops | Shops want their own regulars back, not a page that also shows rivals |
| Bulk SMS or WhatsApp campaigns | Costs money per message and can turn into spam. Win-back comes after repeat visits are proven |
| AI | See section 7 |

## 6. Business model

A monthly fee per outlet. Customers never pay.

| Plan | Price (assumed) | For |
|---|---|---|
| **Starter** | ₹799 per outlet a month | Stamp cards, terminal, counter QR and reports |
| **Growth** | ₹1,499 per outlet a month | Starter plus win-back (planned, not built) |

### Does it pay for the shop?

| Assumption | Value |
|---|---|
| Average bill | ₹300 |
| Margin | 60% |
| Earned per visit | ₹180 |
| **Extra visits to cover Starter** | **About 5 a month** (₹799 ÷ ₹180 = 4.4) |

This leaves out the cost of the free rewards, so the true number is higher. It also counts only visits that would not have happened anyway, which a pilot has to prove.

### Does it pay for Looply?

| Assumption | Value |
|---|---|
| Plan mix | 80% Starter, 20% Growth |
| Average revenue per outlet | About ₹939 a month |
| Variable cost | About ₹169 (2% payment fee plus ₹150 hosting and support) |
| Contribution | About ₹770 a month, or 82% |
| Churn | 5% a month, so an outlet stays about 20 months |
| Lifetime contribution | About ₹15,400 |
| **Target cost to win an outlet** | **₹5,100 or less**, a third of lifetime contribution |

At ₹5,100 an outlet pays back in about 7 months. That is too little for a large field sales team, so growth has to come from referrals and dense neighbourhoods. Churn matters most: at 10% a month, lifetime contribution halves.

## 7. AI lens

**v1 uses no AI, on purpose.** A stamp is a small promise between a shop and its customer. The count must be exact, and simple arithmetic does that better and cheaper than a model.

**Where AI fits later:** win-back, in the Growth plan.

| Step | Who does it |
|---|---|
| Spot regulars who have gone quiet compared with their own usual gap | Start with a simple rule. Use a model only if it beats the rule |
| Draft a short offer in the shop's tone | AI |
| Approve, edit or reject it | The owner, every time |
| Change a stamp balance or give a reward | Never AI |

Before launch, test the spotting against past visits: of the customers flagged, how many really had stopped coming? Afterwards, hold back a small group that gets no message, to see if the offer caused the return.

## 8. Success metrics

Targets and definitions only. There are no results yet.

| Type | Metric |
|---|---|
| **North star** | Share of new customers who get a second stamp within 30 days |
| Activation | Share of outlets that give 20 or more stamps in their first week |
| Counter speed | Time from finding the customer to the stamp being saved |
| Value to the owner | Share of earned rewards that are claimed; visits per customer per month |
| Business | Monthly outlet churn; cost to win an outlet |
| Guardrail | Stamps disputed or corrected, per 1,000 given |

**Kill criterion:** if fewer than 30% of pilot customers return for a second stamp within 30 days, stop or rethink.

## 9. Risks

| Risk | Response |
|---|---|
| Staff skip it when busy | Keep a stamp to a few seconds. Watch stamps per outlet per day |
| Rewards go to people who would have come anyway | Compare with the outlet's visits before the pilot, not only with card holders |
| Staff give friends free stamps | Every stamp carries a name. Add PINs and a daily limit before a pilot |
| Customers lose the web link | Add to home screen now, Google Wallet and phone recovery later |
| Personal data | Ask for a name only and keep phone optional. Get clear consent before any message, and review against India's data protection law before a pilot |
| Owners already use a free loyalty feature in their billing system | Sell on no-app joining and clear return numbers. If that isn't enough, rethink the price |

## 10. Roadmap

1. **Pilot-ready:** shared database, owner sign-in, staff PINs, camera scanning.
2. **Pilot:** a few outlets in one neighbourhood, measured against the kill criterion.
3. **Google Wallet**, then Apple Wallet tested with real certificates.
4. **Win-back:** rule-based list first, then AI-drafted offers the owner approves.
5. **Billing system links**, if owners ask for them.

## 11. Open questions

- Will an owner pay ₹799 a month for something paper does for almost nothing?
- Is a second stamp in 30 days a fair test for salons, where a normal gap may be longer?
- Who should buy first: the single cafe, or a chain with 5 to 10 outlets?
- Does asking for a phone number at joining cost more sign-ups than it is worth?
