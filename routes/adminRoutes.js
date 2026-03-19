const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const { isAuthenticated } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Auth
router.post('/login', adminCtrl.login);
router.post('/logout', adminCtrl.logout);
router.get('/check-auth', adminCtrl.checkAuth);

// Dashboard
router.get('/analytics', isAuthenticated, adminCtrl.getAnalytics);

// Services
router.get('/services', isAuthenticated, adminCtrl.getServices);
router.post('/services', isAuthenticated, adminCtrl.addService);
router.put('/services/:id', isAuthenticated, adminCtrl.updateService);
router.delete('/services/:id', isAuthenticated, adminCtrl.deleteService);

// Pricing
router.get('/pricing', isAuthenticated, adminCtrl.getPricing);
router.post('/pricing', isAuthenticated, adminCtrl.addPricing);
router.put('/pricing/:id', isAuthenticated, adminCtrl.updatePricing);
router.delete('/pricing/:id', isAuthenticated, adminCtrl.deletePricing);

// Portfolio
router.get('/portfolio', isAuthenticated, adminCtrl.getPortfolio);
router.post('/portfolio', isAuthenticated, upload.single('media'), adminCtrl.addPortfolio);
router.put('/portfolio/:id', isAuthenticated, adminCtrl.updatePortfolio);
router.delete('/portfolio/:id', isAuthenticated, adminCtrl.deletePortfolio);

// Site Content
router.get('/site-content', isAuthenticated, adminCtrl.getSiteContent);
router.put('/site-content', isAuthenticated, adminCtrl.updateSiteContent);

// Bookings
router.get('/bookings', isAuthenticated, adminCtrl.getBookings);
router.put('/bookings/:id/status', isAuthenticated, adminCtrl.updateBookingStatus);

// Contact messages
router.get('/messages', isAuthenticated, adminCtrl.getMessages);
router.put('/messages/:id', isAuthenticated, adminCtrl.updateMessageStatus);

// Settings
router.get('/settings', isAuthenticated, adminCtrl.getSettings);
router.put('/settings', isAuthenticated, adminCtrl.updateSettings);

// Landing Sections (DYNAMIC CMS)
router.get('/landing-sections', isAuthenticated, adminCtrl.getLandingSections);
router.post('/landing-sections', isAuthenticated, adminCtrl.addLandingSection);
router.put('/landing-sections/:id', isAuthenticated, adminCtrl.updateLandingSection);
router.delete('/landing-sections/:id', isAuthenticated, adminCtrl.deleteLandingSection);

// Social Links
router.get('/social-links', isAuthenticated, adminCtrl.getSocialLinks);
router.post('/social-links', isAuthenticated, adminCtrl.addSocialLink);
router.put('/social-links/:id', isAuthenticated, adminCtrl.updateSocialLink);
router.delete('/social-links/:id', isAuthenticated, adminCtrl.deleteSocialLink);

// Global Uploads
router.post('/upload-cms-asset', isAuthenticated, upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const filePath = `/uploads/cms/${req.file.filename}`;
    res.json({ success: true, filePath });
});

module.exports = router;
