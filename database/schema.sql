CREATE DATABASE IF NOT EXISTS goats CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE goats;

CREATE TABLE users (
                       id INT AUTO_INCREMENT PRIMARY KEY,
                       login VARCHAR(50) NOT NULL,
                       email VARCHAR(100) NOT NULL UNIQUE,
                       password_hash VARCHAR(255) NOT NULL,
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE goats (
                       id INT AUTO_INCREMENT PRIMARY KEY,
                       name VARCHAR(100) NOT NULL,
                       habitat VARCHAR(255),
                       description TEXT,
                       features TEXT,
                       preferences TEXT,
                       image_url VARCHAR(255),
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO goats (name, habitat, description, features, preferences, image_url)
VALUES
    ('Аркадий', 'Хребет Цей-Лоам',
     'Козёл Аркадий — представитель горных коз.',
     'Изогнутые назад саблевидные рога, тёмная бородка, серовато-бурый окрас, короткие ноги с широкими раздвоенными копытами.',
     'Растительность, соль и растительные десерты.',
     NULL),
    ('Григорий', 'Скалный Уступ',
     'Козёл Григорий обитает на скалистых участках.',
     'Крепкое телосложение, уверенно держится на крутых склонах.',
     'Молодые побеги, трава, минералы.',
     NULL);
