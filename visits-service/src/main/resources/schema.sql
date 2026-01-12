CREATE TABLE IF NOT EXISTS visits (
    id SERIAL PRIMARY KEY,
    pet_id INT,
    visit_date DATE,
    description VARCHAR(255),
    UNIQUE (pet_id, visit_date)
);
