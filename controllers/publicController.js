const pool = require('../config/db');

// Get generic content functions
exports.getServices = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM services WHERE is_active = 1');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getPricing = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM pricing WHERE is_active = 1');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getPortfolio = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM portfolio WHERE is_active = 1 ORDER BY id DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getSiteContent = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT content_key, content_value FROM site_content');
        const content = {};
        rows.forEach(r => content[r.content_key] = r.content_value);
        res.json({ success: true, data: content });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.submitContactMessage = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: 'All fields are required.' });
        }
        await pool.query('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)', [name, email, message]);
        res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createBooking = async (req, res) => {
    try {
        const { service_id, name, email, phone, start_date, end_date, duration, details } = req.body;
        if (!service_id || !name || !email || !start_date || !end_date) {
            return res.status(400).json({ success: false, message: 'Missing required fields.' });
        }

        // Generate 10-digit booking ID
        const bookingId = Math.floor(1000000000 + Math.random() * 9000000000).toString();

        await pool.query(`INSERT INTO bookings 
            (id, service_id, name, email, phone, start_date, end_date, duration, details, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
            [bookingId, service_id, name, email, phone, start_date, end_date, duration, details]);

        const [sRows] = await pool.query('SELECT title FROM services WHERE id = ?', [service_id]);
        const serviceName = sRows.length > 0 ? sRows[0].title : 'Photography Session';

        const { sendEmail } = require('../utils/email');
        sendEmail(email, 'Booking Received - SnapCentral', 'booking-received', {
            name: name,
            booking_id: bookingId,
            service: serviceName,
            start_date: start_date,
            end_date: end_date,
            duration: duration
        });

        res.json({ success: true, message: 'Booking submitted successfully', booking_id: bookingId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(`
            SELECT b.*, s.title as service_title 
            FROM bookings b 
            LEFT JOIN services s ON b.service_id = s.id 
            WHERE b.id = ?`, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getLandingSections = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM landing_sections WHERE is_active = 1 ORDER BY order_rank ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getSocialLinks = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM social_links WHERE is_active = 1 ORDER BY order_rank ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
