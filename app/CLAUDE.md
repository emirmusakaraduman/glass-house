# GlassHouse web: rules for every task

Frontend for GlassHouse (Dev3pack Global Hackathon, 27–29 Nov 2026). Next.js 16 App Router,
React 19, Tailwind CSS v4, Solana wallet adapter, Recharts. Runs on mock data until the
Anchor IDL lands. Product source of truth: the v4 design PDF (kept outside the repo).

## Visual target

- The design mockup (kept outside the repo) is a layout reference only: its colors (purple) are no longer the
  target, its text is Turkish and its numbers are made up (see below).
- Palette: Midnight Luxury (tokens in `src/app/globals.css`; use tokens and classes, never hard-coded colors).
  Brand: Midnight Navy `#101C2C`, Deep Blue `#1B2D45`, Champagne Gold `#C6A66B`, Soft Ivory `#F4F1E9`,
  White `#FFFFFF`, Cool Gray `#A7B0BC`, Graphite `#303B49`. Status: success `#43866A`, warning `#C6A66B`,
  error `#C65D5D`, info `#527D96`.
  - Dark: page Midnight Navy (`frost`), glass surfaces Deep Blue at about 70% (`pane`, `surface`, `night` for
    solid), Graphite edge, champagne edge on hover. Light: page Ivory, cards White, navy text.
  - Champagne (`accent`, also `steel` for links/edges; deep gold `#7A5F27` as text on light): icons, active tabs
    and menu items, links, focus ring.
  - Main action (`gold` token, `Button` default variant = `btn-gold`): champagne fill with navy text. One per
    screen. Other strong actions `variant="accent"`; secondary `quiet`. Wallet button is quiet.
  - Key figure: at most one `text-gold-gradient` figure per page (the finder's "most you can pay").
  - Text: `ink` (ivory on dark, navy on light), `muted` Cool Gray on dark, `#5A6574` on light (Cool Gray is too
    pale for text on light).
  - Status: ok / warn / bad-fg are lightened or darkened per theme for text contrast; official hexes are used for
    fills, dots, borders and the loss hatch. Every warn badge or note carries an `AlertTriangle` icon.
  - Charts: home pool info blue, car pool champagne (`CHART.home`, `CHART.car` in `src/components/chartTheme.ts`).
- Surfaces are solid-looking with subtle edges; glows are low (`--glow`), no neon.
- Older task prompts may say 'violet', 'purple', 'cyan' or 'sage'. Read that as the champagne accent. Run
  `npm run check:contrast` after changing a token.

## Copy

- All UI text is in English (global jury, English demo video).
- No Turkey, Istanbul, Turkish city or TL on any screen, listing or sample. The market is dollarized
  economies (Panama City, Guayaquil). Reason: PDF section "Neden Türkiye borçlu pazarı değil"
  (FX loans to individuals are banned in Turkey).
- 7.37% is the borrower's fee-inclusive effective annual cost, not an investor return. Always shown with
  "Not a legal APR" (or equivalent) next to it.
- Investor side says "target yield, gross ~6% (home) / ~8% (car)". Never use the word "APY".
- 35% is the installment / free-income limit (max DTI). It is not a "holder rate" or anything else.
- "Investors lose nothing" only when the computed investor loss is exactly 0. As a general claim use
  "the loss reaches investors last".
- Keep the phrases "Not a legal APR", "licensed partner", "designed to reduce". Don't harden legal claims
  ("compliant", "the chain enforces").

## Numbers

- Never take a number from the mockup. Its $400,000, 20% down, 36 months, $11,892, $12.5M, 243 loans,
  "7.37% APY", "35% holder rate", $24.7M, 1,248 loans, 987 borrowers, 7,250 USDC etc. are placeholders.
- Every number comes from `src/lib` (`finance.ts`, `pools.ts`, `stress.ts`) or from `GlassHouseClient` data.
- Don't change logic in `src/lib` without asking first. `npm run check:finance` pins it to the PDF.

## Data access

- Screens read and write only through `GlassHouseClient`, via `useChainQuery` / `useAction`
  (`src/components/providers/ClientProvider.tsx`). No direct mock imports or fetches in screens
  (the `/api/listings` route is the one off-chain exception, used by İlan Bulucu).
- `src/data/listings.seed.json` is always shown with a visible "Sample data" label, never as live listings.
- Income and savings never go to the server or into a URL. The hand-off stays in `sessionStorage`
  (`src/lib/selection.ts`).

## Privacy on screen

- No personal data. Loan id in `GH-0001` format for home loans and `GH-V0001` for car loans
  (`loanLabel`; numbering is per pool, so the `V` keeps the two apart), region at city level only,
  value band (house 50k, car 5k) instead of the exact value where the chain would show it.
- In mock mode (`DATA_SOURCE === "mock"` or signatures starting with `mock-`) never show an
  Explorer link: the signatures are fake.

## Dependencies

- Ask before adding any dependency. Pre-approved: `lucide-react`.
- Playwright (or any test/browser tool) also needs a yes first.

## Accessibility

- Text contrast on the dark background meets WCAG AA (4.5:1 body, 3:1 large text and UI edges).
- Visible keyboard focus on every interactive element.
- `prefers-reduced-motion: reduce` turns off animations and transitions (glow pulses, chart animation).
- No horizontal overflow at 390px width.

## Definition of done (every task)

```bash
npm run typecheck
npm run check:finance
npm run check:mock
npm run build
```

Then open every changed page at 1440px and 390px, take screenshots and review them yourself
(contrast, overflow, focus, labels, no mockup numbers, no Turkey references).
