const Service = require('../models/Service');
const Pricing = require('../models/Pricing');
const Portfolio = require('../models/Portfolio');
const SiteContent = require('../models/SiteContent');
const Booking = require('../models/Booking');
const ContactMessage = require('../models/ContactMessage');
const LandingSection = require('../models/LandingSection');
const SocialLink = require('../models/SocialLink');
const { sendEmail } = require('../utils/email');

// --- SERVICES ---
exports.getServices = async (req, res) => {
    try {
        const services = await Service.find({ is_active: true });
        res.json({ success: true, data: services });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- PRICING ---
exports.getPricing = async (req, res) => {
    try {
        const pricing = await Pricing.find({ is_active: true });
        res.json({ success: true, data: pricing });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- PORTFOLIO ---
exports.getPortfolio = async (req, res) => {
    try {
        const portfolio = await Portfolio.find({ is_active: true }).sort({ _id: -1 });
        res.json({ success: true, data: portfolio });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- SITE CONTENT ---
exports.getSiteContent = async (req, res) => {
    try {
        const result = await SiteContent.find();
        const content = {};
        result.forEach(r => content[r.content_key] = r.content_value);
        res.json({ success: true, data: content });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- CONTACT MESSAGE ---
exports.submitContactMessage = async (req, res) => {
    try {
        const { name, email, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: 'All fields are required.' });
        }
        const newMessage = new ContactMessage({ name, email, message });
        await newMessage.save();
        res.json({ success: true, message: 'Message sent successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- BOOKINGS ---
exports.createBooking = async (req, res) => {
    try {
        const { service_id, name, email, phone, start_date, end_date, duration, details } = req.body;
        if (!service_id || !name || !email || !start_date || !end_date) {
            return res.status(400).json({ success: false, message: 'Missing required fields.' });
        }

        // Generate 10-digit booking ID
        const bookingId = Math.floor(1000000000 + Math.random() * 9000000000).toString();

        const newBooking = new Booking({
            _id: bookingId,
            service_id,
            name,
            email,
            phone,
            start_date,
            end_date,
            duration,
            details,
            status: 'Pending'
        });
        await newBooking.save();

        // Get service name for email
        const service = await Service.findById(service_id);
        const serviceName = service ? service.title : 'Photography Session';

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
        const booking = await Booking.findById(id).populate('service_id');

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }
        
        // Map service_id to service_title for backward compatibility with frontend
        const bookingData = booking.toObject();
        if (bookingData.service_id) {
            bookingData.service_title = bookingData.service_id.title;
        }

        res.json({ success: true, data: bookingData });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- LANDING SECTIONS ---
exports.getLandingSections = async (req, res) => {
    try {
        const sections = await LandingSection.find({ is_active: true }).sort({ order_rank: 1 });
        res.json({ success: true, data: sections });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- SOCIAL LINKS ---
exports.getSocialLinks = async (req, res) => {
    try {
        const links = await SocialLink.find({ is_active: true }).sort({ order_rank: 1 });
        res.json({ success: true, data: links });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
