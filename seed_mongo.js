const mongoose = require('mongoose');
require('dotenv').config();

const AdminSetting = require('./models/AdminSetting');
const SiteContent = require('./models/SiteContent');
const LandingSection = require('./models/LandingSection');
const SocialLink = require('./models/SocialLink');
const Service = require('./models/Service');
const Pricing = require('./models/Pricing');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for seeding...');

        // Clear existing data (optional, but good for a fresh start)
        await AdminSetting.deleteMany({});
        await SiteContent.deleteMany({});
        await LandingSection.deleteMany({});
        await SocialLink.deleteMany({});
        // We might not want to delete Services/Pricing if the user has data, but for a fresh conversion it's okay.

        // 1. Admin Settings
        const adminSettings = [
            { setting_key: 'admin_email', setting_value: 'admin@snapcentral.com' },
            { setting_key: 'admin_password', setting_value: '$2a$10$wE/.dZ.2N29H4C/u2fLw6ee.H8Zg0A6gqE59Ie2VwO55h5yY8gAzi' }, // password: admin123
            { setting_key: 'admin_phone', setting_value: '+1234567890' },
            { setting_key: 'business_hours', setting_value: 'Mon-Fri 9AM-5PM' }
        ];
        await AdminSetting.insertMany(adminSettings);
        console.log('Admin settings seeded.');

        // 2. Site Content
        const siteContent = [
            { content_key: 'hero_title', content_value: 'Capture Your Best Moments' },
            { content_key: 'hero_subtitle', content_value: 'Professional photography for all your needs.' },
            { content_key: 'hero_bg', content_value: '' },
            { content_key: 'about_text', content_value: 'We are SnapCentral, a premium photography agency.' },
            { content_key: 'contact_info', content_value: '123 Photo Street, NYC\nEmail: contact@snapcentral.com\nPhone: +1234567890' },
            { content_key: 'footer_text', content_value: '© 2026 SnapCentral. All rights reserved.' },
            { content_key: 'banner_text', content_value: 'Book your session today and get 20% off!' }
        ];
        await SiteContent.insertMany(siteContent);
        console.log('Site content seeded.');

        // 3. Landing Sections
        const landingSections = [
            { section_key: 'hero', order_rank: 1, is_active: true, title: 'Capture Your Best Moments', subtitle: 'Professional photography for all your needs.', content: 'Experience high-fidelity storytelling through our lens.', button_text: 'Book Session', button_link: '#booking' },
            { section_key: 'about', order_rank: 2, is_active: true, title: 'About SnapCentral', subtitle: 'Your vision, our expertise.', content: 'We are a team of dedicated professionals committed to capturing the essence of every moment with precision and creativity.', button_text: 'Learn More', button_link: '/gallery' },
            { section_key: 'services_intro', order_rank: 3, is_active: true, title: 'Our Expertise', subtitle: 'Specialized Photography Tiers', content: 'Explore our curated range of professional services designed for every occasion.' },
            { section_key: 'pricing_intro', order_rank: 4, is_active: true, title: 'Investment Plans', subtitle: 'Premium Packages', content: 'Choose the perfect tier for your creative production requirements.' },
            { section_key: 'contact_cta', order_rank: 5, is_active: true, title: 'Ready for your Close-up?', subtitle: 'Contact the Studio Today', content: 'Start your creative journey with the most advanced photography collective in the city.', button_text: 'Get in Touch', button_link: '#contact' }
        ];
        await LandingSection.insertMany(landingSections);
        console.log('Landing sections seeded.');

        // 4. Social Links
        const socialLinks = [
            { platform: 'Instagram', icon_class: 'bi-instagram', url: '#', order_rank: 1 },
            { platform: 'WhatsApp', icon_class: 'bi-whatsapp', url: '#', order_rank: 2 },
            { platform: 'Twitter', icon_class: 'bi-twitter', url: '#', order_rank: 3 }
        ];
        await SocialLink.insertMany(socialLinks);
        console.log('Social links seeded.');

        // 5. Default Services (optional but good)
        if (await Service.countDocuments() === 0) {
            const services = [
                { title: 'Wedding Photography', description: 'Capturing your special day.', icon: 'bi-heart' },
                { title: 'Portrait Sessions', description: 'Professional headshots and portraits.', icon: 'bi-person' }
            ];
            await Service.insertMany(services);
            console.log('Default services seeded.');
        }

        console.log('Database seeding complete!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
};

seed();
