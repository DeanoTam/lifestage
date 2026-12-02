/* Michelle's apartment: the LifeStage demo. Nine listing photos with everything taken out, no floor plan, so every size here is an estimate read from the photos.
   Units are cm from the top-left inside corner. Photo credit: ROYAL LEPAGE IGNITE REALTY, Brokerage. */
(() => {
  const A = 'assets/apt/', R = (id, name, type, x, y, w, h, o) => ({ id, name, type, x, y, w, h, ...o });
  const ph = (f, room, label) => ({ name: f, src: A + f, room, label });
  const E = 'assets/renders/m2e-';
  const photos = [
    ph('10-entry.jpg', 'ent', 'Entry'), ph('11-hallway-and-kitchen.jpg', 'hal', 'Hall'), ph('13-kitchen.jpg', 'kit', 'Kitchen'), ph('14-living-room.jpg', 'liv', 'Living'),
    ph('19-bedroom-1.jpg', 'pri', 'Bedroom 1'), ph('22-bathroom-1.jpg', 'ba1', 'Bathroom 1'), ph('23-den.jpg', 'den', 'Den'), ph('28-bedroom-2.jpg', 'bed2', 'Bedroom 2'), ph('29-bathroom-2.jpg', 'ba2', 'Bathroom 2')
  ].map(p => ({ ...p, src: E + p.room + '.jpg' }));
  photos.push({ name: 'balcony.jpg', src: E + 'bal.jpg', room: 'bal', label: 'Balcony' });
  const space = {
    id: 'michelle-apt', address: "Michelle's apartment", short: 'the apartment', est: true,
    floors: [{
      id: 'apt', name: 'Apartment', w: 1270, h: 975,
      rooms: [
        R('ent', 'Entry', 'foyer', 350, 0, 120, 150, { floor: 'wood' }), R('hal', 'Hall', 'hall', 350, 150, 120, 340), R('clo', 'Closet', 'closet', 270, 0, 70, 110),
        R('kit', 'Kitchen', 'kitchen', 480, 240, 230, 250, { floor: 'wood' }),
        R('den', 'Den', 'bedroom', 50, 120, 290, 210, { den: 1 }), R('ba1', 'Bathroom 1', 'bath', 210, 340, 130, 160), R('ba2', 'Bathroom 2', 'bath', 0, 340, 200, 160),
        R('pri', 'Bedroom 1', 'bedroom', 0, 510, 335, 340), R('liv', 'Living and dining', 'living', 345, 490, 600, 360),
        R('bed2', 'Bedroom 2', 'bedroom', 955, 530, 310, 320), R('clo2', 'Closet', 'closet', 955, 460, 250, 60), R('bal', 'Balcony', 'balcony', 345, 862, 600, 110, { floor: 'grass' })
      ],
      fixtures: [
        { type: 'counter', x: 480, y: 240, w: 150, h: 62, label: 'Counter' }, { type: 'fridge', x: 636, y: 240, w: 74, h: 72, label: 'Fridge' }, { type: 'counter', x: 480, y: 302, w: 62, h: 168, label: 'Peninsula' },
        { type: 'post', x: 604, y: 806, w: 34, h: 44 }, { type: 'furnace', x: 345, y: 780, w: 55, h: 70, label: 'Heating' },
        { type: 'tub', x: 214, y: 344, w: 122, h: 66 }, { type: 'sink', x: 290, y: 420, w: 46, h: 60 }, { type: 'toilet', x: 222, y: 445, w: 42, h: 50 }, { type: 'shower', x: 4, y: 344, w: 92, h: 92 }, { type: 'sink', x: 150, y: 346, w: 46, h: 74 }, { type: 'toilet', x: 152, y: 440, w: 44, h: 52 }
      ],
      openings: [
        { type: 'door', x1: 368, y1: 0, x2: 452, y2: 0, in: 1 }, { type: 'open', x1: 354, y1: 150, x2: 466, y2: 150 }, { type: 'open', x1: 354, y1: 490, x2: 466, y2: 490 }, { type: 'open', x1: 548, y1: 490, x2: 706, y2: 490 }, { type: 'open', x1: 475, y1: 255, x2: 475, y2: 484 },
        { type: 'door', x1: 345, y1: 150, x2: 345, y2: 225, in: -1 }, { type: 'door', x1: 345, y1: 415, x2: 345, y2: 485, in: -1 }, { type: 'door', x1: 340, y1: 520, x2: 340, y2: 598, in: -1 }, { type: 'door', x1: 20, y1: 505, x2: 88, y2: 505, in: -1 }, { type: 'door', x1: 950, y1: 752, x2: 950, y2: 832, in: 1 }, { type: 'door', x1: 345, y1: 30, x2: 345, y2: 85, in: -1 },
        { type: 'window', x1: 415, y1: 856, x2: 595, y2: 856 }, { type: 'slider', x1: 655, y1: 856, x2: 880, y2: 856 }, { type: 'window', x1: 20, y1: 850, x2: 220, y2: 850 }, { type: 'window', x1: 0, y1: 680, x2: 0, y2: 835 }, { type: 'window', x1: 1030, y1: 850, x2: 1180, y2: 850 }
      ]
    }],
    anchors: {},
    purpose0: { bed2: 'guest', den: 'lounge' },
    existing: []
  };
  window.DEMO2 = {
    id: space.id, title: "Michelle's apartment", line: 'Two bedrooms and a den, empty on move-in day', cover: E + 'liv.jpg', credit: 'Listing photos: Royal LePage Ignite Realty, Brokerage', name: 'Michelle',
    persona: "Michelle is 24 and just got the keys to this apartment. It is completely empty. This is a made-up customer.",
    photos, space,
    roomPhotos: { liv: E + 'liv.jpg', pri: E + 'pri.jpg', bed2: E + 'bed2.jpg', den: E + 'den.jpg', kit: E + 'kit.jpg', ent: E + 'ent.jpg', ba2: E + 'ba2.jpg', bal: E + 'bal.jpg' },
    style: 'natural', stages: [{ y: 2027, sc: ['first', 'wfh', 'garden'], budget: 3300 }, { y: 2030, sc: ['partner', 'wfh', 'cat', 'host', 'guests', 'garden'], budget: 4000 }, { y: 2033, sc: ['partner', 'baby', 'wfh', 'cat', 'host', 'garden'], budget: 2500 }],
    looks: Object.keys(window.LOOKITEMS || {}).filter(k => /^m[23]/.test(k))
  };
})();
