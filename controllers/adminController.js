const bcrypt = require('bcryptjs');
const { sendEmail } = require('../utils/email');
const Service = require('../models/Service');
const Pricing = require('../models/Pricing');
const Portfolio = require('../models/Portfolio');
const SiteContent = require('../models/SiteContent');
const Booking = require('../models/Booking');
const ContactMessage = require('../models/ContactMessage');
const AdminSetting = require('../models/AdminSetting');
const LandingSection = require('../models/LandingSection');
const SocialLink = require('../models/SocialLink');

// --- AUTH ---
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const settings = await AdminSetting.find({ setting_key: { $in: ['admin_email', 'admin_password'] } });
        
        let dbEmail = '', dbPass = '';
        settings.forEach(s => {
            if (s.setting_key === 'admin_email') dbEmail = s.setting_value;
            if (s.setting_key === 'admin_password') dbPass = s.setting_value;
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
        const totalCount = await Booking.countDocuments();
        const pendingCount = await Booking.countDocuments({ status: 'Pending' });
        const approvedCount = await Booking.countDocuments({ status: 'Approved' });
        const rejectedCount = await Booking.countDocuments({ status: 'Rejected' });
        const recentBookings = await Booking.find({}, 'name status created_at').sort({ created_at: -1 }).limit(5);

        res.json({
            success: true, data: {
                total: totalCount,
                pending: pendingCount,
                approved: approvedCount,
                rejected: rejectedCount,
                recentActivity: recentBookings.map(b => ({
                    id: b._id,
                    name: b.name,
                    status: b.status,
                    created_at: b.created_at
                }))
            }
        });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SERVICES ---
exports.getServices = async (req, res) => {
    try {
        const services = await Service.find();
        res.json({ success: true, data: services });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addService = async (req, res) => {
    try {
        const { title, description, icon, is_active } = req.body;
        const newService = new Service({ title, description, icon, is_active: is_active === undefined ? true : is_active });
        await newService.save();
        res.json({ success: true, message: 'Service added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateService = async (req, res) => {
    try {
        const { title, description, icon, is_active } = req.body;
        await Service.findByIdAndUpdate(req.params.id, { title, description, icon, is_active });
        res.json({ success: true, message: 'Service updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deleteService = async (req, res) => {
    try {
        await Service.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Service deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- PRICING ---
exports.getPricing = async (req, res) => {
    try {
        const pricing = await Pricing.find();
        res.json({ success: true, data: pricing });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addPricing = async (req, res) => {
    try {
        const { plan_name, price, features, is_active } = req.body;
        const newPricing = new Pricing({ plan_name, price, features, is_active: is_active === undefined ? true : is_active });
        await newPricing.save();
        res.json({ success: true, message: 'Pricing added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updatePricing = async (req, res) => {
    try {
        const { plan_name, price, features, is_active } = req.body;
        await Pricing.findByIdAndUpdate(req.params.id, { plan_name, price, features, is_active });
        res.json({ success: true, message: 'Pricing updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deletePricing = async (req, res) => {
    try {
        await Pricing.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Pricing deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- PORTFOLIO ---
exports.getPortfolio = async (req, res) => {
    try {
        const portfolio = await Portfolio.find();
        res.json({ success: true, data: portfolio });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addPortfolio = async (req, res) => {
    try {
        const { title, media_type, category, is_active } = req.body;
        const file_path = req.file ? '/uploads/portfolio/' + req.file.filename : null;
        if (!file_path) return res.status(400).json({ success: false, message: 'File is required' });
        const newItem = new Portfolio({ title, file_path, media_type, category, is_active: is_active === undefined ? true : is_active });
        await newItem.save();
        res.json({ success: true, message: 'Media added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updatePortfolio = async (req, res) => {
    try {
        const { title, is_active, category } = req.body;
        await Portfolio.findByIdAndUpdate(req.params.id, { title, is_active, category });
        res.json({ success: true, message: 'Media updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deletePortfolio = async (req, res) => {
    try {
        await Portfolio.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Media deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SITE CONTENT ---
exports.getSiteContent = async (req, res) => {
    try {
        const content = await SiteContent.find();
        res.json({ success: true, data: content });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSiteContent = async (req, res) => {
    try {
        const contentItems = req.body; 
        for (const item of contentItems) {
            await SiteContent.findOneAndUpdate(
                { content_key: item.content_key },
                { content_value: item.content_value },
                { upsert: true, new: true }
            );
        }
        res.json({ success: true, message: 'Content updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- BOOKINGS ---
exports.getBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().populate('service_id').sort({ created_at: -1 });
        const formattedBookings = bookings.map(b => {
            const obj = b.toObject();
            obj.service_title = b.service_id ? b.service_id.title : 'Deleted Service';
            return obj;
        });
        res.json({ success: true, data: formattedBookings });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateBookingStatus = async (req, res) => {
    try {
        const { status, rejection_reason } = req.body;
        const bookingId = req.params.id; 
        
        const booking = await Booking.findById(bookingId).populate('service_id');
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

        booking.status = status;
        booking.rejection_reason = rejection_reason || null;
        await booking.save();

        const serviceTitle = booking.service_id ? booking.service_id.title : 'Photography Session';

        if (status === 'Approved') {
            sendEmail(booking.email, 'Booking Approved - SnapCentral', 'booking-approved', {
                name: booking.name,
                booking_id: booking._id,
                service: serviceTitle,
                start_date: new Date(booking.start_date).toISOString().split('T')[0],
                end_date: new Date(booking.end_date).toISOString().split('T')[0],
                duration: booking.duration
            });
        } else if (status === 'Rejected') {
            sendEmail(booking.email, 'Booking Status Update - SnapCentral', 'booking-rejected', {
                name: booking.name,
                booking_id: booking._id,
                service: serviceTitle,
                start_date: new Date(booking.start_date).toISOString().split('T')[0],
                end_date: new Date(booking.end_date).toISOString().split('T')[0],
                duration: booking.duration,
                reason: rejection_reason || 'No specific reason provided.'
            });
        }

        res.json({ success: true, message: 'Booking status updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- CONTACT MESSAGES ---
exports.getMessages = async (req, res) => {
    try {
        const messages = await ContactMessage.find().sort({ created_at: -1 });
        res.json({ success: true, data: messages });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateMessageStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await ContactMessage.findByIdAndUpdate(req.params.id, { status });
        res.json({ success: true, message: 'Message status updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SETTINGS ---
exports.getSettings = async (req, res) => {
    try {
        const settings = await AdminSetting.find({ setting_key: { $ne: 'admin_password' } });
        res.json({ success: true, data: settings });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSettings = async (req, res) => {
    try {
        const settings = req.body; 
        for (const item of settings) {
            if (item.setting_key === 'admin_password') {
                if (item.setting_value) {
                    const hashed = await bcrypt.hash(item.setting_value, 10);
                    await AdminSetting.findOneAndUpdate(
                        { setting_key: 'admin_password' },
                        { setting_value: hashed },
                        { upsert: true, new: true }
                    );
                }
            } else {
                await AdminSetting.findOneAndUpdate(
                    { setting_key: item.setting_key },
                    { setting_value: item.setting_value },
                    { upsert: true, new: true }
                );
            }
        }
        res.json({ success: true, message: 'Settings updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- LANDING SECTIONS ---
exports.getLandingSections = async (req, res) => {
    try {
        const sections = await LandingSection.find().sort({ order_rank: 1 });
        res.json({ success: true, data: sections });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addLandingSection = async (req, res) => {
    try {
        const { section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active } = req.body;
        const newSection = new LandingSection({ section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active });
        await newSection.save();
        res.json({ success: true, message: 'Landing section created' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateLandingSection = async (req, res) => {
    try {
        const { section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active } = req.body;
        await LandingSection.findByIdAndUpdate(req.params.id, { section_key, title, subtitle, content, image_url, button_text, button_link, order_rank, is_active });
        res.json({ success: true, message: 'Landing section updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deleteLandingSection = async (req, res) => {
    try {
        await LandingSection.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Landing section deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// --- SOCIAL LINKS ---
exports.getSocialLinks = async (req, res) => {
    try {
        const links = await SocialLink.find().sort({ order_rank: 1 });
        res.json({ success: true, data: links });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.addSocialLink = async (req, res) => {
    try {
        const { platform, icon_class, url, is_active, order_rank } = req.body;
        const newLink = new SocialLink({ platform, icon_class, url, is_active, order_rank });
        await newLink.save();
        res.json({ success: true, message: 'Social link added' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.updateSocialLink = async (req, res) => {
    try {
        const { platform, icon_class, url, is_active, order_rank } = req.body;
        await SocialLink.findByIdAndUpdate(req.params.id, { platform, icon_class, url, is_active, order_rank });
        res.json({ success: true, message: 'Social link updated' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
exports.deleteSocialLink = async (req, res) => {
    try {
        await SocialLink.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Social link deleted' });
    } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
