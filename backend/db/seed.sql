-- Sample products for local development (from the admin products Figma mockup).
-- Run with: npm run db:seed   (safe to re-run; existing products are left alone)
INSERT IGNORE INTO products (name, category, price, wholesale_price, stock, stock_label, is_available) VALUES
  ('M. Blend 30g',               'Matcha',          30.00, 21.00, 42, NULL,            TRUE),
  ('Ceremonial Uji 20g',         'Matcha',          38.00, 27.50,  6, NULL,            TRUE),
  ('Hojicha 50g',                'Roasted tea',     18.00, 12.00, 31, NULL,            TRUE),
  ('Chawan bowl — Kyoto glaze',  'Teaware',         64.00, 44.00,  4, NULL,            TRUE),
  ('Bamboo chasen whisk',        'Teaware',         24.00, 15.00, 18, NULL,            TRUE),
  ('Iced Matcha Latte',          'Drinks (pop-up)',  7.00,  NULL,  0, 'Made to order', TRUE),
  ('Yuzu Matcha Soda',           'Drinks (pop-up)',  8.00,  NULL,  0, 'Seasonal',      FALSE);

-- Sample pop-ups: M.CHA's four weekly spots (the ones the schedule page showed before it
-- read from the database), every week from the start of this month for about 4 months.
-- Safe to re-run: popups has a unique key on (event_date, name, start_time).
INSERT IGNORE INTO popups
  (name, short_name, area, address, map_query, description, event_date, start_time, end_time, staff_needed, series_id)
WITH RECURSIVE days (d) AS (
  SELECT DATE_FORMAT(CURDATE(), '%Y-%m-01')
  UNION ALL
  SELECT d + INTERVAL 1 DAY FROM days WHERE d < DATE_FORMAT(CURDATE(), '%Y-%m-01') + INTERVAL 125 DAY
),
spots (dow, name, short_name, area, address, map_query, description, start_time, end_time, series_id) AS (
  SELECT 6, 'EOC STUDIO Midtown', 'EOC Studio', 'Midtown', 'EOC STUDIO, Midtown, Sacramento, CA',
         'EOC STUDIO Midtown Sacramento CA', 'Come visit M.CHA at EOC STUDIO Midtown!', '11:00', '16:00', 'seed-weekly-eoc-studio'
  UNION ALL
  SELECT 7, 'Palladio Nordstrom Rack Folsom', 'Palladio', 'Folsom', 'Palladio, Folsom, CA',
         'Nordstrom Rack Palladio Folsom CA', 'Find M.CHA at Palladio in Folsom!', '08:00', '13:00', 'seed-weekly-palladio'
  UNION ALL
  SELECT 1, 'Mahany Park Roseville', 'Mahany Park', 'Roseville', 'Mahany Park, Roseville, CA',
         'Mahany Park Roseville CA', 'Enjoy your favorite matcha at Mahany Park!', '09:00', '13:00', 'seed-weekly-mahany-park'
  UNION ALL
  SELECT 2, 'HGI Microgreens Elk Grove', 'HGI Microgreens', 'Elk Grove', 'HGI Microgreens, Elk Grove, CA',
         'HGI Microgreens Elk Grove CA', 'Visit M.CHA at HGI Microgreens!', '12:00', '16:00', 'seed-weekly-hgi-microgreens'
)
SELECT s.name, s.short_name, s.area, s.address, s.map_query, s.description, days.d, s.start_time, s.end_time, 2, s.series_id
FROM days JOIN spots s ON DAYOFWEEK(days.d) = s.dow;
