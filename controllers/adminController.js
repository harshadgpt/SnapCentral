const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { sendEmail } = require('../utils/email');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const [rows] = await pool.query("SELECT * FROM admin_settings WHERE setting_key IN ('admin_email', 'admin_password')");

        let dbEmail = '', dbPass = '';
        rows.forEach(r => {
            if (r.setting_key === 'admin_email') dbEmail = r.setting_value;
            if (r.setting_key === 'admin_password') dbPass = r.setting_value;
        });

        if (email !== dbEmail) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, dbPass);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        req.session.adminId = 'admin';
        res.json({ success: true, message: 'Logged in successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.logout = (req, res) => {
    req.session.destroy();
    res.json({ success: true, message: 'Logged out' });
};

exports.checkAuth = (req, res) => {
    if (req.session && req.session.adminId) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const [totalBookings] = await pool.query('SELECT COUNT(*) as count FROM bookings');
        const [pending] = await pool.query("SELECT COUNT(*) as count FROM bookings WHERE status='Pending'");
        const [approved] = await pool.query("SELECT COUNT(*) as count FROM bookings WHERE status='Approved'");
        const [rejected] = await pool.query("SELECT COUNT(*) as count FROM bookings WHERE status='Rejected'");

        const [recentActivity] = await pool.query('SELECT id, name, status, created_at FROM bookings ORDER BY created_at DESC LIMIT 5');

        res.json({
            success: true, data: {
                total: totalBookings[0].count,
                pending: pending[0].count,
                approved: approved[0].count,
                rejected: rejected[0].count,
                recentActivity
            }
        });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SERVICES ---
exports.getServices = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM services');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addService = async (req, res) => {
    try {
        const { title, description, icon, is_active } = req.body;
        await pool.query('INSERT INTO services (title, description, icon, is_active) VALUES (?, ?, ?, ?)', [title, description, icon, is_active === undefined ? 1 : is_active]);
        res.json({ success: true, message: 'Service added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateService = async (req, res) => {
    try {
        const { title, description, icon, is_active } = req.body;
        await pool.query('UPDATE services SET title=?, description=?, icon=?, is_active=? WHERE id=?', [title, description, icon, is_active, req.params.id]);
        res.json({ success: true, message: 'Service updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deleteService = async (req, res) => {
    try {
        await pool.query('DELETE FROM services WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Service deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- PRICING ---
exports.getPricing = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM pricing');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addPricing = async (req, res) => {
    try {
        const { plan_name, price, features, is_active } = req.body;
        await pool.query('INSERT INTO pricing (plan_name, price, features, is_active) VALUES (?, ?, ?, ?)', [plan_name, price, features, is_active === undefined ? 1 : is_active]);
        res.json({ success: true, message: 'Pricing added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updatePricing = async (req, res) => {
    try {
        const { plan_name, price, features, is_active } = req.body;
        await pool.query('UPDATE pricing SET plan_name=?, price=?, features=?, is_active=? WHERE id=?', [plan_name, price, features, is_active, req.params.id]);
        res.json({ success: true, message: 'Pricing updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deletePricing = async (req, res) => {
    try {
        await pool.query('DELETE FROM pricing WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Pricing deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- PORTFOLIO ---
exports.getPortfolio = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM portfolio');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addPortfolio = async (req, res) => {
    try {
        const { title, media_type, category, is_active } = req.body;
        const file_path = req.file ? '/uploads/portfolio/' + req.file.filename : null;
        if (!file_path) return res.status(400).json({ success: false, message: 'File is required' });
        await pool.query('INSERT INTO portfolio (title, file_path, media_type, category, is_active) VALUES (?, ?, ?, ?, ?)', [title, file_path, media_type, category, is_active === undefined ? 1 : is_active]);
        res.json({ success: true, message: 'Media added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updatePortfolio = async (req, res) => {
    try {
        const { title, is_active, category } = req.body;
        await pool.query('UPDATE portfolio SET title=?, is_active=?, category=? WHERE id=?', [title, is_active, category, req.params.id]);
        res.json({ success: true, message: 'Media updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deletePortfolio = async (req, res) => {
    try {
        await pool.query('DELETE FROM portfolio WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Media deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SITE CONTENT ---
exports.getSiteContent = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM site_content');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSiteContent = async (req, res) => {
    try {
        const contentItems = req.body; // Expecting array of { content_key, content_value }
        for (const item of contentItems) {
            await pool.query('INSERT INTO site_content (content_key, content_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_value = ?',
                [item.content_key, item.content_value, item.content_value]);
        }
        res.json({ success: true, message: 'Content updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- BOOKINGS ---
exports.getBookings = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT b.*, s.title as service_title FROM bookings b LEFT JOIN services s ON b.service_id = s.id ORDER BY b.created_at DESC');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateBookingStatus = async (req, res) => {
    try {
        const { status, rejection_reason } = req.body;
        const bookingId = req.params.id;
        await pool.query('UPDATE bookings SET status=?, rejection_reason=? WHERE id=?', [status, rejection_reason || null, bookingId]);

        // Fetch booking info to send email
        const [bRows] = await pool.query('SELECT b.*, s.title as service_title FROM bookings b LEFT JOIN services s ON b.service_id = s.id WHERE b.id = ?', [bookingId]);
        if (bRows.length > 0) {
            const bInfo = bRows[0];
            if (status === 'Approved') {
                sendEmail(bInfo.email, 'Booking Approved - SnapCentral', 'booking-approved', {
                    name: bInfo.name,
                    booking_id: bInfo.id,
                    service: bInfo.service_title,
                    start_date: bInfo.start_date.toISOString().split('T')[0],
                    end_date: bInfo.end_date.toISOString().split('T')[0],
                    duration: bInfo.duration
                });
            } else if (status === 'Rejected') {
                sendEmail(bInfo.email, 'Booking Status Update - SnapCentral', 'booking-rejected', {
                    name: bInfo.name,
                    booking_id: bInfo.id,
                    service: bInfo.service_title,
                    start_date: bInfo.start_date.toISOString().split('T')[0],
                    end_date: bInfo.end_date.toISOString().split('T')[0],
                    duration: bInfo.duration,
                    reason: rejection_reason || 'No specific reason provided.'
                });
            }
        }

        res.json({ success: true, message: 'Booking status updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- CONTACT MESSAGES ---
exports.getMessages = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateMessageStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await pool.query('UPDATE contact_messages SET status=? WHERE id=?', [status, req.params.id]);
        res.json({ success: true, message: 'Message status updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SETTINGS ---
exports.getSettings = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT setting_key, setting_value FROM admin_settings WHERE setting_key != "admin_password"');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSettings = async (req, res) => {
    try {
        const settings = req.body; // array of { setting_key, setting_value }
        for (const item of settings) {
            if (item.setting_key === 'admin_password') {
                if (item.setting_value) {
                    const hashed = await bcrypt.hash(item.setting_value, 10);
                    await pool.query('UPDATE admin_settings SET setting_value=? WHERE setting_key=?', [hashed, item.setting_key]);
                }
            } else {
                await pool.query('INSERT INTO admin_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
                    [item.setting_key, item.setting_value, item.setting_value]);
            }
        }
        res.json({ success: true, message: 'Settings updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- LANDING SECTIONS ---
exports.getLandingSections = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM landing_sections ORDER BY order_rank ASC');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.addLandingSection = async (req, res) => {
    try {
        const { section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active } = req.body;
        await pool.query(
            `INSERT INTO landing_sections 
            (section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [section_key, title || '', subtitle || '', content || '', image_url || '', button_text || '', button_link || '', order_rank || 0, is_active === undefined ? 1 : is_active]
        );
        res.json({ success: true, message: 'Landing section created' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateLandingSection = async (req, res) => {
    try {
        const { section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active } = req.body;
        await pool.query(
            `UPDATE landing_sections SET 
            section_key=?, title=?, subtitle=?, content=?, image_url=?, button_text=?, button_link=?, order_rank=?, is_active=? 
            WHERE id=?`,
            [section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active, req.params.id]
        );
        res.json({ success: true, message: 'Landing section updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteLandingSection = async (req, res) => {
    try {
        await pool.query('DELETE FROM landing_sections WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Landing section deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SOCIAL LINKS ---
exports.getSocialLinks = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM social_links ORDER BY order_rank ASC');
        res.json({ success: true, data: rows });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addSocialLink = async (req, res) => {
    try {
        const { platform, icon_class, url, is_active, order_rank } = req.body;
        await pool.query('INSERT INTO social_links (platform, icon_class, url, is_active, order_rank) VALUES (?, ?, ?, ?, ?)', [platform, icon_class, url, is_active === undefined ? 1 : is_active, order_rank || 0]);
        res.json({ success: true, message: 'Social link added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSocialLink = async (req, res) => {
    try {
        const { platform, icon_class, url, is_active, order_rank } = req.body;
        await pool.query('UPDATE social_links SET platform=?, icon_class=?, url=?, is_active=?, order_rank=? WHERE id=?', [platform, icon_class, url, is_active, order_rank, req.params.id]);
        res.json({ success: true, message: 'Social link updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deleteSocialLink = async (req, res) => {
    try {
        await pool.query('DELETE FROM social_links WHERE id=?', [req.params.id]);
        res.json({ success: true, message: 'Social link deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
