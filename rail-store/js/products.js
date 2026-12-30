/* CATALOGUE. Names, prices, materials and fit notes are samples: replace them with the real ones.
   photo: transparent front view. back: optional transparent back view. depth: how puffy the jacket is (0.10 thin, 0.17 padded).
   gloss: 0 matt to 1 shiny. */
window.STORE = {
  name: 'Peg & Rail', currency: 'USD', sizes: ['S', 'M', 'L', 'XL'],
  care: 'Follow the sewn-in care label.',
  onCheckout: null, /* receives [{ id, size, qty }] */
  products: [
    { id: 'night', name: 'Night', price: 140, line: 'Black bomber with ribbed trims.', material: 'Woven shell, ribbed collar, cuffs and hem.', fit: 'Regular, ends at the waist.', soldOut: [], depth: 0.12, gloss: 0.25, photo: PHOTOS.d3 },
    { id: 'relay', name: 'Relay', price: 85, line: 'Blue track jacket with white panels.', material: 'Smooth jersey, full contrast zip.', fit: 'Straight and light.', soldOut: ['XL'], depth: 0.115, gloss: 0.2, photo: PHOTOS.d5 },
    { id: 'ridge', name: 'Ridge', price: 190, line: 'Quilted jacket with a high collar.', material: 'Quilted shell, padded collar, zip pockets.', fit: 'Regular, with room for a jumper.', soldOut: [], depth: 0.15, gloss: 0.45, photo: PHOTOS.d4 },
    { id: 'ember', name: 'Ember', price: 165, line: 'Orange hooded puffer with black sleeves.', material: 'Padded shell, lined hood, two pockets.', fit: 'Short and roomy.', soldOut: [], depth: 0.165, gloss: 0.4, photo: PHOTOS.d2 },
    { id: 'drift', name: 'Drift', price: 150, line: 'Black bomber, worn open.', material: 'Smooth shell, grey lining, ribbed trims.', fit: 'Regular.', soldOut: ['S'], depth: 0.125, gloss: 0.4, photo: PHOTOS.d6 },
    { id: 'summit', name: 'Summit', price: 230, line: 'High-shine black puffer.', material: 'Glossy padded shell, ribbed hem.', fit: 'Close at the hem, full in the sleeve.', soldOut: [], depth: 0.16, gloss: 0.7, photo: PHOTOS.d1 }
  ]
};
