users-- --- setup.sql FILE ---

-- 1. Create the database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS volleyball_db;

-- 2. Use the database
USE volleyball_db;

-- 3. Create the 'players' table
CREATE TABLE IF NOT EXISTS players (
    player_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    position VARCHAR(50),
    jersey_number INT,
    academic_year INT,
    image_url VARCHAR(255)
);

-- 4. Create the 'events' table
CREATE TABLE IF NOT EXISTS events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    event_type ENUM('Match', 'Practice') NOT NULL,
    title VARCHAR(255) NOT NULL,
    event_date DATETIME NOT NULL,
    location VARCHAR(255),
    opponent_name VARCHAR(100),
    our_score INT,
    opponent_score INT,
    is_completed BOOLEAN DEFAULT false
);

-- 5. Create the 'users' table for the admin
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- 6. Create a default admin user
-- Username: admin
-- Password: admin123
-- (The hash below is for "admin123". You should change this!)
INSERT IGNORE INTO users (username, password_hash)
VALUES ('admin', '$2b$12$N9.IL7rhc.9jBwIU.4Tz7Oa.XNy.g.e6d.nJ.n.Gv9/L0b.d.4pB6');