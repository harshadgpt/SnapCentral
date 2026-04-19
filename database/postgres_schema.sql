-- PostgreSQL Schema for SnapCentral

-- Enable the uuid-ossp extension for unique ID generation if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Admin Settings
CREATE TABLE IF NOT EXISTS admin_settings (
    setting_key VARCHAR(255) PRIMARY KEY,
    setting_value TEXT
);

-- 2. Site Content
CREATE TABLE IF NOT EXISTS site_content (
    content_key VARCHAR(255) PRIMARY KEY,
    content_value TEXT
);

-- 3. Services
CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. Pricing
CREATE TABLE IF NOT EXISTS pricing (
    id SERIAL PRIMARY KEY,
    plan_name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    features TEXT NOT NULL, -- Stored as comma-separated or JSON
    is_active BOOLEAN DEFAULT TRUE
);

-- 5. Portfolio
CREATE TYPE media_type_enum AS ENUM ('image', 'video');
CREATE TABLE IF NOT EXISTS portfolio (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    file_path VARCHAR(255) NOT NULL,
    media_type media_type_enum DEFAULT 'image',
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE
);

-- 6. Bookings
CREATE TYPE booking_status_enum AS ENUM ('Pending', 'Approved', 'Rejected', 'Cancelled');
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(10) PRIMARY KEY, -- Custom short IDs
    service_id INT REFERENCES services(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration VARCHAR(50),
    details TEXT,
    status booking_status_enum DEFAULT 'Pending',
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Contact Messages
CREATE TYPE message_status_enum AS ENUM ('Unread', 'Resolved');
CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status message_status_enum DEFAULT 'Unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Landing Sections
CREATE TABLE IF NOT EXISTS landing_sections (
    id SERIAL PRIMARY KEY,
    section_key VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255),
    subtitle VARCHAR(255),
    content TEXT,
    image_url VARCHAR(255),
    button_text VARCHAR(100),
    button_link VARCHAR(255),
    order_rank INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- 9. Social Links
CREATE TABLE IF NOT EXISTS social_links (
    id SERIAL PRIMARY KEY,
    platform VARCHAR(100) NOT NULL,
    icon_class VARCHAR(100),
    url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    order_rank INT DEFAULT 0
);

-- Initial Data
INSERT INTO admin_settings (setting_key, setting_value) VALUES 
('admin_email', 'admin@snapcentral.com'),
('admin_password', '$2a$10$wE/.dZ.2N29H4C/u2fLw6ee.H8Zg0A6gqE59Ie2VwO55h5yY8gAzi'),
('admin_phone', '+1234567890'),
('business_hours', 'Mon-Fri 9AM-5PM')
ON CONFLICT (setting_key) DO NOTHING;

INSERT INTO site_content (content_key, content_value) VALUES 
('hero_title', 'Capture Your Best Moments'),
('hero_subtitle', 'Professional photography for all your needs.'),
('hero_bg', ''),
('about_text', 'We are SnapCentral, a premium photography agency.'),
('contact_info', '123 Photo Street, NYC\nEmail: contact@snapcentral.com\nPhone: +1234567890'),
('footer_text', '© 2026 SnapCentral. All rights reserved.'),
('banner_text', 'Book your session today and get 20% off!')
ON CONFLICT (content_key) DO NOTHING;
