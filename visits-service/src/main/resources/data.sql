INSERT INTO visits (pet_id, visit_date, description) VALUES
(1, '2023-01-15', 'Annual vaccination'),
(1, '2024-02-10', 'Dental checkup'),

(2, '2023-06-20', 'Skin allergy treatment'),

(3, '2022-11-05', 'Fracture follow-up'),

(4, '2024-03-12', 'Neutering consultation'),

(5, '2023-09-01', 'General health check'),

(6, '2024-01-25', 'Vaccination booster'),

(7, '2024-04-02', 'Eye infection treatment')
ON CONFLICT (pet_id, visit_date) DO NOTHING;