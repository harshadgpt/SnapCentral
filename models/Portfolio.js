const mongoose = require('mongoose');

const PortfolioSchema = new mongoose.Schema({
    title: { type: String },
    file_path: { type: String, required: true },
    media_type: { type: String, enum: ['image', 'video'], default: 'image' },
    category: { type: String },
    is_active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Portfolio', PortfolioSchema);
