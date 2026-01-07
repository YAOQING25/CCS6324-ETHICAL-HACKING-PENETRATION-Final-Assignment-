-- TechNovation E-Commerce Database Schema
-- VULNERABLE: This is a deliberately insecure database for security testing

CREATE DATABASE IF NOT EXISTS technovation_ecommerce;
USE technovation_ecommerce;

-- Users table - VULNERABLE: Plain text passwords
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,  -- VULNERABLE: No hashing
    email VARCHAR(100) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Order items table
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Comments table - VULNERABLE: No XSS protection
CREATE TABLE comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    comment_text TEXT NOT NULL,  -- VULNERABLE: Stores raw HTML/JS
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert default admin user
-- VULNERABLE: Password is stored in plain text
INSERT INTO users (username, password, email, role) VALUES
('admin', 'admin123', 'admin@technovation.local', 'admin'),
('testuser', 'password123', 'user@technovation.local', 'user');

-- Insert sample products
INSERT INTO products (name, description, price, stock) VALUES
('Laptop Pro 15', 'High-performance laptop with 16GB RAM and 512GB SSD. Perfect for developers and professionals.', 1299.99, 25),
('Wireless Mouse', 'Ergonomic wireless mouse with precision tracking and long battery life.', 29.99, 150),
('Mechanical Keyboard', 'RGB backlit mechanical keyboard with customizable keys and tactile switches.', 89.99, 75),
('4K Monitor 27"', 'Ultra HD 4K monitor with HDR support and 144Hz refresh rate.', 449.99, 40),
('USB-C Hub', '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader.', 39.99, 200),
('Webcam HD', '1080p HD webcam with built-in microphone and auto-focus.', 79.99, 90),
('Noise Cancelling Headphones', 'Premium wireless headphones with active noise cancellation and 30-hour battery.', 249.99, 60),
('External SSD 1TB', 'Portable solid state drive with USB 3.1 Gen 2 for fast data transfer.', 129.99, 100),
('Graphics Tablet', 'Professional drawing tablet with 8192 pressure levels and wireless connectivity.', 199.99, 35),
('Smart Watch', 'Fitness tracking smartwatch with heart rate monitor and GPS.', 299.99, 80),
('Bluetooth Speaker', 'Portable waterproof speaker with 360-degree sound and 12-hour playtime.', 69.99, 120),
('Phone Stand', 'Adjustable aluminum phone stand with anti-slip base.', 19.99, 250),
('Cable Organizer Set', 'Set of 5 cable management clips and cord holders.', 12.99, 300),
('Laptop Backpack', 'Water-resistant backpack with padded laptop compartment and USB charging port.', 59.99, 85),
('Screen Protector', 'Tempered glass screen protector for smartphones and tablets.', 14.99, 400);

-- Insert sample comment for XSS testing
INSERT INTO comments (product_id, user_id, comment_text) VALUES
(1, 2, 'Great laptop! Very fast and reliable.'),
(1, 2, 'Excellent build quality. Highly recommended!');

-- Display setup information
SELECT 'Database created successfully!' AS Status;
SELECT 'Default admin credentials: admin / admin123' AS Info;
SELECT 'Default user credentials: testuser / password123' AS Info;
