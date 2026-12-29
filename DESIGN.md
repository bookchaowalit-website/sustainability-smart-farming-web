# Smart Farming — Field / Book

## Identity (2026-12-11): a field journal

**One line:** a smallholder's field journal — soil brown and leaf green on a pale sage page, serif headings like a
hand-kept notebook, and a month chart banded by season.

- **Fonts:** Alegreya (humanist serif, 500/700/800) for headings, the brand and crop names; Alegreya Sans
  (400/500/700) for reading text. Both via `app/fonts.ts`, files in `public/fonts`. The site is English only.
- **Palette** (tokens in `app/globals.css`, re-pointing the Reader shell's `--rs-*`; WCAG ratios light / dark):
  page `#f2f4ee` / `#141a10`, page surface `#ffffff` / `#1e261a`, ink `#1f2a1a` / `#eef2e6` (13.5 / 15.6),
  muted `#56604c` / `#b2bba5` (6.0 / 8.9 on the page), soil `#7a4a24` / `#e0a877` for links, eyebrows and the
  focus ring (6.7 / 8.5), leaf `#3b6b22` / `#9fd277` (5.7 / 10.1), white on the leaf button 6.3, bed tags
  `#6b3f1d` on `#efe2d3` 7.0 (dark `#e8d2bb` on `#3a2a1c` 9.4), control edges `#7b8570` / `#6b7d5c` 3.5 / 4.0.
  Top band `#3e2a1a` / `#2a1d12`: brand 11.3 / 13.7, links 8.6 / 10.4.
- **Shapes:** square-ish corners (4–6px) instead of the shared pill shape; journal-page cards with a 5px soil
  edge on top and a dashed rule above "Six-week plan →"; no soft shadows.
- **Signature:** the season calendar's month letters sit on season bands — cool (Nov–Feb, pale sky), hot
  (Mar–May, clay), rainy (Jun–Oct, rain green) — with a small key under the chart. Muted text stays ≥ 5.2:1 on
  every band. A furrow strip (soil with leaf ticks) runs under the soil-brown top band.
- Forced colors: bands and furrow drop out, the bar keeps its CanvasText edge.

## Structure

Since 2026-11-19 the fieldbook uses the shared **Reader shell** (`app/reader-shell.css`,
`components/reader-shell.tsx`, rules in `READER.md`): the `--rs-*` light/dark tokens (re-pointed to the field journal palette above),
one top bar and a footer that links back to bookchaowalit.com.

- Home: page head with one primary button to a visit plan (the first crop in season this month), a "This month"
  season calendar beside it from 1024px (stacked below on smaller screens), a count line and one card per crop
  (window, water, note, bed, "Six-week plan →"); the whole card is the link. The month is read in the browser, so
  the static page never shows a stale build-day month; leaf green (`--fb-*` in `app/globals.css`) is the site accent.
- Crop page (`/crops/[id]`): back link, bed tag, the crop's facts in the meta line, and the six-week visit plan
  as an ordered list with one task for every stage (Prepare → Close), then previous/next crop.
- No toggles to keep in sync: every stage is visible at once, so there is no pressed state to announce and no
  "tap" wording. The old synthetic weather slip and the fixed "08.25 / 2026" date are gone.
- Floor: text ≥ 12px, targets ≥ 44px, 4.5:1 text in light and dark, forced colors.

Crop notes are illustrative, not agronomic advice; no sensor or weather feed is connected.
