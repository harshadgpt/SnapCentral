const mongoose = require('mongoose');

const LandingSectionSchema = new mongoose.Schema({
    section_key: { type: String, required: true, unique: true },
    order_rank: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
    title: { type: String },
    subtitle: { type: String },
    content: { type: String },
    image_url: { type: String },
    button_text: { type: String },
    button_link: { type: String },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LandingSection', LandingSectionSchema);
