CREATE TABLE IF NOT EXISTS pets(
    id SERIAL PRIMARY KEY,
    name VARCHAR(50),
    type VARCHAR(30),
    birth_date DATE,
    owner_id INT,
    UNIQUE(name, owner_id, type)
);
