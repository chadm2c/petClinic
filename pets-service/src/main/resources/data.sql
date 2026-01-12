INSERT INTO pets (name, type, birth_date, owner_id) VALUES
('Max', 'Dog', '2019-05-10', 1),
('Bella', 'Cat', '2020-08-22', 1),

('Rocky', 'Dog', '2018-03-15', 2),
('Milo', 'Cat', '2021-01-09', 2),

('Luna', 'Cat', '2017-11-30', 3),

('Charlie', 'Dog', '2016-07-18', 4),

('Simba', 'Cat', '2022-02-02', 5)
ON CONFLICT (name, owner_id, type) DO NOTHING;