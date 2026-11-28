# GlassHouse

**Home and vehicle loans on Solana that anyone can audit: borrowers earn in USDC, every loan is public under a pseudonym, the rules live in code, and the platform's own capital takes the first loss.**

|  |  |
|---|---|
| **Live demo** | https://glasshouse0.netlify.app (reads the devnet program) |
| **Demo video** (under 3 min) | link added at submission |
| **Program (Solana devnet)** | [`HLKhCx1dFCCH3oTaaQEBEXZ5PShftueTFTEmKVZFyrP2`](https://explorer.solana.com/address/HLKhCx1dFCCH3oTaaQEBEXZ5PShftueTFTEmKVZFyrP2?cluster=devnet) |
| **Repository** | https://github.com/emirmusakaraduman/glass-house |
| **Hackathon** | Dev3pack Global, 27–29 November 2026 |
| **Status** | Prototype on devnet with mock USDC. Not audited. Do not use with real funds. |
| **License** | MIT ([LICENSE](LICENSE)) |

![GlassHouse landing page](docs/screenshots/00-landing.png)

## Problem and solution

People who earn in USDC in dollarized economies often cannot borrow against a home or a car, because
local banks do not count that income. Investors who would fund them have no way to see what they
are funding.

GlassHouse puts both sides on one Solana program. Income, loan and repayment are in the same
currency, so there is no FX mismatch. Every loan is its own public account with terms, payments and
status. The rules a bank keeps in its back office are enforced by the program: the minimum down
payment, the loan-to-value cap, a liquidity buffer, lending brakes and a fixed loss order in which
the platform's first-loss vault pays before any investor. Two isolated pools, house and vehicle, run
from the same code.

## How it works

```
 borrower + seller sign            underwriter              anyone              title agent
 apply_loan ───────────▶ Pending ──approve_loan──▶ Approved ──fund_loan──▶ Funded ──confirm_title──▶ Active
   (down payment + 1% fee            │ Reject                  (permissionless)    │ deadline passed
    + 3 instalments collateral        ▼                                            ▼
    into escrow)                   Rejected (full refund)                       Cancelled (cancel_funding,
                                                                                anyone; full refund)

 Active ─▶ Late1 ─▶ Late2 ─▶ (Active | Defaulted ─▶ Recovered)        Active ─▶ PaidOff
```

1. **Pool setup.** The platform creates a pool with `create_pool` and funds its first-loss vault
   (`fund_first_loss`). Investors `deposit` USDC and receive pool shares.
2. **Application.** The borrower and the seller **both sign** `apply_loan` (they must differ). The
   down payment, a 1% origination fee and three instalments of collateral go into two escrows.
3. **Approval.** The underwriter calls `approve_loan` with `Approve` or `Reject`. Approve records the
   appraisal, salted document hashes, a city-level region code and a value band, and requires
   `principal <= max_ltv × min(price, appraised_value)`. Reject refunds the borrower in full.
4. **Funding.** `fund_loan` is **permissionless**: every condition is checked on-chain and money only
   moves from the pool vault into that loan's escrow. It enforces a 10% liquidity buffer, a late-ratio
   brake (late and defaulted principal at most 10% of outstanding), a reserve brake (0.25%) and the
   first-loss rule (first-loss vault at least 5% of outstanding principal plus the new loan).
5. **Title.** The title agent calls `confirm_title` before the deadline: the seller is paid, half of
   the fee goes to the reserve and half to the platform, and the loan becomes `Active`. After the
   deadline anyone can call `cancel_funding` and the borrower is refunded in full.
6. **Repayment.** `repay` splits each instalment into interest and principal; interest is shared
   between the pool, the platform and the reserve. `payoff` closes a loan. `crank_loan` is
   permissionless and idempotent: loan status is derived from the Solana Clock, so lateness is
   recorded without any trusted keeper. At `Late2` part of the collateral is applied to the debt.
7. **Default and recovery.** A defaulted loan is resolved by `record_recovery`, which applies the
   sale proceeds to the loss order below.
8. **Withdrawals.** `request_withdraw` locks shares in a FIFO queue; `process_withdrawals` pays up to
   three requests per transaction at the NAV of that moment, from idle cash only.

### Loss order

Borrower collateral → proceeds from selling the asset → **first-loss vault (at least 5% of
outstanding principal)** → reserve → senior investors.

### Pool parameters

Fixed by `scripts/create-pools.ts`; the program itself only validates safety bounds.

| | House | Vehicle |
|---|---|---|
| Max LTV (minimum down payment) | 70% (30%) | 60% (40%) |
| Rate (fixed) | 7% | 9% |
| Term | 240 months | 60 months |
| Recovery coefficient | 0.63 | 0.54 |
| Interest split | 6% pool / 0.5% platform / 0.5% reserve | 8% / 0.5% / 0.5% |

A third configuration, `crisis2008` (LTV 97%, no first-loss requirement, reserve brake off), exists
only so the stress simulation can run a 2008-style pool on the same program.

Reference numbers, locked in tests: house loan 70,000 at 7% for 240 months → instalment **542.71**,
first-month interest 408.33, cash at closing 30,000 + 700 fee + 1,628 collateral = **32,328**.
Vehicle loan 12,000 at 9% for 60 months → instalment **249.10**, first-month interest 90.00, cash at
closing 8,000 + 120 + 747 = **8,867**.

### Live demo notes

The devnet pools are seeded with 13 demo loans in different states (house: 6 Active, 1 PaidOff,
2 Late1, 1 Defaulted; vehicle: 3 Active). Demo periods are 60 seconds with a 10-second grace so a
loan's whole life fits in a recording. As seeded, the **house pool shows "Lending paused"**: its
late and defaulted principal is above the 10% brake. That is the brake working, not a bug. The
vehicle pool is open.

## Architecture

One Anchor program, 14 instructions, three account types, nine PDA kinds. All token accounts are
PDAs; the pool PDA is their authority.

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

**Instructions:** `create_pool`, `fund_first_loss`, `deposit`, `apply_loan`, `approve_loan`,
`fund_loan`, `confirm_title`, `cancel_funding`, `repay`, `payoff`, `request_withdraw`,
`process_withdrawals`, `crank_loan`, `record_recovery`.

```
programs/glasshouse/src/
  state.rs        Pool, Loan, enums (interface documented in docs/STATE.md)
  math.rs         fixed-point interest, U256 mul_div, instalment, splits
  nav.rs          NAV, share price, invariants
  errors.rs  events.rs  constants.rs  u256.rs
  instructions/   one file per instruction
app/              Next.js frontend (wallet adapter, listing finder, stress page)
tests/            *.test.ts (LiteSVM)       tests/localnet/  (local validator)
scripts/          deploy, seed, verify-devnet, stress simulation, IDL export
deployments/      devnet.json (addresses), idl/
docs/             STATE.md  DEPLOY.md  LEGAL.md  SUBMISSION.md  VIDEO_PLAN.md  GlassHouse_v4.pdf
```

### Math and units

USDC has 6 decimals; all amounts are micro-USDC (`u64`), rates are bps, time is seconds (`i64`).
Fixed point is 1e18 in `u128`, every operation is checked, and every product of two scaled numbers
goes through a U256 `mul_div`. `(1+r)^n` uses square-and-multiply and the instalment is
`M = P·r·x/(x−1)` with `x = (1+r)^n`. Rounding favours the protocol: amounts taken from the borrower
round up, amounts paid out round down, and interest-split remainders go to investors. `create_pool`
also computes an instalment at the parameter bounds to prove nothing overflows.

### NAV and shares

```
senior_nav  = idle_cash + total_outstanding − max(0, loss_provision − first_loss − reserve)
share_price = senior_nav / total_shares
```

NAV is computed from internal counters, **never from the vault balance**, so donating tokens to a
vault cannot move the share price. Shares are minted with a virtual offset against first-depositor
attacks. A 0.2% entry/exit fee (an assumption) softens the known NAV jump at payment time.

### Design decisions

These were chosen during implementation and can change; if one changes, update this section.

1. **Reserve brake at 0.25%, not 1%.** The 0.5% fee half from the first loan already covers it twice,
   so the first loan is not blocked. Funded-but-untitled loans are tracked in `reserve_pending`; the
   brake reads `reserve_balance + reserve_pending`, NAV reads `reserve_balance` only.
2. **Parameter bounds are a safety range, not product values.** `max_ltv ≤ 97%`, `rate 1..=2000 bps`,
   `term 1..=360`, `provision` non-decreasing, `grace < period`. Parameters are immutable after
   `create_pool`.
3. **U256 intermediates** (`uint` crate) for every scaled product; results return through `try_from`
   and fail with `MathOverflow`.
4. **A low appraisal rejects the loan; it does not shrink it.** The LTV check uses
   `min(price, appraised_value)`.
5. **`approve_loan` carries both decisions** (`Approve | Reject`); there is no separate reject
   instruction.
6. **`fund_loan` is permissionless**, and the 5% first-loss rule is part of it.
7. **Escrow and share-supply invariants are `>=` / `<=`, not `==`** (found in our own security review).
   Anyone can send tokens to an escrow account and a holder can burn their own shares; equality
   checks would let one micro-USDC lock a loan or one burned share block every deposit. Refund paths
   pay out the real balance, so a donation simply goes to the borrower.
8. **Provision order is `[Active, Late1, Late2, Defaulted floor]`** = `[0, 500, 1500, 1500]` bps.
9. **"Reserve 0" means `brake_reserve_bps = 0`.** Only the `crisis2008` pool turns the reserve brake
   off; house and vehicle use 25 bps.
10. **Exact price and appraised value are public; approved loans do not expire.** They are stored so
    the LTV check is verifiable on-chain; identity, address, listing URL, VIN/plate and deed numbers
    are never written. The program has no approval timestamp, so an `Approved` loan can be funded
    later with an old appraisal. We accepted this as a known limit rather than change the program
    before the feature freeze.

## Solana depth

- **PDAs everywhere.** Nine PDA kinds; the pool PDA owns the vault, first-loss vault, reserve and
  escrows and is the mint authority of the share token. Seeds and bumps are checked on every
  instruction, and cross-pool account substitution is rejected (tested).
- **SPL Token CPIs** for deposits, escrow movements, payouts, share mint and burn.
- **Roles through `has_one`**: underwriter, title agent, recovery agent, admin. Two signers on
  `apply_loan` (borrower and seller).
- **Permissionless by design.** `fund_loan`, `cancel_funding` and `crank_loan` need no authority:
  the checks are on-chain and time comes from the Solana Clock, not from a keeper.
- **Invariants after every instruction** (`vault ≥ idle_cash`, escrow covers loan counters, share
  supply ≤ counter) and U256-backed fixed-point math with checked operations.
- **Upgradeable program** with headroom (800,000-byte ProgramData) and 64 reserved bytes in `Pool`
  and `Loan`. The devnet binary was upgraded once; its SHA-256 matches the repository build
  (`2172fb29…5571`).
- **Events and errors.** 16 events and 23 error codes (6000–6022) in the IDL.
- **IDL-driven frontend.** The app reads pools and loans straight from devnet through the Anchor IDL
  (`deployments/idl/`).

## Stress test

`npm run sim:stress` (see [Running](#running-and-testing)) runs the **real program** in LiteSVM:
100 loans, 20 defaults, with the sale and legal cost as an explicit assumption. Results below are
for the house pool, a 7,000,000 USD portfolio (100 loans of 70,000), with **10% sale costs**:

| Price drop | Total loss | Investors lose |
|---|---|---|
| 30% | ≈ 229,937 USD | **0**, absorbed by collateral, the first-loss vault and the reserve |
| 40% | higher | ≈ 24,400 USD, after the first-loss vault and the reserve are used up |

The same crash on the `crisis2008` pool (no first-loss vault, no reserve) sends more than 99% of the
loss to investors. The sale cost is the least certain input, so the app's stress page
(`/stress`) lets you move it. The vehicle results are an estimate: damage, theft and second-hand
discounts are not modelled. The test suite locks these figures (`tests/stress.test.ts`).

## Running and testing

Requirements: Rust, Solana CLI **4.4.1** (Agave), Anchor 0.32.1, Node 22 or newer, npm. On Windows, build and
test inside WSL2. The program is built as **SBPF v0** (`--arch v0`, required by LiteSVM).

```bash
npm ci
npm run build              # program (SBPF v0) + IDL
cargo test --lib           # 51 Rust unit tests (math, nav, parameter bounds, lifecycle, waterfall)
npm test                   # 143 LiteSVM tests (every instruction, authority, invariants, stress)
npm run test:localnet      # 63 integration tests on a local validator (pools, loan lifecycle, smoke flows)
npm run sim:stress         # stress simulation
```

Counts as of 28 November 2026. Coverage: pool creation and every parameter bound, first-loss and
deposits (including the donation attack), the whole loan lifecycle, repayment, lateness and default,
recovery with the loss waterfall, the withdrawal queue, house and vehicle end-to-end flows with the
reference numbers above, pool isolation and the 2008-mode pool.

**Frontend.**

```bash
cd app
npm install
cp .env.example .env.local
npm run dev                # http://localhost:3000
```

It runs on in-memory mock data by default (`NEXT_PUBLIC_DATA_SOURCE=mock`); set it to `chain` to
read the devnet program. See [app/README.md](app/README.md) for pages, environment variables and the
Netlify deploy.

**Devnet.** Deploy, seed and verification steps are in [docs/DEPLOY.md](docs/DEPLOY.md). Scripts
default to a dry run and write to the chain only with `--execute`. `scripts/seed.ts` creates the
13 demo loans and `scripts/verify-devnet.ts` checks the program hash, pool invariants and a short
write round. Secret keys live in `.keys/` (git-ignored) and are never published.

## Known limits

- **Prototype on devnet with mock USDC.** No signed lender or SPV partner (see
  [docs/LEGAL.md](docs/LEGAL.md)). Each country needs local counsel.
- **No KYC on deposits.** The allowlist hook exists but is disabled.
- **Not independently audited.** Our own review fixed two denial-of-service issues (escrow donation,
  share burn) before deployment.
- **No underwriter stake and no `top_up_escrow`** (stretch goals, not built). A low appraisal rejects
  the loan and the borrower re-applies with a larger down payment.
- **No fuzz or property-based tests.** Correctness rests on fixed-case unit tests, LiteSVM and
  local-validator tests, the invariant checks after every instruction and the stress simulation.
- **First-loss capital is assumed.** In the demo the platform supplies it. For a 7M pool it would
  need 350k, more than the yearly platform income (about 56k); funding it in a real product is open.
- **NAV timing.** Interest enters NAV when an instalment is paid. The 0.2% entry/exit fee mitigates
  deposit-before-payment arbitrage; daily accrual is future work.
- **Approved loans do not expire** and anyone may fund one, so an old appraisal can be used later.
- **More is public on-chain than "band only".** The loan stores the exact price, principal and
  appraised value, and the borrower and seller wallet addresses (see [docs/LEGAL.md](docs/LEGAL.md)).
- **Title confirmation is a trusted role.** Identity and registry checks happen off-chain.
- **Recovery uses a single trusted signer.** `record_recovery` pulls the sale proceeds from the
  recovery agent's account; below `min_recovery_bps × value` the pool admin must co-sign. The target
  design (escrow PDA, CPI, 2-of-3 signatures) is not built (`TODO(2of3)` in `record_recovery.rs`).
- **Withdrawals are a FIFO queue with no per-period gate.** At most 3 requests per transaction, at
  the NAV of that moment, only from idle cash, never partially.
- **Collateral cut at Late2 is a prepayment, not an instalment**; it does not advance the due date.
- **Late-ratio brake depends on the crank** that updates `late_default_principal`.
- **Vehicle stress numbers are an estimate** and use the house safety parameters.
- **Listing finder uses sample data for cars** and one manually selected source for homes; see
  [docs/SUBMISSION.md](docs/SUBMISSION.md) for how Firecrawl is used.

Future work: daily interest accrual, a per-period withdrawal gate, a Token-2022 transfer hook for
KYC-gated shares, an underwriter stake, a junior tranche for outside first-loss capital,
licensed-lender and SPV integration, formal verification and an independent audit.

## Built before vs during the hackathon

**Before the hackathon** the team worked on the idea: research on the problem and the market, work
on the architecture, a design draft ([docs/GlassHouse_v4.pdf](docs/GlassHouse_v4.pdf), PDF created
26 November 2026, 17:58 UTC+3, in Turkish), and the split of tasks between the three of us.

**Repository history.** The history of this repository starts on 27 November 2026 at 13:51 and has
no earlier commits; all commits are dated 27–28 November 2026. That first commit already contained
the program core and its tests. The history covers the Anchor program, its tests, the deploy and
seed scripts, the devnet deployment, the Next.js frontend and listing finder, the stress
simulation, the pitch deck and the documentation.

## AI use

This project was built with AI coding assistants (Claude Code). Every line was reviewed by the team,
and we can explain and demo all of it.

## Legal note

GlassHouse is a hackathon prototype: devnet, mock USDC, no licensed lender, no KYC, no audit, not an
offer of credit or of securities, and not offered to borrowers in Turkey. Compliance with data
protection law depends on legal review. Read [docs/LEGAL.md](docs/LEGAL.md) before relying on any of
it.

## Team

| Role | Scope | Name |
|---|---|---|
| Backend A | money flow: pool, deposit, loan lifecycle, math, NAV, deploy | [beratvarlik](https://github.com/beratvarlik) |
| Backend B | repayment, withdrawals, crank, recovery, risk logic, tests, stress simulation | Emir Musa Karaduman ([emirmusakaraduman](https://github.com/emirmusakaraduman)) |
| Frontend | app, listing finder, pitch deck, demo | Mustafa Baha Faik ([mustafabahafaik](https://github.com/mustafabahafaik)) |

## License

[MIT](LICENSE).
