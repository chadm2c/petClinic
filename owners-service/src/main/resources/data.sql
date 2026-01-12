INSERT INTO owners (first_name, last_name, address, city, email, phone) VALUES
('Ben', 'Kabi', '12 Main Street', 'Paris', 'benkabi@email.com', '+33 6 11 22 33 44'),
('Alice', 'Beth', '45 Avenue Victor Hugo', 'Lyon', 'alice@email.com', '+33 6 55 66 77 88'),
('Ali', 'Benali', '7 Rue Mohammed V', 'Marseille', 'alibenali@email.com', '+33 7 01 02 03 04'),
('Sarah', 'Dupont', '99 Boulevard Saint-Germain', 'Paris', 'sarahdupont@email.com', '+33 6 88 77 66 55'),
('Lucas', 'Martin', '3 Place Bellecour', 'Lyon', 'lucasmartin@email.com', '+33 6 44 33 22 11')
ON CONFLICT (email) DO NOTHING;