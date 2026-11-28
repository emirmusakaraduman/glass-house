# GlassHouse brand files

The GH emblem is a house outline with a chimney, with a joined G and H inside it. The G's left
and bottom strokes are the house's wall; the H's right leg is its right wall.

## Files

| File | Size | Use |
| --- | --- | --- |
| `glasshouse-logo-full.png` | 993×547, dark `#171413` background | Full logo where a finished picture is needed (documents, slides on their own background) |
| `glasshouse-logo-transparent.png` | 655×420, transparent | Emblem plus "GLASS HOUSE" on a dark page: OpenGraph image, pitch cover |
| `glasshouse-mark.png` | 500×330, transparent | Emblem only, large: landing page closing band, pitch close slide |
| `glasshouse-icon-512.png` | 512×512, dark background | Square app icon; `src/app/apple-icon.png` (180×180) is the same icon |

The logo is silver dusk blue: dusk `#6B7C98` to light dusk `#A9BADA`, with a `#ECEEF3` inner light.

In the app, draw the logo with code instead of these PNGs wherever it is small:

- `src/components/brand/LogoMark.tsx`: the emblem as SVG. `glass` (dusk gradient, inner light, soft
  dusk glow) for 32 px and wider; `solid` (one color, thick strokes) for 24 px and narrower. Picked by
  size unless you set `variant`.
- `src/components/brand/Logo.tsx`: emblem plus the "GLASS HOUSE" wordmark (GLASS 800, HOUSE 300,
  uppercase, 0.2em tracking, Plus Jakarta Sans), sizes `sm` / `md` / `lg`, or `markOnly`.
- `src/app/icon.svg`: the `solid` emblem in `#A9BADA` on a `#171413` rounded square (browser tab).

The copies in `pitch-deck/project/assets/` are still the previous (cyan) set.

## Rules

- **On dark: the glowing PNGs and the `glass` mark**, silver dusk blue (`#6B7C98` to `#A9BADA`), on
  `#171413` (page) or `#221E1C` (glass surface). Never on white or a light color.
- **On light (light mode): the solid SVG mark in `#4A5A75`.** `LogoMark` switches by itself (CSS
  variables `--logo-glass` / `--logo-solid` / `--logo-solid-color` in `globals.css`); the wordmark
  takes the text color.
- **Never recolor the logo** beyond these two. The main action button's color (taupe `#AB978C`) is
  never used in or on the logo; it stays for the one main action button.
- **Clear space:** keep at least a quarter of the emblem's height empty on every side.
- **Below 24 px use the `solid` SVG**, never a scaled-down PNG or the `glass` variant.
- Don't scale the PNGs up past their own size; they blur. Don't stretch, rotate, crop, outline or
  add shadows of another color.
