# Peg & Rail — 3D Jacket Store

An interactive jacket storefront. Jackets hang on a 3D rail and can be selected, inspected, and added to a shopping bag.

![Night jacket preview](./assets/night-jacket-preview.webp)

## Demo video

[Watch the Peg & Rail demo](./recording-2026-12-30-08-22-28.mp4)

## Run locally

Open `index.html` in a modern browser. There is no build step or package installation.

## Features

- 3D jacket rail with six sample products.
- Select and spin jackets; explore product details and care labels.
- Choose a size and manage the shopping bag.
- Responsive mouse and touch controls.

The bag is stored in the browser. Checkout is a sample hook and is not connected to a payment service.

## Project files

- `index.html` — storefront markup and script loading.
- `css/styles.css` — layout, styling, and responsive behavior.
- `js/products.js` — sample product details and checkout hook.
- `js/photos.js` — jacket photos embedded for local use.
- `js/garment.js`, `js/scene.js` — garment rendering and 3D scene.
- `js/app.js` — storefront interactions.
- `vendor/three.min.js` — three.js library.
- `clothes-rail-store.html` — additional single-file storefront build.
