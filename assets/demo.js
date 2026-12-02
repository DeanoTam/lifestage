/* Example home for the LifeStage demo: 3-23 Brookwell Dr, North York (listing W13235448, iGUIDE plan June 3, 2026).
   Room geometry traced from the iGUIDE PDF, in cm from the top-left inside corner of each floor. */
window.DEMO = {
  id: 'brookwell-3', title: 'A family townhouse', line: 'Three bedrooms, three floors', cover: 'assets/demo/living-1.jpg', credit: 'Listing photos: RE/MAX Your Community Realty', name: 'Sam and Priya', persona: 'Sam and Priya are a couple buying their first home. They are made up.', base: { storage: ['seasonal', 'winter', 'bedding'] },
  style: 'natural', stages: [{ y: 2027, sc: ['partner', 'wfh', 'host', 'guests'], budget: 7500 }, { y: 2030, sc: ['partner', 'wfh', 'host', 'guests', 'baby'], budget: 2500 }, { y: 2033, sc: ['partner', 'wfh', 'host', 'kids'], budget: 2500 }],
  listing: {
    address: '3-23 Brookwell Drive, North York, ON M3M 2X9', price: 699900, beds: 3, baths: 1, sqft: '1,200', type: 'Condo townhouse',
    fee: 603, taxes: 2356, mls: 'W13235448', brokerage: 'RE/MAX Your Community Realty',
    blurb: 'Beautifully maintained 3-bedroom townhome with about 1,200 sq ft of living space, an updated kitchen, hardwood floors, generous bedrooms and a private courtyard. Minutes from Highway 401, Humber River Hospital, York University and York University subway station.'
  },
  photos: [
    { name: 'floorplan-main.png', src: 'assets/demo/floorplan-main.png', fp: true },
    { name: 'floorplan-upper.png', src: 'assets/demo/floorplan-upper.png', fp: true },
    { name: 'floorplan-basement.png', src: 'assets/demo/floorplan-basement.png', fp: true },
    { name: 'living-1.jpg', src: 'assets/demo/living-1.jpg' },
    { name: 'living-2.jpg', src: 'assets/demo/living-2.jpg' },
    { name: 'living-3.jpg', src: 'assets/demo/living-3.jpg' },
    { name: 'dining-1.jpg', src: 'assets/demo/dining-1.jpg' },
    { name: 'kitchen.jpg', src: 'assets/demo/kitchen.jpg' },
    { name: 'dining-2.jpg', src: 'assets/demo/dining-2.jpg' },
    { name: 'primary-1.jpg', src: 'assets/demo/primary-1.jpg' },
    { name: 'primary-2.jpg', src: 'assets/demo/primary-2.jpg' },
    { name: 'bedroom-2.jpg', src: 'assets/demo/bedroom-2.jpg' },
    { name: 'bedroom-3.jpg', src: 'assets/demo/bedroom-3.jpg' },
    { name: 'bedroom-small.jpg', src: 'assets/demo/bedroom-small.jpg' },
    { name: 'courtyard.jpg', src: 'assets/demo/courtyard.jpg' }
  ],
  space: {
    id: 'brookwell-3',
    address: '3-23 Brookwell Drive, North York',
    short: 'the Brookwell townhouse',
    summary_: 'A 3-bedroom townhouse on three levels: an open kitchen and dining room and a living room with a sliding door to the courtyard on the main floor, three bedrooms and a bath upstairs, and a large unfinished storage room beside the laundry in the basement.',
    seen: 'Hardwood in the living room and bedrooms, marble-look tile in the kitchen and dining area, counters along two kitchen walls, a sliding door from the living room to a fenced courtyard with a gazebo, and an unfinished basement.',
    floors: [
      {
        id: 'main', name: 'Main floor', w: 925, h: 517, outside: { x: 566, y: 517, w: 359, h: 92 },
        rooms: [
          { id: 'din', name: 'Kitchen + dining', type: 'dining', floor: 'tile', x: 0, y: 0, w: 356, h: 517 },
          { id: 'hall1', name: 'Hall', type: 'hall', x: 368, y: 236, w: 189, h: 99 },
          { id: 'foy', name: 'Foyer', type: 'foyer', x: 368, y: 335, w: 116, h: 182 },
          { id: 'clo1', name: 'Closet', type: 'closet', x: 495, y: 345, w: 62, h: 172 },
          { id: 'liv', name: 'Living', type: 'living', x: 566, y: 12, w: 359, h: 505 }
        ],
        fixtures: [
          { type: 'stairs', x: 368, y: 12, w: 189, h: 224 },
          { type: 'counter', x: 0, y: 0, w: 288, h: 62, label: 'Counter' },
          { type: 'fridge', x: 290, y: 0, w: 66, h: 72, label: 'Fridge' },
          { type: 'counter', x: 0, y: 62, w: 62, h: 120, label: 'Counter' }
        ],
        openings: [
          { type: 'window', x1: 0, y1: 169, x2: 0, y2: 190 },
          { type: 'window', x1: 17, y1: 517, x2: 332, y2: 517 },
          { type: 'door', x1: 371, y1: 517, x2: 446, y2: 517 },
          { type: 'window', x1: 452, y1: 517, x2: 475, y2: 517 },
          { type: 'window', x1: 571, y1: 517, x2: 637, y2: 517 },
          { type: 'slider', x1: 642, y1: 517, x2: 830, y2: 517 },
          { type: 'window', x1: 845, y1: 517, x2: 911, y2: 517 },
          { type: 'open', x1: 362, y1: 250, x2: 362, y2: 325 },
          { type: 'open', x1: 561, y1: 236, x2: 561, y2: 335 }
        ]
      },
      {
        id: 'upper', name: 'Upper floor', w: 958, h: 528,
        rooms: [
          { id: 'cloA', name: 'Closet', type: 'closet', x: 0, y: 0, w: 116, h: 175 },
          { id: 'bath', name: 'Bath', type: 'bath', x: 127, y: 0, w: 238, h: 175 },
          { id: 'hall2', name: 'Hall', type: 'hall', x: 292, y: 185, w: 335, h: 95 },
          { id: 'bed2', name: 'Bedroom 2', type: 'bedroom', x: 3, y: 185, w: 277, h: 343 },
          { id: 'bed3', name: 'Bedroom 3', type: 'bedroom', x: 292, y: 292, w: 335, h: 236 },
          { id: 'cloP', name: 'Closet', type: 'closet', x: 590, y: 11, w: 368, h: 64 },
          { id: 'cloB', name: 'Closet', type: 'closet', x: 590, y: 87, w: 37, h: 88 },
          { id: 'pri', name: 'Primary bedroom', type: 'bedroom', x: 638, y: 85, w: 308, h: 443 }
        ],
        fixtures: [
          { type: 'stairs', x: 378, y: 9, w: 188, h: 175 },
          { type: 'closet', x: 292, y: 438, w: 71, h: 90, label: 'Closet' }
        ],
        openings: [
          { type: 'window', x1: 88, y1: 528, x2: 274, y2: 528 },
          { type: 'window', x1: 382, y1: 528, x2: 568, y2: 528 },
          { type: 'window', x1: 686, y1: 528, x2: 842, y2: 528 },
          { type: 'door', in: -1, x1: 286, y1: 195, x2: 286, y2: 265 },
          { type: 'door', in: 1, x1: 300, y1: 286, x2: 368, y2: 286 },
          { type: 'door', in: 1, x1: 632, y1: 195, x2: 632, y2: 265 },
          { type: 'door', x1: 645, y1: 80, x2: 940, y2: 80 },
          { type: 'door', in: -1, x1: 300, y1: 180, x2: 360, y2: 180 }
        ]
      },
      {
        id: 'base', name: 'Basement', w: 948, h: 523,
        rooms: [
          { id: 'util', name: 'Laundry + utility', type: 'utility', x: 0, y: 0, w: 360, h: 523 },
          { id: 'store', name: 'Storage', type: 'storage', x: 373, y: 5, w: 575, h: 518 },
          { id: 'cold', name: 'Cold room', type: 'closet', x: 373, y: 5, w: 203, h: 101 }
        ],
        fixtures: [
          { type: 'cold', x: 373, y: 5, w: 203, h: 101 },
          { type: 'stairs', x: 373, y: 115, w: 101, h: 75 },
          { type: 'post', x: 556, y: 250, w: 30, h: 38 },
          { type: 'washer', x: 180, y: 4, w: 68, h: 68, label: 'Washer' },
          { type: 'dryer', x: 252, y: 4, w: 68, h: 68, label: 'Dryer' },
          { type: 'furnace', x: 20, y: 20, w: 80, h: 80, label: 'Furnace' }
        ],
        openings: [
          { type: 'window', x1: 123, y1: 523, x2: 220, y2: 523 },
          { type: 'open', x1: 366, y1: 280, x2: 366, y2: 370 }
        ]
      }
    ],
    photos: [
      { i: 3, room: 'Living', seen: 'Two sofas in an L, TV on the wall facing them, sliding door to the courtyard' },
      { i: 4, room: 'Living', seen: 'Stairs open into the living room from the hall' },
      { i: 5, room: 'Living', seen: 'Sliding door and two windows along the courtyard wall' },
      { i: 6, room: 'Kitchen + dining', seen: 'Table for four under a chandelier, tile floor' },
      { i: 7, room: 'Kitchen + dining', seen: 'Grey upper cabinets, white stove, double sink' },
      { i: 8, room: 'Kitchen + dining', seen: 'Long window over the dining area, white hutch' },
      { i: 9, room: 'Primary bedroom', seen: 'Queen bed, window on the courtyard side' },
      { i: 10, room: 'Primary bedroom', seen: 'Wall of closets with bifold doors' },
      { i: 11, room: 'Bedroom 2', seen: 'Single bed, window, hardwood' },
      { i: 12, room: 'Bedroom 3', seen: 'Single bed, small closet by the door' },
      { i: 13, room: 'Bedroom 2', seen: 'High window, sloped ceiling detail' },
      { i: 14, room: 'Courtyard', seen: 'Fenced patio with gazebo and barbecue' }
    ],
    anchors: {
      liv: { sofa: { wall: 'right', t: .25 }, sofabed: { wall: 'right', t: .25 }, tvbench: { wall: 'left', t: .05 } },
      pri: { bed: { wall: 'right', t: .5 } },
      bed2: { guestbed: { wall: 'left', t: .7 }, desk: { wall: 'bottom', t: .55 } },
      bed3: { desk: { wall: 'bottom', t: .62 } }
    }
  },
  answers: {
    use: ['live', 'wfh', 'host'], adults: 2, kids: 0, shared: false, pets: [], home: 'hybrid', style: 'natural', budget: 7500,
    storage: ['seasonal', 'winter', 'bedding'], sit: { hostbig: 10, guests: 14, wfhdays: 3, grow: true },
    notes: "Priya's parents stay with us for two weeks every winter. We host Thanksgiving and Diwali every year. Sam works from home three days a week, and we want a baby in the next couple of years."
  },
  roomPhotos: { liv: 'assets/demo/living-1.jpg', din: 'assets/demo/dining-1.jpg', pri: 'assets/demo/primary-1.jpg', bed2: 'assets/demo/bedroom-2.jpg', bed3: 'assets/demo/bedroom-3.jpg' },
  /* photo of a room in a style; strict=true returns null when there isn't one for that purpose */
  look(room, purpose, style, strict) {
    const alias = { office: room === 'bed2' ? 'officeguest' : 'office' }, pu = room === 'bed2' || room === 'bed3' ? alias[purpose] || purpose || (room === 'bed2' ? 'guest' : 'office') : '';
    const k = room + (pu ? '-' + pu : '') + '-' + style; if (DEMO.looks && DEMO.looks.includes(k)) return 'assets/renders/' + k + '.jpg';
    return strict ? null : DEMO.roomPhotos[room];
  },
  looks: Object.keys(window.LOOKITEMS || {}).filter(k => !k.startsWith('apt-'))
};
