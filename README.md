<p align="center">
  <img src="app/public/brand/glasshouse-logo-full.png" alt="GlassHouse logo" height="80" />
</p>

<h1 align="center">GlassHouse — Loans You Can See Through</h1>

<p align="center">
  <b>Home and vehicle loans on Solana that anyone can audit, where the platform's own capital takes the first loss.</b>
</p>

<p align="center">
  Borrowers who earn in USDC apply for a home or car loan, verified investors fund it from a shared pool, and every rule a bank keeps in its back office runs inside one Anchor program on Solana devnet.<br/>
  Every loan is its own public account under a pseudonym. Every loss follows a fixed order that anyone can watch.
</p>

<p align="center">
  <a href="https://glasshouse0.netlify.app">Live Demo</a> ·
  <a href="#run-locally">Run Locally</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#stress-test">Stress Test</a> ·
  <a href="#trust-model-and-scope">Scope</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Solana-Devnet-9945FF?style=flat-square&logo=solana" alt="Solana Devnet" />
  <img src="https://img.shields.io/badge/Anchor-0.32.1-512da8?style=flat-square" alt="Anchor 0.32.1" />
  <img src="https://img.shields.io/badge/Rust-SBPF_v0-000000?style=flat-square&logo=rust" alt="Rust" />
  <img src="https://img.shields.io/badge/Next.js_16-React_19-000000?style=flat-square&logo=nextdotjs" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/USDC-mock_(6_decimals)-2775ca?style=flat-square" alt="USDC" />
  <img src="https://img.shields.io/badge/Firecrawl-listing_finder-ff6b35?style=flat-square" alt="Firecrawl" />
  <img src="https://img.shields.io/badge/Tests-51_Rust_·_143_LiteSVM_·_63_localnet-2ea44f?style=flat-square" alt="Tests" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="MIT" />
</p>

|  |  |
|---|---|
| **Live demo** | https://glasshouse0.netlify.app (reads the devnet program) |
| **Demo video** (under 3 min) | [Watch on YouTube](https://youtu.be/jzNA6w_HCBY) |
| **Program (Solana devnet)** | [`HLKhCx1dFCCH3oTaaQEBEXZ5PShftueTFTEmKVZFyrP2`](https://explorer.solana.com/address/HLKhCx1dFCCH3oTaaQEBEXZ5PShftueTFTEmKVZFyrP2?cluster=devnet) |
| **Hackathon** | Dev3pack Global, 27–29 November 2026 |
| **Status** | Prototype on devnet with mock USDC. Not audited. Do not use with real funds. |

[![GlassHouse landing page, click to watch the demo video](docs/screenshots/00-landing.png)](https://youtu.be/jzNA6w_HCBY)

---

## The problem

People who earn in USDC in dollarized economies often cannot borrow against a home or a car: local banks do not count that income. Investors who would fund them have no way to see what they are funding.

| Friction | What it causes |
| --- | --- |
| **Invisible income** | A remote developer paid in USDC has a real, steady income, but it never shows up on the payslips and bank statements a local lender checks. |
| **Opaque lending** | Investors see a pool total, not the loans behind it. Terms, late payments and losses stay in the lender's back office. |
| **Rules that bend** | Down payment limits, loan-to-value caps and lending brakes are internal policy. They can be relaxed quietly, which is how 2008 happened. |
| **Losses land on investors first** | The originator can pass the risk on. Nobody with skin in the game stands between a bad loan and the investor. |

---

## The GlassHouse solution

GlassHouse is a working credit protocol where **the income, the loan and the repayment are in the same currency, and the rules are code that anyone can read**.

- Borrowers who earn in USDC borrow in USDC and repay in USDC. There is no FX mismatch.
- Every loan is its own public account with its terms, payments and status, under a pseudonym. Names, addresses and income never go on-chain.
- The program enforces the minimum down payment, the loan-to-value cap, a 10% liquidity buffer, two lending brakes and a fixed loss order.
- The platform's own **first-loss vault** pays before any investor. A bad loan costs us first.
- Two isolated pools, house and vehicle, run from the same code. A default in one can never touch the other.

> **GlassHouse does not ask investors to trust a lender's back office. It puts the back office on-chain, in public.**

### Traditional lender vs. GlassHouse

| | Traditional lender | GlassHouse |
| --- | --- | --- |
| **Income check** | Local payslips and bank statements; USDC income does not count. | The underwriter checks USDC income off-chain; the loan is in the same currency. |
| **Visibility** | Investors see a pool total at best. | Every loan is a public account: terms, payments, status, under a pseudonym. |
| **Rules** | Internal policy, changeable at will. | Fixed per pool at creation and enforced by the program. Parameters are immutable. |
| **Seller payment** | Funds can move before the title is secure. | Money waits in a per-loan escrow; the seller is paid only after the title agent confirms. |
| **Who loses first** | Often the investor. | Borrower collateral → sale proceeds → **platform first-loss vault** → reserve → investors. |
| **Lending in a downturn** | Continues until someone decides to stop. | Stops by itself when late loans pass 10% of outstanding principal. |

```mermaid
flowchart LR
    I["Investors<br/>deposit USDC"] --> P["Pool vault<br/>shares minted at NAV"]
    B["Borrower + seller<br/>sign apply_loan"] --> E["Loan escrow<br/>down payment + fee + collateral"]
    U["Underwriter<br/>approve_loan"] --> F{"fund_loan<br/>permissionless checks"}
    P --> F
    F --> E
    T["Title agent<br/>confirm_title"] --> S["Seller paid<br/>loan Active"]
    E --> S
    S --> R["Monthly repay<br/>interest grows the pool"]
    R --> P
```

---

## How a loan works

### 01 — Pool setup

The platform creates a pool with `create_pool` and funds its first-loss vault with `fund_first_loss`. Investors `deposit` USDC and receive pool shares at the current share price.

### 02 — Budget and listing

The borrower enters income and savings in the listing finder. The maximum price is calculated **in the browser**; income and savings are never sent to our server or to Firecrawl. Homes in Panama City come live from one source through Firecrawl; cars use labelled sample data.

### 03 — Application

The borrower and the seller **both sign** `apply_loan` (they must be different wallets). The down payment, a 1% origination fee and three instalments of collateral go into two escrows.

### 04 — Approval

The underwriter calls `approve_loan` with `Approve` or `Reject`. Approve records the appraisal, salted document hashes, a city-level region code and a value band, and requires `principal <= max_ltv × min(price, appraised_value)`. Reject refunds the borrower in full.

### 05 — Funding

`fund_loan` is **permissionless**: every condition is checked on-chain and money only moves from the pool vault into that loan's escrow. It enforces a 10% liquidity buffer, a late-ratio brake (late and defaulted principal at most 10% of outstanding), a reserve brake (0.25%) and the first-loss rule (first-loss vault at least 5% of outstanding principal plus the new loan).

### 06 — Title

The title agent calls `confirm_title` before the deadline: the seller is paid, half of the fee goes to the reserve and half to the platform, and the loan becomes `Active`. After the deadline anyone can call `cancel_funding` and the borrower is refunded in full.

### 07 — Repayment and lateness

`repay` splits each instalment into interest and principal; interest is shared between the pool, the platform and the reserve. `payoff` closes a loan early with no penalty. `crank_loan` is permissionless and idempotent: loan status is derived from the Solana Clock, so lateness is recorded without any trusted keeper. At `Late2` part of the collateral is applied to the debt.

### 08 — Default, recovery and withdrawals

A defaulted loan is resolved by `record_recovery`, which applies the sale proceeds to the loss order. Investors leave through `request_withdraw`, a FIFO queue; `process_withdrawals` pays up to three requests per transaction at the NAV of that moment, from idle cash only.

```mermaid
stateDiagram-v2
    [*] --> Pending: apply_loan (borrower + seller)
    Pending --> Approved: approve_loan (Approve)
    Pending --> Rejected: approve_loan (Reject), full refund
    Approved --> Funded: fund_loan (anyone)
    Funded --> Active: confirm_title (title agent)
    Funded --> Cancelled: cancel_funding after deadline, full refund
    Active --> Late1: crank_loan
    Late1 --> Late2: crank_loan
    Late1 --> Active: repay
    Late2 --> Active: repay
    Late2 --> Defaulted: crank_loan
    Defaulted --> Recovered: record_recovery
    Active --> PaidOff: payoff or last repay
```

### Reference numbers (locked in tests)

| | House | Vehicle |
| --- | --- | --- |
| Loan | 70,000 at 7% for 240 months | 12,000 at 9% for 60 months |
| Monthly instalment | **542.71** | **249.10** |
| First-month interest | 408.33 | 90.00 |
| Cash at closing | 30,000 + 700 fee + 1,628 collateral = **32,328** | 8,000 + 120 + 747 = **8,867** |

---

## Product surface

GlassHouse is more than a deposit button. Every page reads the same program state:

| Page | What it shows | Connection |
| --- | --- | --- |
| **Landing** (`/`) | The five-step flow and the live home-pool loss stack | Loss bars are the pool as it stands now, not an illustration |
| **Listing finder** (`/finder`) | Maximum price from income and savings, then listings under it | Math runs in the browser; Firecrawl fetches one public listing page server-side |
| **Apply** (`/apply`) | Down payment slider, affordability bar (35% of free income), full cost card with effective annual cost | Signs `apply_loan`; creates the seller's co-sign link |
| **Co-sign** (`/cosign`) | The terms the seller is signing; the seller pays nothing | Seller's signature on `apply_loan` |
| **Loans** (`/transparency`) | Every loan with pseudonymous id, region, value band, LTV and status; totals; the loss stack | Read from loan accounts through the Anchor IDL |
| **Loan detail** (`/loans/[id]`) | Timeline of signatures, schedule, remaining principal, a "flag late" button | Any wallet can send `crank_loan` once a payment is past due |
| **Dashboard** (`/invest`) | Share price history, deposit, withdrawal queue, pool status (open or paused) | `deposit`, `request_withdraw`, `process_withdrawals` |
| **Stress test** (`/stress`) | 100 loans, sliders for price drop, defaults and sale cost; GlassHouse vs. a 2008-style lender | Same arithmetic as the stress model; program results below |

---

## Loss order

When a borrower stops paying, the loss enters at the top and moves down only when a layer is used up:

```mermaid
flowchart TD
    L["Loss from a defaulted loan"] --> C["1. Borrower collateral<br/>three instalments, held in escrow"]
    C --> S["2. Sale proceeds<br/>record_recovery"]
    S --> FL["3. First-loss vault<br/>platform capital, at least 5% of outstanding"]
    FL --> RS["4. Reserve<br/>fed by fees and interest"]
    RS --> INV["5. Senior investors<br/>pool shares"]
```

### Pool parameters

Fixed by `scripts/create-pools.ts`; the program itself only validates safety bounds.

| | House | Vehicle |
|---|---|---|
| Max LTV (minimum down payment) | 70% (30%) | 60% (40%) |
| Rate (fixed) | 7% | 9% |
| Term | 240 months | 60 months |
| Recovery coefficient | 0.63 | 0.54 |
| Interest split | 6% pool / 0.5% platform / 0.5% reserve | 8% / 0.5% / 0.5% |

A third configuration, `crisis2008` (LTV 97%, no first-loss requirement, reserve brake off), exists only so the stress simulation can run a 2008-style pool on the same program.

---

## Solana program

One Anchor program with 14 instructions and a deliberately small set of trusted roles:

| Instruction | Authority | Result |
| --- | --- | --- |
| `create_pool` | Admin | Creates a pool with immutable parameters inside safety bounds |
| `fund_first_loss` | Admin | Funds the platform's first-loss vault |
| `deposit` | Any investor | Deposits USDC, mints shares at NAV (virtual offset against first-depositor attacks) |
| `apply_loan` | Borrower **and** seller | Opens a loan; down payment, fee and collateral go to escrow |
| `approve_loan` | Underwriter | `Approve` records appraisal and hashes; `Reject` refunds in full |
| `fund_loan` | **Anyone** | Moves pool cash into the loan escrow if every on-chain check passes |
| `confirm_title` | Title agent | Pays the seller from escrow; the loan becomes `Active` |
| `cancel_funding` | **Anyone** | After the title deadline, returns the money to the pool and the borrower |
| `repay` | Any payer (usually the borrower) | Pays an instalment; splits interest between pool, platform and reserve |
| `payoff` | Borrower | Closes the loan early, no penalty; collateral returned |
| `request_withdraw` | Share holder | Locks shares in the FIFO withdrawal queue |
| `process_withdrawals` | **Anyone** | Pays up to 3 queued requests at the current NAV, from idle cash only |
| `crank_loan` | **Anyone** | Derives lateness from the Solana Clock; idempotent |
| `record_recovery` | Recovery agent (+ admin below a minimum) | Applies sale proceeds to the loss order |

### NAV and shares

```
senior_nav  = idle_cash + total_outstanding − max(0, loss_provision − first_loss − reserve)
share_price = senior_nav / total_shares
```

NAV is computed from internal counters, **never from the vault balance**, so donating tokens to a vault cannot move the share price. A 0.2% entry/exit fee (an assumption) softens the known NAV jump at payment time.

### Math and units

USDC has 6 decimals; all amounts are micro-USDC (`u64`), rates are bps, time is seconds (`i64`). Fixed point is 1e18 in `u128`, every operation is checked, and every product of two scaled numbers goes through a U256 `mul_div`. The instalment is `M = P·r·x/(x−1)` with `x = (1+r)^n` (square-and-multiply). Rounding favours the protocol: amounts taken from the borrower round up, amounts paid out round down, interest-split remainders go to investors. `create_pool` computes an instalment at the parameter bounds to prove nothing overflows.

---

## Why Solana

| Solana capability | How GlassHouse uses it |
| --- | --- |
| **PDAs** | Nine PDA kinds. The pool PDA owns the vault, first-loss vault, reserve and escrows and is the mint authority of the share token. Seeds and bumps are checked on every instruction; cross-pool account substitution is rejected (tested). |
| **SPL Token CPIs** | Deposits, escrow movements, payouts, share mint and burn. |
| **Solana Clock** | Lateness is derived from on-chain time, so `crank_loan` needs no trusted keeper. |
| **Permissionless instructions** | `fund_loan`, `cancel_funding`, `crank_loan` and `process_withdrawals` need no authority: the checks are on-chain. |
| **Account-per-loan model** | Every loan is its own public account, which is what makes per-loan transparency possible. |
| **Anchor IDL** | The frontend reads pools and loans straight from devnet through the IDL; 16 events and 23 error codes (6000–6022). |
| **Upgradeable program** | 800,000-byte ProgramData and 64 reserved bytes in `Pool` and `Loan`. The devnet binary's SHA-256 matches the repository build (`2172fb29…5571`). |

---

## Architecture

```mermaid
flowchart LR
    UI["Next.js app<br/>React 19 + TypeScript"] <-->|"wallet adapter"| Wallet["Browser wallet<br/>Wallet Standard"]
    UI -->|"Anchor IDL reads + txs"| Program["GlassHouse program<br/>Solana devnet"]
    UI -->|"/api/listings"| API["Next.js server route"]
    API -->|"one page, 15-min cache"| FC["Firecrawl<br/>public listing page"]
    Program --> Vaults["PDAs<br/>vault · first-loss · reserve · escrows · share mint"]
    Roles["Underwriter · Title agent · Recovery agent"] -->|"signed instructions"| Program
```

| Account | Seeds |
|---|---|
| Pool | `["pool", admin, pool_id]` |
| Vault | `["vault", pool]` |
| FirstLossVault | `["first_loss", pool]` |
| Reserve | `["reserve", pool]` |
| ShareMint | `["shares", pool]` (mint authority = pool) |
| WithdrawRequest | `["wreq", pool, seq]` |
| Loan | `["loan", pool, next_loan_id]` (id comes from the pool counter, not the borrower) |
| LoanEscrow | `["escrow", loan]` |
| CollateralEscrow | `["collateral", loan]` |

### What runs on-chain

- Pool creation, deposits, share minting at NAV and the withdrawal queue
- The whole loan lifecycle, from application to payoff or recovery
- Every lending rule: LTV, liquidity buffer, late-ratio brake, reserve brake, first-loss rule
- Interest splits, collateral cuts, provisions and the loss waterfall
- Invariants after every instruction (`vault ≥ idle_cash`, escrow covers loan counters, share supply ≤ counter)

### What stays off-chain

- Income, identity, address, listing URL, VIN/plate and deed numbers (only salted hashes, a city-level region and a value band go on-chain)
- The budget calculation in the listing finder (runs in the browser)
- The underwriter's income and value checks, and the title agent's registry checks
- Listing search through Firecrawl (server route, no personal data sent)

### Live demo notes

The devnet pools are seeded with 13 demo loans in different states (house: 6 Active, 1 PaidOff, 2 Late1, 1 Defaulted; vehicle: 3 Active). Demo periods are 60 seconds with a 10-second grace so a loan's whole life fits in a recording. As seeded, the **house pool shows "Lending paused"**: its late and defaulted principal is above the 10% brake. That is the brake working, not a bug. The vehicle pool is open.

---

## Stress test

`npm run sim:stress` runs the **real program** in LiteSVM: 100 loans, 20 defaults, with the sale and legal cost as an explicit assumption. Results for the house pool, a 7,000,000 USD portfolio (100 loans of 70,000), with **10% sale costs**:

| Price drop | Total loss | Investors lose |
|---|---|---|
| 30% | ≈ 229,937 USD | **0**, absorbed by collateral, the first-loss vault and the reserve |
| 40% | higher | ≈ 24,400 USD, after the first-loss vault and the reserve are used up |

The same crash on the `crisis2008` pool (no first-loss vault, no reserve) sends more than 99% of the loss to investors. The sale cost is the least certain input, so the app's stress page (`/stress`) lets you move it. The vehicle results are an estimate: damage, theft and second-hand discounts are not modelled. The test suite locks these figures (`tests/stress.test.ts`).

---

## Run locally

### Requirements

- Rust, Solana CLI **4.4.1** (Agave), Anchor **0.32.1**
- Node.js 22 or newer, npm
- On Windows, build and test inside **WSL2**
- The program is built as **SBPF v0** (`--arch v0`, required by LiteSVM)

### Program and tests

```bash
git clone https://github.com/emirmusakaraduman/glass-house.git
cd glass-house
npm ci
npm run build              # program (SBPF v0) + IDL
cargo test --lib           # 51 Rust unit tests (math, nav, parameter bounds, lifecycle, waterfall)
npm test                   # 143 LiteSVM tests (every instruction, authority, invariants, stress)
npm run test:localnet      # 63 integration tests on a local validator
npm run sim:stress         # stress simulation
```

Counts as of 28 November 2026. Coverage: pool creation and every parameter bound, first-loss and deposits (including the donation attack), the whole loan lifecycle, repayment, lateness and default, recovery with the loss waterfall, the withdrawal queue, house and vehicle end-to-end flows with the reference numbers above, pool isolation and the 2008-mode pool.

### Frontend

```bash
cd app
npm install
cp .env.example .env.local
npm run dev                # http://localhost:3000
```

It runs on in-memory mock data by default (`NEXT_PUBLIC_DATA_SOURCE=mock`); set it to `chain` to read the devnet program. See [app/README.md](app/README.md) for pages and the Netlify deploy.

---

## Deploy to devnet

Deploy, seed and verification steps are in [docs/DEPLOY.md](docs/DEPLOY.md). Scripts default to a **dry run** and write to the chain only with `--execute`.

```bash
npm run deploy:usdc        # mock USDC mint (6 decimals)
npm run deploy:wallets     # demo role wallets
npm run deploy:pools       # house, vehicle and crisis2008 pools
npm run seed:demo          # 13 demo loans in different states
npm run idl:export         # copy the IDL for the frontend
```

`scripts/verify-devnet.ts` checks the program hash, pool invariants and a short write round. Secret keys live in `.keys/` (git-ignored) and are never published.

---

## Configuration

| Variable | Scope | Purpose |
| --- | --- | --- |
| `ANCHOR_PROVIDER_URL` | Scripts | RPC endpoint (devnet by default) |
| `ANCHOR_WALLET` | Scripts | Deployer keypair path (`.keys/`, git-ignored) |
| `GLASSHOUSE_PROGRAM_ID` | Scripts | Deployed program id |
| `USDC_MINT` | Scripts | Mock USDC mint address |
| `NEXT_PUBLIC_DATA_SOURCE` | Browser | `mock` (in-memory demo) or `chain` (devnet program) |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | Browser | `devnet` |
| `NEXT_PUBLIC_RPC_URL` | Browser | Solana RPC used by the app |
| `NEXT_PUBLIC_PROGRAM_ID` | Browser | `HLKhCx1dFCCH3oTaaQEBEXZ5PShftueTFTEmKVZFyrP2` |
| `NEXT_PUBLIC_USDC_MINT` | Browser | Mock USDC mint |
| `NEXT_PUBLIC_HOUSE_POOL` / `NEXT_PUBLIC_VEHICLE_POOL` | Browser | Optional: pin a pool address |
| `NEXT_PUBLIC_SITE_URL` | Browser | Public URL for OpenGraph links |
| `FIRECRAWL_API_KEY` | Server only | Firecrawl key, never exposed to the browser |
| `FIRECRAWL_HOUSE_URLS` / `FIRECRAWL_VEHICLE_URLS` | Server only | Listing pages, checked against robots.txt and terms |
| `FIRECRAWL_LIVE` / `FIRECRAWL_LIVE_CITIES` | Server only | Turn live listings on, and for which cities |
| `FIRECRAWL_TIMEOUT_MS` | Server only | Fallback to sample data after this many ms (default 8000) |

---

## Repository map

```
programs/glasshouse/src/
├── state.rs            Pool, Loan, enums (interface documented in docs/STATE.md)
├── math.rs             Fixed-point interest, U256 mul_div, instalment, splits
├── nav.rs              NAV, share price, invariants
├── u256.rs             256-bit intermediates
├── errors.rs           23 error codes
├── events.rs           16 events
├── constants.rs        Seeds, bounds, defaults
├── lifecycle/          Schedule, provisions, loss waterfall, lifecycle events
└── instructions/       One file per instruction (14)

app/                    Next.js frontend: wallet adapter, listing finder, stress page
paket/                  Hand-over package for Backend B (program sources as a zip)
tests/                  *.test.ts (LiteSVM) and tests/localnet/ (local validator)
scripts/                Deploy, seed, verify-devnet, stress simulation, IDL export
deployments/            devnet.json (addresses), idl/
pitch-deck/             Slides
docs/
├── STATE.md            Account and field reference
├── DEPLOY.md           Devnet deploy, seed and verification
├── LEGAL.md            Legal and structural assessment
├── SUBMISSION.md       Submission form text, Firecrawl usage
├── VIDEO_PLAN.md       Demo video plan
├── KISI2_NOTU.md       Note from Backend A to Backend B (Turkish, internal)
├── KISI2_IMZALAR.md    Instruction signatures for Backend B (Turkish, internal)
├── GlassHouse_v4.pdf   Design draft (Turkish)
└── screenshots/        App screenshots used in this README
```

---

## Technology stack

| Layer | Technology |
| --- | --- |
| **Program** | Rust, Anchor 0.32.1, SBPF v0, `uint` crate for U256 |
| **Network** | Solana devnet, mock USDC (6 decimals) |
| **Testing** | Rust unit tests, LiteSVM 0.8, mocha + chai, local validator |
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| **Wallets** | Solana wallet adapter with Wallet Standard discovery (Phantom, Solflare, Backpack) |
| **Chain client** | `@coral-xyz/anchor`, `@solana/web3.js`, IDL-driven reads |
| **Listing data** | Firecrawl (server route, 15-minute cache, one request per host every 10 s) |
| **Hosting** | Netlify |

---

## Design decisions

Chosen during implementation; if one changes, update this section.

1. **Reserve brake at 0.25%, not 1%.** The 0.5% fee half from the first loan already covers it twice, so the first loan is not blocked. Funded-but-untitled loans are tracked in `reserve_pending`; the brake reads `reserve_balance + reserve_pending`, NAV reads `reserve_balance` only.
2. **Parameter bounds are a safety range, not product values.** `max_ltv ≤ 97%`, `rate 1..=2000 bps`, `term 1..=360`, `provision` non-decreasing, `grace < period`. Parameters are immutable after `create_pool`.
3. **U256 intermediates** for every scaled product; results return through `try_from` and fail with `MathOverflow`.
4. **A low appraisal rejects the loan; it does not shrink it.** The LTV check uses `min(price, appraised_value)`.
5. **`approve_loan` carries both decisions** (`Approve | Reject`); there is no separate reject instruction.
6. **`fund_loan` is permissionless**, and the 5% first-loss rule is part of it.
7. **Escrow and share-supply invariants are `>=` / `<=`, not `==`** (found in our own security review). Equality checks would let one donated micro-USDC lock a loan or one burned share block every deposit.
8. **Provision order is `[Active, Late1, Late2, Defaulted floor]`** = `[0, 500, 1500, 1500]` bps.
9. **"Reserve 0" means `brake_reserve_bps = 0`.** Only the `crisis2008` pool turns the reserve brake off; house and vehicle use 25 bps.
10. **Exact price and appraised value are public; approved loans do not expire.** They are stored so the LTV check is verifiable on-chain. The program has no approval timestamp, so an `Approved` loan can be funded later with an old appraisal; we accepted this as a known limit before the feature freeze.

---

## Trust model and scope

GlassHouse is a hackathon prototype running on **Solana devnet with mock USDC**. Important boundaries:

- **No licensed lender or SPV partner yet**, and no KYC on deposits (the allowlist hook exists but is disabled). Each country needs local counsel; see [docs/LEGAL.md](docs/LEGAL.md).
- **Trusted roles.** The underwriter, title agent and recovery agent are single keys. Identity, income and registry checks happen off-chain. `record_recovery` pulls the sale proceeds from the recovery agent's account; the 2-of-3 design is not built (`TODO(2of3)` in `record_recovery.rs`).
- **Not independently audited.** Our own review fixed two denial-of-service issues (escrow donation, share burn) before deployment. No fuzz or property-based tests yet.
- **First-loss capital is assumed.** For a 7M pool it would need 350k, more than the yearly platform income (about 56k); funding it in a real product is open.
- **More is public than "band only".** The loan stores the exact price, principal and appraised value, and the borrower and seller wallet addresses. No identity data is written on-chain; wallets and amounts are public and pseudonymous.
- **NAV timing.** Interest enters NAV when an instalment is paid; daily accrual is future work.
- **Withdrawals** are a FIFO queue with no per-period gate: at most 3 requests per transaction, only from idle cash, never partially.
- **The late-ratio brake depends on the crank** that updates `late_default_principal`. The collateral cut at Late2 is a prepayment and does not advance the due date.
- **Vehicle stress numbers are an estimate** and use the house safety parameters. The listing finder uses sample data for cars and one manually selected source for homes; see [docs/SUBMISSION.md](docs/SUBMISSION.md).
- **Not an offer of credit or securities, and not offered to borrowers in Turkey.**

Future work: daily interest accrual, a per-period withdrawal gate, a Token-2022 transfer hook for KYC-gated shares, an underwriter stake, a junior tranche for outside first-loss capital, licensed-lender and SPV integration, formal verification and an independent audit.

---

## Built before vs during the hackathon

**Before the hackathon** the team worked on the idea: research on the problem and the market, work on the architecture, a design draft ([docs/GlassHouse_v4.pdf](docs/GlassHouse_v4.pdf), PDF created 26 November 2026, 17:58 UTC+3, in Turkish), and the split of tasks between the three of us.

**Repository history.** The history of this repository starts on 27 November 2026 at 13:51 and has no earlier commits; all commits are dated 27–29 November 2026. That first commit already contained the program core and its tests. The history covers the Anchor program, its tests, the deploy and seed scripts, the devnet deployment, the Next.js frontend and listing finder, the stress simulation, the pitch deck and the documentation.

## AI use

This project was built with AI coding assistants (Claude Code). Every line was reviewed by the team, and we can explain and demo all of it.

## Team

| Role | Scope | Name |
|---|---|---|
| Backend A | money flow: pool, deposit, loan lifecycle, math, NAV, deploy | [beratvarlik](https://github.com/beratvarlik) |
| Backend B | repayment, withdrawals, crank, recovery, risk logic, tests, stress simulation | Emir Musa Karaduman ([emirmusakaraduman](https://github.com/emirmusakaraduman)) |
| Frontend | app, listing finder, pitch deck, demo | Mustafa Baha Faik ([mustafabahafaik](https://github.com/mustafabahafaik)) |

## License

[MIT](LICENSE).

---

**Built for Dev3pack Global Hackathon 2026**

Every loan public. Every rule in code. First loss is ours.
