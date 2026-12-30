// Every piece in the shop. Add a line to P, put its photo in img/, then run build.py.
self.HW=(()=>{
const CATS = ['Mirrors and frames','Lamps','Tables and seating','Cabinets and storage','Shelves and key holders','Tableware and gifts','Wall art and clocks'];
// [photo name, piece name, category number, description, extra photo]
const P = [
['eight-point-star-mirror','Eight-point star mirror',0,'A mirror in an eight-point star frame, carved in squares and leaves and painted red, green, blue and orange.'],
['petal-edge-tables','Petal-edge tables',2,'Low side tables with a scalloped edge and stained tops in red, yellow and teal, on black hairpin legs.'],
['painted-chest-of-drawers','Painted chest of drawers',3,'Three drawers painted in diamonds and flowers, set in a carved frame with ring pulls.'],
['tall-painted-cabinet','Tall painted cabinet',3,'A standing cabinet with an arched open shelf above, two carved doors and painted flower borders.'],
['painted-pedestal-lamps','Painted pedestal lamps',1,'Square pedestal lamps with carved and flower-painted panels on every side.'],
['coaster-set','Painted coaster set',5,'Square coasters painted with a four-way flower on red, kept in a matching holder.','coaster-set-open'],
['carved-door-panel','Carved door panel',6,'A pair of small carved doors between turned posts, with a shell crest and brass rings. Stands or hangs.'],
['leaf-coffee-table','Leaf coffee table',2,'A coffee table cut in the shape of a split leaf, with carved veins and four round legs.'],
['painted-tea-set','Painted tea set',5,'Kettle, mugs and tray painted with vines and flowers on black.'],
['live-edge-ring-lamp','Natural-edge ring lamp',1,'A hollow slice of trunk with a single warm bulb inside, on a dark block base.'],
['cusped-arch-mirror','Carved arch mirror',0,'A tall wall mirror with a scalloped arch and carved pillars inside a deep frame.'],
['painted-tissue-box','Painted tissue box',5,'A lidded tissue box with raised flowers, vines and white dots on black and deep red.','painted-tissue-box-close-up'],
['painted-floral-mirror','Painted flower mirror',0,'A large mirror framed in carving, with an inner border of painted flower tiles.'],
['tripod-floor-lamps','Tripod floor lamps',1,'Pale wood tripod lamps with a round fabric shade. Shown in five shade colours.'],
['carved-key-cabinet','Carved key cabinet',3,'A two-door wall cabinet carved all over with rosettes and leaves.'],
['tree-of-life-key-holder','Tree key holder',4,'A carved round tree above a small shelf, with five hooks for keys.'],
['painted-floor-lamp','Painted floor lamp',1,'A tall square column lamp covered in painted flower squares, with a fabric shade.'],
['round-mirror-and-shelf','Round mirror and shelf',0,'A round mirror with a carved vine border and a matching wall shelf.'],
['embroidered-stool','Embroidered stool',2,'A round stool with four curved legs and a cushion embroidered with flowers.'],
['seven-section-tray','Seven-section dry fruit tray',5,'A round wooden tray with seven carved hollows for nuts and dried fruit.'],
['oval-carved-clock','Oval carved clock',6,'An oval wall clock with carved scrolls and raised green numerals.'],
['carved-shelf-and-frame','Carved shelf and frame',4,'A deep carved wall shelf shown with a matching frame of cut rosettes.'],
['calligraphy-wall-panel','Calligraphy wall panel',6,'A wide wall panel with carved and painted Arabic calligraphy in a leaf-carved frame.'],
['tall-arched-mirror','Tall arched mirror',0,'A narrow full-length mirror with an arched opening and fine carving down both sides.'],
['live-edge-side-table','Natural-edge side table',2,'A slice of trunk with the bark left on, on three black metal legs.'],
['painted-door-panel','Painted door panel',6,'Two small carved doors between painted pillars, with flowers in blue, red and green.'],
['painted-serving-tray','Painted serving tray',5,'A black tray with cut-out handles, painted with leaves, vines and dots.'],
['little-houses-key-holder','Little houses key holder',4,'A row of bright painted houses on a weathered board, with four key hooks.'],
['dressing-table-mirror','Dressing mirror with drawer',0,'A tilting mirror on turned posts above a low table with one drawer.'],
['stacked-pendant-light','Stacked pendant light',1,'A hanging lamp built from stacked, turned wooden squares around a single bulb.'],
['arched-tabletop-mirror','Arched mirror with painted edge',0,'A leaf-carved frame with a painted scallop border around the glass.'],
['leaf-serving-platter','Leaf serving platter',5,'A leaf-shaped board with three hollows and a stem handle.'],
['carved-arch-frame','Carved arch frame',0,'A deep frame with a small arched opening and a painted panel above it.'],
['log-candle-centrepiece','Log candle centrepiece',5,'A ring of bark-edged wood with places for seven small candles and a hollow centre.'],
['autumn-leaf-key-holder','Autumn leaf key holder',4,'Three carved leaves in warm colours above three key hooks.'],
['leaf-carved-frame','Leaf-carved picture frame',0,'A picture frame with a running leaf border and carved corner squares.'],
['hanging-picket-shelf','Hanging picket shelf',4,'A rope-hung rack with three small shelves and hooks below.'],
['tile-back-wall-shelf','Wall shelf with leaf tile',4,'A tall single shelf with curved supports and a green leaf-and-acorn tile.']
].map(([id,n,c,d,x])=>({id,n,c,d,pics:x?[id,x]:[id]}));
return{CATS,P};
})();
