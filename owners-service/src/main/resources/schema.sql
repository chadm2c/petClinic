CREATE TABLE IF NOT EXISTS owners(
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    address VARCHAR(100),
    city VARCHAR(50),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20)
);