# NOMLET — React product experience

A responsive React + Vite rebuild of the supplied NOMLET chilli-crisp screen recording. It implements the interface independently rather than embedding Framer or copying compiled application code.

## Run

```sh
npm install
npm run dev
npm run build
npm run preview
```

During workspace development, the ignored `node_modules` directory is a junction to the portfolio workspace’s existing dependencies. A normal checkout uses `npm install`.

## Features

- A 780vh product story with a 96-frame canvas sequence: center hold, rise and rightward travel, rotation, pinned lid reveal, chilli-crisp spill and a scale-away exit; reduced-motion fallback.
- Scroll-scrubbed word lighting, rotating process photos, staggered colored product cards, food-photo parallax, a moving brand marquee and rotating batch stamp.
- Responsive product storytelling, original food photography, process, heat features, recipes and oversized footer.
- Heat filtering, six product variants, ingredient details, quantities, local-storage shopping bag and a local demo checkout.
- Ingredient panel, recipe dialogs, newsletter validation, keyboard-accessible dialogs and responsive navigation.
- Checkout and newsletter forms perform no network submission. No payment, email or real order is created.

## Reference and assets

Visual reference: supplied recording `135138` and [NOMLET by Kwame Adoo](https://www.framer.com/marketplace/templates/nomlet/), [original preview](https://nomlet.framer.website/). Public original product, photographic, font and sequence assets were downloaded from the preview and optimized locally to WebP. Display type is Bebas Neue; body type is EB Garamond. Framer badges, editor UI and marketplace promotional controls are omitted.

The source template is advertised as free with its marketplace license. This portfolio reconstruction does not claim ownership of the original NOMLET brand or photography; review the source license before redistribution outside this demonstration.

All application code and interaction/state logic in `src/` were implemented for this rebuild. There is no embedded Framer runtime, tracking script or third-party checkout.

## Motion matching

The original was inspected live at 1900×854 and the supplied 20.8-second recording was replayed as 42 frames at half-second intervals. The story uses the original's approximately 780vh pin length. The side and ingredient headings enter at 270vh and 372vh, the lid panel pins from 480vh through 680vh, the sprite sequence completes near 690vh, and the jar shrinks away before the red section arrives at 780vh. The six public sprite sheets supply the imagery; canvas rendering, timeline interpolation and all scroll/hover logic are independent React code.

The motion pass was checked at 1900×854 and 390×844. Nine scroll checkpoints produced distinct canvas pixel hashes and the expected travel/rotation/lid/spill states. Ingredient tabs, heat filters, product variants, the local bag, recipe dialogs and reduced motion were checked in that focused pass. The desktop vertical ingredient tab becomes a reserved edge rail on phones so it does not cover controls.
