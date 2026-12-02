-- Minimal demo seed. These are examples, not real student or operational records.
INSERT INTO messes (name, campus) VALUES ('NourishNet Demo Mess', 'Demo Campus')
ON CONFLICT DO NOTHING;

INSERT INTO dishes (name, category, description) VALUES
  ('Vegetable Pulao', 'main', 'Demo rice-based main course'),
  ('Dal Tadka', 'main', 'Demo lentil preparation'),
  ('Cucumber Raita', 'side', 'Demo cooling side')
ON CONFLICT (name) DO NOTHING;
