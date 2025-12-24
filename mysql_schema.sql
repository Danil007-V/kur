-- MySQL 5.7 Schema Script for Beat Store Application
-- This script creates the database schema for a web application that sells music beats.
-- Note: Ensure the database 'beat_store' exists before running this script.
-- If needed, create it manually: CREATE DATABASE beat_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Then use: USE beat_store;

-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create beats table
CREATE TABLE beats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    genre VARCHAR(50),
    bpm INT,
    key_signature VARCHAR(20),
    price DECIMAL(10,2) NOT NULL,
    preview_url VARCHAR(500),
    cover_image VARCHAR(500),
    tags VARCHAR(500),
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create orders table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'paid', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create order_items table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    beat_id INT NOT NULL,
    quantity INT DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (beat_id) REFERENCES beats(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create cart table for shopping cart functionality
CREATE TABLE cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    beat_id INT NOT NULL,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (beat_id) REFERENCES beats(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, beat_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample user (producer)
INSERT INTO users (username, email, password_hash, full_name) VALUES
('hatred', 'hatred@example.com', '$2b$10$dummy.hash.for.demo.purposes.only', 'Hatred Producer');

-- Insert sample beats data
INSERT INTO beats (title, description, genre, bpm, key_signature, price, preview_url, cover_image, tags, created_by) VALUES
('Бебебе', 'Энергичный бит с отсылками к популярной песне', 'Hip-Hop/Rap', 138, 'D Major', 29.99, '/server/audio/previews/бебебе138bpmDmaj448hz@hatred.mp3', './public/beat-preview.jpg', 'trap,быстрый,энергичный', 1),
('Для Апоняля', 'Медленный, рефлексивный бит', 'Hip-Hop/Rap', 142, 'D Major', 24.99, '/server/audio/previews/даяпонял142bpmDmaj430hzили453hzнепонятно@hatred.mp3', './public/beat-preview.jpg', 'slow,chill,reflective', 1),
('Завтрак Первой', 'Романтичный бит для дуэтов', 'Hip-Hop/Rap', 143, 'G Minor', 27.99, '/server/audio/previews/завтракпервой143bpmGmin450hz@hatred.mp3', './public/beat-preview.jpg', 'love,romantic,smooth', 1),
('И Как Это Сделать', 'Мотивационный бит с мощным басом', 'Hip-Hop/Rap', 150, 'Bb Minor', 32.99, '/server/audio/previews/икакэтосделать150bpmBbmin@hatred.mp3', './public/beat-preview.jpg', 'motivational,bass,hard', 1),
('Мне Не Грустно', 'Оптимистичный и позитивный бит', 'Hip-Hop/Rap', 133, 'Ab Major', 26.99, '/server/audio/previews/мненегрустно133bpmAbmaj453hz@hatred.mp3', './public/beat-preview.jpg', 'positive,happy,motivational', 1),
('Нублять Снег', 'Зимний атмосферный бит', 'Hip-Hop/Rap', 153, 'Bb Minor', 28.99, '/server/audio/previews/нублятьснег153bpmBbmin450hz@hatred.mp3', './public/beat-preview.jpg', 'winter,atmospheric,cold', 1),
('Ооо Ни Хуя', 'Агрессивный и мощный бит', 'Hip-Hop/Rap', 136, 'A Minor', 31.99, '/server/audio/previews/оонихуя136bpmAmin430hz@hatred.mp3', './public/beat-preview.jpg', 'aggressive,hard,hype', 1),
('Сучка', 'Дарк и мрачный бит', 'Hip-Hop/Rap', 155, 'G Minor', 30.99, '/server/audio/previews/сучка155bpmGmin@hatred.mp3', './public/beat-preview.jpg', 'dark,moody,hardcore', 1),
('Эээыыааа', 'Экспериментальный бит с необычными звуками', 'Hip-Hop/Rap', 133, 'B Minor', 25.99, '/server/audio/previews/эээыыааа133bpmBmin448hz@hatred.mp3', './public/beat-preview.jpg', 'experimental,weird,unique', 1),
('Edem', 'Танцевальный бит с высоким темпом', 'Hip-Hop/Rap', 157, 'C# Minor', 35.99, '/server/audio/previews/edem.mp3', './public/beat-preview.jpg', 'dance,high-energy,club', 1),
('Lowk', 'Атмосферный бит от bigmamaxis', 'Hip-Hop/Rap', 135, 'G# Minor', 29.99, '/server/audio/previews/lowk.mp3', './public/beat-preview.jpg', 'atmospheric,deep,mellow', 1),
('Na Fizru', 'Яркий и запоминающийся бит', 'Hip-Hop/Rap', 139, 'B Major', 27.99, '/server/audio/previews/nafizru139bpmBmaj432hz@hatred.mp3', './public/beat-preview.jpg', 'bright,memorable,catchy', 1),
('No One Needs', 'Минималистичный и чистый бит', 'Hip-Hop/Rap', 146, 'A Minor', 26.99, '/server/audio/previews/nooneneeds146bpmAmin450hz@hatred.mp3', './public/beat-preview.jpg', 'minimal,clean,simple', 1),
('Painhub', 'Крайне быстрый и интенсивный бит', 'Hip-Hop/Rap', 175, 'F Major', 39.99, '/server/audio/previews/painhub175bpmFmaj@hatred@vietnam300.mp3', './public/beat-preview.jpg', 'ultra-fast,intense,extreme', 1),
('Si Judoma', 'Мягкий и спокойный бит', 'Hip-Hop/Rap', 135, 'G# Minor', 24.99, '/server/audio/previews/sijudoma.mp3', './public/beat-preview.jpg', 'soft,calm,peaceful', 1),
('Simka', 'Легкий и непринужденный бит', 'Hip-Hop/Rap', 139, 'G# Minor', 25.99, '/server/audio/previews/simka.mp3', './public/beat-preview.jpg', 'light,casual,easy', 1),
('Wavesynth', 'Синтезаторный бит с волнами', 'Hip-Hop/Rap', 135, 'B Minor', 28.99, '/server/audio/previews/wavesynth135bpmBmin@hatred@erdo.mp3', './public/beat-preview.jpg', 'synth,waves,electronic', 1);

-- Create indexes for better performance
CREATE INDEX idx_beats_genre ON beats(genre);
CREATE INDEX idx_beats_created_by ON beats(created_by);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_cart_user_id ON cart(user_id);
