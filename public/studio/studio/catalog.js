/* InspaceCraft Discovery Studio · catalogue
   Everything the studio sells lives here: packages, materials, colours, mood boards,
   rates and standard quantities. Change this file and the whole studio follows. */
window.IC_CATALOG = {
  version: '2026.11',
  brand: { name: 'InspaceCraft', city: 'Ranchi', address: '2nd Floor, Ekatvam Heights, Kokar Kantatoli Road, Ranchi', phone: '+91 90318 00901', email: 'inspacecraft@gmail.com', portal: 'studio.inspacecraft.com' },

  bhk: ['1 BHK', '2 BHK', '3 BHK', '3+ BHK'],
  stdArea: [550, 900, 1250, 1700],
  gst: 18,
  fee: 0,

  tiers: {
    b: { name: 'Essential', tag: 'Smart and functional', about: 'Practical interiors with quality materials and essential features.', days: 45, warranty: '5 years' },
    s: { name: 'Comfort', tag: 'Premium and refined', about: 'Upgraded finishes, better hardware and more storage solutions.', days: 50, warranty: '10 years' },
    p: { name: 'Luxury', tag: 'Bespoke and signature', about: 'Premium materials, designer details and a truly personalised home.', days: 60, warranty: '15 years' }
  },

  /* Same room in each package. Replace each img with your own or AI images of that room (files go in img/). */
  roomCompare: [
    /* Same room, three packages. Photos live in img/compare/<room>-<essential|comfort|luxury>.webp */
    { key: 'living', name: 'Living room',
      notes: { b: 'Floating laminate TV unit, texture paint accent wall, plain gypsum ceiling, fabric sofa', s: 'Sage fluted panel TV wall, oak woodgrain TV unit, cove ceiling with profile lights, velvet sofa', p: 'Walnut slat wall with brass strips, marble-top TV unit, layered cove ceiling with designer pendant, marble floor' } },
    { key: 'kitchen', name: 'Kitchen',
      notes: { b: 'Matte laminate shutters, black granite top, ceramic wall tiles', s: 'Sage and high-gloss shutters, white quartz top, subway tile backsplash, under-cabinet lights, cove ceiling', p: 'Handle-less graphite cabinets, walnut finish wall units, marble-look stone top and backsplash, built-in oven and microwave' } },
    { key: 'bedroom', name: 'Master bedroom',
      notes: { b: 'Laminate headboard, storage bed, swing laminate wardrobe, plain ceiling with LED panels', s: 'Upholstered headboard, sage fluted wall, high-gloss sliding wardrobe, cove ceiling', p: 'Tall padded headboard with brass trims, walnut slat wall, lit fluted-glass wardrobe, brass pendants, marble floor' } },
    { key: 'kids', name: 'Kids room',
      notes: { b: 'Laminate bed with drawers, open study table, two-tone wardrobe with knobs', s: 'Rounded-edge bed with drawers, study with pin-up board, rainbow wall art, louvred wardrobe, cove ceiling', p: 'Upholstered bed with trundle, walnut study with lit shelves, cloud wallpaper and pendant, glass and lacquer wardrobe, wooden floor' } }
  ],

  /* Offers page. Sample offers: change titles, prices and end dates here. */
  offers: [
    { id: 'kitchen', title: 'Modular kitchen', img: 'k-modern', was: 220000, now: 179000, ends: '2026-12-31', note: 'L-shaped kitchen up to 10 ft with quartz top and soft-close drawers.' },
    { id: 'wardrobe', title: 'Sliding wardrobe', img: 'b-wardrobe', was: 95000, now: 78000, ends: '2026-12-31', note: '7 ft sliding wardrobe with loft in acrylic finish.' },
    { id: 'ceiling', title: 'False ceiling, full home', img: 'x-ceiling', was: 85000, now: 69000, ends: '2026-12-15', note: 'Gypsum ceiling with cove lighting for a 2 BHK.' },
    { id: 'tv', title: 'TV unit with fluted wall', img: 'l-tv', was: 60000, now: 48000, ends: '2026-12-15', note: 'Floating TV unit with fluted back panel, up to 8 ft.' },
    { id: 'pooja', title: 'Pooja unit', img: 'x-pooja', was: 32000, now: 26000, ends: '2026-12-31', note: 'CNC jaali pooja unit with back lighting.' },
    { id: 'kids', title: 'Kids room package', img: 'c-colorpop', was: 120000, now: 99000, ends: '2026-12-31', note: 'Bed with storage, study table and wardrobe.' }
  ],
  requestRooms: ['Living room', 'Kitchen', 'Master bedroom', 'Kids room', 'Bedroom 2', 'Pooja room', 'Full home'],
  promptIdeas: ['Warm wood and white', 'Lots of storage', 'Modern and minimal', 'Pastel kids room', 'Luxury with brass', 'Easy to clean for monsoon'],
  /* Package comparison, from the InspaceCraft Interior Collections brochure */
  materials: [
    ['Surface finish', ['0.8 mm laminates', '1 mm laminates / acrylic', 'Veneer / PU / Deco PU']],
    ['Core material (carcass)', ['Pre-laminated board / HDHMR', 'HDHMR / BWR plywood', 'Premium BWP plywood']],
    ['Edge banding', ['0.8 mm PVC', '1 mm PVC', '1 to 2 mm PVC / ABS']],
    ['Hardware', ['Standard (branded)', 'Soft-close (branded)', 'Premium systems (Blum / Hafele)']],
    ['Countertop', ['Standard granite', 'Premium granite / quartz', 'Quartz / premium stone']],
    ['Backsplash', ['Tiles / granite', 'Premium tile / quartz', 'Full-height quartz / stone']],
    ['Handles', ['Basic (aluminium / SS)', 'Premium / profile handles', 'Designer / integrated']],
    ['Lighting', ['Basic LED', 'Cove and profile lighting (selected)', 'Layered and designer lighting']],
    ['Overall look', ['Clean and practical', 'Elegant and modern', 'Exclusive and customised']]
  ],
  /* Material finishes shown as samples */
  finishes3: [
    { name: 'Laminates (0.8 mm)', colors: ['#cfc8bf', '#a98b6a', '#8a8580'], points: ['Durable and cost-effective', 'Wide range of colours and woodgrains', 'Easy to maintain'] },
    { name: 'Laminates (1 mm) / Acrylic', colors: ['#d9d6d1', '#b9b3ab', '#9d978f'], points: ['Thicker, more durable laminates', 'High-gloss or matte acrylic options', 'Better finish and look'] },
    { name: 'Veneer / PU / Deco PU', colors: ['#7a4e2d', '#a8743f', '#c9a37a'], points: ['Natural wood veneer (walnut, oak, teak, ash)', 'Premium PU / Deco PU paint finish (matte, satin or high-gloss)', 'Custom textures: fluted, grooved, CNC panels'] }
  ],
  /* Room-wise material guide: [component, [Essential, Comfort, Luxury]] */
  roomGuide: [
    { key: 'kitchen', name: 'Kitchen', img: 'compare/kitchen', rows: [
      ['Carcass', ['Pre-laminated / HDHMR', 'HDHMR / BWR plywood', 'Premium BWP plywood']],
      ['Shutters', ['0.8 mm laminate', '1 mm laminate / acrylic', 'Veneer / PU / Deco PU / acrylic']],
      ['Countertop', ['Standard granite', 'Premium granite / quartz', 'Quartz / premium stone']],
      ['Backsplash', ['Tile / granite', 'Premium tile / quartz', 'Full-height quartz / stone']],
      ['Hardware', ['Standard telescopic', 'Soft-close channels', 'Premium systems (Blum / Hafele)']],
      ['Accessories', ['Basic baskets', 'Selected pull-outs, cutlery, bottle pull-out', 'Premium organisers, magic corner, pantry']]
    ] },
    { key: 'wardrobe', name: 'Wardrobe', img: 'compare/bedroom', rows: [
      ['Carcass', ['Pre-laminated board', 'HDHMR / plywood', 'Premium plywood']],
      ['Shutters', ['0.8 mm laminate', '1 mm laminate / PU / acrylic', 'Veneer / PU / Deco PU']],
      ['Hinges and drawers', ['Standard', 'Soft-close', 'Premium soft-close']],
      ['Handles', ['Basic', 'Premium / profile', 'Designer / integrated']],
      ['Accessories', ['Hanging rod', 'Selected accessories', 'Pull-down hanger, tie, belt, trouser, jewellery organiser']],
      ['Lighting', ['None', 'Optional', 'Sensor-based LED lighting']]
    ] },
    { key: 'living', name: 'Living / TV unit', img: 'compare/living', rows: [
      ['TV unit finish', ['Laminate', '1 mm laminate / acrylic', 'Veneer / PU / Deco PU']],
      ['Back panel', ['Laminate', 'Fluted / textured laminate', 'Veneer / stone / decorative panel']],
      ['Storage', ['Basic', 'Enhanced', 'Customised']],
      ['Glass shutters', ['Optional', 'Selected', 'Premium (tinted / reeded / fluted)']],
      ['Lighting', ['Basic LED', 'Cove / profile (selected)', 'Integrated designer lighting']]
    ] },
    { key: 'bedroom', name: 'Bedroom', img: 'compare/bedroom', rows: [
      ['Bed back panel', ['Laminate', 'Upholstered / laminate', 'Upholstered / veneer / PU']],
      ['Bedside and dressing', ['Laminate', 'Laminate / acrylic', 'Veneer / PU / stone']],
      ['Study table', ['Laminate', '1 mm laminate', 'Veneer / PU']],
      ['Wardrobe (internal)', ['Basic', 'Selected', 'Premium accessories']],
      ['Mirror and lighting', ['Standard', 'Bevelled / LED optional', 'Designer LED mirror / decorative lighting']]
    ] }
  ],
  /* Material price list: [material, unit, price in rupees, note]. Filled from the Materials tab of the price sheet. */
  materialPrices: [],
  /* Other key materials */
  otherMaterials: [
    ['Doors and frames', ['Standard / laminate', 'Premium laminate', 'Veneer / PU / designer']],
    ['Flooring', ['Existing / standard', 'Premium tiles', 'Large-format tiles / marble (optional)']],
    ['Wall finish', ['Standard paint', 'Premium washable paint / wallpaper', 'Designer paint / veneer / stone']],
    ['False ceiling', ['Basic gypsum', 'Multi-level gypsum', 'Designer ceiling']],
    ['Lighting', ['Basic LED', 'Cove and profile (selected)', 'Layered and designer lighting']],
    ['Glass and metal', ['Standard glass / aluminium', 'Toughened glass / premium profile', 'Tinted / fluted glass, brass / champagne metal']]
  ],
  /* Approved brands and partners */
  brands: [
    ['Laminates', 'Greenlam, Merino, Century Laminates, Royale Touche'],
    ['Hardware', 'Hettich, Hafele, Blum, Ebco, Ozone'],
    ['Acrylic / PU', 'Senosan, Rehau, ICA (PU finishes)'],
    ['Countertops', 'AGL Quartz, Caesarstone, Kalinga Stone'],
    ['Paints', 'Asian Paints, Berger, Nerolac']
  ],

  /* ---------- Colours and finishes ---------- */
  codes: { paint: 'P', shutter: 'S', wood: 'W', fabric: 'F', metal: 'M', stone_b: 'G', stone_s: 'Q', stone_p: 'SS', floor: 'FL', tile: 'T' },
  swatches: {
    paint: [
      { id: 'chalk', name: 'Chalk White', hex: '#F2F0EB' }, { id: 'warmwhite', name: 'Warm White', hex: '#F4EFE6' },
      { id: 'linen', name: 'Linen', hex: '#EDE3D3' }, { id: 'greige', name: 'Greige', hex: '#CFC6BA' },
      { id: 'sagemist', name: 'Sage Mist', hex: '#C9D1BC' }, { id: 'powder', name: 'Powder Blue', hex: '#CDDBE3' },
      { id: 'blushp', name: 'Blush Pink', hex: '#EBD3CC' }, { id: 'lavender', name: 'Lavender', hex: '#D9D2E6' },
      { id: 'mustardp', name: 'Ochre', hex: '#D4A64A' }, { id: 'terracottap', name: 'Terracotta', hex: '#C98A6E' },
      { id: 'olivep', name: 'Olive', hex: '#8E8F6A' }, { id: 'deepgreen', name: 'Deep Green', hex: '#4E6B4A' },
      { id: 'navyp', name: 'Navy', hex: '#34425E' }, { id: 'charcoalp', name: 'Charcoal', hex: '#47464A' }
    ],
    shutter: [
      { id: 'frosty', name: 'Frosty White', hex: '#F3F2EE' }, { id: 'ivory', name: 'Ivory', hex: '#EEE6D6' },
      { id: 'cashmere', name: 'Cashmere', hex: '#D8CAB6' }, { id: 'pebble', name: 'Pebble Grey', hex: '#B5B0A8' },
      { id: 'graphite', name: 'Graphite', hex: '#46484C' }, { id: 'sage', name: 'Sage', hex: '#93A384' },
      { id: 'olive', name: 'Olive', hex: '#6F7552' }, { id: 'forest', name: 'Forest', hex: '#4B6447' },
      { id: 'powderblue', name: 'Powder Blue', hex: '#A9C0CF' }, { id: 'teal', name: 'Teal', hex: '#3F6E7A' },
      { id: 'navy', name: 'Navy', hex: '#2E3C59' }, { id: 'blush', name: 'Blush', hex: '#E2BFB6' },
      { id: 'terracotta', name: 'Terracotta', hex: '#B4664A' }, { id: 'mustard', name: 'Mustard', hex: '#C9A04A' },
      { id: 'lilac', name: 'Lilac', hex: '#B9AECF' }
    ],
    wood: [
      { id: 'ash', name: 'Ash', hex: '#D9CCB8' }, { id: 'lightoak', name: 'Light Oak', hex: '#D3B48A' },
      { id: 'oak', name: 'Natural Oak', hex: '#BE935F' }, { id: 'teak', name: 'Teak', hex: '#8E5D36' },
      { id: 'walnut', name: 'Walnut', hex: '#6B4A33' }, { id: 'wenge', name: 'Wenge', hex: '#3E2D24' }
    ],
    fabric: [
      { id: 'oatmeal', name: 'Oatmeal', hex: '#D8CDBD' }, { id: 'ivoryf', name: 'Ivory', hex: '#EEE7D9' },
      { id: 'stone', name: 'Stone', hex: '#A9A196' }, { id: 'charcoal', name: 'Charcoal', hex: '#4A4A4C' },
      { id: 'sagef', name: 'Sage', hex: '#93A384' }, { id: 'tealf', name: 'Teal', hex: '#3F6E7A' },
      { id: 'navyf', name: 'Navy', hex: '#2E3C59' }, { id: 'sky', name: 'Sky', hex: '#9CC3DE' },
      { id: 'mustardf', name: 'Mustard', hex: '#C9A04A' }, { id: 'rust', name: 'Rust', hex: '#A8553A' },
      { id: 'blushf', name: 'Blush', hex: '#E2B9AE' }, { id: 'lavenderf', name: 'Lavender', hex: '#B8AED3' },
      { id: 'burgundy', name: 'Burgundy', hex: '#7A2E35' }
    ],
    metal: [
      { id: 'black', name: 'Matt Black', hex: '#202021' }, { id: 'brass', name: 'Brushed Brass', hex: '#C3A065' },
      { id: 'chrome', name: 'Chrome', hex: '#D4D7DA' }, { id: 'gunmetal', name: 'Gunmetal', hex: '#5C5F63' },
      { id: 'rosegold', name: 'Rose Gold', hex: '#C89B88' }
    ],
    stone_b: [
      { id: 'blackgalaxy', name: 'Black Galaxy granite', hex: '#5E5E64', tex: 'speckle' },
      { id: 'steelgrey', name: 'Steel Grey granite', hex: '#B9B9BD', tex: 'speckle' },
      { id: 'tanbrown', name: 'Tan Brown granite', hex: '#CC9A70', tex: 'speckle' },
      { id: 'absblack', name: 'Absolute Black granite', hex: '#46464A', tex: 'speckle' }
    ],
    stone_s: [
      { id: 'snow', name: 'Snow White quartz', hex: '#F4F3F0', tex: 'veined' },
      { id: 'carraraq', name: 'Carrara quartz', hex: '#F0EFEB', tex: 'veined' },
      { id: 'concrete', name: 'Concrete Grey quartz', hex: '#B3B1AC', tex: 'speckle' },
      { id: 'sand', name: 'Beige Sand quartz', hex: '#E3D5BE', tex: 'speckle' }
    ],
    stone_p: [
      { id: 'calacatta', name: 'Calacatta Gold', hex: '#F3EDE2', tex: 'veined' },
      { id: 'statuario', name: 'Statuario', hex: '#F5F5F3', tex: 'veined' },
      { id: 'nero', name: 'Nero Marquina', hex: '#F0F0F0', tex: 'darkvein' },
      { id: 'travertine', name: 'Travertine', hex: '#DCCAA9', tex: 'veined' }
    ],
    floor: [
      { id: 'f_lightoak', name: 'Light oak planks', hex: '#DCC096', tex: 'planks' },
      { id: 'f_oak', name: 'Natural oak planks', hex: '#C4996C', tex: 'planks' },
      { id: 'f_walnut', name: 'Walnut planks', hex: '#80593B', tex: 'planks' },
      { id: 'f_white', name: 'White marble', hex: '#F1EFEA', tex: 'marble' },
      { id: 'f_grey', name: 'Grey marble', hex: '#C9C7C3', tex: 'marble' },
      { id: 'f_beige', name: 'Beige vitrified tiles', hex: '#E0D6C4', tex: 'tiles' },
      { id: 'f_greytile', name: 'Grey vitrified tiles', hex: '#BEBCB7', tex: 'tiles' },
      { id: 'f_terracotta', name: 'Terracotta tiles', hex: '#BC7A5E', tex: 'tiles' }
    ],
    tile: [
      { id: 't_white', name: 'Glossy White', hex: '#F4F3EF' }, { id: 't_sage', name: 'Sage', hex: '#A9B79A' },
      { id: 't_blue', name: 'Pale Blue', hex: '#B9CBD7' }, { id: 't_grey', name: 'Dove Grey', hex: '#C0BCB5' },
      { id: 't_blush', name: 'Blush', hex: '#E6C8BE' }, { id: 't_green', name: 'Bottle Green', hex: '#557560' },
      { id: 't_terra', name: 'Terracotta', hex: '#C47E60' }
    ]
  },
  finishes: {
    cabinet: { b: ['matte', 'suede', 'woodgrain'], s: ['gloss', 'matteacr', 'woodgrain'], p: ['lacquer', 'pumatte', 'veneer'] },
    feature: { b: ['texture'], s: ['fluted', 'flutedwood'], p: ['slats'] },
    splash: { b: ['tile'], s: ['tile'], p: ['glass'] }
  },
  finishNames: {
    matte: { name: 'Matte laminate' }, suede: { name: 'Suede laminate' }, woodgrain: { name: 'Woodgrain laminate', wood: true },
    gloss: { name: 'High-gloss acrylic' }, matteacr: { name: 'Matte acrylic' },
    lacquer: { name: 'Gloss PU lacquer' }, pumatte: { name: 'Matte PU' }, veneer: { name: 'Natural veneer', wood: true },
    texture: { name: 'Texture paint', paint: true }, fluted: { name: 'Fluted panel' }, flutedwood: { name: 'Fluted woodgrain', wood: true },
    slats: { name: 'Veneer slats', wood: true }, tile: { name: 'Tiles' }, glass: { name: 'Back-painted glass' }
  },

  /* Elements a customer can colour, and which list each one uses */
  slots: {
    wall: { label: 'Walls', list: 'paint' },
    feature: { label: 'Feature wall', kind: 'feature' },
    arch: { label: 'Painted arch', list: 'paint' },
    sofa: { label: 'Sofa fabric', list: 'fabric' },
    storage: { label: 'TV and crockery units', kind: 'cabinet' },
    table: { label: 'Dining and coffee tables', list: 'wood' },
    curtain: { label: 'Curtains and cushions', list: 'fabric' },
    rug: { label: 'Rug', list: 'fabric' },
    floor: { label: 'Flooring (for visualising)', list: 'floor' },
    metal: { label: 'Handles and metal', list: 'metal' },
    kbase: { label: 'Base cabinets', kind: 'cabinet' },
    kwall: { label: 'Wall cabinets and loft', kind: 'cabinet' },
    counter: { label: 'Countertop', list: 'stone' },
    splash: { label: 'Backsplash', kind: 'splash' },
    wardrobe: { label: 'Wardrobe', kind: 'cabinet' },
    headboard: { label: 'Headboard fabric', list: 'fabric' },
    bedding: { label: 'Bedding', list: 'fabric' },
    kidsAccent: { label: 'Fun colour', kind: 'cabinet' }
  },
  defaults: {
    wall: 'paint:warmwhite', feature: { c: 'paint:greige', f: 'texture' }, arch: 'paint:sagemist', sofa: 'fabric:oatmeal',
    storage: { c: 'wood:oak', f: 'woodgrain' }, table: 'wood:oak', curtain: 'fabric:ivoryf', rug: 'fabric:stone',
    floor: 'floor:f_oak', metal: 'metal:black', kbase: { c: 'shutter:frosty', f: 'matte' }, kwall: { c: 'shutter:frosty', f: 'matte' },
    counter: 'stone:steelgrey', splash: { c: 'tile:t_white', f: 'tile' }, wardrobe: { c: 'shutter:frosty', f: 'matte' },
    headboard: 'fabric:stone', bedding: 'fabric:ivoryf', kidsAccent: { c: 'shutter:powderblue', f: 'matte' }
  },

  /* Rooms in the colour schedule. tierOf: the room whose package sets the finishes */
  vizRooms: {
    living: { label: 'Living and dining', short: 'Living', tierOf: 'living', slots: ['wall', 'feature', 'sofa', 'storage', 'table', 'curtain', 'rug', 'floor', 'metal'], labels: { feature: 'TV feature wall', sofa: 'Sofa and dining chairs', curtain: 'Curtains and cushions' } },
    kitchen: { label: 'Modular kitchen', short: 'Kitchen', tierOf: 'kitchen', slots: ['kbase', 'kwall', 'counter', 'splash', 'wall', 'floor', 'metal'] },
    master: { label: 'Master bedroom', short: 'Master', tierOf: 'master', slots: ['wall', 'feature', 'headboard', 'bedding', 'wardrobe', 'storage', 'curtain', 'rug', 'floor', 'metal'], labels: { feature: 'Headboard wall', storage: 'Bed base' } },
    bed2: { label: 'Bedroom 2', short: 'Bedroom 2', tierOf: 'bed2', min: 1, slots: ['wall', 'feature', 'headboard', 'bedding', 'wardrobe', 'storage', 'curtain', 'floor'], labels: { feature: 'Headboard wall', storage: 'Bed base' } },
    bed3: { label: 'Bedroom 3', short: 'Bedroom 3', tierOf: 'bed3', min: 2, slots: ['wall', 'feature', 'headboard', 'bedding', 'wardrobe', 'storage', 'curtain', 'floor'], labels: { feature: 'Headboard wall', storage: 'Bed base' } },
    bed4: { label: 'Bedroom 4', short: 'Bedroom 4', tierOf: 'bed4', min: 3, slots: ['wall', 'feature', 'headboard', 'bedding', 'wardrobe', 'storage', 'curtain', 'floor'], labels: { feature: 'Headboard wall', storage: 'Bed base' } }
  },



  /* ---------- Mood boards ---------- */
  alt: {
    'l-minimal': 'Minimalist living room', 'k-scandi': 'White and grey L-shaped kitchen', 'c-study': 'Kids study zone in blue and wood',
    'b-wardrobe': 'Bedroom with blush fluted wardrobe', 'k-modern': 'Sage kitchen with island', 'c-creative': 'Pink kids room with bunk bed',
    'l-lounge': 'Living room with blue L-shaped sofa', 'b-accent': 'Master bedroom with green chevron accent wall', 'c-colorpop': 'Sage kids room with study table',
    'l-openplan': 'Open-plan living room with navy sofa', 'c-bunk': 'Colourful kids room with study unit', 'hero': 'Living room with walnut slat wall',
    'k-walnut': 'Walnut and black kitchen', 'b-walkin': 'Master suite with walk-in wardrobe', 'l-heritage': 'Classic living room with arched mural',
    'k-island': 'Classic wood kitchen with island', 'b-attic': 'Attic bedroom with warm brown walls'
  },
  /* Each board: name, sub (line under MOOD BOARD), imgs (photos in img/, .jpg), pal (colour circles),
     look (colours per element), tier (the package it suits best).
     full: a finished mood board image in img/ that is shown instead of the built collage. */
  boards: {
    n1: {
      tier: 's', name: 'Natural Calm', sub: 'Living & Natural Area', full: 'mb-natural', imgs: ['mb-natural'],
      note: 'Ivory boucle and linen, sage grey, oak chevron floors, brass accents and green velvet chairs.',
      pal: [['Ivory', '#D9D3C8'], ['Sage grey', '#868B80'], ['Copper', '#B5835F'], ['Forest velvet', '#3F5B45']],
      look: {
        all: { wall: 'paint:linen', feature: { c: 'shutter:pebble', f: 'fluted' }, sofa: 'fabric:oatmeal', storage: { c: 'wood:oak', f: 'woodgrain' }, table: 'wood:oak', curtain: 'fabric:ivoryf', rug: 'fabric:stone', floor: 'floor:f_oak', metal: 'metal:brass', kbase: { c: 'shutter:pebble', f: 'matteacr' }, kwall: { c: 'wood:oak', f: 'woodgrain' }, counter: 'stone:sand', splash: { c: 'tile:t_grey', f: 'tile' }, wardrobe: { c: 'shutter:cashmere', f: 'suede' }, headboard: 'fabric:oatmeal', bedding: 'fabric:ivoryf', arch: 'paint:sagemist', kidsAccent: { c: 'shutter:sage', f: 'matte' } }
      }
    },
    b1: {
      tier: 'b', name: 'Scandi Light', sub: 'Light & Airy Home', imgs: ['l-minimal', 'k-scandi', 'c-study'],
      note: 'Matte white and light-oak laminates, black handles, soft blue for the kids room.',
      pal: [['Chalk white', '#F2F0EB'], ['Pebble grey', '#B8B3AA'], ['Light oak', '#D6B58A'], ['Mist blue', '#A7BFD0']],
      look: {
        all: { wall: 'paint:chalk', feature: { c: 'paint:powder', f: 'texture' }, sofa: 'fabric:oatmeal', storage: { c: 'wood:lightoak', f: 'woodgrain' }, table: 'wood:lightoak', curtain: 'fabric:ivoryf', rug: 'fabric:stone', floor: 'floor:f_lightoak', metal: 'metal:black', kbase: { c: 'shutter:frosty', f: 'matte' }, kwall: { c: 'wood:lightoak', f: 'woodgrain' }, counter: 'stone:steelgrey', splash: { c: 'tile:t_white', f: 'tile' }, wardrobe: { c: 'shutter:frosty', f: 'matte' }, headboard: 'fabric:stone', bedding: 'fabric:ivoryf', arch: 'paint:powder', kidsAccent: { c: 'shutter:powderblue', f: 'matte' } },
        kids: { bedding: 'fabric:sky', rug: 'fabric:sky' }
      }
    },
    b2: {
      tier: 'b', name: 'Blush Pastel', sub: 'Soft Pastel Home', imgs: ['b-wardrobe', 'k-modern', 'c-creative'],
      note: 'Blush fluted wardrobes, sage kitchen shutters, cream walls, rounded edges for kids.',
      pal: [['Blush', '#E7C6BE'], ['Cream', '#F3EADF'], ['Sage mist', '#BFC9B0'], ['Soft walnut', '#8C6B52']],
      look: {
        all: { wall: 'paint:linen', feature: { c: 'paint:blushp', f: 'texture' }, sofa: 'fabric:sagef', storage: { c: 'shutter:cashmere', f: 'suede' }, table: 'wood:ash', curtain: 'fabric:blushf', rug: 'fabric:oatmeal', floor: 'floor:f_beige', metal: 'metal:rosegold', kbase: { c: 'shutter:sage', f: 'matte' }, kwall: { c: 'shutter:ivory', f: 'matte' }, counter: 'stone:tanbrown', splash: { c: 'tile:t_blush', f: 'tile' }, wardrobe: { c: 'shutter:blush', f: 'suede' }, headboard: 'fabric:blushf', bedding: 'fabric:ivoryf', arch: 'paint:blushp', kidsAccent: { c: 'shutter:blush', f: 'matte' } },
        kids: { wall: 'paint:lavender', bedding: 'fabric:lavenderf', rug: 'fabric:blushf', curtain: 'fabric:ivoryf' }
      }
    },
    s1: {
      tier: 's', name: 'Sage & Oak', sub: 'Living & Green Accents', imgs: ['l-lounge', 'b-accent', 'c-colorpop'],
      note: 'Sage and oak, a fluted accent wall, brass pendant lights, cushioned seating.',
      pal: [['Sage', '#93A384'], ['Oak', '#C2965F'], ['Ivory', '#EEE7D9'], ['Teal blue', '#3F6E7A']],
      look: {
        all: { wall: 'paint:warmwhite', feature: { c: 'shutter:sage', f: 'fluted' }, sofa: 'fabric:tealf', storage: { c: 'wood:oak', f: 'woodgrain' }, table: 'wood:oak', curtain: 'fabric:sagef', rug: 'fabric:oatmeal', floor: 'floor:f_oak', metal: 'metal:brass', kbase: { c: 'shutter:sage', f: 'matteacr' }, kwall: { c: 'shutter:ivory', f: 'gloss' }, counter: 'stone:snow', splash: { c: 'tile:t_sage', f: 'tile' }, wardrobe: { c: 'shutter:ivory', f: 'gloss' }, headboard: 'fabric:sagef', bedding: 'fabric:ivoryf', arch: 'paint:sagemist', kidsAccent: { c: 'shutter:sage', f: 'matteacr' } },
        kids: { bedding: 'fabric:mustardf', rug: 'fabric:sagef' }
      }
    },
    s2: {
      tier: 's', name: 'Warm Contemporary', sub: 'Warm Modern Home', imgs: ['l-openplan', 'c-bunk'],
      note: 'Navy and walnut on warm greige walls, fluted wood, bold colour blocks for kids.',
      pal: [['Navy', '#2E3C59'], ['Taupe', '#A59D92'], ['Walnut', '#77543A'], ['Warm white', '#F4F2EE']],
      look: {
        all: { wall: 'paint:greige', feature: { c: 'wood:walnut', f: 'flutedwood' }, sofa: 'fabric:navyf', storage: { c: 'wood:walnut', f: 'woodgrain' }, table: 'wood:walnut', curtain: 'fabric:oatmeal', rug: 'fabric:stone', floor: 'floor:f_oak', metal: 'metal:black', kbase: { c: 'shutter:navy', f: 'gloss' }, kwall: { c: 'wood:walnut', f: 'woodgrain' }, counter: 'stone:carraraq', splash: { c: 'tile:t_white', f: 'tile' }, wardrobe: { c: 'wood:walnut', f: 'woodgrain' }, headboard: 'fabric:stone', bedding: 'fabric:ivoryf', arch: 'paint:mustardp', kidsAccent: { c: 'shutter:mustard', f: 'gloss' } },
        kids: { wall: 'paint:warmwhite', bedding: 'fabric:sky', rug: 'fabric:navyf' }
      }
    },
    p1: {
      tier: 'p', name: 'Modern Luxury', sub: 'Luxury Living', imgs: ['hero', 'k-walnut', 'b-walkin'],
      note: 'Walnut veneer slats, black and brass details, glass-front wardrobe, layered lighting.',
      pal: [['Espresso', '#3A2A22'], ['Walnut', '#6E4A32'], ['Brass', '#C2A26B'], ['Ivory marble', '#ECE6DC']],
      look: {
        all: { wall: 'paint:linen', feature: { c: 'wood:walnut', f: 'slats' }, sofa: 'fabric:ivoryf', storage: { c: 'wood:walnut', f: 'veneer' }, table: 'wood:walnut', curtain: 'fabric:stone', rug: 'fabric:charcoal', floor: 'floor:f_white', metal: 'metal:brass', kbase: { c: 'shutter:graphite', f: 'pumatte' }, kwall: { c: 'wood:walnut', f: 'veneer' }, counter: 'stone:calacatta', splash: { c: 'shutter:graphite', f: 'glass' }, wardrobe: { c: 'shutter:graphite', f: 'lacquer' }, headboard: 'fabric:stone', bedding: 'fabric:ivoryf', arch: 'paint:greige', kidsAccent: { c: 'shutter:teal', f: 'lacquer' } },
        kids: { wall: 'paint:warmwhite', bedding: 'fabric:sky', rug: 'fabric:stone' }
      }
    },
    p2: {
      tier: 'p', name: 'Classic Heritage', sub: 'Classic Heritage Home', imgs: ['l-heritage', 'k-island', 'b-attic'],
      note: 'Teak veneer, warm brass, a burgundy and ochre palette, carved-look details.',
      pal: [['Teak', '#8A5A34'], ['Antique cream', '#EFE4CF'], ['Burgundy', '#7A2E2E'], ['Forest', '#4E6B4A']],
      look: {
        all: { wall: 'paint:linen', feature: { c: 'wood:teak', f: 'slats' }, sofa: 'fabric:ivoryf', storage: { c: 'wood:teak', f: 'veneer' }, table: 'wood:teak', curtain: 'fabric:mustardf', rug: 'fabric:burgundy', floor: 'floor:f_grey', metal: 'metal:brass', kbase: { c: 'wood:teak', f: 'veneer' }, kwall: { c: 'shutter:ivory', f: 'lacquer' }, counter: 'stone:statuario', splash: { c: 'shutter:ivory', f: 'glass' }, wardrobe: { c: 'wood:teak', f: 'veneer' }, headboard: 'fabric:burgundy', bedding: 'fabric:ivoryf', arch: 'paint:deepgreen', kidsAccent: { c: 'shutter:forest', f: 'lacquer' } },
        kids: { wall: 'paint:warmwhite', bedding: 'fabric:mustardf', rug: 'fabric:burgundy' }
      }
    }
  },

  /* ---------- Rate card (sample rates, per package: Essential, Comfort, Luxury) ---------- */
  items: {
    kit_cab: { name: 'Modular kitchen cabinets', unit: 'sq ft', r: [1300, 2200, 3000], spec: ['Base, wall and loft units. Pre-laminated board / HDHMR carcass, 0.8 mm laminate shutters, 0.8 mm PVC edges', 'Base, wall and loft units. HDHMR / BWR plywood carcass, 1 mm laminate or acrylic shutters, 1 mm PVC edges', 'Base, wall and loft units. Premium BWP plywood, veneer / PU / Deco PU shutters, 1 to 2 mm PVC / ABS edges'] },
    kit_top: { name: 'Kitchen countertop', unit: 'rft', r: [650, 1400, 2600], spec: ['Standard granite', 'Premium granite or quartz', 'Quartz or premium stone'] },
    kit_hw: { name: 'Kitchen hardware and accessories', unit: 'set', r: [10000, 22000, 48000], spec: ['Standard telescopic channels, basic baskets, basic handles', 'Soft-close channels, selected pull-outs, cutlery and bottle pull-out, profile handles', 'Blum / Hafele systems, premium organisers, magic corner, pantry unit, integrated handles'] },
    kit_dado: { name: 'Kitchen backsplash', unit: 'sq ft', r: [150, 250, 420], spec: ['Tiles or granite', 'Premium tile or quartz', 'Full-height quartz or stone'] },
    tv: { name: 'TV unit with back panel', unit: 'sq ft', r: [1000, 1450, 2200], spec: ['Laminate finish and back panel, basic storage, basic LED', '1 mm laminate / acrylic, fluted or textured back panel, selected glass shutters, cove / profile light', 'Veneer / PU / Deco PU, veneer or stone back panel, tinted / reeded glass, integrated lighting'] },
    wardrobe: { name: 'Wardrobe with loft', unit: 'sq ft', r: [1200, 1800, 2500], spec: ['Pre-laminated board, 0.8 mm laminate shutters, standard hinges, hanging rod', 'HDHMR / plywood, 1 mm laminate / PU / acrylic shutters, soft-close, selected accessories', 'Premium plywood, veneer / PU / Deco PU, premium soft-close, organisers, sensor LED lighting'] },
    bed_k: { name: 'King bed with storage', unit: 'nos', r: [35000, 55000, 72000], spec: ['Laminate bed back panel, box storage', 'Upholstered / laminate back panel, hydraulic storage', 'Upholstered / veneer / PU back panel, hydraulic storage'] },
    bed_q: { name: 'Queen bed with storage', unit: 'nos', r: [30000, 50000, 65000], spec: ['Laminate bed back panel, box storage', 'Upholstered / laminate back panel, hydraulic storage', 'Upholstered / veneer / PU back panel, hydraulic storage'] },
    ceiling: { name: 'False ceiling', unit: 'sq ft', r: [90, 130, 220], spec: ['Basic gypsum', 'Multi-level gypsum with cove and profile lights', 'Designer ceiling'] },
    sofa: { name: 'Sofa', unit: 'nos', r: [45000, 65000, 110000], spec: ['3-seater fabric sofa', '3+2 seater, premium fabric', 'Custom L-shaped sofa, velvet or boucle'] },
    dining: { name: 'Dining table with chairs', unit: 'set', r: [35000, 75000, 120000], spec: ['4-seater, laminate top', '6-seater, veneer top, cushioned chairs', '6-seater, stone top, upholstered chairs'] },
    lights: { name: 'Lighting', unit: 'points', r: [500, 900, 1800], spec: ['Basic LED', 'Cove and profile lighting', 'Layered and designer lighting'] }
  },
  rateGroups: [
    ['In every package', ['kit_cab', 'kit_top', 'kit_hw', 'kit_dado', 'tv', 'wardrobe', 'bed_k', 'bed_q', 'ceiling']],
    ['Extras', ['sofa', 'dining', 'lights']]
  ],
  /* Rooms the customer chooses a package for, one by one.
     Each line: [item, qty for 1 / 2 / 3 / 3+ BHK, extra it belongs to (or null), 1 = scales with carpet area].
     min: smallest home that has this room (1 = 2 BHK, 2 = 3 BHK, 3 = 3+ BHK). */
  rooms: [
    { key: 'living', name: 'Living room', lines: [['tv', [28, 32, 36, 42]], ['ceiling', [110, 150, 190, 240], null, 1], ['sofa', [1, 1, 1, 1], 'sofa'], ['lights', [6, 8, 9, 10], 'lighting']] },
    { key: 'dining', name: 'Dining area', lines: [['ceiling', [50, 70, 90, 110], null, 1], ['dining', [1, 1, 1, 1], 'dining'], ['lights', [2, 3, 3, 4], 'lighting']] },
    { key: 'kitchen', name: 'Modular kitchen', lines: [['kit_cab', [65, 80, 95, 110]], ['kit_top', [10, 12, 14, 16]], ['kit_hw', [1, 1, 1, 1]], ['kit_dado', [30, 36, 42, 48]], ['lights', [3, 4, 4, 5], 'lighting']] },
    { key: 'master', name: 'Master bedroom', lines: [['wardrobe', [49, 56, 63, 70]], ['bed_k', [1, 1, 1, 1]], ['lights', [5, 6, 6, 7], 'lighting']] },
    { key: 'bed2', name: 'Bedroom 2', min: 1, lines: [['wardrobe', [0, 42, 49, 49]], ['bed_q', [0, 1, 1, 1]], ['lights', [0, 4, 5, 5], 'lighting']] },
    { key: 'bed3', name: 'Bedroom 3', min: 2, lines: [['wardrobe', [0, 0, 42, 42]], ['bed_q', [0, 0, 1, 1]], ['lights', [0, 0, 4, 4], 'lighting']] },
    { key: 'bed4', name: 'Bedroom 4', min: 3, lines: [['wardrobe', [0, 0, 0, 42]], ['bed_q', [0, 0, 0, 1]], ['lights', [0, 0, 0, 4], 'lighting']] }
  ],
  /* Package text per room, from the owner's review sheet (Dec 2026). [Essential, Comfort, Luxury]; null keeps the item's own text above. */
  roomSpecs: {
    living: {
      tv: ['Base unit openable or with drawers, back panelling with ply / wallpaper / louvers or equivalent', '1 mm laminate / acrylic, fluted or textured back panel, selected glass shutters, cove / profile light, louvers, wallpapers', 'Veneer / PU / Deco PU, veneer or stone back panel, tinted / reeded glass, integrated lighting. Also includes false ceiling, partition and sofa back wall highlight'],
      ceiling: ['Plain gypsum false ceiling with provision for lighting', 'Multi-level gypsum with cove, curve and profile lights, mouldings, POP work', 'Designer ceiling. Also includes crockery unit and wall highlight']
    },
    dining: {
      ceiling: ['Plain gypsum false ceiling with provision for lighting', 'Multi-level gypsum with cove, curve and profile lights, mouldings, POP work', 'Designer ceiling. Also includes crockery unit and wall highlight']
    },
    kitchen: {
      kit_cab: ['Base and wall units. Pre-laminated MDF board / decor ply, 0.8 mm laminate shutters, 0.7 mm carcass, 2 mm PVC edge band', 'Base, wall and loft units. HDHMR / BWR plywood carcass, 1 mm laminate or acrylic shutters, 2 mm PVC edges, glass shutters', 'Base, wall and loft units. Premium BWP plywood, acrylic / veneer / PU / Deco PU shutters, 1 to 2 mm PVC / ABS edges, quartz or premium stone, Blum / Hafele systems, premium organisers, magic corner, pantry unit, integrated handles'],
      kit_top: ['Standard granite, tiles', 'Premium tiles, granite or quartz', null]
    },
    master: {
      wardrobe: ['Pre-laminated MDF or decor ply, 0.8 mm laminate shutters, standard hinges, hanging rod, normal handle and lock', 'HDHMR / BWR plywood carcass, 1 mm laminate or acrylic shutters, 2 mm PVC edges, glass shutters', 'Premium plywood, veneer / PU / Deco PU / glass, premium soft-close, organisers, sensor LED lighting, upholstered / veneer / PU back panel, hydraulic bed storage, dressing. Also includes couch'],
      bed_k: ['Laminate bed back panel, wardrobe 0.8 mm laminated with pre-laminated MDF / decor ply box storage, wall highlight with wallpapers, 2 mm PVC edge band', null, null]
    },
    bed2: {
      wardrobe: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', 'Upholstered / laminate back panel, hydraulic storage', 'Premium plywood, veneer / PU / Deco PU / glass, premium soft-close, organisers, sensor LED lighting, upholstered / veneer / PU back panel, hydraulic bed storage, dressing'],
      bed_q: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', null, null]
    },
    bed3: {
      wardrobe: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', null, 'Premium plywood, veneer / PU / Deco PU / glass, premium soft-close, organisers, sensor LED lighting, upholstered / veneer / PU back panel, hydraulic bed storage, dressing'],
      bed_q: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', null, null]
    },
    bed4: {
      wardrobe: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', null, 'Premium plywood, veneer / PU / Deco PU / glass, premium soft-close, organisers, sensor LED lighting, upholstered / veneer / PU back panel, hydraulic bed storage, dressing'],
      bed_q: ['Pre-laminated MDF board or decor ply, 0.8 mm laminate shutters and carcass, standard hinges, hanging rod', null, null]
    }
  },
  /* Item names that differ by package. [Essential, Comfort, Luxury]; null keeps the usual name. */
  /* Items left out of a package. [Essential, Comfort, Luxury]; true = not in that package. Comfort: the dado is part of the countertop line. */
  tierSkip: { kit_dado: [false, true, true], kit_top: [false, false, true], kit_hw: [false, false, true], bed_k: [false, false, true], bed_q: [false, false, true] },
  /* Items left out of one room only, by package. Luxury living room: the false ceiling is part of the TV unit line (owner's sheet, red rows). */
  /* A left-out item keeps its price: it is added to the line that now covers it (owner's choice, Dec 2026). */
  foldInto: { kit_dado: 'kit_top', kit_top: 'kit_cab', kit_hw: 'kit_cab', bed_k: 'wardrobe', bed_q: 'wardrobe', ceiling: 'tv' },
  roomSkip: { living: { ceiling: [false, false, true] } },
  /* Item names for one room and package, from the owner's sheet comments (Comfort tab B3, B4, B9). [Essential, Comfort, Luxury] */
  roomItemNames: {
    living: { ceiling: [null, 'False ceiling, wall highlight and partition', null] },
    dining: { ceiling: [null, 'False ceiling, wall highlight and crockery unit', null] },
    master: { wardrobe: [null, 'False ceiling, wardrobe with loft and wall highlight', null] }
  },
  tierItemNames: { kit_top: [null, 'Kitchen countertop and dado', null] },
  /* Notes per package with no price of their own. Empty text = not shown for that package. */
  tierNotes: [
    ['Workmanship', ['Level 1', '', 'Level 3, skilled team with more than 10 years of experience']],
    ['Electrification', ['', '', 'Designer switches, premium finishes and smart options']]
  ],
  /* Extras the customer can add. Each is priced in the package chosen for that room. */
  extras: [
    { key: 'sofa', name: 'Sofa', img: 'l-lounge', where: 'Living room' },
    { key: 'dining', name: 'Dining table', img: 'l-openplan', where: 'Dining area' },
    { key: 'lighting', name: 'Lighting', img: 'inc-lighting', where: 'Every room' }
  ],
  defaultExtras: { sofa: false, dining: false, lighting: false },
  /* Shown as "Included in every package" */
  included: [
    { img: 'inc-kitchen', name: 'Modular kitchen' }, { img: 'inc-tv', name: 'TV unit' }, { img: 'inc-wardrobe', name: 'Wardrobe' },
    { img: 'inc-bed', name: 'Beds' }, { img: 'inc-ceiling', name: 'False ceiling', note: 'Living and dining' }
  ],
  /* False ceiling is in the living room and dining area only */
  ceilingNote: 'Included in the living room and dining area. In Comfort, the master bedroom also gets a false ceiling. Other bedrooms and the kitchen do not get one.',
  /* Distance of the home from the InspaceCraft office (for the designer; it does not change the price) */
  distances: ['Within 7 km', '7 to 20 km', '20 to 50 km', 'More than 50 km'],
  propertyTypes: ['Flat', 'Duplex', 'Independent house', 'Commercial'],
  familySizes: ['1', '2', '3', '4', '5', '6 or more'],
  family: ['Couple', 'Kids', 'Parents', 'Pets', 'Work from home'],
  priorities: ['Maximum storage', 'Moisture-proof for monsoon', 'Easy to clean', 'Child-safe edges', 'Vastu-friendly', 'Smart lighting'],
  purpose: ['Move in', 'Rent out', 'Renovate'],
  possession: ['Ready now', 'Within 3 months', '3 to 6 months', 'After 6 months'],
  localities: ['Kokar', 'Morabadi', 'Bariatu', 'Lalpur', 'Harmu', 'Doranda', 'Kanke Road', 'Ashok Nagar', 'Hinoo', 'Argora', 'Other'],
  statuses: ['New lead', 'Mood board shared', 'Site visit', 'Quote sent', 'Booked'],
  pay: [[10, 'Booking'], [50, 'Design sign-off, production starts'], [35, 'Before material dispatch'], [5, 'Handover']],
  notIncluded: ['Civil, plumbing and tiling work', 'Appliances such as chimney, hob and fridge', 'Loose furniture and decor not listed in your estimate', 'Flooring shown in 3D is for visualising only', 'Electrical work and lights, unless you add Lighting']
};
