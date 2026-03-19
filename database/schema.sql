CREATE DATABASE IF NOT EXISTS snapcentral_db;
USE snapcentral_db;

CREATE TABLE IF NOT EXISTS services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS pricing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    features TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS portfolio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255),
    file_path VARCHAR(255) NOT NULL,
    media_type ENUM('image', 'video') DEFAULT 'image',
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS site_content (
    content_key VARCHAR(255) PRIMARY KEY,
    content_value TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(10) PRIMARY KEY,
    service_id INT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration VARCHAR(50),
    details TEXT,
    status ENUM('Pending', 'Approved', 'Rejected', 'Cancelled') DEFAULT 'Pending',
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
);

CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status ENUM('Unread', 'Resolved') DEFAULT 'Unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_settings (
    setting_key VARCHAR(255) PRIMARY KEY,
    setting_value TEXT
);

INSERT IGNORE INTO admin_settings (setting_key, setting_value) VALUES 
('admin_email', 'admin@snapcentral.com'),
('admin_password', '$2a$10$wE/.dZ.2N29H4C/u2fLw6ee.H8Zg0A6gqE59Ie2VwO55h5yY8gAzi'),
('admin_phone', '+1234567890'),
('business_hours', 'Mon-Fri 9AM-5PM');

INSERT IGNORE INTO site_content (content_key, content_value) VALUES 
('hero_title', 'Capture Your Best Moments'),
('hero_subtitle', 'Professional photography for all your needs.'),
('hero_bg', ''),
('about_text', 'We are SnapCentral, a premium photography agency.'),
('contact_info', '123 Photo Street, NYC\nEmail: contact@snapcentral.com\nPhone: +1234567890'),
('footer_text', '© 2026 SnapCentral. All rights reserved.'),
('banner_text', 'Book your session today and get 20% off!');
