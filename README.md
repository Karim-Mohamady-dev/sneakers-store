# VOLT Kicks — Dark Sneaker Store

A dark-themed sneaker store demo with a vivid green accent. Hero with a large green
sneaker drawn as inline SVG, a live limited-drop countdown, a 6-sneaker collection
with switchable colourways (the shoe visual recolours live), product detail with
EU size picker, a working cart drawer, and a validated demo checkout.

## Source note (honest)

This build is a **cover-frame-only interpretation**. It is based on a Facebook reel
cover frame from the Umair Web app developer page — a dark sneakers site with a
green shoe — which was all that was visible: Facebook's login wall blocked watching
the reel itself. No video frames, no live site and no paid source code were used.
The layout, branding ("VOLT Kicks"), products, prices and copy are original work
created from that single cover impression.

## Features

- Dark near-black theme with lime-green accent; all visuals are CSS/SVG (no photos)
- Bilingual EN/AR with language toggle persisted in localStorage; `dir="rtl"` in Arabic
- Hero with inline-SVG side-profile sneaker + CTAs scrolling to the grid
- Drop countdown ticking live every second to a target ~7 days ahead, stored in localStorage
- Product grid: 6 sneakers × 2–3 colourways; clicking a colourway changes the shoe
  visual's colours on the card and in the detail view
- Filters by brand and price range, sort by price/name, live search
- Product detail modal: EU 40–46 size selector (some sizes disabled as out of stock),
  quantity stepper, add-to-cart blocked with a hint until a size is picked
- Cart drawer: quantity +/-, remove, subtotal, persisted in localStorage
- Demo checkout: name/email/address validated, then a confirmation screen with a
  demo order number. No payment is taken and nothing is really ordered.

## Run

```bash
npm install   # or use the shared node_modules symlink
npm run build # tsc + vite build
npm run dev   # local dev server
```

Built with React 19 + TypeScript + Vite + Tailwind v4 + @phosphor-icons/react.
