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

- Scroll-scrubbed 96-frame product sequence with jar rotation, lid removal and chilli-crisp spill; reduced-motion fallback.
- Responsive product storytelling, original food photography, process, heat features, recipes and oversized footer.
- Heat filtering, six product variants, ingredient details, quantities, local-storage shopping bag and a local demo checkout.
- Ingredient panel, recipe dialogs, newsletter validation, keyboard-accessible dialogs and responsive navigation.
- Checkout and newsletter forms perform no network submission. No payment, email or real order is created.

## Reference and assets

Visual reference: supplied recording `135138` and [NOMLET by Kwame Adoo](https://www.framer.com/marketplace/templates/nomlet/), [original preview](https://nomlet.framer.website/). Public original product, photographic, font and sequence assets were downloaded from the preview and optimized locally to WebP. Display type is Bebas Neue; body type is EB Garamond. Framer badges, editor UI and marketplace promotional controls are omitted.

The source template is advertised as free with its marketplace license. This portfolio reconstruction does not claim ownership of the original NOMLET brand or photography; review the source license before redistribution outside this demonstration.

All application code and interaction/state logic in `src/` were implemented for this rebuild. There is no embedded Framer runtime, tracking script or third-party checkout.
