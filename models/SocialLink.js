const mongoose = require('mongoose');

const SocialLinkSchema = new mongoose.Schema({
    platform: { type: String, required: true },
    icon_class: { type: String },
    url: { type: String },
    is_active: { type: Boolean, default: true },
    order_rank: { type: Number, default: 0 }
});

module.exports = mongoose.model('SocialLink', SocialLinkSchema);
