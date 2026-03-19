const express = require('express');
const router = express.Router();
const publicCtrl = require('../controllers/publicController');

router.get('/services', publicCtrl.getServices);
router.get('/pricing', publicCtrl.getPricing);
router.get('/portfolio', publicCtrl.getPortfolio);
router.get('/site-content', publicCtrl.getSiteContent);
router.post('/contact', publicCtrl.submitContactMessage);
router.post('/bookings', publicCtrl.createBooking);
router.get('/bookings/:id', publicCtrl.getBookingStatus);
router.get('/landing-sections', publicCtrl.getLandingSections);
router.get('/social-links', publicCtrl.getSocialLinks);

module.exports = router;
