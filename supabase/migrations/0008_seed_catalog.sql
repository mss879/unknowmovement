-- ===================================================================
-- 0008 — Seed the catalog
--
-- Ports the 7 categories and 15 products that previously lived in
-- lib/catalog.ts into the database, so the store is stocked the moment
-- you run these migrations. Everything here is editable at /admin.
--
-- Prices are LKR integer cents (Rs. 24,500.00 => 2450000), converted
-- from the original GBP figures and rounded to sensible retail numbers.
-- Images point at the campaign PNGs already in /public/images; images
-- you upload from the admin panel will point at Supabase Storage
-- instead. Both render fine.
--
-- Every statement is idempotent — running this twice changes nothing.
-- ===================================================================

-- -------------------------------------------------------------------
-- Categories
-- -------------------------------------------------------------------
insert into public.categories (slug, name, description, image_url, sort_order) values
  ('jerseys',     'Jerseys',        'Race and club fit jerseys cut to sit still at speed.',            '/images/jersey_graphite_studio.png', 1),
  ('bib-shorts',  'Bib Shorts',     'Endurance chamois, compressive fabric, hours that disappear.',    '/images/bib_short_black_studio.png',  2),
  ('base-layers', 'Base Layers',    'The first layer for the coldest starts.',                         '/images/base_layer_offwhite.png',     3),
  ('gilets',      'Gilets / Vests', 'Cut the wind. Keep the intent.',                                  '/images/gilet_graphite_studio.png',   4),
  ('socks',       'Socks',          'The measure of a considered kit.',                                '/images/socks_offwhite_studio.png',   5),
  ('caps',        'Caps',           'The quiet signal, worn under every helmet.',                      '/images/cap_black_studio.png',        6),
  ('accessories', 'Accessories',    'Carry the essentials. Leave the noise.',                          '/images/musette_stone_studio.png',    7)
on conflict (slug) do nothing;

-- -------------------------------------------------------------------
-- Products
-- -------------------------------------------------------------------
insert into public.products (
  slug, name, gender, category_id, price_cents, colorway, status, visibility,
  drop_tag, tagline, description_html,
  detail_fit, detail_fabric, detail_construction, detail_care,
  is_featured, sort_order
)
select v.slug, v.name, v.gender::public.product_gender, c.id, v.price_cents, v.colorway,
       v.status::public.product_status, v.visibility::public.product_visibility,
       v.drop_tag, v.tagline, v.description_html,
       v.detail_fit, v.detail_fabric, v.detail_construction, v.detail_care,
       v.is_featured, v.sort_order
from (values
  -- ---- DROP 01 — FIRST LIGHT ----
  ('first-light-jersey', 'First Light Jersey', 'men', 'jerseys', 2450000, 'Graphite', 'drop', 'published',
   'Drop 01 — First Light',
   'Made for the hour before the world wakes.',
   '<p>The First Light Jersey was drawn for the hour before the world wakes — when the road is empty and the only thing to beat is the sunrise.</p><p>Italian-milled 135gsm knit with a matte, light-drinking finish. Bonded shoulders, three rear cargo pockets, and a full-length YKK camlock zip that stays where you put it.</p><p><strong>Released once. Never repeated.</strong></p>',
   'Race fit. Cut close through the chest and sleeve to sit still at speed. Size up one for a club fit.',
   'Italian-milled 135gsm performance knit with a matte, light-drinking finish. Four-way stretch, fast-wicking, quiet against the wind.',
   'Bonded seams through the shoulder, three rear cargo pockets with a secure zip valuables pocket, full-length YKK camlock zip.',
   'Cold wash inside out with like colours. Do not tumble dry. Do not iron graphics.',
   true, 1),

  ('first-light-bib-short', 'First Light Bib Short', 'men', 'bib-shorts', 2750000, 'Black', 'drop', 'published',
   'Drop 01 — First Light',
   'Hours disappear. The fit does not.',
   '<p>A bib short built for the long way home. Compressive power-band Lycra with engineered support zones, and a multi-density endurance chamois rated for the days that turn into evenings.</p><p>Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.</p>',
   'Race fit. Cut close through the chest and sleeve to sit still at speed. Size up one for a club fit.',
   'Compressive Lycra power-band fabric with a soft brushed interior. Engineered zones for support without bulk.',
   'Multi-density endurance chamois rated for long days. Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.',
   'Cold wash inside out. Do not tumble dry. Do not iron the chamois.',
   true, 2),

  ('first-light-womens-jersey', 'First Light Women''s Jersey', 'women', 'jerseys', 2450000, 'Graphite', 'drop', 'published',
   'Drop 01 — First Light',
   'Built independently. Never adapted.',
   '<p>Developed on its own block — not a scaled men''s pattern. Close through the waist, longer in the sleeve, and cut to sit flat in the drops.</p><p>Same Italian-milled 135gsm knit, same matte finish, same refusal to shout.</p>',
   'Women''s race fit developed on its own block — not a scaled men''s pattern. Close through the waist, longer in the sleeve.',
   'Italian-milled 135gsm performance knit with a matte finish. Four-way stretch and fast-wicking.',
   'Bonded shoulder seams, three rear cargo pockets with zip valuables pocket, full-length YKK camlock zip.',
   'Cold wash inside out with like colours. Do not tumble dry.',
   true, 3),

  ('first-light-womens-bib-short', 'First Light Women''s Bib Short', 'women', 'bib-shorts', 2750000, 'Black', 'drop', 'published',
   'Drop 01 — First Light',
   'The quiet confidence of a fit that was made for you.',
   '<p>Women''s specific bib architecture with a comfort halter back for easy stops. Independent block, anatomic chamois, brushed interior for cold starts.</p><p>Everything you need on a five-hour day. Nothing you don''t.</p>',
   'Women''s specific bib architecture with a comfort halter back for easy stops. Independent block, not adapted.',
   'Compressive power-band Lycra with a brushed interior for warmth on cold starts.',
   'Women''s endurance chamois with anatomic support. Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.',
   'Cold wash inside out. Do not tumble dry. Do not iron the chamois.',
   true, 4),

  -- ---- CORE RIDE (men) ----
  ('core-ride-jersey-mens', 'Core Ride Jersey', 'men', 'jerseys', 1950000, 'Stone', 'core', 'published',
   null,
   'The everyday jersey you stop thinking about.',
   '<p>The jersey you reach for without deciding to. Breathable 145gsm knit with UPF protection for the long summer miles, in a club fit with a touch more room than race.</p>',
   'Club fit. A touch more room than race for all-day comfort.',
   'Breathable 145gsm knit with UPF protection for long summer miles.',
   'Three rear pockets, reflective rear tab, full-length zip.',
   'Cold wash inside out. Do not tumble dry.',
   false, 5),

  ('core-ride-bib-mens', 'Core Ride Bib Short', 'men', 'bib-shorts', 2250000, 'Black', 'core', 'published',
   null,
   'Comfort that earns its place on every ride.',
   '<p>An all-day chamois with pressure-relief channels, a supportive waist, and soft leg grippers. Durable compressive fabric that holds its shape season after season.</p>',
   'Club fit with a supportive waist and soft leg grippers.',
   'Durable compressive fabric with a brushed interior.',
   'All-day chamois with pressure-relief channels. Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.',
   'Cold wash inside out. Do not tumble dry.',
   false, 6),

  ('thermal-base-layer-mens', 'Dawn Base Layer', 'men', 'base-layers', 950000, 'Off White', 'core', 'published',
   null,
   'The first layer for the coldest starts.',
   '<p>Merino-blend grid fleece that regulates across changing temperatures — warm at 5am, unnoticed by 9. Second-skin fit that traps warmth without adding bulk under a jersey.</p>',
   'Second-skin fit to trap warmth without adding bulk under a jersey.',
   'Merino-blend grid fleece that regulates across changing temperatures.',
   'Flatlock seams, tagless neck, dropped rear hem.',
   'Cold wash. Do not tumble dry. Do not bleach.',
   false, 7),

  ('shadow-gilet-mens', 'Shadow Gilet', 'men', 'gilets', 1650000, 'Graphite', 'core', 'published',
   null,
   'Cut the wind. Keep the intent.',
   '<p>Windproof front panel, breathable mesh back, aero fit that sits flat over a jersey with no flap. Packs into its own rear pocket when the sun finally arrives.</p>',
   'Aero fit designed to sit flat over a jersey with no flap.',
   'Windproof front panel with a breathable mesh back.',
   'Packs into its own rear pocket, full zip, reflective trim.',
   'Cold wash. Do not tumble dry.',
   false, 8),

  -- ---- CORE RIDE (women) ----
  ('core-ride-jersey-womens', 'Core Ride Jersey', 'women', 'jerseys', 1950000, 'Stone', 'core', 'published',
   null,
   'Your everyday jersey, on its own terms.',
   '<p>Women''s club fit developed on its own block. Breathable 145gsm knit with UPF protection, three rear pockets, and a reflective rear tab for the ride home.</p>',
   'Women''s club fit developed on its own block.',
   'Breathable 145gsm knit with UPF protection.',
   'Three rear pockets, reflective rear tab, full-length zip.',
   'Cold wash inside out. Do not tumble dry.',
   false, 9),

  ('core-ride-bib-womens', 'Core Ride Bib Short', 'women', 'bib-shorts', 2250000, 'Black', 'core', 'published',
   null,
   'All-day comfort, built for you from the start.',
   '<p>Women''s club fit with a comfort halter back and an all-day chamois with pressure relief. Compressive fabric, brushed interior, no compromises borrowed from a men''s pattern.</p>',
   'Women''s club fit with comfort halter back.',
   'Compressive fabric with a brushed interior.',
   'Women''s all-day chamois with pressure relief. Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.',
   'Cold wash inside out. Do not tumble dry.',
   false, 10),

  ('dawn-base-layer-womens', 'Dawn Base Layer', 'women', 'base-layers', 950000, 'Off White', 'core', 'published',
   null,
   'Warmth that starts before sunrise.',
   '<p>Merino-blend grid fleece for temperature regulation, cut to a women''s second-skin fit. Flatlock seams and a tagless neck so you forget it is there.</p>',
   'Women''s second-skin fit.',
   'Merino-blend grid fleece for temperature regulation.',
   'Flatlock seams, tagless neck, dropped rear hem.',
   'Cold wash. Do not tumble dry.',
   false, 11),

  -- ---- ACCESSORIES ----
  ('cadence-sock', 'Cadence Sock', 'unisex', 'socks', 280000, 'Off White', 'core', 'published',
   null,
   'The measure of a considered kit.',
   '<p>A compressive 15cm cuff with a left/right anatomic footbed, breathable mesh instep, and a seamless toe. The detail nobody photographs and everybody notices.</p>',
   'Compressive 15cm cuff with a left/right anatomic footbed.',
   'Breathable mesh instep with a cushioned sole.',
   'Seamless toe, arch support band.',
   'Cold wash. Do not tumble dry.',
   false, 12),

  ('unknown-hour-cap', 'Unknown Hour Cap', 'unisex', 'caps', 390000, 'Black', 'core', 'published',
   null,
   'The quiet signal, worn under every helmet.',
   '<p>Classic three-panel fit with a short brim and a moisture band. Embroidered mark, elastic rear. Worn under the helmet by people who know why.</p>',
   'Classic three-panel fit with a short brim.',
   'Lightweight cotton-blend with a moisture band.',
   'Embroidered mark, elastic rear.',
   'Hand wash. Reshape and air dry.',
   false, 13),

  ('ritual-musette', 'Ritual Musette', 'unisex', 'accessories', 350000, 'Stone', 'core', 'published',
   null,
   'Carry the essentials. Leave the noise.',
   '<p>Heavy organic cotton canvas, reinforced strap, internal pocket, screen-printed mark. Sized for a cafe stop and everything that follows it.</p>',
   'Single-strap musette sized for a cafe stop.',
   'Heavy organic cotton canvas.',
   'Reinforced strap, internal pocket, screen-printed mark.',
   'Cold wash. Air dry.',
   false, 14),

  -- ---- COMING SOON ----
  ('first-light-thermal-jacket', 'First Light Thermal Jacket', 'men', 'gilets', 3250000, 'Graphite', 'coming-soon', 'published',
   'Drop 02 — Coming Soon',
   'The next chapter of the dawn.',
   '<p>Wind- and water-resistant softshell with a thermal grid interior, cut to an aero thermal fit for cold, fast rides.</p><p>Join the drop list to be told when it lands.</p>',
   'Aero thermal fit for cold, fast rides.',
   'Wind- and water-resistant softshell with a thermal grid interior.',
   'Storm flap, three rear pockets, reflective detailing.',
   'Cold wash. Do not tumble dry.',
   false, 15)
) as v(slug, name, gender, category_slug, price_cents, colorway, status, visibility,
       drop_tag, tagline, description_html,
       detail_fit, detail_fabric, detail_construction, detail_care,
       is_featured, sort_order)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do nothing;

-- -------------------------------------------------------------------
-- Gallery images (max 4 per product — these seed 1–3)
--
-- Guarded by NOT EXISTS rather than ON CONFLICT: product_images has no
-- natural unique key, so this is what makes re-running the file a no-op.
-- -------------------------------------------------------------------
insert into public.product_images (product_id, url, alt, sort_order)
select p.id, i.url, i.alt, i.ord
from (values
  ('first-light-jersey',           '/images/jersey_graphite_studio.png', 'First Light Jersey in graphite — studio',        0),
  ('first-light-jersey',           '/images/jersey_graphite_detail.png', 'First Light Jersey — fabric and seam detail',    1),
  ('first-light-jersey',           '/images/cyclist_men_dawn.png',       'First Light Jersey worn at dawn',                2),

  ('first-light-bib-short',        '/images/bib_short_black_studio.png', 'First Light Bib Short in black — studio',        0),
  ('first-light-bib-short',        '/images/cyclist_men_dawn.png',       'First Light Bib Short worn at dawn',             1),

  ('first-light-womens-jersey',    '/images/jersey_graphite_studio.png', 'First Light Women''s Jersey in graphite',        0),
  ('first-light-womens-jersey',    '/images/jersey_graphite_detail.png', 'First Light Women''s Jersey — seam detail',      1),
  ('first-light-womens-jersey',    '/images/cyclist_women_dawn.png',     'First Light Women''s Jersey worn at dawn',       2),

  ('first-light-womens-bib-short', '/images/bib_short_black_studio.png', 'First Light Women''s Bib Short in black',        0),
  ('first-light-womens-bib-short', '/images/cyclist_women_dawn.png',     'First Light Women''s Bib Short worn at dawn',    1),

  ('core-ride-jersey-mens',        '/images/jersey_stone_studio.png',    'Core Ride Jersey in stone — studio',             0),
  ('core-ride-jersey-mens',        '/images/cyclist_men_dawn.png',       'Core Ride Jersey on the road',                   1),

  ('core-ride-bib-mens',           '/images/bib_short_black_studio.png', 'Core Ride Bib Short in black — studio',          0),
  ('core-ride-bib-mens',           '/images/cyclist_men_dawn.png',       'Core Ride Bib Short on the road',                1),

  ('thermal-base-layer-mens',      '/images/base_layer_offwhite.png',    'Dawn Base Layer in off white — studio',          0),
  ('thermal-base-layer-mens',      '/images/athlete_train_dawn.png',     'Dawn Base Layer worn before sunrise',            1),

  ('shadow-gilet-mens',            '/images/gilet_graphite_studio.png',  'Shadow Gilet in graphite — studio',              0),
  ('shadow-gilet-mens',            '/images/cyclist_men_dawn.png',       'Shadow Gilet on the road',                       1),

  ('core-ride-jersey-womens',      '/images/jersey_stone_studio.png',    'Core Ride Jersey in stone — studio',             0),
  ('core-ride-jersey-womens',      '/images/cyclist_women_dawn.png',     'Core Ride Jersey on the road',                   1),

  ('core-ride-bib-womens',         '/images/bib_short_black_studio.png', 'Core Ride Bib Short in black — studio',          0),
  ('core-ride-bib-womens',         '/images/cyclist_women_dawn.png',     'Core Ride Bib Short on the road',                1),

  ('dawn-base-layer-womens',       '/images/base_layer_offwhite.png',    'Dawn Base Layer in off white — studio',          0),
  ('dawn-base-layer-womens',       '/images/cyclist_women_dawn.png',     'Dawn Base Layer worn before sunrise',            1),

  ('cadence-sock',                 '/images/socks_offwhite_studio.png',  'Cadence Sock in off white — studio',             0),
  ('unknown-hour-cap',             '/images/cap_black_studio.png',       'Unknown Hour Cap in black — studio',             0),
  ('ritual-musette',               '/images/musette_stone_studio.png',   'Ritual Musette in stone — studio',               0),
  ('first-light-thermal-jacket',   '/images/jacket_graphite_studio.png', 'First Light Thermal Jacket in graphite',         0)
) as i(slug, url, alt, ord)
join public.products p on p.slug = i.slug
where not exists (
  select 1 from public.product_images existing where existing.product_id = p.id
);

-- -------------------------------------------------------------------
-- Variants — ride sizes XS–XXL, 12 in stock each.
-- The coming-soon jacket seeds at 0: it must not be purchasable.
-- -------------------------------------------------------------------
insert into public.product_variants (product_id, size, stock_quantity, sort_order)
select p.id, s.size, case when p.status = 'coming-soon' then 0 else 12 end, s.ord
from public.products p
cross join (values ('XS', 1), ('S', 2), ('M', 3), ('L', 4), ('XL', 5), ('XXL', 6)) as s(size, ord)
where p.slug in (
  'first-light-jersey', 'first-light-bib-short',
  'first-light-womens-jersey', 'first-light-womens-bib-short',
  'core-ride-jersey-mens', 'core-ride-bib-mens',
  'thermal-base-layer-mens', 'shadow-gilet-mens',
  'core-ride-jersey-womens', 'core-ride-bib-womens',
  'dawn-base-layer-womens', 'first-light-thermal-jacket'
)
on conflict (product_id, size) do nothing;

insert into public.product_variants (product_id, size, stock_quantity, sort_order)
select p.id, s.size, 25, s.ord
from public.products p
cross join (values ('S/M', 1), ('L/XL', 2)) as s(size, ord)
where p.slug = 'cadence-sock'
on conflict (product_id, size) do nothing;

insert into public.product_variants (product_id, size, stock_quantity, sort_order)
select p.id, 'One Size', 25, 1
from public.products p
where p.slug in ('unknown-hour-cap', 'ritual-musette')
on conflict (product_id, size) do nothing;
