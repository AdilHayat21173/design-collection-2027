// Every piece in the shop. Add a line to P, put its photo in img/, then run build.py.
self.HW=(()=>{
// The menu, in order: [page name, label]
const CATS = [['double-beds','Double beds'],['sofa-sets','Sofa sets'],['dining-tables','Dining tables'],['consoles','Consoles'],['corners','Corners'],['tables','Tables'],['rocking-chairs','Rocking chairs'],['chester','Chester'],['coffee-sets','Coffee sets'],['decoration-pieces','Decoration pieces']];
// Groups inside Decoration pieces
const SUBS = [['mirrors-and-frames','Mirrors and frames'],['lamps','Lamps'],['shelves-and-key-holders','Shelves and key holders'],['tableware-and-gifts','Tableware and gifts'],['wall-art-and-clocks','Wall art and clocks']];
// PRICES: write each price here in rupees, for example 'walnut-armchair': 3600,
// The card then shows "Rs. 3,600". Without a price it says "Ask for price".
const PRICES = {
};
// The newest pieces, shown under New arrivals and first on the home page
const NEW = ['floral-barrel-armchair','carved-courtyard-armchair','sculpted-lounge-chair','carved-leg-coffee-tables','walnut-armchair','ball-foot-armchair'];
// [photo name, piece name, category, description, extra photo]
const P = [
['floral-barrel-armchair','Floral barrel armchair','sofa-sets','A curved armchair on turned black posts, with a rust velvet seat and a black flowered back.'],
['carved-courtyard-armchair','Carved low armchair','sofa-sets','A deep, low chair with a carved dark wood base, patterned cushions and tassels on the arms.'],
['sculpted-lounge-chair','Sculpted lounge chair','rocking-chairs','A long reclining chair with a buttoned cream seat on a flowing, polished wood base.'],
['carved-leg-coffee-tables','Carved-leg coffee tables','coffee-sets','Two round coffee tables with a lower shelf and white legs carved in long leaves.'],
['walnut-armchair','Wide-arm wooden armchair','sofa-sets','A low armchair with rounded solid wood arms and thick cream cushions.','walnut-armchair-side'],
['ball-foot-armchair','Ball-foot armchair and side table','sofa-sets','A black and mustard chair on round wooden feet, shown with a turned side table in the same mustard.'],
['eight-point-star-mirror','Eight-point star mirror','mirrors-and-frames','A mirror in an eight-point star frame, carved in squares and leaves and painted red, green, blue and orange.'],
['petal-edge-tables','Petal-edge tables','tables','Low side tables with a scalloped edge and stained tops in red, yellow and teal, on black hairpin legs.'],
['painted-chest-of-drawers','Painted chest of drawers','chester','Three drawers painted in diamonds and flowers, set in a carved frame with ring pulls.'],
['tall-painted-cabinet','Tall painted cabinet','corners','A standing cabinet with an arched open shelf above, two carved doors and painted flower borders.'],
['painted-pedestal-lamps','Painted pedestal lamps','lamps','Square pedestal lamps with carved and flower-painted panels on every side.'],
['coaster-set','Painted coaster set','tableware-and-gifts','Square coasters painted with a four-way flower on red, kept in a matching holder.','coaster-set-open'],
['carved-door-panel','Carved door panel','wall-art-and-clocks','A pair of small carved doors between turned posts, with a shell crest and brass rings. Stands or hangs.'],
['leaf-coffee-table','Leaf coffee table','coffee-sets','A coffee table cut in the shape of a split leaf, with carved veins and four round legs.'],
['painted-tea-set','Painted tea set','coffee-sets','Kettle, mugs and tray painted with vines and flowers on black.'],
['live-edge-ring-lamp','Natural-edge ring lamp','lamps','A hollow slice of trunk with a single warm bulb inside, on a dark block base.'],
['cusped-arch-mirror','Carved arch mirror','mirrors-and-frames','A tall wall mirror with a scalloped arch and carved pillars inside a deep frame.'],
['painted-tissue-box','Painted tissue box','tableware-and-gifts','A lidded tissue box with raised flowers, vines and white dots on black and deep red.','painted-tissue-box-close-up'],
['painted-floral-mirror','Painted flower mirror','mirrors-and-frames','A large mirror framed in carving, with an inner border of painted flower tiles.'],
['tripod-floor-lamps','Tripod floor lamps','lamps','Pale wood tripod lamps with a round fabric shade. Shown in five shade colours.'],
['carved-key-cabinet','Carved key cabinet','shelves-and-key-holders','A two-door wall cabinet carved all over with rosettes and leaves.'],
['tree-of-life-key-holder','Tree key holder','shelves-and-key-holders','A carved round tree above a small shelf, with five hooks for keys.'],
['painted-floor-lamp','Painted floor lamp','lamps','A tall square column lamp covered in painted flower squares, with a fabric shade.'],
['round-mirror-and-shelf','Round mirror and shelf','consoles','A round mirror with a carved vine border and a matching wall shelf.'],
['embroidered-stool','Embroidered stool','sofa-sets','A round stool with four curved legs and a cushion embroidered with flowers.'],
['seven-section-tray','Seven-section dry fruit tray','tableware-and-gifts','A round wooden tray with seven carved hollows for nuts and dried fruit.'],
['oval-carved-clock','Oval carved clock','wall-art-and-clocks','An oval wall clock with carved scrolls and raised green numerals.'],
['carved-shelf-and-frame','Carved shelf and frame','consoles','A deep carved wall shelf shown with a matching frame of cut rosettes.'],
['calligraphy-wall-panel','Calligraphy wall panel','wall-art-and-clocks','A wide wall panel with carved and painted Arabic calligraphy in a leaf-carved frame.'],
['tall-arched-mirror','Tall arched mirror','mirrors-and-frames','A narrow full-length mirror with an arched opening and fine carving down both sides.'],
['live-edge-side-table','Natural-edge side table','tables','A slice of trunk with the bark left on, on three black metal legs.'],
['painted-door-panel','Painted door panel','wall-art-and-clocks','Two small carved doors between painted pillars, with flowers in blue, red and green.'],
['painted-serving-tray','Painted serving tray','tableware-and-gifts','A black tray with cut-out handles, painted with leaves, vines and dots.'],
['little-houses-key-holder','Little houses key holder','shelves-and-key-holders','A row of bright painted houses on a weathered board, with four key hooks.'],
['dressing-table-mirror','Dressing mirror with drawer','consoles','A tilting mirror on turned posts above a low table with one drawer.'],
['stacked-pendant-light','Stacked pendant light','lamps','A hanging lamp built from stacked, turned wooden squares around a single bulb.'],
['arched-tabletop-mirror','Arched mirror with painted edge','mirrors-and-frames','A leaf-carved frame with a painted scallop border around the glass.'],
['leaf-serving-platter','Leaf serving platter','tableware-and-gifts','A leaf-shaped board with three hollows and a stem handle.'],
['carved-arch-frame','Carved arch frame','mirrors-and-frames','A deep frame with a small arched opening and a painted panel above it.'],
['log-candle-centrepiece','Log candle centrepiece','tableware-and-gifts','A ring of bark-edged wood with places for seven small candles and a hollow centre.'],
['autumn-leaf-key-holder','Autumn leaf key holder','shelves-and-key-holders','Three carved leaves in warm colours above three key hooks.'],
['leaf-carved-frame','Leaf-carved picture frame','mirrors-and-frames','A picture frame with a running leaf border and carved corner squares.'],
['hanging-picket-shelf','Hanging picket shelf','shelves-and-key-holders','A rope-hung rack with three small shelves and hooks below.'],
['tile-back-wall-shelf','Wall shelf with leaf tile','shelves-and-key-holders','A tall single shelf with curved supports and a green leaf-and-acorn tile.']
].map(([id,n,c,d,x])=>({id,n,c,d,pics:x?[id,x]:[id],price:PRICES[id]||0,fresh:NEW.includes(id)}));
return{CATS,SUBS,P};
})();
